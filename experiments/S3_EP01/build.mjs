import {createRequire} from "node:module";
import {mkdir,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const here=fileURLToPath(new URL("./",import.meta.url));
const require=createRequire(import.meta.url);
let esbuild;
for(const name of ["./work/toolchain/node_modules/esbuild","esbuild"]) {
  try { esbuild=require(name); break; }
  catch(error) { if(error.code!=="MODULE_NOT_FOUND") throw error; }
}
if(!esbuild) throw Error("Install esbuild locally before building the episode");

await mkdir(new URL("./work/",import.meta.url),{recursive:true});
await esbuild.build({absWorkingDir:here,entryPoints:["hyperframes.ts"],outfile:"composition.js",
  bundle:true,format:"iife",platform:"browser"});

const audit=await esbuild.build({absWorkingDir:here,stdin:{contents:`
  import {clock,frames,composition,friend} from "./motion";
  import {renderFrame} from "./scene";
  import {boneLengths,distance,series2CueMap} from "../character-system/v1";
  import {armRatio,solveCharacter} from "../s3-production-pilot-02/pilot-02-1/arm-fit";
  export const cues=series2CueMap(clock);
  export const results={frames,maxArmRatioError:0,contacts:{}};
  for(let f=0;f<frames;f++){
    if (/NaN|Infinity|undefined/.test(renderFrame(f))) throw Error("Non-finite SVG at frame "+f);
    for(const [sample,elbow] of [[composition.sample(f).character,1],[friend(f),0]]){
      const fit=solveCharacter(sample.pose,elbow);
      const points={leftHand:fit.arms[0].end,rightHand:fit.arms[1].end,leftFoot:fit.legs[0].end,rightFoot:fit.legs[1].end};
      fit.arms.forEach(({origin,joint,end},side)=>{
        [distance(origin,joint),distance(joint,end)].forEach((length,bone)=>{
          const error=Math.abs(length/(boneLengths.arms[side][bone]*sample.pose.scale)-armRatio);
          results.maxArmRatioError=Math.max(results.maxArmRatioError,error);
        });
      });
      for(const {id,endpoint,target} of sample.contacts){
        const error=distance(points[endpoint],target);
        const record=results.contacts[id]??={maxError:0,frame:0};
        if(error>record.maxError) {record.maxError=error;record.frame=f;}
      }
    }
  }
`,resolveDir:here,loader:"ts"},bundle:true,platform:"node",format:"esm",write:false});
const {cues,results}=await import("data:text/javascript;base64,"+Buffer.from(audit.outputFiles[0].text).toString("base64"));
await writeFile(new URL("./events.json",import.meta.url),JSON.stringify(cues,null,2)+"\n");
await writeFile(new URL("./work/motion-check.json",import.meta.url),JSON.stringify(results,null,2)+"\n");
console.log(JSON.stringify(results));
if(results.maxArmRatioError>1e-8 || Object.values(results.contacts).some(contact=>contact.maxError>.025)) process.exitCode=1;
