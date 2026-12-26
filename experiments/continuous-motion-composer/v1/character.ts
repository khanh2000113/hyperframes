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
  ["run1",107,1,23],["run3",180,19,21],["brace-back",201,44,13],
  ["carry-step-0",263,109,21],["carry-step-2",341,132,23],
  ["carry-step-4",424,156,23],["carry-step-6",487,180,22],
  ["seat-step-0",530,243,20],["seat-step-2",584,265,22],["seat-step-4",620,291,16]
]);
const right=foot("right-first",69,[
  ["run2",145,10,25],["brace-foot",238,29,24],
  ["carry-step-1",299,120,22],["carry-step-3",381,144,23],
  ["carry-step-5",461,168,22],["carry-step-7",515,192,16],
  ["seat-step-1",555,252,18],["seat-step-3",610,278,19],["seat-step-5",635,304,12]
]);
const swing=(f:number)=>cs.sampleRootTrack(f,[[0,.3],[10,1],[19,-1],[28,1],[42,-.6],[62,0],
  [110,0],[232,0],[252,.75],[265,-.8],[278,.7],[291,-.65],[304,.3],[315,0]]);
const base:cs.GroundedConfig={
  feet:[left,right],rootX,preferredPelvis,lean:freeLean,
  hands:(f,x,y)=>{
    const [a,b]=cs.armSwing(x,y,swing(f));
    const sit=cs.phase(f,at("sit"),at("seated"));
    return [[a[0]+23*sit,a[1]+22*sit],[b[0]+14*sit,b[1]+14*sit]];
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

