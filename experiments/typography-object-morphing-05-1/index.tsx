import {AbsoluteFill,Composition,registerRoot,useCurrentFrame} from "remotion";
import {graphic} from "../character-typography-04/rig";
import {Face} from "./face";
import {expressionAt} from "./expression_track";
import {mix,pointMix,type Point,type Contours} from "../character-typography-03/geometry";
import {box,circle,clip,color,INK,LAVENDER,morph,PAPER,phase,shape,tube,typeset,VIOLET} from "../typography-object-morphing-05/geometry";
import {
  actor,SOLE,BARS,bikeTravel,bikeWord,camera,CRANK,DECK,doorProject,doorTouch,doorWord,DOOR_TOP,
  e,finalLine,FLOOR,FRONT_X,handle,HANDLE_Y,HINGE,pedal,RADIUS,REAR_X,SEAT,
  stairAnchor,stairEnd,stairStart,STAIR_X,stairWord,TREAD,AXLE_Y,wheelRotation,pressDoor,bikeTouch
} from "./world";

const left=HINGE-159;
const frame=morph(doorWord[0].contours,[box(left,DOOR_TOP,171,FLOOR-DOOR_TOP),box(left+12,DOOR_TOP+12,146,FLOOR-DOOR_TOP-12)]);
const panel=morph(doorWord[1].contours,[box(left+12,DOOR_TOP+12,146,FLOOR-DOOR_TOP-12),box(left+27,DOOR_TOP+29,116,FLOOR-DOOR_TOP-46)]);
const hingeShapes=[0,1].map(i=>morph(doorWord[2].contours.map(c=>clip(c,1,554,i===0)).filter(c=>c.length>=3),
  [box(HINGE-7,DOOR_TOP+52+i*136,14,25)], [HINGE,DOOR_TOP+63+i*136]));
const grip=morph(doorWord[3].contours,[tube([[353,HANDLE_Y],[373,HANDLE_Y],[373,HANDLE_Y+7]],8)], [373,HANDLE_Y]);
const stairParts=stairWord.slice(0,6).map((g,i)=>{
  const [,y]=stairAnchor(i);
  return morph(g.contours,[box(STAIR_X+i*TREAD,y+SOLE,TREAD+(i===5?0:1),38)],[STAIR_X+(i+.5)*TREAD,y+37]);
});

const wheelSources=[true,false].map(top=>bikeWord[0].contours.map(c=>clip(c,1,346,top)).filter(c=>c.length>=3));
const wheelRings=[REAR_X,FRONT_X].map(x=>[circle([x,AXLE_Y],RADIUS),circle([x,AXLE_Y],RADIUS-6)]);
const wheels=wheelSources.map((c,i)=>morph(c,wheelRings[i]));
const backFrame=morph(bikeWord[2].contours,[
  [[REAR_X-5,AXLE_Y-1],[SEAT[0]-2,427],[SEAT[0]+7,428],[CRANK[0]+5,458],[CRANK[0]+2,462],[REAR_X-5,AXLE_Y+4]],
  [[REAR_X+13,AXLE_Y-6],[SEAT[0]+2,437],[CRANK[0]-6,455]]
],[SEAT[0],430]);
const stemSplit=1305;
const frontFrame=morph(bikeWord[3].contours.map(c=>clip(c,0,stemSplit,false)).filter(c=>c.length>=3),[
  [[SEAT[0]-2,426],[1294,407],[1301,411],[CRANK[0]+4,462],[CRANK[0]-5,461]],
  [[SEAT[0]+10,433],[1283,417],[CRANK[0]+1,448]]
],[SEAT[0],430]);
const fork=morph(bikeWord[3].contours.map(c=>clip(c,0,stemSplit,true)).filter(c=>c.length>=3),
  [tube([BARS[0],BARS[1],[1281,388],[1295,412],[FRONT_X,AXLE_Y]],7)]);
const post=morph(bikeWord[1].contours,[tube([[SEAT[0]-7,SEAT[1]],SEAT,[1225,440]],8)]);
const lastO=finalLine[7];
const reverse=morph(wheelRings[1],lastO.contours);

