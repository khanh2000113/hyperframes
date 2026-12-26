import {
  type Glyph, type Point, flow, glyphContours, glyphPoint, horizontalEdge, jump,
  lane, lettering, linear, mix, out, pointMix, portalContours, recoil, soft, step,
} from "./geometry";
import type { RigPose } from "./vendor/stickman.mjs";
import { sourcePoses } from "./source-tracks";

export const PAPER = "#F7F6F2", INK = "#141416", VIOLET = "#6D28D9";
export const FPS = 30, FRAMES = 330;
export const cue = {
  stop: 30, stopRing: 34, stopTail: 40, wLand: 85, wSlip: 108,
  takeoff: 130, crossing: 151, portalClear: 177, landing: 192,
  grip: 215, pull: 221, snap: 246, assemble: 270, finalPlant: 288,
} as const;
const level = 864, farLevel = 909;
const portalCenter: Point = [718,704];
const lookHeight = 284;
const stopBase = lettering("STOP", 507, lookHeight, 10);
const fragmentStyles = [
  { text:"WORD", left:266, top:826, width:398, cap:124, gap:7 },
  { text:"BY", left:591, top:947, width:161, cap:84, gap:8 },
  { text:"WORD", left:374, top:1056, width:398, cap:122, gap:7 },
];
const fragmentRows = fragmentStyles.map(p => lettering(p.text,p.width,p.cap,p.gap));

const finalTop = lettering("THINK", 479, 151, 9);
const finalIn = lettering("IN", 111, 103, 9);
const finalBottom = lettering("CHUNKS", 462, 122, 7);
const stopAnchor = sourcePoses.conveyor(8);
const boneScale = .76;

export function obstacle(f: number): Glyph[] {
  const x = 280 + .97 * (sourcePoses.conveyor(8 * step(f,0,30,linear)) - stopAnchor);
  const settle = 12 * step(f, cue.stop, 50, out);
  return stopBase.map((g,i) => {
    const d = step(f, 51+i*2, 84+i*2, soft);
    return { ...g, x:x+g.x+settle+recoil(f, cue.stop+i*3, 25-i*3)+ d * (i%2 ? 960 : -960),
      y:568 + recoil(f,cue.stop+i*3,-8+i*4) - d*(201+i*49), angle:recoil(f,cue.stop+i*3,9-i*3)+d*(i%2?33:-32),
      flex:recoil(f,cue.stop+i*3, i===0?53:26,14), color:i===0?VIOLET:INK };
  });
}

export function fragments(f: number): Glyph[] {
  const doors = step(f, 117, 165, soft);
  const pitch = sourcePoses.tilt(221+31*step(f,75,109,linear));
  return fragmentRows.flatMap((row,i) => row.map((g,j) => {
    const p = fragmentStyles[i];
    const arrival = step(f,58+5*i+2*j,82+5*i+2*j,out);
    const displacement = (i===0 ? -1 : i===1 ? 1 : .57)*doors;
    const hazard = i===0 && j===0 ? recoil(f,cue.wLand,18,19) : recoil(f,82+i*7+j*3,12,12);
    const tip = i===0 && j===0 ? 2 + 26*step(f,101,119,soft) : (pitch-8)*(i===1?-1.1:.56);
    return { ...g, x:p.left+g.x + (1-arrival)*(i===0?-370:580) + displacement*(480+36*j),
      y:p.top + (1-arrival)*(-132*(i===0?1:-1)+18*j) + hazard + displacement*(36+j*16),
      angle:tip+(1-arrival)*(j%2?24:-28), color:i===2?PAPER:INK };
  }));
}

export function fragmentPortal(f: number) {
  // Freeze the portal's origin at detachment. The other glyphs keep splitting away.
  const g = f < 112 ? fragments(f)[1] : fragments(112)[1];
  const growth = step(f,112,165,soft);
  return { contours: portalContours(g, portalCenter, growth), growth };
}

