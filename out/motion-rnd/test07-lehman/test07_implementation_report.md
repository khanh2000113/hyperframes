# Test 07 implementation report

**The Week the System Broke** is a 20-second vertical financial-history title film. The design ties the six storyboard beats to a shared editorial grid. The orderly cyan closes give way to a labeled funding model. Lehman's row becomes the price-chart plate. Its final point then becomes the first link in the exposure schematic. Two session-linked market charts show the selloff and rebound before the S&P trace compresses into the closing rule.

## Source and rendering

- `composition.mjs` maps deterministic HyperFrames time to integer frame indices. `scenes.mjs` holds shot choreography and the trace, panel and rule handoffs. Rendering is explicit Canvas 2D with layered rule drift and spacing for depth.
- `visual.mjs` holds ledger rows, chart mapping, path sampling, readout formatting, weighted value interpolation, and configurable direction-of-improvement color logic. `data.mjs` holds the local historical series and isolated illustrative model. `audit.mjs` verifies series order, derived signs and percentages, 48-point path sampling, and shared root continuity.
- `render.mjs` reuses the existing isolated HyperFrames runtime and the earlier Chromium frame-capture and FFmpeg pattern. It does not load imagery or motion assets from the maritime benchmarks. Chrome screenshots are passed to libx264 at CRF 18 with BT.709 encoding tags and yuv420p output.
- `audio.py` synthesizes a stereo bed with deterministic noise, subdued data taps, low tonal tension and a resolved release. The original cue sheet accompanies the film.

## Data and motion

Observed dollar, index and fund figures have traceable citations in [the data notes](test07_data_sources.md). The evolving premium and access values are labeled as an illustrative funding model. Ledger interpolation carries an on-screen replay label. The collapse and panic counters identify their update intervals as replay. The data markers arrive on their closes with the trace. Red marks negative price moves, increased volatility, or adverse model movement. Green marks favorable movement in the relevant measure. The money-market graph is schematic and its path geometry carries no quantitative meaning.

The strongest handoffs keep an identifiable object. The ledger plate grows from the Lehman row. The reversed and length-resampled price trace keeps its last close as its root while becoming the Lehman–Reserve link. A later handoff morphs the market trace into the closing rule. The network-to-market handoff uses an intentional dark pause and therefore has no shared path. The visualized market series are daily closing observations. The film compresses and revisits dates for editorial rhythm.

## Render-based review

The draft inspection used six beat stills among 14 selected frames and five boundary sequences. It exposed two ambiguity risks, addressed by giving the model distortion its own lane and eliminating overlap between the network and market headlines. A subsequent full encode showed that interpolated numbers in the opening needed an on-screen replay label and that the panic chart marker was landing before its line. The corrected source marks those opening frames and keeps the panic marker on the drawing tip.

Use the [decoded contact sheet](test07_contact_sheet.png) for all six beats, the [decoded transition sheet](test07_transition_contact_sheet.png) for the five shot boundaries and the [acceptance report](test07_acceptance_report.json) for findings from the final encode. Visual judgments come from sampled, time-ordered decoded frames. The technical checks cover the whole video stream. HyperFrames reports zero lint, runtime, layout and motion errors. Its DOM-level craft check flags a long static interval because the animation updates Canvas pixels. Pixel and decoded-frame checks provide the motion evidence. The CLI found no DOM text to measure for contrast.

Some fine axis ticks and secondary source text are lower priority than the chart readouts and may require full-size viewing on a phone. The isolated source uses Windows fonts. Expect rasterization differences across host, font and browser versions.

[Reproducible commands](test07_render_commands.md) · [Reusable primitives](test07_motion_capabilities.md) · [Storyboard](test07_storyboard.md)
