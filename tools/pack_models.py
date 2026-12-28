import struct,json,gzip,base64,numpy as np
out={}
for n in ('bike_hi','bike_lo','rider_hi','rider_lo'):
    b=bytearray(open(f'blender/{n}.glb','rb').read()); jl=struct.unpack_from('<I',b,12)[0]; g=json.loads(b[20:20+jl]); base=20+jl+8
    want={}
    for m in g['meshes']:
        for p in m['primitives']:
            for k,a in p['attributes'].items(): want[a]=k
    for a,k in want.items():
        A=g['accessors'][a]
        if A['componentType']!=5126 or k.startswith('JOINTS'): continue
        c={'VEC2':2,'VEC3':3,'VEC4':4}[A['type']]*A['count']; o=base+g['bufferViews'][A['bufferView']].get('byteOffset',0)+A.get('byteOffset',0); f=np.frombuffer(b,'<f4',c,o).copy()
        q={'POSITION':16384,'NORMAL':127,'TEXCOORD_0':8192,'WEIGHTS_0':255}.get(k,4096); f=(np.round(f*q)/q).astype('<f4'); b[o:o+4*c]=f.tobytes()
    out[n]=base64.b64encode(gzip.compress(bytes(b),9)).decode(); print(n,len(b),len(out[n]))
json.dump(out,open('models.json','w')); print(sum(map(len,out.values())))
