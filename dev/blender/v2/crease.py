# sharp bends of the surface (dihedral angle between neighbouring faces) in a box, to find creases in a mesh
import numpy as np, sys
from collections import defaultdict
pre = sys.argv[1]; lo = np.array(eval(sys.argv[2])); hi = np.array(eval(sys.argv[3])); ang = float(sys.argv[4]) if len(sys.argv) > 4 else 25
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
st = np.load(pre + '_isstrip.npy') if len(sys.argv) < 6 else None
fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); ar = np.linalg.norm(fn, axis=1); fn /= np.maximum(ar, 1e-12)[:, None]
E = defaultdict(list)
for k, t in enumerate(I):
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E[(min(a, b), max(a, b))].append(k)
out = []
for (a, b), ts in E.items():
    if len(ts) != 2: continue
    m = (P[a] + P[b])/2
    if (m < lo).any() or (m > hi).any(): continue
    if min(ar[ts[0]], ar[ts[1]]) < 1e-3: continue      # (slivers: their bend means nothing)
    c = fn[ts[0]] @ fn[ts[1]]
    if c < np.cos(np.radians(ang)): out.append((m, np.degrees(np.arccos(np.clip(c, -1, 1))), st[a] if st is not None else -1))
print('sharp edges', len(out))
key = defaultdict(list)
for m, a, s in out: key[tuple(np.round(m/4).astype(int)*4)].append((a, s))
for k, v in sorted(key.items(), key=lambda kv: -len(kv[1]))[:30]: print(k, len(v), 'max %.0f deg' % max(a for a, _ in v), 'strip' if all(s for _, s in v) else 'mixed/other')
