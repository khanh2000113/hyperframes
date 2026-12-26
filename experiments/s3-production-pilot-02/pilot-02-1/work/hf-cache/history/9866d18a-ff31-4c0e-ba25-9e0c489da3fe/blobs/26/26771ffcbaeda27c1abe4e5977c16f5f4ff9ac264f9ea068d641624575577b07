import * as rig from "../../character-system/v1";
import {cameraTrack, createComposer, type ObjectState} from "../../continuous-motion-composer/v1/composer";
import type {Point, Pair, MotionEvent} from "../../character-system/v1";

export const FPS = 30;
export const FRAMES = 750;
export const floor = 749;

const events: MotionEvent[] = [
  {id:"open",kind:"composition",frame:0},
  {id:"word-slip",kind:"release",frame:4,sfx:["sweep",.21,.15,-.23]},
  {id:"word-clack",kind:"impact",frame:21,after:["word-slip"],sfx:["click.wav",.12,.17,-.17]},
  {id:"jam",kind:"obstruction",frame:43,after:["word-clack"],sfx:["thud",.18,.29,-.17]},
  {id:"notice",kind:"gaze",frame:67,after:["jam"]},
  {id:"scoop",kind:"anticipation",frame:84,after:["notice"]},
  {id:"tile-touch",kind:"hand-contact",frame:102,after:["scoop"],sfx:["chit",.12,.16,-.15]},
  {id:"gather",kind:"assembly",frame:109,after:["tile-touch"],sfx:["whoosh_soft.wav",.47,.19,0]},
  {id:"order-lock",kind:"reading",frame:140,after:["gather"],sfx:["snap.wav",.16,.15,.10]},
  {id:"order-blink",kind:"blink",frame:184},
  {id:"brew",kind:"object-activation",frame:205,after:["order-lock"],sfx:["scrape",.32,.12,.41]},
  {id:"cup-slide",kind:"object-activation",frame:229,after:["brew"]},
  {id:"cup-set",kind:"impact",frame:260,after:["cup-slide"],sfx:["snap",.22,.25,.32]},
  {id:"lid-lock",kind:"hand-contact",frame:272,after:["cup-set"],sfx:["chit",.11,.17,.25]},
  {id:"bag-open",kind:"object-activation",frame:277,after:["lid-lock"],sfx:["sweep",.35,.26,.21]},
  {id:"bag-reading",kind:"reading",frame:293,after:["bag-open"]},
  {id:"takeaway-blink",kind:"blink",frame:359},
  {id:"pack",kind:"object-activation",frame:391,after:["bag-reading"],sfx:["sweep",.34,.26,.19]},
  {id:"bag-land",kind:"impact",frame:411,after:["pack"],sfx:["thud",.21,.22,.18]},
  {id:"print",kind:"object-activation",frame:421,after:["bag-land"],sfx:["scrape",.32,.17,.27]},
  {id:"receipt-stop",kind:"reading",frame:440,after:["print"],sfx:["click.wav",.14,.16,.27]},
  {id:"close-blink",kind:"blink",frame:510},
  {id:"bag-grip",kind:"hand-contact",frame:547,after:["receipt-stop"],sfx:["sweep",.23,.22,-.11]},
  {id:"practice",kind:"recap",frame:568,after:["bag-grip"],sfx:["whoosh_soft.wav",.44,.13,0]},
  {id:"exit-step",kind:"foot-contact",frame:603,after:["practice"],sfx:["shoe",.18,.12,-.28]},
  {id:"practice-ready",kind:"reading",frame:590,after:["practice"],sfx:["ding.wav",.38,.11,0]},
  {id:"exit-close",kind:"foot-contact",frame:630,after:["exit-step"],sfx:["shoe",.15,.10,-.32]},
  {id:"end-blink",kind:"blink",frame:704},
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

export const walks:readonly [number,number][] = [[76,123],[264,296],[574,636]];

/** Flat travel uses planted, low-clearance steps and quiet body angles. Stronger bends serve the jam and reach. */
const customer = rig.createGroundedController({
  feet:[
    rig.createFootTrack([placement("left-open",0,144),placement("left-gather",98,192,76,10),
      placement("left-bar",277,219,264,7),placement("left-out",at("exit-step"),185,574,11)]),
    rig.createFootTrack([placement("right-open",0,192),placement("right-gather",123,246,98,10),
      placement("right-bar",296,273,277,7),placement("right-out",at("exit-close"),202,603,9)]),
  ],
  rootX:f=>flow(f,[[0,169],[35,169],[48,163],[65,174],[98,211],[123,227],
    [258,227],[282,244],[296,247],[521,247],[547,248],[574,240],[603,226],[630,193],[643,191],[749,191]]),
  preferredPelvis:f=>floor-74+flow(f,[[0,0],[34,0],[47,7],[69,0],[87,-1],[98,1],[110,-1],[123,1],[135,0],
    [264,0],[273,-1],[283,1],[291,-1],[296,0],[521,0],[545,2],[566,0],[588,-1],[603,1],
    [617,-1],[630,1],[642,0],[749,0]]),
  lean:f=>flow(f,[[0,0],[31,1],[45,-9],[59,-5],[73,1],[89,4],[102,4],[117,2],[130,1],
    [245,1],[275,3],[291,1],[310,1],[325,4],[342,1],[458,1],[478,3],[498,1],
    [530,1],[548,5],[567,-1],[584,-4],[615,-2],[630,-1],[640,0],[749,0]]),
  head:f=>flow(f,[[0,-6],[31,-7],[46,8],[68,-3],[86,-4],[103,-2],[121,-7],[145,-6],
    [205,0],[250,2],[277,-2],[298,-2],[315,-8],[327,2],[344,-1],[420,2],[447,-7],
    [471,0],[479,6],[495,-1],[530,2],[548,3],[570,2],[587,4],[615,2],[636,0],[749,0]]),
  scale,
  hands:(f,x,y):Pair=>{
    const reaction=window(f,26,44,48,68);
    const order=window(f,143,159,164,179);
    const takeaway=window(f,300,316,327,347);
    const thanks=window(f,461,476,485,500);
    const step=window(f,75,85,113,126)*Math.sin((f-76)*Math.PI/22)
      +window(f,574,586,621,637)*Math.sin((f-574)*Math.PI/29);
    return [[x-49-21*reaction-8*thanks+8*step,y-15-34*reaction-24*thanks-3*step],
      [x+54+14*reaction+6*order+9*takeaway-7*step,y-15-38*reaction-19*order-26*takeaway+3*step]];
  },
});

export const cupTop = (f:number):Point=>{
  const slide=ease(f,at("cup-slide"),at("cup-set"));
  const travel=ease(f,at("pack")-11,at("bag-land")-2);
  const lidBounce=window(f,268,at("lid-lock"),274,282);
  return [mix(476,353,slide)-47*travel,587-2*lidBounce-28*Math.sin(Math.PI*travel)+17*travel];
};

export const bagGrip = (f:number):Point=>{
  const lift=window(f,at("bag-grip"),559,603,620);
  const carry=ease(f,551,590);
  const lower=ease(f,611,630);
  const {root}=customer(f).pose;
  return [mix(313,root[0]+44,carry)+7*lower,mix(574-5*lift,root[1]-98,lower)];
};

const tileAnchor = (f:number):Point=>[282+13*ease(f,at("gather"),118),590-22*ease(f,at("gather"),118)];
const controls:rig.Controller = f=>{
  let sample=customer(f);
  sample=rig.applyHandContact(sample,f,{id:"sweep-word",hand:1,anchor:tileAnchor,approachStart:88,
    lockStart:at("tile-touch"),releaseStart:116,releaseEnd:128});
  return rig.applyHandContact(sample,f,{id:"take-bag",hand:1,anchor:bagGrip,approachStart:529,
    lockStart:at("bag-grip"),releaseStart:FRAMES-1,releaseEnd:FRAMES});
};

const baristaScale=rig.createScale(.53);
const serviceContact:rig.HandWindow = {id:"slide-cup",hand:0,anchor:f=>{
  const [x,y]=cupTop(f); return [x+13,y+20];
},approachStart:236,lockStart:247,releaseStart:at("cup-set"),releaseEnd:266};
const lidContact:rig.HandWindow = {id:"press-lid",hand:0,anchor:f=>{
  const [x,y]=cupTop(f); return [x,y-4];
},approachStart:267,lockStart:at("lid-lock"),releaseStart:274,releaseEnd:284};

export const barista:rig.Controller = f=>{
  const serve=window(f,215,249,278,297);
  const nod=window(f,327,336,339,351)*.65+window(f,449,461,465,479);
  const wave=window(f,551,568,577,593);
  const x=417-8*serve;
  const pose:rig.Pose={root:[x,711+2*nod],scale:baristaScale.factor,crouch:0,lean:2*serve-2*nod,head:3+5*nod,
    hands:[[x-37,641],[x+36+3*wave,641-30*wave]]};
  const slide=rig.applyHandContact({pose,contacts:[]},f,serviceContact);
  return rig.applyHandContact(slide,f,lidContact);
};

const emotion = rig.createExpressionTrack(clock,"FOCUS",[
  {event:"jam",expression:"SURPRISED",transitionFrames:5},
  {event:"notice",expression:"FOCUS",transitionFrames:7},
  {event:"scoop",expression:"EFFORT",transitionFrames:5},
  {event:"order-lock",expression:"HAPPY",transitionFrames:8},
  {event:"cup-set",expression:"NEUTRAL",transitionFrames:6},
  {event:"bag-reading",expression:"EXCITED",transitionFrames:8},
  {event:"receipt-stop",expression:"SATISFIED",transitionFrames:7},
  {event:"practice",expression:"HAPPY",transitionFrames:7},
],["order-blink","takeaway-blink","close-blink","end-blink"].map(event=>({event})));
const createObject = (id:string,anchor:(f:number)=>Point) => (f:number):ObjectState =>
  ({id,position:anchor(f),orientation:0,phase:"in-scene",assemblyProgress:1,transformProgress:0,
    activated:true,anchors:{contact:anchor(f)},parts:[]});
const camera = cameraTrack({
  x:[[0,253],[43,248],[78,257],[142,270],[205,270],[293,279],[369,279],[440,269],[530,269],
    [590,258],[639,265],[749,265]],
  y:[[0,456],[44,463],[79,470],[140,478],[205,478],[291,490],[369,490],[440,480],
    [527,480],[590,473],[640,476],[749,476]],
  scale:[[0,1.065],[41,1.095],[72,1.088],[140,1],[205,1],[293,1.018],[369,1.018],
    [440,1],[545,1],[592,1.035],[639,1.018],[749,1.018]],
});

export const composition = createComposer({
  frames:FRAMES,clock,actions:[{id:"cafe-order",event:"open",controller:controls}],
  objects:[createObject("cup",cupTop),createObject("bag",bagGrip),createObject("loose-word",tileAnchor)],
  face:f=>({...emotion(f),gaze:flow(f,[[0,-5],[40,-1],[67,12],[107,10],[143,4],[206,11],
    [265,14],[312,9],[373,11],[451,6],[548,9],[579,-7],[633,1],[749,1]])}),
  camera,
});

