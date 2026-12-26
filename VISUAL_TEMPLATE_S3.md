# Series 3 visual and motion standard · V1.0

**Status:** `SERIES_3_APPROVED_FOR_PRODUCTION`

This is the default visual and motion standard for new Series 3 English-learning episodes. Start with the [Series 3 production entry](S3_PRODUCTION_ENTRY.md).

## Identity and staging

| Element | Standard |
| --- | --- |
| Palette | Warm paper `#F7F6F2` is the only permanently locked color. Choose primary ink, accents, character tints and object colors for the episode context, with strong contrast at phone scale. The previous purple palette remains available with ink `#141416`, violet `#6D28D9` and shirt tint `#E8DDF9`. |
| Head and torso | Use the canonical Character System V1.0 circular head (radius 62 in rig units), torso and collar paths, shoulder and hip anchors, and rounded ink strokes. Keep eyes and mouth minimal on the head-local anchors. Reuse the established expressions and gaze cues. |
| Footless silhouette | Keep canonical lower-limb proportions. Draw to the round ankle endpoints. Keep foot and toe IK controls, poles, support tracks and contact events available to the solve and hidden in the picture. |
| Art and text | Use flat vectors, clean silhouettes and counters, and readable contrast. Be Vietnam Pro is the established teaching typeface. Set copy, size, reading duration and overlay clearance for phone viewing. |
| Screen scale | Stage the character lightly. Choose screen-space size and scale contrast for the scene, action and reading needs. B01.1/B02's 80%-of-B01 staging and B05's tested `0.4012` solve scale are reference configurations. Keep the character, object and contact offsets coherent when reframing or scaling an interaction. |

[Character Master V1.0](experiments/character-system/v1/CHARACTER_MASTER_V1.md) · [B01.1 footless presentation](C:/Github/BLENDER_MOTION_LAB/reports/b01_1/TEST-B01.1.md) · [B02 articulation and transfer](C:/Github/BLENDER_MOTION_LAB/reports/b02/technical-and-transfer.md)

### Approved arm presentation

Use **0.88× the Character System V1.0 upper-arm and forearm lengths** on both sides. Pilot 02.1 derives the nominal lengths from `boneLengths.arms` and applies the same factor in its virtual two-bone solve. The values below are rounded rig-local lengths before actor or camera scaling. The exact rule is the ratio applied to each canonical bone.

| Rig side | V1.0 upper / forearm | Series 3 upper / forearm |
| --- | ---: | ---: |
| Left, index 0 | 44.450 / 49.258 | 39.116 / 43.347 |
| Right, index 1 | 50.637 / 49.103 | 44.561 / 43.211 |

Keep the shared V1 solver and source geometry intact. Pilot 02.1 takes the full pose from V1, uses a shorter virtual solve for the arms, and restores its results to the canonical shoulder origins. It uses a lower elbow on each character's counter-side arm for the café staging. Choose the elbow branch for the action and keep stable locks through transitions. Validate reach and the painted point using the arm representation the episode draws. Reposition the actor, target or prop if the shortened arm misses. Preserve the nominal segment lengths.

The V1 native arm representation, B02/B05 cubic presentation and historical evaluated Blender limbs have their own input and reach assumptions. For an accepted Series 3 composition, fit the 0.88× presentation and confirm reach, continuity, draw order and stroke-to-surface alignment after retargeting. Where evaluated replay depends on its original anatomy or shared motion, keep the entire interaction coherent and route to a compatible fitted controller or targeted authoring if the approved presentation cannot be preserved. [Canonical bone definitions](experiments/character-typography-04/rig.ts) · [Accepted arm fit](experiments/s3-production-pilot-02/pilot-02-1/arm-fit.ts)

## Motion personality and stability

**Playful · Expressive · Physical · Fluid · Agile.** Lead with gaze or weight transfer, then coordinate pelvis, torso and limbs. Let momentum and material guide anticipation, impact and release. Choose the material response before posing the beat. Rigid objects preserve shape and pivot. Mass changes the brace and settle. Elastic deformation starts at the force point and rebounds from release. Cloth follows its hold and trails at loose edges.

- **Ordinary standing, walking and carrying.** Keep the torso near upright and the head relatively stable. Coordinate root travel with the planted foot and use a subtle vertical pelvis path. As starting points, try about 0–2° of torso tilt at rest and 0–5° for ordinary flat walking. Avoid unnecessary lateral rocking, repetitive whole-body oscillation, and persistent contracted poses. Give routine gestures relaxed silhouettes and avoid hooked upward arm curves and over-long reaches.
- **Motivated expression and load.** Allow stronger body lean or limb curvature for acceleration, braking, jumping, physical resistance, pushing, pulling, swinging, expressive gestures and emotional reactions. Carry the impulse through the release and settle into the next support state.
- **Hybrid Rubber Hose.** Use it selectively for expressive action, with a restrained or structured curve during neutral poses, walking and reliable contact. Keep the visible wrist or ankle at its solved anchor, preserve the intended length budget, and check the moving edge where type or material deforms. Pilot 02.1 uses restrained B05-derived cubic rounding and adds flex during the opening reaction. Its curve settings are scene references. [Accepted motion and drawing](experiments/s3-production-pilot-02/pilot-02-1/README.md) · [Motion Direction Profile V1](experiments/MOTION_DIRECTION_PROFILE_V1.md)

## Pacing and mobile readability

- Establish a strong hook within the first three seconds. Prefer an experiential hook grounded in the audience's difficulty or a real-life exchange. Use concise anticipation, efficient recovery, timing contrast and clear handoffs. Overlap related actions when the eye can follow the teaching moment.
- Use 24–28 seconds by default. Aim near 25 seconds when the content fits and about 8–10 meaningful microbeats when the lesson calls for them. Trim unmotivated static gaps longer than about 0.6–0.8 seconds. Use longer settled reading and speaking-practice windows when the learner needs them.
- Recut the timing beat by beat so speed supports comprehension. Skip decorative motion added solely to fill a pause. Keep the key English and supporting text readable at phone scale, and confirm that the situation and lesson make sense muted.
- End with a concise speaking prompt when appropriate. Use a seamless visual loop when it serves the lesson.

## Composition

- Stage one focal action at a time in a coherent space. When it clarifies meaning, let the taught word or phrase serve as a semantic object, terrain, architecture, obstacle, contact surface, elastic material or transformation source. Use an isolated letter only where the detail earns it. Preserve recognizable parts during a transformation and return to readable language when needed.
- Vary layout, route, scale and framing with the story. Use character-led tracking, an object-led reveal or a shared physical element to guide the viewer into the next beat. Carry spatial and camera velocity through continuous motion and settle the frame for dense reading. Avoid recurring heading–character–caption staging.
- Use historical compositions as evidence and examples of particular capabilities. Author the scene and choreography around the new teaching situation. [Candidate specification](VISUAL_TEMPLATE_S3_CANDIDATE.md) · [Final Lock and acceptance record](S3_FINAL_LOCK_REPORT.md)
