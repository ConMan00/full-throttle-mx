import json, numpy as np
from mathutils.kdtree import KDTree
UA,FA,TH,SHN,TOR=.295,.275,.43,.435,.5
def rider_mats():
    for n,c,me,r in [('jersey','#d7182a',0,.8),('sleeve','#c9c9c9',0,.8),('pants','#26262a',0,.8),('helmet','#f4f4f2',0,.2),('peak','#d7182a',0,.35),('gog','#16161a',0,.4),('lens','#e8742c',.8,.08),('black','#141416',0,.6),('bootA','#f0f0ee',0,.42),('bootB','#d7182a',0,.4),('bootC','#7a7a7a',0,.45),('glove','#f4f4f2',0,.7),('gloveJ','#d7182a',0,.6),('j2','#ffffff',0,.5)]: mat(n,c,me,r)
def J(): return {k:V(v) for k,v in json.load(open('rest.json')).items()} if not 'REST' in globals() else {k:V(v) for k,v in REST.items()}
def obj_from(obs):
    bm=bmesh.new(); dg=bpy.context.evaluated_depsgraph_get()
    for o in obs: me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm.from_mesh(me); bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); o=bpy.data.objects.new('b',me); bpy.context.scene.collection.objects.link(o); return o
def apply(o):
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me; return o
def remesh(o,vox,sm=4):
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m=o.modifiers.new('s','SMOOTH'); m.iterations=sm; m.factor=.5; return apply(o)
def limb(P,R,g): # P points, R list of (t,a,b)
    def sec(t):
        for (t0,a0,b0),(t1,a1,b1) in zip(R,R[1:]):
            if t<=t1: f=smooth(t0,t1,t); return (lerp(a0,a1,f),lerp(b0,b1,f),2.15)
        return (*R[-1][1:],2.15)
    sweep(P,sec,g,'black',n=24,per=10,up=(1,0,0.001))
def take(): o=obj_from([o for l in PARTS.values() for o in l]); PARTS.clear(); return o
def torso_axis(j): T=(j['neck']-j['pel']).normalized(); F=V((1,0,0)).cross(T).normalized(); return T,F
def shapes(j):
    T,F=torso_axis(j); p=j['pel']; a=lambda t,f=0: p+T*(t*TOR)+F*f
    # back rounds over in the attack position
    limb([a(-.10,.0),a(.05,-.012),a(.30,-.030),a(.58,-.030),a(.82,-.010),a(1.0,.012)],[(0,.150,.112),(.12,.156,.116),(.35,.160,.118),(.62,.186,.130),(.80,.182,.122),(.92,.125,.092),(1,.075,.075)],'t')
    for s in 'LR':
        sh,el,ha=j['sh'+s],j['el'+s],j['ha'+s]; inw=sh+(j['neck']-sh)*.38+T*(-.03); d=(ha-el).normalized()
        limb([inw,sh,sh.lerp(el,.5),el,el.lerp(ha,.45),ha-d*.055],[(0,.070,.078),(.16,.076,.084),(.40,.060,.064),(.58,.051,.054),(.72,.056,.058),(1,.036,.038)],'t')
    jersey=remesh(take(),.0115,6)
    limb([a(-.20,.01),a(-.08,.0),a(.06,-.010),a(.20,-.02)],[(0,.105,.095),(.3,.158,.128),(.7,.156,.122),(1,.146,.110)],'t')
    for s in 'LR':
        hi,kn,ft=j['hi'+s],j['kn'+s],j['ft'+s]; d=(ft-kn).normalized(); k=1 if s=='L' else -1
        limb([hi+T*.02,hi.lerp(kn,.2)+V((k*.012,0,0)),hi.lerp(kn,.6),kn+(kn-(hi+ft)/2).normalized()*.008,kn+d*.14,kn+d*.23],[(0,.092,.10),(.2,.102,.108),(.45,.088,.094),(.68,.078,.084),(.82,.072,.074),(1,.055,.058)],'t')
    pants=remesh(take(),.0115,6); return jersey,pants
