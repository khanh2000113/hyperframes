import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import * as s from "../index";
import * as cs from "../../../character-system/v1";
import * as old from "../../../typography-object-morphing-05-1/world";
import {original as ref05} from "#legacy05";
import {original as ref051} from "#legacy051";
import {boxHinge,boxPlan,clock,makeBaseline,travel} from "./fixtures";

const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const samples=[...range(30,105),...range(122,206),...range(224,272)];
const near=(name:string,value:number,limit=1e-8)=>assert(value<=limit,name+": "+value);
const dist=cs.distance;
function compare(a:s.Contours,b:s.Contours) {
  assert.deepEqual(a.map(c=>c.length),b.map(c=>c.length));
  return Math.max(0,...a.flatMap((c,i)=>c.map((p,j)=>dist(p,b[i][j]))));
}
function parity(edition:"05"|"05.1",ref:typeof ref05) {
  const {doorPlan,stairsPlan,bikePlan,reverse}=makeBaseline(edition);
  const families=[doorPlan,stairsPlan,bikePlan];
  const frames=samples.map(f=>{
    const actual=families.map(p=>p.sample(f).parts);
    const expected=ref.mappedAt(f) as s.Contours[][];
    return Math.max(...actual.flatMap((parts,i)=>parts.map((p,j)=>compare(p.contours,expected[i][j]))));
  });
  const wheel=range(318,333).map(f=>compare(reverse(f).contours,ref.reverseAt(f)));
  const result={edition,partCount:families.reduce((a,b)=>a+b.mapping.parts.length,0),sampledFrames:samples.length,
    assemblyMaxDelta:Math.max(...frames),reverseMaxDelta:Math.max(...wheel)};
  near(edition+" assembly parity",result.assemblyMaxDelta);
  near(edition+" reverse parity",result.reverseMaxDelta);
  return result;
}
const versions=[parity("05",ref05),parity("05.1",ref051)];
const baseline=makeBaseline();

const handBind=s.bindHand(clock,{approach:"lever-approach",contact:"lever-grip",release:"lever-release",free:"lever-free"},
  {id:"door-lever",hand:1,anchor:baseline.door.handle});
let handleError=0,treadError=0,glyphError=0,bikeError=0;
for(const f of range(72,93)) {
  const pose=old.actor(f);
  const [x,y]=cs.solve(pose).pelvis;
  const freePose={...pose,hands:cs.armSwing(x,y,0)};
  const hand=handBind({pose:freePose,contacts:[]},f);
  const contact=cs.contactErrors(hand)[0];
  handleError=Math.max(handleError,contact.error,dist(contact.target,old.handle(f)));
}
const glyphBind=s.bindHand(clock,{approach:"door-approach",contact:"door-touch",release:"d-start",free:"leaf-start"},
  {id:"d-outline",hand:1,anchor:baseline.glyphEdge});
