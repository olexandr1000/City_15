#!/bin/bash
# whole chain for a tag: open-pose mesh, tissue, close the legs, bind, render three views
t=$1; X=${2:-'{"abd":10}'}
STEP=1.75 ./build.sh $t "$X" > out/q$t.log 2>&1 || { echo build failed; exit 1; }
../bl/bin/python tetgen.py out/rl$t out/k$t 27 "$X" > out/k$t.log 2>&1 || { echo tetgen failed; exit 1; }
node close.js out/k$t out/k${t}c 1.2 0.8 12 > out/k${t}c.log 2>&1 || { echo close failed; exit 1; }
../bl/bin/python bind.py out/q$t out/k$t out/k${t}c_tx.bin out/s$t 12 > out/s$t.log 2>&1 || { echo bind failed; exit 1; }
../bl/bin/python render.py out/s$t "side=600 30 60:0 30 50,front=0 600 40:0 0 50,tq2=380 440 80:0 10 45,foldL=-120 260 0:-42 20 12,foldR=120 260 0:42 20 12,seam=-110 170 40:-46 30 40" 480 12 > out/s${t}r.log 2>&1 || { echo render failed; exit 1; }
for f in out/k${t}c.log out/s$t.log; do tail -n 1 $f; done; echo chain done
