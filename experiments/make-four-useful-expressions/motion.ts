import * as rig from "../character-system/v1";
import {createComposer} from "../continuous-motion-composer/v1/composer";
import {solveCharacter} from "../s3-production-pilot-02/pilot-02-1/arm-fit";
import type {Point, Pair, MotionEvent} from "../character-system/v1";

export const FPS = 30;
export const FRAMES = 960;
export const floor = 715;
export const scale = rig.createScale(.653);
export const clip = (u:number) => Math.min(1,Math.max(0,u));
export const mix = (a:number,b:number,u:number) => a+(b-a)*u;
export const step = (f:number,a:number,b:number) => clip((f-a)/(b-a));
export const ease = (f:number,a:number,b:number) => { const u=step(f,a,b); return u*u*(3-2*u); };
export const during = (f:number,a:number,b:number,c:number,d:number) => ease(f,a,b)*(1-ease(f,c,d));
export const blend = (a:Point,b:Point,u:number):Point => [mix(a[0],b[0],u),mix(a[1],b[1],u)];

export const arrivalSteps = [518,530,541,552,563,575,588,603];
const walkingSteps = [223,236,248,260,272,284,296,308,321,335];
const exitSteps = [422,436,450,464,480,497];
export const guestSteps = [676,689,702,715];
const giveSpaceSteps = [637,651,664,678];
const ev = (id:string,frame:number,kind:string,sfx?:rig.SoundCue,after?:string[]):MotionEvent => ({id,frame,kind,sfx,after});
const feetCues = (prefix:string,frames:number[],gain:number,pan:number) => frames.map((f,i)=>
  ev(prefix+"-"+(i%2?"right":"left")+"-"+i,f,"ankle-plant",["sole",.10,gain*(i%2?.9:1),pan]));
export const clock = rig.createMotionClock(FPS,[
  ev("opening",0,"composition"),ev("fold-in",30,"paper-fold",["paper",.28,.13,0]),
  ev("choice",90,"beat"),ev("gold-touch",122,"painted-contact",["soft-box",.15,.12,-.36]),
  ev("coral-touch",165,"painted-contact",["hard-box",.14,.13,.25]),
  ev("choose",209,"grasp",["snap",.22,.16,.12],["coral-touch"]),
  ...feetCues("carry",walkingSteps,.075,-.10),ev("preparation",270,"beat"),
  ev("gift-down",332,"table-contact",["hard-box",.18,.18,.14],["choose"]),
  ev("checklist",343,"paper-lift",["paper",.25,.14,-.19]),
  ev("check",405,"confirmation",["click",.13,.16,-.13],["checklist"]),
  ...feetCues("exit",exitSteps,.055,.24),ev("arrival",450,"beat"),
  ev("clock-tick",474,"clock",["click",.09,.085,.22]),
  ev("clock-tock",500,"clock",["click",.09,.09,.22]),
  ev("accelerate",509,"clothing-air",["sweep",.25,.095,.31]),
  ...feetCues("arrival",arrivalSteps,.114,.21),ev("brake",597,"sole-brake",["brake",.24,.128,.19]),
  ev("cake-land",620,"table-contact",["ceramic",.23,.17,.22],["check"]),
  ...feetCues("make-room",giveSpaceSteps,.052,.35),
  ev("surprise",660,"beat"),...feetCues("guest",guestSteps,.065,.30),
  ev("present",729,"table-contact",["soft-box",.13,.106,0]),
  ev("unwrap",739,"paper-release",["unwrap",.41,.16,.20],["present"]),
  ev("reveal",755,"delight",["spark",.45,.15,.07],["unwrap"]),
  ev("recap",840,"beat"),ev("bookmark",916,"bookmark-latch",["click",.17,.16,0]),
  ev("fold-out",945,"paper-fold",["paper",.36,.13,0])
]);
export const at = clock.frame;

export const organizerX = (f:number) => 222 + 389*ease(f,212,333) + 13*during(f,708,733,758,802);
const friendOut = (f:number) => 813 + 265*ease(f,411,501);
const friendBack = (f:number) => -(1078 - 259*ease(f,507,602) + 98*ease(f,622,676));
const guestX = (f:number) => -(891 - 120*ease(f,657,713));

