import {createMotionClock,type MotionEvent} from "../../character-system/v1/events";
import {config} from "./config";

const event=(id:string,frame:number,after:string[]=[],kind="motion",sfx?:MotionEvent["sfx"]):MotionEvent=>({id,frame,after,kind,sfx});
const shoe=(gain=.105):MotionEvent["sfx"]=>["shoe",.10,gain,-.12];
export const clock=createMotionClock(config.fps,[
  event("run",0),event("run1",10,["run"],"plant",shoe()),event("run2",19,["run1"],"plant",shoe()),
  event("run3",28,["run2"],"plant",shoe()),event("brake",37,["run3"],"brake",["scrape",.18,.17,-.22]),
  event("brace-foot",42,["brake"],"plant",shoe(.12)),event("box-morph",44,["brace-foot"],"deform",["rubber",.28,.13,.14]),
  event("brace-back",52,["brace-foot"],"plant"),event("box-lid",49,["box-morph"]),
  event("box-handle",53,["box-lid"]),event("box-ready",64,["box-morph","box-lid","box-handle"],"assembly",["snap",.16,.16,.16]),
  event("reach",65,["box-ready"]),event("grip",77,["reach"],"grip",["click.wav",.10,.16,.14]),
  event("lift",81,["grip"],"lift",["tension",.28,.11,.08]),
  event("type-pull",86,["lift"],"deform",["rubber",.18,.07,-.12]),
  event("clear-floor",91,["lift"],"clearance"),event("carry",111,["clear-floor"],"carry",["chit",.09,.09,.08]),
  ...[120,132,144,156,168,180,192,203].map((f,i)=>event("carry-step-"+i,f,[i===0?"carry":"carry-step-"+(i-1)],"plant",shoe(i===7?.12:.10))),
  event("lower",184,["carry-step-5"],"lower",["rubber",.27,.11,.08]),
  event("ground",219,["lower","carry-step-7"],"ground",["thud",.22,.23,.14]),
  event("type-impact",221,["ground"],"glyph-compression",["chit",.09,.079,.19]),
  event("release",227,["ground"],"release",["click.wav",.10,.11,.10]),event("hands-free",234,["release"]),
  event("chair-word",235,["hands-free"],"reverse",["rubber",.24,.14,.13]),
  event("chair-letters",254,["chair-word"],"glyph-lock",["chit",.10,.14,.14]),
  ...[252,265,278,291,304,314].map((f,i)=>event("seat-step-"+i,f,[i===0?"hands-free":"seat-step-"+(i-1)],"plant",shoe())),
  event("chair-morph",270,["chair-letters"],"deform",["tension",.30,.13,.12]),
  event("chair-leg",274,["chair-morph"]),event("chair-rail",278,["chair-leg"]),
  event("chair-ready",294,["chair-rail","chair-morph","chair-leg"],"assembly",["snap",.17,.19,.14]),
  event("sit",315,["chair-ready","seat-step-5"],"lower",["scrape",.15,.075,-.04]),
  event("seated",339,["sit"],"seat-contact",["thud",.16,.16,.08]),
  event("settle",348,["seated"],"resolve",["resolve",.32,.15,.04]),event("blink",289,["chair-morph"],"blink")
]);
export const at=clock.frame;

