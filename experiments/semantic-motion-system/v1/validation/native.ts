import {renderSheet} from "./sheet";
type FrameSource={element:Element;sourceRange:{start:number;duration:number;fps:number};render(t:number):void};
const hf=window as Window&{__hyperframes?:{registerFrameSource(source:FrameSource):void}};
const root=document.getElementById("semantic06")!;
if(!hf.__hyperframes?.registerFrameSource) throw new Error("Native HyperFrames frame source unavailable");
hf.__hyperframes.registerFrameSource({element:root,sourceRange:{start:0,duration:.2,fps:30},render(t){
  const f=Math.round(t*30);
  root.innerHTML=renderSheet(f);
  root.dataset.sampledFrame=String(f);
}});


