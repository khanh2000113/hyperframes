import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {copyFile,writeFile,readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const dir=fileURLToPath(new URL("./",import.meta.url));
process.chdir(dir);
const file="native-samples/frame-00-at-0s.png";
function pixels(name) {
  const result=execFileSync("ffmpeg",["-v","error","-i",name,"-f","rawvideo","-pix_fmt","rgba","-"],{maxBuffer:8*1024*1024});
  assert.equal(result.length,1320*1010*4);
  return createHash("sha256").update(result).digest("hex");
}
const first=pixels(file);
const alternate=pixels("native-samples/frame-01-at-0.133s.png");
const repeated=pixels("native-repeat/frame-00-at-0s.png");
const remotion=pixels("semantic_motion_remotion.png");
assert.equal(first,repeated);
assert.equal(first,remotion);
assert.notEqual(first,alternate);
const nativeAlt=await readFile("semantic_motion_validation.svg","utf8");
assert(nativeAlt.includes("Semantic Motion System V1.0")&&nativeAlt.includes("TIRE TO O"));
await copyFile(file,"semantic_motion_validation.png");
await writeFile("rendering_validation.json",JSON.stringify({
  width:1320,height:1010,encoding:"PNG",native:"HyperFrames CLI 0.9.15 snapshot with frame-source adapter",
  comparison:"Remotion companion renderStill, frame 0",nativeRgba:first,nativeAlternateRgba:alternate,
  nativeRepeatedRgba:repeated,remotionRgba:remotion,repeatIdentical:true,alternateDistinct:true,crossEnginePixelsIdentical:true
},null,2)+"\n");
console.log("Native repeat and both engines have identical decoded RGBA at frame 0.");

