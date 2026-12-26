import {phase} from "../../character-system/v1/contacts";
import {morph} from "./morphing";
import {requires,type MotionClock,type PartTiming} from "./events";
import type {Contours,Point} from "./geometry";

export interface ReverseConfig {
  source:Contours;
  glyph:Contours;
  timing:PartTiming;
  displacement?:(frame:number)=>Point;
  collapse?:Point;
  lift?:number;
}
export function prepareReverseMorph(clock:MotionClock,config:ReverseConfig) {
  const start=clock.frame(config.timing.start),end=clock.frame(config.timing.lock);
  requires(clock,config.timing.lock,config.timing.start);
  if(start>=end) throw new RangeError("Reverse morph requires a positive interval");
  const sampler=morph(config.source,config.glyph,config.collapse);
  return (frame:number)=>{
    const progress=phase(frame,start,end);
    const [x,y]=config.displacement?.(frame)??[0,0];
    const contours=sampler(progress,[x*(1-progress),y*(1-progress)],config.lift);
    return {frame,progress,contours,locked:frame>=end};
  };
}

