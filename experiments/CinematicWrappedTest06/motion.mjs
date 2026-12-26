/** @typedef {[number, number, number]} V3 */
/** @param {number} x @param {number} a @param {number} b */
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** @param {number} a @param {number} b @param {number} x */
export const mix = (a, b, x) => a + (b - a) * x;
/** @param {number} t */
export const soft = t => t * t * (3 - 2 * t);
/** @param {number} t */
export const smoother = t => t ** 3 * (10 + t * (-15 + 6 * t));
/** @param {number} t @param {number} a @param {number} b */
export const unit = (t, a, b) => clamp((t - a) / (b - a));
/** @param {number} t @param {number} a @param {number} b */
export const phase = (t, a, b) => smoother(unit(t, a, b));
/** @param {number} t */
export const weighted = t => soft(t) + .10 * Math.sin(Math.PI * t) ** 2 * t;
/** @param {V3} a @param {V3} b @returns {V3} */
export const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
/** @param {V3} a @param {V3} b @returns {V3} */
export const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
/** @param {V3} a @param {number} b @returns {V3} */
export const scale = (a,b) => [a[0]*b,a[1]*b,a[2]*b];
/** @param {V3} a @param {V3} b */
export const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/** @param {V3} a @param {V3} b @returns {V3} */
export const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/** @param {V3} a @returns {V3} */
export const norm = a => scale(a, 1 / (Math.hypot(...a) || 1));
/** @param {V3} a @param {V3} b @param {number} t @returns {V3} */
export const lerp = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
/** @param {V3} v @param {V3} axis @param {number} angle */
export function rotate(v,axis,angle) {
  return add(add(scale(v,Math.cos(angle)),scale(cross(axis,v),Math.sin(angle))),
    scale(axis,dot(axis,v)*(1-Math.cos(angle))));
}

/** @type {{t:number,eye:V3,aim:V3}[]} */
export const cameraKeys = [
  {t:0, eye:[1.8,1.1,16.7], aim:[-1.02,.10,0]},
  {t:1.5, eye:[.48,.58,17.6], aim:[0,-.10,0]},
  {t:2.52, eye:[2.20,1.64,13.7], aim:[0,-.04,0]},
  {t:3.42, eye:[-1.6,.85,16.4], aim:[-.55,-.02,0]},
  {t:4.31, eye:[1.05,.65,18.1], aim:[.48,-.20,0]},
  {t:5.35, eye:[2.32,2.1,16.0], aim:[0,-.06,0]},
  {t:6.82, eye:[-1.55,1.82,15.85], aim:[0,0,0]},
  {t:8.18, eye:[1.12,2.25,14.3], aim:[0,0,0]},
  {t:9.47, eye:[3.0,2.2,12.8], aim:[0,0,0]},
  {t:10.22, eye:[1.83,1.2,10.1], aim:[0,.10,-1.5]},
  {t:11.10, eye:[.33,.35,4.8], aim:[0,.04,-4]},
  {t:11.84, eye:[0,.02,-1.55], aim:[0,-.04,-10]},
  {t:12.5, eye:[-.29,.45,-6.3], aim:[0,-.05,-21]},
  {t:13.6, eye:[.26,.75,-8.4], aim:[0,-.14,-26]},
  {t:15, eye:[.22,.56,-8.65], aim:[0,-.12,-26]},
];

/** @param {number} t @param {'eye'|'aim'} key @returns {V3} */
function spline(t,key) {
  const last = cameraKeys.length - 1;
  const right = cameraKeys.findIndex(k => k.t >= t);
  const i = right < 0 ? last-1 : Math.max(0,right-1);
  const a=cameraKeys[i], b=cameraKeys[i+1], prev=cameraKeys[Math.max(0,i-1)], next=cameraKeys[Math.min(last,i+2)];
  const u=unit(t,a.t,b.t), span=b.t-a.t;
  const av=scale(sub(b[key],prev[key]),span/(b.t-prev.t));
  const bv=scale(sub(next[key],a[key]),span/(next.t-a.t));
  return add(add(scale(a[key],1-soft(u)),scale(b[key],soft(u))),add(scale(av,u*(u-1)**2),scale(bv,u*u*(u-1))));
}
/** @param {number} t */
export function camera(t) {
  const eye=spline(t,'eye'), aim=spline(t,'aim');
  const forward=norm(sub(aim,eye)), right=norm(cross(forward,[0,1,0])), up=cross(right,forward);
  return {eye,aim,forward,right,up,fov:42,near:.09,far:105};
}

