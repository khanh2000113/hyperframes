import * as b from "../character-typography-04/world";


import {type Pose} from "../character-typography-04/rig";
import {type Point,glyphPoint,horizontalEdge,flow,mix,out,pointMix,soft,step,recoil} from "../character-typography-03/geometry";
import timeline from "./events.json";
export const cue={...timeline,chain:timeline.catch+timeline.chainDelayFrames};
export {PAPER,INK,VIOLET,FPS,FRAMES,surfaceTrack,fragmentPortal,fragments,outline,type Shape} from "../character-typography-04/world";

type Pair=[Point,Point];
const scale=.59;
const strokeRadius=4*scale;
const handY=765;
const blendPair=(a:Pair,b:Pair,t:number):Pair=>[pointMix(a[0],b[0],t),pointMix(a[1],b[1],t)];
function poseBlend(a:Pose,b:Pose,t:number):Pose{
  return {...a,root:pointMix(a.root,b.root,t),scale:mix(a.scale,b.scale,t),lean:mix(a.lean,b.lean,t),
    crouch:mix(a.crouch,b.crouch,t),head:mix(a.head??0,b.head??0,t),feet:blendPair(a.feet!,b.feet!,t),
    hands:blendPair(a.hands!,b.hands!,t),footTilt:[mix(a.footTilt?.[0]??0,b.footTilt?.[0]??0,t),
      mix(a.footTilt?.[1]??0,b.footTilt?.[1]??0,t)]};
}

export function pressure(f:number){
  const loading=step(f,cue.brace,cue.bend,soft);
  const unloading=step(f,cue.stopUnload,cue.stopRelease,soft);
  const rebound=recoil(f,cue.rebound,-16,11)*(1-step(f,54,60,soft));
  return 62*loading*(1-unloading)+rebound;
}
export function obstacle(f:number){
  const glyphs=b.obstacle(f);
  glyphs[0]={...glyphs[0],pressure:pressure(f)};
  return glyphs;
}
export function stopAnchor(f:number):Point{
  return [horizontalEdge(b.outline(obstacle(f)[0]),handY)-strokeRadius,handY];
}

export const supportW=b.supportW;
export const platformLocalContact=[.09,.002] as const;
export const pullAnchor=(f:number)=>b.pull(f,true);
export const chainFrames=[0,0,0,2,4,6].map(delay=>cue.chain+delay);
export function bottom(f:number){
  const glyphs=b.bottom(f);
  if(f<cue.tension) return glyphs;
  const waiting=b.bottom(cue.tension), resting=b.bottom(285);
  return glyphs.map((g,i)=>{
    if(i<2) return g;
    const start=chainFrames[i];
    const t=step(f,start,start+13,out);
    const a=waiting[i],z=resting[i];
    return {...g,x:mix(a.x,z.x,t)+recoil(f,start+11,5,10),y:mix(a.y,z.y,t)+recoil(f,start+11,-6,10),
      angle:mix(a.angle??0,z.angle??0,t),};
  });
}
export function upper(f:number){
  const glyphs=b.upper(f);
  if(f<cue.catch) return glyphs;
  const waiting=b.upper(cue.catch),resting=b.upper(288);
  return glyphs.map((g,i)=>{
    if(i>=5)return g;
    const start=cue.chain+3+i*2,t=step(f,start,start+13,soft);
    return {...g,x:mix(waiting[i].x,resting[i].x,t),y:mix(waiting[i].y,resting[i].y,t)+recoil(f,cue.finalSeat+i,-4,10),
      angle:mix(waiting[i].angle??0,resting[i].angle??0,t)};
  });
}
export const supportI=b.supportI;

function wPose(f:number):Pose{
  const a=b.actor(Math.min(f,107));
  const live=supportW(f),base=supportW(Math.min(f,107));
  const dx=live[0]-base[0],dy=live[1]-base[1];
  const compress=step(f,85,cue.compressW,soft)*(1-step(f,90,101,soft));
  const shift=step(f,cue.transferW,cue.exitW,soft);
  const travel:Point=[dx+5*shift,dy];
  const p:Pose={...a,root:[a.root[0]+travel[0],a.root[1]+travel[1]],
    crouch:a.crouch+4*compress-12*shift,
    lean:a.lean+8*shift,feet:[live,[a.feet![1][0]+dx,a.feet![1][1]+dy]],
    hands:a.hands!.map(([x,y])=>[x+travel[0],y+travel[1]]) as Pair,
    footTilt:[b.fragments(f)[0].angle??0,a.footTilt?.[1]??0]};
  const toLedge=step(f,105,cue.ledgeRecovery,soft);
  const ledge=b.actor(Math.max(108,f));
  const blended=poseBlend(p,ledge,toLedge);
  if(f<=cue.exitW) blended.feet![0]=live;
  else {
    const exit=step(f,cue.exitW,cue.ledgeRecovery,soft);
    const origin=supportW(cue.exitW),raw=ledge.feet![0];
    const foot=pointMix(origin,raw,exit);
    foot[1]-=11*Math.sin(Math.PI*exit);
    blended.feet![0]=foot;
  }
  return blended;
}
export function actor(f:number):Pose{
  if(f>=cue.landW&&f<=cue.ledgeRecovery) return wPose(f);
  if(f>=cue.brace&&f<cue.stopRecovery){
    const original=b.actor(f), hand=stopAnchor(f);
    const drift=hand[0]-b.push(f,true)[0];
    const attached=1-step(f,cue.stopRelease,cue.stopRecovery,soft);
    const p={...original,root:[original.root[0]+drift*.68*attached,original.root[1]] as Point,
      hands:[original.hands![0],pointMix(original.hands![1],hand,attached)] as Pair};
    return p;
  }
  if(f>=cue.landI){
    const p=b.actor(f);
    const settle=step(f,cue.finalSeat,326,soft);
    return {...p,lean:mix(p.lean,-2,settle),head:mix(p.head??0,0,settle),
      crouch:mix(p.crouch,13,settle)};
  }
  return b.actor(f);
}

export function camera(f:number){
  const camera=b.camera(f);
  const active=step(f,139,154,soft)*(1-step(f,183,196,soft));
  const pathX=flow(f,[[139,580],[153,662],[166,710],[177,748],[188,845],[196,916]]);
  const pathY=flow(f,[[139,760],[153,725],[166,713],[177,704],[188,749],[196,750]]);
  const logScale=flow(f,[[139,Math.log(.92)],[153,Math.log(1.08)],[164,Math.log(1.94)],
    [175,Math.log(3.02)],[177,Math.log(3.07)],[180,Math.log(2.86)],
    [188,Math.log(1.42)],[196,Math.log(1.14)]]);
  const end=step(f,cue.finalSeat,329,soft);
  return {x:mix(camera.x,pathX,active),y:mix(camera.y,pathY,active),
    scale:mix(camera.scale,Math.exp(logScale),active),roll:mix(camera.roll,0,.8*active+.2*end)};
}

