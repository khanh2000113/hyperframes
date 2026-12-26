# Continuous Motion Composer V1.0

TEST 07 uses one absolute frame clock to connect Character System V1.0, Semantic Motion System V1.0, a shared camera and Sound Design V2+. The composer samples existing controller and object functions. It leaves character and contour solving in their respective packages.

## Entry points

- `composer.ts` exports `createComposer(input)` and `cameraTrack(keys)`. Input includes a MotionClock, duration in frames, ordered action controllers and boundary event IDs, object samplers, expression sampler, facing and camera functions. The camera receives the sampled actor root and objects.
- `sample(frame)` returns the active action, entry and completion frames, pose, root velocity, facing, expression, locks, semantic object geometry and state, camera and current events. `handoffs` contains both boundary samples with V1 continuity checks. `cues` contains sample-addressable sound cues.
- `config.ts` contains the scene configuration. `events.ts` defines frame-ordered events and dependencies. `character.ts`, `route.ts`, `objects.ts` and `scene.ts` contain this benchmark's editable choreography, contour mapping, camera and staging.
- `index.html` and `hyperframes.ts` connect the deterministic scene sampler to native HyperFrames. `build.mjs` bundles those sources and writes the event export used by the unchanged Series 2 mixer.

## Compose another action chain

1. Use one set of world coordinates and a shared `createMotionClock`. Give every action a stable ID and a clock event. Supply the existing V1 controller or a small authored adapter.
2. For an action boundary, let both controllers sample their shared endpoint and adjacent frames. Match the pose, root, active locks and measured velocity across the cut. Use the existing handoff allowlist for intentional contact acquisitions or releases.
3. Give each persistent prop a stable ID and a sampler. Use the part geometry and the same anchors for drawing and contact. For a geometry transition, finish the first shape in world space and supply its actual contours to the receiving mapping.
4. Keep camera and expression callbacks deterministic. Use the existing motion events for expression changes, prop readiness and SFX. The host draws the returned state at the frame requested by the renderer.

The TEST 07 lift, carry, lower and seat posture are authored combinations of existing grounded locomotion and anchors. They are examples of composer inputs. New layouts still require reachable hand targets, deliberate path and footfall placement, and a checked seat height.

## Rebuild and verify

Run from this V1 directory with the local TEST 05.3 HyperFrames 0.9.15 CLI, Chrome, FFmpeg, FFprobe and Python available.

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
& $hf lint . --json
& $hf render . --output '../../../out/test 07/continuous_semantic_motion_test_07.mp4' --fps 30 --crf 18 --workers 2 --strict --no-gpu
python verify.py
```

[Benchmark deliverables](<../../../out/test 07>) · [Series 2 art direction](../../ART_DIRECTION_S2.md)
