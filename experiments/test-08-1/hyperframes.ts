import {config} from "../series3-pilot-08/config";
import {renderFrame} from "./scene";
type NativeSource={element:Element;sourceRange:{start:number;duration:number;fps:number};render(time:number):void};
const host=window as Window&{__hyperframes?:{registerFrameSource(source:NativeSource):void}};
const root=document.getElementById(config.id)!;
const world=document.getElementById("world")!;
if(!host.__hyperframes?.registerFrameSource) throw new Error("Native HyperFrames frame source unavailable");
host.__hyperframes.registerFrameSource({
  element:root,sourceRange:{start:0,duration:config.frames/config.fps,fps:config.fps},
  render(time){
    const frame=Math.max(0,Math.min(config.frames-1,Math.round(time*config.fps)));
    world.innerHTML=renderFrame(frame);
    world.dataset.frame=String(frame);
  }
});


