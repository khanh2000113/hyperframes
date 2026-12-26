import events from "./events.json";
import {design, solve, type Pose} from "../character-typography-04/rig";
import {flow,horizontalEdge,mix,pointMix,recoil,step,smooth,soft,type Point} from "../character-typography-03/geometry";
import {phase,typeset} from "./geometry";

type Pair=[Point,Point];
export const e=Object.fromEntries(Object.entries(events).map(([id,event])=>[id,event.frame])) as Record<keyof typeof events,number>;
export const FLOOR=680, SCALE=.59, SOLE=design.stroke*SCALE/2;
export const HINGE=497, DOOR_TOP=429, DOOR_WIDTH=159, HANDLE_Y=560;
export const STAIR_X=710, TREAD=46, RISE=27, DECK=FLOOR-6*RISE;
export const STAIR_EVENTS=[e.stair1,e.stair2,e.stair3,e.stair4,e.stair5,e.stair6];
export const PREVIEW_FRAMES=[18,36,49,65,79,92,110,124,134,145,167,195,217,236,252,267,290,309,325,352];

export const doorWord=typeset("DOOR.",234,500,283,104);
export const stairWord=typeset("STAIRS.",706,461,287,79);
export const bikeWord=typeset("BIKE.",1100,299,275,91);
export const finalLine=typeset("LEARN WORDS.",1505,172,416,54);

export function doorAngle(f:number) {
  return 1.21*step(f,e.hingeOpen,e.doorClear,smooth)+.06*phase(f,e.doorClear,e.handleRelease+8);
}
export function doorProject([x,y]:Point,f:number):Point {
  const depth=(HINGE-x)*Math.sin(doorAngle(f));
  const lens=1+depth*.0019;
  return [HINGE+(x-HINGE)*Math.cos(doorAngle(f))*lens,DOOR_TOP+(y-DOOR_TOP)*lens-depth*.20];
}
export const handle=(f:number)=>doorProject([355,HANDLE_Y],f);
export const doorPressure=(f:number)=>phase(f,e.glyphTouch,41)*(1-phase(f,42,52))*9;
export const pressDoor=(p:Point,f:number)=>doorPressure(f)*Math.exp(-(((p[1]-557)/28)**2))*Math.max(0,1-(p[0]-237)/60);
export function doorTouch(f:number):Point {
  const y=557, x=horizontalEdge(doorWord[0].contours,y);
  return [x+pressDoor([x,y],f)-SOLE,y];
}
export const bikeTouch:Point=[horizontalEdge(bikeWord[0].contours,382)-SOLE,382];

export function stairAnchor(index:number):Point {
  if(index<0) return [index===-1?686:652,FLOOR-SOLE];
  if(index>=6) return [1017+42*(index-6),DECK-SOLE];
  return [STAIR_X+index*TREAD+14,FLOOR-(index+1)*RISE-SOLE];
}
export const stairStart=(index:number)=>index===0?e.stairsDeform:STAIR_EVENTS[index-1];
export const stairEnd=(index:number)=>STAIR_EVENTS[index]-2;

export const REAR_X=1168, FRONT_X=1338, AXLE_Y=DECK-44, RADIUS=44;
export const SEAT:Point=[1216,419], CRANK:Point=[1237,456];
export const BARS:Pair=[[1257,370],[1267,374]];
export const bikeTravel=(f:number)=>flow(f,[[e.ride,0],[282,35],[294,122],[306,226],[314,283],[325,301]]);
export const wheelRotation=(f:number)=>bikeTravel(f)/RADIUS;
export const pedalAngle=(f:number)=>Math.PI*2*(f-e.ride)/24-Math.PI/2;
export function pedal(f:number,i:number):Point {
  const theta=pedalAngle(Math.max(e.ride,Math.min(f,e.dismount)))+i*Math.PI;
  return [CRANK[0]+bikeTravel(f)+Math.cos(theta)*15,CRANK[1]+Math.sin(theta)*15];
}
export const bar=(f:number,i:number):Point=>[BARS[i][0]+bikeTravel(f),BARS[i][1]];
export const seat=(f:number):Point=>[SEAT[0]+bikeTravel(f),SEAT[1]];

const pose=(x:number,y:number,lean:number,crouch:number,feet:Pair,hands:Pair,head=-lean*.35):Pose=>
  ({root:[x,y],lean,crouch,feet,hands,scale:SCALE,profile:true,head});
