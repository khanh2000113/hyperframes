# TEST 07 acceptance

**Benchmark:** Everyday English — Pick Up, Put Down, Sit Down. This is a 12-second Series 2 R&D composition on phrasal verbs in context.

| Criterion | Status | TEST 07 evidence |
| --- | --- | --- |
| 1. Actual Character System reuse | PASS | Direct V1 imports supply rig rendering, head-local expression playback, grounded locomotion, planted feet, hand contact windows and checked handoffs. Encoded F077, F150 and F350 show the same character in grip, carry and seated postures |
| 2. Actual Semantic Motion System reuse | PASS | Imported atlas, split, component mapping, assembly and reverse-morph functions generate the parcel and chair. F053, F244 and F280 show intermediate geometry |
| 3. Character identity and scale consistency | PASS | All 360 sampled poses retain 0.5015. The same body and expression renderer supplies the full sequence |
| 4. Continuous action handoffs | PASS | All 10 boundary checks pass, from run/brake through sit/seated. Saved handoff input and output include the same absolute root and applicable contacts |
| 5. Persistent object state | PASS | One parcel ID spans the entire sequence. Box, reverse glyphs and chair maintain world registration at their handoffs. The landed position remains fixed until transformation |
| 6. Character-to-object contact accuracy | PASS | Both grip locks match the moving box with zero error from F077–F226. The 21 planted supports show zero measured drift. Seat contact error is below 2 × 10⁻¹³ world units from F338 |
| 7. Genuine semantic transformation | PASS | BOX contours form the body, lid and latch. Their real landed contours split into CHAIR. CHAIR then provides five chair parts. The filled-area discrepancy at the parcel split is below 3 × 10⁻¹¹ world units squared |
| 8. Camera and spatial continuity | PASS | One shared floor and one continuous Hermite camera track. The camera follows the actor and parcel during carry. Maximum measured camera and character root steps are 2.89 and 4.37 world units per frame |
| 9. Shared motion-event causality | PASS | Grip precedes lift. Ground contact at F220 precedes release at F226, hands-free at F234 and reverse onset at F236. The chair locks at F294 before sit begins at F315 |
| 10. Full-sequence rendering and encoded SFX synchronization | PASS | Native HyperFrames 0.9.15 rendered 360 H.264 CRF 18 frames at 1080 × 1920. All 34 decoded cues showed zero measured lag in the waveform search, with a minimum correlation of 0.98154, −15.23 dBTP and zero clipped samples. No blank frames were detected |
| 11. Cross-content reusability | PASS | The TEST 06 BOX attribution is adapted to new dimensions, motion and destinations. The orchestration also passes a three-frame 24 fps input fixture with a different action registry. Six out-of-order benchmark samples reproduce identical SVG hashes |
| 12. Educational readability | PASS | The three requested phrases appear at the associated physical actions. F120, F208 and F350 show unobstructed action phrases. F257 shows CHAIR before the next assembly. This is a local visual review |

## Delivery

`C:\Github\hyperframes\out\test 07\continuous_semantic_motion_test_07.mp4` is 2,631,476 bytes. FFprobe verified 12.000 seconds at 30 fps, 360 frames and 48 kHz stereo AAC-LC. This is a single native HyperFrames master. The render verification generated the contact sheet from the encoded MP4.

[Encoded contact sheet](qc_contact_sheet.jpg) · [Contact and handoff evidence](contact_and_transition_evidence.json) · [Motion-event clock](motion_event_timeline.json) · [SFX cue sheet](sfx_cue_sheet.json) · [Render validation](render_validation.json) · [Limitations and readiness](LIMITATIONS_AND_READINESS.md)
