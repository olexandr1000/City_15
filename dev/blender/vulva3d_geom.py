# One adult woman's vulva as a true 3D solid, from her own parameters in the City 15 simulation (vulvaGenes, look, body fat, births,
# arousal and fluids), in millimetres. Every structure is a solid defined by a signed distance (negative inside): the pelvis and outer
# labia as a body surface; the inner labia as thick curved flaps that rise from the vestibule floor, lean out and ruffle at the edge;
# the hood as a fold wrapped over the clitoral shaft whose free edge overhangs the glans; the glans, frenulum, urethral papilla and
# hymenal remnants; the vaginal opening as a real canal (closed to a slit at rest, a little open when aroused, with rugae), the urethral
# slit and the fossa navicularis cut in. Parts are joined by smooth unions so the creases where tissues meet form as fillets, and the
# whole is meshed with marching cubes into one closed surface that can be seen from any side. Fluids (her own lubrication, the thicker
# white "cream", a mucus strand) are built the same way on the surface, with the properties the simulation gives each kind. Adults only.
# Anatomy and arousal changes: Lloyd et al. 2005 and Kreklau et al. 2018 (measurements); Masters and Johnson (in arousal the inner labia
# swell to two or three times their thickness and deepen in colour, the glans swells, the hood draws back, the outer labia flatten and
# part, the introitus opens a little, and the vaginal walls lubricate by transudation within seconds).
import numpy as np, json, sys, time
from scipy.spatial import cKDTree
from scipy import sparse
from skimage.measure import marching_cubes
T0 = time.time()
P = json.load(open(sys.argv[1])); OUT = sys.argv[2]; STATE = sys.argv[3] if len(sys.argv) > 3 else "rest"; VOX = float(sys.argv[4]) if len(sys.argv) > 4 else .3
assert P["age"] >= 18
V = P["v"]; sg = V["sg"]; rng = np.random.default_rng(V.get("mseed", 1))
ar = .85 if STATE == "aroused" else float(P.get("fs", {}).get("ar", 0))
def ss(e0, e1, x): t = np.clip((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t)
def smin(a, b, k): h = np.clip(.5 + .5*(b - a)/k, 0, 1); return b*(1 - h) + a*h - k*h*(1 - h)
def smax(a, b, k): return -smin(-a, -b, k)

# ---- her measurements (mm) ----
fatF = float(np.clip(.6 + (P["fat"] - 15)/25, .5, 1.4)); cl = V["cleftL"]
yA = 40.; Lh = (10 + 12*V["hood"]*V["hoodL"])*cl; yG = yA - 6 - Lh; rG = (2.5*V["glans"]*1.15 + .8)*(1 + .3*ar)
yU = yG - 26*cl; yI = yU - 13*cl; yF = yI - 11*cl; yP = yF - 4; yAn = yF - V["per"]*10
lmW = (5 + V["lm"]*31)*V["wid"]/19*10*1.25*(1 + .15*ar); thick = 1.05*V["thick"]*(1 + .9*ar)
majA = 13.5*V["majF"]*{"full": 1.25, "flat": .72, "avg": 1, "long": .95}[V["majSh"]]*max(.8, fatF)*(1 - .2*ar)
gap = V["gap"]; gapT = 1.4 if V["gapSh"] == "top" else .7 if V["gapSh"] == "bottom" else 1
xf = 41 + 5*fatF; wM = 11*(.8 + .25*fatF)
ax0, ay0 = .9 + 1.9*ar, 5.4 + 1.4*ar                     # the introitus: a slit at rest, a little open when aroused
print(f"state {STATE} ar {ar:.2f}  glans r {rG:.1f}  inner lip {lmW:.1f}  half-thick {thick:.2f}  outer lip {majA:.1f}  perineum {V['per']*10:.0f} mm")

# ---- the body surface: pelvis in the examination position, mons, outer labia, the cleft and its floor, perineum, anus ----
def sep(y):
    env = np.clip(np.sin(np.pi*np.clip((y - (yP - 12))/((yA + 12) - (yP - 12)), 0, 1)), 0, 1)**.6
    return (1.8 + gap*5.5 + 1.5*ar)*(1 + (gapT - 1)*np.clip((y - (yA + yP)/2)/((yA - yP)/2), -1, 1))*env + .7, env
def base0(x, y):
    ax = np.abs(x)
    z0 = -((y + 10)/130)**2*12 + np.clip((ax - xf)/30, 0, None)**2*20 - 2.2*np.exp(-((ax - xf)/4.5)**2)*ss(yAn - 10, yP, y)
    z0 = z0 + 11*ss(yP - 2, yP - 40, y)**1.2*np.clip(ax/35, 0, 1.6)**2
    return z0 + 15*V["monsHi"]*fatF*np.exp(-((y - 68)/34)**2)*np.exp(-(x/52)**2)
def floorF(x, y): return base0(x, y) - (.9 + 3.6*ss(yA + 2, yA - 16, y)) - 2*np.exp(-((y - yI)/12)**2)
def Hb(x, y):
    z0 = base0(x, y); sp, env = sep(y); maj = np.zeros_like(x)
    for s, asy in ((-1, 1 - V["majAsym"]), (1, 1 + V["majAsym"])):
        xc = s*(sp + wM); u = (x - xc)/wM
        inner = np.where(s*(x - xc) < 0, np.clip(1 - (u*1.35)**2, 0, None)**1.2, np.clip(1 - u**2, 0, None)**1.4)
        maj = np.maximum(maj, majA*asy*inner*env)
    z = z0 + maj
    cE = ss(yP - 4, yP + 4, y)*ss(yA + 6, yA - 4, y); tr = np.exp(-(x/(sp + 1.2))**2)*cE
    z = z*(1 - tr) + floorF(x, y)*tr
    # the raphe down the perineum; the anus: a pucker of soft radial folds
    z = z + .35*V["raphe"]*np.exp(-(x/.9)**2)*ss(yAn + 5, yAn + 9, y)*ss(yP, yP - 4, y)
    dA = np.sqrt(x**2 + (y - yAn)**2); aA = np.arctan2(y - yAn, x); fold = np.cos(aA*11 + 1.3 + .6*np.sin(aA*3 + sg[3]*6))
    z = z - 3.5*np.exp(-(dA/5.5)**2) + .3*fold*np.exp(-((dA - 4.2)/2.8)**2)*np.clip(dA/1.5, 0, 1) - 2.2*np.exp(-(dA/1.1)**2)
    # a soft, irregular relief: skin is never a perfect surface
    rel = np.zeros_like(x)
    for i in range(10):
        th = REL[i, 0]; f = REL[i, 1]; rel += np.sin((x*np.cos(th) + y*np.sin(th))*f + REL[i, 2])/10
    return z + .07*rel*(1 - tr)
REL = np.stack([rng.uniform(0, np.pi, 10), rng.uniform(.25, .9, 10), rng.uniform(0, 6.3, 10)], 1)
def bodySDF(x, y, z):
    e = .05; h = Hb(x, y); hx = (Hb(x + e, y) - Hb(x - e, y))/(2*e); hy = (Hb(x, y + e) - Hb(x, y - e))/(2*e)
    return (z - h)/np.sqrt(1 + hx*hx + hy*hy)

# ---- the soft parts as clouds of spheres (centre, radius, part, along, across) ----
pts, rad, part, pa, pw = [], [], [], [], []
def add(p, r, k, a, w): pts.append(p.reshape(-1, 3)); rad.append(np.broadcast_to(r, p.shape[:-1]).ravel()); part.append(np.full(p.shape[:-1], k).ravel()); pa.append(np.broadcast_to(a, p.shape[:-1]).ravel()); pw.append(np.broadcast_to(w, p.shape[:-1]).ravel())
# the inner labia: from under the hood to the fourchette; each a flap that rises from the floor, leans out and curls a little as it goes,
# drooping under its own weight if long, thinner toward a rounded free edge that ruffles
pk = {"top": .32, "bottom": .68, "even": .5}[V["flare"]]
yT, yB = yG + 2.5, yF + 3
for s, k0 in ((-1, 0), (1, 1)):
    nt = 320; t = np.linspace(0, 1, nt); y = yT - t*(yT - yB)
    uu = np.where(t < pk, t/(2*pk), .5 + (t - pk)/(2*(1 - pk))); lenv = np.clip(np.sin(np.pi*uu), 0, 1)**.75
    a = 1 + s*V["asym"]*.6; ruf = V["ruf"]*(.65 + sg[8 + k0]*.7)
    wob = ruf*.18*np.sin(t*np.pi*(4 + ruf*8) + s*1.3 + V["asym"]*5) + .06*np.sin(t*47.3 + sg[4 + k0]*40)*np.sin(t*19.7 + sg[6 + k0]*30)
    W = np.maximum(lmW*a*lenv*(1 + wob), .6) + .9*np.clip(1 - t/.12, 0, 1)
    sp, _ = sep(y)
    xb = s*(2.0 + 1.6*lenv + .6*np.sin(t*np.pi*3 + sg[10 + k0]*6)*ruf + sp*.22)
    zb = floorF(xb, y) + .2
    nw = int(np.ceil(W.max()/.16)) + 1; w = np.linspace(0, 1, nw)[None, :]
    alpha = (.22 + .55*w)*(1 + .35*ar)*(.8 + .4*lenv[:, None]); beta = -(.08 + W[:, None]/45)*w
    D = np.stack([s*np.sin(alpha), beta + 0*w, np.cos(alpha)], -1); D /= np.linalg.norm(D, axis=-1, keepdims=True)
    step = (W[:, None]/(nw - 1))[..., None]*D
    Pp = np.stack([np.broadcast_to(xb[:, None], (nt, nw)), np.broadcast_to(y[:, None], (nt, nw)), np.broadcast_to(zb[:, None], (nt, nw))], -1) + np.cumsum(step, 1) - step
    nl = np.stack([s*np.cos(alpha), 0*alpha, -np.sin(alpha)], -1)
    Pp = Pp + nl*(ruf*.95*np.sin(t[:, None]*np.pi*(4 + ruf*8) + s*1.3)*w**2*lenv[:, None])[..., None]
    r = thick*(1 - .48*w)*(.6 + .4*lenv[:, None]) + .3
    add(Pp, r, 1 if s < 0 else 2, np.broadcast_to(t[:, None], (nt, nw)), np.broadcast_to(w, (nt, nw)))
# the clitoral shaft under the hood, and the hood: a fold of skin round it, whose lower edge overhangs the glans (drawn back when aroused);
# a double hood has a second, looser fold outside the first
zG = floorF(0, yG) + .9 + rG*.8
A0 = np.array([0, yA + 1, float(floorF(np.array(0.), np.array(yA + 1.))) + .9]); A1 = np.array([0, yG + rG*(.25 + .7*ar), zG + .25])
tt = np.linspace(0, 1, 160)[:, None]; ax_ = A0 + (A1 - A0)*tt
Rc = 1.5 + rG*.75*tt
# the core tapers toward its end, so the hood narrows into the fold over the glans instead of stopping square
Rk = Rc[:, 0]*(1 - .6*ss(.62, 1, tt[:, 0]))
for xo in np.linspace(-1, 1, 7):
    add(ax_ + np.stack([xo*Rk*.95, 0*Rk, -np.abs(xo)*Rk*.6 - .5*ss(.62, 1, tt[:, 0])], 1), Rk*.5, 3, tt[:, 0], 0.)
for kk, (Rm, thm, t0, t1, rr) in enumerate([(.45, 1.45, .55, 1.12, .48)] + ([(1.05, 1.3, .25, .92, .42)] if V.get("dbl") else [])):
    t2 = np.linspace(t0, t1, 120)[:, None]; th = np.linspace(-thm, thm, 70)[None, :]
    axp = (A0 + (A1 - A0)*t2)[:, None, :]
    R = (1.5 + rG*.75*np.clip(t2, 0, 1) + Rm)[:, :, None]
    rpl = 1 + .012*np.sin(t2*23 + th*2.3 + sg[1]*6)[:, :, None]
    # the free edge is uneven, not a ring
    edge = np.clip((t2 - 1)/.12, 0, 1)*(.4 + .6*np.abs(np.sin(th*2.3 + sg[2]*5)))
    Pp = axp + R*rpl*np.stack([1.45*np.sin(th)*np.ones_like(t2), -edge*0, (np.cos(th) - .25*np.sin(th)**2)*np.ones_like(t2)], -1)
    # the fold thins to a soft edge, and its sides thin where they fade into the lips
    rv = rr*(1 - .55*np.clip((t2 - (t1 - .2))/.2, 0, 1))*(1 - .35*(np.abs(th)/thm)**3)
    add(Pp, np.broadcast_to(rv, Pp.shape[:-1]) + .12, 4, np.broadcast_to(t2, Pp.shape[:-1]), np.broadcast_to(np.abs(th)/thm, Pp.shape[:-1]))
for s in (-1, 1):
    f = np.linspace(0, 1, 140)[:, None]; yy = yG + 2.5 + (yA - 3 - (yG + 2.5))*f[:, 0]; tq = np.clip((yA + 1 - yy)/(yA + 1 - yG), 0, 1)
    xx = s*(1.5 + rG*.75*tq + 1.3 + .6*V["hood"]); zz = floorF(xx, yy) + .5
    add(np.stack([xx, yy, zz], 1), (1.15*(1 - .55*f[:, 0]) + .35)*(1 + .4*ar), 1 if s < 0 else 2, -f[:, 0]*.1, .05)
# the frenulum: two small bands from under the glans to the tops of the inner labia
for s in (-1, 1):
    f = np.linspace(0, 1, 60)[:, None]; a_ = np.array([s*.9, yG - rG*.8, zG - rG*.75]); b_ = np.array([s*2.7, yG - 7, float(floorF(np.array(s*2.7), np.array(yG - 7))) + .4])
    add(a_ + (b_ - a_)*f, .62, 5, f[:, 0], 0.)
# hymenal remnants: after births, a ring of small tags round the opening (carunculae myrtiformes)
nc = 7 if P.get("parity") else 0
for i in range(nc):
    an = rng.uniform(0, 2*np.pi); rr = rng.uniform(.65, 1.2)
    cx, cy = (ax0 + .7)*np.cos(an), yI + (ay0 + .7)*np.sin(an)
    add(np.array([[cx, cy, float(floorF(np.array(cx), np.array(cy))) + .25]]), rr, 6, 0., 0.)
PTS = np.concatenate(pts); RAD = np.concatenate(rad); PART = np.concatenate(part); PA = np.concatenate(pa); PW = np.concatenate(pw)
KD = cKDTree(PTS); print("cloud", len(PTS), f"{time.time() - T0:.1f}s")
BB0 = PTS.min(0) - 3; BB1 = PTS.max(0) + 3
def cloudSDF(p, k=10):
    d, i = KD.query(p, k=k, distance_upper_bound=6); r = np.where(np.isfinite(d), RAD[np.minimum(i, len(RAD) - 1)], 0); dd = np.where(np.isfinite(d), d - r, 9)
    j = np.argmin(dd, 1); return dd[np.arange(len(p)), j], np.minimum(i[np.arange(len(p)), j], len(RAD) - 1)
def ellip(p, c, r): q = (p - c)/r; return (np.linalg.norm(q, axis=-1) - 1)*r.min()
# the vaginal canal: an opening that leads inward and back; its cross-section a slit at rest (the walls touching), wider when aroused,
# flared at the entrance, with rugae across the walls
O = np.array([0, yI, float(floorF(np.array(0.), np.array(yI))) + 1.0]); dC = np.array([0, -.3, -1.]); dC /= np.linalg.norm(dC); e2 = np.cross(dC, [1, 0, 0]); e2 /= np.linalg.norm(e2)
def canalSDF(p):
    q = p - O; dep = q @ dC; u = q[:, 0]; v = q @ e2
    ax = (ax0 + 1.3*np.exp(-np.maximum(dep, 0)/2.2))*(1 + .12*np.sin(dep*2*np.pi/2.2)*ss(2, 6, dep)); ay = ay0*(1 + .22*np.exp(-np.maximum(dep, 0)/3))
    d = (np.sqrt((u/ax)**2 + (v/ay)**2) - 1)*np.minimum(ax, ay)
    return np.maximum(np.maximum(d, -(dep + 1.6)), dep - 32), dep
GL = (np.array([0, yG, zG]), np.array([rG, rG*1.05, rG*.85]))
PAP = (np.array([0, yU, float(floorF(np.array(0.), np.array(yU))) - .15]), np.array([1.8, 2.4, 1.15]))
MEA = (np.array([0, yU, float(floorF(np.array(0.), np.array(yU))) + .75]), np.array([.33, 1.15, 1.3]))
FOS = (np.array([0, yF + 3.5, float(floorF(np.array(0.), np.array(yF + 3.5))) + .8]), np.array([3.5, 2.5, 1.2]))
def sdf(p, detail=True):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; d = bodySDF(x, y, z)
    if not detail: return d
    m = np.all((p > BB0) & (p < BB1), 1)
    if m.any():
        q = p[m]; c, _ = cloudSDF(q); parts = np.minimum(np.minimum(c, ellip(q, *GL)), ellip(q, *PAP))
        dm = smin(d[m], parts, 1.1)
        dm = smax(dm, -ellip(q, *MEA), .25); cs, _ = canalSDF(q); dm = smax(dm, -cs, 1.0); dm = smax(dm, -ellip(q, *FOS), .6)
        d[m] = dm
    return d

# ---- mesh it ----
X0, X1, Y0, Y1 = -62., 62., -92., 76.
xs = np.arange(X0, X1 + VOX, VOX); ys = np.arange(Y0, Y1 + VOX, VOX)
XX, YY = np.meshgrid(xs, ys, indexing="ij"); Hg = Hb(XX, YY)
z0g, z1g = min(Hg.min(), O[2] - 32) - 2, max(Hg.max(), BB1[2]) + 2; zs = np.arange(z0g, z1g + VOX, VOX)
print("grid", len(xs), len(ys), len(zs), f"{len(xs)*len(ys)*len(zs)/1e6:.0f}M voxels")
vol = np.empty((len(xs), len(ys), len(zs)), np.float32)
e = .05; hx = (Hb(XX + e, YY) - Hb(XX - e, YY))/(2*e); hy = (Hb(XX, YY + e) - Hb(XX, YY - e))/(2*e); Gn = np.sqrt(1 + hx*hx + hy*hy)
for k, zz in enumerate(zs): vol[:, :, k] = (zz - Hg)/Gn
# the detailed region: only near the soft parts and the canal
i0, i1 = np.searchsorted(xs, BB0[0]), np.searchsorted(xs, BB1[0]); j0, j1 = np.searchsorted(ys, min(BB0[1], O[1] - 12)), np.searchsorted(ys, BB1[1])
k0_, k1_ = np.searchsorted(zs, min(BB0[2], O[2] - 33)), np.searchsorted(zs, BB1[2])
sub = np.stack(np.meshgrid(xs[i0:i1], ys[j0:j1], zs[k0_:k1_], indexing="ij"), -1).reshape(-1, 3)
near = np.abs(vol[i0:i1, j0:j1, k0_:k1_].ravel()) < 40
out = vol[i0:i1, j0:j1, k0_:k1_].ravel().copy()
CH = 1500000; idx = np.nonzero(near)[0]
for c0 in range(0, len(idx), CH):
    ii = idx[c0:c0 + CH]; out[ii] = sdf(sub[ii])
vol[i0:i1, j0:j1, k0_:k1_] = out.reshape(i1 - i0, j1 - j0, k1_ - k0_)
print("sdf", f"{time.time() - T0:.1f}s")
verts, faces, _, _ = marching_cubes(vol, 0, spacing=(VOX, VOX, VOX), gradient_direction="ascent")
verts += np.array([xs[0], ys[0], zs[0]]); del vol
print("mesh", len(verts), "verts", len(faces), "tris", f"{time.time() - T0:.1f}s")
# Taubin smoothing: takes off the voxel steps without shrinking the shape
n = len(verts); E = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)); A = ((A + A.T) > 0).astype(np.float32).tocsr()
deg = np.asarray(A.sum(1)).ravel(); Dinv = sparse.diags(1/np.maximum(deg, 1))
Lm = Dinv @ A
for it in range(8):
    for lam in (.5, -.53): verts = verts + lam*(Lm @ verts - verts)

