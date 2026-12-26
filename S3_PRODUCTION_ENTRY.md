# Series 3 production entry · V1.0

**Status:** `SERIES_3_APPROVED_FOR_PRODUCTION`

The [official Series 3 visual and motion standard](VISUAL_TEMPLATE_S3.md) is the default for new English-learning episodes. Work in one isolated episode project under `C:\Github\hyperframes\experiments`. Keep approved Series 2, existing episodes, historical R&D and shared implementations read-only. Apply the default to new episodes. Existing Series 2 episodes retain their own standard.

## Start with a brief

Use a [compact content brief](S3_CONTENT_BRIEF_TEMPLATE.md). Paste it alongside this entry in a fresh Codex session rooted at `C:\Github\hyperframes`, or save it as `S3_BRIEF.md` in that workspace and run:

```powershell
codex -C 'C:\Github\hyperframes' 'Follow S3_PRODUCTION_ENTRY.md using S3_BRIEF.md. Deliver one local Series 3 episode for creative review.'
```

Teach practical English through a situation the audience can recognize, with natural expressions they can say aloud. Validate the English and Vietnamese in context. Make the action and on-screen copy clear on mute. Keep the motion playful, expressive, physical, fluid and agile, with near-upright standing and walking, stable support and context-dependent lean and curvature. Use the official standard for identity, shortened arms, pacing and composition.

### Content Strategy V2.0

- Evaluate each topic before production for audience pain, a recognizable communication context and a specific learning outcome.
- Prefer experiential hooks to conventional teaching introductions. Lead with the audience's difficulty or a real-life exchange.
- Choose the structure that serves the topic. Traditional educational, value-first, situation-driven and problem-and-realization structures can stand alone or combine. Interactive reflex challenges are temporarily excluded as a primary content format.
- Adapt color to the episode context. Keep the permanent background at `#F7F6F2` and maintain strong contrast and mobile readability. The previous purple palette remains available.

## Discover and route

Use the B05 lookup with local Node for a targeted keyword or exact capability ID. The exact ID returns the callable source, parameters, requirements, renderer, verification scope, limits and fallback. Read the reuse level and evidence status independently. Reuse stays within its verified or scene-specific context. [B05 capability catalog](C:/Github/BLENDER_MOTION_LAB/scripts/b05/capabilities.json) · [Discovery and action contract](C:/Github/BLENDER_MOTION_LAB/reports/b05/DISCOVERY.md)

```powershell
node 'C:\Github\BLENDER_MOTION_LAB\scripts\b05\lookup.mjs' locomotion.grounded
```

The reuse levels are **Level 1 — Motion Replay**, **Level 2 — Parameterized Reuse**, and **Level 3 — Context-aware Motion**.

1. Use an existing compatible native controller.
2. Fit an existing parameterized or context-aware capability.
3. Reuse evaluated motion data when the action and geometry match.
4. Author the missing scene-specific choreography.
5. Use Blender when the scene has a concrete unsupported constraint, depth crossing or deformation that warrants it.

Load only the source and motion data for the chosen capability. Use the local [Blender executable](C:/Github/Blender/blender.exe) or specifically reviewed MCP authoring when justified. Keep Blender MCP out of the default workflow and the final HyperFrames runtime. Activate Reanimate only when explicitly required for an approved R&D task.

- **Option B, preferred.** Reconstruct Blender-evaluated cubics, contours, contacts and camera natively with the B04 adapter. Keep the shared frame clock and a common transform for coupled elements. Sample painted contacts, seams, legibility and draw order. [B04 adapter](C:/Github/BLENDER_MOTION_LAB/scripts/b04/adapter.mjs) · [Technical evidence](C:/Github/BLENDER_MOTION_LAB/reports/b04/technical.md)
- **Option C, selective fallback.** If vector playback cannot preserve a required crossing, matte, surface intersection or nonlinear deformation, capture the shortest practical transparent interval for the dependent interaction. Leave independent text and background native. Check alpha over representative backgrounds, camera timing, masks and layer order. [B04 transparent-layer source](C:/Github/BLENDER_MOTION_LAB/scripts/b04/alpha_scene.py) · [B04 acceptance](C:/Github/BLENDER_MOTION_LAB/reports/b04/TEST-B04.md)

### Select the tools that fit the episode

