# Series 3 Candidate visual specification

Use this specification for original Series 3 Candidate educational motion graphics. Start production at [S3_PRODUCTION_ENTRY.md](S3_PRODUCTION_ENTRY.md).

## Identity

| Element | Standard |
| --- | --- |
| Palette | Warm paper `#F7F6F2`, ink `#141416`, accent violet `#6D28D9`. Reuse approved character tints from their source, including the canonical `#E8DDF9` shirt. |
| Character | Character System V1.0 owns the white circular head (radius 62), original torso and collar paths, shoulder and hip anchors, canonical limb proportions, and rounded ink strokes. Keep the minimal eyes and mouth on head-local anchors. Reuse existing expressions and gaze cues. |
| Footless presentation | Draw the lower limbs to the round ankle endpoints. Keep foot and toe IK data, poles, support tracks and contact events available to the solve. Preserve the original resting proportions. |
| Art and type | Flat vector shapes, clear counters, clean silhouettes, and readable contrast. Be Vietnam Pro is the established teaching typeface. Set size and reading duration at phone scale and reserve space for platform overlays. |
| Staging | Use B01.1/B02's lightweight 80%-of-B01 staging as a reference. Preserve relative anatomy and the interaction world's scale and contact offsets. Choose camera framing, screen size and scale contrast to suit the lesson. B05 uses a `0.4012` solve scale for its tested action profiles. |

Character System V1.0 remains the identity and structured-rig source. B01.1 supplies the experimental footless drawing layer. B02 adds experimental cubic limb articulation over the existing pose controls, with structured, freely curved and contact-constrained modes. Preserve the solved anchors and nominal length budget when adapting the presentation. [Character Master V1.0](experiments/character-system/v1/CHARACTER_MASTER_V1.md) · [Series 2 art direction](experiments/ART_DIRECTION_S2.md) · [B01.1 presentation](C:/Github/BLENDER_MOTION_LAB/reports/b01_1/TEST-B01.1.md) · [B02 articulation and transfer](C:/Github/BLENDER_MOTION_LAB/reports/b02/technical-and-transfer.md) · [B02 hose implementation](C:/Github/BLENDER_MOTION_LAB/scripts/b02/hose.py)

## Motion personality

**Playful, expressive, physical, fluid and agile.** Establish a clear silhouette and line of action. Lead with gaze or weight transfer, coordinate hips, torso and opposing limbs, and carry momentum through takeoff, impact, release and recovery. Let anticipation, timing, arcs, secondary motion, follow-through and facial reactions express the action and its emotion. Vary cadence and ease by load, material and intent. Use structured articulation for bracing and precise reach, freer curves in flight or swing, and constrained curves during a plant or grip. Match the visible stroke and the solved contact as the prop deforms.

Choose the material behavior before drawing the beat. Rigid objects keep their shape and pivots. Mass affects brace, acceleration and settling. Elastic props deform locally along the pull, releasing into a motivated rebound. Cloth follows the held point and trails at loose edges. Give the reading hold room to be still. [Motion Direction Profile V1](experiments/MOTION_DIRECTION_PROFILE_V1.md) · [B03 interactions and materials](C:/Github/BLENDER_MOTION_LAB/reports/b03/TEST-B03.md)

## Composition

- Begin with the learning situation and stage one focal action. Let the actual word or phrase act as a surface, obstacle, path, mechanism or glyph-based architecture when that makes its meaning visible. Isolate a letter when the detail clarifies the idea. During a transformation, carry identifiable parts into their new roles and return to readable type when the lesson needs it.
- Choose horizontal, vertical, curved or diagonal traversal, an expressive close-up, scale contrast or foreground occlusion to show the action clearly. Let a character-led track, object-led reveal or shared-element transition carry the viewer across the same space. Keep camera velocity continuous where the action is continuous, then settle the frame for dense reading.
- Place examples where the eye lands after the action. Check the dense reading frame and the muted sequence at phone size. Vary the layout with how the learner follows the meaning. The earlier compositions are references for individual decisions. [TEST 08.1 design](experiments/test-08-1/DESIGN.md)
