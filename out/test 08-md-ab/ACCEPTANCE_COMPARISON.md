# TEST 08-MD-A/B acceptance comparison

**Finding.** B makes the preparation and fitting more legible. The lean and curved pickup give the hands a purpose before contact, and by F314 the piece reads as a garment moving onto the body. A’s garment reaches the torso by the same broad moment, with the shirt remaining exposed until the worn layer arrives. The biggest gains are in anticipation, overlapping action and continuity of the dressing silhouette.

## Method

Both versions cover TEST 08 F211–389, with F390 as the exclusive end. The same rubric was applied to matched encoded frames, the native preview and the sampled motion and audio data. A matches the original decoded picture in all 179 frames. In the side-by-side, the left is A, the right is B, and selectable SFX tracks default to B. The creative verdicts are an internal review of this specific intervention. There was no blind panel or measure of viewer preference.

| Criterion | A baseline | B revision | Implementation change and matched evidence | Verdict |
| --- | --- | --- | --- | --- |
| 1. Material authenticity | Parts converge together and rotate as comparatively solid pieces | Chest and collar establish a front while sleeve edges follow separate paths. The fitted coat has more give, though outlines remain angular | Curved local contour warp and differential sleeve windows. Compare F249/F262 and F314 | Improved |
| 2. Timing and easing | Uniform assembly lock and a symmetric lift | Parts arrive at different times. The pickup moves into an extended deceleration and the front narrows into fit | Six separately timed morphs and a biased smooth transfer. See F235–272, F293–326 and the position trace | Improved |
| 3. Anticipation | Upright before the reach | Torso, head and hands prepare in sequence | Pre-reach pose envelope starts at F264. F285 and the F280 trace show the shift | Improved |
| 4. Natural motion arcs | A broad common lift arc | The jacket rolls and follows a curved path into the torso, with late attachment to the body-local seam | Curved horizontal and vertical components and diminishing roll. Compare F299/F314 and the origin trace | Improved |
| 5. Follow-through | Most material motion ends around the worn transition | The loose hem settles after the shoulders | Local hem envelope F316–347. Compare the fit at F326 and the settling at F344 | Improved |
| 6. Overlapping choreography | Glance, reach and jacket travel are relatively discrete | Preparation starts as the sleeves finish. Cloth fitting continues into the facial reaction and hand release | Separate envelopes for torso, shape and secondary motion. F262, F285 and F326–344 | Improved |
| 7. Secondary animation | Existing blink and expression set | Head tilts toward the prop before reach and recenters through fit. Sleeves and free edges have their own motion | Head inclination reaches +10° at F280 and −9.5° at F309. Compare F285/F314/F344 | Improved |
| 8. Character expressiveness | Neutral approach, then dressing effort and a smile | Focus has a readable gaze and body angle, followed by a visible relief on the same face rig | Canonical face interpolation plus head and torso choreography. Compare F285, F314 and F344 | Improved |
| 9. Physical contact and weight | The canonical grips and planted feet solve | Lock accuracy is the same and the loading stance is more visible at reach | 84 locked hand samples and 255 planted-foot samples, with zero solved residual and zero grip-anchor mismatch. Compare F285/F314 | Improved |
| 10. Semantic morphing quality | Existing JACKET contours really become a garment. Mounting uses a separate worn layer | The same title morph remains traceable during unfolding, with geometric continuation from formed jacket to worn coat | Preserved glyph-to-component map plus front and sleeve contour fit. F249–262 and F314–326 | Improved |
| 11. Camera motivation and continuity | Stable teaching composition with a smooth camera | Modest push centers the transfer between hands and torso. Departure matches A exactly | Existing camera plus a 3.7% peak scale modifier that returns to zero by F357. Compare F314 and F374. Seam checks use exact sampled state | Improved |
| 12. Educational readability | Same phrase, example and gloss with the original screen-space motion | Text and its frame windows match A. Contact is easier to interpret visually | Retained source type track and caption overlay. Compare F249, F299, F344 and F374 | Unchanged |
| 13. Sound-to-motion relationship | Scrape at action start and pronounced lock and fit accents | Scrape lands at visible pickup and the two lock accents are quieter. Encoded alignment verified | F293 to F297 scrape shift, gains .12 to .065 and .145 to .096 on the two accents. All nine B cue attacks show zero measured offset. Perceptual audio preference remains open | Improved |
| 14. Overall motion appeal | Clear and readable, with a more mechanical dressing gesture | More expressive preparation and a clearer physical transfer while holding framing and lesson content constant | Encoded F285→F344 progression, the full event trace and mixed comparison clip. A broader creative preference remains open | Improved |

## Technical regressions

| Check | Result | Evidence |
| --- | --- | --- |
| Duration and format | PASS | A and B are 1080 × 1920, 30 fps, 179 frames, 5.966667 s, H.264. B is CRF 18. A uses a lossless picture encode because the exact cut does not begin on an existing keyframe |
| Baseline preservation | PASS | Hash of the 28-second source master matches its pre-extraction hash. All decoded A picture hashes match the corresponding source frames |
| Source boundaries | PASS | Original and revised SVG, camera, object and character states match at F210, F211, F212, F388, F389, F390 and F391 |
| Contact, identity and deterministic seeking | PASS | Canonical scale 0.5015. Exact parity for the planted targets. Locked grips and feet solve at zero error. All original composer handoffs pass. Out-of-order SVG sampling reproduces the frame strings |
| Encoded sound and picture | PASS | No blank frames or clipped samples in the three exports. Stereo AAC-LC at 48 kHz. B peaks at −21.36 dBTP. All nine B waveform matches detect zero-sample lag in a ±24-sample search |
| Review media layout | PASS | FFmpeg H.264 comparison is 2160 × 1920 with full native panels. A and B carry separate selectable synchronized audio streams |

## Limitations

The fabric is an authored 2D approximation. It still uses flat sleeve shapes, scripted occlusion and a short blend into the baseline stroke treatment after the actual contour fit. The current effect registry marks all 18 entries pending individual approval, so the kinetic typography here comes from the existing Semantic Motion APIs. This single comparison tests the applied motion-direction workflow together with the authored changes. It does not estimate a general skill-only effect or establish user creative approval.

[Before/after sheet](before_after_contact_sheet.jpg) · [Timing, easing and material changes](TIMING_EASING_AND_MATERIAL.md) · [Motion validation](motion_validation.json) · [Encoded verification](export_validation.json) · [Reuse evidence](reuse_manifest.json)
