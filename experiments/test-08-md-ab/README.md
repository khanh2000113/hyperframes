# TEST 08-MD-A/B editable source

This project isolates the original TEST 08 PUT ON beat, F211–389 at 30 fps. The renderer reuses the source SVG composition and replaces the jacket, actor and camera slots only in the revised frame window. Each replacement checks the baseline slot before use. Version A is a frame-accurate lossless picture extraction from the baseline MP4.

| File | Responsibility |
| --- | --- |
| [DESIGN.md](DESIGN.md) | Motion direction specification authored before animation |
| `cloth.ts` | Same six glyph roles and destination garment geometry, sequential unfolding, fabric transfer and shared grip targets |
| `motion.ts` | Canonical arm and foot constraints, acting and camera offsets, source event and Foley cue adaptation |
| `render.ts` | Front-of-body garment fit, head occlusion and the return to the original worn overlay |
| `hyperframes.ts`, `index.html` | Editable native composition, rebased to a 179-frame clock |
| `audit.ts`, `verify.py` | Boundary and contact checks, export checks, synchronized comparison and contact sheet |

Build from this directory with the existing local HyperFrames 0.9.15 CLI, Chrome, Node, Python and FFmpeg.

```powershell
node '../../.agents/remotion-app/node_modules/typescript/bin/tsc' -p tsconfig.json
node build.mjs
node work/audit-bundle.mjs
python sfx.py
$env:HYPERFRAMES_NO_TELEMETRY='1'
$env:DO_NOT_TRACK='1'
$env:HYPERFRAMES_CACHE_DIR=(Join-Path (Get-Location).Path 'work/hf-cache')
$env:HYPERFRAMES_BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
$hf='../character-cross-engine-05-3/.runtime/node_modules/.bin/hyperframes.cmd'
& $hf lint .
& $hf validate .
& $hf render . --output '../../out/test 08-md-ab/test_08_md_ab_B_motion_design.mp4' --fps 30 --crf 18 --workers 2 --strict --no-gpu
python verify.py
```

The comparison places A on the left and B on the right, at full 1080 × 1920 per panel. B is the default audio track. Select the alternate track to hear A. [Output directory](<../../out/test 08-md-ab>)
