import {phase,sampleRootTrack as track,type Point} from "../../character-system/v1";
import {at} from "./events";
import {config} from "./config";

export const rootX=(f:number)=>track(f,[[0,55],[10,83],[19,120],[28,158],[37,192],[47,210],[65,220],[80,220],
  [101,220],[111,231],[120,253],[132,289],[144,329],[156,370],[168,411],[180,450],[192,477],[203,490],
  [220,490],[234,490],[244,500],[252,520],[265,543],[278,570],[291,596],[304,614],[315,613],[338,594],[359,594]]);
export const finalBoxX=532;
export const seatTop=654;
export const seatAnchor:Point=[594,seatTop];
export function boxOrigin(f:number):Point {
  const held=phase(f,at("lift"),at("carry"))*(1-phase(f,at("lower"),at("ground")));
  const x=f<at("lift")?config.box.startX:
    f>=at("ground")?finalBoxX:rootX(f)+42-10*held;
  const rise=59*held;
  return [x,config.floor-rise];
}
export function freeLean(f:number) {
  return track(f,[[0,10],[25,15],[37,5],[55,7],[65,12],[77,32],[86,34],[109,23],
    [168,24],[184,25],[211,33],[226,31],[245,9],[280,9],[305,3],[315,3],[331,9],[338,2],[359,2]]);
}
export function preferredPelvis(f:number) {
  return track(f,[[0,635],[28,636],[37,642],[56,640],[65,641],[77,661],[87,662],
    [109,638],[180,638],[196,644],[220,661],[226,661],[239,642],[265,636],[315,636],[338,seatTop-3],[359,seatTop-3]]);
}

