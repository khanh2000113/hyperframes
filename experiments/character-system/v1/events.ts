export type SoundCue=readonly [material:string,durationSeconds:number,gain:number,pan:number];
export interface MotionEvent {
  readonly id:string;
  readonly kind:string;
  readonly frame:number;
  readonly after?:readonly string[];
  readonly sfx?:SoundCue;
}
export interface MotionClock {
  readonly fps:number;
  readonly ordered:readonly MotionEvent[];
  event(id:string):MotionEvent;
  frame(id:string):number;
  occurred(id:string,frame:number):boolean;
}
export function createMotionClock(fps:number,definitions:readonly MotionEvent[]):MotionClock {
  if(!Number.isFinite(fps)||fps<=0) throw new RangeError("FPS must be finite and positive");
  const records=new Map<string,MotionEvent>();
  for(const event of definitions) {
    if(!event.id||!event.kind||records.has(event.id)||!Number.isInteger(event.frame)||event.frame<0) {
      throw new Error("Invalid motion event "+event.id);
    }
    if(event.sfx) {
      const [material,duration,gain,pan]=event.sfx;
      if(!material||!Number.isFinite(duration)||duration<=0||!Number.isFinite(gain)||gain<0||!Number.isFinite(pan)||Math.abs(pan)>1) {
        throw new Error("Invalid sound cue for "+event.id);
      }
    }
    const after=event.after&&Object.freeze([...event.after]);
    const sfx=event.sfx&&Object.freeze([...event.sfx] as [string,number,number,number]);
    records.set(event.id,Object.freeze({...event,after,sfx}));
  }
  function event(id:string) {
    const record=records.get(id);
    if(!record) throw new Error("Unknown motion event "+id);
    return record;
  }
  const ordered=Object.freeze([...records.values()].sort((a,b)=>a.frame-b.frame));
  for(const item of ordered) {
    for(const predecessor of item.after??[]) {
      if(event(predecessor).frame>=item.frame) throw new Error("Event must follow "+predecessor+": "+item.id);
    }
  }
  const frame=(id:string)=>event(id).frame;
  return Object.freeze({fps,ordered,event,frame,occurred:(id:string,f:number)=>f>=frame(id)});
}

export function series2CueMap(clock:MotionClock) {
  return Object.fromEntries(clock.ordered.flatMap(event=>event.sfx?[[event.id,{frame:event.frame,sfx:[...event.sfx]}]]:[]));
}
export function soundCues(clock:MotionClock,sampleRate=48000) {
  if(!Number.isInteger(sampleRate)||sampleRate<=0) throw new RangeError("Invalid sample rate");
  return clock.ordered.flatMap(event=>event.sfx?[{
    event:event.id,frame:event.frame,seconds:event.frame/clock.fps,
    startSample:Math.round(event.frame*sampleRate/clock.fps),sfx:event.sfx
  }]:[]);
}

