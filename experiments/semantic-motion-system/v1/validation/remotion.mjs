import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {mkdtemp,rm} from "node:fs/promises";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url)),root=path.resolve(dir,"../../../..");
const app=path.join(root,".agents/remotion-app");
const require=createRequire(path.join(app,"package.json"));
const {bundle}=require("@remotion/bundler");
const {selectComposition,renderStill}=require("@remotion/renderer");
const staging=await mkdtemp(path.join(dir,"remotion-bundle-"));
try {
  const serveUrl=await bundle({entryPoint:path.join(dir,"sheet-remotion.tsx"),outDir:staging,enableCaching:false,
    webpackOverride:c=>({...c,resolve:{...c.resolve,modules:[path.join(app,"node_modules"),...(c.resolve?.modules??["node_modules"])]}})});
  const browserExecutable="C:/Program Files/Google/Chrome/Application/chrome.exe";
  const composition=await selectComposition({serveUrl,browserExecutable,id:"SemanticMotionSheet"});
  await renderStill({serveUrl,browserExecutable,composition,frame:0,output:path.join(dir,"semantic_motion_remotion.png"),imageFormat:"png"});
} finally {
  if(path.dirname(staging)!==path.resolve(dir)) throw new Error("Unexpected staging location");
  await rm(staging,{recursive:true,force:true});
}

