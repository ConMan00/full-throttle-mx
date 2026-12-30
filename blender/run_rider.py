# blender -b --factory-startup -P run_rider.py -- [output folder] [hard|clothes|all] [hi|lo|both]
# Run it from this folder. It writes rider_hi.glb (the player) and rider_lo.glb (the rivals); then run tools/pack_models.py.
# The clothes take a few minutes, so they are kept in the output folder and used again by "hard".
# hi and lo can be built at the same time in two Blenders.
import sys,time,os
exec(open('lib.py').read()+open('rider.py').read())
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []; out=a[0] if a else '.'; what=a[1] if len(a)>1 else 'all'; which=a[2] if len(a)>2 else 'both'; t=time.time()
tri=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons)
def exp(obs,f):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,f),use_selection=True,export_apply=False,export_yup=True,export_animations=False,export_vertex_color='ACTIVE')
for q,n in((1,'hi'),(0,'lo')):
    if which not in(n,'both'): continue
    cache=os.path.abspath(os.path.join(out,f'clothes_{n}.blend')); PARTS.clear(); MATS.clear()
    if what=='hard': bpy.ops.wm.open_mainfile(filepath=cache); rider_mats()
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True); rider_mats(); col=bpy.data.collections.new('clothes'); bpy.context.scene.collection.children.link(col); obs,ao=build_clothes(q,col,20 if q else 16); print(n,[tri(o) for o in obs],round(time.time()-t),'s',flush=True); bpy.ops.wm.save_as_mainfile(filepath=cache)
    if what!='clothes': col=bpy.data.collections.new('parts'); bpy.context.scene.collection.children.link(col); parts=build_hard(q,col); print(n,{o.name:tri(o) for o in parts},sum(map(tri,parts)),flush=True); exp(list(bpy.data.collections['clothes'].objects)+parts,f'rider_{n}.glb')
print('done',round(time.time()-t),'s')
