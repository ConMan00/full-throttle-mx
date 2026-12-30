"""Packs the exported Blender models into models.json.

Riders stay as gzipped GLB files (they carry a skeleton). Bikes are plain shapes, so they use a much smaller format:
  "MXB1", uint32 header length, JSON header [[name, material, vertices, indices], ...], then for each mesh
  positions as 1/8192 m int16, x then y then z, each stored as the change from the vertex before, low bytes then high bytes,
  indices as the zigzag change from the one before, in three byte planes.
Normals are left out: vertices are already split at sharp edges, so the game works them out again.
"""
import struct, json, gzip, base64, os, sys
import numpy as np
src = sys.argv[1] if len(sys.argv) > 1 else 'blender'
old = json.load(open('models.json')) if os.path.exists('models.json') else {}
out = {}

def read(path):
    b = open(path, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; return b, json.loads(b[20:20 + jl]), 28 + jl

def array(b, g, base, i):
    a = g['accessors'][i]; t = {5123: '<u2', 5125: '<u4', 5126: '<f4', 5121: 'u1'}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(b, t, a['count'] * n, base + g['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)

for n in ('bike_hi', 'bike_lo'):
    parts = [f for f in (f'{src}/{n}_base.glb', f'{src}/{n}_new.glb') if os.path.exists(f)] or [f'{src}/{n}.glb']; head = []; body = []
    if not os.path.exists(parts[0]): out[n] = old[n]; print(n, 'kept'); continue
    for b, g, base, node in ((*r, node) for r in map(read, parts) for node in r[1]['nodes']):
        if 'mesh' not in node: continue
        for p in g['meshes'][node['mesh']]['primitives']:
            P = np.round(array(b, g, base, p['attributes']['POSITION']) * 8192).astype(np.int32); I = array(b, g, base, p['indices'])[:, 0].astype(np.int64)
            # number the vertices in the order the triangles use them: neighbours end up next to each other
            _, first = np.unique(I, return_index=True); order = I[np.sort(first)]; new = np.zeros(len(P), np.int64); new[order] = np.arange(len(order)); P = P[order]; I = new[I]
            head.append([node['name'].split('.')[0].split('__')[0], g['materials'][p['material']]['name'].split('.')[0], len(P), len(I)])
            for c in range(3):
                d = np.diff(P[:, c], prepend=0).astype(np.int16).astype(np.uint16); body += [(d & 255).astype('u1').tobytes(), (d >> 8).astype('u1').tobytes()]
            d = np.diff(I, prepend=0); z = ((d << 1) ^ (d >> 63)).astype(np.uint32); body += [((z >> s) & 255).astype('u1').tobytes() for s in (0, 8, 16)]
    h = json.dumps(head, separators=(',', ':')).encode(); raw = b'MXB1' + struct.pack('<I', len(h)) + h + b''.join(body)
    out[n] = base64.b64encode(gzip.compress(raw, 9)).decode(); print(n, len(head), 'meshes', sum(x[3] for x in head) // 3, 'triangles', len(out[n]))

for n in ('rider_hi', 'rider_lo'):
    if not os.path.exists(f'{src}/{n}.glb'): out[n] = old[n]; print(n, 'kept'); continue
    b, g, base = read(f'{src}/{n}.glb'); b = bytearray(b); want = {}
    for m in g['meshes']:
        for p in m['primitives']:
            for k, a in p['attributes'].items(): want[a] = k
    for a, k in want.items():
        A = g['accessors'][a]
        if A['componentType'] != 5126 or k.startswith('JOINTS'): continue
        f = array(bytes(b), g, base, a).copy(); o = base + g['bufferViews'][A['bufferView']].get('byteOffset', 0) + A.get('byteOffset', 0)
        q = {'POSITION': 16384, 'NORMAL': 127, 'TEXCOORD_0': 8192, 'WEIGHTS_0': 255}.get(k, 4096); f = (np.round(f * q) / q).astype('<f4'); b[o:o + f.nbytes] = f.tobytes()
    out[n] = base64.b64encode(gzip.compress(bytes(b), 9)).decode(); print(n, len(out[n]))

json.dump(out, open('models.json', 'w')); print('models.json', os.path.getsize('models.json'), 'bytes. Set MODEL_BYTES in src/45_blender.js to this.')
