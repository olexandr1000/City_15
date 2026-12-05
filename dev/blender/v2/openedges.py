import numpy as np, sys
p = sys.argv[1]
V = np.fromfile(p+'_pos.bin', np.float32).reshape(-1,3); F = np.fromfile(p+'_idx.bin', np.uint32).reshape(-1,3).astype(np.int64)
dbg = np.fromfile(p+'_dbg.bin', np.float32).reshape(len(V), -1) if len(sys.argv)<3 else None
E = np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1)
u, c = np.unique(E, axis=0, return_counts=True)
o = u[c==1]; nm = u[c>2]
print('open', len(o), 'nonmanifold', len(nm))
m = V[o].mean(1)
from scipy.cluster.vq import kmeans2
if len(o):
    # cluster by rounding
    key = np.round(m/6).astype(int)
    ks, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True)
    for k, n in sorted(zip(map(tuple, ks), cnt), key=lambda t: -t[1])[:12]: print(np.array(k)*6, n)
    np.save(p+'_open.npy', o)
