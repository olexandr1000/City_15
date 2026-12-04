# A test: one adult woman's vulva from the City 15 simulation, built in Blender from her own parameters (vulvaGenes: inner-lip width,
# asymmetry, ruffling and edge, hood, glans, outer-lip fullness and shape and parting, perineum length, colour family and pigment
# pattern, grooming), in real units (metres). Sizes follow the clinical measurement studies the simulation uses (Lloyd et al. 2005;
# Kreklau et al. 2018): outer labia about 7-12 cm long, inner labia 0.7-5 cm wide, clitoral glans 3-10 mm, clitoris to urethra about
# 2.8 cm, perineum 1.5-5.5 cm. The surface is a dense height field seen from the front (the examination view), made as a smooth union
# of the parts, so the creases between them form where real tissue meets. Adults only.
import bpy, json, sys, math, numpy as np
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
P = json.load(open(argv[0])); OUT = argv[1]; RES = int(argv[2]) if len(argv) > 2 else 900; SPP = int(argv[3]) if len(argv) > 3 else 64; GRID = int(argv[4]) if len(argv) > 4 else 640
assert P["age"] >= 18
V = P["v"]; sg = V["sg"]; rng = np.random.default_rng(V.get("mseed", 1))
def hexlin(h):
    h = h.lstrip("#"); c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c/12.92, ((c + .055)/1.055)**2.4)
def mix(a, b, t): t = np.asarray(t)[..., None] if np.ndim(t) else t; return a*(1 - t) + b*t
def smax(a, b, k):
    # smooth union: where two soft parts meet, a rounded crease instead of a sharp seam
    h = np.clip(.5 + .5*(a - b)/k, 0, 1); return a*h + b*(1 - h) + k*h*(1 - h)
