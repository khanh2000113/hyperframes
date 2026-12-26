# TEST 05 acceptance report

The evidence is from the final encoded MP4 and this experiment's numerical audit. Frame numbers are zero-based. The final render and this report are for review.

## 1. Character identity — PASS

TEST 05 directly imports the rig used by TEST 04.1. The same head, blank face, shirt, torso, anchors, stroke, caps and joins appear in F036, F167, F290 and F352. Across 360 solved poses, limb lengths differed from the design by at most 3.3 × 10⁻¹³ rig units. This is technical identity continuity with the master candidate, whose production approval remains pending.

## 2. Door morphing — PASS

F036 shows DOOR before the contour movement, F049 shows the D aperture and O pieces mid-morph, and F065 shows the closed functional door. The mapping JSON identifies the frame, panel, hinge and lever contours and supplementary geometry.

## 3. Door interaction — PARTIAL

The wrist met the D at F036 and remained on the moving lever through F072–F093 with zero measured position error. The panel opened at F074–F091. The character crossed the open aperture at F098–F110. After the threshold, the running stride missed its requested foot target by 3.87 SVG units at F117.

## 4. Stair morphing and landing — PASS

F124 shows the word. F134–F195 show the letter-by-letter conversion as the character ascends. Each step is complete two frames before landing and provides a fixed tread-local ankle target. All six locked intervals had zero measured drift.

## 5. Bicycle morphing — PASS

F217 shows BIKE, F236 catches the split and emerging components, and F252 shows the assembled cycle. Both tires come directly from B. I, K and E provide the seat support, triangles and fork. The front tire later becomes the O in WORDS at F333.

## 6. Bicycle interaction — PASS

F267 shows the mounting action and F290 shows riding. Both wrists stay on the handlebar anchors from F265–F307. The ankles and seat meet their targets from F270–F307 with zero measured error. Wheel rotation matches translation divided by wheel radius. Side-on overlap sometimes obscures the far foot.

## 7. Continuous camera and transition choreography — PASS

F092–F124 show the door-edge handoff into the stair space. F195–F217 carry the route onto the bike deck. F309–F352 carry the dismount and tire into the final type. One world projection, one character rig and one continuous camera track span the sequence. The largest projected root step was 13.78 SVG reference units at F314 during the dismount.

## 8. SFX synchronization — PASS

The source clock produced the SFX placements and the causal visual sequence. Across all decoded cues, the minimum correlation with the reference mix was 0.98142 and the maximum measured waveform lag was zero samples. The final mix peaks at −16.94 dBTP with no clipped samples. The SFX cue sheet records the material and starting sample for each cue.
