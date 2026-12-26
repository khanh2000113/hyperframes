# Semantic Motion V1.0 index

| Need | Source / public entry |
| --- | --- |
| Local glyph extraction | `extract-glyphs.ps1` |
| Atlas layout, splits and SVG paths | `geometry.ts` |
| Prepared contour interpolation | `morphing.ts` |
| DOOR, STAIRS and BIKE definitions | `mappings.ts` and `semantic_registry.json` |
| Per-part assembly and lock states | `assembly.ts` |
| Physical anchors and Character V1 motion | `interactions.ts` |
| Supplemental cycle hardware | `object-svg.ts` |
| Reverse transformation | `reverse.ts` |
| Shared motion and SFX events | `events.ts` |
| Runtime exports | `index.ts` |

## Compose a semantic beat

1. Lay out the glyphs with `typeset`, or pass your own positioned outlines. Construct a mapping with `mappedPart` or one of the three authored recipes.
2. Define contact, start, lock and activation IDs with `createMotionClock`. Declare dependencies on the earlier state. Use the same event ID when a plant directly starts the next component.
3. Prepare the assembly once with `prepareAssembly(mapping, clock, options)`. Sample it at the host frame, serialize each part with `svgPath`, and render with even-odd fill. Use `motion.transform` for local origin/scale/rotation and `motion.project` for a shared prop-specific projection.
4. Feed the painted boundary or shared prop anchor into the Character V1 controller. For instance, `edgeHand(frame => assembly.sample(frame).parts[0].contours, y)` samples an edge in world space. The host supplies reachable character motion and binds grip/release to the same clock via `bindHand`.
5. To resolve into type, pass the selected object's outline, target glyph contours and release/lock events to `prepareReverseMorph`. Pass the same event frame to Sound Design V2+ through `series2CueMap`. Camera framing remains a compositor decision.

[Working authored fixtures](validation/fixtures.ts) · [Semantic registry](semantic_registry.json)

## Reproduce the compact validation

Run from this V1 directory. The native snapshot uses the HyperFrames 0.9.15 CLI already installed under TEST 05.3. The local Remotion companion supplies the other still.

```powershell
node '../../../.agents/remotion-app/node_modules/typescript/bin/tsc' -p tsconfig.json
node validation/check.mjs
node validation/build-sheet.mjs
node validation/remotion.mjs
$env:HYPERFRAMES_NO_TELEMETRY='1'
$env:DO_NOT_TRACK='1'
$env:HYPERFRAMES_CACHE_DIR=(Join-Path (Get-Location).Path 'validation/cli-cache')
$env:HYPERFRAMES_BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
$hf='../../character-cross-engine-05-3/.runtime/node_modules/.bin/hyperframes.cmd'
& $hf lint validation --json
& $hf snapshot validation --at 0,0.133333 --no-end --output validation/native-samples --json
& $hf snapshot validation --at 0 --no-end --output validation/native-repeat --json
node validation/verify-rendering.mjs
```

[Validation sheet](validation/semantic_motion_validation.png) · [Editable SVG sheet](validation/semantic_motion_validation.svg) · [Acceptance and readiness](ACCEPTANCE_AND_PROVENANCE.md)
