# a binary STL to the pos/idx files the renderer reads (vertices merged), with its size and extent
import numpy as np, sys
src, out = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read(); n = int(np.frombuffer(b[80:84], np.uint32)[0])
rec = np.frombuffer(b[84:84 + 50*n], dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]))
V = rec['v'].reshape(-1, 3).astype(np.float64)
key = np.round(V*1000).astype(np.int64); u, inv = np.unique(key, axis=0, return_inverse=True)
P = u/1000.0; I = inv.reshape(-1, 3)
I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
P.astype(np.float32).tofile(out + '_pos.bin'); I.astype(np.uint32).tofile(out + '_idx.bin')
e = np.linalg.norm(P[I[:, 1]] - P[I[:, 0]], axis=1)
print(src, 'triangles', n, 'vertices', len(P), 'extent min', np.round(P.min(0), 1), 'max', np.round(P.max(0), 1), 'median edge %.2f' % np.median(e))
