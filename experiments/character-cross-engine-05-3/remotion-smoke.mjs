import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {mkdir,rm,readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url)),root=path.resolve(dir,"../..");
const baseline=path.join(root,"experiments/character-system/v1/validation");
const app=path.join(root,".agents/remotion-app");
const require=createRequire(path.join(app,"package.json"));
const {bundle}=require("@remotion/bundler");
const {selectComposition,renderStill}=require("@remotion/renderer");
const work=path.join(dir,"work","remotion");
await mkdir(work,{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(baseline,"sheet.tsx"),outDir:path.join(work,"bundle"),enableCaching:false,
  webpackOverride:config=>({...config,resolve:{...config.resolve,modules:[path.join(app,"node_modules"),...(config.resolve?.modules??["node_modules"])]}})});
const browserExecutable="C:/Program Files/Google/Chrome/Application/chrome.exe";
const composition=await selectComposition({serveUrl,browserExecutable,id:"CharacterSystemV1Sheet"});
const fresh=path.join(work,"sheet.png");
await renderStill({serveUrl,browserExecutable,composition,output:fresh,imageFormat:"png"});
const pixels=file=>createHash("sha256").update(execFileSync("ffmpeg",["-v","error","-i",file,"-f","rawvideo","-pix_fmt","rgba","-"],{maxBuffer:8*1024*1024})).digest("hex");
const original=pixels(path.join(baseline,"character_validation_sheet.png")), current=pixels(fresh);
const result={id:composition.id,width:composition.width,height:composition.height,original,current,pixelIdentical:original===current};
await writeFile(path.join(root,"out/test 05.3/remotion_preservation.json"),JSON.stringify(result,null,2)+"\n");
if(!result.pixelIdentical) throw new Error("Archived Remotion sheet differs");
console.log(JSON.stringify(result));

