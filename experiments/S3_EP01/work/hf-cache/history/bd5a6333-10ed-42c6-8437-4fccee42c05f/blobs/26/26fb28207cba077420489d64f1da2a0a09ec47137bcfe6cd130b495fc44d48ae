import * as rig from "../character-system/v1";
import {cameraTrack, createComposer} from "../continuous-motion-composer/v1/composer";

export const fps = 30;
export const frames = 750;
export const floor = 682;
export const clock = rig.createMotionClock(fps, [
  {id:"question", kind:"speech", frame:0},
  {id:"freeze", kind:"reaction", frame:32, sfx:["tension",.24,.13,-.15]},
  {id:"scatter", kind:"motion", frame:73, sfx:["sweep",.28,.16,-.2]},
  {id:"collision", kind:"impact", frame:104, sfx:["click.wav",.10,.17,.25]},
  {id:"interrupt", kind:"impact", frame:124, sfx:["thud",.15,.13,.12]},
  {id:"starter", kind:"assembly", frame:150, sfx:["snap.wav",.15,.17,0]},
  {id:"reach", kind:"contact", frame:213, sfx:["pop.wav",.12,.14,-.19]},
  {id:"work", kind:"speech", frame:239},
  {id:"case-click", kind:"transform", frame:269, sfx:["click.wav",.16,.15,-.18]},
  {id:"set-case", kind:"contact", frame:325, sfx:["thud",.18,.16,.05]},
  {id:"home-starter", kind:"assembly", frame:345},
  {id:"home", kind:"speech", frame:362},
  {id:"roof-close", kind:"transform", frame:396, sfx:["rubber",.25,.15,-.23]},
  {id:"door-shut", kind:"impact", frame:431, sfx:["thud",.16,.13,-.26]},
  {id:"friend-starter", kind:"assembly", frame:463},
  {id:"friend", kind:"speech", frame:484},
  {id:"meet", kind:"contact", frame:540, sfx:["snap.wav",.14,.15,.05]},
  {id:"release", kind:"expression", frame:572, sfx:["sweep",.36,.11,.04]},
  {id:"recap", kind:"speech", frame:603, sfx:["chime.wav",.63,.14,-.05]},
  {id:"smile", kind:"expression", frame:705},
]);
export const at = clock.frame;
export const ease = rig.phase;
const flow = rig.sampleRootTrack;
export const pulse = (f:number,a:number,b:number,c:number,d:number) => ease(f,a,b)*(1-ease(f,c,d));
export const mix = (a:number,b:number,u:number) => a+(b-a)*u;

function placement(scale:rig.CharacterScale,id:string,land:number,x:number,liftOff?:number,clearance=0) {
  return {id,land,liftOff,clearance,anchor:rig.floorFoot(x,floor,scale.soleRadius)};
}
const size = rig.createScale(.91);
const step = (id:string,land:number,x:number,liftOff?:number,clearance=0) =>
  placement(size,id,land,x,liftOff,clearance);
const learner = rig.createGroundedController({
  scale:size,
  feet:[
    rig.createFootTrack([step("L-start",0,223),step("L-make-room",182,141,154,8),
      step("L-home",381,236,353,8),step("L-meet",506,172,483,7)]),
    rig.createFootTrack([step("R-start",0,282),step("R-make-room",211,198,182,8),
      step("R-home",356,288,326,9),step("R-meet",531,239,506,7)]),
  ],
  rootX:f=>flow(f,[[0,251],[31,251],[65,246],[148,247],[181,210],[211,174],
    [316,174],[353,219],[383,266],[470,266],[504,233],[534,206],[749,206]]),
  preferredPelvis:f=>floor-101+flow(f,[[0,0],[28,0],[43,6],[64,3],[111,3],[151,0],[184,-1],
    [211,0],[327,0],[356,-1],[382,0],[469,0],[507,-1],[533,0],[550,0],[570,2],[595,0],[749,0]]),
  lean:f=>flow(f,[[0,0],[21,0],[41,-7],[62,-3],[102,3],[121,6],[145,0],[178,-3],[211,0],
    [270,3],[320,0],[350,3],[380,0],[408,-1],[467,0],[501,-2],[533,1],[542,2],[573,0],[749,0]]),
  head:f=>flow(f,[[0,-4],[19,-7],[40,9],[62,4],[98,-7],[122,6],[149,-6],[201,-3],
    [240,4],[299,1],[332,-1],[388,5],[421,8],[469,0],[511,-3],[542,1],[598,-4],[749,0]]),
  hands:(f,x,y)=>{
    const freeze = pulse(f,20,39,58,85);
    const retry = pulse(f,82,103,107,141);
    const caseMove = pulse(f,191,219,320,345);
    const homeLook = pulse(f,362,397,413,445);
    const steps = (pulse(f,153,162,200,214)+pulse(f,326,337,371,388)+pulse(f,482,490,519,535))*Math.sin(f*.128);
    return [[x-63+12*steps-10*freeze-8*homeLook,y-15-46*freeze-10*homeLook],
      [x+64-10*steps+14*retry-3*caseMove-13*ease(f,551,567),y-17-39*freeze-46*retry-46*caseMove]];
  },
});
export function grip(f:number):rig.Point {
  return [237+7*ease(f,213,269)+4*ease(f,291,325),526+26*ease(f,269,325)];
}
export function joinedPalm(f:number):rig.Point {
  return [274+3*ease(f,540,548),513+4*ease(f,540,553)];
}
const learnerController:rig.Controller = f => {
  const carry = rig.applyHandContact(learner(f),f,{
    id:"case-handle",hand:1,anchor:grip,approachStart:207,lockStart:at("reach"),releaseStart:325,releaseEnd:337,
  });
  return rig.applyHandContact(carry,f,{
    id:"meet-palm",hand:1,anchor:joinedPalm,approachStart:518,lockStart:at("meet"),releaseStart:548,releaseEnd:566,
  });
};

