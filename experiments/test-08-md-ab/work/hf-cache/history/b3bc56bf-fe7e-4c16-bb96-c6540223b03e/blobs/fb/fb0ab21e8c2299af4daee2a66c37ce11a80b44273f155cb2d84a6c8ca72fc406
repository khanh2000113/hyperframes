import * as cs from "../character-system/v1";
import * as s from "../semantic-motion-system/v1";
import {jacket,jacketState as originalJacket} from "../series3-pilot-08/objects";
import {composition as original} from "../series3-pilot-08/scene";
import type {ObjectState} from "../continuous-motion-composer/v1/composer";

export const START=211, END=390, FPS=30, FRAMES=END-START;
export const timing={
  folds:[235,239,247,242,247,250],
  arrivals:[264,266,272,262,266,269],
  windUp:264, reach:273, grip:290, lift:293, pullAudible:297, fit:326, release:331, free:346, settled:352
} as const;
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
export const ramp=(f:number,a:number,b:number)=>clamp((f-a)/(b-a));
export const smooth=(t:number)=>t*t*(3-2*t);
export const soft=(f:number,a:number,b:number)=>smooth(ramp(f,a,b));
export const envelope=(f:number,a:number,b:number,c:number,d:number)=>soft(f,a,b)*(1-soft(f,c,d));
export const mix=(x:number,y:number,u:number)=>x+(y-x)*u;
export const point=(a:s.Point,b:s.Point,u:number):s.Point=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];

const local=jacket.parts.map(p=>s.mapContours(p.destination,([x,y])=>[x-421,y-500]));
const fold=jacket.parts.map(p=>s.morph(p.source,p.destination,p.destination[0][0]));
const gripLocal:cs.Pair=[[-46,29],[-2,34]];

function sampleBody(f:number):cs.MotionSample {
  const source=original.sample(f).character;
  if(f<=timing.windUp||f>=timing.settled)return source;
  const {pose}=source;
  const gettingReady=envelope(f,timing.windUp,278,288,305);
  const bearing=envelope(f,289,300,315,336);
  const release=envelope(f,328,336,343,timing.settled);
  const x=pose.root[0]+5.1*gettingReady-4.0*bearing+1.8*release;
  const lean=pose.lean+8.8*gettingReady-5.7*bearing+3.8*release;
  const preferred=cs.solve(pose).pelvis[1]+3.6*gettingReady+2.3*bearing-.8*release;
  const y=cs.reachablePelvisY(x,preferred,lean,pose.feet!,cs.defaultScale);
  const head=(pose.head??0)+10*gettingReady-9.5*bearing+3.4*release;
  const free=cs.armSwing(x,y,0);
  const away=1.1*gettingReady, low=4*gettingReady;
  free[0]=[free[0][0]-away,free[0][1]+low];
  free[1]=[free[1][0]+1.5*away,free[1][1]+1.2*low];
  const restore=envelope(f,264,273,345,timing.settled);
  const hands=([0,1] as const).map(i=>point(pose.hands![i],free[i],restore)) as cs.Pair;
  return {pose:cs.poseAtPelvis(x,y,lean,pose.feet!,hands,cs.defaultScale,head,pose.footTilt),
    contacts:source.contacts.filter(c=>!c.id.startsWith("jacket-grip"))};
}

const bodies=new Map<number,cs.MotionSample>();
export function bodyPose(f:number):cs.MotionSample {
  const cached=bodies.get(f);
  if(cached)return cached;
  const sample=sampleBody(f);
  bodies.set(f,sample);
  return sample;
}
// Mid-transfer motion follows a lifted arc. The final origin is a torso-relative fabric seam.
export function clothOrigin(f:number):s.Point {
  if(f<=timing.lift)return [421,500];
  const q=ramp(f,timing.lift,timing.fit);
  const u=smooth(Math.pow(q,.93));
  const {pose}=bodyPose(f);
  const {pelvis}=cs.solve(pose);
  const seam=cs.localPoint({origin:pelvis,rotation:pose.lean},[1,-56]);
  const pull=Math.sin(Math.PI*u);
  return [mix(421,seam[0],u)+3.5*pull*(1-2*u),mix(500,seam[1],u)-25*pull];
}
export function carriedPoint([x,y]:s.Point,f:number):s.Point {
  const origin=clothOrigin(f);
  const {pose}=bodyPose(f);
  const u=soft(f,timing.lift,timing.fit);
  const angle=(pose.lean*u-15*Math.sin(Math.PI*u))*Math.PI/180;
  // Curvature grows away from the shoulder seam. Both the drawn contour and its grip use this projection.
  const trailing=7.4*envelope(f,298,312,321,343)*(Math.max(0,y)/71)**2;
  const dx=x+trailing*.89,dy=y+trailing;
  return [origin[0]+dx*Math.cos(angle)-dy*Math.sin(angle),origin[1]+dx*Math.sin(angle)+dy*Math.cos(angle)];
}
export function grip(f:number,i:0|1):s.Point {
  const {pose}=bodyPose(f);
  const mounted=cs.localPoint({origin:cs.solve(pose).pelvis,rotation:pose.lean},i===0?[-31,-37]:[10,-24]);
  return point(carriedPoint(gripLocal[i],f),mounted,soft(f,308,timing.fit));
}

function assembling(f:number,i:number):{contours:s.Contours;progress:number} {
  const first=timing.folds[i], last=timing.arrivals[i];
  if(f<=first)return {contours:jacket.parts[i].source,progress:0};
  const t=ramp(f,first,last);
  // Accelerate from a readable letter, then ease the last few pixels down like light cloth.
  const u=i===1||i===2?smooth(t)**.87:smooth(t);
  const b=Math.sin(Math.PI*u);
  const dx=[-12,-27,28,0,9,15][i];
  const lift=[17,33,27,19,15,22][i];
  const contours=s.mapContours(fold[i](u),([x,y])=>{
    const slack=clamp((y-mix(320,506,u))/Math.max(44,mix(125,71,u)));
    return [x+b*(dx*.48+dx*slack*slack*.66),
      y-b*(lift*(.65+.35*(1-slack)))+Math.sin(2*Math.PI*t)*b*slack*8];
  });
  return {contours,progress:u};
}
export function fabricState(f:number):ObjectState {
  const baseline=originalJacket(f);
  if(f<=235||f>=timing.settled)return baseline;
  const parts=jacket.parts.map(({id},i)=>{
    const shape=f<timing.lift?assembling(f,i):{contours:s.mapContours(local[i],p=>carriedPoint(p,f)),progress:1};
    return {id,...shape,locked:f>=timing.arrivals[i]};
  });
  return {...baseline,position:clothOrigin(f),parts,assemblyProgress:Math.min(...parts.map(p=>p.progress)),
    anchors:{grip0:grip(f,0),grip1:grip(f,1)}};
}






