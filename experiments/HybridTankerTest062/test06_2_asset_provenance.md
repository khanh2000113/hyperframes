# Test 06.2 asset provenance

## Variant A

Variant A uses the procedural tanker authored for Cinematic Hormuz Test 06.1. Its mesh builder and shared position, yaw, heel and wake are sourced from the frozen benchmark's `vessel.mjs`, `motion.mjs` and `meshes.mjs`. Test 06.2 copies these files into its own environment directory and uses them as inputs.

## Variant B

**Oil tanker** by **Innerscene Corp**, published as an original generic tanker model. Innerscene dedicates it under **CC0 1.0 Universal**, permitting use, modification and redistribution with no required credit. The publisher attribution also appears inside the GLB `asset.copyright`, and its root extras contain `CC0-1.0`. The author credit is retained here for provenance. The public “Download GLB” link supplied the file. [Innerscene asset and download](https://www.innerscene.com/tools/library/3d-parts/oil-tanker-7d16a21c) · [CC0 1.0 deed](https://creativecommons.org/publicdomain/zero/1.0/)

| Item | Measured or observed |
|---|---|
| Original file | `assets/oil-tanker.glb`, 7,400,852 bytes |
| SHA-256 | `38b4263e04a8f9f3c08468389b3fbcac1803afccfa329f5520cddea32e1c90db` |
| Format and contents | GLB 2.0, 20 nodes, 19 meshes, 43 triangle primitives, 46,244 triangles, 21 referenced materials, 25 embedded PNG/JPEG images |
| Actual imported axes | +X bow, +Y up, Z across beam. Binary coordinates take precedence over the listing's Z-up keel wording. |
| Model bounds | About 247.7 × 48.1 × 44.4 m in local X, Y, Z before normalization |
| Waterline basis | The two Hull materials `Antifouling red bottom paint` and `Red hull paint` meet at source Y = 14.4 m. This seam is the visual waterline datum. |
| Modifications at import | Uniformly scale to 329 m overall, align the longitudinal midpoint and paint seam to the comparison rig, resize uploaded images for the test, and adjust roughness for red paint and bridge-window paint. Original GLB bytes stay in the source package. |

The adapter retains the source bow, railings, cargo manifolds, catwalk, lifeboat, foremast, bridge, and funnel. The supplied images include base color, several normals, and an emissive light map. Object orientation and dimensions were checked from the downloaded bytes.

## Shared environment

The environment is inherited from Test 06.1. The packed atlas derives from Natural Earth public-domain land data and Mapzen Terrain Tiles. Attribution and the original preparation details travel with the environment copy. [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) · [Mapzen Terrain Tiles attribution](https://registry.opendata.aws/terrain-tiles/)

