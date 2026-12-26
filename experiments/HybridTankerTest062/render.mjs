import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile,rename,stat} from 'node:fs/promises';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dir=fileURLToPath(new URL('./',import.meta.url));
const out=path.resolve(dir,'../../out/motion-rnd/test06-2-hybrid-3d-assets');
const work=path.join(dir,'work');
const dependency=process.env.TEST062_RUNTIME_ROOT??path.resolve(dir,'../character-cross-engine-05-3/.runtime');
const require=createRequire(path.join(dependency,'package.json'));
const puppeteer=require('puppeteer-core');
const {build}=require('esbuild');
const runtime=path.join(dependency,'node_modules/hyperframes/dist/hyperframe.runtime.iife.js');
const executablePath=process.env.TEST062_CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const mode=process.argv[2]??'draft', full=mode==='full';
if(!['draft','full'].includes(mode))throw Error('Use draft or full');
const width=full?1080:540,height=width*16/9;
const shots=[0,30,101,156,198,251,310,360,419,479];
const variants=['A','B'];
const names={A:'procedural',B:'detailed'};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const writeJson=(file,obj)=>writeFile(path.join(work,file),JSON.stringify(obj,null,2)+'\n');
const now=()=>performance.now();
function summarize(samples){
  const a=[...samples].sort((x,y)=>x-y);
  return {samples:a.length,mean:a.reduce((x,y)=>x+y,0)/a.length,median:a[Math.floor((a.length-1)*.5)],p95:a[Math.floor((a.length-1)*.95)],max:a.at(-1)};
}
await mkdir(out,{recursive:true}); await mkdir(work,{recursive:true});
const body=(await readFile(path.join(dir,'index.html'),'utf8')).replace('<script type="module" src="composition.mjs"></script>','');
const bundle=await build({entryPoints:[path.join(dir,'composition.mjs')],bundle:true,write:false,format:'iife',charset:'utf8'});
const file=await readFile(path.join(dir,'assets/oil-tanker.glb'));

