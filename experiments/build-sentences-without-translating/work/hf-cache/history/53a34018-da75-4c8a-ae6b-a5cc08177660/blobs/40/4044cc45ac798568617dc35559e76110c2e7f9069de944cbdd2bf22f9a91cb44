import * as rig from "../character-system/v1";
import type {MotionEvent, Pair, Point, Pose} from "../character-system/v1";
import {solveCharacter} from "../s3-production-pilot-02/pilot-02-1/arm-fit";
import {createComposer} from "../continuous-motion-composer/v1/composer";

export const FPS = 30, FRAMES = 900, LOOP = 2050, FLOOR = 727;
export const cafe = 460, station = 935, help = 1210, recap = 1630;
export const examples = [
  {chunk:"I'd like...", prefix:"I'd like", tail:"a coffee, please.", full:"I'd like a coffee, please."},
  {chunk:"I'm looking for...", prefix:"I'm looking for", tail:"the station.", full:"I'm looking for the station."},
  {chunk:"Could you help me...?", prefix:"Could you help me", tail:"find it?", full:"Could you help me find it?"},
];
const event = (id:string, frame:number, kind:string, sfx?:MotionEvent["sfx"], after?:string[]):MotionEvent =>
  ({id, frame, kind, sfx, after});
export const clock = rig.createMotionClock(FPS, [
  event("start",0,"entry"),
  event("gear-tick",10,"mechanical-tick",["click.wav",.12,.16,.17]),
  event("gear-accelerate",32,"acceleration",["tension",.38,.105,.22]),
  event("gear-fast",38,"mechanical-tick",["click.wav",.11,.12,.27]),
  event("gear-jam",55,"impact",["record_scratch.wav",.32,.20,.24]),
  event("lever-grip",75,"hand-contact",["click.wav",.11,.105,-.31]),
  event("lever-off",90,"release",["snap.wav",.20,.19,-.25],["lever-grip"]),
  event("cafe-cup-land",147,"placement",["pop.wav",.18,.14,.24],["lever-off"]),
  event("coffee-grip",168,"hand-contact",["click.wav",.10,.10,.15],["cafe-cup-land"]),
  event("coffee-dock",198,"hand-release",["pop.wav",.19,.19,.10],["coffee-grip"]),
  event("coffee-read",218,"text-lock",["chime.wav",.40,.10,.09],["coffee-dock"]),
  event("coffee-return",303,"shape-lock",["pop.wav",.16,.11,.09],["coffee-read"]),
  event("station-spot",339,"spot"),
  event("station-grip",382,"hand-contact",["click.wav",.11,.10,.13],["station-spot"]),
  event("station-dock",408,"hand-release",["snap.wav",.18,.17,.12],["station-grip"]),
  event("station-read",427,"text-lock",["chime.wav",.28,.085,.1],["station-dock"]),
  event("sign-return",510,"shape-lock",["snap.wav",.19,.13,.15],["station-read"]),
  event("sign-travel",519,"directional-pass",["whoosh_soft.wav",.34,.10,.30],["sign-return"]),
  event("help-grip",570,"hand-contact",["click.wav",.13,.10,-.16]),
  event("help-stretch",577,"elastic-load",["rubber",.46,.12,-.12],["help-grip"]),
  event("help-release",599,"elastic-release",["pop.wav",.19,.17,-.08],["help-stretch"]),
  event("help-read",618,"text-lock",undefined,["help-release"]),
  event("point",652,"helper-points",["chime.wav",.34,.11,.32],["help-read"]),
  event("see",751,"recap-step",["click.wav",.10,.10,-.18]),
  event("choose",766,"recap-step",["click.wav",.10,.11,0],["see"]),
  event("say",781,"recap-step",["pop.wav",.16,.13,.18],["choose"]),
  event("bookmark",823,"bookmark-lock",["snap.wav",.18,.18,.15],["say"]),
  event("loop-plates",869,"machine-fold",["whoosh_soft.wav",.45,.11,.23],["bookmark"]),
]);
export const at = clock.frame;
export const mix = (a:number,b:number,u:number) => a+(b-a)*u;
export const clamp = (u:number) => Math.max(0,Math.min(1,u));
export const ease = (f:number,a:number,b:number) => {
  const u = clamp((f-a)/(b-a));
  return u*u*(3-2*u);
};
export const pulse = (f:number,a:number,b:number,c:number,d:number) => ease(f,a,b)*(1-ease(f,c,d));
export const tween = (a:Point,b:Point,u:number):Point => [mix(a[0],b[0],u),mix(a[1],b[1],u)];
export const add = (a:Point,b:Point):Point => [a[0]+b[0],a[1]+b[1]];

