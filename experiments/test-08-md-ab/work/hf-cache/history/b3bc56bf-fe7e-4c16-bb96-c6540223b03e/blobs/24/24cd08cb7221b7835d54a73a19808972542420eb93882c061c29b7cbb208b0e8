import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import * as cs from "../character-system/v1";
import {composition as baseline,renderFrame as A} from "../series3-pilot-08/scene";
import {composition,clock} from "./motion";
import {renderFrame as B} from "./render";
import {START,END,FPS,FRAMES,timing,grip,clothOrigin} from "./cloth";

const base=(f:number)=>baseline.sample(f);
const revised=(f:number)=>composition.sample(f);
const data=Array.from({length:FRAMES},(_,i)=>revised(START+i));
const feet=data.flatMap(s=>cs.contactErrors(s.character).filter(c=>c.endpoint.endsWith("Foot")));
const hands=data.flatMap(s=>cs.contactErrors(s.character).filter(c=>c.endpoint.endsWith("Hand")).map(c=>({...c,frame:s.frame})));
const worst=[...hands].sort((a,b)=>b.error-a.error)[0];
const maxFoot=Math.max(...feet.map(c=>c.error));
const maxHand=worst.error;
const maxAnchorMismatch=Math.max(...data.filter(s=>s.frame>=timing.grip&&s.frame<=timing.release).flatMap(({objects,character})=>
  character.contacts.filter(c=>c.endpoint.endsWith("Hand")).map(c=>cs.distance(objects[1].anchors[c.endpoint==="leftHand"?"grip0":"grip1"],c.target))));
const seam=[START-1,START,START+1,END-2,END-1,END,END+1].map(f=>({
  frame:f,svg:A(f)===B(f),state:JSON.stringify(base(f).character)===JSON.stringify(revised(f).character),
  camera:JSON.stringify(base(f).camera)===JSON.stringify(revised(f).camera),
  objects:JSON.stringify(base(f).objects)===JSON.stringify(revised(f).objects)
}));
const trace=[239,249,259,269,280,290,299,309,319,326,334,344,357].map(f=>{
  const a=base(f),b=revised(f);
  return {frame:f,baseJacket:a.objects[1].position,revisedJacket:clothOrigin(f),grips:[grip(f,0),grip(f,1)],
    lean:[a.character.pose.lean,b.character.pose.lean],head:[a.character.pose.head,b.character.pose.head],
    scale:[a.camera.scale,b.camera.scale],partProgress:b.objects[1].parts.map(p=>p.progress??null)};
});
const rendered=data.map(s=>B(s.frame));
const values={
  sourceStartInclusive:START,sourceEndExclusive:END,fps:FPS,frames:FRAMES,
  scaleValues:[...new Set(data.map(s=>s.character.pose.scale))],
  maxLockedFootError:maxFoot,maxLockedHandError:maxHand,worstHandError:worst,maxAnchorMismatch,
  feetSamples:feet.length,handSamples:hands.length,
  plantedTargetParity:data.every(s=>JSON.stringify(s.character.contacts.filter(c=>c.endpoint.endsWith("Foot")))===JSON.stringify(base(s.frame).character.contacts.filter(c=>c.endpoint.endsWith("Foot")))),
  baselineHandoffs:baseline.handoffs.length,revisedHandoffs:composition.handoffs.map(({from,to,check})=>({from,to,check})),
  exactBoundaries:seam,trace,deterministicResampling:[347,225,271,302,328].every(f=>B(f)===rendered[f-START])
};
const out="../../out/test 08-md-ab/";
writeFileSync(out+"motion_validation.json",JSON.stringify(values,null,2)+"\n");
const cues=clock.ordered.filter(e=>e.sfx&&e.frame>=START&&e.frame<END).map(e=>({...e,sourceFrame:e.frame,frame:e.frame-START}));
writeFileSync("events.json",JSON.stringify(Object.fromEntries(cues.map(({id,frame,sfx})=>[id,{frame,sfx}])),null,2)+"\n");
writeFileSync(out+"motion_event_timeline.json",JSON.stringify({timing,sourceStart:START,sourceEnd:END,events:cues},null,2)+"\n");
console.log({maxFoot,maxHand,maxAnchorMismatch,worst,seam,trace});
assert(maxFoot<.01&&maxHand<.01&&maxAnchorMismatch<.01);
assert(seam.every(s=>s.svg&&s.state&&s.camera&&s.objects));

