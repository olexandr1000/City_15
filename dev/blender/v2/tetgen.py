# The soft tissue as tetrahedra, for the solver: graded (about 5 mm round the vulva, the perineum and the anus, coarser on the thighs,
# coarse deep inside), cut along the contact faces (the closed cleft between the outer labia, the natal cleft) so each side can move on
# its own there, with a tissue per tetrahedron and, deep inside, the nodes held by the bones (pelvis, each femur).
# usage: python tetgen.py <one-side mesh/grid prefix> <out prefix> <fat> '<extra json>'
import numpy as np, json, sys, subprocess, os
from scipy.spatial import cKDTree, Delaunay
from scipy.ndimage import map_coordinates
pl, out = sys.argv[1], sys.argv[2]; fat = float(sys.argv[3]) if len(sys.argv) > 3 else 27; extra = sys.argv[4] if len(sys.argv) > 4 else '{}'
X = json.loads(extra); BF = fat; tT = 5 + .75*(BF - 15); tB = 8 + .9*(BF - 15); tM = 6 + .65*(BF - 15)
rng = np.random.default_rng(7)
m = json.load(open(pl + '_grid.json')); g = np.fromfile(pl + '_grid.bin', np.float32).reshape(m['nx'], m['ny'], m['nz'])
o = np.array([m['x0'], m['y0'], m['z0']]); S = m['S']
def fL(P): return map_coordinates(g, ((P - o)/S).T, order=1, mode='nearest')
mir = np.array([-1, 1, 1])
def fU(P): return np.minimum(fL(P), fL(P*mir))          # both sides, the contact gaps kept
ZT, ZB = 150.0, -322.0                                   # the region solved: from above the mons to the thighs' cut
# ---- where the detail is: the crotch box (vulva, perineum, anus) fine, the inner thighs medium, the rest coarse ----
def boxd(P, lo, hi): d = np.maximum(np.maximum(lo - P, P - hi), 0); return np.linalg.norm(d, axis=1)
def hsize(P, depth):
    h = np.minimum(5.0 + .3*boxd(P, np.array([-48, -78, -42]), np.array([48, 62, 72])), 22.0)
    h = np.minimum(h, np.maximum(9.0, 9.0 + .2*boxd(P, np.array([-95, -70, -300]), np.array([95, 40, 0]))))   # the inner thighs, which meet
    return np.maximum(h, np.minimum(30.0, 5.0 + .55*np.maximum(0, depth - 10)))   # deep inside, coarse (held by the bones anyway)
