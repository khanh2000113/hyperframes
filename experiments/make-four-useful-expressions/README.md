# MAKE — Four Useful Expressions

An editable 32-second Series 3 episode. The organizer wears coral, the friend who brings the cake wears gold, and the birthday guest has a gold party hat. The composition follows one coral gift from the shop counter to the party table. The camera and Foley both sample the 30 fps scene clock.

The episode uses Be Vietnam Pro and the locked paper background. The staging factor is 0.653, about 20% below the previous Build Sentences lead actor's 0.82. It uses the canonical V1 character geometry, the accepted Pilot 02.1 arm fit, the B05-routed grounded controller and the V1 Composer. The MAKE contours use the Semantic Motion V1 morph. Foley is synthesized locally from event-specific material profiles and exported at 48 kHz.

## Build and verify locally

From this directory in PowerShell:

~~~powershell
node build.mjs
python sound.py
python editorial.py
.\hf.ps1 lint .
.\hf.ps1 check .
.\hf.ps1 render . --output ../../out/make_four_useful_expressions.mp4 --fps 30 --crf 18 --workers 4 --strict --no-gpu
python verify_master.py
~~~

The work directory holds source-coordinate samples, browser check output, render logs, frame strips from the encoded master and the ffprobe/decode record. The output directory is ../../out. The ElevenLabs timings are editable in editorial.py and the exported VO cue sheet.

After reviewing the decoded frames, record the visual observations in work/review-observations.json and run python review.py to refresh the two QC reports.
