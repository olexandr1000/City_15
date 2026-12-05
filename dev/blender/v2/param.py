# The lower body as one mesh: the detailed strip (vulva, perineum, anus, natal cleft) in the middle, a ring patch round the root of each
# thigh, and a band for the trunk (lower belly, mons, hips, buttocks). The thigh patches start at the line where the thigh meets the
# trunk (the groin crease in front, the fold under the buttock behind, the inner thigh beside the vulva); the trunk band starts at the
# same lines and at the strip's edge. In each patch a smooth (harmonic) field runs from 0 on its start edge to 1 on its far cut; the
# mesh's columns are its flow lines from each start point and its rings are the field's levels, so the lines follow the surface and
# never cross. The body's marching-cubes mesh is used only as the ground the fields are solved on.
# usage: python param.py <strip prefix> <body mc prefix> <out prefix>
import numpy as np, json, sys
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from collections import defaultdict
sp, bp, out = sys.argv[1], sys.argv[2], sys.argv[3]
KL, KT = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (70, 44)
SP = np.fromfile(sp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); SI = np.fromfile(sp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64); info = json.load(open(sp + '_info.json'))
BP = np.fromfile(bp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); BI = np.fromfile(bp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
G = np.fromfile(bp + '_junc.bin', np.float32).reshape(-1, 2).astype(np.float64)
# the thighs are laid out on one side's own surface (where the thighs touch, each keeps its own inner face) mirrored for the other side;
# the trunk on the joined body
lp_ = sys.argv[6] if len(sys.argv) > 6 else None
BPu, BIu, Gu = BP, BI, G
if lp_:
    Pl = np.fromfile(lp_ + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); Il = np.fromfile(lp_ + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64); Gl = np.fromfile(lp_ + '_junc.bin', np.float32).reshape(-1, 2).astype(np.float64)
    keepl = (Pl[Il][:, :, 0] >= -.5).all(1); Il = Il[keepl]; used_ = np.zeros(len(Pl), bool); used_[Il.ravel()] = True; rm = -np.ones(len(Pl), np.int64); rm[used_] = np.arange(used_.sum())
    Pl, Il, Gl = Pl[used_], rm[Il], Gl[used_]
    Pm = Pl*[-1, 1, 1]; Im = Il[:, ::-1] + len(Pl); Gm = Gl[:, ::-1]
    BP = np.concatenate([Pl, Pm]); BI = np.concatenate([Il, Im]); G = np.concatenate([Gl, Gm])
inner = np.array(info['inner']); NR, NC = info['NR'], info['NC']; ePos = np.array(info['edgePos']); eNeg = np.array(info['edgeNeg']); top = np.array(info['top']); bot = np.array(info['bottom'])
nB = len(BP)
def vnormals(P, I):
    n = np.zeros_like(P); fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
    for k in range(3): np.add.at(n, I[:, k], fn)
    return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
# make the body mesh face outward (the mons faces forward)
nb = vnormals(BP, BI);
if nb[np.argmin(np.linalg.norm(BP - [0, 80, 120], axis=1)), 1] < 0: BI = BI[:, ::-1].copy()
NBn = vnormals(BP, BI)
def LABELS(BP, BI, G):
    global nB
    nB = len(BP)
    # ---- the body's vertices under the strip ----
    loopS = np.array(info['loop']); grid = np.where(inner >= 0)[0]; tree = cKDTree(SP[grid])
    d, j = tree.query(BP); near = grid[j]
    nS = vnormals(SP, SI); Lp = len(loopS); pos_in_loop = {v: k for k, v in enumerate(loopS)}
    covered = (d < 6.0) & (inner[near] >= 1)
    edgeNear = np.where((d < 6.0) & (inner[near] == 0))[0]
    for i in edgeNear:
        v = near[i]; k = pos_in_loop[v]; t = SP[loopS[(k + 1) % Lp]] - SP[loopS[(k - 1) % Lp]]; o = np.cross(t, nS[v])
        nb6 = tree.query(SP[v], k=8)[1]; ins = [grid[q] for q in nb6 if inner[grid[q]] >= 1]
        if not ins: continue
        if o @ (SP[v] - SP[ins[0]]) < 0: o = -o
        covered[i] = (BP[i] - SP[v]) @ o < 0.5
    # ---- patches: 1 = thigh on her left (x > 0), 2 = thigh on her right, 0 = trunk, -1 = under the strip ----
    # (beside the vulva and the perineum the thigh's patch reaches in to the strip: the narrow band of skin between the strip's edge and
    # the junction there goes with the thigh)
    # (only alongside the vulva and the front of the perineum: behind that the buttocks meet the strip)
    rowS = np.array(info['rowS']); Lm = info['L']; eAll = np.concatenate([ePos, eNeg]); eRowS = np.concatenate([rowS, rowS])
    eT = cKDTree(SP[eAll]); dE, jE = eT.query(BP); sNear = eRowS[jE]
    crotch = (sNear > Lm['sAVB'] - 10) & (sNear < Lm['sAC'] - 8)   # (from behind the anus, where the buttock crack opens, to the front of the vulva)
    # (and next to the strip anywhere else, behind the perineum or in front of the vulva, the skin is the trunk's even where the inner
    # thighs press close: the buttocks there, the mons in front)
    trunkSide = (dE < 18) & ~crotch
    lab = np.zeros(nB, int); lab[(BP[:, 0] >= 0) & (((G[:, 0] < 0) & ~trunkSide) | (crotch & (G[:, 0] < 14) & (dE < 26)))] = 1
    lab[(BP[:, 0] < 0) & (((G[:, 1] < 0) & ~trunkSide) | (crotch & (G[:, 1] < 14) & (dE < 26)))] = 2; lab[covered] = -1
    # keep each patch's main piece (stray bits join the trunk)
    nbr = defaultdict(set)
    for t in BI:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): nbr[a].add(b); nbr[b].add(a)
    for L in (1, 2, 0):
        ids = np.where(lab == L)[0]; seen = set(); comps = []
        for s0 in ids:
            if s0 in seen: continue
            st = [s0]; seen.add(s0); comp = []
            while st:
                v = st.pop(); comp.append(v)
                for w in nbr[v]:
                    if lab[w] == L and w not in seen: seen.add(w); st.append(w)
            comps.append(comp)
        comps.sort(key=len, reverse=True)
        # (the largest piece on each side is kept: on the mirrored two-sided mesh each side's trunk is a piece of its own)
        keep_ = set()
        for sgn in (1, -1):
            for c in comps:
                if np.mean(BP[c, 0])*sgn > 0: keep_.add(id(c)); break
        if L != 0: keep_ = {id(comps[0])}
        for c in comps:
            if id(c) not in keep_: lab[np.array(c)] = 0 if L != 0 else -1
    return lab, covered, nbr
