# sections of a mesh: front profile y(z) on sagittal planes x = const, and front contour y(x) on horizontal planes z = const
import numpy as np, sys
p = sys.argv[1]
V = np.fromfile(p+'_pos.bin', np.float32).reshape(-1,3).astype(float); F = np.fromfile(p+'_idx.bin', np.uint32).reshape(-1,3).astype(int)
def cut(axis, val):
    d = V[:, axis] - val; s = np.sign(d[F]); m = ~((s[:,0]==s[:,1])&(s[:,1]==s[:,2])); pts = []
    for t in F[m]:
        q = []
        for a, b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            if (d[a] > 0) != (d[b] > 0): w = d[a]/(d[a]-d[b]); q.append(V[a] + w*(V[b]-V[a]))
        pts += q
    return np.array(pts)
mode = sys.argv[2]
if mode == 'sag':
    for x in [float(v) for v in sys.argv[3].split(',')]:
        P = cut(0, x); out = []
        for z in range(-20, 171, 10):
            k = np.abs(P[:,2]-z) < 1.5
            out.append('%d:%s' % (z, '%.0f' % P[k,1].max() if k.any() else '-'))
        print('x=%g' % x, ' '.join(out))
else:
    for z in [float(v) for v in sys.argv[3].split(',')]:
        P = cut(2, z); out = []
        for x in range(-90, 91, 10):
            k = np.abs(P[:,0]-x) < 1.5
            out.append('%s' % ('%.0f' % P[k,1].max() if k.any() else '-'))
        print('z=%g' % z, ' '.join('%4s' % o for o in out))