def cloth(o,pin,frames,grow,name):
    """inflate the garment a little and let it settle on the body: that is what makes the folds"""
    sc=bpy.context.scene; body=o.copy(); body.data=o.data.copy(); sc.collection.objects.link(body); m=body.modifiers.new('d','DISPLACE'); m.strength=-.009; m.mid_level=0; apply(body); m=body.modifiers.new('c','COLLISION'); body.collision.thickness_outer=.003; body.collision.cloth_friction=18
    g=o.vertex_groups.new(name='pin')
    for v in o.data.vertices: g.add([v.index],pin(v.co),'REPLACE')
    m=o.modifiers.new('cl','CLOTH'); c=m.settings; c.quality=5; c.mass=.25; c.tension_stiffness=c.compression_stiffness=22; c.shear_stiffness=8; c.bending_stiffness=.35; c.shrink_min=-grow; c.vertex_group_mass='pin'; c.air_damping=3; m.collision_settings.distance_min=.003; m.collision_settings.collision_quality=2; m.collision_settings.use_self_collision=False
    sc.gravity=(0,-5,0); sc.frame_start=1; sc.frame_end=frames; m.point_cache.frame_start=1; m.point_cache.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    apply(o); bpy.data.objects.remove(body); sc.frame_set(1); m=o.modifiers.new('s','SMOOTH'); m.iterations=1; m.factor=.35; apply(o); o.vertex_groups.clear(); return o
BN=['hip','torso','uaL','uaR','faL','faR','thL','thR','shL','shR']
def weights(o,j,kind):
    T,F=torso_axis(j); n=len(o.data.vertices); W=np.zeros((n,len(BN))); ang=lambda p,a,b:(p-a).dot((b-a).normalized())
    for v in o.data.vertices:
        p=v.co; s='L' if p.x>=0 else 'R'; w=W[v.index]
        if kind=='jersey':
            sh,el,ha=j['sh'+s],j['el'+s],j['ha'+s]; d=ang(p,sh,el); D=(el-sh).normalized(); ax=((p-sh)-D*max(0,min(d,UA))).length; dl=min((p-sh.lerp(el,k/8)).length for k in range(9)); d2=min((p-el.lerp(ha,k/8)).length for k in range(9))
            arm=smooth(-.015,.085,d)*(1-smooth(.082,.115,min(dl,d2))); arm=max(arm,1-smooth(.075,.095,d2)); bis=((ha-el).normalized()+D).normalized(); fo=smooth(-.045,.045,(p-el).dot(bis))
            h=smooth(.16,-.02,0) if 0 else 1-smooth(-.02,.14,(p-j['pel']).dot(T)); w[BN.index('ua'+s)]=arm*(1-fo); w[BN.index('fa'+s)]=arm*fo; w[0]=(1-arm)*h; w[1]=(1-arm)*(1-h)
        else:
            hi,kn,ft=j['hi'+s],j['kn'+s],j['ft'+s]; D=(kn-hi).normalized(); d=(p-hi).dot(D); bis=((ft-kn).normalized()+D).normalized(); fo=smooth(-.05,.05,(p-kn).dot(bis)); leg=smooth(-.03,.13,d)*smooth(0,.035,abs(p.x)+max(0,d-.10)); up=smooth(.03,.13,(p-j['pel']).dot(T))
            w[BN.index('th'+s)]=leg*(1-fo); w[BN.index('sh'+s)]=leg*fo; w[0]=(1-leg)*(1-up*.6); w[1]=(1-leg)*up*.6
    E=np.array([e.vertices[:] for e in o.data.edges]); deg=np.bincount(E.ravel(),minlength=n)[:,None]
    for _ in range(7): S=np.zeros_like(W); np.add.at(S,E[:,0],W[E[:,1]]); np.add.at(S,E[:,1],W[E[:,0]]); W=.4*W+.6*S/np.maximum(deg,1)
    ix=np.argsort(-W,1)[:,:4]; R=np.zeros_like(W); np.put_along_axis(R,ix,np.take_along_axis(W,ix,1),1); R/=R.sum(1,keepdims=True)
    for b,nm in enumerate(BN):
        if R[:,b].max()<=.001: continue
        g=o.vertex_groups.new(name=nm)
        for i in np.nonzero(R[:,b]>.002)[0]: g.add([int(i)],float(R[i,b]),'REPLACE')
    return R
