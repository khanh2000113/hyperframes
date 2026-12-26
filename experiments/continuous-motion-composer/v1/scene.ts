import {phase,renderCharacterSvg} from "../../character-system/v1";
import {svgPath,typeset,type Contours} from "../../semantic-motion-system/v1";
import {cameraTrack,createComposer} from "./composer";
import {config} from "./config";
import {clock,at} from "./events";
import {actions,face} from "./character";
import {parcel} from "./objects";
import {boxOrigin,finalBoxX} from "./route";

const authoredCamera=cameraTrack({
  x:[[0,270],[55,280],[105,290],[147,374],[184,467],[220,525],[249,578],[282,593],[322,601],[359,589]],
  y:[[0,488],[43,488],[111,469],[160,468],[215,491],[246,488],[288,486],[337,502],[359,505]],
  scale:[[0,1],[40,1.02],[92,1.08],[150,1.015],[205,1.04],[246,1.0],[290,1.02],[337,1.09],[359,1.09]]
});
export const composition=createComposer({frames:config.frames,clock,actions,objects:[parcel],face,camera:(f,{root,objects})=>{
  const base=authoredCamera(f);
  const follow=phase(f,at("carry"),133)*(1-phase(f,at("lower"),at("ground")));
  const focus=(root[0]+objects[0].position[0]+50)/2+38;
  return {...base,center:[base.center[0]+(focus-base.center[0])*.22*follow,base.center[1]]};
}});
const {ink,paper,violet,lavender}=config.palette;
const path=(c:Contours,fill:string,stroke="",sw=0)=>
  '<path d="'+svgPath(c)+'" fill="'+fill+'" fill-rule="evenodd"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"':'')+'/>';
const group=(html:string,x=0,y=0,opacity=1)=>`<g transform="translate(${x} ${y})" opacity="${opacity}">${html}</g>`;
const word=(text:string,x:number,y:number,w:number,h:number,fill=ink as string)=>typeset(text,x,y,w,h).map(g=>path(g.contours,fill)).join("");
const ask=word(config.words.pickup.slice(0,-5),246,411,252,46);
const dot=word(".",510,471,35,95,violet);
const pickup=word(config.words.pickup.slice(0,7),216,397,272,72,violet)+word(config.words.pickup.slice(8),222,486,194,37);
const putdown=word(config.words.putdown.slice(0,6),458,402,217,56)+word(config.words.putdown.slice(7),439,469,267,69,violet);
const sit=word(config.words.sitdown.slice(0,3),487,348,119,53)+word(config.words.sitdown.slice(4),484,415,298,78,violet);
function typography(f:number) {
  const rise=config.floor-boxOrigin(f)[1];
  const original=1-phase(f,at("box-morph"),at("box-ready"));
  const lift=phase(f,at("reach"),at("lift")+12)*(1-phase(f,145,166));
  const lower=phase(f,170,190)*(1-phase(f,at("release"),at("chair-word")+6));
  const seat=phase(f,at("chair-ready"),at("sit")+3);
  return group(ask,0,-10*(1-original),original)+group(dot,0,0,original)+
    group(pickup,0,12*(1-lift)-rise*.28,lift)+
    group(putdown,0,-rise*.42,lower)+group(sit,0,-14*(1-seat)+19*phase(f,at("sit"),at("seated")),seat);
}
export function renderFrame(f:number) {
  const state=composition.sample(f),c=state.camera,b=state.objects[0],p=state.character;
  const [x,y]=b.position;
  const box=f<at("chair-word");
  const assembled=phase(f,at("box-ready")-7,at("box-ready"));
  const shapes=b.parts.map(part=>{
    if(!box) {
      const fromBody=part.id==="letter-0"||part.id==="letter-1";
      const u=b.transformProgress;
      return path(part.contours,fromBody?mixColor(lavender,violet,u):violet,
        fromBody&&u<1?violet:"",fromBody?2.2*(1-u):0);
    }
    // The same mapped geometry is present throughout. Paint shifts to carton colors at lock.
    const fill=part.id==="body"?(assembled===0?violet:mixColor(violet,lavender,assembled)):violet;
    return path(part.contours,fill,part.id==="body"&&assembled>0?violet:"",2.8*assembled);
  }).join("");
  const ground=f>=at("box-ready")&&f<at("chair-word")
    ?`<ellipse cx="${x+52}" cy="691" rx="48" ry="4" fill="${ink}" opacity="${.13-(config.floor-y)*.00135}"/>`:"";
  const crease=box&&assembled>0?`<path d="M${x+77} ${y-65}v65" stroke="${violet}" stroke-width="1.7" opacity="${.44*assembled}"/>`:"";
  const handFeedback=f>=at("ground")&&f<at("ground")+7?impact(x+88,config.floor,f-at("ground")):"";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 540 960">
  <rect width="540" height="960" fill="${paper}"/>
  <g transform="translate(270 480) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})">
    <path d="M-500 ${config.floor}H1250" stroke="${ink}" stroke-width="1.35" opacity=".44"/>
    ${typography(f)}${ground}${shapes}${crease}
    <g aria-label="Series 2 character">${renderCharacterSvg(p.pose,p.expression)}</g>
    ${handFeedback}
  </g></svg>`;
}
function mixColor(a:string,b:string,u:number) {
  return "#"+[1,3,5].map(i=>{
    const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
    return Math.round(x+(y-x)*u).toString(16).padStart(2,"0");
  }).join("");
}
function impact(x:number,y:number,f:number) {
  return `<path d="M${x+19+f} ${y-9-f}l8 -5 M${x+23+f} ${y-4}h9" fill="none" stroke="${violet}" stroke-width="2" opacity="${1-f/7}"/>`;
}

