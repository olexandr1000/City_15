# The lower body as one template mesh: the vulva section (the strip, the same grid for every woman) in the middle and the rest of the
# skin (lower belly, mons, hips, buttocks, thighs) remeshed round it as one piece whose edge is the strip's own edge, so nothing is
# stitched: no fans of thin triangles, no seams. Only the left half is meshed; the right half is its mirror image, sharing the
# midline, so the mesh is symmetric. The triangles are about 1 mm within 40 mm of the strip (the groin creases, the inner thighs, the
# mons, the buttocks' inner faces) and about 2 mm further out (zone sizes TA, TB). Built on the body's marching-cubes surface, then put
# back onto the true skin (proj.js).
# usage: python tmpl.py <strip prefix> <body mc prefix> <out prefix> ['<extra json>']
import numpy as np, json, sys, subprocess, os
from scipy.spatial import cKDTree
import gpytoolbox as gp
sp, bp, out = sys.argv[1], sys.argv[2], sys.argv[3]; extra = sys.argv[4] if len(sys.argv) > 4 else '{"abd":10}'
TA, TB, DA, MARG = float(os.environ.get('TA', 1.0)), float(os.environ.get('TB', 2.0)), float(os.environ.get('DA', 40)), 1.0
SP = np.fromfile(sp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); SI = np.fromfile(sp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
info = json.load(open(sp + '_info.json')); NR, NC = info['NR'], info['NC']; MID = (NC - 1)//2
ePos, top, bot = np.array(info['edgePos']), np.array(info['top']), np.array(info['bottom'])
BP = np.fromfile(bp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); BI = np.fromfile(bp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)

def compact(P, F):
    u = np.unique(F); m = -np.ones(len(P), np.int64); m[u] = np.arange(len(u)); return P[u], m[F], u
def cut(P, F, f, snap, drop_flat=False):
    """keep where f >= 0; triangles across the line are split at their edges (vertices nearer the line than snap are put on it, so no
    sliver edges are made); returns the kept mesh and which of its vertices lie on the cut"""
    f = f.copy(); f[np.abs(f) < snap] = 0; keep = f >= 0; k = keep[F].sum(1)
    # (a triangle lying wholly on the line belongs to one side only: drop_flat leaves it to the other)
    flat = (f[F] == 0).all(1); out = [F[(k == 3) & ~(flat & drop_flat)]]; newP = []; emap = {}; nP = len(P)
    def x(a, b):
        if f[a] == 0: return a
        if f[b] == 0: return b
        key = (min(a, b), max(a, b))
        if key not in emap:
            t = f[a]/(f[a] - f[b]); newP.append(P[a]*(1 - t) + P[b]*t); emap[key] = nP + len(newP) - 1
        return emap[key]
    tri = []
    for t in np.nonzero((k == 1) | (k == 2))[0]:
        a, b, c = F[t]
        for _ in range(3):                      # turn so the pattern starts at a kept vertex followed by the rest
            if k[t] == 1 and keep[a]: break
            if k[t] == 2 and keep[a] and keep[b]: break
            a, b, c = b, c, a
        if k[t] == 1: tri.append((a, x(a, b), x(a, c)))
        else: xb, xc = x(b, c), x(c, a); tri += [(a, b, xb), (a, xb, xc)]
    tri = [q for q in tri if len(set(q)) == 3]
    P2 = np.vstack([P] + ([np.array(newP)] if newP else [])); F2 = np.vstack(out + ([np.array(tri)] if tri else []))
    onl = np.zeros(len(P2), bool); onl[nP:] = True; onl[:nP] = f == 0
    P3, F3, u = compact(P2, F2); return P3, F3, onl[u]
def clean(P, F):
    key = np.round(P*1e4).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    F = inv[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]; P2, F2, u = compact(P[first], F); return P2, F2, first[u]
def bedges(F):
    """directed boundary edges (each the way its one triangle runs)"""
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); n = int(F.max()) + 1
    k = E[:, 0]*n + E[:, 1]; r = E[:, 1]*n + E[:, 0]; return E[~np.isin(r, k)]
def bloops(F):
    """the boundary as loops of vertex indices; a vertex where two boundary runs touch is reported"""
    b = bedges(F); nxt = {}; bad = 0
    for a, c in b.tolist():
        if a in nxt: bad += 1
        nxt.setdefault(a, []).append(c)
    seen = set(); loops = []
    for v in list(nxt):
        if v in seen: continue
        L = [v]; seen.add(v); w = nxt[v][0]
        while w != v and w not in seen and w in nxt: L.append(w); seen.add(w); w = nxt[w][0]
        loops.append(L)
    if bad: print('boundary vertices with two runs:', bad)
    return loops
