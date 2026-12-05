#!/bin/bash
# quick look at the body with the outer labia (both sides' field, marching cubes) with the groin guide lines: front and three-quarter
t=$1; X=${2:-'{}'}
node vbody.js out/qv$t 27 "$X" >/dev/null && ../bl/bin/python mcube.py out/qv$t >/dev/null && PX="$X" node guides.js && ../bl/bin/python - <<PY
import numpy as np, json
P = np.fromfile('out/qv$t'+'_pos.bin', np.float32).reshape(-1, 3); I = np.fromfile('out/qv$t'+'_idx.bin', np.uint32).reshape(-1, 3)
G = json.load(open('out/guides.json')); col = {'model': (1, .45, .05), 'real': (.1, .85, .2), 'hip': (.2, .45, 1)}
VP, VI, VC = [P], [I], [np.tile([.78, .55, .47], (len(P), 1))]; n = len(P)
for k, lines in G.items():
    if k == 'model': continue
    for pts in lines:
        pts = np.array(pts)
        for a, b in zip(pts[:-1], pts[1:]):
            d = b - a; L = np.linalg.norm(d)
            if L < 1e-6: continue
            u = d/L; t = np.cross(u, [0, 1, 0]); t = t/np.linalg.norm(t) if np.linalg.norm(t) > 1e-6 else np.array([1, 0, 0]); w = np.cross(u, t); r = 1.4
            ring = [np.cos(q)*t*r + np.sin(q)*w*r for q in np.linspace(0, 2*np.pi, 7)[:-1]]
            V = np.array([a + o for o in ring] + [b + o for o in ring]); F = []
            for j in range(6): F += [[j, (j + 1) % 6, 6 + j], [(j + 1) % 6, 6 + (j + 1) % 6, 6 + j]]
            VP.append(V); VI.append(np.array(F) + n); VC.append(np.tile(col[k], (12, 1))); n += 12
np.concatenate(VP).astype(np.float32).tofile('out/qg$t'+'_pos.bin'); np.concatenate(VI).astype(np.uint32).tofile('out/qg$t'+'_idx.bin'); np.concatenate(VC).astype(np.float32).tofile('out/qg$t'+'_col.bin')
PY
../bl/bin/python render.py out/qg$t "front=0 1250 60:0 -20 40,tq=-700 900 80:0 0 40,side=1250 -20 40:0 -20 40" 400 8 2>&1 | tail -1
python3 -c "
from PIL import Image
r=[Image.open('out/qg$t'+'_'+v+'.png').convert('RGB') for v in ('front','tq','side')]
w,h=r[0].size; c=Image.new('RGB',(w*3,h)); [c.paste(im,(i*w,0)) for i,im in enumerate(r)]; c.save('out/qg$t'+'_sheet.png')"
