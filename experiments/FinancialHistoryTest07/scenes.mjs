import {closes,events,friday,funding,lehman,percentage,week} from './data.mjs';
import {C,L,R,alpha,axis,copy,cubic,cut,direction,dot,fmt,gain,headline,keyed,mix,mono,out,panel,phase,pMix,rect,resample,rule,samples,shadeUnder,signed,stroke,tableRow,tag,unit} from './visual.mjs';

const early=closes.slice(0,4), prior=early[2];
const tapeBox={x:178,y:667,w:777,h:310};
const lehBox={x:168,y:868,w:786,h:353};
export const lehPoints=samples(lehman,lehBox,[0,8],d=>d.price,[0,1/6,3/6,1]);
const SPbox={x:187,y:756,w:768,h:257}, Vbox={x:187,y:1225,w:768,h:165};
export const weekPoints=samples(week,SPbox,[1140,1270],d=>d.sp);
const vixPoints=samples(week,Vbox,[22,38],d=>d.vix);
export const pace=[12.56,13.34,14.08,14.73,15.24,15.69];
const lastPct=percentage(3.65,.21);

function mast(g,date,chapter,y=158){
  tag(g,date,L,y,C.amber);
  rule(g,L,y+30,R-L);
  if(chapter)mono(g,chapter,R,y,25,C.muted,'right');
}
function anchorDates(g,p,days,y,current=-1){
  for(let i=0;i<days.length;i++)
    mono(g,String(days[i]).padStart(2,'0'),p[i][0],y,25,i===current?C.light:C.muted,'center');
}

export function opening(g,t){
  const appear=gain(t,.07,.65,5.23,5.82);
  alpha(g,appear,()=>{
    mast(g,'SEPTEMBER 2008','FINANCIAL HISTORY');
    alpha(g,gain(t,.25,.88,2.36,2.64),()=>{
      const incident=16*(1-out(t,.25,.80));
      headline(g,'The week the',L,330+incident,107);
      headline(g,'system broke.',L,449+incident,107);
      copy(g,'Lehman Brothers and the 2008 crisis',L+4,516,{size:36,color:C.muted});
    });
    alpha(g,gain(t,2.64,3.05,5.23,5.71),()=>{
      headline(g,'Funding tightens.',L,357,98);
      copy(g,'Pressure builds before the filing.',L+4,435,{size:36,color:C.muted});
    });
    const chartIn=out(t,.45,1.57);
    tag(g,'S&P 500',L,604,C.light,29);
    mono(g,'DAILY CLOSES',R,604,24,C.muted,'right');
    axis(g,tapeBox,[1215,1265],[1220,1240,1260],v=>v.toLocaleString('en-US'));
    const pts=samples(early,tapeBox,[1215,1265],d=>d.sp);
    const line=cut(pts,chartIn);
    shadeUnder(g,line,tapeBox.y+tapeBox.h,C.cyan);
    stroke(g,line,C.cyan,4);
    dot(g,line.at(-1),5,C.cyan);
    anchorDates(g,pts,early.map(d=>d.day),1036,chartIn===1?3:-1);
  });
  alpha(g,gain(t,.82,1.24,2.45,2.86),()=>{
    tag(g,'CLOSE LEDGER',L,1120,C.muted);
    mono(g,t<1.90?'SEP 12 · REPLAY':'SEP 12',R,1120,23,C.amber,'right');
    alpha(g,out(t,1.01,1.47),()=>{
      const close=mix(prior.sp,friday.sp,out(t,1.06,1.65));
      tableRow(g,false,1150,{name:'S&P 500',value:fmt(close),change:signed(percentage(prior.sp,close))+'%',spark:early.map(x=>x.sp),trend:direction(close-prior.sp)});
    });
    alpha(g,out(t,1.18,1.67),()=>{
      const value=mix(prior.vix,friday.vix,out(t,1.22,1.90));
      tableRow(g,false,1260,{name:'Cboe VIX',value:fmt(value),change:signed(value-prior.vix)+' pt',spark:early.map(x=>x.vix),trend:direction(value-prior.vix,false)});
    });
  });
  alpha(g,gain(t,2.65,3.09,5.28,5.69),()=>{
    const prem=keyed(t,funding.premium), access=keyed(t,funding.access);
    const pressure=unit(prem,34,108);
    const premInk=pressure>.46?C.down:C.amber, accessInk=access<64?C.down:C.cyan;
    tag(g,'ILLUSTRATIVE FUNDING MODEL',L,1120,C.amber);
    panel(g,{x:L,y:1150,w:R-L,h:100});
    copy(g,'Funding premium',L+28,1208,{size:34,weight:600});
    const box={x:452,y:1174,w:120,h:53};
    const stress=samples(funding.premium,box,[30,116],p=>p[1]);
    const starts=[2.58,3.24,4.05,4.80];
    const i=Math.max(0,starts.findLastIndex(s=>s<=t));
    const r=i===0?.045:(i-1+out(t,starts[i],starts[i]+.38))/(starts.length-1);
    stroke(g,cut(stress,r),premInk,mix(2,4.6,pressure));
    mono(g,Math.round(prem)+' bp',793,1213,42,premInk,'right');
    mono(g,'+'+Math.round(prem-34)+' bp',972,1211,28,premInk,'right');
    panel(g,{x:L,y:1260,w:R-L,h:100});
    copy(g,'Liquidity access',L+28,1319,{size:34,weight:600});
    rect(g,452,1309,120,6,C.rule);rect(g,452,1309,120*access/100,6,accessInk);
    mono(g,Math.round(access)+'/100',793,1323,41,accessInk,'right');
    mono(g,signed(access-82,0)+' pt',972,1321,28,accessInk,'right');
    // Isolate the unscaled model trace from the historical price axis.
    const a=gain(t,3.48,4.31,5.21,5.55);
    alpha(g,a,()=>{
      rule(g,L,1532,R-L);
      const future=cubic([420,1616],[550,1607],[762,1570],[969,1599],35);
      const distorted=future.map((p,j)=>{
        const u=j/(future.length-1);
        return [p[0],p[1]+Math.sin(u*30)*Math.sin(u*Math.PI)*pressure*17];
      });
      stroke(g,cut(distorted,phase(t,3.48,4.79)),premInk,2.6);
      tag(g,'MODEL STRESS TRACE',L,1601,premInk,21);
    });
  });
}

