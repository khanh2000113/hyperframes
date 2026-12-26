import baselineJson from "../../typography-object-morphing-05/glyph-outlines.json";
import {pointMix,type Point,type Contours} from "../../character-typography-03/geometry";
export type {Point,Contours};
export {path as svgPath,horizontalEdge} from "../../character-typography-03/geometry";

type GlyphOutline={advance:number;contours:Contours};
export type GlyphAtlas=Readonly<Record<string,GlyphOutline>>;
export interface PositionedGlyph {ch:string;contours:Contours}
export type Transform={origin?:Point;translate?:Point;rotation?:number;scale?:number};
function isPoint(value:unknown):value is Point {
  return Array.isArray(value)&&value.length===2&&value.every(x=>typeof x==="number"&&Number.isFinite(x));
}
function isContours(value:unknown):value is Contours {
  return Array.isArray(value)&&value.length>0&&value.every(c=>Array.isArray(c)&&c.length>=3&&c.every(isPoint));
}
export function readGlyphAtlas(input:unknown):GlyphAtlas {
  if(typeof input!=="object"||input===null||Array.isArray(input)) throw new TypeError("Invalid glyph atlas");
  return Object.fromEntries(Object.entries(input).map(([ch,value]:[string,unknown])=>{
    if(typeof value!=="object"||value===null||!("advance" in value)||!("contours" in value)||
      typeof value.advance!=="number"||!Number.isFinite(value.advance)||value.advance<=0||!isContours(value.contours)){
      throw new TypeError("Invalid outline for "+ch);
    }
    return [ch,{advance:value.advance,contours:value.contours}];
  }));
}
export const series2Glyphs=readGlyphAtlas(baselineJson);
export function typeset(text:string,x:number,y:number,width:number,height:number,
  options:{atlas?:GlyphAtlas;cap?:number;spaceAdvance?:number}={}):PositionedGlyph[] {
  const {atlas=series2Glyphs,cap=735,spaceAdvance=260}=options;
  if(!text.trim()||![width,height,cap,spaceAdvance].every(v=>Number.isFinite(v)&&v>0)||!Number.isFinite(x)||!Number.isFinite(y)){
    throw new RangeError("Invalid glyph layout");
  }
  const chars=[...text];
  const advances=chars.map(ch=>{
    if(ch===" ") return spaceAdvance;
    const glyph=Object.hasOwn(atlas,ch)?atlas[ch]:undefined;
    if(!glyph) throw new RangeError("Glyph is missing from the atlas: "+ch);
    return glyph.advance;
  });
  const scaleX=width/advances.reduce((sum,value)=>sum+value,0);
  let pen=x;
  return chars.map((ch,i)=>{
    const left=pen;
    pen+=advances[i]*scaleX;
    const contours=ch===" "?[]:atlas[ch].contours.map(c=>c.map(([a,b]):Point=>[left+a*scaleX,y+(b+cap)*height/cap]));
    return {ch,contours};
  });
}

export function transformPoint([x,y]:Point,options:Transform):Point {
  const {origin:[ox,oy]=[0,0],translate:[tx,ty]=[0,0],rotation=0,scale=1}=options;
  const a=rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return [ox+tx+scale*((x-ox)*c-(y-oy)*s),oy+ty+scale*((x-ox)*s+(y-oy)*c)];
}
export function mapContours(contours:Contours,fn:(p:Point)=>Point):Contours {
  return contours.map(c=>c.map(fn));
}
export function splitContours(contours:Contours,axis:0|1,at:number,side:"below"|"above"):Contours {
  return contours.map(c=>clip(c,axis,at,side==="below")).filter(c=>c.length>=3&&Math.abs(area(c))>1e-8);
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
export const sortByArea=(contours:Contours)=>[...contours].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
export const outer=(contours:Contours)=>sortByArea(contours)[0];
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

