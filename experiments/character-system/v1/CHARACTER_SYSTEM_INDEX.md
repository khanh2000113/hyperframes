# Character System V1.0 index

| Layer | Public files | Entry points |
| --- | --- | --- |
| Geometry | `geometry.ts` | `geometry`, `boneLengths`, `solve`, `renderRigSvg` |
| Scale | `scale.ts` | `defaultScale`, `createScale`, `scaleProvenance` |
| Facial expression | `expressions.ts` | `presets`, `createExpressionTrack`, `headAttachment`, `renderFaceSvg` |
| Locomotion | `locomotion.ts` | `createFootTrack`, `sampleRootTrack`, `createGroundedController`, `armSwing`, `flightArc` |
| Context interaction | `contacts.ts`, `interactions.ts` | `surfaceFoot`, `applyHandContact`, `createDoor`, `createCycle`, `createMount`, `createRide` |
| Events and handoffs | `events.ts`, `transitions.ts` | `createMotionClock`, `soundCues`, `series2CueMap`, `inspectHandoff`, `composeActions` |
| SVG adapter | `svg.ts` | `renderCharacterSvg` accepts a neutral, parameterized or faceless pose |

[Action library and statuses](C:/Github/hyperframes/experiments/character-system/v1/character_registry.json) · [Master specification](C:/Github/hyperframes/experiments/character-system/v1/CHARACTER_MASTER_V1.md) · [Provenance and acceptance](C:/Github/hyperframes/experiments/character-system/v1/PROVENANCE_AND_ACCEPTANCE.md)

## Use one world and motion clock

Author positions in the same world units as the object and camera tracks. Build foot placements from floor coordinates or local coordinates on a sampled surface. Give each placement its actual landing and lift-off frames. The grounded controller samples the root path and the two foot tracks independently, then computes an IK-compatible pelvis height. Art-directed stride length follows from the distance between placements. The reach audit catches geometry and timing combinations that exceed the rig.

Use one absolute frame clock across the sequence. For example, the character's grip and the door's hinge angle can use the same `grip` and `open` events while a camera looks at the door handle returned by `createDoor`. A glyph response declares contact as a predecessor. Expression transitions reference events by ID, and `series2CueMap` supplies the same frame and cue to the local Foley mixer. The consumer owns rendering, camera keys, copy, glyph shapes and sound material.

```ts
import {
  createMotionClock, createExpressionTrack, createDoor, applyHandContact,
  phase, renderCharacterSvg,
} from "./index";

const clock = createMotionClock(30, [
  { id: "reach", kind: "approach", frame: 16 },
  { id: "grip", kind: "hand-contact", frame: 22, sfx: ["click.wav", 0.1, 0.12, 0] },
  { id: "open", kind: "object-activation", frame: 24, after: ["grip"] },
  { id: "clear", kind: "clearance", frame: 42, after: ["open"] },
  { id: "release", kind: "release", frame: 44, after: ["clear"] },
]);
const door = createDoor({
  hingeX: 212, top: 20, handle: [134, 139],
  angle: f => 1.2 * phase(f, clock.frame("open"), clock.frame("clear")),
});
const expression = createExpressionTrack(clock, "NEUTRAL", [
  { event: "grip", expression: "FOCUS", transitionFrames: 4 },
  { event: "clear", expression: "HAPPY", transitionFrames: 6 },
]);
// Sample the caller's grounded controller at the same global frame f.
function characterAt(f, baseSample) {
  const { pose } = applyHandContact(baseSample, f, {
    id: "door-lever", hand: 1, anchor: door.handle,
    approachStart: clock.frame("reach"), lockStart: clock.frame("grip"),
    releaseStart: clock.frame("release"), releaseEnd: 49,
  });
  return renderCharacterSvg(pose, expression(f));
}
```

Mount and ride share one cycle instance. Supply a reachable approach sample, mount and grip frames, and two pedal lift-off frames. The validated mount assumes the bike is stationary until seating. Pass the same `bar`, `pedal`, `saddle` and `wheelRotation` samples to the prop renderer.

For transitions, give both controllers a sample at the handoff and on their respective adjacent frames. `inspectHandoff` compares absolute root and solved pose, scale, finite-difference pelvis velocity and active constraints. Explicitly declare newly acquired or released lock IDs. `composeActions` joins controllers only when the requested checks pass. New choreography needs its own tolerances and evidence.

## Local verification

From this directory, run `node validation/check.mjs` for the numerical fixtures and the unmodified Series 2 offline mixer test. Run `node validation/render.mjs` for the single Remotion/Chromium sheet. The validation runner uses the local installed companion; the reusable modules use plain TypeScript and output an SVG fragment.
