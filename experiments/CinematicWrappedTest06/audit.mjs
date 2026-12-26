import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {camera,cameraKeys,sub,dot} from './motion.mjs';
import {handoffs,meshFloats,sectionAt,writeMesh} from './geometry.mjs';

const out=path.resolve(fileURLToPath(new URL('./',import.meta.url)),'../../out/motion-rnd/test06-cinematic-wrapped');
await mkdir(out,{recursive:true});
const duration=15, fps=60, frames=900;
const size=(a,b)=>Math.hypot(...sub(a,b));
const buffer=new Float32Array(meshFloats);
const cameraSamples=[];
let maxStep=0, maxDirection=0, maxStripCenterStep=0, lastStrips=[];
for(let frame=0;frame<frames;frame++){
  const t=frame/fps;
  const state=camera(t);
  if(frame){
    maxStep=Math.max(maxStep,size(state.eye,cameraSamples.at(-1).eye));
    maxDirection=Math.max(maxDirection,Math.acos(Math.min(1,Math.max(-1,dot(state.forward,cameraSamples.at(-1).forward))))*180/Math.PI);
  }
  cameraSamples.push({frame,t,...state});
  const strips=Array.from({length:48},(_,i)=>sectionAt(i,.5,t).p);
  if(frame) for(let i=0;i<48;i++) maxStripCenterStep=Math.max(maxStripCenterStep,size(strips[i],lastStrips[i]));
  lastStrips=strips;
  assert.equal(writeMesh(buffer,t),meshFloats);
  assert(buffer.every(Number.isFinite),'Invalid mesh coordinate at '+frame);
}
const derivativeErrors=cameraKeys.slice(1,-1).map(({t})=>{
  const dt=1e-5;
  const a=camera(t-dt).eye,b=camera(t).eye,c=camera(t+dt).eye;
  return {t, velocity_delta_world_units_per_second:size(sub(b,a),sub(c,b))/dt};
});
assert(derivativeErrors.every(e=>e.velocity_delta_world_units_per_second<.01));
const crosses=cameraSamples.findIndex(s=>s.eye[2]<=-1.55);
assert(crosses>690&&crosses<720);
const transitionDescriptions=[
  'Zero remains the same outer stroke inventory as its radius expands into a disc. Other digits draw inward into the interior grooves.',
  'The closed segmented grooves unroll into four sampled waveform lanes. Strip identity and mesh connectivity persist.',
  'Corresponding waveform strips reshape into four material strata in each of twelve depth-staggered columns.',
  'Each material strip moves into one of eight tiles on one of six thin faces; the print comes from UV-indexed shader graphics.',
  'The six faces rotate about fixed edge axes. Eight tiles in a face share one hinge transform before the corner seams seat.',
  'The hinges reverse, spreading the faces. The strip mesh then redistributes onto four edges of a through-aperture.',
  'The same aperture strips move forward in world space and reshape into a new arrangement of the four numeral paths.',
];
const checks=handoffs.map((handoff,i)=>{
  const times=[handoff.start,handoff.end];
  const epsilon=1e-6;
  const maxTemporalDisplacement=Math.max(...times.flatMap(t=>Array.from({length:48},(_,id)=>
    size(sectionAt(id,.5,t-epsilon).p,sectionAt(id,.5,t+epsilon).p))));
  assert(maxTemporalDisplacement<.002);
  return {...handoff,maxCenterDisplacementAcrossTwoMicroseconds:maxTemporalDisplacement,method:transitionDescriptions[i]};
});
const write=(name,value)=>writeFile(path.join(out,name),JSON.stringify(value,null,2)+'\n');
await write('test06_camera_trajectory.json',{
  fps,duration,frames,model:'Time-aware cubic Hermite, in one world. Camera looks at a separate continuous target spline.',
  coordinate_system:'X right, Y up, camera points toward negative Z; dimensions are in world units.',
  maxEyeStepWorldUnits:maxStep,maxOrientationStepDegrees:maxDirection,derivativeErrors,portalPlaneZ:-1.55,
  firstFrameAcrossPortal:crosses,keys:cameraKeys,samples:cameraSamples
});
await write('test06_transition_geometry.json',{
  persistentStrips:48,bevelSides:8,longitudinalSegments:6,trianglesPerStrip:112,verticesPerFrame:meshFloats/15,
  cameraCrossingFrame:crosses,maxStripCenterStepWorldUnits:maxStripCenterStep,
  frameValidation:'900 frames generated with fixed vertex count and finite vertex attributes. Endpoint spot checks use strip center displacement.',
  checks,
});
console.log(JSON.stringify({frames,meshFloats,maxStep,maxDirection,maxStripCenterStep,crosses}));

