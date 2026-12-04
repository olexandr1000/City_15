# v2: the 3D rebuild (work in progress)

The rebuild the user asked for on Dec 4, 2026 (realistic, 3D-native, closed at rest, the lower body from above the navel to mid-thigh,
positions legs together / exam / bearing down, soft tissue for touch, a new pubic hair system). Built to `../REFERENCE3D.md`.

- `loft.js`: the surface engine. One continuous skin as a loft of cross-sections (stations), every vertex at a fixed place, pockets cut
  out and joined by rings (vagina, anus, urethra, the space under the hood). Fast enough to recompute live.
- `anat.js`: the anatomy on the loft (first pass; the large-scale form is being redone on a body-shape base for the thighs, buttocks,
  belly and mons).
- `run.js` + `render.py`: build a woman in a pose and render it with Blender (`node run.js out/t '{"legs":1}' ref 1`, then
  `<python with bpy> render.py out/t "front=0 0 260:0 5 0" 480 10`).