lab, covered, nbr = LABELS(BP, BI, G)
print('patch sizes', [(L, int((lab == L).sum())) for L in (-1, 0, 1, 2)])
# ---- the junction line on each side, from the front of the strip round the hip to the back of the strip ----
def junction_arc(L, gcol, edge):
    segs = []
    for t in BI:
        lt = lab[t]
        if (lt == -1).any() or not ((lt == L).any() and (lt == 0).any()): continue
        pts = []
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if (lab[a] == L) != (lab[b] == L):
                ga, gb = G[a, gcol], G[b, gcol]; tt = np.clip(ga/(ga - gb) if ga != gb else .5, 0, 1); pts.append((tuple(sorted((a, b))), BP[a] + (BP[b] - BP[a])*tt))
        if len(pts) == 2: segs.append(pts)
    # chain the segments by shared edges
    adj = defaultdict(list); P = {}
    for (ea, pa), (eb, pb) in segs: adj[ea].append(eb); adj[eb].append(ea); P[ea] = pa; P[eb] = pb
    seen = set(); chains = []
    ends = [e for e in adj if len(adj[e]) == 1] + list(adj)
    for s0 in ends:
        if s0 in seen: continue
        ch = [s0]; seen.add(s0); cur = s0
        while True:
            nx = [e for e in adj[cur] if e not in seen]
            if not nx: break
            cur = nx[0]; seen.add(cur); ch.append(cur)
        chains.append(ch)
    ch = max(chains, key=len); pts = np.array([P[e] for e in ch])
    # front end first
    if pts[0, 1] < pts[-1, 1]: pts = pts[::-1]
    # snap the ends to the strip's edge (rows: front end at a smaller row index)
    eP = SP[edge]; rF = int(np.argmin(np.linalg.norm(eP - pts[0], axis=1))); rP = int(np.argmin(np.linalg.norm(eP - pts[-1], axis=1)))
    if rF > rP: rF, rP = rP, rF; pts = pts[::-1]
    # smooth along the surface, then even spacing
    bt = cKDTree(BP)
    for it in range(40):
        q = pts.copy(); q[1:-1] = .5*pts[1:-1] + .25*(pts[:-2] + pts[2:]); pts = q
        _, vi = bt.query(pts); n = NBn[vi]; pts = pts - ((pts - BP[vi])*n).sum(1)[:, None]*n
    pts = np.vstack([SP[edge[rF]], pts, SP[edge[rP]]])
    # a smoothing spline through thinned points (small back-and-forth kinks in the traced junction would fold the patch's columns)
    from scipy.interpolate import splprep, splev
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); keep = np.concatenate([[True], seg > 1e-6]); pts = pts[keep]
    sub = np.vstack([pts[0], pts[1:-1][::8], pts[-1]]); tck, _ = splprep(sub.T, s=len(sub)*4, k=3); pts = np.array(splev(np.linspace(0, 1, 2000), tck)).T
    pts[0] = SP[edge[rF]]; pts[-1] = SP[edge[rP]]
    _, vi = bt.query(pts); n = NBn[vi]; pts = pts - ((pts - BP[vi])*n).sum(1)[:, None]*n
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)]); m = max(8, int(cum[-1]/2.2))
    tt = np.linspace(0, cum[-1], m + 1); res = np.array([np.interp(tt, cum, pts[:, k]) for k in range(3)]).T
    _, vi = bt.query(res); n = NBn[vi]; res = res - ((res - BP[vi])*n).sum(1)[:, None]*n
    return res[1:-1], rF, rP, cum[-1]
