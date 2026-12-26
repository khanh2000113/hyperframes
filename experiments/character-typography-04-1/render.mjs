import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {mkdir,mkdtemp} from "node:fs/promises";
const dir=fileURLToPath(new URL("./",import.meta.url));
const root=path.resolve(dir,"../..");
const app=path.join(root,".agents/remotion-app");
const require=createRequire(path.join(app,"package.json"));
const {bundle}=require("@remotion/bundler");
const {selectComposition,renderFrames,renderStill}=require("@remotion/renderer");
const identity=process.argv.includes("--identity");
const staging=path.join(root,".reanimate/character-typography-04-1");
const full=process.argv.includes("--full");
const frameSelection=process.argv.find(arg=>arg.startsWith("--frames="))?.slice(9).split(",").map(Number);
const outputDir=path.join(staging,frameSelection?"selected":full?"frames":"draft");
await mkdir(outputDir,{recursive:true});
const serveUrl=await bundle({
  entryPoint:path.join(dir,identity?"identity.tsx":"index.tsx"),
  outDir:await mkdtemp(path.join(staging,"bundle-")),
  enableCaching:false,
  webpackOverride:c=>({...c,resolve:{...c.resolve,modules:[path.join(app,"node_modules"),...(c.resolve?.modules??["node_modules"])]}}),
});
const browserExecutable=process.env.REMOTION_BROWSER_EXECUTABLE??"C:/Program Files/Google/Chrome/Application/chrome.exe";
const inputProps={};
const composition=await selectComposition({serveUrl,browserExecutable,inputProps,id:identity?"Identity04":"CharacterTypography041"});
if(identity) {
  await renderStill({serveUrl,browserExecutable,inputProps,composition,output:path.join(root,"out/test 04.1/test041_character_identity_sheet.png"),imageFormat:"png"});
} else {
  await renderFrames({serveUrl,browserExecutable,inputProps,composition,outputDir,muted:true,imageFormat:"png",
    ...(frameSelection?{frames:frameSelection}:{}),
    concurrency:4,scale:full?1:.5,onStart:({frameCount})=>console.log("Rendering",frameCount),
    onFrameUpdate:n=>{if(n%60===0) console.log("Captured",n);}});
}



