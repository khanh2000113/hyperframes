import { AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { draw, defaultSettings, type Settings } from "./motion";

const faces = [600, 900].map(weight => ({
  weight: String(weight), file: "be-vietnam-pro-" + weight + ".ttf",
}));

function Typography(settings: Settings) {
  const frame = useCurrentFrame();
  const surface = useRef<HTMLCanvasElement>(null);
  const portal = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Load bundled Be Vietnam Pro"));
  useEffect(() => {
    Promise.all(faces.map(({ weight, file }) =>
      new FontFace("Transfer Vietnam", "url(" + staticFile(file) + ")", { weight }).load()
    )).then(fonts => {
      fonts.forEach(font => document.fonts.add(font));
      portal.current = document.createElement("canvas");
      portal.current.width = 1080;
      portal.current.height = 1920;
      setReady(true);
    }).catch(cancelRender);
  }, [cancelRender]);

  useLayoutEffect(() => {
    if (!ready || !surface.current || !portal.current) return;
    draw(surface.current, portal.current, frame, settings);
    continueRender(handle);
  }, [ready, frame, settings, continueRender, handle]);

  return <AbsoluteFill style={{ backgroundColor: settings.paper }}>
    <canvas ref={surface} width={1080} height={1920}/>
  </AbsoluteFill>;
}

registerRoot(() => <Composition
  id="TypographyTransfer02" component={Typography} width={1080} height={1920}
  fps={30} durationInFrames={270} defaultProps={defaultSettings}
/>);

