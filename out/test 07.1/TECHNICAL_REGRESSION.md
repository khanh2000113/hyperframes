# TEST 07.1 technical regression checks

TEST 07 remains the comparison master. TEST 07.1 uses the same composer, character, semantic engine and native frame-source rendering route. The baseline MP4 hash was checked during the encoded comparison.

| Previous acceptance criterion | Status | Revision evidence |
| --- | --- | --- |
| 1. Character System reuse | PASS | The V1 renderer, expression track, grounded controller, grip constraints and independent foot tracks are directly imported |
| 2. Semantic Motion System reuse | PASS | The original BOX/CHAIR mappings run through the existing atlas, assembly, split and reverse APIs |
| 3. Identity and scale | PASS | All 360 poses use the same master at 0.5015 |
| 4. Continuous action handoffs | PASS | All ten composer boundaries passed the position, velocity and active-contact checks |
| 5. Persistent object state | PASS | The parcel ID survives BOX, chair letters and the occupied chair. The parcel remains at the grounded origin from F219 until reverse morph begins |
| 6. Contact accuracy | PASS | Hand error and planted-foot drift are zero in the audit across 21 stationary supports. Seat error is below 2 × 10⁻¹³ world units |
| 7. Genuine semantic transformation | PASS | Original semantic part roles and destination meshes retained. Reverse handoff areas agree within 8 × 10⁻¹¹ world units squared |
| 8. Camera and spatial continuity | PASS | Shared world and camera spline span all 360 frames. Maximum camera-center step is 2.85 world units. Peak character-root step is 7.28 world units across the new pose tracks |
| 9. Event causality | PASS | The box locks before grip. F219 grounds the box, F221 triggers type deformation and F227 releases the grips. The chair locks before sit; F339 starts seat contact and floor-letter response |
| 10. Native sequence and encoded SFX | PASS | HyperFrames 0.9.15 rendered the full sequence. All 36 encoded cues showed zero lag within the waveform search. Minimum correlation 0.98154, peak −15.25 dBTP, zero clipped samples and zero blank frames |
| 11. Cross-content reuse | PASS | The original composer still passes an independent 24 fps input fixture. The revision is entirely separate choreography and six out-of-order sampled frames reproduce identical hashes on re-seek |
| 12. Educational framing | PASS | Manual encoded-frame review shows all three full phrases during their reading holds. Large type can cross an edge as the camera moves between actions |

## Verified export

**1080 × 1920, 30 fps, 360 frames, 12.000 seconds, H.264 with CRF 18.** The SFX-only track is 48 kHz stereo AAC-LC. The measured file size is 3,633,609 bytes.

`C:\Github\hyperframes\out\test 07.1\continuous_semantic_motion_test_07_1.mp4`

[Render verification](render_validation.json) · [Contact and handoff data](contact_and_transition_evidence.json) · [Motion events](motion_event_timeline.json) · [SFX cue sheet](sfx_cue_sheet.json) · [Module manifest](module_reuse_manifest.json)
