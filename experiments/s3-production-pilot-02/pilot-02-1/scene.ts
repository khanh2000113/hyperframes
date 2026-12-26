import * as rig from "../../character-system/v1";
import {box, svgPath} from "../../semantic-motion-system/v1";
import type {Point} from "../../character-system/v1";
import basis from "./hose.json";
import {solveCharacter} from "./arm-fit";
import {at, barista, clamp, composition, ease, mix, window} from "./motion";

const paper="#F7F6F2", ink="#141416", violet="#6D28D9", lavender="#E8DDF9";
const white="#FFFDF9", chalk="#F0EAF7", trim="#CAB9DB";
const copy = [
  {english:"Can I get a coffee?",vi:"Cho mình một ly cà phê nhé?"},
  {english:"To go, please.",vi:"Cho mình mang đi nhé."},
  {english:"That's all, thanks.",vi:"Vậy thôi, cảm ơn."},
];

const fmt=(n:number)=>Number(n.toFixed(3));
const pt=(p:Point)=>p.map(fmt).join(" ");
const tr=(x:number,y:number)=>`translate(${fmt(x)} ${fmt(y)})`;
const g=(markup:string,transform="",alpha=1)=>alpha>0?
  `<g transform="${transform}" opacity="${fmt(alpha)}">${markup}</g>`:"";