function Shape({c,fill=VIOLET,opacity=1}:{c:Contours;fill?:string;opacity?:number}) {
  return <path d={shape(c)} fill={fill} fillRule="evenodd" opacity={opacity}/>;
}
function Word({text,x,y,w,h,fill=INK,opacity=1}:{text:string;x:number;y:number;w:number;h:number;fill?:string;opacity?:number}) {
  return <g aria-label={text}>{typeset(text,x,y,w,h).map((glyph,i)=><Shape key={i} c={glyph.contours} fill={fill} opacity={opacity}/>)}</g>;
}
function Dust({at,f,start}:{at:Point;f:number;start:number}) {
  const u=phase(f,start,start+8);
  if(f<start||u>=1) return null;
  const [x,y]=at;
  return <path d={`M${x-7-5*u} ${y-5-6*u} l-7 -5 M${x+9+6*u} ${y-6-9*u} l4 -7`}
    fill="none" stroke={VIOLET} strokeWidth="2" strokeLinecap="round" opacity={1-u}/>;
}
function Door({f,foreground=false}:{f:number;foreground?:boolean}) {
  const first=phase(f,e.doorDeform,e.doorAssemble-5);
  const second=phase(f,e.doorDeform+3,e.doorAssemble-2);
  const third=phase(f,e.doorDeform+6,e.doorAssemble);
  const fourth=phase(f,e.doorDeform+8,e.doorAssemble);
  const project=(c:Contours)=>c.map(p=>p.map(q=>doorProject(q,f)));
  if(foreground) {
    return f>=e.passage&&f<=123?<Shape c={[box(HINGE,DOOR_TOP,12,FLOOR-DOOR_TOP)]}/>:null;
  }
  const cavity=phase(f,56,64);
  const d=frame(first);
  // Contact bends the original left outline before it separates into the frame.
  d.forEach(c=>c.forEach(p=>{p[0]+=pressDoor(p,f);}));
  return <>
    <Word text="OPEN THE" x={235} y={421-65*first} w={274} h={49} opacity={1-phase(f,95,119)}/>
    <Shape c={doorWord[4].contours} opacity={1-fourth}/>
    {cavity>0&&<Shape c={[box(left+11,DOOR_TOP+12,147,FLOOR-DOOR_TOP-12)]} fill="#E8DDF9" opacity={cavity*.52}/>}
    <Shape c={d}/>
    {cavity>0&&<Shape c={project([box(left+13,DOOR_TOP+14,144,FLOOR-DOOR_TOP-15)])} fill="#F0E9FC" opacity={cavity}/>}
    <Shape c={project(panel(second,[0,0],12))} fill={color(VIOLET,INK,second)}/>
    {hingeShapes.map((piece,i)=><Shape key={i} c={piece(third,[0,0],i===0?27:-13)} fill={color(VIOLET,INK,third)}/>)}
    <Shape c={project(grip(fourth,[0,0],17))}/>
    <Dust at={doorTouch(f)} f={f} start={e.glyphTouch}/>
  </>;
}
function Stairs({f}:{f:number}) {
  return <>
    <Word text="CLIMB THE" x={705} y={401-67*phase(f,e.stairsDeform,178)} w={282} h={46} opacity={1-phase(f,194,219)}/>
    <Shape c={stairWord[6].contours} opacity={1-phase(f,e.stairsDeform,e.stair1)}/>
    {stairParts.map((part,i)=>{
      const p=phase(f,stairStart(i),stairEnd(i));
      const [x,y]=stairAnchor(i);
      return <g key={i}>
        <Shape c={part(p,[0,0],17+i*2)} fill={color(VIOLET,i%2?"#7838DF":VIOLET,p)}/>
        {p===1&&<path d={`M${STAIR_X+i*TREAD} ${y+3.8}h${TREAD-3}`} stroke={PAPER} strokeWidth="1.5" opacity=".55"/>}
        <Dust at={[x+3,y]} f={f} start={e.stair1+i*11}/>
      </g>;
    })}
  </>;
}
function Bike({f}:{f:number}) {
  const first=phase(f,e.bikeDeform,e.wheelSeat);
  const second=phase(f,e.bikeDeform+3,e.bikeAssemble);
  const third=phase(f,e.bikeDeform+6,e.bikeAssemble);
  const adorn=phase(f,e.wheelSeat-2,e.bikeAssemble);
  const displacement=bikeTravel(f);
  const spin=wheelRotation(f)*180/Math.PI;
  const residue=1-.96*phase(f,e.wheelRelease+2,e.letterSeat+7);
  const peel=phase(f,e.wheelRelease,e.letterSeat);
  const wheelMorph=reverse(peel,[displacement*(1-peel),0],49);
  return <>
    <Word text="RIDE A" x={1101} y={247} w={246} h={40} opacity={1-phase(f,281,309)}/>
    {f<e.wheelRelease?<Shape c={wheels[1](first,[displacement,0],25)} fill={color(VIOLET,INK,first)}/>:
      <Shape c={wheelMorph} fill={color(INK,VIOLET,peel)}/>}
    <Dust at={bikeTouch} f={f} start={e.bikeTouch}/>
    <g transform={`translate(${displacement} 0) translate(${REAR_X} ${DECK}) scale(${residue}) translate(${-REAR_X} ${-DECK})`}>
      <Shape c={bikeWord[4].contours} opacity={1-second}/>
      <Shape c={wheels[0](first,[0,0],-10)} fill={color(VIOLET,INK,first)}/>
      {[REAR_X,FRONT_X].map((x,i)=><g key={x} opacity={adorn*(i===0?1:1-phase(f,e.wheelRelease,e.wheelRelease+6))}
        transform={`rotate(${spin} ${x} ${AXLE_Y})`}>
        <path d={`M${x-35} ${AXLE_Y}h70 M${x} ${AXLE_Y-35}v70 M${x-25} ${AXLE_Y-25}l50 50 M${x+25} ${AXLE_Y-25}l-50 50`}
          stroke={VIOLET} strokeWidth="1.55" opacity=".48"/>
        <circle cx={x} cy={AXLE_Y} r="5" fill={INK}/>
        <circle cx={x+35} cy={AXLE_Y} r="2" fill={VIOLET}/>
      </g>)}
      <Shape c={post(second,[0,0],19)}/>
      <Shape c={backFrame(second,[0,0],16)}/>
      <Shape c={frontFrame(third,[0,0],22)}/>
      <Shape c={fork(third,[0,0],39)}/>
      <g opacity={adorn} stroke={INK} fill={PAPER} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${SEAT[0]-11} ${SEAT[1]}h21 M${BARS[0][0]-4} ${BARS[0][1]}l15 4`} strokeWidth="5"/>
        <path d={`M${REAR_X} ${AXLE_Y+3}L${CRANK[0]} ${CRANK[1]+5}`} strokeWidth="1.5" opacity=".65"/>
        <circle cx={CRANK[0]} cy={CRANK[1]} r="6" strokeWidth="2.5"/>
        {[0,1].map(i=>{
          const [x,y]=pedal(f,i);
          return <path key={i} d={`M${CRANK[0]} ${CRANK[1]}L${x-displacement} ${y}m-6 0h12`} fill="none" strokeWidth="2.4"/>;
        })}
      </g>
    </g>
  </>;
}
function Closing({f}:{f:number}) {
  const slide=1-phase(f,e.wheelRelease,e.letterSeat+1);
  const upper=phase(f,e.wheelRelease+1,e.letterSeat-1);
  const lower=phase(f,e.wheelRelease+4,e.letterSeat+4);
  if(f<e.wheelRelease) return null;
  return <>
    <Word text="DON'T JUST" x={1505+18*slide} y={111} w={416} h={49} opacity={upper}/>
    <g opacity={upper}>{finalLine.map((g,i)=>{
      if(g===lastO) return null;
      return <Shape key={i} c={g.contours.map(c=>c.map(([x,y])=>[x+slide*(i<7?-13:13),y]))} fill={INK}/>;
    })}</g>
    <Word text="USE THEM." x={1505} y={240+16*(1-lower)} w={416} h={55} fill={VIOLET} opacity={lower}/>
  </>;
}
export function Frame({f}:{f:number}) {
  const c=camera(f);
  const p=actor(f);
  const transform="translate(270 480) scale("+c.scale+") translate("+(-c.x)+" "+(-c.y)+")";
  return <svg viewBox="0 0 540 960" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{display:"block",background:PAPER}}>
    <rect width="540" height="960" fill={PAPER}/>
    <g transform={transform}>
      <path d={`M-420 ${FLOOR}H${STAIR_X+1} M985 ${DECK}H2220`} fill="none" stroke={INK} strokeWidth="1.8"/>
      <path d={`M-420 ${FLOOR+11}h153 M-247 ${FLOOR+11}H143 M1065 ${DECK+10}h107 M1185 ${DECK+10}H1456`} fill="none" stroke={VIOLET} strokeWidth="1.1" opacity=".32"/>
      <Door f={f}/>
      <Stairs f={f}/>
      <Bike f={f}/>
      <Closing f={f}/>
      <g aria-label="Series 2 character"><g dangerouslySetInnerHTML={{__html:graphic(p)}}/><Face pose={p} values={expressionAt(f)}/></g>
      {f<130&&<Door f={f} foreground/>}
    </g>
  </svg>;
}
function Film(){return <AbsoluteFill><Frame f={useCurrentFrame()}/></AbsoluteFill>;}
function Root(){return <Composition id="TypographyObjects051" component={Film} fps={30} width={1080} height={1920} durationInFrames={360}/>;}
registerRoot(Root);