# ---- what each part of the surface is: skin or mucosa, its colour, how wet ----
def hexlin(h): h = h.lstrip("#"); c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)]); return np.where(c <= .04045, c/12.92, ((c + .055)/1.055)**2.4)
def mix(a, b, t): t = np.asarray(t, float); return a*(1 - t[..., None]) + b*t[..., None] if t.ndim else a*(1 - t) + b*t
vx, vy, vz = verts[:, 0], verts[:, 1], verts[:, 2]
cd, ci = cloudSDF(verts); cpart = np.where(cd < .45, PART[ci], 0); cw = PW[ci]
csd, cdep = canalSDF(verts); inCan = (csd < .35) & (cdep > -.5)
gld = ellip(verts, *GL); hb = Hb(vx, vy); spv, _ = sep(vy); cE = ss(yP - 4, yP + 4, vy)*ss(yA + 6, yA - 4, vy)
trv = np.exp(-(vx/(spv + 1.2))**2)*cE; onFloor = (vz < floorF(vx, vy) + 1.6) & (trv > .3)
# normals (for the inner and outer faces of the inner labia)
fn = np.cross(verts[faces[:, 1]] - verts[faces[:, 0]], verts[faces[:, 2]] - verts[faces[:, 0]]); vn = np.zeros_like(verts)
for k in range(3): np.add.at(vn, faces[:, k], fn)
vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12
skin = hexlin(P["skinHex"]); hue = [hexlin(h) for h in P["hue"]]; pigC = hexlin(P["pig"]); dark = hexlin("#5a3426"); warm = hexlin("#8a4a30")
vskin = mix(skin, mix(dark, warm, V["majWarm"]), .22 + V["majPig"]*.35)
C = np.broadcast_to(skin, verts.shape).copy()
gen = np.exp(-(vx/45)**2)*ss(yAn - 20, yAn, vy)*ss(70, 30, vy); C = mix(C, vskin, gen*.9)
C = mix(C, mix(vskin, dark, .35), np.exp(-(vx/20)**2)*np.clip((yP - vy)/30, 0, 1)*.7)
dA = np.sqrt(vx**2 + (vy - yAn)**2); C = mix(C, mix(vskin, hexlin(P["an"]["brown"]), .6), np.exp(-(dA/7)**2)*.7)
# arousal: blood fills the inner labia and the glans, which deepen in colour ("sex-skin" change)
lipBase = mix(mix(hue[1], hue[0], .35), hexlin("#8c3a48"), .35*ar)
pigE = {"edge": 1, "even": .4, "two": .75, "mottle": .55, "pale": -.35}[V["pigPat"]]
lipEdge = pigC if pigE > 0 else mix(hue[0], hexlin("#e8c0b8"), .6)
isLip = (cpart == 1) | (cpart == 2); innerF = isLip & (vn[:, 0]*np.sign(vx) < -.15)
lipC = mix(lipBase, lipEdge, np.clip((abs(pigE)*V["pig"]*1.4 + .08)*cw**1.4, 0, 1))
C = np.where(isLip[:, None], lipC, C)
C = np.where(((cpart == 3) | (cpart == 4))[:, None], mix(lipBase, vskin, .22), C)
mucC = mix(mix(hue[0], hexlin("#c25a5e"), .25), hexlin("#a83a44"), .3*ar)
muc = np.zeros(len(verts)); muc = np.where(onFloor, 1, muc); muc = np.where(innerF & (cw < .45), 1 - cw/.45*.5, muc)
C = np.where((onFloor & ~isLip)[:, None], mucC, C)
C = np.where((gld < .3)[:, None], mix(hue[0], hexlin("#d0707a"), .4 + .2*ar), C); muc = np.where(gld < .3, 1, muc)
C = np.where((cpart == 6)[:, None], mix(mucC, hexlin("#e0a0a0"), .3), C)
# inside the canal: redder, then dark with depth
C = np.where(inCan[:, None], mix(mix(mucC, hexlin("#8a2a30"), .5), hexlin("#3a0c10"), np.clip(cdep/14, 0, 1)), C); muc = np.where(inCan, 1, muc)
for i in range(int(V.get("moles", 0))):
    mx, my = rng.uniform(-40, 40), rng.uniform(yP, 60)
    if abs(mx) < 10: mx += 15*np.sign(mx + 1e-6)
    C = mix(C, hexlin("#3a2216"), np.exp(-(((vx - mx)**2 + (vy - my)**2)/1.2**2)**2)*.9)
