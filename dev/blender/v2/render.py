# Render a mesh exported by the v2 engine (pos.bin float32 xyz in mm, idx.bin uint32, optional col.bin float32 rgb) from named cameras.
# usage: bl/bin/python render.py <prefix> <cams> [width] [samples]   cams: comma list of name=ex,ey,ez:tx,ty,tz (mm, in the model frame)
import bpy, numpy as np, sys
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
pre, cams = a[0], a[1]; W = int(a[2]) if len(a) > 2 else 520; SPP = int(a[3]) if len(a) > 3 else 12
P = np.fromfile(pre + "_pos.bin", np.float32).reshape(-1, 3)/1000; I = np.fromfile(pre + "_idx.bin", np.uint32).reshape(-1, 3)
try: C = np.fromfile(pre + "_col.bin", np.float32).reshape(-1, 3)
except Exception: C = None
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
me = bpy.data.meshes.new("m"); me.vertices.add(len(P)); me.vertices.foreach_set("co", P.ravel()); me.loops.add(I.size); me.loops.foreach_set("vertex_index", I.ravel().astype(np.int32))
me.polygons.add(len(I)); me.polygons.foreach_set("loop_start", (np.arange(len(I))*3).astype(np.int32)); me.polygons.foreach_set("loop_total", np.full(len(I), 3, np.int32)); me.update(calc_edges=True)
me.polygons.foreach_set("use_smooth", np.ones(len(I), bool))
# vertex normals weighted by face area (as three.js does in the viewer): a sliver triangle then has no say in the shading (weighted by
# angle, as Blender does by default, a nearly flat triangle swings the normal at its wide corner and shows as a glint)
_fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]).astype(np.float64); _vn = np.zeros((len(P), 3))
for _k in range(3): np.add.at(_vn, I[:, _k], _fn)
_vn /= np.maximum(np.linalg.norm(_vn, axis=1, keepdims=True), 1e-20)
try: me.normals_split_custom_set_from_vertices([tuple(v) for v in _vn])
except Exception as _e: print('custom normals not set:', _e)
ob = bpy.data.objects.new("m", me); sc.collection.objects.link(ob); m = bpy.data.materials.new("s"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
b.inputs["Roughness"].default_value = .5; b.inputs["Subsurface Weight"].default_value = .25; b.inputs["Subsurface Radius"].default_value = (1.0, .35, .2); b.inputs["Subsurface Scale"].default_value = .002
if C is not None:
    ca = me.color_attributes.new("c", 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set("color", np.concatenate([C, np.ones((len(C), 1), np.float32)], 1).ravel())
    vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "c"; nt.links.new(vc.outputs[0], b.inputs["Base Color"])
else: b.inputs["Base Color"].default_value = (.78, .55, .47, 1)
me.materials.append(m)
for loc, pw in (((-.25, .25, .35), 3.0), ((.35, -.1, .3), 1.0), ((0, -.3, .1), .6)):
    l = bpy.data.lights.new("a", 'AREA'); l.size = .35; l.energy = pw; o = bpy.data.objects.new("a", l); o.location = loc; sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (-Vector(loc)).to_track_quat('-Z', 'Y')
w = bpy.data.worlds.new("w"); sc.world = w; w.color = (.03, .03, .03)
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 70; cam.rotation_mode = 'QUATERNION'; cam.data.clip_start = .002
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.render.resolution_x = W; sc.render.resolution_y = int(W*1.2)
for spec in cams.split(","):
    nm, rest = spec.split("="); e, t = rest.split(":"); e = Vector([float(x)/1000 for x in e.split(" ")]); t = Vector([float(x)/1000 for x in t.split(" ")])
    cam.location = e; cam.rotation_quaternion = (t - e).to_track_quat('-Z', 'Y'); sc.render.filepath = pre + "_" + nm + ".png"; bpy.ops.render.render(write_still=True)
print("done")
