import numpy as np, json, sys
from skimage.measure import marching_cubes
pre = sys.argv[1]; m = json.load(open(pre + '_grid.json')); g = np.fromfile(pre + '_grid.bin', np.float32).reshape(m['nx'], m['ny'], m['nz'])
v, f, _, _ = marching_cubes(g, 0, spacing=(m['S'],)*3); v += np.array([m['x0'], m['y0'], m['z0']])
v.astype(np.float32).tofile(pre + '_pos.bin'); f.astype(np.uint32).tofile(pre + '_idx.bin'); print(len(v), len(f))
