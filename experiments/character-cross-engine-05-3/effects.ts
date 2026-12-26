import cardEffect from "#effect-card";
import lockEffect from "#effect-lock";
import {fitText} from "#effect-type";
import {identity,phase,type Point} from "../character-system/v1";
import {clock,effectFrames} from "./motion";
export const CARD={x:127,y:348,size:410};
const SHAPE={x:-251,y:-251,width:502,height:502};
const typeStyle={fontFamily:"Series2",fontWeight:"900",fontSize:142,letterSpacing:0,lineSpacing:1.12,
  alignment:"center",ink:identity.background};
export const effectIds=[cardEffect.meta.id,lockEffect.meta.id];
export function createEffects(card:HTMLCanvasElement,lock:HTMLCanvasElement) {
  const ctx=card.getContext("2d");
  if(!ctx) throw new Error("Card needs Canvas2D");
  let matrix:DOMMatrix|undefined;
  const fillRect=ctx.fillRect.bind(ctx);
  ctx.fillRect=(x,y,w,h)=>{
    if(x===SHAPE.x&&y===SHAPE.y&&w===SHAPE.width&&h===SHAPE.height) matrix=ctx.getTransform();
    fillRect(x,y,w,h);
  };
  const typ=cardEffect.create(card,{...typeStyle,text:"PUSH\nON",background:null,panelColor:identity.accent,mask:true});
  const ui=lockEffect.create(lock,{background:null,haloRgb:"109,40,217",haloIntensity:1.18,cyan:"#D8C4FC",pink:identity.accent});
  return (f:number)=>{
    const selected=effectFrames(f);
    const turn=phase(f,clock.frame("turn"),clock.frame("cardReady"));
    const loading=phase(f,clock.frame("transform"),clock.frame("release"))*(1-turn);
    const size=CARD.size-43*turn, x=CARD.x+23*turn+9*loading, y=CARD.y-19*turn;
    Object.assign(card.style,{left:x*2+"px",top:y*2+"px",width:size*2+"px",height:size*2+"px"});
    const projected=(m:DOMMatrix,a:number,b:number):Point=>{
      const p=m.transformPoint({x:a,y:b});
      return [x+p.x/card.width*size,y+p.y/card.height*size];
    };
    matrix=undefined;
    typ.renderFrame(selected.card);
    const actual=matrix as DOMMatrix|undefined;
    if(!actual) throw new Error("Native panel paint transform was not observed");
    // Route the waiting word through the native fit function and its first-row box.
    // At native local frame 32, knockoutCard takes over the same word and mask.
    if(Math.floor(selected.card+1e-7)<32) {
      ctx.save();
      ctx.setTransform(actual);
      ctx.beginPath();ctx.rect(SHAPE.x,SHAPE.y,SHAPE.width,SHAPE.height);ctx.clip();
      fitText(ctx,"PUSH",[-164,-241,325,299],typeStyle,{fillWidth:true});
      ctx.restore();
    }
    ui.renderFrame(selected.lock);
    const hand=projected(actual,-251,75), port=projected(actual,120,-188);
    return {hand,port,selected,cardPlacement:{x,y,size},transform:[actual.a,actual.b,actual.c,actual.d,actual.e,actual.f],
      // UI composite is placed by this exact card-local output port.
      uiCenter:[port[0]+13,port[1]-108] as Point,uiVisible:selected.lock>=0};
  };
}


