import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {contactErrors,solve,distance,createMotionClock,type Point} from "../../character-system/v1";
import {area,type Contours} from "../../semantic-motion-system/v1";
import {composition,renderFrame} from "./scene";
import {composition as baseline} from "../v1/scene";
import {createComposer} from "../v1/composer";
import {config} from "./config";
import {at} from "./events";
import {boxOrigin,seatTop} from "./route";
import {boxAssembly,ancestors,chairGlyphs,reverse,chairPlan} from "./objects";

const frames=Array.from({length:config.frames},(_,i)=>composition.sample(i));
const max=(values:number[])=>Math.max(0,...values);
const errors=frames.flatMap(state=>contactErrors(state.character).map(c=>({...c,frame:state.frame})));
const worst=(suffix:string)=>max(errors.filter(c=>c.endpoint.endsWith(suffix)).map(c=>c.error));
const maxHandError=worst("Hand"),maxPlantError=worst("Foot"),maxSeatError=worst("pelvis");
assert(maxHandError<.01&&maxPlantError<.01&&maxSeatError<.01);
assert(frames.every(f=>f.character.pose.scale===.5015&&f.objects.length===1&&f.objects[0].id==="parcel"));
assert(composition.handoffs.every(h=>h.check.ok));
const footAnchors=new Map<string,Point>();
for(const c of errors.filter(c=>c.endpoint.endsWith("Foot"))) {
  const first=footAnchors.get(c.id);
  if(first) assert(distance(first,c.target)<.01,"Slipping foot "+c.id);
  footAnchors.set(c.id,c.target);
}
for(const f of frames){
  const h=f.character.contacts.filter(c=>c.endpoint.endsWith("Hand")),b=f.objects[0];
  const inGrip=f.frame>=at("grip")&&f.frame<=at("release");
  assert(h.length===(inGrip?2:0));
  if(inGrip) for(const [i,key] of ["near","far"].entries()){
    assert(distance(h[i].target,b.anchors[key])<.01);
    assert(distance(config.box.grips[i],[h[i].target[0]-b.position[0],h[i].target[1]-b.position[1]])<.01);
  }
}
assert(boxOrigin(at("grip"))[1]===config.floor);
assert(boxOrigin(at("carry"))[1]<config.floor-50);
assert(boxOrigin(at("ground")-1)[1]<config.floor&&boxOrigin(at("ground"))[1]===config.floor);
const grounded=boxOrigin(at("ground"));
assert(frames.slice(at("ground"),at("chair-word")+1).every(f=>distance(f.objects[0].position,grounded)<1e-8));
assert(at("ground")<at("release")&&at("release")<at("chair-word"));
const chair=chairPlan.sample(at("chair-ready"));
assert(chair.ready&&Math.min(...chair.parts.find(p=>p.id==="seat")!.contours.flat().map(p=>p[1]))===seatTop);
assert(frames.slice(at("seated")).every(f=>f.objects[0].phase==="occupied"&&f.character.contacts.some(c=>c.id==="chair-seat")));
assert(frames.slice(0,at("seated")).every(f=>!f.character.contacts.some(c=>c.id==="chair-seat")));
const filledArea=(contours:Contours)=>{
  const sizes=contours.map(c=>Math.abs(area(c))).sort((a,b)=>b-a);
  return sizes[0]-sizes.slice(1).reduce((a,b)=>a+b,0);
};
const landed=boxAssembly.sample(at("chair-word"));
const oldArea=landed.parts.reduce((sum,p)=>sum+filledArea(p.contours),0);
const splitArea=ancestors.reduce((sum,c)=>sum+filledArea(c),0);
const parcelSplitAreaError=Math.abs(oldArea-splitArea);
assert(parcelSplitAreaError<1e-6);
const shapeAreaError=max(chairGlyphs.map((glyph,i)=>{
  const wordArea=filledArea(glyph.contours);
  return max([
    Math.abs(wordArea-filledArea(reverse[i](at("chair-letters")).contours)),
    Math.abs(wordArea-filledArea(chairPlan.sample(at("chair-morph")).parts[i].contours))
  ]);
}));
assert(shapeAreaError<1e-6);
const cameraSteps=frames.slice(1).map((s,i)=>distance(s.camera.center,frames[i].camera.center));
const maxCameraStep=max(cameraSteps);
const maxRootStep=max(frames.map(f=>Math.hypot(...f.character.velocity)));
assert(maxCameraStep<8&&maxRootStep<12);
const testOrder=[220,77,337,12,254,180];
const seekHash=(f:number)=>createHash("sha256").update(renderFrame(f)).digest("hex");
const first=testOrder.map(seekHash);
const second=[...testOrder].reverse().map(seekHash).reverse();
assert.deepEqual(first,second);
assert.equal(new Set(first).size,first.length);
const constant=frames[0].character;
const alternate=createComposer({frames:3,clock:createMotionClock(24,[{id:"enter",kind:"entrance",frame:0}]),
  actions:[{id:"idle-fixture",event:"enter",controller:()=>constant}],
  objects:[],face:()=>constant.expression,camera:()=>({center:[0,0],scale:1})});