def ss(e0, e1, x): t = np.clip((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t)

# ---- her measurements ----
fatF = float(np.clip(.6 + (P["fat"] - 15)/25, .5, 1.4))
cl = V["cleftL"]
yA = .040                                          # the anterior commissure, where the outer labia meet below the mons
Lh = (.010 + .012*V["hood"]*V["hoodL"])*cl         # the hood, from the commissure to the glans
yG = yA - .006 - Lh                                # the glans
rG = .0025*V["glans"]*1.15 + .0008                 # its radius (glans width 3-10 mm)
yU = yG - .026*cl                                  # the urethral opening, about 2.8 cm below the clitoris
yI = yU - .013*cl                                  # the centre of the vaginal opening
yF = yI - .011*cl                                  # the posterior fourchette
yP = yF - .004                                     # the posterior commissure
yAn = yF - V["per"]/100                            # the anus, the perineum's length below
lmW = (5 + V["lm"]*31)*V["wid"]/19/100*1.25        # inner labia: how far each stands from the floor between them (metres)
thick = .0011*V["thick"]                           # the inner lip's half-thickness at its base
majA = .0135*V["majF"]*max(.8, fatF)*{"full": 1.25, "flat": .72, "avg": 1, "long": .95}[V["majSh"]]*fatF
gap = V["gap"]; gapT = 1.4 if V["gapSh"] == "top" else .7 if V["gapSh"] == "bottom" else 1
print("glans r mm", round(rG*1000, 1), "inner lip mm", round(lmW*1000, 1), "outer lip height mm", round(majA*1000, 1), "perineum cm", round(V["per"], 1), "anus y", round(yAn, 3))

# ---- the surface ----
NX, NY = GRID, int(GRID*1.25); X0, X1, Y0, Y1 = -.066, .066, -.088, .077
xs = np.linspace(X0, X1, NX); ys = np.linspace(Y0, Y1, NY); X, Y = np.meshgrid(xs, ys)
ax = np.abs(X)
# the pelvis: a gentle curve; the inner thighs turn away past the outer labia; the buttocks rise either side of the perineum; the mons
xf = .041 + .005*fatF
z0 = -((Y + .01)/.13)**2*.012 + np.clip((ax - xf)/.03, 0, None)**2*.02 - .0022*np.exp(-((ax - xf)/.0045)**2)*ss(yAn - .01, yP, Y)
z0 += .011*np.clip((Y - yP + .006)/-.04, 0, 1)**1.2*np.clip(ax/.035, 0, 1.6)**2
mons = .015*V["monsHi"]*fatF*np.exp(-((Y - .068)/.034)**2)*np.exp(-(X/.052)**2); z0 = z0 + mons
# the outer labia: two long soft pads that part in the middle; flat ones low, full ones round
env = np.clip(np.sin(np.pi*np.clip((Y - (yP - .012))/((yA + .012) - (yP - .012)), 0, 1)), 0, 1)**.6
sep = (.0018 + gap*.0055)*(1 + (gapT - 1)*np.clip((Y - (yA + yP)/2)/((yA - yP)/2), -1, 1))*env + .0007
wM = .011*(.8 + .25*fatF)
maj = np.zeros_like(X)
for s, asy in ((-1, 1 - V["majAsym"]), (1, 1 + V["majAsym"])):
    xc = s*(sep + wM)
    u = (X - xc)/wM
    bump = np.clip(1 - u**2, 0, None)**1.4
    # the inner face falls steeply into the cleft; the outer face slopes gently to the thigh
    inner = np.where(s*(X - xc) < 0, np.clip(1 - (u*1.35)**2, 0, None)**1.2, bump)
    maj = np.maximum(maj, majA*asy*inner*env)
z = z0 + maj
# the cleft: the floor between the lips, set back; deepest at the vaginal opening
cleftE = ss(yP - .004, yP + .004, Y)*ss(yA + .006, yA - .004, Y)
floor = z0 - .0045 - .002*np.exp(-((Y - yI)/.012)**2)
trough = np.exp(-(X/(sep + .0012))**2)*cleftE
z = z*(1 - trough) + floor*trough
# the inner labia: a thin fold each side, rising from the floor, ruffled along the edge, widest high (flare), meeting under the glans as
# the frenulum and fading into the fourchette behind
pk = {"top": .32, "bottom": .68, "even": .5}[V["flare"]]
yT, yB = yG + .002, yF + .003
tt = np.clip((yT - Y)/(yT - yB), 0, 1)
inLip = (Y < yT + .002) & (Y > yB - .004)
uu = np.where(tt < pk, tt/(2*pk), .5 + (tt - pk)/(2*(1 - pk)))
lenv = np.clip(np.sin(np.pi*uu), 0, 1)**.75
minor = np.full_like(X, -1.0)
for s, k0 in ((-1, 0), (1, 1)):
    a = 1 + s*V["asym"]*.6
    ruf = V["ruf"]*(.65 + sg[8 + k0]*.7)
    wob = (ruf*.18*np.sin(tt*np.pi*(4 + ruf*8) + s*1.3 + V["asym"]*5) + .06*np.sin(tt*47.3 + sg[4 + k0]*40)*np.sin(tt*19.7 + sg[6 + k0]*30))
    H = lmW*a*lenv*(1 + wob)
    # where the fold stands: close to the midline, leaning out a little as it rises; a little wavy along its length
    xb = s*(.0022 + .0018*lenv + .0007*np.sin(tt*np.pi*3 + sg[10 + k0]*6)*ruf + sep*.25)
    w = thick*(.55 + .45*lenv)
    dd = (X - xb)*s
    prof = np.where(dd < 0, np.sqrt(np.clip(1 - (dd/(w*.9))**2, 0, None)), np.exp(-(dd/(w*2.4 + lmW*a*.22))**2))
    # fine wrinkling across the lip, more in some women
    wrk = sum(np.sin((Y - yB)*2*np.pi/l_ + np.sin(Y*f_ + k0)*1.5 + p_) for l_, f_, p_ in ((.0019, 700, 0), (.0031, 430, 1.7), (.0011, 1100, 3.1)))/3
    prof = prof*(1 + (.008 + .035*V["wr"])*wrk)
    # the fold's top: rounded over (a thick-edged lip rolls; a thin one is a sharp edge)
    ridge = floor + H*prof + .0006*lenv
    ridge = np.where(inLip & (prof > 0), ridge, -1)
    minor = np.maximum(minor, ridge)
z = smax(z, minor, .0009)
# the hood: a soft fold over the glans, from the commissure down; a double hood has a second fold outside the first
yHc = (yA + .001 + yG + rG*.2)/2; Lhh = (yA + .001 - (yG + rG*.2))/2 + .001
wh = .0036*V["hood"] + .0013
hd = np.clip(1 - (X/wh)**2 - ((Y - yHc)/Lhh)**2, 0, None)
hood = floor + .0028*hd**.7*(1 + .05*np.sin((Y - yHc)*2*np.pi/.0013 + 2*np.sin(X*1500))) - .0004*np.exp(-(X/.0006)**2)*hd
if V.get("dbl"):
    wh2 = wh*1.55; hood2 = floor + .0042*np.sqrt(np.clip(1 - (X/wh2)**2 - ((Y - yHc - .001)/(Lhh*1.05))**2, 0, None)); hood = smax(hood, hood2 - .0004, .0007)
z = smax(z, np.where(hood > floor + 1e-5, hood, -1), .0008)
# the glans, peeping out under the hood's edge
dg = np.sqrt(X**2 + (Y - yG)**2)
glans = floor + .0009 + np.sqrt(np.clip(rG**2 - dg**2, 0, None))*.8
z = smax(z, np.where(dg < rG, glans, -1), .0004)
# the frenulum: two small ridges from under the glans to the inner lips
for s in (-1, 1):
    fy = np.clip((yG - Y)/.007, 0, 1)
    fr = floor + .0009*np.clip(1 - ((X - s*(.0012 + .0018*fy))/.0007)**2, 0, None)*np.sin(np.pi*fy)
    z = smax(z, np.where((Y < yG) & (Y > yG - .007), fr, -1), .0004)
# the urethral opening: a small raised papilla with a slit
du = np.sqrt((X/.0012)**2 + ((Y - yU)/.0018)**2)
z += .0007*np.exp(-du**2*.6)*cleftE - .0011*np.exp(-((X/.00028)**2 + ((Y - yU)/.0011)**2))
# the vaginal opening: a deep, dark ellipse; after births the hymen is reduced to small tags round the rim (carunculae myrtiformes)
rx, ry = .0034, .0078
dI = np.sqrt((X/rx)**2 + ((Y - yI)/ry)**2)
z -= .0075*np.clip(1 - dI, 0, None)**1.1*cleftE
z -= .004*np.exp(-((X/.00045)**2 + ((Y - yI)/.0062)**2))*cleftE
ang = np.arctan2(Y - yI, X)
tags = 0
for i in range(7 if P["parity"] else 0):
    a0 = rng.uniform(-np.pi, np.pi); tags = tags + .0016*rng.uniform(.6, 1.2)*np.exp(-((ang - a0 + np.pi) % (2*np.pi) - np.pi)**2/.05)*np.exp(-((dI - 1.02)/.09)**2)
z += tags*cleftE
# the fossa navicularis and fourchette: a shallow hollow behind the opening, then the skin bridge
z -= .0012*np.exp(-((X/.004)**2 + ((Y - (yF + .004))/.003)**2))
# the perineum: the raphe down the middle; the anus: a puckered ring of radial folds, pulled in
per = (Y < yP) & (Y > yAn + .006)
z += .00035*V["raphe"]*np.exp(-(X/.0009)**2)*per
dA = np.sqrt(X**2 + (Y - yAn)**2); aA = np.arctan2(Y - yAn, X)
fold = np.cos(aA*11 + 1.3 + .6*np.sin(aA*3 + sg[3]*6))
z -= .0035*np.exp(-(dA/.0055)**2) - .00028*fold*np.exp(-((dA - .0042)/.0028)**2)*np.clip(dA/.0015, 0, 1)
z -= .0022*np.exp(-(dA/.0011)**2)
# fine relief: the skin is never quite smooth at this scale
rel = np.zeros_like(X)
for i in range(14):
    th = rng.uniform(0, np.pi); f = rng.uniform(250, 900); rel += np.sin((X*np.cos(th) + Y*np.sin(th))*f + rng.uniform(0, 6.3))/14
z += .00009*rel*(1 - trough*cleftE)

# ---- colour and the mucosa mask ----
skin = hexlin(P["skinHex"]); hue = [hexlin(h) for h in P["hue"]]; pigC = hexlin(P["pig"])
dark = hexlin("#5a3426"); warm = hexlin("#8a4a30")
# vulvar skin is darker than the body's (hormonal pigmentation), warmer in some women; darker still toward the perineum and anus
vskin = mix(skin, mix(dark, warm, V["majWarm"]), .22 + V["majPig"]*.35)
C = np.broadcast_to(skin, X.shape + (3,)).copy()
genit = np.exp(-(X/.045)**2)*ss(yAn - .02, yAn, Y)*ss(.07, .03, Y)
C = mix(C, vskin, genit*.9)
C = mix(C, mix(vskin, dark, .35), np.exp(-(X/.02)**2)*np.clip((yP - Y)/.03, 0, 1)*.7)
# mucosa: from Hart's line inward the inner lips and the vestibule are moist, thin, unkeratinised; colour from her hue family
hgt = np.clip((z - floor)/np.maximum(lmW, .002), 0, 1.4)
inMin = (minor > z - .0002) & inLip
muc = np.clip(trough*1.3, 0, 1)*cleftE
mucC = mix(hue[0], hexlin("#c25a5e"), .25)
C = mix(C, mucC, muc*.92)
# the inner labia: her colour, deeper toward the edge or paler at it (her pigment pattern), with a little of her edge pigment
lipBase = mix(hue[1], hue[0], .35)
pigE = {"edge": 1, "even": .4, "two": .75, "mottle": .55, "pale": -.35}[V["pigPat"]]
edgeT = np.clip(hgt, 0, 1)
lipC = mix(lipBase, pigC if pigE > 0 else mix(hue[0], hexlin("#e8c0b8"), .6), (abs(pigE)*V["pig"]*1.4 + .08)*edgeT**1.4)
C = np.where(inMin[..., None], lipC, C)
# the hood and glans: hood skin like the lips' outer face, glans pinker and glossier
hoodM = (hood > z - .0002) & (hood > floor + 1e-5)
C = np.where(hoodM[..., None], mix(mix(lipBase, vskin, .4), C, np.clip(1 - hd*3, 0, 1)), C)
C = np.where((dg < rG*.98)[..., None], mix(hue[0], hexlin("#d07a80"), .4), C)
muc = np.maximum(muc, (dg < rG)*1.0); muc = np.where(inMin, np.maximum(muc, np.clip(1 - edgeT*.5, .5, 1)), muc)
# deep inside the opening: darker red, then shadowed
C = mix(C, hexlin("#7a2228"), np.clip(1 - dI, 0, 1)*cleftE*.85)
C = mix(C, mix(vskin, hexlin(P["an"]["brown"]), .6), np.exp(-(dA/.007)**2)*.7)
# moles: small, round, dark
for i in range(int(V.get("moles", 0))):
    mx, my = rng.uniform(-.04, .04), rng.uniform(yP, .06)
    if abs(mx) < .01: mx += .015*np.sign(mx + 1e-6)
    C = mix(C, hexlin("#3a2216"), np.exp(-(((X - mx)**2 + (Y - my)**2)/(.0011**2))**2)*.9)
# a faint mottling of the skin
C = C*(1 + .05*np.sin(X*310 + np.sin(Y*260)*1.5)[..., None]*np.sin(Y*290 + .7)[..., None])

# ---- the mesh ----
verts = np.stack([X.ravel(), Y.ravel(), z.ravel()], 1).astype(np.float32)
ii = np.arange(NX*NY).reshape(NY, NX)
quads = np.stack([ii[:-1, :-1].ravel(), ii[:-1, 1:].ravel(), ii[1:, 1:].ravel(), ii[1:, :-1].ravel()], 1)
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new("vulva")
me.vertices.add(len(verts)); me.vertices.foreach_set("co", verts.ravel())
me.loops.add(quads.size); me.loops.foreach_set("vertex_index", quads.ravel().astype(np.int32))
me.polygons.add(len(quads)); me.polygons.foreach_set("loop_start", (np.arange(len(quads))*4).astype(np.int32)); me.polygons.foreach_set("loop_total", np.full(len(quads), 4, np.int32))
me.update(calc_edges=True); me.validate()
me.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
col = me.color_attributes.new("col", 'FLOAT_COLOR', 'POINT'); col.data.foreach_set("color", np.concatenate([np.clip(C.reshape(-1, 3), 0, 1), np.ones((NX*NY, 1))], 1).astype(np.float32).ravel())
mm = me.attributes.new("muc", 'FLOAT', 'POINT'); mm.data.foreach_set("value", np.clip(muc, 0, 1).ravel().astype(np.float32))
ob = bpy.data.objects.new("vulva", me); bpy.context.scene.collection.objects.link(ob)
sol = ob.modifiers.new("solid", 'SOLIDIFY'); sol.thickness = .02; sol.offset = -1
# skin: subsurface scattering in real units (light travels a few millimetres in skin, red furthest), a fine pore texture; the mucosa
# wetter, glossier and more translucent
mat = bpy.data.materials.new("skin"); nt = mat.node_tree; N = nt.nodes; Lk = nt.links
bs = N["Principled BSDF"]
ac = N.new("ShaderNodeAttribute"); ac.attribute_name = "col"; am = N.new("ShaderNodeAttribute"); am.attribute_name = "muc"
Lk.new(ac.outputs["Color"], bs.inputs["Base Color"])
bs.inputs["Subsurface Weight"].default_value = .55; bs.inputs["Subsurface Radius"].default_value = (1.0, .32, .16); bs.inputs["Subsurface Scale"].default_value = .0035
bs.subsurface_method = 'RANDOM_WALK_SKIN'
rgh = N.new("ShaderNodeMapRange"); rgh.inputs["To Min"].default_value = .5; rgh.inputs["To Max"].default_value = .2; Lk.new(am.outputs["Fac"], rgh.inputs["Value"]); Lk.new(rgh.outputs["Result"], bs.inputs["Roughness"])
coat = N.new("ShaderNodeMath"); coat.operation = 'MULTIPLY'; coat.inputs[1].default_value = .45; Lk.new(am.outputs["Fac"], coat.inputs[0]); Lk.new(coat.outputs["Value"], bs.inputs["Coat Weight"]); bs.inputs["Coat Roughness"].default_value = .1
tc = N.new("ShaderNodeTexCoord")
nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2600; nz.inputs["Detail"].default_value = 6; Lk.new(tc.outputs["Object"], nz.inputs["Vector"])
vo = N.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 4200; Lk.new(tc.outputs["Object"], vo.inputs["Vector"])
mxb = N.new("ShaderNodeMath"); mxb.operation = 'ADD'; Lk.new(nz.outputs["Fac"], mxb.inputs[0]); Lk.new(vo.outputs["Distance"], mxb.inputs[1])
bump = N.new("ShaderNodeBump"); bump.inputs["Distance"].default_value = .00012
bstr = N.new("ShaderNodeMapRange"); bstr.inputs["To Min"].default_value = .35; bstr.inputs["To Max"].default_value = .08; Lk.new(am.outputs["Fac"], bstr.inputs["Value"]); Lk.new(bstr.outputs["Result"], bump.inputs["Strength"])
Lk.new(mxb.outputs["Value"], bump.inputs["Height"]); Lk.new(bump.outputs["Normal"], bs.inputs["Normal"])
ob.data.materials.append(mat)

# ---- pubic hair: curly, coarse, lying close to the skin; on the mons and the outer faces of the outer labia, sparse on the perineum ----
def zat(px, py):
    i = np.clip(((py - Y0)/(Y1 - Y0)*(NY - 1)).astype(int), 0, NY - 1); j = np.clip(((px - X0)/(X1 - X0)*(NX - 1)).astype(int), 0, NX - 1); return z[i, j]
groom = V["groom"]
if groom != "shaved":
    nH = 5200 if groom == "natural" else 4000
    px = rng.uniform(-.06, .06, nH*3); py = rng.uniform(yAn - .01, .077, nH*3)
    # density: the female pattern (a flat upper border on the mons), the outer labia, thinning onto the thighs and perineum; none on the
    # inner lips or in the cleft
    d = np.exp(-(px/.05)**4)*np.where(py > yA - .005, np.clip((.075 - py)/.01, 0, 1)*np.clip(1 - (np.abs(px)/(.05 - (py - yA)*.25))**4, 0, 1), 1.0)
    inCl = (py > yP - .006) & (py < yA + .002)
    d *= np.where(inCl, np.clip((np.abs(px) - (.0045 + gap*.004))/.005, 0, 1)**1.5, 1)
    d *= np.where(py < yP, .12 + .3*np.clip((np.abs(px) - .008)/.015, 0, 1)*np.clip((py - yAn)/.02, 0, 1), 1)*np.where(np.sqrt(px**2 + (py - yAn)**2) < .006, 0, 1)
    d *= np.clip(1 - (np.abs(px) - xf + .003)/.007, 0, 1)
    d *= np.where(inCl, np.clip((np.abs(px) - .006)/.008, .25, 1), 1)
    keep = rng.uniform(0, 1, nH*3) < d; px, py = px[keep][:nH], py[keep][:nH]; n = len(px)
    L = (rng.uniform(.016, .04, n) if groom == "natural" else rng.uniform(.004, .009, n))
    K = 14
    hc = bpy.data.hair_curves.new("pubic"); hc.add_curves([K]*n)
    pts = np.zeros((n, K, 3), np.float32)
    # direction: down and in on the mons, out and down on the labia; each hair lies at a low angle and curls in a loose helix
    dirx = np.where(py > yA, -np.sign(px)*.25, np.sign(px)*.55) + rng.normal(0, .35, n); diry = np.where(py > yA, -1.0, -.6) + rng.normal(0, .3, n)
    nrm = np.sqrt(dirx**2 + diry**2) + 1e-9; dirx, diry = dirx/nrm, diry/nrm
    cr = rng.uniform(.0016, .0034, n); pitch = rng.uniform(.003, .006, n); ph0 = rng.uniform(0, 2*np.pi, n); lift = rng.uniform(.22, .55, n)
    for k in range(K):
        t = k/(K - 1); s_ = L*t; turns = s_/pitch*2*np.pi + ph0
        bx = px + dirx*s_*.75 + (-diry)*cr*np.sin(turns)*min(1, t*4); by = py + diry*s_*.75 + dirx*cr*np.sin(turns)*min(1, t*4)
        bz = zat(bx, by) + .0003 + s_*lift*(1 - t*.5) + cr*.6*(np.cos(turns) + 1)*min(1, t*4)
        pts[:, k] = np.stack([bx, by, bz], 1)
    hc.attributes["position"].data.foreach_set("vector", pts.ravel())
    rad = hc.attributes.new("radius", 'FLOAT', 'POINT'); rad.data.foreach_set("value", (np.linspace(1, .35, K)[None, :]*rng.uniform(.000045, .00007, n)[:, None]).astype(np.float32).ravel())
    hob = bpy.data.objects.new("pubic", hc); bpy.context.scene.collection.objects.link(hob)
    hm = bpy.data.materials.new("hair"); hn = hm.node_tree.nodes; out = hn["Material Output"]
    for nd in list(hn):
        if nd != out: hn.remove(nd)
    hb = hn.new("ShaderNodeBsdfHairPrincipled"); hb.parametrization = 'COLOR'
    HC = {"black": "#1b1613", "darkbrown": "#36261b", "brown": "#5a3f2c", "auburn": "#77391f", "red": "#a2481f", "darkblond": "#8a6a3d", "blond": "#c7a66a"}
    hb.inputs["Color"].default_value = (*(hexlin(HC.get(P["hair"], "#36261b"))*.75), 1); hb.inputs["Roughness"].default_value = .35
    for k_, v_ in (("Random Color", .15), ("Random Roughness", .2)):
        if k_ in hb.inputs: hb.inputs[k_].default_value = v_
    hm.node_tree.links.new(hb.outputs[0], out.inputs["Surface"]); hc.materials.append(hm)
    print("hairs", n)

# ---- camera and light: an examination view, soft and even, like a clinic lamp ----
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.render.resolution_x = RES; sc.render.resolution_y = int(RES*1.2); sc.render.filepath = OUT; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 85
cam.location = (0, -.045, .34); tgt = np.array([0, -.012, 0]); d = tgt - np.array(cam.location)
from mathutils import Vector
cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = Vector(d).to_track_quat('-Z', 'Y')
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = float(np.linalg.norm(d)); cam.data.dof.aperture_fstop = 11
def area(loc, size, power, col=(1, .97, .93)):
    l = bpy.data.lights.new("a", 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new("a", l); o.location = loc; sc.collection.objects.link(o)
    dv = -np.array(loc); o.rotation_euler = (0, 0, 0); o.rotation_mode = 'QUATERNION'
    from mathutils import Vector
    o.rotation_quaternion = Vector(dv).to_track_quat('-Z', 'Y')
area((-.24, .22, .30), .30, 2.6)
area((.30, -.08, .28), .45, .8, (.95, .97, 1))
area((0, .32, .08), .2, .6)
w = bpy.data.worlds.new("w"); sc.world = w; w.color = (.012, .011, .01)
bpy.ops.render.render(write_still=True)
print("done", OUT)
