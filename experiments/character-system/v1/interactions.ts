import {pointMix} from "../../character-typography-03/geometry";
import {solve,type FrameSampler,type LimbIndex,type Pair,type Point} from "./geometry";
import {applyHandContact,phase,type Controller,type MotionSample,type ActiveContact} from "./contacts";
import {poseAtPelvis,reachablePelvisY} from "./locomotion";
import {defaultScale,type CharacterScale} from "./scale";

export interface DoorConfig {
  hingeX:number;
  top:number;
  angle:FrameSampler<number>;
  handle:Point;
  perspective?:number;
  depthLift?:number;
}
export function createDoor(config:DoorConfig) {
  const {hingeX,top,angle,handle,perspective=.0019,depthLift=.2}=config;
  function project([x,y]:Point,frame:number):Point {
    const a=angle(frame), depth=(hingeX-x)*Math.sin(a),lens=1+depth*perspective;
    return [hingeX+(x-hingeX)*Math.cos(a)*lens,top+(y-top)*lens-depth*depthLift];
  }
  return {project,handle:(f:number)=>project(handle,f)};
}

interface CycleConfig {
  travel:FrameSampler<number>;
  angle:FrameSampler<number>;
  wheelRadius:number;
  pedalRadius:number;
  crank:Point;
  saddle:Point;
  grips:Pair;
}
export function createCycle(config:CycleConfig) {
  const {travel,angle,wheelRadius,pedalRadius,crank,saddle,grips}=config;
  if(![wheelRadius,pedalRadius].every(v=>Number.isFinite(v)&&v>0)) throw new RangeError("Invalid cycle radii");
  const moving=([x,y]:Point,f:number):Point=>[x+travel(f),y];
  return {
    saddle:(f:number)=>moving(saddle,f),
    bar:(f:number,i:LimbIndex)=>moving(grips[i],f),
    pedal:(f:number,i:LimbIndex):Point=>{
      const theta=angle(f)+i*Math.PI;
      return moving([crank[0]+Math.cos(theta)*pedalRadius,crank[1]+Math.sin(theta)*pedalRadius],f);
    },
    wheelRotation:(f:number)=>travel(f)/wheelRadius
  };
}
type Cycle=ReturnType<typeof createCycle>;
interface RideConfig {lean?:number;head?:number;saddleClearance?:number;scale?:CharacterScale;tilt?:FrameSampler<[number,number]>}
export function createRide(cycle:Cycle,config:RideConfig={}):Controller {
  const {lean=24,head=-9,saddleClearance=3,scale=defaultScale,tilt}=config;
  return frame=>{
    const [x,y]=cycle.saddle(frame),feet:Pair=[cycle.pedal(frame,0),cycle.pedal(frame,1)];
    const hands:Pair=[cycle.bar(frame,0),cycle.bar(frame,1)];
    const pelvis:Point=[x,y-saddleClearance];
    const pose=poseAtPelvis(x,pelvis[1],lean,feet,hands,scale,head,tilt?.(frame));
    return {pose,contacts:[
      {id:"saddle",endpoint:"pelvis",target:pelvis},
      {id:"bar-0",endpoint:"leftHand",target:hands[0]},
      {id:"bar-1",endpoint:"rightHand",target:hands[1]},
      {id:"pedal-0",endpoint:"leftFoot",target:feet[0]},
      {id:"pedal-1",endpoint:"rightFoot",target:feet[1]}
    ]};
  };
}

interface MountConfig {
  start:number;
  approach:MotionSample;
  pedalLift:[number,number];
  pedalLiftHeight:[number,number];
  handReachStart:number;
  barGrab:number;
  mount:number;
  pelvisLift:number;
  scale?:CharacterScale;
}
export function createMount(cycle:Cycle,ride:Controller,config:MountConfig):Controller {
  const {start,approach,pedalLift,pedalLiftHeight,handReachStart,barGrab,mount,pelvisLift,scale=defaultScale}=config;
  if(!(start<mount&&start<=handReachStart&&handReachStart<=barGrab&&barGrab<=mount&&pedalLift.every(f=>f>=start&&f<mount))) {
    throw new Error("Mount timing must place both feet and hands before or on seating");
  }
  const target=ride(mount).pose,initial=approach.pose;
  if(initial.scale!==scale.factor||target.scale!==scale.factor) throw new Error("Mount scale must match both endpoint poses");
  const startSolved=solve(initial),endSolved=solve(target);
  return frame=>{
    if(frame<=start) return approach;
    if(frame>=mount) return ride(frame);
    const u=phase(frame,start,mount);
    const [x,preferred]=pointMix(startSolved.pelvis,endSolved.pelvis,u);
    const feet=[0,1].map(i=>{
      const t=phase(frame,pedalLift[i],mount),p=pointMix(startSolved.legs[i].end,endSolved.legs[i].end,t);
      return [p[0],p[1]-Math.sin(Math.PI*t)*pedalLiftHeight[i]];
    }) as Pair;
    const lean=initial.lean+(target.lean-initial.lean)*u;
    const y=reachablePelvisY(x,preferred-pelvisLift*Math.sin(Math.PI*u),lean,feet,scale);
    const head=(initial.head??0)+((target.head??0)-(initial.head??0))*u;
    const hands:Pair=[startSolved.arms[0].end,startSolved.arms[1].end];
    const contacts:ActiveContact[]=approach.contacts.filter(c=>
      (c.endpoint==="leftFoot"&&frame<=pedalLift[0])||(c.endpoint==="rightFoot"&&frame<=pedalLift[1]));
    const sample:MotionSample={pose:poseAtPelvis(x,y,lean,feet,hands,scale,head),contacts};
    return ([0,1] as const).reduce((state,i)=>applyHandContact(state,frame,{
      id:"bar-"+i,hand:i,anchor:f=>cycle.bar(f,i),approachStart:handReachStart,lockStart:barGrab,
      releaseStart:mount,releaseEnd:mount,easeInPower:2
    }),sample);
  };
}

