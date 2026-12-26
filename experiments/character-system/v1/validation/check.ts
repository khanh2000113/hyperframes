import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import * as cs from "../index";
import * as prior from "../../../typography-object-morphing-05-1/world";
import {doorProject as priorProjection,bikeTravel,pedalAngle,DOOR_TOP,HINGE,HANDLE_Y,
  RADIUS,doorWord} from "../../../typography-object-morphing-05/world";
import {expressionAt,expressionKeys} from "../../../typography-object-morphing-05-1/expression_track";
import rawEvents from "../../../typography-object-morphing-05-1/events.json";
import priorScale from "../../../typography-object-morphing-05-1/character_scale.json";
import {horizontalEdge} from "../../../character-typography-03/geometry";
import cues from "../../../../out/test 05.1/sfx_cue_sheet.json";

const here=process.cwd();
const hash=(relative:string)=>createHash("sha256").update(readFileSync(join(here,relative))).digest("hex");
const each=(start:number,end:number)=>Array.from({length:end-start+1},(_,i)=>start+i);
const delta=cs.distance;
const max=(values:number[])=>Math.max(0,...values);
const assertNear=(name:string,value:number,limit=1e-8)=>assert(value<=limit,name+": "+value);
const maximumContact=(controller:cs.Controller,start:number,end:number)=>
  max(each(start,end).flatMap(f=>cs.contactErrors(controller(f)).map(c=>c.error)));
const poseDelta=(p:cs.Pose,q:cs.Pose)=>{
  const a=cs.solve(p),b=cs.solve(q);
  return max([delta(a.pelvis,b.pelvis),delta(a.head,b.head),
    ...a.arms.flatMap((l,i)=>[delta(l.joint,b.arms[i].joint),delta(l.end,b.arms[i].end)]),
    ...a.legs.flatMap((l,i)=>[delta(l.joint,b.legs[i].joint),delta(l.end,b.legs[i].end)]),
    ...([0,1] as const).map(i=>Math.abs((p.footTilt?.[i]??0)-(q.footTilt?.[i]??0)))]);
};
assert.equal(hash("../../character-typography-04/rig.ts"),cs.identity.rigSha256);
assert.equal(hash("../../typography-object-morphing-05-1/expressions.ts"),cs.identity.facePresetSha256);
assert.equal(cs.defaultScale.factor,priorScale.scale);
assert.equal(cs.defaultScale.factor,prior.SCALE);
assert(Object.isFrozen(cs.geometry.hips[0]));
assert(Object.isFrozen(cs.presets.NEUTRAL));
assert.throws(()=>cs.createScale(0));
assert.throws(()=>cs.createMotionClock(30,[{id:"x",kind:"test",frame:0,after:["x"]}]));
assert.throws(()=>cs.createMotionClock(30,[{id:"x",kind:"test",frame:0,after:["missing"]}]));
assert.throws(()=>cs.createFootTrack([]));

const clock=cs.createMotionClock(30,Object.entries(rawEvents).map(([id,event])=>({
  id,kind:"TEST 05.1",frame:event.frame,after:"after" in event?[event.after]:undefined,
  sfx:"sfx" in event?event.sfx as unknown as cs.SoundCue:undefined
})));
const toSound=cs.series2CueMap(clock);
const sound=cs.soundCues(clock);
assert.equal(sound.length,cues.cues.length);
for(const cue of cues.cues) {
  const v=sound.find(c=>c.event===cue.event)!;
  assert(v);
  assert.equal(v.startSample,cue.startSample);
  assert.equal(v.frame,cue.frame);
  assert.deepEqual(toSound[cue.event].sfx,v.sfx);
}
const soundRender=JSON.parse(execFileSync("python",["validation/check_sound.py"],{
  input:JSON.stringify(toSound),encoding:"utf8"
}));
const faceClock=cs.createMotionClock(30,[
  ...clock.ordered,
  ...expressionKeys.slice(1).map(([frame],i)=>({id:"expression-"+i,kind:"expression",frame})),
  ...[61,214,351].map(frame=>({id:"blink-"+frame,kind:"blink",frame}))
]);
const face=cs.createExpressionTrack(faceClock,"NEUTRAL",expressionKeys.slice(1).map(([,expression,transitionFrames],i)=>({
  event:"expression-"+i,expression,transitionFrames
})),[61,214,351].map(f=>({event:"blink-"+f})));
const faceDelta=max(each(0,359).flatMap(f=>Object.values(face(f)).map((v,i)=>Math.abs(v-Object.values(expressionAt(f))[i]))));
assertNear("Face parameters vs TEST 05.1",faceDelta);
const attachmentError=max(each(0,359).map(f=>{
  const p=prior.actor(f),t=cs.headAttachment(p);
  assert.equal(t.scale,cs.defaultScale.factor);
  assert.equal(t.rotation,p.lean+(p.head??0));
  const markup=cs.renderCharacterSvg(p,face(f));
  assert.equal((markup.match(/<ellipse /g)??[]).length,2);
  return delta([t.x,t.y],cs.solve(p).head);
}));
assertNear("Head attachment",attachmentError);
assert.equal((cs.renderCharacterSvg(prior.actor(0),"faceless").match(/<ellipse /g)??[]).length,0);

