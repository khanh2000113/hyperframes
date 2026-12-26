# Typography Transfer 02

This local Remotion experiment drives four Reanimate TEST 02 Canvas 2D functions directly from the composition clock. The local bundle in `vendor/reanimate.mjs` contains their unmodified implementation and text-fitting helpers. `motion.ts` mounts the effects in a common portrait coordinate system and adds the camera bridge, glyph stencil, and final lockup. This project uses the Hyperframes checkout's existing Remotion dependencies and keeps the original Series 2 typography local.

Edit copy, accent, camera scale and offset, action angle, fragment stagger and the stencil glyph in `defaultSettings`. For new text, keep three fragment and takeaway roles. Choose a stencil glyph with a thick left stroke or change the optical pivot in `glyphPortal`. The line boxes preserve hierarchy and fit each string by its measured ink bounds. Very long copy may need wider boxes or revised timing.

Run in PowerShell from the Hyperframes checkout.

```powershell
$work = '.reanimate/typography-transfer-02'
New-Item -ItemType Directory -Force $work,out | Out-Null
node experiments/typography-transfer-02/render.mjs
python experiments/typography-transfer-02/sfx.py
ffmpeg -framerate 30 -start_number 0 -i "$work/target-frames/element-%03d.png" -i "$work/sfx.wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -t 9 -movflags +faststart out/reanimate_typography_transfer_02.mp4
python experiments/typography-transfer-02/verify.py
```

The encoder is the installed standalone FFmpeg. For a half-resolution preview, pass `--preview` to the render script. It writes a separate image sequence. To rebuild the Reanimate bundle, run the installed Windows Bun with `build experiments/typography-transfer-02/vendor-entry.mjs --target=browser --outfile=experiments/typography-transfer-02/vendor/reanimate.mjs`. The source video is never included as an input to the composition or its audio.

