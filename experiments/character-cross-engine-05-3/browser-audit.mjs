import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createServer} from "node:http";
import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
import puppeteer from "./.runtime/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
const dir=fileURLToPath(new URL("./",import.meta.url));
const out=path.resolve(dir,"../../out/test 05.3");
const routes=new Map([
  ["/",["index.html","text/html"]],
  ["/runtime.js",[".runtime/node_modules/hyperframes/dist/hyperframe.runtime.iife.js","text/javascript"]],
  ["/composition.js",["composition.js","text/javascript"]],
  ["/be-vietnam-pro-900.ttf",["be-vietnam-pro-900.ttf","font/ttf"]],
  ["/work/sfx.wav",["work/sfx.wav","audio/wav"]]
]);
const server=createServer(async(req,res)=>{
  const entry=routes.get(new URL(req.url,"http://localhost").pathname);
  if(!entry){res.writeHead(404).end();return;}
  const [file,type]=entry;
  try {
    let data=await readFile(path.join(dir,file));
    if(file==="index.html") data=data.toString().replace("<head>",'<head><script src="/runtime.js"></script>');
    res.writeHead(200,{"Content-Type":type}).end(data);
  } catch(error){res.writeHead(500).end(String(error));}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try {
  browser=await puppeteer.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless:true,userDataDir:path.join(dir,"work/browser-audit-profile"),defaultViewport:{width:1080,height:1920},args:["--disable-gpu","--mute-audio","--disable-breakpad","--disable-crash-reporter","--no-sandbox"]});
  const page=await browser.newPage(), errors=[];
  page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  await page.goto("http://127.0.0.1:"+server.address().port+"/?hf-capture=1",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.__player?.renderSeek==="function"&&window.test053);
  const result=await page.evaluate(async()=>{
    async function sample(f) {
      window.__player.renderSeek(f/30);
      if(window.__hfWaitForSeekCompletion) await window.__hfWaitForSeekCompletion();
      const deadline=performance.now()+2000;
      while(window.test053.evidence()?.frame!==f) {
        if(performance.now()>deadline) throw Error("Frame source failed to settle: "+f);
        await new Promise(requestAnimationFrame);
      }
      return window.test053.evidence();
    }
    const samples=[];
    for(let f=0;f<180;f++) samples.push(await sample(f));
    const card=document.getElementById("card");
    const ctx=card.getContext("2d");
    const checksum=async()=>{
      const canvases=["card","lock"].map(id=>{
        const c=document.getElementById(id);
        return c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      });
      const svg=new TextEncoder().encode(document.getElementById("rig-layer").outerHTML);
      const bytes=new Uint8Array(canvases[0].length+canvases[1].length+svg.length);
      let offset=0;
      for(const values of [...canvases,svg]) {bytes.set(values,offset);offset+=values.length;}
      const hash=await crypto.subtle.digest("SHA-256",bytes);
      return [...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,"0")).join("");
    };
    const order=[124,48,179,69,102,0,124,48,69,179,102,0];
    const seeks=[];
    const paintEdge=[];
    for(const f of order){
      const s=await sample(f);
      seeks.push({frame:f,hash:await checksum()});
      if(f>=48&&f<=69) {
        const m=new DOMMatrix(s.transform);
        const ink=(x)=>{
          const pt=m.transformPoint({x,y:75});
          return ctx.getImageData(Math.round(pt.x),Math.round(pt.y),1,1).data[3];
        };
        paintEdge.push({frame:f,outside:ink(-255),inside:ink(-247)});
      }
    }
    const layerOrder=["card","signal-layer","lock","rig-layer"].map(id=>Number(getComputedStyle(document.getElementById(id)).zIndex));
    return {...window.test053,samples,seeks,paintEdge,layerOrder};
  });
  assert.deepEqual(errors,[]);
  const {samples,...receipt}=result;
  const maximum=values=>Math.max(0,...values);
  const distances=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  const hand=maximum(samples.flatMap(s=>s.contacts.filter(c=>c.endpoint==="rightHand").map(c=>c.error)));
  const feet=maximum(samples.flatMap(s=>s.contacts.filter(c=>/Foot$/.test(c.endpoint)).map(c=>c.error)));
  assert(hand<.01&&feet<.01,"IK contact mismatch "+JSON.stringify({hand,feet}));
  assert(samples.every(s=>s.scale===.5015&&s.attached?.startsWith("translate("+s.head.join(" ")+")")));
  const maxRootStep=maximum(samples.slice(1).map((s,i)=>distances(s.root,samples[i].root)));
  const frames=Object.fromEntries(receipt.events.map(e=>[e.id,e.frame]));
  assert(samples.filter(s=>s.frame>=frames.contact&&s.frame<=frames.release).every(s=>s.contacts.some(c=>c.id==="rotating-card-edge")));
  assert(samples.every(s=>s.uiVisible===(s.frame>=frames.activate)));
  assert(samples.every(s=>s.frame>=frames.transform||s.selected.card===10));
  assert.equal(samples[frames.cardReady].selected.card,60);
  assert(receipt.paintEdge.every(p=>p.outside===0&&p.inside===255));
  assert.deepEqual(receipt.layerOrder,[1,2,3,4]);
  assert(receipt.seeks.slice(0,6).every(s=>s.hash===receipt.seeks.findLast(x=>x.frame===s.frame).hash));
  assert.equal(new Set(receipt.seeks.map(s=>s.hash)).size,6);
  const metrics={hand,feet,maxRootStep,scale:.5015,framesCount:samples.length};
  const evidence={...receipt,metrics,test:"Published native HyperFrames runtime, frame-source seek and Canvas/SVG readback",
    traces:samples.map(({pose,attached,...s})=>s)};
  delete evidence.evidence;
  await writeFile(path.join(out,"motion_and_seek_evidence.json"),JSON.stringify(evidence,null,2)+"\n");
  console.log(JSON.stringify(metrics));
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}



