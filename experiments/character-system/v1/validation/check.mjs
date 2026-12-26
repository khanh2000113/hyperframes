import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import path from "node:path";
const dir=fileURLToPath(new URL("../",import.meta.url));
const app=path.resolve(dir,"../../../.agents/remotion-app");
const require=createRequire(path.join(app,"package.json"));
const {build}=require("esbuild");
process.chdir(dir);
const result=await build({entryPoints:["validation/check.ts"],bundle:true,platform:"node",format:"esm",write:false});
await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64"));

