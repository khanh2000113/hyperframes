import events from "./events.json";
import scaleConfig from "./character_scale.json";
import * as base from "../typography-object-morphing-05/world";
import {design,lengths,type Pose} from "../character-typography-04/rig";
import {flow,horizontalEdge,mix,pointMix,recoil,type Point} from "../character-typography-03/geometry";
import {phase} from "../typography-object-morphing-05/geometry";

export {FLOOR,HINGE,DOOR_TOP,HANDLE_Y,STAIR_X,TREAD,RISE,DECK,STAIR_EVENTS,doorWord,stairWord,bikeWord,
  finalLine,doorProject,doorAngle,pressDoor,stairStart,stairEnd,REAR_X,FRONT_X,RADIUS,AXLE_Y,bikeTravel,wheelRotation,
  camera,cameraKeys} from "../typography-object-morphing-05/world";
const {FLOOR,DECK,doorWord,bikeWord}=base;
type Pair=[Point,Point];
type FootKeys=[land:number,x:number,surface:number,liftOff:number,clearance:number];
type Foot={point:Point;tilt:number};
export const e=Object.fromEntries(Object.entries(events).map(([id,event])=>[id,event.frame])) as Record<keyof typeof events,number>;
export const SCALE=scaleConfig.baselineScale*scaleConfig.uniformFactor;
export const SOLE=design.stroke*SCALE/2;

export const handle=base.handle;
export const doorTouch=(f:number):Point=>{
  const y=557,x=horizontalEdge(doorWord[0].contours,y);
  return [x+base.pressDoor([x,y],f)-SOLE,y];
};
export const bikeTouch:Point=[horizontalEdge(bikeWord[0].contours,382)-SOLE,382];
export const stairSurface=(index:number)=>FLOOR-(index+1)*base.RISE;
export function stairAnchor(index:number):Point{
  return [base.STAIR_X+index*base.TREAD+13,stairSurface(index)-SOLE];
}
export const SEAT:Point=[1216,417],CRANK:Point=[1237,456],PEDAL_RADIUS=10;
export const BARS:Pair=[[1252,375],[1264,379]];
export const bar=(f:number,i:number):Point=>[BARS[i][0]+base.bikeTravel(f),BARS[i][1]];
export const seat=(f:number):Point=>[SEAT[0]+base.bikeTravel(f),SEAT[1]];
export const pedal=(f:number,i:number):Point=>{
  const theta=base.pedalAngle(Math.max(e.ride,Math.min(f,e.dismount)))+i*Math.PI;
  return [CRANK[0]+base.bikeTravel(f)+Math.cos(theta)*PEDAL_RADIUS,CRANK[1]+Math.sin(theta)*PEDAL_RADIUS];
};

const tread=(index:number,release:number):FootKeys=>
  [base.STAIR_EVENTS[index],stairAnchor(index)[0],stairSurface(index),release,index===0?22:25];

// Each foot stays at its world anchor until lift-off, including across scene boundaries.
export const walkingTracks:[FootKeys[],FootKeys[]]=[
  [[0,27,FLOOR,0,0],[e.run0,93,FLOOR,1,23],[e.brake,189,FLOOR,13,22],
   [53,243,FLOOR,46,14],[65,302,FLOOR,57,16],[86,361,FLOOR,79,15],
   [e.passage,438,FLOOR,93,15],[e.doorRunA,548,FLOOR,105,25],[e.doorRunC,661,FLOOR,119,23],
   tread(0,e.stepToStairs),tread(2,e.stair2),tread(4,e.stair4),[e.topLand,1015,DECK,e.stair6,22],
   [221,1102,DECK,214,19],[e.deckStep,1142,DECK,230,15],[253,1191,DECK,246,19]],
  [[0,55,FLOOR,0,0],[e.run1,140,FLOOR,9,26],[31,218,FLOOR,20,20],
   [59,271,FLOOR,51,19],[e.handleGrab,332,FLOOR,64,17],[92,395,FLOOR,85,15],
   [e.threshold,495,FLOOR,98,23],[e.doorRunB,607,FLOOR,112,23],[e.stepToStairs,691,FLOOR,126,17],
   tread(1,e.stair1),tread(3,e.stair3),tread(5,e.stair5),[214,1066,DECK,e.topLand,21],
   [230,1122,DECK,222,14],[246,1180,DECK,e.deckStep,15],[257,1207,DECK,253,10]]
];

const exitTracks:[FootKeys[],FootKeys[]]=[
  [[e.exitLanding,1541,DECK,e.exitLanding,0],[331,1586,DECK,324,17],[e.finalPlant,1593,DECK,338,9]],
  [[e.exitLanding,1493,DECK,e.exitLanding,0],[324,1560,DECK,317,21],[338,1626,DECK,332,13]]
];