const footTracks=prior.walkingTracks.map((track,i)=>cs.createFootTrack(track.map(([land,x,surface,liftOff,clearance])=>({
  id:"foot-"+i+"-"+land,land,liftOff,clearance,riseFraction:land===prior.e.stair2?.72:.88,
  anchor:cs.floorFoot(x,surface,cs.defaultScale.soleRadius)
})))) as [ReturnType<typeof cs.createFootTrack>,ReturnType<typeof cs.createFootTrack>];
const footTargetDifference=max(each(0,257).flatMap(f=>footTracks.flatMap((track,i)=>[
  delta(track(f).point,prior.actor(f).feet![i]),Math.abs(track(f).tilt-prior.actor(f).footTilt![i])
])));
assertNear("TEST 05.1 foot targets",footTargetDifference);

const floor=(x:number,y=220)=>cs.floorFoot(x,y,cs.defaultScale.soleRadius);
const testTracks:[ReturnType<typeof cs.createFootTrack>,ReturnType<typeof cs.createFootTrack>]=[
  cs.createFootTrack([{id:"A",land:0,anchor:floor(58)},{id:"C",land:12,liftOff:3,clearance:12,anchor:floor(105)},
    {id:"E",land:27,liftOff:20,clearance:13,anchor:floor(151)}]),
  cs.createFootTrack([{id:"B",land:0,anchor:floor(78)},{id:"D",land:20,liftOff:12,clearance:15,anchor:floor(129)},
    {id:"F",land:32,liftOff:27,clearance:9,anchor:floor(168)}])
];
const route=(f:number)=>cs.sampleRootTrack(f,[[0,67],[12,94],[20,121],[27,145],[32,152],[39,155]]);
const ground={
  feet:testTracks,rootX:route,preferredPelvis:(f:number)=>166+4*cs.phase(f,20,32),
  hands:(f:number,x:number,y:number)=>cs.armSwing(x,y,cs.sampleRootTrack(f,[[0,0],[12,1],[20,-1],[27,.5],[32,0]]))
};
const run=cs.createGroundedController({...ground,lean:()=>10});
const brake=cs.createGroundedController({...ground,lean:f=>10-15*cs.phase(f,20,33)});
const runBrake=cs.inspectHandoff(run,brake,{frame:20});
assert(runBrake.ok);
const composed=cs.composeActions(run,[{controller:brake,handoff:{frame:20}}]);
const sameFloorError=maximumContact(composed,0,42);
assertNear("Independent grounded foot plants",sameFloorError);
const idle=cs.createGroundedController({feet:[cs.createFootTrack([{id:"idle-left",land:0,anchor:floor(142)}]),
  cs.createFootTrack([{id:"idle-right",land:0,anchor:floor(168)}])],rootX:()=>155,preferredPelvis:()=>166,lean:()=>0});
