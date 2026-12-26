import {pointMix,soft,step} from "../../character-typography-03/geometry";
import {distance} from "../../character-typography-04/rig";
import {solve,type FrameSampler,type LimbIndex,type Point,type Pose} from "./geometry";

export {distance};
export type Endpoint="leftHand"|"rightHand"|"leftFoot"|"rightFoot"|"pelvis";
export interface ActiveContact {id:string;endpoint:Endpoint;target:Point}
export interface MotionSample {pose:Pose;contacts:readonly ActiveContact[]}
export type Controller=FrameSampler<MotionSample>;
export interface Surface {origin:Point;rotation:number}
export interface FootAnchor {point:Point;tilt:number}
export function localPoint(surface:Surface,[x,y]:Point):Point {
  const theta=surface.rotation*Math.PI/180,sin=Math.sin(theta),cos=Math.cos(theta);
  return [surface.origin[0]+x*cos-y*sin,surface.origin[1]+x*sin+y*cos];
}
export function surfaceFoot(surface:FrameSampler<Surface>,local:Point,soleRadius:number):FrameSampler<FootAnchor> {
  return frame=>{
    const state=surface(frame);
    return {point:localPoint(state,[local[0],local[1]-soleRadius]),tilt:state.rotation};
  };
}
export const floorFoot=(x:number,y:number,soleRadius:number):FrameSampler<FootAnchor>=>
  surfaceFoot(()=>({origin:[x,y],rotation:0}),[0,0],soleRadius);
export function phase(frame:number,start:number,end:number) {
  return end===start?Number(frame>=start):step(frame,start,end,soft);
}

export interface HandWindow {
  id:string;
  hand:LimbIndex;
  anchor:FrameSampler<Point>;
  approachStart:number;
  lockStart:number;
  releaseStart:number;
  releaseEnd:number;
  easeInPower?:number;
}
export function applyHandContact(sample:MotionSample,frame:number,window:HandWindow):MotionSample {
  const {approachStart,lockStart,releaseStart,releaseEnd,anchor,hand,id,easeInPower=1}=window;
  const valid=[approachStart,lockStart,releaseStart,releaseEnd,easeInPower].every(Number.isFinite);
  if(!valid||approachStart>lockStart||lockStart>releaseStart||releaseStart>releaseEnd||easeInPower<=0) {
    throw new Error("Invalid contact window "+id);
  }
  if(frame<approachStart||frame>releaseEnd) return sample;
  const locked=frame>=lockStart&&frame<=releaseStart;
  const weight=locked?1:phase(frame,approachStart,lockStart)**easeInPower*(1-phase(frame,releaseStart,releaseEnd));
  const target=anchor(frame);
  const endpoint=hand===0?"leftHand":"rightHand";
  if(sample.contacts.some(contact=>contact.endpoint===endpoint)) throw new Error("Overlapping hand contact "+id);
  const pose=sample.pose;
  const free=pose.hands??solve(pose).arms.map(limb=>limb.end);
  const hands:[Point,Point]=[free[0],free[1]];
  hands[hand]=pointMix(hands[hand],target,weight);
  return {pose:{...pose,hands},contacts:locked?[...sample.contacts,{id,endpoint,target}]:sample.contacts};
}

export function endpoints(pose:Pose):Record<Endpoint,Point> {
  const {arms,legs,pelvis}=solve(pose);
  return {leftHand:arms[0].end,rightHand:arms[1].end,leftFoot:legs[0].end,rightFoot:legs[1].end,pelvis};
}
export function contactErrors(sample:MotionSample) {
  const positions=endpoints(sample.pose);
  return sample.contacts.map(c=>({...c,error:distance(positions[c.endpoint],c.target)}));
}