function foot(track:FootKeys[],f:number):Foot {
  const next=track.findIndex(k=>k[0]>f);
  const active=track[next<0?track.length-1:Math.max(0,next-1)];
  const [,x,y]=active;
  if(next<1||f<=track[next][3]) return {point:[x,y-SOLE],tilt:0};
  const [land,toX,toY,liftOff,height]=track[next], clock=(f-liftOff)/(land-liftOff);
  const u=phase(f,liftOff,land), raise=Math.sin(Math.PI*clock)**2;
  const yMix=toY<y?phase(clock,0,land===e.stair2?.72:.88):u;
  return {point:[mix(x,toX,u),mix(y,toY,yMix)-SOLE-height*raise],tilt:18*raise*(1-2*clock)};
}
function reachablePelvisY(x:number, preferred:number,lean:number,feet:Pair) {
  const theta=lean*Math.PI/180;
  return Math.max(preferred,...feet.map(([fx,fy],i)=>{
    const hipX=design.hips[i][0]*SCALE*Math.cos(theta),hipY=design.hips[i][0]*SCALE*Math.sin(theta);
    const reach=lengths.legs[i].reduce((a,b)=>a+b)*SCALE*.993;
    return fy-hipY-Math.sqrt(Math.max(0,reach**2-(fx-x-hipX)**2));
  }));
}
function makePose(x:number,pelvisY:number,lean:number,feet:Pair,hands:Pair,head=-lean*.30,footTilt:[number,number]=[0,0]):Pose {
  return {root:[x,pelvisY+108*SCALE],crouch:0,scale:SCALE,lean,feet,hands,head,footTilt,profile:true};
}
function blend(a:Pose,b:Pose,u:number):Pose {
  const pair=(p:Pair,q:Pair):Pair=>[pointMix(p[0],q[0],u),pointMix(p[1],q[1],u)];
  return {...a,root:pointMix(a.root,b.root,u),lean:mix(a.lean,b.lean,u),head:mix(a.head??0,b.head??0,u),
    feet:pair(a.feet!,b.feet!),hands:pair(a.hands!,b.hands!,u),
    footTilt:[mix(a.footTilt![0],b.footTilt![0],u),mix(a.footTilt![1],b.footTilt![1],u)]};
}

const gripX=(f:number)=>handle(f)[0]-43-6*Math.sin(Math.PI*phase(f,e.hingeOpen,e.doorClear));
const xRoute=(f:number)=>flow(f,[[0,43],[10,79],[17,124],[24,170],[32,194],[42,198],
  [50,223],[59,265],[67,299],[72,gripX(72)]]);
const passage=(f:number)=>flow(f,[[e.handleRelease,gripX(e.handleRelease)],[98,421],[105,475],[112,532],
  [119,590],[126,646],[133,692],[140,710],[151,754],[162,800],[173,846],[184,892],
  [195,939],[206,994],[214,1045],[225,1098],[232,1113],[245,1160],[257,1199]]);
const elevation=(f:number)=>flow(f,[[127,FLOOR],[140,661],[151,634],[162,607],[173,580],[184,553],
  [195,526],[205,DECK],[257,DECK]]);
const leanAt=(f:number)=>flow(f,[[0,12],[19,15],[28,5],[36,15],[46,10],[65,9],[74,12],
  [80,-8],[87,4],[93,12],[110,16],[125,11],[138,12],[160,10],[194,12],[212,6],[225,13],[252,8]]);
