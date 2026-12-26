import * as rig from "../character-system/v1";
import {solveCharacter} from "../s3-production-pilot-02/pilot-02-1/arm-fit";
import basis from "../s3-production-pilot-02/pilot-02-1/hose.json";
import {box, circle, readGlyphAtlas, typeset, svgPath, prepareReverseMorph} from "../semantic-motion-system/v1";
import type {Contours} from "../semantic-motion-system/v1";
import type {Point, Pose} from "../character-system/v1";
import atlasJson from "./assets/lesson-outlines.json";
import {
  FLOOR, LOOP, add, at, bookmark, cafe, clock, coffeeDock, composition, directionSign, ease, examples,
  help, helper, leverTip, mix, pulse, recap, ribbonGrip, signDock, station,
} from "./motion";

const paper="#F7F6F2", ink="#141416", violet="#6D28D9", tint="#E8DDF9";
const light="#F1EAF9", trim="#D7C8E8", mute="#595264", white="#FFFDFA", dark="#29164B";
const n = (v:number) => Number(v.toFixed(3));
const xy = ([x,y]:Point) => `${n(x)} ${n(y)}`;
const move = (x:number,y=0) => `translate(${n(x)} ${n(y)})`;
const g = (s:string, tx="", a=1) => a<.001||!s?"":`<g transform="${tx}" opacity="${n(a)}">${s}</g>`;
const path = (d:string,fill:string,stroke="none",w=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d:string,c=ink,w=2) => path(d,"none",c,w);
const rect = (x:number,y:number,w:number,h:number,r:number,c:string,s="none",sw=2) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const dot = (x:number,y:number,r:number,c=ink) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"/>`;
const ellipse = (x:number,y:number,rx:number,ry:number,c:string) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const type = (s:string,x:number,y:number,size:number,c=ink,anchor="start",spacing=0) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${c}" text-anchor="${anchor}" letter-spacing="${spacing}">${s}</text>`;
const eyebrow = (s:string,x:number,y:number) => type(s,x,y,18,violet,"start",2.2);
const arrow = (x:number,y:number,c=violet) => g(line("M-13 0H13m-8-8 8 8-8 8",c,2.6),move(x,y));
const hatch = (x:number,y:number,count:number,pitch:number,len:number) =>
  Array.from({length:count},(_,i)=>line(`M${x+i*pitch} ${y}l-6 ${len}`,trim,1.2)).join("");