assert.equal(alternate.sample(2).character.action,"idle-fixture");
assert.equal(alternate.sample(2).objects.length,0);
assert.throws(()=>alternate.sample(-1));
assert.equal(composition.clock.ordered.length,new Set(composition.clock.ordered.map(e=>e.id)).size);
for(const cue of composition.cues) assert.equal(cue.startSample,cue.frame*1600);
function knee(p:ReturnType<typeof solve>["legs"][number]){
  const [a,b]=[p.origin,p.end].map(([x,y])=>[x-p.joint[0],y-p.joint[1]]);
  const cosine=(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b));
  return Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI;
}
function measure(source:typeof composition,a:number,b:number) {
  const samples=Array.from({length:b-a+1},(_,i)=>source.sample(a+i));
  const angles=samples.flatMap(f=>solve(f.character.pose).legs.map(knee));
  const pelvis=samples.map(f=>solve(f.character.pose).pelvis[1]);
  return {meanKneeAngle:angles.reduce((x,y)=>x+y,0)/angles.length,
    meanPelvisY:pelvis.reduce((x,y)=>x+y,0)/pelvis.length,minimumKneeAngle:Math.min(...angles),
    maximumKneeAngle:Math.max(...angles)};
}
const comparison=[["run",4,29],["carry",114,180],["chair-approach",245,311]].map(row=>{
  const [name,start,end]=row as [string,number,number];
  return {name,baseline:measure(baseline,start,end),revision:measure(composition,start,end)};
});
const metrics={
  comparison, sampledFrames:frames.length, scale:frames[0].character.pose.scale,maxHandError,maxPlantError,maxSeatError,
  stationarySupportCount:footAnchors.size, maxRootStep,maxCameraStep,parcelSplitAreaError,shapeAreaError,
  lockedHandFrames:[at("grip"),at("release")], groundedBeforeRelease:[at("ground"),at("release")],
  seatContact:[at("seated"),config.frames-1], scriptedObjectIdentity:frames[0].objects[0].id,
  seekRepeatHashesIdentical:true,alternateComposer:"Three-frame 24 fps input with a different action list and no objects"
};
const selected=[12,53,77,96,120,150,186,208,220,227,244,257,281,294,322,338,355];
const receipt={metrics,
  handoffs:composition.handoffs.map(({from,to,check,input,output})=>({from,to,check,
    input:{root:input.pose.root,contacts:input.contacts},output:{root:output.pose.root,contacts:output.contacts}})),
  samples:selected.map(f=>{
    const {camera,character,objects,events}=frames[f],body=solve(character.pose);
    return {f,camera,root:character.root,pelvis:body.pelvis,head:body.head,velocity:character.velocity,action:character.action,
      box:{...objects[0],parts:objects[0].parts.map(p=>p.id)},contacts:character.contacts,events:events.map(e=>e.id)};
  }),seekHashes: first.map((digest,i)=>({frame:testOrder[i],digest}))
};
writeFileSync("../../../out/test 07.1/contact_and_transition_evidence.json",JSON.stringify(receipt,null,2)+"\n");
console.log(JSON.stringify(metrics,null,2));

