import * as rig from "../../character-system/v1";
import type {LimbIndex, Pair, Point} from "../../character-system/v1";

export const armRatio = .88;
export const distance = rig.distance;
export const armLengths = rig.boneLengths.arms.map(bones=>bones.map(length=>length*armRatio));

/** Use the shared two-bone solve at a smaller virtual scale and reattach at the canonical shoulders. */
export function solveCharacter(pose:rig.Pose, lowElbow:LimbIndex) {
  const full=rig.solve(pose);
  const shoulders=full.arms.map(limb=>limb.origin);
  const offsets=shoulders.map(([x,y]):Point=>[
    (x-full.pelvis[0])*(1-armRatio),(y-full.pelvis[1])*(1-armRatio)
  ]);
  const targets=pose.hands??full.arms.map(limb=>limb.end);
  const virtualTarget=(i:LimbIndex):Point=>{
    const [x,y]=targets[i], [dx,dy]=offsets[i];
    const relativeY=i===lowElbow?2*shoulders[i][1]-y:y;
    return [x-dx,relativeY-dy];
  };
  const hands:Pair=[virtualTarget(0),virtualTarget(1)];
  const virtual=rig.solve({...pose,hands,scale:pose.scale*armRatio,
    root:[pose.root[0],pose.root[1]-(108-pose.crouch)*pose.scale*(1-armRatio)]});
  const restore=([x,y]:Point,i:number):Point=>{
    const [dx,dy]=offsets[i];
    return [x+dx,i===lowElbow?2*shoulders[i][1]-y-dy:y+dy];
  };
  const arms=virtual.arms.map((limb,i)=>({
    origin:shoulders[i],joint:restore(limb.joint,i),end:restore(limb.end,i)
  }));
  return {...full,arms};
}