const slotted = (x:number,y:number,w:number,h:number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${light}" stroke="${violet}" stroke-width="1.7" stroke-dasharray="5 7"/>`;

const cupShell:Contours=[[
  [-25,-16],[19,-16],[24,-13],[23,2],[17,17],[11,22],[-13,22],[-21,15],[-25,3],
], [[22,-12],[33,-13],[40,-8],[41,1],[38,9],[30,13],[22,13],[22,6],[30,6],[34,2],[34,-4],[30,-6],[23,-5]]];
const trainShell:Contours=[[
  [-27,-16],[-21,-23],[20,-23],[27,-16],[27,14],[19,23],[-19,23],[-27,14],
], box(-17,-12,34,14),circle([-13,11],3.5,14),circle([13,11],3.5,14)];
const atlas=readGlyphAtlas(atlasJson);
function outlines(s:string, cx:number, baseline:number, size:number):Contours {
  const w=[...s].reduce((sum,ch)=>sum+(ch===" "?260:atlas[ch].advance),0)*size/1000;
  return typeset(s,cx-w/2,baseline-.735*size,w,.735*size,{atlas}).flatMap(c=>c.contours);
}
const shapeMove=(parts:Contours,p:Point):Contours=>parts.map(contour=>contour.map(v=>add(v,p)));
const transforms = [
  prepareReverseMorph(clock,{source:shapeMove(cupShell,coffeeDock),glyph:outlines(examples[0].tail,cafe+270,402,43),
    timing:{start:"coffee-dock",lock:"coffee-read"}}),
  prepareReverseMorph(clock,{source:shapeMove(trainShell,signDock),glyph:outlines(examples[1].tail,station+270,401,50),
    timing:{start:"station-dock",lock:"station-read"}}),
  prepareReverseMorph(clock,{source:[box(help+200,535,52,16)],glyph:outlines(examples[2].tail,help+253,396,58),
    timing:{start:"help-release",lock:"help-read"}}),
];
const returns = [
  prepareReverseMorph(clock,{source:outlines(examples[0].tail,cafe+270,402,43),glyph:shapeMove(cupShell,coffeeDock),
    timing:{start:"coffee-read",lock:"coffee-return"}}),
  prepareReverseMorph(clock,{source:outlines(examples[1].tail,station+270,401,50),glyph:shapeMove(trainShell,[station+270,510]),
    timing:{start:"station-read",lock:"sign-return"}}),
];
const contour=(contours:Contours,c=violet) => `<path fill="${c}" fill-rule="evenodd" d="${svgPath(contours)}"/>`;

function cup(p:Point,steam:number,solid=0) {
  const art=contour(cupShell,violet)+ellipse(-3,-16,22,5,dark)
    +g(ellipse(-3,-17,19,3,white)+line("M-17 4Q-5 12 7 5",white,2.3),"",1-solid)
    +g(line("M-14-30q-8-8 0-15t0-12M3-30q-8-8 0-15t0-12",violet,2.2),"",steam*(1-solid));
  return g(art,move(...p));
}
function train(p:Point,scale=1,c=violet) {
  return g(contour(trainShell,c)+line("M-13 22l-7 7m33-7 7 7",c,3),move(...p)+` scale(${scale})`);
}
function gear(x:number,y:number,r:number,a:number,c:string) {
  const teeth=Array.from({length:12},(_,i)=>
    `<rect x="-4.5" y="${-r-6}" width="9" height="11" rx="2" fill="${c}" transform="rotate(${i*30})"/>`).join("");
  return g(teeth+dot(0,0,r,c)+dot(0,0,r*.7,white)+dot(0,0,r*.45,c)
    +line(`M0 ${-r*.72}V${r*.72}M${-r*.72} 0H${r*.72}`,c,r*.18)+dot(0,0,4,white),move(x,y)+` rotate(${a})`);
}
function conveyor(f:number,offset:number,wordAlpha=1) {
  const jam=pulse(f,at("gear-jam")-1,at("gear-jam")+2,at("gear-jam")+4,at("gear-jam")+10);
  const phase=(Math.min(f,55)/55)**1.65;
  const shake=jam*Math.sin(f*2.3)*3;
  const lever=leverTip(f);
  const active=1-ease(f,at("lever-off")-4,at("lever-off")+4);
  const tileData=[["I'd",0,54],["like",1,57],["a",2,38],["coffee",3,80]] as const;
  const tiles=tileData.map(([word,i,w])=>{
    const x=[230,289,340,406][i]+phase*(15-9*i)+shake;
    const y=503+phase*[5,-14,-2,-12][i]+(1-active)*(i===3?-48:13);
    const a=phase*[12,-19,20,-11][i]+jam*12
      +Math.sin(Math.min(f,55)*.17+i*.8)*9*pulse(f,0,15,42,55);
    return g(rect(-w/2,-20,w,40,7,i===3?tint:white,ink,2)+type(word,0,8,22,ink,"middle"),
      move(x,y)+` rotate(${a})`, i===3?1-ease(f,91,112):1);
  }).join("");
  return g(
    rect(201,526,221,77,22,light,ink,2.5)+rect(211,537,201,51,18,white,ink,2)
    +line("M229 603l-13 101m181-101 13 101",ink,4)
    +line("M208 651h207",trim,3)
    +gear(252,563,17,phase*325,violet)+gear(289,562,12,-phase*440,violet)
    +gear(322,563,16,phase*312,violet)+gear(368,561,23,-phase*226,violet)
    +line("M234 528H398m-163 71h163",ink,3)
    +dot(212,607,15,white)+dot(212,607,11,ink)
    +line(`M212 607L${xy(lever)}`,ink,6)+dot(...lever,10,violet)
    +dot(398,614,7,active>.2?violet:trim)+tiles
    +g(line("M292 458l-6-17m26 15 7-15m7 25 16-8",violet,3.4),move(shake),jam)
    +g(eyebrow("WORD BY WORD",57,408),"",1-ease(f,83,107)),move(offset));
}
function intro(f:number,origin:number) {
  const fade=1-ease(f,91,115);
  return g(type("Build Sentences",56,151,21,mute)+type("Without Translating",56,180,21,mute)
    +g(type("STILL TRANSLATING",54,264,38)+type("EVERY WORD?",53,321,58,violet)
      +line("M56 338q64-9 161-2",violet,3),move(0,-12*(1-fade)),fade),move(origin));
}
const lift = (f:number,i:number) => {
  const dock=[at("coffee-dock"),at("station-dock"),at("help-release")][i];
  const read=[at("coffee-read"),at("station-read"),at("help-read")][i];
  return [112,116,132][i]*ease(f,dock,read);
};
function cafeSet(f:number) {
  const board=ease(f,141,160);
  const linger=1-ease(f,306,327);
  return g(
    path("M259 649V475a97 97 0 0 1 194 0v174Z",light,trim,1.7)
    +line("M269 581h171m-91-173v172",trim,1.4)
    +ellipse(396,465,31,31,tint)
    +rect(307,605,204,122,11,light,trim)+rect(332,622,178,92,8,white,trim)
    +hatch(344,637,14,11,59)+rect(282,593,240,16,5,white,ink,2)
    +eyebrow("ORDERING COFFEE",63,179)
    +g(rect(55,322,428,225,17,white,tint,2)+line("M72 414h395",trim,1.5)
      +line("M79 352h26m-26 9h17",trim,1.8)
      +g(slotted(108,469,325,58),"",1-ease(f,at("coffee-dock"),at("coffee-read"))),
      move(0,mix(36,0,board)-lift(f,0)),board*linger),
    move(cafe),pulse(f,103,133,323,344));
}
function stationSet(f:number) {
  const board=ease(f,356,377);
  const linger=1-ease(f,509,525);
  return g(
    line("M55 723V518Q55 460 117 460H440q43 0 43 48v215M434 616h50M55 616h52",trim,2)
    +rect(63,630,45,97,0,light)+rect(443,630,37,97,0,light)
    +g(line("M361 489h62m-62 13h49M415 450v-19",trim,2)+train([387,468],.52,violet),"",1-ease(f,371,383))
    +eyebrow("LOOKING FOR THE STATION",61,174)
    +g(line("M112 286v42m317-42v42",trim,3)+rect(58,321,424,229,14,white,tint,2)
      +line("M79 350h26m-26 9h17",trim,1.8)
      +line("M80 421h381",trim,1.5)
      +g(slotted(119,468,302,62),"",1-ease(f,at("station-dock"),at("station-read"))),
      move(0,-26*(1-board)-lift(f,1)),board*linger),
    move(station),pulse(f,320,345,507,529));
}
function destination(f:number) {
  const p=directionSign(f);
  const open=ease(f,at("sign-return"),at("sign-return")+17);
  const ping=pulse(f,at("point"),at("point")+7,at("point")+16,at("point")+31);
  const look=1-ease(f,726,747);
  return g(
    g(line("M17 23v178m-14 0h28",trim,4),"",open)
    +g(path("M-70-28H42l33 28-33 28H-70q-9 0-9-9v-38q0-9 9-9Z",tint,violet,2.2)
      +arrow(49,0)+train([-39,0],.66)+type("STATION",-17,4,10.5,violet,"start",.6),
      `scale(${n(mix(.33,1,open))})`,open)
    +g(line("M-30-37l-5-9m27 6v-13m22 16 5-9",violet,2),"",ping),
    move(...p),look);
}
function helpSet(f:number) {
  const a=pulse(f,534,552,724,749);
  const bubble=ease(f,548,564);
  const ux=ease(f,at("help-grip"),at("help-release"));
  const recoil=pulse(f,at("help-release"),604,606,618);
  const h=riseRibbon(f,ux,recoil);
  return g(
    path("M337 712V565q0-39 42-39h72q35 0 35 37v149Z",light)
    +line("M342 711V566q0-35 39-35h71q31 0 31 30v150",trim,2)
    +eyebrow("ASKING FOR DIRECTIONS",57,149)
    +g(path("M71 316H436q20 0 20 20v186q0 20-20 20H202l-39 34 7-34H71q-20 0-20-20V336q0-20 20-20Z",
      white,tint,2)
      +line("M76 345h26m-26 9h17",trim,1.8)
      +line("M72 432h361",trim,1.5)
       ,move(0,16*(1-bubble)-lift(f,2)),bubble)+h,move(help),a);
}
function riseRibbon(f:number,u:number,recoil:number) {
  if(f>=at("help-read")) return "";
  const grip=ribbonGrip(f);
  const alpha=1-ease(f,at("help-release"),at("help-release")+10);
  const x=grip[0]-help;
  return g(path(`M155 509Q${175+u*18} ${509-u*7} ${x} ${grip[1]-7}
    L${x+2} ${grip[1]+7}Q${179+u*14} ${541+u*7+recoil*18} 155 526Z`,tint,violet,1.6)
    +dot(x,grip[1],7,violet)+line("M167 515h17",violet,1.7),"",alpha);
}
function lesson(f:number,index:number) {
  const x=[cafe+270,station+270,help+253][index], start=[141,356,550][index];
  const y=[398,402,409][index], size=[48,46,39][index];
  const begin=[at("coffee-dock"),at("station-dock"),at("help-release")][index];
  const ready=[at("coffee-read"),at("station-read"),at("help-read")][index];
  const back=[283,490,714][index], end=[at("coffee-return"),at("sign-return"),729][index];
  if(f<start||f>end) return "";
  const prefixA=pulse(f,start,start+19,end-14,end);
  const prefix=type(f<begin?examples[index].chunk:examples[index].prefix,x,y,index===2&&f<begin?34:size,ink,"middle");
  const a=ease(f,begin-2,ready);
  const desc=`<g role="img" aria-label="${examples[index].full}">`;
  let completion="";
  if(f>=begin&&f<ready) completion=contour(transforms[index](f).contours);
  if(f>=ready&&f<back) completion=type(examples[index].tail,x,[402,401,396][index],[43,50,58][index],violet,"middle");
  if(f>=back&&index<2) {
    const lock=[at("coffee-return"),at("sign-return")][index];
    const inverseFrame=mix(ready,lock,ease(f,back,lock));
    completion=contour(returns[index](inverseFrame).contours);
  }
  if(f>=back&&index===2) completion=g(type(examples[index].tail,x,396,58,violet,"middle"),move(0,-9*ease(f,back,end)),1-ease(f,back,end));
  return (f>=ready?desc:"")+g(prefix,move(0,18*(1-prefixA)-lift(f,index)),prefixA)
    +g(completion,"",index===2?Math.max(.65,a):1)+(f>=ready?"</g>":"");
}
type Limb = ReturnType<typeof solveCharacter>["arms"][number];
function hose(limb:Limb,flex:number) {
  const {origin,joint,end}=limb;
  const anchors=[origin,joint,end];
  const length=rig.distance(origin,joint)+rig.distance(joint,end);
  const cut=Math.min(.036+.25*flex,basis.budget*length/Math.max(length-rig.distance(origin,end),.00001));
  const v=basis.weights.map(row=>xy([0,1].map(axis=>
    row.reduce((sum,[a,b],j)=>sum+(a+b*cut)*anchors[j][axis],0)) as Point));
  return `M${v[1]}C${v.slice(2,5).join(" ")}C${v.slice(5,8).join(" ")}C${v.slice(8,11).join(" ")}`;
}
function actor(pose:Pose,face:rig.FaceValues,flex:number,shirt=tint,point=0) {
  const r=solveCharacter(pose,1), D=rig.geometry;
  const stroke=D.stroke*pose.scale;
  return ellipse(pose.root[0],FLOOR+4,53,4,light)
    +[...r.legs,r.arms[0]].map((limb,i)=>line(hose(limb,i===2?flex*.6:0),ink,stroke)).join("")
    +g(path(D.torso,shirt,ink,D.stroke)+line(D.collar,ink,5),
      move(...r.pelvis)+` rotate(${pose.lean}) scale(${pose.scale}) translate(0 -210)`)
    +line(hose(r.arms[1],flex),ink,stroke)
    +g(line("M-2 1l12-8",ink,3.3),move(...r.arms[1].end),point)
    +`<circle cx="${r.head[0]}" cy="${r.head[1]}" r="${D.radius*pose.scale}" fill="${D.headFill}" stroke="${ink}" stroke-width="${stroke}"/>`
    +rig.renderFaceSvg(pose,face);
}
function bookmarkPath(fill:string,stroke:string) {
  return path("M-19-28h38v57L0 15l-19 14Z",fill,stroke,2.5);
}
function recapSet(f:number) {
  const a=pulse(f,736,750,863,884);
  const acted=ease(f,807,at("bookmark"));
  const fold=ease(f,847,887);
  const symbols=[
    line("M-18 0q18-24 36 0q-18 24-36 0Z",violet,2.6)+dot(0,0,5,violet),
    rect(-18,-12,36,24,5,"none",violet,2.6)+line("M-7 0h14",violet,2.6),
    path("M-20-12h40v24H0l-9 8 2-8h-13Z","none",violet,2.6),
  ];
  const keys=["see","choose","say"];
  const actions=["SEE IT","CHOOSE A CHUNK","SAY IT"];
  const names=["SITUATION","CHUNK","SENTENCE"];
  const xl=[109,270,431];
  const hand=bookmark(f);
  const tiles=names.map((label,i)=>{
    const p=ease(f,at(keys[i]),at(keys[i])+10);
    const x=mix(xl[i],LOOP-recap+235+i*60,fold);
    const y=mix(331,509,fold);
    const stepDown=ease(f,at("say")+2+i*2,at("say")+7+i*2);
    const name=ease(f,at("say")+8+i*2,at("say")+16+i*2);
    const title=g(type(label,0,20,17,ink,"middle",.3)
      +rect(-65,-5,130,37,7,"none",violet,1.4),"",p*name);
    return g(rect(-70,-50,140,117,13,white,tint,2)
      +g(symbols[i],move(0,-25),p)+title
      +g(type(actions[i],0,mix(17,49,stepDown),14,mute,"middle",.25),"",p*(1-fold)),
      move(x,y)+` rotate(${n(fold*[8,-9,13][i])}) scale(${n(1-.54*fold)})`,p*(1-ease(f,863,876)));
  }).join("");
  const saved=ease(f,at("bookmark"),at("bookmark")+11);
  const callout=pulse(f,785,802,853,869);
  return g(
    eyebrow("SPEAKING PRACTICE",57,176)
    +g(line("M51 330h435",trim,3)+arrow(189,330)+arrow(351,330),"",1-fold)
    +tiles
    +g(rect(56,207,423,56,10,dark)
      +type("SAVE THIS SPEAKING TRICK!",268,242,23,white,"middle"),move(0,-12*(1-callout)),callout)
    +g(line("M258 583h57m-50 7h41",trim,2),"",callout)
    +g(bookmarkPath(acted>.72?violet:white,violet)+g(line("M-8-3l6 6L10-9",white,2.5),"",saved),
      move(hand[0]-recap+17,hand[1])+ ` rotate(${n(-12*(1-acted))})`,callout),move(recap),a);
}

export function renderFrame(f:number) {
  const state=composition.sample(f);
  const {center,scale}=state.camera;
  const offset=f>820?LOOP:0;
  const hookFrame=f>820?0:f;
  const view=[270-center[0]*scale,480-center[1]*scale] as const;
  const [cupState,trainState]=state.objects;
  const isCup=f<at("coffee-dock")||f>at("coffee-return")&&f<=336;
  const isToken=f>=357&&f<at("station-dock");
  const helperState=helper(f);
  const flex=pulse(f,53,64,85,104)*.85+pulse(f,565,584,599,613)*.72;
  const floor=line(`M${center[0]-330} ${FLOOR}h660`,trim,2)
    +line(`M${Math.floor((center[0]-340)/50)*50} 771h700`,light,2)
    +hatch(Math.floor((center[0]-315)/50)*50,733,14,50,11);
  const introShow=f<=132||f>=842;
  const props = [
    introShow?conveyor(hookFrame,offset,offset?ease(f,874,891):1):"", cafeSet(f),stationSet(f),helpSet(f),recapSet(f),
    introShow?g(intro(hookFrame,offset),"",offset?ease(f,859,885):1):"",
    f>=at("sign-return")&&f<748?destination(f):"",
    isCup?g(cup(cupState.position,.77+.18*Math.sin(2*Math.PI*f/32),
      ease(f,at("coffee-dock")-8,at("coffee-dock"))*(1-ease(f,at("coffee-return"),at("coffee-return")+8))),"",1-ease(f,326,337)):"",
    f>=842?cup([LOOP+420,458],.77+.18*Math.sin(2*Math.PI*(f-900)/32)):"",
    isToken?g(train(trainState.position),"",ease(f,357,371)):"",
    lesson(f,0),lesson(f,1),lesson(f,2),
  ].join("");
  return `<svg width="1080" height="1920" viewBox="0 0 540 960" aria-label="Build sentences without translating">
  ${rect(0,0,540,960,0,paper)}
  ${g(floor+props
    +g(actor(helperState.pose,helperState.expression,.03,"#EFE6CF",helperState.turn), "",pulse(f,534,553,731,749))
    +actor(state.character.pose,state.character.expression,flex),
    move(...view)+` scale(${scale})`)}</svg>`;
}




