import {add, clamp, cross, lerp, mix, norm, phase, rotate, scale, sub, unit, weighted} from './motion.mjs';

/** @typedef {import('./motion.mjs').V3} V3 */
/** @typedef {{p:V3,u:V3,v:V3,w:number,d:number}} Section */
const PI = Math.PI;
const COUNT = 48;
const STEPS = 6;
const RING = [[-1,-.61],[-.80,-1],[.80,-1],[1,-.61],[1,.61],[.80,1],[-.80,1],[-1,.61]];
/** @type {V3} */
const X=[1,0,0];
/** @type {V3} */
const Y=[0,1,0];
/** @type {V3} */
const Z=[0,0,1];
const heights=[.77,1.28,1.86,1.46,2.65,3.42,2.62,3.05,2.34,1.63,2.13,1.30];

export const handoffs = [
  {from:'2026',to:'disc',start:1.65,end:2.65,frame:108},
  {from:'disc',to:'waveform',start:2.91,end:3.81,frame:212},
  {from:'waveform',to:'columns',start:4.26,end:5.35,frame:264},
  {from:'columns',to:'panels',start:7.03,end:7.94,frame:432},
  {from:'panels',to:'cube',start:8.03,end:9.22,frame:531},
  {from:'cube',to:'portal',start:9.90,end:10.96,frame:600},
  {from:'portal',to:'2027',start:11.98,end:13.65,frame:744},
];

// Arc-length lookup keeps the tessellation and strip spacing consistent around bends.
/** @param {V3[]} points */
function arc(points) {
  let length=0;
  const distances=points.map((point,i) => i ? length+=Math.hypot(...sub(point,points[i-1])) : 0);
  /** @param {number} t */
  return t => {
    const target=clamp(t)*length;
    const right=Math.max(1,distances.findIndex(d=>d>=target));
    return lerp(points[right-1],points[right],(target-distances[right-1])/(distances[right]-distances[right-1]));
  };
}
/** @param {V3[][]} segments */
function curve(segments) {
  return arc(segments.flatMap(([a,b,c,d],i)=>Array.from({length:41},(_,j)=>{
    const t=j/40, s=1-t;
    return j===0&&i ? null : add(add(scale(a,s**3),scale(b,3*s*s*t)),add(scale(c,3*s*t*t),scale(d,t**3)));
  }).filter(p=>p!==null)));
}
const two=curve([
  [[-.62,.74,0],[-.56,1.45,0],[.73,1.52,0],[.65,.67,0]],
  [[.65,.67,0],[.60,.11,0],[-.37,-.69,0],[-.56,-.96,0]],
  [[-.56,-.96,0],[-.68,-1.10,0],[-.54,-1.10,0],[-.39,-1.10,0]],
  [[-.39,-1.10,0],[-.11,-1.10,0],[.33,-1.10,0],[.69,-1.10,0]],
]);
const six=curve([
  [[.46,1.13,0],[-.25,1.22,0],[-.66,.64,0],[-.66,-.36,0]],
  [[-.66,-.36,0],[-.70,-1.39,0],[.54,-1.42,0],[.63,-.53,0]],
  [[.63,-.53,0],[.73,.34,0],[-.44,.49,0],[-.65,-.26,0]],
]);
const seven=arc([[-.65,1.10,0],[.68,1.10,0],[-.37,-1.12,0]]);
/** @param {number} t @returns {V3} */
const zero=t=>[.62*Math.sin(2*PI*t),1.10*Math.cos(2*PI*t),0];