def fnormals(P, F): n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

# ---- the left half of the body, out to the waist and the thigh's cut (a few millimetres inside the marching-cubes box) ----
z0, z1 = BP[:, 2].min() + 4, BP[:, 2].max() - 4
P, F, _ = cut(BP, BI, BP[:, 0], .3)                   # x >= 0: her left
P, F, _ = cut(P, F, z1 - P[:, 2], .5); P, F, _ = cut(P, F, P[:, 2] - z0, .5)
P, F, _ = compact(P, F)
# ---- take out the strip's footprint: signed distance outward from the strip's edge (inside the strip negative), cut at +MARG ----
topL, botL, edge = top[MID:], bot[MID:], ePos
# the strip's boundary on this side, in order: the top row from the midline out, down the edge, back along the bottom row to the midline
bnd = np.concatenate([topL, edge[1:-1], botL[::-1]])
# each body point against the strip's left half (its grid, not the pockets): nearest a grid point inside the strip's edge, it is under
# the strip; nearest an edge point, its side is told by the edge's outward direction there
inner = np.array(info['inner']); gridL = np.nonzero((inner >= 0) & (SP[:, 0] >= -1e-6))[0]
adj = [[] for _ in range(len(SP))]
for a, b, c in SI:
    adj[a] += [b, c]; adj[b] += [a, c]; adj[c] += [a, b]
outw = np.zeros((len(SP), 3))
for v in bnd: outw[v] = SP[v] - SP[list(set(adj[v]))].mean(0)
# (in the skin's own plane: on a curved surface the neighbours' mean lies under the skin, which would tip the direction outward through it)
fnS = np.cross(SP[SI[:, 1]] - SP[SI[:, 0]], SP[SI[:, 2]] - SP[SI[:, 0]]); vnS = np.zeros_like(SP)
for k in range(3): np.add.at(vnS, SI[:, k], fnS)
vnS /= np.maximum(np.linalg.norm(vnS, axis=1, keepdims=True), 1e-12); outw -= vnS*np.einsum('ij,ij->i', outw, vnS)[:, None]
outw /= np.maximum(np.linalg.norm(outw, axis=1, keepdims=True), 1e-9)
# across the edge, not just away from the neighbours: where the rows along the edge are far apart and the columns close, the
# neighbours' mean is pulled along the edge by the diagonals; so: perpendicular to the edge line in the skin's plane, on the side away
# from the strip's inside
tg = np.zeros((len(bnd), 3)); BP_ = SP[bnd]; tg[1:-1] = BP_[2:] - BP_[:-2]; tg[0] = BP_[1] - BP_[0]; tg[-1] = BP_[-1] - BP_[-2]
acr = np.cross(tg, vnS[bnd]); acr /= np.maximum(np.linalg.norm(acr, axis=1, keepdims=True), 1e-12)
acr *= np.sign(np.einsum('ij,ij->i', acr, outw[bnd]) + 1e-12)[:, None]; outw[bnd] = acr
TS = cKDTree(SP[gridL]); dS, jS = TS.query(P); jS = gridL[jS]
# the signed distance to the edge as a line (its nearest segment), not to its points: the edge's points are up to 2.5 mm apart along it
Bp, Bo = SP[bnd], outw[bnd]; kB = cKDTree(Bp).query(P)[1]; best = np.full(len(P), np.inf); cp = np.zeros((len(P), 3)); co = np.zeros((len(P), 3))
for dk in (-1, 0):
    a0 = np.clip(kB + dk, 0, len(bnd) - 2); A0, A1 = Bp[a0], Bp[a0 + 1]; e = A1 - A0
    t = np.clip(np.einsum('ij,ij->i', P - A0, e)/np.maximum(np.einsum('ij,ij->i', e, e), 1e-12), 0, 1); Q = A0 + e*t[:, None]
    dq = np.linalg.norm(P - Q, axis=1); bt = dq < best; best[bt] = dq[bt]; cp[bt] = Q[bt]; co[bt] = (Bo[a0]*(1 - t[:, None]) + Bo[a0 + 1]*t[:, None])[bt]
