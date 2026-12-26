import {mix} from "../character-typography-03/geometry";

export type FaceValues={eyeWidth:number;eyeHeight:number;spread:number;gaze:number;mouthWidth:number;curve:number;opening:number};
export const expressions={
  NEUTRAL:{eyeWidth:3.7,eyeHeight:5.2,spread:16,gaze:4,mouthWidth:10,curve:0,opening:0},
  HAPPY:{eyeWidth:3.8,eyeHeight:4.9,spread:16,gaze:5,mouthWidth:14,curve:9,opening:0},
  SURPRISED:{eyeWidth:4.4,eyeHeight:7.2,spread:16.5,gaze:6,mouthWidth:8,curve:0,opening:8.5},
  FOCUS:{eyeWidth:4.1,eyeHeight:4.0,spread:16,gaze:7,mouthWidth:10,curve:-1.8,opening:0},
  EFFORT:{eyeWidth:4.2,eyeHeight:3.5,spread:15.5,gaze:6,mouthWidth:11,curve:-3.5,opening:1.2},
  EXCITED:{eyeWidth:4.2,eyeHeight:6,spread:16,gaze:5,mouthWidth:16,curve:10,opening:4.5},
  SATISFIED:{eyeWidth:3.9,eyeHeight:4.7,spread:16,gaze:1.5,mouthWidth:13,curve:7.5,opening:0}
} satisfies Record<string,FaceValues>;
export type Expression=keyof typeof expressions;
export function blendExpressions(a:FaceValues,b:FaceValues,u:number):FaceValues {
  return Object.fromEntries(Object.keys(b).map(k=>{
    const name=k as keyof FaceValues;
    return [name,mix(a[name],b[name],u)];
  })) as FaceValues;
}

