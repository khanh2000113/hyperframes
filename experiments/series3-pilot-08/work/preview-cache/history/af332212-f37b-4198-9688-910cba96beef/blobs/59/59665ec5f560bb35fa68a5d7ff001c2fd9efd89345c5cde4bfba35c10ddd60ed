import * as cs from "../character-system/v1";
import {composition,renderFrame} from "./scene";
import {mappingManifest,reverseManifest} from "./objects";
import {config} from "./config";
import {at} from "./events";
export const mappings={units:"540x960 world",forward:mappingManifest,reverse:reverseManifest,
 portal:{source:"Be Vietnam Pro O contours from TEST 03 atlas",target:"radial outer and inner opening",supplements:["outdoor ground lines through counter"]}};
const sample=Array.from({length:config.frames},(_,f)=>composition.sample(f));
const heading=(s:typeof sample[number],point:cs.Point):cs.Point=>
  [s.character.root[0]+(point[0]-s.character.root[0])*(s.character.facing==="right"?1:-1),point[1]];
const contact=sample.flatMap(v=>cs.contactErrors(v.character).map(c=>({...c,frame:v.frame})));
const stationary=new Map<string,cs.Point>();
let maxPlantedTargetDrift=0;
for(const v of sample) for(const c of v.character.contacts){
  if(!c.endpoint.endsWith("Foot"))continue;
  const target=heading(v,c.target), prev=stationary.get(c.id);
  if(prev) maxPlantedTargetDrift=Math.max(maxPlantedTargetDrift,cs.distance(prev,target));
  stationary.set(c.id,target);
}
const extrema=(range:[number,number])=>{
  const angles=sample.slice(...range).flatMap(({character})=>cs.solve(character.pose).legs.map(l=>{
    const [a,b]=l.origin,[c,d]=l.joint,[e,f]=l.end;
    return Math.acos(Math.max(-1,Math.min(1,((a-c)*(e-c)+(b-d)*(f-d))/(Math.hypot(a-c,b-d)*Math.hypot(e-c,f-d)))))*180/Math.PI;
  }));
  return {minimum:Math.min(...angles),mean:angles.reduce((sum,a)=>sum+a,0)/angles.length};
};
const largest=(endpoint:string)=>Math.max(0,...contact.filter(c=>c.endpoint.endsWith(endpoint)).map(c=>c.error));
const maxShift=(pick:(v:typeof sample[number])=>cs.Point)=>Math.max(...sample.slice(1).map((v,i)=>cs.distance(pick(v),pick(sample[i]))));
const freeTargetError=Math.max(...sample.flatMap(({character})=>{
  const rig=cs.solve(character.pose);
  return rig.arms.map((a,i)=>cs.distance(a.end,character.pose.hands![i]));
}));
const frames=[839,0,332,271,471,580,723,32],rendered=frames.map(renderFrame);
export const metrics={
 frames:sample.length,
 scales:[...new Set(sample.map(v=>v.character.pose.scale))],
 actualFootContactChecks:contact.filter(c=>c.endpoint.endsWith("Foot")).length,maxPlantedTargetDrift,
 maxLockedFootResidual:largest("Foot"),maxLockedHandResidual:largest("Hand"),maxFreeHandTargetResidual:freeTargetError,
 largestContactResiduals:contact.filter(c=>c.error>0.15).sort((a,b)=>b.error-a.error).slice(0,20),
 maxRootDelta:maxShift(v=>v.character.root),maxCameraDelta:maxShift(v=>v.camera.center),
 maxWorldHeadDelta:maxShift(v=>heading(v,cs.solve(v.character.pose).head)),
 averageKneeDegrees:{wakeToJacket:extrema([172,233]),outgoing:extrema([353,568]),returning:extrema([598,789])},
 actionHandoffs:composition.handoffs.map(h=>({from:h.from,to:h.to,check:h.check})),
 deterministicReSeek:frames.every((f,i)=>rendered[i]===renderFrame(f)),
 portalCrossingOffset:sample[at("traverse")].character.root[0]-sample[at("traverse")].objects[2].position[0]
};
