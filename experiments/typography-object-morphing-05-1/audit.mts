import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {design,distance,lengths,solve,type Pose} from "../character-typography-04/rig";
import {actor as baselineActor,camera as baselineCamera} from "../typography-object-morphing-05/world";
import {actor,bar,bikeTouch,bikeTravel,camera,doorTouch,e,handle,pedal,RADIUS,RISE,
  SCALE,seat,SOLE,stairAnchor,stairEnd,STAIR_EVENTS,STAIR_X,TREAD,FLOOR,walkingTracks,wheelRotation} from "./world";
import {expressionAt,expressionKeys} from "./expression_track";
import {expressions} from "./expressions";
import scaleConfig from "./character_scale.json";
import events from "./events.json";

const out=new URL("../../out/test 05.1/",import.meta.url);
const frames=between(0,359);
const poses=frames.map(actor), solved=poses.map(solve);
const baseline=frames.map(f=>solve(baselineActor(f)));
const write=(name:string,value:unknown)=>writeFileSync(new URL(name+".json",out),JSON.stringify(value,null,2)+"\n");
function between(a:number,b:number) {return Array.from({length:b-a+1},(_,i)=>a+i);}
function max(fs:number[],measure:(f:number)=>number) {
  return fs.reduce((best,frame)=>{
    const value=measure(frame);
    return value>best.value?{frame,value}:best;
  },{frame:fs[0],value:0});
}
function check(value:number,label:string,tolerance=.01) {
  if(value>tolerance) throw new Error(label+" deviation: "+value);
}
const bones=max(frames,f=>Math.max(...(["arms","legs"] as const).flatMap(type=>
  solved[f][type].flatMap(({origin,joint,end},i)=>[
    Math.abs(distance(origin,joint)/SCALE-lengths[type][i][0]),
    Math.abs(distance(joint,end)/SCALE-lengths[type][i][1])
  ]))));
const limbEndpoint=(kind:"arms"|"legs",side:number,from:number,to:number,target:(f:number)=>[number,number])=>
  max(between(from,to),f=>distance(solved[f][kind][side].end,target(f)));
const targetClampFeet=max(frames,f=>Math.max(...solved[f].legs.map((leg,i)=>distance(leg.end,poses[f].feet![i]))));
const targetClampHands=max(frames,f=>Math.max(...solved[f].arms.map((arm,i)=>distance(arm.end,poses[f].hands![i]))));
check(bones.value,"Rig proportions");
check(targetClampFeet.value,"Foot targets");
check(targetClampHands.value,"Hand targets");
const grip=limbEndpoint("arms",1,e.handleGrab,e.handleRelease,handle);
const glyph=limbEndpoint("arms",1,e.glyphTouch,e.doorDeform,doorTouch);
const bikeGlyph=limbEndpoint("arms",1,e.bikeTouch,e.bikeTouch,()=>bikeTouch);
const bars=[0,1].map(leg=>limbEndpoint("arms",leg,e.barGrab,e.dismount,f=>bar(f,leg)));
const pedals=[0,1].map(leg=>limbEndpoint("legs",leg,e.mount,e.dismount,f=>pedal(f,leg)));
const seated=max(between(e.mount,e.dismount),f=>distance(solved[f].pelvis,[seat(f)[0],seat(f)[1]-3]));
const rolling=max(between(e.ride,e.dismount),f=>Math.abs(bikeTravel(f)-wheelRotation(f)*RADIUS));
[grip,glyph,bikeGlyph,...bars,...pedals,seated,rolling].forEach(metric=>check(metric.value,"Object contact"));

const plants=walkingTracks.flatMap((track,foot)=>track.map(([start,x,surface],i)=>{
  const anchor:[number,number]=[x,surface-SOLE],end=track[i+1]?.[3]??257;
  const error=limbEndpoint("legs",foot,start,end,()=>anchor);
  check(error.value,"Plant drift");
  return {foot,start,end,anchor,surface,error};
}));
const stairs=STAIR_EVENTS.map((frame,index)=>{
  const anchor=stairAnchor(index),foot=index%2,planted=plants.find(p=>p.foot===foot&&p.start===frame)!;
  return {...planted,tread:index+1,ready:stairEnd(index),treadOffset:anchor[0]-STAIR_X-index*TREAD};
});
let maxTreadPenetration=0;
for(const f of between(129,214)) {
  const pose=poses[f];
  solved[f].legs.forEach(({end:[x,y]},side)=>{
    const tilt=(pose.footTilt?.[side]??0)*Math.PI/180, toe=design.toeLengths[side]*SCALE;
    for(const fraction of [0,.25,.50,.75,1]) {
      const sx=x+toe*fraction*Math.cos(tilt), sy=y+toe*fraction*Math.sin(tilt)+SOLE;
      const index=Math.floor((sx-STAIR_X)/TREAD), top=FLOOR-(index+1)*RISE;
      if(index>=0&&index<6&&f>=stairEnd(index)&&sy<top+38) maxTreadPenetration=Math.max(maxTreadPenetration,sy-top);
    }
  });
}
check(maxTreadPenetration,"Heel-to-toe tread penetration",1);

