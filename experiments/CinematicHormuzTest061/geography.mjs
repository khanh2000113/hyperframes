import {worldPNG,regionPNG,heightData} from './assets/atlas.mjs';
import {geo,norm,surfaceDirection} from './motion.mjs';
import {grid} from './meshes.mjs';

export const bounds=[51,22,62,31];
/** @type {[number,number][]} */
export const diameter=[[56.402,26.410],[56.362,26.759]];
/** @type {[number,number]} */
export const strait=[56.46,26.535];

export function globe(){
  return grid(321,181,(u,v)=>{
    const lon=-180+u*360,lat=90-v*180;
    return [...geo(lon,lat),...surfaceDirection(lon,lat),u,v,0,0,0];
  });
}

export function terrain(){
  const bytes=Uint8Array.from(atob(heightData),s=>s.charCodeAt(0));
  const h=new Int16Array(bytes.buffer);
  return grid(361,301,(u,v,i)=>{
    const lon=51+u*11,lat=31-v*9;
    const e=h[i]*.0046;
    const a=geo(lon,lat,.032+e), b=geo(lon,lat,h[i]>0?.004+e:-.004,1);
    const col=i%361,row=Math.floor(i/361);
    const nx=(h[i+(col===360?0:1)]-h[i-(col===0?0:1)])*.0046/6.1;
    const nz=(h[i+(row===300?0:361)]-h[i-(row===0?0:361)])*.0046/6.7;
    const n=norm([-nx,1,-nz]);
    const packed=Math.round((n[0]+1)*2047.5)*4096+Math.round((n[2]+1)*2047.5);
    return [...a,...b,u,v,1,h[i],packed];
  });
}

export function water(){
  return grid(129,97,(u,v)=>[(u-.5)*86,0,(v-.5)*74,0,1,0,u,v,2,0,0]);
}

/** @param {string} data */
function load(data){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=reject;
    image.src='data:image/png;base64,'+data;
  });
}
export const maps=()=>Promise.all([load(worldPNG),load(regionPNG)]);

