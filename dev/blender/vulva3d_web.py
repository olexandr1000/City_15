# Makes the 3D vulva light enough for a phone: the body mesh reduced with Blender's decimator (collapse keeps detail where the surface
# bends), then written as small binary files the viewer reads directly: positions quantised to 16 bits over the model's box (a few
# micrometres), normals to 8 bits, colour as 8-bit sRGB, the mucosa and wetness masks as bytes, triangles as 32-bit indices.
import bpy, sys, json, numpy as np
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
D = np.load(argv[0]); OUT = argv[1]; TRIS = int(argv[2]) if len(argv) > 2 else 300000
import os; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mk(v, f, attrs):
    me = bpy.data.meshes.new("m"); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel()); me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", (np.arange(len(f))*3).astype(np.int32)); me.polygons.foreach_set("loop_total", np.full(len(f), 3, np.int32)); me.update(calc_edges=True)
    for k, val in attrs.items():
        a = me.attributes.new(k, 'FLOAT_VECTOR' if val.ndim == 2 else 'FLOAT', 'POINT'); a.data.foreach_set("vector" if val.ndim == 2 else "value", val.astype(np.float32).ravel())
    ob = bpy.data.objects.new("m", me); sc.collection.objects.link(ob); return ob
def reduce(v, f, attrs, n):
    ob = mk(v, f, attrs)
    if len(f) > n:
        m = ob.modifiers.new("d", 'DECIMATE'); m.ratio = n/len(f)
        bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier="d")
    me = ob.data; me.calc_loop_triangles() if hasattr(me, "calc_loop_triangles") else None
    vv = np.zeros(len(me.vertices)*3, np.float32); me.vertices.foreach_get("co", vv); vv = vv.reshape(-1, 3)
    me.loop_triangles.foreach_get if False else None
    tri = np.zeros(len(me.loop_triangles)*3, np.int32); me.loop_triangles.foreach_get("vertices", tri); tri = tri.reshape(-1, 3)
    out = {}
    for k, val in attrs.items():
        a = me.attributes[k]; arr = np.zeros(len(me.vertices)*(3 if val.ndim == 2 else 1), np.float32); a.data.foreach_get("vector" if val.ndim == 2 else "value", arr); out[k] = arr.reshape(-1, 3) if val.ndim == 2 else arr
    return vv, tri, out
def normals(v, f):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for k in range(3): np.add.at(n, f[:, k], fn)
    return n/(np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c*12.92, 1.055*c**(1/2.4) - .055)
meta = {}
lo = D["verts"].min(0); hi = D["verts"].max(0); meta["lo"] = lo.tolist(); meta["hi"] = hi.tolist()
def q16(v): return np.round((v - lo)/(hi - lo)*65535).clip(0, 65535).astype(np.uint16)
def write(name, v, f, extra=b""):
    n = normals(v, f)
    # the surface must face out (toward the viewer, +z, on the upper part): marching cubes may have wound it the other way
    if (n[:, 2]*(v[:, 2] > np.median(v[:, 2]))).sum() < 0: f = f[:, ::-1].copy(); n = -n
    print(name, "outward z", round(float(n[:, 2].mean()), 3)); blob = q16(v).tobytes() + np.round(n*127).astype(np.int8).tobytes() + extra
    pad = (-len(blob)) % 4; blob += b"\0"*pad; blob += f.astype(np.uint32).tobytes(); open(f"{OUT}/{name}.bin", "wb").write(blob)
    meta[name] = {"nv": int(len(v)), "nt": int(len(f)), "pad": pad}; print(name, len(v), "verts", len(f), "tris", round(len(blob)/1e6, 2), "MB")
v, f, a = reduce(D["verts"], D["faces"], {"col": D["col"], "muc": D["muc"], "wet": D["wet"]}, TRIS)
write("body", v, f, np.round(srgb(a["col"])*255).astype(np.uint8).tobytes() + np.round(np.clip(a["muc"], 0, 1)*255).astype(np.uint8).tobytes() + np.round(np.clip(a["wet"], 0, 1)*255).astype(np.uint8).tobytes())
for k, kv, kf, n in (("own", "fv", "ff", 60000), ("cream", "cv", "cf", 12000)):
    if len(D[kv]): v, f, _ = reduce(D[kv], D[kf], {}, n); write(k, v, f)
H = D["hair"]
if len(H):
    open(f"{OUT}/hair.bin", "wb").write(q16(H.reshape(-1, 3)).tobytes()); meta["hair"] = {"n": int(H.shape[0]), "k": int(H.shape[1])}; print("hair", H.shape)
meta["strands"] = [s.tolist() for s in D["st"]]; meta["hairc"] = D["hairc"].tolist(); meta["land"] = D["land"].tolist()
json.dump(meta, open(f"{OUT}/meta.json", "w")); print("meta written")
