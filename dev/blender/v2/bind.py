# The detailed mesh rides on the soft tissue: each vertex is bound to the tetrahedron it lies in at rest (barycentric weights; just
# outside the tissue, the nearest one, extended), moved with it, and the movement (not the shape) is smoothed over the detailed mesh so
# the tetrahedra's facets do not show in it.
# usage: python bind.py <mesh prefix> <tet prefix> <moved nodes .bin> <out prefix> [smoothing passes]
import numpy as np, sys
from scipy.spatial import cKDTree
mp, tp, xf, out = sys.argv[1:5]; npass = int(sys.argv[5]) if len(sys.argv) > 5 else 12
P = np.fromfile(mp + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(mp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
X0 = np.fromfile(tp + '_tn.bin', np.float32).reshape(-1, 3).astype(float); T = np.fromfile(tp + '_tt.bin', np.int32).reshape(-1, 4).astype(np.int64)
X1 = np.fromfile(xf, np.float32).reshape(-1, 3).astype(float)
Dm = np.stack([X0[T[:, 1]] - X0[T[:, 0]], X0[T[:, 2]] - X0[T[:, 0]], X0[T[:, 3]] - X0[T[:, 0]]], 2); Di = np.linalg.inv(Dm)
C = X0[T].mean(1); ct = cKDTree(C); K = 24
best = np.zeros(len(P), np.int64); bw = np.zeros((len(P), 4)); score = np.full(len(P), -1e9)
for s0 in range(0, len(P), 20000):
    p = P[s0:s0 + 20000]; _, cand = ct.query(p, k=K)
    b = np.einsum('nkij,nkj->nki', Di[cand], p[:, None, :] - X0[T[cand, 0]]); b = np.concatenate([1 - b.sum(2, keepdims=True), b], 2)
    sc = b.min(2)
    # (by the midline, not the other side's tetrahedra: the two sides of a closed cleft move apart)
    xs = X0[T[cand]][..., 0]; other = (np.abs(p[:, 0]) < 3)[:, None] & ((xs*np.sign(p[:, 0])[:, None, None]) < -.05).all(2); sc = sc - 2*other
    k = sc.argmax(1); r = np.arange(len(p)); best[s0:s0 + 20000] = cand[r, k]; bw[s0:s0 + 20000] = b[r, k]; score[s0:s0 + 20000] = sc[r, k]
print('vertices', len(P), 'inside a tetrahedron', int((score > -1e-6).sum()), 'outside (extended)', int((score <= -1e-6).sum()), 'worst weight %.2f' % score.min())
U = np.einsum('nk,nkj->nj', bw, X1[T[best]] - X0[T[best]])
# skin: bound to the nearest face of the tissue's surface (where on it, and the offset in the face's own frame, which turns with it);
# only points deeper than a few millimetres (the vagina, the anal canal) keep the tetrahedron they lie in
Bf = np.fromfile(tp + '_tb.bin', np.int32).reshape(-1, 3).astype(np.int64)
def frames(X):
    a, b, c = X[Bf[:, 0]], X[Bf[:, 1]], X[Bf[:, 2]]; n = np.cross(b - a, c - a); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    t1 = b - a; t1 /= np.maximum(np.linalg.norm(t1, axis=1, keepdims=True), 1e-12); t2 = np.cross(n, t1); return t1, t2, n
def closest_tri(p, a, b, c):
    # closest points on triangles (vectorised; Ericson's regions), returns barycentric weights
    ab, ac, ap = b - a, c - a, p - a; d1 = (ab*ap).sum(-1); d2 = (ac*ap).sum(-1); bp = p - b; d3 = (ab*bp).sum(-1); d4 = (ac*bp).sum(-1)
    cp = p - c; d5 = (ab*cp).sum(-1); d6 = (ac*cp).sum(-1); va = d3*d6 - d5*d4; vb = d5*d2 - d1*d6; vc = d1*d4 - d3*d2
    den = np.where(np.abs(va + vb + vc) < 1e-12, 1e-12, va + vb + vc); v = vb/den; w = vc/den; W = np.stack([1 - v - w, v, w], -1)
    def put(mask, w3): W[mask] = w3[mask]
    t = np.clip(d1/np.where(np.abs(d1 - d3) < 1e-12, 1e-12, d1 - d3), 0, 1); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), np.stack([1 - t, t, 0*t], -1))
    t = np.clip(d2/np.where(np.abs(d2 - d6) < 1e-12, 1e-12, d2 - d6), 0, 1); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), np.stack([1 - t, 0*t, t], -1))
    t = np.clip((d4 - d3)/np.where(np.abs((d4 - d3) + (d5 - d6)) < 1e-12, 1e-12, (d4 - d3) + (d5 - d6)), 0, 1); put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), np.stack([0*t, 1 - t, t], -1))
    one = np.ones_like(d1); z = 0*d1
    put((d1 <= 0) & (d2 <= 0), np.stack([one, z, z], -1)); put((d3 >= 0) & (d4 <= d3), np.stack([z, one, z], -1)); put((d6 >= 0) & (d5 <= d6), np.stack([z, z, one], -1))
    return W
