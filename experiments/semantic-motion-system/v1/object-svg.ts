import type {Point} from "./geometry";
import type {BikeDimensions} from "./mappings";
import type {createCycle} from "./interactions";

export function lineSvg([x,y]:Point,[u,v]:Point,stroke:string,width:number) {
  return `<path d="M${x} ${y}L${u} ${v}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
}
/** Supplemental hardware, in the same world coordinates as the Cycle and contour samples. */
export function bikeHardware(d:BikeDimensions,cycle:ReturnType<typeof createCycle>,frame:number,travel:number,
  ink="#141416",accent="#6D28D9",options:{front?:boolean}={}) {
  const {front=true}=options,axleY=d.axleY;
  const spokes=[d.rearX,...(front?[d.frontX]:[])].map(base=>{
    const x=base+travel,angle=cycle.wheelRotation(frame)*180/Math.PI,r=d.radius-8;
    const bars=[0,1,2,3].map(i=>{
      const a=i*Math.PI/4,p=r*Math.cos(a),q=r*Math.sin(a);
      return lineSvg([x-p,axleY-q],[x+p,axleY+q],accent,1.4);
    }).join("");
    return `<g transform="rotate(${angle} ${x} ${axleY})" opacity=".55">${bars}
      <circle cx="${x}" cy="${axleY}" r="4" fill="${ink}"/></g>`;
  }).join("");
  const C:Point=[d.crank[0]+travel,d.crank[1]],S=cycle.saddle(frame);
  const pedals=([0,1] as const).map(i=>{
    const p=cycle.pedal(frame,i);
    return lineSvg(C,p,ink,2)+lineSvg([p[0]-6,p[1]],[p[0]+6,p[1]],ink,2.4);
  }).join("");
  return spokes+lineSvg([S[0]-11,S[1]],[S[0]+10,S[1]],ink,5)+
    lineSvg(cycle.bar(frame,0),cycle.bar(frame,1),ink,4)+
    lineSvg([d.rearX+travel,axleY],C,ink,1.6)+pedals;
}

