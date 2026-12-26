# Series 2 R&D art direction

## Visual baseline

Use Character System V1.0 as the character master. Keep its canonical geometry, white round head, violet-tinted torso, verified uniform scale of `0.5015`, head-local facial expressions and blinking, and reusable action and contact architecture. Keep the Series 2 palette of warm paper `#F7F6F2`, ink `#141416` and violet `#6D28D9`. [Character Master V1.0](character-system/v1/CHARACTER_MASTER_V1.md)

## Semantic motion

The next R&D direction is **Typography → Object → Character Interaction → Object-to-Typography Transformation**. Use the meaning of the word or phrase to motivate the object's form, the character's action and the final return to type.

- Start with readable kinetic typography. Where the type changes form, show a traceable deformation or reconstruction of its actual glyph geometry.
- Build objects from meaningful glyph components and give the character a physical reason to touch, move or use them. Use shared contact anchors so the pose and the object respond to the same event.
- When the object returns to type, keep a recognizable part in motion so the viewer can follow what became a letter or word.
- Carry character position, object state and momentum across one shared space. Let the camera follow the action and reveal the next beat.
- Place SFX on the motion-event clock so contacts, material responses and settlements are audible at their corresponding frames.

## UI Motion policy

Keep the existing Effect Library and TEST 01 modules as historical and reusable sources. Treat timing, easing, sequencing, state transitions, stagger, connection animation, progress and completion feedback as motion mechanisms that can be adapted to Series 2.

UI Motion is optional. Use it when it clarifies the educational action or its outcome, and adapt the presentation to the flat-vector Series 2 palette. Dark UI panels, neon glow, bloom, luminous gradients and futuristic interface styling are outside the default Series 2 treatment. Decorative UI that adds no information about the action has no role in the composition.

Creative acceptance for Semantic Motion System V1 centers on readability, visible glyph-to-object and object-to-type relationships, believable character contact, continuous movement and visual causality. UI Motion integration is optional for acceptance.

## TEST 05.3 reference

TEST 05.3 supplies verified cross-engine, contact, event and sound evidence. Its art direction review records the Series 2 visual mismatch separately. [Technical acceptance](<../out/test 05.3/ACCEPTANCE_REPORT.md>) · [Art direction review](<../out/test 05.3/ART_DIRECTION_REVIEW.md>)

## Motion direction for new R&D

Use the [Motion Direction Profile V1](MOTION_DIRECTION_PROFILE_V1.md) with the project-local LottieFiles Motion Design Skill when developing emotional intent, material timing and choreography. The profile governs the skill’s UI heuristics in this project. Implementation and export use the existing local rendering engines. [Integration audit](MOTION_DESIGN_SKILL_INTEGRATION.md)

