# where the mesh folds: edges whose two triangles face more than 100 degrees apart, clustered, with which part each lies in
import numpy as np, sys
from collections import defaultdict
pre = sys.argv[1]
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3).astype(int)
C = np.fromfile(pre + '_dbg.bin', np.float32).reshape(-1, 3)
fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
E = defaultdict(list)
for k, t in enumerate(I):
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E[(min(a, b), max(a, b))].append(k)
bad = []; nonman = 0; border = 0
for e, ts in E.items():
    if len(ts) == 1: border += 1; continue
    if len(ts) > 2: nonman += 1; continue
    if fn[ts[0]] @ fn[ts[1]] < -.17: bad.append((P[e[0]] + P[e[1]])/2)
print('folded edges', len(bad), 'non-manifold edges', nonman, 'border edges', border)
bad = np.array(bad)
if len(bad):
    # cluster on a 6 mm grid
    key = np.round(bad/8).astype(int); cl = defaultdict(list)
    for k, q in zip(map(tuple, key), bad): cl[k].append(q)
    big = sorted(cl.items(), key=lambda kv: -len(kv[1]))[:25]
    for k, v in big: print(len(v), np.round(np.mean(v, 0), 0))
# open edges away from the region's own cuts
B = [e for e, ts in E.items() if len(ts) == 1]; Bm = np.array([(P[a] + P[b])/2 for a, b in B]); zt, zb = P[:, 2].max(), P[:, 2].min()
inn = Bm[(Bm[:, 2] < zt - 4) & (Bm[:, 2] > zb + 4)]
print('open edges inside the region', len(inn))
key = np.round(inn/8).astype(int); cl = defaultdict(list)
for k, q in zip(map(tuple, key), inn): cl[k].append(q)
for k, v in sorted(cl.items(), key=lambda kv: -len(kv[1]))[:20]: print(len(v), np.round(np.mean(v, 0), 0))
