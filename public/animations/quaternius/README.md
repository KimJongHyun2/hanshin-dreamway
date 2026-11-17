# KU-O walk motion credit

Author: Quaternius. Asset: Universal Animation Library, standard free edition,
`Walk_Loop`. License: **CC0 1.0** (full text in LICENSE.txt).

Official source and license: https://quaternius.com/packs/universalanimationlibrary.html

Downloaded from the glTF-only mirror:
https://github.com/J-Ponzo/gltf-universal-animation-library/tree/e24c23cf2a1323488a3faa226ea7ea21f644b73e

Source files: `glTF/AnimationLibrary_Godot_Standard.gltf` and `.bin`.

SHA-256:
- glTF: `0ff075c7ad6855c5c2c37a171592ee8f0d6ab2f58259e2be77a9b63dd8027765`
- bin: `6e65377d81558333c4093dbb144a48fd19019343d82b1a3a7992a98ec0e0543c`

Changes: `scripts/extract-kuo-walk.mjs` samples the original animation at 65
cycle points, extracts foot trajectories and arm swing in world coordinates,
and reduces distances for KU-O. `src/kuoRig.ts` retargets those trajectories
with a two-bone leg solve and generates Three.js quaternion tracks. Human
heel roll is removed for the mascot's broad feet. There is no tail animation.
The short rig, skin weights, roaming path and jump interaction are project code.

Only the compact derived motion data in `src/data/kuoWalk.json` is bundled at
runtime; the original human model and full animation library are not shipped.
