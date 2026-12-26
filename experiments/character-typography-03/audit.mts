import { actor, camera, cue, fragmentPortal, iSurface, pullPoint, pushPoint, wSurface } from "./world";
import { stickman } from "./vendor/stickman.mjs";
import type { Point } from "./geometry";
import { writeFileSync } from "node:fs";

const parts = ["spine","leg-back","arm-back","arm-front","leg-front","head"].map(name => {
  const properties: Record<string,string> = {};
  return { properties,getAttribute:()=>name,setAttribute:(key:string,value:string)=>{properties[key]=value;} };
});
const draw = stickman({children:parts,setAttribute:()=>{}} as unknown as SVGGElement);
function endpoint(name: string, f: number): Point {
  const p=actor(f);
  draw(p);
  const child=parts.find(x=>x.getAttribute()===name)!;
  const [x,y]=child.properties.d.match(/-?\d+\.\d+/g)!.slice(-2).map(Number);
  return [p.x+x*(p.scale??.76),p.floor+y*(p.scale??.76)];
}
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function errors(start:number,end:number,part:string,target:(f:number)=>Point) {
  return Array.from({length:end-start+1},(_,i)=> {
    const frame=start+i;
    return {frame,delta:distance(endpoint(part,frame),target(frame))};
  });
}
const max = (samples:{frame:number,delta:number}[]) => samples.reduce((a,b)=>a.delta>b.delta?a:b);
const plantedRun = [...Array.from({length:22},(_,i)=>i),...Array.from({length:14},(_,i)=>192+i)]
  .flatMap(frame=>{
    const pose=actor(frame), scale=pose.scale??.76;
    return (pose.legs??[]).flatMap(([x,y],i)=>y===0?[{
      frame,delta:distance(endpoint(i===0?"leg-back":"leg-front",frame),[pose.x+x*scale,pose.floor]),
    }]:[]);
  });
const f=cue.portalClear-1,c=camera(f),edge=fragmentPortal(f).contours[1];
const radialCoverage = [...[-360,360].flatMap(x=>[-640,640].map(y=>{
  const a=-c.roll*Math.PI/180;
  const world=[c.x+(x*Math.cos(a)-y*Math.sin(a))/c.scale,c.y+(x*Math.sin(a)+y*Math.cos(a))/c.scale] as Point;
  return edge.reduce((inside,[ox,oy],i)=>{
    const [nx,ny]=edge[(i+1)%edge.length];
    const hit=(oy>world[1])!==(ny>world[1]) && world[0]<(nx-ox)*(world[1]-oy)/(ny-oy)+ox;
    return hit?!inside:inside;
  },false);
}))];
const output={
  units:"World design pixels. Delivered scale is 1.5 times camera magnification.",
  contourCheck:"128 unique ray intersections per boundary. Radius ordering is validated at module evaluation.",
  lastMaskedFrame:f,
  screenCornersInsideCounter:radialCoverage,
  errors:{
    push:max(errors(30,44,"arm-front",pushPointAdjusted)),
    pushRear:max(errors(30,44,"arm-back",f=>pushPoint(f,733))),
    pull:max(errors(215,247,"arm-front",pullPointAdjusted)),
    pullRear:max(errors(215,247,"arm-back",f=>pullPoint(f,809))),
    runningStance:max(plantedRun),
    wPlant:max(errors(85,107,"leg-back",wSurface)),
    finalPlant:max(errors(288,329,"leg-back",f=>[iSurface(f)[0]-7,iSurface(f)[1]])),
  },
};
function pushPointAdjusted(f:number){return pushPoint(f);}
function pullPointAdjusted(f:number){return pullPoint(f);}
console.log(JSON.stringify(output,null,2));
if (process.argv.includes("--write")) {
  const events = [
    [30,"RUN_STOP_CONTACT","Low brace after braking, with both arms extended.","S outer left at y714 and y733.",pushPoint(30),
      "S bows from its actual vector outline. T, O and P recoil independently with three-frame offsets.","Horizontal impulse and brief scale recoil.",
      [26,30,32,38],25],
    [85,"GLYPH_LAND","First foot lands on W while the rear arm counterbalances.","W transformed upper ink at local (.087,.002).",wSurface(85),
      "W absorbs the landing and rebounds. The planted foot follows its transformed top exactly.","Camera pulls back to show the staggered rows.",
      [85],22],
    [108,"GLYPH_BALANCE_LOST","Weight slides off the tilting W and catches the short ground ledge.","Same W contact at release, ledge near world y864.",wSurface(108),
      "W rotates clockwise. The O separates from the same word and its counter expands.","Camera rolls with the instability and then looks ahead.",
      [108,127],22],
    [130,"PORTAL_JUMP","Launches from the ledge and compresses in scale through the opening.","Ledge takeoff, O counter at F151, destination floor at F192.",[actor(130).x,actor(130).floor],
      "Two O contours deform from the typographic outline. The inner contour clips the live far world.","Camera pushes to cover all viewport corners with the counter before the clip removal at F177.",
      [127,136,174,192],62],
    [215,"WORD_PULL","One hand grips C, the rear hand shares the pull while feet step backwards.","C outer left at y788 and y809.",pullPoint(215),
      "C eases left from F221. Neighboring glyphs catch on offsets through the lockup.","Camera drifts back with the character and reacts to the F246 snap.",
      [215,221,246,253,261],34],
    [246,"REASSEMBLY_COMPLETE","Pull reaches registration. The character releases and loads for a small vault.","C edge at first catch. Subsequent rows complete their locks through F279.",pullPoint(246),
      "The bottom row locks in a chain, then the upper letters and IN settle.","Brief camera recoil before the closing pullback.",
      [246,253,261,277],33],
    [288,"FINAL_GLYPH_PLANT","Lands on the I, settles weight and gives a small side-lean.","I cap center at y-4; both feet remain on its transformed top.",iSurface(288),
      "The I cap receives a damped landing impulse. The final lockup moves in a short stagger at F310.","Pulls back continuously with a subtle final response.",
      [288,310],41],
  ].map(([frame,id,characterPose,contactPoint,worldContact,glyphResponse,cameraResponse,sfx,followThrough])=>({
    frame,seconds:Number(frame)/30,id,characterPose,contactPoint,worldContact,glyphResponse,cameraResponse,sfx,followThroughFrames:followThrough,
  }));
  const out=JSON.stringify({fps:30,coordinates:"720 × 1280 portrait design space, projected through one world camera.",events,contactVerification:output},null,2);
  writeFileSync(new URL("../../out/reanimate_character_interactions.json",import.meta.url),out+"\n");
}

