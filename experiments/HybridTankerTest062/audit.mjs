import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {decodeGltf} from './gltf.mjs';
import {createAsset,posePoint} from './adapter.mjs';
import {sample} from './camera.mjs';
import {tanker} from './environment/vessel.mjs';

const asset=await readFile(new URL('./assets/oil-tanker.glb',import.meta.url));
const size=asset.readUInt32LE(12), doc=JSON.parse(asset.subarray(20,20+size));
const glb=await decodeGltf(asset);
assert.equal(glb.hierarchy.length,20);
assert.equal(glb.primitives.reduce((s,p)=>s+p.indices.length/3,0),46244);

// Feed the same licensed model into the JSON glTF branch with an external local BIN.
const bin=asset.subarray(28+size);
doc.buffers[0].uri='tank-test.bin';
let resolved=0;
const gltf=await decodeGltf(Buffer.from(JSON.stringify(doc)),{resolve:async name=>{
  assert.equal(name,'tank-test.bin');resolved++;return bin;
},materialOverrides:{'Red hull paint':{rough:.54}}});
assert.equal(resolved,1);
assert.deepEqual(gltf.primitives,glb.primitives);
assert.deepEqual(gltf.hierarchy,glb.hierarchy);
assert.equal([...gltf.materials.values()].find(x=>x.name==='Red hull paint').rough,.54);
const rooted=structuredClone(doc);
rooted.nodes[19].translation=[10,5,3];
rooted.nodes[19].scale=[2,3,4];
const moved=await decodeGltf(Buffer.from(JSON.stringify(rooted)),{resolve:async()=>bin});
const p=glb.primitives[0].positions,q=moved.primitives[0].positions;
assert.deepEqual([...q.subarray(0,3)],[p[0]*2+10,p[1]*3+5,p[2]*4+3]);
assert(Math.abs(Math.hypot(...moved.primitives[0].normals.subarray(0,3))-1)<1e-12);

const calls=[];
const mock={mesh:()=>({draw:()=>calls.push('draw')}),transform:(...v)=>calls.push(v),finish:()=>{}};
const proc=await createAsset(mock,{kind:'procedural',mesh:tanker()},
  {forward:[0,0,1],up:[0,1,0],targetLength:1,contactHeight:0,anchors:{probe:{space:'source',point:[0,0,0]}}});
assert(Math.abs(proc.inspection.normalizedBounds.size[0]-1)<1e-6);
assert.deepEqual(proc.inspection.basis,[[0,0,1],[0,1,0],[-1,0,0]]);
const pose=sample(319).pose;
proc.draw(pose);
assert.deepEqual(calls,[ [pose.offset,pose.angle,pose.heel],'draw']);
assert.deepEqual(proc.anchor('probe',pose),posePoint(proc.inspection.anchors.probe,pose));
assert.throws(()=>proc.anchor('missing',pose),/Unknown anchor/);
console.log('GLB and local-resource JSON glTF equivalence, nested TRS, material overrides, axis remap, scale and attachment checks passed.');