# wet: the mucosa always glistens a little; aroused, the vestibule and inner lips are slick with her own fluid
wet = np.clip(muc*(.35 + .6*ar) + isLip*ar*.5*(1 - cw*.5), 0, 1)

# ---- fluids on the surface: her own (clear, runny) and "cream" (white, thick), and a strand between the lips ----
def surf(x, y):
    # the surface point under (x, y) seen from the front, and its normal
    zlo, zhi = np.full_like(x, -25.), np.full_like(x, 30.)
    for it in range(40):
        zm = (zlo + zhi)/2; d = sdf(np.stack([x, y, zm], 1)); out_ = d > 0; zhi = np.where(out_, zm, zhi); zlo = np.where(out_, zlo, zm)
    p = np.stack([x, y, (zlo + zhi)/2], 1); e = .08
    g = np.stack([sdf(p + [e, 0, 0]) - sdf(p - [e, 0, 0]), sdf(p + [0, e, 0]) - sdf(p - [0, e, 0]), sdf(p + [0, 0, e]) - sdf(p - [0, 0, e])], 1)
    return p, g/np.linalg.norm(g, axis=1, keepdims=True)
blobs, creams, strands = [], [], []
MSK = P.get("msk", {})
if ar > .3:
    vol_ = .4 + .8*ar                                  # mL of her own fluid at the opening
    # a bead at the lower rim of the opening, running down over the fossa toward the perineum
    by = yI - ay0 - .3; S, Nn = surf(np.array([.4]), np.array([by])); sc = vol_**(1/3)
    blobs.append((S[0] + Nn[0]*.5, np.array([2.2, 2.4, 1.3])*sc))
    ry = np.linspace(by - 1, yF - 10, 16); rx = .5*np.sin(ry*.4 + sg[2]*6); S, Nn = surf(rx, ry)
    for i, (p_, n_) in enumerate(zip(S, Nn)): f = 1 - i/len(ry); blobs.append((p_ + n_*.25, np.array([1.1*f + .5, 1.5, .45*f + .25])))
    # a thin pool along the vestibule floor between the lips
    S, Nn = surf(np.array([0., .2, -.2]), np.array([yU - 4, yI + ay0 + 1.5, yU - 8]))
    for p_, n_ in zip(S, Nn): blobs.append((p_ + n_*.15, np.array([1.6, 4.5, .4])))
    # beads on the inner faces of the inner labia
    cand = np.nonzero(((PART == 1) | (PART == 2)) & (PW > .3) & (PW < .75) & (PA > .25) & (PA < .8))[0]
    for j in rng.choice(cand, 6, replace=False): c_ = PTS[j]; s_ = np.sign(c_[0]); blobs.append((c_ + np.array([-s_*(RAD[j] + .1), 0, 0]), np.array([.45, .6, .45])*rng.uniform(.7, 1.3)))
    # "cream": a little thick white fluid at the lower rim of the opening
    for an in (-2.2, -1.75, -1.3):
        cx, cy = (ax0 + .9)*np.cos(an), yI + (ay0 + .5)*np.sin(an); S, Nn = surf(np.array([cx]), np.array([cy])); creams.append((S[0] + Nn[0]*.2, np.array([1.1, .9, .45])*rng.uniform(.8, 1.2)))
    # a strand of mucus drawn between the inner lips across the opening, sagging toward the floor
    L_ = np.nonzero((PART == 1) & (PW > .35) & (PW < .55) & (np.abs(PA - .62) < .02))[0]; R_ = np.nonzero((PART == 2) & (PW > .35) & (PW < .55) & (np.abs(PA - .6) < .02))[0]
    if len(L_) and len(R_):
        a_, b_ = PTS[L_[0]] + [RAD[L_[0]], 0, 0], PTS[R_[0]] - [RAD[R_[0]], 0, 0]; u = np.linspace(0, 1, 28)[:, None]
        cur = a_ + (b_ - a_)*u + np.array([0, -2.4, -.8])*np.sin(np.pi*u); rr = .26*(1 - .62*np.sin(np.pi*u[:, 0])) + .05
        strands.append((cur, rr))
