import {mapContours,transformPoint,type Point,type Contours,type Transform} from "./geometry";
import {morph} from "./morphing";
import {assemblyFrames,type MotionClock,type PartTiming} from "./events";
import {phase} from "../../character-system/v1/contacts";

export interface MappedPart {
  id:string;
  glyph:{index:number;letter:string;region:string};
  source:Contours;
  destination:Contours;
  collapse?:Point;
  lift?:number;
}
export interface SemanticMapping {
  id:string;
  word:string;
  parts:readonly MappedPart[];
  supplements:readonly {id:string;purpose:string}[];
}
export interface PartMotion {
  carry?:(frame:number,progress:number)=>Point;
  transform?:(frame:number,progress:number)=>Transform;
  project?:(point:Point,frame:number,progress:number)=>Point;
}
export interface AssemblyOptions {
  timing:Readonly<Record<string,PartTiming>>;
  motion?:Readonly<Record<string,PartMotion>>;
  activation?:string;
}
export function prepareAssembly(mapping:SemanticMapping,clock:MotionClock,options:AssemblyOptions) {
  const ids=new Set(mapping.parts.map(p=>p.id));
  if(ids.size!==mapping.parts.length) throw new Error("Duplicate component IDs in "+mapping.id);
  if(Object.keys(options.timing).some(id=>!ids.has(id))||Object.keys(options.motion??{}).some(id=>!ids.has(id))) {
    throw new Error("Timing or motion references a component outside "+mapping.id);
  }
  const compiled=mapping.parts.map(part=>{
    const interval=options.timing[part.id];
    if(!interval) throw new Error("Missing timing for "+part.id);
    const {start,lock}=interval;
    return {part,interval,first:clock.frame(start),last:clock.frame(lock),
      geometry:morph(part.source,part.destination,part.collapse),motion:options.motion?.[part.id]};
  });
  const timing=assemblyFrames(clock,compiled.map(x=>x.interval),options.activation);
  const activate=options.activation===undefined?undefined:clock.frame(options.activation);
  return {
    mapping,timing,
    sample(frame:number) {
      if(!Number.isFinite(frame)) throw new TypeError("Invalid assembly frame");
      const parts=compiled.map(({part,first,last,geometry,motion})=>{
        const progress=phase(frame,first,last);
        let contours=geometry(progress,motion?.carry?.(frame,progress),part.lift);
        const transform=motion?.transform?.(frame,progress);
        if(transform) contours=mapContours(contours,p=>transformPoint(p,transform));
        if(motion?.project) contours=mapContours(contours,p=>motion.project!(p,frame,progress));
        return {id:part.id,progress,contours,locked:frame>=last};
      });
      return {frame,parts,ready:frame>=timing.ready,activated:activate!==undefined&&frame>=activate};
    }
  };
}
export type Assembly=ReturnType<typeof prepareAssembly>;

