# The template for the 3D vulva viewer: one high-quality mesh at reference proportions, built once, offline. The same anatomy as
# vulva3d_geom.py (signed distances, millimetres), with the vaginal canal open and at full depth (85 mm) so that every part of its wall
# has vertices the viewer can shape: a slit, the collapsed H of the canal, the tented vault, the cervix. For each vertex it records
# which parts it belongs to (up to three) and how much (from the parts' distances, so the fillets where parts meet blend), and the
# ambient occlusion of the reference shape; the viewer computes the coordinates on each part with the same geometry in JavaScript.
# Part ids: 0 body (pelvis, mons, outer labia, cleft, floor, perineum, anus), 1/2 inner labium left/right, 3/4 prepuce fold left/right,
# 5 hood, 6 outer hood fold, 7 glans, 8/9 frenulum left/right, 10 vaginal canal.
import numpy as np, json, sys, time, bpy
from scipy.spatial import cKDTree
from scipy import sparse, ndimage
from skimage.measure import marching_cubes
T0 = time.time()
REF = json.load(open(sys.argv[1])); OUT = sys.argv[2]; VOX = float(sys.argv[3]) if len(sys.argv) > 3 else .3; TARGET = int(sys.argv[4]) if len(sys.argv) > 4 else 110000
V = REF["v"]; sg = V["sg"]
def ss(e0, e1, x): t = np.clip((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t)
def smin(a, b, k): h = np.clip(.5 + .5*(b - a)/k, 0, 1); return b*(1 - h) + a*h - k*h*(1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def rngJS(seed):
    # the same generator as the viewer (mulberry32), so the skin relief matches
    a = [seed & 0xffffffff or 1]
    def r():
        a[0] = (a[0] + 0x6D2B79F5) & 0xffffffff; t = a[0]
        t = ((t ^ (t >> 15)) * (1 | t)) & 0xffffffff; t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xffffffff)) & 0xffffffff ^ t
        return ((t ^ (t >> 14)) & 0xffffffff)/4294967296
    return r
R = rngJS(V["mseed"]); REL = np.array([[R()*np.pi, .25 + R()*.65, R()*6.3] for _ in range(10)])
fatF = float(np.clip(.6 + (REF["fat"] - 15)/25, .5, 1.4)); cl = V["cleftL"]
yA = 40.; Lh = (10 + 12*V["hood"]*V["hoodL"])*cl; yG = yA - 6 - Lh; rG = 2.5*V["glans"]*1.15 + .8
yU = yG - 26*cl; yI = yU - 13*cl; yF = yI - 11*cl; yP = yF - 4; yAn = yF - V["per"]*10
lmW = (5 + V["lm"]*31)*V["wid"]/19*12.5; thick = 1.05*V["thick"]
majA = 13.5*V["majF"]*{"full": 1.25, "flat": .72, "avg": 1, "long": .95}[V["majSh"]]*max(.8, fatF)
gap = V["gap"]; gapT = 1.4 if V["gapSh"] == "top" else .7 if V["gapSh"] == "bottom" else 1; xf = 41 + 5*fatF; wM = 11*(.8 + .25*fatF)
print(f"ref: glans r {rG:.1f}, inner lip {lmW:.1f}, thick {thick:.2f}, outer {majA:.1f}, yA {yA} yG {yG:.1f} yU {yU:.1f} yI {yI:.1f} yF {yF:.1f} yAn {yAn:.1f}")
def sep(y):
    u = np.clip(np.sin(np.pi*np.clip((y - (yP - 12))/((yA + 12) - (yP - 12)), 0, 1)), 0, 1); e = (u*u*(3 - 2*u))**.6
    return (1.8 + gap*5.5)*(1 + (gapT - 1)*np.clip((y - (yA + yP)/2)/((yA - yP)/2), -1, 1))*e + .7, e
