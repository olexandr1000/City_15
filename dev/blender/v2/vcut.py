# keep the triangles on one side of a plane (x <= x0), colour by part, for cutaway renders
import numpy as np, sys
pre, out, x0 = sys.argv[1], sys.argv[2], float(sys.argv[3])
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3); part = np.fromfile(pre + '_part.bin', np.uint8)
import os
if os.environ.get('WALL'):
    wall = np.fromfile(pre + '_wall.bin', np.uint8); keep = (wall[I] == 1).all(1) | ((part[I] == 2).all(1) & False)
else: keep = (P[I][:, :, 0] <= x0).all(1)
I = I[keep]
C = np.array([(.78, .55, .47), (.85, .45, .45), (.45, .6, .9), (.9, .6, .6), (.7, .5, .8)], np.float32)[part]
P.tofile(out + '_pos.bin'); I.astype(np.uint32).tofile(out + '_idx.bin'); C.tofile(out + '_col.bin'); print('kept', len(I))
