# roughness beside the outer labia (where the inner thigh meets the labium's side): points whose normal differs from a neighbour's by over 25 / 45 degrees
# usage: python3 jrough.py <mesh prefix> ...
import numpy as np, sys
for pre in sys.argv[1:]:
    P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64)
    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); vn = np.zeros_like(P)
    for k in range(3): np.add.at(vn, I[:, k], fn)
    vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); nd = (vn[E[:, 0]]*vn[E[:, 1]]).sum(1)
    mind = np.ones(len(P)); np.minimum.at(mind, E[:, 0], nd); np.minimum.at(mind, E[:, 1], nd)
    m = (np.abs(P[:, 0]) > 26) & (np.abs(P[:, 0]) < 48) & (P[:, 1] > 25) & (P[:, 1] < 55) & (P[:, 2] > 5) & (P[:, 2] < 45)
    print(pre, 'junction verts', m.sum(), 'with a neighbour normal off by >25deg', int((m & (mind < .9)).sum()), '>45deg', int((m & (mind < .7)).sum()))
