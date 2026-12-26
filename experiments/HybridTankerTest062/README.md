# HybridTankerTest062

An isolated eight-second A/B integration experiment. Both masters use the same camera, inherited vessel trajectory, wake, terrain, ocean, scene light, color treatment and capture parameters. The only scene input that changes is the vessel adapter descriptor and its material configuration. The masters are silent.

## Reproduce

From `experiments/HybridTankerTest062`, use Node 26, Python, Chrome with WebGL 2, and FFmpeg with FFprobe, libx264 and drawtext. The workspace capture runtime uses HyperFrames 0.9.15, Puppeteer Core 25.19.0 and esbuild 0.28.2 from `../character-cross-engine-05-3/.runtime`. Set `TEST062_RUNTIME_ROOT` to the absolute directory containing those packages for a separate install. Set `TEST062_CHROME` to override the Chrome path. Set `TEST062_SOFTWARE_GPU=1` only when a software render is required. Compare both variants using the same backend.

```powershell
node audit.mjs
node ../character-cross-engine-05-3/.runtime/node_modules/hyperframes/bin/hyperframes.mjs lint .
node render.mjs draft
node render.mjs full
python review.py
```

Keep the composition two levels below the render root. Deliverables are written into `out/motion-rnd/test06-2-hybrid-3d-assets`. The local GLB is included, so the master render makes no network requests. Browser, GPU, font and FFmpeg versions can affect pixel or encoded hashes across hosts.

## Source map

- `adapter.mjs` provides normalization, resource initialization, draws, and source-space or canonical anchors.
- `gltf.mjs` decodes core static GLB and local JSON glTF while retaining named node paths and accumulated transforms.
- `camera.mjs` owns the shared eight-second trajectory. `composition.mjs` selects the asset descriptor and keeps the water and foam common.
- `environment/` is the Test 06.1 environment snapshot. The local graphics copy adds the GLB material branch. The procedural ship and shared environment geometry are copied from the approved baseline.
- `audit.mjs`, `render.mjs`, and `review.py` verify the adapter, render sequentially, collect measurements, and assemble A/B media.

