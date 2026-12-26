import * as rig from "../character-system/v1";
import {svgPath, typeset} from "../semantic-motion-system/v1";
import {solveCharacter} from "../s3-production-pilot-02/pilot-02-1/arm-fit";
import basis from "../s3-production-pilot-02/pilot-02-1/hose.json";
import {at, composition, ease, friend, grip, joinedPalm, mix, pulse} from "./motion";

const paper="#F7F6F2", ink="#141416", orange="#F0A23A", rust="#7A3D12";
const blue="#4169E1", navy="#2245AC", tint="#A9BDF5", mist="#E7EDFF", white="#FFFFFF";
const fmt=(n:number)=>Number(n.toFixed(3));
const tr=(x:number,y:number)=>`translate(${fmt(x)} ${fmt(y)})`;
const group=(html:string, transform="", alpha=1)=>alpha>.001?
  `<g transform="${transform}" opacity="${fmt(alpha)}">${html}</g>`:"";
const path=(d:string, fill="none", stroke=ink, width=2.5, extra="")=>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const box=(x:number,y:number,w:number,h:number,r:number,fill:string,stroke="none",sw=2)=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot=(x:number,y:number,r:number,fill=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const label=(copy:string,x:number,y:number,size:number,color=ink,extra="",key=copy)=>
  `<text id="line-${encodeURIComponent(key).replace(/%/g,"_")}" x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" ${extra}>${copy}</text>`;

type Limb=ReturnType<typeof rig.solve>["arms"][number];
function limbLine(limb:Limb,weight:number,flex=0) {
  const anchors=[limb.origin,limb.joint,limb.end];
  const length=rig.distance(anchors[0],anchors[1])+rig.distance(anchors[1],anchors[2]);
  const trim=Math.min(.034+.25*flex,basis.budget*length/Math.max(length-rig.distance(anchors[0],anchors[2]),.00001));
  const points=basis.weights.map(row=>[0,1].map(axis=>
    fmt(row.reduce((total,[a,b],i)=>total+(a+b*trim)*anchors[i][axis],0))).join(" "));
  return path(`M${points[1]}C${points.slice(2,5).join(" ")}C${points.slice(5,8).join(" ")}C${points.slice(8,11).join(" ")}`,"none",ink,weight);
}

function actor(pose:rig.Pose,face:rig.FaceValues,near:rig.LimbIndex,shirt:string,flex=0) {
  const solved=solveCharacter(pose,near);
  const d=rig.geometry;
  const sw=d.stroke*pose.scale;
  const body=group(path(d.torso,shirt,ink,d.stroke)+path(d.collar,"none",ink,5),
    tr(...solved.pelvis)+` rotate(${pose.lean}) scale(${pose.scale}) translate(0 -210)`);
  const head=`<circle cx="${solved.head[0]}" cy="${solved.head[1]}" r="${d.radius*pose.scale}" fill="${white}" stroke="${ink}" stroke-width="${sw}"/>`;
  return solved.legs.map(limb=>limbLine(limb,sw)).join("")+limbLine(solved.arms[1-near],sw,flex*.65)
    +body+limbLine(solved.arms[near],sw,flex)+head+rig.renderFaceSvg(pose,face);
}

function question(f:number) {
  const gone=ease(f,97,138);
  const returnQuestion=ease(f,596,610);
  const frame=path("M-193-32H194Q208-32 208-17V10Q208 27 191 27H-150L-169 42V27H-193Q-208 27-208 11V-17Q-208-32-193-32Z",white,ink,2.5);
  return group(frame+label("What did you do today?",0,7,28),tr(251,185-3*gone),1-gone)
    +group(frame+label("What did you do today?",0,7,28,ink,"","recap-question"),tr(251,179+6*returnQuestion),returnQuestion);
}

function reply(f:number) {
  const stuck=pulse(f,10,23,83,116);
  const raise=ease(f,28,42);
  const bubble=path("M16 0H109Q126 0 126 17V36Q126 52 110 52H30L9 66L12 52Q0 50 0 36V17Q0 0 16 0Z",
    white,rust,2.3,`stroke-dasharray="${raise>.2?"6 7":"0"}"`);
  const ellipsis=[0,1,2].map(i=>dot(59+14*i,30,2.3+1.6*pulse(f,15+i*5,20+i*5,31,50),rust)).join("");
  return group(bubble+label("I",33,37,27,ink,"","stuck-reply")+ellipsis,tr(311-4*raise,336+6*raise),stuck);
}

const fragments=[
  {word:"I",width:37,from:[366,402],hit:[103,410],end:[164,267],angle:-15,drift:0},
  {word:"work",width:89,from:[415,389],hit:[344,427],end:[356,267],angle:14,drift:5},
  {word:"went",width:82,from:[395,451],hit:[265,307],end:[235,267],angle:-11,drift:3},
  {word:"to",width:49,from:[429,485],hit:[380,357],end:[306,267],angle:18,drift:8},
] as const;

function scatter(f:number) {
  const collect=ease(f,124,at("starter"));
  const color=collect>.76?navy:rust;
  const fill=collect>.76?mist:"#FCE3BE";
  return fragments.map(({word,width,from,hit,end,angle,drift})=>{
    const launch=ease(f,at("scatter")+drift,104+drift);
    const stall=pulse(f,100+drift,105+drift,107+drift,115+drift);
    const x=mix(mix(from[0],hit[0],launch)-6*stall,end[0],collect);
    const y=mix(mix(from[1],hit[1],launch)-37*Math.sin(Math.PI*launch)+7*stall,end[1],collect);
    const alpha=ease(f,66+drift,75+drift)*(1-ease(f,141,146));
    return group(box(-width/2,-23,width,46,8,fill,color,2)+label(word,0,8,25,color),
      tr(x,y)+` rotate(${fmt(angle*(launch+.15-stall*.32)*(1-collect))})`,alpha);
  }).join("");
}

function strokes(x:number,y:number,progress:number,color:string,radius=30) {
  if(progress<=0||progress>=1) return "";
  return group([205,246,296,336].map(angle=>group(path(`M${radius+progress*10} 0h${13*(1-progress)}`,"none",color,2),
    `rotate(${angle})`)).join(""),tr(x,y),Math.sin(Math.PI*progress));
}

function materialWord(word:string,x:number,base:number,width:number,height:number) {
  return typeset(word,x-width/2,base-height,width,height).map(glyph=>
    path(svgPath(glyph.contours),navy,"none",0,'fill-rule="evenodd"')).join("");
}

function starter(word:string,w:number,x:number,y:number,alpha:number) {
  return group(box(-w/2,-30,w,61,19,mist,blue,2.4)+label(word,0,10,35,navy),tr(x,y),alpha);
}

const examples=[
  {lead:"I went to",rest:" work.",meaning:"Mình đã đi làm.",frame:at("work"),end:340,x:253,y:188},
  {lead:"I stayed",rest:" at home.",meaning:"Mình đã ở nhà.",frame:at("home"),end:457,x:248,y:283},
  {lead:"I met",rest:" a friend.",meaning:"Mình đã gặp một người bạn.",frame:at("friend"),end:595,x:251,y:196},
];
function responses(f:number) {
  const early=ease(f,at("starter")-4,at("starter"));
  const moving=ease(f,202,230);
  const workTip=group(label("Bắt đầu bằng một cụm quen.",0,0,23),tr(263,324),pulse(f,152,161,211,233));
  const starters=starter("I went to...",227,260+9*moving,267-55*moving,early*(1-ease(f,229,235)))
    +starter("I stayed...",206,248,283,pulse(f,342,347,352,358))
    +starter("I met...",160,251,196,pulse(f,459,463,473,479));
  return workTip+starters+examples.map(({lead,rest,meaning,frame,end,x,y},i)=>{
    const appeared=ease(f,frame-1,frame+4), left=ease(f,end-16,end);
    const drift=i===0?-24:i===1?22:-12;
    if (appeared<=.001 || left>=.999) return "";
    const bubble=i===2?path("M-165-44H165Q177-44 177-31V22Q177 35 165 35H-87l-15 13 2-13h-65q-12 0-12-13v-53q0-13 12-13Z",white,blue,2):"";
    const sentence=label(`<tspan fill="${navy}">${lead}</tspan><tspan>${rest}</tspan>`,0,7,36,`${i===0?'textLength="291" lengthAdjust="spacing"':""}`);
    return group(bubble+sentence+label(meaning,0,i===2?87:55,21),
      tr(x+drift*left,y+9*(1-appeared)-14*left),appeared*(1-left));
  }).join("");
}

function work(f:number) {
  const reveal=ease(f,199,213), pack=ease(f,244,at("case-click"));
  const send=ease(f,338,365);
  const [gx,gy]=grip(f);
  const x=mix(351,gx,reveal)+104*send;
  const y=mix(452,gy,reveal)+65*send-22*Math.sin(Math.PI*reveal);
  const w=mix(106,92,pack), h=mix(41,61,pack);
  const handle=path("M-15 6V0q0-2 4-2h22q4 0 4 3v5","none",ink,3);
  const shell=box(-w/2,6,w,h,7,mist,ink,2.5);
  const seams=path(`M${-w/2} 23H${w/2}m-12 0v7h-7v-7m-53 0v7h7v-7`,"none",navy,2);
  const shelf=path("M222 619h56m-48 1v61m41-61v61","none","#8B94A7",3);
  return group(shelf,"",pulse(f,289,308,340,365))
    +group(group(handle,"",pack)+shell+group(seams,"",pack)
    +materialWord("WORK",0,38+13*pack,56,15),tr(x,y)+` rotate(${fmt((1-reveal)*9+send*11)})`,
    pulse(f,197,204,342,365))+strokes(x,y+20,ease(f,265,284),blue,48);
}

function home(f:number) {
  const material=ease(f,361,at("roof-close"));
  const open=pulse(f,396,411,423,at("door-shut"));
  const clear=ease(f,442,473);
  const w=mix(61,71,material), peak=mix(-27,-104,material);
  const panels=path(`M${-w} 34V-30L0 ${peak+15}L${w} -30V34Z`,mist,ink,2.6);
  const roof=path(`M${-w-10} -24L0 ${peak}L${w+10} -24`,"none",blue,5);
  const door=path("M-16 34V-1q0-9 9-9H9q8 0 8 9V34Z",white,navy,2.4);
  const closure=path(`M-16 34V-1q0-9 9-9h${21-15*open}V34Z`,tint,navy,2);
  const window=box(-52,-4,21,22,3,white,navy,2);
  const x=139-26*clear,y=648;
  return group(panels+group(roof+door+window+closure+dot(9-15*open,17,2,navy),"",material)
    +materialWord("HOME",0,9-43*material,66-8*material,17-2*material),
    tr(x,y),pulse(f,347,363,449,473))+strokes(x,y+peak,ease(f,391,411),blue,37);
}

function meeting(f:number) {
  const [x,y]=joinedPalm(f);
  const u=ease(f,at("meet"),at("meet")+16);
  const beacon=group(path("M-44-13Q0-32 44-13L52 8Q0 29-52 8Z",mist,blue,2)+materialWord("FRIEND",0,6,68,12),
    tr(x+8*(1-u),332-20*u),pulse(f,535,545,570,588));
  return beacon+strokes(x,y,u,blue,18);
}

function closing(f:number) {
  const cards=[
    ["I went to...",138,321,0,112],
    ["I stayed...",257,310,0,113],
    ["I met...",364,321,0,84],
  ] as const;
  return cards.map(([copy,x,y,a,w],i)=>{
    const u=ease(f,603+i*4,619+i*4);
    return group(box(-w/2,-21,w,42,10,mist,blue,2)+label(copy,0,6,17,navy,"","recap-"+copy),
      tr(x,y+36*(1-u))+` rotate(${a*u})`,u);
  }).join("")+group(label("Bắt đầu bằng một cụm quen.",250,259,24,navy,"","recap-tip"),"",ease(f,610,622));
}

function ground(f:number) {
  const start=pulse(f,55,78,96,122);
  const curve="M331 438C360 425 429 382 471 416";
  return path("M99 682h338","none","#CECED0",2)+group(
    path(curve,"none",orange,2,`stroke-dasharray="3 8"`),"",start*.88);
}

export function renderFrame(f:number) {
  const {character,camera}=composition.sample(f);
  const companion=friend(f);
  const flick=pulse(f,24,42,50,85)*.79+pulse(f,94,110,115,141)*.24;
  const friendShowing=ease(f,476,498);
  const listening=rig.presets.HAPPY;
  const companionFace={...listening,gaze:-10,eyeHeight:listening.eyeHeight-3*pulse(f,617,620,620,623)};
  const world=[
    ground(f), question(f),
    group(label("Hiểu rồi… sao khó nói?",250,250,22),"",pulse(f,17,23,73,77))
      +group(label("Có thể do ráp từng từ.",250,250,22),"",pulse(f,77,82,135,142)),
    reply(f), home(f), responses(f), closing(f),
    group(actor(companion.pose,companionFace,0,"#DEE7FC"),"",friendShowing),
    actor(character.pose,character.expression,1,tint,flick), work(f), scatter(f), meeting(f),
    strokes(374,357,ease(f,100,114),rust,26),strokes(277,269,ease(f,147,166),blue,46),
  ].join("");
  const transform=`translate(270 475) scale(${camera.scale}) ${tr(-camera.center[0],-camera.center[1])}`;
  return `<svg width="1080" height="1920" viewBox="0 0 540 960" xmlns="http://www.w3.org/2000/svg">${box(0,0,540,960,0,paper)}${group(world,transform)}</svg>`;
}
