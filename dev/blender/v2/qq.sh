#!/bin/bash
# quick look at the field with the legs together (no tissue solve, both sides' union meshed by marching cubes): front and three-quarter
t=$1; X=${2:-'{"abd":0}'}
node vbody.js out/qq$t 27 "$X" ${STEP:-2} >/dev/null && ../bl/bin/python mcube.py out/qq$t >/dev/null && ../bl/bin/python render.py out/qq$t "front=0 600 40:0 0 50,tq2=380 440 80:0 10 45" 400 8 2>&1 | tail -1
