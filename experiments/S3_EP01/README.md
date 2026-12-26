# S3_EP01 · Why can I understand English but not respond?

## Topic evaluation

**English Brain Freeze** addresses a specific beginner pain point in a common exchange about the day. Saying a familiar starter plus one detail gives Vietnamese-speaking learners something they can try in their next conversation. The film presents word-by-word construction as one possible cause of freezing. The story moves from an experiential question through problem and realization into immediately usable examples.

## Direction and editable source

- The conversation opens on the question, a caught breath and an incomplete reply. Orange fragments tangle, then align into a blue phrase at 5 seconds. The briefcase, folding house and meeting gesture give the three sentences different actions in the same space. The original question returns with all three starters.
- The background is warm paper and the accent changes from orange to blue when the words become useful. The narrator's main points, full English examples and Vietnamese meanings also read on mute. The closing holds the speaking takeaway for review.
- [Motion clock and choreography](motion.ts), [vector staging and bilingual copy](scene.ts), [HyperFrames entry](index.html), [frame adapter](hyperframes.ts), [Foley cues](sfx_cue_sheet.json) and [timed external VO](EXTERNAL_VOICE_OVER_TIMING.md) are editable. The source uses the repository's existing Character, Semantic Motion and Composer modules, plus the accepted Pilot 02.1 arm fit and cubic basis. WORK, HOME and FRIEND reuse the existing outline atlas. Blender and Reanimate were unnecessary for the native vector staging.
- Rebuild from this folder with `node build.mjs` and `python sound.py`. The build looks for esbuild in `work/toolchain/node_modules` or through normal Node resolution. Use HyperFrames CLI with 30 fps and CRF 18 for the local master.

## Master and QC

- [Local SFX-only master](S3_EP01_why_i_cant_respond.mp4) runs 25.000 seconds at 1080 × 1920 and 30 fps with 750 H.264 frames, CRF 18 and 48 kHz stereo AAC. The full picture and audio decode passed. [Delivery measurements](work/delivery-check.json)
- All 13 Foley cues matched their source timing to the sample in the decoded track. The AAC sample peak was −17.69 dBFS, leaving room for external narration. Sound sources are listed by cue. [Foley cue sheet](sfx_cue_sheet.json)
- HyperFrames lint and browser checks returned zero errors or warnings. Targeted previews covered the hook, phrase assembly, bilingual holds, object contacts and recap. The decoded review includes the first starter at 5.000 seconds. [Browser report](work/check.json) · [Decoded review frames](work/decoded-review.jpg)
- The source check sampled all 750 frames. Both arm segments measured 0.88× the canonical bone lengths. Solved hand and foot locks stayed within 0.001 design units of their targets. [Motion check](work/motion-check.json)

The master is ready for user creative review. Source edits are available in the [local HyperFrames preview](http://localhost:3465/#project/S3_EP01).
