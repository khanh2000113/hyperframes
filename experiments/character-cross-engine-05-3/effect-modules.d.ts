declare module "#effect-card" {
  const effect: {meta:{id:string;version:string};create(canvas:HTMLCanvasElement,opts:Record<string,unknown>):{
    fps:number;frameCount:number;renderFrame(frame:number):void
  }};
  export default effect;
}
declare module "#effect-lock" {
  const effect: {meta:{id:string;version:string};create(canvas:HTMLCanvasElement,opts:Record<string,unknown>):{
    fps:number;frameCount:number;renderFrame(frame:number):void
  }};
  export default effect;
}
declare module "#effect-type" {
  export function fitText(ctx:CanvasRenderingContext2D,text:string,box:[number,number,number,number],
    appearance:Record<string,unknown>,settings:Record<string,unknown>):void;
}

