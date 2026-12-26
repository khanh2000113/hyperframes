import * as cs from "../character-system/v1";
import {createComposer,type Camera} from "../continuous-motion-composer/v1/composer";
import {composition as original} from "../series3-pilot-08/scene";
import {composition as approved,clock as approvedClock} from "../test-08-md-ab/motion";
import {START,END} from "../test-08-md-ab/cloth";
import {bedState,homeState,jacketState,portalState} from "../series3-pilot-08/objects";
import {actions} from "../series3-pilot-08/character";

import {gateway} from "./gateway";
export const {phase}=cs;
export const env=(f:number,a:number,b:number,c:number,d:number)=>phase(f,a,b)*(1-phase(f,c,d));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const isB=(f:number)=>f>=START&&f<END;
const baseline=Array.from({length:840},(_,f)=>original.sample(f));
const sourceB=Array.from({length:END-START},(_,i)=>approved.sample(i+START));
const get=(f:number)=>isB(f)?sourceB[f-START]:baseline[Math.max(0,Math.min(839,f))];

export const clock=cs.createMotionClock(30,approvedClock.ordered.map<cs.MotionEvent>(e=>{
  if(!e.sfx)return e;
  const [asset,length,gain,pan]=e.sfx;
  if(e.id==="up-pull")return {...e,sfx:[asset,length,gain*.9,pan]};
  if(e.id==="portal-open")return {...e,sfx:[asset,length,gain*.75,pan]};
  if(e.id==="home-lock")return {...e,sfx:[asset,length,gain*.84,pan]};
  return e;
}));
export const at=clock.frame;

const controller:cs.Controller=f=>{
  const {pose,contacts,facing}=get(f).character;
  if(isB(f)||f<29)return {pose,contacts};
  const rising=env(f,137,154,158,176),thrust=env(f,156,164,172,192);
  const alert=env(f,81,86,91,109);
  const breathe=env(f,32,40,69,81)*Math.sin((f-1)*Math.PI/23);
  const stride=Math.max(env(f,392,417,553,572),env(f,596,613,776,793),env(f,173,186,191,210));
  const plant=env(f,561,574,577,589),rebound=env(f,587,600,611,626);
  const look=env(f,562,575,579,581)-env(f,581,583,585,598);
  const arm=env(f,389,413,558,575)+env(f,591,612,760,785);
  if(!rising&&!thrust&&!alert&&!breathe&&!stride&&!plant&&!rebound&&!look)return {pose,contacts};
  const x=pose.root[0]+4.2*rising+2.6*thrust-3.5*plant+2.9*rebound;
  const lean=pose.lean+8*rising-5*thrust-5.5*plant+4.3*rebound;
  const old=cs.solve(pose);
  const preferred=old.pelvis[1]+3.3*rising-4.5*thrust+.5*breathe-5.8*stride+3.8*plant;
  const mirroredOffset=facing==="left"?2*(x-pose.root[0]):0;
  const feet=pose.feet!.map(([fx,fy]):cs.Point=>[fx+mirroredOffset,fy]) as cs.Pair;
  const y=cs.reachablePelvisY(x,preferred,lean,feet,cs.defaultScale);
  const head=(pose.head??0)-7*alert+3.4*breathe+7*rising-4*thrust+13*look;
  const hands=pose.hands!.map(([hx,hy],i):cs.Point=>[hx+(x-pose.root[0])+.16*arm*(hx-pose.root[0]),
    hy+(y-old.pelvis[1])+(i?2:4)*rising]) as cs.Pair;
  const worldLocks=mirroredOffset?contacts.map(c=>c.endpoint.endsWith("Foot")
    ? {...c,target:[c.target[0]+mirroredOffset,c.target[1]] as cs.Point}:c):contacts;
  return {pose:cs.poseAtPelvis(x,y,lean,feet,hands,cs.defaultScale,head,pose.footTilt),contacts:worldLocks};
};

export const face=(f:number):cs.FaceValues=>{
  const {expression}=get(f).character;
  if(isB(f))return expression;
  const sleepy=(1-phase(f,80,88))+phase(f,814,835);
  const blend=env(f,162,178,189,211)*.56+env(f,569,583,604,632)*.28;
  return Object.fromEntries((Object.keys(expression) as (keyof cs.FaceValues)[]).map(k=>{
    const value=mix(expression[k],cs.presets.HAPPY[k],blend);
    return [k,k==="eyeHeight"?mix(value,.9,sleepy):value];
  })) as cs.FaceValues;
};
export const camera=(f:number):Camera=>{
  const value=get(f).camera;
  if(isB(f))return value;
  const hook=env(f,2,23,35,62),awake=env(f,64,89,157,206);
  const through=env(f,390,451,475,536),outside=env(f,482,509,545,569);
  const pivot=env(f,547,572,583,619),home=env(f,591,657,721,750);
  return {center:[value.center[0]-21*hook-9*awake+21*through-26*pivot+17*home,
    value.center[1]-17*hook+27*awake+11*through-10*outside+13*home],
    scale:value.scale*(1+.071*hook+.115*awake+.084*through-.047*outside+.035*home)};
};

export const composition=createComposer({frames:840,clock,
  actions:actions.map(a=>({...a,controller})),facing:f=>get(f).character.facing,face,camera,
  objects:[bedState,f=>isB(f)?get(f).objects[1]:jacketState(f),f=>{
    const object=portalState(f); const {ring,street}=gateway(f,camera(f));
    return {...object,parts:ring.length?[{id:"o-outer-and-counter",contours:ring}, ...street.map((contours,i)=>({id:"out-street-"+i,contours}))]:[]};
  },homeState]});

