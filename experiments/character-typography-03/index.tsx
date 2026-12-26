import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { glyphContours, glyphPoint, path, step, soft, type Glyph } from "./geometry";
import { stickman, type RigPose } from "./vendor/stickman.mjs";
import {
  actor, bottomGlyphs, camera, cue, fragmentPortal, fragments, FRAMES, FPS, INK,
  obstacle, PAPER, surfaceTrack, upperGlyphs, VIOLET, wSurface,
} from "./world";

function Glyphs({glyphs}: {glyphs:Glyph[]}) {
  return <>{glyphs.map((g,i)=><path key={g.char+i} d={path(glyphContours(g))} fill={g.color} fillRule="evenodd"/>)}</>;
}

function StickmanRig({pose}: {pose:RigPose}) {
  const ref = useRef<SVGGElement>(null);
  const draw = useRef<ReturnType<typeof stickman> | null>(null);
  useLayoutEffect(() => {
    if (ref.current) {
      draw.current ??= stickman(ref.current);
      draw.current(pose);
    }
  }, [pose]);
  return <g ref={ref} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path className="leg-back"/>
    <path className="arm-back"/>
    <path className="spine"/>
    <path className="leg-front"/>
    <path className="arm-front"/>
    <circle className="head" r="34" fill={PAPER}/>
  </g>;
}

function Ground({f}: {f:number}) {
  const vanish = step(f,77,99,soft);
  const ledge = step(f,104,117,soft)*(1-step(f,132,148,soft));
  return <g>
    <path d={`M-1200 864 H${840-548*vanish}`} stroke={INK} strokeWidth={3} opacity={.78*(1-vanish)}/>
    <path d="M-100 873 H140 M160 873 H253" stroke={VIOLET} strokeWidth={2} opacity={.45}/>
    <path d="M296 864 H425" stroke={INK} strokeWidth={3} opacity={.65*ledge}/>
  </g>;
}

function FarWorld({f}: {f:number}) {
  const rule = step(f, 244, 270, soft);
  const all = upperGlyphs(f);
  const underline = step(f, 255, 280, soft);
  // The destination runway is present inside the aperture before the camera crosses.
  return <>
    <rect x={-2000} y={-2000} width={6500} height={5500} fill={PAPER}/>
    <path d={`M${523+308*rule} 909 H${1900-484*rule}`} stroke={VIOLET} strokeWidth={3.5}/>
    <path d="M670 918 H783 M800 918 H816" stroke={INK} strokeWidth={2} opacity={.23*(1-rule)}/>
    <Glyphs glyphs={all}/>
    <Glyphs glyphs={bottomGlyphs(f)}/>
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
  if (f>=cue.stop&&f<cue.stop+11) {
    const a=actor(f), u=step(f,cue.stop,cue.stop+11);
    const pt=a.reach ?? [a.x+65,a.floor-145];
    return <g stroke={VIOLET} strokeWidth={3} opacity={1-u}>
      <path d={`M${pt[0]-14-21*u} ${pt[1]-10-15*u} l-16 -10 m17 36 -16 5`}/>
    </g>;
  }
  if (f>=cue.wLand&&f<cue.wLand+8) {
    const [x,y]=wSurface(f), u=step(f,cue.wLand,cue.wLand+8);
    return <path d={`M${x-9-u*14} ${y-8-u*10} l-10 -6 m${19+29*u} 4 l10 -7`} stroke={VIOLET} strokeWidth={2.6} opacity={1-u}/>;
  }
  if (f>=cue.snap&&f<cue.snap+10) {
    const g=bottomGlyphs(f)[0], [x,y]=glyphPoint(g,.13,.67), u=step(f,cue.snap,cue.snap+10);
    return <path d={`M${x-15-15*u} ${y-4-21*u} l-10 -6 m-2 27 l-9 4`} stroke={VIOLET} strokeWidth={2.8} opacity={1-u}/>;
  }
  return null;
}

function Stage() {
  const f=useCurrentFrame(), cam=camera(f), pose=actor(f);
  const portal = f>=112&&f<cue.portalClear ? fragmentPortal(f) : null;
  return <AbsoluteFill style={{backgroundColor:PAPER}}>
    <svg width="1080" height="1920" viewBox="0 0 720 1280" style={{display:"block",overflow:"hidden"}}>
      <g transform={`translate(360 640) rotate(${cam.roll}) scale(${cam.scale}) translate(${-cam.x} ${-cam.y})`}>
        {f<cue.portalClear && <OldWorld f={f}/>}
        {portal && <>
          <defs><clipPath id="letter-o-counter"><path d={path([portal.contours[1]])}/></clipPath></defs>
          <g clipPath="url(#letter-o-counter)"><FarWorld f={f}/></g>
          <path d={path(portal.contours)} fill={VIOLET} fillRule="evenodd"/>
          <path d={path([portal.contours[1]])} stroke={INK} strokeWidth={2.2*portal.growth}
            fill="none" opacity={.48*portal.growth}/>
        </>}
        {f>=cue.portalClear && <FarWorld f={f}/>}
        <ContactMarks f={f}/>
        <StickmanRig pose={pose}/>
      </g>
    </svg>
  </AbsoluteFill>;
}
registerRoot(() => <Composition id="CharacterTypography03" component={Stage}
  width={1080} height={1920} fps={FPS} durationInFrames={FRAMES}/>);

