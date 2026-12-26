import {camera, clamp} from './motion.mjs';
import {meshFloats, writeMesh} from './geometry.mjs';
import {createRenderer} from './renderer.mjs';
import {editorial} from './editorial.mjs';

/** @param {string} id */
function canvas(id){
  const element=document.getElementById(id);
  if(!(element instanceof HTMLCanvasElement)) throw Error('Missing canvas '+id);
  return element;
}
const mesh=new Float32Array(meshFloats);
const scene=canvas('scene'), type=canvas('type'), context=type.getContext('2d');
if(!context) throw Error('Canvas 2D is required');
const hud=context;
const view=createRenderer(scene,mesh);

/** @param {number} frame */
function draw(frame) {
  const t=clamp(frame,0,899)/60;
  writeMesh(mesh,t);
  view.draw(t,camera(t));
  editorial(hud,t);
}

/** @param {number} seconds */
function seek(seconds){ draw(Math.round(seconds*60)); }
/** @typedef {{registerFrameSource(source:{element:Element,ready:Promise<unknown>,sourceRange:{start:number,duration:number,fps:number},render:(seconds:number,signal:AbortSignal)=>void}):void}} FrameRuntime */
const globals = /** @type {Window & {__hyperframes?:FrameRuntime}} */ (window);
const root=scene.parentElement;
const runtime=globals.__hyperframes;
const useFrameSource=Boolean(root&&runtime?.registerFrameSource);
if(root&&runtime?.registerFrameSource){
  runtime.registerFrameSource({
    element:root,ready:document.fonts.ready,sourceRange:{start:0,duration:15,fps:60},
    render(seconds,signal){ if(!signal.aborted) seek(seconds); },
  });
}
const api={draw,renderer:view.renderer,time:seek,useFrameSource};
Object.assign(window,{wrapped:api});
api.draw(0);

