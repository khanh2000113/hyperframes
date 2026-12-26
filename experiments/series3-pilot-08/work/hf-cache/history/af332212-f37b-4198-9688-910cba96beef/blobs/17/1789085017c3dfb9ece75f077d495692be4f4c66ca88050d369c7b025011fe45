import {phase,sampleRootTrack} from "../character-system/v1";
import {mapContours,svgPath,transformPoint,typeset,type Contours} from "../semantic-motion-system/v1";
import {at} from "./events";
import {config} from "./config";

const {ink,violet,paper}=config.palette;
export const draw=(contours:Contours,fill:string,stroke="none",width=0)=>
  `<path fill="${fill}" d="${svgPath(contours)}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const smooth=(f:number,a:number,b:number)=>phase(f,a,b);
const alpha=(f:number,a:number,b:number,c:number,d:number)=>smooth(f,a,b)*(1-smooth(f,c,d));
const xml=(v:string)=>v.replaceAll("&","&amp;").replaceAll("<","&lt;");
export const small=(text:string,x:number,y:number,size:number,color=ink)=>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Series Lesson" font-size="${size}">${xml(text)}</text>`;
const plate=(value:string,x:number,y:number,w:number,h:number,color=ink)=>
  typeset(value,x,y,w,h).map(g=>draw(g.contours,color)).join("");
const verses=[
  {a:64,b:88,c:201,d:224,verb:"WAKE",particle:"UP",example:"I wake up at seven.",meaning:"Thức dậy",read:106,x:75,y:132,verbW:311,partW:248,pX:213,pY:336},
  {a:221,b:250,c:383,d:401,verb:"PUT",particle:"ON",example:"I put on my jacket.",meaning:"Mặc vào",read:277,x:74,y:113,verbW:208,partW:220,pX:264,pY:232},
  {a:391,b:416,c:562,d:583,verb:"HEAD",particle:"OUT",example:"I head out for work.",meaning:"Đi ra ngoài",read:445,x:57,y:156,verbW:254,partW:293,pX:192,pY:242},
  {a:589,b:620,c:746,d:759,verb:"COME",particle:"BACK",example:"I come back home.",meaning:"Quay trở lại",read:626,x:93,y:116,verbW:302,partW:324,pX:55,pY:197}
] as const;

function kinetic(word:string,x:number,y:number,w:number,h:number,f:number,start:number,end:number,kind:string,color:string){
  const motionScale=h<40?.17:1;
  const base=typeset(word,x,y,w,h);
  return base.map(({contours},i)=>{
    const index=i-(word.length-1)*.5, stagger=1-smooth(f,start+i*2,end+i*2);
    const up=kind==="UP"?smooth(f,at("up-pull"),177)*(1-smooth(f,184,201)):0;
    const on=kind==="ON"?smooth(f,at("dress"),326)*(1-smooth(f,326,340)):0;
    const back=kind==="BACK"?Math.sin(Math.PI*smooth(f,594,631)):0;
    const out=kind==="OUT"?Math.sin(Math.PI*smooth(f,at("portal-growth"),at("portal-open"))):0;
    const warped=mapContours(contours,([u,v])=>{
      const hPhase=Math.max(0,Math.min(1,(v-y)/h));
      const p:[number,number]=[u+index*(11*stagger+8*out)*motionScale-13*back*(1-hPhase),
        v+(14*index+22)*stagger*motionScale-58*up*(1-hPhase)-18*up+45*on*(1-hPhase)+31*on+8*out*index*(1-hPhase)];
      return transformPoint(p,{origin:[x+w/2,y+h],rotation:(index*6-4)*stagger*motionScale+up*3*index});
    });
    return draw(warped,color);
  }).join("");
}

export function typeField(f:number){
  const opener=(1-smooth(f,29,64))+smooth(f,817,839);
  let svg=opener>0?`<g opacity="${opener}">${plate("EVERYDAY",282,333,210,35)}
   ${plate("PHRASAL",293,381,198,35)}${plate("VERBS.",308,429,170,40)}
   <path d="M289 482h177" stroke="${ink}" stroke-width="2"/></g>`:"";
  for(const v of verses) {
    const opacity=alpha(f,v.a,v.b,v.c,v.d);
    if(opacity<=0) continue;
    const returnSweep=v.particle==="BACK"?sampleRootTrack(f,[[589,36],[624,0],[727,0],[759,-41]]):0;
    const h=v.particle==="UP"?83:72;
    svg+=`<g opacity="${opacity}">${kinetic(v.verb,v.x+returnSweep,v.y,v.verbW,67,f,v.a,v.b,"",ink)}
     ${kinetic(v.particle,v.pX+returnSweep,v.pY,v.partW,h,f,v.a+2,v.b+5,v.particle,violet)}</g>`;
    const suffix=smooth(f,v.read,v.read+8);
    if(suffix>0){
      const blurbX=v.particle==="OUT"?101:v.particle==="BACK"?77:74;
      svg+=`<g opacity="${opacity*suffix}"><path d="M${blurbX} 708h37" stroke="${violet}" stroke-width="2.5"/>
        ${small(v.example,blurbX,736,27)}${small(v.meaning,blurbX,766,20,violet)}</g>`;
    } else if(opacity>.04) {
      svg+=`<g opacity="${opacity*(1-suffix)}">${small(v.meaning,75,762,21,violet)}</g>`;
    }
  }
  const recap=alpha(f,748,760,811,827);
  if(recap>0){
    const items=[["WAKE UP",62,137,186],["PUT ON",293,137,153],["HEAD OUT",62,193,201],["COME BACK",293,193,192]] as const;
    svg+=`<g opacity="${recap}">
      ${items.map(([t,x,y,w],i)=>kinetic(t,x,y,w,28,f,749+i*2,762+i*2,"",ink)).join("")}
      <path d="M62 250h423" stroke="${violet}" stroke-width="2"/>
      ${plate("YOUR TURN.",62,271,316,44,violet)}
      ${small("I wake up at",62,369,33)}
      <path d="M280 371h107m18 0h3" stroke="${ink}" stroke-width="3"/></g>`;
  }
  return svg;
}

