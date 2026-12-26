import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {readFile} from "node:fs/promises";
import path from "node:path";
const dir=fileURLToPath(new URL("../",import.meta.url));
const root=path.resolve(dir,"../../..");
const require=createRequire(path.join(root,".agents/remotion-app/package.json"));
const {build}=require("esbuild");
process.chdir(dir);

const refCode=`
export const original={
  mappedAt(f) {
    const first=phase(f,e.doorDeform,e.doorAssemble-5);
    const second=phase(f,e.doorDeform+3,e.doorAssemble-2);
    const third=phase(f,e.doorDeform+6,e.doorAssemble);
    const fourth=phase(f,e.doorDeform+8,e.doorAssemble);
    const project=c=>c.map(p=>p.map(q=>doorProject(q,f)));
    const outline=frame(first);
    outline.forEach(c=>c.forEach(p=>{p[0]+=pressDoor(p,f);}));
    const bikeFirst=phase(f,e.bikeDeform,e.wheelSeat);
    const bikeSecond=phase(f,e.bikeDeform+3,e.bikeAssemble);
    const bikeThird=phase(f,e.bikeDeform+6,e.bikeAssemble);
    const carry=[bikeTravel(f),0];
    return [
      [outline,project(panel(second,[0,0],12)),...hingeShapes.map((p,i)=>p(third,[0,0],i===0?27:-13)),project(grip(fourth,[0,0],17))],
      stairParts.map((p,i)=>p(phase(f,stairStart(i),stairEnd(i)),[0,0],17+i*2)),
      [wheels[0](bikeFirst,carry,-10),wheels[1](bikeFirst,carry,25),
       post(bikeSecond,[0,0],19).map(c=>c.map(([x,y])=>[x+carry[0],y])),
       backFrame(bikeSecond,[0,0],16).map(c=>c.map(([x,y])=>[x+carry[0],y])),
       frontFrame(bikeThird,[0,0],22).map(c=>c.map(([x,y])=>[x+carry[0],y])),
       fork(bikeThird,[0,0],39).map(c=>c.map(([x,y])=>[x+carry[0],y]))]
    ];
  },
  reverseAt(f) {
    const peel=phase(f,e.wheelRelease,e.letterSeat);
    return reverse(peel,[bikeTravel(f)*(1-peel),0],49);
  }
};
`;
const result=await build({entryPoints:["validation/audit.ts"],bundle:true,platform:"node",format:"esm",write:false,
  plugins:[{name:"archived-morph-source",setup(builder){
    builder.onResolve({filter:/^#legacy05(1)?$/},args=>({path:args.path,namespace:"legacy"}));
    builder.onLoad({filter:/.*/,namespace:"legacy"},async({path:id})=>{
      const archived=path.resolve(dir,"../../typography-object-morphing-"+(id==="#legacy05"?"05":"05-1"));
      const source=await readFile(path.join(archived,"index.tsx"),"utf8");
      const cutoff=source.indexOf("function Shape");
      if(cutoff<0) throw new Error("Archived shape definitions not located");
      const header=source.slice(0,cutoff).split(/\r?\n/).filter(line=>
        !/^import .*from "(?:remotion|.*\/rig|\.\/face|\.\/expression_track)";/.test(line)).join("\n");
      return {contents:header+refCode,resolveDir:archived,loader:"ts"};
    });
  }}]});
await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64")).catch(error=>{
  console.error(error.message);
  process.exitCode=1;
});

