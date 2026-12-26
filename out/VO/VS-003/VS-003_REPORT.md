# VS-003 · Series 2 B0 integration benchmark

**Rendered for human evaluation.** The two MP4s contain the original H.264 video stream. They retain all 960 frames at 1080×1920, 30 fps and 32.000 s. The bitstream hash matched the source in both renders, and each file decoded end to end. The source file SHA-256 remained `d4921fc1c8bfd52e7cc41f07ec9bd0144ca8a3285220964aba8257fcf5707943`. The visual loop is intact.

| Deliverable | Bytes | Audio | Integrated | True peak |
|---|---:|---|---:|---:|
| [make_vs003_B0_VO_ONLY.mp4](make_vs003_B0_VO_ONLY.mp4) | 5,562,820 | 1 ch | -21.0 LUFS | -2.9 dBTP |
| [make_vs003_B0_FULL_MIX.mp4](make_vs003_B0_FULL_MIX.mp4) | 5,724,301 | 2 ch | -21.4 LUFS | -5.9 dBTP |
| [make_vs003_B0_VO_ONLY.wav](make_vs003_B0_VO_ONLY.wav) | 4,608,102 | 1 ch | -21.0 LUFS | -2.8 dBTP |

## B0 provenance

VoiceStudio 0.6.1 used the existing original VS-002.1 B0 profile `dea1916a`. The saved-profile list contained no `B0_LOCKED_V1` at benchmark time. All seven first takes used seed 4187, 32 steps, Auto language from the profile, the raw preset, and the approved Q8_0 model on NVIDIA RTX 3050 Laptop GPU via Vulkan1. The installed model pair matched the approved file hashes. The VoiceStudio runtime log reported Vulkan1 in the speech and codec backends. The golden samples were used as comparison references for review. The profile is a design voice and the requests contain no cloning reference.

The tasks used supported B0 settings and whole-scene phrasing. Scene-specific performance and consistent perceived identity are listening criteria. An eighth raw WAV is the gift-choice retake. The render uses the first take because the two recognition passes returned different one-word substitutions, leaving the comparison for the reviewer. See the [manifest](VO_GENERATION_MANIFEST.json) for the request parameters, audio IDs, backend timings, model revision, golden sample hashes and raw files.

## Timing and mix

The source animation’s cue frames guided placement. The cue map records sample positions, frame bounds, estimated Vietnamese-to-English boundaries, trim points and the visual beat for each scene. The first and last short pads were tapered over 8 ms. The natural recap pause was shortened by 105 ms. Original speech tempo, pitch and formants are retained.

| Segment | Raw duration | Frames, end exclusive | Visual anchor |
|---|---:|---|---|
| SEG_01 | 1.780 s | 6–51 | MAKE is already visible at frame 0; gift emerges at 2–22 and lid opens at 15–32. |
| SEG_02 | 2.750 s | 107–183 | Reach to first gift 101–123; locked English at frame 126 (strongly readable at 133); pick-up starts at 223. |
| SEG_03 | 3.080 s | 292–381 | Checklist opens 280–305; English revealed at 326; cake lands at 397 and check draws through 411. |
| SEG_04 | 2.440 s | 528–597 | Clock and entrance follow the travelling pan; organizer settles through frame 545, English reveals at 550, knock follows at 613. |
| SEG_05 | 2.560 s | 694–765 | Guest enters 653–683, opens gift 702–725, and is identified by the English caption at 728. |
| SEG_06 | 2.010 s | 836–885 | Recap opacity is established by 850. Four rows arrive from 839 onward. |
| SEG_07 | 1.600 s | 888–932 | CTA is visible from frame 860. Bookmark lands at 908 and the visual loop begins folding at 933. |

The original stereo track was SFX only. The full mix uses the matching Series 2 PCM stem, which correlated 0.98732 with the decoded source audio. A maximum 1.5 dB of smoothed ducking keeps the voice forward while leaving the SFX timing and stereo field intact. The isolated WAV is mono, 48 kHz, 24-bit PCM. The VO-only MP4 has isolated AAC audio, while the full mix uses stereo AAC. Peak results and ordered, nonoverlapping cue windows were checked after assembly. The spoken CTA clears the box-fold return.

## Listening status

Human wording flags are recorded on VO_02, VO_10, VO_11. Machine recognition does not establish pronunciation quality, stress and consonant release, or the naturalness of the Vietnamese–English transitions. The human scorecard is blank and the benchmark is pending human listening. Commercial production approval remains open.

[Frame and sample timing map](VO_TIMING_MAP.json) · [Pronunciation checklist](PRONUNCIATION_CHECKLIST.md) · [Human listening scorecard](HUMAN_LISTENING_SCORECARD.md) · [Technical verification](qc/verification.json) · [Raw WAV takes](raw/)
