import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {design,distance,lengths,solve} from "../character-typography-04/rig";
import {actor,bar,bikeTouch,bikeTravel,camera,cameraKeys,doorAngle,doorTouch,e,handle,pedal,
  SCALE,seat,stairAnchor,stairEnd,stairStart,STAIR_EVENTS,wheelRotation} from "./world";
import events from "./events.json";

const out=new URL("../../out/test 05/",import.meta.url);
const write=(name:string,data:unknown)=>writeFileSync(new URL(name+".json",out),JSON.stringify(data,null,2)+"\n");
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const frames=range(0,359);
const poses=frames.map(actor), solved=poses.map(solve);
const max=(list:number[],fn:(f:number)=>number)=>list.reduce((record,frame)=>{
  const value=fn(frame);
  return value>record.value?{frame,value}:record;
},{frame:list[0],value:0});
const contact=(from:number,to:number,kind:"arms"|"legs",index:number,target:(f:number)=>[number,number])=>
  max(range(from,to),f=>distance(solved[f][kind][index].end,target(f)));
const check=(value:number,requirement:string,tolerance=.01)=>{
  if(value>tolerance) throw new Error(requirement+" exceeds tolerance: "+value);
};

const geometryError=max(frames,f=>Math.max(...(["arms","legs"] as const).flatMap(kind=>
  solved[f][kind].flatMap(({origin,joint,end},i)=>
    [Math.abs(distance(origin,joint)/SCALE-lengths[kind][i][0]),
     Math.abs(distance(joint,end)/SCALE-lengths[kind][i][1])]))));
check(geometryError.value,"arm and leg length error");

const orderedEvents=Object.entries(events).map(([name,event])=>{
  const after="after" in event?event.after:undefined;
  if(after&&event.frame<=events[after as keyof typeof events].frame) throw new Error("Invalid order for "+name);
  return {name,...event};
}).sort((a,b)=>a.frame-b.frame);
const glyph=contact(e.glyphTouch,e.doorDeform-1,"arms",1,doorTouch);
const grip=contact(e.handleGrab,e.handleRelease,"arms",1,handle);
const bikeGlyph=contact(e.bikeTouch,e.bikeTouch,"arms",1,()=>bikeTouch);
check(glyph.value,"Door glyph wrist");
check(grip.value,"Door handle wrist");
check(bikeGlyph.value,"Bike glyph wrist");
const stairs=STAIR_EVENTS.map((frame,index)=>{
  const until=STAIR_EVENTS[index+1]??e.topLand;
  const anchor=stairAnchor(index);
  const error=contact(frame,until,"legs",index%2,()=>anchor);
  check(error.value,"Tread "+(index+1)+" plant");
  return {tread:index+1,morphStarts:stairStart(index),geometryReady:stairEnd(index),
    foot:index%2,plantedFramesInclusive:[frame,until],anchor,error};
});
const bars=[0,1].map(i=>contact(e.barGrab,e.dismount,"arms",i,f=>bar(f,i)));
const pedals=[0,1].map(i=>contact(e.mount,e.dismount,"legs",i,f=>pedal(f,i)));
const seatError=max(range(e.mount,e.dismount),f=>distance(solved[f].pelvis,[seat(f)[0],seat(f)[1]-3]));
const rollingError=max(range(e.ride,e.dismount),f=>Math.abs(bikeTravel(f)-44*wheelRotation(f)));
[...bars,...pedals,seatError,rollingError].forEach(result=>check(result.value,"Bicycle constraint"));
const footTargetError=max(frames,f=>Math.max(...solved[f].legs.map((limb,i)=>distance(limb.end,poses[f].feet![i]))));
const gripTrace=range(e.handleGrab,e.handleRelease).map(f=>({frame:f,radians:doorAngle(f),handle:handle(f),wrist:solved[f].arms[1].end}));
const bikeTrace=range(e.mount,e.dismount).map(f=>({frame:f,distance:bikeTravel(f),rotationRadians:wheelRotation(f),
  pelvis:solved[f].pelvis,saddle:seat(f),bars:[bar(f,0),bar(f,1)],wrists:solved[f].arms.map(x=>x.end),
  pedals:[pedal(f,0),pedal(f,1)],ankles:solved[f].legs.map(x=>x.end)}));
write("contact_and_motion_events",{fps:30,frames:360,units:"540 × 960 SVG reference units. Screen pixels are twice the camera-projected coordinates.",
  events:orderedEvents,door:{glyph,grip,gripTrace},stairs,bike:{glyph:bikeGlyph,bars,pedals,seatError,rollingError,bikeTrace},
  globalIK:{geometryError,footTargetError}});
