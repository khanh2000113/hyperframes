import {decodeGltf} from './gltf.mjs';
import {add,cross,dot,mul,norm,sub} from './environment/motion.mjs';

export function boundsOf(arrays,stride=3){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const values of arrays)for(let j=0;j<values.length;j+=stride)for(let k=0;k<3;k++){
    const v=values[j+k];
    if(!Number.isFinite(v))throw Error('Invalid asset position');
    lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);
  }
  if(!lo.every(Number.isFinite))throw Error('Empty asset geometry');
  return {min:lo,max:hi,size:sub(hi,lo)};
}

function normalizeGeometry(arrays,stride,{forward=[1,0,0],up=[0,1,0],pivot,placement=[0,0,0],contactHeight,targetLength,unitScale=1}={}){
  const f=norm(forward), u=norm(sub(up,mul(f,dot(up,f)))), z=norm(cross(f,u));
  if(Math.hypot(...z)<.99)throw Error('Forward and up must define a coordinate frame');
  const basis=[f,u,z];
  const direction=p=>basis.map(axis=>dot(axis,p));
  const oriented=arrays.map(values=>{
    const p=new Float64Array(values.length/stride*3);
    for(let j=0;j<p.length;j+=3){
      const i=j/3*stride;
      p.set(direction(values.subarray(i,i+3)),j);
    }
    return p;
  });
  const b=boundsOf(oriented), ext=b.size[0];
  const scale=targetLength===undefined?unitScale:targetLength/ext;
  if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid asset scale');
  const center=pivot?direction(pivot):mul(add(b.min,b.max),.5);
  if(contactHeight!==undefined)center[1]=contactHeight;
  if(![...center,...placement].every(Number.isFinite))throw Error('Invalid pivot or placement');
  const project=p=>add(mul(sub(p,center),scale),placement);
  return {direction,point:p=>project(direction(p)),oriented,project,sourceBounds:boundsOf(arrays,stride),orientedBounds:b,basis,pivot:center,scale,placement};
}

/** Match the canonical parent's yaw and heel used by the native render passes. */
export function posePoint(p,{offset,angle,heel=0}){
  const [x,y,z]=p, h=Math.sin(heel),j=Math.cos(heel),s=Math.sin(angle),c=Math.cos(angle);
  const yy=y*j-z*h,zz=y*h+z*j;
  return add([c*x-s*zz,yy,s*x+c*zz],offset);
}

