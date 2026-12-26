# TEST 07 limitations and readiness

Continuous Motion Composer V1.0 is ready for R&D compositions that supply authored motions, manually mapped shapes and a shared event clock. This benchmark validates the full native HyperFrames path with Character V1, Semantic V1 and encoded Foley in one artifact.

- Reach, lift, carry, lower and sit use the verified grounded and hand-contact primitives with TEST 07 posture and position tracks. The composer accepts new tracks through its controller interfaces. Autonomous lifters, a generic sit controller and collision planning remain future capabilities.
- The prop retains one identity through BOX, parcel, CHAIR and chair. The mapping explicitly authors every split and destination. Wider contour topology, character occlusion in other camera angles, and dynamic weight or tipping remain unverified.
- The character stays right-facing in a single 2D profile. The approach and seated posture rely on this specific stool-height chair and authored foot locations. The system validates anchor matching, with side-view silhouettes and contact timing as the review evidence.
- Native HyperFrames 0.9.15 produced the full TEST 07 sequence. Remotion cross-engine still parity is available from TEST 06. Full-sequence Remotion rendering of TEST 07 is unverified.
- The educational phrases were visually reviewed for framing and readability. Beginner comprehension has no viewer-study evidence. Main Production adoption is a separate review decision.

[Acceptance report](ACCEPTANCE_REPORT.md) · [Composer source and reproduction](../../experiments/continuous-motion-composer/v1/COMPOSER_INTEGRATION.md)
