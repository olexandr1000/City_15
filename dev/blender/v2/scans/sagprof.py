# midline side profiles (within 3 mm of the midline: the front-most and back-most skin at each height, and from below the lowest point
# at each depth) of a scaled lower-body scan and of the model, lined up at the top of the cleft; drawn as a picture
import numpy as np, sys
from PIL import Image, ImageDraw
def load(pre, scale=1.0, frame='scan', mid=0.0):
    P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float)
    if frame == 'scan': P = np.stack([P[:, 1] - mid, P[:, 2], P[:, 0]], 1)*scale   # -> across, front, up
    return P
def profile(P, w=3):
    m = np.abs(P[:, 0]) < w; Q = P[m]; zs = np.arange(Q[:, 2].min(), Q[:, 2].max(), 1.0); fr, bk = [], []
    for z in zs:
        k = np.abs(Q[:, 2] - z) < .7
        fr.append(Q[k, 1].max() if k.any() else np.nan); bk.append(Q[k, 1].min() if k.any() else np.nan)
    return zs, np.array(fr), np.array(bk)
out = sys.argv[1]; items = sys.argv[2:]; curves = []
for it in items:
    pre, scale, frame, mid, top, col = it.split(':'); P = load(pre, float(scale), frame, float(mid))
    zs, fr, bk = profile(P); t = float(top)*float(scale) if frame == 'scan' else float(top)
    i = np.nanargmin(np.abs(zs - t)); f0 = fr[i]; curves.append((zs - t, fr - f0, bk - f0, col, pre.split('/')[-1]))
W, H, sc = 700, 900, 2.2; img = Image.new('RGB', (W, H), (250, 250, 248)); d = ImageDraw.Draw(img); ox, oy = 470, 380
for g in range(-300, 301, 50):
    d.line([(ox + g*sc, 0), (ox + g*sc, H)], fill=(225, 225, 225)); d.line([(0, oy - g*sc), (W, oy - g*sc)], fill=(225, 225, 225))
d.line([(ox, 0), (ox, H)], fill=(190, 190, 190)); d.line([(0, oy), (W, oy)], fill=(190, 190, 190))
for zs, fr, bk, col, nm in curves:
    c = tuple(int(col[i:i + 2], 16) for i in (0, 2, 4))
    for arr in (fr, bk):
        pts = [(ox + y*sc, oy - z*sc) for z, y in zip(zs, arr) if not np.isnan(y)]
        for a, b in zip(pts[:-1], pts[1:]):
            if abs(a[0] - b[0]) < 12 and abs(a[1] - b[1]) < 12: d.line([a, b], fill=c, width=2)
d.text((10, 10), 'midline side profiles, lined up at the top of the cleft (grid 50 mm); front to the right', fill=(0, 0, 0))
for i, (zs, fr, bk, col, nm) in enumerate(curves): d.text((10, 30 + 16*i), nm, fill=tuple(int(col[j:j + 2], 16) for j in (0, 2, 4)))
img.save(out)
