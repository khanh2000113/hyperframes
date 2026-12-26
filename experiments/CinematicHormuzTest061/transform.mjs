import {add,camera,geo,lerp,mix,mul,norm,phase,project,R,sub,surfaceDirection,unproject} from './motion.mjs';
import {cubic,tube} from './meshes.mjs';
/** @typedef {import('./motion.mjs').V3} V3 */

/** @type {V3[][]} */
const two=[
  [[-1.66,.73,.04],[-1.60,1.66,0],[-.35,1.66,0],[-.39,.83,.01]],
  [[-.39,.83,.01],[-.43,.33,.02],[-1.52,-.24,.04],[-1.66,-.82,.03]],
  [[-1.66,-.82,.03],[-1.26,-.85,.04],[-.81,-.85,0],[-.34,-.85,0]],
];
/** @type {V3} */
const center=[0,-R,0];
/** @type {[number,number][]} */
export const destinations=[[78,19],[123,31],[13,43]];
const networkPose=camera(13.5,'network');
const macroPose=camera(13.5,'macro');

/** @param {number} i @param {number} u @returns {V3} */
export function routePoint(i,u){
  const a=surfaceDirection(56.46,26.535), b=surfaceDirection(...destinations[i]);
  const arc=norm(lerp(a,b,u));
  const height=15+Math.sin(Math.PI*u)*[410,960,485][i];
  return add(center,mul(arc,R+height));
}
/** @param {number} i @param {number} u @returns {V3} */
export function matchPoint(i,u){
  return unproject(project(routePoint(i,u),networkPose),9.65,macroPose);
}
/** @param {number} i @param {number} u @returns {V3} */
function digit(i,u){
  const t=u*3,index=Math.min(2,Math.floor(t));
  if(!i)return cubic(two[index],t-index);
  return [.90+.62*Math.sin(u*Math.PI*2),.20+.99*Math.cos(u*Math.PI*2),.027];
}

/** @param {number} i @param {number} u @param {number} t @returns {V3} */
export function oilPoint(i,u,t){
  const stretch=phase(t,10.72+i*.12,12.14+i*.06);
  const route=phase(t,13.01+i*.055,13.5);
  const theta=(u*1.56+(i===0?-.84:.14))*Math.PI;
  /** @type {V3} */
  const coil=[
    Math.sin(theta)*(1+.24*Math.sin(3*theta-t*1.30))+.51*(i-.45),
    Math.cos(theta)*(.89+.24*Math.sin(theta*2+t*.9))+.33*(.5-i),
    .49*Math.sin(theta+.66*i)+.23*Math.sin(theta*2+t),
  ];
  return lerp(lerp(coil,digit(i,u),stretch),matchPoint(i,u),route);
}
/** @param {number} t */
export function oilMeshes(t){
  return [0,1].map(i=>{
    const p=Array.from({length:97},(_,j)=>oilPoint(i,j/96,t));
    const draw=phase(t,11.16,12.13), change=phase(t,13.01+i*.055,13.5);
    const w=p.map((_,j)=>{
      const u=j/96;
      const bulge=.13+.47*Math.sin(Math.PI*(.93*u+.033))**.64;
      const wobble=.06*Math.sin(21*u-t*2.6+i);
            const end=phase(u,0,.095)*(1-phase(u,.906,1));
      const roundTip=mix(.04,1,end);
      const cap=i===1?mix(roundTip,1,draw):mix(roundTip,.92+.08*end,draw);
      return mix(mix(bulge+wobble,i===0?.148:.162,draw)*cap,.015,change);
    });
    return tube(p,w,16,9);
  });
}
/** @param {number} t @param {number} distance */
export function networks(t,distance){
  return destinations.map((_,i)=>{
    const grow=i<2?1:phase(t,14.0,15.28);
    const disappear=1-phase(t,16.96,17.86);
    if(grow*disappear<.004)return null;
    const p=Array.from({length:97},(_,j)=>routePoint(i,j*grow/96));
    const w=p.map((_,j)=>distance*.00131*disappear*(.70+.38*Math.sin(j/96*Math.PI)));
    return tube(p,w,8,10,[0,1,0]);
  }).filter(p=>p!==null);
}
/** @param {number} lon @param {number} lat @param {number} km */
export const waypoint=(lon,lat,km)=>geo(lon,lat,km);

