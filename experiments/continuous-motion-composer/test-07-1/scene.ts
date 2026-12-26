import {phase,renderCharacterSvg,sampleRootTrack} from "../../character-system/v1";
import {mapContours,transformPoint,type Point} from "../../semantic-motion-system/v1";
import {cameraTrack,createComposer} from "../v1/composer";
import {config} from "./config";
import {clock,at} from "./events";
import {actions,face} from "./character";
import {parcel} from "./objects";
import {outline,tint,typography} from "./direction";

const baseCamera=cameraTrack({
  x:[[0,267],[35,285],[53,300],[80,305],[105,314],[137,366],[172,447],[203,531],[219,571],[246,581],[267,600],[295,595],[332,577],[359,573]],
  y:[[0,460],[36,463],[59,477],[83,482],[113,454],[155,463],[193,486],[219,497],[242,470],[270,469],[294,493],[318,515],[359,531]],
  scale:[[0,1.035],[33,1.08],[54,1.17],[80,1.30],[111,1.265],[138,1.18],[166,1.18],[192,1.22],[219,1.30],[246,1.19],[267,1.19],[294,1.29],[334,1.225],[359,1.225]]
});
const roll=(f:number)=>sampleRootTrack(f,[[0,-1.45],[41,-.6],[80,-2.45],[112,-2.1],[162,0],[210,1.65],[220,1.85],[232,.6],[269,-1.6],[302,.5],[339,0],[359,0]]);
export const composition=createComposer({frames:config.frames,clock,actions,objects:[parcel],face,camera:(f,{root,objects})=>{
  const base=baseCamera(f);
  const follow=phase(f,at("carry"),134)*(1-phase(f,at("lower"),at("ground")));
  const focus=(root[0]+objects[0].position[0]+50)*.5+50;
  return {...base,center:[base.center[0]+(focus-base.center[0])*.24*follow,base.center[1]]};
}});
const {paper,ink,violet,lavender}=config.palette;
function parcelDrawing(f:number) {
  const b=parcel(f),[x,y]=b.position,box=f<at("chair-word");
  const lock=phase(f,at("box-ready")-8,at("box-ready"));
  const reverse=b.phase==="reverse";
  const ready=b.phase==="chair-ready"||b.phase==="occupied";
  const drawing=b.parts.map((part,i)=>{
    if(box) {
      const body=part.id==="body";
      const fill=body?tint(violet,lavender,lock):part.id==="lid"?tint(violet,"#AB8DE7",lock):violet;
      return outline(part.contours,fill,body?violet:"",body?2.9*lock:0);
    }
    if(reverse) {
      const u=b.transformProgress;
      const vectors=part.contours.flat();
      const center:Point=vectors.reduce(([a,v],[u,w])=>[a+u/vectors.length,v+w/vectors.length],[0,0] as Point);
      const rotate=[-16,14,-10,18,-23][i]*Math.sin(Math.PI*u);
      const shape=mapContours(part.contours,p=>transformPoint(p,{origin:center,rotation:rotate}));
      return outline(shape,i<2?tint(lavender,violet,u):violet,i<2?violet:"",i<2?1.8*(1-u):0);
    }
    return outline(part.contours,part.id==="seat"?tint(violet,ink,part.progress??1):violet);
  }).join("");
  const contactShadow=(box&&lock>0)||ready;
  const shadow=contactShadow?`<ellipse cx="${x+55}" cy="690" rx="${50+(config.floor-y)*.18}" ry="3.4" fill="${ink}" opacity="${.15-(config.floor-y)*.0017}"/>`:"";
  const fold=box&&lock>0?`<path d="M${x+77} ${y-64}V${y}m0 -64l17-3" stroke="${violet}" stroke-width="1.55" fill="none" opacity="${.52*lock}"/>`:"";
  return shadow+drawing+fold;
}
function materialFeedback(f:number) {
  const since=f-at("ground"),seat=f-at("seated"),[x,y]=parcel(f).position;
  if(since>=0&&since<10){
    return `<path d="M${x+107+since*2.8} ${y-6}l17 -12 M${x+114+since*1.75} ${y+8}h19 M${x+85+since} ${y+15}l11 6"
      stroke="${violet}" stroke-width="2.5" opacity="${1-since/10}" fill="none" stroke-linecap="round"/>`;
  }
  if(seat>=0&&seat<9) {
    return `<path d="M${x+117+seat*2} 656l11 -3 M${x+107+seat*2} 672l13 4"
      stroke="${violet}" stroke-width="2" opacity="${1-seat/9}" fill="none" stroke-linecap="round"/>`;
  }
  return "";
}
export function renderFrame(f:number) {
  const state=composition.sample(f),c=state.camera,p=state.character;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 540 960">
  <rect width="540" height="960" fill="${paper}"/>
  <g transform="translate(270 480) rotate(${roll(f)}) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})">
    <path d="M-390 690H1160" stroke="${ink}" stroke-width="1.45" opacity=".48"/>
    <path d="M-200 719l398 -15 m41 -1l219 -8 M465 727l124 -18 M675 713l255 -24 M809 749l337 -52"
      stroke="${violet}" stroke-width="1.15" opacity=".19" fill="none"/>
    ${typography(f)}
    ${parcelDrawing(f)}
    <g aria-label="Series 2 character">${renderCharacterSvg(p.pose,p.expression)}</g>
    ${materialFeedback(f)}
  </g></svg>`;
}