const scale = rig.createScale(.82);
const walk = [
  {start:94,end:160,from:125,to:cafe+205,steps:10},
  {start:304,end:374,from:cafe+205,to:station+193,steps:10},
  {start:509,end:556,from:station+193,to:help+160,steps:6},
  {start:717,end:792,from:help+160,to:recap+193,steps:10},
  {start:846,end:893,from:recap+193,to:LOOP+125,steps:8},
];
// Sole points are fixed in world space from the moment of landing until lift-off.
function travelAt(f:number) {
  let x=125;
  for (const {start,end,from,to} of walk) {
    const u=clamp((f-start)/(end-start));
    const ramp=.15;
    const regularized=u<ramp ? u*u/(2*ramp) : u>1-ramp ? 1-ramp-(1-u)**2/(2*ramp) : u-ramp/2;
    x+= (to-from) * regularized/(1-ramp);
  }
  return x;
}
const footTrack = (side:0|1) => {
  const rest=side===0?-23:23;
  const anchor = (x:number) => () => ({point:[x,FLOOR-scale.soleRadius] as Point,tilt:0});
  const placements:rig.Footfall[]=[{id:"initial-"+side, land:0, anchor:anchor(125+rest)}];
  for (const [i,{start,end,to,steps}] of walk.entries()) {
    const stride=(end-start)/(steps+1);
    for (let j=side;j<steps;j+=2) {
      const land=start+(j+1.65)*stride;
      const liftOff=land-1.24*stride;
      const final=j+2>=steps;
      placements.push({id:`stride-${i}-${j}`,land,liftOff,clearance:final?11:20,
        anchor:anchor(final?to+rest:travelAt(land+.86*stride))});
    }
  }
  return rig.createFootTrack(placements);
};
function stridePhase(f:number) {
  const run=walk.find(({start,end})=>f>=start&&f<=end);
  if(!run) return 0;
  return Math.sin((f-run.start)*Math.PI*(run.steps+1)/(run.end-run.start))
    *pulse(f,run.start,run.start+7,run.end-7,run.end);
}
export const leverTip = (f:number):Point => tween([193,545],[209,586],ease(f,at("lever-grip"),at("lever-off")));
export const coffeeDock:Point=[cafe+290,515];
export function coffee(f:number):Point {
  if(f<at("lever-off")) return [420,458];
  if(f<at("cafe-cup-land")){
    const u=clamp((f-at("lever-off"))/(at("cafe-cup-land")-at("lever-off")));
    return [mix(420,cafe+286,u), mix(458,571,u)-Math.sin(Math.PI*u)*60];
  }
  if(f<at("coffee-dock")){
    const u=ease(f,at("coffee-grip"),at("coffee-dock"));
    return [mix(cafe+286,coffeeDock[0],u)+Math.sin(Math.PI*u)*21, mix(571,coffeeDock[1],u)];
  }
  if (f<=at("coffee-return")) return coffeeDock;
  const u=ease(f,at("coffee-return"),at("coffee-return")+31);
  return [coffeeDock[0]+153*u, coffeeDock[1]+70*u-33*Math.sin(Math.PI*u)];
}
export const signDock:Point=[station+270,523];
export function stationToken(f:number):Point {
  const u=ease(f,at("station-grip"),at("station-dock"));
  return [mix(station+282,signDock[0],u),mix(577,signDock[1],u)];
}
export const directionSign = (f:number):Point => tween([station+270,510],[help+405,465],
  ease(f,at("sign-return"),552));
