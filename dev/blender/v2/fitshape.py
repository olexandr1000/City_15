# fit the mons, the lower belly and the outer labia's front to the upright five-scan mean, row by row across from the top of the cleft, with a
# penalty wherever the side profile's slope grows going up (a shelf under the mons). Nelder-Mead over seven settings in plausible bounds;
# each trial maps the legs-together field (abd 0) with fieldh.js. Log in out/fitshape.log. usage (from dev/blender/v2): python3 fitshape.py
import numpy as np, subprocess, json, os
A = np.load('scans/scanmean_up5.npy'); mean, sd = A
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; sm = ((mean + mean[:, ::-1])/2)[:, 11:]; ssd = ((sd + sd[:, ::-1])/2)[:, 11:]
names = ['monsDy', 'monsDz', 'monsRzD', 'monsK0', 'majFront', 'padEndB', 'bellyDy']
x0 = np.array([-6, -4, 1.3, .3, .5, 30, -18]); step = np.array([3, 4, .2, .1, .2, 6, 4])
lo = np.array([-12, -12, 1, .15, 0, 16, -26]); hi = np.array([4, 8, 1.8, .6, .9, 44, -6])
base = {'abd': 0, 'padToCrease': 1, 'add': {'c': [45, 18, 22], 'r': [26, 26, 34], 'k': 24}}
log = open('out/fitshape.log', 'a'); cache = {}
W = 1/np.maximum(ssd, 1.5)**2; m = np.ones_like(W, bool); m[:, 0] = False; m[:, 8:] = False; m[0] = False
def score(x):
    x = np.clip(x, lo, hi); key = tuple(np.round(x, 3))
    if key in cache: return cache[key]
    P = dict(base); P.update({n: float(v) for n, v in zip(names, x)}); T = 'out/f2_%d.bin' % os.getpid()
    subprocess.run(['node', 'fieldh.js', T, json.dumps(P), '0', '75', '0', '120', '1'], capture_output=True)
    F = np.fromfile(T, np.float32).reshape(121, 76)
    hc = 45
    for z in range(85, 25, -1):
        d = lambda zz: F[zz, 6] - F[zz, 0]
        if d(z) > 1.2 and d(z - 1) > 1.2 and d(z - 2) > 1.2: hc = z; break
    h0 = hc + 3; f0 = F[h0 + 2, 0] - 1
    D = np.array([[F[h0 + d, x] - f0 - sm[i, k] for k, x in enumerate(range(0, 56, 5))] for i, d in enumerate(rows)])
    rms = float(np.sqrt(np.nansum((W*D**2)[m])/np.sum(W[m])))
    # the bench: wherever the side profile's slope grows going up, from the top of the cleft to 45 mm above it
    pen = 0
    for xb_ in (5, 15, 25, 35):
        zz = np.arange(hc, min(hc + 46, 119), 2); sl = np.diff(F[zz, xb_])/2; pen += np.sum(np.maximum(0, np.diff(sl)))
    pen = float(pen); tot = rms + 4*pen/4
    print(json.dumps({'x': [round(float(v), 3) for v in x], 'tot': round(tot, 3), 'rms': round(rms, 3), 'bench': round(float(pen)/4, 3), 'hc': hc}), file=log, flush=True)
    cache[key] = tot; return tot
def nm(f, x0, step, iters=80):
    n = len(x0); S = [x0] + [x0 + step*np.eye(n)[i] for i in range(n)]; V = [f(s) for s in S]
    for it in range(iters):
        o = np.argsort(V); S = [S[i] for i in o]; V = [V[i] for i in o]
        c = np.mean(S[:-1], 0); xr = c + (c - S[-1]); vr = f(xr)
        if vr < V[0]:
            xe = c + 2*(c - S[-1]); ve = f(xe)
            if ve < vr: S[-1], V[-1] = xe, ve
            else: S[-1], V[-1] = xr, vr
        elif vr < V[-2]: S[-1], V[-1] = xr, vr
        else:
            xc = c + .5*(S[-1] - c); vc = f(xc)
            if vc < V[-1]: S[-1], V[-1] = xc, vc
            else: S = [S[0]] + [S[0] + .5*(s - S[0]) for s in S[1:]]; V = [V[0]] + [f(s) for s in S[1:]]
        print('iter', it, 'best', round(V[0], 3), np.round(np.clip(S[0], lo, hi), 3).tolist(), file=log, flush=True)
    return S[0], V[0]
xb, vb = nm(score, x0, step)
print('DONE', dict(zip(names, np.round(np.clip(xb, lo, hi), 3).tolist())), vb, file=log, flush=True)
