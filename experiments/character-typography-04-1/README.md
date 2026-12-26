# Test 04.1 contact and continuity

The chat brief confirmed on December 7, 2026 governs this revision. The project uses the Test 04 composition structure with an isolated world adapter and the same character rig and source-derived effects.

- `world.ts` refines the STOP load and release, W plant, O camera, pull dependencies, and final recovery.
- `events.json` drives the contact timeline and SFX cue mapping.
- `audit.mts` checks world-space constraints and writes compact motion evidence.
- `verify.py` checks the encoded streams, compares model audio with decoded audio, and exports the stills and comparisons.

Run from `C:\Github\hyperframes`.

```powershell
$work = '.reanimate/character-typography-04-1'
New-Item -ItemType Directory -Force $work,'out/test 04.1' | Out-Null
node experiments/character-typography-04-1/render.mjs --identity
& C:/Github/REANIMATE/windows/node_modules/@oven/bun-windows-x64/bin/bun.exe experiments/character-typography-04-1/audit.mts
python experiments/character-typography-04-1/sound.py
node experiments/character-typography-04-1/render.mjs --full
ffmpeg -framerate 30 -i "$work/frames/element-%03d.png" -i "$work/sfx.wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -t 11 -movflags +faststart 'out/test 04.1/reanimate_character_typography_test_04_1.mp4'
python experiments/character-typography-04-1/verify.py
```

Use `--frames=30,38,48` for local targeted preview frames. Test 04 remains the comparison master in `out/test 04`.