def base0(x, y):
    ax = np.abs(x); z = -((y + 10)/130)**2*12 + np.maximum(0, (ax - xf)/30)**2*20 - 2.2*np.exp(-((ax - xf)/4.5)**2)*ss(yAn - 10, yP, y)
    z = z + 11*ss(yP - 2, yP - 40, y)**1.2*smin(ax/35, 1.6, .4)**2
    return z + 15*V["monsHi"]*fatF*np.exp(-((y - 68)/34)**2)*np.exp(-(x/52)**2)
def floorF(x, y): return base0(x, y) - (.9 + 3.6*ss(yA + 2, yA - 16, y)) - 2*np.exp(-((y - yI)/12)**2)
def Hb(x, y):
    z0 = base0(x, y); sp, env = sep(y); maj = np.zeros_like(x)
    for s in (-1, 1):
        asy = 1 + s*V["majAsym"]; xc = s*(sp + wM); u = (x - xc)/wM
        inner = np.where(s*(x - xc) < 0, np.maximum(0, 1 - (u*1.25)**2)**2, np.maximum(0, 1 - u*u)**2); maj = np.maximum(maj, majA*asy*inner*env)
    cE = ss(yP - 4, yP + 4, y)*ss(yA + 6, yA - 4, y); tr = np.exp(-(x/(sp + 1.2))**2)*cE; z = (z0 + maj)*(1 - tr) + floorF(x, y)*tr
    z = z + .35*V["raphe"]*np.exp(-(x/.9)**2)*ss(yAn + 5, yAn + 9, y)*ss(yP, yP - 4, y)
    dA = np.sqrt(x**2 + (y - yAn)**2); aA = np.arctan2(y - yAn, x); fold = np.cos(aA*11 + 1.3 + .6*np.sin(aA*3 + sg[3]*6))
    z = z - 3.5*np.exp(-(dA/5.5)**2) + .3*fold*np.exp(-((dA - 4.2)/2.8)**2)*np.minimum(1, dA/1.5) - 2.2*np.exp(-(dA/1.1)**2)
    rel = sum(np.sin((x*np.cos(th) + y*np.sin(th))*f + ph)/10 for th, f, ph in REL)
    return z + .07*rel*(1 - tr)
def bodySDF(x, y, z):
    e = .05; h = Hb(x, y); hx = (Hb(x + e, y) - Hb(x - e, y))/(2*e); hy = (Hb(x, y + e) - Hb(x, y - e))/(2*e); return (z - h)/np.sqrt(1 + hx*hx + hy*hy)
# ---- the soft parts: clouds of spheres along the same surfaces the viewer uses ----
C, Rr, PID = [], [], []
def add(p, r, k): C.append(p.reshape(-1, 3)); Rr.append(np.broadcast_to(r, p.shape[:-1]).ravel()); PID.append(np.full(p.shape[:-1], k).ravel())
NW = 40
def lipSheet(s, nt=320):
    k0 = 0 if s < 0 else 1; t = np.linspace(0, 1, nt); yT, yB = yG + 2.5, yF + 3; y = yT - t*(yT - yB); pk = .5
    uu = np.where(t < pk, t/(2*pk), .5 + (t - pk)/(2*(1 - pk))); lenv = np.maximum(0, np.sin(np.pi*uu))**.75
    a = 1 + s*V["asym"]*.6; ruf = V["ruf"]*(.65 + sg[8 + k0]*.7)
    wob = ruf*.18*np.sin(t*np.pi*(4 + ruf*8) + s*1.3 + V["asym"]*5) + .06*np.sin(t*47.3 + sg[4 + k0]*40)*np.sin(t*19.7 + sg[6 + k0]*30)
    W = np.maximum(lmW*a*lenv*(1 + wob), .6) + .9*np.maximum(0, 1 - t/.12); sp, _ = sep(y)
    xb = s*(2.0 + 1.6*lenv + .6*np.sin(t*np.pi*3 + sg[10 + k0]*6)*ruf + sp*.22); zb = floorF(xb, y) + .2
    w = np.linspace(0, 1, NW + 1)[None, :]; al = (.22 + .55*w)*(.8 + .4*lenv[:, None]); be = -(.08 + W[:, None]/45)*w
    D = np.stack([s*np.sin(al), be + 0*w, np.cos(al)], -1); D /= np.linalg.norm(D, axis=-1, keepdims=True)
    st = (W[:, None]/NW)[..., None]*D
    Pp = np.stack([np.broadcast_to(xb[:, None], al.shape), np.broadcast_to(y[:, None], al.shape), np.broadcast_to(zb[:, None], al.shape)], -1) + np.cumsum(st, 1) - st
    nl = np.stack([s*np.cos(al), 0*al, -np.sin(al)], -1); Pp = Pp + nl*(ruf*.95*np.sin(t[:, None]*np.pi*(4 + ruf*8) + s*1.3)*w**2*lenv[:, None])[..., None]
    r = thick*(1 - .48*w)*(.6 + .4*lenv[:, None]) + .3
    return Pp, r
