import * as s from "../semantic-motion-system/v1";
import {phase} from "../character-system/v1";
import {portalContours} from "../character-typography-03/geometry";
import type {ObjectState} from "../continuous-motion-composer/v1/composer";
import digitFile from "./digit-outline.json";
import {clock,at} from "./events";
import {jacketGrip,jacketOrigin} from "./character";
import {config} from "./config";
const {floor}=config;

const digit=s.typeset("4",42,271,282,280,{atlas:s.readGlyphAtlas(digitFile),cap:740});
const four=digit[0].contours;
const digitTop=s.splitContours(four,1,505,"below");
const digitStem=s.splitContours(four,1,505,"above");
const bed:s.SemanticMapping={id:"bed",word:"4",parts:[
  s.mappedPart(digit,0,"head-and-base",[[[89,558],[100,558],[100,622],[296,622],[296,659],[285,659],[285,634],[100,634],[100,659],[89,659]]],{source:digitTop,region:"above the horizontal split",lift:26}),
  s.mappedPart(digit,0,"mattress",[[[95,605],[115,604],[288,604],[301,613],[296,627],[94,627]]],{source:digitStem,region:"lower stem",lift:14})
],supplements:[{id:"pillow",purpose:"Bedside head support and opening support plane."},{id:"alarm",purpose:"Readable 7:00 alarm face, feet and bells."}]};

const jacketGlyphs=s.typeset("JACKET",213,332,374,100);
const jacketShape:s.Contours=[
  [[-27,8],[-12,0],[0,10],[13,0],[31,8],[29,61],[20,71],[-25,71],[-30,61]],
  [[-12,0],[-27,8],[-51,22],[-48,54],[-29,51],[-28,27],[0,10]],
  [[13,0],[31,8],[51,25],[48,56],[30,52],[28,28],[0,10]],
  s.tube([[-12,0],[-2,13],[12,0]],5),
  s.tube([[0,14],[1,66]],3.5),
  s.tube([[10,38],[22,36],[23,45],[11,48]],2.7)
];
export const jacket:s.SemanticMapping={id:"jacket",word:"JACKET",parts:jacketShape.map((c,i)=>
  s.mappedPart(jacketGlyphs,i,["body","left-sleeve","right-sleeve","collar","zipper","pocket"][i],
    [s.mapContours([c],([x,y])=>[x+421,y+500])[0]],{lift:[18,34,24,15,28,19][i]})),supplements:[
  {id:"worn-sleeves",purpose:"Short coat strokes follow the canonical solved upper arms."},
  {id:"worn-front",purpose:"Open jacket panels conform to the canonical shirt at the attachment event."}
]};
const homeGlyphs=s.typeset("HOME",533,348,340,109);
const house:s.SemanticMapping={id:"home",word:"HOME",parts:[
  s.mappedPart(homeGlyphs,0,"walls",[s.box(218,517,231,142),s.box(254,515,77,144)],{lift:27}),
  s.mappedPart(homeGlyphs,1,"window",[s.box(355,556,60,47),s.box(362,559,46,37)],{lift:14}),
  s.mappedPart(homeGlyphs,2,"roof",[[[197,529],[329,411],[343,411],[472,530],[450,536],[337,433],[221,536]]],{lift:32}),
  s.mappedPart(homeGlyphs,3,"step",[[[251,647],[330,647],[340,659],[239,659]]],{lift:10})
],supplements:[{id:"front-door",purpose:"An open passage cut into the H-derived wall, with a threshold line."}]};
const build=(mapping:s.SemanticMapping,start:string,lock:string,laterIds:string[]=[],later=start,carry?:(f:number)=>s.Point)=>
  s.prepareAssembly(mapping,clock,{timing:Object.fromEntries(mapping.parts.map(({id})=>[id,{start:laterIds.includes(id)?later:start,lock}])),
    motion:Object.fromEntries(mapping.parts.map(({id},i)=>[id,{carry,transform:(_f:number,u:number)=>({
      origin:mapping.parts[i].destination[0][0],rotation:(i%2?17:-15)*Math.sin(Math.PI*u)
    })}]))});
