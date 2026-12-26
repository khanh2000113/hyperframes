import {START,FRAMES,FPS} from "./cloth";
import {renderFrame} from "./render";
type NativeSource={element:Element;sourceRange:{start:number;duration:number;fps:number};render(time:number):void};
const host=window as Window&{__hyperframes?:{registerFrameSource(source:NativeSource):void}};
const root=document.getElementById("put-on-motion-design")!;
const world=document.getElementById("world")!;
if(!host.__hyperframes?.registerFrameSource)throw new Error("Native HyperFrames frame source unavailable");
host.__hyperframes.registerFrameSource({
  element:root,sourceRange:{start:0,duration:FRAMES/FPS,fps:FPS},
  render(time){
    const local=Math.max(0,Math.min(FRAMES-1,Math.round(time*FPS)));
    world.innerHTML=renderFrame(START+local);
    world.dataset.frame=String(START+local);
  }
});