const traces=frames.map(f=>{
  const c=camera(f),p=poses[f].root;
  return {frame:f,...c,root:p,screenRoot:[270+(p[0]-c.x)*c.scale,480+(p[1]-c.y)*c.scale]};
});
write("camera_trajectory",{fps:30,world:"One SVG world. Stair deck, aperture and roadway are placed in world coordinates.",
  method:"Monotone Hermite flow on X, Y and log scale. The opening panel and foreground jamb supply doorway depth cues.",
  keys:cameraKeys,frames:traces,maximumWorldRootStep:max(frames.slice(1),f=>distance(traces[f].root,traces[f-1].root)),
  maximumScreenRootStep:max(frames.slice(1),f=>distance(traces[f].screenRoot,traces[f-1].screenRoot))});

const rigUrl=new URL("../character-typography-04/rig.ts",import.meta.url);
const rigHash=createHash("sha256").update(readFileSync(rigUrl)).digest("hex");
const baseline=JSON.parse(readFileSync(new URL("../../out/test 04.1/test041_character_geometry.json",import.meta.url),"utf8"));
write("character_identity_and_reuse",{
  baseline:"C:/Github/hyperframes/out/test 04.1/reanimate_character_typography_test_04_1.mp4",
  scope:"TEST 04.1 faceless character master candidate. Approval of that full-body identity remains pending user acceptance.",
  genealogy:baseline.source,baselineGeometry:baseline.geometry,
  rig:{path:"experiments/character-typography-04/rig.ts",sha256:rigHash,design,lengths,compositionScale:SCALE,geometryError},
  sourceReuse:[
    {classification:"direct reuse",category:"CUSTOM_REMOTION",path:"experiments/character-typography-04/rig.ts",
      evidence:"Same solve() and graphic() imports as TEST 04.1. The source remains in place."},
    {classification:"direct reuse",category:"CUSTOM_REMOTION",path:"experiments/character-typography-03/geometry.ts",
      evidence:"Imports Hermite flow, interpolation, horizontal-edge sampling and SVG path serialization."},
    {classification:"adapted reuse",category:"CUSTOM_REMOTION",path:"experiments/character-typography-04/world.ts; experiments/character-typography-04-1/world.ts",
      evidence:"Phase-based stance/swing gait, local support anchors, grip and release, Hermite/log-scale camera, continuous aperture handoff. The STOP-specific pose tracks, X warp and O portal meshes were reviewed as source evidence."},
    {classification:"adapted reuse",category:"CUSTOM_REMOTION",path:"experiments/character-typography-04-1/events.json; experiments/character-typography-04-1/sound.py",
      evidence:"Shared frame clock with explicit predecessor events, zero-offset foley and cue-source peak sample logging."},
    {classification:"direct reuse",category:"CUSTOM_REMOTION",path:"experiments/character-typography-04/sound.py; experiments/character-typography-03/sound.py",
      evidence:"Offline foley synth via the same import chain as TEST 04.1. Local pilot click and snap samples supplement the synth."},
    {classification:"direct reuse",category:"HYPERFRAMES_REUSED",path:".agents/remotion-app",
      evidence:"Same installed Remotion companion, Chromium SVG capture and FFmpeg encoding workflow. Native HyperFrames runtime compatibility is unverified."},
    {classification:"new implementation",category:"CUSTOM_REMOTION",path:"experiments/typography-object-morphing-05",
      evidence:"Contour splitting and pairing, hinged leaf projection, stair tread assembly, bike linkages, rolling wheels and reverse wheel-to-O morph."}],
  registryReview:{reanimate:"C:/Github/REANIMATE/effect_library/registry.json",
    hyperframes:"C:/Github/hyperframes/registry/registry.json",
    inspected:["lock-halo-morph","families/typography/v1/layout.mjs","pan-stations","outline-draw"],
    selection:"The surveyed effects expose graphic reveal, layout and stylization behaviors. These do not supply the articulated target geometry required here."},
  unusedCategories:["REANIMATE_RECONSTRUCTED","REANIMATE_REUSED","FALLBACK"]
});
console.log(JSON.stringify({geometryError,footTargetError,glyph,grip,stairs:stairs.map(x=>x.error),
  bikeGlyph,bars,pedals,seatError,rollingError},null,2));

