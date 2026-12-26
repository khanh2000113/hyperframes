import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {mkdtemp,rm} from "node:fs/promises";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url));
const app=path.resolve(dir,"../../../../.agents/remotion-app");
const require=createRequire(path.join(app,"package.json"));
const {bundle}=require("@remotion/bundler");
const {selectComposition,renderStill}=require("@remotion/renderer");
const staging=await mkdtemp(path.join(dir,"sheet-bundle-"));
try {
  const serveUrl=await bundle({entryPoint:path.join(dir,"sheet.tsx"),outDir:staging,enableCaching:false,
    webpackOverride:config=>({...config,resolve:{...config.resolve,
      modules:[path.join(app,"node_modules"),...(config.resolve?.modules??["node_modules"])]}})});
  const browserExecutable="C:/Program Files/Google/Chrome/Application/chrome.exe";
  const composition=await selectComposition({serveUrl,browserExecutable,id:"CharacterSystemV1Sheet"});
  await renderStill({serveUrl,browserExecutable,composition,output:path.join(dir,"character_validation_sheet.png"),imageFormat:"png"});
} finally {
  if(path.dirname(staging)!==path.resolve(dir)) throw new Error("Unexpected staging path");
  await rm(staging,{recursive:true,force:true});
}

