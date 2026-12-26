# Semantic Motion System V1.0

TEST 06 standardizes the contour and object mechanisms from TEST 05 and TEST 05.1 for Series 2 R&D. The public source keeps the picture in one world coordinate system. The caller owns the composition, camera path, word placement, root choreography and timing.

| Layer | V1 responsibility |
| --- | --- |
| A · Glyph geometry | Extract finite polygon contours from local fonts with WPF, lay out an atlas in world coordinates, split outlines at authored seams, and serialize closed SVG paths |
| B · Morphing | Pair contours by absolute area, align winding and cyclic start, merge the source/destination perimeter knots, and interpolate XY vertices. Local pressure deforms vertices before serialization |
| C · Semantic mapping | Associate authored glyph regions with named parts. Record counters, hinge pieces and supplementary hardware separately |
| D · Object assembly | Sample independent component windows on the same frame clock. Apply carry, local transforms and projection and expose lock, readiness and activation state |
| E · Character interaction | Bind Character System V1.0 to the same sampled surface, hinge, local tread or pedal that the drawing uses |
| F · Reverse morphing | Sample an authored object outline toward a positioned glyph. Preserve a moving object's displacement at release and ease that carry into the target |
| G · Motion events | Reuse the V1 event graph and cue adapter. Require explicit dependencies for part locks and activation |

## Semantic recipes

- **DOOR** uses D for the frame and aperture, the first O for the leaf and inset, the second O for both hinge plates, and R for the lever. The leaf fill, opening wash and optional foreground occluder are supplemental. The lever and visible panel share the same 2.5D projection.
- **STAIRS** turns the six individual letters into connected step blocks. Each foot samples an authored offset on the top surface. The highlight, entry floor and exit deck are host drawings.
- **BIKE** splits the two B lobes into tire rings, maps I to the seat post and K to the rear frame, and uses the two sides of the E split for the front frame and fork. The implementation follows the preserved source order, with the region **right of the E seam** driving the front frame and the region **left of the seam** driving the fork. The triangle counters, spokes, saddle, grips, crank and pedals are supplementary geometry. The mount and dismount timing stays authored. The existing Character V1 mount and riding controllers are available for matching side-view layouts.
- **Tire to O** carries the moving front ring and counter into the O outline of WORDS. The remaining letters can be staged separately. Each additional object-to-glyph or object-to-object transition needs compatible contours and its own authored correspondence.
- **BOX** is the independent cross-content fixture. B supplies the body, O the lid and X the latch. The lock completes before the lid rotates around its fixed hinge.

Keep Character System V1.0 at its verified scale of `0.5015` unless a separate character direction is approved. Maintain the Series 2 paper, ink and violet palette. UI Motion is optional. [Series 2 R&D art direction](../../ART_DIRECTION_S2.md)

## Geometry contract

Inputs are flattened, implicitly closed polygons in one coordinate space. The font extractor uses Be Vietnam Pro 900 by default and the established 0.55-unit WPF flattening tolerance. SVG output uses canonical M/L/Z commands and even-odd filling. Curve control-point interpolation, arbitrary SVG path parsing, automatic semantic roles and geometric collision solving remain outside V1.

Area-ranked correspondence works for the authored benchmark components. Similar-area independent contours, major topology changes and disconnected clipping results require manual breakdown or checks. Unmatched contours grow from or collapse into an authored point where the mapping needs one. Keep contact anchors on the sampled painted contour or on the same object transform used by the renderer.
