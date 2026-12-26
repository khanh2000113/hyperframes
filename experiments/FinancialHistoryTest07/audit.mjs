import assert from 'node:assert/strict';
import {closes,events,friday,funding,lehman,percentage,week} from './data.mjs';
import {activeIndex,connection,lehPoints,pace,weekPoints} from './scenes.mjs';
import {C,direction,keyed,signed} from './visual.mjs';
assert.equal(signed(percentage(3.65,.21),1),'−94.2');
assert.equal(signed(percentage(week[0].sp,week[1].sp)),'−4.71');
assert.equal(signed(percentage(week[2].sp,week[3].sp)),'−4.71');
assert.equal(signed(percentage(week[4].sp,week[5].sp)),'+4.03');
assert.equal(Math.min(...week.map(x=>x.sp)),1156.39);
assert.equal(Math.max(...week.map(x=>x.vix)),36.22);
assert.equal(friday.lehman,3.65);
assert.equal(lehman.at(-1).day,events.filing.day);
assert(closes.every((v,i)=>!i||v.day>closes[i-1].day));
assert.equal(keyed(5.4,funding.premium),108);
assert.equal(keyed(5.4,funding.access),44);
assert.equal(direction(1,false),C.down);
assert.equal(direction(-1,false),C.up);
assert.equal(direction(-1,true),C.down);
assert.equal(direction(1,true),C.up);
assert.equal(direction(0),C.muted);
assert.deepEqual(connection(8.42)[0],lehPoints.at(-1));
assert.deepEqual(connection(9.24)[0],[273,944]);
assert.deepEqual(connection(9.24).at(-1),[615,726]);
for (const i of pace.keys()) assert.equal(activeIndex(pace[i]),i);
let max=0;
for(let frame=494;frame<=558;frame++){
  const before=connection((frame-1)/60),next=connection(frame/60);
  max=Math.max(max,...next.map((p,i)=>Math.hypot(p[0]-before[i][0],p[1]-before[i][1])));
}
assert(max<35);
console.log(JSON.stringify({closePoints:weekPoints.length,networkPathSamples:connection(9.24).length,
  maxNetworkPointMotionPerFramePx:max,checks:'verified sign, derivation, order, stable priced/model endpoints and shared root'}));

