import bpy, numpy as np, json, base64, sys
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
pre, out, ratio = a[0], a[1], float(a[2])
P = np.fromfile(pre + '_pos.bin', np.float32).reshape(-1, 3); I = np.fromfile(pre + '_idx.bin', np.uint32).reshape(-1, 3)
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('m'); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.ravel()); me.loops.add(I.size); me.loops.foreach_set('vertex_index', I.ravel().astype(np.int32))
me.polygons.add(len(I)); me.polygons.foreach_set('loop_start', (np.arange(len(I))*3).astype(np.int32)); me.polygons.foreach_set('loop_total', np.full(len(I), 3, np.int32)); me.update(calc_edges=True)
ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = ratio; md.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='d')
m2 = ob.data; V = np.zeros(len(m2.vertices)*3, np.float32); m2.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
m2.calc_loop_triangles(); T = np.zeros(len(m2.loop_triangles)*3, np.int32); m2.loop_triangles.foreach_get('vertices', T)
lo, hi = V.min(0), V.max(0); Q = np.round((V - lo)/(hi - lo)*65535).astype(np.uint16)
json.dump({'n': int(len(V)), 't': int(len(T)//3), 'lo': lo.tolist(), 'hi': hi.tolist(), 'pos': base64.b64encode(Q.tobytes()).decode(), 'idx': base64.b64encode(T.astype(np.uint32).tobytes()).decode()}, open(out, 'w'))
print('verts', len(V), 'tris', len(T)//3, 'bbox', np.round(lo), np.round(hi))
