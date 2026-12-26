import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {writeFile} from "node:fs/promises";

const here = fileURLToPath(new URL("./",import.meta.url));
const require = createRequire(new URL("../../../.agents/remotion-app/package.json",import.meta.url));
const {build} = require("esbuild");
await build({absWorkingDir:here,entryPoints:["hyperframes.ts"],outfile:"composition.js",
  bundle:true,format:"iife",platform:"browser"});
const node = await build({
  absWorkingDir:here,
  stdin:{contents:String.raw`
    import {barista,composition,clock,walks} from "./motion";
    import {armRatio,solveCharacter} from "./arm-fit";
    import {renderFrame} from "./scene";
    import {boneLengths,distance,series2CueMap} from "../../character-system/v1";
    export const cues=series2CueMap(clock);
    export const events=clock.ordered;
    export const frames=composition.frames;
    export const checked=[];
    export const walkStats=[];
    export let maxArmRatioDeviation=0;
    export let restingLean=0;
    export let carryTorso=0;
    export const armLengthRatio=armRatio;
    const walking=[];
    const walkFrames = ([start,end],f) => f>=start && f<=end;
    for(let f=0;f<frames;f++){
      if (/(?:NaN|Infinity)/.test(renderFrame(f))) throw Error("Non-finite SVG at frame "+f);
      const actor=composition.sample(f).character;
      for (const [i,sample] of [barista(f),actor].entries()) {
        const solved=solveCharacter(sample.pose,i);
        const [left,right]=solved.arms;
        const positions={leftHand:left.end,rightHand:right.end,leftFoot:solved.legs[0].end,rightFoot:solved.legs[1].end};
        for(const lock of sample.contacts) checked.push({...lock,frame:f,error:distance(positions[lock.endpoint],lock.target)});
        for(const [side,arm] of solved.arms.entries()){
          const segments=[distance(arm.origin,arm.joint),distance(arm.joint,arm.end)];
          segments.forEach((length,bone)=>{
            const ratio=length/(boneLengths.arms[side][bone]*sample.pose.scale);
            maxArmRatioDeviation=Math.max(maxArmRatioDeviation,Math.abs(ratio-armRatio));
          });
        }
        if(i===1){
          if (walks.some(interval=>walkFrames(interval,f))) walking.push({f,lean:Math.abs(sample.pose.lean),
            head:Math.abs(sample.pose.lean+sample.pose.head),pelvisY:solved.pelvis[1]});
          if(f<25 || f>=645) restingLean=Math.max(restingLean,Math.abs(sample.pose.lean));
          if(f>=574 && f<=636) carryTorso=Math.max(carryTorso,Math.abs(sample.pose.lean));
        }
      }
    }
    for(const interval of walks){
      const rows=walking.filter(({f})=>walkFrames(interval,f));
      const pelvis=rows.map(row=>row.pelvisY);
      walkStats.push({frames:interval,torso:Math.max(...rows.map(row=>row.lean)),
        head:Math.max(...rows.map(row=>row.head)),pelvisTravel:Math.max(...pelvis)-Math.min(...pelvis)});
    }
  `,resolveDir:here,loader:"ts"},
  bundle:true,platform:"node",format:"esm",write:false
});
const {cues,events,checked,frames,walkStats,restingLean,carryTorso,armLengthRatio,maxArmRatioDeviation} = await import("data:text/javascript;base64," +
  Buffer.from(node.outputFiles[0].text).toString("base64"));
await writeFile(new URL("./events.json",import.meta.url),JSON.stringify(cues,null,2)+"\n");
await writeFile(new URL("./work/motion-clock.json",import.meta.url),JSON.stringify({fps:30,frames,events},null,2)+"\n");
const contactMaxima={};
for (const id of new Set(checked.map(contact=>contact.id))) {
  const group=checked.filter(c=>c.id===id);
  const worst=group.reduce((a,b)=>a.error>b.error?a:b);
  contactMaxima[id]={samples:group.length,error:worst.error,frame:worst.frame};
}
const details={armLengthRatio,maxArmRatioDeviation,restingLean,carryTorso,walkStats,contactMaxima};
console.log(JSON.stringify(details,null,2));
await writeFile(new URL("./work/motion-verification.json",import.meta.url),JSON.stringify(details,null,2)+"\n");
if(maxArmRatioDeviation>1e-8 || walkStats.some(walk=>walk.torso>5 || walk.head>6 || walk.pelvisTravel>4)) process.exitCode=1;
for (const type of ["Hand","Foot"]) {
  const group=checked.filter(c=>c.endpoint.endsWith(type));
  const worst=group.reduce((a,b)=>a.error>b.error?a:b);
  console.log(type,group.length,worst);
  if (worst.error>.025) process.exitCode=1;
}

