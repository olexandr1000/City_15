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
  The buttock lobe is tilted (top toward the back) so it rises out of the lower back. Its numbers were fitted so the back profile is one
  convex curve with no dent between the upper cheek and the lower one for lean, average, heavy and older builds together
  (`node fprof.js <fat> '<extra P json>'` prints the profile every 10 mm with the step per 10 mm; the steps should shrink going down).
  The upper cheek is rounder on its inner side, so the natal cleft runs deep (about 3 cm at mid-height) up toward the sacrum and closes
  there (`node cleft.js <fat>` prints the groove depth by height).
  Smoothness rules learnt the hard way: the smooth union is a cubic (curvature-continuous) blend; any weight that sets a blend size or a
  radius must be smooth (no hard max/min of two ramps: `orS` is the smooth 'either'); radius switches inside a mass need room (several
  cm), or they draw a line on the skin. `node gscan.js <fat> '[x,y,z]' '[x,y,z]'` walks across the skin between two points and prints
  how far the normal turns per step for the whole field and for each mass (`parts()`), which finds where a seam comes from;
  `colparts.js` colours a mesh by the nearest mass.
- `vulva.js` (VVULVA): the vulva, perineum and anus as one detailed skin laid on the body, at true scale from her traits
  (`anat.js` randomWoman/REF). The deep midline is the body's own midline skin (traced just off the midline: up the mons, along the
  floor of the vulva, round the anus, up the bottom of the natal cleft); arc length s along it (0 at the opening) places every landmark.
  The outer labia are fat pads added to the body's field along that midline (crest about 13 mm out, sloping to the groin crease,
  lower and wider in front), cut on their inner side by the inner labia (or the hood) plus a skin gap, so at rest they touch each other
  and the inner labia: the closed cleft is a contact face. The cleft shallows toward both commissures (the pads join from the bottom
  up) and the pads' fat runs on into the mons and thins over the perineum. Stations (cross-sections) stand across the midline; in the
  open cleft each side's chain is the vestibule and inner labium (explicit, from `blade()`/`hoodPts()`), then the body's section traced
  outward from the outer labium's inner face (`section.js`, a contour walk that keeps the inside on one hand so it rounds sharp folds);
  elsewhere the chain is the body's section from the midline. The loft (`loft.js`) makes the surface with pockets for the vagina, anus,
  urethra and the glans under the hood; rows and outer columns are put back on the body's surface and evened out over it.
  `node vbuild.js out/v 27` writes the strip; `node vbody.js out/vb 27` + `mcube.py` the body with the outer labia;
  `python stitch2.py out/v out/vb out/w` joins them into one watertight surface (the body is cut along the strip's edge and both
  edges are threaded into one shared seam). `vsec2.js` + `plot2.py` plot sections.
