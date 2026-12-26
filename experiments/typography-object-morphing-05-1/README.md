# TEST 05.1 — Character scale, expression and locomotion

This experimental revision uses the TEST 05 world and the TEST 04.1 character master candidate. TEST 05 remains the comparison master.

## Editable source

- `character_scale.json` specifies the uniform 85% factor (0.59 to 0.5015). The original local geometry, ink, shirt, stroke width and round head come from the existing rig.
- `world.ts` specifies walking contacts, swing paths, pelvis placement, and the seat, bar and crank relationships.
- `expressions.ts` contains seven editable parameter sets. `face.tsx` draws them in the solved head's local coordinates. `expression_track.ts` ties transitions and blinks to the motion timeline.
- `index.tsx` stages the original morphs using TEST 05's glyph data and contour engine. The seat and bar endpoints follow the revised bike geometry. The same authored camera and route through the layout link the three vocabulary actions.
- `events.json` and `sound.py` place the existing local material. Updated gait cues follow the revised plants. Door, stair, pedal and finish cues use the corresponding event frames.

## Reproduce on Windows

Run from this directory. Chrome, FFmpeg, Python and the repository's installed Remotion companion are required.

```powershell
python sound.py
node render.mjs --frames=10,18,31,40,84,96,112,140,150,162,174,195,232,253,265,270,276,282,290,307,340,352
node render.mjs
& C:/Github/REANIMATE/windows/node_modules/@oven/bun-windows-x64/bin/bun.exe audit.mts
python verify.py
python review_sheets.py
```

The render command removes the temporary full-resolution captures after encoding. All deliverables are in [out/test 05.1](<C:/Github/hyperframes/out/test 05.1>). The facial variant remains an R&D candidate pending user acceptance.