for s in (-1, 1): Pp, r = lipSheet(s); add(Pp, r, 1 if s < 0 else 2)
zG = float(floorF(np.array(0.), np.array(yG))) + .9 + rG*.8
A0 = np.array([0, yA + 1, float(floorF(np.array(0.), np.array(yA + 1.))) + .9]); A1 = np.array([0, yG + rG*.25, zG + .25])
for s in (-1, 1):
    f = np.linspace(0, 1, 140); yy = yG + 2.5 + (yA - 3 - (yG + 2.5))*f; tq = np.clip((yA + 1 - yy)/(yA + 1 - yG), 0, 1)
    xx = s*(1.5 + rG*.75*tq + 1.3 + .6*V["hood"]); add(np.stack([xx, yy, floorF(xx, yy) + .5], 1), 1.15*(1 - .55*f) + .35, 3 if s < 0 else 4)
tt = np.linspace(0, 1, 160)[:, None]; ax_ = A0 + (A1 - A0)*tt; Rc = 1.5 + rG*.75*tt[:, 0]; Rk = Rc*(1 - .35*ss(.7, 1, tt[:, 0]))
for xo in np.linspace(-1, 1, 9): add(ax_ + np.stack([xo*Rk*1.3, 0*Rk, -(xo*xo)*Rk*1.05 - .35*ss(.62, 1, tt[:, 0])], 1), Rk*(.55 - .12*xo*xo), 5)
def hoodSurf(t2, th, Rm):
    axp = A0 + (A1 - A0)*t2[..., None]; R_ = (1.5 + rG*.75*np.clip(t2, 0, 1) + Rm)[..., None]; rpl = 1 + .012*np.sin(t2*23 + th*2.3 + sg[1]*6)
    return axp + R_*rpl[..., None]*np.stack([1.45*np.sin(th), 0*th, np.cos(th) - .25*np.sin(th)**2], -1)
for k, (Rm, thm, t0, t1, rr) in enumerate([(.45, 1.45, .55, 1.12, .48), (1.05, 1.3, .25, .92, .42)]):
    t2, th = np.meshgrid(np.linspace(t0, t1, 120), np.linspace(-thm, thm, 70), indexing="ij")
    Rv = Rm if k == 0 else .45 + (Rm - .45)*ss(t0, t0 + .22, t2)*(1 - .55*ss(t1 - .3, t1, t2))
    rv = rr*(1 - .55*np.clip((t2 - (t1 - .2))/.2, 0, 1))*(1 - .35*(np.abs(th)/thm)**3) + .12; add(hoodSurf(t2, th, Rv), rv, 5 if k == 0 else 6)
for s in (-1, 1):
    f = np.linspace(0, 1, 60)[:, None]; a_ = np.array([s*.9, yG - rG*.8, zG - rG*.75]); b_ = np.array([s*2.7, yG - 7, float(floorF(np.array(s*2.7), np.array(yG - 7))) + .4])
    add(a_ + (b_ - a_)*f, .62, 8 if s < 0 else 9)