arcP, rFp, rPp, lp = junction_arc(1, 0, ePos); arcN, rFn, rPn, ln = junction_arc(2, 1, eNeg)
print('corner F+', np.round(SP[ePos[rFp]], 1), 'P+', np.round(SP[ePos[rPp]], 1), 'arc0', np.round(arcP[0], 1), 'arc-1', np.round(arcP[-1], 1)); print('junction arcs', len(arcP), len(arcN), 'rows', rFp, rPp, rFn, rPn, 'lengths', round(lp), round(ln))
# ---- harmonic fields ----
def cotan_L(P, I):
    i, j, w = [], [], []
    for a, b, c in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
        u = P[I[:, a]] - P[I[:, c]]; v = P[I[:, b]] - P[I[:, c]]; cot = (u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u, v), axis=1), 1e-12)
        # (kept positive: no false bumps in the field on the marching-cubes mesh's thin triangles)
        cot = np.clip(cot, .02, 10)*.5; i += [I[:, a], I[:, b]]; j += [I[:, b], I[:, a]]; w += [cot, cot]
    i = np.concatenate(i); j = np.concatenate(j); w = np.concatenate(w)
    W = coo_matrix((w, (i, j)), shape=(len(P), len(P))).tocsr(); return W
keepT = (lab[BI] >= 0).all(1); W = cotan_L(BP, BI[keepT])
zt, zb = BP[:, 2].max(), BP[:, 2].min()
def harmonic(L, far):
    ids = np.where(lab == L)[0]; isP = np.zeros(nB, bool); isP[ids] = True
    edge0 = np.array([v for v in ids if any(lab[w] != L for w in nbr[v])]); val = np.full(nB, np.nan); val[edge0] = 0; val[ids[far(BP[ids])]] = 1
    fixed = ~np.isnan(val); unk = ids[~fixed[ids]]; idx = -np.ones(nB, int); idx[unk] = np.arange(len(unk))
    Wp = W[unk][:, ids]; diag = np.asarray(W[unk].sum(1)).ravel()
    from scipy.sparse import diags
    A = diags(diag) - W[unk][:, unk]; rhs = W[unk][:, np.where(fixed)[0]] @ val[fixed]
    sol = spsolve(A.tocsc(), rhs); f = np.full(nB, np.nan); f[fixed] = val[fixed]; f[unk] = sol
    return f
rhoP = harmonic(1, lambda P: P[:, 2] < zb + 2.5); rhoN = harmonic(2, lambda P: P[:, 2] < zb + 2.5); rhoT = harmonic(0, lambda P: P[:, 2] > zt - 2.5)
import os
if os.environ.get('RHOVIS'):
    r = np.where(np.isnan(rhoP), np.where(np.isnan(rhoT), -1, rhoT), rhoP); band = (np.floor(np.nan_to_num(r, nan=-1)*20) % 2 == 0)
    C = np.where(band[:, None], [.9, .6, .3], [.3, .5, .9]); C[np.isnan(np.where(np.isnan(rhoP), rhoT, rhoP))] = [.2, .2, .2]; C.astype(np.float32).tofile(bp + '_col.bin'); sys.exit(0)
