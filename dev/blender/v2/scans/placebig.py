# put a scaled-down lower-body or torso scan into the model's frame at true scale, through the vulva patch fitted into it:
# the patch's fit (simreg.py: big = s R patch + t, saved as <big>_reg.npy) and the patch's own move into the model frame (the rigid
# transform from the raw patch to its upright, aligned copy made by tilt.py / scanfit.py, recovered here from the two point sets).
# usage: python3 -I placebig.py <big scan prefix> <raw vulva patch prefix> <upright patch prefix> <out prefix>
import numpy as np, sys
big, raw, up, out = sys.argv[1:5]
B = np.fromfile(big + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(big + '_idx.bin', np.uint32)
r = np.load(big + '_reg.npy'); s, R, t = r[0], r[1:10].reshape(3, 3), r[10:]
A = np.fromfile(raw + '_pos.bin', np.float32).reshape(-1, 3).astype(float); W = np.fromfile(up + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
assert len(A) == len(W), 'the upright patch must be the raw patch moved (same points in the same order)'
ma, mw = A.mean(0), W.mean(0); U, D, Vt = np.linalg.svd((W - mw).T @ (A - ma)); S = np.eye(3)
if np.linalg.det(U)*np.linalg.det(Vt) < 0: S[2, 2] = -1
Ru = U @ S @ Vt; tu = mw - Ru @ ma; print('patch move: max error %.4f mm' % np.abs(A @ Ru.T + tu - W).max())
M = (((B - t) @ R)/s) @ Ru.T + tu
M.astype(np.float32).tofile(out + '_pos.bin'); I.tofile(out + '_idx.bin')
print('%.2f mm per unit; extent x %.0f..%.0f, front %.0f..%.0f, up %.0f..%.0f' % (1/s, *[v for k in range(3) for v in (M[:, k].min(), M[:, k].max())]))
