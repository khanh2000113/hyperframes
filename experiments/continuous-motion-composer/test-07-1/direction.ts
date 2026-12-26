import {phase,sampleRootTrack as track} from "../../character-system/v1";
import {mapContours,morph,svgPath,transformPoint,typeset,type Contours} from "../../semantic-motion-system/v1";
import {config} from "./config";
import {at} from "./events";
import {boxOrigin,preferredPelvis} from "./route";

const {ink,violet,lavender}=config.palette;
export const outline=(c:Contours,fill:string,stroke="",width=0)=>
  `<path d="${svgPath(c)}" fill="${fill}" fill-rule="evenodd"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"`:""}/>`;
export const layer=(drawing:string,opacity:number)=>`<g opacity="${opacity}">${drawing}</g>`;
export function tint(a:string,b:string,u:number){
  return "#"+[1,3,5].map(i=>{
    const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
    return Math.round(x+(y-x)*u).toString(16).padStart(2,"0");
  }).join("");
}
const wave=(f:number,start:number,span:number)=>{
  const u=(f-start)/span;
  return u<=0||u>=1?0:Math.sin(Math.PI*u)*(1-u)*1.95;
};
const damp=(f:number,start:number,span:number)=>{
  const u=(f-start)/span;
  return u<0||u>=1?0:Math.sin(Math.PI*2.4*u)*Math.exp(-3*u)*(1-u);
};

const pick=typeset("PICK",86,190,321,117);
const up=typeset("UP",225,321,262,128);
const the=typeset("THE",92,442,109,40);
const theBox=typeset("THE BOX.",289,455,207,42);
const mark=typeset(".",499,455,21,124);
const put=typeset("PUT IT",429,228,273,86);
const down=typeset("DOWN.",388,349,383,111);
const floorDown=typeset("DOWN.",390,718,359,123);
const sit=typeset("SIT",409,258,303,132);

function lifting(f:number){
  if(f>=178) return "";
  const [x,y]=boxOrigin(f),height=config.floor-y;
  const exit=phase(f,141,177),anticipation=wave(f,at("reach"),16);
  const forward=.70*(x-config.box.startX)-284*exit;
  const upLoad=wave(f,at("type-pull"),20);
  const first=pick.map((glyph,i)=>{
    const c=mapContours(glyph.contours,p=>{
      const [a,b]=p;
      const q:typeof p=[a+forward+(b-246)*.11*(1-exit),b-height*.36+(a-242)*(-.09+.06*exit)+8*anticipation];
      return q;
    });
    return outline(c,ink);
  }).join("");
  const second=up.map((glyph,i)=>{
    const delayed=wave(f,at("type-pull")+i*3,19);
    const c=mapContours(glyph.contours,([a,b])=>{
      const v=(b-321)/128;
      return [a+forward-(b-390)*(.12+.07*upLoad),
        b-height*(.91+.33*(1-v))-37*delayed*(1-v)**2+9*anticipation+(a-356)*-.13];
    });
    return outline(c,violet);
  }).join("");
  const intro=1-phase(f,at("box-morph"),at("box-ready")-6);
  const parcelLabel=phase(f,at("box-ready")-2,at("grip")+6);
  const minor=theBox.map(g=>outline(mapContours(g.contours,([a,b])=>[a+forward,b-height*.68+18]),ink)).join("");
  return layer(first+second,1-phase(f,168,178))+
    layer([...the,...mark].map(g=>outline(g.contours,g.ch==="."?violet:ink)).join(""),intro)+
    layer(minor,parcelLabel*(1-phase(f,153,166)));
}

function loadedDown(f:number,i:number) {
  const height=config.floor-boxOrigin(f)[1];
  const reveal=phase(f,166,198);
  const compress=wave(f,at("type-impact")+Math.max(0,3-i)*2,15);
  const recoil=damp(f,at("type-impact")+2+i,19);
  return mapContours(down[i].contours,([x,y])=>{
    const h=(461-y)/112;
    return [x+148*(1-reveal)+(y-405)*.11+Math.sin(h*Math.PI)*5*compress,
      y-height*.83+(x-575)*.085+24*compress*h*h-8*recoil*h];
  });
}
// The same DOWN contours leave the set-down field and arrive beneath the chair.
const depart=236;
const throughFloor=down.map((_,i)=>morph(loadedDown(depart,i),floorDown[i].contours));
function lowering(f:number) {
  if(f<165) return "";
  const reveal=phase(f,164,195),off=phase(f,at("release"),248);
  const header=put.map(g=>outline(mapContours(g.contours,([x,y])=>[
    x+156*(1-reveal)-167*off+(y-270)*.17,y-62*(1-reveal)-110*off+(x-556)*.10
  ]),ink)).join("");
  const letters=down.map((_,i)=>{
    if(f<depart) return outline(loadedDown(f,i),violet);
    const u=phase(f,depart+i*2,281+i*2);
    const sitting=phase(f,at("sit"),at("seated"));
    const bounce=wave(f,at("seated")+i,15);
    const floor=throughFloor[i](u,[0,0],-18-i*5);
    const bent=mapContours(floor,([x,y])=>{
      const h=Math.max(0,(840-y)/122);
      return [x-(y-780)*(.075*u+.03*bounce),y-15*sitting+22*bounce*h*h];
    });
    const color=tint(violet,lavender,phase(f,235,250)*(1-phase(f,294,at("sit")+6))*.94);
    return outline(bent,color);
  }).join("");
  return layer(header,1-phase(f,236,246))+letters;
}

function seating(f:number) {
  if(f<at("chair-ready")-1) return "";
  const arrive=phase(f,at("chair-ready")-1,at("sit")-3);
  const recoil=damp(f,at("seated"),20);
  const fall=Math.max(0,preferredPelvis(f)-631);
  const shapes=sit.map((glyph,i)=>{
    const c=mapContours(glyph.contours,([x,y])=>{
      const v=(y-258)/132;
      const start=(1-arrive)*(1-v)*72;
      return [x+(y-324)*(-.14+.05*arrive)-4*recoil*(i-1),y-start+.41*fall+10*recoil*v*v];
    });
    return outline(c,ink);
  }).join("");
  return layer(shapes,phase(f,at("chair-ready")-1,306));
}

export function typography(f:number) {
  return lifting(f)+lowering(f)+seating(f);
}


