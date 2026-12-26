import * as rig from "../character-system/v1";
import {cameraTrack, createComposer, type ObjectState} from "../continuous-motion-composer/v1/composer";
import type {Point, Pair, MotionEvent} from "../character-system/v1";

export const FPS = 30;
export const FRAMES = 840;
export const floor = 749;

const events: MotionEvent[] = [
  {id:"open",kind:"composition",frame:0},
  {id:"word-slip",kind:"release",frame:11,sfx:["sweep",.24,.15,-.23]},
  {id:"word-clack",kind:"impact",frame:35,after:["word-slip"],sfx:["click.wav",.12,.17,-.17]},
  {id:"jam",kind:"obstruction",frame:64,after:["word-clack"],sfx:["thud",.18,.29,-.17]},
  {id:"notice",kind:"gaze",frame:99,after:["jam"]},
  {id:"scoop",kind:"anticipation",frame:123,after:["notice"]},
  {id:"tile-touch",kind:"hand-contact",frame:141,after:["scoop"],sfx:["chit",.12,.16,-.15]},
  {id:"gather",kind:"assembly",frame:150,after:["tile-touch"],sfx:["whoosh_soft.wav",.52,.19,0]},
  {id:"order-lock",kind:"reading",frame:182,after:["gather"],sfx:["snap.wav",.16,.15,.10]},
  {id:"order-blink",kind:"blink",frame:273},
  {id:"cup-set",kind:"impact",frame:322,after:["order-lock"],sfx:["snap",.22,.25,.32]},
  {id:"cup-lift",kind:"object-activation",frame:341,after:["cup-set"],sfx:["sweep",.31,.16,.25]},
  {id:"bag-open",kind:"object-activation",frame:363,after:["cup-lift"],sfx:["sweep",.36,.26,.18]},
  {id:"bag-reading",kind:"reading",frame:380,after:["bag-open"]},
  {id:"takeaway-blink",kind:"blink",frame:467},
  {id:"pack",kind:"object-activation",frame:500,after:["bag-reading"],sfx:["sweep",.37,.26,.19]},
  {id:"bag-land",kind:"impact",frame:523,after:["pack"],sfx:["thud",.21,.22,.18]},
  {id:"print",kind:"object-activation",frame:536,after:["bag-land"],sfx:["scrape",.37,.17,.27]},
  {id:"receipt-stop",kind:"reading",frame:554,after:["print"],sfx:["click.wav",.14,.16,.27]},
  {id:"close-blink",kind:"blink",frame:642},
  {id:"bag-grip",kind:"hand-contact",frame:658,after:["receipt-stop"],sfx:["sweep",.29,.22,-.11]},
  {id:"practice",kind:"recap",frame:688,after:["bag-grip"],sfx:["whoosh_soft.wav",.47,.13,0]},
  {id:"practice-ready",kind:"reading",frame:711,after:["practice"],sfx:["ding.wav",.40,.11,0]},
  {id:"end-blink",kind:"blink",frame:803},
];

export const clock = rig.createMotionClock(FPS, events);
export const at = clock.frame;
export const ease = rig.phase;
export const clamp = (u:number) => Math.max(0, Math.min(1,u));
export const mix = (a:number,b:number,u:number) => a+(b-a)*u;
export const window = (f:number,a:number,b:number,c:number,d:number) => ease(f,a,b)*(1-ease(f,c,d));
const flow = rig.sampleRootTrack;
const scale = rig.createScale(.72);
const placement = (id:string,land:number,x:number,liftOff?:number,clearance=0) =>
  ({id,land,anchor:rig.floorFoot(x,floor,scale.soleRadius),liftOff,clearance});

