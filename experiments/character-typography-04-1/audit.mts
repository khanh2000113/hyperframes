import {writeFileSync} from "node:fs";
import * as a from "./world";
import * as b from "../character-typography-04/world";
import {distance,solve,design,lengths} from "../character-typography-04/rig";
import {horizontalEdge,type Point} from "../character-typography-03/geometry";

const output=new URL("../../out/test 04.1/",import.meta.url);
const write=(name:string,value:unknown)=>writeFileSync(new URL(name+".json",output),JSON.stringify(value,null,2)+"\n");
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const max=(a:number,b:number,fn:(f:number)=>number)=>range(a,b).reduce((result,frame)=>{
  const value=fn(frame);
  return value>result.value?{frame,value}:result;
},{frame:a,value:0});
const current=(f:number)=>solve(a.actor(f));
const before=(f:number)=>solve(b.actor(f));
const errors={
  stopBefore:max(30,46,f=>distance(before(f).arms[1].end,b.push(f,true))),
  stopAfter:max(a.cue.brace,a.cue.stopRelease,f=>distance(current(f).arms[1].end,a.stopAnchor(f))),
  platformBefore:max(85,112,f=>distance(before(f).legs[0].end,b.supportW(f))),
  platformAfter:max(a.cue.landW,a.cue.exitW,f=>distance(current(f).legs[0].end,a.supportW(f))),
  pull:max(a.cue.grab,a.cue.release,f=>distance(current(f).arms[1].end,a.pullAnchor(f))),
  finalStance:max(288,329,f=>Math.max(...current(f).legs.map((p,i)=>distance(p.end,a.supportI(f,i))))),
  allFeet:max(0,329,f=>Math.max(...current(f).legs.map((p,i)=>distance(p.end,a.actor(f).feet![i])))),
};
const entry=a.cue.unmask-1;
function inside(p:Point,polygon:Point[]){
  return polygon.reduce((yes,[x,y],i)=>{
    const [nx,ny]=polygon[(i+1)%polygon.length];
    return (y>p[1])!==(ny>p[1])&&p[0]<(nx-x)*(p[1]-y)/(ny-y)+x?!yes:yes;
  },false);
}
function worldCorners(f:number){
  const c=a.camera(f),r=-c.roll*Math.PI/180;
  return [-360,360].flatMap(x=>[-640,640].map(y=>[
    c.x+(x*Math.cos(r)-y*Math.sin(r))/c.scale,c.y+(x*Math.sin(r)+y*Math.cos(r))/c.scale
  ] as Point));
}
function project(world:Pick<typeof a,"actor"|"camera">,f:number):Point{
  const root=world.actor(f).root,c=world.camera(f);
  const x=root[0]-c.x,y=root[1]-c.y,r=c.roll*Math.PI/180;
  return [c.scale*(x*Math.cos(r)-y*Math.sin(r))+360,c.scale*(x*Math.sin(r)+y*Math.cos(r))+640];
}
const corners=worldCorners(entry).map(p=>inside(p,a.fragmentPortal(entry).contours[1]));
const cameraSpeed=(w:Pick<typeof a,"actor"|"camera">,f:number)=>distance(project(w,f),project(w,f-1));
const camera={
  units:"720 × 1280 viewbox/world, frame indexes zero-based.",
  portalEntry:a.cue.portalEntry,passage:a.cue.passage,unmask:a.cue.unmask,reception:a.cue.landFar,
  viewportCornersInsideCounterAtLastMaskedFrame:corners,
  beforePeakScreenRootStep:max(170,184,f=>cameraSpeed(b,f)),
  afterPeakScreenRootStep:max(170,184,f=>cameraSpeed(a,f)),
  maskHandoffScreenStep:{before:cameraSpeed(b,177),after:cameraSpeed(a,177)},
  trajectory:range(135,192).map(frame=>({frame,camera:a.camera(frame),actor:a.actor(frame).root,actorScale:a.actor(frame).scale,screenRoot:project(a,frame)})),
};
const secondaryMotion=(w:Pick<typeof a,"bottom">,f:number)=>{
  const zero=w.bottom(a.cue.tension);
  return Math.max(...w.bottom(f).slice(2).map((g,i)=>distance([g.x,g.y],[zero[i+2].x,zero[i+2].y])));
};
const order={grab:a.cue.grab,tension:a.cue.tension,drag:a.cue.pull,targetContact:a.cue.catch,
  dependentChainStarts:a.chainFrames.slice(2),release:a.cue.release,finalLock:a.cue.finalSeat,
  baselineUnlatchedPositionDelta:max(a.cue.tension,a.cue.catch-1,f=>secondaryMotion(b,f)),
  revisedUnlatchedPositionDelta:max(a.cue.tension,a.cue.catch-1,f=>secondaryMotion(a,f)),
};
const minSupport=range(a.cue.grab,a.cue.release).every(f=>a.actor(f).feet!.some(p=>p[1]>=905.8));
if(!corners.every(Boolean)||!minSupport||errors.allFeet.value>.01||errors.stopAfter.value>.01||
   errors.pull.value>.01||errors.platformAfter.value>.01||order.revisedUnlatchedPositionDelta.value>1e-8)
  throw new Error("Contact, camera or causal validation failed: "+JSON.stringify({corners,errors,minSupport,order}));
const strokeSamples=range(a.cue.brace,60).map(frame=>{
  const g=a.obstacle(frame)[0],pose=current(frame);
  const rest=a.outline({...g,pressure:0});
  return {frame,pressure:a.pressure(frame),frontWrist:pose.arms[1].end,
    surfaceDisplacement:horizontalEdge(a.outline(g),765)-horizontalEdge(rest,765),
    gripCenter:a.stopAnchor(frame)};
});
const minJacobian=Math.min(...range(30,60).map(f=>1-.31*a.pressure(f)/a.obstacle(f)[0].w));
if(minJacobian<=0)throw new Error("Non-monotonic S contour deformation");
write("test041_contact_evidence",{timing:a.cue,errors,stop:{wrist:"front",rearHand:"free for balance",contact:[30,48],peak:38,release:48,rebound:49,samples:strokeSamples},
  glyphDeformation:{method:"Inherited compact SVG outline warp, retimed response. Left-edge intersection of the same subdivided path feeds the wrist.",minHorizontalDerivative:minJacobian,forceDirection:[1,0]},
  platform:{contact:85,compression:89,transfer:104,pushOff:110,release:112,ledgeCatch:119,localPlantedCoordinate:a.platformLocalContact,
    plantedInterval:[85,112],stanceBeforeAndAfter:[108,112,113].map(f=>({frame:f,before:distance(b.actor(f).root,b.actor(f-1).root),after:distance(a.actor(f).root,a.actor(f-1).root)})),
    samples:range(85,123).map(frame=>({frame,platform:a.supportW(frame),leadingShoe:a.actor(frame).feet![0],root:a.actor(frame).root}))},
  pull:{order,alwaysAtLeastOneFootSupported:minSupport,chainDependsOn:"C/H registration at targetContact; remaining letters have no release until the first chain frame.",
    anchors:[215,221,227,240,246,249,252].map(frame=>({frame,outline:a.pullAnchor(frame),wrist:current(frame).arms[1].end}))},
  final:{stance:[288,329],weightShift:304,seat:309,headAndTorsoRecovery:[309,326]},
});
write("test041_camera_trajectory",camera);
console.log(JSON.stringify({errors,corners,order,camera:{before:camera.beforePeakScreenRootStep,after:camera.afterPeakScreenRootStep}}));

