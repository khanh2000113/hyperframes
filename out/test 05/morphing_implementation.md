# TEST 05 morphing implementation

## Contour deformation

The editable source uses Be Vietnam Pro Black outlines. It flattens the font's native curves to vertices while preserving outer contours and counters. Each source and destination pair shares a normalized perimeter. A cyclic phase aligns the boundaries, and the union of both vertex sets preserves the original outline and target corners at the endpoints. Every programmed morph interpolates the resulting XY coordinates inside SVG paths. Outside the morphs, title text uses position and opacity for staging.

The full period is punctuation and exits during assembly. The phrase's lead-in text holds long enough to introduce the action while the noun turns into the prop.

## Door

At F036 the wrist meets the D. A localized X displacement deforms the original edge. D becomes the aperture, the first O becomes the leaf and inset, the second O splits into hinge plates, and R becomes the lever. The panel and handle share a perspective projection pivoting at the right jamb. The hand follows that projection from F072 through F093. The aperture clears at F091 and the character passes through while the camera tracks past the jamb. The next sign is already positioned beyond the door in world space.

## Stairs

The six individual glyphs become six connected step blocks in sequence. The A and R counters collapse within their corresponding blocks. Every tread is fully assembled two frames before landing. The first morph starts at F126. After that, a confirmed tread landing starts the next block. The ankle target is tread-local with a radius offset to align the shoe outline with the surface.

## Bicycle and reverse morph

The two lobes of B split between their counters and become the tire rings. I becomes the seat support, K forms the rear triangle, and two pieces of E form the main triangle and fork. The extra joints, wheel spokes, saddle, and drive details are documented in the mapping. The same world-space crank and bar anchors drive the drawn pedal and handle geometry and the character IK. Wheels rotate by distance divided by radius.

At F318 the rolling front tire starts its reverse morph. Its two contours rise and settle into the O of WORDS at F333. The rest of the takeaway assembles around it while the character lands and finishes below the type.

## Source reuse

The rig and path serialization are direct code imports. TEST 04.1's stance and contact structure, event clock, and camera approach were adapted for the new world. This experiment adds the contour pairing, doorway projection, tread sequencing, bicycle and reverse morph. The effect registries were consulted for compatible modules. Native HyperFrames compatibility remains unverified. See the source manifest for paths and provenance categories.

## Reusable motion component candidates

- Contour resampling and correspondence for glyph-to-prop and prop-to-glyph morphs
- Pose targets derived from the same projection as an articulated prop
- Event-driven tread assembly with tread-local foot locking
- Bicycle linkage for seat, grips, pedals, and rolling distance
- Continuous camera tracking through a foreground aperture
- Frame-clock Foley mixer with verification against decoded audio

These are experiment candidates pending review.
