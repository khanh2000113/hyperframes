import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {mkdir,rm,rmdir} from "node:fs/promises";
import {spawnSync} from "node:child_process";
const dir=fileURLToPath(new URL("./",import.meta.url));
const root=path.resolve(dir,"../..");
const app=path.join(root,".agents/remotion-app");
const require=createRequire(path.join(app,"package.json"));
const {bundle}=require("@remotion/bundler");
const {selectComposition,renderFrames}=require("@remotion/renderer");
const work=path.join(dir,"work");
const out=path.join(root,"out/test 05.1");
const frames=process.argv.find(a=>a.startsWith("--frames="))?.slice(9).split(",").map(Number);
await mkdir(work,{recursive:true});
const serveUrl=await bundle({
  entryPoint:path.join(dir,"index.tsx"),
  outDir:path.join(work,"bundle"),
  enableCaching:false,
  webpackOverride:config=>({...config,resolve:{...config.resolve,
    modules:[path.join(app,"node_modules"),...(config.resolve?.modules??["node_modules"])]}}),
});
const browserExecutable="C:/Program Files/Google/Chrome/Application/chrome.exe";
const composition=await selectComposition({serveUrl,browserExecutable,id:"TypographyObjects051"});
if(frames) {
  await renderFrames({serveUrl,browserExecutable,composition,frames,scale:.5,concurrency:3,imageFormat:"png",
    muted:true,outputDir:path.join(work,"previews"),onStart:({frameCount})=>console.log("Preview frames",frameCount)});
} else {
  const staging=path.join(work,"capture");
  await renderFrames({serveUrl,browserExecutable,composition,outputDir:staging,muted:true,
    concurrency:4,imageFormat:"png",onStart:({frameCount})=>console.log("Capture frames",frameCount),
    onFrameUpdate:n=>{if(n%60===0) console.log("Captured",n);}});
  const target=path.join(out,"reanimate_typography_object_morphing_test_05_1.mp4");
  const ff=spawnSync("ffmpeg",["-hide_banner","-loglevel","warning","-y","-framerate","30",
    "-i",path.join(staging,"element-%03d.png"),"-i",path.join(work,"sfx.wav"),
    "-map","0:v:0","-map","1:a:0","-c:v","libx264","-preset","medium","-crf","18",
    "-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",target],
    {stdio:"inherit"});
  if(ff.status!==0) throw new Error("FFmpeg encode failed");
  for(let f=0; f<composition.durationInFrames; f++) {
    await rm(path.join(staging,"element-"+String(f).padStart(3,"0")+".png"));
  }
  await rmdir(staging);
  console.log(target);
}