type RouteOptions = {start:number; end:number; root:(f:number)=>number; land:number[]; running?:boolean; firstStop?:{lastStep:number;frame:number}};
function feet({start,end,root,land,running=false,firstStop}:RouteOptions) {
  const ground = floor-scale.soleRadius;
  return ([0,1] as const).map(side=>rig.createFootTrack([
    {id:"initial-"+side,land:0,anchor:()=>({point:[root(start)+(side?13:-13),ground],tilt:0})},
    ...land.flatMap((frame,i)=>{
      if(i%2!==side) return [];
      const lastForSide=i>=land.length-2;
      const liftOff=i===0?start: i===1?start+8:firstStop&&i===firstStop.lastStep+1?625:land[i-1]+(running?1:2);
      const midStop=firstStop&&i>=firstStop.lastStep-1&&i<=firstStop.lastStep;
      const x=lastForSide?root(end)+(side?13:-13):midStop?root(firstStop.frame)+(side?13:-13):root(frame+(running?6:8));
      return [{id:"step-"+i,land:frame,liftOff,clearance:running?(i%2?19:20):12,
        anchor:()=>({point:[x,ground] as Point,tilt:0})}];
    })
  ])) as [ReturnType<typeof rig.createFootTrack>,ReturnType<typeof rig.createFootTrack>];
}
function route(opts:RouteOptions, acting:(f:number,x:number,y:number,lean:number)=>Pair,
  attitude:(f:number)=>number, tilt:(f:number)=>number,crouch:(f:number)=>number=()=>0) {
  const tracks=feet(opts);
  return rig.createGroundedController({
    feet:tracks,rootX:opts.root,scale,lean:attitude,head:tilt,
    preferredPelvis:f=>{
      const lift=tracks.map(track=>floor-scale.soleRadius-track(f).point[1]);
      return floor-81-(lift[0]+lift[1])*(opts.running?.19:.14)+crouch(f);
    },
    reachEnvelope:{lookFrames:5,maxChangePerFrame:1.35},
    hands:(f,x,y)=>acting(f,x,y,attitude(f))
  });
}
function relaxed(y:number,x:number):Pair { return [[x-49,y-17],[x+44,y-18]]; }
export function giftState(f:number) {
  const hold=ease(f,at("choose"),223);
  const baseX=mix(301,organizerX(f)+79,hold);
  const carryY=657-49*hold+3*Math.sin((f-219)*.33)*during(f,223,240,304,319);
  const set=ease(f,309,at("gift-down"));
  const pass=ease(f,712,at("present"));
  return {
    x:mix(baseX,690,set)+17*pass,
    y:mix(carryY,623,set)-13*Math.sin(Math.PI*pass),
    open:ease(f,at("unwrap"),at("reveal"))*(1-ease(f,934,951))
  };
}
export function lidPose(openness:number) {
  const lift=Math.sin(Math.PI*openness)*17;
  return {x:-10*openness,y:-70-lift+47*openness,angle:26*openness};
}
export function lidGrip(f:number):Point {
  const gift=giftState(f), lid=lidPose(gift.open);
  const angle=lid.angle*Math.PI/180;
  return [gift.x+lid.x+44*Math.cos(angle)-7*Math.sin(angle),gift.y+lid.y+44*Math.sin(angle)+7*Math.cos(angle)];
}
export const cakeAnchor=(f:number):Point=>{
  const set=ease(f,603,at("cake-land"));
  const sway=2.4*Math.sin((f-511)*.37)*during(f,511,520,590,603);
  return [mix(-friendBack(f)-46,796,set),mix(604+sway,623,set)];
};

const comparisonLeft=(f:number)=>during(f,105,at("gold-touch"),128,151);
const comparisonRight=(f:number)=>Math.max(during(f,143,at("coral-touch"),172,188),during(f,193,at("choose"),333,346));
export const checklistPress=(f:number)=>during(f,388,at("check"),412,422);
function organizerHands(f:number,x:number,y:number):Pair {
  const idle=relaxed(y,x), gift=giftState(f);
  const stage=during(f,712,719,at("present"),741);
  const confirm=checklistPress(f);
  const celebrate=during(f,743,757,774,799);
  return [
    blend(blend(idle[0],[167,627],comparisonLeft(f)),[x-74,y-107],celebrate),
    blend(blend(blend(blend(idle[1],[gift.x-43,gift.y-27],comparisonRight(f)),[691,551],confirm),
      [gift.x-43,gift.y-26],stage),[x+70,y-116],celebrate)
  ];
}
const organizer=route({start:213,end:335,root:organizerX,land:walkingSteps},organizerHands,
  f=>-5*comparisonLeft(f)+6*comparisonRight(f) + 4*during(f,212,226,309,332)
    +9*checklistPress(f)+10*during(f,712,724,736,744)-8*during(f,746,755,761,780),
  f=>-10*comparisonLeft(f)+7*comparisonRight(f)-11*checklistPress(f)
    +12*during(f,720,739,771,796),
  f=>3*comparisonLeft(f)+3*comparisonRight(f));

