import {mapContours,typeset,type Point,type PositionedGlyph} from "../semantic-motion-system/v1";
import {config} from "../series3-pilot-08/config";
import {draw,small,typeField as baselineType} from "../series3-pilot-08/direction";
import {at,env,phase} from "./motion";
const {ink,violet}=config.palette;
const plate=(t:string,x:number,y:number,w:number,h:number,color=ink)=>
  typeset(t,x,y,w,h).map(g=>draw(g.contours,color)).join("");
const group=(alpha:number,content:string)=>alpha>0?`<g opacity="${alpha}">${content}</g>`:"";

const lerp=(a:number,b:number,u:number)=>a+(b-a)*u;
const head=plate("HEAD",63,108,233,69);
const outLine=plate("HEAD",62,119,215,65)+plate("OUT",301,119,177,65,violet);
const opening=plate("EVERYDAY",282,333,210,35)+plate("PHRASAL",293,381,198,35)+
  plate("VERBS.",308,429,170,40)+`<path d="M289 482h177" stroke="${ink}" stroke-width="2"/>`;

function rail(x:number,y:number,example:string,meaning:string,blend=0){
  return `<path d="M${x} ${y-26}h37" stroke="${violet}" stroke-width="2.5"/>
    ${small(example,x,y,lerp(25,27,blend))}${small(meaning,x,y+lerp(31,30,blend),lerp(19,20,blend),violet)}`;
}
function shapes(g:PositionedGlyph[],fill:string,warp:(p:Point,i:number)=>Point){
  return g.map(({contours},i)=>draw(mapContours(contours,p=>warp(p,i)),fill)).join("");
}
export function typeField(f:number){
  if(f>=750&&f<820){
    const opacity=env(f,750,766,801,820);
    const recap=plate("WAKE UP",63,114,185,27)+plate("PUT ON",291,114,156,27)+
      plate("HEAD OUT",63,161,195,27)+plate("COME BACK",291,161,189,27);
    const practice=`<path d="M62 211h412" stroke="${violet}" stroke-width="2"/>
      ${plate("YOUR TURN.",62,234,313,38,violet)}${small("I wake up at",63,321,31)}
      <path d="M270 323h111m17 0h3" stroke="${ink}" stroke-width="3"/>`;
    return group(1-phase(f,750,761),f<759?baselineType(Math.min(f,747)):"")+
      group(opacity,recap+practice)+group(phase(f,817,839),opening);
  }
  if(f>=820&&f<827)return group(phase(f,817,839),opening);
  if(f<64||f>=740||(f>=207&&f<=397))return baselineType(f);
  if(f<207){
    const exit=phase(f,178,206);
    const opacity=env(f,64,89,201,224);
    const rise=env(f,at("up-pull"),172,180,198);
    const wake=plate("WAKE",lerp(63,75,exit),lerp(151,132,exit),lerp(379,311,exit),lerp(94,67,exit));
    const wakeUp=typeset("UP",lerp(236,213,exit),lerp(312,336,exit),lerp(245,248,exit),lerp(121,83,exit));
    const stretch=shapes(wakeUp,violet,([x,y],i)=>{
      const weight=Math.max(0,(479-y)/139);
      return [x+(i===0?-12:9)*rise*weight,y-61*rise*weight];
    });
    return group(opacity,wake+stretch)+group(opacity*phase(f,96,112),
      rail(lerp(69,74,exit),lerp(720,736,exit),"I wake up at seven.","Thức dậy",exit));
  }
  if(f<=588){
    const held=group(env(f,397,415,441,456),head);
    const label=group(env(f,451,467,563,588),outLine);
    const note=group(env(f,458,474,566,588),rail(65,249,"I head out for work.","Đi ra ngoài"));
    return held+label+note;
  }
  const active=phase(f,589,622),reversal=env(f,591,611,614,638),exit=phase(f,707,739);
  const returnSweep=(-41)*phase(f,727,759)*exit;
  const come=plate("COME",lerp(169,93,exit)+returnSweep,lerp(119,116,exit),lerp(315,302,exit),lerp(75,67,exit));
  const back=typeset("BACK",lerp(65,55,exit)+returnSweep,lerp(205,197,exit),lerp(374,324,exit),lerp(97,72,exit));
  const returnWord=shapes(back,violet,([x,y])=>[x+31*reversal*(1-(y-228)/108),y]);
  return group(active,come+returnWord)+group(phase(f,623,639),rail(lerp(75,77,exit),lerp(728,736,exit),"I come back home.","Quay trở lại",exit));
}

