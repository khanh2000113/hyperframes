import {fps,frames} from "./motion";
import {renderFrame} from "./scene";

type NativeSource = {
  element:Element;
  sourceRange:{start:number;duration:number;fps:number};
  render(time:number):void;
};
const host = window as Window & {
  __hyperframes?:{registerFrameSource?(source:NativeSource):void};
  renderEpisodeFrame?:(time:number)=>void;
};
const root = document.getElementById("s3-ep01");
const stage = document.getElementById("world");
if (!root || !stage) throw new Error("Episode composition is missing");
const surface=stage;
const drawing=document.createElement("template");
const readingLines=new Map<string,SVGTextElement>();
let rendered=-1;
function render(time:number) {
  const frame=Math.min(frames-1,Math.max(0,Math.round(time*fps)));
  if (frame===rendered) return;
  drawing.innerHTML=renderFrame(frame);
  // Keep reading-line identities stable when camera and pose geometry are resampled.
  for (const next of drawing.content.querySelectorAll<SVGTextElement>("text[id]")) {
    const previous=readingLines.get(next.id);
    if (previous) next.replaceWith(previous);
    else readingLines.set(next.id,next);
  }
  surface.replaceChildren(drawing.content);
  rendered=frame;
}

host.renderEpisodeFrame=render;
host.__hyperframes?.registerFrameSource?.({element:root,sourceRange:{start:0,duration:frames/fps,fps},render});
window.addEventListener("hf-seek",event=>{
  render((event as CustomEvent<{time:number}>).detail.time);
});
render(0);
