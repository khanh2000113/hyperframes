import * as cs from "../character-system/v1";
export const FPS=30,FRAMES=180,W=540,H=960,FLOOR=691;
export const clock=cs.createMotionClock(FPS,[
  {id:"step1",kind:"foot-plant",frame:10,sfx:["shoe",.10,.13,-.42]},
  {id:"step2",kind:"foot-plant",frame:19,after:["step1"],sfx:["shoe",.11,.14,-.32]},
  {id:"step3",kind:"foot-plant",frame:28,after:["step2"],sfx:["shoe",.11,.14,-.23]},
  {id:"brake",kind:"brake",frame:34,after:["step3"],sfx:["scrape",.2,.19,-.18]},
  {id:"braceFoot",kind:"foot-plant",frame:41,after:["brake"],sfx:["shoe",.09,.10,-.16]},
  {id:"contact",kind:"contact",frame:48,after:["braceFoot"],sfx:["thud",.15,.20,-.08]},
  {id:"transform",kind:"transform",frame:51,after:["contact"],sfx:["rubber",.28,.18,.05]},
  {id:"release",kind:"release",frame:69,after:["transform"],sfx:["click.wav",.09,.11,.08]},
  {id:"turn",kind:"turn",frame:72,after:["release"]},
  {id:"cardReady",kind:"transform-complete",frame:102,after:["turn"],sfx:["snap",.15,.17,.17]},
  {id:"activate",kind:"ui-activation",frame:106,after:["cardReady"],sfx:["chit",.11,.17,.30]},
  {id:"closed",kind:"lock-close",frame:121,after:["activate"],sfx:["snap.wav",.13,.19,.32]},
  {id:"glow",kind:"ui-glow",frame:124,after:["closed"],sfx:["resolve",.33,.18,.25]},
  {id:"recover1",kind:"foot-plant",frame:103,after:["cardReady"],sfx:["shoe",.10,.12,-.16]},
  {id:"recover2",kind:"foot-plant",frame:119,after:["recover1"],sfx:["shoe",.10,.11,-.21]},
  {id:"rest",kind:"settled",frame:162,after:["recover2"]},
  {id:"blink",kind:"blink",frame:135,after:["glow"]}
]);
const at=clock.frame;
export const expressions=cs.createExpressionTrack(clock,"NEUTRAL",[
  {event:"brake",expression:"SURPRISED",transitionFrames:6},
  {event:"contact",expression:"FOCUS",transitionFrames:4},
  {event:"transform",expression:"EFFORT",transitionFrames:7},
  {event:"release",expression:"NEUTRAL",transitionFrames:7},
  {event:"cardReady",expression:"EXCITED",transitionFrames:8},
  {event:"glow",expression:"HAPPY",transitionFrames:8},
  {event:"rest",expression:"SATISFIED",transitionFrames:9}
],[{event:"blink"}]);
const floor=(x:number)=>cs.floorFoot(x,FLOOR,cs.defaultScale.soleRadius);
const tracks:cs.GroundedConfig["feet"]=[
  cs.createFootTrack([
    {id:"rear-start",land:0,anchor:floor(36)},
    {id:"step1",land:at("step1"),liftOff:1,anchor:floor(100),clearance:21},
    {id:"step3",land:at("step3"),liftOff:18,anchor:floor(176),clearance:20},
    {id:"braceFoot",land:at("braceFoot"),liftOff:35,anchor:floor(168),clearance:9},
    {id:"recover1",land:at("recover1"),liftOff:92,anchor:floor(140),clearance:11}
  ]),
  cs.createFootTrack([
    {id:"front-start",land:0,anchor:floor(65)},
    {id:"step2",land:at("step2"),liftOff:10,anchor:floor(143),clearance:19},
    {id:"brake",land:at("brake"),liftOff:27,anchor:floor(204),clearance:14},
    {id:"recover2",land:at("recover2"),liftOff:108,anchor:floor(175),clearance:13}
  ])
];
const rootX=(f:number)=>cs.sampleRootTrack(f,[[0,57],[10,83],[19,119],[28,158],[34,172],[41,176],
  [48,178],[62,184],[69,182],[85,182],[103,163],[119,156],[144,154],[172,154]]);
const lean=(f:number)=>cs.sampleRootTrack(f,[[0,13],[26,14],[34,10],[41,5],[48,8],[59,11],
  [69,11],[82,-6],[102,1],[125,3],[147,-5],[172,-1]]);
const swing=(f:number)=>cs.sampleRootTrack(f,[[0,0],[10,1],[19,-1],[28,1],[34,-.45],[46,0],[91,0],[103,.4],[119,-.12],[172,0]]);
const base:cs.GroundedConfig={feet:tracks,rootX,lean,
  preferredPelvis:f=>FLOOR-cs.defaultScale.soleRadius-52+3*cs.phase(f,at("brake"),40)*(1-cs.phase(f,41,49)),
  hands:(f,x,y)=>cs.armSwing(x,y,swing(f))};
const running=cs.createGroundedController({...base,preferredPelvis:()=>FLOOR-cs.defaultScale.soleRadius-52});
const braking=cs.createGroundedController(base);
export const handoff=cs.inspectHandoff(running,braking,{frame:at("brake")});
const action=cs.composeActions(running,[{controller:braking,handoff:{frame:at("brake")}}]);

export function sampleActor(f:number,surface:cs.Point) {
  return cs.applyHandContact(action(f),f,{
    id:"rotating-card-edge",hand:1,anchor:()=>[surface[0]-cs.defaultScale.soleRadius,surface[1]],
    approachStart:39,lockStart:at("contact"),releaseStart:at("release"),releaseEnd:78
  });
}
export function effectFrames(f:number){
  const card=10+14*cs.phase(f,at("transform"),at("release"))+36*cs.phase(f,at("turn"),at("cardReady"));
  const lock=f<at("activate")?-1:Math.min(55,2*(f-at("activate")));
  return {card,lock};
}

