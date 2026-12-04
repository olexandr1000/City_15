# Blender test: the vulva in 3D (not part of the game)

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
