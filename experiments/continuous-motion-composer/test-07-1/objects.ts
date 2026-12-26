import * as s from "../../semantic-motion-system/v1";
import type {ObjectState} from "../v1/composer";
import {config} from "./config";
import {at,clock} from "./events";
import {boxOrigin,finalBoxX,seatAnchor,seatTop} from "./route";
const {width,height}=config.box;
const localBody:s.Contours=[s.box(0,-height+5,width,height-5)];
const localLid:s.Contours=[s.box(-3,-height,width+6,12),s.box(1,-height+3,width-2,5)];
const localLatch:s.Contours=[s.tube([[45,-59],[46,-48],[60,-48],[60,-59]],7)];
const initial=s.typeset("BOX",222,455,277,124);
const start=boxOrigin(0);
const atOrigin=(shapes:s.Contours,origin:s.Point)=>s.mapContours(shapes,([x,y])=>[x+origin[0],y+origin[1]]);
const physicalBox:s.SemanticMapping={id:"box",word:"BOX",parts:[
  s.mappedPart(initial,0,"body",atOrigin(localBody,start),{collapse:[start[0]+43,start[1]-26],lift:24}),
  s.mappedPart(initial,1,"lid",atOrigin(localLid,start),{lift:33}),
  s.mappedPart(initial,2,"latch",atOrigin(localLatch,start),{lift:26})
],supplements:[{id:"fold-line",purpose:"A violet fold makes the assembled parcel face legible."}]};

const boxAssembly=s.prepareAssembly(physicalBox,clock,{
  activation:"grip",timing:{body:{start:"box-morph",lock:"box-ready"},lid:{start:"box-lid",lock:"box-ready"},
    latch:{start:"box-handle",lock:"box-ready"}},
  motion:Object.fromEntries(physicalBox.parts.map(({id},i)=>[id,{
    carry:(f:number):s.Point=>{const [x,y]=boxOrigin(f);return [x-start[0],y-start[1]];},
    transform:(_f:number,u:number)=>({origin:[302+i*38,592],rotation:[-13,16,-19][i]*Math.sin(Math.PI*u)})
  }]))
});
export const gripPoint=(f:number,i:0|1):s.Point=>{
  const [x,y]=boxOrigin(f),[u,v]=config.box.grips[i];
  return [x+u,y+v];
};

const restingOrigin:s.Point=[finalBoxX,config.floor];
const rest=physicalBox.parts.map((_,i)=>atOrigin([localBody,localLid,localLatch][i],restingOrigin));
const bCut=finalBoxX+50,lCut=finalBoxX+57;
const ancestors=[s.splitContours(rest[0],0,bCut,"below"),s.splitContours(rest[0],0,bCut,"above"),
  s.splitContours(rest[1],0,lCut,"below"),s.splitContours(rest[1],0,lCut,"above"),rest[2]];
export const chairGlyphs=s.typeset("CHAIR",finalBoxX-100,354,341,101);
const reverse=chairGlyphs.map((glyph,i)=>s.prepareReverseMorph(clock,{
  source:ancestors[i],glyph:glyph.contours,timing:{start:"chair-word",lock:"chair-letters"},lift:26+i*7
}));
const x=finalBoxX,y=config.floor;
const chair:s.SemanticMapping={id:"parcel-chair",word:"CHAIR",parts:[
  s.mappedPart(chairGlyphs,0,"back-and-rear-post",[s.tube([[x+19,563],[x+16,613],[x+27,650],[x+23,y-2]],11)],{lift:16}),
  s.mappedPart(chairGlyphs,1,"rear-leg",[s.tube([[x+44,651],[x+39,y-2]],9)],{lift:7}),
  s.mappedPart(chairGlyphs,2,"seat",[s.box(x+23,seatTop,100,11)],{collapse:[x+63,seatTop+7],lift:21}),
  s.mappedPart(chairGlyphs,3,"front-leg",[s.tube([[x+112,659],[x+119,y-2]],10)],{lift:4}),
  s.mappedPart(chairGlyphs,4,"backrest",[s.box(x+11,568,36,49)],{collapse:[x+23,594],lift:15})
],supplements:[{id:"seat-shadow-line",purpose:"Flat seam under the seat identifies the landing plane."}]};
const chairPlan=s.prepareAssembly(chair,clock,{
  activation:"seated",timing:{
    "back-and-rear-post":{start:"chair-morph",lock:"chair-ready"},
    "rear-leg":{start:"chair-leg",lock:"chair-ready"},seat:{start:"chair-morph",lock:"chair-ready"},
    "front-leg":{start:"chair-leg",lock:"chair-ready"},backrest:{start:"chair-rail",lock:"chair-ready"}
  },
  motion:Object.fromEntries(chair.parts.map(({id},i)=>[id,{transform:(_f:number,u:number)=>({
    origin:[x+40+i*12,572],rotation:[-9,8,0,-12,14][i]*Math.sin(Math.PI*u)
  })}]))
});
export {boxAssembly,chairPlan,physicalBox,chair,reverse,ancestors};
export function parcel(f:number):ObjectState {
  const position=boxOrigin(f),base={id:"parcel",position,orientation:0};
  if(f<at("chair-word")){
    const p=boxAssembly.sample(f);
    return {...base,phase:!p.ready?"forming":f<at("lift")?"box-ready":f<at("ground")?"in-hand":"grounded",
      assemblyProgress:Math.min(...p.parts.map(part=>part.progress)),transformProgress:0,activated:p.activated,
      anchors:p.ready?{near:gripPoint(f,0),far:gripPoint(f,1),bottom:position}:{},parts:p.parts};
  }
  if(f<at("chair-morph")){
    const parts=reverse.map((sample,i)=>({id:"letter-"+i,...sample(f)}));
    return {...base,phase:parts[0].locked?"chair-word":"reverse",assemblyProgress:1,
      transformProgress:parts[0].progress,activated:false,anchors:{},parts};
  }
  const p=chairPlan.sample(f);
  return {...base,phase:p.activated?"occupied":p.ready?"chair-ready":"chair-forming",
    assemblyProgress:Math.min(...p.parts.map(part=>part.progress)),transformProgress:1,activated:p.activated,
    anchors:p.ready?{seat:seatAnchor}:{},parts:p.parts};
}



