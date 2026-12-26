import {contactErrors,identity,renderCharacterSvg,solve,type Point} from "../character-system/v1";
import {createEffects,effectIds} from "./effects";
import {clock,expressions,FPS,FRAMES,FLOOR,sampleActor,handoff} from "./motion";

type FrameSource={element:Element;ready:Promise<unknown>;sourceRange:{start:number;duration:number;fps:number};
  render(time:number,signal:AbortSignal):void};
const hf=window as Window&{__hyperframes?:{registerFrameSource(source:FrameSource):()=>void};test053?:unknown};
const canvas=(id:string)=>document.getElementById(id) as HTMLCanvasElement;
const stage=document.getElementById("shot")!;
const rig=document.getElementById("character")!;
const line=document.getElementById("signal")!;
const reaction=document.getElementById("contact-mark")!;
const floor=document.getElementById("floor")!;
const card=canvas("card"),ui=canvas("lock");
floor.setAttribute("d","M48 "+FLOOR+"H488");
const effects=createEffects(card,ui);
const ready=document.fonts.load("900 142px Series2").then(font=>{
  if(!font.length) throw new Error("Series 2 font did not load");
});
function paint(frame:number) {
  const p=effects(frame),actor=sampleActor(frame,p.hand);
  rig.innerHTML=renderCharacterSvg(actor.pose,expressions(frame));
  ui.style.visibility=p.uiVisible?"visible":"hidden";
  const [cx,cy]=p.uiCenter;
  // UI source uses 480 × 270 design space. Register the native tile center at the card's port offset.
  Object.assign(ui.style,{left:(cx-162)*2+"px",top:(cy-94)*2+"px"});
  const route="M"+p.port.join(" ")+" V"+(cy+40)+" H"+cx+" V"+cy;
  line.setAttribute("d",p.uiVisible?route:"");
  line.setAttribute("opacity",p.uiVisible?".64":"0");
  const u=(frame-clock.frame("contact"))/9,[x,y]=p.hand;
  reaction.setAttribute("d",u>=0&&u<1?"M"+(x-3-6*u)+" "+(y-7-6*u)+" l-7 -5 M"+(x-4-4*u)+" "+(y+9+7*u)+" l-6 4":"");
  reaction.setAttribute("opacity",String(Math.max(0,1-u)));
  stage.dataset.sampledFrame=String(frame);
  const solved=solve(actor.pose),attached=rig.lastElementChild?.getAttribute("transform");
  return {frame,root:actor.pose.root,scale:actor.pose.scale,head:solved.head,attached,contact:p.hand,port:p.port,
    selected:p.selected,placement:p.cardPlacement,transform:p.transform,uiVisible:p.uiVisible,pose:actor.pose,contacts:contactErrors(actor)};
}
let evidence:ReturnType<typeof paint>|undefined;
const frameIndex=(t:number)=>Math.max(0,Math.min(FRAMES-1,Math.round(t*FPS)));
if(!hf.__hyperframes?.registerFrameSource) throw new Error("HyperFrames frame-source runtime unavailable");
hf.__hyperframes.registerFrameSource({element:document.getElementById("test053")!,ready,sourceRange:{start:0,duration:FRAMES/FPS,fps:FPS},
  render(time,signal){if(!signal.aborted) evidence=paint(frameIndex(time));}});
hf.test053={evidence:()=>evidence,events:clock.ordered,ids:effectIds,scale:identity.version,handoff};