# ---- flow lines ----
def flow(L, rho, starts, levels):
    ids = np.where((lab == L) & ~np.isnan(rho))[0]; Pp = BP[ids]; rr = rho[ids]; tr = cKDTree(Pp)
    # per-vertex gradient (from the patch's faces)
    T = BI[(lab[BI] == L).all(1)]; fa = BP[T[:, 0]]; fb = BP[T[:, 1]]; fc = BP[T[:, 2]]; N = np.cross(fb - fa, fc - fa); A2 = np.linalg.norm(N, axis=1); Nu = N/np.maximum(A2[:, None], 1e-12)
    ra, rb, rc = rho[T[:, 0]], rho[T[:, 1]], rho[T[:, 2]]
    g = (ra[:, None]*np.cross(Nu, fc - fb) + rb[:, None]*np.cross(Nu, fa - fc) + rc[:, None]*np.cross(Nu, fb - fa))/np.maximum(A2[:, None], 1e-12)
    gv = np.zeros((nB, 3))
    for k in range(3): np.add.at(gv, T[:, k], g*A2[:, None])
    # (where the field is flat, as along its fixed edge, the direction is taken from the neighbours)
    for it in range(30):
        mag = np.linalg.norm(gv, axis=1); flat = np.where(mag < 1e-9*max(1, mag.max()))[0]
        if not len(flat): break
        for v in flat:
            acc = sum(gv[w] for w in nbr[v] if mag[w] > 0)
            if np.linalg.norm(acc) > 0: gv[v] = acc
    gv = gv[ids]; nv = NBn[ids]; gv -= (gv*nv).sum(1)[:, None]*nv; gv /= np.maximum(np.linalg.norm(gv, axis=1, keepdims=True), 1e-12)
    p = starts.copy(); m = len(p); hist_p = [p.copy()]; hist_r = []
    dd, ii = tr.query(p, k=6); w = 1/np.maximum(dd, 1e-3)**2; w /= w.sum(1, keepdims=True); hist_r.append(np.minimum((rr[ii]*w).sum(1), 0))
    active = np.ones(m, bool); h = .5
    for it in range(1600):
        dd, ii = tr.query(p, k=6); w = 1/np.maximum(dd, 1e-3)**2; w /= w.sum(1, keepdims=True)
        gd = (gv[ii]*w[:, :, None]).sum(1); gd /= np.maximum(np.linalg.norm(gd, axis=1, keepdims=True), 1e-12)
        q = p + h*gd*active[:, None]
        d1, i1 = tr.query(q); n = nv[i1]; q = q - ((q - Pp[i1])*n).sum(1)[:, None]*n
        dd, ii = tr.query(q, k=6); w = 1/np.maximum(dd, 1e-3)**2; w /= w.sum(1, keepdims=True); r = (rr[ii]*w).sum(1)
        p = np.where(active[:, None], q, p); hist_p.append(p.copy()); hist_r.append(np.where(active, r, hist_r[-1]))
        active &= r < levels[-1] - 1e-4
        if not active.any(): break
    HP = np.array(hist_p); HR = np.maximum.accumulate(np.array(hist_r), axis=0)
    rings = np.zeros((len(levels), m, 3))
    for k, lv in enumerate(levels):
        idx = np.argmax(HR >= lv, axis=0); idx = np.where(HR[-1] >= lv, idx, len(HR) - 1); i0 = np.maximum(idx - 1, 0)
        r0, r1 = HR[i0, np.arange(m)], HR[idx, np.arange(m)]; t = np.clip((lv - r0)/np.maximum(r1 - r0, 1e-9), 0, 1)[:, None]
        rings[k] = HP[i0, np.arange(m)]*(1 - t) + HP[idx, np.arange(m)]*t
    print('flow', L, 'lines', m, 'steps', it + 1, 'unfinished', int(active.sum()))
    if active.any():
        bad = np.where(active)[0][:4]
        for b_ in bad: print('  line', b_, 'start', np.round(HP[0, b_], 1), 'rho at 0/50/200/end', [round(float(HR[k, b_]), 3) for k in (0, 50, 200, len(HR) - 1)], 'end', np.round(HP[-1, b_], 1))
    return rings
# ---- the start loops, as vertex references: ('s', strip vertex) or ('a+', i) / ('a-', i) for junction points ----
def ref_pts(refs):
    return np.array([SP[v] if k == 's' else (arcP[v] if k == 'a+' else arcN[v]) for k, v in refs])
legP0 = [('s', ePos[rFp])] + [('a+', i) for i in range(len(arcP))] + [('s', ePos[r]) for r in range(rPp, rFp, -1)]
legN0 = [('s', eNeg[rFn])] + [('a-', i) for i in range(len(arcN))] + [('s', eNeg[r]) for r in range(rPn, rFn, -1)]
tor0 = [('s', v) for v in top] + [('s', ePos[r]) for r in range(1, rFp)] + [('s', ePos[rFp])] + [('a+', i) for i in range(len(arcP))] + [('s', ePos[r]) for r in range(rPp, NR)] \
     + [('s', v) for v in bot[::-1][1:]] + [('s', eNeg[r]) for r in range(NR - 2, rPn - 1, -1)] + [('a-', i) for i in range(len(arcN) - 1, -1, -1)] + [('s', eNeg[r]) for r in range(rFn, 0, -1)]
levL = (np.arange(1, KL + 1)/KL)**1.3*.999; levT = (np.arange(1, KT + 1)/KT)**1.2*.999
RP = flow(1, rhoP, ref_pts(legP0), levL); RN = flow(2, rhoN, ref_pts(legN0), levL)
# the grid of each thigh patch evened over the skin: every point (not the start loop, not the cut ring) moves toward the middle of its
# four neighbours and back onto the surface; this takes out the few places where traced lines crossed near the groin
btree = cKDTree(BP)
def relax_grid(R, start, n=90):
    G = np.concatenate([start[None], R], 0)
    for it in range(n):
        M = .25*(np.roll(G, 1, axis=1) + np.roll(G, -1, axis=1) + np.concatenate([G[:1], G[:-1]]) + np.concatenate([G[1:], G[-1:]]))
        Q = G + .5*(M - G); Q[0] = G[0]; Q[-1] = G[-1]
        sh = Q.shape; q = Q.reshape(-1, 3); _, vi = btree.query(q); nn = NBn[vi]; q = q - ((q - BP[vi])*nn).sum(1)[:, None]*nn; G = q.reshape(sh)
        G[0] = start
    return G[1:]
RP = relax_grid(RP, ref_pts(legP0)); RN = relax_grid(RN, ref_pts(legN0))
def flips(R, start):
    G = np.concatenate([start[None], R], 0); a = G[:-1]; b = np.roll(G[:-1], -1, axis=1); c = G[1:]
    n = np.cross(b - a, c - a); _, vi = btree.query(a.reshape(-1, 3)); ref = NBn[vi].reshape(a.shape); dot = (n*ref).sum(-1)
    sgn = np.sign(np.median(dot)); bad = np.argwhere(dot*sgn < 0)
    w = np.linalg.norm(b - a, axis=-1); print('flipped quads', len(bad), 'at (ring,col)', bad[:6].tolist(), 'widest col gap', np.round(w.max(), 2), 'at col', int(np.unravel_index(w.argmax(), w.shape)[1]), 'of', w.shape[1])
