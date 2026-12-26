import {FPS,FRAMES} from "./motion";
import {renderFrame} from "./scene";

interface NativeSource {
  element: Element;
  sourceRange: {start:number;duration:number;fps:number};
  render(time:number):void;
}
const host: Window & {__hyperframes?: {registerFrameSource(source:NativeSource):void}} = window;
const root = document.getElementById("s3-pilot-02-1");
const world = document.getElementById("world");
if (!root || !world || !host.__hyperframes?.registerFrameSource) {
  throw new Error("Native HyperFrames frame source unavailable");
}
const stage = world;
const drawing = document.createElement("template");
const lessonLabels = new Map<string, SVGTextElement>();
function render(time:number) {
  const frame = Math.max(0,Math.min(FRAMES-1,Math.round(time*FPS)));
  if (stage.dataset.frame === String(frame)) return;
  drawing.innerHTML = renderFrame(frame);
  // Preserve each reading line's identity while its parent geometry is sampled.
  for (const next of drawing.content.querySelectorAll<SVGTextElement>("text[data-lesson-text]")) {
    const key = next.getAttribute("data-lesson-text") ?? "";
    const previous = lessonLabels.get(key);
    if (previous) next.replaceWith(previous);
    else lessonLabels.set(key,next);
  }
  stage.replaceChildren(drawing.content);
  stage.dataset.frame = String(frame);
}
host.__hyperframes.registerFrameSource({
  element:root,sourceRange:{start:0,duration:FRAMES/FPS,fps:FPS},render
});
render(0);

