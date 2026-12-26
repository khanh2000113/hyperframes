import {background,H,W} from './visual.mjs';
import {opening,collapse,contagion,panic,ending} from './scenes.mjs';
const canvas=document.getElementById('scene');
const g=canvas.getContext('2d',{alpha:false});
if(!g)throw Error('Canvas 2D required');
let frame=0;
function draw(seconds){
  frame=Math.max(0,Math.min(1199,Math.round(seconds*60)));
  const t=frame/60;
  g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  background(g,t);opening(g,t);collapse(g,t);contagion(g,t);panic(g,t);ending(g,t);
}
const hf=window.__hyperframes,root=canvas.parentElement;
if(hf?.registerFrameSource)hf.registerFrameSource({element:root,ready:document.fonts.ready,sourceRange:{start:0,duration:20,fps:60},render(t,signal){if(!signal.aborted)draw(t);}});
window.lehmanFilm={draw,frame:()=>frame,viaRuntime:Boolean(hf?.registerFrameSource)};
draw(0);

