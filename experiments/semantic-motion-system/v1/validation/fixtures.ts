import * as s from "../index";
import {defaultScale} from "../../../character-system/v1/scale";
import {phase} from "../../../character-system/v1/contacts";
import {flow,smooth,step} from "../../../character-typography-03/geometry";
import type {MotionEvent} from "../events";

export const doors:s.DoorDimensions={hingeX:497,width:159,top:429,floor:680,handle:[355,560],hingeSplitY:554};
export const stairs:s.StairDimensions={x:710,floor:680,tread:46,rise:27,depth:38,soleRadius:defaultScale.soleRadius,ankleOffset:13};
export const bike:s.BikeDimensions={rearX:1168,frontX:1338,axleY:474,radius:44,seat:[1216,417],crank:[1237,456],
  bars:[[1252,375],[1264,379]],steering:[1281,388],headTube:[1294,407],seatStay:[1225,440],bSeam:346,eSeam:1305,frameSeatY:427};
const stairStarts=[126,140,151,162,173,184],stairLands=[140,151,162,173,184,195];
const stairTimes=stairStarts.map((_,i)=>({start:i===0?"step-start-0":"step-land-"+(i-1),lock:"step-ready-"+i}));

const event=(id:string,frame:number,after:string[]=[],kind="semantic",sfx?:s.MotionEvent["sfx"]):MotionEvent=>
  ({id,frame,after,kind,sfx});
export const clock=s.createMotionClock(30,[
  event("door-approach",29),event("door-touch",36,["door-approach"],"contact",["thud",.14,.18,0]),
  event("d-start",38,["door-touch"]),event("d-locked",59,["d-start"]),
  event("leaf-start",41,["d-start"]),event("leaf-locked",62,["leaf-start"]),
  event("hinge-start",44,["door-touch"]),event("lever-start",46,["door-touch"]),
  event("door-ready",64,["d-locked","leaf-locked","hinge-start","lever-start"],"assembly",["snap",.14,.16,.06]),
  event("lever-approach",65,["door-ready"]),event("lever-grip",72,["lever-approach"]),
  event("open",74,["lever-grip"]),event("door-clear",91,["open"]),event("lever-release",93,["door-clear"]),
  event("lever-free",98,["lever-release"]),event("stairs-read",111,["lever-free"]),
  ...stairTimes.flatMap(({start,lock},i)=>[
    ...(i===0?[event(start,stairStarts[i],["stairs-read"])]:[]),
    event(lock,stairLands[i]-2,[start]),event("step-land-"+i,stairLands[i],[lock],"foot-plant",["shoe",.12,.14,0])
  ]),
  event("deck-land",206,["step-land-5"]),event("bike-touch",225,["deck-land"],"contact"),
  event("tire-start",228,["bike-touch"]),event("body-start",231,["bike-touch"]),event("fork-start",234,["body-start"]),
  event("tire-lock",245,["tire-start"]),event("bike-ready",252,["tire-lock","body-start","fork-start"]),
  event("bar-grip",266,["bike-ready"]),event("mount",270,["bar-grip"]),event("ride",272,["mount"]),
  event("dismount",307,["ride"]),event("bike-exit",317,["dismount"]),
  event("reverse-start",318,["bike-exit"]),event("word-ready",333,["reverse-start"],"resolution",["resolve",.31,.17,0]),
  event("box-touch",12,[],"contact"),event("box-start",14,["box-touch"]),event("box-lid-start",18,["box-start"]),
  event("box-latch-start",22,["box-lid-start"]),event("box-lock",44,["box-start","box-lid-start","box-latch-start"]),
  event("box-open",50,["box-lock"])
]);
const timing=(start:string,lock:string)=>({start,lock});

