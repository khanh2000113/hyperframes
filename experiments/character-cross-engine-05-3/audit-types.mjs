import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
const dir=fileURLToPath(new URL("./",import.meta.url));
const root=path.resolve(dir,"../..");
const app=createRequire(path.join(root,".agents/remotion-app/package.json"));
const ts=app("typescript"),{build}=app("esbuild");
const shared=path.join(root,"experiments/character-typography-03/geometry.ts");
const fixed=await readFile(shared,"utf8");
const start=fixed.indexOf("function isOutlineTable");
const end=fixed.indexOf("const outlines: Record<string, Outline> = outlineData;")+"const outlines: Record<string, Outline> = outlineData;".length;
assert(start>=0&&end>start);
const prior=fixed.slice(0,start)+"const outlines: Record<string, Outline> = glyphs;"+fixed.slice(end);
const relative=file=>path.relative(root,file).replaceAll("\\","/");
const settings={strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,
  lib:["lib.es2023.d.ts","lib.dom.d.ts"],resolveJsonModule:true,skipLibCheck:true};
const entries=[path.join(root,"experiments/character-system/v1/index.ts"),path.join(dir,"hyperframes.ts"),path.join(dir,"effect-modules.d.ts")];
function diagnostics(usingPrior) {
  const host=ts.createCompilerHost(settings);
  const read=host.readFile;
  host.readFile=file=>usingPrior&&path.resolve(file)===shared?prior:read(file);
  return ts.getPreEmitDiagnostics(ts.createProgram(entries,settings,host)).map(d=>({
    code:d.code,file:d.file?relative(d.file.fileName):null,message:ts.flattenDiagnosticMessageText(d.messageText," ")
  }));
}
const before=diagnostics(true),after=diagnostics(false);
assert.deepEqual(before.map(x=>x.code),[2322]);
assert.deepEqual(after,[]);
async function snapshot(usingPrior){
  const result=await build({stdin:{resolveDir:dir,loader:"ts",contents:`
    import glyphs from "../character-typography-03/glyph-outlines.json";
    import {glyphContours,horizontalEdge,path,portalContours} from "../character-typography-03/geometry";
    import {renderCharacterSvg} from "../character-system/v1";
    import {actor} from "../typography-object-morphing-05-1/world";
    import {expressionAt} from "../typography-object-morphing-05-1/expression_track";
    const poses=Array.from({length:360},(_,f)=>renderCharacterSvg(actor(f),expressionAt(f)));
    const points=Object.keys(glyphs).map(char=>{
      const g={char,x:10,y:20,w:88,h:125,color:"#141416"};
      const base=glyphContours(g);
      const flex=glyphContours({...g,angle:18,flex:12});
      return [path(base),path(flex),horizontalEdge(base,83)];
    });
    const portal=[0,.25,.5,.75,1].map(u=>path(portalContours({char:"O",x:4,y:9,w:90,h:110,color:"#141416"},[300,340],u)));
    export default {poses,points,portal};
  `},bundle:true,write:false,platform:"node",format:"esm",
  plugins:usingPrior?[{name:"original-assignment",setup(b){b.onLoad({filter:/character-typography-03[\\/]geometry\.ts$/},()=>
    ({contents:prior,loader:"ts",resolveDir:path.dirname(shared)}));}}]:[]});
  return (await import("data:text/javascript;base64,"+Buffer.from(result.outputFiles[0].text).toString("base64"))).default;
}
const old=await snapshot(true),current=await snapshot(false);
assert.deepEqual(old,current);
const result={compiler:ts.version,before,after,changedFile:relative(shared),preservedGlyphs:current.points.length,
  preservedPortalSamples:current.portal.length,preservedCharacterSvgFrames:current.poses.length,
  paritySha256:createHash("sha256").update(JSON.stringify(current)).digest("hex")};
await writeFile(path.join(root,"out/test 05.3/typescript_validation.json"),JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify(result,null,2));

