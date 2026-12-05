# turn a vulva patch upright about the top of its cleft: its up axis tipped back by the given angle (from fitting it into the same
# woman's lower-body or full-body scan, which is taken as upright)
import numpy as np, sys, shutil
src, out, top, yc, ang = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), np.radians(float(sys.argv[5]))
P = np.fromfile(src + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
m = (np.abs(P[:, 0] - top) < 1.2) & (np.abs(P[:, 1] - yc) < 1.2); c = np.array([top, yc, P[m, 2].max()])
cs, sn = np.cos(ang), np.sin(ang); R = np.array([[cs, 0, sn], [0, 1, 0], [-sn, 0, cs]])
((P - c) @ R.T + c).astype(np.float32).tofile(out + '_pos.bin'); shutil.copy(src + '_idx.bin', out + '_idx.bin')