def uvs(o,j,kind,W):
    T,F=torso_axis(j); uv=o.data.uv_layers.new(name='UVMap'); names=['jersey','sleeve'] if kind=='jersey' else ['pants']
    for n in names: o.data.materials.append(MATS[n])
    def frame(p,a,b,ref): Y=(b-a).normalized(); Z=(ref-Y*ref.dot(Y)).normalized(); X=Y.cross(Z); q=p-a; return (math.atan2(q.dot(X),q.dot(Z))/(2*math.pi))%1, q.dot(Y)
    for f in o.data.polygons:
        c=f.center; s='L' if c.x>=0 else 'R'; w=W[list(f.vertices)].mean(0); D_=(j['el'+s]-j['sh'+s]).normalized(); q_=c-j['sh'+s]; dd=q_.dot(D_); arm=kind=='jersey' and ((dd>.03 and dd<.12 and (q_-D_*dd).length<.115) or w[2:6].sum()>.72)
        if arm: f.material_index=1
        US=[]
        for li in f.loop_indices:
            p=o.data.vertices[o.data.loops[li].vertex_index].co
            if arm:
                sh,el,ha=j['sh'+s],j['el'+s],j['ha'+s]; pole=el-(sh+ha)/2; u,l=frame(p,sh,el,pole) if w[2:4].sum()>w[4:6].sum() else frame(p,el,ha,pole); l=l if w[2:4].sum()>w[4:6].sum() else l+UA; v_=l/(UA+FA)
            elif kind=='jersey': u,l=frame(p,j['pel'],j['neck'],F); v_=(l+.06)/.62
            else:
                hi,kn,ft=j['hi'+s],j['kn'+s],j['ft'+s]; sh_=w[8:10].sum()>.5; pole=kn-(hi+ft)/2; u,l=frame(p,kn,ft,pole) if sh_ else frame(p,hi,kn,pole); v_=1-(l+TH if sh_ else l)/(TH+.23)
            US.append([li,u,v_])
        if max(q[1] for q in US)-min(q[1] for q in US)>.5:
            for q in US:
                if q[1]<.5: q[1]+=1
        for li,u,v_ in US: uv.data[li].uv=(u,v_)
        f.use_smooth=True
