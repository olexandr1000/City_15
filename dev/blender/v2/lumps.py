# roughness in a box: of the rest mesh's shape (umbrella along the normal), and of the movement (umbrella of the displacement)
import numpy as np, sys
from scipy.sparse import coo_matrix
a, b = sys.argv[1], sys.argv[2]; box = [float(v) for v in sys.argv[3].split(',')]
P = np.fromfile(a+'_pos.bin',np.float32).reshape(-1,3).astype(float); Q = np.fromfile(b+'_pos.bin',np.float32).reshape(-1,3).astype(float); F = np.fromfile(a+'_idx.bin',np.uint32).reshape(-1,3).astype(np.int64)
E = np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0)
A = coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(P),len(P))).tocsr(); deg = np.maximum(np.asarray(A.sum(1)).ravel(),1)
def vn(X):
    fn = np.cross(X[F[:,1]]-X[F[:,0]], X[F[:,2]]-X[F[:,0]]); n = np.zeros_like(X)
    for k in range(3): np.add.at(n, F[:,k], fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
sel = (P[:,0]>box[0])&(P[:,0]<box[1])&(P[:,1]>box[2])&(P[:,1]<box[3])&(P[:,2]>box[4])&(P[:,2]<box[5])
for name, X in (('rest', P), ('moved', Q)):
    L = (A@X)/deg[:,None] - X; r = np.abs((L*vn(X)).sum(1))[sel]; print(name, 'shape roughness: median %.3f  90%% %.3f  max %.2f mm' % (np.median(r), np.percentile(r,90), r.max()))
U = Q - P; LU = (A@U)/deg[:,None] - U; ru = np.linalg.norm(LU,axis=1)[sel]; print('movement roughness: median %.3f  90%% %.3f  max %.2f mm' % (np.median(ru), np.percentile(ru,90), ru.max()), ' vertices', sel.sum())
iss = np.load(a+'_isstrip.npy'); print('strip share', iss[sel].mean().round(2))
