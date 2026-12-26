import {flow,mix,pointMix} from "../../character-typography-03/geometry";
import {boneLengths,geometry,type FrameSampler,type Pair,type Point,type Pose} from "./geometry";
import {phase,type Controller,type FootAnchor} from "./contacts";
import {defaultScale,type CharacterScale} from "./scale";

export {flow as sampleRootTrack};
export interface Footfall {
  id:string;
  land:number;
  anchor:FrameSampler<FootAnchor>;
  /** Departure from the previous placement. */
  liftOff?:number;
  clearance?:number;
  /** Portion of the swing used to complete the rise to an elevated target. TEST 05.1 uses 0.88 or 0.72. */
  riseFraction?:number;
}
export function createFootTrack(placements:readonly Footfall[]) {
  const keys=placements.map(p=>({...p})).sort((a,b)=>a.land-b.land);
  if(!keys.length) throw new Error("A foot track needs an initial placement");
  for(let i=0;i<keys.length;i++) {
    const key=keys[i],rise=key.riseFraction??.88,clearance=key.clearance??0;
    if(!key.id||!Number.isFinite(key.land)||!Number.isFinite(clearance)||clearance<0||!(rise>0&&rise<=1)||
      (i>0&&(key.liftOff===undefined||!Number.isFinite(key.liftOff)||key.liftOff<keys[i-1].land||key.liftOff>=key.land))) {
      throw new Error("Invalid footfall "+key.id);
    }
  }
  return (f:number):FootAnchor&{plant?:string}=>{
    const next=keys.findIndex(k=>k.land>f);
    const active=keys[next<0?keys.length-1:Math.max(0,next-1)];
    if(next<1||f<=keys[next].liftOff!) return {...active.anchor(f),plant:active.id};
    const target=keys[next],lift=target.liftOff!,clock=(f-lift)/(target.land-lift);
    const from=active.anchor(lift),to=target.anchor(target.land),u=phase(f,lift,target.land);
    const raise=Math.sin(Math.PI*clock)**2,rising=to.point[1]<from.point[1];
    const yMix=rising?phase(clock,0,target.riseFraction??.88):u;
    return {
      point:[mix(from.point[0],to.point[0],u),mix(from.point[1],to.point[1],yMix)-(target.clearance??0)*raise],
      tilt:mix(from.tilt,to.tilt,u)+18*raise*(1-2*clock)
    };
  };
}

export function reachablePelvisY(x:number,preferred:number,lean:number,feet:Pair,scale:CharacterScale) {
  const theta=lean*Math.PI/180;
  return Math.max(preferred,...feet.map(([fx,fy],side)=>{
    const anchor=geometry.hips[side][0]*scale.factor;
    const reach=(boneLengths.legs[side][0]+boneLengths.legs[side][1])*scale.factor*.993;
    return fy-anchor*Math.sin(theta)-Math.sqrt(Math.max(0,reach**2-(fx-x-anchor*Math.cos(theta))**2));
  }));
}
export function poseAtPelvis(x:number,y:number,lean:number,feet:Pair,hands:Pair,scale=defaultScale,
  head=-lean*.30,footTilt:[number,number]=[0,0]):Pose {
  return {root:[x,y+108*scale.factor],scale:scale.factor,crouch:0,lean,head,feet,hands,footTilt,profile:true};
}

export function armSwing(x:number,y:number,cycle:number,amount=1,scale=defaultScale):Pair {
  const k=scale.factor/defaultScale.factor;
  return [[x+(-14-16*cycle*amount)*k,y+(-20+7*cycle)*k],[x+(18+20*cycle*amount)*k,y+(-21-8*cycle)*k]];
}
export interface GroundedConfig {
  feet:[ReturnType<typeof createFootTrack>,ReturnType<typeof createFootTrack>];
  rootX:FrameSampler<number>;
  preferredPelvis:FrameSampler<number>;
  lean:FrameSampler<number>;
  hands?:(frame:number,x:number,pelvisY:number)=>Pair;
  head?:FrameSampler<number>;
  scale?:CharacterScale;
  /** Foresees the rear foot reach limit before stair weight transfer. No correction at weight zero. */
  reachEnvelope?: {lookFrames:number;maxChangePerFrame:number;weight?:FrameSampler<number>};
}
export function createGroundedController(config:GroundedConfig):Controller {
  const {feet,rootX,preferredPelvis,lean,head,scale=defaultScale,reachEnvelope}=config;
  if(reachEnvelope&&(!Number.isInteger(reachEnvelope.lookFrames)||reachEnvelope.lookFrames<1||
     !Number.isFinite(reachEnvelope.maxChangePerFrame)||reachEnvelope.maxChangePerFrame<=0)) {
    throw new RangeError("Invalid reach envelope");
  }
  const bound=(f:number)=>{
    const pair:Pair=[feet[0](f).point,feet[1](f).point];
    return reachablePelvisY(rootX(f),preferredPelvis(f),lean(f),pair,scale);
  };
  return f=>{
    const x=rootX(f), angle=lean(f), left=feet[0](f),right=feet[1](f);
    let y=reachablePelvisY(x,preferredPelvis(f),angle,[left.point,right.point],scale);
    if(reachEnvelope) {
      const {lookFrames,maxChangePerFrame,weight}=reachEnvelope;
      const own=y, amount=Math.max(0,Math.min(1,weight?.(f)??1));
      for(let i=1;amount>0&&i<=lookFrames;i++) {
        const neighbor=Math.max(bound(f-i),bound(f+i))-i*maxChangePerFrame;
        y=Math.max(y,mix(own,neighbor,amount));
      }
    }
    const hands=config.hands?.(f,x,y)??armSwing(x,y,0,1,scale);
    const pose=poseAtPelvis(x,y,angle,[left.point,right.point],hands,scale,head?.(f),[left.tilt,right.tilt]);
    return {pose,contacts:[
      ...(left.plant?[{id:left.plant,endpoint:"leftFoot" as const,target:left.point}]:[]),
      ...(right.plant?[{id:right.plant,endpoint:"rightFoot" as const,target:right.point}]:[])
    ]};
  };
}

/** Existing authored arc primitive. A flight action still requires a takeoff, articulated targets and a landing plan. */
export function flightArc(from:Point,to:Point,height:number,u:number):Point {
  const p=pointMix(from,to,u);
  return [p[0],p[1]-4*height*u*(1-u)];
}