const customer = rig.createGroundedController({
  feet:[
    rig.createFootTrack([placement("left-open",0,133),placement("left-gather",141,190,116,17),
      placement("left-bar",359,208,334,12),placement("left-out",743,147,717,19)]),
    rig.createFootTrack([placement("right-open",0,207),placement("right-gather",164,256,143,14),
      placement("right-bar",383,269,360,9),placement("right-out",770,195,744,18)]),
  ],
  rootX:f=>flow(f,[[0,169],[56,173],[81,162],[106,168],[141,199],[165,223],[315,225],[381,238],
    [518,234],[554,228],[650,234],[696,222],[743,182],[770,169],[839,167]]),
  preferredPelvis:f=>floor-74+flow(f,[[0,0],[53,0],[71,13],[97,1],[126,8],[146,11],[172,-3],
    [188,0],[312,0],[352,4],[374,-2],[395,0],[523,0],[561,3],[586,0],
    [652,8],[672,0],[723,4],[750,1],[769,4],[788,0],[839,0]]),
  lean:f=>flow(f,[[0,-4],[45,6],[67,-14],[83,-7],[108,3],[130,15],[147,14],[172,6],[189,0],
    [313,2],[354,14],[373,3],[397,-1],[519,4],[551,0],[575,10],[600,1],[644,0],[662,15],
    [682,-3],[711,-15],[750,-8],[779,0],[839,1]]),
  head:f=>flow(f,[[0,-12],[48,-9],[70,9],[99,-8],[129,16],[149,-12],[183,-13],[212,-6],[312,0],
    [353,12],[380,-9],[414,0],[515,8],[558,-8],[573,12],[606,-1],[646,8],[673,14],[719,3],
    [760,7],[792,1],[839,0]]),
  scale,
  hands:(f,x,y):Pair=>{
    const reaction=window(f,49,69,77,110);
    const brace=window(f,115,141,152,181);
    const present=window(f,166,188,220,245);
    const point=window(f,340,374,407,444);
    const end=window(f,561,581,589,615);
    const walking=window(f,705,727,755,784)*Math.sin((f-705)*.22);
    const left:Point=[x-55-25*reaction-12*brace-10*end+11*walking,
      y-12-57*reaction-9*brace-38*end+8*walking];
    const right:Point=[x+60+11*reaction-1*point+8*present-12*walking,
      y-17-51*reaction-45*present-56*point-28*end-8*walking];
    return [left,right];
  },
});

const cupTop = (f:number):Point=>{
  const slide=ease(f,296,322);
  const travel=ease(f,at("pack")-7,at("bag-land")-3);
  const lidBounce=window(f,336,341,344,352);
  return [mix(455,352,slide)-45*travel,587-3*lidBounce-38*Math.sin(Math.PI*travel)+15*travel];
};
const bagGrip = (f:number):Point=>{
  const pickup=ease(f,at("bag-grip"),686);
  const carry=ease(f,694,771);
  return [307-47*pickup-63*carry,594-3*pickup+51*carry-11*Math.sin(Math.PI*carry)];
};
const tileAnchor = (f:number):Point=>[237+38*ease(f,150,163),597-32*ease(f,150,163)];
const controls:rig.Controller = f=>{
  let sample=customer(f);
  sample=rig.applyHandContact(sample,f,{id:"sweep-word",hand:1,anchor:tileAnchor,approachStart:125,
    lockStart:at("tile-touch"),releaseStart:155,releaseEnd:169});
  sample=rig.applyHandContact(sample,f,{id:"take-bag",hand:1,anchor:bagGrip,approachStart:643,
    lockStart:at("bag-grip"),releaseStart:839,releaseEnd:840});
  return sample;
};

const emotion = rig.createExpressionTrack(clock,"FOCUS",[
  {event:"jam",expression:"SURPRISED",transitionFrames:5},
  {event:"notice",expression:"FOCUS",transitionFrames:8},
  {event:"scoop",expression:"EFFORT",transitionFrames:6},
  {event:"order-lock",expression:"HAPPY",transitionFrames:10},
  {event:"cup-set",expression:"NEUTRAL",transitionFrames:7},
  {event:"bag-reading",expression:"EXCITED",transitionFrames:11},
  {event:"receipt-stop",expression:"SATISFIED",transitionFrames:8},
  {event:"practice",expression:"HAPPY",transitionFrames:8},
],["order-blink","takeaway-blink","close-blink","end-blink"].map(event=>({event})));
const createObject = (id:string,anchor:(f:number)=>Point) => (f:number):ObjectState =>
  ({id,position:anchor(f),orientation:0,phase:"in-scene",assemblyProgress:1,transformProgress:0,
    activated:true,anchors:{contact:anchor(f)},parts:[]});
const camera = cameraTrack({
  x:[[0,267],[80,264],[112,264],[186,270],[284,270],[382,276],[481,276],[557,268],[670,268],[727,270],[839,270]],
  y:[[0,463],[79,476],[112,477],[186,480],[284,480],[382,491],[481,491],[557,480],[670,480],[728,480],[839,480]],
  scale:[[0,1.045],[84,1.075],[112,1.075],[186,1],[284,1],[382,1.02],[481,1.02],[557,1],[839,1]],
});

export const composition = createComposer({
  frames:FRAMES,clock,actions:[{id:"cafe-order",event:"open",controller:controls}],
  objects:[createObject("cup",cupTop),createObject("bag",bagGrip),createObject("loose-word",tileAnchor)],
  face:f=>({...emotion(f),gaze:flow(f,[[0,-5],[56,-1],[102,12],[149,10],[188,4],[320,12],
    [395,8],[513,10],[575,5],[679,7],[750,-9],[801,1],[839,1]])}),
  camera,
});


