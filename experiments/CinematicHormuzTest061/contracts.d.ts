export {};
declare global {
  interface Window {
    __hyperframes?: {registerFrameSource(source:{element:Element,ready:Promise<unknown>,sourceRange:{start:number,duration:number,fps:number},render:(t:number,signal:AbortSignal)=>void}):void};
    hormuz?: {time(t:number):void;viaRuntime:boolean;renderer:string};
  }
}

