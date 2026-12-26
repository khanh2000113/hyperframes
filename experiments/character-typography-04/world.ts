import * as base from "../character-typography-03/world";
import {type Glyph,type Point,flow,glyphContours as baseContours,glyphPoint,horizontalEdge,jump,mix,out,pointMix,recoil,soft,step} from "../character-typography-03/geometry";
import {type Pose} from "./rig";

export {PAPER,INK,VIOLET,FPS,FRAMES,surfaceTrack,fragmentPortal} from "../character-typography-03/world";
export const cue={brace:30,bend:38,rebound:46,landW:85,exitW:108,ledge:119,takeoff:131,passage:151,
  unmask:177,landFar:192,grab:215,pull:221,catch:246,release:252,vault:265,landI:288,lock:304};
const ground=864, deck=909, k=.59, portal=[718,704] as Point;
const sole=(scale=k)=>4*scale+.8;
const footY=(y:number,s=k)=>y-sole(s);
type TargetPair=[Point,Point];
export type Shape=Glyph&{pressure?:number};

export function pressure(f:number){
  const load=step(f,cue.brace,cue.bend,soft)*(1-step(f,39,48,soft));
  return load*62+recoil(f,47,-14,10);
}
export function outline(g:Shape){
  if (!g.pressure) return baseContours(g);
  const straight=baseContours({...g,x:0,y:0,angle:0,flex:0});
  const angle=(g.angle??0)*Math.PI/180, c=Math.cos(angle),s=Math.sin(angle);
  return straight.map(contour=>contour.flatMap((a,i)=>{
    const b=contour[(i+1)%contour.length];
    const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));
    return Array.from({length:steps},(_,j):Point=>{
      const x=mix(a[0],b[0],j/steps), y=mix(a[1],b[1],j/steps);
      const z=(y/g.h-.61)/.32;
      const falloff=Math.abs(z)<1?(1-z*z)**2:0;
      const bent=x+g.pressure!*falloff*(1-.31*x/g.w);
      return [g.x+bent*c-y*s,g.y+bent*s+y*c];
    });
  }));
}
export function obstacle(f:number): Shape[]{
  return base.obstacle(f).map((g,i)=>{
    if(!i){
      const settled=base.obstacle(30)[0];
      const blend=step(f,50,58,soft);
      if(f<30 || f>=58) return {...g,flex:0,pressure:pressure(f)};
      return {...g,x:mix(settled.x+5*step(f,33,46,soft),g.x,blend),y:mix(settled.y,g.y,blend),
        angle:mix(recoil(f,48,1.2,10),g.angle??0,blend),flex:0,pressure:pressure(f)};
    }
    return {...g,x:g.x+recoil(f,37+3*i,11-i*2,11),flex:0};
  });
}
export function fragments(f:number):Shape[]{
  return base.fragments(f).map((g,i)=>i?g:{
    ...g,
    y:g.y-recoil(f,85,18,19)+11*step(f,85,88,out)*(1-step(f,89,102,soft)),
    angle:(g.angle??0)+3.5*step(f,85,89,out)*(1-step(f,89,102,soft)),
  });
}

