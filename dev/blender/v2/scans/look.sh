#!/bin/bash
# a scan (STL) to pos/idx, and four views along its own axes, to see how it stands in the scanner's frame
c=$1; B=../bl/bin/python
$B stl2bin.py $c.stl $c && $B - <<PY
import numpy as np
P = np.fromfile('$c'+'_pos.bin', np.float32).reshape(-1, 3); c = (P.min(0) + P.max(0))/2; e = (P.max(0) - P.min(0)).max()
cams = []
for nm, d in (('px', (1, 0, 0)), ('py', (0, 1, 0)), ('pz', (0, 0, 1)), ('nx', (-1, 0, 0)), ('ny', (0, -1, 0))):
    eye = c + np.array(d)*e*2.2; cams.append('%s=%g %g %g:%g %g %g' % ((nm,) + tuple(eye) + tuple(c)))
open('$c'+'_cams.txt', 'w').write(','.join(cams))
PY
$B ../v2/render.py $c "$(cat ${c}_cams.txt)" 300 6 2>&1 | tail -1
python3 -c "
from PIL import Image
r=[Image.open('$c'+'_'+v+'.png').convert('RGB') for v in ('px','py','pz','nx','ny')]
w,h=r[0].size; c=Image.new('RGB',(w*5,h)); [c.paste(im,(i*w,0)) for i,im in enumerate(r)]; c.save('$c'+'_axes.png')"
