#!/bin/bash
# score the open-pose surface above the cleft top against the upright scan mean: ./monsfit.sh '<json>' [label]
X=${1:-'{"abd":10}'}; mkdir -p out; T=out/mf.$$.bin
node fieldh.js $T "$X" 0 55 20 115 1 > /dev/null && python3 monsfit.py $T "${2:-$X}"; rm -f $T