PTS = np.concatenate(C); RAD = np.concatenate(Rr); PI_ = np.concatenate(PID); KD = cKDTree(PTS); KDp = {k: (cKDTree(PTS[PI_ == k]), RAD[PI_ == k]) for k in np.unique(PI_)}
HOODM = np.isin(PI_, [5, 6]); KDh = (cKDTree(PTS[HOODM]), RAD[HOODM]); KDo = (cKDTree(PTS[~HOODM]), RAD[~HOODM])
print("cloud", len(PTS))
def cloudSDF(p, kd=KD, rad=RAD, k=10, ub=6):
    d, i = kd.query(p, k=k, distance_upper_bound=ub); n = len(rad); r = np.where(np.isfinite(d), rad[np.minimum(i, n - 1)], 0); return np.where(np.isfinite(d), d - r, 9).min(1)
def ellip(p, c, r): q = (p - c)/r; return (np.linalg.norm(q, axis=-1) - 1)*r.min()
GL = (np.array([0, yG, zG]), np.array([rG, rG*1.05, rG*.85]))
PAP = (np.array([0, yU, float(floorF(np.array(0.), np.array(yU))) - .15]), np.array([1.8, 2.4, 1.15]))
MEA = (np.array([0, yU, float(floorF(np.array(0.), np.array(yU))) + .75]), np.array([.33, 1.15, 1.3]))
FOS = (np.array([0, yF + 3.5, float(floorF(np.array(0.), np.array(yF + 3.5))) + .8]), np.array([3.5, 2.5, 1.2]))
# the canal, open in the template: a flared entrance, then a tube of about 13 mm across, 85 mm deep, angled in and back
LT = float(REF["len"]); O = np.array([0, yI, float(floorF(np.array(0.), np.array(yI))) + 1.0]); dC = np.array([0, -.45, -1.]); dC /= np.linalg.norm(dC)
e2 = np.array([0, dC[2], -dC[1]]); e2 /= np.linalg.norm(e2)
def canalAB(dep):
    fl = 1.3*np.exp(-np.maximum(dep, 0)/2.2); return 4.5 + 2.0*ss(2, 10, dep) + fl, 7.0 - .5*ss(2, 10, dep) + fl*.6
def canalSDF(p):
    q = p - O; dep = q @ dC; u = q[:, 0]; v = q @ e2; a, b = canalAB(dep)
    return np.maximum(np.maximum((np.sqrt((u/a)**2 + (v/b)**2) - 1)*np.minimum(a, b), -(dep + 1.6)), dep - LT), dep
BB0 = PTS.min(0) - 3; BB1 = PTS.max(0) + 3
def sdf(p):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; d = bodySDF(x, y, z)
    m = np.all((p > BB0) & (p < BB1), 1)
    if m.any():
        q = p[m]; parts = np.minimum(np.minimum(cloudSDF(q, *KDo), ellip(q, *GL)), ellip(q, *PAP)); d[m] = smin(smin(d[m], cloudSDF(q, *KDh), 2.0), parts, 1.1)
    near = np.abs(x) < 14
    if near.any():
        q = p[near]; dm = d[near]; dm = smax(dm, -ellip(q, *MEA), .25); cs, _ = canalSDF(q); dm = smax(dm, -cs, 1.0); dm = smax(dm, -ellip(q, *FOS), .6); d[near] = dm
    return d
