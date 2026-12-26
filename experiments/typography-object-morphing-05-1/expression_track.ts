import {mix} from "../character-typography-03/geometry";
import {phase} from "../typography-object-morphing-05/geometry";
import {blendExpressions,expressions,type FaceValues,type Expression} from "./expressions";
import {e} from "./world";


export const expressionKeys:[
  frame:number,expression:Expression,transitionFrames:number,reason:string
][]=[
  [0,"NEUTRAL",0,"Approach"],
  [e.brake,"SURPRISED",5,"Brakes at DOOR"],
  [e.glyphTouch,"FOCUS",6,"Touches D"],
  [e.hingeOpen,"EFFORT",5,"Loads the lever"],
  [e.doorClear,"HAPPY",6,"Aperture clears"],
  [e.stairsDeform,"FOCUS",7,"Prepares the first step"],
  [e.stair4,"EFFORT",7,"Transfers weight on the stair"],
  [e.bikeRead,"NEUTRAL",7,"Looks toward BIKE"],
  [e.bikeDeform,"SURPRISED",6,"The tire lobes separate"],
  [e.wheelSeat,"EXCITED",7,"The tires resolve"],
  [256,"FOCUS",6,"Prepares to mount"],
  [e.ride,"HAPPY",8,"Cycling forward"],
  [e.letterSeat,"SATISFIED",7,"The tire resolves into O"]
];

export function expressionAt(f:number):FaceValues {
  const next=expressionKeys.findIndex(([frame])=>frame>f);
  const i=next<0?expressionKeys.length-1:Math.max(0,next-1);
  const [start,key,span]=expressionKeys[i];
  const a=expressions[expressionKeys[Math.max(0,i-1)][1]],b=expressions[key];
  const u=span?phase(f,start,start+span):1;
  const values=blendExpressions(a,b,u);
  const closed=[61,214,351].reduce((v,hit)=>Math.max(v,Math.max(0,1-Math.abs(f-hit)/2)),0);
  return {...values,eyeHeight:mix(values.eyeHeight,.9,closed)};
}

