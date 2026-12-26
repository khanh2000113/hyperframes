import {applyHandContact,surfaceFoot,type HandWindow,type MotionSample,type Surface} from "../../character-system/v1/contacts";
import type {FrameSampler} from "../../character-system/v1/geometry";
import {defaultScale} from "../../character-system/v1/scale";
import {horizontalEdge,type Contours,type Point} from "./geometry";
import {requires,type MotionClock} from "./events";

export {createDoor,createCycle,createRide,createMount} from "../../character-system/v1/interactions";

export function edgeHand(contours:(frame:number)=>Contours,y:number,side:"left"|"right"="left",
  radius=defaultScale.soleRadius):FrameSampler<Point> {
  return f=>[horizontalEdge(contours(f),y,side)+(side==="left"?-radius:radius),y];
}
export function treadFoot(origin:Point,offset:number,radius=defaultScale.soleRadius,
  movement?:FrameSampler<Surface>) {
  return surfaceFoot(movement??(()=>({origin,rotation:0})),[offset,0],radius);
}
export type ContactEvents={approach:string;contact:string;release:string;free:string};
export function bindHand(clock:MotionClock,events:ContactEvents,hand:Pick<HandWindow,"id"|"hand"|"anchor">) {
  requires(clock,events.contact,events.approach);
  requires(clock,events.release,events.contact);
  requires(clock,events.free,events.release);
  const window:HandWindow={...hand,approachStart:clock.frame(events.approach),lockStart:clock.frame(events.contact),
    releaseStart:clock.frame(events.release),releaseEnd:clock.frame(events.free)};
  return (state:MotionSample,frame:number)=>applyHandContact(state,frame,window);
}
export function pressX(point:Point,amount:number,config:{x:number;y:number;verticalSpread:number;horizontalReach:number}):Point {
  const [x,y]=point;
  const shift=amount*Math.exp(-(((y-config.y)/config.verticalSpread)**2))*Math.max(0,1-(x-config.x)/config.horizontalReach);
  return [x+shift,y];
}