# ---- the volume (deep enough for the canal) and its surface ----
X0, X1, Y0, Y1 = -62., 62., -92., 76.
xs = np.arange(X0, X1 + VOX, VOX); ys = np.arange(Y0, Y1 + VOX, VOX)
XX, YY = np.meshgrid(xs, ys, indexing="ij"); Hg = Hb(XX, YY); e = .05; Gn = np.sqrt(1 + ((Hb(XX + e, YY) - Hb(XX - e, YY))/(2*e))**2 + ((Hb(XX, YY + e) - Hb(XX, YY - e))/(2*e))**2)
endP = O + dC*(LT + 4); z0g = min(Hg.min(), endP[2] - 12) - 2; z1g = max(Hg.max(), BB1[2]) + 2; zs = np.arange(z0g, z1g + VOX, VOX)
print("grid", len(xs), len(ys), len(zs), f"{len(xs)*len(ys)*len(zs)/1e6:.0f}M")
vol = np.empty((len(xs), len(ys), len(zs)), np.float32)
for k, zz in enumerate(zs): vol[:, :, k] = (zz - Hg)/Gn
# the detailed region: the soft parts, and the canal down to its end
lo = np.minimum(BB0, [-15, endP[1] - 15, endP[2] - 14]); hi = np.maximum(BB1, [15, O[1] + 14, O[2] + 4])
i0, i1 = np.searchsorted(xs, lo[0]), np.searchsorted(xs, hi[0]); j0, j1 = np.searchsorted(ys, lo[1]), np.searchsorted(ys, hi[1]); k0, k1 = np.searchsorted(zs, lo[2]), np.searchsorted(zs, hi[2])
sub = vol[i0:i1, j0:j1, k0:k1]; G3 = np.stack(np.meshgrid(xs[i0:i1], ys[j0:j1], zs[k0:k1], indexing="ij"), -1).reshape(-1, 3)
flat = sub.ravel().copy(); idx = np.nonzero(np.abs(flat) < 30)[0]
for c0 in range(0, len(idx), 1500000): ii = idx[c0:c0 + 1500000]; flat[ii] = sdf(G3[ii])
vol[i0:i1, j0:j1, k0:k1] = flat.reshape(sub.shape); del G3
print("sdf", f"{time.time() - T0:.0f}s")
def volAt(p): return ndimage.map_coordinates(vol, [(p[:, 0] - xs[0])/VOX, (p[:, 1] - ys[0])/VOX, (p[:, 2] - zs[0])/VOX], order=1, mode="nearest")
verts, faces, _, _ = marching_cubes(vol, 0, spacing=(VOX, VOX, VOX), gradient_direction="ascent"); verts += np.array([xs[0], ys[0], zs[0]])
print("mesh", len(verts), f"{time.time() - T0:.0f}s")
n = len(verts); E = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]); A = sparse.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)); A = ((A + A.T) > 0).astype(np.float32).tocsr()
Lm = sparse.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
for it in range(8):
    for lam in (.5, -.53): verts = verts + lam*(Lm @ verts - verts)
# ---- reduce with Blender (collapse keeps detail where the surface bends) ----
bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new("t"); me.vertices.add(len(verts)); me.vertices.foreach_set("co", verts.astype(np.float32).ravel())
me.loops.add(faces.size); me.loops.foreach_set("vertex_index", faces.ravel().astype(np.int32)); me.polygons.add(len(faces)); me.polygons.foreach_set("loop_start", (np.arange(len(faces))*3).astype(np.int32)); me.polygons.foreach_set("loop_total", np.full(len(faces), 3, np.int32)); me.update(calc_edges=True)
ob = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(ob); md = ob.modifiers.new("d", 'DECIMATE'); md.ratio = min(1, TARGET*2/len(faces)); bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier="d")
me = ob.data; me.calc_loop_triangles(); vv = np.zeros(len(me.vertices)*3, np.float32); me.vertices.foreach_get("co", vv); verts = vv.reshape(-1, 3).astype(np.float64)
tri = np.zeros(len(me.loop_triangles)*3, np.int32); me.loop_triangles.foreach_get("vertices", tri); faces = tri.reshape(-1, 3)
print("reduced", len(verts), len(faces))
def volGrad(p, h=.15):
    g = np.stack([volAt(p + np.array(e)*h) - volAt(p - np.array(e)*h) for e in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1)/(2*h); return g
nvv = len(verts); E2 = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]); A2 = sparse.coo_matrix((np.ones(len(E2)), (E2[:, 0], E2[:, 1])), shape=(nvv, nvv)); A2 = ((A2 + A2.T) > 0).astype(np.float32).tocsr()
L2 = sparse.diags(1/np.maximum(np.asarray(A2.sum(1)).ravel(), 1)) @ A2
for it in range(12):
    g = volGrad(verts); gn = g/(np.linalg.norm(g, axis=1, keepdims=True) + 1e-9); dlt = L2 @ verts - verts; dlt -= gn*(dlt*gn).sum(1, keepdims=True)
    elen = np.sqrt(np.asarray(L2 @ (verts**2)).sum(1) - (np.asarray(L2 @ verts)**2).sum(1)).clip(.05)[:, None]
    stp = dlt*.5; nrm_ = np.linalg.norm(stp, axis=1, keepdims=True); stp *= np.minimum(1, .35*elen/(nrm_ + 1e-9)); verts = verts + stp
    for _ in range(2): dv = volAt(verts); g = volGrad(verts); verts = verts - (dv/((g*g).sum(1) + 1e-9))[:, None]*g
