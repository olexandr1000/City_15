# normals that disagree with their neighbours (specks) in the groin of a mesh: python3 specks.py <prefix>
import numpy as np, sys
pre = sys.argv[1]
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); A = np.linalg.norm(fn, axis=1); fu = fn/np.maximum(A[:, None], 1e-12)
vn = np.zeros_like(P)
for k in range(3): np.add.at(vn, I[:, k], fn)
vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
# neighbour-averaged normal at each face from its vertices' 1-ring (area weighted)
c = P[I].mean(1); dots = (fu*vn[I].mean(1)).sum(1)
box = (np.abs(c[:, 0]) < 90) & (c[:, 2] > -60) & (c[:, 2] < 120) & (c[:, 1] > -40)
bad = box & (dots < .3) & (A > 1e-6)
print(pre, 'faces', len(I), 'in box', box.sum(), 'disagreeing faces (dot<.3)', bad.sum(), 'dot<0', (box & (dots < 0)).sum())
# vertex-normal deviation from its neighbours: spikes
nb = [[] for _ in range(len(P))]
E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]])
import collections
dev = np.zeros(len(P)); cnt = np.zeros(len(P))
nd = (vn[E[:, 0]]*vn[E[:, 1]]).sum(1); np.minimum.at(dev, E[:, 0], 0); 
mind = np.ones(len(P)); np.minimum.at(mind, E[:, 0], nd); np.minimum.at(mind, E[:, 1], nd)
vb = (np.abs(P[:, 0]) < 90) & (P[:, 2] > -60) & (P[:, 2] < 120) & (P[:, 1] > -40)
for th in (.9, .7, .5):
    m = vb & (mind < th); print(' verts with a neighbour normal differing (dot<%.1f):' % th, m.sum())
m = vb & (mind < .7); idx = np.where(m)[0]
if len(idx):
    print(' sample positions:', np.round(P[idx[:12]], 1).tolist())
# away from the cleft and the inner vulva
far = vb & ((np.abs(P[:, 0]) > 14) | (P[:, 2] > 62))
for th in (.9, .7, .5):
    m = far & (mind < th); print(' away from the cleft, verts dot<%.1f:' % th, m.sum())
m = far & (mind < .7); idx = np.where(m)[0]
# cluster on a 3 mm grid
if len(idx):
    key = np.round(P[idx]/3).astype(int); u, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True)
    print(' clusters', len(u)); order = np.argsort(-cnt)
    for o in order[:25]: print('   at', (u[o]*3).tolist(), 'n', cnt[o])
fb = box & ((np.abs(c[:, 0]) > 14) | (c[:, 2] > 62)) & (dots < 0)
print(' turned faces away from the cleft', fb.sum(), np.round(c[fb][:15], 1).tolist())
