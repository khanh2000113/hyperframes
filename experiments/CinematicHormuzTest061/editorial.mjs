import {geo,phase,project} from './motion.mjs';
import {diameter,strait} from './geography.mjs';
/** @typedef {import('./motion.mjs').Camera} Camera */
/** @typedef {import('./motion.mjs').V3} V3 */
const ivory='#E8EDF2', amber='#E9B65B';
const serif='Georgia, serif', sans='"Segoe UI", Arial, sans-serif';
/** @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
const visibility=(t,a,b,c,d)=>phase(t,a,b)*(1-phase(t,c,d));

/** @param {CanvasRenderingContext2D} ctx @param {string} s @param {number} x @param {number} y @param {number} size @param {number} tracking @param {string} color */
function caps(ctx,s,x,y,size,tracking,color=ivory){
  ctx.fillStyle=color;
  ctx.font='600 '+size+'px '+sans;
  for(const ch of s){ctx.fillText(ch,x,y);x+=ctx.measureText(ch).width+tracking;}
}
/** @param {CanvasRenderingContext2D} ctx @param {string} s @param {number} x @param {number} y @param {number} size @param {string} color */
function title(ctx,s,x,y,size,color=ivory){
  ctx.fillStyle=color;
  ctx.font='400 '+size+'px '+serif;
  ctx.fillText(s,x,y);
}
/** @param {V3} p @param {Camera} c @returns {V3} */
function screen(p,c){
  const q=project(p,c);
  return [(q[0]+1)*540,(1-q[1])*960,q[2]];
}
/** @param {CanvasRenderingContext2D} ctx @param {number} t @param {number} y @param {boolean} fromTop */
function shade(ctx,t,y,fromTop){
  if(t<=0)return;
  ctx.save();ctx.globalAlpha=t;
  const g=ctx.createLinearGradient(0,fromTop?0:1920,0,y);
  g.addColorStop(0,'rgba(8,13,22,.94)');
  g.addColorStop(.55,'rgba(8,13,22,.69)');
  g.addColorStop(1,'rgba(8,13,22,0)');
  ctx.fillStyle=g;
  ctx.fillRect(0,fromTop?0:y,1080,fromTop?y:1920-y);
  ctx.restore();
}
/** @param {CanvasRenderingContext2D} ctx @param {string} text @param {number} lon @param {number} lat @param {number} h @param {Camera} c @param {number} f */
function country(ctx,text,lon,lat,h,c,f){
  const [x,y,z]=screen(geo(lon,lat,h,f),c);
  const w=ctx.measureText(text).width;
  if(z<=0||x<40||x+w>1060||y<115||y>1810)return;
  ctx.shadowColor='#0a1221';ctx.shadowBlur=12;ctx.shadowOffsetY=2;
  caps(ctx,text,x,y,33,5.5);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
}
/** @param {CanvasRenderingContext2D} ctx @param {number} t @param {Camera} c @param {number} flat */
export function editorial(ctx,t,c,flat){
  ctx.clearRect(0,0,1080,1920);
  ctx.save();
  ctx.textAlign='left';
  const open=visibility(t,.08,.81,2.16,2.82);
  if(open>0){
    shade(ctx,open*.68,620,true);
    ctx.globalAlpha=open;
    caps(ctx,'THE STRAIT OF HORMUZ',84,171,26,4.2,amber);
    title(ctx,'39 KM.',75,350,168);
    title(ctx,'A Passage the World',82,423,48);
    title(ctx,'Depends On.',82,482,48);
  }
  const mark=visibility(t,1.17,1.65,3.52,4.05);
  if(mark>0){
    const [x,y,z]=screen(geo(...strait,4,flat),c);
    if(z>0&&x>42&&x<1044&&y>180&&y<1710){
      ctx.globalAlpha=mark;
      ctx.strokeStyle=amber;ctx.fillStyle=amber;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,y,11+4*Math.sin(t*4.6),0,2*Math.PI);ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,4,0,2*Math.PI);ctx.fill();
    }
  }
  const map=visibility(t,3.50,4.20,5.92,6.43);
  if(map>0){
    ctx.globalAlpha=map;
    country(ctx,'IRAN',56.235,26.910,4,c,flat);
    country(ctx,'OMAN',56.294,26.310,5,c,flat);
    const a=screen(geo(...diameter[0],.11,flat),c), b=screen(geo(...diameter[1],.11,flat),c);
    const p=phase(t,3.64,4.70);
    const mx=(a[0]+b[0])*.5,my=(a[1]+b[1])*.5;
    if(a[2]>0&&b[2]>0){
      ctx.lineWidth=3.6;ctx.strokeStyle=amber;ctx.fillStyle=amber;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p);ctx.stroke();
      for(const pt of [a,b]){ctx.beginPath();ctx.arc(pt[0],pt[1],5,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=map*phase(t,4.04,4.66);
      const labelX=Math.max(85,Math.min(710,mx+32)), labelY=Math.max(650,Math.min(1220,my-7));
      ctx.shadowBlur=18;ctx.shadowColor='#111926';
      title(ctx,'39 KM',labelX,labelY,82,amber);
      caps(ctx,'APPROX. AT NARROWEST',labelX+4,labelY+43,21,2.2);
      ctx.shadowBlur=0;
    }
    shade(ctx,map*.98,1320,false);
    ctx.globalAlpha=map;
    caps(ctx,'PERSIAN GULF  /  GULF OF OMAN',83,1595,25,3.3,amber);
    title(ctx,'One passage connects them.',81,1674,51);
  }
  const ship=visibility(t,7.17,7.64,9.24,9.75);
  if(ship>0){
    shade(ctx,ship*.87,1300,false);
    ctx.globalAlpha=ship;
    title(ctx,'Oil moves through here.',81,1596,65);
    caps(ctx,'ILLUSTRATIVE TANKER',86,1662,24,3.3,amber);
  }
  const match=visibility(t,9.72,9.99,10.02,10.23);
  if(match>0){
    ctx.globalAlpha=match*.78;ctx.fillStyle='#080d16';ctx.fillRect(0,0,1080,1920);
  }
  const data=visibility(t,11.56,12.10,13.25,13.51);
  if(data>0){
    shade(ctx,data*.62,1150,false);ctx.globalAlpha=data;
    caps(ctx,'MILLION',86,1330,109,12,amber);
    title(ctx,'Barrels per day',81,1445,69);
    caps(ctx,'CRUDE OIL AND PETROLEUM PRODUCTS',87,1525,24,2.4);
    caps(ctx,'2025 AVERAGE',87,1582,28,3.5,amber);
  }
  const net=visibility(t,13.93,14.48,16.81,17.37);
  if(net>0){
    shade(ctx,net*.94,1160,false);ctx.globalAlpha=net;
    title(ctx,'Oil reaches markets',82,1484,65);
    title(ctx,'far beyond the Gulf.',82,1566,65);
    caps(ctx,'ILLUSTRATIVE ENERGY CONNECTIONS',87,1643,25,3.2,amber);
  }
  const final=phase(t,18.26,19.01);
  if(final>0){
    shade(ctx,final,737,true);shade(ctx,final*.97,1450,false);
    ctx.globalAlpha=final;
    caps(ctx,'THE STRAIT OF HORMUZ',84,178,26,4.8,amber);
    title(ctx,'A NARROW',77,312,104);
    title(ctx,'PASSAGE.',77,421,104);
    title(ctx,'A GLOBAL IMPACT.',80,538,76,amber);
    const [x,y,z]=screen(geo(...strait,.12,flat),c);
    if(z>0 && y>610 && y<1500){
      ctx.strokeStyle=amber;ctx.fillStyle=amber;ctx.lineWidth=2.4;
      ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.moveTo(x+19,y);ctx.lineTo(x+74,y);ctx.stroke();
    }
    caps(ctx,'Source: IEA · 2025 oil transit data',88,1755,27,.5);
  }
  ctx.restore();
}