/** @param {(s:number)=>V3} fn @param {number} s @param {number} w @param {number} d @param {V3} v @returns {Section} */
function pathSection(fn,s,w,d,v=Z) {
  const p=fn(s), tangent=norm(sub(fn(s+.001),fn(s-.001)));
  const u=norm(cross(v,tangent));
  return {p,u,v:norm(cross(tangent,u)),w,d};
}
/** @param {number} id @param {number} a @param {number} t @param {boolean} future */
function glyph(id,a,t,future) {
  const letter=Math.floor(id/12), local=id%12;
  const start=(local+.006)/12;
  const end=(local+.994)/12;
  const ink=phase(t,.045+letter*.18,1.02+letter*.17);
  const s=future ? mix(start,end,a) : mix(Math.min(ink,start),Math.min(ink,end),a);
  const weight=future?1:phase(ink,start-.035,end+.09);
  const fn=[two,zero,two,future?seven:six][letter];
  const section=pathSection(fn,s,mix(.025,future?.205:.184,weight),mix(.022,future?.27:.20,weight));
  const x=(letter-1.5)*1.78;
  const z=future?-26:0;
  section.p=add(section.p,[x,.04,z]);
  if(future) section.p=rotate(sub(section.p,[0,0,z]),Y,-.085), section.p=add(section.p,[0,0,z]);
  return section;
}
/** @param {number} id @param {number} a @param {number} t */
function disc(id,a,t) {
  const letter=Math.floor(id/12), rank=[2,3,1,0][letter];
  const s=(id%12+mix(.007,.993,a))/12;
  const radius=.73+rank*.34;
  const tilt=.42*phase(t,1.7,2.72);
  /** @param {number} v @returns {V3} */
  const fn=v=>rotate([radius*Math.sin(2*PI*v),radius*Math.cos(2*PI*v),.10*(3-rank)],X,tilt);
  return pathSection(fn,s,.161,.095+rank*.012,rotate(Z,X,tilt));
}
/** @param {number} id @param {number} a @param {number} t */
function wave(id,a,t) {
  const lane=Math.floor(id/12);
  const s=(id%12+mix(.009,.991,a))/12;
  /** @param {number} v @returns {V3} */
  const fn=v=>{
    const env=.27+.73*Math.sin(PI*clamp(v))**1.5;
    const shaped=Math.sin(v*PI*6.3-.8+(t-3.65)*1.67)+.28*Math.sin(v*PI*15.3+.6-lane*.1);
    return [mix(-3.03,3.03,v)+.050*lane,env*shaped*.75+(.5-lane/3)*.75, (.5-lane/3)*1.44+env*.42*Math.cos(v*PI*3+(t-3.65))];
  };
  return pathSection(fn,s,.084,.093);
}
/** @param {number} id @param {number} a @param {number} t */
function unfoldGroove(id,a,t){
  const lane=Math.floor(id/12), rank=[2,3,1,0][lane], radius=.73+rank*.34;
  const ease=phase(t,2.91+(id%12)*.009,3.81+(id%12)*.005);
  const travel=phase(t,2.91,3.83);
  const turn=mix(2*PI,.035,travel);
  const arcRadius=mix(radius*2*PI,6.06,travel)/turn;
  const tilt=.42*(1-travel);
  const s=(id%12+mix(.007,.993,a))/12;
  /** @param {number} x @returns {V3} */
  const fn=x=>rotate([
    arcRadius*(Math.sin(turn*x)-(1-Math.cos(turn))/turn),
    arcRadius*(Math.cos(turn*x)-Math.sin(turn)/turn),
    .10*(3-rank)*(1-travel)+(1.5-lane)*.28*travel,
  ],X,tilt);
  const arcSection=pathSection(fn,s,mix(.161,.084,travel),mix(.095+rank*.012,.093,travel),rotate(Z,X,tilt));
  const shape=blend(arcSection,wave(id,a,t),phase(ease,.38,1));
  const lift=.82*phase(t,3.06,3.36)*(1-phase(t,3.44,3.74));
  return {...shape,p:add(shape.p,[0,lift,0])};
}
/** @param {number} id @param {number} a @param {number} t */
function column(id,a,t) {
  const lane=Math.floor(id/12), k=id%12, height=heights[k];
  const delay=(k<7?k:12-k)*.039;
  const land=5.28+delay;
  const settle=t<land ? 0 : .027*Math.sin((t-land)*19)*Math.exp(-7*(t-land));
  const grow=.54+.46*weighted(unit(t,4.48+delay,land));
  const x=(k-5.5)*.527+(lane-1.5)*.078;
  /** @type {Section} */
  const section={p:[x,-1.53+height*(grow+settle)*mix(.001,.999,a),(lane-1.5)*.15*(k%3===0?1:-1)+.26*Math.sin(k*.39)],u:[-1,0,0],v:Z,w:.149,d:.071};
  return section;
}
/** @param {number} id @param {number} a @param {number} t @param {boolean} opening */
function panel(id,a,t,opening) {
  const face=Math.floor(id/8), tile=id%8, col=tile%4, row=Math.floor(tile/4);
  const edge=1.37;
  /** @type {V3[]} */
  const normals=[Z,X,scale(Z,-1),scale(X,-1),Y,scale(Y,-1)];
  /** @type {V3[]} */
  const horizontals=[X,scale(Z,-1),scale(X,-1),Z,X,X];
  const n=normals[face], h=horizontals[face], v=cross(n,h);
  const closed=add(scale(n,edge),add(scale(h,(col-1.5)*edge/2),scale(v,(row-.5)*edge+(a-.5)*(edge-.026))));
  const hinge=add(scale(n,edge),scale(v,-edge));
  const angles=[1.29,-1.16,1.17,-1.13,-1.36,1.2];
  const delay=[0,.10,.21,.28,.37,.47][face];
  const fold=1-weighted(unit(t,8.01+delay,8.81+delay));
  const unfold=phase(t,9.88+delay*.34,10.69+delay*.34);
  const angle=angles[face]*(opening ? unfold : fold);
  const lift=opening?phase(t,10.13,10.91):0;
  const openStage=opening?0:fold;
  const center=add(hinge,rotate(sub(closed,hinge),h,angle));
  return {p:add(scale(center,1-.24*openStage),[0,.56*openStage,-1.55*lift]),
    u:rotate(scale(h,-1),h,angle),v:rotate(n,h,angle),w:(edge/4-.016)*(1-.24*openStage),d:.052};
}
/** @param {number} id @param {number} a @param {number} t */
function portal(id,a,t) {
  const side=Math.floor(id/12), slot=id%12;
  const cut=slot>=8;
  const split=phase(t,10.78,11.56);
  const base=mix(.011,.989,a);
  const s=mix((slot+base)/12,cut?(slot-8+base)/4:(slot+base)/8,split);
  const travel=phase(t,11.94,13.57);
  const size=mix(1.64,cut?1.25:1.76,split)+.62*Math.sin(PI*travel);
  const depth=-1.55-(cut?10.75*split:0);
  const z=mix(depth,-26,travel);
  const angle=side*PI/2+travel*.17;
  /** @param {number} v @returns {V3} */
  const fn=v=>rotate([mix(-size,size,v),size-Math.max(0,Math.abs(v-.5)-.375)*1.05,z-.18*Math.sin(PI*v)],Z,angle);
  return pathSection(fn,s,.115+.025*Math.sin(PI*travel),.137);
}
/** @param {Section} a @param {Section} b @param {number} p @returns {Section} */
function blend(a,b,p) {
  if(p===0) return a;
  if(p===1) return b;
  // Rotate section axes on the shortest meaningful arc. A symmetric section can
  // flip both axes without changing its silhouette, while retaining valid volume.
  let u=lerp(a.u,b.u,p), v=lerp(a.v,b.v,p);
  if(Math.hypot(...u)<.05) u=cross(a.v,Math.abs(a.u[1])>.7?Y:X);
  if(Math.hypot(...v)<.05) v=cross(u,Math.abs(u[1])>.7?X:Y);
  return {p:lerp(a.p,b.p,p),u:norm(u),v:norm(v),w:mix(a.w,b.w,p),d:mix(a.d,b.d,p)};
}
/** @param {number} id @param {number} a @param {number} t @returns {Section} */
export function sectionAt(id,a,t) {
  if(t<1.65) return glyph(id,a,t,false);
  if(t<2.68) return blend(glyph(id,a,t,false),disc(id,a,t),phase(t,1.65+(Math.floor(id/12)===1?0:.08),2.65));
  if(t<2.91) return disc(id,a,t);
  if(t<3.87) return unfoldGroove(id,a,t);
  if(t<4.26) return wave(id,a,t);
  if(t<5.36) return blend(wave(id,a,t),column(id,a,t),weighted(unit(t,4.26+(id%12)*.020,5.12+(id%12)*.020)));
  if(t<7.03) return column(id,a,t);
  if(t<7.95) return blend(column(id,a,t),panel(id,a,t,false),phase(t,7.03+(id%8)*.019,7.93));
  if(t<9.88) return panel(id,a,t,false);
  if(t<10.97) return blend(panel(id,a,t,true),portal(id,a,t),phase(t,10.18,10.97));
  if(t<11.98) return portal(id,a,t);
  return blend(portal(id,a,t),glyph(id,a,t,true),phase(t,11.98+(id%12)*.009,13.59+(id%12)*.005));
}

