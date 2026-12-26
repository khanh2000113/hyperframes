import {AbsoluteFill,Composition,registerRoot} from "remotion";
import {renderCharacterSvg,presets,geometry,identity,type Point,type Pose} from "../index";
import {actor,bar,pedal,handle,seat,stairAnchor,DECK,FLOOR,RADIUS,AXLE_Y,REAR_X,FRONT_X,bikeTravel} from "../../../typography-object-morphing-05-1/world";

type Panel={title:string;detail:string;frame:number;expression:keyof typeof presets|"faceless";kind:"floor"|"door"|"stairs"|"bike"};
const panels:Panel[]=[
  {title:"Historical faceless",detail:"Same body geometry",frame:349,expression:"faceless",kind:"floor"},
  {title:"Neutral run",detail:"Approach · F010",frame:10,expression:"NEUTRAL",kind:"floor"},
  {title:"Surprised",detail:"Obstacle reaction · F031",frame:31,expression:"SURPRISED",kind:"floor"},
  {title:"Effort",detail:"Shared handle · F086",frame:86,expression:"EFFORT",kind:"door"},
  {title:"Focus",detail:"Tread plant · F162",frame:162,expression:"FOCUS",kind:"stairs"},
  {title:"Excited",detail:"Bike assembled · F253",frame:253,expression:"EXCITED",kind:"floor"},
  {title:"Happy",detail:"Grip, seat and pedals · F282",frame:282,expression:"HAPPY",kind:"bike"},
  {title:"Satisfied",detail:"Recovery stance · F349",frame:349,expression:"SATISFIED",kind:"floor"}
];
const paper=identity.background,ink=geometry.ink,accent=identity.accent;
const mark=([x,y]:Point)=> <circle key={x+":"+y} cx={x} cy={y} r="3" fill={paper} stroke={accent} strokeWidth="1.5"/>;
function Guide({panel,p}:{panel:Panel;p:Pose}) {
  const f=panel.frame,x=p.root[0],floorY=f<127?FLOOR:DECK;
  if(panel.kind==="door") {
    const [hx,hy]=handle(f);
    return <g><path d={`M${x-85} ${FLOOR}h196 M${hx-5} ${hy}h21`} stroke={accent} strokeWidth="2.5"/>{mark([hx,hy])}</g>;
  }
  if(panel.kind==="stairs") {
    return <g>{[0,1,2,3].map(i=>{
      const [tx,ty]=stairAnchor(i);
      const y=ty+geometry.stroke*p.scale/2;
      return <path key={i} d={`M${tx-13} ${y}h46v28h-46Z`} fill={i%2?"#D9C4F5":"#E8DDF9"}/>;
    })}</g>;
  }
  if(panel.kind==="bike") {
    const d=bikeTravel(f),s=seat(f),hub:[number,number]=[1237+d,456];
    const tail=REAR_X+d,front=FRONT_X+d,b=bar(f,1);
    return <g stroke={accent} strokeWidth="2" fill="none" opacity=".75">
      <circle cx={tail} cy={AXLE_Y} r={RADIUS}/><circle cx={front} cy={AXLE_Y} r={RADIUS}/>
      <path d={`M${tail} ${AXLE_Y}L${s.join(" ")} ${hub.join(" ")} ${tail} ${AXLE_Y} M${front} ${AXLE_Y}L${b.join(" ")} M${s.join(" ")}L${b.join(" ")}`}/>
    </g>;
  }
  return <path d={`M${x-85} ${floorY}h178`} stroke={accent} strokeWidth="1.5" opacity=".5"/>;
}
function Sheet() {
  return <AbsoluteFill>
    <svg viewBox="0 0 1240 722" width="100%" height="100%" fontFamily="Arial,sans-serif">
      <rect width="1240" height="722" fill={paper}/>
      <text x="32" y="48" fontSize="32" fontWeight="700" fill={ink}>Character System V1.0</text>
      <text x="34" y="76" fontSize="17" fill={accent}>Series 2 · TEST 05.1 rig and pose inputs · Uniform scale 0.5015</text>
      {panels.map((panel,i)=>{
        const p=actor(panel.frame);
        const x=32+i%4*299,y=106+Math.floor(i/4)*296;
        const face=panel.expression==="faceless"?"faceless":presets[panel.expression];
        const floorGuide=panel.kind==="bike"?DECK:panel.kind==="stairs"?stairAnchor(2)[1]+2:p.root[1];
        const center=panel.kind==="bike"?p.root[0]+37:p.root[0]+11;
        const t=`translate(135 226) scale(${panel.kind==="bike"?.82:1}) translate(${-center} ${-floorGuide})`;
        return <g key={panel.title} transform={`translate(${x} ${y})`}>
          <rect x="0" y="0" width="280" height="273" rx="6" fill="#FFFFFF" stroke="#DDDBE2"/>
          <text x="16" y="25" fontSize="17" fontWeight="700" fill={ink}>{panel.title}</text>
          <text x="16" y="48" fontSize="13" fill={accent}>{panel.detail}</text>
          <svg x="8" y="54" width="264" height="206" viewBox="0 30 264 224">
            <g transform={t} aria-label={"Pose at "+panel.frame}>
              <Guide panel={panel} p={p}/>
              <g dangerouslySetInnerHTML={{__html:renderCharacterSvg(p,face)}}/>
              {panel.kind==="bike"&&([bar(panel.frame,0),bar(panel.frame,1),pedal(panel.frame,0),pedal(panel.frame,1),seat(panel.frame)]).map(mark)}
              {panel.kind==="door"&&mark(handle(panel.frame))}
              {panel.kind==="stairs"&&mark(stairAnchor(2))}
            </g>
          </svg>
        </g>;
      })}
    </svg>
  </AbsoluteFill>;
}
function App(){return <Composition id="CharacterSystemV1Sheet" component={Sheet} durationInFrames={1} fps={30} width={1240} height={722}/>;}
registerRoot(App);

