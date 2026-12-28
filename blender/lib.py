import bpy, bmesh, math, random
from mathutils import Vector as V, Matrix
from mathutils.geometry import interpolate_bezier
# Build space matches the game: x = rider's left, y = up, z = forward. C turns it upright for Blender.
C = Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
Q = 1            # 1 = player detail, 0 = rivals
PARTS = {}       # (group, material) -> [objects]
def smooth(a,b,v):
    v=max(0,min(1,(v-a)/(b-a))); return v*v*(3-2*v)
def lerp(a,b,t): return a+(b-a)*t
def cat(P,n,closed=False):
    P=[V(p) for p in P]; o=[]; m=len(P); segs=m if closed else m-1
    for i in range(segs):
        g=lambda k: P[k%m] if closed else P[max(0,min(m-1,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for j in range(n):
            t=j/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: o.append(P[-1])
    return o
def fin(ob, group, mat, bevel=0, seg=2, sub=0, solid=0, angle=35, crease=None):
    if solid: m=ob.modifiers.new('so','SOLIDIFY'); m.thickness=solid; m.offset=0
    if bevel: m=ob.modifiers.new('be','BEVEL'); m.width=bevel; m.segments=seg if Q else 1; m.limit_method='ANGLE'; m.angle_limit=math.radians(30); m.harden_normals=False
    if sub and (Q or sub>1): m=ob.modifiers.new('su','SUBSURF'); m.levels=m.render_levels=sub if Q else sub-1
    ob['ang']=angle; PARTS.setdefault((group,mat),[]).append(ob); return ob
def mk(vs, fs, group, mat, **k):
    me=bpy.data.meshes.new(mat); me.from_pydata([tuple(v) for v in vs],[],fs); me.update(); ob=bpy.data.objects.new(mat,me); bpy.context.scene.collection.objects.link(ob)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return fin(ob,group,mat,**k)
def ring(c, X, Y, a, b, e, n):
    o=[]
    for i in range(n):
        t=i/n*2*math.pi; s,co=math.sin(t),math.cos(t); k=2/e; o.append(c+X*(a*math.copysign(abs(s)**k,s))+Y*(b*math.copysign(abs(co)**k,co)))
    return o
def rings(rs, group, mat, cap=True, **k):
    n=len(rs[0]); vs=[p for r in rs for p in r]; fs=[]
    for r in range(len(rs)-1):
        for i in range(n): j=(i+1)%n; fs.append((r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i))
    if cap: fs+= [tuple(range(n)), tuple(range((len(rs)-1)*n,len(rs)*n))]
    return mk(vs,fs,group,mat,**k)
def sweep(path, sec, group, mat, n=12, per=6, up=(1,0,0), cap=True, raw=False, **k):
    """path points; sec(t)->(halfwidth, halfheight, squareness) ; width runs along `up`-ish axis"""
    if not Q: n=max(5,int(n*.6)); per=max(2,int(per*.5))
    P=path if raw else cat(path,per); L=[0]
    for i in range(1,len(P)): L.append(L[-1]+(P[i]-P[i-1]).length)
    rs=[]; U=V(up)
    for i,p in enumerate(P):
        T=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); X=(U-T*U.dot(T))
        if X.length<.05: X=V((0,0,1))-T*T.z
        X.normalize(); U=X.copy() if not up==(1,0,0) else U; Y=T.cross(X); s=sec(L[i]/L[-1]) if callable(sec) else sec
        rs.append(ring(p,X,Y,s[0],s[1],s[2] if len(s)>2 else 2,n))
    return rings(rs,group,mat,cap,**k)
def tube(path,r,group,mat,n=10,per=6,**k): return sweep(path,(r,r,2),group,mat,n=n,per=per,up=(.31,.1,.05),**k)
def cyl(a,b,r,group,mat,n=20,r1=None,bevel=0,**k):
    a,b=V(a),V(b); T=(b-a).normalized(); X=T.orthogonal().normalized(); Y=T.cross(X); n=n if Q else max(6,int(n*.5)); r1=r if r1 is None else r1
    return rings([ring(a,X,Y,r,r,2,n),ring(b,X,Y,r1,r1,2,n)],group,mat,bevel=bevel,**k)
def lathe(prof, group, mat, n=48, axis='x', at=(0,0,0), closed=False, **k):
    n=n if Q else int(n*.6); vs=[];fs=[];m=len(prof);at=V(at)
    for i in range(n):
        t=i/n*2*math.pi
        for r,x in prof: vs.append(at+V((x,math.cos(t)*r,math.sin(t)*r)))
    for i in range(n):
        j=(i+1)%n
        for q in range(m if closed else m-1): w=(q+1)%m; fs.append((i*m+q,i*m+w,j*m+w,j*m+q))
    return mk(vs,fs,group,mat,**k)
def box(c,s,group,mat,rot=None,bevel=.003,**k):
    c=V(c); vs=[V((x*s[0]/2,y*s[1]/2,z*s[2]/2)) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    if rot: vs=[rot@v for v in vs]
    return mk([v+c for v in vs],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],group,mat,bevel=bevel,**k)
def rx(a): return Matrix.Rotation(a,3,'X')
def slab(outline, x0, x1, group, mat, inset=.92, steps=((0,.90),(.12,.98),(.3,1),(.7,1),(.88,.98),(1,.9)), n=6, **k):
    """closed (z,y) outline extruded across x with rounded shoulders: castings and covers"""
    O=cat([(0,p[1],p[0]) for p in outline],n if Q else 3,True); c=sum(O,V())/len(O)
    return rings([[V((lerp(x0,x1,t),c.y+(p.y-c.y)*s,c.z+(p.z-c.z)*s)) for p in O] for t,s in steps],group,mat,**k)
def patch(f, nu, nv, group, mat, solid=.005, sub=1, **k):
    vs=[f(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)]; w=nv+1
    return mk(vs,[(i*w+j,(i+1)*w+j,(i+1)*w+j+1,i*w+j+1) for i in range(nu) for j in range(nv)],group,mat,solid=solid,sub=sub,**k)
def plate(loops, depth, group, mat, M, bevel=.001, res=1):
    """flat shape with holes; loops are (x,y) lists, first is outer; M places it"""
    cu=bpy.data.curves.new(mat,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2; cu.bevel_depth=bevel if Q else 0; cu.bevel_resolution=0
    for l in loops:
        s=cu.splines.new('POLY'); s.points.add(len(l)-1); s.use_cyclic_u=True
        for i,p in enumerate(l): s.points[i].co=(p[0],p[1],0,1)
    o=bpy.data.objects.new(mat,cu); bpy.context.scene.collection.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    me.transform(M); ob=bpy.data.objects.new(mat,me); bpy.context.scene.collection.objects.link(ob); return fin(ob,group,mat,angle=30)
def circ(r,n=24,c=(0,0)): return [(c[0]+math.cos(i/n*2*math.pi)*r,c[1]+math.sin(i/n*2*math.pi)*r) for i in range(n)]
AX=Matrix(((0,0,1,0),(0,1,0,0),(-1,0,0,0),(0,0,0,1)))  # plate normal -> +x
def at(x,y,z,M=AX): return Matrix.Translation((x,y,z))@M
def bolt(c,r,group,mat='steel',ax=(1,0,0),h=.006): c=V(c);cyl(c,c+V(ax)*h,r,group,mat,n=6)
def join_all(col, GROUPM):
    """bake modifiers and merge every part into one object per group and material"""
    out=[]; dg=bpy.context.evaluated_depsgraph_get()
    for (g,m),obs in PARTS.items():
        bm=bmesh.new()
        for o in obs:
            me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); ang=o.get('ang',35)
            t=bmesh.new(); t.from_mesh(me)
            for f in t.faces: f.smooth=True
            for e in t.edges: e.smooth = len(e.link_faces)==2 and e.calc_face_angle(0)<math.radians(ang)
            t.to_mesh(me); t.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
        me=bpy.data.meshes.new(f'{g}__{m}'); bm.to_mesh(me); bm.free(); me.transform(C); me.materials.append(MATS[m]); ob=bpy.data.objects.new(f'{g}__{m}',me); ob.matrix_world=C@GROUPM[g]@C.inverted(); col.objects.link(ob); out.append(ob)
        for o in obs: bpy.data.objects.remove(o)
    PARTS.clear(); return out
MATS={}
def mat(n,c,metal=0,rough=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; k=[((x+.055)/1.055)**2.4 if x>.04 else x/12.92 for x in [int(c[i:i+2],16)/255 for i in(1,3,5)]]; b.inputs['Base Color'].default_value=(*k,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough; m.diffuse_color=(*k,1); m.metallic=metal; m.roughness=rough; MATS[n]=m
