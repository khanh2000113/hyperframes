import {writeFileSync} from "node:fs";
import {actor, camera, cue, fragmentPortal, obstacle, outline, pressure, pull, push, supportI, supportW} from "./world";
import {design, distance, lengths, solve} from "./rig";
import {actor as beforeActor, obstacle as beforeObstacle} from "../character-typography-03/world";
import {glyphContours, horizontalEdge, type Point} from "../character-typography-03/geometry";
import {stickman} from "../character-typography-03/vendor/stickman.mjs";

const out=(name:string,data:unknown)=>writeFileSync(new URL("../../out/"+name+".json",import.meta.url),JSON.stringify(data,null,2)+"\n");
const scratch=(name:string,data:unknown)=>writeFileSync(new URL("../../.reanimate/character-typography-04/"+name+".json",import.meta.url),JSON.stringify(data,null,2)+"\n");
const frames=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const worst=(start:number,end:number,fn:(f:number)=>number)=>frames(start,end)
  .map(f=>({frame:f,error:fn(f)})).reduce((a,b)=>a.error>=b.error?a:b);
const model=(f:number)=>solve(actor(f));
const feetError=(f:number)=>Math.max(...model(f).legs.map((l,i)=>distance(l.end,actor(f).feet![i])));

const oldParts=["leg-back","arm-back","spine","leg-front","arm-front","head"].map(name=>{
  const attrs:Record<string,string>={};
  return {name,attrs,getAttribute:()=>name,setAttribute:(k:string,v:string)=>{attrs[k]=v;}};
});
const oldRig=stickman({children:oldParts,setAttribute:()=>{}} as unknown as SVGGElement);
function oldFootError(f:number){
  const p=beforeActor(f); oldRig(p);
  return Math.max(...[0,1].map(i=>{
    const leg=oldParts.find(n=>n.name===(i?"leg-front":"leg-back"))!;
    const [x,y]=leg.attrs.d.match(/-?\d+\.\d+/g)!.slice(-2).map(Number);
    return distance([x,y],p.legs![i])*(p.scale??.76);
  }));
}
function contains(contour:Point[],p:Point){
  return contour.reduce((inside,[ax,ay],i)=>{
    const [bx,by]=contour[(i+1)%contour.length];
    return (ay>p[1])!==(by>p[1]) && p[0]<(bx-ax)*(p[1]-ay)/(by-ay)+ax ? !inside:inside;
  },false);
}
const viewport=(f:number)=>{
  const v=camera(f),a=-v.roll*Math.PI/180;
  return [-360,360].flatMap(x=>[-640,640].map(y=>[
    v.x+(x*Math.cos(a)-y*Math.sin(a))/v.scale,
    v.y+(x*Math.sin(a)+y*Math.cos(a))/v.scale,
  ] as Point));
};
const last=cue.unmask-1;
const corners=viewport(last).map(p=>contains(fragmentPortal(last).contours[1],p));
const unsupportedPullFrames=frames(215,252).filter(f=>actor(f).feet!.every(p=>p[1]<905.8));
const kneeClearance=Math.min(...([[0,54,864],[192,264,909]] as const).flatMap(([lo,hi,floor])=>
  frames(lo,hi).flatMap(f=>model(f).legs.map(l=>floor-l.joint[1]-4*actor(f).scale))));
const metrics={
  principalWristStop:worst(30,46,f=>distance(model(f).arms[1].end,push(f,true))),
  principalWristPull:worst(215,252,f=>distance(model(f).arms[1].end,pull(f,true))),
  platformWPlant:worst(85,107,f=>distance(model(f).legs[0].end,supportW(f))),
  finalCapsIFootAndNFoot:worst(288,329,f=>Math.max(...model(f).legs.map((l,i)=>distance(l.end,supportI(f,i))))),
  allAnkleTargets:worst(0,329,feetError),
  priorPullAnkleTargetError:worst(215,251,oldFootError),
  updatedPullAnkleTargetError:worst(215,251,feetError),
  lastMaskedFrame:last,screenCornersInsideCounter:corners,
  unsupportedPullFrames,
  minimumGroundKneeClearanceIncludingStroke:kneeClearance,
  projectedCameraCenterStep:worst(1,329,f=>distance([camera(f).x,camera(f).y],[camera(f-1).x,camera(f-1).y])),
};
if(!corners.every(Boolean) || unsupportedPullFrames.length || kneeClearance<0 || metrics.allAnkleTargets.error>=.05 ||
   metrics.principalWristStop.error>=.05 || metrics.principalWristPull.error>=.05)
  throw new Error("Spatial or contact audit failed: "+JSON.stringify(metrics));
