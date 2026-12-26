import {box,circle,splitContours,tube,type Contours,type Point,type PositionedGlyph} from "./geometry";
import type {MappedPart,SemanticMapping} from "./assembly";

function sources(glyphs:PositionedGlyph[],word:string) {
  const letters=[...word];
  // Every role in the built-ins is explicitly attributed to one physical letter.
  if(letters.some((ch,i)=>glyphs[i]?.ch!==ch)) throw new Error("Mapping expects glyphs for "+word);
}
export function mappedPart(glyphs:readonly PositionedGlyph[],index:number,id:string,destination:Contours,
  options:{region?:string;source?:Contours;collapse?:Point;lift?:number}={}):MappedPart {
  const glyph=glyphs[index];
  if(!glyph) throw new RangeError("Missing source glyph index "+index);
  return {id,glyph:{index,letter:glyph.ch,region:options.region??"full glyph"},
    source:options.source??glyph.contours,destination,collapse:options.collapse,lift:options.lift};
}

export interface DoorDimensions {
  hingeX:number;top:number;floor:number;width:number;handle:Point;hingeOffsets?:[number,number];hingeSplitY?:number;
}
export function doorMapping(glyphs:PositionedGlyph[],d:DoorDimensions):SemanticMapping {
  sources(glyphs,"DOOR");
  const {top,floor,width,hingeOffsets=[52,188]}=d;
  if(width<=43||floor-top<=46) throw new RangeError("Door too small for frame and inset");
  const splitY=(() => {
    const ys=glyphs[2].contours.flat().map(p=>p[1]);
    // Center the split on the laid-out O. Callers may supply the benchmark seam explicitly.
    return (Math.min(...ys)+Math.max(...ys))/2;
  })();
  return createDoorParts(glyphs,d,hingeOffsets, d.hingeSplitY??splitY);
}
function createDoorParts(g:PositionedGlyph[],d:DoorDimensions,hinges:[number,number],seam:number):SemanticMapping {
  const {hingeX,top,floor,width,handle:[hx,hy]}=d,x=hingeX-width,h=floor-top;
  const jamb=box(x+12,top+12,width-13,h-12);
  return {id:"door",word:"DOOR",parts:[
    mappedPart(g,0,"frame",[box(x,top,width+12,h),jamb]),
    mappedPart(g,1,"leaf",[jamb,box(x+27,top+29,width-43,h-46)],{lift:12}),
    ...hinges.map((offset,i)=>mappedPart(g,2,i?"lower-hinge":"upper-hinge",[box(hingeX-7,top+offset,14,25)],{
      region:i?"lower O half":"upper O half",source:splitContours(g[2].contours,1,seam,i?"above":"below"),
      collapse:[hingeX,top+offset+11],lift:i?-13:27
    })),
    mappedPart(g,3,"lever",[tube([[hx-2,hy],[hx+18,hy],[hx+18,hy+7]],8)],{collapse:[hx+18,hy],lift:17})
  ],supplements:[
    {id:"opening-wash",purpose:"Shows the background through the aperture."},
    {id:"leaf-inset-fill",purpose:"Tinted fill behind the O-derived border."},
    {id:"foreground-jamb",purpose:"Optional traversal occluder drawn over the character."}
  ]};
}

export interface StairDimensions {x:number;floor:number;tread:number;rise:number;depth:number;soleRadius:number;ankleOffset:number}
export function stairSurface(d:StairDimensions,index:number):Point {
  return [d.x+d.tread*index,d.floor-(index+1)*d.rise];
}
export function stairMapping(g:PositionedGlyph[],d:StairDimensions):SemanticMapping {
  sources(g,"STAIRS");
  if(d.tread<=0||d.rise<=0||d.depth<=0) throw new RangeError("Invalid stair size");
  return {id:"stairs",word:"STAIRS",parts:g.slice(0,6).map((_,i)=>{
    const [x,y]=stairSurface(d,i);
    return mappedPart(g,i,"tread-"+(i+1),[box(x,y,d.tread+(i===5?0:1),d.depth)],{
      lift:17+i*2,collapse:[d.x+(i+.5)*d.tread,y-d.soleRadius+(d.depth-1)]
    });
  }),supplements:[
    {id:"tread-highlight",purpose:"Highlights the shared top edge after each lock."},
    {id:"floor-and-deck",purpose:"Host supplies entry and exit supports outside the six blocks."}
  ]};
}

export interface BikeDimensions {
  rearX:number;frontX:number;axleY:number;radius:number;seat:Point;crank:Point;bars:[Point,Point];
  forkGrips?:[Point,Point];steering:Point;headTube:Point;seatStay:Point;
  bSeam:number;eSeam:number;frameSeatY?:number;
}
export function bikeWheelRings(d:BikeDimensions):[Contours,Contours]{
  if(d.radius<=6) throw new RangeError("Tire radius must exceed the sidewall");
  return [d.rearX,d.frontX].map(x=>[
    circle([x,d.axleY],d.radius),circle([x,d.axleY],d.radius-6)
  ]) as [Contours,Contours];
}
export function bikeMapping(g:PositionedGlyph[],d:BikeDimensions):SemanticMapping {
  sources(g,"BIKE");
  const rings=bikeWheelRings(d);
  const {rearX:r,frontX:f,axleY:a,seat:S,crank:C,headTube:H}=d;
  const y=d.frameSeatY??S[1]+10;
  return {id:"bike",word:"BIKE",parts:[
    ...rings.map((ring,i)=>mappedPart(g,0,i?"front-tire":"rear-tire",ring,{
      region:i?"lower lobe and counter":"upper lobe and counter",source:splitContours(g[0].contours,1,d.bSeam,i?"above":"below"),
      lift:i?25:-10
    })),
    mappedPart(g,1,"seat-post",[tube([[S[0]-7,S[1]],S,d.seatStay],8)],{lift:19}),
    mappedPart(g,2,"rear-frame",[
      [[r-5,a-1],[S[0]-2,y],[S[0]+7,y+1],[C[0]+5,C[1]+2],[C[0]+2,C[1]+6],[r-5,a+4]],
      [[r+13,a-6],[S[0]+2,y+10],[C[0]-6,C[1]-1]]
    ],{collapse:[S[0],y+3],lift:16}),
    mappedPart(g,3,"front-frame",[
      [[S[0]-2,y-1],H,[H[0]+7,H[1]+4],[C[0]+4,C[1]+6],[C[0]-5,C[1]+5]],
      [[S[0]+10,y+6],[H[0]-11,H[1]+10],[C[0]+1,C[1]-8]]
    ],{source:splitContours(g[3].contours,0,d.eSeam,"above"),region:"right of split",collapse:[S[0],y+3],lift:22}),
    mappedPart(g,3,"fork",[tube([...(d.forkGrips??d.bars),d.steering,[H[0]+1,H[1]+5],[f,a]],7)],{
      source:splitContours(g[3].contours,0,d.eSeam,"below"),region:"left of split",lift:39
    })
  ],supplements:[
    {id:"frame-counters",purpose:"K and E triangle holes grow from authored points."},
    {id:"spokes-and-hubs",purpose:"Added lines and hubs express wheel rotation."},
    {id:"saddle-and-grips",purpose:"Retain the local contact marks used to seat and steer."},
    {id:"chain-crank-pedals",purpose:"Added mechanism drawn from the shared crank and pedal anchors."}
  ]};
}