Fc = X0[Bf].mean(1); ft = cKDTree(Fc); t1, t2, nn = frames(X0); u1, u2, mm = frames(X1)
# the skin's own normals (by face area): in a narrow fold the nearest face of the tissue can be on the opposite wall, which faces the
# other way; a vertex takes a face that faces its way
_fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); VN = np.zeros_like(P)
for _k in range(3): np.add.at(VN, I[:, _k], _fn)
VN /= np.maximum(np.linalg.norm(VN, axis=1, keepdims=True), 1e-12)
Uf = np.zeros_like(P); dist = np.zeros(len(P))
for s0 in range(0, len(P), 20000):
    p = P[s0:s0 + 20000]; _, cand = ft.query(p, k=32); a, b, c = X0[Bf[cand, 0]], X0[Bf[cand, 1]], X0[Bf[cand, 2]]
    W = closest_tri(p[:, None, :], a, b, c); q = W[..., 0:1]*a + W[..., 1:2]*b + W[..., 2:3]*c; d = np.linalg.norm(p[:, None, :] - q, axis=2)
    # (by the midline, a face of her own side: the two sides of a closed cleft move apart)
    xs = X0[Bf[cand]][..., 0]; other = (np.abs(p[:, 0]) < 3)[:, None] & ((xs*np.sign(p[:, 0])[:, None, None]) < -.05).all(2); d = d + 20*other
    facing = np.einsum('nkj,nj->nk', nn[cand], VN[s0:s0 + 20000]); d = d + 30*((facing < .2) & (np.abs(p[:, 0]) > 4)[:, None])
    k = d.argmin(1); r = np.arange(len(p)); f = cand[r, k]; Wk = W[r, k]; qk = q[r, k]; o = p - qk
    lo = np.stack([(o*t1[f]).sum(1), (o*t2[f]).sum(1), (o*nn[f]).sum(1)], 1)
    q1 = (Wk[:, :, None]*X1[Bf[f]]).sum(1); p1 = q1 + lo[:, 0:1]*u1[f] + lo[:, 1:2]*u2[f] + lo[:, 2:3]*mm[f]
    Uf[s0:s0 + 20000] = p1 - p; dist[s0:s0 + 20000] = d[r, k]
deep = (score > -.02) & (dist > 3)
print('bound to the surface', int((~deep).sum()), 'inside (deep)', int(deep.sum()), 'furthest from the surface %.1f mm' % dist[~deep].max())
U = np.where(deep[:, None], U, Uf)
# (above the solved region the body is carried by the pelvis, which stays still)
ZT = X0[:, 2].max(); up = np.clip((P[:, 2] - (ZT - 30))/30, 0, 1); U = U*(1 - up*up*(3 - 2*up))[:, None]
# smooth the movement over the mesh (its neighbours), a few passes
nb = [[] for _ in range(len(P))]
E = np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0)
from scipy.sparse import coo_matrix
A = coo_matrix((np.ones(2*len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(P), len(P))).tocsr(); deg = np.asarray(A.sum(1)).ravel()
for it in range(npass): U = .5*U + .5*(A @ U)/np.maximum(deg, 1)[:, None]
Q = P + U
Q.astype(np.float32).tofile(out + '_pos.bin'); I.astype(np.uint32).tofile(out + '_idx.bin')
import shutil, os
if os.path.exists(mp + '_dbg.bin'): shutil.copy(mp + '_dbg.bin', out + '_dbg.bin')
print('moved: mean %.2f mm, max %.1f mm' % (np.linalg.norm(U, axis=1).mean(), np.linalg.norm(U, axis=1).max()))
