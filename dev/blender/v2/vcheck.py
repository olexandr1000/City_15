import numpy as np, sys
from scipy.spatial import cKDTree
pre = sys.argv[1]; P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(np.float64); part = np.fromfile(pre + '_part.bin', np.uint8)
nm = {1: 'clit', 2: 'urethra', 3: 'vagina', 4: 'anus'}
for a, b in ((2, 3), (3, 4), (2, 4), (1, 2)):
    A, B = P[part == a], P[part == b]; d, j = cKDTree(B).query(A); k = np.argmin(d)
    print(f'{nm[a]:8s} to {nm[b]:8s} min {d.min():5.1f} mm at {np.round(A[k], 1)}; share under 5 mm {np.mean(d < 5):.3f}')
S = P[part == 0]; T = cKDTree(S)
for a in (2, 3, 4):
    A = P[part == a]; d, _ = T.query(A); far = d > 3
    print(f'{nm[a]:8s} extent y {A[:,1].min():6.1f}..{A[:,1].max():6.1f} z {A[:,2].min():6.1f}..{A[:,2].max():6.1f}; deepest from skin {d.max():5.1f} mm')
