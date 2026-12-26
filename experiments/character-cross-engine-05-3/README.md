# TEST 05.3 — Character System cross-engine integration

The six-second benchmark uses the installed HyperFrames 0.9.15 CLI to render one native HTML composition. An adapter registers a frame source with the HyperFrames runtime. The frame source samples the Character System V1.0 rig and two original Canvas effect modules. An ordinary browser opening the HTML directly lacks the HyperFrames runtime that supplies the seek clock.

- `index.html` declares the composition, layer order and SFX track.
- `hyperframes.ts` connects the runtime seek clock to the reusable character and effects.
- `effects.ts` renders the published effect modules and maps the card's actual painted geometry to shared hand and UI anchors.
- `motion.ts` defines the event clock, run/brake handoff and character targets.
- The TypeScript audit restores the old glyph JSON assignment in memory, proves the diagnostic, and compares runtime outputs with the checked-in correction.

## Art direction

See the [TEST 05.3 art direction review](<../../out/test 05.3/ART_DIRECTION_REVIEW.md>) and the [current Series 2 R&D art direction](../ART_DIRECTION_S2.md).

## Reproduce locally

Run from this directory. The optional npm step restores only the pinned TEST 05.3 HyperFrames runtime if dependencies are absent. The installation and all outputs use experiment-local paths.

```powershell
npm.cmd ci --prefix .runtime --ignore-scripts --no-audit --no-fund
node build.mjs
python sound.py
node audit-types.mjs
node browser-audit.mjs
node remotion-smoke.mjs
$env:HYPERFRAMES_NO_TELEMETRY = '1'
$env:DO_NOT_TRACK = '1'
$env:HYPERFRAMES_CACHE_DIR = (Join-Path (Get-Location).Path 'work/hf-cache')
$env:HYPERFRAMES_BROWSER_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
& '.runtime/node_modules/.bin/hyperframes.cmd' check . --samples 5
& '.runtime/node_modules/.bin/hyperframes.cmd' render . --output '../../out/test 05.3/reanimate_character_cross_engine_test_05_3.mp4' --fps 30 --crf 18 --workers 2 --strict --no-gpu
python verify.py
```

The native CLI rendered the final file with its own audio mixer and encoder. [Deliverables](<C:/Github/hyperframes/out/test 05.3>)
