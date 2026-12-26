# TEST 08.1 editable composition

This is the Series 3 pilot revision. The HTML registers a deterministic native HyperFrames frame source. It samples full-length project state at 30 fps and uses the approved PUT ON B frame renderer through F211–389.

| File | Editable layer |
| --- | --- |
| [DESIGN.md](DESIGN.md) | Ten-beat motion direction matrix |
| `motion.ts` | Character acting, reach envelope, camera, event timeline and B state import |
| `typography.ts` | Reading lanes, UP geometry response, return headline and recap |
| `gateway.ts` | O counter to portal and U/T to pavement contours |
| `scene.ts` | Stage, clock, mattress bend, surface occlusion and garment overlay |
| `hyperframes.ts` | Native frame-source registration |
| `audit.ts`, `verify.py`, `delivery.py`, `compare.py` | Pose and cue audit, encoded verification, remux and comparison |

Run from this directory with the existing local CLI, Node, Chrome, Python and FFmpeg.

```powershell
node '../../.agents/remotion-app/node_modules/typescript/bin/tsc' -p tsconfig.json
node build.mjs
node audit.mjs
python sound.py
$env:HYPERFRAMES_NO_TELEMETRY='1'
$env:DO_NOT_TRACK='1'
$env:HYPERFRAMES_CACHE_DIR=(Join-Path (Get-Location).Path 'work/hf-cache')
$env:HYPERFRAMES_BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
$hf='../character-cross-engine-05-3/.runtime/node_modules/.bin/hyperframes.cmd'
& $hf lint .
& $hf validate .
& $hf render . --output '../../out/test 08.1/series3_pilot_01_4_everyday_phrasal_verbs_v2.mp4' --fps 30 --crf 18 --workers 3 --strict --no-gpu
python verify.py
python delivery.py
python compare.py
```

[Deliverables and evidence](<../../out/test 08.1>)
