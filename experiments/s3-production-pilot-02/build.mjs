import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {writeFile} from "node:fs/promises";

const here = fileURLToPath(new URL("./",import.meta.url));
const require = createRequire(new URL("../../.agents/remotion-app/package.json",import.meta.url));
const {build} = require("esbuild");
await build({absWorkingDir:here,entryPoints:["hyperframes.ts"],outfile:"composition.js",
  bundle:true,format:"iife",platform:"browser"});
const node = await build({
  absWorkingDir:here,
  stdin:{contents:String.raw`
    import {composition,clock} from "./motion";
    import {renderFrame} from "./scene";
    import {contactErrors,series2CueMap} from "../character-system/v1";
    export const cues=series2CueMap(clock);
    export const events=clock.ordered;
    export const checked=Array.from({length:composition.frames},(_,f)=>
      contactErrors(composition.sample(f).character).map(c=>({...c,frame:f}))).flat();
    for(let frame=0;frame<composition.frames;frame++){
      if (/\b(?:NaN|Infinity)\b/.test(renderFrame(frame))) throw Error("Non-finite SVG at frame "+frame);
    }
  `,resolveDir:here,loader:"ts"},
  bundle:true,platform:"node",format:"esm",write:false
});
const {cues,events,checked} = await import("data:text/javascript;base64," +
  Buffer.from(node.outputFiles[0].text).toString("base64"));
await writeFile(new URL("./events.json",import.meta.url),JSON.stringify(cues,null,2)+"\n");
await writeFile(new URL("./work/motion-clock.json",import.meta.url),JSON.stringify({fps:30,frames:840,events},null,2)+"\n");
for (const type of ["Hand","Foot"]) {
  const group=checked.filter(c=>c.endpoint.endsWith(type));
  const worst=group.reduce((a,b)=>a.error>b.error?a:b);
  console.log(type,group.length,worst);
  if (worst.error>.025) process.exitCode=1;
}

