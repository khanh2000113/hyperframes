const backgroundVertex=`#version 300 es
out vec2 uv;
void main() {
  vec2 p=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
  uv=p;
  gl_Position=vec4(2.0*p-1.0, 0.999,1.0);
}`;
const backgroundFragment=`#version 300 es
precision highp float;
in vec2 uv;
uniform float t;
uniform vec3 eye, forward, right, up;
out vec4 outputColor;
void main() {
  vec2 p=(uv-0.5)*vec2(0.5625,1.0);
  float future=smoothstep(11.3,13.3,t);
  float lamp=exp(-23.0*dot(p-vec2(-0.13+0.12*future,0.04),p-vec2(-0.13+0.12*future,0.04)));
  float fill=exp(-34.0*dot(p-vec2(0.23,-0.04),p-vec2(0.23,-0.04)));
  vec3 color=vec3(0.035,0.035,0.044)+lamp*mix(vec3(.056,.038,.106),vec3(.047,.065,.024),future)+fill*vec3(.022,.033,.046);
  vec3 ray=forward+0.768*(p.x*2.0*right+p.y*2.0*up)*0.5;
  float depth=(-2.65-eye.y)/min(-0.002,ray.y);
  vec3 floorPoint=eye+depth*ray;
  vec2 grid=abs(fract(floorPoint.xz/2.5+0.5)-0.5)*2.5;
  float ruled=(1.0-smoothstep(0.012,0.034+0.0013*depth,min(grid.x,grid.y)));
  float lightPool=exp(-0.16*(floorPoint.x*floorPoint.x+0.16*pow(floorPoint.z+26.0*future,2.0)));
  color+=vec3(.045,.048,.060)*ruled*exp(-.058*depth)*lightPool;
  float rand=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  color+=(rand-0.5)*.007;
  outputColor=vec4(color,1);
}`;
const meshVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec2 coords;
layout(location=4) in vec4 surface;
uniform vec3 eye, forward, right, up;
out vec3 pos,n,mat;
out vec2 tex;
out vec4 props;
void main(){
  pos=position; n=normal; mat=color; tex=coords; props=surface;
  vec3 offset=position-eye;
  float z=dot(offset,forward);
  gl_Position=vec4(dot(offset,right)*4.631, dot(offset,up)*2.605, 1.001716*z-0.180154,z);
}`;
const meshFragment=`#version 300 es
precision highp float;
in vec3 pos,n,mat;
in vec2 tex;
in vec4 props;
uniform vec3 eye;
uniform float t;
out vec4 outputColor;
float stripe(float x,float a,float b,float soft) {
  return smoothstep(a-soft,a+soft,x)*(1.0-smoothstep(b-soft,b+soft,x));
}
void main(){
  vec3 N=normalize(n), V=normalize(eye-pos), R=reflect(-V,N);
  float reveal=smoothstep(12.15,13.75,t);
  float portal=smoothstep(10.45,11.5,t)*(1.0-smoothstep(12.1,12.9,t));
  vec3 K=normalize(vec3(-.63+.92*reveal,.67,.54));
  vec3 F=normalize(vec3(.82,.25+.12*sin(t*.62),.38));
  float key=max(dot(K,N),0.0), fill=max(dot(F,N),0.0);
  float broad=pow(max(dot(R,K),0.0), mix(9.0,2.0,props.z));
  float edge=pow(1.0-max(dot(N,V),0.0), 2.6);
  float hot=pow(max(dot(R,F),0.0),19.0);
  float softbox=stripe(R.y,.06+.22*sin(t*.72),.22+.22*sin(t*.72),.07)*smoothstep(-.73,-.10,R.x);
  float bank=stripe(R.x,-.67,-.52,.025)*smoothstep(-.16,.15,R.y);
  float wipe=exp(-1.15*pow(pos.x+5.0-10.0*reveal,2.0))*reveal;
  vec3 body=mat*(.13 +.62*key+.22*fill);
  vec3 lightInk=mix(vec3(.74,.84,1.0),vec3(.92,1.0,.65),reveal*.65);
  body+=lightInk*(broad*.44+hot*.64+softbox*.45+bank*.48)*(1.0-.87*props.z);
  body+=vec3(.31,.19,.68)*edge*(.24+portal*.42)+lightInk*wipe*.23;
  body+=sqrt(mat)*props.x*(.53+edge*.39);
  if(props.y>0.02){
    float rim=.10+.90*edge;
    body=mix(body,vec3(.10,.13,.24)+vec3(.33,.51,.88)*(rim*.64+hot*.39+softbox*.25),props.y*.77);
  }
  if(props.w>.02){
    vec2 p=vec2(tex.x,fract(tex.y))-.5;
    float face=floor(tex.y);
    float a=.17*face;
    p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
    float radius=length(p*vec2(1.0,1.15));
    float circle=1.0-smoothstep(.009,.018,abs(radius-.28));
    float fine=1.0-smoothstep(.065,.15,abs(sin(20.0*p.y+9.0*sin(p.x*4.5+face))));
    float halves=mix(float(p.x>0.0),float(p.y>-.12),mod(face,2.0));
    vec3 ink=mix(vec3(.27,.15,.72),vec3(.58,.84,.041),mod(face,2.0));
    vec3 printColor=mix(ink*.66,vec3(.055,.056,.109),halves)+circle*vec3(.72,.83,.63);
    printColor+=fine*.27*ink*float(radius<.29)+key*.18;
    body=mix(body,printColor,.81*props.w);
  }
  vec3 srgb=pow(max(body,0.0),vec3(.57));
  outputColor=vec4(srgb,1);
}`;

/** @param {WebGL2RenderingContext} gl @param {string} vs @param {string} fs */
function program(gl,vs,fs) {
  const p=gl.createProgram();
  if(!p) throw Error('Could not allocate a WebGL program');
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(Number(type));
    if(!shader) throw Error('Could not allocate a WebGL shader');
    gl.shaderSource(shader,String(source));
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)??'Shader compilation failed');
    gl.attachShader(p,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)??'Shader link failed');
  const names=['t','eye','forward','right','up'];
  const loc=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]));
  /** @param {number} t @param {ReturnType<typeof import('./motion.mjs').camera>} camera */
  return (t,camera)=>{
    gl.useProgram(p);
    gl.uniform1f(loc.t,t);
    gl.uniform3fv(loc.eye,camera.eye);
    gl.uniform3fv(loc.forward,camera.forward);
    gl.uniform3fv(loc.right,camera.right);
    gl.uniform3fv(loc.up,camera.up);
  };
}

/** @param {HTMLCanvasElement} canvas @param {Float32Array} data */
export function createRenderer(canvas,data) {
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:true,preserveDrawingBuffer:true});
  if(!gl) throw Error('WebGL 2 is required for CinematicWrappedTest06');
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const renderer=String(gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER));
  const background=program(gl,backgroundVertex,backgroundFragment);
  const material=program(gl,meshVertex,meshFragment);
  const model=gl.createVertexArray();
  gl.bindVertexArray(model);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  for(const [index,count,offset] of [[0,3,0],[1,3,3],[2,3,6],[3,2,9],[4,4,11]]){
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,count,gl.FLOAT,false,15*4,offset*4);
  }
  return {
    renderer,
    /** @param {number} t @param {ReturnType<typeof import('./motion.mjs').camera>} camera */
    draw(t,camera){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.disable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(null);
      background(t,camera);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(model);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
      material(t,camera);
      gl.drawArrays(gl.TRIANGLES,0,data.length/15);
      gl.flush();
    },
  };
}

