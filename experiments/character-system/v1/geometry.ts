import {design,lengths,solve,graphic,type Pose} from "../../character-typography-04/rig";
import type {Point} from "../../character-typography-03/geometry";

export type {Point,Pose};
export type Pair=[Point,Point];
export type LimbIndex=0|1;
export type FrameSampler<T>=(frame:number)=>T;
export {solve,graphic as renderRigSvg};

function immutable<T>(value:T):Readonly<T> {
  if(typeof value==="object"&&value!==null) {
    for(const child of Object.values(value)) immutable(child);
    Object.freeze(value);
  }
  return value;
}
export const geometry=immutable(structuredClone(design));
export const boneLengths=immutable(structuredClone(lengths));
export const identity=Object.freeze({
  version:"1.0.0",
  visualBaseline:"TEST 05.1",
  rigSha256:"f75585a75e56a30cc5dde68a5359f15198190fc181f4e23226e3c8897721d2b3",
  facePresetSha256:"edcb1514a7a5f76aa1aab6f0ca8680a5bba27aad20b5a84ddbd81cc15a9fb074",
  neutralHeightLocal:367,
  background:"#F7F6F2",
  accent:"#6D28D9"
});

