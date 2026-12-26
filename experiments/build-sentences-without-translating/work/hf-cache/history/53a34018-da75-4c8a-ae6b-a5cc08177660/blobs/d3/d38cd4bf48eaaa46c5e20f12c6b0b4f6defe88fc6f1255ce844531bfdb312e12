import {FPS, FRAMES} from "./motion";
import {renderFrame} from "./scene";

const stage = document.getElementById("world");
if (!stage) throw new Error("Missing stage");
let playhead = 0;
function render(time:number) {
  playhead = time;
  const frame = Math.max(0, Math.min(FRAMES-1, Math.round(time*FPS)));
  if (stage!.dataset.frame === String(frame)) return;
  stage!.innerHTML = renderFrame(frame);
  stage!.dataset.frame = String(frame);
}
const timeline = {
  duration: () => FRAMES/FPS,
  totalDuration: () => FRAMES/FPS,
  seek(time:number) { render(time); return this; },
  time(time?:number) { return time===undefined ? playhead : this.seek(time); },
  totalTime(time?:number) { return this.time(time); },
  pause() { return this; },
};
Object.assign(window,{__timelines:{...Reflect.get(window,"__timelines"),"build-sentences":timeline}});
render(0);