assertNear("Idle stance",maximumContact(idle,0,20));
const stairConfig:cs.GroundedConfig={
  feet:footTracks,rootX:f=>prior.actor(f).root[0],lean:f=>prior.actor(f).lean,
  preferredPelvis:f=>cs.solve(prior.actor(f)).pelvis[1],
  hands:f=>prior.actor(f).hands!
};
const stairsWithWalk=cs.createGroundedController(stairConfig);
const deckWalking=cs.createGroundedController({...stairConfig,hands:(f,x,y)=>{
  const weight=cs.phase(f,prior.e.topLand,prior.e.topLand+10);
  const start=stairConfig.hands!(f,x,y),end=cs.armSwing(x,y,0);
  return start.map(([a,b],i)=>[a+(end[i][0]-a)*weight,b+(end[i][1]-b)*weight]) as cs.Pair;
}});
const stairDeck=cs.inspectHandoff(stairsWithWalk,deckWalking,{frame:prior.e.topLand});
assert(stairDeck.ok);
const reconstructedStairContact=maximumContact(stairsWithWalk,129,220);
assertNear("Reconstructed stairs",reconstructedStairContact);
const platform=(f:number)=>({origin:[300+f*.3,220-f*.12] as cs.Point,rotation:f*.6});
const platformFeet:cs.Point[]=[[-13,0],[13,0]];
const platformTracks=platformFeet.map((local,i)=>cs.createFootTrack([{id:"platform-"+i,land:0,
  anchor:cs.surfaceFoot(platform,local,cs.defaultScale.soleRadius)}])) as typeof footTracks;
const platformActor=cs.createGroundedController({feet:platformTracks,rootX:f=>platform(f).origin[0],
  preferredPelvis:f=>platform(f).origin[1]-53,lean:()=>0});
const platformError=maximumContact(platformActor,0,24);
assertNear("Rotating platform attachment",platformError);

const door=cs.createDoor({hingeX:HINGE,top:DOOR_TOP,handle:[355,HANDLE_Y],angle:prior.doorAngle});
const doorDelta=max(each(72,101).flatMap(f=>[
  delta(door.handle(f),prior.handle(f)),delta(door.project([338,660],f),priorProjection([338,660],f))
]));
assertNear("Door projection vs TEST 05.1",doorDelta);
const glyphAnchor=(f:number):cs.Point=>{
  const y=557,x=horizontalEdge(doorWord[0].contours,y);
  return [x+prior.pressDoor([x,y],f)-cs.defaultScale.soleRadius,y];
};
const glyphLock=(f:number)=>cs.applyHandContact({pose:prior.actor(f),contacts:[]},f,{
  id:"D",hand:1,anchor:glyphAnchor,approachStart:29,lockStart:clock.frame("glyphTouch"),
  releaseStart:clock.frame("doorDeform"),releaseEnd:47
});
const glyphError=maximumContact(glyphLock,clock.frame("glyphTouch"),clock.frame("doorDeform"));
assertNear("Shared physical glyph anchor",glyphError);
assert(clock.frame("glyphTouch")<clock.frame("doorDeform"));
const forearm=(f:number):cs.MotionSample=>{
  const pose=prior.actor(f),[x,y]=cs.solve(pose).pelvis,free=cs.armSwing(x,y,0);
  return {pose:{...pose,hands:[pose.hands![0],free[1]]},contacts:[]};
};
const gripWindow={id:"lever",hand:1 as const,anchor:door.handle,approachStart:65,lockStart:clock.frame("handleGrab"),
  releaseStart:clock.frame("handleRelease"),releaseEnd:98};
const doorGrip=(f:number)=>cs.applyHandContact(forearm(f),f,gripWindow);
const doorError=maximumContact(doorGrip,clock.frame("handleGrab"),clock.frame("handleRelease"));
assertNear("Door handle contact",doorError);
const preOpenDoor=cs.createDoor({hingeX:HINGE,top:DOOR_TOP,handle:[355,HANDLE_Y],angle:()=>0});
const grabbing=(f:number)=>cs.applyHandContact(forearm(f),f,{
  id:"lever",hand:1,anchor:preOpenDoor.handle,approachStart:65,lockStart:clock.frame("handleGrab"),
  releaseStart:clock.frame("hingeOpen"),releaseEnd:clock.frame("hingeOpen")
});
const grabPull=cs.inspectHandoff(grabbing,doorGrip,{frame:clock.frame("hingeOpen")});
assert(grabPull.ok);
const releaseStart=clock.frame("handleRelease");
const releasing=(f:number)=>cs.applyHandContact(forearm(f),f,{...gripWindow,approachStart:releaseStart,lockStart:releaseStart});
assert.equal(releasing(releaseStart+1).contacts.length,0);
assert.deepEqual(releasing(98).pose.hands,forearm(98).pose.hands);
const pullRelease=cs.inspectHandoff(doorGrip,releasing,{frame:releaseStart});
assert(pullRelease.ok);