else:
    # at rest: a little of her ordinary discharge at the fourchette
    S, Nn = surf(np.array([0.]), np.array([yI - ay0 - .5])); creams.append((S[0] + Nn[0]*.2, np.array([1.2, .9, .35])))
def fluidMesh(bl):
    if not bl: return np.zeros((0, 3)), np.zeros((0, 3), int)
    c = np.array([b[0] for b in bl]); r = np.array([b[1] for b in bl]); lo = (c - r.max(1)[:, None]).min(0) - 1; hi = (c + r.max(1)[:, None]).max(0) + 1; vx_ = .08
    gx, gy, gz = [np.arange(lo[i], hi[i], vx_) for i in range(3)]; G3 = np.stack(np.meshgrid(gx, gy, gz, indexing="ij"), -1).reshape(-1, 3)
    f = np.full(len(G3), 9.)
    for ci_, ri_ in zip(c, r): f = smin(f, ellip(G3, ci_, ri_), .45)
    near_ = f < .25; b = np.full(len(G3), 9.); b[near_] = sdf(G3[near_])
    f = np.maximum(f, -b - .06).reshape(len(gx), len(gy), len(gz))
    if f.min() >= 0: return np.zeros((0, 3)), np.zeros((0, 3), int)
    vv, ff, _, _ = marching_cubes(f, 0, spacing=(vx_, vx_, vx_), gradient_direction="ascent"); return vv + lo, ff