export function collapse(g,t){
  const grow=phase(t,5.39,6.14), a=gain(t,1.28,1.82,8.27,8.89);
  const y=mix(1370,713,grow), h=mix(100,603,grow);
  const crash=out(t,6.78,7.24), clock=phase(t,6.70,7.08);
  const price=mix(friday.lehman,.21,crash);
  alpha(g,a,()=>{
    panel(g,{x:L,y,w:R-L,h},mix(0,1,clock)>.48?C.down:C.rule);
    rect(g,L,y,4,h,mix(0,1,clock)>.48?C.down:C.amber);
    alpha(g,1-phase(t,5.40,5.73),()=>{
      mono(g,'$3.65',793,y+61,41,C.light,'right');
      mono(g,'SEP 12',972,y+58,26,C.muted,'right');
    });
    copy(g,'Lehman Brothers',mix(108,L,grow),mix(1428,387,grow),{size:mix(34,106,grow),weight:700});
    alpha(g,gain(t,5.78,6.13,8.21,8.43),()=>{
      mast(g,t<6.78?'SEPTEMBER 12, 2008':'SEPTEMBER 15, 2008','LEHMAN BROTHERS');
      tag(g,crash>0&&crash<1?'LEH · REPLAY UPDATE':'LEH · SELECTED SHARE CLOSES',L+27,774,C.muted);
      mono(g,'$'+fmt(price),L+27,845,66,clock>.5?C.down:C.light);
      mono(g,signed(percentage(3.65,price),1)+'%',971,838,44,clock>.5?C.down:C.muted,'right');
      axis(g,lehBox,[0,8],[0,4,8],v=>'$'+v);
      anchorDates(g,lehPoints,lehman.map(x=>x.day),1275,crash>.98?3:2);
    });
    alpha(g,gain(t,6.93,7.36,8.25,8.80),()=>{
      panel(g,{x:L,y:1394,w:R-L,h:113},C.down);
      tag(g,'15 SEP 2008',L+24,1438,C.down,24);
      headline(g,'Chapter 11 filed',L+24,1490,45);
      mono(g,'BANKRUPTCY',974,1464,24,C.muted,'right');
    });
  });
  alpha(g,gain(t,5.92,6.20,8.22,8.47),()=>{
    const p=cut(lehPoints,mix(0,2/3,out(t,5.94,6.62))+(1/3)*crash);
    shadeUnder(g,p,lehBox.y+lehBox.h,crash>0?C.down:C.amber);
    stroke(g,p,crash>0?C.down:C.amber,4.2);
    p.slice(0,-1).forEach(q=>dot(g,q,4,C.muted));
    if(t<8.22)dot(g,p.at(-1),6,crash>0?C.down:C.amber);
  });
}

