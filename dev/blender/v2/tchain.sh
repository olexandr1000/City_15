#!/bin/bash
# the whole chain on the template mesh: the strip and the body surface, the template (tmpl.py: one mesh, no stitching), the tissue,
# close the legs, bind the template to the tissue, render
# usage: ./tchain.sh <tag> [extra json]   (needs python3 with numpy, scipy and gpytoolbox for tmpl.py)
t=$1; X=${2:-'{"abd":10}'}; B=../bl/bin/python
{ node vbuild.js out/r$t 27 "$X" && node vbody.js out/rb$t 27 "$X" 1.75 && $B mcube.py out/rb$t >/dev/null && \
  node vbody.js out/rl$t 27 "$X" 2.5 1 && $B mcube.py out/rl$t >/dev/null; } > out/q$t.log 2>&1 || { echo build failed; exit 1; }
python3 tmpl.py out/r$t out/rb$t out/t$t "$X" > out/t$t.log 2>&1 || { echo template failed; exit 1; }
$B tetgen.py out/rl$t out/k$t 27 "$X" > out/k$t.log 2>&1 || { echo tetgen failed; exit 1; }
node close.js out/k$t out/k${t}c 1.2 0.8 12 > out/k${t}c.log 2>&1 || { echo close failed; exit 1; }
$B bind.py out/t$t out/k$t out/k${t}c_tx.bin out/s$t 12 > out/s$t.log 2>&1 || { echo bind failed; exit 1; }
$B render.py out/s$t "side=600 30 60:0 30 50,front=0 600 40:0 0 50,tq2=380 440 80:0 10 45,foldL=-120 260 0:-42 20 12,foldR=120 260 0:42 20 12,seam=-110 170 40:-46 30 40" 480 12 > out/s${t}r.log 2>&1 || { echo render failed; exit 1; }
for f in out/t$t.log out/k${t}c.log out/s$t.log; do tail -n 1 $f; done; echo chain done
