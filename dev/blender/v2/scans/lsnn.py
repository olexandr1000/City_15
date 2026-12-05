# lower-body scan (up +x, across y, front +z): hip width, the top of the cleft, the lowest point of the crotch on the midline, the
# front of the mons; as ratios to the hip width (scale-free) and in mm with a given scale
import numpy as np, sys
pre = sys.argv[1]; sc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
xs = np.arange(P[:, 0].min() + 1, P[:, 0].max() - 1, .5)
wid = []
for x in xs:
    k = np.abs(P[:, 0] - x) < .3; wid.append(np.ptp(P[k, 1]) if k.sum() > 20 else 0)
wid = np.array(wid); hip = wid.max(); xh = xs[np.argmax(wid)]
def fr(x, y, w=.6):
    k = (np.abs(P[:, 0] - x) < w) & (np.abs(P[:, 1] - y) < w); return P[k, 2].max() if k.any() else np.nan
# the midline: the cleft; walk down the front, find where the centre lies behind its sides by 0.4 units (about 1.2 mm at 2.9 mm/unit)
mid = np.median(P[:, 1]); top = None
for x in np.arange(P[:, 0].max() - 3, P[:, 0].min(), -.25):
    ys = np.arange(mid - 6, mid + 6.01, .25); f = np.array([fr(x, y) for y in ys])
    if np.isnan(f).all(): continue
    yc = ys[np.nanargmin(f)]; d = min(fr(x, yc - 2), fr(x, yc + 2)) - fr(x, yc)
    if d > .4 and all((min(fr(x - k, yc - 2), fr(x - k, yc + 2)) - fr(x - k, yc)) > .4 for k in (.5, 1, 1.5)): top = x; ymid = yc; break
k = np.abs(P[:, 1] - ymid) < 1.5; Q = P[k]; low = Q[np.argmin(Q[:, 0])]
ftop = fr(top, ymid); mons = max(fr(x, ymid) for x in np.arange(top, P[:, 0].max(), .5) if not np.isnan(fr(x, ymid)))
print('%s  hip width %.1f units (%.0f mm) at height %.1f' % (pre.split('/')[-1], hip, hip*sc, xh))
print('  top of the cleft at height %.1f, %.1f across; the lowest point of the crotch %.1f below it, %.1f behind it' % (top, ymid, top - low[0], ftop - low[2]))
print('  as fractions of the hip width: crotch depth below the top of the cleft %.3f, behind it %.3f; mons max in front of it %.3f; top of the cleft below the widest hip %.3f' % ((top - low[0])/hip, (ftop - low[2])/hip, (mons - ftop)/hip, (xh - top)/hip))
