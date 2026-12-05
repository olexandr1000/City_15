# a model mesh against the scans' mean front map, registered by the height and depth shift that fit best (no reliance on where its
# closed cleft first shows); prints the fit, the shift, and the difference table
import numpy as np, sys
pre = sys.argv[1]; S = np.load(sys.argv[2] if len(sys.argv) > 2 else 'meas/scanmean.npy'); mean = S[0]
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; cols = list(range(-55, 56, 5))
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); W = 2.0
def fr(h, a):
    m = (np.abs(P[:, 2] - h) < W) & (np.abs(P[:, 0] - a) < W); return P[m, 1].max() if m.any() else np.nan
best = None
for h0 in np.arange(float(__import__("os").environ.get("H0A", 30)), float(__import__("os").environ.get("H0B", 55)) + .1, 1.0):
    M = np.array([[fr(h0 + d, a) for a in cols] for d in rows]); D = M - mean; off = np.nanmean(D); r = np.sqrt(np.nanmean((D - off)**2))
    if best is None or r < best[0]: best = (r, h0, off, D - off)
r, h0, off, D = best; c = np.abs(np.array(cols)) <= 30
print('%s: best fit with the scans\' top of the cleft at height %.0f; rms %.1f mm (|x|<=30: %.1f)' % (pre.split('/')[-1], h0, r, np.sqrt(np.nanmean(D[:, c]**2))))
if len(sys.argv) > 3:
    for i, d in enumerate(rows): print('%+4d ' % d + ''.join('%5.0f' % v if not np.isnan(v) else '    .' for v in D[i]))
    print('     ' + ''.join('%5d' % a for a in cols))
