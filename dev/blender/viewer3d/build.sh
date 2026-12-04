#!/bin/bash
# Builds the 3D viewer into dev/out/viewer3d: the template mesh (about a minute on 4 cores), the skin detail maps, and the page.
# Needs Python 3.11 with bpy (Blender as a module), numpy, scipy, scikit-image and pillow: python3.11 -m venv bl && bl/bin/pip install bpy scipy scikit-image pillow
# then PY=bl/bin/python bash dev/blender/viewer3d/build.sh   Serve dev/out/viewer3d over http (python3 -m http.server) and open index.html.
set -e
PY=${PY:-python3}; D=$(cd "$(dirname "$0")" && pwd); O=$D/../../out/viewer3d; mkdir -p "$O"
"$PY" "$D/../vulva3d_template.py" "$D/../template_ref.json" "$O/tpl" .3 110000
"$PY" "$D/../vulva3d_tex.py" "$O"
cp "$D/index.html" "$D/deform.js" "$D/woman.js" "$O/"
echo "built $O"
