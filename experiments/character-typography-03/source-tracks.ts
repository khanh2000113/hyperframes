import { conveyor, diagonalStack, panelReveal } from "./vendor/reanimate.mjs";

// Bridge the shared Canvas source to SVG world geometry without copying its cue arrays.
export const sourcePoses = (() => {
  let x = 0, angle = 0, box: [number,number,number,number] = [0,0,0,0];
  const noop = () => {};
  const bridge = {
    save: noop, restore: noop, scale: noop, fillText: noop,
    translate: (left: number) => { x = left; },
    rotate: (radians: number) => { angle = radians * 180 / Math.PI; },
    fillRect: (l: number, t: number, w: number, h: number) => { box = [l,t,w,h]; },
    measureText: () => ({actualBoundingBoxLeft:0, actualBoundingBoxRight:100, actualBoundingBoxAscent:100, actualBoundingBoxDescent:0}),
  } as unknown as CanvasRenderingContext2D;
  const settings = {
    alignment: "left", letterSpacing: 0, lineSpacing: 1.12, fontSize: 1000,
    fontFamily: "sans-serif", fontWeight: "900", intensity: 1, stretch: true, ink: "#141416",
  };
  return {
    conveyor(frame: number) {
      conveyor(bridge, frame, {...settings,text:"S"});
      return x;
    },
    rule(frame: number) {
      panelReveal(bridge, frame, {...settings,text:"",mask:false,panelColor:"#6D28D9"});
      return box;
    },
    tilt(frame: number) {
      diagonalStack(bridge, frame, {...settings,text:""});
      return angle;
    },
  };
})();

