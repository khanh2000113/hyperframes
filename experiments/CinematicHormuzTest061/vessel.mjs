import {Builder,grid,tube} from './meshes.mjs';
import {shipYaw,shipPosition} from './motion.mjs';
/** @typedef {import('./motion.mjs').V3} V3 */

/** @type {number[][]} */
const body=[[-.163,.005,.012],[-.150,.021,.016],[-.115,.027,.015],[-.055,.028,.015],[.04,.028,.015],[.104,.023,.017],[.141,.014,.020],[.166,.001,.024]];

/** Lofts a commercial tanker silhouette from hull sections. */
export function tanker(){
  const b=new Builder();
  const levels=[[-.009,.52],[-.005,.87],[.003,1],[.012,1],[.022,.94]];
  /** @param {number[]} section @param {number} row @param {number} side @returns {V3} */
  function p([x,w,d],row,side){
    const [y,s]=levels[row];
    return [x,row===4?d:y,w*s*side];
  }
  for(let i=1;i<body.length;i++){
    const a=body[i-1],c=body[i];
    for(let row=0;row<levels.length-1;row++){
      b.quad(p(a,row,1),p(a,row+1,1),p(c,row+1,1),p(c,row,1),row<2?3:4);
      b.quad(p(c,row,-1),p(c,row+1,-1),p(a,row+1,-1),p(a,row,-1),row<2?3:4);
    }
    b.quad(p(a,4,-1),p(c,4,-1),p(c,4,1),p(a,4,1),5);
  }
  for(const i of [0,body.length-1]){
    for(let row=0;row<4;row++)b.quad(p(body[i],row,1),p(body[i],row,-1),p(body[i],row+1,-1),p(body[i],row+1,1),4);
  }
  for(const [x,y,w,l] of [[-.113,.025,.044,.052],[-.122,.0335,.038,.034],[-.12,.0405,.048,.030],[-.124,.045,.037,.025]]){
    b.box([x,y,0],[l,.008,w],6);
  }
  b.box([-.140,.045,-.009],[.017,.025,.014],4);
  b.box([-.140,.054,-.009],[.019,.004,.016],3);
  b.box([-.116,.055,.006],[.0038,.026,.0038],6);
  b.box([-.116,.067,.006],[.017,.002,.002],6);
  b.box([.087,.028,.001],[.004,.021,.004],6);
  b.box([.088,.039,.001],[.012,.002,.002],6);
  b.box([-.113,.043,0],[.019,.002,.067],6);
  for(let i=0;i<8;i++){
    const z=(i-3.5)*.0054;
    b.box([-.1045,.041,z],[.0014,.0038,.0033],7);
    b.box([-.1328,.041,z],[.0013,.0038,.0033],7);
  }
  for(const sign of [-1,1]){
    for(const x of [-.127,-.119,-.110]) b.box([x,.041,.0238*sign],[.004,.0037,.0007],7);
    for(let i=0;i<24;i++){
      const x=-.099+i*.0089, w=(.027-.009*Math.max(0,(x-.079)/.05))*sign;
      b.box([x,.019,w],[.0010,.006,.0010],6);
    }
    for(const off of [-.009,-.005,.002,.006,.010]) b.box([.010,.0185,off],[.224,.0021,.0021],off>0?6:4);
    for(let i=0;i<11;i++){
      const x=-.075+i*.016;
      b.box([x,.0175,.016*sign],[.009,.004,.008],5);
      b.box([x,.020,.016*sign],[.006,.002,.006],4);
    }
    for(const x of [-.052,.002,.060]){
      b.box([x,.022,.001],[.003,.011,.007],6);
      b.box([x+.005,.027,.006*sign],[.012,.002,.025],6);
    }
    for(const x of [.116,.125,-.153]) b.box([x,.022,.009*sign],[.008,.006,.007],7);
  }
  return b.finish();
}

/** Wake paths in vessel-local kilometers. */
export function wake(){
  return [-1,0,1].map(side=>grid(7,76,(u,v)=>{
    const x=-.153-v*.85;
    const edge=side*(.010+v*.154);
    const z=edge+(u-.5)*(.024+v*(side===0?.057:.043));
    return [x,.0018,z,0,1,0,u,v,8,0,0];
  }));
}
/** @param {number} t */
export function vesselPose(t) { return {offset:shipPosition(t),angle:shipYaw,heel:.023*Math.sin(t*1.8)}; }