export function surfaceTrack(f: number) {
  const sf = 33+16*step(f,56,74,linear)+13*step(f,74,98,linear);
  const [x,top,w,h] = sourcePoses.rule(sf);
  return {x:x-200,y:653+top*.84,width:w*2.3,height:h*1.65};
}

const baseC = { x:966, y:747 };
export function bottomGlyphs(f: number): Glyph[] {
  return finalBottom.map((g,i) => {
    if (!i) {
      const approach = step(f,181,209,out);
      const drag = step(f,cue.pull,cue.snap,soft);
      return { ...g, x:baseC.x + 124*(1-drag) + 141*(1-approach) + recoil(f,cue.snap,10,13),
        y:baseC.y + 20*(1-approach) + recoil(f,cue.snap,5,10),
        angle:18*(1-approach)-3*Math.sin(Math.PI*drag), color:VIOLET };
    }
    const grouped = step(f,223+i*3,249+i*4,out);
    const response = step(f,173+i*4,205+i*3,out);
    return { ...g, x:baseC.x+g.x+(1-grouped)*(114+24*i)+(1-response)*38 + recoil(f,246+3*i,14-i,12),
      y:baseC.y+(1-grouped)*(i%2===0?-84:75)+(1-response)*(-122+22*i),
      angle:(1-grouped)*(i%2?24:-20)+recoil(f,246+3*i,5,13), color:VIOLET };
  });
}

export function upperGlyphs(f: number): Glyph[] {
  const top = finalTop.map((g,i) => {
    const arc = step(f,173+4*i,211+4*i,out);
    const snapped = step(f,246+i*3,255+i*4,out);
    const bounce = recoil(f,310+i,6,16);
    return { ...g, x:919+g.x+(1-arc)*(-144+29*i)+(1-snapped)*(-26+i*16),
      y:529+(1-arc)*(63-i*57)+(1-snapped)*(i%2?42:-66)+bounce,
      angle:(1-arc)*(-26+i*16)+(1-snapped)*(i%2?8:-11), color:INK };
  });
  const lower = finalIn.map((g,i) => {
    const intro = step(f,249+4*i,275+4*i,out);
    const settle = step(f,252+5*i,272+5*i,out);
    const spring = recoil(f,cue.finalPlant,i===0?9:4,14)+recoil(f,310+i,4,17);
    return { ...g, x:795+g.x-(1-intro)*(215+30*i), y:759+(1-intro)*270-(1-settle)*9+spring,
      angle:-(1-settle)*21*intro, color:INK };
  });
  return [...top,...lower];
}

export function pushPoint(f: number, y = 714): Point {
  return [horizontalEdge(glyphContours(obstacle(f)[0]),y)-3.8,y];
}
export function pullPoint(f: number, y = 788): Point {
  return [horizontalEdge(glyphContours(bottomGlyphs(f)[0]),y)-3.8,y];
}

export function wSurface(f: number): Point {
  const w = fragments(f)[0];
  const [x,y] = glyphPoint(w,.087,.002);
  return [x,y-4.1];
}
export function iSurface(f: number): Point {
  const g = upperGlyphs(f)[finalTop.length];
  const [x,y] = glyphPoint(g,.48,.002);
  return [x,y-4];
}
const actorStopX = pushPoint(cue.stop)[0]-67;

function runnerX(f: number) {
  return lane(f,[[0,25],[10,82],[21,153],[26,188],[30,actorStopX]],linear);
}

function runningFeet(f: number, route: (f:number)=>number, floor: number, timeZero: number, period: number): [Point,Point] {
  const plant = (offset:number):Point => {
    const phase = f-timeZero+offset;
    const i = Math.floor(phase/period);
    const t = (phase % period+period)%period/period;
    const start = timeZero+i*period-offset;
    const x = route(start+period*.31);
    const next = route(start+period*1.31);
    if (t < .61) return [x,floor];
    return jump([x,floor],[next,floor],25,(t-.61)/.39);
  };
  return [plant(0),plant(period*.5)];
}

