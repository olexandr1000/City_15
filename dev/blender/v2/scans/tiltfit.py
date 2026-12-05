# how much of the difference between the model and the scans is posture (the pelvis tipped forward or back) and how much is shape:
# each upright scan turned about the top of its cleft by an angle, the mean front map against the model's (fcmp's JSON), the angle that
# fits best; positive = the scans' tops tipped forward (more lordosis), negative = back
import numpy as np, sys, json
J = json.load(open(sys.argv[1])); M = np.array(J['M'], float); scans = sys.argv[2].split(',')
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; cols = list(range(-55, 56, 5)); H0, F0 = 44.0, 58.0
clouds = [np.fromfile(s + '_pos.bin', np.float32).reshape(-1, 3).astype(float) for s in scans]
def fmap(P):
    def fr(h, a):
        m = (np.abs(P[:, 2] - h) < 1.5) & (np.abs(P[:, 0] - a) < 1.5); return P[m, 1].max() if m.any() else np.nan
    f0 = fr(H0, 0); A = np.array([[fr(H0 + d, a) - f0 for a in cols] for d in rows]); A[A < -60] = np.nan; return A
res = []
for th in range(-24, 13, 3):
    t = np.radians(th); c, s = np.cos(t), np.sin(t); maps = []
    for P in clouds:
        y, z = P[:, 1] - F0, P[:, 2] - H0; Q = P.copy(); Q[:, 1] = F0 + c*y + s*z; Q[:, 2] = H0 - s*y + c*z; maps.append(fmap(Q))
    mean = np.nanmean(np.array(maps), 0); D = M - mean; r = np.sqrt(np.nanmean(D**2)); res.append((r, th, D)); print('angle %+3d deg: rms %.1f mm' % (th, r))
r, th, D = min(res, key=lambda q: q[0]); print('best: %+d deg, rms %.1f' % (th, r))
for i, d in enumerate(rows): print('%+4d ' % d + ''.join('%5.0f' % v if not np.isnan(v) else '    .' for v in D[i]))