flips(RP, ref_pts(legP0)); flips(RN, ref_pts(legN0))
# ---- one mesh ----
V = [SP, arcP, arcN]; off = {'s': 0, 'a+': len(SP), 'a-': len(SP) + len(arcP)}; nxt = len(SP) + len(arcP) + len(arcN); F = [SI]
def patch(ring0, rings):
    global nxt
    m = len(ring0); r0 = np.array([off[k] + v for k, v in ring0]); prev = r0
    for k in range(len(rings)):
        cur = np.arange(nxt, nxt + m); V.append(rings[k]); nxt += m; DBG.append(np.stack([np.full(m, k), np.arange(m), np.full(m, PID[0])], 1))
        a, b = prev, cur; an, bn = np.roll(a, -1), np.roll(b, -1); F.append(np.stack([a, an, bn], 1)); F.append(np.stack([a, bn, b], 1)); prev = cur
DBG = []; PID = [1]; patch(legP0, RP); PID[0] = 2; patch(legN0, RN)
gp = np.linalg.norm(RP[:, 0] - RP[:, -1], axis=1); g1 = np.linalg.norm(RP[:, 0] - RP[:, 1], axis=1); g2 = np.linalg.norm(RP[:, -1] - RP[:, -2], axis=1)
print('closure gap (first/last col) by ring', np.round(gp[[0, 2, 5, 10, 20, 40, -1]], 1), 'neighbour gaps', np.round(g1[[0, 5, 20, -1]], 1), np.round(g2[[0, 5, 20, -1]], 1))
S0 = ref_pts(legP0); dS = np.linalg.norm(np.diff(np.vstack([S0, S0[:1]]), axis=0), axis=1); print('ring0 step: first 6', np.round(dS[:6], 1), 'max', np.round(dS.max(), 1), 'at', int(dS.argmax()), 'of', len(dS), 'arc len', len(arcP))
# crossing check on ring 3: consecutive direction reversals
R3 = RP[3]; t = np.diff(np.vstack([R3, R3[:1]]), axis=0); rev = ((t[1:]*t[:-1]).sum(1) < 0).nonzero()[0]; print('ring3 reversals at', rev[:20])
D = np.concatenate(DBG); chk = ((D[:, 0]//2 + D[:, 1]//6) % 2).astype(bool); base = np.array([(.6, .6, .6), (.4, .6, .9), (.5, .8, .5), (.9, .75, .55)])
col = np.vstack([np.full((len(SP) + len(arcP) + len(arcN), 3), (.85, .3, .3)), base[D[:, 2]]*np.where(chk, 1, .7)[:, None]])
PP = np.concatenate(V); II = np.concatenate(F)
# each patch facing outward
fn = np.cross(PP[II[:, 1]] - PP[II[:, 0]], PP[II[:, 2]] - PP[II[:, 0]]); c = PP[II].mean(1); _, vi = cKDTree(BP).query(c); flip = (fn*NBn[vi]).sum(1) < 0
nS = len(SI); start = nS; blocks = []
for R in (RP, RN):
    nb = 2*len(R)*R.shape[1]; blk = slice(start, start + nb)
    if flip[blk].mean() > .5: II[blk] = II[blk][:, ::-1]
    start += nb
C = np.array([(.8, .7, .6), (.45, .6, .85), (.5, .8, .5), (.9, .2, .2)])[np.where(lab < 0, 3, lab)]; C.astype(np.float32).tofile(bp + '_col.bin')
# ---- the trunk: the body's own surface there, threaded into the same seam (vertex to vertex along the trunk's start loop) ----
if lp_:
    BP, BI, G = BPu, BIu, Gu; nB = len(BP)
    if vnormals(BP, BI)[np.argmin(np.linalg.norm(BP - [0, 80, 120], axis=1)), 1] < 0: BI = BI[:, ::-1].copy()
    NBn = vnormals(BP, BI); lab, _, _ = LABELS(BP, BI, G)
T0 = np.array([off[k] + v for k, v in tor0]); LP = PP[T0]
BT = BI[(lab[BI] == 0).all(1)]; vu = np.zeros(nB, bool); vu[BT.ravel()] = True
def bedges(T):
    cnt = defaultdict(int)
    for t in T:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): cnt[(min(a, b), max(a, b))] += 1
    return cnt
for it in range(60):
    cnt = bedges(BT); nbE = np.array([sum(cnt[(min(a, b), max(a, b))] == 1 for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))) for t in BT])
    vb = defaultdict(int)
    for (a, b), c in cnt.items():
        if c == 1: vb[a] += 1; vb[b] += 1
    bad = np.array([vb[t[0]] > 2 or vb[t[1]] > 2 or vb[t[2]] > 2 for t in BT]); drop = (nbE >= 2) | bad
    if not drop.any(): break
    BT = BT[~drop]
cnt = bedges(BT); nxtE = {}
for t in BT:
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
        if cnt[(min(a, b), max(a, b))] == 1: nxtE[a] = b
