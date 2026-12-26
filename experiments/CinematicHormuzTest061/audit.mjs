import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {camera,geo,flatten,setAt,sub,dot,project,geoKeys,macroKeys,networkKeys,shipPosition} from './motion.mjs';
import {diameter,globe,terrain,water} from './geography.mjs';
import {matchPoint,oilMeshes,oilPoint,routePoint} from './transform.mjs';
import {tanker,wake} from './vessel.mjs';

const out=path.resolve(fileURLToPath(new URL('./',import.meta.url)),'../../out/motion-rnd/test06-1-cinematic-hormuz');
await mkdir(out,{recursive:true});
const save=(name,data)=>writeFile(path.join(out,'test06_1_'+name+'.json'),JSON.stringify(data,null,2)+'\n');
const length=v=>Math.hypot(...v);
const copied=[globe(),terrain(),water(),tanker(),...wake(),...oilMeshes(11),...oilMeshes(13.5)];
const measures=copied.map(({vertices,indices})=>{
  assert(vertices.every(Number.isFinite));
  assert(vertices.length%11===0);
  if(indices)assert(indices.every(v=>v<vertices.length/11));
  return {vertices:vertices.length/11,triangleCount:indices?.length/3||vertices.length/33};
});
const linearDelta=(a,b)=>length(sub(a,b));
const markerErrors=[[56.46,26.535],[56.37,26.84],[56.39,26.37],[55.92,26.7]].map(([lon,lat])=>{
  const roundTrip=linearDelta(geo(lon,lat,0,.5),geo(lon,lat,0,.500001));
  assert(roundTrip<.00001);
  return {lon,lat,oneMillionthFlattenStepKm:roundTrip,globe:geo(lon,lat),plane:geo(lon,lat,0,1)};
});
const width=linearDelta(geo(...diameter[0]),geo(...diameter[1]));
assert(Math.abs(width-39)<.24);
let maxMatch=0,maxScreenTimeJump=0;
for(let i=0;i<2;i++) for(let j=0;j<=96;j++){
  const a=project(matchPoint(i,j/96),camera(13.5,'macro'));
  const b=project(routePoint(i,j/96),camera(13.5,'network'));
  const exact=project(oilPoint(i,j/96,13.5),camera(13.5,'macro'));
  const before=project(oilPoint(i,j/96,809/60),camera(809/60,'macro'));
  const pixels=(p,q)=>Math.hypot((p[0]-q[0])*540,(p[1]-q[1])*960);
  maxMatch=Math.max(maxMatch,pixels(a,b),pixels(exact,b));
  maxScreenTimeJump=Math.max(maxScreenTimeJump,pixels(before,b));
}
assert(maxMatch<1e-7);
const samples=Array.from({length:1200},(_,frame)=>{
  const t=frame/60,c=camera(t,setAt(t));
  assert([...c.eye,...c.aim,...c.forward,c.r,c.near].every(Number.isFinite));
  assert(Math.abs(dot(c.forward,c.up))<1e-9);
  return {frame,t,coordinateSystem:c.set==='macro'?'local studio units':'east-up-south km',terrainFlatten:flatten(t),...c};
});
const stats=['geo','macro','network'].map(set=>{
  const items=samples.filter(s=>s.set===set);
  const steps=items.slice(1).map((s,i)=>({
    d:linearDelta(s.eye,items[i].eye), rotate:Math.acos(Math.max(-1,Math.min(1,dot(s.forward,items[i].forward))))*180/Math.PI,
    logDistanceStep:Math.abs(Math.log(s.r/items[i].r))
  }));
  return {set,maxWorldStep:Math.max(...steps.map(s=>s.d)),maxRotationDegrees:Math.max(...steps.map(s=>s.rotate)),maxLogDistanceStep:Math.max(...steps.map(s=>s.logDistanceStep))};
});
const derivative=[];
for(const [set,keys] of [['geo',geoKeys],['macro',macroKeys],['network',networkKeys]]){
  for(const [t] of keys.slice(1,-1)){
    const dt=1e-6,c=camera(t,set),a=camera(t-dt,set),b=camera(t+dt,set);
    const residual=length(sub(sub(c.eye,a.eye),sub(b.eye,c.eye)))/dt;
    const speed=length(sub(b.eye,a.eye))/(2*dt);
    const relative=residual/Math.max(1,speed);
    assert(relative<.012);
    derivative.push({set,t,leftRightVelocityResidual:residual,relativeVelocityResidual:relative});
  }
}
await save('camera_trajectory',{coordinateSystems:{geo:'One sphere-centered Earth in local WGS84 longitudes and latitudes on a 6,371 km spherical model. Units are km.',macro:'Independent procedural studio, arbitrary units.',network:'Same Earth coordinate system as the opening.'},frames:1200,fps:60,shotChoreography:[{frame:0,action:'Oblique orbit'},{frame:180,action:'Continued descent into a registered terrain patch'},{frame:390,action:'Continuous tracking descent into meters-scale range'},{frame:600,action:'Dark-hull reflection match cut into a separate studio'},{frame:810,action:'Screen-matched routes reopen the Earth camera during pullback'},{frame:1020,action:'Continuous geographical return and settle'}],keys:{geo:geoKeys,macro:macroKeys,network:networkKeys},derivative,stats,samples});
await save('transition_geometry',{meshEvidence:measures,approximateGaugeKm:width,waterwayGauge:'Illustrative transect at the mapped strait. IEA measurement is cited separately.',markerErrors,cameraNetworkBridgeMaxPixelErrorAtCut1080x1920:maxMatch,maximumSampledStepFromFrame809To810Px:maxScreenTimeJump,tankerTravelBetween7And9Km:linearDelta(shipPosition(7),shipPosition(9)),handoffs:[
{frame:180,method:'The same longitude/latitude sample maps into both spherical and tangent-plane XYZ. A registered fine patch inherits the global surface under the continuously moving geographic camera.'},
{frame:390,method:'An uninterrupted eye/look path closes the distance logarithmically while the sea surface resolves from the chart plane to a shaded near-field patch. The hull and wake share a single illustrative pose.'},
{frame:600,method:'An editorial dark-surface match cut with hull reflection and studio reflections. Benchmark contains two coordinate systems.'},
{frame:710,method:'Two swept tube surfaces change centerline, taper, curvature and position with fixed mesh topology. The final centerlines read as 20.'},
{frame:810,method:'Two tube centerlines match two geographic arcs in screen space at the handoff. Path samples are backprojected to the macro set then rendered in geographic coordinates across the cut.'},
{frame:1020,method:'One geographic camera moves inward from orbit. The terrain mesh levels from curved Earth toward the final local projection.'}
]});
console.log(JSON.stringify({frames:samples.length,width,maxMatch,maxScreenTimeJump,stats,triangles:measures.map(m=>m.triangleCount)}));

