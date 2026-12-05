# horizontal sections of meshes (model frame, mm) at heights below the top of the cleft: whole width, one thigh's width and depth,
# front, back, and the gap between the thighs; also a picture of the sections overlaid.
# usage: python3 -I sections.py <prefix>:<top of cleft z> ... [--png out.png]
import numpy as np, sys
def load(pre):
    P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3).astype(float); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3).astype(np.int64); return P, I
def slice_pts(P, I, z):
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; out = []
    for u, v in ((a, b), (b, c), (c, a)):
        du, dv = u[:, 2] - z, v[:, 2] - z; m = du*dv < 0; t = du[m]/(du[m] - dv[m]); out.append(u[m] + (v[m] - u[m])*t[:, None])
    return np.concatenate(out)
args = [a for a in sys.argv[1:] if not a.startswith('--') and not a.endswith('.png')]; png = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
items = [(a.rsplit(':', 1)[0], float(a.rsplit(':', 1)[1])) for a in args]
for pre, h0 in items:
    P, I = load(pre); print(pre, 'top of the cleft z', h0)
    for d in (-30, -45, -60, -80, -100, -130, -160, -200, -250):
        z = h0 + d
        if z < P[:, 2].min() + 2: continue
        Q = slice_pts(P, I, z)
        if len(Q) < 20: continue
        R = Q[Q[:, 0] > 0]; L = Q[Q[:, 0] < 0]
        f, bk = R[:, 1].max(), R[:, 1].min(); med = R[R[:, 1] > bk + .25*(f - bk), 0].min(); medL = -L[L[:, 1] > bk + .25*(f - bk), 0].max() if len(L) else med
        print('  %+5d  width %5.0f  thigh: out %5.0f in %5.1f front %5.0f back %5.0f width %4.0f depth %4.0f  gap %5.1f' % (d, np.ptp(Q[:, 0]), R[:, 0].max(), med, f, bk, R[:, 0].max() - med, f - bk, med + medL))
if png:
    from PIL import Image, ImageDraw
    cols = [(70, 110, 220), (40, 160, 70), (210, 60, 50), (150, 80, 160)]; hs = [-20, -45, -70, -100, -130, -160, -200]
    img = Image.new('RGB', (300*len(hs), 330), 'white'); d = ImageDraw.Draw(img)
    for k, hgt in enumerate(hs):
        ox, oy = k*300 + 150, 140
        for (pre, h0), col in zip(items, cols):
            P, I = load(pre); Q = slice_pts(P, I, h0 + hgt)
            for x, y in Q[:, :2]: d.point((ox + x*.75, oy - (y - 20)*.75), fill=col)
        d.text((k*300 + 8, 312), '%+d mm' % hgt, fill='black')
    img.save(png)
