import bpy, numpy as np, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
pre, out = a[0], a[1]; x0, x1, z0, z1, st = [float(v) for v in a[2:7]] if len(a) >= 7 else (-45, 45, -40, 80, .5)
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3)
T = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(map(int, t)) for t in I])
xs = np.arange(x0, x1 + 1e-9, st); zs = np.arange(z0, z1 + 1e-9, st); H = np.full((len(zs), len(xs)), np.nan, np.float32)
for j, z in enumerate(zs):
    for i, x in enumerate(xs):
        loc, n, k, d = T.ray_cast(Vector((x, 160, z)), Vector((0, -1, 0)), 300)
        if loc is not None: H[j, i] = loc[1]
H.tofile(out); print('grid', len(xs), len(zs))
