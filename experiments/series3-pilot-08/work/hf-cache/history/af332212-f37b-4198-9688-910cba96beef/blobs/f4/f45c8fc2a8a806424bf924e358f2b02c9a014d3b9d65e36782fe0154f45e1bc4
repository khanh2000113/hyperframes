import {createRequire} from "node:module";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
const require=createRequire(new URL("../../.agents/remotion-app/package.json",import.meta.url));
const {build}=require("esbuild");
const result=await build({entryPoints:["audit.ts"],bundle:true,platform:"node",format:"esm",write:false});
const {metrics,mappings}=await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64"));
for(const k of ["motion_event_timeline","sfx_cue_sheet"]) await readFile(new URL("../../out/test 08/"+k+".json",import.meta.url));
const out=new URL("../../out/test%2008/",import.meta.url);
await mkdir(out,{recursive:true});
for(const [name,value] of Object.entries({contact_validation:metrics,semantic_mappings:mappings})){
  await writeFile(new URL(name+".json",out),JSON.stringify(value,null,2)+"\n");
}
console.log(JSON.stringify({...metrics,largestContactResiduals:metrics.largestContactResiduals.slice(0,8)},null,2));
