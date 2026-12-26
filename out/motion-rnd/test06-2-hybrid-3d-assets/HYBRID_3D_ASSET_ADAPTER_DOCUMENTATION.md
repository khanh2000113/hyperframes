# Hybrid 3D asset adapter

The adapter presents one rigid draw interface for a procedural mesh or a local glTF 2.0 asset. The scene controller owns the camera, position, speed, yaw, heel and wake. Asset normalization happens once on load. Each frame supplies the same pose object to either mesh implementation.

## Entry points

| Input or method | Contract |
|---|---|
| `createAsset(graphics, descriptor, options)` | Asynchronous preload. Descriptors are `{kind:'procedural',mesh,name}` or `{kind:'gltf',bytes,resolve?}`. `bytes` is a GLB or JSON glTF byte view. `resolve(relativeUri)` returns bytes for separate resources from a caller-owned local inventory. |
| Geometry and transforms | Local glTF node matrix or TRS composes through the selected scene graph. The adapter flattens the resolved matrices into a rigid model and preserves named node paths, primitive partitions and material identities. Normals use inverse transpose and mirrored nodes reverse their triangle winding. |
| Normalization `options` | `forward` and `up` define source directions. Output axes are forward +X, up +Y, and +Z from their cross product. Set `targetLength` on normalized X, or supply `unitScale`. Provide a source `pivot` or use the oriented bounding-box center. `contactHeight` replaces the pivot's oriented Y, and `placement` sets the canonical output offset. |
| `result.inspection` | Source and normalized bounds, source metadata, hierarchy and world matrices, primitive and triangle counts, materials, texture allocation estimates, normalized anchors and timing when an explicit measurement clock is supplied. |
| `result.draw({offset,angle,heel})` | Apply the parent pose before drawing geometry. The draw interface works for any rigid vehicle, aircraft, building or other model using the shared basis. Heterogeneous assets can set compatible forward/up vectors and anchors independently. |
| `result.anchor(name, pose)` | Align a contact or attachment point and return its posed world XYZ. Declare `{point,space:'source'}` for input units or `{point,space:'normalized'}` for output units. The same yaw and heel equations drive the GPU and anchor evaluation. |
| `materialOverrides`, `maxTextureEdge`, `textureLimits` | Override named material values and optionally limit uploaded image dimensions globally or per named image. The unmodified asset remains the provenance reference. |

The renderer adapter extends the native Test 06.1 WebGL program with a material branch on the same depth buffer and grading pass. That branch samples base color and emissive as sRGB, and normals, metallic/roughness and occlusion as linear data. The tested tanker includes base color, normal and emissive maps with scalar roughness and metallic values. The adapter reads metallic/roughness or occlusion maps if provided; the tanker fixture does not exercise those two map paths on screen. The GLSL implementation uses directional diffuse lighting, finite specular lobes, Fresnel-style rim and atmospheric fog. Contact shading is an analytic shadow-like term inherited from the sea shader. There is no physically simulated reflection, buoyancy or fluid wake.

GPU textures are keyed by image source, sampler and transfer function within an asset instance. Decode, resizing, GPU upload and a synchronization barrier complete before registration of the frame source. Rendering has no asset fetch or decode. Stable frame-time sampling and reused uploaded meshes make seeks independent of the previous frame. Host and driver changes can affect pixel results. Timing uses a caller-supplied harness clock and does not feed any scene calculation.

## Supported glTF profile

The implementation supports rigid triangular scenes with explicit position and normal accessors, optional TEXCOORD_0, indexed or unindexed geometry, hierarchical TRS or matrices, PNG/JPEG resources, and opaque or alpha-mask materials. GLB bytes, data URIs and local-resource JSON glTF can all use the same adapter. Unsupported required extensions, sparse accessors, morph targets, skinning and blend materials are rejected. Authored animation clips are reported as metadata and stay inactive. Other UV sets, texture transforms, renderer disposal within a live page, and GPU resource sharing between independent asset instances are outside this first profile. Closing the composition page releases its GPU context.

The executable audit feeds both a real GLB and JSON glTF referencing a local BIN into the decoder, compares the resulting meshes and hierarchy, then exercises nested transforms, material overrides, a forward-axis remap, scale normalization and attachment inheritance. The final render separately verifies repeated out-of-order frame hashes in both variants.

## Comparison setup

Both variants share an overall X length of 0.329 km. Variant A retains its original proportions. Variant B keeps the imported breadth and height relative to its length, so beam and freeboard differ through the mesh itself. The shared parent location, yaw, heel, camera and anchor positions are compared over all 480 frames. The wake uses a level root while the hull heels, just as in the original pipeline. Its world-space origin follows the same attachment point in both comparisons. The full bow and wake are held together at the end after a shared framing revision.

The unmodified Innerscene file is 7.4 MB compressed. Its 25 source images are 2048 × 2048. The final trial caps eight close-detail maps at 1024 px and the other 17 at 512 px to reduce upload allocation while retaining deck and hull detail at 1080 × 1920. Texture allocation estimates are separate from actual GPU memory. See the performance report for render time, JS heap samples, source file sizes and output checks.

## Render instructions

Use the accompanying source README and run from the isolated composition directory. `node render.mjs full` captures A and then B using one headless Chrome session, and `python review.py` decodes both masters, builds the synchronized side-by-side MP4 and saves the contact sheet and measurement report.

