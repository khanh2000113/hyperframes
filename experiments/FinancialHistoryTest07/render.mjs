import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const dir=fileURLToPath(new URL('./',import.meta.url));
const out=path.resolve(dir,'../../out/motion-rnd/test07-lehman');
const work=path.join(dir,'work');
const dependency=process.env.TEST07_RUNTIME_ROOT??
  path.resolve(dir,'../character-cross-engine-05-3/.runtime');
const require=createRequire(path.join(dependency,'package.json'));
const puppeteer=require('puppeteer-core');
const {build}=require('esbuild');
const runtime=path.join(dependency,'node_modules/hyperframes/dist/hyperframe.runtime.iife.js');
const executablePath=process.env.TEST07_CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe';
const mode=process.argv[2]??'draft';
const width=mode==='full'?1080:540;
const height=width*16/9;
const heroes=[28,79,116,147,165,202,274,316,334,361,392,419,462,493,512,537,561,595,633,693,731,755,780,820,855,909,941,966,989,1020,1082,1140,1199];
const centers=[150,330,510,750,990];
const sequence=[...new Set(centers.flatMap(f=>[-18,-14,-10,-6,-3,0,3,6,10,14,18].map(d=>f+d)))];
await mkdir(out,{recursive:true});
await mkdir(work,{recursive:true});
let browser;
let encoder;
try {
browser=await puppeteer.launch({
  executablePath,headless:true,userDataDir:path.join(work,'chrome-profile-'+mode),
  defaultViewport:{width,height,deviceScaleFactor:1},
  args:['--no-sandbox','--disable-breakpad','--disable-crash-reporter','--mute-audio',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding',
    '--enable-unsafe-swiftshader',...(process.env.TEST07_SOFTWARE_GPU!=='1'?[]:['--use-angle=swiftshader'])]
});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message); console.error(e.message);});

  const html=(await readFile(path.join(dir,'index.html'),'utf8'))
    .replace('<script type="module" src="composition.mjs"></script>','')
    .replace('src="work/score.wav"','preload="none"');
  const bundle=await build({entryPoints:[path.join(dir,'composition.mjs')],bundle:true,write:false,format:'iife',charset:'utf8'});
  await page.setContent(html,{waitUntil:'domcontentloaded',timeout:12000});
  await page.addScriptTag({path:runtime});
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  await page.waitForFunction(()=>window.lehmanFilm&&window.__player?.renderSeek,{timeout:12000});
  await page.addStyleTag({content:`main { transform:scale(${width/1080}); transform-origin:0 0; }`});
  // Rasterize the scene at the preview size. The editorial canvas is always 1080x1920.
  if(mode!=='full') await page.evaluate(([w,h])=>{
    const canvas=document.querySelector('#scene');
    canvas.width=w; canvas.height=h;
  },[width,height]);
  const cdp=await page.createCDPSession();
  console.log('Canvas 2D frame capture');
  async function frame(f){
    await page.evaluate(async f=>{
      window.__player.renderSeek(f/60);
      if(window.__hfWaitForSeekCompletion) await window.__hfWaitForSeekCompletion();
      if(window.lehmanFilm.frame()!==f)throw Error('Frame seek mismatch '+f);
    },f);
    if(errors.length) throw Error(errors.join('\n'));
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true,fromSurface:true});
    return Buffer.from(data,'base64');
  }
  if(mode==='full'){
    const target=path.join(out,'test07_the_week_the_system_broke.mp4');
    encoder=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-y','-framerate','60','-f','image2pipe','-vcodec','png',
      '-i','pipe:0','-i',path.join(work,'score.wav'),'-map','0:v:0','-map','1:a:0','-frames:v','1200',
      '-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709',
      '-vf','scale=out_color_matrix=bt709','-color_primaries','bt709','-color_trc','bt709',
      '-c:a','aac','-b:a','256k','-movflags','+faststart',target],{stdio:['pipe','inherit','inherit']});
    const exit=once(encoder,'exit');
    for(let f=0;f<1200;f++){
      const image=await frame(f);
      if(!encoder.stdin.write(image)) await once(encoder.stdin,'drain');
      if(f%60===59) console.log('Captured',f+1,'/ 1200');
    }
    encoder.stdin.end();
    const [code]=await exit;
    if(code!==0) throw Error('FFmpeg failed: '+code);
    console.log(target);
  }else{
    const scope=mode==='transitions'?sequence:mode==='smoke'?[76,273,477,699,932,1166]:heroes;
    const folder=path.join(work,mode);
    await mkdir(folder,{recursive:true});
    for(const f of scope){
      await writeFile(path.join(folder,String(f).padStart(3,'0')+'.png'),await frame(f));
      console.log('Captured',f);
    }
    const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
    const first=hash(await frame(477));
    await frame(76);
    const second=hash(await frame(477));
    if(first!==second) throw Error('Non-deterministic seek at frame 477');
    console.log('Repeated out-of-order seek PNG hash',first);
  }
}finally{
  if(encoder&&!encoder.stdin.writableEnded) encoder.kill();
  await browser?.close();
}
