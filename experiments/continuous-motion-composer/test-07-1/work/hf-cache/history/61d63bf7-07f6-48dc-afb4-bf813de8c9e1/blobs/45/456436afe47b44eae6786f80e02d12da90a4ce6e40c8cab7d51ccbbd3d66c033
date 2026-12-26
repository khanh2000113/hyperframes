import * as cs from "../../character-system/v1";
import {bindHand} from "../../semantic-motion-system/v1";
import {clock,at} from "./events";
import {config} from "./config";
import {rootX,preferredPelvis,freeLean,seatAnchor,seatTop} from "./route";
import {gripPoint} from "./objects";

const floor=(x:number)=>cs.floorFoot(x,config.floor,config.scale.soleRadius);
type Step=[id:string,x:number,launch:number,clearance:number];
const foot=(name:string,x:number,steps:Step[])=>cs.createFootTrack([{id:name,land:0,anchor:floor(x)},
  ...steps.map(([id,x,liftOff,clearance])=>({id,land:at(id),liftOff,clearance,anchor:floor(x)}))]);
const left=foot("left-first",32,[
  ["run1",110,1,18],["run3",184,19,19],["brace-back",201,44,13],
  ["carry-step-0",267,109,16],["carry-step-2",345,132,17],
  ["carry-step-4",427,156,18],["carry-step-6",487,180,15],
  ["seat-step-0",532,243,16],["seat-step-2",587,265,17],["seat-step-4",627,291,14]
]);
const right=foot("right-first",69,[
  ["run2",147,10,19],["brace-foot",238,29,21],
  ["carry-step-1",302,120,17],["carry-step-3",383,144,18],
  ["carry-step-5",463,168,17],["carry-step-7",515,192,16],
  ["seat-step-1",557,252,16],["seat-step-3",614,278,15],["seat-step-5",640,304,10]
]);
const swing=(f:number)=>cs.sampleRootTrack(f,[[0,.3],[10,1],[19,-1],[28,1],[42,-.6],[62,0],
  [110,0],[232,0],[252,.75],[265,-.8],[278,.7],[291,-.65],[304,.3],[315,0]]);
const base:cs.GroundedConfig={
  feet:[left,right],rootX,preferredPelvis,lean:freeLean,
  hands:(f,x,y)=>{
    const [a,b]=cs.armSwing(x,y,swing(f));
    const sit=cs.phase(f,at("sit"),at("seated"));
    const balance=18*Math.sin(Math.PI*sit);
    return [[a[0]+23*sit+balance,a[1]+22*sit-balance*.45],[b[0]+14*sit+balance,b[1]+14*sit-balance]];
  }
};
const running=cs.createGroundedController({...base,lean:f=>freeLean(Math.min(f,at("brake")))});
const grounded=cs.createGroundedController(base);
const bind=([0,1] as const).map(i=>bindHand(clock,{approach:"reach",contact:"grip",release:"release",free:"hands-free"},
  {id:"parcel-"+i,hand:i,anchor:f=>gripPoint(f,i)}));
const loading:cs.Controller=f=>bind.reduce((sample,apply)=>apply(sample,f),grounded(f));
const sitting:cs.Controller=f=>{
  const sample=grounded(f);
  if(f<at("seated")) return sample;
  return {...sample,contacts:[...sample.contacts,{id:"chair-seat",endpoint:"pelvis",target:[seatAnchor[0],seatTop-3]}]};
};
export const actions=[
  {id:"run",event:"run",controller:running},{id:"brake",event:"brake",controller:grounded},
  {id:"reach",event:"reach",controller:loading},{id:"grip",event:"grip",controller:loading},
  {id:"lift",event:"lift",controller:loading},{id:"carry",event:"carry",controller:loading},
  {id:"lower",event:"lower",controller:loading},{id:"release",event:"release",controller:loading},
  {id:"walk-beside-chair",event:"hands-free",controller:grounded},{id:"sit",event:"sit",controller:sitting},
  {id:"seated",event:"seated",controller:sitting}
];
export const face=cs.createExpressionTrack(clock,"FOCUS",[
  {event:"brake",expression:"SURPRISED",transitionFrames:6},
  {event:"reach",expression:"FOCUS",transitionFrames:6},
  {event:"lift",expression:"EFFORT",transitionFrames:8},
  {event:"carry",expression:"HAPPY",transitionFrames:10},
  {event:"lower",expression:"EFFORT",transitionFrames:9},
  {event:"chair-letters",expression:"SURPRISED",transitionFrames:7},
  {event:"chair-ready",expression:"FOCUS",transitionFrames:6},
  {event:"seated",expression:"SATISFIED",transitionFrames:8}
],[{event:"blink"}]);

