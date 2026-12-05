# a field's front (fieldh.js grid 0..75 x 0..120 at 1 mm) against the upright scan mean, all rows: python3 rowtab.py <map> <label> [cleft top z | auto]
import numpy as np, sys, json
A = np.load('scans/scanmean_up5.npy'); mean, sd = A
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; sm = ((mean + mean[:, ::-1])/2)[:, 11:]; ssd = ((sd + sd[:, ::-1])/2)[:, 11:]
F = np.fromfile(sys.argv[1], np.float32).reshape(121, 76)
if len(sys.argv) > 3 and sys.argv[3] != 'auto': h0 = int(sys.argv[3])
else:
    h0 = 45
    for z in range(85, 25, -1):
        d = lambda zz: F[zz, 6] - F[zz, 0]
        if d(z) > 1.2 and d(z - 1) > 1.2 and d(z - 2) > 1.2: h0 = z; break
    h0 += 3
# (the field's own top of the cleft, plus 3 for the legs closing, unless given)
f0 = F[h0 + 2, 0] - 1
D = np.array([[F[h0 + d, x] - f0 - sm[i, k] for k, x in enumerate(range(0, 56, 5))] for i, d in enumerate(rows)])
print(sys.argv[2], 'h0', h0); print('       ' + ''.join('%5d' % a for a in range(0, 56, 5))); [print('%+4d   ' % d + ''.join('%5.1f' % v for v in D[i])) for i, d in enumerate(rows)]
m = np.ones_like(D, bool); m[:, 0] = False; m[:, 8:] = False; m[0] = False
W = 1/np.maximum(ssd, 1.5)**2; print('weighted rms (across 5..35, rows +51..-27): %.2f   max abs %.1f' % (np.sqrt(np.nansum((W*D**2)[m])/np.sum(W[m])), np.nanmax(np.abs(D[m]))))
