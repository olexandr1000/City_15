#!/bin/bash
# the open-pose mesh: strip, body meshes (both sides and one side), junction values, the joined lower body
# usage: ./build.sh <tag> [extra json]
t=$1; X=${2:-'{"abd":10}'}; B=../bl/bin/python
node vbuild.js out/r$t 27 "$X" && node vbody.js out/rb$t 27 "$X" ${STEP:-2.5} && $B mcube.py out/rb$t >/dev/null && node vjunc.js out/rb$t 27 "$X" && \
node vbody.js out/rl$t 27 "$X" 2.5 1 && $B mcube.py out/rl$t >/dev/null && node vjunc.js out/rl$t 27 "$X" && $B param.py out/r$t out/rb$t out/q$t 70 44 out/rl$t "$X"