fv, ff = fluidMesh(blobs); cv, cf = fluidMesh(creams)
print("fluids", len(fv), len(cv), "strands", len(strands), f"{time.time() - T0:.1f}s")

# ---- hair roots and directions (on the body surface) ----
groom = V["groom"]; hair = None
if groom != "shaved":
    nH = 5200 if groom == "natural" else 4000
    px = rng.uniform(-60, 60, nH*4); py = rng.uniform(yAn - 10, 76, nH*4)
    d = np.exp(-(px/50)**4)*np.where(py > yA - 5, np.clip((75 - py)/10, 0, 1)*np.clip(1 - (np.abs(px)/(50 - (py - yA)*.25))**4, 0, 1), 1.0)
    inCl = ss(yP - 12, yP - 2, py)*ss(yA + 6, yA - 2, py)
    d *= 1 - inCl*(1 - np.clip((np.abs(px) - (4.5 + gap*4 + 1.5*ar))/5, 0, 1)**1.5)
    d *= 1 - ss(yP + 4, yP - 10, py)*(.88 - .3*np.clip((np.abs(px) - 8)/15, 0, 1)*np.clip((py - yAn)/20, 0, 1))
    d *= np.clip(1 - (np.abs(px) - xf + 3)/7, 0, 1)*np.where(np.sqrt(px**2 + (py - yAn)**2) < 6, 0, 1)
    d *= 1 - inCl*np.clip(1 - (np.abs(px) - 6)/8, 0, .75)
    keep = rng.uniform(0, 1, len(px)) < d; px, py = px[keep][:nH], py[keep][:nH]; n_ = len(px)
    L = rng.uniform(16, 40, n_) if groom == "natural" else rng.uniform(4, 9, n_); K = 14
    dirx = np.where(py > yA, -np.sign(px)*.25, np.sign(px)*.55) + rng.normal(0, .35, n_); diry = np.where(py > yA, -1.0, -.6) + rng.normal(0, .3, n_)
    nr = np.sqrt(dirx**2 + diry**2) + 1e-9; dirx, diry = dirx/nr, diry/nr
    cr = rng.uniform(1.6, 3.4, n_); pitch = rng.uniform(3, 6, n_); ph0 = rng.uniform(0, 2*np.pi, n_); lift = rng.uniform(.22, .55, n_)
    H3 = np.zeros((n_, K, 3))
    for k in range(K):
        t = k/(K - 1); s_ = L*t; turns = s_/pitch*2*np.pi + ph0; g = min(1, t*4)
        bx = px + dirx*s_*.75 - diry*cr*np.sin(turns)*g; by = py + diry*s_*.75 + dirx*cr*np.sin(turns)*g
        bz = Hb(bx, by) + .3 + s_*lift*(1 - t*.5) + cr*.6*(np.cos(turns) + 1)*g
        H3[:, k] = np.stack([bx, by, bz], 1)
    hair = (H3, (np.linspace(1, .35, K)[None, :]*rng.uniform(.045, .07, n_)[:, None]))
    print("hairs", n_)
