import type { Point } from "../geometry";
export type RigPose = { x:number; floor:number; scale?:number; lean?:number; squat?:number; stride?:number; phase?:number; reach?:Point; backReach?:Point; legs?:[Point,Point]; mirror?:number };
export function stickman(group: SVGGElement): (pose: RigPose) => void;

