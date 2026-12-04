# Renders the 3D vulva built by geom3d.py in Cycles, from several angles.
# Skin: random-walk subsurface scattering with the mean free paths measured for human skin (red about 3.7 mm, green 1.4, blue 0.7:
# Jensen et al. 2001), a melanin and blood mottle, pores and fine wrinkles as surface relief, a faint sheen from vellus hair, and an oil
# film that varies. Mucosa: thinner and redder, scattering further, smooth and wet. Fluids carry the properties the simulation gives
# each kind: her own fluid clear and water-thin (95% water, glossy); "cream" white, thick and only half translucent.
import bpy, sys, math, numpy as np
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
D = np.load(argv[0]); OUTP = argv[1]; RES = int(argv[2]) if len(argv) > 2 else 700; SPP = int(argv[3]) if len(argv) > 3 else 48; VIEWS = (argv[4] if len(argv) > 4 else "front,three,low,close").split(",")
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mesh(name, v, f, attrs=None, smooth=True):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", (np.arange(len(f))*3).astype(np.int32)); me.polygons.foreach_set("loop_total", np.full(len(f), 3, np.int32))
    me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.full(len(f), smooth))
    for k, (typ, val) in (attrs or {}).items():
        if typ == "col": a = me.color_attributes.new(k, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set("color", np.concatenate([val, np.ones((len(v), 1))], 1).astype(np.float32).ravel())
        else: a = me.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set("value", val.astype(np.float32))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob
body = mesh("body", D["verts"], D["faces"], {"col": ("col", D["col"]), "muc": ("f", D["muc"]), "wet": ("f", D["wet"])})
def node(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n
def link(nt, a, b): nt.links.new(a, b)
# ---- skin ----
m = bpy.data.materials.new("skin"); nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
ac = node(nt, "ShaderNodeAttribute", attribute_name="col"); am = node(nt, "ShaderNodeAttribute", attribute_name="muc"); aw = node(nt, "ShaderNodeAttribute", attribute_name="wet")
tc = node(nt, "ShaderNodeTexCoord")
# melanin and blood: slow mottling of the colour, a few percent either way
mot = node(nt, "ShaderNodeTexNoise", Scale=180., Detail=4., Roughness=.6); link(nt, tc.outputs["Object"], mot.inputs["Vector"])
mr = node(nt, "ShaderNodeMapRange"); mr.inputs["To Min"].default_value = .93; mr.inputs["To Max"].default_value = 1.06; link(nt, mot.outputs["Fac"], mr.inputs["Value"])
mul = node(nt, "ShaderNodeMix", data_type='RGBA', blend_type='MULTIPLY'); mul.inputs["Factor"].default_value = 1.
link(nt, ac.outputs["Color"], mul.inputs["A"]); cr = node(nt, "ShaderNodeCombineColor"); [link(nt, mr.outputs["Result"], cr.inputs[i]) for i in range(3)]; link(nt, cr.outputs["Color"], mul.inputs["B"])
link(nt, mul.outputs["Result"], bs.inputs["Base Color"])
bs.subsurface_method = 'RANDOM_WALK_SKIN'; bs.inputs["Subsurface Weight"].default_value = 1.
# scattering radius: skin's measured mean free paths; mucosa scatters further and redder
rs = node(nt, "ShaderNodeMix", data_type='VECTOR'); rs.inputs["A"].default_value = (3.67, 1.37, .68); rs.inputs["B"].default_value = (4.6, 1.5, .7); link(nt, am.outputs["Fac"], rs.inputs["Factor"]); link(nt, rs.outputs["Result"], bs.inputs["Subsurface Radius"])
bs.inputs["Subsurface Scale"].default_value = .0006
# roughness: skin about .45 with an uneven oil film; mucosa smooth; wet slick
oil = node(nt, "ShaderNodeTexNoise", Scale=60., Detail=3.); link(nt, tc.outputs["Object"], oil.inputs["Vector"])
r1 = node(nt, "ShaderNodeMapRange"); r1.inputs["To Min"].default_value = .36; r1.inputs["To Max"].default_value = .55; link(nt, oil.outputs["Fac"], r1.inputs["Value"])
rmx = node(nt, "ShaderNodeMix", data_type='FLOAT'); rmx.inputs["B"].default_value = .14; link(nt, am.outputs["Fac"], rmx.inputs["Factor"]); link(nt, r1.outputs["Result"], rmx.inputs["A"])
rw = node(nt, "ShaderNodeMix", data_type='FLOAT'); rw.inputs["B"].default_value = .05; link(nt, aw.outputs["Fac"], rw.inputs["Factor"]); link(nt, rmx.outputs["Result"], rw.inputs["A"]); link(nt, rw.outputs["Result"], bs.inputs["Roughness"])
# a water film on wet areas: a clear coat
cw = node(nt, "ShaderNodeMath", operation='MULTIPLY'); cw.inputs[1].default_value = .55; link(nt, aw.outputs["Fac"], cw.inputs[0]); link(nt, cw.outputs["Value"], bs.inputs["Coat Weight"])
bs.inputs["Coat Roughness"].default_value = .03; bs.inputs["Coat IOR"].default_value = 1.33
# vellus sheen on skin only
sh = node(nt, "ShaderNodeMath", operation='SUBTRACT'); sh.inputs[0].default_value = .18; link(nt, am.outputs["Fac"], sh.inputs[1]); link(nt, sh.outputs["Value"], bs.inputs["Sheen Weight"]); bs.inputs["Sheen Roughness"].default_value = .35
# relief: pores (cells about a third of a millimetre), fine wrinkles stretched across, a little noise; much less on the mucosa
por = node(nt, "ShaderNodeTexVoronoi", Scale=3000., feature='SMOOTH_F1'); link(nt, tc.outputs["Object"], por.inputs["Vector"])
mp = node(nt, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1., 5., 1.); link(nt, tc.outputs["Object"], mp.inputs["Vector"])
wr = node(nt, "ShaderNodeTexNoise", Scale=900., Detail=5., Roughness=.65); link(nt, mp.outputs["Vector"], wr.inputs["Vector"])
fine = node(nt, "ShaderNodeTexNoise", Scale=5000., Detail=2.); link(nt, tc.outputs["Object"], fine.inputs["Vector"])
h1 = node(nt, "ShaderNodeMath", operation='MULTIPLY_ADD'); h1.inputs[1].default_value = .6; link(nt, por.outputs["Distance"], h1.inputs[0]); link(nt, wr.outputs["Fac"], h1.inputs[2])
h2 = node(nt, "ShaderNodeMath", operation='MULTIPLY_ADD'); h2.inputs[1].default_value = .3; link(nt, fine.outputs["Fac"], h2.inputs[0]); link(nt, h1.outputs["Value"], h2.inputs[2])
bump = node(nt, "ShaderNodeBump", Distance=.00006); link(nt, h2.outputs["Value"], bump.inputs["Height"])
bst = node(nt, "ShaderNodeMapRange"); bst.inputs["To Min"].default_value = .55; bst.inputs["To Max"].default_value = .06; link(nt, am.outputs["Fac"], bst.inputs["Value"]); link(nt, bst.outputs["Result"], bump.inputs["Strength"])
link(nt, bump.outputs["Normal"], bs.inputs["Normal"])
body.data.materials.append(m)
# ---- fluids ----
def fluidMat(name, col, cream):
    fm = bpy.data.materials.new(name); b = fm.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["IOR"].default_value = 1.335
    if cream: b.inputs["Roughness"].default_value = .22; b.inputs["Subsurface Weight"].default_value = .8; b.inputs["Subsurface Radius"].default_value = (.6, .55, .5); b.inputs["Subsurface Scale"].default_value = .0008; b.inputs["Transmission Weight"].default_value = .25; b.inputs["Coat Weight"].default_value = .6; b.inputs["Coat Roughness"].default_value = .05
    else: b.inputs["Roughness"].default_value = .015; b.inputs["Transmission Weight"].default_value = 1.
    return fm
def lin(h): h = h.lstrip("#"); c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)]); return tuple(np.where(c <= .04045, c/12.92, ((c + .055)/1.055)**2.4))
own = fluidMat("own", lin("#eef4f6"), False); crm = fluidMat("cream", lin("#f4efe2"), True)
if len(D["fv"]): o = mesh("own", D["fv"], D["ff"]); o.data.materials.append(own)
if len(D["cv"]): o = mesh("cream", D["cv"], D["cf"]); o.data.materials.append(crm)
for k, stt in enumerate(D["st"]):
    cu = bpy.data.curves.new(f"strand{k}", 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.; cu.bevel_resolution = 4; sp = cu.splines.new('NURBS'); sp.points.add(len(stt) - 1)
    for i, p in enumerate(stt): sp.points[i].co = (*p[:3], 1); sp.points[i].radius = float(p[3])
    sp.use_endpoint_u = True; sp.order_u = 4; o = bpy.data.objects.new(f"strand{k}", cu); sc.collection.objects.link(o); cu.materials.append(own)
# ---- hair ----
H = D["hair"]
if len(H):
    hc = bpy.data.hair_curves.new("pubic"); n, K = H.shape[:2]; hc.add_curves([K]*n); hc.attributes["position"].data.foreach_set("vector", H.astype(np.float32).ravel())
    ra = hc.attributes.new("radius", 'FLOAT', 'POINT'); ra.data.foreach_set("value", D["hrad"].astype(np.float32).ravel())
    ho = bpy.data.objects.new("pubic", hc); sc.collection.objects.link(ho)
    hm = bpy.data.materials.new("hair"); hn = hm.node_tree.nodes; out = hn["Material Output"]
    for nd in list(hn):
        if nd != out: hn.remove(nd)
    hb = hn.new("ShaderNodeBsdfHairPrincipled"); hb.parametrization = 'COLOR'; hb.inputs["Color"].default_value = (*(D["hairc"]*.75), 1); hb.inputs["Roughness"].default_value = .35
    hm.node_tree.links.new(hb.outputs[0], out.inputs["Surface"]); hc.materials.append(hm)
# ---- light: a soft key from above one side, a fill, a top light that shows what is wet, a rim ----
def area(loc, size, power, col=(1, .97, .93), tgt=(0, -.01, 0)):
    l = bpy.data.lights.new("a", 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new("a", l); o.location = loc; sc.collection.objects.link(o)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y')
area((-.24, .22, .30), .30, 2.4); area((.30, -.08, .28), .45, .8, (.95, .97, 1)); area((.02, .26, .22), .12, 1.1, (1, 1, 1)); area((0, .32, .06), .2, .5)
w = bpy.data.worlds.new("w"); sc.world = w; w.color = (.012, .011, .01)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 8; sc.cycles.glossy_bounces = 4; sc.cycles.diffuse_bounces = 3
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'
L = D["land"]; yI, yG, yF = L[3], L[1], L[4]
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.rotation_mode = 'QUATERNION'
VW = {"front": ((0, -.045, .34), (0, -.012, 0), 85, 1.2, 11), "three": ((-.135, -.055, .27), (0, -.006, -.002), 95, 1.2, 11), "low": ((.02, -.24, .17), (0, (yI + yG)/2, -.004), 100, 1.0, 13),
      "close": ((-.03, -.045, .17), (0, (yI + yG)/2 - .002, -.003), 100, 1.0, 9)}
for v in VIEWS:
    loc, tgt, lens, asp, fs = VW[v]; cam.location = loc; cam.rotation_quaternion = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y'); cam.data.lens = lens
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length; cam.data.dof.aperture_fstop = fs
    sc.render.resolution_x = RES; sc.render.resolution_y = int(RES*asp); sc.render.filepath = f"{OUTP}_{v}.png"; bpy.ops.render.render(write_still=True); print("rendered", v)