const relaxed=(x:number,y:number):Pair=>[[x-20,y-82],[x+25,y-91]];
function blend(a:Pose,b:Pose,u:number):Pose {
  const pair=(p:Pair,q:Pair):Pair=>[pointMix(p[0],q[0],u),pointMix(p[1],q[1],u)];
  return {...a,root:pointMix(a.root,b.root,u),lean:mix(a.lean,b.lean,u),crouch:mix(a.crouch,b.crouch,u),
    head:mix(a.head??0,b.head??0,u),feet:pair(a.feet!,b.feet!),hands:pair(a.hands!,b.hands!,u)};
}

// Same stance / swing construction as TEST 04's gait, retimed for the shorter routes.
function moving(f:number,route:(f:number)=>number,y:number,start:number,period:number):Pose {
  const leg=(offset:number):Point=>{
    const clock=f-start+offset;
    const cycle=Math.floor(clock/period), p=clock/period-cycle;
    const a=start+cycle*period-offset;
    const here=route(a+period*.30),next=route(a+period*1.30);
    const u=step(p,.60,1,soft);
    return [mix(here,next,u),y-Math.sin(Math.PI*u)*23];
  };
  const x=route(f), cycle=(f-start)*Math.PI*2/period;
  return pose(x,y-3*Math.cos(cycle*2),12+3*Math.sin(cycle),25+4*Math.cos(2*cycle),
    [leg(0),leg(period/2)],[[x-30-17*Math.sin(cycle),y-82+12*Math.cos(cycle)],
    [x+24+18*Math.sin(cycle),y-104+12*Math.cos(cycle)]]);
}