sgn = np.einsum('ij,ij->i', P - cp, co)
f = np.where(best >= 12, best, np.where((inner[jS] > 0) & (dS < best - .2), -best - .5, sgn))
# only the region that is actually under the strip goes: separate patches that read as inside (far round the body, where the nearest
# edge point's outward direction says little) are kept
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def comps(F, mask, n):
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = E[mask[E[:, 0]] & mask[E[:, 1]]]
    return connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)), directed=False)[1]
neg = f < MARG; lab = comps(F, neg, len(P)); core = np.unique(lab[neg & (inner[jS] > 0) & (dS < 4) & (dS < best - .2)]); f[neg & ~np.isin(lab, core)] = MARG + 1
P, F, onf = cut(P, F, f - MARG, .35)
lab = comps(F, np.ones(len(P), bool), len(P)); big = np.bincount(lab[F[:, 0]]).argmax(); F = F[lab[F[:, 0]] == big]
P, F, u = compact(P, F); onf = onf[u]
print('left half body', len(P), 'verts', len(F), 'tris')
loops = bloops(F); loops.sort(key=len, reverse=True); print('boundary loops', [len(l) for l in loops])
# ---- join the cut to the strip's own edge: the part of the boundary that was cut round the strip, zipped to the strip's edge points ----
L0 = loops[0]; onL = onf[L0] & (np.abs(P[L0, 0]) > 1e-6) | (onf[L0] & False)
# the run of cut vertices along the strip (the rest of this loop is the midline and the waist); the loop is rotated to start just after it
k = np.nonzero(onf[L0])[0]; runs = np.split(k, np.nonzero(np.diff(k) > 1)[0] + 1)
if len(runs) > 1 and runs[0][0] == 0 and runs[-1][-1] == len(L0) - 1: runs = [np.concatenate([runs[-1], runs[0]])] + runs[1:-1]
run = max(runs, key=len); A = [L0[i] for i in run]
print('cut run along the strip', len(A), 'of', len(L0), '; other runs', sorted([len(r) for r in runs if r is not run], reverse=True)[:5])
# (A runs the way its triangles run, so each zip triangle crosses A's edge the other way; the strip's edge is taken in the same direction)
Bv = list(bnd)
if np.linalg.norm(P[A[0]] - SP[Bv[0]]) > np.linalg.norm(P[A[0]] - SP[Bv[-1]]): Bv = Bv[::-1]
keepB = [0] + [k for k in range(1, len(Bv)) if np.linalg.norm(SP[Bv[k]] - SP[Bv[k - 1]]) > 1e-3]; Bv = [Bv[k] for k in keepB]
BPos = SP[Bv]; print('ends: A', np.round(P[A[0]], 2), np.round(P[A[-1]], 2), 'B', np.round(BPos[0], 2), np.round(BPos[-1], 2))
nb0 = len(P); P = np.vstack([P, BPos]); Bi = list(range(nb0, nb0 + len(Bv)))
# each cut point's place along the strip's edge (its nearest point on the edge line, kept running forward), and the two lines zipped in
# that order, so a stretch where the cut lies further off the edge cannot pull the zip out of step
Bp_ = P[Bi]; segA = Bp_[:-1]; segE = Bp_[1:] - Bp_[:-1]; tA = np.zeros(len(A)); dAB = np.zeros(len(A))
for k_, a_ in enumerate(A):
    q = P[a_]; t_ = np.clip(np.einsum('ij,ij->i', q - segA, segE)/np.maximum(np.einsum('ij,ij->i', segE, segE), 1e-12), 0, 1)
    dd = np.linalg.norm(segA + segE*t_[:, None] - q, axis=1); m_ = np.argmin(dd); tA[k_] = m_ + t_[m_]; dAB[k_] = dd[m_]