const events=[
  [24,cue.brace,46,"STOP_BRACE","Forward wrist; both ankles planted","S and near ground",push(30,true),[1,0],
    "Decelerates into a split stance. Hips sink and torso leans into S while the free arm counterbalances.",
    "Compact outline warp peaks at F38. T, O and P receive smaller staggered reactions.",
    "Short horizontal recoil and small pullback.",[26,30,34,46]],
  [77,cue.landW,108,"LETTER_PLATFORM_LANDING","Leading foot on the W upper stroke","W",supportW(85),[0,1],
    "Leading foot lands on the transformed stroke. Pelvis drops further through F88 and recovers before the transfer.",
    "W briefly compresses downward and tips under load before recovery.",
    "Opens framing for WORD BY WORD and reacts to the landing.",[85,109]],
  [119,cue.takeoff,133,"PORTAL_TAKEOFF","Near and far feet on the short ledge","Ledge",actor(131).feet![1],[.42,-.91],
    "Catches the ledge, lowers the hips, extends through the support, then tucks the legs.",
    "The O is separated and expands out of the related WORD outlines.",
    "Looks ahead and follows the upward arc.",[119,128,135]],
  [138,cue.passage,cue.unmask,"PORTAL_PASSAGE","Whole articulated character","O inner contour",actor(151).root,[1,0],
    "Passes behind the lip, through the counter, and then extends for the far-side landing.",
    "The true contour is the live destination clip until it covers the whole screen.",
    "Follows the actor into the counter and eases into the far world.",[135,192]],
  [206,cue.grab,cue.release,"WORD_GROUP_GRAB","Forward wrist","C left outline",pull(215,true),[-1,0],
    "Front wrist seats on C. The rear arm balances the leaning torso.",
    "C and H remain in resistance briefly, linked at one horizontal displacement.",
    "Holds a readable diagonal view of wrist and stance.",[215,221]],
  [221,227,cue.release,"WORD_GROUP_PULL","Forward wrist and alternate planted feet","Linked C and H",pull(227,true),[-1,0],
    "Hips move back before the glyph pair accelerates. Each backward step ends on a fixed ground position.",
    "The linked pair catches at F246. Remaining glyphs settle with staggered residual movement.",
    "Tracks the pull left and reacts at the magnetic catch.",[221,229,246,254,263]],
  [299,cue.lock,320,"FINAL_LOCK","Rear foot on the I cap, front foot braced on N","I, then adjacent letters",supportI(304,0),[0,1],
    "After landing at F288, the figure shifts weight onto I while the opposite foot stays supported by N.",
    "A 29-unit I seat closes by F309, followed by an underline completion and staggered typographic recoil.",
    "Brief pressure reaction, then a continuous final pullback.",[288,304,309]],
].map(([startFrame,contactFrame,releaseFrame,id,limb,object,point,force,pose,glyphResponse,cameraResponse,sfx])=>({
  id,startFrame,contactFrame,releaseFrame,seconds:Number(contactFrame)/30,contactWorldPosition:point,
  limb,object,forceDirection:force,characterPose:pose,glyphResponse,cameraResponse,
  sfxFrames:sfx,sfxSeconds:(sfx as number[]).map(x=>x/30),
}));
out("test04_contact_events",{fps:30,coordinateSpace:"720 × 1280 design units, before one camera transform",events,metrics});

const shapeAt=(f:number)=>{
  const g=obstacle(f)[0];
  return {...g,x:0,y:0,angle:0};
};
const strain=(f:number)=>{
  const g=shapeAt(f),rest=outline({...g,pressure:0});
  const pressed=outline(g);
  return Math.max(...frames(1,49).map(i=>{
    const y=g.h*i/50;
    return Math.abs(horizontalEdge(pressed,y)-horizontalEdge(rest,y));
  }));
};
const priorStrain=(f:number)=>{
  const g={...beforeObstacle(f)[0],x:0,y:0,angle:0};
  const old=glyphContours(g),rest=glyphContours({...g,flex:0});
  return Math.max(...frames(1,49).map(i=>{
    const y=g.h*i/50;
    return Math.abs(horizontalEdge(old,y)-horizontalEdge(rest,y));
  }));
};
const turns=(a:Point,b:Point,c:Point)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function intersections(shape:Point[]) {
  let hits=0;
  for(let i=0;i<shape.length;i++){
    for(let j=i+2;j<shape.length;j++){
      if(i===0&&j===shape.length-1) continue;
      const a=shape[i],b=shape[(i+1)%shape.length],c=shape[j],d=shape[(j+1)%shape.length];
      if(turns(a,b,c)*turns(a,b,d)<-1e-9&&turns(c,d,a)*turns(c,d,b)<-1e-9) hits++;
    }
  }
  return hits;
}
const minimumJacobian=Math.min(...frames(30,54).map(f=>1-.31*pressure(f)/shapeAt(f).w));
const crossingCount=frames(30,54).reduce((total,f)=>total+outline(shapeAt(f)).reduce((sum,p)=>sum+intersections(p),0),0);
const deformation={
  glyph:"S",source:"Test 03 normalized Be Vietnam Pro 900 outlines from the local production font",
  method:"Subdivide font outline segments to at most five world units, apply a compact fourth-order horizontal warp around normalized y=0.61, then use the same forward outline both for SVG and the wrist intersection.",
  timeline:{contact:30,peak:38,release:46,settledBy:54},
  sampleFrames:[30,33,36,38,40,44,47,50,54].map(frame=>({frame,strokeOffset:strain(frame)})),
  estimatedPeakLocalDisplacement:worst(30,54,strain),baselinePeakLocalDisplacement:worst(30,54,priorStrain),
  displacementUnits:"World design units, camera excluded. Left outline sampled at 49 shared normalized y coordinates.",
  minimumLocalDerivative:minimumJacobian,properNonadjacentSegmentCrossings:crossingCount,
  validation:"Positive horizontal derivative at every sampled frame, unchanged y coordinates, and no detected self-crossings preserve contour topology.",
};
if(crossingCount||minimumJacobian<=0) throw new Error("S contour failed topology validation");
out("test04_glyph_deformation",deformation);
scratch("motion-audit",{metrics,deformation,design:{headDiameter:2*design.radius,stroke:design.stroke,lengths}});
console.log(JSON.stringify({metrics,deformation},null,2));

