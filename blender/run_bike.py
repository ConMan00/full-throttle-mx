import sys,time
exec(open('lib.py').read()+open('bike.py').read()+open('rk.py').read()+open('brands.py').read())
bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time()
bike_mats(); hi=build_bike(1,'Bike'); lo=build_bike(0,'Bike rivals')
tri=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons)
print('HI',sum(map(tri,hi)),'LO',sum(map(tri,lo)),'t',time.time()-t); print({o.name:tri(o) for o in hi})
def exp(obs,f):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f,use_selection=True,export_apply=False,export_materials='EXPORT',export_yup=True,export_texcoords=False)
exp(hi,'bike_hi.glb'); exp(lo,'bike_lo.glb')
