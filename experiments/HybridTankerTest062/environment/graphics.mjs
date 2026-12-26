import {ASPECT,D} from './motion.mjs';
/** @typedef {import('./motion.mjs').Camera} Camera */
/** @typedef {import('./motion.mjs').V3} V3 */
/** @typedef {import('./meshes.mjs').Mesh} Mesh */

const skyVS=`#version 300 es
out vec2 uv;
void main(){
  vec2 a=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  uv=a;
  gl_Position=vec4(2.0*a-1.0,.99999,1.0);
}`;

const shared=`
precision highp float;
uniform vec3 eye,forward,right,up,key;
uniform float time,lens,distance,sequence;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
vec3 grade(vec3 c){return pow(max(c,0.0),vec3(.86));}
`;
const skyFS=`#version 300 es
${shared}
in vec2 uv;
out vec4 color;
void main(){
  vec2 film=(uv-.5)*vec2(1.125,2.0);
  vec3 ray=normalize(forward+(film.x*right+film.y*up)/lens);
  vec3 col=vec3(.023,.034,.052);
  if(sequence>0.5){
    float pool=exp(-7.0*dot(film-vec2(-.18,.16),film-vec2(-.18,.16)));
    float wash=exp(-8.0*abs(film.y*.83+film.x*.6+.04));
    col+=pool*vec3(.065,.046,.038)+wash*vec3(.017,.023,.029);
  }else if(distance>220.0){
    vec3 toCenter=vec3(0,-6371,0)-eye;
    float reach=max(dot(ray,toCenter),0.0);
    float radius=length(toCenter-ray*reach);
    float limb=clamp((radius-6371.0)/180.0,-20.0,20.0);
    float towards=pow(max(0.0,dot(normalize(ray*reach-toCenter),key)),1.1);
    col+=exp(-max(.0,limb)*1.8)*smoothstep(-.15,.15,limb)*vec3(.074,.16,.27)*(.3+.7*towards);
    vec2 cell=floor(gl_FragCoord.xy/3.0);
    float stars=step(.9989,hash(cell))*exp(-dot(fract(gl_FragCoord.xy/3.0)-.5,fract(gl_FragCoord.xy/3.0)-.5)*25.0);
    col+=stars*.14;
  }else{
    float horizon=exp(-6.2*abs(ray.y+.02));
    float sun=pow(max(0.0,dot(ray,normalize(vec3(-.76,.097,-.64)))),11.0);
    col+=vec3(.23,.27,.29)*horizon+vec3(.46,.33,.20)*horizon*sun;
  }
  float grain=hash(gl_FragCoord.xy)-.50;
  color=vec4(grade(col+grain*.008),1);
}`;
const modelVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 direction;
layout(location=2) in vec2 coords;
layout(location=3) in vec3 metadata;
uniform vec3 eye,forward,right,up,offset;
uniform float lens,nearPlane,flatness,time,angle,heel;
out vec3 p,n;
out vec2 uv;
out float elevation;
flat out int m;
vec3 rotateY(vec3 q){
  float s=sin(angle),c=cos(angle),h=sin(heel),j=cos(heel);
  vec3 v=vec3(q.x,q.y*j-q.z*h,q.y*h+q.z*j);
  return vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z);
}
void main(){
  m=int(metadata.x+.5);
  p=m==1?mix(point,direction,flatness):rotateY(point)+offset;
  float ex=floor(metadata.z/4096.0)/2047.5-1.0;
  float ez=mod(metadata.z,4096.0)/2047.5-1.0;
  n=m==1?vec3(ex,sqrt(max(.0,1.0-ex*ex-ez*ez)),ez):rotateY(direction);
  uv=coords;
  elevation=metadata.y;
  if(m==2||m==8){
    float a=sin(p.x*82.0+p.z*36.0-time*2.8), b=sin(p.x*37.0-p.z*124.0+time*3.2);
    p.y+=.0010*a+.00052*b;
    n=normalize(vec3(-.071*cos(p.x*82.0+p.z*36.0-time*2.8),1.0,.057*cos(p.x*37.0-p.z*124.0+time*3.2)));
  }
  vec3 rel=p-eye;
  float z=dot(rel,forward);
  gl_Position=vec4(dot(rel,right)*lens/0.5625,dot(rel,up)*lens,z-2.0*nearPlane,z);
}`;

const modelFS=`#version 300 es
${shared}
in vec3 p,n;
in vec2 uv;
in float elevation;
flat in int m;
uniform sampler2D atlas,coast,assetBase,assetNormal,assetOrm,assetAO,assetEmissive;
uniform vec4 baseFactor;
uniform vec3 emission;
uniform vec4 materialFactors;
uniform int assetMaps;
uniform float alphaCut;
uniform bool assetDoubleSided;
uniform vec3 ship;
uniform float flatness;
out vec4 color;
vec3 fresnel(vec3 f0,float cosine){return f0+(1.0-f0)*pow(1.0-clamp(cosine,0.0,1.0),5.0);}
float glint(vec3 N,vec3 V,float rough){
  vec3 H=normalize(V+key);
  float f=max(dot(N,H),0.0),a2=rough*rough;
  return min(2.40,(a2*.37)/pow((f*f)*(a2-1.0)+1.0,2.0));
}
void main(){
  vec3 N=normalize(n),V=normalize(eye-p);
  float fog=0.0,alpha=1.0;
  vec3 col;
  if(m==0){
    vec2 ll=vec2(uv.x*360.0-180.0,90.0-180.0*uv.y);
    vec3 map=texture(atlas,uv).rgb;
    vec2 inner=(ll-vec2(51.0,31.0))/vec2(11.0,-9.0);
    if(all(greaterThan(inner,vec2(0.002)))&&all(lessThan(inner,vec2(.998)))){
      vec3 r=texture(coast,inner).rgb;
      map=mix(map,vec3(r.r,r.g*.51,r.b*.15),smoothstep(0.0,.035,min(min(inner.x,1.0-inner.x),min(inner.y,1.0-inner.y))));
    }
    vec3 dirt=mix(vec3(.46,.40,.31),vec3(.72,.62,.48),clamp(map.g*.94+noise(ll*.45)*.25,0.0,1.0));
    dirt=mix(dirt,vec3(.25,.34,.27),smoothstep(32.0,56.0,abs(ll.y))*.78);
    dirt=mix(dirt,vec3(.70,.75,.79),smoothstep(53.0,77.0,abs(ll.y)));
    vec3 sea=mix(vec3(.045,.145,.226),vec3(.024,.067,.118),map.b);
    float diff=max(0.0,dot(N,key));
    float light=.29+diff*.78;
    col=mix(sea,dirt,smoothstep(.10,.90,map.r))*light;
    float fres=pow(1.0-max(dot(N,V),0.0),3.4);
    col+=vec3(.072,.17,.29)*fres*(.43+diff*.90);
    float marker=1.0-smoothstep(.035,.34,length((ll-vec2(56.46,26.535))*vec2(.89,1)));
    col+=vec3(.82,.37,.074)*marker*(1.0-smoothstep(2.4,4.1,time));
    float reveal=mix(1.0,.18+.82*smoothstep(13.49,13.93,time),step(13.48,time));
    col=mix(vec3(.032,.045,.062),col,reveal);
  }else if(m==1){
    vec3 map=texture(coast,uv).rgb;
    float land=smoothstep(.27,.72,map.r);
    vec3 terrainNormal=normalize(cross(dFdx(p),dFdy(p)));
    if(terrainNormal.y<0.0) terrainNormal=-terrainNormal;
    N=normalize(mix(N,terrainNormal,.19));
    float shadow=pow(max(0.0,dot(N,key)),1.35);
    vec2 delta=vec2(1.0/1536.0,1.0/1256.0);
    float ridge=(texture(coast,uv-delta*2.0).g-texture(coast,uv+delta*2.0).g)*1.30;
    float marbling=noise(p.xz*.54)*.16+noise(p.xz*.143)*.21;
    vec3 rock=mix(vec3(.30,.248,.212),vec3(.71,.62,.50),clamp(map.g*.61+marbling+ridge,.0,1.0));
    rock*=.49+shadow*.86;
    vec3 sea=mix(vec3(.055,.204,.263),vec3(.015,.073,.136),smoothstep(0.0,.72,map.b));
    sea+=.024*noise(p.xz*.094)+vec3(.019,.067,.064)*smoothstep(.05,.65,map.r)*(1.0-land);
    float coastTrace=smoothstep(.12,.43,map.r)*(1.0-smoothstep(.48,.94,map.r));
    float rockTone=(noise(p.xz*1.74)-.5)*.045;
    col=mix(sea,rock+rockTone,land)+coastTrace*vec3(.044,.070,.065);
    float edge=min(min(uv.x,uv.y),min(1.0-uv.x,1.0-uv.y));
    if(edge<.011&&distance>260.0)discard;
    float tileArrive=time<10.0?smoothstep(2.73,3.44,time):smoothstep(17.55,18.20,time);
    alpha=distance>260.0?smoothstep(.014,.24,edge)*tileArrive:1.0;
    fog=min(.50,length(eye-p)*.00028)*(1.0-abs(normalize(eye-p).y));
  }else if(m==2){
    vec2 s=p.xz;
    float detail=1.0-smoothstep(.45,3.2,length(eye-p));
    float swell=sin(dot(s,vec2(72.0,43.0))+time*1.61+noise(s*11.0)*7.0);
    float crossWave=sin(dot(s,vec2(-39.0,103.0))-time*2.17+noise(s*24.0)*4.2);
    float longWave=swell*.42+crossWave*.44+sin(dot(s,vec2(166.0,-149.0))+time*3.2)*.15;
    float grain=noise(s*mapRangeDummy);
    N=normalize(vec3((grain-.5)*.19*detail+longWave*.23*detail,1.0,longWave*.14*detail+crossWave*.10*detail));
    vec3 reflected=reflect(-V,N);
    float horizon=exp(-3.1*abs(reflected.y));
    vec3 refl=vec3(.10,.24,.36)+horizon*vec3(.38,.37,.31);
    float spec=glint(N,V,.19);
    col=mix(vec3(.025,.115,.183),refl,.16+.64*fresnel(vec3(.035),dot(N,V)).r);
    col+=vec3(.78,.66,.47)*spec*.115;
    vec2 d=p.xz-ship.xz;
    vec2 hull=vec2(dot(d,vec2(.836,.548)),dot(d,vec2(-.548,.836)));
    col*=1.0-.53*exp(-hull.x*hull.x*68.0-hull.y*hull.y*285.0);
    float streak=pow(noise(s*134.0+vec2(time*.7,0)),5.0);
    col+=streak*detail*vec3(.115,.158,.18);
    fog=1.0-exp(-length(eye-p)*.105); alpha=1.0-smoothstep(8.7,24.0,distance);
  }else if(m==8){
    float lace=noise(vec2(uv.y*52.0-time*.88,uv.x*13.0));
    float breakup=smoothstep(.39,.82,noise(vec2(uv.y*78.0+time*.74,uv.x*15.0)+lace));
    alpha=breakup*pow(sin(uv.x*3.14159),1.1)*pow(1.0-uv.y,.66)*.70;
    col=mix(vec3(.27,.47,.56),vec3(.72,.83,.87),lace);
  }else if(m==9){
    vec3 R=reflect(-V,N);
    float edge=fresnel(vec3(.10),dot(N,V)).r;
    float panel=exp(-pow((R.x+.42+.08*sin(time*1.8))*4.8,2.0))*smoothstep(-.12,.30,R.y);
    float strip=exp(-pow((R.x+.80)*8.5,2.0))*smoothstep(-.55,.25,R.y);
    float broad=exp(-pow((R.y-.42)*2.9,2.0))*.40;
    float rim=pow(max(dot(R,normalize(vec3(.68,.23,.54))),0.0),12.0);
    col=vec3(.025,.031,.044)+vec3(.45,.62,.77)*(panel*.82+broad*.37+edge*.14);
    col+=vec3(.92,.63,.31)*(strip*.76+rim*.61);
    col+=vec3(.71,.57,.37)*glint(N,V,.25)*.16;
    float transfer=smoothstep(13.06,13.48,time);
    col=mix(col,vec3(.91,.56,.17),transfer*.93);
  }else if(m==10){
    col=vec3(.98,.64,.26)*(.81+.19*max(0.0,dot(N,key)));
  }else if(m==11){
    if(!gl_FrontFacing){
      if(!assetDoubleSided)discard;
      N=-N;
    }
    vec4 base=baseFactor;
    if((assetMaps&1)!=0)base*=texture(assetBase,uv);
    if(base.a<alphaCut)discard;
    if((assetMaps&2)!=0){
      vec3 pa=dFdx(p),pb=dFdy(p);
      vec2 ta=dFdx(uv),tb=dFdy(uv);
      float determinant=ta.x*tb.y-ta.y*tb.x;
      if(abs(determinant)>1e-10){
        vec3 tangent=(pa*tb.y-pb*ta.y)*sign(determinant);
        vec3 bitangent=(pb*ta.x-pa*tb.x)*sign(determinant);
        tangent=normalize(tangent-N*dot(N,tangent));
        bitangent=normalize(bitangent-N*dot(N,bitangent));
        vec3 detail=texture(assetNormal,uv).xyz*2.0-1.0;
        detail.xy*=materialFactors.z;
        N=normalize(mat3(tangent,bitangent,N)*detail);
      }
    }
    float rough=materialFactors.x,metal=materialFactors.y,ao=1.0;
    if((assetMaps&4)!=0){
      vec3 maps=texture(assetOrm,uv).rgb;
      rough*=maps.g; metal*=maps.b;
    }
    if((assetMaps&8)!=0)ao=mix(1.0,texture(assetAO,uv).r,materialFactors.w);
    vec3 emit=emission;
    if((assetMaps&16)!=0)emit*=texture(assetEmissive,uv).rgb;
    vec3 pigment=pow(max(base.rgb,0.0),vec3(.65));
    float lit=.29*ao+.78*max(dot(N,key),0.0);
    col=pigment*lit*(1.0-.24*metal);
    col+=vec3(.72,.59,.41)*glint(N,V,max(.19,rough))*(.10+metal*.17);
    col+=vec3(.09,.18,.27)*fresnel(vec3(.045),dot(N,V)).r*.6;
    col+=emit*.15;
    fog=min(.22,length(eye-p)*.14);
  }else{
    vec3 materials[5]=vec3[](vec3(.37,.115,.079),vec3(.047,.074,.089),vec3(.31,.193,.119),vec3(.77,.74,.63),vec3(.032,.105,.150));
    vec3 base=materials[clamp(m-3,0,4)];
    float rough=m==7?.23: m==6?.48:.62;
    float lit=.29+.78*max(dot(N,key),0.0);
    float metal=m==7?.52:.12;
    col=base*lit+vec3(.72,.59,.41)*glint(N,V,rough)*(.10+metal*.17);
    col+=vec3(.09,.18,.27)*fresnel(vec3(.045),dot(N,V)).r*.6;
    float pat=noise(p.xz*940.0+p.y*830.0);
    col*=.90+.16*pat;
    if(m==4){
      float pan=pow(max(dot(reflect(-V,N),normalize(vec3(-.39,.28,.84))),0.0),6.0);
      float band=exp(-22.0*abs((p.y-ship.y)-.010));
      col+=vec3(.35,.29,.25)*pan*band*smoothstep(9.33,9.85,time)*.72;
    }
    fog=min(.22,length(eye-p)*.14);
  }
  col=mix(col,vec3(.16,.21,.27),min(.85,fog));
  color=vec4(grade(col),alpha);
}`.replace('mapRangeDummy','420.0');

/** @param {WebGL2RenderingContext} gl @param {string} vs @param {string} fs */
function program(gl,vs,fs){
  const p=gl.createProgram();
  if(!p) throw Error('Cannot allocate GL program');
  /** @type {[number,string][]} */ const steps=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]];
  for(const [id,source] of steps){
    const shader=gl.createShader(id);
    if(!shader) throw Error('Cannot allocate GL shader');
    gl.shaderSource(shader,source); gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)??'GLSL failure');
    gl.attachShader(p,shader); gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)??'GL link failure');
  /** @type {Map<string,WebGLUniformLocation|null>} */ const locations=new Map();
  /** @param {string} name */
  const l=name=>{ if(!locations.has(name))locations.set(name,gl.getUniformLocation(p,name));return locations.get(name)??null; };
  return {use(){gl.useProgram(p);},l,
    /** @param {string} k @param {number} x */ f(k,x){gl.uniform1f(l(k),x);},
    /** @param {string} k @param {V3} x */ v(k,x){gl.uniform3fv(l(k),x);}
  };
}
/** @param {WebGL2RenderingContext} gl @param {Mesh} mesh @param {boolean} dynamic */
function cache(gl,mesh,dynamic){
  const vao=gl.createVertexArray(), v=gl.createBuffer(), i=gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,v);
  gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  if(mesh.indices){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);}
  for(const [a,n,offset] of [[0,3,0],[1,3,3],[2,2,6],[3,3,8]]){
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,44,offset*4);
  }
  return {
    /** @param {Mesh} [current] */
    draw(current){
    gl.bindVertexArray(vao);
    if(current){gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferSubData(gl.ARRAY_BUFFER,0,current.vertices);}
    if(mesh.indices)gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_INT,0);
    else gl.drawArrays(gl.TRIANGLES,0,mesh.vertices.length/11);
  }};
}

/** @param {HTMLCanvasElement} canvas */
export function makeGraphics(canvas){
  const context=canvas.getContext('webgl2',{antialias:true,depth:true,alpha:false,preserveDrawingBuffer:true});
  if(!context) throw Error('WebGL 2 is required');
  const gl=context, ext=gl.getExtension('WEBGL_debug_renderer_info');
  const sky=program(gl,skyVS,skyFS), model=program(gl,modelVS,modelFS);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const assetSamplers=['assetBase','assetNormal','assetOrm','assetAO','assetEmissive'];
  model.use();
  assetSamplers.forEach((name,i)=>gl.uniform1i(model.l(name),i+2));
  /** @type {V3} */ const zero=[0,0,0];
  /** @param {ReturnType<typeof program>} prog @param {number} t @param {Camera} c */
  function uniforms(prog,t,c){
    prog.use(); prog.f('time',t);prog.f('lens',1/Math.tan(c.fov*D*.5));prog.f('distance',c.r);
    prog.f('nearPlane',c.near);prog.f('sequence',c.set==='macro'?1:0);
    prog.v('eye',c.eye);prog.v('up',c.up);prog.v('right',c.right);prog.v('forward',c.forward);
    prog.v('key',c.set==='macro'?[-.50,.57,.65]:[-.75,.44,.49]);
  }
  return {
    renderer:String(gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)),
    /** @param {Mesh} mesh @param {boolean} [dynamic] */
    mesh(mesh,dynamic=false){return cache(gl,mesh,dynamic);},
    /** @param {number} id @param {TexImageSource} src */
    texture(id,src){
      model.use();
      gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(model.l(id===0?'atlas':'coast'),id);
    },
    /** @param {number} t @param {Camera} c @param {number} flat @param {V3} ship */
    start(t,c,flat,ship){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
      uniforms(sky,t,c);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      uniforms(model,t,c);model.f('flatness',flat);model.v('ship',ship);
      this.transform(zero,0,0);
    },
    /** @param {V3} offset @param {number} angle @param {number} heel */
    transform(offset,angle,heel){model.v('offset',offset);model.f('angle',angle);model.f('heel',heel);},
    /** @param {boolean} enabled */
    depthWrite(enabled){gl.depthMask(enabled);},
    /** @param {boolean} enabled */
    depthTest(enabled){if(enabled)gl.enable(gl.DEPTH_TEST);else gl.disable(gl.DEPTH_TEST);},
    assetTexture(image,srgb,sampler){
      const texture=gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,sampler.minFilter??gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,sampler.magFilter??gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,sampler.wrapS??gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,sampler.wrapT??gl.REPEAT);
      gl.generateMipmap(gl.TEXTURE_2D);
      return texture;
    },
    assetMaterial(material){
      let maps=0;
      for(const [i,texture] of material.bindings.entries()){
        gl.activeTexture(gl.TEXTURE0+2+i);
        gl.bindTexture(gl.TEXTURE_2D,texture);
        if(texture)maps|=1<<i;
      }
      gl.uniform1i(model.l('assetMaps'),maps);
      gl.uniform4fv(model.l('baseFactor'),material.base);
      gl.uniform4fv(model.l('materialFactors'),[material.rough,material.metal,material.normalScale,material.occlusionStrength]);
      model.v('emission',material.emission);
      model.f('alphaCut',material.alphaMode==='MASK'?material.alphaCutoff:0);
      gl.uniform1i(model.l('assetDoubleSided'),Number(material.doubleSided));
    },
    finish(){gl.finish();},
    error(){return gl.getError();},
  };
}

