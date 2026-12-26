# Series 3 Candidate · Production Pilot 02

The learner watches loose words get in the way of a café order, then associates three spoken chunks with the actions they accomplish. The café stays in one world. The first phrase is assembled into the ordering sign, the second is printed on the takeaway bag, and the final receipt unfolds into the speaking prompt.

| Frames | Picture and teaching beat |
|---|---|
| 0–98 | The word-by-word hook opens on loose English tiles that fall out of order and stall the customer. |
| 99–181 | The customer spots the situation, braces, sweeps a tile, and snaps the fragments into one readable chunk. |
| 182–295 | The order hangs above the counter as a full English expression with its Vietnamese meaning. |
| 296–379 | The cup slides from the machine and the takeaway bag opens in the same café. |
| 380–499 | The takeaway expression is printed on the large bag face. |
| 500–553 | The cup is packed and the checkout receipt feeds upward. |
| 554–657 | The final expression closes the order. |
| 658–710 | The customer takes the bag and the receipt unfolds into practice. |
| 711–839 | The learner gets the three English lines and a short prompt to say them in order. |

## Source and rebuild

The editable HyperFrames source is `index.html`, `hyperframes.ts`, `motion.ts`, and `scene.ts`. Character System V1 supplies geometry, expressions, foot placement, and hand locks. The B05 affine basis supplies the footless cubic presentation. The Continuous Motion Composer supplies frame sampling and camera splines. The Semantic Motion path utility renders the receipt tether. The existing 05.1 mixer uses the shared clock and local Foley sources listed in [the cue sheet](sfx_cue_sheet.json).

From this folder, `node build.mjs` checks contacts and bundles the native frame source. `python sound.py` regenerates the separate local mixer input. Render using the repo's HyperFrames v0.9.15 runtime, 30 fps, CRF 18, with the installed Chrome and FFmpeg. The [external voice-over script](EXTERNAL_VOICE_OVER_TIMING.md) uses the same clock.

## Review and verification

- The production entry and Candidate visual specification resolved at their briefed paths. The episode uses the native renderer and the original café choreography in this isolated folder.
- HyperFrames v0.9.15 passed lint and browser checks with zero errors and zero warnings. The check logged one transient tile-text overlap as information during the intended word jam around 1.7 seconds. The reading holds and the final speaking prompt were reviewed from the decoded master at phone scale. [Browser results](work/check.json) · [Decoded review stills](work/decoded-review.jpg)
- The final file decoded fully. H.264, 1080 × 1920, 30 fps, 840 frames and 28.000 seconds. The 48 kHz stereo AAC track is Foley only. All 16 encoded cue peaks matched their source timing at zero measured sample offset. The encoded mix measured −30.4 LUFS integrated and −13.1 dBTP. [Delivery verification](work/delivery-verification.json)
- The first-party audio preview was unavailable to this session, so audio review used encoded waveform and level checks. Muted readability was reviewed internally without a learner test.