- The lower body as one mesh (`param.py`, Dec 4): the user asked for the whole groin to be part of the detailed mesh. The strip is now
  narrow (the vulva out to the groin creases, the perineum, the anus, the natal cleft's contact faces); round the root of each thigh is
  a ring patch that starts at the line where the thigh meets the trunk (`body.js junction()`: the groin crease in front, the fold under
  the buttock behind, beside the vulva the strip's edge) and runs down to the thigh's cut. Its rings and columns come from a smooth
  (harmonic) field solved on the marching-cubes body (positive weights, so no false bumps): columns are the field's flow lines from each
  start point, rings its levels, then the grid is evened over the skin. The trunk (belly, mons, hips, buttocks) is the body's own surface
  threaded vertex to vertex into the strip's edge and the junction lines. Run: `node vbuild.js out/n 27`, `node vbody.js out/nb 27`,
  `mcube.py out/nb`, `node vjunc.js out/nb 27`, `python param.py out/n out/nb out/p`. A trunk patch made the same way smeared across the
  lower natal cleft (flow lines from the cleft's edge spread into a sheet), so the trunk stays the body's surface for now.
- Soft tissue (Dec 5, user's proposal): contact between the thighs, the outer labia and the buttocks is to be solved, not drawn. The shape is built in an open rest pose (`P.abd` degrees: each thigh swung out about its hip joint, centre about (85, -15, 55); the inner thigh's own round section, `flat` 0, and no carve round the labia), so no surface lies in a contact gap and the mesh builds clean. Run the build with `'{"abd":10}'` as the extra parameters (vbuild, vbody, vjunc). Next: a tetrahedral tissue model under the skin (fine at the vulva and perineum), nodes deep in the thigh and pelvis attached to the bones, an XPBD solver (volume, shape, skin, contact between left and right parts) that brings the legs together; the detailed mesh is bound to the tets. `folds.py <prefix>` lists folded and open edges by place; `sheet.sh <prefix> [dbg]` renders six views.
- The soft tissue solve (Dec 5): `tetgen.py <one-side prefix> <out> <fat> '{"abd":10}'` fills the open-pose body with tetrahedra (about 5 mm round the vulva, perineum and anus, 9 mm on the inner thighs, coarser deep inside; about 9,800 nodes and 54,000 tetrahedra), cut along the closed clefts so each side can move on its own, with a tissue per tetrahedron (fat, relaxed muscle, the outer labium's fat pad, the perineal body) and the nodes deeper than the fat and a layer of muscle held by the bones (pelvis, or the femur on that side, blended across the groin by the junction value; `ptq.js` gives those values). `soft.js` (VSOFT) is the solver, plain JS for node and the browser: XPBD with stable Neo-Hookean tetrahedra (the shape and volume terms solved together as one 2 x 2 system: solved one after the other they do not balance at rest and the tissue jitters), a skin membrane that resists stretch but not compression, the bones as moving targets, and skin-to-skin contact with friction between any two pieces of skin that are not neighbours at rest (or are the two sides of a closed cleft). Positions in double precision; slivers left out of the solve. `close.js <tet prefix> <out> 1.2 0.8 12` turns the femurs back to standing over 1.2 s and lets it settle (about 30 s in node; no inverted tetrahedra). `bind.py <mesh> <tet> <moved nodes> <out>` carries the detailed mesh: each skin vertex on the nearest face of the tissue's surface (its offset in that face's turning frame), deep vertices (the canals) in their tetrahedron, the movement smoothed over the mesh. `render.py` now uses face-area-weighted normals (as three.js does): Blender's angle weighting let marching-cubes slivers glint. `spk.py <rest> <moved>` reports roughness of the movement and faces turned over.
- Mons, lips and commissures (Dec 5): the line across the top of the vulva and the pale sliver at the back were folds in the strip, where the last station with a hood or vestibule (still 8-10 mm wide) met the next one, where the cleft starts closing and the inner columns are bunched at the midline. The inner structures now shrink to the midline before the cleft starts to close (`wIn`), with extra stations through the hood's taper and the fourchette. The outer labium's fat thins out over about 3.5 cm into the mons, its height follows the envelope to zero with zero slope, its blend with the body fades with it, and its outer edge is a soft wall (each of these left a small step). Contact in the solver now also works across folds (a point near a face at rest counts if it stood in front of it with a gap); the binding takes only tissue faces that face the skin point's way (away from the midline). The lips are smooth at full zoom: most of the jaggedness was the sliver glints and the folds above. Tools: `build.sh <tag>` (the whole open-pose build), `crease.py <prefix> '[lo]' '[hi]' <deg>` (sharp edges in a box), `chains.js s0,s1` (each station's 19 points by distance along the skin), `meshdev.js` (strip vertices' distance from the surface), `prof.js` (the front surface's bend along vertical lines). Open: a fuzzy line along the seam where the strip meets the trunk at the groin (the threading fans; present before the solve), a small notch at the top of the slit, a pale spot where the thighs meet below the vulva, the anus still a plain pocket.
- Plan for the mesh: the detailed strip (mons, vulva, perineum, anus, natal cleft; `loft.js`) plus a torso tube (hip ring to above the
  navel, with the navel as a pocket) and one tube per thigh (from the hip ring and the strip's edge down to mid-thigh), all laid on
  `body.js`, sharing their edges. Then: soft tissue (XPBD on about 1,000 points), the pubic hair follicle system with growth from
  shaved to fully grown and razor / bad razor / wax effects, textures, and the viewer.
- `run.js` + `render.py`: build a woman in a pose and render it with Blender (`node run.js out/t '{"legs":1}' ref 1`, then
  `<python with bpy> render.py out/t "front=0 0 260:0 5 0" 480 10`).
