# fit a true-scale scan patch (mm) onto a scaled-down model of the same woman: similarity transform (scale, rotation, shift) by ICP
# (Umeyama each step, pairs further apart than a few times the median dropped); prints the scale, so the model can be put in mm
import numpy as np, sys
from scipy.spatial import cKDTree
a, b = sys.argv[1], sys.argv[2]; s0 = float(sys.argv[3]) if len(sys.argv) > 3 else None
A = np.fromfile(a + '_pos.bin', np.float32).reshape(-1, 3).astype(float); B = np.fromfile(b + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
A = A[np.random.default_rng(1).choice(len(A), min(len(A), 15000), replace=False)]
T = cKDTree(B)
def umeyama(X, Y):
    mx, my = X.mean(0), Y.mean(0); Xc, Yc = X - mx, Y - my; C = Yc.T @ Xc/len(X); U, D, Vt = np.linalg.svd(C); S = np.eye(3)
    if np.linalg.det(U)*np.linalg.det(Vt) < 0: S[2, 2] = -1
    R = U @ S @ Vt; s = np.trace(np.diag(D) @ S)/((Xc**2).sum()/len(X)); t = my - s*R @ mx; return s, R, t
# start: the patch's front-most point near the midline onto the model's, scaled by the guess
def frontpt(P, sc):
    m = np.abs(P[:, 1]) < 3*sc; Q = P[m]; return Q[np.argmax(Q[:, 2])]
best = None
for sg in ([s0] if s0 else [1/2.2, 1/2.6, 1/3.0, 1/3.4, 1/3.8]):
    s, R, t = sg, np.eye(3), np.zeros(3); t = frontpt(B, 1/sg*sg) - s*frontpt(A, 1)
    for it in range(60):
        X = s*(A @ R.T) + t; d, j = T.query(X); thr = max(3*np.median(d), .05); k = d < thr
        s, R, t = umeyama(A[k], B[j[k]])
    X = s*(A @ R.T) + t; d, _ = T.query(X); r = np.median(d)/s
    print('start scale 1/%.1f -> scale %.4f (1 unit = %.2f mm), median gap %.2f mm, rotation angle %.1f deg' % (1/sg, s, 1/s, r, np.degrees(np.arccos(np.clip((np.trace(R) - 1)/2, -1, 1)))))
    if best is None or r < best[0]: best = (r, s, R, t)
r, s, R, t = best; np.save(b + '_reg.npy', np.concatenate([[s], R.ravel(), t])); print('best: 1 unit = %.2f mm' % (1/s))
