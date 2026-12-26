# Character-driven kinetic typography

The composition is `CharacterTypography03`. It is 1080 × 1920 at 30 fps for 330 frames. The world is authored in 720 × 1280 design units.

- `index.tsx` draws the SVG layers and mounts the original Series 2 two-link rig.
- `geometry.ts` handles glyph layout and horizontal contact queries. It uses normalized outlines extracted from Be Vietnam Pro 900. The O counter and outer boundary each use 128 matching rays.
- `world.ts` owns glyph positions, support and contact points, articulated pose targets, and one continuous camera.
- `source-tracks.ts` samples drawing commands emitted by the unmodified Reanimate conveyor, panel, and diagonal stack functions.
- `sound.py` synthesizes original stereo foley, transients, and motion sweeps.
- `audit.mts` checks endpoint error on the rendered rig and confirms the portal counter covers the last masked viewport. It exports the interaction timeline with `--write`.
- `verify.py` validates the MP4 and exports the four stills and phase-matched comparison sheet.

The build uses the installed Remotion companion stack from this checkout and the existing local Chrome and FFmpeg. Run from `C:\Github\hyperframes`.

```powershell
$work = '.reanimate/character-typography-03'
New-Item -ItemType Directory -Force $work,out | Out-Null
$localBun = 'C:/Github/REANIMATE/windows/node_modules/@oven/bun-windows-x64/bin/bun.exe'
python experiments/character-typography-03/sound.py
& $localBun experiments/character-typography-03/audit.mts --write
node experiments/character-typography-03/render.mjs
ffmpeg -framerate 30 -start_number 0 -i "$work/target-frames/element-%03d.png" -i "$work/sfx.wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -t 11 -movflags +faststart out/reanimate_character_typography_test_03.mp4
python experiments/character-typography-03/verify.py
```

Use `render.mjs --preview` for a separate half-size PNG sequence. To rebuild the bundled library source, pass `build experiments/character-typography-03/vendor-entry.mjs --target=browser --outfile=experiments/character-typography-03/vendor/reanimate.mjs` to the local Bun executable. Run `extract-glyphs.ps1` to regenerate the vector outline data from the installed font. Additional copy needs outlines for new characters, measured contact points, and a new check of the camera framing. A different portal glyph needs validated contour correspondence.