let legacyGlyphAnchorDelta=0;
for(const f of range(36,38)){
  const pose=old.actor(f),[x,y]=cs.solve(pose).pelvis;
  const locked=glyphBind({pose:{...pose,hands:cs.armSwing(x,y,0)},contacts:[]},f);
  glyphError=Math.max(glyphError,cs.contactErrors(locked)[0].error);
  legacyGlyphAnchorDelta=Math.max(legacyGlyphAnchorDelta,dist(baseline.glyphEdge(f),old.doorTouch(f)));
}
old.STAIR_EVENTS.forEach((f,i)=>{
  const locked=baseline.stairsPlan.sample(f).parts[i];
  const top=Math.min(...locked.contours.flat().map(p=>p[1]));
  const offset=baseline.stairConfig.soleRadius;
  assert(locked.locked);
  for(const frame of range(f,old.STAIR_EVENTS[i+1]??205)){
    const target=baseline.treadFeet[i](frame).point;
    treadError=Math.max(treadError,dist(target,cs.solve(old.actor(frame)).legs[i%2].end),
      Math.abs(top-target[1]-offset));
  }
});
const ride=s.createRide(baseline.cycle);
for(const f of range(270,307)){
  const sample=ride(f), oldPose=old.actor(f);
  bikeError=Math.max(bikeError,...cs.contactErrors(sample).map(c=>c.error),
    ...sample.pose.feet!.map((p,i)=>dist(p,oldPose.feet![i])),
    ...sample.pose.hands!.map((p,i)=>dist(p,oldPose.hands![i])),
    dist(cs.solve(sample.pose).pelvis,cs.solve(oldPose).pelvis));
}
near("Door grip",handleError);
near("Stair plants",treadError);
near("Bike grips, pedals and saddle",bikeError);
near("Rendered glyph edge contact",glyphError);
for (const plan of [baseline.doorPlan,baseline.stairsPlan,baseline.bikePlan,boxPlan]) {
  const {start,ready}=plan.timing;
  assert(!plan.sample(start-1).ready&&plan.sample(ready).ready);
  assert(plan.sample(ready).parts.every(p=>p.locked));
}
const ready=boxPlan.sample(44),open=boxPlan.sample(68);
const lid0=ready.parts[1].contours,lid1=open.parts[1].contours;
const lidMove=Math.max(...lid0.flatMap((c,i)=>c.map((p,j)=>dist(p,lid1[i][j]))));
assert(lidMove>50&&compare(ready.parts[0].contours,open.parts[0].contours)===0);
const observed=s.transformPoint(boxHinge,{origin:boxHinge,rotation:-42});
near("BOX hinge fixed",dist(observed,boxHinge));
assert(!boxPlan.sample(49).activated&&boxPlan.sample(50).activated);
assert.throws(()=>s.requires(clock,"bike-touch","word-ready"));
assert.throws(()=>s.typeset("🙂",0,0,100,100));
assert.throws(()=>s.readGlyphAtlas({A:{advance:3,contours:[[[0,1,2],[1,3],[4,3]]]}}));
assert.throws(()=>s.morph([],[[[0,0]]]));
const cycles=range(270,307).map(f=>Math.abs(baseline.cycle.wheelRotation(f)*44-travel(f)));
near("Wheel displacement",Math.max(...cycles));
const tire=baseline.bikePlan.sample(318).parts.find(p=>p.id==="front-tire")!;
const onRelease=baseline.reverse(318).contours;
near("Front tire release footprint",Math.abs(s.area(tire.contours[0])-s.area(onRelease[0])),1e-6);
// The correspondence meshes may subdivide differently. Sample the actual source and target boundaries.
for(const [a,b] of [[tire.contours,onRelease],[baseline.finalO,baseline.reverse(333).contours]]){
  const y=a[0].reduce((sum,p)=>sum+p[1],0)/a[0].length;
  near("Reverse silhouette left",Math.abs(s.horizontalEdge(a,y)-s.horizontalEdge(b,y)),1e-7);
  near("Reverse silhouette right",Math.abs(s.horizontalEdge(a,y,"right")-s.horizontalEdge(b,y,"right")),1e-7);
}
const sequence=[38,333,64,0,195,264,38,333,64,0,195,264].map(f=>{
  const payload=[baseline.doorPlan.sample(f),baseline.stairsPlan.sample(f),baseline.bikePlan.sample(f),baseline.reverse(f)];
  return {frame:f,hash:createHash("sha256").update(JSON.stringify(payload)).digest("hex")};
});
assert.deepEqual(sequence.slice(0,6),sequence.slice(6));
const result={
  versions,contacts:{handleError,treadError,bikeError,glyphError,legacyGlyphAnchorDelta},
  causality:{doorReady:64,doorOpen:74,firstTreadReady:138,firstPlant:140,tireLock:245,bikeReady:252,mount:270,
    reverseStart:318,letterReady:333,boxReady:44,boxOpen:50},
  box:{mappedParts:3,hinge:boxHinge,lidMove,bodyStationary:true},
  sfx:s.soundCues(clock),deterministicPointSamples:sequence
};
writeFileSync("validation/validation_results.json",JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify({versions,contacts:result.contacts,box:result.box,seekHashesIdentical:true},null,2));