const line=(d:string,stroke=ink,w=2)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape=(d:string,fill:string,stroke=ink,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rect=(x:number,y:number,w:number,h:number,r:number,fill:string,stroke="none",sw=2)=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot=(x:number,y:number,r:number,fill=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ellipse=(x:number,y:number,rx:number,ry:number,fill:string)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const label=(v:string,x:number,y:number,size:number,fill=ink,anchor="start",key=v)=>
  `<text data-lesson-text="${key}" x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${v}</text>`;
const iconCup=(color:string)=>line("M-11-8H8V5Q8 12 1 12H-4Q-11 11-11 5ZM8-5H12Q19-5 16 2Q14 6 8 5M-15 16H14M-5-13l2-4m5 4 2-4",color,2);
const iconBag=(color:string)=>line("M-12-8h24l3 24h-30zM-5-7v-5a5 5 0 0 1 10 0v5",color,2);
const iconCheck=(color:string)=>line("M-11 0l7 7 15-16",color,2.8);

function cup(lid:number) {
  return shape("M-14 2H14L11 33Q10 37 6 37H-6Q-10 37-11 33Z",white)
    +shape("M-12 11H12L10 26H-10Z",lavender,"none")
    +line("M-8 35H8",ink,1.4)+shape("M-16-1Q-16-4-13-4H13Q16-4 16-1V4H-16Z",lid?violet:white)
    +line("M-3 18q3-3 6 0",violet,1.6);
}

function cafe() {
  const sun=dot(416,369,36,lavender)+line("M353 441q42-29 80 0 33-14 62 2",trim,1.6)
    +line("M347 467h137M416 335v159m-60-79h124",trim,1.1);
  return rect(0,0,540,960,0,paper)
    +rect(336,313,161,195,80,chalk,trim,1.45)+sun
    +line("M326 508H509m-172 8h162",trim,1.6)
    +line("M-40 750H590",trim,2.2)
    +line("M-60 821L112 750M105 850l93-100M537 820l-43-70",chalk,2)
    +ellipse(178,752,101,6,"#EFE9F1")+ellipse(426,753,115,8,"#EBE3F1");
}

function counter() {
  return shape("M288 630h273v118H304q-16 0-16-15z",lavender)
    +rect(302,643,269,90,9,chalk)
    +line("M306 658h261M306 717h254",trim,1.5)
    +[313,330,347,364,381,398,415,432,449,466,483,500,517,534,551].map(x=>
      line(`M${x} 667v41`,trim,1.15)).join("")
    +shape("M289 624h272v17H286q-7 0-7-6v-2q0-9 10-9Z",white)
    +line("M291 631h260",trim,1.6);
}

function machine(f:number) {
  const pressure=window(f,at("brew")-7,at("brew")+3,at("brew")+16,at("cup-slide"));
  const handle=12*pressure;
  return g(rect(-32,-43,65,52,8,chalk,ink)+rect(-26,-38,53,13,4,violet)
    +line("M-20-17v15h34M-13-12H7M2-12v5m-28 13H33",ink,1.65)
    +dot(-16,-31,2,white)+dot(-8,-31,2,white)
    +g(line("M8-11h19",ink,2.7),"rotate("+handle+" 8 -11)")
    +line("M-27 12h55",ink,2.4)
    +g(line("M-31-40v12",violet,2),"",pressure),tr(507,610));
}

type Actor = ReturnType<typeof composition.sample>["character"];
type Limb = ReturnType<typeof rig.solve>["arms"][number];
function hose(limb:Limb,flex:number) {
  const {origin,joint,end}=limb;
  const anchors=[origin,joint,end];
  const len=rig.distance(origin,joint)+rig.distance(joint,end);
  const trim=Math.min(.034+.25*flex,
    basis.budget*len/Math.max(len-rig.distance(origin,end),.00001));
  const controls=basis.weights.map(row=>
    [0,1].map(axis=>row.reduce((sum,[a,b],j)=>sum+(a+b*trim)*anchors[j][axis],0)).join(" "));
  return `M${controls[1]}C${controls.slice(2,5).join(" ")}C${controls.slice(5,8).join(" ")}C${controls.slice(8,11).join(" ")}`;
}

function stickman(pose:rig.Pose,face:rig.FaceValues,nearArm:rig.LimbIndex,expressive=0) {
  const solved=solveCharacter(pose,nearArm);
  const D=rig.geometry;
  const stroke=D.stroke*pose.scale;
  const below=[...solved.legs,solved.arms[1-nearArm]].map((limb,i)=>line(hose(limb,i<2?0:expressive),ink,stroke)).join("");
  return below+g(shape(D.torso,D.torsoFill,ink,D.stroke)+line(D.collar,ink,5),
    tr(...solved.pelvis)+` rotate(${pose.lean}) scale(${pose.scale}) translate(0 -210)`)
    +line(hose(solved.arms[nearArm],expressive),ink,stroke)
    +`<circle cx="${solved.head[0]}" cy="${solved.head[1]}" r="${D.radius*pose.scale}" fill="${D.headFill}" stroke="${ink}" stroke-width="${D.stroke*pose.scale}"/>`
    +rig.renderFaceSvg(pose,face);
}

function baristaDrawing(f:number) {
  const turn=window(f,203,224,279,294);
  const face={...rig.presets.HAPPY,gaze:-10+turn*15,
    eyeHeight:rig.presets.HAPPY.eyeHeight-3.9*Math.max(0,1-Math.abs(f-524)/3)};
  return stickman(barista(f).pose,face,0);
}

const tiles=[
  {word:"Can",w:76,start:[139,342,-10],jam:[128,482,-28],lock:[126,371,0],delay:0},
  {word:"I",w:35,start:[228,329,11],jam:[213,450,27],lock:[204,371,0],delay:4},
  {word:"get",w:71,start:[282,376,-8],jam:[346,492,16],lock:[259,371,0],delay:9},
  {word:"a coffee?",w:134,start:[394,349,9],jam:[171,590,-9],lock:[377,371,0],delay:13},
];
function tilesInMotion(f:number,anchor:Point) {
  const intoBoard=ease(f,at("order-lock")-8,at("order-lock")-2);
  const opacity=1-intoBoard;
  if(!opacity)return "";
  return tiles.map(({word,w,start,jam,lock,delay},i)=>{
    const fall=ease(f,delay*.6,33+delay);
    const settle=window(f,29+delay,36+delay,39+delay,53+delay);
    const startScoop=i===3?116:104+delay*.6;
    const scoop=ease(f,startScoop,at("order-lock")-1);
    const arc=Math.sin(Math.PI*scoop);
    let x=mix(start[0],jam[0],fall)+6*settle;
    let y=mix(start[1],jam[1],fall)-14*Math.sin(Math.PI*fall)-7*settle;
    let a=mix(start[2],jam[2],fall)+11*settle;
    if(i===3 && f>=88) {
      const shift=ease(f,88,at("tile-touch"));
      a=mix(a,-4,shift);
      const radians=a*Math.PI/180;
      x=mix(x,anchor[0]-w/2*Math.cos(radians),shift);
      y=mix(y,anchor[1]-w/2*Math.sin(radians),shift);
    }
    return g(rect(-w/2,-22,w,44,7,i===3?lavender:white,ink,1.8)
      +label(word,0,8,23,i===3?violet:ink,"middle","tile-"+i),
      tr(mix(x,lock[0],scoop),mix(y,lock[1],scoop)-34*arc)+` rotate(${mix(a,0,scoop)})`,opacity);
  }).join("");
}

function hook(f:number) {
  const gone=1-ease(f,64,75);
  const fix=window(f,74,84,128,137);
  const knot=window(f,30,43,54,71);
  return g(label("ĐỪNG DỊCH",61,170,58)+label("TỪNG TỪ.",61,244,67,violet)
      +line("M59 265Q151 249 256 262",violet,4),tr(0,-15*(1-gone)),gone)
    +g(label("Nhìn tình huống.",61,200,39)+label("Nhớ cả cụm.",61,254,48,violet),
      tr(0,12*(1-fix)),fix)
    +g(line("M292 500q19-19 34 0t28 0q14-24-3-29t-25 7q-15 26 2 39m-39 17 14-12m40 18-5-13",violet,2.7),"",knot);
}

function orderBoard(f:number) {
  const form=ease(f,at("order-lock")-14,at("order-lock"));
  const away=ease(f,at("cup-set")-20,at("cup-set")+3);
  if(!form || away===1)return "";
  const top=269, y=318;
  const clipWidth=mix(50,428,form);
  const board=rect(54,y,428,158,16,violet)+line("M70 431h395",lavender,1.15)
    +g(label("Can I get",80,369,43,white)+label("a coffee?",80,417,53,white)
      +label(copy[0].vi,80,458,23,white)
      +g(iconCup(white),tr(430,393)+" scale(1.16)"),"",ease(f,at("order-lock")-5,at("order-lock")+2));
  return g(`<defs><clipPath id="board-reveal"><rect x="${268-clipWidth/2}" y="${y-2}" width="${clipWidth}" height="163" rx="16"/></clipPath></defs>`
    +line(`M109 ${top}v53m316-53v53`,ink,2.2)
    +line(`M88 ${top}h358`,ink,2.4)+dot(109,top,4,violet)+dot(425,top,4,violet)
    +`<g clip-path="url(#board-reveal)">${board}</g>`,tr(0,24*(1-form)-55*away),form*(1-away));
}

function takeoutBag(f:number,grip:Point) {
  const open=ease(f,at("bag-open")-4,at("bag-reading"));
  const pack=ease(f,at("pack"),at("bag-land"));
  const size=open*(1-pack);
  if(!open)return "";
  const [x,y]=grip;
  const small=g(shape("M-15 5h29l4 37h-36z",lavender)+line("M-7 7V-1a7 7 0 0 1 14 0v8",ink,2.3)
    +g(iconCup(violet),"translate(0 25) scale(.49)"),tr(x,y+8),pack);
  if(!size)return small;
  const big=shape("M109 311l22-27h313l-13 27v203H109z",lavender)
    +shape("M431 311l13-27 20 41v159l-33 30z","#D9C5F2")
    +line("M444 312v165l-13 37M109 311h322",violet,1.4)
    +line("M238 304V266a31 31 0 0 1 62 0v38",ink,4.4)
    +rect(124,336,289,145,2,white)
    +label("To go,",144,390,49,violet)+label("please.",144,439,49,violet)
    +label(copy[1].vi,144,467,22,ink)+g(iconBag(violet),tr(369,395)+" scale(1.18)")
    +line("M147 491h247",violet,1.4);
  return g(big,tr(mix(x,0,size),mix(y,0,size))+` scale(${mix(.045,1,size)})`,clamp(size*2))+small;
}

function receipt(f:number) {
  const up=ease(f,at("print"),at("receipt-stop"));
  const recap=ease(f,at("practice"),at("practice-ready"));
  if(!up)return "";
  const x=mix(102,62,recap), y=mix(310,144,recap);
  const width=mix(353,416,recap),height=mix(164,338,recap);
  const tooth=width/20;
  const serration=Array.from({length:20},()=>`l-${tooth/2} 5-${tooth/2}-5`).join("");
  const body=shape(`M0 0H${width}V${height}${serration}Z`,white,ink,2.15);
  const stamp=window(f,at("receipt-stop")-4,at("receipt-stop")+5,at("practice")-4,at("practice")+2);
  const normal=g(label("That's all,",28,63,47)+label("thanks.",28,115,47,violet)
    +label(copy[2].vi,28,148,23)
    +g(dot(0,0,19,lavender)+iconCheck(violet),tr(308,102)), "",stamp);
  const practice=g(label("Tới lượt bạn!",25,61,46,violet)
    +label("Gọi một ly mang đi.",26,100,25)
    +line("M27 122H389",trim,1.6)
    +g(iconCup(violet),tr(49,158))+label(copy[0].english,82,169,29)
    +g(iconBag(violet),tr(49,210))+label(copy[1].english,82,221,29)
    +g(iconCheck(violet),tr(49,263))+label(copy[2].english,82,274,29),"",
    ease(f,at("practice-ready")-8,at("practice-ready")));
  const prompt=g(line("M27 294H389",trim,1.6)+label("Nói liền 3 câu.",26,322,23,violet),"",
    ease(f,at("practice-ready")-1,at("practice-ready")+4));
  const connector=g(shape(svgPath([box(377,473,4,142)]),chalk,"none")
    +line("M379 474v141",trim,1.2),"",up*(1-recap));
  const printer=g(rect(-16,-5,34,14,4,violet,ink,1.4)+line("M-11-1H12",white,1.6),tr(379,616));
  return connector+printer+g(body+normal+practice+prompt,tr(mix(379,x,up),mix(613,y,up))
    +` scale(${mix(.04,1,up)})`,up);
}

function customerDrawing(f:number,c:Actor) {
  const reaction=window(f,31,at("jam"),49,64);
  return stickman(c.pose,c.expression,1,reaction);
}

export function renderFrame(f:number) {
  const state=composition.sample(f);
  const [cupState,bag,tile]=state.objects;
  const c=state.character;
  const shot=tr(270-state.camera.center[0]*state.camera.scale,480-state.camera.center[1]*state.camera.scale)
    +` scale(${state.camera.scale})`;
  const cupVisibility=window(f,at("brew")-8,at("brew"),at("pack")+5,at("bag-land")-1);
  const steam=window(f,at("brew")+6,at("brew")+15,at("cup-set")-9,at("lid-lock"));
  const packaging=takeoutBag(f,bag.position);
  const bagCarry=f>=at("bag-grip")?packaging:"";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 960" width="1080" height="1920" role="img">
    ${g(cafe()+baristaDrawing(f)+machine(f)+counter()
      +g(cup(Number(f>=at("lid-lock")))+g(line("M-7-10q-6-7 1-13m9 9q7-8 0-15",violet,1.7),tr(0,-5*steam),steam),
        tr(...cupState.position),cupVisibility)
      +(bagCarry?"":packaging)
      +ellipse(c.root[0],750,40,4.1,"#DBD0E1")
      +customerDrawing(f,c)+bagCarry+receipt(f)+orderBoard(f)+tilesInMotion(f,tile.position)+hook(f),shot)}
  </svg>`;
}

