import * as cs from "../character-system/v1";
import {bindHand} from "../semantic-motion-system/v1";
import {createComposer} from "../continuous-motion-composer/v1/composer";
import {composition as original} from "../series3-pilot-08/scene";
import {actions as originalActions,facing,face as originalFace} from "../series3-pilot-08/character";
import {clock as originalClock} from "../series3-pilot-08/events";
import {bedState,homeState,portalState} from "../series3-pilot-08/objects";
import {bodyPose,envelope,fabricState,FPS,grip,point,soft,timing,mix} from "./cloth";

export const clock=cs.createMotionClock(FPS,originalClock.ordered.map<cs.MotionEvent>(event=>{
  if(event.id==="dress")return {...event,sfx:undefined};
  if(event.id==="jacket-ready"&&event.sfx)return {...event,sfx:[event.sfx[0],event.sfx[1],.065,event.sfx[3]]};
  if(event.id==="jacket-on"&&event.sfx)return {...event,sfx:[event.sfx[0],event.sfx[1],.096,event.sfx[3]]};
  return event;
}).concat({id:"cloth-pickup",frame:timing.pullAudible,kind:"cloth",after:["dress"],sfx:originalClock.event("dress").sfx}));

const arms=([0,1] as const).map(i=>bindHand(clock,
  {approach:"reach",contact:"grip",release:"release",free:"hands-free"},
  {id:"jacket-grip-"+i,hand:i,anchor:f=>grip(f,i)}));
const controller:cs.Controller=f=>{
  const body=bodyPose(f);
  if(f<timing.reach||f>=timing.free)return body;
  const a=arms.reduce((sample,bind)=>bind(sample,f),body);
  const {pose}=a;
  const anticipation=envelope(f,timing.reach,280,281,timing.grip);
  const release=envelope(f,331,337,340,timing.free);
  const hands=([0,1] as const).map(i=>{
    const [x,y]=pose.hands![i];
    return [x+(i===0?-3:2)*anticipation+(i===0?-7:6)*release,y+(i===0?5:3)*anticipation-6*release] as cs.Point;
  }) as cs.Pair;
  return {...a,pose:{...pose,hands}};
};
const performance=cs.createExpressionTrack(clock,"FOCUS",[
  {event:"jacket-ready",expression:"FOCUS",transitionFrames:0},
  {event:"dress",expression:"EFFORT",transitionFrames:10},
  {event:"jacket-on",expression:"SATISFIED",transitionFrames:9}
],[{event:"blink1",halfWidth:2}]);
export const composition=createComposer({frames:original.frames,clock,
  actions:originalActions.map(a=>({...a,controller})),objects:[bedState,fabricState,portalState,homeState],facing,
  face:f=>{
    const source=originalFace(f);
    const weight=envelope(f,249,269,339,352);
    const expression=performance(f);
    return Object.fromEntries((Object.keys(source) as (keyof cs.FaceValues)[]).map(k=>[k,mix(source[k],expression[k],weight)])) as cs.FaceValues;
  },
  camera:(f,{root})=>{
    const c=original.sample(f).camera;
    const u=envelope(f,264,310,324,357);
    const target=point(c.center,[root[0]+31,489],.3*u);
    return {...c,center:target,scale:c.scale*(1+.037*u)};
  }
});