# ---- the skin: the one-side mesh and its mirror (so the contact faces are there), evened to the size above ----
V = np.fromfile(pl + '_pos.bin', np.float32).reshape(-1, 3).astype(float); V = V[V[:, 0] >= -.5]; V = np.vstack([V, V*mir])
V = V[(V[:, 2] < ZT) & (V[:, 2] > ZB)]
skinT = cKDTree(V)
def poisson(P, r):
    # greedy thinning in random order: keep a point when no kept point is nearer than its radius
    order = rng.permutation(len(P)); cell = r.min()*.7; keep = []; grid = {}
    rm = r.max()
    for i in order:
        p = P[i]; k = tuple((p//cell).astype(int)); rr = r[i]; n = int(np.ceil(rr/cell)); ok = True
        for dx in range(-n, n + 1):
            for dy in range(-n, n + 1):
                for dz in range(-n, n + 1):
                    for j in grid.get((k[0] + dx, k[1] + dy, k[2] + dz), ()):
                        if np.sum((P[j] - p)**2) < rr*rr: ok = False; break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: keep.append(i); grid.setdefault(k, []).append(i)
    return np.array(keep)
hs = hsize(V, np.zeros(len(V)))
# (a coarse pre-thinning by voxels so the greedy pass has fewer candidates)
key = np.floor(V/1.2).astype(int); _, first = np.unique(key, axis=0, return_index=True); Vc = V[first]
ks = poisson(Vc, .85*hsize(Vc, np.zeros(len(Vc)))); Ps = Vc[ks]
print('skin points', len(Ps))
# ---- inside: lattices at a few spacings, each kept where the size asks for it, then evened ----
lo = np.array([-260, -230, ZB]); hi = np.array([260, 210, ZT]); Pi = []
for hl in (5.0, 9.0, 16.0, 28.0):
    ax = [np.arange(lo[k], hi[k], hl) for k in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    G = np.vstack([G, G + hl/2])                                  # body-centred cubic
    G = G[(G[:, 2] < ZT) & (G[:, 2] > ZB)]
    f = fU(G); G = G[f < -1.0]; d = skinT.query(G)[0]; h = hsize(G, d)
    sel = (h >= hl*.8) & (h < hl*1.8) if hl > 5 else (h < hl*1.8)
    G = G[sel & (d > .45*h[...] if True else True)]; Pi.append(G)
Pi = np.vstack(Pi); di = skinT.query(Pi)[0]; Pi = Pi[di > .45*hsize(Pi, di)]
di = skinT.query(Pi)[0]; hi_ = hsize(Pi, di); Pi = Pi + rng.normal(0, 1, Pi.shape)*(.09*hi_)[:, None]   # (a lattice's points tie in the Delaunay and give flat slivers)
di = skinT.query(Pi)[0]; ki = poisson(Pi, .8*hsize(Pi, di)); Pi = Pi[ki]
print('inside points', len(Pi))
P = np.vstack([Ps, Pi]); nS = len(Ps)
# ---- tetrahedra ----
D = Delaunay(P); T = D.simplices.copy(); print('delaunay tets', len(T))
c = P[T].mean(1); keep = fU(c) < 0
# (no edge across an air gap: the groove between the outer labium and the thigh, the space under the buttock)
E = np.array([(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)])
dsk = skinT.query(P)[0]; hP = hsize(P, dsk)
for a, b in E:
    mid = .5*(P[T[:, a]] + P[T[:, b]]); hm = .5*(hP[T[:, a]] + hP[T[:, b]]); keep &= fU(mid) < .12*hm
    # (and none across a contact face: where an edge crosses the midline, the crossing point must be inside the body, not in the closed
    # cleft between the outer labia or the natal cleft)
    xa, xb = P[T[:, a], 0], P[T[:, b], 0]; cr = (xa*xb < 0)
    t = np.where(cr, xa/np.where(cr, xa - xb, 1), 0); cp = P[T[:, a]] + (P[T[:, b]] - P[T[:, a]])*t[:, None]
    keep &= ~(cr & (fL(cp) > -.05))
T = T[keep]
# orient (positive volume)
def vol(T): a, b, cc, d = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]], P[T[:, 3]]; return np.einsum('ij,ij->i', np.cross(b - a, cc - a), d - a)/6
v = vol(T); T[v < 0] = T[v < 0][:, [0, 2, 1, 3]]; v = np.abs(v)
# drop tetrahedra of almost no volume that lie on the skin (slivers the Delaunay puts between skin points)
L = np.stack([np.linalg.norm(P[T[:, a]] - P[T[:, b]], axis=1) for a, b in E], 1); q = 6*np.sqrt(2)*v/np.max(L, 1)**3
onskin = (np.isin(T, np.arange(nS))).sum(1) == 4
T = T[~(onskin & (q < .06))]; v = vol(T)
# the largest connected piece
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
rows = np.repeat(np.arange(len(T)), 4); A = coo_matrix((np.ones(len(rows)), (rows, T.ravel())), shape=(len(T), len(P))).tocsr()
nc, lab = connected_components(A @ A.T, directed=False); big = np.bincount(lab).argmax(); T = T[lab == big]
used = np.zeros(len(P), bool); used[T.ravel()] = True; rm = -np.ones(len(P), int); rm[used] = np.arange(used.sum()); P = P[used]; T = rm[T]; nS = int(used[:nS].sum())
v = vol(T); L = np.stack([np.linalg.norm(P[T[:, a]] - P[T[:, b]], axis=1) for a, b in E], 1); q = 6*np.sqrt(2)*v/np.max(L, 1)**3
print('tets', len(T), 'nodes', len(P), 'quality: min %.3f, 1%% %.3f, median %.3f, under .05: %d' % (q.min(), np.percentile(q, 1), np.median(q), (q < .05).sum()))
# ---- the boundary (faces used by one tetrahedron), wound outward ----
F = np.vstack([T[:, [1, 2, 3]], T[:, [0, 3, 2]], T[:, [0, 1, 3]], T[:, [0, 2, 1]]]); Fs = np.sort(F, 1)
_, inv, cnt = np.unique(Fs, axis=0, return_inverse=True, return_counts=True); B = F[cnt[inv.ravel()] == 1]
print('boundary faces', len(B))
# ---- what each node and tetrahedron is ----
tmp = out + '_q.bin'; P.astype(np.float32).tofile(tmp + 'in'); cc = P[T].mean(1)
Q = np.vstack([P, cc]).astype(np.float32); Q.tofile(tmp + 'in')
subprocess.run(['node', 'ptq.js', tmp + 'in', tmp, str(fat), extra], check=True)
R = np.fromfile(tmp, np.float32).reshape(-1, 4); os.remove(tmp); os.remove(tmp + 'in'); Rn, Rt = R[:len(P)], R[len(P):]
dN = skinT.query(P)[0]; dT_ = skinT.query(cc)[0]
side = np.sign(P[:, 0]); jN = np.where(P[:, 0] >= 0, Rn[:, 0], Rn[:, 1])
# bone weights: the pelvis, or the femur on that side (blended over 4 cm about the junction line, so the bend at the groin is shared by
# the tissue there and no tetrahedron is caught between the two bones)
wF = np.clip(.5 - jN/40, 0, 1); wF = wF*wF*(3 - 2*wF)
# (above the hip joint the tissue rides on the pelvis, whatever the junction says near the front of the hip bone, where the front of the
# thigh's root reaches up under the groin crease)
up = np.clip((P[:, 2] - 95)/40, 0, 1); wF = wF*(1 - up*up*(3 - 2*up))
# held by the bones: deeper than the fat and a layer of muscle (thigh: its fat + 22 mm; trunk 28 mm), and at the region's cut
dpin = np.where(wF > .5, tT + 22, 28.0)
pin = (dN > dpin) | (P[:, 2] > ZT - 6) | (P[:, 2] < ZB + 6)
# (a soft start to the hold: nodes just above the depth are held lightly, so no step in stiffness at that depth)
print('nodes held by bone', int(pin.sum()), 'free', int((~pin).sum()))
# tissues: 0 fat, 1 muscle (relaxed), 2 the outer labium's fat pad, 3 the perineal body (firm, between the vagina and the anus)
jT = np.where(cc[:, 0] >= 0, Rt[:, 0], Rt[:, 1]); pad = np.minimum(Rt[:, 2], Rt[:, 3]) < 0
fatT = np.where(jT < 0, tT, np.where(cc[:, 1] < -45, tB, np.where(cc[:, 1] > 25, tM + 4, 10.0)))
tis = np.where(dT_ < fatT, 0, 1); tis[pad] = 2
pb = (np.abs(cc[:, 0]) < 14) & (cc[:, 1] < -14) & (cc[:, 1] > -36) & (cc[:, 2] > 2) & (cc[:, 2] < 30); tis[pb & ~pad] = 3
print('tissues (fat, muscle, labium pad, perineal body)', np.bincount(tis, minlength=4).tolist())
# ---- write ----
P.astype(np.float32).tofile(out + '_tn.bin'); T.astype(np.int32).tofile(out + '_tt.bin'); B.astype(np.int32).tofile(out + '_tb.bin')
np.stack([pin.astype(np.float32), wF.astype(np.float32), side.astype(np.float32), dN.astype(np.float32)], 1).tofile(out + '_tw.bin')
tis.astype(np.uint8).tofile(out + '_ts.bin')
json.dump({'nodes': len(P), 'tets': len(T), 'faces': len(B), 'abd': X.get('abd', 0), 'hip': [85, -18, 82], 'fat': fat}, open(out + '_tet.json', 'w'))