export function upper(f:number):Shape[]{
  const load=step(f,cue.lock,309,soft);
  return base.upperGlyphs(f).map((g,i)=>{
    if(i<5) return {...g,y:g.y-recoil(f,310+i,6,16)+recoil(f,307+i,11,13)};
    if(i===5) return {...g,y:g.y-recoil(f,310,4,17)-29*(1-load)+recoil(f,309,6,11)};
    return {...g,y:g.y-recoil(f,311,4,17)-7*(1-step(f,306,314,out))+recoil(f,310,6,12)};
  });
}
const drag=(f:number)=>step(f,227,246,soft);
export function bottom(f:number):Shape[]{
  return base.bottomGlyphs(f).map((g,i)=>{
    if(i>1) {
      const delay=(i-1)*1.5;
      const frame=mix(f,246+delay,step(f,239,247+delay,soft)*(1-step(f,248+delay,262+delay,soft))*.38);
      const z=base.bottomGlyphs(frame)[i];
      return {...z,y:z.y+recoil(f,309+i,4,11)};
    }
    const registered=base.bottomGlyphs(270);
    const intro=step(f,179+i*4,207+i*4,out);
    const response=drag(f);
    return {...g,x:registered[i].x+(1-intro)*(162+29*i)+(1-response)*126+recoil(f,246+i,8,12),
      y:registered[i].y+(1-intro)*(-43+i*79)+Math.sin(Math.PI*response)*(i?9:1)+recoil(f,247+i,5,11),
      angle:(1-intro)*(i?28:19)+Math.sin(Math.PI*response)*(i?8:-2)};
  });
}
export function push(f:number,front:boolean):Point {
  const y=front?765:775;
  return [horizontalEdge(outline(obstacle(f)[0]),y)-4*k,y];
}
export function pull(f:number,front:boolean):Point {
  const y=front?804:785;
  return [horizontalEdge(outline(bottom(f)[0]),y)-4*k,y];
}
export function supportW(f:number){
  const g=fragments(f)[0],u=glyphPoint(g,.09,.002);
  return [u[0],u[1]-sole()] as Point;
}
export function supportI(f:number,i:number){
  const g=upper(f)[5+i],p=glyphPoint(g,i===0?.33:.18,.002);
  return [p[0],p[1]-sole()] as Point;
}

