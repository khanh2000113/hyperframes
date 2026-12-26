import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {writeFile} from "node:fs/promises";
const here=fileURLToPath(new URL("./",import.meta.url));
const {build}=createRequire(new URL("../../.agents/remotion-app/package.json",import.meta.url))("esbuild");
const base={absWorkingDir:here,bundle:true,charset:"utf8"};
await build({...base,entryPoints:["hyperframes.ts"],outfile:"composition.js",format:"iife",platform:"browser"});
const code=await build({...base,write:false,platform:"node",format:"esm",stdin:{
  resolveDir:here,loader:"ts",contents:
    'export * from "./motion"; export {renderFrame,lessons} from "./scene";'
}});
const {clock,movie,lessons,renderFrame,actors,solveCharacter,giftState,cakeAnchor,checklistPress,lidGrip}=await import("data:text/javascript;base64,"+Buffer.from(code.outputFiles[0].contents).toString("base64"));
const write=(name,data)=>writeFile(new URL(name,import.meta.url),JSON.stringify(data,null,2)+"\n");
await write("work/events.json",movie.cues);
await write("work/lessons.json",lessons);
const samples=[];
const phaseFrames=new Set([0,17,39,47,90,122,165,209,224,238,272,309,332,379,405,434,507,514,518,526,530,536,541,546,552,557,563,569,575,581,588,594,597,603,610,620,631,655,668,683,696,713,729,739,746,755,770,793,820,840,896,916,945,952,959]);
let maxPlantGap=0;
let maxAnkleDelta=0;
const previous=new Map();
const contactErrors={};
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
for(let f=0;f<960;f++){
  const markup=renderFrame(f);
  if(/NaN|Infinity|undefined/.test(markup)) throw Error("Invalid geometry on frame "+f);
  const cast=actors(f).map(a=>{
    const solved=solveCharacter(a.pose,1);
    const world=([x,y])=>[a.mirror?-x:x,y];
    const ankles=solved.legs.map(l=>world(l.end));
    const gap=a.contacts.reduce((max,c)=>Math.max(max,dist(c.target,solved.legs[c.endpoint==="leftFoot"?0:1].end)),0);
    const prev=previous.get(a.name);
    if(prev && !(f===503&&a.name==="friend")) maxAnkleDelta=Math.max(maxAnkleDelta,...ankles.map((v,i)=>dist(v,prev[i])));
    previous.set(a.name,ankles);
    maxPlantGap=Math.max(maxPlantGap,gap);
    return {role:a.name,pelvis:world(solved.pelvis),torsoScreenDegrees:a.pose.lean*(a.mirror?-1:1),ankles,
      knees:solved.legs.map(l=>world(l.joint)),wrists:solved.arms.map(l=>world(l.end)),plants:a.contacts.map(c=>c.id),plantGap:gap};
  });
  const g=giftState(f), c=cakeAnchor(f);
  const points={
    122:[0,0,[167,627]],165:[0,1,[g.x-43,g.y-27]],209:[0,1,[g.x-43,g.y-27]],
    332:[0,1,[g.x-43,g.y-27]],405:[0,1,[691,551]],620:[1,1,[c[0]+27,c[1]-4]],
    729:[0,1,[g.x-43,g.y-26]],739:[2,1,lidGrip(f)]
  };
  if(points[f]){ const [a,hand,target]=points[f]; contactErrors[f]={target,wrist:cast[a].wrists[hand],distance:dist(target,cast[a].wrists[hand])}; }
  if(phaseFrames.has(f)) samples.push({frame:f,seconds:f/30,actors:cast,gift:g,cake:c,checklistPress:checklistPress(f)});
}
await write("work/motion-measurements.json",{units:"SVG units (2 encoded pixels each)",maxPlantGap,maxAnkleDelta,contactErrors,samples,events:clock.ordered});
console.log(JSON.stringify({maxPlantGap,maxAnkleDelta,contactErrors},null,2));

