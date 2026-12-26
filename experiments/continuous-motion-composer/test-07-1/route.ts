import {phase,sampleRootTrack as track,type Point} from "../../character-system/v1";
import {at} from "./events";
import {config} from "./config";

export const rootX=(f:number)=>track(f,[[0,55],[10,83],[19,120],[28,158],[37,192],[47,210],[65,220],[80,220],
  [101,220],[111,231],[120,253],[132,289],[144,329],[156,370],[168,411],[180,450],[192,477],[203,490],
  [220,490],[234,490],[244,500],[252,520],[265,543],[278,570],[291,596],[304,620],[315,621],[339,594],[359,594]]);
export const finalBoxX=532;
export const seatTop=654;
export const seatAnchor:Point=[594,seatTop];
export function boxOrigin(f:number):Point {
  const held=phase(f,at("lift"),at("carry"))*(1-phase(f,at("lower"),at("ground")));
  const x=f<at("lift")?config.box.startX:
    f>=at("ground")?finalBoxX:rootX(f)+42-10*held;
  const beat=phase(f,at("carry"),124)*(1-phase(f,at("lower")-7,at("lower")));
  const rise=63*held+2.3*beat*Math.sin((f-at("carry"))*Math.PI/12);
  return [x,config.floor-rise];
}
export function freeLean(f:number) {
  return track(f,[[0,13],[23,17],[37,3],[55,4],[65,10],[77,34],[86,36],[109,24],
    [168,25],[184,24],[207,32],[219,35],[227,30],[244,7],[280,7],[305,1],[315,1],[328,14],[339,-3],[359,-3]]);
}
export function preferredPelvis(f:number) {
  return track(f,[[0,630],[21,631],[28,630],[37,639],[53,635],[65,638],[77,662],[86,664],
    [108,633],[124,632],[177,633],[192,639],[213,654],[219,662],[227,662],[243,637],[266,630],[306,631],[315,630],[339,seatTop-3],[359,seatTop-3]]);
}