const rootPoint=[273,944], reserve=[615,726], run=[628,1158];
const finalLink=cubic(rootPoint,[418,944],[441,726],reserve,48);
const linkFrom=resample([...lehPoints].reverse(),48);
const secondLink=cubic(reserve,[944,740],[991,1047],run,48);
export const connection=(t)=>linkFrom.map((p,i)=>pMix(p,finalLink[i],phase(t,8.42,9.24)));
function networkNode(g,label,sub,num,x,y,w,color){
  panel(g,{x,y,w,h:153},color);
  tag(g,label,x+23,y+42,C.light,24);
  copy(g,sub,x+23,y+78,{size:26,color:C.muted});
  mono(g,num,x+23,y+127,41,color);
}
export function contagion(g,t){
  const a=gain(t,8.21,8.43,12.22,12.53);
  if(a<.002)return;
  const wire=connection(t);
  alpha(g,a,()=>{
    alpha(g,gain(t,8.80,9.31),()=>{
      mast(g,'SEPTEMBER 16, 2008','MONEY MARKETS');
      headline(g,'Losses travel.',L,350,109);
      copy(g,'Lehman debt was held in cash-like funds.',L+4,425,{size:36,color:C.muted});
      tag(g,'SCHEMATIC EXPOSURE CHAIN',L,563,C.amber,22);
    });
    stroke(g,wire,C.down,4.2);
    dot(g,wire[0],7,C.down);
    if(t>9.02){
      const flow=unit(t,9.05,9.84), at=Math.floor(flow*(wire.length-1));
      if(flow<1)dot(g,wire[at],7,C.light);
    }
    alpha(g,gain(t,9.00,9.35),()=>{
      networkNode(g,'LEHMAN','Chapter 11','15 SEP',L,945,344,C.down);
      networkNode(g,'RESERVE PRIMARY','NAV per share','$'+fmt(events.reserve.nav),584,726,416,C.down);
      tag(g,' FACE VALUE',322,799,C.muted,19);
    });
    alpha(g,gain(t,9.76,10.27),()=>{
      stroke(g,cut(secondLink,phase(t,9.76,10.90)),C.amber,3.4);
      const f=Math.floor(unit(t,10.54,11.12)*(secondLink.length-1));
      if(t>=10.54&&t<=11.12)dot(g,secondLink[f],6,C.amber);
    });
    alpha(g,gain(t,10.54,11.22),()=>{
      panel(g,{x:600,y:1158,w:400,h:145},C.amber);
      tag(g,'MONEY FUNDS',624,1210,C.light,25);
      copy(g,'Redemption pressure',624,1263,{size:27,color:C.muted});
    });
    alpha(g,gain(t,10.23,10.81),()=>{
      rule(g,L,1450,R-L);
      headline(g,'The fund breaks the buck.',L,1535,56);
      copy(g,'A share once valued at $1 was marked to 97¢.',L,1600,{size:31,color:C.muted});
    });
  });
}

