# front depth map of a mesh: the front-most surface (max along the front axis) on a grid of height and across, relative to a reference
# height (the top of the cleft) and to the front there; for scans (up +x, front +z, across y) and for the model (up +z, front +y, across x)
import numpy as np, sys
pre, kind, h0 = sys.argv[1], sys.argv[2], float(sys.argv[3]); import os; W = float(os.environ.get("WIN", "1.5"))
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
up, fr, ac = (0, 2, 1) if kind == 'scan' else (2, 1, 0)
dh = [int(v) for v in (sys.argv[4] if len(sys.argv) > 4 else '63,51,39,27,15,9,3,0,-3,-9,-15').split(',')]
def front(h, a):
    m = (np.abs(P[:, up] - h) < W) & (np.abs(P[:, ac] - a) < W) & (P[:, fr] > -1e9)
    return P[m, fr].max() if m.any() else np.nan
f0 = front(h0, 0)
print('front relative to the top of the cleft (%.1f), by height above it (rows) and across (columns)' % f0)
for d in dh:
    print('%+4d ' % d + ''.join('%5.0f' % (front(h0 + d, a) - f0) if not np.isnan(front(h0 + d, a)) else '    .' for a in range(-55, 56, 5)))
print('     ' + ''.join('%5d' % a for a in range(-55, 56, 5)))