loops = []; seen = set()
for s0 in list(nxtE):
    if s0 in seen: continue
    Lq = [s0]; seen.add(s0); v = nxtE[s0]
    while v != s0 and v not in seen and v in nxtE: Lq.append(v); seen.add(v); v = nxtE[v]
    loops.append(Lq)
tL = cKDTree(LP); H = np.array(min(loops, key=lambda Lq: np.mean(tL.query(BP[Lq])[0]) if len(Lq) > 100 else 1e9))
segA = LP; segB = np.roll(LP, -1, axis=0); segL = np.linalg.norm(segB - segA, axis=1); cum = np.concatenate([[0], np.cumsum(segL)]); tot = cum[-1]
def proj(p):
    dd = segB - segA; t = np.clip(((p - segA)*dd).sum(1)/np.maximum((dd*dd).sum(1), 1e-12), 0, 1); q = segA + dd*t[:, None]; k = np.argmin(np.linalg.norm(q - p, axis=1)); return q[k], cum[k] + t[k]*segL[k]
BP2 = BP.copy(); pr = [proj(BP2[v]) for v in H]; par = np.array([a for _, a in pr]); gaps = [np.linalg.norm(BP2[v] - q) for v, (q, _) in zip(H, pr)]
for v, (q, _) in zip(H, pr): BP2[v] = q
print('trunk edge', len(H), 'moved mean', np.round(np.mean(gaps), 2), 'max', np.round(np.max(gaps), 2))
# spread the stretch over the next rings (along the surface)
nbrT = defaultdict(set)
for t in BT:
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): nbrT[a].add(b); nbrT[b].add(a)
ring = {v: 0 for v in H}; front = list(H)
for r in range(1, 7):
    nf = []
    for v in front:
        for w in nbrT[v]:
            if w not in ring: ring[w] = r; nf.append(w)
    front = nf
zone = np.array([v for v, r in ring.items() if r > 0])
for it in range(30):
    vn0 = vnormals(BP2, BT); newp = BP2[zone].copy()
    for k, v in enumerate(zone):
        avg = np.mean([BP2[w] for w in nbrT[v]], axis=0); dl = avg - BP2[v]; nn = vn0[v]; dl -= nn*(dl @ nn); newp[k] = BP2[v] + .6*dl
    BP2[zone] = newp
# and back onto the true skin (the relaxation works in each point's tangent plane, which drifts off a curved surface: a ridge along the seam)
if len(sys.argv) > 7:
    import subprocess, os
    zp = np.array(list(H) + list(zone)); tmpf = out + '_zq.bin'; BP2[zp].astype(np.float32).tofile(tmpf)
    r = subprocess.run(['node', 'proj.js', tmpf, tmpf + 'o', '27', sys.argv[7]], capture_output=True, text=True); print(r.stdout.strip(), r.stderr.strip()[:300])
    BP2[zp] = np.fromfile(tmpf + 'o', np.float32).reshape(-1, 3); os.remove(tmpf); os.remove(tmpf + 'o')
dpar = np.diff(np.unwrap(par/tot*2*np.pi))
if dpar.sum() < 0: H = H[::-1]; par = par[::-1]
k0 = np.argmin(par); H = np.roll(H, -k0); par = np.maximum.accumulate(np.roll(par, -k0))
# thread: body edge vertices into the loop's edges and loop vertices into the body's edge triangles
offB = len(PP); PP = np.concatenate([PP, BP2]); BTl = [list(t + offB) for t in BT]; CT = [list(t) for t in II]
Sv = list(T0); Hv = [v + offB for v in H]; sPar = cum[:-1]
allv = [(sPar[i], 0, Sv[i]) for i in range(len(Sv))] + [(par[j] % tot, 1, Hv[j]) for j in range(len(Hv))]; allv.sort(key=lambda q: (q[0], q[1]))
merge = {}
for k in range(len(allv)):
    if allv[k][1] == 1:
        for kk in (k - 1, k + 1):
            if 0 <= kk < len(allv) and allv[kk][1] == 0 and np.linalg.norm(PP[allv[kk][2]] - PP[allv[k][2]]) < .05: merge[allv[k][2]] = allv[kk][2]
seqP = [q for q in allv if not (q[1] == 1 and q[2] in merge)]; pos_in = {q[2]: k for k, q in enumerate(seqP)}
def between(a, b):
    ka, kb = pos_in[a], pos_in[b]; o = []; k = (ka + 1) % len(seqP)
    while k != kb: o.append(seqP[k]); k = (k + 1) % len(seqP)
    return o
def thread(T, loopv, kind):
    em = {}
    for k, t in enumerate(T):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): em[(a, b)] = k
    newT = []; dead = set()
    for i in range(len(loopv)):
        a, b = loopv[i], loopv[(i + 1) % len(loopv)]
        if a not in pos_in or b not in pos_in: continue
        mid = [q[2] for q in between(a, b) if q[1] != kind]
        if not mid: continue
        if (a, b) in em: k = em[(a, b)]; c = [v for v in T[k] if v != a and v != b][0]; ch = [a] + mid + [b]
        elif (b, a) in em: k = em[(b, a)]; c = [v for v in T[k] if v != a and v != b][0]; ch = [b] + mid[::-1] + [a]
        else: continue
        dead.add(k)
        for u in range(len(ch) - 1): newT.append([ch[u], ch[u + 1], c])
    return [t for k, t in enumerate(T) if k not in dead] + newT