const bedBuild=build(bed,"bed-fold","bed-lock");
const jacketBuild=build(jacket,"jacket-fold","jacket-ready",["left-sleeve","right-sleeve","collar"],"jacket-sleeves",f=>{
  const [x,y]=jacketOrigin(f);
  return [x-421,y-500];
});
const homeBuild=build(house,"home-fold","home-lock",["window","step"],"home-details");
const loopEnds:s.Contours[]=[digitStem,[[[208,500]]],digitTop,[[[208,500]]]];
const loop=house.parts.map((part,i)=>s.prepareReverseMorph(clock,{
  source:part.destination,glyph:loopEnds[i],collapse:[208,500],timing:{start:"return-four",lock:"loop"},lift:i===2?38:15
}));
const base=(id:string,position:s.Point)=>({id,position,orientation:0,transformProgress:0,anchors:{},activated:false});
const assembly=(p:ReturnType<typeof bedBuild.sample>)=>({parts:p.parts,assemblyProgress:Math.min(...p.parts.map(v=>v.progress)),
  phase:p.ready?"locked":"forming"});
export function bedState(f:number):ObjectState {
  const a=assembly(bedBuild.sample(f));
  return {...base("bed",[89,604]),...a,activated:f>=at("bed-lock"),anchors:{deck:[210,604]},
    parts:f>=at("return-four")?[]:a.parts};
}
export function jacketState(f:number):ObjectState {
  const a=assembly(jacketBuild.sample(f)),worn=f>=at("jacket-on")&&f<at("rest");
  return {...base("jacket",jacketOrigin(f)),...a,phase:worn?"worn":a.phase,activated:worn,
    parts:f>=at("jacket-word")&&f<at("jacket-on")?a.parts:[],anchors:{grip0:jacketGrip(f,0),grip1:jacketGrip(f,1)}};
}
export function homeState(f:number):ObjectState {
  const a=assembly(homeBuild.sample(f));
  const resolving=f>=at("return-four");
  return {...base("home",[293,floor]),...a,phase:resolving?"returning-to-four":a.phase,
    activated:f>=at("enter-home"),anchors:{door:[293,floor]},
    transformProgress:phase(f,at("return-four"),at("loop")),
    parts:resolving?loop.map((sample,i)=>({id:house.parts[i].id,...sample(f)})):f>=at("home-word")?a.parts:[]};
}
export function portalState(f:number):ObjectState {
  const growth=phase(f,at("portal-growth"),at("portal-open"));
  const scaleY=.45,scaleX=.23,center:s.Point=[693,532];
  const contours=portalContours({char:"O",x:693-25/scaleX,y:499-38/scaleY,w:50/scaleX,h:76/scaleY,color:"#6D28D9"},
    [693,499],growth);
  const world=s.mapContours(contours,([x,y])=>[center[0]+(x-693)*scaleX,center[1]+(y-499)*scaleY]);
  return {...base("out-o",center),phase:growth===1?"open":"forming",assemblyProgress:growth,
    transformProgress:growth,activated:f>=at("traverse"),anchors:{passage:[693,604]},
    parts:f>=at("head-out")?[{id:"o-outer-and-counter",contours:world,progress:growth}]:[]};
}
export const mappingManifest=[bed,jacket,house].map(m=>({id:m.id,word:m.word,supplements:m.supplements,
  parts:m.parts.map(p=>({id:p.id,glyph:p.glyph,source:p.source,destination:p.destination,materialArc:p.lift}))}));
export const reverseManifest=house.parts.map((p,i)=>({part:p.id,destination:i===0?"lower 4 stem":i===2?"upper 4 and counter":"collapsed point",
  sourceContours:p.destination,destinationContours:loopEnds[i]}));



