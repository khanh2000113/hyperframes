import {createRequire} from "node:module";
import {writeFile,mkdir} from "node:fs/promises";
const require=createRequire(new URL("../../.agents/remotion-app/package.json",import.meta.url));
const {build}=require("esbuild");
await mkdir("work",{recursive:true});
await build({entryPoints:["hyperframes.ts"],outfile:"composition.js",bundle:true,format:"iife",platform:"browser"});
const audit=await build({entryPoints:["audit.ts"],bundle:true,platform:"node",format:"esm",write:false});
await writeFile("work/audit-bundle.mjs",audit.outputFiles[0].contents);