function grounded(pos: Point, lean:number, squat:number, feet:[Point,Point], front?:Point, rear?:Point, scale=boneScale): RigPose {
  const [x,floor] = pos;
  return { x,floor,lean,squat,scale,reach:front,backReach:rear,
    legs:feet.map(([u,v])=>[(u-x)/scale,(v-floor)/scale]) as [Point,Point] };
}

function airborne(pos: Point, u:number, style: "short" | "portal" | "up", scale=boneScale): RigPose {
  const kick = Math.sin(Math.PI*u);
  const forward = style==="up" ? -1 : 1;
  return { x:pos[0],floor:pos[1],scale,lean:forward* (14+33*kick),squat:17+13*kick,
    legs:[[-28*forward,-36*kick],[23*forward,-58*kick]],
    reach:[pos[0]+forward*(28+25*kick),pos[1]-scale*(151+27*kick)],
    backReach:[pos[0]-forward*(31+16*kick),pos[1]-scale*(105-4*kick)] };
}

const fieldContact = (f:number) => [level-4,farLevel-4][f>=177?1:0];
const farRunner = (f:number) => lane(f,[[192,855],[199,891],[208,973],[215,pullPoint(215)[0]-71]],linear);

export function actor(f: number): RigPose {
  if (f < 30) {
    const x = runnerX(f);
    const brake = step(f,22,30,soft);
    const floor = fieldContact(f);
    const run = runningFeet(f,runnerX,floor,0,13);
    const feet = run.map((p,i) => pointMix(p,[actorStopX + (i===0?-23:23),floor],brake)) as [Point,Point];
    const contact = pushPoint(30);
    const front: Point = [x+24+43*brake, floor-92-54*brake];
    return grounded([x,floor],47-15*brake,19+13*brake,feet,pointMix(front,contact,brake*.48));
  }
  if (f < 55) {
    const grip = pushPoint(f);
    const release = step(f,45,55,soft);
    const front = pointMix(grip,[actorStopX+39,fieldContact(f)-122],release);
    const rear = f<50 ? pointMix(pushPoint(f,733),[actorStopX+20,fieldContact(f)-107],step(f,44,50)) : undefined;
    const x = mix(grip[0]-67,actorStopX,release);
    return grounded([x,fieldContact(f)],32-18*release,27+8*recoil(f,30,1)-4*release,
      [[actorStopX-23,fieldContact(f)],[actorStopX+23,fieldContact(f)]],front,rear);
  }
  if (f < cue.wLand) {
    const u = step(f,54,cue.wLand,linear);
    return airborne(jump([actorStopX,level-4],wSurface(cue.wLand),126,u),u,"short");
  }
  if (f < cue.wSlip) {
    const foot = wSurface(f);
    const sway = recoil(f,cue.wLand,17,20);
    return grounded([foot[0]-9+sway,foot[1]], sway*1.1-10,16+4*sway/17,
      [foot,[foot[0]+28,foot[1]-18-Math.abs(sway)]],
      [foot[0]+64,foot[1]-129-sway], [foot[0]-59,foot[1]-146+sway]);
  }
  if (f < cue.takeoff) {
    const u = step(f,cue.wSlip,cue.takeoff,linear);
    const fall = step(f,cue.wSlip,119,out);
    const base = wSurface(cue.wSlip);
    const catchFoot:Point = [base[0]+54,level-4];
    const p = pointMix([base[0]-9,base[1]],[catchFoot[0]-10,catchFoot[1]],fall);
    const foot = pointMix(base,catchFoot,fall);
    return grounded(p, mix(-13,28,u), 15+22*u, [foot,[foot[0]+26,foot[1]-17*(1-u)]],
      [p[0]+58,p[1]-126], [p[0]-52,p[1]-147]);
  }
  if (f < cue.landing) {
    const start = wSurface(cue.wSlip);
    const takeoff:Point = [start[0]+44,level-4];
    const hole:Point = [portalCenter[0]-36,portalCenter[1]+68];
    const end:Point = [855,farLevel-4];
    const u = step(f,cue.takeoff,cue.landing,linear);
    // Use one C1 path through the aperture and down to the destination runway.
    const pos = [flow(f,[[130,takeoff[0]],[151,hole[0]],[169,portalCenter[0]+28],[192,end[0]]]),
                 flow(f,[[130,takeoff[1]],[146,675],[157,hole[1]],[177,793],[192,end[1]]])] as Point;
    const scale = flow(f,[[130,.76],[149,.72],[167,.33],[179,.42],[192,.76]]);
    return airborne(pos,u,"portal",scale);
  }
  if (f < cue.grip) {
    const pos:Point = [farRunner(f),farLevel-4];
    const grip = pullPoint(cue.grip);
    const blend = step(f,206,cue.grip,soft);
    const feet = runningFeet(f,farRunner,pos[1],192,12);
    return grounded(pos,33-20*blend,19+10*blend,feet,pointMix([pos[0]+46,pos[1]-104],grip,blend));
  }
  if (f < 264) {
    const grip = pullPoint(f);
    const release = step(f,249,261,soft);
    const x = mix(grip[0]-71,grip[0]-67,step(f,221,243,soft));
    const floor = farLevel-4;
    // Two planted catch points with alternating swing during the backward pull.
    const travel = step(f,221,243,soft);
    const left = lane(travel,[[0,0],[.29,-37],[.62,-37],[.97,-78]]);
    const right = lane(travel,[[0,0],[.38,0],[.70,-61],[.84,-61],[1,-96]]);
    const liftA = travel < .31 ? Math.sin(Math.PI*step(travel,0,.31,linear))*22 : Math.sin(Math.PI*step(travel,.62,.97,linear))*19;
    const liftB = travel < .71 ? Math.sin(Math.PI*step(travel,.38,.70,linear))*21 : Math.sin(Math.PI*step(travel,.84,1,linear))*20;
    const anchor = pullPoint(cue.grip)[0]-71;
    return grounded([x,floor],13-30*travel+12*release,27+9*travel-7*release,
      [[anchor-24+left,floor-liftA],[anchor+22+right,floor-liftB]],
      pointMix(grip,[x+39,floor-122],release), f<250?pullPoint(f,809):undefined);
  }
  if (f < cue.finalPlant) {
    const u = step(f,263,cue.finalPlant,linear);
    const p:Point = [pullPoint(263)[0]-67,farLevel-4];
    return airborne(jump(p,iSurface(cue.finalPlant),83,u),u,"up");
  }
  const foot = iSurface(f);
  const settle = recoil(f,cue.finalPlant,19,19);
  const rock = recoil(f,310,-17,18);
  return grounded([foot[0]+settle*.5+rock*.4,foot[1]],-6+settle+rock,10+Math.max(0,settle*.54),
    [[foot[0]-7,foot[1]],[foot[0]+7,foot[1]]],
    [foot[0]+38+rock,foot[1]-95-1.8*rock], [foot[0]-34,foot[1]-105+rock]);
}

export function camera(f:number) {
  const knots: [number,number,number,number,number][] = [
    [0,318,690,1.16,-2.5],[27,452,718,1.04,0],[51,465,730,1.03,-2],
    [88,475,851,.94,3.4],[112,499,850,1.0,5],
    [135,564,743,.88,-5],[151,660,721,.92,-2],
    [177,718,704,3.04,0], [196,902,756,1.11,2.5],
    [218,1122,725,1.03,-3],[246,1100,735,1.07,-1],
    [274,1081,720,1.02,0],[329,1104,703,.92,-1.8],
  ];
  const get = (i:1|2|3|4) => lane(f,knots.map(k=>[k[0],k[i]]),soft);
  return {x:get(1)+recoil(f,cue.stop,21,9)+recoil(f,cue.snap,8,12),y:get(2)+recoil(f,cue.landing,12,10),
    scale:get(3)+recoil(f,cue.stop,-.032,11)+recoil(f,310,.025,15),roll:get(4)};
}