export function ribbonGrip(f:number):Point {
  const u=ease(f,at("help-grip"),at("help-release"));
  return [help+210+40*u,548-5*u];
}
export const bookmark = (f:number):Point => [recap+256,552+15*ease(f,807,at("bookmark"))];
type Contact = {id:string; from:number; lock:number; release:number; end:number; anchor:(f:number)=>Point};
const contacts:Contact[]=[
  {id:"lever", from:61,lock:at("lever-grip"),release:at("lever-off"),end:99,anchor:leverTip},
  {id:"cup", from:151,lock:at("coffee-grip"),release:at("coffee-dock"),end:211,anchor:f=>add(coffee(f),[-24,0])},
  {id:"station-token", from:366,lock:at("station-grip"),release:at("station-dock"),end:421,anchor:f=>add(stationToken(f),[-25,0])},
  {id:"sentence-tab", from:557,lock:at("help-grip"),release:at("help-release"),end:613,anchor:ribbonGrip},
  {id:"bookmark", from:800,lock:807,release:at("bookmark"),end:839,anchor:bookmark},
];
export const mainPos = rig.createGroundedController({
  feet:[footTrack(0),footTrack(1)], rootX:travelAt,scale,
  preferredPelvis:f=>FLOOR-103+2*stridePhase(f)**2+5*pulse(f,54,58,69,83),
  lean:f=>3*stridePhase(f)+4*pulse(f,62,75,88,104)
    +5*pulse(f,155,169,194,212)-5*pulse(f,570,586,597,615),
  hands:(f,x,y):Pair=>{
    const stride=stridePhase(f);
    const swing:Pair=[[x-57+15*stride,y-6+10*stride],[x+54-16*stride,y-8-11*stride]];
    const contact=contacts.find(c=>f>=c.from&&f<=c.end);
    const brace=pulse(f,575,590,597,616);
    swing[0]=add(swing[0],[-18*brace,-26*brace]);
    if(contact) swing[1]=tween(swing[1],contact.anchor(f),pulse(f,contact.from,contact.lock,contact.release,contact.end));
    return swing;
  },
  reachEnvelope:{lookFrames:4,maxChangePerFrame:2.25},
});
const face=rig.createExpressionTrack(clock,"FOCUS",[
  {event:"gear-jam",expression:"SURPRISED",transitionFrames:4},
  {event:"lever-grip",expression:"EFFORT",transitionFrames:5},
  {event:"lever-off",expression:"FOCUS",transitionFrames:6},
  {event:"coffee-read",expression:"HAPPY",transitionFrames:8},
  {event:"station-spot",expression:"FOCUS",transitionFrames:7},
  {event:"station-read",expression:"SATISFIED",transitionFrames:8},
  {event:"help-grip",expression:"EFFORT",transitionFrames:6},
  {event:"help-read",expression:"FOCUS",transitionFrames:8},
  {event:"point",expression:"HAPPY",transitionFrames:8},
  {event:"bookmark",expression:"SATISFIED",transitionFrames:6},
  {event:"loop-plates",expression:"FOCUS",transitionFrames:14},
],[{event:"coffee-return"},{event:"sign-return"}]);
export function helper(f:number) {
  const x=help+285;
  const turn=pulse(f,622,651,710,731);
  const wrist=tween([x+53,626],[x+99,535],turn);
  const pose:Pose={root:[x,FLOOR-4],scale:.79,lean:turn*4,crouch:5,head:turn*-2,
    hands:[[x-52,628],wrist],feet:[[x-29,FLOOR-3.16],[x+26,FLOOR-3.16]]};
  const expression={...rig.presets.HAPPY,gaze:mix(-11,13,turn),
    eyeHeight:mix(4.9,1,.85*pulse(f,666,668,668,670))};
  return {pose,expression,wrist,turn};
}
function camera(f:number) {
  const x=cafe*ease(f,91,140)+(station-cafe)*ease(f,308,350)
    +(help-station)*ease(f,510,547)+(recap-help)*ease(f,724,753)
    +(LOOP-recap)*ease(f,850,895);
  const zoom=1+.095*pulse(f,510,530,533,547)+.045*pulse(f,47,57,63,83);
  return {center:[270+x,480] as Point,scale:zoom};
}
const sampleObject = (id:string,position:(f:number)=>Point) => (f:number) => ({
  id,position:position(f),orientation:0,phase:id,assemblyProgress:0,transformProgress:0,
  activated:true,anchors:{},parts:[],
});
export const composition=createComposer({
  frames:FRAMES,clock,actions:[{id:"continuous-route",event:"start",controller:mainPos}],
  objects:[sampleObject("coffee",coffee),sampleObject("station-token",stationToken),sampleObject("direction-sign",directionSign)],
  face,camera,
});

export function audit() {
  const errors:Record<string,{frames:number;max:number}>={};
  let armRatioError=0, footLockMax=0, helperPointMax=0;
  for(let f=0;f<FRAMES;f++){
    const {character} = composition.sample(f);
    const solved=solveCharacter(character.pose,1);
    for(const lock of character.contacts) {
      const foot=solved.legs[lock.endpoint==="leftFoot"?0:1].end;
      footLockMax=Math.max(footLockMax,rig.distance(foot,lock.target));
    }
    for(const contact of contacts.filter(c=>f>=c.lock&&f<=c.release)){
      const stats=errors[contact.id]??={frames:0,max:0};
      stats.frames++;
      stats.max=Math.max(stats.max,rig.distance(solved.arms[1].end,contact.anchor(f)));
    }
    for(const [i,arm] of solved.arms.entries()) {
      [rig.distance(arm.origin,arm.joint),rig.distance(arm.joint,arm.end)].forEach((length,j)=>{
        armRatioError=Math.max(armRatioError,Math.abs(length/(rig.boneLengths.arms[i][j]*character.pose.scale)-.88));
      });
    }
    if(f>=652&&f<=710){
      const arrow=helper(f);
      helperPointMax=Math.max(helperPointMax,rig.distance(solveCharacter(arrow.pose,1).arms[1].end,arrow.wrist));
    }
  }
  return {armRatio:.88,armRatioError,footLockMax,helperPointMax,contacts:errors};
}