type Limb=ReturnType<typeof solve>["legs"][number];
function knee({origin,joint,end}:Limb) {
  const [u,v]=[origin,end].map(([x,y])=>[x-joint[0],y-joint[1]]);
  const cosine=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v));
  return Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI;
}
function distribution(states:ReturnType<typeof solve>[],a:number,b:number) {
  const values=between(a,b).flatMap(f=>states[f].legs.map(knee));
  return {minimum:Math.min(...values),maximum:Math.max(...values),
    mean:values.reduce((total,value)=>total+value,0)/values.length};
}
const comparison=[
  ["approach run",4,26],["doorway departure",99,128],["climbing",140,205],["cycling",273,306]
].map(item=>{
  const [name,a,b]=item as [string,number,number];
  return {name,frames:[a,b],baseline:distribution(baseline,a,b),revision:distribution(solved,a,b)};
});
const rootJumps=max(frames.slice(1),f=>distance(poses[f].root,poses[f-1].root));
const cameraUnchanged=frames.every(f=>JSON.stringify(camera(f))===JSON.stringify(baselineCamera(f)));
const eventList=Object.entries(events).map(([name,data])=>{
  if("after" in data&&data.frame<=events[data.after as keyof typeof events].frame) throw new Error("Causality: "+name);
  return {name,...data};
}).sort((a,b)=>a.frame-b.frame);
const motions={
  fps:30,frames:360,units:"SVG world units; two video pixels per reference unit before camera scale.",
  comparedAgainst:"C:/Github/hyperframes/out/test 05/reanimate_typography_object_morphing_test_05.mp4",
  scaleConfig,proportions:{neutralHeight:scaleConfig.neutralHeightRigUnits*SCALE,doorHeight:251,
    stairRise:RISE,treadDepth:TREAD,bicycleWheelDiameter:RADIUS*2},
  rigSha256:createHash("sha256").update(readFileSync(new URL("../character-typography-04/rig.ts",import.meta.url))).digest("hex"),
  cameraUnchanged,rootJumps,bones,targetClampHands,targetClampFeet,
  kneeAngleDefinition:"Included knee angle in degrees. 180 is a straight leg.",
  comparison,stairs,maxTreadPenetration,plants,
  contacts:{glyph,grip,bikeGlyph,bars,pedals,seated,rolling},events:eventList,
  samples:frames.map(f=>{
    const {pelvis,head,arms,legs}=solved[f],c=camera(f),p=poses[f];
    return {frame:f,pelvis,root:p.root,head,
      headPixels:[540+2*(head[0]-c.x)*c.scale,960+2*(head[1]-c.y)*c.scale],headDiameterPixels:248*SCALE*c.scale,
      wrists:arms.map(z=>z.end),ankles:legs.map(z=>z.end),kneeAngles:legs.map(knee),footTilt:p.footTilt,
      bicycle:f>=e.mount&&f<=e.dismount?{seat:seat(f),bars:[bar(f,0),bar(f,1)],pedals:[pedal(f,0),pedal(f,1)],rollRadians:wheelRotation(f)}:null};
  })
};
write("contact_and_locomotion_evidence",motions);
write("expression_validation_data",{
  geometry:"Two ink ellipses and one quadratic mouth in the solved head's local coordinate system.",
  transform:"Solved head center, pose lean plus local head rotation, uniform scale.",
  expressions,
  sequence:expressionKeys.map(([frame,name,transitionFrames,reason])=>({frame,name,transitionFrames,reason})),
  blinks:[61,214,351],
  sheet:[["NEUTRAL",12],["SURPRISED",31],["FOCUS",51],["EFFORT",83],["EXCITED",253],["HAPPY",293],["SATISFIED",344]]
    .map(([label,f])=>({label,frame:f,parameters:expressionAt(Number(f)),
      headPixels:motions.samples[Number(f)].headPixels,headDiameterPixels:motions.samples[Number(f)].headDiameterPixels}))
});
console.log(JSON.stringify({bones,targetClampFeet,targetClampHands,comparison,maxTreadPenetration,cameraUnchanged,rootJumps},null,2));

