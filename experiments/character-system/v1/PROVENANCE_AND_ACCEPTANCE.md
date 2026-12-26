# Character System V1.0 provenance and acceptance

## Source audit

| Source | What V1 uses |
| --- | --- |
| `examples/core-verb-get/src/Art.tsx` | Production lineage for Series 2 head, torso and contour style. TEST 04.1's manifest documents the derivation |
| `experiments/character-typography-04/rig.ts` | Direct reuse of the geometry, two-link solver and SVG body. Hash pinned in the V1 geometry module |
| `experiments/character-typography-04-1/world.ts`, `events.json` | Adapted shared grip, foot-lock and platform-relative contact ideas, plus event-linked image and sound. Original W, S and portal choreography remains in the experiment |
| `experiments/typography-object-morphing-05/world.ts` and `geometry.ts` | Adapted hinge projection and prop anchor relationships. Glyph contour splitting, vehicle displacement and camera stations remain separate composition inputs |
| `experiments/typography-object-morphing-05-1/character_scale.json`, `expressions.ts`, `face.tsx`, `expression_track.ts` | Direct scale and pose presets, adapted SVG face adapter and event-bound blends. Local eye and mouth conventions match the baseline |
| `experiments/typography-object-morphing-05-1/world.ts` | Extracted stance/swing interpolation, pelvis height, arm swing, reach envelope, mount and ride. All shot-specific routes, footfall coordinates, pedal cadence and camera timings remain caller inputs |
| HyperFrames registry and Reanimate effect library index | Compatibility surveyed against camera/layout/portal candidates. No effect module is required by V1. Effect Library integration remains UNVERIFIED |

## Independent verification

- **Identity and expression VERIFIED.** Checked the locked rig and preset hashes. Across 360 baseline poses and the independent gait fixture, the maximum local bone-length error was 4.1 × 10⁻¹³. All tested samples kept scale 0.5015. The V1 face produced the same baseline parameters to floating-point precision, including three blinks, and zero head attachment error.
- **Locomotion PARTIAL overall.** Idle, grounded gait, braking and climbing have reusable controls. The extracted foot sampler reproduced TEST 05.1's 258 walking/climbing frames to within 1.2 × 10⁻¹³ world units. The independent gait route, moving-platform fixture and re-solved tread contacts recorded zero plant error. Jump has a reusable arc only. Standalone landing, bracing and automatic gait/terrain selection remain candidates. TEST 05.1's original heel-to-toe audit recorded up to 0.56 units of transient stair swing penetration.
- **Context interaction PARTIAL overall.** The reusable door projection matched baseline positions exactly. Glyph, lever, rotating platform, bars, pedals and saddle contacts met their sampled targets. Mounting and seated cycling reproduced the baseline rig pose to within 4.9 × 10⁻¹³ world units. Traversal clearance, push/pull body loading and the dismount remain composed shot behavior.
- **Handoffs VERIFIED for the named fixtures.** Run to brake, grab to pull, pull to release, stair to deck walking, and mounting to riding passed position, scale, contact continuity and adjacent pelvis velocity checks. All five had zero pose delta at the shared frame. The largest finite-difference velocity delta was 3.10 world units per frame at the stair-to-deck handoff, inside the fixture's 4-unit limit. Flight-related handoffs remain UNVERIFIED.
- **Remotion VERIFIED.** The V1 SVG adapter produced the compact pose sheet through the installed Remotion companion and local Chrome. Native HyperFrames runtime integration remains UNVERIFIED.
- **Physical Typography and Typography-to-Object Morphing VERIFIED at the contact boundary.** The test samples the actual D outline and deformation, the projected door lever, and TEST 05.1 bicycle anchors. The host continues to own glyph morph and camera timing.
- **Sound Design V2+ offline route VERIFIED.** The new clock adapter reproduced all 37 starting samples in the TEST 05.1 cue sheet. The unmodified local mixer successfully consumed its serialized map and produced sample-for-sample identical 48 kHz stereo PCM against the locally retained TEST 05.1 mix.

The strict transitive TypeScript check surfaced a pre-existing contour JSON tuple typing error in `experiments/character-typography-03/geometry.ts`. The public entry point passed esbuild bundling, the executable fixtures and the Remotion still render.

[Validation sheet](C:/Github/hyperframes/experiments/character-system/v1/validation/character_validation_sheet.png) · [Numerical results](C:/Github/hyperframes/experiments/character-system/v1/validation/validation_results.json) · [Action registry](C:/Github/hyperframes/experiments/character-system/v1/character_registry.json)
