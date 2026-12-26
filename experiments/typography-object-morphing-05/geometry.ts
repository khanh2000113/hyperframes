import rawFont from "./glyph-outlines.json";
import {mix, path, pointMix, step, soft, type Point, type Contours} from "../character-typography-03/geometry";

type Outline = {advance:number; contours:Contours};
const font:Record<string,Outline> = rawFont;
export const PAPER="#F7F6F2", INK="#141416", VIOLET="#6D28D9", LAVENDER="#E8DDF9";
export const CAP=735;

export function typeset(text:string,x:number,y:number,width:number,height:number) {
  const advances=[...text].map(ch=>ch===" "?260:font[ch].advance);
  const scaleX=width/advances.reduce((sum,value)=>sum+value,0);
  let pen=x;
  return [...text].map((ch,i)=>{
    const left=pen;
    pen+=advances[i]*scaleX;
    const contours=ch===" "?[]:font[ch].contours.map(c=>c.map(([a,b]):Point=>[left+a*scaleX,y+(b+CAP)*height/CAP]));
    return {ch,contours};
  });
}

export const box=(x:number,y:number,w:number,h:number):Point[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export const circle=([x,y]:Point,r:number,count=72):Point[]=>
  Array.from({length:count},(_,i)=>[x+r*Math.cos(i*2*Math.PI/count),y+r*Math.sin(i*2*Math.PI/count)]);
export function area(c:Point[]) {
  return c.reduce((sum,[x,y],i)=>{
    const [u,v]=c[(i+1)%c.length];
    return sum+x*v-u*y;
  },0)/2;
}
const byArea=(contours:Contours)=>[...contours].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
export const outer=(contours:Contours)=>byArea(contours)[0];
export function clip(c:Point[],axis:0|1,value:number,keepLower:boolean):Point[] {
  const result:Point[]=[];
  const inside=(p:Point)=>(p[axis]-value)*(keepLower?1:-1)<=0;
  c.forEach((current,i)=>{
    const previous=c[(i+c.length-1)%c.length];
    if(inside(previous)!==inside(current)) {
      result.push(pointMix(previous,current,(value-previous[axis])/(current[axis]-previous[axis])));
    }
    if(inside(current)) result.push(current);
  });
  return result;
}
export function tube(points:Point[], width:number) {
  const normal=([x,y]:Point,[u,v]:Point):Point=>{
    const length=Math.hypot(u-x,v-y);
    return [(y-v)/length,(u-x)/length];
  };
  const sides=[1,-1].map(side=>points.map((p,i):Point=>{
    const before=normal(points[Math.max(0,i-1)],points[Math.max(1,i)]);
    const after=normal(points[Math.min(i,points.length-2)],points[Math.min(i+1,points.length-1)]);
    const scale=side*width/Math.max(0.8,2*(1+before[0]*after[0]+before[1]*after[1]));
    return [p[0]+(before[0]+after[0])*scale,p[1]+(before[1]+after[1])*scale];
  }));
  return [...sides[0],...sides[1].reverse()];
}

function measure(input:Point[]) {
  const points=input.filter((p,i)=>Math.hypot(p[0]-input[(i+input.length-1)%input.length][0],p[1]-input[(i+input.length-1)%input.length][1])>1e-7);
  if(points.length<2) return {knots:[0],at:()=>input[0]};
  let length=0;
  const distances=points.map((p,i)=>{
    const start=length, next=points[(i+1)%points.length];
    length+=Math.hypot(p[0]-next[0],p[1]-next[1]);
    return start;
  });
  const knots=distances.map(d=>d/length);
  const at=(param:number)=>{
    const t=((param%1)+1)%1;
    let i=knots.findIndex(k=>k>t)-1;
    if(i<0) i=points.length-1;
    return pointMix(points[i],points[(i+1)%points.length],(t-knots[i])/((knots[i+1]??1)-knots[i]));
  };
  return {knots,at};
}
function center(c:Point[]):Point {
  const xs=c.map(p=>p[0]),ys=c.map(p=>p[1]);
  return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
}
function prepare(a:Point[],b:Point[]) {
  const start=measure(a), end=measure(area(a)*area(b)<0?[...b].reverse():b);
  const ac=center(a),bc=center(b);
  let best=Infinity, phase=0;
  for(let shift=0;shift<48;shift++) {
    let error=0;
    for(let i=0;i<32;i++) {
      const q=start.at(i/32),r=end.at(i/32+shift/48);
      error+=(q[0]-ac[0]-r[0]+bc[0])**2+(q[1]-ac[1]-r[1]+bc[1])**2;
    }
    if(error<best){best=error;phase=shift/48;}
  }
  const knots=[...new Set([...start.knots,...end.knots.map(k=>(k-phase+1)%1)])].sort((q,r)=>q-r);
  return knots.map(t=>[start.at(t),end.at(t+phase)] as [Point,Point]);
}

export function morph(source:Contours,destination:Contours, collapse?:Point) {
  const a=byArea(source), b=byArea(destination);
  const pairs=Array.from({length:Math.max(a.length,b.length)},(_,i)=>
    prepare(a[i]??[collapse??center(b[i])],b[i]??[collapse??center(a[i])]));
  return (u:number,carry:Point=[0,0],lift=0):Contours=>pairs.map(c=>c.map(([from,to])=>{
    const [x,y]=pointMix(from,to,u);
    return [x+carry[0],y+carry[1]-Math.sin(Math.PI*u)*lift];
  }));
}
export const shape=(c:Contours)=>path(c);
export const phase=(f:number,start:number,end:number)=>step(f,start,end,soft);
export function color(a:string,b:string,u:number) {
  const get=(hex:string,i:number)=>parseInt(hex.slice(i,i+2),16);
  return "#"+[1,3,5].map(i=>Math.round(mix(get(a,i),get(b,i),u)).toString(16).padStart(2,"0")).join("");
}

