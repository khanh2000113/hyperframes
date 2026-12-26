export const C={
  bg:'#0B0E13',surface:'#11161F',light:'#E7EDF5',muted:'#94A3B8',rule:'#2A3647',
  cyan:'#7DD3FC',amber:'#EAB308',up:'#34D399',down:'#F87171'
};
export const W=1080,H=1920,L=80,R=1000;
export const clamp=(t)=>Math.max(0,Math.min(1,t));
export const mix=(a,b,v)=>a+(b-a)*v;
export const unit=(t,a,b)=>clamp((t-a)/(b-a));
export const phase=(t,a,b)=>{const v=unit(t,a,b);return v*v*v*(10+v*(-15+6*v));};
export const out=(t,a,b)=>1-(1-unit(t,a,b))**3;
export const gain=(t,a,b,c=20,d=20.1)=>phase(t,a,b)*(1-phase(t,c,d));
export const pMix=(a,b,v)=>[mix(a[0],b[0],v),mix(a[1],b[1],v)];
export const direction=(d,higherGood=true)=>d===0?C.muted:((d>0)===higherGood?C.up:C.down);
const fixed=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
export const fmt=x=>fixed.format(x);
export const signed=(x,n=2)=>`${x<0?'−':x>0?'+':''}${Math.abs(x).toFixed(n)}`;
export function keyed(t,keys,duration=.38){
  let x=keys[0][1];
  for(let i=1;i<keys.length;i++){
    if(t<keys[i][0]) break;
    x=mix(keys[i-1][1],keys[i][1],out(t,keys[i][0],keys[i][0]+duration));
  }
  return x;
}
export function alpha(g,a,draw){
  if(a<.002)return;
  g.save(); g.globalAlpha*=a; draw(); g.restore();
}
export function rect(g,x,y,w,h,color){
  g.fillStyle=color;g.fillRect(x,y,w,h);
}
export function stroke(g,points,color,width=2){
  if(points.length<2)return;
  g.beginPath();
  g.moveTo(...points[0]);
  for(const p of points.slice(1))g.lineTo(...p);
  g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();
}
export function dot(g,p,r,color){
  g.beginPath();g.arc(p[0],p[1],r,0,Math.PI*2);g.fillStyle=color;g.fill();
}
export function copy(g,s,x,y,{size=30,color=C.light,weight=400,mono=false,align='left',track=0}={}){
  g.font=`${weight} ${size}px ${mono?'Consolas, monospace':'Bahnschrift, "Segoe UI", sans-serif'}`;
  g.fillStyle=color;g.textAlign=align;g.textBaseline='alphabetic';
  if(!track||align!=='left'){g.fillText(s,x,y);return;}
  for(const letter of s){g.fillText(letter,x,y);x+=g.measureText(letter).width+track;}
}
export const mono=(g,s,x,y,size=28,color=C.light,align='left')=>copy(g,s,x,y,{size,color,mono:true,align});
export const tag=(g,s,x,y,color=C.muted,size=25)=>copy(g,s,x,y,{size,color,weight:600,track:2.2});
export const headline=(g,s,x,y,size=94,color=C.light)=>copy(g,s,x,y,{size,color,weight:700});
export function rule(g,x,y,w,ink=C.rule,width=1){rect(g,x,y,w,width,ink);}
export function panel(g,{x,y,w,h},accent=C.rule){
  rect(g,x,y,w,h,C.surface); rect(g,x,y,w,2,accent);
}
export function samples(data,box,limits,read=x=>x,positions=null){
  const xs=positions??data.map((_,i)=>i/(data.length-1));
  return data.map((v,i)=>[box.x+box.w*xs[i],box.y+box.h*(1-(read(v)-limits[0])/(limits[1]-limits[0]))]);
}
export function cut(points,reveal){
  const at=clamp(reveal)*(points.length-1),i=Math.floor(at);
  return i>=points.length-1?points:points.slice(0,i+1).concat([pMix(points[i],points[i+1],at-i)]);
}
export function resample(points,n){
  let sum=0;
  const lengths=points.map((p,i)=>i?(sum+=Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])):0);
  return Array.from({length:n},(_,i)=>{
    const d=sum*i/(n-1),k=lengths.findIndex(x=>x>=d);
    return k<=0?points[0]:pMix(points[k-1],points[k],(d-lengths[k-1])/(lengths[k]-lengths[k-1]));
  });
}
export function cubic(a,b,c,d,n=42){
  return Array.from({length:n},(_,i)=>{
    const t=i/(n-1),v=1-t;
    return [0,1].map(j=>v**3*a[j]+3*v*v*t*b[j]+3*v*t*t*c[j]+t**3*d[j]);
  });
}
export function axis(g,b,limits,ticks,label){
  for(const tick of ticks){
    const y=b.y+b.h*(1-(tick-limits[0])/(limits[1]-limits[0]));
    rule(g,b.x,y,b.w);mono(g,label(tick),b.x-16,y+7,22,C.muted,'right');
  }
}
export function shadeUnder(g,p,base,color){
  if(p.length<2)return;
  g.beginPath();g.moveTo(p[0][0],base);
  for(const a of p)g.lineTo(...a);
  g.lineTo(p.at(-1)[0],base);g.closePath();
  const z=g.createLinearGradient(0,Math.min(...p.map(a=>a[1])),0,base+1);
  z.addColorStop(0,color+'34');z.addColorStop(1,color+'03');
  g.fillStyle=z;g.fill();
}
export function tableRow(g,r,y,{name,sub='',value,change,trend=C.light,spark=null,signal=C.cyan}){
  panel(g,{x:L,y,w:R-L,h:100},C.rule);
  if(r)rect(g,L,y,4,100,signal);
  const x=L+28;
  copy(g,name,x,y+58,{size:34,weight:600});
  if(sub) tag(g,sub,x,y+86,C.muted,17);
  if(spark){
    const a=Math.min(...spark),b=Math.max(...spark);
    stroke(g,samples(spark,{x:450,y:y+25,w:116,h:49},[a-.12,b+.12]),signal,3);
  }
  mono(g,value,793,y+61,41,trend,'right');
  mono(g,change,972,y+58,28,trend,'right');
}
export function background(g,t){
  rect(g,0,0,W,H,C.bg);
  const grad=g.createRadialGradient(925,675,90,925,675,1140);
  grad.addColorStop(0,'#182331');grad.addColorStop(.80,'#0C1118');grad.addColorStop(1,C.bg);
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  const flare=phase(t,6.65,7.2)*(1-phase(t,8.55,10.85));
  const haze=g.createRadialGradient(1040,1129,40,1040,1129,630);
  haze.addColorStop(0,`rgba(102,34,44,${flare*.22})`);haze.addColorStop(1,'rgba(102,34,44,0)');
  g.fillStyle=haze;g.fillRect(0,0,W,H);
  alpha(g,.32,()=>{
    for(let i=0;i<10;i++) rect(g,110+i*98-(t*1.7)%15,536,1,840,'#182331');
  });
}

