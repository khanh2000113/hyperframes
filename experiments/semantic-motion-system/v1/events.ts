import type {MotionClock} from "../../character-system/v1/events";
export {createMotionClock,series2CueMap,soundCues,type MotionClock,type MotionEvent} from "../../character-system/v1/events";

export function requires(clock:MotionClock,later:string,earlier:string) {
  if(later===earlier) return;
  const visit=(id:string):boolean=>clock.event(id).after?.some(parent=>parent===earlier||visit(parent))??false;
  if(!visit(later)) throw new Error(later+" needs an explicit dependency on "+earlier);
}

export type PartTiming={start:string;lock:string};
/** An assembly is ready at its latest part lock. An optional later activation requires every lock. */
export function assemblyFrames(clock:MotionClock,parts:readonly PartTiming[],activation?:string) {
  if(!parts.length) throw new RangeError("Assembly requires at least one part");
  const intervals=parts.map(({start,lock})=>{
    requires(clock,lock,start);
    const first=clock.frame(start),last=clock.frame(lock);
    if(first>=last) throw new Error("Morph needs time between "+start+" and "+lock);
    if(activation) requires(clock,activation,lock);
    return [first,last] as const;
  });
  return {start:Math.min(...intervals.map(([start])=>start)),ready:Math.max(...intervals.map(([,end])=>end))};
}