BTl = [[merge.get(v, v) for v in t] for t in BTl]; Hm = [merge.get(v, v) for v in Hv]; Hl = [v for k, v in enumerate(Hm) if v != Hm[k - 1]]
CT = thread(CT, Sv, 0); BTl = thread(BTl, Hl, 1)
II = np.array([t for t in CT + BTl if len(set(t)) == 3], np.int64)
used = np.zeros(len(PP), bool); used[II.ravel()] = True; remap = -np.ones(len(PP), np.int64); remap[used] = np.arange(used.sum())
col = np.vstack([col, np.tile([.9, .75, .55], (len(BP2), 1))])
PP, II, col = PP[used], remap[II], col[used]
# last tidy: drop slivers of no area, and turn any small triangle that faces against the skin around it (at the corners where the
# strip, a thigh patch and the trunk meet a few come out wound the wrong way)
# a triangle with no area (where a pocket or a stretch of the strip pinches to a line) is closed up by joining the two ends of its
# shortest edge, not dropped: dropping it would leave a hole in the skin
def collapse(PP, II, nS):
    rep = np.arange(len(PP))
    def find(i):
        while rep[i] != i: rep[i] = rep[rep[i]]; i = rep[i]
        return i
    for it in range(20):
        A, B, C = PP[II[:, 0]], PP[II[:, 1]], PP[II[:, 2]]; e = np.stack([np.linalg.norm(B - A, axis=1), np.linalg.norm(C - B, axis=1), np.linalg.norm(A - C, axis=1)], 1)
        h = np.linalg.norm(np.cross(B - A, C - A), axis=1)/np.maximum(e.max(1), 1e-12)
        bad = np.where(h < 2e-3)[0]
        if not len(bad): break
        n = 0
        for k in bad:
            t = II[k]; j = int(np.argmin(e[k])); a, b = find(t[j]), find(t[(j + 1) % 3])
            if a == b: continue
            if a > b: a, b = b, a
            rep[b] = a; PP[a] = (PP[a] + PP[b])/2 if b < nS or a >= nS else PP[a]; n += 1
        for i in range(len(rep)): rep[i] = find(i)
        II = rep[II]; II = II[(II[:, 0] != II[:, 1]) & (II[:, 1] != II[:, 2]) & (II[:, 2] != II[:, 0])]
        print('collapse round', it, 'thin', len(bad), 'joined', n)
    used = np.zeros(len(PP), bool); used[II.ravel()] = True; m = -np.ones(len(PP), np.int64); m[used] = np.arange(used.sum())
    return used, m[II], int(used[:nS].sum())
used2, II, nS2 = collapse(PP, II, len(SP)); PP, col = PP[used2], col[used2]
# and any small hole left in the skin (a few marching-cubes cells the threading lost) is filled, wound like the skin around it; the open
# ends of the cut-off legs and the waist are left open
def fill_small(PP, II, nmax=16):
    he = {}
    for k, t in enumerate(II):
        for j in range(3): he[(int(t[j]), int(t[(j + 1) % 3]))] = k
    nxt = {}
    for (a, b) in he:
        if (b, a) not in he: nxt[b] = a          # walk each hole the other way round from the skin's edges, so the new triangles face out
    seen, add, pinch = set(), [], []
    for v0 in list(nxt):
        if v0 in seen: continue
        loop, v = [v0], nxt[v0]
        while v != v0 and v in nxt and len(loop) <= nmax: loop.append(v); v = nxt[v]
        seen.update(loop)
        if v != v0 or len(loop) > nmax or len(loop) < 3: continue
        if PP[loop, 2].min() < -300 or PP[loop, 2].max() > 300: continue
        # (a fan from a corner that is not already joined to any of the loop's other corners, or it would double an edge)
        L = len(loop); ok = None
        for a in range(L):
            if all(((loop[a], loop[(a + j) % L]) not in he and (loop[(a + j) % L], loop[a]) not in he) for j in range(2, L - 1)): ok = a; break
        if ok is None:
            # (no such corner: a pinched sliver between overlapping fans; if it is tiny, its corners are joined into one point)
            if np.ptp(PP[loop], axis=0).max() < 3: pinch.append(loop)
            continue
        lp = loop[ok:] + loop[:ok]; add += [[lp[0], lp[i], lp[i + 1]] for i in range(1, L - 1)]
    II = np.vstack([II, np.array(add, np.int64).reshape(-1, 3)])
    for lp in pinch:
        c = PP[lp].mean(0); k0 = min(lp); PP[k0] = c; m = np.arange(len(PP)); m[lp] = k0; II = m[II]
    II = II[(II[:, 0] != II[:, 1]) & (II[:, 1] != II[:, 2]) & (II[:, 2] != II[:, 0])]
    print('filled', len(add), 'triangles in small holes; pinched', len(pinch))
    return II
