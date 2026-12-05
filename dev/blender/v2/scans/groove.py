# where the groove beside each outer labium lies (the lowest front point between 6 and 40 mm out, each side), by height below the top
# of the cleft, for aligned scans (m*) and for a model mesh (its own top of the cleft); and the labia's front width there
import numpy as np, sys
rows = [3, 0, -3, -6, -9, -12, -15, -18, -21, -24, -27]
def load(pre, model):
    P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); w = 1.5 if model else 1.0
    def fr(h, a):
        m = (np.abs(P[:, 2] - h) < w) & (np.abs(P[:, 0] - a) < w); return P[m, 1].max() if m.any() else np.nan
    h0 = 44.0
    if model:
        for z in np.arange(90, 0, -.5):
            d = lambda zz: min(fr(zz, -6), fr(zz, 6)) - fr(zz, 0)
            if d(z) > 1.2 and d(z - 1.5) > 1.2 and d(z - 3) > 1.2: h0 = z; break
    out = []
    for d in rows:
        g = []
        for s in (-1, 1):
            xs = np.arange(6, 40.1, 1.0); f = np.array([fr(h0 + d, s*x) for x in xs])
            g.append(xs[np.nanargmin(f)] if not np.isnan(f).all() else np.nan)
        out.append(g)
    return np.array(out)
scans = sys.argv[1].split(','); model = sys.argv[2] if len(sys.argv) > 2 else None
G = np.array([load(s, False) for s in scans]); Gm = G.mean(2)
print('groove distance from the midline (mean of both sides), by height relative to the top of the cleft')
print('row   ' + ''.join('%9s' % s.split('/')[-1][-6:] for s in scans) + '     mean' + ('    model' if model else ''))
Mm = load(model, True).mean(1) if model else None
for i, d in enumerate(rows): print('%+4d  ' % d + ''.join('%9.0f' % v for v in Gm[:, i]) + '%9.1f' % np.nanmean(Gm[:, i]) + ('%9.0f' % Mm[i] if model else ''))