def cut(o,co,no,near,drop=True):
    """clean planar cut, only where `near` says so"""
    bm=bmesh.new(); bm.from_mesh(o.data); fs=[f for f in bm.faces if near(f.calc_center_median())]; es={e for f in fs for e in f.edges}; vs={v for f in fs for v in f.verts}
    bmesh.ops.bisect_plane(bm,geom=list(fs)+list(es)+list(vs),plane_co=co,plane_no=no,dist=1e-5)
    if drop: bmesh.ops.delete(bm,geom=[f for f in bm.faces if (f.calc_center_median()-co).dot(no)>0 and near(f.calc_center_median())],context='FACES')
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(o.data); bm.free()
def open_ends(o,test):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if test(f.calc_center_median())],context='FACES'); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(o.data); bm.free()
def clothes(q,frames=26):
    j=J(); T,F=torso_axis(j); jer,pan=shapes(j)
    ends=[(j['ha'+s],(j['ha'+s]-j['el'+s]).normalized()) for s in 'LR']
    for e,d in ends: cut(jer,e-d*.066,d,lambda c,e=e:(c-e).length<.13)
    cut(jer,j['neck']+T*.004-F*.01,(T-F*.35).normalized(),lambda c:abs(c.x)<.16 and (c-j['neck']).length<.2); cut(jer,j['pel']-T*.050,-T,lambda c:(c-j['pel']).length<.3 and abs(c.x)<.2)
    pj=lambda p:max([1-smooth(.0,.05,(e-d*.066-p).dot(d)) if (p-e).length<.16 else 0 for e,d in ends]+[1-smooth(.0,.05,-(p-j['neck']).dot(T)),.75*(1-smooth(.0,.05,(p-j['pel']).dot(T)+.045))])
    cloth(jer,pj,frames,.075,'jersey')
    kk=[(j['kn'+s]+(j['ft'+s]-j['kn'+s]).normalized()*.215,(j['ft'+s]-j['kn'+s]).normalized()) for s in 'LR']
    for e,d in kk: cut(pan,e,d,lambda c,e=e:(c-e).length<.13)
    waist=lambda c:(c-j['pel']).length<.25 and (c-j['pel']).dot(F)<.112
    cut(pan,j['pel']+T*.085,T,waist)
    pp=lambda p:max([1-smooth(0,.06,(e-p).dot(d)) if (p-e).length<.15 else 0 for e,d in kk]+[(1-smooth(0,.05,.085-(p-j['pel']).dot(T))) if (p-j['pel']).dot(F)<.125 else 0])
    cloth(pan,pp,frames,.055,'pants')
    for v in jer.data.vertices: # jersey tucked into the pants
        t=(v.co-j['pel']).dot(T); ax=j['pel']+T*t; d=v.co-ax; k=smooth(.115,.075,0) if 0 else 1-smooth(.075,.12,t)
        if d.length<.25: v.co-=d.normalized()*(.016*k)
    for v in pan.data.vertices: # waistband sits outside, cuffs go down inside the boots
        qv=v.co-j['pel']; t=qv.dot(T)
        if qv.dot(F)<.125 and qv.length<.22: d=qv-T*t; v.co+=d.normalized()*(.007*smooth(.03,.08,t))
        S='L' if v.co.x>=0 else 'R'; D=(j['ft'+S]-j['kn'+S]).normalized(); l=(v.co-j['kn'+S]).dot(D); d=(v.co-j['kn'+S])-D*l
        if d.length<.13: v.co-=d.normalized()*(.017*smooth(.05,.10,l))
    out=[]
    for o,k,r in((jer,'jersey',.0),(pan,'pants',.0)):
        m=o.modifiers.new('d','DECIMATE'); m.ratio=(.62 if q else .16); apply(o)
        if k=='jersey':
            for S in 'LR': D=(j['el'+S]-j['sh'+S]).normalized(); cut(o,j['sh'+S]+D*.03,D,lambda c,S=S,D=D:abs((c-j['sh'+S]).dot(D)-.03)<.06 and ((c-j['sh'+S])-D*(c-j['sh'+S]).dot(D)).length<.125 and (c.x>0)==(S=='L'),drop=False)
        W=weights(o,j,k); uvs(o,j,k,W); out.append(o)
    return out,j
def rig(obs,j,col,name):
    arm=bpy.data.armatures.new(name); ao=bpy.data.objects.new(name,arm); col.objects.link(ao); bpy.context.view_layer.objects.active=ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    T,_=torso_axis(j); seg={'hip':(j['pel'],j['pel']-T*.1),'torso':(j['pel'],j['neck'])}
    for s in 'LR': seg.update({'ua'+s:(j['sh'+s],j['el'+s]),'fa'+s:(j['el'+s],j['ha'+s]),'th'+s:(j['hi'+s],j['kn'+s]),'sh'+s:(j['kn'+s],j['ft'+s])})
    par={'torso':'hip','uaL':'torso','uaR':'torso','faL':'uaL','faR':'uaR','thL':'hip','thR':'hip','shL':'thL','shR':'thR'}
    for b in BN: e=arm.edit_bones.new(b); e.head=C@seg[b][0]; e.tail=C@seg[b][1]
    for a,b in par.items(): arm.edit_bones[a].parent=arm.edit_bones[b]
    bpy.ops.object.mode_set(mode='OBJECT'); ao.select_set(False)
    for o,n in zip(obs,('skin__jersey','skin__pants')):
        o.data.transform(C); o.name=n+('' if name=='Rider rig' else '_low'); bpy.context.scene.collection.objects.unlink(o); col.objects.link(o); o.parent=ao; m=o.modifiers.new('rig','ARMATURE'); m.object=ao
    return ao
