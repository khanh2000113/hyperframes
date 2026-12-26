# Motion Direction Profile V1

Use this profile for character-driven semantic motion R&D. Read [Series 2 R&D art direction](ART_DIRECTION_S2.md) and the installed [Motion Design Skill](../.agents/skills/motion-design/SKILL.md) core. Load only the relevant director, pattern or reference file for each shot. The upstream [export reference](../.agents/skills/motion-design/reference/export-and-render.md) is archival in this workflow. Use the existing local HyperFrames or Remotion pipeline for exports. Creator MCP, remote rendering and hosted handoff are outside the project workflow.

## Precedence

Apply the following order within the workflow.

1. Explicit user instructions.
2. Local-only workflow and workspace protection.
3. Educational accuracy and readability.
4. Approved R&D visual identity.
5. Character geometry and physical constraints.
6. Semantic object continuity and event causality.
7. This motion direction profile.
8. Adapted upstream motion design heuristics.

Use the established flat-vector palette and character master. Keep the 1080 × 1920 layout at 30 fps, preserve existing safe zones and retain the world-space camera, deterministic frame sampling and actual contour deformation. Hold readable teaching text through the action and check comprehension at phone size with the sound muted.

## Direct the microbeat

Use one or two lines for an ordinary gesture. Write a compact frame plan for a prop handoff, camera crossing or major transformation.

| Decision | Prompt |
| --- | --- |
| Purpose, emotion, subject | What should a learner understand or feel? Name the action and choose one focal subject |
| Character, material, weight, path | What moves it? Choose a believable path for the mass, material and direction of travel |
| Timing, easing, anticipation, primary | Identify the frame of commitment and the visible preparation. Set a curve that reflects load and release. Give the primary action enough screen time to read |
| Secondary, follow-through, constraints | Let loose material or a facial reaction carry the tail. Keep planted feet, attached hands and other constrained points on their original anchors |
| Action handoff and camera | Carry state, direction and velocity into the next beat. Motivate tracking or reframing with the action or the place the character is about to reach |
| Sound, readability, resolution | Attach SFX to the existing event clock. Give the taught sense a clean visual resolution and a readable hold |

Use **Playful** as the source archetype. Favor lively arcs, clear anticipation and small expressive recoveries. Select the amount of overshoot and the timing per beat. Surprise can be sharp, a loaded transfer should settle firmly, and an arrival can slow into a quiet hold. Retain continuity at the seams between those moods.

Stage with one unmistakable hero action. Use a supported weight shift or hand wind-up before commitment, then an arc or a deliberate straight guide where mechanics call for it. Pose-to-pose control owns the character and contact path. Slow in or out where acceleration or weight explains it, and use steady travel on paths that call for constant speed. Preserve head shape, torso geometry, limb lengths and scale. Apply squash, stretch, exaggeration and recovery to suitable type contours, cloth edges or elastic props. Use secondary action, overlapping release and selective stillness to improve appeal.

## Materials and camera

| Material or layer | Direction |
| --- | --- |
| Rigid | Maintain shape and pivots. Use a small directional anticipation and a clean stop at contact |
| Heavy | Show bracing, delayed acceleration and an intentional transfer of load. Settle without prop overshoot at the support |
| Light | Start readily. Permit a small overshoot on a free axis after release |
| Elastic | Stretch along the force, preserve a convincing apparent volume and taper the rebound |
| Fabric | Lead with the held point or seam. Lag loose corners and cuff edges. Bring the material onto a body-relative fit smoothly |
| Paper | Use hinge-like bends, a brief flick, and a crease-first stop |
| Fluid-like geometry | Use a smooth path, delayed trailing contours and controlled convergence. Keep mapped parts identifiable |
| Mechanical assembly | Give each part a clear path and a positive lock. Place clicks on lock frames |
| Physical typography | Preserve critical counters and readable states. Move and deform editable contours from the actual contact or semantic origin |
| Camera | Track or reframe because the action reveals a new subject or place. Use controlled depth and continuous velocity. Reduce speed around dense reading |

Use the existing frame curves and solver. Use upstream durations and overshoot as artistic starting points. Inspect the engine's parameter definitions before applying any spring numbers. In a conventional mass–spring–damper model, stiffness is k, damping coefficient is c and damping ratio is ζ = c / (2√(km)), with mass m. The thresholds ζ < 1, ζ = 1 and ζ > 1 describe underdamping, critical damping and overdamping. They cannot be read as thresholds for the raw damping coefficients in the upstream table. If the engine uses different units or a normalized setting, use its definitions. Measure settling in frames.

## UI-to-2D motion adaptations

| Upstream guidance | R&D interpretation |
| --- | --- |
| 1/3-screen travel and 1/3 moving elements | Use as attention diagnostics. Continuous traversals can cross the frame, and the character, prop and camera can move together when the learner can follow one focal action |
| 500 ms stagger limit and shared reaction window | Retain readable order. Derive the timing from travel, contact and assembly dependencies. A connected part stays locked until release, and separate pieces may travel longer |
| One signature ease for 80% and one entrance pattern | Keep a recognizable personality. Choose local curves and entrances from force, material, emotion and reading needs |
| Always use ambient motion | Ambient is optional. A blink or breathing beat can add life where appropriate. Let the space rest when it helps reading |
| Prefer transform and opacity | Use these for appropriate staging. Use SVG contours, masks or component paths when an actual transformation teaches the action |
| Avoid text parallax | Allow deliberate world-space layering of environmental type. Keep teaching text stable and legible during reading holds |
| UI-duration, linear-motion and 60 fps rules | Keep 30 fps delivery. Choose durations from narrative and readable staging. Constant-speed physical travel is valid |
| Interactive accessibility mechanisms | Encoded video uses safe zones, sufficient contrast, stable reading holds, muted comprehension and comfortable pan/zoom. Any interactive viewer handles its own controls |

Keep contact changes on the shared clock. Counter-motion can clarify a lift or spatial passage, and subtle actions can overlap after their cause. Never stagger a material point away from its attached hand or foot. Keep the three layers practical. The primary layer teaches the action, the secondary reinforces it, and ambient stays optional. Keep glow, particles, gradients and decorative UI out of the default flat-vector treatment.

## Invocation for future R&D

1. Open a new Codex chat rooted at `C:\Github\hyperframes`. Select `hyperframes:motion-design` from the skill picker and use this profile with the Series 2 R&D art direction. Treat it as a creative review pass before authoring.
2. Use adaptive-video-editor for editorial planning and video-shotcraft for framing, transitions and Foley choices. Select focus, intent and material for the key beats before setting frame windows.
3. Check the Character, Semantic Motion and Composer entry points and the relevant effect registry. Use approved dependencies when available, and label new choreography and mappings in the local manifest.
4. Set one shared 30 fps event plan before implementation. Assemble actions and contact constraints, then work out secondary motion, the camera and Sound Design V2+ from the same timeline.
5. Validate contacts and causal order numerically. When a future render is authorized, use targeted native frames for readable holds and camera seams, then verify the encoded result with FFmpeg and FFprobe. Review technical evidence and creative quality separately.

[Installation and compatibility](MOTION_DESIGN_SKILL_INTEGRATION.md) · [TEST 08 dry run](MOTION_DIRECTION_TEST_08_DRY_RUN.md)