const silver=[.53,.60,.72], white=[.81,.84,.85], lime=[.69,.96,.036], purple=[.25,.10,.68], dark=[.081,.087,.12];
/** @param {number} id @param {number} t */
function surface(id,t) {
  const group=Math.floor(id/12), k=id%12;
  const before=group===1?lime:silver;
  const sound=[silver,lime,purple,white][group];
  const data=[silver,[.25,.30,.46],dark,white][group];
  const memory=[purple,[.20,.205,.33],silver,[.40,.56,.06],[.36,.25,.64],dark][Math.floor(id/8)];
  const threshold=group%2===0?silver:lime;
  const last=group===3?lime:group===1?white:silver;
  let color=before;
  /** @type {[number[],number,number][]} */
  const looks=[[sound,1.66,2.6],[data,4.32,5.31],[memory,7.12,8.19],[threshold,10.1,10.96],[last,12.12,13.42]];
  for(const [target,start,end] of looks) {
    const a=phase(t,Number(start),Number(end));
    color=color.map((v,i)=>mix(v,Number(target[i]),a));
  }
  const write=unit(t,.03+group*.18,1.02+group*.17);
  const tip=Math.exp(-(((write-(k+.5)/12)*10)**2))*(1-phase(t,1.42,1.69));
  const glass=(group===1?.78:0)*phase(t,4.6,5.3)*(1-phase(t,7.1,7.8));
  const matte=(group===2?.65:0)*phase(t,4.6,5.3)*(1-phase(t,7.1,7.8));
  const print=phase(t,7.39,8.16)*(1-phase(t,10,10.72));
  const emit=tip*.65+(group===1?.14:0)*(1-phase(t,4.25,5.2))+(group===3?.16:0)*phase(t,12.6,13.6);
  return {color,glass,matte,print,emit};
}

