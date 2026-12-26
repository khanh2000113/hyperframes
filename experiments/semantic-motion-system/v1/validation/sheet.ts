import * as s from "../index";
import {identity,geometry,renderCharacterSvg,presets} from "../../../character-system/v1";
import {defaultBaseline as a,boxPlan,boxHinge,bike,doors,travel} from "./fixtures";

export const sheetSize={width:1320,height:1010};
const paper=identity.background,ink=geometry.ink,violet=identity.accent;
const path=(c:s.Contours,color:string=violet)=>`<path d="${s.svgPath(c)}" fill="${color}" fill-rule="evenodd"/>`;
const dot=([x,y]:s.Point)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="${paper}" stroke="${violet}" stroke-width="1.4"/>`;
const title=(x:number,y:number,text:string,attrs="")=>`<text x="${x}" y="${y}" ${attrs}>${text}</text>`;
const doorAt=(f:number)=>{
  const p=a.doorPlan.sample(f);
  const inset=f>=64?path([s.box(351,443,144,236).map(point=>a.door.project(point,f))],"#F0E9FC"):"";
  return p.parts.map(c=>(c.id==="leaf"?inset:"")+path(c.contours,c.progress===1&&c.id==="leaf"?ink:violet)).join("")+
    (f>=72?dot(a.door.handle(f)):"");
};
const stairsAt=(f:number)=>a.stairsPlan.sample(f).parts.map((p,i)=>{
  const [x,y]=a.treadFeet[i](f).point;
  return path(p.contours,i%2?"#7838DF":violet)+(p.locked?dot([x,y]):"");
}).join("");
const bikeAt=(f:number)=>{
  const p=a.bikePlan.sample(f),ride=s.createRide(a.cycle);
  return p.parts.map(part=>path(part.contours,part.locked&&part.id.endsWith("tire")?ink:violet)).join("")+
    (p.ready?s.bikeHardware(bike,a.cycle,f,travel(f)):"")+
    (f>=270?renderCharacterSvg(ride(f).pose,presets.HAPPY):"");
};
const reverseAt=(f:number)=>path(a.reverse(f).contours,f===318?ink:violet);
const boxAt=(f:number)=>boxPlan.sample(f).parts.map((p,i)=>path(p.contours,i===0?"#A886F0":i===2?ink:violet)).join("")+
  (f>=44?dot(boxHinge):"");

export function renderSheet(frame=0):string {
  const rows=[
    {name:"DOOR",detail:"Frame, leaf, hinges, lever",frames:[35,49,64,82],sample:doorAt,view:(f:number)=>"226 409 301 286"},
    {name:"STAIRS",detail:"Six stepped supports",frames:[125,146,173,195],sample:stairsAt,view:(f:number)=>"690 409 320 282"},
    {name:"BIKE",detail:"Tires, frame and contacts",frames:[225,238,252,288],sample:bikeAt,view:(f:number)=>(1065+travel(f))+" 285 340 247"},
    {name:"TIRE TO O",detail:"Retained ring and counter",frames:[318,323,328,333],sample:reverseAt,view:(f:number)=>"1564 156 296 374"},
    {name:"BOX",detail:"Cross-content hinge fixture",frames:[10,28,44,frame>=3?58:68],sample:boxAt,view:(f:number)=>"4 85 273 215"}
  ];
  const columns=["Source","Intermediate","Assembly / resolve","Interaction / final"];
  const cells=rows.map((row,i)=>{
    const y=155+i*167;
    const cards=row.frames.map((f,j)=>{
      const x=242+j*260;
      return `<g transform="translate(${x} ${y})">
        <rect width="246" height="152" rx="7" fill="#FFFFFF" stroke="#E7E2EC"/>
        ${title(12,19,"F"+String(f).padStart(3,"0"),'font-size="12" fill="#5B506A"')}
        <svg x="8" y="24" width="230" height="120" viewBox="${row.view(f)}">${row.sample(f)}</svg>
      </g>`;
    }).join("");
    return title(36,y+44,row.name,'font-size="23" font-weight="700"')+
      title(36,y+68,row.detail,'font-size="13" fill="#5B506A"')+cards;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="1010" viewBox="0 0 1320 1010"
    font-family="Arial,sans-serif" fill="${ink}">
    <rect width="1320" height="1010" fill="${paper}"/>
    ${title(36,53,"Semantic Motion System V1.0",'font-size="34" font-weight="700"')}
    ${title(37,85,"TEST 06 · Authored glyph contours and shared object anchors",'font-size="17" fill="#6D28D9"')}
    ${columns.map((heading,i)=>title(242+i*260,132,heading,'font-size="16" font-weight="700"')).join("")}
    ${cells}
  </svg>`;
}


