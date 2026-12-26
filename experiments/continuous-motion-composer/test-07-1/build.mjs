import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {mkdir,writeFile} from "node:fs/promises";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url)),repo=path.resolve(dir,"../../..");
const require=createRequire(path.join(repo,".agents/remotion-app/package.json"));
const {build}=require("esbuild");
const work=path.join(dir,"work");
await mkdir(work,{recursive:true});
await build({absWorkingDir:dir,entryPoints:["hyperframes.ts"],outfile:"composition.js",bundle:true,format:"iife",platform:"browser"});
const node=await build({absWorkingDir:dir,stdin:{contents:
  'import {clock} from "./events"; import {series2CueMap} from "../../character-system/v1"; export const cues=series2CueMap(clock); export const timeline=clock.ordered;',
  resolveDir:dir,loader:"ts"},bundle:true,platform:"node",format:"esm",write:false});
const {cues,timeline}=await import("data:text/javascript;base64,"+Buffer.from(node.outputFiles[0].text).toString("base64"));
await writeFile(path.join(dir,"events.json"),JSON.stringify(cues,null,2)+"\n");
await writeFile(path.join(repo,"out/test 07.1/motion_event_timeline.json"),JSON.stringify({fps:30,frames:360,events:timeline},null,2)+"\n");

