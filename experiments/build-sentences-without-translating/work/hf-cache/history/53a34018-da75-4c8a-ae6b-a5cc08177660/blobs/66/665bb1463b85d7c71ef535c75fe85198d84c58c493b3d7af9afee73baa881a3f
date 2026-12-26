import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {writeFile} from "node:fs/promises";
const here = fileURLToPath(new URL("./",import.meta.url));
const {build} = createRequire(new URL("../../.agents/remotion-app/package.json",import.meta.url))("esbuild");

await build({absWorkingDir:here, entryPoints:["hyperframes.ts"], outfile:"composition.js", bundle:true,
  format:"iife", platform:"browser", charset:"utf8"});
const auditBundle=await build({absWorkingDir:here,bundle:true,write:false,platform:"node",format:"esm",stdin:{
  contents:`
    import {clock,audit,examples,FRAMES} from "./motion";
    import {series2CueMap} from "../character-system/v1";
    import {renderFrame} from "./scene";
    export const cues=series2CueMap(clock);
    export const definitions=clock.ordered;
    export const copy=examples;
    export const motion=audit();
    for(let frame=0;frame<FRAMES;frame++) {
      if (/(NaN|Infinity)/.test(renderFrame(frame))) throw Error("Invalid geometry on frame "+frame);
    }
  `,
  resolveDir:here,loader:"ts",
}});
const evidence=await import("data:text/javascript;base64,"+Buffer.from(auditBundle.outputFiles[0].contents).toString("base64"));
const save=(file,data)=>writeFile(new URL(file,import.meta.url),JSON.stringify(data,null,2)+"\n");
await save("events.json",evidence.cues);
await save("work/motion-audit.json",evidence.motion);
await save("work/clock.json",evidence.definitions);
await save("work/lesson-copy.json",evidence.copy);
console.log(evidence.motion);
