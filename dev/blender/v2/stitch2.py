# Join the detailed strip to the marching-cubes body. The body is cut along the strip's edge (a body vertex goes when the strip's
# nearest point is inside the strip, or on its edge with the body vertex on the strip's side of it), the cut edge is cleaned to simple
# loops, its vertices are moved onto the strip's outline, and the two edges are zipped in order of position along that outline.
import numpy as np, json, sys
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
from collections import defaultdict
sp, bp, out = sys.argv[1], sys.argv[2], sys.argv[3]
SP = np.fromfile(sp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); SI = np.fromfile(sp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64); info = json.load(open(sp + '_info.json'))
BP = np.fromfile(bp + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); BI = np.fromfile(bp + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
inner = np.array(info['inner']); loopS = np.array(info['loop']); NR, NC = info['NR'], info['NC']
def vnormals(P, I):
    n = np.zeros_like(P); fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
    for k in range(3): np.add.at(n, I[:, k], fn)
    return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def orient(P, I, probe):
    n = vnormals(P, I); i = np.argmin(np.linalg.norm(P - probe, axis=1)); return I[:, ::-1].copy() if n[i, 1] < 0 else I
SI = orient(SP, SI, np.array([0, 80, 120])); BI = orient(BP, BI, np.array([0, 80, 120]))
# the strip's grid vertices (interior and edge) and, for edge vertices, the outward direction across the edge
grid = np.where(inner >= 0)[0]; tree = cKDTree(SP[grid])
# outward direction at each edge vertex: from the vertex one step in, to it (the loop's neighbours in the grid)
out_dir = {}
L = len(loopS)
for k, v in enumerate(loopS):
    a, b = SP[loopS[(k - 1) % L]], SP[loopS[(k + 1) % L]]; t = b - a; t /= np.linalg.norm(t) + 1e-12
    # the strip's normal near v
    out_dir[v] = t
nS = vnormals(SP, SI)
d, j = tree.query(BP, distance_upper_bound=12.0); near = grid[np.minimum(j, len(grid) - 1)]
covered = np.zeros(len(BP), bool)
for i in np.where(d < 12.0)[0]:
    v = near[i]
    if inner[v] >= 1: covered[i] = d[i] < 6.0; continue
    t = out_dir.get(v); 
    if t is None: continue
    o = np.cross(t, nS[v]); # across the edge, in the surface: which way is outside? test against the strip's centre side
    c = SP[grid].mean(0)
    # outside is away from the strip's neighbouring interior vertex
    nb = tree.query(SP[v], k=6)[1]; ins = [grid[q] for q in nb if inner[grid[q]] >= 1]
    if not ins: continue
    w = SP[v] - SP[ins[0]]; o = o if (o*w).sum() > 0 else -o
    covered[i] = (BP[i] - SP[v]) @ o < 0.3 and d[i] < 6.0
keep = ~covered[BI].any(axis=1); BI2 = BI[keep]
n = len(BP); e = np.concatenate([BI2[:, [0, 1]], BI2[:, [1, 2]], BI2[:, [2, 0]]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n))
nc, lab = connected_components(A, directed=False); used = np.zeros(n, bool); used[BI2.ravel()] = True
sizes = np.bincount(lab[used], minlength=nc); BI2 = BI2[lab[BI2[:, 0]] == np.argmax(sizes)]
def bedges(T):
    cnt = defaultdict(int)
    for t in T:
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): cnt[(min(a, b), max(a, b))] += 1
    return cnt
for it in range(60):
    cnt = bedges(BI2); nb = np.array([sum(cnt[(min(a, b), max(a, b))] == 1 for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))) for t in BI2])
    vb = defaultdict(int)
    for (a, b), c in cnt.items():
        if c == 1: vb[a] += 1; vb[b] += 1
    bad = np.array([vb[t[0]] > 2 or vb[t[1]] > 2 or vb[t[2]] > 2 for t in BI2]); drop = (nb >= 2) | bad
    if not drop.any(): break
    BI2 = BI2[~drop]
cnt = bedges(BI2); nxt = {}
for t in BI2:
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
        if cnt[(min(a, b), max(a, b))] == 1: nxt[a] = b
loops = []; seen = set()
for s0 in list(nxt):
    if s0 in seen: continue
    Lp = [s0]; seen.add(s0); v = nxt[s0]
    while v != s0 and v not in seen and v in nxt: Lp.append(v); seen.add(v); v = nxt[v]
    loops.append(Lp)
tS = cKDTree(SP[loopS]); H = np.array(min(loops, key=lambda Lp: np.mean(tS.query(BP[Lp])[0]) if len(Lp) > 100 else 1e9))
print('body loops', sorted([len(Lp) for Lp in loops])[-6:], 'chosen', len(H), 'mean gap', np.mean(tS.query(BP[H])[0]).round(2))
# arc parameter along the strip's outline; each body edge vertex moved to its closest point there
segA = SP[loopS]; segB = SP[np.roll(loopS, -1)]; segL = np.linalg.norm(segB - segA, axis=1); cum = np.concatenate([[0], np.cumsum(segL)]); tot = cum[-1]
def proj(p):
    dd = segB - segA; t = np.clip(((p - segA)*dd).sum(1)/np.maximum((dd*dd).sum(1), 1e-12), 0, 1); q = segA + dd*t[:, None]; k = np.argmin(np.linalg.norm(q - p, axis=1)); return q[k], cum[k] + t[k]*segL[k], np.linalg.norm(q[k] - p)
