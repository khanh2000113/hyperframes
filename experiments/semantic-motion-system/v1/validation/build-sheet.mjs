import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url)),root=path.resolve(dir,"../../../..");
const app=createRequire(path.join(root,".agents/remotion-app/package.json"));
const {build}=app("esbuild");
process.chdir(dir);
await build({absWorkingDir:dir,entryPoints:["native.ts"],bundle:true,platform:"browser",format:"iife",outfile:"sheet.bundle.js"});
const result=await build({absWorkingDir:dir,entryPoints:["sheet.ts"],bundle:true,platform:"node",format:"esm",write:false});
const {renderSheet}=await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64"));
await writeFile("semantic_motion_validation.svg",renderSheet(0));