function freeArms(x:number,y:number,cycle:number,amount=1):Pair {
  return [[x-14-16*cycle*amount,y-20+7*cycle],[x+18+20*cycle*amount,y-21-8*cycle]];
}
const walkX=(f:number)=>f<e.handleGrab?xRoute(f):f<=e.handleRelease?gripX(f):passage(f);
function walking(f:number):Pose {
  const x=walkX(f);
  const lean=leanAt(f);
  const steps=walkingTracks.map(track=>foot(track,f)) as [Foot,Foot];
  const feet=steps.map(step=>step.point) as Pair;
  const swing=flow(f,[[0,-.1],[10,1],[17,-1],[26,.8],[31,-.2],[39,0],[53,.7],[59,-.8],[65,.8],
    [72,-.3],[86,.5],[93,-.8],[98,1],[105,-1],[112,1],[119,-1],[126,1],[133,-1],[140,1],[151,-1],[162,1],
    [173,-1],[184,1],[195,-1],[206,1],[214,-1],[221,1],[230,-1],[237,1],[246,-1],[253,.8],[257,0]]);
  const brake=phase(f,26,33)*(1-phase(f,38,46));
  const preferred=elevation(f)-SOLE-53+3*brake+1.8*Math.abs(swing);
  const ownReach=reachablePelvisY(x,preferred,lean,feet);
  // Anticipate the trailing ankle's reach ceiling before the support transfer.
  // A finite reach envelope keeps the vertical push-off from snapping to a new bound.
  const stairInfluence=phase(f,127,137)*(1-phase(f,204,215));
  const pelvisY=stairInfluence===0?ownReach:Math.max(ownReach,...[-3,-2,-1,1,2,3].map(d=>{
    const t=f+d, targets=walkingTracks.map(track=>foot(track,t).point) as Pair;
    const bound=reachablePelvisY(walkX(t),elevation(t)-SOLE-53,leanAt(t),targets)-6.2*Math.abs(d);
    return mix(ownReach,Math.max(ownReach,bound),stairInfluence);
  }));
  const arms=freeArms(x,pelvisY,swing,mix(1,.55,brake));
  const push=phase(f,29,e.glyphTouch)*(1-phase(f,e.doorDeform+1,47));
  const grip=phase(f,65,e.handleGrab)*(1-phase(f,e.handleRelease,e.handleRelease+5));
  const inspect=phase(f,218,e.bikeTouch)*(1-phase(f,e.bikeTouch,231));
  arms[1]=pointMix(arms[1],doorTouch(f),push);
  arms[1]=pointMix(arms[1],handle(f),grip);
  arms[1]=pointMix(arms[1],bikeTouch,inspect);
  return makePose(x,pelvisY,lean,feet,arms,-lean*.30,[steps[0].tilt,steps[1].tilt]);
}
function riding(f:number):Pose {
  const [x,y]=seat(f);
  const crankTilt=7*Math.cos(base.pedalAngle(f))*phase(f,e.ride,e.ride+5)*(1-phase(f,e.dismount-4,e.dismount));
  return makePose(x,y-3,24,[pedal(f,0),pedal(f,1)],[bar(f,0),bar(f,1)],-9,[crankTilt,-crankTilt]);
}
function mounting(f:number):Pose {
  const approach=walking(257), target=riding(e.mount), u=phase(f,257,e.mount);
  const mixed=blend(approach,target,u);
  const feet=[0,1].map(i=>{
    const t=phase(f,258+i*2,e.mount),p=pointMix(approach.feet![i],target.feet![i],t);
    return [p[0],p[1]-Math.sin(Math.PI*t)*(i?13:16)];
  }) as Pair;
  const x=mixed.root[0];
  const preferred=mixed.root[1]-108*SCALE-9*Math.sin(Math.PI*u);
  const pelvis=reachablePelvisY(x,preferred,mixed.lean,feet);
  const arms=[0,1].map(i=>pointMix(approach.hands![i],bar(f,i),phase(f,258,e.barGrab)**2)) as Pair;
  return makePose(x,pelvis,mixed.lean,feet,arms,mixed.head);
}
const exitX=(f:number)=>flow(f,[[e.dismount,seat(e.dismount)[0]],[310,1471],[e.exitLanding,1518],[324,1552],[331,1583],
  [338,1606],[e.finalPlant,1612],[359,1612]]);
function departing(f:number):Pose{
  const x=exitX(f), feet=exitTracks.map(track=>foot(track,f)) as [Foot,Foot];
  const targets=feet.map(foot=>foot.point) as Pair;
  const relax=phase(f,335,349),lean=mix(12,-3,relax);
  const y=reachablePelvisY(x,DECK-SOLE-52+1.5*Math.sin((f-e.exitLanding)*Math.PI/7)**2,lean,targets);
  const arms=freeArms(x,y,Math.sin((f-e.exitLanding)*Math.PI/7));
  arms[1]=pointMix(arms[1],[x+37,y-60],relax);
  return makePose(x,y,lean,targets,arms,-lean*.3,[feet[0].tilt,feet[1].tilt]);
}
export function actor(f:number):Pose {
  if(f<=257) return walking(f);
  if(f<e.mount) return mounting(f);
  if(f<=e.dismount) return riding(f);
  if(f>=e.exitLanding) return departing(f);
  const u=phase(f,e.dismount,e.exitLanding);
  const p=blend(riding(e.dismount),departing(e.exitLanding),u);
  p.root[0]=exitX(f);
  const lift=Math.sin(Math.PI*u)*9;
  p.root[1]=reachablePelvisY(p.root[0],p.root[1]-108*SCALE-lift,p.lean,p.feet!)+108*SCALE;
  return p;
}



