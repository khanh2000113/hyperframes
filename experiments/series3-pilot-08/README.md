# TEST 08 editable HyperFrames composition

A Day in Motion teaches four phrasal verbs in one continuous world. This native composition uses a styled SVG root drawn by the HyperFrames deterministic frame-source API. Local TypeScript is editable and the browser bundle is regenerated from it.

| File | Editable content |
| --- | --- |
| config.ts | Production format, palette and ten voice-over beats |
| route.ts, character.ts | Position, footfalls, stretch, garment contacts, expressions and return |
| objects.ts | Semantic maps, assembly, portal, anchors and reverse morph |
| direction.ts | English and Vietnamese type, physical glyph deformation and recap |
| scene.ts | Camera, clearances, environment, layer order and character rendering |
| events.ts | Event dependencies and source SFX on the shared 30 fps clock |
| index.html, hyperframes.ts | Native HTML and frame-source integration |
| extract-digit.ps1 | Local WPF source for the supplemental numeral 4 atlas |

Build and render from this directory with the checked-in source dependencies, the repo's pinned HyperFrames CLI, Chrome, FFmpeg and Python.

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
& $hf render . --output '../../out/test 08/series3_pilot_01_4_everyday_phrasal_verbs.mp4' --fps 30 --crf 18 --workers 3 --strict --no-gpu
python verify.py
python delivery.py
```

[Output directory](<../../out/test 08>) · [R&D art direction](../ART_DIRECTION_S2.md)
