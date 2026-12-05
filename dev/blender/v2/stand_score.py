# a solved mesh's front against the upright five-scan mean: python3 stand_score.py <front height map from meshh.py, grid -60..60 x 0..140 at 0.5> ...
# (make one with: ../bl/bin/python meshh.py out/s41 out/ms41.bin -60 60 0 140 .5)
import numpy as np, sys
A = np.load('scans/scanmean_up5.npy'); mean, sd = A
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; cols = list(range(0, 56, 5)); sm = ((mean + mean[:, ::-1])/2)[:, 11:]; ssd = ((sd + sd[:, ::-1])/2)[:, 11:]
for f in sys.argv[1:]:
    M = np.fromfile(f, np.float32).reshape(281, 241)
    def fr(z, x):
        j = int(round(z/.5)); i = [int(round((x + 60)/.5)), int(round((-x + 60)/.5))]; return np.nanmax(M[j - 1:j + 2][:, i])
    h0 = 47
    for z in np.arange(85, 25, -.5):
        d = lambda zz: min(fr(zz, 6), fr(zz, -6)) - fr(zz, 0)
        if d(z) > 1.2 and d(z - 1.5) > 1.2 and d(z - 3) > 1.2: h0 = z; break
    f0 = fr(h0, 0)
    D = np.array([[fr(h0 + d, a) - f0 - sm[i, k] for k, a in enumerate(cols)] for i, d in enumerate(rows)])
    W = 1/np.maximum(ssd, 1.5)**2; m = np.ones_like(D, bool); m[:, 0] = False; m[:, 8:] = False; m[0] = False
    print('%s cleft top z %.1f  weighted rms (across 5..35, rows +51..-27) %.2f   max abs %.1f   all-cells rms %.2f' % (f, h0, np.sqrt(np.nansum((W*D**2)[m])/np.sum(W[m])), np.nanmax(np.abs(D[m])), np.sqrt(np.nanmean(D[:, 1:]**2))))
    print('       ' + ''.join('%5d' % a for a in cols)); [print('%+4d   ' % d + ''.join('%5.1f' % v for v in D[i])) for i, d in enumerate(rows)]
