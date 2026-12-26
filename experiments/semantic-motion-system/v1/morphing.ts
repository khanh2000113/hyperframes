import {pointMix,type Point,type Contours} from "../../character-typography-03/geometry";
import {area,sortByArea} from "./geometry";

// TEST 05 contour pairing using normalized perimeter distance and cyclic phase alignment.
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
  const a=sortByArea(source), b=sortByArea(destination);
  if (!a.length || !b.length || [...a,...b].some(c=>c.length===0||c.some(p=>p.length!==2||!p.every(Number.isFinite)))) {
    throw new Error("Morph requires nonempty contours with finite two-dimensional points");
  }
  const pairs=Array.from({length:Math.max(a.length,b.length)},(_,i)=>
    prepare(a[i]??[collapse??center(b[i])],b[i]??[collapse??center(a[i])]));
  return (u:number,carry:Point=[0,0],lift=0):Contours=>{
    if(!Number.isFinite(u)||u<0||u>1) throw new RangeError("Morph progress must be between 0 and 1");
    const rise=Math.sin(Math.PI*u)*lift;
    return pairs.map(c=>c.map(([from,to])=>{
      const [x,y]=pointMix(from,to,u);
      return [x+carry[0],y+carry[1]-rise];
    }));
  };
}
