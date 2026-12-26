import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url));
const require=createRequire(path.resolve(dir,"../../../.agents/remotion-app/package.json"));
const {build}=require("esbuild");
process.chdir(dir);
const node=await build({absWorkingDir:dir,entryPoints:["audit.ts"],bundle:true,platform:"node",format:"esm",write:false});
await import("data:text/javascript;base64,"+Buffer.from(node.outputFiles[0].text).toString("base64")).catch(error=>{
  console.error(error.message);process.exitCode=1;
});

