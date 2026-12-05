# the open-pose surface (or a mesh's front height map) above the top of the cleft against the upright scan mean (scans/scanmean_up5.npy)
# usage: python3 monsfit.py <height map> <label> [x0 x1 z0 z1 step]   (H0ADD=3: the top of the cleft 3 mm higher, as after the legs close)
import numpy as np, sys
# grid: x from gx0, z from gz0, step gst (defaults: the fieldh run of monsfit.sh)
gx0, gx1, gz0, gz1, gst = [float(v) for v in sys.argv[3:8]] if len(sys.argv) >= 8 else (0, 55, 20, 115, 1)
xs = np.arange(gx0, gx1 + 1e-6, gst); zs = np.arange(gz0, gz1 + 1e-6, gst); F = np.fromfile(sys.argv[1], np.float32).reshape(len(zs), len(xs))
import os
SM = os.environ.get('SCANMEAN') or next((f for f in ('scans/scanmean_up5.npy', '../meas/scanmean_up5.npy') if os.path.exists(f)), None)
A = np.load(SM); mean, sd = A
rows = [63, 51, 39, 27, 15, 9, 3, 0]; allrows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; cols = list(range(0, 56, 5))
sm = (mean + mean[:, ::-1])/2; sm = sm[:, 11:]; ss = ((sd + sd[:, ::-1])/2)[:, 11:]
# the model's top of the cleft: the highest point where the midline lies 1.2 mm behind the surface 6 mm either side (as favg.py)
fr = lambda z, x: np.nanmax(F[int(round((z - gz0)/gst)), [int(round((x - gx0)/gst)), int(round((-x - gx0)/gst))] if -x >= gx0 else [int(round((x - gx0)/gst))]])
h0 = 47
for z in range(80, 25, -1):
    d = lambda zz: fr(zz, 6) - fr(zz, 0)
    if d(z) > 1.2 and d(z - 1) > 1.2 and d(z - 2) > 1.2: h0 = z; break
import os; h0 += int(os.environ.get('H0ADD', '0'))
f0 = fr(h0 + 2, 0) - 1   # (just above the top the midline is on the skin; the scans' reference point lies about 1 mm behind that)
O = np.array([[fr(h0 + d, a) - f0 for a in cols] for d in rows]); D = O - sm[:len(rows)]
w = 1/np.maximum(ss[:len(rows)], 1.5)**2
print('%s  cleft top z %d  rms %.2f  weighted rms %.2f  (rows +63..0, across 0..55)' % (sys.argv[2], h0, np.sqrt(np.nanmean(D**2)), np.sqrt(np.nansum(w*D**2)/np.nansum(w))))
print('       ' + ''.join('%5d' % a for a in cols)); [print('%+4d   ' % d + ''.join('%5.1f' % v for v in D[i])) for i, d in enumerate(rows)]
