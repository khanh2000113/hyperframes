import {renderFrame} from "./scene";
const root=document.getElementById("make-four");
const stage=document.getElementById("world");
if (!root || !stage) throw new Error("Composition root missing");
const inline = document.createElement("template");
const draw=(seconds:number)=>{
  const frame=Math.min(959,Math.max(0,Math.round(seconds*30)));
  if (stage.dataset.frame===String(frame)) return;
  inline.innerHTML=renderFrame(frame);
  stage.replaceChildren(inline.content);
  stage.dataset.frame=String(frame);
};
window.__hyperframes?.registerFrameSource({element:root,sourceRange:{start:0,duration:32,fps:30},render:draw});
window.renderEpisodeFrame=(frame:number)=>draw(frame/30);
draw(0);