def helmet():
    G='head'
    def sh(u,v,off=0):
        a=u*2*math.pi; b=v*math.pi*.9; sb=math.sin(b); x=math.sin(a)*sb*.134; y=math.cos(b)*.150; z=math.cos(a)*sb*.164; f=max(0,math.cos(a)); chin=smooth(-.015,-.085,y)*f**2.4; z+=chin*.098; x*=1-chin*.30
        if y<-.09: y=-.09+(y+.09)*.72-chin*.018
        back=max(0,-math.cos(a)); z-=back**3*.016*smooth(.10,.02,y)*smooth(-.10,-.03,y); x*=1+.03*smooth(.03,-.05,y)*(1-f); y+=.006*math.exp(-(x/.030)**2)*smooth(.05,.12,y)*(1 if z<.09 else 0)
        n=V((x/.134**2,y/.15**2,z/.17**2)).normalized(); return V((x,y,z))+n*off
    NU,NV=(72,44) if Q else (36,22); vs=[sh(i/NU,j/NV) for i in range(NU) for j in range(NV+1)]; w=NV+1; fs=[]
    for i in range(NU):
        for k in range(NV):
            c=sum((sh((i+a)/NU,(k+b)/NV) for a in(0,1) for b in(0,1)),V())/4; f=c.z/max(.001,math.hypot(c.x,c.z))
            if f>.50 and -.056<c.y<.050 and c.z>.02: continue
            i2=(i+1)%NU; fs.append((i*w+k,i2*w+k,i2*w+k+1,i*w+k+1))
    mk(vs,fs,G,'helmet',solid=.007,sub=0,angle=50)
    # liner, mouth vent bars, trim along the eye opening and neck
    lathe([(.118,-.112),(.124,-.06),(.120,.02),(.10,.08),(.05,.118),(0,.124)],G,'black',n=32); ob=PARTS[(G,'black')][-1]
    for v in ob.data.vertices: c=v.co.copy(); v.co=V((c.y*.98,c.x,c.z*1.18))
    
    for m in(1,-1):
        for v in(.725,.765,.805): sweep([sh((m*(.012+k*.010))%1,v+.004*k,.0015) for k in range(5)],lambda t:(.0045*math.sin(t*2.6+.3),.003,3),G,'black',n=6,per=2,up=(0,1,0))
    for s in(1,-1):
        sweep([(s*.128,-.020,-.055),(s*.136,-.045,-.095),(s*.112,-.064,-.138)],lambda t:(.004,.013*math.sin(t*2.6+.3),3),G,'black',n=8); sweep([(s*.036,.143,.055),(s*.042,.150,.01),(s*.046,.140,-.05)],lambda t:(.0095*math.sin(t*2.7+.25),.005,2.5),G,'black',n=8,up=(1,0,0)); cyl((s*.133,.050,.005),(s*.143,.051,.005),.010,G,'gog',n=14,bevel=.002)
    # peak
    def pk(u,v):
        t=u; s=v*2-1; w=lerp(.118,.094,t)-.018*smooth(.85,1,t); y=.098+t*.048-abs(s)**2.2*(.056-t*.012)+.010*smooth(.30,.10,abs(s))+.004*smooth(.5,.62,abs(s))*smooth(.78,.66,abs(s)); return V((s*w,y,.070+t*.205-s*s*.040))
    patch(pk,14,18,G,'peak',solid=.0045,sub=1,angle=60)
    # goggles: outer frame ring, foam, curved lens, strap
    R=.150; arc=lambda a,y,r=R: V((math.sin(a)*r*.86,y,.004+math.cos(a)*r))
    P=[arc(a,.036) for a in [-.92+i*.184 for i in range(11)]]+[arc(.99,.0)]+[arc(a,y) for a,y in((.90,-.036),(.6,-.042),(.34,-.044),(.16,-.030),(0,-.022),(-.16,-.030),(-.34,-.044),(-.6,-.042),(-.90,-.036))]+[arc(-.99,.0)]
    pts=cat(P,4 if Q else 2,True); n=len(pts); prof=[(-.0065,-.012),(.0065,-.012),(.0085,.0),(.0065,.010),(-.0065,.010),(-.0045,0)]; vs=[];fs=[]
    for i,p in enumerate(pts):
        t=(pts[(i+1)%n]-pts[i-1]).normalized(); o=V((p.x*1.1,0,p.z)).normalized(); r=t.cross(o).normalized(); vs+= [p+r*a+o*b for a,b in prof]
    m=len(prof)
    for i in range(n):
        for k in range(m): fs.append((i*m+k,((i+1)%n)*m+k,((i+1)%n)*m+(k+1)%m,i*m+(k+1)%m))
    mk(vs,fs,G,'gog',sub=1 if Q else 0,angle=50)
    c=[p+V((p.x*1.1,0,p.z)).normalized()*.004 for p in pts]; top=c[:len(c)//2]
    def ln(u,v): a=(u*2-1)*.97; e=1-abs(u*2-1)**5*.55; nose=.018*math.exp(-((u-.5)/.11)**2); y=lerp(-.041*e+nose,.035*e,v); return arc(a,y,R+.003)
    patch(ln,26,8,G,'lens',solid=0,sub=0,angle=80)
    for s in(1,-1): box((s*.133,.0,.074),(.016,.036,.028),G,'gog',rot=Matrix.Rotation(s*.98,3,'Y'),bevel=.004)
    st=[sh(u,0,.0035) for u in()]; 
    def strap(u,v): a=1.12+u*(2*math.pi-2.24); return V((math.sin(a)*.1415,lerp(-.018,.018,v)-.004*math.cos(a),math.cos(a)*.170-.004))
    patch(strap,34,2,G,'gog',solid=.003,sub=0,angle=70)
def boots():
    G='bt'  # y: ankle to knee, z: toward the toe
    sec=lambda t:(lerp(.057,.062,smooth(0,.35,t))-.004*smooth(.7,1,t)+.004*math.sin(t*3),lerp(.066,.072,smooth(0,.4,t))+.004*math.sin(t*3),2.7)
    sweep([(0,.035,-.004),(0,.10,-.006),(0,.20,-.008),(0,.30,-.004),(0,.375,.002)],sec,G,'bootA',n=28,per=6,sub=1 if Q else 0)
    sweep([(0,.352,.001),(0,.372,.002),(0,.392,.003)],(.064,.075,2.6),G,'black',n=24,per=3)
    patch(lambda u,v:V(((v*2-1)*lerp(.036,.050,u),lerp(.12,.375,u),.060+.016*smooth(0,.3,u)+.006*math.sin(u*9)*.4-abs(v*2-1)**2.4*.026)),12,8,G,'bootB',solid=.007,sub=1 if Q else 0)
    for y in(.085,.165,.245,.32):
        a=[V((math.sin(q)*.0675,y+.010*math.cos(q),math.cos(q)*.079-.004)) for q in [-.55+i*.29 for i in range(12)]]; sweep(a,(.0095,.0026,4),G,'bootC',n=6,raw=True,up=(0,1,0)); box((-.069,y,.022),(.012,.026,.034),G,'bootC',bevel=.003); box((-.075,y+.002,.022),(.006,.014,.044),G,'black',bevel=.002)
    patch(lambda u,v:V((-.066+.014*abs(v*2-1)**2-(.004*math.sin(u*3)),lerp(.05,.33,u),lerp(-.066,.0,v))),8,4,G,'bootB',solid=.006,sub=1 if Q else 0)
    G='ft'
    sweep([(0,.004,-.082),(0,.006,-.052),(0,.012,.0),(0,-.002,.060),(0,-.016,.120),(0,-.024,.168),(0,-.028,.198)],lambda t:(lerp(.040,.050,smooth(0,.2,t))+.004*smooth(.4,.7,t)-.022*smooth(.86,1,t),lerp(.050,.062,smooth(0,.22,t))-.030*smooth(.35,.95,t),2.9),G,'bootA',n=28,per=5,sub=1 if Q else 0)
    sole=cat([(-.040,-.088,0),(0,-.098,0),(.040,-.088,0),(.045,-.03,0),(.044,.05,0),(.054,.12,0),(.046,.180,0),(.018,.212,0),(-.018,.212,0),(-.046,.180,0),(-.054,.12,0),(-.044,.05,0),(-.045,-.03,0)],4,True)
    plate([[(p.x,p.y) for p in sole]],.020,G,'black',Matrix.Translation((0,-.056,0))@Matrix(((1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1))),bevel=.003)
    for i in range(10 if Q else 0): z=-.075+i*.029; box((0,-.070,z),(.082,.008,.012),G,'black',bevel=0)
    patch(lambda u,v:V(((v*2-1)*lerp(.056,.044,u),-.010-.020*u-abs(v*2-1)**2.6*.030,lerp(.118,.206,u)+0*v)),6,8,G,'bootB',solid=.006,sub=1 if Q else 0)
    a=[V((math.sin(q)*.058,.012+math.cos(q)*.044,.048)) for q in [-1.6+i*.32 for i in range(11)]]; sweep(a,(.010,.0028,4),G,'bootC',n=6,raw=True,up=(0,0,1)); box((-.058,.022,.048),(.012,.034,.026),G,'bootC',bevel=.003)
    for s in(1,-1): cyl((s*.050,.018,-.004),(s*.064,.018,-.004),.021,G,'bootC',n=20,bevel=.004)
def gloves():
    for G,m in(('haL',1),('haR',-1)): # inner (thumb) side is +x*m
        sweep([(0,-.050,.004),(0,-.022,.010),(0,.012,.026),(0,.042,.033)],lambda t:(lerp(.031,.045,smooth(0,.6,t)),lerp(.029,.016,smooth(0,.8,t)),2.7),G,'glove',n=20,per=5,sub=1 if Q else 0); sweep([(0,-.062,.002),(0,-.050,.004),(0,-.038,.006)],(.035,.033,2.5),G,'gloveJ',n=18,per=2)
        for i in range(4):
            x=(-.0335+i*.0224)*m*-1; r=.0108-.0008*abs(i-1.4); R=.0305; pts=[V((x,.050+math.cos(a)*R,math.sin(a)*R)) for a in [1.95-k*.42 for k in range(9)]]; sweep(pts,lambda t:(r*(1-.12*t),r*(1-.12*t)*(1+.10*math.sin(t*19)),2.4),G,'glove' ,n=12,per=3); p=pts[1]; sweep([pts[0]+V((0,0,.007)),pts[1]+V((0,.002,.009)),pts[2]+V((0,.006,.004))],(.0085,.0045,3),G,'gloveJ',n=8,per=3)
        x=.043*m; pts=[V((x*.75,.005,.012)),V((x*1.05,.022,-.012)),V((x*1.02,.044,-.029)),V((x*.92,.068,-.026))]; sweep(pts,lambda t:(.0135-.003*t,.0125-.003*t,2.3),G,'glove',n=12,per=4)
def extras():
    # brace and chest guard live in the torso frame: y up the spine, z out of the chest
    G='brace'; n=30; vs=[]
    P=[V((math.sin(i/n*6.2832)*.112,.500+.034*math.cos(i/n*6.2832)+.010*abs(math.sin(i/n*6.2832)),math.cos(i/n*6.2832)*.108+.004)) for i in range(n+1)]; sweep(P,(.016,.030,3),G,'black',n=12,raw=True,up=(0,1,0),cap=False,sub=1 if Q else 0)
    sweep([(0,.468,-.108),(0,.40,-.146),(0,.30,-.158)],lambda t:(.036-.010*t,.008,3.5),G,'black',n=12,up=(1,0,0)); box((0,.492,.122),(.09,.035,.016),G,'j2',bevel=.005)
    G='chest'
    def fr(u,v): t=v*2-1; w=lerp(.120,.165,smooth(0,.6,u))-.05*smooth(.8,1,u); return V((t*w,lerp(.12,.455,u),.132+.022*math.sin(u*3)-abs(t)**2.6*.075+.007*smooth(.2,.12,abs(abs(t)-.42))))
    patch(fr,14,18,G,'black',solid=.009,sub=1 if Q else 0)
    def bk(u,v): t=v*2-1; w=lerp(.105,.160,smooth(0,.6,u))-.05*smooth(.8,1,u); return V((t*w,lerp(.12,.455,u),-(.150+.022*math.sin(u*3)-abs(t)**2.6*.075+.008*smooth(.22,.10,abs(t)))))
    patch(bk,14,16,G,'black',solid=.009,sub=1 if Q else 0)
    for s in(1,-1): sweep([(s*.118,.425,.115),(s*.142,.500,.02),(s*.122,.43,-.125)],(.026,.006,4),G,'black',n=8); sweep([(s*.145,.20,.095),(s*.182,.20,0),(s*.140,.20,-.12)],(.014,.003,4),G,'black',n=6,up=(0,1,0))
    G='neck'; sweep([(0,.44,-.006),(0,.50,-.002),(0,.55,.012),(0,.62,.030)],lambda t:(.088-.026*smooth(0,.5,t),.080-.018*smooth(0,.5,t),2.1),G,'black',n=22,per=5); sweep([(0,.492,-.004),(0,.506,-.002),(0,.522,.002)],(.076,.070,2.1),G,'black',n=22,per=3); G='chest'
    patch(lambda u,v:V(((v*2-1)*.060,lerp(.33,.42,u),.158+.012*math.sin(u*3)-abs(v*2-1)**2*.012)),4,6,G,'j2',solid=.006,sub=1 if Q else 0)
def rider_groups(j):
    T,F=torso_axis(j); I=Matrix.Identity(4)
    def fr(o,y,z): y=y.normalized(); z=(z-y*z.dot(y)).normalized(); x=y.cross(z); m=Matrix((x,y,z)).transposed().to_4x4(); m.translation=o; return m
    f=(j['toL']-j['ftL']).normalized(); g={'head':fr(j['head'],V((0,1,0)),V((0,0,1))),'brace':fr(j['pel'],T,F),'chest':fr(j['pel'],T,F),'neck':fr(j['pel'],T,F),'bt':fr(j['ftL'],j['knL']-j['ftL'],f)}
    up=(j['knL']-j['ftL']).normalized(); s=up.cross(f).normalized(); m=Matrix((s,f.cross(s),f)).transposed().to_4x4(); m.translation=j['ftL']; g['ft']=m
    for k in 'LR': d=(j['ha'+k]-j['el'+k]).normalized().lerp(V((0,0,1)),.55); h=j['ha'+k]+d*-.05; g['ha'+k]=fr(h,d,V((0,1,0)))
    return g
def build_rider(q,colname,frames=26):
    global Q; Q=q; globals()['Q']=q
    col=bpy.data.collections.new(colname); bpy.context.scene.collection.children.link(col); obs,j=clothes(q,frames); ao=rig(obs,j,col,'Rider rig' if q else 'Rider rig low')
    helmet(); boots(); gloves(); extras(); parts=join_all(col,rider_groups(j)); return obs,ao,parts,j
