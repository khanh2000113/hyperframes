import {camera,flatten,setAt,shipPosition} from './motion.mjs';
import {globe,maps,terrain,water} from './geography.mjs';
import {makeGraphics} from './graphics.mjs';
import {oilMeshes,networks} from './transform.mjs';
import {tanker,vesselPose,wake} from './vessel.mjs';
import {editorial} from './editorial.mjs';

/** @param {string} id */
function canvas(id){
  const c=document.getElementById(id);
  if(!(c instanceof HTMLCanvasElement))throw Error('Missing canvas '+id);
  return c;
}

async function start(){
  const scene=canvas('scene'), type=canvas('type'), ctx=type.getContext('2d');
  if(!ctx)throw Error('2D text context unavailable');
  const hud=ctx;
  const gfx=makeGraphics(scene);
  const [world,region]=await maps();
  if(!(world instanceof HTMLImageElement)||!(region instanceof HTMLImageElement))throw Error('Atlas decode failed');
  gfx.texture(0,world);gfx.texture(1,region);
  const planet=gfx.mesh(globe()), patch=gfx.mesh(terrain()), sea=gfx.mesh(water());
  const model=gfx.mesh(tanker()), foam=wake().map(w=>gfx.mesh(w));
  const liquids=oilMeshes(11).map(m=>gfx.mesh(m,true));
  const arcs=networks(15,9000).map(m=>gfx.mesh(m,true));

  /** @param {number} seconds */
  function draw(seconds){
    const t=Math.max(0,Math.min(1199,Math.round(seconds*60)))/60;
    const set=setAt(t), c=camera(t,set), flat=flatten(t), boat=shipPosition(t);
    gfx.depthWrite(true);
    gfx.start(t,c,flat,boat);
    if(set==='macro'){
      oilMeshes(t).forEach((mesh,i)=>liquids[i].draw(mesh));
    }else{
      if(c.r>295)planet.draw();
      if(c.r<3200){
        // The registered patch is fully on the facing hemisphere at this range.
        // Draw past the low-resolution base sphere to avoid distant depth quantization.
        if(c.r>295)gfx.depthTest(false);
        patch.draw();
        gfx.depthTest(true);
      }
      if(set==='geo'&&t>6.07){
        if(c.r<24)sea.draw();
        if(c.r<20){
          const v=vesselPose(t);
          gfx.transform(v.offset,v.angle,0);
          gfx.depthWrite(false);
          foam.forEach(f=>f.draw());
          gfx.depthWrite(true);
          gfx.transform(v.offset,v.angle,v.heel);
          model.draw();
        }
      }
      if(set==='network'&&t<17.9){
        networks(t,c.r).forEach((mesh,i)=>arcs[i].draw(mesh));
      }
    }
    editorial(hud,t,c,flat);
  }
  const hf=window.__hyperframes, root=scene.parentElement;
  if(root&&hf?.registerFrameSource){
    hf.registerFrameSource({element:root,ready:document.fonts.ready,sourceRange:{start:0,duration:20,fps:60}, render:(t,signal)=>{if(!signal.aborted)draw(t);}});
  }
  window.hormuz={time:draw,viaRuntime:Boolean(root&&hf?.registerFrameSource),renderer:gfx.renderer};
  draw(0);
}
start().catch(error=>queueMicrotask(()=>{throw error;}));