const browser=await puppeteer.launch({
  executablePath,headless:true,userDataDir:path.join(work,'chrome-'+mode),
  defaultViewport:{width,height,deviceScaleFactor:1},
  args:['--no-sandbox','--disable-breakpad','--disable-crash-reporter','--mute-audio','--disable-renderer-backgrounding',
  '--enable-unsafe-swiftshader',...(process.env.TEST062_SOFTWARE_GPU==='1'?['--use-angle=swiftshader']:[])]
});
const all={},states={};
try{
  for(const variant of variants){
    const tPage=now(),page=await browser.newPage(),errors=[],diagnostics=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',msg=>{if(['warning','error'].includes(msg.type()))diagnostics.push(msg.text());});
    let ff,completion;
    try{
      await page.setContent(body,{waitUntil:'domcontentloaded',timeout:15000});
      await page.evaluate((config)=>{window.test062Config={...config,measureClock:()=>performance.now()};},{variant,...(variant==='B'?{base64:file.toString('base64')}:{})});
      await page.addScriptTag({path:runtime});
      if(!full){
        await page.addStyleTag({content:'main{transform:scale(.5);transform-origin:0 0}'});
        await page.evaluate(()=>{const x=document.querySelector('#scene');x.width=540;x.height=960;});
      }
      await page.addScriptTag({content:bundle.outputFiles[0].text});
      await page.waitForFunction(()=>window.tankerDemo&&window.__player?.renderSeek,{timeout:25000});
      if(errors.length)throw Error(errors.join('\n'));
      const receipt=await page.evaluate(()=>{
        const m=window.tankerDemo;
        return {renderer:m.renderer,data:m.inspection,initializeTotalMs:m.initializationTotalMs,glError:m.error()};
      });
      if(receipt.glError)throw Error('WebGL initialization '+receipt.glError);
      const preparedMs=now()-tPage;
      console.log(variant,receipt.renderer,receipt.data.triangleCount,'triangles, initialization',receipt.initializeTotalMs.toFixed(2),'ms');
      const cdp=await page.createCDPSession();
      async function frame(f){
        await page.evaluate(async f=>{
          window.__player.renderSeek(f/60);
          if(window.__hfWaitForSeekCompletion)await window.__hfWaitForSeekCompletion();
        },f);
        if(errors.length)throw Error(errors.join('\n'));
        const {data}=await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true,fromSurface:true});
        return Buffer.from(data,'base64');
      }
      const stable=[];
      for(const f of [31,195,309,469]){
        const before=hash(await frame(f)); await frame((f+241)%480);
        const after=hash(await frame(f));
        if(before!==after)throw Error('Out-of-order seek mismatch '+variant+' '+f);
        stable.push({frame:f,sha256:before});
      }
      const renderSamples=await page.evaluate(frames=>frames.flatMap(f=>[0,1,2].map(()=>window.tankerDemo.measure(f))),shots);
      if(renderSamples.some(x=>x.glError))throw Error('Representative frame WebGL failure');
      states[variant]=await page.evaluate(()=>Array.from({length:480},(_,f)=>window.tankerDemo.state(f)));
      const captureMs=[],heap=[];
      let outputBytes=null,videoMs=null,glErrors=[];
      if(full){
        const target=path.join(out,'test06_2_'+names[variant]+'_tanker.mp4');
        const staging=path.join(work,variant+'-pending.mp4');
        ff=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-y','-framerate','60','-f','image2pipe','-vcodec','png','-i','pipe:0',
          '-frames:v','480','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',
          '-vf','scale=out_color_matrix=bt709','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart',staging],{stdio:['pipe','inherit','inherit']});
        completion=once(ff,'exit');
        const started=now();
        for(let f=0;f<480;f++){
          const t=now(),image=await frame(f);
          captureMs.push(now()-t);
          if(!ff.stdin.write(image))await once(ff.stdin,'drain');
          if(f%30===0||f===479){
            const usage=await cdp.send('Runtime.getHeapUsage');
            heap.push({frame:f,jsHeapUsedBytes:usage.usedSize});
            const err=await page.evaluate(()=>window.tankerDemo.error());
            if(err)glErrors.push({frame:f,code:err});
          }
          if(f%60===59)console.log(variant,'captured',f+1,'/ 480');
        }
        ff.stdin.end();
        if((await completion)[0]!==0)throw Error('FFmpeg encode failed');
        videoMs=now()-started;
        if(glErrors.length)throw Error('WebGL errors during video render');
        await rename(staging,target);
        outputBytes=(await stat(target)).size;
      }else{
        const dest=path.join(work,variant);
        await mkdir(dest,{recursive:true});
        for(const f of shots)await writeFile(path.join(dest,String(f).padStart(3,'0')+'.png'),await frame(f));
      }
      all[variant]={...receipt,preparedMs,determinism:stable,renderSyncMs:summarize(renderSamples.map(x=>x.milliseconds)),
        renderSampleFrames:shots,captureMs:full?summarize(captureMs):null,fullVideoCaptureAndEncodeMs:videoMs,
        sampledPeakRendererJsHeapBytes:heap.length?Math.max(...heap.map(h=>h.jsHeapUsedBytes)):null,heap,outputBytes,errors,glErrors,
        browserDiagnostics:[...new Set(diagnostics)]};
    }finally{
      if(ff&&!ff.stdin.writableEnded)ff.kill();
      await page.close();
    }
  }
  if(JSON.stringify(states.A)!==JSON.stringify(states.B))throw Error('Per-frame A/B states differ');
  if(all.A.renderer!==all.B.renderer)throw Error('Render backends differ');
  await writeJson('benchmark-'+mode+'.json',{width,height,fps:60,mode,modelSha256:hash(file),variants:all,identicalPoseCameraAndAnchorFrames:states.A.length});
  await writeJson('shared-state.json',states.A);
}finally{await browser.close();}

