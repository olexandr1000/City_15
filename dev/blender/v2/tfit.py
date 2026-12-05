# Fit the template mesh to another woman: the same vertices and triangles, new positions. Her vulva section is built on the same grid
# (vbuild.js with the reference rows), so its points are hers directly; the skin round it follows: each point moves with the section's
# edge near it (the move fading over about 40 mm), then onto her own skin (proj.js), then is evened out along the skin so the
# triangles keep their shape (the section's edge, the midline and the cut ends held).
# usage: python tfit.py <template prefix> <her strip prefix> <out prefix> '<her extra json>' [fat]
import numpy as np, json, sys, subprocess, os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
tp, sp, out = sys.argv[1], sys.argv[2], sys.argv[3]; extra = sys.argv[4] if len(sys.argv) > 4 else '{"abd":10}'; fat = sys.argv[5] if len(sys.argv) > 5 else '27'
P = np.fromfile(tp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); F = np.fromfile(tp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
meta = json.load(open(tp + '_tmpl.json')); nS = meta['nStrip']
S = np.fromfile(sp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64)
if len(S) != nS: sys.exit(f'her section has {len(S)} points, the template {nS}: not the same grid (build it with the reference rows)')
here = os.path.dirname(os.path.abspath(__file__)); R0 = float(os.environ.get('FALL', 40))
n = len(P); body = np.arange(nS, n)
# the section's points the skin is joined to
isS = np.arange(n) < nS; mixed = (isS[F].any(1)) & (~isS[F].all(1)); edge = np.unique(F[mixed][isS[F[mixed]]])
# 1. the skin follows the section's edge near it
D = S[edge] - P[edge]; T = cKDTree(P[edge]); dist, j = T.query(P[body], k=8); w = 1/np.maximum(dist, .5)**2; w /= w.sum(1, keepdims=True)
dB = (D[j]*w[..., None]).sum(1)*np.exp(-(dist[:, 0]/R0)**2)[:, None]
Q = P.copy(); Q[:nS] = S; Q[body] += dB
# the cut ends (waist, thighs) and the midline: held there
E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); key = E[:, 0]*n + E[:, 1]; rk = E[:, 1]*n + E[:, 0]; bE = E[~np.isin(rk, key)]
onB = np.zeros(n, bool); onB[bE.ravel()] = True; mid = (np.abs(P[:, 0]) < 1e-4) & ~isS
def onto(Qb, limit):
    f = out + '_fq.bin'; Qb.astype(np.float32).tofile(f)
    r = subprocess.run(['node', 'proj.js', f, f + 'o', fat, extra, str(limit)], capture_output=True, text=True, cwd=here); print(' onto her skin:', r.stdout.strip(), r.stderr.strip()[:200])
    o = np.fromfile(f + 'o', np.float32).reshape(-1, 3).astype(np.float64); os.remove(f); os.remove(f + 'o'); return o
# 2. onto her skin
Q[body] = onto(Q[body], 60); Q[mid, 0] = 0
# 3. even out along the skin: each free point toward its neighbours' middle, in the skin's plane (its normal from the triangles)
A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)).tocsr(); A.data[:] = 1; deg = np.asarray(A.sum(1)).ravel()
free = ~isS & ~onB
for it in range(int(os.environ.get('RELAX', 8))):
    fn = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]); vn = np.zeros_like(Q)
    for k in range(3): np.add.at(vn, F[:, k], fn)
    vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    m = (A @ Q)/np.maximum(deg, 1)[:, None] - Q; m -= vn*np.einsum('ij,ij->i', m, vn)[:, None]
    Q[free] += .5*m[free]; Q[mid & free, 0] = 0
Q[body] = onto(Q[body], 8); Q[mid, 0] = 0
# report: how far the skin points moved, and the triangles' smallest angles before and after
a = Q[F[~isS[F].all(1)]]; ang = []
for k in range(3):
    u = a[:, (k + 1) % 3] - a[:, k]; v = a[:, (k + 2) % 3] - a[:, k]; ang.append(np.degrees(np.arccos(np.clip(np.einsum('ij,ij->i', u, v)/np.maximum(np.linalg.norm(u, axis=1)*np.linalg.norm(v, axis=1), 1e-12), -1, 1))))
mn = np.min(ang, axis=0); mv = np.linalg.norm(Q[body] - P[body], axis=1)
print('fitted: skin points moved mean', mv.mean().round(2), 'max', mv.max().round(1), '; smallest angles p1/p5/median', np.percentile(mn, [1, 5, 50]).round(1), 'under 10 degrees', int((mn < 10).sum()))
Q.astype(np.float32).tofile(out + '_pos.bin'); F.astype(np.uint32).tofile(out + '_idx.bin'); np.save(out + '_isstrip.npy', isS)
json.dump(meta, open(out + '_tmpl.json', 'w'))
