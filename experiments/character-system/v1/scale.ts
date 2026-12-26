import baseline from "../../typography-object-morphing-05-1/character_scale.json";
import {geometry} from "./geometry";

export interface CharacterScale {readonly factor:number;readonly soleRadius:number}
export function createScale(factor=baseline.scale):CharacterScale {
  if(!Number.isFinite(factor)||factor<=0) throw new RangeError("Scale must be finite and positive");
  return Object.freeze({factor,soleRadius:geometry.stroke*factor/2});
}
export const defaultScale=createScale();
export const scaleProvenance=Object.freeze({
  test05:baseline.baselineScale,
  ratio:baseline.uniformFactor,
  test051:baseline.scale
});
