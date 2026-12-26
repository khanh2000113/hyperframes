# TEST 05 — Don't Just Learn Words. Use Them.

Everyday English — Vocabulary in Context. This Series 2 experiment follows one character through OPEN THE DOOR, CLIMB THE STAIRS and RIDE A BIKE. The front tire resolves into the O in WORDS.

## Edit and render

Run from this directory on the HyperFrames Windows checkout. The composition uses the installed Remotion companion, the shared TEST 04 rig, local Chrome and FFmpeg. Native HyperFrames playback is unverified.

- Edit `index.tsx` for staging and object geometry, `geometry.ts` for contour correspondence, `world.ts` for camera and constraints, and `events.json` for timing and SFX.
- Run `python sound.py` to mix the local source cues.
- Run `node render.mjs --frames=36,49,65,79,92,134,145,167,195,236,252,267,290,325,352` for targeted half-resolution stills.
- Run `node render.mjs` to capture, encode and mux the master. The render command deletes the temporary full-resolution capture frames after encoding.
- Run `python verify.py` to verify the master and regenerate the final contact sheet from the encoded MP4.
- Run `& C:/Github/REANIMATE/windows/node_modules/@oven/bun-windows-x64/bin/bun.exe audit.mts` to regenerate kinematic and provenance evidence.

`glyph-outlines.json` contains the editable source contours. `extract-glyphs.ps1` regenerates them with Windows PowerShell and WPF from the existing Be Vietnam Pro 900 font. The font and license are in `experiments/typography-transfer-02` in the same checkout.

The master and reports are in [out/test 05](<C:/Github/hyperframes/out/test 05>).
