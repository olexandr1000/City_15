import numpy as np, sys
from scipy.sparse import coo_matrix
a, b = sys.argv[1], sys.argv[2]
P = np.fromfile(a + '_pos.bin', np.float32).reshape(-1, 3).astype(float); Q = np.fromfile(b + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(a + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
E = np.unique(np.sort(np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1), axis=0)
A = coo_matrix((np.ones(2*len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(P), len(P))).tocsr(); deg = np.asarray(A.sum(1)).ravel()
U = Q - P; L = U - (A @ U)/np.maximum(deg, 1)[:, None]; r = np.linalg.norm(L, axis=1)
print('movement roughness: >0.3 mm', (r > .3).sum(), ' >1 mm', (r > 1).sum(), ' max %.1f' % r.max())
# flipped faces relative to the rest mesh
n0 = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); n1 = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]])
fl = ((n0*n1).sum(1) < 0); print('faces turned over', fl.sum())
c = P[I[fl]].mean(1)
from collections import Counter
k = Counter(map(tuple, np.round(c/25).astype(int)*25)); print(k.most_common(15))
