# TEST 05.1 acceptance report

The comparison uses the TEST 05 encoded master and the TEST 05.1 encoded master at matching frames. The contact audit solves the inherited rig on all 360 frames. Frame numbers are zero-based.

## Locomotion diagnosis

TEST 05 used a default running crouch of 25 rig units and a stair crouch of 46. In the rig's root-to-pelvis equation those settings lowered the hips by approximately 15 and 27 SVG units at the old scale. The doorway gait also hit the leg's reach limit by 3.87 SVG units at F117. In cycling, the original seat and crank put both pedals well inside the reach of the larger body. Over the measured cycle, mean knee angle was 81.5°, where 180° is straight.

The revision raises the hips relative to the soles and controls their height with the two actual foot targets. Separate lift-off, swing and stance curves replace blends between independent shoe poses. The stair track anticipates reach limits before weight transfer. A 10-unit crank radius and revised saddle height increase the difference between the bent recovery leg and the extending power leg.

## 1. Character geometry preservation — PASS

Both renders use the same rig geometry, anchors, torso, shirt, head and stroke proportions. The maximum measured change in local segment length was below 5 × 10⁻¹³ rig units. The new head-local elements are two dark eyes and a mouth. See the before/after crops and expression sheet.

## 2. Character-to-environment scale — PASS

Scale is uniformly 85% of TEST 05. Against the neutral design height of 184.05 SVG units, the door is 136%, stair rise is 14.7% and wheel diameter is 47.8%. I kept the existing 251-unit door for the established morph and threshold. F084 and F150 show the added clearance and room around the character.

## 3. Running and walking articulation — PASS

F010, F018 and F112 show the new reach, swing and push-off. Mean knee angle increased from 92.5° to 97.9° on the approach and from 101.8° to 117.9° after the doorway. Planned floor plants stayed at their world anchors, and the old F117 reach clamp is resolved. The short approach still uses compressed timing to establish the word and obstacle.

## 4. Stair contact and weight transfer — PASS

F150 and F185 show the change from a sustained crouch toward alternating extension and compression. Average knee angle increased from 71.1° to 104.4°. All six tread contacts registered without measured drift. Sampled heel-to-toe penetration during swing peaked at 0.56 SVG units, within the one-unit audit tolerance.

## 5. Bicycle pedaling and seated contact — PASS

F276 and F282 show the recovery and extending power phases. Mean knee angle increased from 81.5° to 104.9° and the largest recorded extension increased from 128.1° to 164.7°. Both ankle-to-pedal constraints and the seat constraint matched from F270 through F307. Both hands matched the handlebar anchors from F266. The far foot is partly obscured in the side view.

## 6. Facial expression consistency — PASS

The encoded head crops show the same round head and consistently registered features across all seven poses. Feature transforms reuse the solver's head center, lean, local head rotation and scale. Short blinks are deterministic.

## 7. Context-driven facial reactions — PASS

F031, F083, F094, F253, F293 and F344 show the obstruction reaction, effort at the lever, relief, bike assembly reaction, enjoyment and final satisfaction. Presets interpolate from the visual event clock.

## 8. Typography-to-object morphing preservation — PASS

The encoded QC sheet shows the door and tread morphs, bicycle assembly and front tire resolving as O. The source imports TEST 05's contour engine and outlines. The door and tread geometry retain the existing proportions. Bicycle endpoint revisions serve the grips and saddle.

## 9. Camera and motion continuity — PASS

All 360 camera transforms are identical to TEST 05. The single rig travels through the open door, onto the treads, along the bike deck and under the takeaway. The maximum revised world-root step is 14.17 units at F114, during the doorway departure.

## 10. SFX synchronization — PASS

The motion-event clock schedules the established Foley and sample bank. Running and walking cues were updated to the new sole placements. The decoded audio timing, clipping and headroom checks are in render_validation.json.

The facial variant is an experiment pending user acceptance. Native HyperFrames playback remains unverified. The composition is editable and rendered through the installed Remotion companion.

