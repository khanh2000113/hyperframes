import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { path, step, soft } from "../character-typography-03/geometry";
import { graphic, type Pose } from "../character-typography-04/rig";
import {
  actor, bottom, camera, cue, fragmentPortal, fragments, FRAMES, FPS, INK,
  obstacle, outline, PAPER, surfaceTrack, upper, VIOLET, supportW, supportI, type Shape,
} from "./world";

function Glyphs({glyphs}: {glyphs:Shape[]}) {
  return <>{glyphs.map((g,i)=><path key={g.char+i} d={path(outline(g))} fill={g.color} fillRule="evenodd"/>)}</>;
}

function StickmanRig({pose}: {pose:Pose}) {
  return <g dangerouslySetInnerHTML={{__html:graphic(pose)}}/>;
}

function Ground({f}: {f:number}) {
  const vanish = step(f,77,99,soft);
  const ledge = step(f,104,117,soft)*(1-step(f,132,148,soft));
  return <g>
    <path d={`M-1200 864 H${840-548*vanish}`} stroke={INK} strokeWidth={3} opacity={.78*(1-vanish)}/>
    <path d="M-100 873 H140 M160 873 H253" stroke={VIOLET} strokeWidth={2} opacity={.45}/>
    <path d="M277 864 H425" stroke={INK} strokeWidth={3} opacity={.65*ledge}/>
  </g>;
}

function FarWorld({f}: {f:number}) {
  const rule = step(f, 244, 270, soft);
  const all = upper(f);
  const underline = .75*step(f,255,279,soft)+.25*step(f,cue.finalSeat,cue.finalSeat+9,soft);
  // The destination runway is present inside the aperture before the camera crosses.
  return <>
    <rect x={-2000} y={-2000} width={6500} height={5500} fill={PAPER}/>
    <path d={`M${523+308*rule} 909 H${1900-484*rule}`} stroke={VIOLET} strokeWidth={3.5}/>
    <path d="M670 918 H783 M800 918 H816" stroke={INK} strokeWidth={2} opacity={.23*(1-rule)}/>
    <Glyphs glyphs={all}/>
    <Glyphs glyphs={bottom(f)}/>
    <path d={`M969 884 h${451*underline}`} stroke={VIOLET} strokeWidth={7}/>
  </>;
}

function OldWorld({f}: {f:number}) {
  const tilt = step(f, 120, 172, soft);
  const panel = f >= 56 ? surfaceTrack(f) : null;
  const panelBox = panel ? {...panel,y:panel.y+426*tilt} : null;
  const letters = fragments(f).filter((g,i)=> !(i===1&&f>=112) && !(f<74&&i>=4));
  return <>
    <Ground f={f}/>
    {panelBox && <rect {...panelBox} fill={VIOLET}/>}
    {f<=102 && <Glyphs glyphs={obstacle(f)}/>}
    {f>=58 && <Glyphs glyphs={letters.map(g=>({...g,color:INK}))}/>}
    {panelBox && f>=58 && <>
      <defs><clipPath id="moving-inversion"><rect {...panelBox}/></clipPath></defs>
      <g clipPath="url(#moving-inversion)"><Glyphs glyphs={letters.map(g=>({...g,color:PAPER}))}/></g>
    </>}
  </>;
}

function ContactMarks({f}: {f:number}) {
  if (f>=cue.landW&&f<cue.landW+8) {
    const [x,y]=supportW(f), u=step(f,cue.landW,cue.landW+8);
    return <path d={`M${x-9-u*14} ${y-8-u*10} l-10 -6 m${19+29*u} 4 l10 -7`} stroke={VIOLET} strokeWidth={2.6} opacity={1-u}/>;
  }
  if (f>=309&&f<317) {
    const [x,y]=supportI(f,1), u=step(f,309,317);
    return <path d={`M${x+21+10*u} ${y-3-10*u} l10 -7 m-7 18 h13`} stroke={VIOLET} strokeWidth={2.6} opacity={1-u}/>;
  }
  return null;
}

function Stage() {
  const f=useCurrentFrame(), cam=camera(f), pose=actor(f);
  const portal = f>=112&&f<cue.unmask ? fragmentPortal(f) : null;
  const behindLip = portal !== null;
  return <AbsoluteFill style={{backgroundColor:PAPER}}>
    <svg width="1080" height="1920" viewBox="0 0 720 1280" style={{display:"block",overflow:"hidden"}}>
      <g transform={`translate(360 640) rotate(${cam.roll}) scale(${cam.scale}) translate(${-cam.x} ${-cam.y})`}>
        {f<cue.unmask && <OldWorld f={f}/>}
        {portal && <>
          <defs><clipPath id="letter-o-counter"><path d={path([portal.contours[1]])}/></clipPath></defs>
          <g clipPath="url(#letter-o-counter)"><FarWorld f={f}/></g>
          {behindLip&&<StickmanRig pose={pose}/>}
          <path d={path(portal.contours)} fill={VIOLET} fillRule="evenodd"/>
          <path d={path([portal.contours[1]])} stroke={INK} strokeWidth={2.2*portal.growth}
            fill="none" opacity={.48*portal.growth}/>
        </>}
        {f>=cue.unmask && <FarWorld f={f}/>}
        <ContactMarks f={f}/>
        {!behindLip&&<StickmanRig pose={pose}/>}
      </g>
    </svg>
  </AbsoluteFill>;
}
registerRoot(() => <Composition id="CharacterTypography041" component={Stage}
  width={1080} height={1920} fps={FPS} durationInFrames={FRAMES}/>);