# where two fans overlap (at the strip's top corners the trunk's fans along its top row and along its side both reach the corner
# triangle) an edge ends up in three triangles, two of them running it the same way: the one not of the strip goes
def drop_overlap(II, nS):
    he = {}
    for k, t in enumerate(II):
        for j in range(3): he.setdefault((int(t[j]), int(t[(j + 1) % 3])), []).append(k)
    drop = set()
    for ks in he.values():
        if len(ks) > 1:
            other = [k for k in ks if II[k].max() >= nS]; drop.update(other if len(other) < len(ks) else ks[1:])
    print('overlapping triangles dropped', len(drop))
    return II[[k for k in range(len(II)) if k not in drop]]
II = drop_overlap(II, nS2)
# the seams between the strip, the thigh patches and the trunk were stitched with fans (one vertex joined to a run of the other side's),
# long thin triangles that shade unevenly (a zipper down the side of each labium): edges in the seam band are flipped while that makes
# the pair of triangles better shaped (Delaunay: the two angles facing the edge sum to more than 180 degrees), without moving a vertex
def seam_flips(PP, II, part, rounds=12):
    II = II.copy()
    pf = part[II]; band = (pf[:, 0] != pf[:, 1]) | (pf[:, 1] != pf[:, 2])
    vb = np.zeros(len(PP), bool); vb[II[band].ravel()] = True
    for _ in range(2): band = vb[II].any(1); vb[II[band].ravel()] = True
    def ang(a, b, c):   # the angle at a
        u, v = PP[b] - PP[a], PP[c] - PP[a]; return np.arccos(np.clip((u @ v)/max(np.linalg.norm(u)*np.linalg.norm(v), 1e-12), -1, 1))
    def nrm(t): n = np.cross(PP[t[1]] - PP[t[0]], PP[t[2]] - PP[t[0]]); l = np.linalg.norm(n); return n/l if l > 1e-12 else n
    und = set()
    for t in II: und.update({(min(t[j], t[(j + 1) % 3]), max(t[j], t[(j + 1) % 3])) for j in range(3)})
    total = 0
    for r in range(rounds):
        he = {}
        for k in np.where(band)[0]:
            t = II[k]
            for j in range(3): he[(int(t[j]), int(t[(j + 1) % 3]))] = k
        flips = 0; done = set()
        for (a, b), k1 in list(he.items()):
            if (b, a) not in he or k1 in done: continue
            k2 = he[(b, a)]
            if k2 in done: continue
            t1, t2 = II[k1], II[k2]; c = [v for v in t1 if v != a and v != b][0]; d = [v for v in t2 if v != a and v != b][0]
            if c == d or (min(c, d), max(c, d)) in und: continue
            if ang(c, a, b) + ang(d, b, a) <= np.pi + 1e-3: continue
            # t1 runs a, b, c and t2 runs b, a, d; the flipped pair keeps that winding and must face the way the old pair did, not fold
            na, nb = [c, a, d], [d, b, c]; n0 = nrm(t1) + nrm(t2); l0 = np.linalg.norm(n0)
            if nrm(na) @ n0 < .5*l0 or nrm(nb) @ n0 < .5*l0: continue
            II[k1], II[k2] = na, nb; done.update([k1, k2]); flips += 1
            und.discard((min(a, b), max(a, b))); und.add((min(c, d), max(c, d)))
        total += flips
        if not flips: break
    print('seam flips', total)
    return II
II = fill_small(PP, II)
_part = np.where(col[:, 0] > .8, np.where(col[:, 1] < .5, 0, 3), np.where(col[:, 2] > col[:, 1], 1, 2)) if len(col) == len(PP) else np.zeros(len(PP), int)
II = seam_flips(PP, II, _part)
fn = np.cross(PP[II[:, 1]] - PP[II[:, 0]], PP[II[:, 2]] - PP[II[:, 0]])
vn = np.zeros_like(PP)
for k in range(3): np.add.at(vn, II[:, k], fn)
vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12); fu = fn/np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
bad = (fu*vn[II].mean(1)).sum(1) < -.2; II[bad] = II[bad][:, ::-1]; print('turned', int(bad.sum()), 'triangles')
# every vertex outside the strip back onto the true skin: the thigh patches were laid on one side's marching-cubes surface and the trunk is
# the joined body's, a fraction of a millimetre apart, which shows as a faint line where they meet
if len(sys.argv) > 7:
    import subprocess, os
    ns = np.arange(len(PP)) >= nS2; tmpf = out + '_aq.bin'; PP[ns].astype(np.float32).tofile(tmpf)
    r = subprocess.run(['node', 'proj.js', tmpf, tmpf + 'o', '27', sys.argv[7]], capture_output=True, text=True); print('all patches:', r.stdout.strip(), r.stderr.strip()[:300])
    PP[ns] = np.fromfile(tmpf + 'o', np.float32).reshape(-1, 3); os.remove(tmpf); os.remove(tmpf + 'o')
PP.astype(np.float32).tofile(out + '_pos.bin'); II.astype(np.uint32).tofile(out + '_idx.bin'); col.astype(np.float32).tofile(out + '_dbg.bin')
np.save(out + '_isstrip.npy', np.arange(len(PP)) < nS2)
print('verts', len(PP), 'tris', len(II))
