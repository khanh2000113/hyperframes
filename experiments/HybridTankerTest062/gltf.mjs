const identity=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const utf8=new TextDecoder();
const sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
const gets={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'};
const arity={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};

function container(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(view.byteLength<12 || view.getUint32(0,true)!==0x46546c67)
    return {doc:JSON.parse(utf8.decode(bytes)),bin:null};
  if(view.getUint32(4,true)!==2 || view.getUint32(8,true)!==bytes.length)throw Error('Invalid GLB 2 container');
  let doc=null,bin=null;
  for(let i=12;i<bytes.length;){
    const n=view.getUint32(i,true),key=view.getUint32(i+4,true);
    if(i+n+8>bytes.length || n%4)throw Error('Invalid GLB chunk');
    const body=bytes.subarray(i+8,i+8+n);
    if(key===0x4e4f534a)doc=JSON.parse(utf8.decode(body));
    if(key===0x004e4942)bin=body;
    i+=n+8;
  }
  if(!doc)throw Error('GLB is missing JSON');
  return {doc,bin};
}

async function localResource(uri,resolve){
  if(uri.startsWith('data:')){
    const comma=uri.indexOf(',');
    const metadata=uri.slice(5,comma);
    if(comma<0||!metadata.endsWith(';base64'))throw Error('Expected base64 data URI');
    return Uint8Array.from(atob(uri.slice(comma+1)),c=>c.charCodeAt(0));
  }
  const local=decodeURIComponent(uri);
  if(/(^[\\/]|:|[?#]|(?:^|[\\/])\.\.(?:[\\/]|$))/.test(local))throw Error('Expected a local glTF resource');
  const bytes=await resolve(local);
  if(!(bytes instanceof Uint8Array))throw Error('Missing glTF resource: '+local);
  return bytes;
}

export function multiply(a,b){
  const r=Array(16).fill(0);
  for(let c=0;c<4;c++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[c*4+j]+=a[k*4+j]*b[c*4+k];
  return r;
}
function localTransform(node){
  if(node.matrix)return node.matrix;
  const [x,y,z,w]=node.rotation??[0,0,0,1], [sx,sy,sz]=node.scale??[1,1,1], [a,b,c]=node.translation??[0,0,0];
  return [
    (1-2*(y*y+z*z))*sx,2*(x*y+z*w)*sx,2*(x*z-y*w)*sx,0,
    2*(x*y-z*w)*sy,(1-2*(x*x+z*z))*sy,2*(y*z+x*w)*sy,0,
    2*(x*z+y*w)*sz,2*(y*z-x*w)*sz,(1-2*(x*x+y*y))*sz,0,
    a,b,c,1
  ];
}
export const transformPoint=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function inverseTranspose(m){
  const a=m.slice(0,3), b=m.slice(4,7), c=m.slice(8,11);
  const i=cross(b,c),j=cross(c,a),k=cross(a,b);
  const det=i.reduce((sum,v,d)=>sum+v*a[d],0);
  if(Math.abs(det)<1e-16)throw Error('Singular node transform');
  return {mirror:det<0,normal:p=>{
    const q=[0,1,2].map(d=>(i[d]*p[0]+j[d]*p[1]+k[d]*p[2])/det);
    const len=Math.hypot(...q);
    if(!len)throw Error('Zero-length normal');
    return q.map(v=>v/len);
  }};
}

/** Decode a local, static glTF 2 scene. The resolver returns local resource bytes. */
export async function decodeGltf(bytes,{resolve=async()=>null,scene,materialOverrides={}}={}){
  const {doc,bin}=container(bytes);
  if(doc.asset?.version!=='2.0')throw Error('Expected glTF 2.0');
  const supported=['KHR_materials_emissive_strength'];
  const unsupported=(doc.extensionsRequired??[]).filter(e=>!supported.includes(e));
  if(unsupported.length)throw Error('Required extension unavailable: '+unsupported.join(', '));
  const buffers=await Promise.all((doc.buffers??[]).map(async (b,i)=>{
    const value=b.uri?await localResource(b.uri,resolve):i===0?bin:null;
    if(!value||value.length<b.byteLength)throw Error('Invalid glTF buffer '+i);
    return value;
  }));
  function region(index){
    const view=doc.bufferViews?.[index], b=buffers[view?.buffer], o=view?.byteOffset??0;
    if(!view||!b||o<0||o+view.byteLength>b.length)throw Error('Invalid bufferView '+index);
    return b.subarray(o,o+view.byteLength);
  }
  function accessor(index,type){
    const a=doc.accessors?.[index];
    if(!a||a.type!==type||a.bufferView==null||a.sparse)throw Error('Unsupported accessor '+index);
    const c=arity[type],size=sizes[a.componentType],get=gets[a.componentType];
    if(!get||a.count<1)throw Error('Invalid accessor layout '+index);
    const bytes=region(a.bufferView), view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const offset=a.byteOffset??0,stride=doc.bufferViews[a.bufferView].byteStride??size*c;
    if(stride<size*c||offset<0||offset+(a.count-1)*stride+size*c>bytes.byteLength)throw Error('Accessor out of bounds '+index);
    const values=new Float64Array(a.count*c);
    for(let k=0;k<a.count;k++) for(let i=0;i<c;i++){
      let value=view[get](offset+k*stride+i*size,true);
      if(a.normalized&&a.componentType!==5126){
        const signed=a.componentType===5120||a.componentType===5122;
        value=Math.max(signed?-1:0,value/(2**(size*8-Number(signed))-1));
      }
      if(!Number.isFinite(value))throw Error('Non-finite accessor value '+index);
      values[k*c+i]=value;
    }
    return values;
  }
  const hierarchy=[],primitives=[];
  function enter(id,parent,ancestors){
    const node=doc.nodes?.[id];
    if(!node || ancestors.includes(id))throw Error('Invalid glTF hierarchy');
    if(node.skin!==undefined)throw Error('Skinning is not supported by the static adapter');
    const matrix=multiply(parent,localTransform(node)), name=node.name??'node '+id;
    const path=[...ancestors,id];
    hierarchy.push({id,name,path,mesh:node.mesh??null,children:[...(node.children??[])],worldMatrix:matrix});
    if(node.mesh!==undefined){
      const normal=inverseTranspose(matrix),source=doc.meshes?.[node.mesh];
      if(!source)throw Error('Missing mesh for '+name);
      for(const [p,primitive] of source.primitives.entries()){
        if((primitive.mode??4)!==4 || primitive.targets?.length)throw Error('Expected static triangle primitives');
        const pos=accessor(primitive.attributes.POSITION,'VEC3');
        const n=accessor(primitive.attributes.NORMAL,'VEC3');
        const uv=primitive.attributes.TEXCOORD_0===undefined?new Float64Array(pos.length/3*2):accessor(primitive.attributes.TEXCOORD_0,'VEC2');
        const idx=primitive.indices==null?Float64Array.from({length:pos.length/3},(_,j)=>j):accessor(primitive.indices,'SCALAR');
        if(n.length!==pos.length||uv.length!==pos.length/3*2||idx.length%3||idx.some(j=>j<0||j>=pos.length/3||!Number.isInteger(j)))throw Error('Invalid triangle attributes');
        const positions=new Float64Array(pos.length), normals=new Float64Array(n.length);
        for(let i=0;i<pos.length;i+=3){
          positions.set(transformPoint(matrix,pos.subarray(i,i+3)),i);
          normals.set(normal.normal(n.subarray(i,i+3)),i);
        }
        if(normal.mirror)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
        primitives.push({name,path,primitiveIndex:p,positions,normals,uv,indices:Uint32Array.from(idx),materialIndex:primitive.material??-1});
      }
    }
    for(const child of node.children??[])enter(child,matrix,path);
  }
  const selected=doc.scenes?.[scene??doc.scene??0];
  if(!selected)throw Error('Selected glTF scene does not exist');
  for(const node of selected.nodes??[])enter(node,identity,[]);
  if(!primitives.length)throw Error('Scene contains no triangle primitives');
  const texture=info=>{
    if(!info)return null;
    if((info.texCoord??0)!==0||info.extensions?.KHR_texture_transform)throw Error('The static adapter expects untransformed TEXCOORD_0');
    const item=doc.textures?.[info.index];
    if(item?.source==null)throw Error('Texture source unavailable');
    return {image:item.source,sampler:doc.samplers?.[item.sampler]??{}};
  };
  const materials=new Map([...new Set(primitives.map(x=>x.materialIndex))].map(i=>{
    const item=doc.materials?.[i]??{}, p=item.pbrMetallicRoughness??{};
    const name=item.name??'material '+i;
    const material={
      name, base:p.baseColorFactor??[1,1,1,1],metal:p.metallicFactor??1,rough:p.roughnessFactor??1,
      normalScale:item.normalTexture?.scale??1,occlusionStrength:item.occlusionTexture?.strength??1,
      emission:(item.emissiveFactor??[0,0,0]).map(c=>c*(item.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1)),
      alphaMode:item.alphaMode??'OPAQUE',alphaCutoff:item.alphaCutoff??.5,doubleSided:item.doubleSided??false,
      maps:[texture(p.baseColorTexture),texture(item.normalTexture),texture(p.metallicRoughnessTexture),texture(item.occlusionTexture),texture(item.emissiveTexture)]
    };
    const result={...material,...materialOverrides[name]};
    if(!['OPAQUE','MASK'].includes(result.alphaMode))throw Error('Only opaque and alpha-mask materials are supported');
    return [i,result];
  }));
  const needed=[...new Set([...materials.values()].flatMap(m=>m.maps.filter(Boolean).map(x=>x.image)))];
  const images=new Map(await Promise.all(needed.map(async index=>{
    const image=doc.images?.[index];
    if(!image)throw Error('Missing glTF image '+index);
    const data=image.uri?await localResource(image.uri,resolve):region(image.bufferView);
    const mime=image.mimeType??(data[0]===255?'image/jpeg':'image/png');
    if(!['image/png','image/jpeg'].includes(mime))throw Error('Unsupported image format '+mime);
    return [index,{data,mime,name:image.name??'image '+index}];
  })));
  return {primitives,hierarchy,materials,images,source:{bytes:bytes.byteLength,generator:doc.asset.generator,copyright:doc.asset.copyright,animations:doc.animations?.length??0,extensions:doc.extensionsUsed??[]}};
}

