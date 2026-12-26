import * as cs from "../character-system/v1";
import * as s from "../semantic-motion-system/v1";
import {config} from "../series3-pilot-08/config";
import {renderFrame as originalFrame,composition as original} from "../series3-pilot-08/scene";
import {draw} from "../series3-pilot-08/direction";
import {jacket} from "../series3-pilot-08/objects";
import {composition} from "./motion";
import {envelope,timing,point,soft,carriedPoint} from "./cloth";

const {ink,violet,lavender}=config.palette;
const coatDestination:s.Contours[]=[
  [[[-18,-64],[-4,-54],[-9,-36],[-9,0],[-20,0],[-26,-8],[-30,-45],[-27,-56]],
   [[19,-64],[6,-55],[11,-31],[10,0],[18,0],[24,-8],[29,-45],[27,-56]]],
  [s.tube([[-24,-48],[-31,-42],[-32,-34]],11)],
  [s.tube([[22,-48],[29,-42],[31,-34]],11)],
  [s.tube([[-17,-63],[-7,-53],[0,-51],[8,-54],[18,-63]],1.8)],
  [s.tube([[6,-49],[10,-31],[9,-3]],1.35)],
  [s.tube([[14,-25],[21,-26]],1.9),s.tube([[-22,-23],[-15,-24]],1.9)]
];
const toFit=jacket.parts.map(({destination},i)=>s.morph(s.mapContours(destination,([x,y])=>[x-421,y-500]),coatDestination[i]));

function paint(parts:readonly {id:string;contours:s.Contours}[],fitting=0){
  return parts.map((part,i)=>{
    const fill=i===0?fitting===0?lavender:blendColor(lavender,violet,fitting):i===4?ink:i===5?blendColor(ink,lavender,fitting):violet;
    return draw(part.contours,fill,i===0?violet:"none",1.7);
  }).join("");
}
function blendColor(from:string,to:string,u:number){
  return "#"+[1,3,5].map(i=>Math.round(parseInt(from.slice(i,i+2),16)*(1-u)+parseInt(to.slice(i,i+2),16)*u).toString(16).padStart(2,"0")).join("");
}
function clothInFront(f:number,pose:cs.Pose){
  const {pelvis,head}=cs.solve(pose);
  const focus=cs.headAttachment(pose);
  const fit=soft(f,308,timing.fit);
  const seam=soft(f,346,timing.settled);
  const tail=envelope(f,316,327,328,347);
  const surface={origin:pelvis,rotation:pose.lean};
  const parts=jacket.parts.map(({id},i)=>{
    // Same ellipse-free polygons and sleeve roles. The contour displacement favors the free hem.
    const shape=toFit[i](fit);
    const contours=s.mapContours(shape,c=>{
      const live=carriedPoint(c,f);
      return point(live,cs.localPoint(surface,[c[0]+tail*Math.max(0,1+c[1]/64)**2*5,c[1]]),fit);
    });
    return {id,contours};
  });
  return `<defs><mask id="cloth-behind-head"><rect x="-500" y="-500" width="2000" height="1600" fill="white"/>
    <circle cx="${head[0]}" cy="${head[1]}" r="${(cs.geometry.radius+cs.geometry.stroke*.5)*focus.scale}" fill="black"/></mask></defs>
    <g opacity="${1-seam}" mask="url(#cloth-behind-head)">${paint(parts,fit)}</g>`;
}
function cameraTransform(c:{scale:number;center:cs.Point}){
  return `translate(270 480) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})`;
}
export function renderFrame(f:number){
  const svg=originalFrame(f);
  if(f<=235||f>=357) return svg;
  const a=original.sample(f),b=composition.sample(f);
  const oldRig=cs.renderCharacterSvg(a.character.pose,a.character.expression);
  if(!svg.includes(oldRig))throw new Error("TEST 08 actor slot changed");
  const priorJacket=paint(a.objects[1].parts);
  if(priorJacket&&!svg.includes(priorJacket))throw new Error("TEST 08 jacket slot changed");
  if(!svg.includes(cameraTransform(a.camera)))throw new Error("TEST 08 camera slot changed");
  let result=svg.replace(cameraTransform(a.camera),cameraTransform(b.camera));
  if(priorJacket)result=result.replace(priorJacket,f<timing.lift?paint(b.objects[1].parts):"");
  let rig=cs.renderCharacterSvg(b.character.pose,b.character.expression);
  if(f>=timing.lift&&f<timing.settled){
    rig+=clothInFront(f,b.character.pose);
    // The baseline worn treatment is already an attached fit. Delay its stroke detail
    // until the transferred fabric has reached the same silhouette.
    const after=result.indexOf(oldRig)+oldRig.length;
    const match=result.slice(after).match(/^<g opacity="[^"]+">[\s\S]*?<\/g><\/g>/);
    if(match) {
      const opacity=soft(f,346,timing.settled);
      result=result.slice(0,after)+(opacity>0?match[0].replace(/opacity="[^"]+"/,`opacity="${opacity}"`):"")+result.slice(after+match[0].length);
    }
  }
  return result.replace(oldRig,rig);
}

