/**
 * Vector arithmetic and time curves adapted from CinematicWrappedTest06.
 * World geography uses kilometers in local east, up, south coordinates.
 * @typedef {[number,number,number]} V3
 */
/** @param {number} x */
export const clamp=x=>Math.max(0,Math.min(1,x));
/** @param {number} a @param {number} b @param {number} p */
export const mix=(a,b,p)=>a+(b-a)*p;
/** @param {number} t @param {number} a @param {number} b */
export function phase(t,a,b){const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u));}
/** @param {V3} a @param {V3} b @returns {V3} */
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
/** @param {V3} a @param {V3} b @returns {V3} */
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
/** @param {V3} a @param {number} b @returns {V3} */
export const mul=(a,b)=>[a[0]*b,a[1]*b,a[2]*b];
/** @param {V3} a @param {V3} b */
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/** @param {V3} a @param {V3} b @returns {V3} */
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/** @param {V3} a @returns {V3} */
export const norm=a=>mul(a,1/(Math.hypot(...a)||1));
/** @param {V3} a @param {V3} b @param {number} t @returns {V3} */
export const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
export const D=Math.PI/180, R=6371, ASPECT=1080/1920;
export const LON=56.46,LAT=26.535;
const C0=Math.cos(LAT*D);

/** Earth coordinates share one local basis, with origin at the Strait. @param {number} lon @param {number} lat @return {V3} */
export function surfaceDirection(lon,lat) {
  const dl=(lon-LON)*D, p=lat*D, c=Math.cos(p), s=Math.sin(p), s0=Math.sin(LAT*D);
  return [c*Math.sin(dl),c*C0*Math.cos(dl)+s*s0,c*s0*Math.cos(dl)-s*C0];
}
/** @param {number} lon @param {number} lat @param {number} h @param {number} flat @returns {V3} */
export function geo(lon,lat,h=0,flat=0){
  const v=surfaceDirection(lon,lat);
  return [mix(v[0]*(R+h),(lon-LON)*D*R*C0,flat),mix(v[1]*(R+h)-R,h,flat),
    mix(v[2]*(R+h),(LAT-lat)*D*R,flat)];
}
/** @param {number} t */
export const flatten=t=>t<13.5?phase(t,2.78,4.05):phase(t,17.64,18.55);

/** @type {V3} */
export const shipOrigin=[2.15,0,-1.05];
export const shipYaw=.58;
/** @param {number} t @returns {V3} */
export function shipPosition(t){
  const run=(t-7)*.010;
  return add(shipOrigin,[run*Math.cos(shipYaw),.0013*Math.sin(t*2.0),run*Math.sin(shipYaw)]);
}

/**
 * Key channels are aim XYZ, log distance, yaw, elevation, FOV and roll.
 * Monotone Hermite tangents avoid overshoot in rapidly changing scale.
 * @param {number[][]} keys @param {number} t
 */
function sample(keys,t){
  let i=keys.findIndex(row=>row[0]>=t)-1;
  if(i===-2) i=keys.length-2;
  i=Math.max(0,i);
  const a=keys[i],b=keys[i+1],p=keys[Math.max(0,i-1)],n=keys[Math.min(keys.length-1,i+2)];
  const span=b[0]-a[0], u=clamp((t-a[0])/span);
  /** @param {number} s @param {number} q */
  const harmonic=(s,q)=>s*q<=0?0:(2*s*q)/(s+q);
  return a.slice(1).map((v,k)=>{
    const j=k+1,d=(b[j]-v)/span;
    const m0=p===a?0:harmonic((v-p[j])/(a[0]-p[0]),d)*span;
    const m1=n===b?0:harmonic(d,(n[j]-b[j])/(n[0]-b[0]))*span;
    const s=u*u*(3-2*u);
    return mix(v,b[j],s)+m0*u*(1-u)**2+m1*u*u*(u-1);
  });
}

