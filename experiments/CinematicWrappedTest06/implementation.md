# Test 06 implementation report

## Render architecture

CinematicWrappedTest06 is an isolated HyperFrames project in `experiments/CinematicWrappedTest06`. HyperFrames evaluates the 60 fps frame source. Chrome rasterizes the 3D canvas and editorial glyphs. The capture runner streams lossless PNGs to FFmpeg and muxes the separately synthesized stereo score. Remotion was available in the repository, including a prior renderer and type checker. WebGL in the HyperFrames capture path kept this experiment independent of React, Three.js, and additional 3D dependencies.

All input to the scene is derived from the requested frame. The opening and closing years are custom stroke paths with spatial bevels and segment caps. The other lettering uses 2D screen typography rasterized into a Canvas 2D layer. True depth comes from XYZ vertex positions, a perspective lens and hardware Z-buffer occlusion. The floor is an analytically projected reference plane. Background wash and editorial hierarchy are screen-space. The shader models studio reflection bands, tinted glass-like Fresnel rims, matte response and key/fill lighting. It does not trace reflections or refract objects through the tint. Depth of field and motion blur were omitted to retain edge and typographic clarity.

## Transfer from previous work

| Source | Contribution |
|---|---|
| Daniel Haida’s installed reference | Creative direction on one dominant object per beat, shared-object handoffs, stagger and motion weight, macro product-camera behavior, restrained lighting, sparse synthetic foley, and checking decoded renders. The reference provided no implementation for this film. |
| HyperFrames and Test 05.3 | Installed HyperFrames runtime and browser capture tooling. The previous test demonstrated the frame-source registration pattern, browser seek auditing, and repeat-seek hashes. |
| Tests 05 and 05.1, plus the earlier typography rig | Existing point-mix, phased easing, anchored world coordinates, hinge, closure and frame-render patterns were reviewed. These experiments use different geometry and shot models. The benchmark implements its own spatial equivalents. |
| Test 06 | Native WebGL renderer, constant-topology beveled mesh builder, arc-length numeral sampling, analytic groove unroll and waveform, data strata, edge-hinged panels, two-plane through-aperture, studio materials, frame-indexed camera, demo typography, and seeded audio. |

No pre-existing composition, rig, template, effect or installed skill was edited.

## Shared geometry and camera

Each of the 48 persistent strips contains six longitudinal steps, an eight-sided beveled section, and caps. The vertex budget is 16,128. Opening strokes progressively extend along their tracks, increasing section width and extrusion. The lime zero keeps its twelve strip identities as the disc’s outer groove. Following the final QA revision, the disc releases by continuously reducing total arc turn from one revolution toward a straight line, adding the travelling waveform as the grooves open. The data bars share four strips each. Those strips then redistribute into six four-by-two tilings. Each face folds along its lower edge and assembles into a visibly occluding cube. At the aperture, a depth split carries part of the same inventory from the near plane to a second plane. Both sets feed the final digit paths. Intermediate transforms are art directed and can briefly interpenetrate.

The eye and look target follow separate time-aware cubic Hermite splines. No scene swaps or camera cuts occur. The lens is fixed at 42 degrees vertical. The eye first passes the near plane at frame 711, 11.850 seconds. The camera audit exports every pose and measures numerical velocity agreement through all internal keys.

## Visual and technical verification

The draft review found clipped waveform ends, nearly uniform column fronts, and a forward push that left the center empty after crossing the aperture. The first correction narrowed the waveform, separated material strata and introduced the second gate. Review of the first encoded master identified the collapsing disc-to-wave intermediate and poor subtitle separation against the near aperture. The subsequent correction opened the arcs analytically, carried the arc above the statistics, and introduced a brief lower-screen contrast veil. The final review uses exact frames decoded from the H.264 master.

The inspection strategy includes 14 hero frames and eight five-frame transition strips, 900 generated meshes checked for finite values and constant size, a repeated out-of-order seek comparison, FFprobe frame and stream validation, and decoded AAC alignment and loudness analysis. The final format is 1080 × 1920, 60 fps, H.264/yuv420p at CRF 18 with 48 kHz stereo AAC. Preview-scale or cross-platform rasterization can change pixel hashes. HyperFrames lint reported zero errors and warnings. HyperFrames check exited successfully, with a dead-stretch warning that conflicts with the moving canvas in the decoded frames. DOM contrast analysis was disabled. Exact video frames were used to review canvas-drawn text and WebGL motion.

## Reuse candidates

The arc-length stroke sampler, beveled strip builder, fixed-edge fold, time-aware camera spline, two-plane aperture, material presets, and sample-clock audio scheduler can be reused independently after review. The digit drawings, editorial layout, phase timings, and statistics belong to this composition.

## Reproduce

From `experiments/CinematicWrappedTest06`, with the environment in the enclosed source README:

```powershell
python audio.py ../../out/motion-rnd/test06-cinematic-wrapped
node audit.mjs
$env:TEST06_NATIVE_GPU='1'
node render.mjs draft
python review.py draft
node render.mjs transitions
python review.py transitions
node render.mjs full
python review.py final
```

