# (front height maps of the placed scans, h_b865997.bin and h_b426060.bin, grid x -160..160, z -60..220 at 1 mm, made with
# meshh.py from scans/placebig.py output; set SCANMAPS to their folder)
# the lower front against each true-scale scan: front profiles across at heights from the top of the cleft, and the groin crease (the
# deepest valley across, against the surface 20 mm either side). usage: python3 vcmp.py <fieldh map x 0..120 z 0..130 step 1> <label>
import numpy as np, sys, os
S = os.environ.get("SCANMAPS", "out/thighs")
xs_s = np.arange(-160, 160.01, 1); zs_s = np.arange(-60, 220.01, 1)
F = np.fromfile(sys.argv[1], np.float32).reshape(131, 121).astype(float); fr = lambda z, x: F[int(round(z)), int(round(x))]
hc = 45
for z in range(85, 25, -1):
    d = lambda zz: F[zz, 6] - F[zz, 0]
    if d(z) > 1.2 and d(z - 1) > 1.2 and d(z - 2) > 1.2: hc = z; break
h0 = hc + 3; f0 = np.nanmax(F[h0 + 1:h0 + 3, 0:2]) - 1
heights = [60, 40, 20, 0, -20, -40]; cols = list(range(0, 121, 10))
def crease(row, x0=12, x1=110):
    best = None
    for x in range(x0, x1):
        if x - 20 < 0 or x + 20 >= len(row): continue
        v = row[x] - (row[x - 20] + row[x + 20])/2
        if not np.isnan(v) and (best is None or v < best[0]): best = (v, x)
    return best
scans = {}
for n, hs in (('865997', 44.0), ('426060', 44.0)):
    H = np.fromfile(os.path.join(S, 'h_b%s.bin' % n), np.float32).reshape(len(zs_s), len(xs_s)).astype(float)
    g0 = np.nanmax(H[int(hs + 1 - zs_s[0]):int(hs + 3 - zs_s[0]), 158:163]) - 1
    scans[n] = {dz: np.array([np.nanmax(H[int(round(hs + dz - zs_s[0])), [int(x - xs_s[0]), int(-x - xs_s[0])]]) - g0 for x in range(0, 121)]) for dz in heights}
print('%s  (cleft top z %d)' % (sys.argv[2], h0))
print('height |  ours - 865997 at x = ' + ' '.join('%4d' % c for c in cols) + ' | ours - 426060')
tot = []
for dz in heights:
    ours = np.array([fr(h0 + dz, x) - f0 for x in range(0, 121)])
    a = ours - scans['865997'][dz]; b = ours - scans['426060'][dz]; tot += list(a[:91]) + list(b[:91])
    print('%+5d  | ' % dz + ' '.join('%4.0f' % a[c] for c in cols) + ' | ' + ' '.join('%4.0f' % b[c] for c in cols))
print('crease (x, depth): height  ours | 865997 | 426060')
for dz in heights:
    ours = np.array([fr(h0 + dz, x) for x in range(0, 121)])
    c = [crease(ours)] + [crease(scans[n][dz]) for n in ('865997', '426060')]
    print('   %+4d  ' % dz + ' | '.join('%3d %4.1f' % (q[1], -q[0]) if q else '  .' for q in c))
print('rms within 90 mm out, both scans: %.1f' % np.sqrt(np.nanmean(np.array(tot)**2)))