const outward=route({start:411,end:501,root:friendOut,land:exitSteps},(f,x,y)=>{
  const hands=relaxed(y,x);
  hands[0]=blend(hands[0],[x-52,y-83],during(f,358,374,405,421));
  return hands;
},f=>-5*during(f,361,378,404,420)+4*during(f,412,435,476,500),
f=>-15*during(f,325,342,408,425));
const inward=route({start:507,end:678,root:friendBack,land:[...arrivalSteps,...giveSpaceSteps],running:true,firstStop:{lastStep:arrivalSteps.length-1,frame:603}},(f,x,y)=>{
  const [cx,cy]=cakeAnchor(f);
  const hold=1-ease(f,at("cake-land"),633);
  const swing=Math.sin(f*.30)*during(f,512,529,588,605);
  return [[x-49-14*swing,y-15-11*swing],blend([x+45,y-16],[-cx-27,cy-4],hold)];
},f=>13*during(f,505,521,570,594)-11*during(f,584,599,606,619)+5*during(f,607,617,622,631)-6*during(f,625,641,660,677),
f=>-6*during(f,510,526,569,595)+8*during(f,583,603,617,635),f=>3*during(f,590,601,605,617));
const guest=route({start:658,end:715,root:guestX,land:guestSteps},(f,x,y)=>{
  const idle=relaxed(y,x);
  const look=during(f,709,722,730,738);
  const unwrap=during(f,732,at("unwrap"),742,748);
  const joy=during(f,746,756,774,810);
  const thanks=during(f,779,794,815,836);
  return [
    blend(blend(idle[0],[x-77,y-125],joy),[x+6,y-86],thanks),
    blend(blend(blend(idle[1],[x+54,y-73],look),[-lidGrip(f)[0],lidGrip(f)[1]],unwrap),
      [x+82,y-135],joy)
  ];
},f=>4*during(f,653,663,698,712)+7*during(f,711,730,742,749)
    -13*during(f,748,756,764,785)+5*during(f,783,797,825,839),
f=>11*during(f,711,728,741,751)-13*during(f,749,759,769,791),
f=>-5*during(f,750,758,765,776)+7*during(f,777,785,791,803));

const actorFace=(f:number,who:"organizer"|"friend"|"guest"):rig.FaceValues=>{
  const blink=(frames:number[])=>Math.max(0,...frames.map(k=>1-Math.abs(k-f)/3));
  if(who==="guest"){
    const joyful=ease(f,744,757);
    const expression=joyful>.48?rig.presets.HAPPY:rig.presets.SURPRISED;
    return {...expression,gaze:mix(9,18,joyful),eyeHeight:mix(expression.eyeHeight,1,blink([699,798]))};
  }
  const expression=who==="friend"?rig.presets.HAPPY:
    f<at("choose")?rig.presets.NEUTRAL:rig.presets.HAPPY;
  return {...expression,gaze:who==="friend"?(f<502?-16:14):
    -14*comparisonLeft(f)+15*comparisonRight(f)+12*during(f,339,350,822,838),
  eyeHeight:mix(expression.eyeHeight,1,blink(who==="friend"?[373,577,648,806]:[110,185,314,387,572,721,814]))};
};
export function camera(f:number) {
  const carry=ease(f,217,333);
  const hallway=during(f,433,503,575,626);
  const party=ease(f,621,694);
  return {center:[270+385*carry+173*hallway+45*party,480] as Point,scale:1};
}
export const movie=createComposer({frames:FRAMES,clock,actions:[{id:"organizer",event:"opening",controller:organizer}],
  objects:[f=>{
    const state=giftState(f);
    return {id:"coral-gift",position:[state.x,state.y],orientation:0,phase:state.open>0?"opening":"closed",
      assemblyProgress:1,transformProgress:state.open,activated:state.open>0,
      anchors:{left:[state.x-43,state.y-27]},parts:[]};
  }],face:f=>actorFace(f,"organizer"),camera});
export const actors=(f:number)=>{
  const s=movie.sample(f);
  return [
    {name:"organizer", ...s.character, mirror:false,face:s.character.expression},
    {name:"friend", ...(f<=502?outward(f):inward(f)),mirror:f>502,face:actorFace(f,"friend")},
    {name:"guest", ...guest(f),mirror:true,face:actorFace(f,"guest")}
  ];
};
export {solveCharacter};