if os.environ.get('DUMPZ'):
    far = dAB > 4; Q = P[np.array(A)[far]]; print('far cut points', int(far.sum()), 'x', Q[:, 0].min().round(), Q[:, 0].max().round(), 'y', Q[:, 1].min().round(), Q[:, 1].max().round(), 'z', Q[:, 2].min().round(), Q[:, 2].max().round())
    idx_ = np.nonzero(far)[0]; print('  runs of far points (index ranges along the cut):', [(int(r[0]), int(r[-1])) for r in np.split(idx_, np.nonzero(np.diff(idx_) > 1)[0] + 1)][:8], 'of', len(A))
    for k_ in idx_[::max(1, len(idx_)//6)]: print('   ', np.round(P[A[k_]], 1), 'dist', dAB[k_].round(1))
tA = np.maximum.accumulate(tA); print('cut line to strip edge: mean', dAB.mean().round(2), 'p95', np.percentile(dAB, 95).round(2), 'max', dAB.max().round(2))
zt = []; i = j = 0
while i < len(A) - 1 or j < len(Bi) - 1:
    if j == len(Bi) - 1 or (i < len(A) - 1 and tA[i + 1] <= j + 1): zt.append((A[i + 1], A[i], Bi[j])); i += 1
    else: zt.append((A[i], Bi[j], Bi[j + 1])); j += 1
zt = np.array(zt); flip = np.zeros(len(zt), bool); F = np.vstack([F, zt])
print('zipped', len(zt), 'triangles, turned', int(flip.sum()), '; loops now', [len(l) for l in bloops(F)])
if os.environ.get('LOOPPLOT'): pass
else:
    # ---- remesh: about TA mm within DA of the strip's edge, TB further out; every boundary (the strip's edge, the midline, the waist,
    # the thigh's cut, and the line between the two zones) stays where it is ----
    dZ = cKDTree(SP[bnd]).query(P)[0]
    parts = []
    for sgn_, h in ((1, TA), (-1, TB)):
        Pz, Fz, _ = cut(P, F, sgn_*(DA - dZ), .6, drop_flat=sgn_ > 0); Pz, Fz, _ = clean(Pz, Fz)        # (the same snap both sides: one line)
        e0 = np.linalg.norm(Pz[Fz[:, [1, 2, 0]]] - Pz[Fz], axis=2); print('zone input', len(Pz), 'verts', len(Fz), 'tris, edges mean', e0.mean().round(2), 'area', round(float(np.linalg.norm(np.cross(Pz[Fz[:, 1]] - Pz[Fz[:, 0]], Pz[Fz[:, 2]] - Pz[Fz[:, 0]]), axis=1).sum()/2)), flush=True)
        if os.environ.get('DUMPZ'): Pz.astype(np.float64).tofile(out + f'_z{h}_P.bin'); Fz.astype(np.int64).tofile(out + f'_z{h}_F.bin'); continue
        U, G = gp.remesh_botsch(Pz, Fz.astype(np.int32), i=int(os.environ.get('ITER', 12)), h=h, project=True)
        bi = np.unique(bedges(Fz)); bo = np.unique(bedges(G)); kin = set(map(tuple, np.round(Pz[bi]*1e4).astype(np.int64).tolist())); kout = set(map(tuple, np.round(U[bo]*1e4).astype(np.int64).tolist()))
        print('  boundary points in', len(bi), 'out', len(bo), '; lost', len(kin - kout), 'new', len(kout - kin))
        e = np.linalg.norm(U[G[:, [1, 2, 0]]] - U[G], axis=2); print('zone h', h, ':', len(U), 'verts', len(G), 'tris, edges mean', e.mean().round(2), 'p5/p95', np.percentile(e, [5, 95]).round(2))
        parts.append((U, G))
    if os.environ.get('DUMPZ'): sys.exit(0)
    # weld the two zones along their shared line
    U = np.vstack([parts[0][0], parts[1][0]]); G = np.vstack([parts[0][1], parts[1][1] + len(parts[0][0])])
    key = np.round(U*1e4).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    U = U[first]; G = inv.ravel()[G]; G = G[(G[:, 0] != G[:, 1]) & (G[:, 1] != G[:, 2]) & (G[:, 2] != G[:, 0])]
    G = G[np.unique(np.sort(G, axis=1), axis=0, return_index=True)[1]]; print('half welded', len(U), 'verts', len(G), 'tris; loops', sorted([len(l) for l in bloops(G)], reverse=True)[:6])
    # ---- onto the true skin (the strip's edge stays; the midline stays on the midline) ----
    bvs = np.zeros(len(U), bool); bvs[np.unique(bedges(G))] = True
    isB = cKDTree(SP[bnd]).query(U)[0] < 1e-4; isM = bvs & (np.abs(U[:, 0]) < 1e-4); mv = ~isB
    if os.environ.get('NOPROJ'): mv = np.zeros(len(U), bool)
    tmpf = out + '_tq.bin'; U[mv].astype(np.float32).tofile(tmpf)
    r = subprocess.run(['node', 'proj.js', tmpf, tmpf + 'o', '27', extra], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))); print('onto the skin:', r.stdout.strip(), r.stderr.strip()[:300])
    U[mv] = np.fromfile(tmpf + 'o', np.float32).reshape(-1, 3); os.remove(tmpf); os.remove(tmpf + 'o'); U[isM, 0] = 0
    # ---- the whole: the strip, the left half, the right half (the mirror), sharing the midline and each side's strip edge ----
    nS = len(SP); mapL = np.full(len(U), -1); jB = cKDTree(SP).query(U[isB])[1]; mapL[isB] = jB
    restL = np.nonzero(~isB)[0]; mapL[restL] = nS + np.arange(len(restL))
    Um = U*[-1, 1, 1]; mapR = np.full(len(U), -1); jBr = cKDTree(SP).query(Um[isB])[1]; mapR[isB] = jBr
    mapR[isM & ~isB] = mapL[isM & ~isB]; restR = np.nonzero(~isB & ~isM)[0]; mapR[restR] = nS + len(restL) + np.arange(len(restR))
    PP = np.vstack([SP, U[restL], Um[restR]]); FL = mapL[G]; FR = mapR[G][:, ::-1]
    # the strip faces the same way as the body (its faces round each edge point run against the body's)
    II = np.vstack([SI, FL, FR]); E = np.vstack([II[:, [0, 1]], II[:, [1, 2]], II[:, [2, 0]]]); n = len(PP)
    dup = len(E) - len(np.unique(E[:, 0]*n + E[:, 1]))
    if dup > 0:
        II2 = np.vstack([SI[:, ::-1], FL, FR]); E2 = np.vstack([II2[:, [0, 1]], II2[:, [1, 2]], II2[:, [2, 0]]])
        if len(E2) - len(np.unique(E2[:, 0]*n + E2[:, 1])) < dup: II = II2; print('strip turned to face as the body does')
    E = np.vstack([II[:, [0, 1]], II[:, [1, 2]], II[:, [2, 0]]]); kk = E[:, 0]*n + E[:, 1]; uq, cnt = np.unique(kk, return_counts=True)
    dE = uq[cnt > 1]; print('edges used twice the same way:', len(dE))
    if len(dE): Pd = PP[np.stack([dE//n, dE % n], 1)].mean(1); print('  where:', np.round(Pd[:6], 1).tolist(), '; strip-strip', int(((dE//n) < nS).__and__((dE % n) < nS).sum()))
    print('template', len(PP), 'verts', len(II), 'tris; boundary loops', sorted([len(l) for l in bloops(II)], reverse=True)[:8])
    # quality: the smallest angle of each body triangle
    Fb = np.vstack([FL, FR]); a = PP[Fb]; ang = []
    for k in range(3):
        u_ = a[:, (k + 1) % 3] - a[:, k]; v_ = a[:, (k + 2) % 3] - a[:, k]
        ang.append(np.degrees(np.arccos(np.clip(np.einsum('ij,ij->i', u_, v_)/np.maximum(np.linalg.norm(u_, axis=1)*np.linalg.norm(v_, axis=1), 1e-12), -1, 1))))
    mn = np.min(ang, axis=0); print('body triangles: smallest angle p1/p5/median', np.percentile(mn, [1, 5, 50]).round(1), '; under 10 degrees', int((mn < 10).sum()), 'under 20', int((mn < 20).sum()))
    PP.astype(np.float32).tofile(out + '_pos.bin'); II.astype(np.uint32).tofile(out + '_idx.bin'); np.save(out + '_isstrip.npy', np.arange(len(PP)) < nS)
    json.dump({'nStrip': nS, 'nLeft': int(len(restL)), 'nRight': int(len(restR)), 'TA': TA, 'TB': TB, 'DA': DA}, open(out + '_tmpl.json', 'w'))
    sys.exit(0)
if os.environ.get('LOOPPLOT'):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(1, 2, figsize=(14, 8))
    for k, l in enumerate(loops[:12]):
        Q = P[l + [l[0]]]; ax[0].plot(Q[:, 1], Q[:, 2], '-', lw=.8, label=f'{k}:{len(l)}'); ax[1].plot(Q[:, 0], Q[:, 2], '-', lw=.8)
    B_ = SP[bnd]; ax[0].plot(B_[:, 1], B_[:, 2], 'k:', lw=.5); ax[1].plot(B_[:, 0], B_[:, 2], 'k:', lw=.5)
    ax[0].legend(fontsize=7); [a.set_aspect('equal') for a in ax]; plt.savefig(out + '_loops.png', dpi=90)
    sys.exit(0)
