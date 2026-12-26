import {composeActions,inspectHandoff,type Handoff} from "../../character-system/v1/transitions";
import {soundCues,type MotionClock} from "../../character-system/v1/events";
import {sampleRootTrack} from "../../character-system/v1/locomotion";
import type {Controller} from "../../character-system/v1/contacts";
import type {FaceValues} from "../../character-system/v1/expressions";
import type {Point} from "../../character-system/v1/geometry";
import type {Contours} from "../../semantic-motion-system/v1";

export type Camera={center:Point;scale:number};
export type ObjectState={
  id:string;position:Point;orientation:number;
  phase:string;assemblyProgress:number;transformProgress:number;activated:boolean;
  anchors:Readonly<Record<string,Point>>;
  parts:readonly {id:string;contours:Contours;progress?:number;locked?:boolean}[];
};
type Action={id:string;event:string;controller:Controller;handoff?:Omit<Handoff,"frame">};
export interface ComposerInput {
  frames:number;clock:MotionClock;
  actions:readonly Action[];
  objects:readonly ((frame:number)=>ObjectState)[];
  face:(frame:number)=>FaceValues;
  camera:(frame:number,focus:{root:Point;objects:readonly ObjectState[]})=>Camera;
  facing?:(frame:number)=>"left"|"right";
}

export function createComposer(config:ComposerInput) {
  const {clock,frames,actions,objects}=config;
  if(!Number.isInteger(frames)||frames<2||!actions.length||clock.frame(actions[0].event)!==0) throw new Error("Invalid composition range");
  if(clock.ordered.some(event=>event.frame>=frames)) throw new Error("An event falls outside the composition");
  if(new Set(actions.map(action=>action.id)).size!==actions.length) throw new Error("Duplicate action IDs");
  const switches=actions.slice(1).map(a=>({controller:a.controller,handoff:{...a.handoff,frame:clock.frame(a.event)}}));
  const character=composeActions(actions[0].controller,switches);
  const handoffs=switches.map((s,i)=>{
    const {frame}=s.handoff;
    const before=actions[i].controller,after=actions[i+1].controller;
    return {from:actions[i].id,to:actions[i+1].id,check:inspectHandoff(before,after,s.handoff),
      input:before(frame),output:after(frame)};
  });
  const eventsByFrame=new Map<number,typeof clock.ordered>();
  for(const event of clock.ordered) eventsByFrame.set(event.frame,[...(eventsByFrame.get(event.frame)??[]),event]);
  function sample(frame:number) {
    if(!Number.isInteger(frame)||frame<0||frame>=frames) throw new RangeError("Frame outside composition");
    const state=character(frame), prev=character(Math.max(0,frame-1)).pose.root;
    const root=state.pose.root;
    const objectStates=objects.map(object=>object(frame));
    if(new Set(objectStates.map(object=>object.id)).size!==objectStates.length) throw new Error("Duplicate object identity");
    const index=actions.findLastIndex(a=>frame>=clock.frame(a.event));
    const action=actions[index];
    const next=actions[index+1];
    return {frame,events:eventsByFrame.get(frame)??[],character:{
      ...state,root,velocity:[root[0]-prev[0],root[1]-prev[1]] as Point,
      facing:config.facing?.(frame)??"right",expression:config.face(frame),
      action:action.id,entered:frame===clock.frame(action.event),
      completes:next?clock.frame(next.event)-1:frames-1
    },objects:objectStates,camera:config.camera(frame,{root,objects:objectStates})};
  }
  return {frames,clock,sample,handoffs,cues:soundCues(clock)};
}

/** The TEST 05 camera's Hermite position and log-scale sampling, with caller-supplied knots. */
export function cameraTrack(keys:{x:[number,number][];y:[number,number][];scale:[number,number][]}) {
  if(keys.scale.some(([,value])=>value<=0)) throw new RangeError("Camera scale must be positive");
  const log=keys.scale.map(([frame,value]):[number,number]=>[frame,Math.log(value)]);
  return (frame:number):Camera=>({center:[sampleRootTrack(frame,keys.x),sampleRootTrack(frame,keys.y)],
    scale:Math.exp(sampleRootTrack(frame,log))});
}


