# Blender test: the vulva in 3D (not part of the game)

**Third version (dynamic, live on the phone): `viewer3d/`.** One template mesh built offline (`vulva3d_template.py`, about a minute)
and bound to the anatomy's parts; in the page, `deform.js` rebuilds the parts from any woman's parameters and moves the vertices,
`woman.js` builds her colours, masks, hair, fluid anchors and one morph layer per pose channel (arousal, outer labia spread, each inner
labium drawn aside, hood drawn back, opening widened), so states and touch animate on the GPU. Skin shading with detail maps from
`vulva3d_tex.py`. New woman at random, trait and pose sliders, a Touch mode, view presets including the canal. Architecture, limits
and next steps: `PLAN3D.md`. Build: `PY=<python with bpy> bash dev/blender/viewer3d/build.sh`, then serve `dev/out/viewer3d/` over
http. The generated files (`tpl.txt`, `tpl.json`, `detail.txt`) are not committed.

**Second version (true 3D):** `vulva3d_geom.py` (numpy, SciPy, scikit-image) builds a closed solid from her parameters by signed distances: the body surface (pelvis in the examination position, mons, outer labia, cleft, perineum, anus), the inner labia as thick flaps that rise, lean out, droop and ruffle, the lateral prepuce folds, the hood as a tapered tent with a fold overhanging the glans (two folds for a double hood), the glans, frenulum, urethral papilla, hymenal remnants, and the vaginal canal (a slit at rest, a little open when aroused, with rugae), joined by smooth unions and meshed by marching cubes (0.28 mm voxels, about 0.9 M triangles, Taubin-smoothed). It marks skin and mucosa, colours them from her hue family and pigment pattern (deeper when aroused), and builds the fluids with the simulation's kinds: her own (clear, runny) as a bead at the opening and a run toward the perineum, a thin pool, beads on the inner lips; "cream" (white, thick) at the lower rim; a mucus strand between the lips. `python vulva3d_geom.py zofia_weber.json out.npz aroused|rest [voxel mm]`.
`vulva3d_render.py` renders it in Cycles (skin subsurface with the mean free paths measured for skin, pores, fine wrinkles, oil, sheen; wet mucosa as a water coat; fluids as water and as a thick white subsurface material; hair curves) from four angles: `python vulva3d_render.py out.npz prefix [width] [samples] front,three,low,close`.
`vulva3d_web.py` reduces the mesh to about 300 k triangles and writes compact binary files for `vulva3d_viewer.html`, a three.js viewer (drag to turn, pinch to zoom, view presets, hair and fluid switches; the artifact host serves only text, so the files go up base64-encoded as .txt). `zofia_weber.json` is the woman used (the sandbox city is random each run, so keep the export).


A test, kept apart from `overwatch.html`: one adult woman's vulva built in Blender from her own parameters in the simulation
(`vulvaGenes`, skin tone, hair colour, body fat, births), in real units (metres), and rendered in Cycles.

- `vulva_export.js` (Playwright): starts a sandbox city and writes one woman's parameters (aged 24-39; it refuses anyone under 18).
  `node dev/blender/vulva_export.js <pick> <out.json>` (`pick` chooses among the women).
- `vulva_build.py`: builds the surface (a dense height field made as a smooth union of the parts: outer labia, inner labia, hood,
  glans, frenulum, urethral opening, vaginal opening with hymenal remnants, perineum and raphe, anus), colours it from her hue family
  and pigment pattern, gives skin and mucosa subsurface scattering, adds curly pubic hair as real curves by her grooming, and renders
  an examination view.
  `blender -b -P dev/blender/vulva_build.py -- <in.json> <out.png> [width 900] [samples 64] [grid 640]`, or with Blender as a Python
  module: `python3.11 -m venv bl && bl/bin/pip install bpy` then `bl/bin/python dev/blender/vulva_build.py <in.json> <out.png> ...`.
  About 6 minutes at 900 px, 64 samples, on 4 CPU cores; a GPU is much faster.

Known limits of this first version: a height field cannot overhang (no hood folding over the glans, no draping inner labia), the
hood is still a smooth dome, there is a seam across the perineum from the buttock term, and close-up realism needs scanned skin
detail. Renders go in `dev/out/` (not committed).
