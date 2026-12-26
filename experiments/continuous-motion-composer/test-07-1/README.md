# TEST 07.1 editable composition

The revision shares the original TEST 07 composer and the versioned Character and Semantic Motion packages. `direction.ts` controls the letter fields, `scene.ts` owns the layer order and camera, and `objects.ts` retimes and rotates the existing BOX and CHAIR mappings at their intermediate states. The route, pelvis preference, feet and sound cues are authored in `route.ts`, `character.ts` and `events.ts`.

Run from this directory with the local native HyperFrames CLI, Chrome, Python and FFmpeg.

```powershell
node '../../../.agents/remotion-app/node_modules/typescript/bin/tsc' -p tsconfig.json
node audit.mjs
node build.mjs
python sound.py
$env:HYPERFRAMES_NO_TELEMETRY='1'
$env:DO_NOT_TRACK='1'
$env:HYPERFRAMES_CACHE_DIR=(Join-Path (Get-Location).Path 'work/hf-cache')
$env:HYPERFRAMES_BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
$hf='../../character-cross-engine-05-3/.runtime/node_modules/.bin/hyperframes.cmd'
& $hf render . --output '../../../out/test 07.1/continuous_semantic_motion_test_07_1.mp4' --fps 30 --crf 18 --workers 2 --strict --no-gpu
python verify.py
python comparison.py
```

The side-by-side sheet uses matched frames from the two encoded masters. `spatial_comparison.json` reports the two measured foreground dimensions. The larger included angles in `contact_and_transition_evidence.json` indicate straighter knees, with 180° denoting a straight leg.

[TEST 07.1 deliverables](<../../../out/test 07.1>) · [Series 2 R&D art direction](../../ART_DIRECTION_S2.md)
