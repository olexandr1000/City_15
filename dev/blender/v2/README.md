# v2: the 3D rebuild (work in progress)

The rebuild the user asked for on Dec 4, 2026 (realistic, 3D-native, closed at rest, the lower body from above the navel to mid-thigh,
positions legs together / exam / bearing down, soft tissue for touch, a new pubic hair system). Built to `../REFERENCE3D.md`.

- `loft.js`: the surface engine. One continuous skin as a loft of cross-sections (stations), every vertex at a fixed place, pockets cut
  out and joined by rings (vagina, anus, urethra, the space under the hood). Fast enough to recompute live.
- `anat.js`: the anatomy on the loft (first pass; the large-scale form is being redone on a body-shape base for the thighs, buttocks,
  belly and mons).
- `body.js`: the large form as a smooth signed distance (lower torso from above the navel, pelvis, buttocks, thighs to mid-thigh, mons),
  sized by body fat with the fat-thickness fits from the research, the thighs swung about the hip joints by the pose; each side has its
  own field so the inner thighs and the natal cleft meet as contact surfaces. `bodygrid.js` + `mcube.py` mesh it for a quick look.
  Rebuilt from overlapping masses (waist, lower belly, pelvis closed by the floor between the legs, mons, outer hips, buttocks, egg-shaped
  thighs growing out of the hips) sized from measured women; `measure()` reports widths, depths, the inner-thigh gap and thigh girths
  against the targets; `bodyshot.sh <prefix> <body fat>` renders front, side, back and three-quarter. The exam position will be made by
  skinning the finished mesh about the hip joints, not by moving these masses.
  The buttocks and lower back are fitted to a reference side profile (`node profile.js <body fat>` prints the most posterior point at each
  height against it, and the natal cleft's gap): the hollow of the waist, the sweep out over the sacrum, the buttock standing about 7 cm
  proud of the hollow and overhanging the back of the thigh by about 4.5 cm at the furrow, the cleft closed down to about the crotch.
  The buttock is fuller in its lower half and on its inner side lower down; the furrow is tight medially and fades toward the outer thigh.
  The upper buttock carries the convexity up to the iliac crests (where the lower back's hollow turns). Size and shape follow her
  weight and age: from her buttock fat thickness (lean about 2.5 cm less projection than the reference, heavier about 3 cm more,
  wider, set lower, deeper furrow), age sag (lower, flatter on top), and a per-woman gluteal muscle factor (`glute`).
- Plan for the mesh: the detailed strip (mons, vulva, perineum, anus, natal cleft; `loft.js`) plus a torso tube (hip ring to above the
  navel, with the navel as a pocket) and one tube per thigh (from the hip ring and the strip's edge down to mid-thigh), all laid on
  `body.js`, sharing their edges. Then: soft tissue (XPBD on about 1,000 points), the pubic hair follicle system with growth from
  shaved to fully grown and razor / bad razor / wax effects, textures, and the viewer.
- `run.js` + `render.py`: build a woman in a pose and render it with Blender (`node run.js out/t '{"legs":1}' ref 1`, then
  `<python with bpy> render.py out/t "front=0 0 260:0 5 0" 480 10`).