print("relaxed", f"{time.time() - T0:.0f}s")
fn = np.cross(verts[faces[:, 1]] - verts[faces[:, 0]], verts[faces[:, 2]] - verts[faces[:, 0]]); vn = np.zeros_like(verts)
for k in range(3): np.add.at(vn, faces[:, k], fn)
vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12
if (vn[:, 2]*(verts[:, 2] > np.median(verts[:, 2]))).sum() < 0: faces = faces[:, ::-1].copy(); vn = -vn
# ---- which parts each vertex belongs to, and how much ----
NP = 11; D = np.full((len(verts), NP), 99.)
D[:, 0] = np.abs(bodySDF(verts[:, 0], verts[:, 1], verts[:, 2]))
for k, (kd, rad) in KDp.items(): D[:, k] = np.abs(cloudSDF(verts, kd, rad))
D[:, 7] = np.abs(ellip(verts, *GL)); cs, dep = canalSDF(verts); D[:, 10] = np.where(dep > -1.6, np.abs(cs), 99)
# the floor and the small features on it (papilla, meatus, fossa) belong to the body
Wt = np.exp(-(D - D.min(1, keepdims=True))/.45); top = np.argsort(-Wt, 1)[:, :3]; tw = np.take_along_axis(Wt, top, 1); tw = np.where(tw < .03, 0, tw); tw /= tw.sum(1, keepdims=True)
# ---- ambient occlusion of the reference shape, from the distance field: how far the surface is open around each point ----
ao = np.zeros(len(verts))
for i, dd in enumerate([.6, 1.2, 2.4, 4.8, 9.6]): ao += np.clip(dd - volAt(verts + vn*dd), 0, None)/dd/2**i
ao = np.clip(1 - ao*.9, .05, 1)
print("ao", round(float(ao.mean()), 2), "canal mean", round(float(ao[top[:, 0] == 10].mean()), 2), f"{time.time() - T0:.0f}s")
# ---- export: positions (16-bit over the box), parts and weights (bytes), occlusion (byte), triangles (32-bit), as base64 text ----
lo_ = verts.min(0); hi_ = verts.max(0); q16 = np.round((verts - lo_)/(hi_ - lo_)*65535).astype(np.uint16)
blob = q16.tobytes() + top.astype(np.uint8).tobytes() + np.round(tw*255).astype(np.uint8).tobytes() + np.round(ao*255).astype(np.uint8).tobytes()
pad = (-len(blob)) % 4; blob += b"\0"*pad + faces.astype(np.uint32).tobytes()
import base64; open(OUT + ".txt", "w").write(base64.b64encode(blob).decode())
json.dump({"nv": int(len(verts)), "nt": int(len(faces)), "lo": lo_.tolist(), "hi": hi_.tolist(), "pad": pad, "ref": REF, "len": LT}, open(OUT + ".json", "w"))
print("saved", len(blob)/1e6, "MB raw", f"{time.time() - T0:.0f}s")
