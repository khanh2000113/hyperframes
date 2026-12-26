# Character Master V1.0

Series 2 R&D uses TEST 05.1 as its approved visual baseline. The locked body comes from the same two-link rig as TEST 04.1. The master adds the seven TEST 05.1 face presets and uses its verified uniform scale. Technical status is recorded separately for each reusable action.

[TEST 05.1 baseline MP4](<C:/Github/hyperframes/out/test 05.1/reanimate_typography_object_morphing_test_05_1.mp4>) · [Versioned source entry point](C:/Github/hyperframes/experiments/character-system/v1/index.ts)

## Locked identity

| Property | V1 value |
| --- | --- |
| Head | White circle, local center (0, 13), radius 62 |
| Silhouette | Original violet-tinted torso path, collar, shoulder and hip anchors, toe lengths, and local limb lengths |
| Stroke | Ink `#141416`, width 8 in local units, round caps and joins. Collar width 5 |
| Shirt | `#E8DDF9` |
| Series palette | Paper `#F7F6F2`, violet `#6D28D9` |
| Head-to-body design proportions | 124-unit head diameter to 367-unit neutral design height |
| Face | Two ink ellipses at head-local y = −8 and one quadratic mouth at y = 20, with a 3.4-unit rounded stroke. Presets control gaze, eye shape, mouth width, curvature and opening |
| Scale default | `0.5015` as used in TEST 05.1, exactly 85% of `0.59` in the source and audit |

`geometry.ts` exposes the frozen geometry snapshot, the shared solver and the SVG body renderer. The verification script checks the source hashes of the rig and expression presets before validating pose parity. Scale belongs to the controller configuration and remains fixed across a continuous action sequence. Camera projection can change independently.

For the historical faceless presentation, use `renderCharacterSvg(pose, "faceless")`. Earlier rig and experiment files retain their original versions. The face-enabled V1 master is the default for prospective R&D work. Main Production has a separate promotion decision.
