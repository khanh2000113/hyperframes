# Test 07 motion capability notes

| Primitive | Source and reuse |
|---|---|
| Close ledger and status row | `visual.mjs` has reusable table row geometry with aligned value and change columns, configurable sparkline, status stripe, and colors. `scenes.mjs` samples which rows appear and lifts the distinguished Lehman row into the price plate. Replace the content and caller time cues to reuse it. |
| Numeric animation | `keyed`, `out`, `fmt`, `signed`, and `direction` provide weighted cue updates, tabular presentation and polarity. Pass a direction-of-improvement flag for risk indicators. Thresholds for the illustrative model belong to the scene. |
| Chart plotting | `samples` maps an explicit domain/plot rectangle to pixels. `axis`, `cut`, `shadeUnder` and `stroke` build progressively revealed charts. Choose chronological or categorical X positions at the caller. The film uses both selected calendar observations and equally spaced trading sessions. |
| Sparkline and stress overlay | The ledger uses short local domains for compact sparklines. Funding access is a shrinking bar. The isolated stress trace adds a subdivided, pressure-dependent deformation and never shares the S&P axis. |
| Chart to network | `resample` normalizes path point count by cumulative length. `connection` morphs the existing price trace into a Bézier link and preserves its final endpoint as the network source. Attach independently timed semantic nodes after the link settles. |
| Synchronized panels | S&P and VIX use the same active session key. The chart head, date, ticker and readout share position in the timeline while using different units and directional semantics. |
| Trace compression and title | Final S&P trace moves vertex by vertex toward a closing rule. The title is layered with controlled visual overlap. Subtle background rule drift supplies 2D depth. |

Static source values are in `data.mjs`. Treat the scene methods as examples of these primitives. The table and chart code has no dependency on geometry, textures, or assets from the maritime benchmarks. Canvas paints the typography, whose rasterization can vary across host fonts and browser versions.