export async function createAsset(graphics,descriptor,options={}){
  const clock=options.clock??(()=>0);
  const t=clock();
  const anchors=options.anchors??{};
  let normData, raw, inspection, draws, buffers;
  const slots=[];
  if(descriptor.kind==='procedural'){
    const mesh=descriptor.mesh;
    normData=normalizeGeometry([mesh.vertices],11,options);
    const vertices=mesh.vertices.slice();
    for(let p=0;p<vertices.length;p+=11){
      vertices.set(normData.project(normData.oriented[0].subarray(p/11*3,p/11*3+3)),p);
      vertices.set(normData.direction(mesh.vertices.subarray(p+3,p+6)),p+3);
    }
    const part={vertices,indices:mesh.indices};
    buffers=[part];
    const upload=graphics.mesh(part);
    draws=()=>upload.draw();
    inspection={kind:descriptor.kind,hierarchy:[{name:descriptor.name??'procedural mesh',path:[0],mesh:0,children:[]}],primitives:1,materials:[],source:{bytes:null},images:[]};
  }else if(descriptor.kind==='gltf'){
    raw=await decodeGltf(descriptor.bytes,{resolve:descriptor.resolve,scene:options.scene,materialOverrides:options.materialOverrides});
    normData=normalizeGeometry(raw.primitives.map(p=>p.positions),3,options);
    const textures=new Map(), estimates=[];
    for(const material of raw.materials.values())for(const [slot,info] of material.maps.entries()){
      if(!info)continue;
      const srgb=slot===0||slot===4;
      const key=JSON.stringify([info.image,srgb,info.sampler]);
      if(textures.has(key))continue;
      const source=raw.images.get(info.image);
      const settings={imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'};
      const decoded=await createImageBitmap(new Blob([source.data],{type:source.mime}),settings);
      let bitmap=decoded;
      const originalWidth=decoded.width,originalHeight=decoded.height;
      const limit=options.textureLimits?.[source.name]??options.maxTextureEdge??Infinity;
      if(!(limit>0)){decoded.close();throw Error('Invalid texture edge limit');}
      const ratio=Math.min(1,limit/Math.max(originalWidth,originalHeight));
      if(ratio<1){
        try{bitmap=await createImageBitmap(decoded,{...settings,resizeWidth:Math.max(1,Math.round(originalWidth*ratio)),resizeHeight:Math.max(1,Math.round(originalHeight*ratio)),resizeQuality:'high'});}
        finally{decoded.close();}
      }
      try{
        textures.set(key,graphics.assetTexture(bitmap,srgb,info.sampler));
        let w=bitmap.width,h=bitmap.height,texels=w*h;
        while(w>1||h>1){w=Math.max(1,w>>1);h=Math.max(1,h>>1);texels+=w*h;}
        estimates.push({image:info.image,name:source.name,originalWidth,originalHeight,width:bitmap.width,height:bitmap.height,transfer:srgb?'sRGB':'linear',allocatedRgbaMipBytes:texels*4});
      }finally{bitmap.close();}
    }
    const materialEntries=new Map([...raw.materials].map(([i,m])=>[i,{...m,bindings:m.maps.map((info,slot)=>info?textures.get(JSON.stringify([info.image,slot===0||slot===4,info.sampler])):null)}]));
    buffers=raw.primitives.map((p,i)=>{
      const previous=normData.oriented[i],vertices=new Float32Array(p.positions.length/3*11);
      for(let j=0;j<p.positions.length/3;j++){
        const p0=normData.project(previous.subarray(j*3,j*3+3));
        const n=normData.direction(p.normals.subarray(j*3,j*3+3));
        vertices.set([...p0,...n,p.uv[j*2],p.uv[j*2+1],11,0,0],j*11);
      }
      slots.push(materialEntries.get(p.materialIndex));
      return {vertices,indices:p.indices};
    });
    const gpu=buffers.map(part=>graphics.mesh(part));
    draws=()=>gpu.forEach((part,i)=>{graphics.assetMaterial(slots[i]);part.draw();});
    inspection={kind:descriptor.kind,hierarchy:raw.hierarchy,primitives:raw.primitives.length,materials:[...raw.materials].map(([i,m])=>({index:i,name:m.name,roughness:m.rough,metallic:m.metal,textureSlots:m.maps.map(m=>m?.image??null)})),images:estimates,source:raw.source};
  }else throw Error('Unknown asset descriptor kind');
  const localAnchors=Object.fromEntries(Object.entries(anchors).map(([id,a])=>{
    if(!['normalized','source'].includes(a.space)||a.point.length!==3||!a.point.every(Number.isFinite))throw Error('Invalid asset anchor '+id);
    return [id,a.space==='normalized'?[...a.point]:normData.point(a.point)];
  }));
  graphics.finish();
  return {
    inspection:{...inspection,sourceBounds:normData.sourceBounds,normalizedBounds:boundsOf(buffers.map(b=>b.vertices),11),basis:normData.basis,pivotInOrientedSourceUnits:normData.pivot,scale:normData.scale,placement:normData.placement,anchors:localAnchors,vertexCount:buffers.reduce((s,b)=>s+b.vertices.length/11,0),triangleCount:buffers.reduce((s,b)=>s+(b.indices?b.indices.length/3:b.vertices.length/33),0),textureRgbaMipBytes:inspection.images.reduce((s,x)=>s+x.allocatedRgbaMipBytes,0),initializationMs:clock()-t},
    draw(pose){graphics.transform(pose.offset,pose.angle,pose.heel??0);draws();},
    anchor(id,pose){
      if(!Object.hasOwn(localAnchors,id))throw Error('Unknown anchor '+id);
      return posePoint(localAnchors[id],pose);
    }
  };
}

