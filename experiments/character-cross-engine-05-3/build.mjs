import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {mkdir,copyFile,writeFile} from "node:fs/promises";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url));
const root=path.resolve(dir,"../..");
const require=createRequire(path.join(root,".agents/remotion-app/package.json"));
const {build}=require("esbuild");
process.chdir(dir);
const library="C:/Github/REANIMATE/effect_library";
await mkdir("work",{recursive:true});
await copyFile("../typography-transfer-02/public/be-vietnam-pro-900.ttf","be-vietnam-pro-900.ttf");
await build({entryPoints:["hyperframes.ts"],outfile:"composition.js",bundle:true,format:"iife",platform:"browser",
  alias:{"#effect-card":path.join(library,"catalog/rotating-knockout-card/1.0.0/index.mjs"),
    "#effect-lock":path.join(library,"catalog/lock-halo-morph/1.0.0/index.mjs"),
    "#effect-type":path.join(library,"families/typography/v1/runtime.mjs")}});
const node=await build({stdin:{contents:'import {clock,handoff} from "./motion"; import {series2CueMap} from "../character-system/v1"; export {handoff}; export const cues=series2CueMap(clock);',
  resolveDir:dir,loader:"ts"},bundle:true,platform:"node",format:"esm",write:false});
const {cues,handoff}=await import("data:text/javascript;base64,"+Buffer.from(node.outputFiles[0].text).toString("base64"));
await writeFile("events.json",JSON.stringify(cues,null,2)+"\n");
console.log(JSON.stringify(handoff));