export const geoKeys=[
  [0,280,-4430,-2460, 27400,-29,56,45,-9],
  [1.24,70,-4300,-1290, 21600,-22,62,44,-7],
  [2.12,-65,-2450,-290, 9100,-15,71,45,-4],
  [2.82,6,-260,13, 2420,-7,77,45,-2],
  [3.52,-14,-2,10, 376,1,77,44,0],
  [4.27,-9,.4,4, 152,12,70,43,-3],
  [5.21,-5,.6,3, 122,23,65,42,-4],
  [5.93,-1,.20,3, 102,28,58,43,-3],
  [6.58,2.25,.02,-1.07, 30,31,43,46,0],
  [7.26,2.24,.01,-1.01, .71,19,30,45,2],
  [7.91,2.23,.018,-1.01, .40,3,15.5,45,1],
  [8.67,2.23,.015,-1.02, .34,-9,17.5,44,0],
  [9.36,2.21,.013,-1.03, .245,-20,11.5,41,-1],
  [9.80,2.22,.009,-1.033, .13,-15,6,37,-1],
  [10,2.225,.0075,-1.034, .063,-11,4.6,34,-1],
];
export const networkKeys=[
  [13.5,920,-1600,-230, 5500,33,70,45,5],
  [14.21,1500,-2800,-580, 11200,38,66,44,4],
  [15.44,1710,-4250,-1910, 19000,37,64,45,4],
  [16.6,1500,-3860,-1770, 17400,34,67,44,3],
  [17.00,540,-2540,-98, 9100,28,73,44,2],
  [17.65,100,-200,14, 1850,13,79,45,0],
  [18.31,-6,1,-9, 220,6,75,43,-2],
  [18.78,-6,.9,-12, 201,7,71,42,-3],
  [20,-5,.8,-12, 192,10,67.5,42,-4],
];
export const macroKeys=[
  [9.92,-.12,-.13,0, 4.1,-4,7,42,0],
  [10.32,-.08,.02,0, 7.1,-16,13,42,-4],
  [11.13,.19,.21,0, 8.1,-10,12,42,-3],
  [12.18,-.01,-.20,0, 9,2,4,42,0],
  [12.91,.025,-.29,0, 9.1,3.4,1.8,42,0],
  [13.5,0,-.14,0, 9.8,6,3,42,0],
];

/** @param {number[][]} keys */
const logarithmic=keys=>keys.map(k=>[...k.slice(0,4),Math.log(k[4]),...k.slice(5)]);
const doc=logarithmic(geoKeys), net=logarithmic(networkKeys), oil=logarithmic(macroKeys);

/** @param {number} t @param {'geo'|'macro'|'network'} set */
export function camera(t,set){
  const [x,y,z,d,az,el,fov,roll]=sample(set==='macro'?oil:set==='network'?net:doc,t);
  const r=Math.exp(d), a=az*D, e=el*D, tilt=roll*D;
  /** @type {V3} */
  const aim=[x,y,z];
  const eye=add(aim,[r*Math.cos(e)*Math.sin(a),r*Math.sin(e),r*Math.cos(e)*Math.cos(a)]);
  const forward=norm(sub(aim,eye));
  const side=norm(cross(forward,[0,1,0])), head=norm(cross(side,forward));
  const right=add(mul(side,Math.cos(tilt)),mul(head,Math.sin(tilt)));
  return {eye,aim,forward,right,up:cross(right,forward),fov,r,near:Math.max(.00008,r*.00045),set};
}
/** @param {number} t */
export const setAt=t=>t<10?'geo':t<13.5?'macro':'network';
/** @typedef {ReturnType<typeof camera>} Camera */
/** @param {V3} q @param {Camera} c @returns {V3} */
export function project(q,c){
  const d=sub(q,c.eye), z=dot(d,c.forward), lens=1/Math.tan(c.fov*D*.5);
  return [dot(d,c.right)*lens/(z*ASPECT),dot(d,c.up)*lens/z,z];
}
/** @param {V3} p @param {number} depth @param {Camera} c @returns {V3} */
export function unproject(p,depth,c){
  const h=Math.tan(c.fov*D*.5)*depth;
  return add(add(c.eye,mul(c.forward,depth)),add(mul(c.right,p[0]*h*ASPECT),mul(c.up,p[1]*h)));
}

