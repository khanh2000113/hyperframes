import {distance,contactErrors,endpoints,type Controller} from "./contacts";
import {solve,type Point} from "./geometry";

export interface Handoff {
  frame:number;
  release?:readonly string[];
  acquire?:readonly string[];
  positionTolerance?:number;
  velocityTolerance?:number;
}
const delta=([x,y]:Point,[u,v]:Point):Point=>[x-u,y-v];
export function inspectHandoff(before:Controller,after:Controller,options:Handoff) {
  const {frame,release=[],acquire=[],positionTolerance=.01,velocityTolerance=4}=options;
  const a=before(frame),b=after(frame),left=endpoints(a.pose),right=endpoints(b.pose);
  const aRig=solve(a.pose),bRig=solve(b.pose);
  const lean=Math.abs(a.pose.lean-b.pose.lean);
  const headRotation=Math.abs((a.pose.head??0)-(b.pose.head??0));
  const tilt=Math.max(...([0,1] as const).map(i=>Math.abs((a.pose.footTilt?.[i]??0)-(b.pose.footTilt?.[i]??0))));
  const positionDelta=Math.max(distance(a.pose.root,b.pose.root),distance(aRig.head,bRig.head),
    ...Object.values(left).map((p,i)=>distance(p,Object.values(right)[i])),
    ...aRig.arms.map((arm,i)=>distance(arm.joint,bRig.arms[i].joint)),
    ...aRig.legs.map((leg,i)=>distance(leg.joint,bRig.legs[i].joint)));
  const velocityDelta=distance(delta(left.pelvis,solve(before(frame-1).pose).pelvis),
    delta(solve(after(frame+1).pose).pelvis,right.pelvis));
  const changed:string[]=[];
  for(const contact of a.contacts) {
    const match=b.contacts.find(c=>c.id===contact.id&&c.endpoint===contact.endpoint);
    if(match ? distance(contact.target,match.target)>positionTolerance : !release.includes(contact.id)) changed.push(contact.id);
  }
  for(const contact of b.contacts) {
    if(!a.contacts.some(c=>c.id===contact.id&&c.endpoint===contact.endpoint)&&!acquire.includes(contact.id)) changed.push(contact.id);
  }
  const lockError=Math.max(0,...[...contactErrors(a),...contactErrors(b)].map(c=>c.error));
  const scaleMatches=a.pose.scale===b.pose.scale;
  return {frame,positionDelta,velocityDelta,lean,headRotation,tilt,changed,lockError,scaleMatches,
    ok:scaleMatches&&changed.length===0&&positionDelta<=positionTolerance&&lockError<=positionTolerance&&
    velocityDelta<=velocityTolerance&&Math.max(lean,headRotation,tilt)<=.1};
}

export function composeActions(first:Controller,next:readonly {controller:Controller;handoff:Handoff}[]):Controller {
  const list=[...next];
  let previous=first,last=-Infinity;
  for(const {controller,handoff} of list) {
    if(!Number.isInteger(handoff.frame)||handoff.frame<=last) throw new Error("Action boundaries must be ordered integer frames");
    const result=inspectHandoff(previous,controller,handoff);
    if(!result.ok) throw new Error("Discontinuous handoff "+JSON.stringify(result));
    previous=controller;
    last=handoff.frame;
  }
  return f=>(list.findLast(part=>f>=part.handoff.frame)?.controller??first)(f);
}