export const activeIndex=(t)=>Math.max(0,pace.findLastIndex(x=>x<=t));
function ticker(g,index){
  const w=920/6;
  for(let i=0;i<6;i++){
    const x=L+i*w, hit=i===index;
    rect(g,x,1487,w-3,89,hit?'#253448':C.surface);
    rule(g,x,1487,w-3,hit?C.amber:C.rule,2);
    mono(g,'SEP '+week[i].day,x+w/2,1542,25,hit?C.light:C.muted,'center');
  }
}
function weekTrace(g,pts,b,index,t,color,stress){
  const progress=index===0?1:out(t,pace[index],pace[index]+.24);
  const u=index===0?0:(index-1+progress)/(pts.length-1);
  const p=cut(pts,u);
  shadeUnder(g,p,b.y+b.h,color);
  for(let i=1;i<p.length;i++){
    const improving=stress?p[i][1]>p[i-1][1]:p[i][1]<p[i-1][1];
    stroke(g,[p[i-1],p[i]],improving?color:C.down,4.6);
  }
  for(let i=0;i<index;i++)dot(g,pts[i],3.3,C.light);
  dot(g,p.at(-1),6,C.light);
}
export function panic(g,t){
  const i=activeIndex(t), a=gain(t,12.55,12.91,16.42,16.99);
  if(a<.002)return;
  const raw=week[i], prev=i?week[i-1]:prior;
  const s=i===0?1:out(t,pace[i],pace[i]+.24);
  const n=mix(prev.sp,raw.sp,s), v=mix(prev.vix,raw.vix,s);
  const delta=percentage(prev.sp,n), vol=v-prev.vix;
  alpha(g,a,()=>{
    mast(g,'SEPTEMBER '+raw.day+', 2008','MARKET CLOSE');
    headline(g,'Markets lurch.',L,360,105);
    tag(g,'S&P 500',L,498,C.light,32);
    mono(g,fmt(n),L,644,114);
    mono(g,signed(delta)+'%',975,620,55,direction(delta),'right');
    mono(g,s<1?'REPLAY UPDATE':'DAILY MOVE',975,658,23,C.muted,'right');
    axis(g,SPbox,[1140,1270],[1150,1200,1250],x=>x.toLocaleString('en-US'));
    alpha(g,1-phase(t,16.37,16.56),()=>weekTrace(g,weekPoints,SPbox,i,t,C.cyan,false));
    anchorDates(g,weekPoints,week.map(d=>d.day),1061,i);
    rule(g,L,1107,R-L);
    tag(g,'CBOE VIX',L,1175,C.light,27);
    mono(g,fmt(v),699,1178,46,C.light,'right');
    mono(g,signed(vol)+' pt',976,1176,30,direction(vol,false),'right');
    axis(g,Vbox,[22,38],[24,30,36],String);
    weekTrace(g,vixPoints,Vbox,i,t,C.cyan,true);
    ticker(g,i);
    const contexts=[
      'Friday close before the filing','Lehman files for Chapter 11',
      'Fed authorizes up to $85bn for AIG','S&P 500 hits the week’s closing low',
      'Equities rebound; volatility eases','Temporary money-market guarantee announced'
    ];
    copy(g,contexts[i],L+3,1638,{size:31,color:i===3?C.down:C.muted});
  });
}
export function ending(g,t){
  const compress=phase(t,16.50,17.52);
  alpha(g,gain(t,16.43,16.67),()=>{
    const wire=weekPoints.map((p,i)=>pMix(p,[mix(L,R,i/(weekPoints.length-1)),1080],compress));
    stroke(g,wire,compress<.54?C.cyan:C.amber,mix(3.9,2,compress));
  });
  alpha(g,gain(t,16.97,17.63),()=>{
    tag(g,'SEPTEMBER 2008',L,512,C.amber,28);
    headline(g,'WHEN TRUST',L,710,121);
    headline(g,'BREAKS,',L,838,121);
    headline(g,'EVERY NUMBER MOVES.',L,971,75);
    copy(g,'Lehman Brothers and the 2008 crisis',L,1248,{size:37,color:C.muted});
    mono(g,'HISTORICAL CLOSES · CBOE / FRED · SEC',L,1630,23,C.muted);
  });
}

