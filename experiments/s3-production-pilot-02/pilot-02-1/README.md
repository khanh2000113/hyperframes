# Series 3 Candidate · Production Pilot 02.1

This 25-second revision keeps the same café, three English expressions and Vietnamese meanings. The original 28-second master and its editable source are one folder up. This subfolder contains the revised HyperFrames project, using the same local Foley bank and renderer.

## What changed

- The first tile slips at frame 4 and the jam lands at frame 43. The gathering step rolls directly into the board reveal. Brewing begins during the first phrase hold, the lid press leads into the takeaway bag, and the pickup overlaps the switch to the speaking prompt. The full bilingual reading holds stay at roughly 3–4 seconds each.
- Both characters use **88% of the original upper- and lower-arm lengths**. The local arm layer reuses the shared two-bone solver with a shortened virtual solve and restores the resulting arms to their original shoulders. It uses a lower elbow for the hand facing the counter and restrained hose rounding for walking, holding and contact. The sharp tile-jam reaction has the higher-flex setting. The head, shirt, legs and footless silhouette retain the Series 3 Candidate proportions.
- Posture is explicitly context-dependent. Ordinary steps use stable torso and head angles, smaller foot lifts and a subtle pelvis rise. The stronger lean at the jam serves the character's reaction. In Pilot 02 the walk-off combined a keyed torso lean down to −15°, a separately keyed head turn, and long step and pelvis tracks with keyed elevation changes. The sinusoidal arm swing affected wrists only. Pilot 02.1 coordinates the pelvis route with each plant and keeps the bag above the counter lip during the pickup.

## Review and rebuild

The three flat-walking windows measured at most **4°** torso lean and **2 design units** of pelvis travel per window in the 540 × 960 design space. During the carry walk, absolute head rotation stayed below **0.8°**. The audit tested 235 locked hand samples across the tile, cup slide, lid and bag, and 1,371 planted foot samples. The largest solved endpoint error was below **0.001 design units**. [Motion verification](work/motion-verification.json)

Run `node build.mjs` and `python sound.py` from this folder to regenerate the native bundle and Foley mix. Use the established local HyperFrames CLI at 30 fps and CRF 18. The [external voice-over script](EXTERNAL_VOICE_OVER_TIMING.md) and [cue sheet](sfx_cue_sheet.json) follow the revised 750-frame motion clock.

The browser check passed with zero errors or warnings and one informational overlap between falling tiles during the opening jam. The decoded 1080 × 1920 H.264 master ran 25.000 seconds at 30 fps. All 19 stereo Foley cues aligned with the local PCM mix at zero measured sample offset. Original master, motion and scene hashes matched the pre-revision files. [Browser check](work/check.json) · [Decoded review frames](work/decoded-review.jpg) · [Delivery verification](work/delivery-verification.json)