| Need | Existing owner |
| --- | --- |
| Character identity, pose, face, locomotion and contacts | [Character System V1.0](experiments/character-system/v1/CHARACTER_SYSTEM_INDEX.md) |
| Meaning-driven typography, contour mapping and painted anchors | [Semantic Motion System V1.0](experiments/semantic-motion-system/v1/SEMANTIC_MOTION_INDEX.md) |
| Shared clock, actor and object state, camera and action handoffs | [Continuous Motion Composer V1.0](experiments/continuous-motion-composer/v1/COMPOSER_INTEGRATION.md) |
| Motion principles and project-specific movement direction | [Motion Design Skill](.agents/skills/motion-design/SKILL.md) · [Motion Direction Profile V1](experiments/MOTION_DIRECTION_PROFILE_V1.md) |
| Storytelling and pacing, then framing and camera | [Adaptive Video Editor](skills/adaptive-video-editor/SKILL.md) · [Video Shotcraft](skills/video-shotcraft-main/SKILL.md) |
| Capability discovery, selective advanced authoring and evaluated-motion reconstruction | [B05 lookup](C:/Github/BLENDER_MOTION_LAB/scripts/b05/lookup.mjs) · Blender · B04 adapter |
| Primary composition and render | [HyperFrames](skills/hyperframes/SKILL.md) · [HyperFrames CLI](skills/hyperframes-cli/SKILL.md). Use Remotion for a concrete requirement after checking compatibility for that scene. |
| Event-driven SFX | Sound Design V2+ through [Character V1 events](experiments/character-system/v1/events.ts) and the [local mixer](experiments/typography-object-morphing-05-1/sound.py) |

## Produce and review

1. Validate the brief, direct an original story and identify the few actions that need capability lookup. Reuse compatible motion first and author the gaps. Compose character, semantic type and motivated camera movement on one deterministic frame clock. Carry pose, root velocity and active locks through handoffs, with deliberate changes at their causes.
2. Design event-driven sound from movement, material, contact and transition context. Reuse the [local SFX bank](C:/Github/MOTION_GRAPHIC_V3/pilot-01/assets/sfx). Choose cues selectively. Align cue timing and external voice windows to the frame clock. Leave quiet beats and practical headroom for external ElevenLabs narration. [Pilot 02.1 SFX and voice timing](experiments/s3-production-pilot-02/pilot-02-1/README.md)
3. Preview the reading holds, contacts, seams, camera and cue alignment that matter. Fix concrete issues. Render one final local master and run proportionate QC with the current local HyperFrames checks and a decode check. Confirm codec, dimensions, frame rate, duration, timing and audio. Record only measurements and findings supported by source or renderer evidence.
4. Deliver for **user creative review**. Creative acceptance records the user's decision. Technical QC cites the actual checks and their scope. Claim publication readiness only after the user approves the episode. Add checks for concrete defects, unsupported motion, integration blockers, production regressions or critical missing technical evidence. Reuse historical evidence without repeating benchmarks, running exhaustive reports or rerendering for repeated acceptance. [Final Lock and Pilot 02.1 acceptance](S3_FINAL_LOCK_REPORT.md)

**Default output:** 1080 × 1920 vertical (9:16), 30 fps, H.264 at CRF 18, 24–28 seconds with about 25 seconds preferred when appropriate. Aim for roughly 8–10 meaningful microbeats, a concise CTA and a seamless loop when they suit the lesson. Deliver one local SFX-only MP4, editable episode source, a timed external voice-over script and concise implementation and QC notes. Generated narration and generated background music are outside this contract. Explicit episode briefs may override non-identity defaults.

## Known limits

- Arbitrary glyph adaptation remains unverified. Check the painted edge, scan-line branch and reach for a new glyph or author a local anchor. The B05 PUSH fixture uses one near palm because the far palm exceeded reach. Refit stance or prop placement before adding a far-palm lock.
- Automatic route planning and swept collision remain open. Author the path, support points and clearance for the scene. Climbs, swings, launches and some material responses remain scene-specific. Motion Replay stays Level 1 even where its contacts and seams were verified. A generalized semantic controller requires evidence across its own supported inputs.
- Option C can reduce direct vector editability and increase storage. B04 remains `USER_ACCEPTED_FOR_R&D`. Its partial draw-order portability, scoped production compatibility and source-solver differences keep their existing evidence status. Independent class masks cover nine event frames and the Remotion proof covers one SVG still. All-frame class masks and cross-engine animation remain unverified. Credit-saving percentages remain unmeasured. Address these limits when a concrete production requirement warrants it. [B04 technical record](C:/Github/BLENDER_MOTION_LAB/reports/b04/technical.md) · [TEST 09 record](S3_TEST_09_REPORT.md)
