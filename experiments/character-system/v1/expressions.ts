import {expressions,blendExpressions,type Expression,type FaceValues} from "../../typography-object-morphing-05-1/expressions";
import {mix,soft,step} from "../../character-typography-03/geometry";
import {geometry,solve,type Pose} from "./geometry";
import type {MotionClock} from "./events";

export type {Expression,FaceValues};
export const presets=Object.freeze(Object.fromEntries(Object.entries(expressions).map(([key,value])=>
  [key,Object.freeze({...value})])) as Readonly<Record<Expression,Readonly<FaceValues>>>);

interface ExpressionCue {event:string;expression:Expression;transitionFrames:number}
interface BlinkCue {event:string;halfWidth?:number}
export function createExpressionTrack(clock:MotionClock,initial:Expression,cues:readonly ExpressionCue[],
  blinkCues:readonly BlinkCue[]=[]){
  type Blend={start:number;duration:number;from:FaceValues;to:FaceValues};
  const blends:Blend[]=[];
  const at=(frame:number,blend:Blend|undefined):FaceValues=>{
    if(!blend) return {...presets[initial]};
    const u=blend.duration?step(frame,blend.start,blend.start+blend.duration,soft):1;
    return blendExpressions(blend.from,blend.to,u);
  };
  const ordered=cues.map(c=>({...c,start:clock.frame(c.event)})).sort((a,b)=>a.start-b.start);
  for(const cue of ordered) {
    if(!Number.isInteger(cue.transitionFrames)||cue.transitionFrames<0||blends.at(-1)?.start===cue.start) {
      throw new Error("Invalid expression transition "+cue.event);
    }
    blends.push({start:cue.start,duration:cue.transitionFrames,from:at(cue.start,blends.at(-1)),to:presets[cue.expression]});
  }
  const blinks=blinkCues.map(c=>{
    const width=c.halfWidth??2;
    if(!Number.isFinite(width)||width<=0) throw new RangeError("Invalid blink width");
    return {frame:clock.frame(c.event),width};
  });
  return (frame:number):FaceValues=>{
    const active=blends.findLast(c=>c.start<=frame);
    const values=at(frame,active);
    const closed=blinks.reduce((a,b)=>Math.max(a,1-Math.abs(frame-b.frame)/b.width),0);
    return {...values,eyeHeight:mix(values.eyeHeight,.9,closed)};
  };
}

export function headAttachment(pose:Pose) {
  const [x,y]=solve(pose).head;
  return {x,y,rotation:pose.lean+(pose.head??0),scale:pose.scale};
}
export function renderFaceSvg(pose:Pose,v:FaceValues) {
  const {x,y,rotation,scale}=headAttachment(pose);
  const cx=v.gaze*.78, cy=20, w=v.mouthWidth, open=v.opening>.1;
  const mouth="M"+(cx-w)+" "+cy+" Q"+cx+" "+(cy+v.curve-v.opening)+" "+(cx+w)+" "+cy+
    (open?" Q"+cx+" "+(cy+v.curve+v.opening*1.5)+" "+(cx-w)+" "+cy+"Z":"");
  const eyes=[v.gaze-v.spread,v.gaze+v.spread].map(g=>
    '<ellipse cx="'+g+'" cy="-8" rx="'+v.eyeWidth+'" ry="'+v.eyeHeight+'" fill="'+geometry.ink+'"/>').join("");
  return '<g transform="translate('+x+' '+y+') rotate('+rotation+') scale('+scale+')">'+eyes+
    '<path d="'+mouth+'" fill="'+(open?geometry.ink:"none")+'" stroke="'+geometry.ink+
    '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
}