pr = [proj(BP[v]) for v in H]; gaps = np.array([g for _, _, g in pr]); par = np.array([a for _, a, _ in pr])
for v, (q, _, _) in zip(H, pr): BP[v] = q
print('edge moved: mean', gaps.mean().round(2), 'max', gaps.max().round(2))
# spread the stretch: the body's vertices in the rings next to the edge slide (along the surface) toward the average of their
# neighbours, the edge itself held
nbr = defaultdict(set)
for t in BI2:
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): nbr[a].add(b); nbr[b].add(a)
ring = {v: 0 for v in H}; front = list(H)
for r in range(1, 7):
    nf = []
    for v in front:
        for w in nbr[v]:
            if w not in ring: ring[w] = r; nf.append(w)
    front = nf
zone = np.array([v for v, r in ring.items() if r > 0]); held = set(H.tolist())
for it in range(30):
    vn0 = vnormals(BP, BI2)
    newp = BP[zone].copy()
    for k, v in enumerate(zone):
        avg = np.mean([BP[w] for w in nbr[v]], axis=0); dlt = avg - BP[v]; nn = vn0[v]; dlt -= nn*(dlt @ nn); newp[k] = BP[v] + .6*dlt
    BP[zone] = newp
# order the body's edge by the strip's parameter (it should run the same way round; if it runs backward, reverse it)
dpar = np.diff(np.unwrap(par/tot*2*np.pi)); 
if dpar.sum() < 0: H = H[::-1]; par = par[::-1]
k0 = np.argmin(par); H = np.roll(H, -k0); par = np.roll(par, -k0)
par = np.maximum.accumulate(par)   # keep it monotone (small back-steps where the edge wiggles)
offS = len(BP); ns = L; nb = len(H); sPar = cum[:-1]
# one shared seam: every edge vertex of either side is threaded into the other side's edge (the triangle on that edge is split into a
# fan), so the two meshes meet vertex to vertex with no gap and no slivers
PP = np.concatenate([BP, SP]); BT = [list(t) for t in BI2]; STl = [list(t + offS) for t in SI]
def edge_tri(T):
    m = {}
    for k, t in enumerate(T):
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): m[(a, b)] = k
    return m
Sv = loopS + offS; Hv = H
# parameters (circular) of every edge vertex
allv = [(sPar[i], 0, Sv[i]) for i in range(ns)] + [(par[j] % tot, 1, Hv[j]) for j in range(nb)]
allv.sort(key=lambda q: (q[0], q[1]))
# merge a body edge vertex into a strip edge vertex when they coincide
merge = {}
for k in range(len(allv)):
    if allv[k][1] == 1:
        for kk in (k - 1, k + 1):
            if 0 <= kk < len(allv) and allv[kk][1] == 0 and np.linalg.norm(PP[allv[kk][2]] - PP[allv[k][2]]) < .05: merge[allv[k][2]] = allv[kk][2]
seqP = [q for q in allv if not (q[1] == 1 and q[2] in merge)]
pos_in = {q[2]: k for k, q in enumerate(seqP)}
def between(a, b):
    ka, kb = pos_in[a], pos_in[b]; out = []; k = (ka + 1) % len(seqP)
    while k != kb: out.append(seqP[k]); k = (k + 1) % len(seqP)
    return out
def thread(T, loopv, kind):
    em = edge_tri(T); newT = []; dead = set()
    for i in range(len(loopv)):
        a, b = loopv[i], loopv[(i + 1) % len(loopv)]
        if a not in pos_in or b not in pos_in: continue
        mid = [q[2] for q in between(a, b) if q[1] != kind]
        if not mid: continue
        if (a, b) in em: k = em[(a, b)]; t = T[k]; c = [v for v in t if v != a and v != b][0]; chain = [a] + mid + [b]
        elif (b, a) in em: k = em[(b, a)]; t = T[k]; c = [v for v in t if v != a and v != b][0]; chain = [b] + mid[::-1] + [a]
        else: continue
        dead.add(k)
        for u in range(len(chain) - 1): newT.append([chain[u], chain[u + 1], c])
    return [t for k, t in enumerate(T) if k not in dead] + newT
BT = [[merge.get(v, v) for v in t] for t in BT]; Hm = [merge.get(v, v) for v in Hv]
# the body's edge, with merged vertices replaced (consecutive repeats dropped)
Hl = [v for k, v in enumerate(Hm) if v != Hm[k - 1]]
STl = thread(STl, list(Sv), 0); BT = thread(BT, Hl, 1)
II = np.array([t for t in BT + STl if len(set(t)) == 3], np.int64)
used = np.zeros(len(PP), bool); used[II.ravel()] = True; remap = -np.ones(len(PP), np.int64); remap[used] = np.arange(used.sum())
PP[used].astype(np.float32).tofile(out + '_pos.bin'); remap[II].astype(np.uint32).tofile(out + '_idx.bin')
print('merged', len(merge), 'verts', int(used.sum()), 'tris', len(II))
np.save(out + '_isstrip.npy', (np.arange(len(PP)) >= offS)[used])