export const meshFloats = COUNT*(STEPS*8*6+2*8*3)*15;

/** @param {Float32Array} buffer @param {number} t */
export function writeMesh(buffer,t) {
  let offset=0;
  for(let id=0;id<COUNT;id++){
    const {color,glass,matte,print,emit}=surface(id,t);
    const sections=Array.from({length:STEPS+1},(_,j)=>sectionAt(id,j/STEPS,t));
    const rings=sections.map(({p,u,v,w,d})=>RING.map(([x,y])=>add(p,add(scale(u,x*w),scale(v,y*d)))));
    /** @param {V3} p @param {V3} n @param {number} u @param {number} v @param {number} facing */
    function vertex(p,n,u,v,facing) {
      buffer.set(p,offset);
      buffer.set(n,offset+3);
      buffer.set(color,offset+6);
      buffer[offset+9]=u; buffer[offset+10]=v;
      buffer[offset+11]=emit; buffer[offset+12]=glass; buffer[offset+13]=matte;
      buffer[offset+14]=print*facing;
      offset+=15;
    }
    const face=Math.floor(id/8), col=id%4, row=Math.floor(id%8/4);
    for(let j=0;j<STEPS;j++) for(let k=0;k<8;k++){
      const next=(k+1)%8;
      const a=rings[j][k], b=rings[j][next], c=rings[j+1][next], d=rings[j+1][k];
      let n=norm(cross(sub(b,a),sub(d,a)));
      const outward=sub(lerp(a,b,.5),sections[j].p);
      if(n[0]*outward[0]+n[1]*outward[1]+n[2]*outward[2]<0) n=scale(n,-1);
      const u0=(col+(1-RING[k][0])*.5)/4, u1=(col+(1-RING[next][0])*.5)/4;
      const v0=face+(row+j/STEPS)/2, v1=face+(row+(j+1)/STEPS)/2;
      const ink=k===5?1:0;
      vertex(a,n,u0,v0,ink); vertex(b,n,u1,v0,ink); vertex(c,n,u1,v1,ink);
      vertex(a,n,u0,v0,ink); vertex(c,n,u1,v1,ink); vertex(d,n,u0,v1,ink);
    }
    for(const j of [0,STEPS]){
      const p=sections[j].p;
      const n=norm(sub(p,sections[j===0?1:STEPS-1].p));
      for(let k=0;k<8;k++){
        vertex(p,n,0,0,0); vertex(rings[j][k],n,0,0,0); vertex(rings[j][(k+1)%8],n,0,0,0);
      }
    }
  }
  return offset;
}