const runRoute=(f:number)=>flow(f,[[0,39],[12,94],[23,165],[30,193],[36,198]]);
const gripRoot=(f:number)=>handle(f)[0]-54-7*Math.sin(Math.PI*phase(f,e.hingeOpen,e.doorClear));
const approachHandle=(f:number)=>flow(f,[[43,198],[54,235],[62,276],[72,gripRoot(72)]]);
const doorRoute=(f:number)=>flow(f,[[92,gripRoot(92)],[99,424],[107,492],[116,580],[128,669],[137,705]]);
const stairLands=[e.stair1-22,e.stair1-11,...STAIR_EVENTS,e.topLand,213];
function climbFoot(f:number,leg:number):Point {
  let index=leg;
  while(index+2<stairLands.length&&f>=stairLands[index+2]) index+=2;
  const a=stairAnchor(index-2);
  if(index+2>=stairLands.length) return a;
  const land=stairLands[index+2];
  const u=phase(f,stairLands[index+1],land);
  const p=pointMix(a,stairAnchor(index),u);
  p[1]-=Math.sin(Math.PI*u)*24;
  return p;
}
const stepRootX=(f:number)=>flow(f,[[128,672],[140,712],[151,759],[162,805],[173,851],[184,897],[195,943],[206,997],[215,1047]]);
const stepRootY=(f:number)=>flow(f,[[126,FLOOR-SOLE],[140,661],[151,634],[162,607],[173,580],[184,553],[195,526],[206,DECK-SOLE],[215,DECK-SOLE]]);
function stairs(f:number) {
  const x=stepRootX(f), y=stepRootY(f);
  const wave=Math.sin((f-e.stair1)*Math.PI/11);
  return pose(x,y,13+4*wave,46,[climbFoot(f,0),climbFoot(f,1)],
    [[x-24+14*wave,y-83],[x+25-15*wave,y-96]]);
}
const deckRoute=(f:number)=>flow(f,[[202,986],[216,1062],[225,1102],[233,1113],[246,1158],[256,1196]]);
function riding(f:number) {
  const [x,y]=seat(f);
  return pose(x,y-3+(108-23)*SCALE,25,23,[pedal(f,0),pedal(f,1)],[bar(f,0),bar(f,1)],-9);
}
const exitRoute=(f:number)=>flow(f,[[e.dismount,seat(e.dismount)[0]],[317,1517],[327,1564],[340,1609],[351,1611]]);
export function actor(f:number):Pose {
  const y=FLOOR-SOLE, deck=DECK-SOLE;
  if(f<36){
    const run=moving(f,runRoute,y,4,22), x=runRoute(f);
    const stop=pose(x,y,16,26,[[174,y],[214,y]],[[x-23,y-74],doorTouch(f)]);
    return blend(run,stop,phase(f,26,e.glyphTouch));
  }
  if(f<47){
    const x=198+recoil(f,e.glyphTouch,2,13);
    const p=pose(x,y,16,26,[[174,y],[214,y]],[[x-23,y-74],doorTouch(f)]);
    const follow=moving(f,approachHandle,y,40,16);
    return blend(p,follow,phase(f,42,47));
  }
  if(f<e.handleGrab) {
    const p=moving(f,approachHandle,y,40,16), x=approachHandle(f);
    return blend(p,pose(x,y,13,25,[[x-26,y],[x+21,y]],[[x-15,y-85],handle(f)]),phase(f,62,e.handleGrab));
  }
  if(f<=e.handleRelease) {
    const x=gripRoot(f), u=phase(f,79,91);
    const front=phase(f,79,89), back=phase(f,84,93);
    return pose(x,y,13-8*Math.sin(Math.PI*u),28+10*Math.sin(Math.PI*u),
      [[275+88*back,y-18*Math.sin(Math.PI*back)],[322+64*front,y-22*Math.sin(Math.PI*front)]],
      [[x-15,y-85],handle(f)]);
  }
  if(f<128) {
    const p=moving(f,doorRoute,y,98,17);
    const held=actor(e.handleRelease);
    return blend(held,p,phase(f,e.handleRelease,99));
  }
  if(f<210) {
    const before=moving(f,doorRoute,y,98,17);
    return blend(before,stairs(f),phase(f,128,136));
  }
  if(f<257) {
    const p=moving(f,deckRoute,deck,209,17), x=deckRoute(f);
    const touch=phase(f,218,e.bikeTouch)*(1-phase(f,e.bikeDeform,238));
    p.hands![1]=pointMix(p.hands![1],bikeTouch,touch);
    return blend(stairs(f),p,phase(f,209,219));
  }
  if(f<e.mount) {
    const approach=actor(256), target=riding(e.mount), u=phase(f,256,e.mount);
    const result=blend(approach,target,u);
    result.root[1]-=Math.sin(Math.PI*u)*18;
    const movingFoot=pointMix(approach.feet![0],target.feet![0],u);
    movingFoot[1]-=Math.sin(Math.PI*u)*18;
    result.feet![0]=movingFoot;
    const swing=phase(f,259,e.mount);
    result.feet![1]=pointMix(approach.feet![1],target.feet![1],swing);
    result.feet![1][1]-=Math.sin(Math.PI*swing)*29;
    result.hands =[0,1].map(i=>pointMix(approach.hands![i],bar(f,i),phase(f,256,e.barGrab))) as Pair;
    return result;
  }
  if(f<=e.dismount) return riding(f);
  const x=exitRoute(f);
  const run=moving(f,exitRoute,deck,317,19);
  const result=blend(riding(e.dismount),run,phase(f,e.dismount,e.exitLanding));
  result.root[1]-=Math.sin(Math.PI*phase(f,e.dismount,e.exitLanding))*18;
  const final=pose(x,deck,-4,13,[[1590,deck],[1633,deck]],[[x-19,deck-87],[x+55,deck-142]],-9);
  return blend(result,final,phase(f,335,349));
}

export const cameraKeys={
  x:[[0,270],[28,274],[52,305],[77,361],[92,417],[105,508],[124,748],[144,800],[175,869],[197,974],[219,1119],[248,1199],[272,1240],[295,1364],[313,1525],[333,1708],[359,1712]],
  y:[[0,486],[40,490],[72,498],[97,502],[124,490],[155,474],[185,432],[215,398],[256,400],[288,395],[307,391],[331,403],[359,411]],
  scale:[[0,1],[36,1.03],[66,1.11],[90,1.12],[103,1.035],[128,1],[167,1.045],[197,1.02],[224,1.04],[253,1.10],[281,1.07],[310,1.03],[336,1.12],[359,1.12]]
} satisfies Record<string,[number,number][]>;
export function camera(f:number) {
  return {x:flow(f,cameraKeys.x),y:flow(f,cameraKeys.y),scale:Math.exp(flow(f,cameraKeys.scale.map(([frame,s])=>[frame,Math.log(s)])))};
}


