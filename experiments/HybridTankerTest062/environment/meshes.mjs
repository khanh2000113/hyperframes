import {add,cross,lerp,mul,norm,sub} from './motion.mjs';
/** @typedef {import('./motion.mjs').V3} V3 */
/** @typedef {{vertices:Float32Array, indices:Uint32Array|null}} Mesh */

/** @param {number} w @param {number} h @param {(u:number,v:number,i:number)=>number[]} point @returns {Mesh} */
export function grid(w,h,point){
  const vertices=new Float32Array(w*h*11);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const k=j*w+i;
    vertices.set(point(i/(w-1),j/(h-1),k),k*11);
  }
  const indices=new Uint32Array((w-1)*(h-1)*6);
  for(let j=0;j<h-1;j++) for(let i=0;i<w-1;i++){
    const a=j*w+i,b=a+1,c=a+w,d=c+1;
    indices.set([a,c,b,b,c,d],(j*(w-1)+i)*6);
  }
  return {vertices,indices};
}

export class Builder {
  /** @type {number[]} */
  data=[];
  /** @param {V3} p @param {V3} n @param {number} u @param {number} v @param {number} material */
  vertex(p,n,u,v,material){this.data.push(...p,...n,u,v,material,0,0);}
  /** @param {V3} a @param {V3} b @param {V3} c @param {number} m */
  tri(a,b,c,m){
    const n=norm(cross(sub(b,a),sub(c,a)));
    this.vertex(a,n,0,0,m);this.vertex(b,n,1,0,m);this.vertex(c,n,0,1,m);
  }
  /** @param {V3} a @param {V3} b @param {V3} c @param {V3} d @param {number} m */
  quad(a,b,c,d,m){this.tri(a,b,c,m);this.tri(a,c,d,m);}
  /** @param {V3} p @param {V3} dims @param {number} m */
  box(p,dims,m){
    const [x,y,z]=p,[a,b,c]=mul(dims,.5);
    /** @type {V3[]} */ const q=[
      [x-a,y-b,z-c],[x+a,y-b,z-c],[x+a,y+b,z-c],[x-a,y+b,z-c],
      [x-a,y-b,z+c],[x+a,y-b,z+c],[x+a,y+b,z+c],[x-a,y+b,z+c],
    ];
    for(const [i,j,k,l] of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]) this.quad(q[i],q[j],q[k],q[l],m);
  }
  finish(){return {vertices:new Float32Array(this.data),indices:null};}
}

/** Indexed, watertight for closed paths except the shared UV seam. @param {V3[]} points @param {number[]} radii @param {number} sides @param {number} mat @param {V3} axis */
export function tube(points,radii,sides,mat,axis=[0,0,1]){
  const end=points.length-1;
  return grid(sides+1,points.length,(u,v,j)=>{
    const i=Math.floor(j/(sides+1));
    const p=points[i];
    const tangent=norm(sub(points[Math.min(end,i+1)],points[Math.max(0,i-1)]));
    const side=norm(cross(tangent,Math.abs(axis[0]*tangent[0]+axis[1]*tangent[1]+axis[2]*tangent[2])>.985?[0,1,0]:axis));
    const bin=norm(cross(side,tangent));
    const angle=2*Math.PI*u;
    const n=add(mul(side,Math.cos(angle)),mul(bin,Math.sin(angle)));
    return [...add(p,mul(n,radii[i])),...n,v,u,mat,0,0];
  });
}

/** @param {V3[]} control @param {number} t @returns {V3} */
export function cubic([a,b,c,d],t){
  return lerp(lerp(lerp(a,b,t),lerp(b,c,t),t),lerp(lerp(b,c,t),lerp(c,d,t),t),t);
}

