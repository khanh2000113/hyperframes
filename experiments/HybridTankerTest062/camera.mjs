import {add,cross,D,mul,norm,sub} from './environment/motion.mjs';
import {vesselPose} from './environment/vessel.mjs';
import {posePoint} from './adapter.mjs';

// Both variants use the same local shot design and the same inherited motion.
export const keys=[
  [0, .395,.024,.283, .100,.020,.001, 42,-4],
  [1.05, .340,.027,.256, .088,.021,.000, 42,-3],
  [2, .254,.039,.230, .055,.022,.000, 42,-2],
  [3.14, .092,.062,.252, -.020,.027,.000, 42,0],
  [4, -.078,.119,.283, -.064,.026,.000, 42,1],
  [5.15, -.231,.220,.362, -.092,.024,.000, 43,5],
  [6, -.350,.280,.455, -.085,.017,.000, 43,8],
  [7.05, -.93,.620,1.280, -.144,.009,.000, 44,9],
  [8, -1.92,1.150,2.160, -.499,-.085,.000, 45,7]
];

function interpolate(t){
  const i=Math.max(0,Math.min(keys.length-2,keys.findLastIndex(k=>k[0]<=t)));
  const a=keys[i],b=keys[i+1],p=keys[Math.max(0,i-1)],q=keys[Math.min(keys.length-1,i+2)];
  const dt=b[0]-a[0], v=Math.min(1,Math.max(0,(t-a[0])/dt));
  return a.slice(1).map((_,j)=>{
    const k=j+1, m0=(b[k]-p[k])/(b[0]-p[0]),m1=(q[k]-a[k])/(q[0]-a[0]);
    return a[k]*(2*v*v*v-3*v*v+1)+b[k]*(3*v*v-2*v*v*v)+dt*(m0*v*(v-1)**2+m1*v*v*(v-1));
  });
}

export function sample(frame){
  const t=Math.max(0,Math.min(479,Math.round(frame)))/60;
  const [x,y,z,tx,ty,tz,fov,roll]=interpolate(t), base=vesselPose(t+7);
  const level={...base,offset:[base.offset[0],0,base.offset[2]],heel:0};
  const eye=posePoint([x,y,z],level), aim=posePoint([tx,ty,tz],level);
  const forward=norm(sub(aim,eye)),right0=norm(cross(forward,[0,1,0])),up0=norm(cross(right0,forward));
  const right=add(mul(right0,Math.cos(roll*D)),mul(up0,Math.sin(roll*D)));
  const r=Math.hypot(...sub(aim,eye));
  return {t,pose:base,camera:{eye,aim,forward,right,up:cross(right,forward),fov,r,near:Math.max(.00008,r*.00045),set:'geo'}};
}

