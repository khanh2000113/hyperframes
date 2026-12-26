import * as cs from "../character-system/v1";
import * as s from "../semantic-motion-system/v1";
import type {ObjectState} from "../continuous-motion-composer/v1/composer";
import {config} from "../series3-pilot-08/config";
import {sleep} from "../series3-pilot-08/route";
import {draw,small} from "../series3-pilot-08/direction";
import {renderFrame as approved} from "../test-08-md-ab/render";
import {typeField} from "./typography";
import {composition,at,isB,env,phase as p} from "./motion";
const {paper,ink,violet,lavender,stone}=config.palette;
const {floor}=config;
const line=(d:string,stroke=ink,width=2.6)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ellipse=(x:number,y:number,rx:number,ry:number,fill:string,opacity=1)=>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`;
function bedDrawing(f:number,b:ObjectState){
  const lock=p(f,51,63)*(1-p(f,779,794));
  const pillow=lock>0?`<g opacity="${lock}"><path d="M97 600q-6-17 9-17h39q13 1 13 21H98z" fill="${paper}" stroke="${violet}" stroke-width="2"/>
    ${line("M100 624H296",violet,2.6)}</g>`:"";
  const support=(1-p(f,35,65))+p(f,817,839); const under=`<path d="M99 606H283" stroke="${violet}" opacity="${.38*support}" stroke-width="1.7"/>`; const body=b.parts.map(part=>draw(part.contours,part.id==="mattress"&&f>=63?lavender:violet,
    part.id==="mattress"&&f>=63?violet:"none",2)).join("");
  if(f>=at("return-four")&&lock>0){
    return `<g opacity="${lock}">${draw([s.box(89,622,207,12)],violet)}
      ${draw([s.box(94,604,202,22)],lavender,violet,2)}${pillow}</g>`;
  }
  const compress=env(f,141,153,157,173);
  const lining=env(f,68,79,173,201);
  const hem=lining>0?`<path d="M158 607 Q218 ${606+compress*6} 281 605" stroke="${violet}" stroke-width="2" opacity="${.75*lining}" fill="none"/>`:"";
  return under+body+pillow+hem;
}
function alarm(f:number){
  const opacity=p(f,58,75)*(1-p(f,184,204));
  if(!opacity)return "";
  const ring=(p(f,81,83)*(1-p(f,104,115)));
  const wiggle=ring*8*Math.sin((f-81)*1.22);
  return `<g opacity="${opacity}" transform="translate(292 535) rotate(${wiggle})">
  ${ellipse(0,39,44,3,ink,.16)}
  ${line("M-23 25l-9 12m55-12 9 12",ink,3)}
  <circle r="35" fill="${paper}" stroke="${ink}" stroke-width="3.6"/>
  ${line("M-30 -34q9-12 15-7m30 0q6-5 15 7M0 -27v5m27 22h-5M0 27v-5m-27-22h5",violet,2.2)}
  ${line("M-10 13L0 0V-22",ink,3.2)}
  <circle r="2.7" fill="${violet}"/>
  <g opacity="${ring}">${line("M-47-30l-8-6m10 16-11-2m102-8 8-6m-10 16 11-2",violet,2.7)}</g>
  </g>${small("7:00",263,597,21,violet)}`;
}
function jacketDrawing(f:number,b:ObjectState){
  return b.parts.map((part,i)=>draw(part.contours,i===0?lavender:i===4||i===5?ink:violet,
    i===0?violet:"none",1.7)).join("");
}
function worn(f:number,pose:cs.Pose){
  const attach=p(f,at("jacket-on")-6,at("jacket-on")+6)*(1-p(f,800,818));
  if(attach===0)return "";
  const rig=cs.solve(pose),[x,y]=rig.pelvis;
  return `<g opacity="${attach}">
    ${rig.arms.map(({origin,joint},i)=>line(`M${origin.join(" ")}L${(origin[0]+joint[0])*.45+joint[0]*.1} ${(origin[1]+joint[1])*.45+joint[1]*.1}`,i?violet:"#51269A",13)).join("")}
    <g transform="translate(${x} ${y}) rotate(${pose.lean})">
      <path d="M-18 -64l14 10-5 18v36h-11q-5-2-6-8l-4-37q0-13 12-19z
       M19-64L6-55l5 24-1 31h8q5-2 6-8l5-37q1-13-10-19z" fill="${violet}" stroke="${ink}" stroke-width="1.3"/>
      ${line("M14-25l7-1m-40 3l7 1",lavender,1.8)}
    </g></g>`;
}
function houseDrawing(f:number,b:ObjectState){
  const assembled=p(f,688,709)*(1-p(f,785,802));
  return b.parts.map(part=>{
    const fill=part.id==="walls"&&f>=709&&f<785?lavender:violet;
    return draw(part.contours,fill,fill===lavender?violet:"none",2.6);
  }).join("")+
  (assembled>0?`<g opacity="${assembled}">${line("M385 558v39m-22-18h44M259 657h70",violet,2.0)}</g>`:"");
}
function outside(f:number){
  const k=p(f,460,511)*(1-p(f,687,730));
  if(!k)return "";
  const sun=1001-167*p(f,535,651), y=423+56*p(f,535,644);
  return `<g opacity="${k}">
   <circle cx="${sun}" cy="${y}" r="31" fill="${lavender}" stroke="${violet}" stroke-width="2"/>
   ${line("M770 603l51-46 38 24 37-35 65 44 43-27 43 28 84-43",stone,2.4)}
   ${line("M830 646v-59h39v59m59 3v-81h48v81m65-4v-51h36v51",stone,2.3)}
   ${line("M752 673h389m-412 13 329 3",stone,1.8)}
   </g>`;
}
export function renderFrame(f:number){
  if(isB(f))return approved(f);
  const {character,camera:c,objects:[bed,jacket,portal,home]}=composition.sample(f);
  const actorShadow=ellipse(character.root[0],floor+1,37,3.4,ink,(.15+.09*p(f,474,510))*(.35+.65*p(f,128,170)*(1-sleep(f))));
  const ring=portal.parts[0]?.contours??[];
  const clip=ring.length?`<clipPath id="counter"><path d="${s.svgPath([ring[1]])}"/></clipPath>`:"";
  const apertureReady=p(f,440,465);
  const archOpacity=p(f,398,416)*(1-p(f,523,562));
  const railOpacity=p(f,398,416)*(1-p(f,687,738));
  const street=portal.parts.slice(1).map((part,i)=>draw(part.contours,i===0?violet:ink)).join("");
  const farJamb=ring.length&&apertureReady>0?draw(s.mapContours(ring,([x,y])=>[x+22*apertureReady,y-7*apertureReady]),ink):"";
  const outsideFill=ring.length&&apertureReady>0?`<g clip-path="url(#counter)" opacity="${apertureReady}">
    ${draw([ring[1]],lavender)}
    ${line("M576 642l259-91m-219 103 225-32",violet,2)}
    ${line("M666 616v-55l20-29 26 29v45m15-16v-67l29-21 33 21v42",violet,1.75)}</g>`:"";
  const body=cs.renderCharacterSvg(character.pose,character.expression)+worn(f,character.pose);
  const actor=character.facing==="left"?`<g transform="translate(${2*character.root[0]} 0) scale(-1 1)">${body}</g>`:body;
  const pass=f>=456&&f<=510;
  const portalInk=ring.length?draw(ring,violet):"";
  const houseForeground=f>=709&&f<785?draw([s.box(219,518,33,139)],lavender,violet,2.2):"";
  const enter=p(f,775,787)*(1-p(f,787,798));
  const floorOpacity=.5-.16*p(f,765,815)*(1-p(f,816,839));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 540 960" role="img">
    <defs>${clip}<clipPath id="production-safe"><rect x="0" y="70" width="540" height="720"/></clipPath></defs>
    <rect width="540" height="960" fill="${paper}"/>
    <g clip-path="url(#production-safe)">
    <g transform="translate(270 480) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})">
    <path d="M-200 ${floor}h1600" stroke="${ink}" opacity="${floorOpacity}" stroke-width="1.6"/>
    ${outside(f)}
    ${bedDrawing(f,bed)}${alarm(f)}
    ${jacketDrawing(f,jacket)}
    <g opacity="${archOpacity}">${farJamb}${outsideFill}${pass?"":portalInk}</g>
    <g opacity="${railOpacity*(1-.66*p(f,439,496))}">${street}</g>
    ${houseDrawing(f,home)}
    ${actorShadow}
    ${actor}
    ${pass?`<g opacity="${archOpacity}">${portalInk}</g>`:""}
    <g opacity="${enter}">${houseForeground}</g>
    </g>
    ${typeField(f)}
    </g></svg>`;
}



