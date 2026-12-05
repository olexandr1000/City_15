# map of a mesh's bend (umbrella Laplacian along the normal over the squared edge length) in a front window, binned by x and z
import numpy as np, sys
from scipy.sparse import coo_matrix
p = sys.argv[1]; x0, x1, z0, z1, ymin = [float(v) for v in (sys.argv[2] if len(sys.argv) > 2 else '-40,0,30,70,20').split(',')]
V = np.fromfile(p+'_pos.bin', np.float32).reshape(-1,3).astype(float); F = np.fromfile(p+'_idx.bin', np.uint32).reshape(-1,3).astype(np.int64)
E = np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0)
A = coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(V),len(V))).tocsr(); deg = np.asarray(A.sum(1)).ravel()
L = (A@V)/np.maximum(deg,1)[:,None] - V
fn = np.cross(V[F[:,1]]-V[F[:,0]], V[F[:,2]]-V[F[:,0]]); vn = np.zeros_like(V)
for k in range(3): np.add.at(vn, F[:,k], fn)
vn /= np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12)
el = np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1); ml = np.zeros(len(V)); np.add.at(ml, E[:,0], el); np.add.at(ml, E[:,1], el); ml /= np.maximum(deg,1)
k = (L*vn).sum(1)/np.maximum(ml,1e-6)**2*4     # about the mean curvature times two (1/mm)
sel = (V[:,0]>=x0)&(V[:,0]<=x1)&(V[:,2]>=z0)&(V[:,2]<=z1)&(V[:,1]>ymin)
xs = np.arange(x0, x1+.1, 2.5); zs = np.arange(z1, z0-.1, -2)
print('z\\x  ' + ''.join('%5.0f' % x for x in xs))
for z in zs:
    row = []
    for x in xs:
        m = sel & (np.abs(V[:,0]-x)<1.25) & (np.abs(V[:,2]-z)<1)
        row.append('%5.0f' % (100*np.median(k[m])) if m.sum() >= 2 else '    .')
    print('%-5.0f' % z + ''.join(row))
