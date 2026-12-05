# front maps (relative to the top of the cleft, model frame) of several aligned meshes, their mean and spread, and a model beside them
import numpy as np, sys, os
W = float(os.environ.get('WIN', '1.5')); H0 = 44.0
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; cols = list(range(-55, 56, 5))
def fmap(pre, win):
    P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
    def fr(h, a):
        m = (np.abs(P[:, 2] - h) < win) & (np.abs(P[:, 0] - a) < win); return P[m, 1].max() if m.any() else np.nan
    h0 = H0
    if win > 2:   # (a model mesh: its own top of the cleft, the highest point where the midline lies 1.2 mm behind the skin 6 mm either side)
        for z in np.arange(90, 0, -.5):
            d = lambda zz: min(fr(zz, -6), fr(zz, 6)) - fr(zz, 0)
            if d(z) > 1.2 and d(z - 1.5) > 1.2 and d(z - 3) > 1.2: h0 = z; break
        print('model top of the cleft at', h0)
    f0 = fr(h0, 0); M = np.array([[fr(h0 + d, a) - f0 for a in cols] for d in rows])
    M[M < -60] = np.nan; return M
scans = sys.argv[1].split(','); model = sys.argv[2] if len(sys.argv) > 2 else None
A = np.array([fmap(s, W) for s in scans]); mean = np.nanmean(A, 0); sd = np.nanstd(A, 0); n = np.sum(~np.isnan(A), 0)
def show(t, M):
    print(t); [print('%+4d ' % d + ''.join('%5.0f' % v if not np.isnan(v) else '    .' for v in M[i])) for i, d in enumerate(rows)]
    print('     ' + ''.join('%5d' % a for a in cols))
for s, M in zip(scans, A): show('scan ' + s.split('/')[-1], M)
show('MEAN of %d scans' % len(scans), mean); show('spread (sd)', sd)
if model: Mm = fmap(model, 3); show('model ' + model, Mm); show('model - mean', Mm - mean)
np.save('meas/scanmean.npy', np.stack([mean, sd]))
