import {design,solve,type Pose} from "../character-typography-04/rig";
import type {FaceValues} from "./expressions";

export function Face({pose,values:v}:{pose:Pose;values:FaceValues}) {
  const [x,y]=solve(pose).head;
  const mouthX=v.gaze*.78, mouthY=20, w=v.mouthWidth;
  const mouth="M"+(mouthX-w)+" "+mouthY+" Q"+mouthX+" "+(mouthY+v.curve-v.opening)+" "+(mouthX+w)+" "+mouthY+
    (v.opening>.1?" Q"+mouthX+" "+(mouthY+v.curve+v.opening*1.5)+" "+(mouthX-w)+" "+mouthY+"Z":"");
  return <g transform={"translate("+x+" "+y+") rotate("+(pose.lean+(pose.head??0))+") scale("+pose.scale+")"}>
    <ellipse cx={v.gaze-v.spread} cy={-8} rx={v.eyeWidth} ry={v.eyeHeight} fill={design.ink}/>
    <ellipse cx={v.gaze+v.spread} cy={-8} rx={v.eyeWidth} ry={v.eyeHeight} fill={design.ink}/>
    <path d={mouth} fill={v.opening>.1?design.ink:"none"} stroke={design.ink} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"/>
  </g>;
}