const friendSize=rig.createScale(.82);
const friendStep=(id:string,land:number,x:number,liftOff?:number,clearance=0)=>
  placement(friendSize,id,land,x,liftOff,clearance);
const friendWalk=rig.createGroundedController({
  scale:friendSize,
  feet:[
    rig.createFootTrack([friendStep("friend-L-out",0,503),friendStep("friend-L-in",508,375,471,8),
      friendStep("friend-L-meet",536,300,515,7)]),
    rig.createFootTrack([friendStep("friend-R-out",0,552),friendStep("friend-R-in",518,411,491,8),
      friendStep("friend-R-meet",554,350,537,7)]),
  ],
  rootX:f=>flow(f,[[0,523],[472,523],[496,453],[519,371],[537,335],[554,326],[749,326]]),
  preferredPelvis:f=>floor-91-pulse(f,472,478,547,554),
  lean:f=>-3*pulse(f,472,488,530,550),
  head:f=>3*pulse(f,488,527,560,595),
  hands:(f,x,y)=>[[x-52+14*ease(f,550,566),y-18-27*pulse(f,502,521,541,573)],[x+53,y-15]],
});
export const friend:rig.Controller = f=>rig.applyHandContact(friendWalk(f),f,{
  id:"friend-palm",hand:0,anchor:joinedPalm,approachStart:523,lockStart:at("meet"),releaseStart:548,releaseEnd:566,
});
const expression=rig.createExpressionTrack(clock,"FOCUS",[
  {event:"freeze",expression:"SURPRISED",transitionFrames:5},
  {event:"scatter",expression:"EFFORT",transitionFrames:8},
  {event:"starter",expression:"HAPPY",transitionFrames:8},
  {event:"work",expression:"SATISFIED",transitionFrames:8},
  {event:"home",expression:"NEUTRAL",transitionFrames:9},
  {event:"friend",expression:"HAPPY",transitionFrames:10},
  {event:"recap",expression:"SATISFIED",transitionFrames:9},
  {event:"smile",expression:"HAPPY",transitionFrames:6},
]);
export const composition=createComposer({
  frames,clock,actions:[{id:"find-the-words",event:"question",controller:learnerController}],
  objects:[],
  face:f=>({...expression(f),gaze:flow(f,[[0,-8],[24,0],[87,13],[110,8],[141,5],[190,8],
    [260,9],[338,6],[395,-11],[463,2],[537,13],[600,5],[749,5]]),
    eyeHeight:expression(f).eyeHeight-3.1*([20,191,301,435,578,718].reduce((blink,at)=>Math.max(blink,Math.max(0,1-Math.abs(f-at)/3)),0))}),
  camera:cameraTrack({
    x:[[0,270],[35,267],[105,266],[150,270],[221,263],[308,263],[398,276],[455,270],[538,274],[603,270],[749,270]],
    y:[[0,470],[35,461],[108,475],[150,468],[223,474],[315,474],[396,481],[462,476],[538,477],[603,475],[749,475]],
    scale:[[0,1],[35,1.035],[107,1.045],[150,1.006],[222,1.006],[315,1],[398,1.026],[462,1],[538,1.018],[603,1],[749,1]],
  }),
});
