import * as cs from "../character-system/v1";
import {bindHand} from "../semantic-motion-system/v1";
import {clock,at} from "./events";
import {config} from "./config";
import {rootX,footfalls,direction,stand,sleep,turn} from "./route";

const {soleRadius}=cs.defaultScale;
type Point=cs.Point;
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const pair=([x,y]:Point,[u,v]:Point,p:number):Point=>[mix(x,u,p),mix(y,v,p)];
const track=cs.sampleRootTrack;

function foot(side:0|1) {
  let previous=156;
  return cs.createFootTrack([
    {id:"rise-plant-"+side,land:156,anchor:cs.floorFoot(side?228:200,config.floor,soleRadius)},
    ...footfalls.flatMap(({f,side:s,x},i)=>{
      if(s!==side)return [];
      const liftOff=Math.max(previous+2,f-17);
      previous=f;
      return [{id:"step-"+i,land:f,liftOff,clearance:f>560&&f<596?12:16,anchor:cs.floorFoot(x,config.floor,soleRadius)}];
    })
  ]);
}
const soles=[foot(0),foot(1)] as const;
const mirrorX=(x:number,f:number)=>rootX(f)+(x-rootX(f))*direction(f);
const facingFoot=(i:0|1)=>(f:number)=>{
  const a=soles[i](f);
  return {...a,point:[mirrorX(a.point[0],f),a.point[1]] as Point,tilt:a.tilt*direction(f)};
};
const swing=(f:number)=>{
  const velocity=Math.min(1,Math.abs(rootX(f+1)-rootX(f-1))/5);
  const previous=footfalls.findLast(s=>s.f<=f),next=footfalls.find(s=>s.f>f);
  if(!previous||!next)return 0;
  return Math.cos(Math.PI*(f-previous.f)/(next.f-previous.f))*(previous.side?1:-1)*velocity;
};
const moving=cs.createGroundedController({
  feet:[facingFoot(0),facingFoot(1)],rootX,
  lean:f=>{
    const motion=Math.min(8,Math.abs(rootX(f+1)-rootX(f-1))*1.35);
    const brake=cs.phase(f,556,572)*(1-cs.phase(f,572,582));
    return (motion-7*brake)*(1-cs.phase(f,800,809));
  },
  preferredPelvis:f=>595-1.4*Math.cos((f-163)*Math.PI/6.5),
  hands:(f,x,y)=>cs.armSwing(x,y,swing(f),.98),
  reachEnvelope:{lookFrames:3,maxChangePerFrame:1.6}
});

function rest(f:number):cs.MotionSample {
  const rising=stand(f),resting=sleep(f);
  const standEnd=moving(170).pose, end=moving(811).pose;
  const u=f<170?rising:1-resting;
  const awake=cs.phase(f,at("stretch"),128)*(1-cs.phase(f,128,160));
  const x=rootX(f), target=f<=170?standEnd:end;
  const startY=cs.solve(target).pelvis[1];
  const preferred=mix(579,startY,u)-14*Math.sin(u*Math.PI);
  const lean=mix(-83,target.lean,u);
  const arm=cs.phase(f,112,125)*(1-cs.phase(f,125,149));
  const feet:cs.Pair=[
    pair([x+52,601],target.feet![0],cs.phase(u,0,.54)),
    pair([x+57,603],target.feet![1],cs.phase(u,.02,.68))
  ];
  const y=cs.reachablePelvisY(x,preferred,lean,feet,cs.defaultScale);
  const hands:cs.Pair=[
    pair([x-40-20*arm,574-30*arm],target.hands![0],u),
    pair([x-12-26*arm,577-37*awake],target.hands![1],u)
  ];
  const contacts:cs.ActiveContact[]=f>=156&&f<170
    ? [{id:"rise-plant-0",endpoint:"leftFoot",target:feet[0]},{id:"rise-plant-1",endpoint:"rightFoot",target:feet[1]}]
    : [];
  return {pose:cs.poseAtPelvis(x,y,lean,feet,hands,cs.defaultScale,mix(6,-target.lean*.30,u),[0,0]),contacts};
}
export const jacketEase=(f:number)=>cs.phase(f,at("dress"),at("jacket-on"));
export function jacketOrigin(f:number):Point {
  const u=jacketEase(f),p=cs.solve(moving(f).pose).pelvis;
  return [mix(421,p[0]+2,u)-12*Math.sin(Math.PI*u),mix(500,p[1]-55,u)-23*Math.sin(Math.PI*u)];
}
export const jacketGrip=(f:number,i:0|1):Point=>{
  const [x,y]=jacketOrigin(f);
  return [x+(i===0?-46:-2),y+(i===0?29:29)];
};
const hands=([0,1] as const).map(i=>bindHand(clock,
  {approach:"reach",contact:"grip",release:"release",free:"hands-free"},
  {hand:i,id:"jacket-grip-"+i,anchor:f=>jacketGrip(f,i)}));
const dialTap=(sample:cs.MotionSample,f:number)=>cs.applyHandContact(sample,f,{
  id:"four-stroke",hand:1,anchor:()=>[195,545],approachStart:6,lockStart:at("touch-4"),releaseStart:21,releaseEnd:28
});
const controller:cs.Controller=f=> {
  const sample=f<=170||f>=811?rest(f):moving(f);
  return hands.reduce((pose,bind)=>bind(pose,f),dialTap(sample,f));
};
export const actions=[
  ["recline","hook"],["stretch","stretch"],["rise","rise"],["walk-to-jacket","soles"],
  ["reach","reach"],["hold-garment","grip"],["dress","dress"],["release","release"],
  ["head-out","head-out"],["portal-cross","traverse"],["turn","turn"],["come-back","come-back"],
  ["enter","enter-home"],["settle","rest"]
].map(([id,event])=>({id,event,controller}));

const expressions=cs.createExpressionTrack(clock,"NEUTRAL",[
  {event:"touch-4",expression:"FOCUS",transitionFrames:6},
  {event:"bed-lock",expression:"NEUTRAL",transitionFrames:5},
  {event:"alarm",expression:"SURPRISED",transitionFrames:10},
  {event:"stretch",expression:"HAPPY",transitionFrames:12},
  {event:"rise",expression:"EFFORT",transitionFrames:8},
  {event:"jacket-word",expression:"FOCUS",transitionFrames:10},
  {event:"dress",expression:"EFFORT",transitionFrames:8},
  {event:"jacket-on",expression:"SATISFIED",transitionFrames:11},
  {event:"portal-open",expression:"SURPRISED",transitionFrames:9},
  {event:"street",expression:"HAPPY",transitionFrames:10},
  {event:"turn",expression:"FOCUS",transitionFrames:10},
  {event:"home-lock",expression:"HAPPY",transitionFrames:14},
  {event:"enter-home",expression:"SATISFIED",transitionFrames:9}
],[{event:"blink1"},{event:"blink2"},{event:"blink3"}]);

export function face(f:number):cs.FaceValues {
  const values=expressions(f);
  const neutral=cs.presets.NEUTRAL;
  const keys=Object.keys(neutral) as (keyof cs.FaceValues)[];
  const u=sleep(f);
  return Object.fromEntries(keys.map(key=>[key,mix(values[key],neutral[key],u)])) as unknown as cs.FaceValues;
}
export const facing=(f:number)=>direction(f)>0?"right":"left";