np.savez_compressed(OUT, verts=(verts/1000).astype(np.float32), faces=faces.astype(np.int32), col=np.clip(C, 0, 1).astype(np.float32), muc=np.clip(muc, 0, 1).astype(np.float32), wet=wet.astype(np.float32),
    fv=(fv/1000).astype(np.float32), ff=ff.astype(np.int32), cv=(cv/1000).astype(np.float32), cf=cf.astype(np.int32),
    st=np.array([np.concatenate([c_/1000, r_[:, None]/1000], 1) for c_, r_ in strands]) if strands else np.zeros((0, 28, 4)),
    hair=(hair[0]/1000).astype(np.float32) if hair else np.zeros((0, 14, 3), np.float32), hrad=(hair[1]/1000).astype(np.float32) if hair else np.zeros((0, 14), np.float32),
    land=np.array([yA, yG, yU, yI, yF, yP, yAn, zG])/1000, hairc=np.array(hexlin({"black": "#1b1613", "darkbrown": "#36261b", "brown": "#5a3f2c", "auburn": "#77391f", "red": "#a2481f", "darkblond": "#8a6a3d", "blond": "#c7a66a"}.get(P["hair"], "#36261b"))),
    ar=np.array(ar))
print("saved", OUT, f"{time.time() - T0:.1f}s")
