import {renderRigSvg,type Pose} from "./geometry";
import {presets,renderFaceSvg,type FaceValues} from "./expressions";

/** SVG group contents. Omit face values for Neutral, or explicitly request the historical faceless variant. */
export function renderCharacterSvg(pose:Pose,face:Readonly<FaceValues>|"faceless"=presets.NEUTRAL):string {
  return renderRigSvg(pose)+(face==="faceless"?"":renderFaceSvg(pose,face));
}

