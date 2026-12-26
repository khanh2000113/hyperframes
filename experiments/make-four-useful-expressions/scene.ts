import * as rig from "../character-system/v1";
import {box, morph, svgPath, typeset} from "../semantic-motion-system/v1";
import {actors, at, cakeAnchor, camera, during, ease, floor, giftState, lidPose, mix, solveCharacter, step} from "./motion";
import type {Point} from "../character-system/v1";

const paper="#F7F6F2", ink="#141416", coral="#E77964", gold="#E4AE45";
const chalk="#FFFDF9", pale="#F9E3D9", honey="#F4E8C9", trim="#D9D0C3", softInk="#665B54";
const coralInk="#983C30", faint="#EDE7DD";
const num=(x:number)=>Number(x.toFixed(3));
const p=(point:Point)=>point.map(num).join(" ");
const xy=(x:number,y:number)=>"translate("+num(x)+" "+num(y)+")";
const group=(markup:string,tr="",a=1)=>a<.001?"":'<g transform="'+tr+'" opacity="'+num(a)+'">'+markup+"</g>";
const line=(d:string,stroke=ink,w=2)=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const shape=(d:string,fill:string,stroke=ink,w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const rect=(x:number,y:number,w:number,h:number,r:number,fill:string,stroke="none",sw=2)=>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const dot=(x:number,y:number,r:number,fill=ink,stroke="none",sw=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const ellipse=(x:number,y:number,w:number,h:number,fill:string)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill+'"/>';
const esc=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;");
const label=(text:string,x:number,y:number,size:number,fill=ink,anchor="middle",letter=0)=>
  '<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" text-anchor="'+anchor+'" letter-spacing="'+letter+'">'+esc(text)+"</text>";
const star=(x:number,y:number,r:number,fill=gold)=>group(shape("M0-13Q2-2 12 0Q2 2 0 13Q-2 2-12 0Q-2-2 0-13Z",fill,"none"),xy(x,y)+" scale("+r/13+")");
const boxes = [
  box(-42,-64,84,64),box(-48,-70,96,15),box(-7,-70,14,70),box(-15,-79,30,8)
];
const letters=typeset("MAKE", -209, -102, 418, 103);
const morphs=letters.map((glyph,i)=>morph(glyph.contours,[boxes[i]]));
function folded(t:number){
  return morphs.map((m,i)=>'<path fill="'+[mixColor(ink,coral,t),mixColor(ink,coral,t),mixColor(ink,gold,t),mixColor(ink,gold,t)][i]+
    '" stroke="'+ink+'" stroke-width="'+num(2.3*t)+'" stroke-linejoin="round" fill-rule="evenodd" d="'+svgPath(m(t))+'"/>').join("");
}
function mixColor(from:string,to:string,u:number) {
  return "#"+[1,3,5].map(i=>Math.round(mix(parseInt(from.slice(i,i+2),16),parseInt(to.slice(i,i+2),16),u)).toString(16).padStart(2,"0")).join("");
}
function gift(fill=coral,ribbon=gold,opening=0) {
  const rim=rect(-42,-59,84,59,4,fill,ink,2.7)+rect(-7,-59,14,58,0,ribbon)
    +line("M-7-56V-2M7-56V-2",ink,1.3)+line("M-35-8H-15M15-8H32",ink,1.05);
  const tie=shape("M0-1C-30-2-29-25-17-21Q-6-18 0-1C18-31 33-18 18-8Q11-2 0-1Z",ribbon,ink,2)
    +line("M-16-14L-5-4M13-11L5-4",ink,1.4);
  const pose=lidPose(opening);
  const lid=group(tie+rect(-48,0,96,15,3,fill,ink,2.6)+rect(-7,2,14,11,0,ribbon),xy(pose.x,pose.y)+" rotate("+num(pose.angle)+")");
  const inside=group(shape("M-38-61Q0-69 38-61V-52H-38Z",ink)+
    group(shape("M0 12L-17-4C-31-19-10-26 0-14C10-26 31-19 17-4Z",gold,ink,2),xy(0,-68-39*opening)+" rotate(-9) scale(.75)"),"",opening);
  return rim+inside+lid;
}
function cake(candle:number){
  const flame=shape("M0-11Q10 0 0 5Q-8 2 0-11Z",gold,ink,1.3);
  return rect(-37,-33,74,29,7,pale,ink,2.1)+shape("M-37-24Q-29-16-23-24Q-16-14-8-24Q0-14 8-24Q15-14 23-24Q29-16 37-24V-28Q36-35 28-35H-28Q-36-35-37-28Z",chalk,ink,1.8)
    +rect(-45,-5,90,5,2,ink)+rect(-3,-51,6,16,2,coral,ink,1.6)
    +group(flame,xy(0,-57)+" scale("+candle+")",candle);
}
function icon(i:number,d=ink) {
  const paths=["M-15 9h9l17-18M-14-9h8l17 18M5-9h6v6m-6 6h6v6",
    "M-13-13h26v26h-26zM-8 0l5 6L8-7","M0-14a14 14 0 1 1-.01 0zM0-7v8l6 3",
    "M0 11-12 0c-9-9 5-16 12-7 7-9 21-2 12 7Z"];
  return line(paths[i],d,2.3);
}
const bookmark=shape("M-17-22H17V24L0 13-17 24Z",gold,ink,2.8)+line("M-7-4l5 5 9-10",ink,2.2);
function table(x:number,y:number,w:number,n:number){
  return group(ellipse(w/2,91,w*.53,7,faint)+shape("M13 9h9l-5 80h-9ZM"+(w-23)+" 9h9l5 80h-9Z",chalk,trim,2)
    +rect(1,5,w-2,16,5,n?honey:pale,trim)+rect(0,0,w,9,4,chalk,ink,2.1),xy(x,y));
}
function decor(f:number) {
  const reveal=ease(f,719,744);
  const window=group(rect(0,0,151,148,43,chalk,trim,1.5)
    +dot(99,45,20,honey)+line("M0 97q28-25 54-3 36-32 97 7M75 0V146M0 69H151M-10 148h171",trim,1.4),xy(35,418));
  const entrance=group(shape("M0 280V80Q0 0 77 0T154 80V280Z",faint,trim,2)
    +shape("M12 280V82Q12 13 77 13T142 82V280Z",paper,trim,1.6)
    +rect(120,115,10,88,5,honey)+dot(123,159,3,softInk),xy(922,435));
  const flags=(x:number,y:number)=>{
    const coords=[0,30,60,90,120,150,180,210,240];
    return group(line("M0 0q120 58 240 0",trim,1.8)+coords.slice(1,-1).map((v,i)=>{
      const dy=58*v*(240-v)/(120*240);
      return group(shape("M-10 0H10L0 23Z",i%2?gold:coral,ink,1.2),xy(v,dy)+" rotate("+num((i-3)*-5)+")");
    }).join(""),xy(x,y));
  };
  return line("M-200 715H1470M-200 727H1470",trim,1.7)
    +line("M-30 774h300m37 0h223m91 0h370m62 0h227",faint,2)
    +window+entrance+group(flags(546,436),"",.55+.45*reveal)
    +table(90,657,257,0)+table(634,623,219,1)
    +group(label("SURPRISE!",0,0,17,coralInk,"middle",3),xy(727,422),reveal);
}
type Limb=ReturnType<typeof solveCharacter>["arms"][number];
function limb(l:Limb,flex:number,stroke:number) {
  const a=l.origin,b=l.joint,c=l.end;
  const pull=(u:Point,v:Point):Point=>[mix(u[0],v[0],flex),mix(u[1],v[1],flex)];
  return line("M"+p(a)+"L"+p(pull(b,a))+"Q"+p(b)+" "+p(pull(b,c))+"L"+p(c),ink,stroke);
}
function character(actor:ReturnType<typeof actors>[number],f:number) {
  const {pose,mirror,name,face}=actor;
  const near=1;
  const s=solveCharacter(pose,near);
  const D=rig.geometry, w=D.stroke*pose.scale;
  const tint=name==="organizer"?coral:name==="friend"?gold:chalk;
  const energy=during(f,738,753,768,809);
  const body=s.legs.map(l=>limb(l,.19,w)).join("")+limb(s.arms[0],.24+energy*.25,w)
    +group(shape(D.torso,tint,ink,D.stroke)+line(D.collar,ink,5),xy(...s.pelvis)+" rotate("+num(pose.lean)+") scale("+pose.scale+") translate(0 -210)")
    +limb(s.arms[near],.30+energy*.29,w)+dot(...s.head,D.radius*pose.scale,D.headFill,ink,w)
    +rig.renderFaceSvg(pose,face);
  const details=name==="guest"?group(shape("M-18 1L7-29 24 4Q6 11-18 1Z",gold,ink,2)
      +line("M-8-11l22 2M-2-20l10 2",ink,1.4)+dot(7,-29,4,coral,ink,1.5),xy(s.head[0]-8,s.head[1]-36)+" rotate(-12)"):"";
  return group(ellipse(pose.root[0],floor+2,30,4,faint)+body+details,mirror?"scale(-1 1)":"");
}

export const lessons=[
  {key:"MAKE UP YOUR MIND",lead:"I can't",hit:"make up my mind!",english:"I can't make up my mind!",vi:"Mình không biết chọn quà nào!",meaning:"I cannot decide between the gifts.",start:132,end:251,role:"organizer"},
  {key:"MAKE SURE",lead:"you bring the cake!",hit:"Make sure",english:"Make sure you bring the cake!",vi:"Nhớ mang bánh kem nhé!",meaning:"Ensure the cake is brought to the party.",start:347,end:443,role:"organizer"},
  {key:"MAKE IT",lead:"just in time!",hit:"I made it",english:"I made it just in time!",vi:"Mình đến vừa kịp giờ!",meaning:"I successfully arrived at the party at the last possible moment.",start:592,end:660,role:"friend"},
  {key:"MAKE SOMEONE'S DAY",lead:"You",hit:"made my day!",english:"You made my day!",vi:"Bạn làm mình vui quá!",meaning:"Your surprise made me very happy.",start:757,end:839,role:"guest"}
];

function teaching(i:number,f:number,speakerX:number) {
  const a=lessons[i];
  const amount=during(f,a.start,a.start+9,a.end-10,a.end);
  if(!amount)return "";
  const top=[218,198,187,205][i], headFirst=i===1||i===2;
  const mainSize=[42,52,56,53][i];
  const first=headFirst?a.hit:a.lead, second=headFirst?a.lead:a.hit;
  const mainY=top+(headFirst?57:115);
  const tailX=Math.min(455,Math.max(86,speakerX));
  return group('<g role="img" aria-label="'+a.english+'">'
    +group(dot(0,0,23,i%2?honey:pale,"none")+icon(i),xy(73,top-54))
    +label(a.key,109,top-48,16,coralInk,"start",1.4)
    +rect(71,mainY+9,[390,336,294,398][i],8,4,i%2?gold:coral)
    +label(first,71,top+57,headFirst?mainSize:48,ink,"start")
    +label(second,71,top+115,headFirst?43:mainSize,ink,"start")
    +label(a.vi,72,top+157,22,softInk,"start")
    +line("M"+tailX+" "+(top+183)+"v27",trim,2)+dot(tailX,top+214,3,i%2?gold:coral)
    +"</g>",xy(0,9*(1-amount)),amount);
}
function clockDrawing(f:number) {
  const angle=mix(-40,0,ease(f,468,507));
  return group(dot(0,0,35,chalk,ink,2.5)+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>
    group(line("M0-29v"+(i%3?2:5),softInk,1.4),"rotate("+i*30+")")).join("")
    +line("M0 0l-12-7",ink,2.8)+group(line("M0 0V-24",coralInk,2.5),"rotate("+angle+")")+dot(0,0,2),xy(976,396));
}
function checkSheet(f:number){
  const show=during(f,331,355,430,453);
  const mark=ease(f,at("check"),at("check")+8);
  return group(shape("M-34-52H28L38-39V37Q38 42 32 42H-34Z",chalk,ink,2.2)
    +shape("M28-52v13h10",pale,ink,1.4)
    +rect(-23,-27,16,16,3,honey,ink,1.4)+rect(-23,6,16,16,3,pale,ink,1.4)
    +line("M-20-19l4 4 7-9M1-20h24M1 14h24",softInk,1.8)
    +group(line("M-20 14l4 4 8-11",coralInk,2.5),"",mark),xy(709,536+(1-show)*14)+" rotate(-6)",show);
}
function symbols(f:number,amount:number) {
  const coords=[[164,390],[373,390],[393,585],[146,585]];
  return coords.map(([x,y],i)=>{
    const u=ease(f,45+i*4,69+i*3);
    const fill=i%2?honey:pale;
    return group(dot(0,0,27,fill,ink,1.5)+icon(i),xy(mix(270,x,u),mix(508,y,u))+" scale("+num(.55+.45*u)+")",u*amount);
  }).join("");
}
function hook(f:number,t:number,amount:number,boxX=270,boxY=565) {
  const phase=step(f,0,64);
  const verb=label('≠ JUST "LÀM"',270,654,35,ink,"middle",1.25);
  const strap=label("FOUR USEFUL EXPRESSIONS",270,703,15,coralInk,"middle",3);
  const giftAlpha=ease(t,.83,1);
  return group(group(folded(t),xy(boxX,boxY))+
    group(gift(),xy(boxX,boxY),giftAlpha)+verb+strap+symbols(f,phase), "",amount);
}
function recap(f:number) {
  const a=ease(f,837,864);
  const cta=during(f,892,907,937,946);
  const orbit=during(f,848,868,913,934);
  const center=camera(f).center[0];
  const giftP=giftState(f);
  const cx=mix(giftP.x-center+270,270,a), cy=mix(giftP.y,565,a);
  const labels=["up your mind","sure","it","someone's day"];
  const orbiters=labels.map((v,i)=>{
    const angle=2.1+i*Math.PI*.5+1.38*ease(f,844,927);
    const x=270+154*Math.cos(angle), y=501+121*Math.sin(angle);
    const w=[150,84,61,171][i];
    return group(rect(-w/2,-18,w,36,18,i%2?honey:pale)
      +label(v,0,6,17,ink),xy(Math.max(w/2+31,Math.min(509-w/2,x)),y),orbit);
  }).join("");
  const fold=ease(f,945,956);
  const introFade=ease(f,946,956);
  return group(group(label("FOUR EXPRESSIONS.",270,302,31)+label("ONE STORY.",270,343,39),"",during(f,846,861,893,904))
    +orbiters+group(gift(coral,gold,giftP.open),xy(cx,cy),(1-fold)/Math.max(a,.001))
    +group(folded(1-fold),xy(cx,cy),fold)
    +group(bookmark,xy(270,684-13*ease(f,907,916))+" scale("+(.75+.25*ease(f,907,916))+")",cta)
    +group(label("SAVE THESE MAKE",270,740,31)+label("EXPRESSIONS!",270,783,35,ink), "",cta)
    +group(label('≠ JUST "LÀM"',270,654,35,ink,"middle",1.25)
      +label("FOUR USEFUL EXPRESSIONS",270,703,15,coralInk,"middle",3),"",introFade),
  "",a);
}

export function renderFrame(f:number) {
  const cam=camera(f).center[0];
  const sceneAlpha=during(f,64,103,837,864);
  const giftP=giftState(f);
  const cast=actors(f);
  const friendAlpha=1-during(f,482,505,506,523);
  const guestAlpha=ease(f,658,674);
  const goldBox=group(gift(gold,coral),xy(124,657+2*during(f,120,123,127,133)));
  const cakeP=cakeAnchor(f);
  const celebration=during(f,747,755,796,825);
  const sparks=[[-63,-91,10],[-53,-133,7],[10,-153,10],[57,-145,7],[78,-90,11],[61,-65,6]].map(([dx,dy,r],i)=>
    star(giftP.x+dx*celebration,giftP.y+dy*celebration,r,i%2?coral:gold)).join("");
  let world=decor(f)+clockDrawing(f)+goldBox;
  world+=group(character(cast[0],f),"",ease(f,77,103));
  world+=group(character(cast[1],f),"",friendAlpha);
  world+=group(character(cast[2],f),"",guestAlpha);
  world+=checkSheet(f);
  world+=group(cake(.88+.1*Math.sin(f*.46)),xy(...cakeP),ease(f,505,518));
  world+=group(gift(coral,gold,giftP.open),xy(giftP.x,giftP.y),+(f>=103 && f<=837));
  world+=group(sparks,"",celebration);
  const figureX=[cast[0].pose.root[0],cast[0].pose.root[0],-cast[1].pose.root[0],-cast[2].pose.root[0]];
  const text=lessons.map((_,i)=>teaching(i,f,figureX[i]-cam+270)).join("");
  const firstBoxX=mix(270,giftP.x-cam+270,ease(f,66,103));
  const firstBoxY=mix(565,giftP.y,ease(f,66,103));
  const introText=1-ease(f,68,89);
  const t=ease(f,17,47);
  const opening=f<103?
    group(hook(f,t,introText),"",1)+group(gift(),xy(firstBoxX,firstBoxY),ease(f,68,89)):"";
  const base=rect(0,0,540,960,0,paper);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 960" width="1080" height="1920">'
    +base+group(world,xy(270-cam,0),sceneAlpha)+text+opening+(f>837?recap(f):"")+"</svg>";
}


