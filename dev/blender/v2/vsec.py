# section plots of a strip mesh: the midline (x = x0) cut in y-z, coloured by part; optional extra planes
import numpy as np, sys, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
pre, out = sys.argv[1], sys.argv[2]; x0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
lim = [float(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else [-75, 40, -15, 90]
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3)
part = np.fromfile(pre + '_part.bin', np.uint8)
def cut(P, I, ax, v0):
    d = P[:, ax] - v0; segs = []; cols = []
    D = d[I]; s = np.sign(D); m = ~((s[:, 0] == s[:, 1]) & (s[:, 1] == s[:, 2]))
    for t in np.nonzero(m)[0]:
        pts = []
        for a, b in ((0, 1), (1, 2), (2, 0)):
            da, db = D[t, a], D[t, b]
            if (da < 0) != (db < 0):
                u = da/(da - db); pts.append(P[I[t, a]]*(1 - u) + P[I[t, b]]*u)
        if len(pts) == 2: segs.append(pts); cols.append(max(part[I[t]]))
    return np.array(segs), np.array(cols)
C = ['#888888', '#d9480f', '#1971c2', '#2f9e44', '#9c36b5']
fig, ax = plt.subplots(figsize=(9, 9))
S, K = cut(P, I, 0, x0)
for k in range(5):
    sel = K == k
    if sel.any():
        for s in S[sel]: ax.plot(s[:, 1], s[:, 2], '-', color=C[k], lw=.6)
ax.set_aspect('equal'); ax.set_xlim(lim[0], lim[1]); ax.set_ylim(lim[2], lim[3]); ax.grid(alpha=.3)
ax.set_title(f'section x = {x0} (grey skin, orange clit pocket, blue urethra, green vagina, purple anus)', fontsize=9)
plt.savefig(out, dpi=110, bbox_inches='tight'); print('saved', out, len(S), 'segments')
