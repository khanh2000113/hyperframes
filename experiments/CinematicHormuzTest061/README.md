# CinematicHormuzTest061

Original 20-second vertical documentary motion benchmark. The film uses historical IEA oil data and illustratively stages the vessel, transect, and international links.

## Reproduce

Extract the source here or into an equivalent `experiments/CinematicHormuzTest061` path two levels under a new project root. The generated asset module contains the land masks and elevations needed to render offline. Chrome uses Georgia and Segoe UI for editorial text. Requirements are Node 22+, Python with NumPy, Chrome with WebGL 2, and FFmpeg with libx264 and drawtext.

The renderer uses HyperFrames 0.9.15, Puppeteer Core 25.19.0 and esbuild 0.28.2, already available at `../character-cross-engine-05-3/.runtime` in the original workspace. For a separate installation, choose an isolated directory, install these packages there with npm, then set `TEST061_RUNTIME_ROOT` to that directory. Set `TEST061_CHROME` if Chrome is elsewhere. Set `TEST061_SOFTWARE_GPU=1` for SwiftShader if native WebGL is unavailable.

```powershell
python audio.py ../../out/motion-rnd/test06-1-cinematic-hormuz
node audit.mjs
node ../character-cross-engine-05-3/.runtime/node_modules/hyperframes/bin/hyperframes.mjs lint .
node ../../.agents/remotion-app/node_modules/typescript/bin/tsc --allowJs --checkJs --noEmit --strict --target es2022 --module nodenext contracts.d.ts motion.mjs meshes.mjs graphics.mjs geography.mjs vessel.mjs transform.mjs editorial.mjs composition.mjs
node render.mjs draft
python review.py draft
node render.mjs transitions
python review.py transitions
node render.mjs full
python review.py final
```

To regenerate the geographic module, download Natural Earth `ne_110m_land.geojson` and `ne_10m_land.geojson` from the cited v5.1.2 release into `work/`, then run `python terrain_fetch.py` and `python geodata.py`. See the geographic sources file for coverage and data terms. Frame timing and animation are deterministic. Exact pixels and encoded bytes can vary across WebGL drivers, FFmpeg builds and fonts.

## Source map

| File | Function |
|---|---|
| `index.html`, `composition.mjs` | HyperFrames entry, layer and camera orchestration |
| `motion.mjs` | Geodetic transforms, camera tracks and lens projection |
| `geography.mjs`, `geodata.py` | Registered globe, terrain grid and geographic asset preparation |
| `meshes.mjs`, `vessel.mjs` | Indexed meshes, hull loft, decks and wake |
| `transform.mjs` | Oil surface and matched path handoffs |
| `graphics.mjs`, `editorial.mjs` | Environmental lighting, material approximations and editorial overlays |
| `audio.py` | Seeded atmospheric and synchronized cue generation |
| `render.mjs`, `review.py`, `audit.mjs` | Lossless frame capture, encode, decode, transition QA and numeric verification |

