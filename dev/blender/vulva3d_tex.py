# Tileable detail maps for the skin shader (one RGBA PNG, 1024 px, read at 10 mm a tile):
#  R  pores: wells about 0.3 mm apart (a few hundred to the square centimetre on genital skin), softened
#  G  the skin's furrow network: fine lines crossing in a rhombic mesh (the "skin lines" seen under a lens), with a slight direction
#  B  mucosa: smooth, with fine papillary bumps and soft folds
#  A  pigment and blood mottle, read at a much larger scale by the shader
# All built in the frequency domain or with periodic distances, so they tile without seams.
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image
N = 1024; rng = np.random.default_rng(15)
def band(lo, hi, aniso=(1, 1), seed=0):
    r = np.random.default_rng(seed); f = np.fft.fftfreq(N)*N; FX, FY = np.meshgrid(f, f); k = np.sqrt((FX*aniso[0])**2 + (FY*aniso[1])**2)
    F = np.fft.fft2(r.normal(size=(N, N)))*np.exp(-((np.log(k + 1e-6) - np.log((lo + hi)/2))/(np.log(hi/lo) + 1e-6))**2*2); x = np.real(np.fft.ifft2(F)); return (x - x.mean())/x.std()
def norm01(x): return (x - x.min())/(x.max() - x.min())
# pores: periodic Voronoi wells, jittered sizes
npts = int(10*10/(.3*.3)*.9); P = rng.uniform(0, N, (npts, 2)); kd = cKDTree(P, boxsize=N); g = np.stack(np.meshgrid(np.arange(N), np.arange(N), indexing="ij"), -1).reshape(-1, 2) + .5
d, i = kd.query(g, k=1); sz = rng.uniform(.6, 1.4, npts)[i]; pore = np.exp(-(d/(2.6*sz))**2).reshape(N, N).T
pores = 1 - pore*.85 + .08*band(40, 120, seed=1)
# furrows: two families of fine lines crossing (about 0.4-0.8 mm cells), plus finer noise
lines = np.zeros((N, N)); yy, xx = np.mgrid[0:N, 0:N]
for ang, per, seed in ((.55, 34, 2), (-.62, 38, 3), (1.55, 52, 4)):
    warp = band(3, 12, seed=seed)*14 + band(12, 40, seed=seed + 10)*3
    # project onto the line normal; periods chosen to divide the tile so the pattern wraps
    kx, ky = np.round(np.cos(ang)*N/per), np.round(np.sin(ang)*N/per); ph = 2*np.pi*(kx*xx + ky*yy)/N + warp*.25
    lines += np.exp(-((1 - np.cos(ph))/.08))
furrow = 1 - norm01(lines)*.9 + .05*band(60, 200, seed=5)
# mucosa: soft folds and fine papillae
muc = .6*band(4, 14, aniso=(1, 2.5), seed=6) + .35*band(30, 90, seed=7) + .2*band(90, 220, seed=8)
mott = .7*band(1.5, 5, seed=9) + .3*band(5, 14, seed=10)
img = np.stack([norm01(pores), norm01(furrow), norm01(muc), norm01(mott)], -1)
# written as WebP (high quality, about 0.6 MB) and as base64 text beside it: the artifact host serves text files only
import sys, os, io, base64; OUTD = sys.argv[1] if len(sys.argv) > 1 else "."; os.makedirs(OUTD, exist_ok=True); buf = io.BytesIO(); Image.fromarray(np.round(img*255).astype(np.uint8), "RGBA").save(buf, "WEBP", quality=92, alpha_quality=92, method=6)
open(os.path.join(OUTD, "detail.webp"), "wb").write(buf.getvalue()); open(os.path.join(OUTD, "detail.txt"), "w").write(base64.b64encode(buf.getvalue()).decode())
print("ok")
