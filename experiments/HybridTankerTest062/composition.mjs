import {createAsset} from './adapter.mjs';
import {sample} from './camera.mjs';
import {makeGraphics} from './environment/graphics.mjs';
import {maps,terrain,water} from './environment/geography.mjs';
import {tanker,wake} from './environment/vessel.mjs';

export const canonical={
  targetLength:.329,
  contactHeight:0,
  placement:[.0015,0,0],
  anchors:{
    waterline:{point:[0,0,0],space:'normalized'},
    bow:{point:[.166,0,0],space:'normalized'},
    wakeRoot:{point:[-.153,.0018,0],space:'normalized'}
  }
};
const detailed={...canonical,contactHeight:14.4,maxTextureEdge:512,textureLimits:{
  sh301_hull_red:1024,sh301_hull_n:1024,sh301_deck_green:1024,sh301_deck_n:1024,
  sh301_house_white:1024,sh301_house_n:1024,sh301_windows_white:1024,sh301_bridge_white:1024
},anchors:{
  ...canonical.anchors,
  paintSeam:{point:[123.85,14.4,0],space:'source'},
  aftAttachment:{point:[7,23,0],space:'source'}
},materialOverrides:{
  'Red hull paint':{rough:.54},
  'White deckhouse with windows':{rough:.36}
}};

async function start(){
  const canvas=document.getElementById('scene');
  if(!(canvas instanceof HTMLCanvasElement))throw Error('No scene canvas');
  const config=window.test062Config??{variant:new URLSearchParams(location.search).get('variant')??'A'};
  if(!['A','B'].includes(config.variant))throw Error('Variant must be A or B');
  const clock=config.measureClock??(()=>0);
  const gfx=makeGraphics(canvas);
  const [world,region]=await maps();
  gfx.texture(0,world);gfx.texture(1,region);
  const reef=gfx.mesh(terrain()), sea=gfx.mesh(water()), foam=wake().map(w=>gfx.mesh(w));
  gfx.finish();
  const initStart=clock();
  const testA=config.variant==='A';
  const bytes=testA?null:config.base64?Uint8Array.from(atob(config.base64),x=>x.charCodeAt(0)):
    new Uint8Array(await (await fetch('./assets/oil-tanker.glb')).arrayBuffer());
  const assetOptions={...(testA?canonical:detailed),clock};
  const asset=await createAsset(gfx,testA?{kind:'procedural',mesh:tanker(),name:'Test 06.1 tanker'}:{kind:'gltf',bytes},assetOptions);
  const initializationTotalMs=clock()-initStart;
  let f=0;
  function draw(seconds){
    f=Math.max(0,Math.min(479,Math.round(seconds*60)));
    const {t,pose,camera}=sample(f);
    gfx.depthWrite(true);
    gfx.start(t+7,camera,1,pose.offset);
    reef.draw();
    sea.draw();
    const root=asset.anchor('wakeRoot',{...pose,heel:0});
    // Wake geometry stores its canonical anchor. Cancel that offset after posing it.
    const level={...pose,offset:[0,0,0],heel:0};
    const wakeOffset=asset.anchor('wakeRoot',level);
    gfx.transform(root.map((a,i)=>a-wakeOffset[i]),pose.angle,0);
    gfx.depthWrite(false);
    foam.forEach(x=>x.draw());
    gfx.depthWrite(true);
    asset.draw(pose);
  }
  const hf=window.__hyperframes,root=canvas.parentElement;
  if(hf?.registerFrameSource&&root)hf.registerFrameSource({element:root,ready:Promise.resolve(),sourceRange:{start:0,duration:8,fps:60},render(t,signal){if(!signal.aborted)draw(t);}});
  window.tankerDemo={
    draw,viaRuntime:Boolean(hf?.registerFrameSource&&root),renderer:gfx.renderer,variant:config.variant,
    inspection:asset.inspection,initializationTotalMs,frame:()=>f,
    state(frame){const s=sample(frame);const pose={...s.pose,heel:0};return {...s,wakeRoot:asset.anchor('wakeRoot',pose),bow:asset.anchor('bow',s.pose),waterline:asset.anchor('waterline',s.pose)};},
    measure(frame){
      const t=clock();draw(frame/60);gfx.finish();
      return {milliseconds:clock()-t,glError:gfx.error()};
    },
    error:gfx.error
  };
  draw(0);
}
start().catch(e=>queueMicrotask(()=>{throw e;}));

