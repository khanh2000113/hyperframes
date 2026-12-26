import {phase, unit} from './motion.mjs';

const lime='#D9FF43', white='#F4F4F5', silver='#B0B9C8';
const mono='Consolas, monospace', display='"Bahnschrift", "Arial", sans-serif';
const SCHEDULE=[
  {start:0, end:1.8, show:.28, label:'TIME', amount:'A YEAR', detail:'IN MOTION.'},
  {start:1.8,end:4.4,show:2.20,label:'YOUR SOUND',amount:'48,620',detail:'minutes.'},
  {start:4.4,end:7.2,show:4.78,label:'YOUR DIGITAL LIFE',amount:'1,284',detail:'hours online.'},
  {start:7.2,end:10,show:7.69,label:'YOUR MEMORIES',amount:'2,406',detail:'moments captured.'},
  {start:10,end:12.4,show:10.39,label:'BEYOND THE YEAR',amount:'365 days.',detail:'One story.'},
  {start:12.4,end:15,show:13.30,label:'THE NEXT CHAPTER',amount:'MAKE IT',detail:'COUNT.'},
];

/** @param {CanvasRenderingContext2D} ctx @param {string} str @param {number} x @param {number} y @param {number} spacing */
function track(ctx,str,x,y,spacing){
  for(const c of str){ctx.fillText(c,x,y); x+=ctx.measureText(c).width+spacing;}
}
/** @param {CanvasRenderingContext2D} ctx @param {number} t */
export function editorial(ctx,t) {
  const shot=SCHEDULE.findIndex(s=>t<s.end);
  const s=SCHEDULE[Math.max(0,shot<0?5:shot)];
  const footer=1658;
  ctx.clearRect(0,0,1080,1920);
  ctx.save();
  const veil=phase(t,10.24,10.62)*(1-phase(t,11.09,11.53));
  if(veil>0){
    const shade=ctx.createLinearGradient(0,1270,0,1560);
    shade.addColorStop(0,'rgba(9,9,11,0)');
    shade.addColorStop(1,'rgba(9,9,11,.84)');
    ctx.globalAlpha=veil;
    ctx.fillStyle=shade;
    ctx.fillRect(0,1270,1080,400);
    ctx.globalAlpha=1;
  }
  ctx.fillStyle=white;
  ctx.font='700 31px '+display;
  track(ctx,'A YEAR IN MOTION',76,146,2.6);
  ctx.font='22px '+mono;
  ctx.fillStyle=silver;
  ctx.textAlign='right';
  ctx.fillText('2026 / 2027',1004,146);
  ctx.textAlign='left';
  ctx.fillStyle='#778093';
  ctx.globalAlpha=.44;
  ctx.fillRect(76,181,928,1);
  ctx.fillRect(76,footer,928,1);
  ctx.globalAlpha=1;
  // All marks stay inside the title-safe guide. The subject can pass outside it.
  ctx.strokeStyle='rgba(176,185,200,.32)';
  ctx.lineWidth=1.15;
  ctx.beginPath();
  for(const x of [76,1004]) for(const y of [460,1200]){
    ctx.moveTo(x,y+(y===460?19:-19)); ctx.lineTo(x,y); ctx.lineTo(x+(x===76?19:-19),y);
  }
  ctx.stroke();

  ctx.font='23px '+mono;
  ctx.fillStyle=silver;
  track(ctx,'FICTIONAL DEMO DATA',76,1711,1.6);
  ctx.textAlign='right';
  ctx.fillText('MOTION R&D   /   06',1004,1711);
  ctx.textAlign='left';
  for(let i=0;i<6;i++) {
    const p=unit(t,SCHEDULE[i].start,SCHEDULE[i].end);
    const x=76+i*157;
    ctx.fillStyle='rgba(176,185,200,.24)';
    ctx.fillRect(x,1747,143,2);
    ctx.fillStyle=i===shot?lime:'#7b8291';
    ctx.fillRect(x,1747,143*p,2);
  }

  const a=phase(t,s.start,s.start+.28);
  const page=shot===5?'06':String(Math.max(0,shot)+1).padStart(2,'0');
  ctx.globalAlpha=a;
  ctx.fillStyle=lime;
  ctx.fillRect(76,256,12,12);
  ctx.font='24px '+mono;
  track(ctx,page+' / '+s.label,105,270,2.8);
  const leave=shot===5?1:1-phase(t,s.end-.29,s.end-.025);
  const open=phase(t,s.show,s.show+.39);
  const base=1460+23*(1-open);
  ctx.globalAlpha=open*leave;
  const isTitle=shot===0, isFinal=shot===5;
  ctx.fillStyle=isFinal?white:lime;
  ctx.font=(isTitle||isFinal?'700 132px ':shot===4?'700 130px ':'700 174px ')+display;
  ctx.fillText(s.amount,68,base);
  ctx.fillStyle=isFinal?lime:white;
  ctx.font=(isTitle||isFinal?'700 108px ':'500 69px ')+display;
  ctx.fillText(s.detail,72,base+(isTitle||isFinal?105:83));
  ctx.restore();
}

