#!/bin/bash
# mesh the body base for a body fat and render it from four sides
pre=$1; fat=${2:-27}
node bodygrid.js $pre '{}' $fat && ../bl/bin/python mcube.py $pre >/dev/null && \
../bl/bin/python render.py $pre "front=0 1250 0:0 -40 -10,side=1250 -40 0:0 -40 -10,back=0 -1300 0:0 -40 -10,tq=900 850 150:0 -40 -10" 330 8 2>&1 | tail -1
python3 - <<PY
from PIL import Image
r=[Image.open('${pre}_'+v+'.png').convert('RGB') for v in ('front','side','back','tq')]
w,h=r[0].size; c=Image.new('RGB',(w*4,h))
for i,im in enumerate(r): c.paste(im,(i*w,0))
c.save('${pre}_sheet.png')
PY