function gait(f:number,route:(f:number)=>number,y:number,start:number,period:number):TargetPair{
  const leg=(offset:number):Point=>{
    const t=f-start+offset, i=Math.floor(t/period), p=(t-i*period)/period;
    const a=start+i*period-offset;
    const here=route(a+period*.30),next=route(a+period*1.30);
    if (p<=.60) return [here,y];
    const u=step(p,.60,1,soft);
    return [mix(here,next,u),y-Math.sin(Math.PI*u)*25];
  };
  return [leg(0),leg(period/2)];
}
function pose(x:number,y:number,lean:number,crouch:number,feet?:TargetPair,hands?:TargetPair,scale=k,head=-lean*.40):Pose {
  return {root:[x,y],scale,lean,crouch,hands,feet,head,profile:true};
}
const brakeX=push(30,true)[0]-67;
const approach=(f:number)=>flow(f,[[0,45],[12,105],[21,173],[27,brakeX-12],[30,brakeX]]);
const stopFeet:TargetPair=[[brakeX-7,footY(ground)],[brakeX+36,footY(ground)]];
const movingPose=(f:number,route:(f:number)=>number,y:number,start:number,period:number):Pose=>{
  const x=route(f), t=(f-start)*Math.PI*2/period;
  return pose(x,y,12+3*Math.sin(t),25+4*Math.cos(2*t),gait(f,route,y,start,period),
    [[x-39-25*Math.sin(t),y-70+12*Math.cos(t)],[x+33+24*Math.sin(t),y-104+13*Math.cos(t)]]);
};
function aerial(p:Point,u:number,scale=k,back=false):Pose {
  const lift=Math.sin(Math.PI*u), direction=back?-1:1;
  const [x,y]=p;
  const result=pose(x,y,direction*(8+13*lift),19+27*lift,
    [[x-direction*25,y-24*lift],[x+direction*(24+6*lift),y-41*lift]],
    [[x-direction*(26+23*lift),y-scale*(143+47*lift)],[x+direction*(29+32*lift),y-scale*(158+64*lift)]],
    scale,-direction*(4+8*lift));
  result.footTilt=[-18*lift,16*lift];
  return result;
}
function blend(a:Pose,b:Pose,u:number):Pose {
  const pair=(p?:TargetPair,q?:TargetPair):TargetPair|undefined=>p&&q?
    [pointMix(p[0],q[0],u),pointMix(p[1],q[1],u)]:q??p;
  return {root:pointMix(a.root,b.root,u),scale:mix(a.scale,b.scale,u),lean:mix(a.lean,b.lean,u),profile:true,
    crouch:mix(a.crouch,b.crouch,u),head:mix(a.head??0,b.head??0,u),
    feet:pair(a.feet,b.feet),hands:pair(a.hands,b.hands),footTilt:pairAngle(a.footTilt,b.footTilt,u)};
}
function pairAngle(a:Pose["footTilt"],b:Pose["footTilt"],u:number):[number,number]{
  return [mix(a?.[0]??0,b?.[0]??0,u),mix(a?.[1]??0,b?.[1]??0,u)];
}
function brace(f:number):Pose{
  const front=push(f,true);
  const warm=step(f,30,38,soft),leave=step(f,46,54,soft);
  const x=mix(brakeX+(front[0]-push(30,true)[0])*.83,brakeX+16,leave);
  const squash=27+11*warm*(1-step(f,39,49,soft))+recoil(f,46,9,13);
  const y=footY(ground);
  return pose(x,y,mix(12+2*warm,9,leave),squash,stopFeet,
    [[x-28+19*warm,y-66-10*warm],pointMix(front,[x+27,y-115],leave)],
    k,-7);
}
function platform(f:number):Pose{
  const w=supportW(f),elapsed=f-cue.landW;
  const recovery=step(f,85,104,soft);
  const compression=25+23*step(f,85,88,out)*(1-step(f,89,100,soft));
  const x=w[0]+mix(10,-6,recovery);
  const y=w[1];
  const drift=recoil(f,cue.landW,11,18);
  const result=pose(x,y,-11+recoil(f,cue.landW,24,22)+9*recovery,compression,
    [w,[w[0]+20,w[1]-11-Math.max(0,drift)]],
    [[x-50,y-126+drift],[x+51,y-112-drift]],k,-6+Math.min(5,elapsed));
  result.footTilt=[fragments(f)[0].angle??0,-10];
  return result;
}
const supportAtExit=supportW(cue.exitW);
const ledgeX=supportAtExit[0]+53;
const ledgeFeet:TargetPair=[[ledgeX-16,footY(ground)],[ledgeX+22,footY(ground)]];
function ledge(f:number):Pose{
  const u=step(f,108,119,soft), load=step(f,121,128,soft), release=step(f,128,131,out);
  const anchor=platform(108);
  const left=pointMix(anchor.feet![0],ledgeFeet[0],step(f,112,123,soft));
  const right=jump(anchor.feet![1],ledgeFeet[1],17,step(f,108,119,soft));
  const x=mix(anchor.root[0],ledgeX,u)+10*release,y=mix(anchor.root[1],footY(ground),u);
  return pose(x,y,mix(anchor.lean,19,u)+7*release,24+25*load-38*release+recoil(f,119,9,10),
    [left,right],[[x-40,y-101+24*load],[x+31+21*release,y-119+16*load]],k,-8);
}
const approachFar=(f:number)=>flow(f,[[192,855],[198,867],[206,942],[215,pull(215,true)[0]-46]]);
const farY=footY(deck);
const gripRoot=pull(215,true)[0]-46;
function backStep(f:number):TargetPair{
  const l1=step(f,225,232,soft),l2=step(f,237,243,soft);
  const r1=step(f,232,236,soft),r2=step(f,243,250,soft);
  return [[gripRoot-23-56*l1-60*l2,farY-17*Math.sin(Math.PI*l1)-16*Math.sin(Math.PI*l2)],
    [gripRoot+19-91*r1-27*r2,farY-19*Math.sin(Math.PI*r1)-15*Math.sin(Math.PI*r2)]];
}
function pulling(f:number):Pose{
  const gripB=pull(f,true);
  const t=step(f,215,226,soft), unload=step(f,252,262,soft);
  const x=mix(gripRoot,gripB[0]-46-10*t,step(f,215,224,soft));
  const lean=mix(13,-13,t)+10*unload;
  const y=farY;
  return pose(x,y,lean,23+14*t-11*unload,backStep(f),
    [[x-34-13*t+9*unload,y-93+15*t],pointMix(gripB,[x+31,y-117],unload)],k,8*t);
}
function finalStand(f:number):Pose{
  const a=supportI(f,0),b=supportI(f,1);
  const center=(a[0]+b[0])/2, load=step(f,299,307,soft)*(1-step(f,308,320,soft));
  const impact=step(f,288,291,out)*(1-step(f,291,300,soft));
  const y=(a[1]+b[1])/2;
  return pose(center-6+4*Math.sin(load*Math.PI),y,-6+13*load,12+23*impact+27*load,
    [a,b],[[center-45,y-97+18*load],[center+47,y-109+19*load]],k,-5+9*load);
}
export function actor(f:number):Pose{
  if (f<cue.brace){
    const p=movingPose(f,approach,footY(ground),0,13);
    const t=step(f,22,30,soft), b=brace(30);
    if(f>=23) {
      // Trailing shoe keeps its original ground point until the leading foot catches.
      const plant=pointMix(p.feet![0],stopFeet[0],step(f,23,27,soft));
      const catchFoot=jump(p.feet![1],stopFeet[1],15,step(f,23,29,soft));
      p.feet=[plant,catchFoot];
    }
    return blend(p,{...b,root:[p.root[0],p.root[1]],feet:p.feet},t);
  }
  if (f<55) return brace(f);
  if (f<85){
    const u=step(f,55,85), launch=brace(54),land=platform(85);
    const p=aerial(jump(launch.root,land.root,118,u),u);
    return blend(blend(p,launch,1-step(f,55,60,soft)),land,step(f,78,85,soft));
  }
  if(f<108) return platform(f);
  if(f<131) return ledge(f);
  if(f<192) {
    const start=ledge(131), end=pose(855,farY,14,40,[[835,farY],[877,farY]],[[814,farY-93],[897,farY-122]]);
    const u=step(f,131,192);
    const p:Point=[flow(f,[[131,start.root[0]],[151,679],[169,749],[192,855]]),
      flow(f,[[131,start.root[1]],[148,748],[168,805],[192,farY]])];
    const size=flow(f,[[131,k],[151,.56],[172,.33],[180,.37],[192,k]]);
    return blend(blend(aerial(p,u,size),start,1-step(f,131,136,soft)),end,step(f,185,192,soft));
  }
  if (f<215){
    const p=movingPose(f,approachFar,farY,192,12);
    const land=pose(855,farY,14,40,[[835,farY],[877,farY]],[[814,farY-93],[897,farY-122]]);
    const grip=pulling(215);
    return blend(blend(p,{...land,root:p.root},1-step(f,192,199,soft)),{...grip,root:p.root},step(f,207,215,soft));
  }
  if(f<265) return pulling(f);
  if(f<288){
    const u=step(f,265,288),a=pulling(264),b=finalStand(288);
    return blend(blend(aerial(jump(a.root,b.root,80,u),u,k,true),a,1-step(f,265,269,soft)),b,step(f,283,288,soft));
  }
  return finalStand(f);
}
export function camera(f:number){
  const p: [number,number,number,number,number][]=[
    [0,311,713,1.10,-1.9],[17,379,741,1.16,-.8],[30,441,740,1.02,0],[51,453,730,1.02,-.8],
    [85,464,836,.93,1.8],[108,493,835,.94,3],[126,518,796,.9,0],[150,654,722,.95,-2],
    [177,737,704,3.07,0],[188,843,756,1.25,1.7],[206,1024,746,1.06,0],
    [225,1103,731,1.05,-1.9],[248,1081,735,1.08,-1],[270,1074,730,1.02,0],
    [302,1091,695,1.01,0],[329,1104,713,.91,0],
  ];
  const get=(i:1|2|3|4)=>flow(f,p.map(k=>[k[0],i===3?Math.log(k[i]):k[i]]));
  const weight=step(f,131,149,soft)*(1-step(f,153,174,soft));
  const follow=actor(f).root;
  return {x:mix(get(1),follow[0]+35,.28*weight)+recoil(f,30,14,10)+recoil(f,246,6,12),
    y:get(2)+recoil(f,85,6,12)+recoil(f,192,9,13)+recoil(f,309,9,14),
    scale:Math.exp(get(3))+recoil(f,30,-.031,13)+recoil(f,309,.028,14),roll:get(4)};
}

