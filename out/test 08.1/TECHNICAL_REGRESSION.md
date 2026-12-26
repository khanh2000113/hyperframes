# TEST 08.1 technical regression and remaining limitations

All pose and object checks below were run on 840 sampled frames. Encoded checks were run on the actual native HyperFrames 0.9.15 master. The master took 93.78 seconds for the local render invocation. No credit measure was available.

| Gate A criterion | Status | Evidence |
| --- | --- | --- |
| 1. Character geometry | PASS | Same canonical renderer, local joint lengths, head and torso outlines, and head-local face track |
| 2. Character scale | PASS | 0.5015 in all sampled frames |
| 3. Reachable joint targets | PARTIAL | Active targets solve exactly. Some unconstrained hand targets use the canonical reach cap. Maximum nominal-to-solved discrepancy is 16.35 world units and originates in the source acting |
| 4. Hand contacts | PASS | Zero measured locked residual, including opening touch and garment grip |
| 5. Foot plants | PASS | 628 planted samples, zero solver residual and maximum world-space target drift below 6 × 10⁻¹⁴ units |
| 6. Garment attachment | PASS | Approved B owns the entire dressing interval. Later outfit drawing follows the solved torso and shoulders |
| 7. Object continuity | PASS | Retained source bed, jacket and house states. The portal state contains the actual O, U and T contours drawn on each frame |
| 8. Action handoffs | PASS | All 13 composer action checks passed. Pose, root and camera line up with the source at F210, 211, 388, 389 and 390 |
| 9. Semantic deformation | PASS | Existing contour interpolation supplies editable jacket, opening and house paths. O retains two contours through the portal growth |
| 10. Event causality | PASS | Touch before bed fold, alarm before response, sole plant before UP stretch, garment lock before grip, open before traversal, brake before pivot, entry before reverse. B’s cue definitions match exactly |
| 11. Camera continuity | PASS | All 840 frames share the same world. Camera-center displacement peaks at 5.01 world units per frame. Native visual samples cover both sides of the crossing |
| 12. Deterministic rendering | PASS | Out-of-order SVG samples reproduce identical strings. All 179 frames of approved B match the imported source-render strings and sampled states exactly. Seven decoded B correspondence samples differ by at most 0.088 mean luma levels after separate encodes |
| 13. Encoded SFX alignment | PASS | All 52 cue attacks measured zero sample lag within the tested range. Minimum correlation 0.98162. Approved B’s 286,400 corresponding source PCM samples per channel match exactly |
| 14. Blank-frame detection | PASS | No blank or black intervals in 840 fully decoded frames |
| 15. Audio clipping and headroom | PASS | Zero clips and −17.27 dBTP. AAC-LC stereo at 48 kHz in the container. Separate 16-bit stereo PCM SFX WAV |
| 16. Correct export specifications | PASS | 1080 × 1920 at 30 fps, 840 frames, exactly 28.000 seconds, H.264 yuv420p at CRF 18. The silent master has identical H.264 packets |
| 17. Loop seam continuity | PASS | Decoded F835–839 and F0–5 reviewed as a window. Mean eight-bit luma step tapers from 0.565 to 0.020 approaching the seam, is 0.064 across F839 → F0, and starts the next cycle at 0.008 before increasing to 0.298. The 4 and the resting silhouette bridge the seam |

## Remaining limitations

- The jacket and scene depth are authored 2D treatments. Foreground and background jambs indicate passage. The portal is a planar counter with draw-order occlusion.
- The pivot extends the canonical stride and preserves planted targets. The rig still changes facing in one frame, with several frames of lead and recovery around it.
- At the peak of the wake stretch a glyph touches the WAKE area for a few frames. The stable heading holds are clear. A brief WAKE UP and JACKET overlap comes from the approved B entry.
- This technical pass and internal picture review establish export quality and the listed behaviors. Viewer comprehension and publication approval remain open.

[Matched encoded comparison](comparison_validation.json) · [Contact validation](contact_validation.json) · [FFmpeg/FFprobe report](render_validation.json) · [Clean remux and audio](delivery_validation.json) · [Material and creative comparison](MOTION_DESIGN_COMPARISON.md) · [Production acceptance](PRODUCTION_ACCEPTANCE.md)
