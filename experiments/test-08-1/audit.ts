import * as cs from "../character-system/v1";
import {renderFrame} from "./scene";
import {composition,at,isB,camera} from "./motion";
import {gateway} from "./gateway";
import {composition as original} from "../series3-pilot-08/scene";
import {composition as approved} from "../test-08-md-ab/motion";
import {renderFrame as approvedSvg} from "../test-08-md-ab/render";
import {mappingManifest,reverseManifest} from "../series3-pilot-08/objects";
import {config} from "../series3-pilot-08/config";

const beforeOut=gateway(416,camera(416));
const readyOut=gateway(496,camera(496));
export const mappings={units:"540x960 world",forward:mappingManifest,reverse:reverseManifest,
 portal:{source:"OUT from the existing Semantic Motion glyph atlas",target:"Canonical radial O widening, U/T to two pavement contours",
   glyphs:{O:{source:beforeOut.ring,target:readyOut.ring},
     U:{source:beforeOut.street[0],target:readyOut.street[0]},T:{source:beforeOut.street[1],target:readyOut.street[1]}},
   supplements:["Far rim extrusion, street drawing clipped to the front counter"]}};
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
const extrema=(range:[number,number],inventory=sample)=>{
  const angles=inventory.slice(...range).flatMap(({character})=>cs.solve(character.pose).legs.map(l=>{
    const [a,b]=l.origin,[c,d]=l.joint,[e,f]=l.end;
    return Math.acos(Math.max(-1,Math.min(1,((a-c)*(e-c)+(b-d)*(f-d))/(Math.hypot(a-c,b-d)*Math.hypot(e-c,f-d)))))*180/Math.PI;
  }));
  return {minimum:Math.min(...angles),mean:angles.reduce((sum,a)=>sum+a,0)/angles.length};
};
const originalPoses=sample.map(v=>original.sample(v.frame));
const approvalSample=(v:typeof sample[number])=>{
  const a=approved.sample(v.frame);
  return JSON.stringify(a.character)===JSON.stringify(v.character)&&JSON.stringify(a.camera)===JSON.stringify(v.camera)
    &&JSON.stringify(a.objects[1])===JSON.stringify(v.objects[1])&&approvedSvg(v.frame)===renderFrame(v.frame);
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
 approvedBVisualAndStateMatches:sample.filter(v=>isB(v.frame)&&approvalSample(v)).length,
 approvedBEventsIdentical:JSON.stringify(composition.clock.ordered.filter(e=>isB(e.frame)))===JSON.stringify(approved.clock.ordered.filter(e=>isB(e.frame))),
 spliceFrames:[210,211,388,389,390,391].map(f=>{
   const a=(isB(f)?approved:original).sample(f),v=sample[f];
   return {f,rootError:cs.distance(v.character.root,a.character.root),cameraError:cs.distance(v.camera.center,a.camera.center),
     poseIdentical:JSON.stringify(v.character.pose)===JSON.stringify(a.character.pose)};
 }),
 originalKnees:{wakeToJacket:extrema([172,210],originalPoses),outgoing:extrema([395,568],originalPoses),returning:extrema([598,789],originalPoses)},
 revisedKnees:{wakeToJacket:extrema([172,210]),outgoing:extrema([395,568]),returning:extrema([598,789])},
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

