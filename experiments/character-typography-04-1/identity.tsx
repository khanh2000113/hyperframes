import { AbsoluteFill,Composition,registerRoot } from "remotion";
import {design,graphic,lengths,type Pose} from "../character-typography-04/rig";
import {stickman} from "../character-typography-03/vendor/stickman.mjs";

const paper="#F7F6F2", ink="#141416", violet="#6D28D9";
const neutral:Pose={root:[0,318],scale:1,lean:0,crouch:0};
const poses:Pose[]=[
  neutral,
  {root:[0,318],scale:1,lean:14,crouch:20,hands:[[-72,185],[113,137]],feet:[[-48,318],[54,277]],footTilt:[0,-10],head:-5},
  {root:[0,318],scale:1,lean:16,crouch:32,hands:[[105,165],[125,199]],feet:[[-61,318],[45,318]],head:-8},
  {root:[0,293],scale:1,lean:11,crouch:18,hands:[[-85,148],[112,94]],feet:[[-67,260],[55,273]],footTilt:[-4,12],head:-4},
  {root:[0,318],scale:1,lean:-12,crouch:24,hands:[[63,163],[118,177]],feet:[[-55,318],[53,318]],head:6},
];
const source=`<g fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
<path d="M-11 210 L-38 269 L-70 318 H-43 M14 210 L40 274 L67 318 H87"/>
<path d="M-48 115 Q-80 145 -91 197 M43 115 Q82 150 100 196"/>
<path d="${design.torso}" fill="${design.originalShirt}"/><path d="${design.collar}" stroke-width="5"/>
<circle cy="13" r="62" fill="#FFFFFF"/><path d="M-47 -25 Q-31 -55 -6 -51 M-4 34 Q15 51 34 32" stroke-width="5"/>
<ellipse cx="-13" cy="10" rx="5" ry="7" fill="${ink}" stroke="none"/><ellipse cx="23" cy="10" rx="5" ry="7" fill="${ink}" stroke="none"/></g>`;
const previous = (() => {
  const parts=["leg-back","arm-back","spine","leg-front","arm-front","head"].map(name=>{
    const attrs: Record<string,string> = {};
    return {name,attrs,getAttribute:()=>name,setAttribute:(k:string,v:string)=>{attrs[k]=v;}};
  });
  const group:Record<string,string>={};
  stickman({children:parts,setAttribute:(k:string,v:string)=>{group[k]=v;}} as unknown as SVGGElement)({x:0,floor:318,scale:1});
  const paths=parts.slice(0,-1).map(p=>`<path d="${p.attrs.d}"/>`).join("");
  const head=parts.at(-1)!.attrs;
  return `<g transform="${group.transform}" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${paths}<circle cx="${head.cx}" cy="${head.cy}" r="34" fill="${paper}"/></g>`;
})();

const cells=[
  ["A","Series 2 production source",source,"Core Verb GET · original neutral vector"],
  ["B","Adapted neutral",graphic(poses[0]),"Exact source body paths and joint anchors"],
  ["C","Running",graphic({...poses[1],profile:true}),"Stance and swing use separate foot targets"],
  ["D","Bracing",graphic({...poses[2],profile:true}),"Shared contact · lowered pelvis"],
  ["E","Jumping",graphic({...poses[3],profile:true}),"Same head, shell, stroke and segment lengths"],
  ["F","Pulling",graphic({...poses[4],profile:true}),"Backward torso lean · grounded feet"],
  ["G","Test 03 comparison",`<g transform="translate(0 318) scale(${367/258}) translate(0 -318)">${previous}</g>`,"Baseline neutral silhouette, equal body height"],
];
function Sheet(){
  return <AbsoluteFill style={{backgroundColor:paper}}>
    <svg width={1920} height={1330} viewBox="0 0 1920 1330" fontFamily="Segoe UI, Arial, sans-serif" fill={ink}>
      <rect width={1920} height={12} fill={violet}/>
      <text x={72} y={81} fontSize={49} fontWeight="700">Test 04.1 character identity</text>
      <text x={74} y={124} fontSize={24}>Series 2 Core Verb GET · production geometry and articulated poses</text>
      {cells.map(([id,title,svg,caption],i)=>{
        const x=72+(i%4)*453, y=168+Math.floor(i/4)*503;
        return <g key={id} transform={`translate(${x} ${y})`}>
          <rect width={417} height={468} rx={8} fill="#FFFFFF" stroke="#DFDBD6"/>
          <text x={20} y={42} fontSize={23} fontWeight="700" fill={violet}>{id}</text>
          <text x={58} y={42} fontSize={23} fontWeight="700">{title}</text>
          <path d="M53 378 H365" stroke="#D0CBC6" strokeWidth={1.5}/>
          <g transform="translate(208 114) scale(.83)" dangerouslySetInnerHTML={{__html:svg}}/>
          <text x={20} y={434} fontSize={17}>{caption}</text>
        </g>;
      })}
      <g transform="translate(1431 671)">
        <rect width={417} height={468} rx={8} fill={ink}/>
        <text x={24} y={45} fontSize={25} fontWeight="700" fill="#FFFFFF">Geometry checks</text>
        {["Production → adapted / design units","Head diameter     124 → 124","Head & torso outline     8 → 8","Torso path and joint anchors     exact","Neutral hip to ankle drop     108 → 108",
          `Leg segments     ${lengths.legs[0].map(x=>x.toFixed(1)).join(" / ")} (left)`,
          `                       ${lengths.legs[1].map(x=>x.toFixed(1)).join(" / ")} (right)`,
          "Face treatment     blank white head","Shirt treatment     original shape, violet tint"].map((line,i)=>
          <text key={line} x={24} y={88+i*39} fontSize={18} fill="#FFFFFF">{line}</text>)}
      </g>
      <text x={74} y={1194} fontSize={18}>Source A · C:\Github\hyperframes\examples\core-verb-get\src\Art.tsx · Person · 54b37fedd</text>
      <text x={74} y={1230} fontSize={18}>Lineage · origin/survival-english-shotcraft · examples/survival-english-shotcraft/src/Art.tsx · b7649b87d</text>
      <text x={74} y={1266} fontSize={18}>Baseline G · C:\Github\hyperframes\experiments\character-typography-03\vendor\stickman.mjs · normalized to the same height</text>
    </svg>
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="Identity04" component={Sheet} fps={30} durationInFrames={1} width={1920} height={1330}/>);


