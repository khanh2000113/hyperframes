/** Observations in trading-session order. See DATA_SOURCES.md for the pinned source. */
export const closes=[
  {day:9, sp:1224.51,vix:25.47},
  {day:10,sp:1232.04,vix:24.52},
  {day:11,sp:1249.05,vix:24.39},
  {day:12,sp:1251.70,vix:25.66,lehman:3.65},
  {day:15,sp:1192.70,vix:31.70},
  {day:16,sp:1213.59,vix:30.30},
  {day:17,sp:1156.39,vix:36.22},
  {day:18,sp:1206.51,vix:33.10},
  {day:19,sp:1255.08,vix:32.07}
];
export const lehman=[
  {day:9,price:7.79},{day:10,price:7.25},{day:12,price:3.65},{day:15,price:.21}
];
export const events={
  filing:{day:15,chapter:11},
  reserve:{day:16,nav:.97,faceMillions:785},
  aig:{day:16,authorizedBillions:85},
  treasury:{day:19}
};
export const funding={
  premium:[[2.58,34],[3.24,49],[4.05,77],[4.80,108]],
  access:[[2.58,82],[3.24,72],[4.05,59],[4.80,44]]
};
export const percentage=(prev,next)=>(next/prev-1)*100;
export const friday=closes[3], week=closes.slice(3);

