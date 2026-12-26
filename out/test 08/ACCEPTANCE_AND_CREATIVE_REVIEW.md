# TEST 08 acceptance and creative review

## Technical acceptance

| Check | Status | Evidence |
| --- | --- | --- |
| Actual system reuse | PASS | Native frame source imports the Character V1 and Semantic V1 entry points, Composer V1 and the original radial portal function. The existing Sound Design V2+ mixer consumed the same event clock |
| Character identity | PASS | Canonical render path, expression presets and blink tracks. Every sampled pose uses scale 0.5015. The jacket is a temporary SVG layer |
| Joint reachability and fixed contacts | PASS | Across 840 samples the solved residual was zero for locked hands and locked feet, with 628 foot-contact samples and world anchor drift below 6 × 10⁻¹⁴ units. Free-arm targets during posed movement use the existing reach cap, with maximum requested-to-solved residual of 16.35 world units |
| Object-relative constraints | PARTIAL | The 4 tap and both jacket closure contacts use shared anchors with zero locked residual. Mattress support, garment body clearance and house depth are staged visually in 2D. They have no continuous surface collision model |
| Motion-event causality | PASS | Bed folds after touch. Jacket locks before grip and attaches before release. The portal opens before crossing, and the house assembles before entry. The render starts the house-to-4 fold after entry |
| Root and camera continuity | PASS | All 13 composer handoffs passed. Root, camera and the character's world head moved at most 7.52, 4.26 and 9.02 world units per frame. The character crosses the portal at its exact horizontal center. Eight out-of-order SVG samples reproduced identical strings |
| Full render and format | PASS | Native HyperFrames 0.9.15, 1080×1920, 30 fps, 840 frames, 28.000 seconds, H.264 yuv420p. x264 metadata reports CRF 18. FFmpeg decoded every frame and found zero blanks or black intervals |
| SFX-only audio and sync | PASS | AAC-LC stereo at 48 kHz. All 52 event windows showed zero-sample offset within the ±24-sample search, with minimum correlation 0.98115. Peak −17.27 dBTP and zero clipped samples. The separate 16-bit stereo PCM WAV contains 1,344,000 samples per channel |
| Clean visual master | PASS | FFmpeg stream copy remux. The H.264 packet-stream hash matches the SFX master, and FFprobe reports a single video stream |
| Safe-zone layout and text | PASS | SVG content clipped to the defined production safe bands. Native lint returned zero warnings. Runtime validation reported no console errors and seven text checks passing WCAG AA. Encoded still review confirmed all four English examples and their Vietnamese glosses |

## Creative review

| Criterion | Assessment from native preview and encoded stills |
| --- | --- |
| Opening hook | The 4 reads immediately. The character reaches into its stem before it separates into the bed. The thin support line under the opening silhouette carries into the sleeping pose |
| Visual consistency | Warm matte, ink and violet tie the character, objects and Be Vietnam Pro lettering together. The same figure remains visible through the day |
| Spatial composition | Oversized 4, offset UP and ON, the foreground O and the outside skyline vary the depth and framing. The lower UI reserve stays clear, and the educational holds keep an editorial reading lane |
| Typography integration | UP stretches on the floor-to-stand action. ON deforms during dressing. JACKET and HOME use the actual glyph contours as object material. The portal uses a separate O stamped from the same letterform |
| Natural character motion | The canonical legs extend during locomotion. Mean included knee angles in the main outgoing and return routes are 140° and 134°. The side-on turn uses pose timing and a facing change. The dressing reads as a compact front-view transfer |
| Transformation quality | Three authored forward assemblies and one reverse. The bed retains both 4 regions. Six JACKET glyphs feed the coat. HOME resolves into a recognizable silhouette and gives the roof and walls back to the 4 |
| Transition continuity | The route stays on one floor, the camera tracks through the O, and the same figure retraces the path. The HOME entrance uses controlled edge cropping as the camera returns |
| Facial relevance | The alarm changes the face to surprised, the fitting to effort then satisfied, and the return to happy. Three blink events use the canonical face track |
| Educational readability | All four complete English examples are visible with one-line Vietnamese meanings. The analog hands and adjacent numerals agree at 7:00 |
| Muted viewing | The alarm lines, bed rise, jacket attachment, portal crossing and reversal provide visual action cues independent of the SFX. This was an internal review of the muted pictures. Learner comprehension remains unverified |
| Sound-to-motion relationship | Existing clicks, cloth-like scrape, chimes and footfalls accompany visible actions. The sparse, low-peak mix leaves space for the user's separate narration |
| CTA and loop | The four terms settle into a two-by-two recap and a fill-in-the-blank prompt. The final house geometry reconstructs the original 4. Across first and last frames, 99.986% of downsampled luma pixels differ by no more than 8 levels |

## Limitations

Dressing and room traversal use project-specific flat-vector choreography. They are not cloth simulation or volumetric collision scenes. The closing practice window is compact, and a beginner audience test would be needed to measure comprehension. Creative and publication approval remain with the user.

The local Effect Library registry reported pending individual approvals for its standalone entries. The pilot uses the verified semantic contour API for kinetic typography. The native CLI rendered the final master once with three workers. Wall time for the render invocation was 82.05 seconds. No credit measurement was available.

[QC contact sheet](qc_contact_sheet.jpg) · [Contact and motion audit](contact_validation.json) · [Render verification](render_validation.json) · [Delivery verification](delivery_validation.json) · [Reuse manifest](reuse_manifest.json)
