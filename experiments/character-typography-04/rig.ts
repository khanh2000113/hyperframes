import type { Point } from "../character-typography-03/geometry";

export const design = {
  head:[0,13] as Point, radius:62, stroke:8, headFill:"#FFFFFF", ink:"#141416",
  torso:"M-38 87 Q0 71 39 87 Q63 98 57 131 L48 193 Q43 212 23 214 H-25 Q-46 212 -50 190 L-57 130 Q-61 101 -38 87Z",
  collar:"M-20 86 Q0 101 20 86", torsoFill:"#E8DDF9", originalShirt:"#FFE4DE",
  shoulders:[[-48,115],[43,115]] as Point[], hips:[[-11,210],[14,210]] as Point[],
  armControls:[[-80,145],[82,150]] as Point[], neutralHands:[[-91,197],[100,196]] as Point[],
  knees:[[-38,269],[40,274]] as Point[], ankles:[[-70,318],[67,318]] as Point[],
  toeLengths:[27,20], pelvisY:210,
};
export type Pose = {
  root:Point; scale:number; lean:number; crouch:number; head?:number;
  hands?:[Point,Point]; feet?:[Point,Point]; footTilt?:[number,number];
  profile?:boolean;
};
export const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const point=(x:number,y:number):Point=>[x,y];
const deg=(x:number)=>x*Math.PI/180;
const midQ=(a:Point,c:Point,b:Point):Point=>point(a[0]/4+c[0]/2+b[0]/4,a[1]/4+c[1]/2+b[1]/4);
const elbows=design.shoulders.map((p,i)=>midQ(p,design.armControls[i],design.neutralHands[i]));
export const lengths={
  arms:design.shoulders.map((p,i)=>[distance(p,elbows[i]),distance(elbows[i],design.neutralHands[i])]),
  legs:design.hips.map((p,i)=>[distance(p,design.knees[i]),distance(design.knees[i],design.ankles[i])]),
};
function bendSign(from:Point,to:Point,joint:Point) {
  return Math.sign((to[0]-from[0])*(joint[1]-from[1])-(to[1]-from[1])*(joint[0]-from[0]));
}
const elbowSigns=design.shoulders.map((p,i)=>bendSign(p,design.neutralHands[i],elbows[i]));
const kneeSigns=design.hips.map((p,i)=>bendSign(p,design.ankles[i],design.knees[i]));
const rotate=([x,y]:Point,r:number):Point=>point(x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r));
function limb(origin:Point,target:Point,bones:number[],sign:number,scale:number) {
  const near=bones[0]*scale,far=bones[1]*scale;
  const dx=target[0]-origin[0],dy=target[1]-origin[1];
  const actual=Math.hypot(dx,dy) || .00001;
  const reach=Math.max(Math.abs(near-far)+.00001,Math.min(near+far-.00001,actual));
  const axis=point(dx/actual,dy/actual);
  const along=(near*near-far*far+reach*reach)/(2*reach);
  const bend=Math.sqrt(Math.max(0,near*near-along*along))*sign;
  const joint=point(origin[0]+along*axis[0]-bend*axis[1],origin[1]+along*axis[1]+bend*axis[0]);
  return {origin,joint,end:point(origin[0]+axis[0]*reach,origin[1]+axis[1]*reach)};
}
export function solve(p:Pose) {
  const {root,scale,lean,crouch}=p;
  const pelvis=point(root[0],root[1]-(108-crouch)*scale);
  const toWorld=([x,y]:Point):Point=>{
    const r=rotate([x*scale,(y-design.pelvisY)*scale],deg(lean));
    return point(pelvis[0]+r[0],pelvis[1]+r[1]);
  };
  const headPivot:Point=[0,72];
  const offset=rotate([design.head[0]-headPivot[0],design.head[1]-headPivot[1]],deg(p.head??0));
  const head=toWorld([headPivot[0]+offset[0],headPivot[1]+offset[1]]);
  const hands=p.hands??design.neutralHands.map(toWorld);
  const feet=p.feet??design.ankles.map(toWorld);
  const arms=design.shoulders.map((v,i)=>limb(toWorld(v),hands[i],lengths.arms[i],elbowSigns[i],scale));
  const legs=design.hips.map((v,i)=>limb(toWorld(v),feet[i],lengths.legs[i],p.profile?kneeSigns[0]:kneeSigns[i],scale));
  return {pelvis,head,arms,legs,scale};
}
const fmt=([x,y]:Point)=>x.toFixed(3)+" "+y.toFixed(3);
export function graphic(p:Pose) {
  const s=solve(p);
  const arm=s.arms.map(({origin,joint,end})=>{
    const control=point(2*joint[0]-(origin[0]+end[0])/2,2*joint[1]-(origin[1]+end[1])/2);
    return `<path d="M${fmt(origin)} Q${fmt(control)} ${fmt(end)}"/>`;
  }).join("");
  const leg=s.legs.map(({origin,joint,end},i)=>{
    const a=deg(p.footTilt?.[i]??0),length=design.toeLengths[i]*s.scale;
    const toe=point(end[0]+length*Math.cos(a),end[1]+length*Math.sin(a));
    return `<path d="M${fmt(origin)} L${fmt(joint)} ${fmt(end)} ${fmt(toe)}"/>`;
  }).join("");
  const torso=`<g transform="translate(${fmt(s.pelvis)}) rotate(${p.lean}) scale(${p.scale}) translate(0 -210)" stroke-width="${design.stroke}"><path d="${design.torso}" fill="${design.torsoFill}"/><path d="${design.collar}" stroke-width="5"/></g>`;
  return `<g fill="none" stroke="${design.ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${design.stroke*p.scale}">${leg}${arm}${torso}<circle cx="${s.head[0]}" cy="${s.head[1]}" r="${design.radius*s.scale}" fill="${design.headFill}"/></g>`;
}