export function makeBaseline(edition:"05"|"05.1"="05.1") {
  const word=s.typeset("DOOR.",234,500,283,104),steps=s.typeset("STAIRS.",706,461,287,79),bikeWord=s.typeset("BIKE.",1100,299,275,91);
  const stairConfig={...stairs,soleRadius:edition==="05"?2.36:stairs.soleRadius,ankleOffset:edition==="05"?14:13};
  const bicycle=edition==="05"?{...bike,seat:[1216,419] as s.Point,
    bars:[[1257,370],[1267,374]] as [s.Point,s.Point],forkGrips:[[1256,370],[1268,374]] as [s.Point,s.Point]}:bike;
  const door=s.createDoor({...doors,angle:f=>1.21*step(f,74,91,smooth)+.06*phase(f,91,101)});
  const pressure=(p:s.Point,f:number)=>s.pressX(p,phase(f,36,41)*(1-phase(f,42,52))*9,
    {x:237,y:557,verticalSpread:28,horizontalReach:60});
  const doorPlan=s.prepareAssembly(s.doorMapping(word,doors),clock,{
    activation:"open",timing:{frame:timing("d-start","d-locked"),leaf:timing("leaf-start","leaf-locked"),
      "upper-hinge":timing("hinge-start","door-ready"),"lower-hinge":timing("hinge-start","door-ready"),
      lever:timing("lever-start","door-ready")},
    motion:{frame:{project:pressure},leaf:{project:door.project},lever:{project:door.project}}
  });
  const stairsPlan=s.prepareAssembly(s.stairMapping(steps,stairConfig),clock,{
    timing:Object.fromEntries(stairTimes.map((t,i)=>["tread-"+(i+1),t])),activation:"deck-land"
  });
  const bikePlan=s.prepareAssembly(s.bikeMapping(bikeWord,bicycle),clock,{
    activation:"mount",timing:{"rear-tire":timing("tire-start","tire-lock"),"front-tire":timing("tire-start","tire-lock"),
      "seat-post":timing("body-start","bike-ready"),"rear-frame":timing("body-start","bike-ready"),
      "front-frame":timing("fork-start","bike-ready"),fork:timing("fork-start","bike-ready")},
    motion:Object.fromEntries(["rear-tire","front-tire","seat-post","rear-frame","front-frame","fork"].map(id=>[id,{
      carry:(f:number):s.Point=>[travel(f),0]
    }]))
  });
  const cycle=s.createCycle({travel,angle:f=>Math.PI*2*(Math.max(272,Math.min(f,307))-272)/24-Math.PI/2,
    wheelRadius:bicycle.radius,pedalRadius:edition==="05"?15:10,crank:bicycle.crank,saddle:bicycle.seat,grips:bicycle.bars});
  const finalO=s.typeset("LEARN WORDS.",1505,172,416,54)[7].contours;
  const reverse=s.prepareReverseMorph(clock,{source:s.bikeWheelRings(bicycle)[1],glyph:finalO,
    timing:timing("reverse-start","word-ready"),displacement:f=>[travel(f),0],lift:49});
  const glyphEdge= s.edgeHand(f=>doorPlan.sample(f).parts[0].contours,557,"left",stairConfig.soleRadius);
  return {door,doorPlan,stairsPlan,bikePlan,cycle,reverse,finalO,glyphEdge,pressure,stairConfig,bicycle,
    treadFeet:stairLands.map((_,i)=>s.treadFoot(s.stairSurface(stairConfig,i),stairConfig.ankleOffset,stairConfig.soleRadius))};
}
export const travel=(f:number)=>flow(f,[[272,0],[282,35],[294,122],[306,226],[314,283],[325,301]]);
export const defaultBaseline=makeBaseline();

const boxGlyphs=s.typeset("BOX",12,148,238,85);
const boxMapping:s.SemanticMapping={id:"box-fixture",word:"BOX",parts:[
  s.mappedPart(boxGlyphs,0,"body",[s.box(92,216,158,74),s.box(103,222,136,55)],{collapse:[106,272],lift:4}),
  s.mappedPart(boxGlyphs,1,"lid",[s.box(82,198,178,27),s.box(90,205,162,11)],{lift:19}),
  s.mappedPart(boxGlyphs,2,"latch",[s.tube([[224,215],[223,238],[209,238]],8)],{lift:9})
],supplements:[{id:"hinge-axis",purpose:"A pinned axis sits at the left end of the hinged lid."}]};
export const boxPlan=s.prepareAssembly(boxMapping,clock,{
  activation:"box-open",timing:{body:timing("box-start","box-lock"),lid:timing("box-lid-start","box-lock"),latch:timing("box-latch-start","box-lock")},
  motion:{lid:{transform:f=>({origin:[88,214],rotation:-42*phase(f,50,67)})},
    latch:{transform:f=>({origin:[88,214],rotation:-42*phase(f,50,67)})}}
});
export const boxHinge: s.Point=[88,214];



