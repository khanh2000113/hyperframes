# Test 04 character identity and typography

This is a local revision of `CharacterTypography03`. The stage, typography copy, and O-counter transition come from Test 03. The character's appearance comes from the Series 2 Core Verb GET production source, with the requested blank face and violet shirt tint.

- `rig.ts` defines the canonical source shape, joint data and two-link solver. The body geometry stays independent of world-space contact targets.
- `world.ts` links animation timing to contact geometry, the S outline deformation, camera, and final lock.
- `identity.tsx` renders the production character, pose validation and normalized Test 03 rig comparison.
- `audit.mts` writes the timeline and validates hand and foot targets, knee clearance, portal coverage, and glyph topology.
- `sound.py` synthesizes frame-aligned contact foley using the existing local waveform functions.
- `verify.py` decodes the packaged video, inspects the audio envelope, and writes four QC stills and a matched comparison.

From the repository root:

```powershell
$work = '.reanimate/character-typography-04'
New-Item -ItemType Directory -Force $work,out | Out-Null
$env:PYTHONDONTWRITEBYTECODE = '1'
$localBun = 'C:/Github/REANIMATE/windows/node_modules/@oven/bun-windows-x64/bin/bun.exe'
node experiments/character-typography-04/render.mjs --identity
& $localBun experiments/character-typography-04/audit.mts
python experiments/character-typography-04/sound.py
node experiments/character-typography-04/render.mjs --full
ffmpeg -framerate 30 -start_number 0 -i "$work/frames/element-%03d.png" -i "$work/sfx.wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -t 11 -movflags +faststart out/reanimate_character_typography_test_04.mp4
python experiments/character-typography-04/verify.py
```

The inherited source comparison requires the Test 03 MP4 under `out`. The renderer uses the existing Remotion companion, installed Chrome and standalone FFmpeg. The contact audit treats one stance ankle during a travel phase and both when the pose plants them. Swing foot trajectories remain editable.

