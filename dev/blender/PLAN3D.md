# The 3D vulva viewer: plan and architecture (handover)

A separate test viewer for now (not wired into the game). The user's direction (Dec 4, 2026): a highly customisable, dynamic mesh
that is a base to improve on night after night; animations planned for touch-driven motion from the start; realistic skin shading and
textures (detail normal maps, reflections); more depth and realistic shaping of the vagina. Adults only (the exporter and the viewer's
women are 18 and over). Clinical tone in all text.

Published (private) at https://claude.ai/artifact/DGe11avJEwMpo7mK5pS14W (the same link as the first viewer, updated in place).
Code: `dev/blender/vulva3d_template.py` (template), `dev/blender/vulva3d_tex.py` (detail maps), `dev/blender/viewer3d/` (page,
`deform.js`, `woman.js`, `build.sh`). Build: `PY=<python with bpy> bash dev/blender/viewer3d/build.sh` → `dev/out/viewer3d/`.

## Why a template and not a rebuild
The first generator rebuilt a new mesh for every woman (signed distances and meshing: seconds on a phone, and no smooth motion).
The template approach: one high-quality mesh built once, offline; every vertex bound to the anatomical parts it belongs to; a woman
is a set of parameters that move the parts; the vertices follow. A new woman takes about 2.5 s on a desktop CPU; states and touch
blend on the GPU with no rebuild.

## Pieces
1. **Template (offline, `vulva3d_template.py`, about a minute)**: the reference woman (`template_ref.json`: long inner labia, a double
   hood, the canal open and 85 mm deep) as signed distances: the body height field `Hb` (pelvis in the exam position, mons, outer labia,
   cleft walls and floor, perineum, anus), the soft parts as clouds of spheres along the same surfaces the viewer rebuilds (inner labia
   sheets, prepuce folds, the hood's core and its two folds, frenulum), ellipsoids (glans, urethral papilla), cut-outs (meatus, fossa,
   the canal). The hood joins the floor with a wide fillet (2 mm), the small parts with a tight one (1.1 mm). Marching cubes at 0.3 mm,
   Taubin smoothing, Blender's collapse decimation to 220 k triangles, then 12 rounds of tangential relaxation with re-projection onto
   the distance field (the collapse leaves long thin triangles over the smooth outer labia). Per vertex: up to three parts with weights
   from their distances; baked ambient occlusion from the distance field. Exported as base64 text (`tpl.txt`, `tpl.json`).
2. **Deformer (`viewer3d/deform.js`)**: `model(P, channels)` rebuilds every part's frame from a woman's parameters (the same formulas
   as the template and the 2D system's `vulvaGenes`); `bind` stores each vertex's coordinates on its parts (body: x, y and height over
   the reference surface; sheets and lines: nearest node and offset in its frame; glans: offset over its radii; canal: depth, angle,
   relative radius); `deform` puts each vertex at the weighted sum of its parts' positions; `relax` smooths the displacement over the
   seam zone (vertices bound to more than one part, plus eight rings of body round them) by over-relaxation, holding the template's own
   curvature, so where parts move apart (the canal's entrance closing to a slit, an inner labium pulled aside) the skin between follows
   both instead of tearing. The body's height is read from a 1.25 mm grid by Catmull-Rom (linear interpolation left a crease at every
   grid line). The outer labia's length envelope closes with zero slope (no crease where they end).
3. **Morph layers per woman (`viewer3d/woman.js`)**: the natural shape is the base; one layer per channel (arousal, outer labia spread,
   left and right inner labium drawn aside, hood drawn back, opening widened), each a full deform of the parts that channel moves, with
   its own normals. three.js blends them on the GPU (`morphTargetInfluences`), so any mix animates smoothly. Hair has layers for arousal
   and spread. A trait change rebuilds the woman.
4. **Vagina**: length from the woman (7 to 9.5 cm, +30% aroused); a sagittal slit at the introitus turning into the transverse H of the
   collapsed canal deeper in; rugae; the anterior column; the vault with the cervix (round os, a transverse slit after births); arousal
   tents the inner two thirds and swells the outer third (the orgasmic platform). The canal darkens with depth; an exam light follows
   the camera (the only light that reaches the deep canal).
5. **Skin (`index.html`, `onBeforeCompile` on MeshPhysicalMaterial)**: every patch is checked (a renamed chunk in a future three.js
   throws, not a silent miss; the first version silently missed two and coated the whole body in a wet film). Detail maps (pores,
   furrows, mucosal folds, mottle; `vulva3d_tex.py`) sampled triplanar on the template position so they stay fixed to the tissue; a
   derivative bump in millimetres (pores 0.07 mm, mucosa 0.03 mm, flattened under a wet film); colour mottle at two scales; roughness
   from skin (0.55, varying over the pores) to mucosa (0.24) to wet (0.06); clear coat only where wet; wrapped diffuse per colour channel
   (red reaches furthest: the subsurface stand-in); light through thin tissue (inner labia, hood); baked occlusion on ambient and
   direct light, except light from the viewer's direction. `?dbg=wet|muc|ao|occ|thin|n|rough|cc` shows one channel.
6. **Hair**: strands from roots by grooming, with a lie that turns slowly over the skin (neighbours share it), an arc and a loose coil;
   drawn as lines lit as thin cylinders (Kajiya-Kay: diffuse from the angle to the light, a highlight along the strand), darker at the
   root, fading at the tip. **Fluids**: droplets, a run, beads, her discharge by kind (sticky, creamy, stretchy) as small flat beads,
   a strand when aroused; each hung from a vertex so it moves with the surface.
7. **Touch**: the Touch button makes one-finger drags on the model move the tissue under the finger (an inner labium aside, the hood up,
   the opening, the outer labia apart) through the same channels; released, it eases back to the state. Two fingers still zoom.

## Known limits and next steps
- The hood is better (a low, wide ridge that sinks into the floor, a soft second fold for a double hood) but still reads somewhat
  cylindrical on long hoods; a sheet model like the inner labia's would be the next step.
- Small dark specks along the inner labia's roots when a woman's labia are much smaller than the template's (the compressed sheet
  touches the floor); try a second template with short labia, or push the sheet's root clear of the floor.
- The canal's vertices do not reproduce the template exactly (up to about 2 mm near the entrance); harmless for the look, but the
  binding should be made exact.
- A new woman costs about 2.5 s on a desktop CPU (more on a phone): move the build to a Web Worker, or deform on the GPU.
- Touch picks a part from where the finger lands against her landmarks; next: fingers drawn on the model, pressure, the sim's hands.
- Fluids from the simulation's wet field mapped onto the surface; wet hair clumping; hair as shaded ribbons up close.
