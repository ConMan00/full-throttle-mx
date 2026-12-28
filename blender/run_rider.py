import sys,time
exec(open('lib.py').read()+open('bike.py').read()+open('rider.py').read())
bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time()
rider_mats(); obs,ao,parts,j=build_rider(1,'Rider'); print('hi',time.time()-t); obs2,ao2,parts2,_=build_rider(0,'Rider rivals',18)
tri=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons)
print('HI',{o.name:tri(o) for o in obs+parts}); print('LO',sum(map(tri,obs2+parts2)),[tri(o) for o in obs2],'t',time.time()-t)
def exp(obs,f):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f,use_selection=True,export_apply=False,export_yup=True,export_animations=False)
exp(obs+parts+[ao],'rider_hi.glb'); exp(obs2+parts2+[ao2],'rider_lo.glb')
import mathutils
for m,c in(('sleeve','#e9e9e9'),('pants','#3a3a44')): MATS[m].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)],1)
sc=bpy.context.scene; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.8,.82,1); w.node_tree.nodes['Background'].inputs[1].default_value=.45
L=bpy.data.lights.new('k','AREA'); L.energy=160; L.size=1.2; l=bpy.data.objects.new('k',L); l.location=(2.4,-2.2,3); sc.collection.objects.link(l); l.rotation_euler=mathutils.Vector((-2.4,2.2,-1.9)).to_track_quat('-Z','Y').to_euler()
bpy.data.collections['Rider rivals'].hide_render=True
for o in parts: o.hide_render=o.name.startswith('chest')
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); cam.data.lens=62; sc.collection.objects.link(cam); sc.camera=cam
sc.render.engine='CYCLES'; sc.cycles.samples=16; sc.cycles.use_denoising=True; sc.render.resolution_x=800; sc.render.resolution_y=860; sc.render.image_settings.file_format='JPEG'
for i,loc in enumerate([(2.2,-2.3,1.55),(1.9,2.2,1.9)]):
    cam.location=loc; cam.rotation_euler=(mathutils.Vector((0,0,1.16))-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=f'/tmp/rd{i}.jpg'; bpy.ops.render.render(write_still=True)
print('done',time.time()-t)