const cycle=cs.createCycle({travel:bikeTravel,angle:f=>pedalAngle(Math.max(prior.e.ride,Math.min(f,prior.e.dismount))),
  wheelRadius:RADIUS,pedalRadius:prior.PEDAL_RADIUS,crank:prior.CRANK,saddle:prior.SEAT,grips:prior.BARS});
const ride=cs.createRide(cycle,{
  tilt:f=>{
    const a=7*Math.cos(pedalAngle(f))*cs.phase(f,prior.e.ride,prior.e.ride+5)*(1-cs.phase(f,prior.e.dismount-4,prior.e.dismount));
    return [a,-a];
  }
});
const entry:cs.MotionSample={pose:prior.actor(257),contacts:footTracks.map((track,i)=>{
  const p=track(257);
  assert(p.plant);
  return {id:p.plant,endpoint:i===0?"leftFoot":"rightFoot",target:p.point};
})};
const mount=cs.createMount(cycle,ride,{start:257,approach:entry,pedalLift:[258,260],pedalLiftHeight:[16,13],
  handReachStart:258,barGrab:prior.e.barGrab,mount:prior.e.mount,pelvisLift:9});
const cyclePoseDifference=max(each(257,prior.e.dismount).map(f=>poseDelta(prior.actor(f),mount(f).pose)));
assertNear("Mount and cycle vs TEST 05.1",cyclePoseDifference);
const cycleLockError=maximumContact(mount,257,prior.e.dismount);
assertNear("Object-relative cycle contacts",cycleLockError);
const mountRide=cs.inspectHandoff(mount,ride,{frame:prior.e.mount});
assert(mountRide.ok);
const cycleWheelError=max(each(prior.e.ride,prior.e.dismount).map(f=>Math.abs(cycle.wheelRotation(f)*RADIUS-bikeTravel(f))));
assertNear("Rolling distance",cycleWheelError);
assert.throws(()=>cs.composeActions(run,[{controller:f=>{
  const sample=brake(f);
  return {...sample,pose:{...sample.pose,scale:.8}};
},handoff:{frame:20}}]));

const reference=each(0,359).map(prior.actor);
const identityError=max([...reference,...each(0,42).map(f=>composed(f).pose)].flatMap(p=>{
  const state=cs.solve(p);
  assert(p.scale===cs.defaultScale.factor);
  return (["arms","legs"] as const).flatMap(kind=>state[kind].flatMap(({origin,joint,end},i)=>[
    Math.abs(delta(origin,joint)/p.scale-cs.boneLengths[kind][i][0]),
    Math.abs(delta(joint,end)/p.scale-cs.boneLengths[kind][i][1])
  ]));
}));
assertNear("Bone lengths",identityError);
assertNear("Flight arc midpoint",delta(cs.flightArc([0,0],[8,0],3,.5),[4,-3]));
const result={
  version:cs.identity.version,scale:cs.scaleProvenance,identityError,faceDelta,attachmentError,footTargetDifference,
  testedLocomotion:{sameFloorError,independentIdle:true,platformError,reconstructedStairContact},
  testedContacts:{doorDelta,glyphError,doorError,cyclePoseDifference,cycleLockError,cycleWheelError},
  handoffs:{runBrake,grabPull,pullRelease,stairDeck,mountRide},
  integration:{series2CueCount:sound.length,checkedCueStartSamples:true,offlineSeries2Mix:soundRender,
    physicalTypography:"Actual DOOR outlines and deformation sampled at the wrist",
    typographyMorphing:"Shared projection and cycle anchors compared against TEST 05.1",
    nativeHyperFrames:"UNVERIFIED",effectLibrary:"UNVERIFIED",
    legacyFaceless:"Direct shared rig with face layer omitted"},
  snapshots:reference.length
};
writeFileSync(join(here,"validation","validation_results.json"),JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify(result,null,2));

