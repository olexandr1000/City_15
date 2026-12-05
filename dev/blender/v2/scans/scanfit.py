# a standing vulva scan (We Are Beautiful VSNN: up +x, front +z, across y) put into the model's frame (across x, front y, up z) with
# the top of the cleft on the model's (0, F0, H0); the top of the cleft found as the highest height where the midline lies at least
# 1.2 mm behind the skin 5 mm either side
import numpy as np, sys, shutil
src, out = sys.argv[1], sys.argv[2]; H0, F0 = 44.0, 58.0
P = np.fromfile(src + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
def front(h, a, w=1.2):
    m = (np.abs(P[:, 0] - h) < w) & (np.abs(P[:, 1] - a) < w); return P[m, 2].max() if m.any() else np.nan
# (the cleft is followed sideways: in some scans the woman stood a few millimetres off the scanner's centre line; and it must persist
# for 3 mm below, so a single dip in rough skin or hair is not taken for it)
def dip(h):
    ys = np.arange(-10, 10.1, .5); fs = np.array([front(h, y) for y in ys])
    if np.isnan(fs).all(): return 0, 0
    yc = ys[np.nanargmin(fs)]; d = min(front(h, yc - 6), front(h, yc + 6)) - front(h, yc); return (0 if np.isnan(d) else d), yc
hs = [] if len(sys.argv) > 4 else np.arange(P[:, 0].max() - 5, P[:, 0].min() + 5, -.5); top = None
for h in hs:
    d, yc = dip(h)
    if d > 1.2 and all(dip(h - k)[0] > 1.2 and abs(dip(h - k)[1] - yc) < 2.5 for k in (1.5, 3, 4.5, 6)) and dip(h - 6)[0] > 2.5: top = h; break
if len(sys.argv) > 4: top, yc = float(sys.argv[3]), float(sys.argv[4])   # (read off the midline table by eye)
f0 = front(top, yc); print(src.split('/')[-1], 'top of the cleft at height %.1f, %.1f across, front %.1f' % (top, yc, f0))
Q = np.stack([P[:, 1] - yc, P[:, 2] - f0 + F0, P[:, 0] - top + H0], 1)
Q.astype(np.float32).tofile(out + '_pos.bin'); shutil.copy(src + '_idx.bin', out + '_idx.bin')
