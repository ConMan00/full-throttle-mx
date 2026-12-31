"""The rider: body, riding clothes, helmet, goggles, boots, gloves and body armour. All shapes are our own.

Build space: x = rider's left, y = up, z = forward. Clothes are built on the riding pose in rest.json and carry the ten bones the game moves.
Hard parts are built around their own joint. Boots are the right foot (outside is -x); the game mirrors them for the left.
"""
import json, numpy as np
from mathutils.bvhtree import BVHTree
UA,FA,TH,SHN,TOR=.295,.275,.43,.435,.5
def rider_mats():
    for n,c,me,r in [('jersey','#d7182a',0,.8),('sleeve','#c9c9c9',0,.8),('pants','#26262a',0,.8),('helmet','#f4f4f2',0,.2),('peak','#d7182a',0,.35),('gog','#16161a',0,.4),('lens','#e8742c',.8,.08),('strap','#16161a',0,.8),('black','#141416',0,.6),('bootA','#f0f0ee',0,.42),('bootB','#d7182a',0,.4),('bootC','#7a7a7a',0,.45),('metal','#b4b9c0',.8,.3),('glove','#f4f4f2',0,.7),('gloveJ','#d7182a',0,.6),('j2','#ffffff',0,.5),('skin','#c08a68',0,.6),('collar','#16161a',0,.8),('stitch','#9b9da1',0,.8)]: mat(n,c,me,r)
def J(): return {k:V(v) for k,v in json.load(open('rest.json')).items()}

# ---------------------------------------------------------------- helpers
def obj_from(obs):
    bm=bmesh.new(); dg=bpy.context.evaluated_depsgraph_get()
    for o in obs: me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm.from_mesh(me); bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); o=bpy.data.objects.new('b',me); bpy.context.scene.collection.objects.link(o); return o
def apply(o):
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me; return o
def remesh(o,vox,sm=4):
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m=o.modifiers.new('s','SMOOTH'); m.iterations=sm; m.factor=.5; return apply(o)
def take(): o=obj_from([o for l in PARTS.values() for o in l]); PARTS.clear(); return o
def torso_axis(j): T=(j['neck']-j['pel']).normalized(); F=V((1,0,0)).cross(T).normalized(); return T,F
def table(rows,t):
    """smooth interpolation through (t, a, b, ...) rows"""
    if t<=rows[0][0]: return rows[0][1:]
    for i,(p,q) in enumerate(zip(rows,rows[1:])):
        if t<=q[0]:
            f=(t-p[0])/(q[0]-p[0]); a=rows[max(0,i-1)]; b=rows[min(len(rows)-1,i+2)]; o=[]
            for k in range(1,len(p)):
                m0=(q[k]-a[k])/max(1e-6,q[0]-a[0])*(q[0]-p[0]); m1=(b[k]-p[k])/max(1e-6,b[0]-p[0])*(q[0]-p[0])
                o.append((2*f**3-3*f*f+1)*p[k]+(f**3-2*f*f+f)*m0+(3*f*f-2*f**3)*q[k]+(f**3-f*f)*m1)
            return tuple(o)
    return rows[-1][1:]
def limb(P,R,g='t',n=28,per=10): sweep(P,lambda t:(*table(R,t),2.1),g,'black',n=n,per=per,up=(1,0,.001))
def blob(c,X,Y,Z,r,g='t'):
    """a muscle: an ellipsoid along three directions"""
    vs=[];nu,nv=18,12
    for i in range(nu):
        for k in range(1,nv): a=i/nu*2*math.pi; b=k/nv*math.pi; vs.append(c+X*(r[0]*math.cos(a)*math.sin(b))+Y*(r[1]*math.cos(b))+Z*(r[2]*math.sin(a)*math.sin(b)))
    n=len(vs); vs+=[c+Y*r[1],c-Y*r[1]]; w=nv-1; fs=[]
    for i in range(nu):
        j=(i+1)%nu; fs+=[(i*w+k,j*w+k,j*w+k+1,i*w+k+1) for k in range(w-1)]+[(n,j*w,i*w),(n+1,i*w+w-1,j*w+w-1)]
    mk(vs,fs,g,'black')

# ---------------------------------------------------------------- body and clothes
def shapes(j,vox):
    T,F=torso_axis(j); X=V((1,0,0)); p=j['pel']; a=lambda t,f=0,x=0:p+T*t+F*f+X*x
    # jersey: waist, rib cage, chest, back, shoulders. The back rounds a little, the way it does on a bike
    limb([a(-.09,-.004),a(.05,-.014),a(.17,-.024),a(.29,-.026),a(.40,-.016),a(.47,-.004),a(.545,.014)],[(0,.139,.109),(.2,.144,.110),(.38,.146,.109),(.58,.153,.109),(.74,.154,.103),(.87,.106,.082),(1,.060,.060)])
    for s,k in(('L',1),('R',-1)):
        blob(a(.365,.042,k*.064),X,T,F,(.074,.076,.036)); blob(a(.29,-.026,k*.098),X,T,F,(.054,.130,.068)); blob(a(.375,-.072,k*.074),X,T,F,(.078,.098,.038))
        sh,el,ha=j['sh'+s],j['el'+s],j['ha'+s]; d=(ha-el).normalized(); u=(el-sh).normalized()
        limb([a(.530,-.006,k*.030),a(.474,-.014,k*.090),sh+T*.016-F*.008],[(0,.044,.044),(.5,.040,.040),(1,.041,.043)]) # neck into shoulder
        blob(sh+u*.022+T*.004,X,T,F,(.054,.054,.056))
        limb([a(.40,-.005,k*.10),sh+u*.0,sh.lerp(el,.45),el,el.lerp(ha,.40),ha-d*.050],[(0,.052,.066),(.14,.050,.057),(.36,.0465,.0490),(.58,.0435,.0455),(.74,.0440,.0452),(.92,.0385,.0400),(1,.0350,.0370)])
        pole=(el-(sh+ha)/2).normalized(); blob(el+pole*.012-d*.0,u,(d-u).normalized(),pole,(.038,.034,.030))
    # the bottom of the jersey is worn outside: a loose layer over the hips, the seat and the top of the thighs, open at the hem
    limb([a(-.20,-.012),a(-.08,-.004),a(.04,-.010),a(.17,-.020)],[(0,.126,.120),(.3,.137,.123),(.62,.144,.117),(1,.143,.110)]); blob(a(-.012,.092),X,T,F,(.098,.080,.172))
    for s,k in(('L',1),('R',-1)):
        hi,kn=j['hi'+s],j['kn'+s]; blob(a(-.050,-.038,k*.062),X,T,F,(.078,.102,.080)); limb([hi+T*.02-X*(k*.004),hi.lerp(kn,.22)-X*(k*.002),hi.lerp(kn,.55)-X*(k*.012)],[(0,.082,.095),(.45,.086,.103),(1,.084,.100)])
    jersey=remesh(take(),vox,5)
    # trousers: hips, seat, thighs and room for knee braces, tucked into the boots
    limb([a(-.17,.012),a(-.08,.0),a(.04,-.010),a(.17,-.020)],[(0,.090,.082),(.3,.130,.103),(.62,.130,.098),(1,.124,.094)])
    for s,k in(('L',1),('R',-1)):
        hi,kn,ft=j['hi'+s],j['kn'+s],j['ft'+s]; d=(ft-kn).normalized(); u=(kn-hi).normalized(); pole=(kn-(hi+ft)/2).normalized(); side=V((k,0,0))
        blob(a(-.050,-.038,k*.062),X,T,F,(.073,.087,.062))
        limb([hi+T*.02,hi.lerp(kn,.22)+side*.010,hi.lerp(kn,.6),kn+pole*.002,kn+d*.12,kn+d*.27],[(0,.077,.084),(.2,.083,.091),(.44,.075,.082),(.66,.066,.071),(.8,.063,.065),(1,.053,.056)])
        blob(kn+pole*.026+d*.012,side,(d-u*.55).normalized(),pole,(.052,.088,.040)); blob(kn+side*.026+d*.01,pole,(d-u*.3).normalized(),side,(.040,.078,.036)) # knee brace under the cloth
    return jersey,remesh(take(),vox,5)
def hem(j,p):
    """how far a point is past the hem of the jersey. The hem sits on the lap in front, a hand down the thigh at the side and under the seat behind"""
    T,F=torso_axis(j); q=p-j['pel']; return q.dot(F)*.584-q.dot(T)*.812-.032-hem_drop(j,p)
# measured on the standing rider, from the front round to the back: what it takes for the hem to hang level
LEVEL=[(0,.004),(12,.006),(24,.009),(36,-.009),(48,-.024),(60,-.008),(72,.018),(84,.046),(96,.054),(108,.040),(120,.020),(132,.007),(144,.007),(156,.013),(180,.016)]
def hem_drop(j,p):
    """lower at the sides, and in the middle in front so it hangs level when the rider stands"""
    T,F=torso_axis(j); q=p-j['pel']; x=abs(p.x); a=q.dot(F)*.812+q.dot(T)*.584; fr=smooth(.05,.15,a); return .040*smooth(.05,.19,x)*(1-.24*fr)+fr*(.022*(1-smooth(.0,.105,x))-.006*smooth(.03,.10,x))+.022*(1-smooth(-.17,-.06,a))+table(LEVEL,math.degrees(math.atan2(x,a+.02)))[0]
def ease(o,room):
    """a little room between body and cloth, and an even surface for the creases"""
    m=o.modifiers.new('s','SMOOTH'); m.iterations=6; m.factor=.5; m=o.modifiers.new('d','DISPLACE'); m.strength=room; m.mid_level=0; return apply(o)
def folds(o,j,kind):
    """creases where real riding gear bunches up: inside the elbows, over the waistband, behind the knees, above the boots"""
    from mathutils import noise
    T,F=torso_axis(j); nz=lambda p,f,s:noise.noise(V((p.x*f+s,p.y*f-s*.7,p.z*f+s*1.3)))
    ridge=lambda ph:max(0,.5+.5*math.cos(ph))**1.7-.36; bump=lambda x,c,w:math.exp(-((x-c)/w)**2); L=2*math.pi; mv=[]
    def limb_at(p,a,b,c): # distance along the limb and how far round to the inside of the bend
        u=(b-a).normalized(); w=(c-b).normalized(); pole=(b-(a+c)/2).normalized(); l1=(b-a).length; bis=(u+w).normalized()
        # both halves of the limb are blended through the joint, so nothing jumps at the bend
        f=smooth(-.055,.055,(p-b).dot(bis)); la,lb=(p-a).dot(u),(p-b).dot(w); ra,rb=p-(a+u*la),p-(b+w*lb); g=lambda r,d:(r.normalized(),.5-.5*r.normalized().dot((pole-d*pole.dot(d)).normalized()),r.length)
        A,B=g(ra,u),g(rb,w); return la*(1-f)+(lb+l1)*f,A[1]*(1-f)+B[1]*f,0,A[2]*(1-f)+B[2]*f
    for v in o.data.vertices:
        p=v.co; s='L' if p.x>=0 else 'R'; k=1 if p.x>=0 else -1; q=p-j['pel']; t=q.dot(T); f=q.dot(F); x=abs(p.x); w1=nz(p,7,3.1); w2=nz(p,15,9.7); h=0
        gate=lambda sd,lo=-.18:smooth(lo,lo+.42,nz(p,8.5,sd))
        if kind=='jersey':
            l,ins,_,r=limb_at(p,j['sh'+s],j['el'+s],j['ha'+s]); arm=smooth(.02,.09,l)*(1-smooth(.085,.12,r)); end=1-smooth(.475,.505,l)
            if arm>0:
                A=.0016+.0052*bump(l,UA,.075)*(.25+.75*ins)+.0030*bump(l,.455,.045)+.0034*bump(l,.10,.06)*ins
                h+=arm*end*A*(ridge(L*(l/.050+.55*ins+w1*.75))*gate(1.7)+.55*ridge(L*(l/.030-.8*ins+w1*.9+w2*.2))*gate(5.3,-.05))
            b=1-arm; side=smooth(.05,.14,x); A=.0012+.0040*bump(t,.13,.075)+.0030*side*bump(t,.27,.13)
            h+=b*A*(ridge(L*((t*.86+x*.75*(1 if f>0 else .8))/.060+w1*.85))*gate(8.1)+.6*ridge(L*((t*.95-x*.55)/.040+w1*.9+w2*.2))*gate(2.2,-.05))
            lo=b*(1-smooth(.02,.17,t)); an=math.atan2(p.x,f+.02); h=h*(1-.55*lo)+lo*.0046*(ridge(L*(an*1.45+w1*.9+t*1.5))*gate(3.3,-.12)+.4*ridge(L*(an*2.9-w1+w2*.3))*gate(6.1)) # hangs in soft pleats toward the hem
        else:
            l,ins,_,r=limb_at(p,j['hi'+s],j['kn'+s],j['ft'+s]); sh=l-TH; leg=smooth(.07,.20,l); end=1-smooth(.095,.125,sh)
            A=.0016+.0056*bump(sh,-.015,.085)*max(0,ins)**1.3+.0046*bump(sh,.070,.035)
            h+=leg*end*A*(ridge(L*(l/.054+.5*ins+w1*.8))*gate(4.4)+.55*ridge(L*(l/.032-.7*ins+w1*.9+w2*.2))*gate(7.9,-.05))
            h+=(1-leg)*.0026*ridge(L*((t*.7+x)/.062+w1*.8))*gate(6.6)*(1-smooth(.03,.07,t))
        mv.append(v.normal*h*(1.5 if kind=='jersey' else 1.4))
    for v,d in zip(o.data.vertices,mv): v.co+=d
    if kind=='pants': # the front of the hip is a tight crease on the bike and opens up when the rider stands, so keep it soft
        g=o.vertex_groups.new(name='soft')
        for v in o.data.vertices:
            S='L' if v.co.x>=0 else 'R'; c=j['hi'+S]+F*.085-T*.02; c2=j['hi'+S]-T*.105+F*.015; knee=j['kn'+S]+(j['kn'+S]-(j['hi'+S]+j['ft'+S])/2).normalized()*.075; w=max(1-smooth(.05,.13,(v.co-c).length),1-smooth(.06,.13,(v.co-c2).length),1-smooth(.05,.095,(v.co-knee).length)) # and the fold under the seat
            if w>0: g.add([v.index],w,'REPLACE')
        m=o.modifiers.new('h','SMOOTH'); m.iterations=30 if len(o.data.vertices)>12000 else 10; m.factor=.5; m.vertex_group='soft'; apply(o); o.vertex_groups.clear()
    m=o.modifiers.new('s','SMOOTH'); m.iterations=1; m.factor=.3; apply(o)
BN=['hip','torso','uaL','uaR','faL','faR','thL','thR','shL','shR']
def weights(o,j,kind,under=None):
    T,F=torso_axis(j); n=len(o.data.vertices); W=np.zeros((n,len(BN)))
    for v in o.data.vertices:
        p=v.co; s='L' if p.x>=0 else 'R'; w=W[v.index]
        if kind=='jersey':
            sh,el,ha=j['sh'+s],j['el'+s],j['ha'+s]; D=(el-sh).normalized(); d=(p-sh).dot(D); dl=min((p-sh.lerp(el,k/8)).length for k in range(9)); d2=min((p-el.lerp(ha,k/8)).length for k in range(9))
            arm=smooth(-.02,.085,d)*(1-smooth(.082,.115,min(dl,d2))); arm=max(arm,1-smooth(.072,.092,d2)); bis=((ha-el).normalized()+D).normalized(); fo=smooth(-.05,.05,(p-el).dot(bis))
            h=1-smooth(-.02,.16,(p-j['pel']).dot(T)); w[BN.index('ua'+s)]=arm*(1-fo); w[BN.index('fa'+s)]=arm*fo; w[0]=(1-arm)*h; w[1]=(1-arm)*(1-h)
        else:
            hi,kn,ft=j['hi'+s],j['kn'+s],j['ft'+s]; D=(kn-hi).normalized(); d=(p-hi).dot(D); bis=((ft-kn).normalized()+D).normalized(); fo=smooth(-.105,.105,(p-kn).dot(bis)); leg=smooth(-.04,.14,d)*smooth(0,.035,abs(p.x)+max(0,d-.10)); tt=(p-j['pel']).dot(T); up=smooth(-.02,.16,tt)*smooth(-.03,.03,tt); leg*=1-smooth(.055,.105,tt)*(1-smooth(.15,.23,(p-j['pel']).dot(F))) # the waistband stays with the body
            w[BN.index('th'+s)]=leg*(1-fo); w[BN.index('sh'+s)]=leg*fo; w[0]=(1-leg)*(1-up); w[1]=(1-leg)*up
    E=np.array([e.vertices[:] for e in o.data.edges]); deg=np.bincount(E.ravel(),minlength=n)[:,None]
    for _ in range(10 if kind=='jersey' else 22): S=np.zeros_like(W); np.add.at(S,E[:,0],W[E[:,1]]); np.add.at(S,E[:,1],W[E[:,0]]); W=.4*W+.6*S/np.maximum(deg,1)
    if under: # below the waist the jersey moves with the trousers under it, a little looser
        from mathutils.kdtree import KDTree
        po,Wp=under; kd=KDTree(len(po.data.vertices)); [kd.insert(v.co,v.index) for v in po.data.vertices]; kd.balance(); K=np.zeros((n,1))
        for v in o.data.vertices:
            i=v.index; t=(v.co-j['pel']).dot(T); k=(1-smooth(.08,.17,t))*(1-smooth(.0,.05,W[i,2:6].sum())); K[i]=k
            if k>0: hit=kd.find_n(v.co,6); d=np.array([1/(h[2]+.004) for h in hit]); W[i]=W[i]*(1-k)+k*(Wp[[h[1] for h in hit]]*d[:,None]).sum(0)/d.sum()
        for _ in range(26 if n>4000 else 9): S=np.zeros_like(W); np.add.at(S,E[:,0],W[E[:,1]]); np.add.at(S,E[:,1],W[E[:,0]]); W=W*(1-.6*K)+.6*K*S/np.maximum(deg,1)
    ix=np.argsort(-W,1)[:,:4]; R=np.zeros_like(W); np.put_along_axis(R,ix,np.take_along_axis(W,ix,1),1); R/=R.sum(1,keepdims=True)
    for b,nm in enumerate(BN):
        g=o.vertex_groups.new(name=nm)
        for i in np.nonzero(R[:,b]>.002)[0]: g.add([int(i)],float(R[i,b]),'REPLACE')
    return R
def uvs(o,j,kind,W):
    """u goes round the body part and v along it. Lettering reads the right way on both arms"""
    T,F=torso_axis(j); uv=o.data.uv_layers.new(name='UVMap'); names=['jersey','sleeve'] if kind=='jersey' else ['pants']
    for n in names: o.data.materials.append(MATS[n])
    def frame(p,a,b,ref): Y=(b-a).normalized(); Z=(ref-Y*ref.dot(Y)).normalized(); X=Y.cross(Z); q=p-a; return (math.atan2(q.dot(X),q.dot(Z))/(2*math.pi))%1, q.dot(Y)
    def both(a,b,L_,wa,wb):
        k=wb/(wa+wb) if wa+wb>1e-4 else 0; d=(b[0]-a[0]+.5)%1-.5; return (a[0]+d*k)%1,a[1]*(1-k)+(b[1]+L_)*k
    def is_arm(f):
        c=f.center; s='L' if c.x>=0 else 'R'; w=W[list(f.vertices)].mean(0); D_=(j['el'+s]-j['sh'+s]).normalized(); q_=c-j['sh'+s]; dd=q_.dot(D_); return (dd>.03 and dd<.12 and (q_-D_*dd).length<.115) or w[2:6].sum()>.72
    ARM=set()
    if kind=='jersey': # a sleeve is one piece: stray patches on the ribs belong to the body
        left={f.index for f in o.data.polygons if is_arm(f)}; at={}; big=[]
        for i in left:
            for v in o.data.polygons[i].vertices: at.setdefault(v,[]).append(i)
        while left:
            st=[left.pop()]; got=set(st)
            while st:
                for v in o.data.polygons[st.pop()].vertices:
                    for k in at[v]:
                        if k in left: left.discard(k); got.add(k); st.append(k)
            big.append(got)
        big.sort(key=len); ARM=big[-1]|big[-2]; print('sleeve pieces',[len(b) for b in big])
    for f in o.data.polygons:
        s='L' if f.center.x>=0 else 'R'; arm=f.index in ARM
        if arm: f.material_index=1
        US=[]
        for li in f.loop_indices:
            p=o.data.vertices[o.data.loops[li].vertex_index].co
            if arm:
                sh,el,ha=j['sh'+s],j['el'+s],j['ha'+s]; pole=el-(sh+ha)/2; wv=W[o.data.loops[li].vertex_index]; u,l=both(frame(p,sh,el,pole),frame(p,el,ha,pole),UA,wv[2:4].sum(),wv[4:6].sum()); u=(1-u)%1; v_=l/(UA+FA)
            elif kind=='jersey': 
                u,l=frame(p,j['pel'],j['neck'],F); q_=p-j['pel']; f0=.120*math.cos(u*2*math.pi)-.012; g0=f0*.584-.12*.812-.032-hem_drop(j,p); k_=smooth(-.02,.03,hem(j,p)-g0)*smooth(.19,.13,l); l=l*(1-k_)+k_*(.12-.18*max(0,min(1,1-hem(j,p)/g0))); v_=(l+.06)/.62 # the hem is the bottom edge of the artwork
            else:
                hi,kn,ft=j['hi'+s],j['kn'+s],j['ft'+s]; wv=W[o.data.loops[li].vertex_index]; pole=kn-(hi+ft)/2; u,l=both(frame(p,hi,kn,pole),frame(p,kn,ft,pole),TH,wv[6:8].sum(),wv[8:10].sum()); v_=1-l/(TH+.23)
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
def shade(o,others,rays=40,reach=.22,cavity=1.0,floor=.42):
    """dark in the folds and where parts meet, a touch lighter on the ridges; the game multiplies this into the paint"""
    me=o.data; n=len(me.vertices); P=np.array([v.co[:] for v in me.vertices]); N=np.array([v.normal[:] for v in me.vertices]); E=np.array([e.vertices[:] for e in me.edges]); deg=np.maximum(np.bincount(E.ravel(),minlength=n),1)[:,None]
    def avg(A): S=np.zeros_like(A); np.add.at(S,E[:,0],A[E[:,1]]); np.add.at(S,E[:,1],A[E[:,0]]); return S/deg
    Q_=P.copy()
    for _ in range(9): Q_=.5*Q_+.5*avg(Q_)
    cav=((Q_-P)*N).sum(1)[:,None]
    for _ in range(2): cav=.5*cav+.5*avg(cav)
    cav=np.clip(cav[:,0]/.0035,-1,1)
    trees=[]
    for q in [o]+others: trees.append(BVHTree.FromPolygons([v.co[:] for v in q.data.vertices],[p.vertices[:] for p in q.data.polygons]))
    ga=math.pi*(3-5**.5); D=[]
    for i in range(rays): z=1-(i+.5)/rays; r=math.sqrt(1-z*z); D.append((r*math.cos(ga*i),r*math.sin(ga*i),z))
    ao=np.zeros(n)
    for i in range(n):
        nn=V(N[i]); t=nn.orthogonal().normalized(); b=nn.cross(t); c=V(P[i])+nn*.004; h=0;tw=0
        for x,y,z in D:
            d=t*x+b*y+nn*z; tw+=z; m=1
            for tr in trees:
                hit=tr.ray_cast(c,d,reach)
                if hit[0] is not None: m=min(m,(hit[3]/reach)**.7)
            h+=z*m
        ao[i]=h/tw
    ao=ao[:,None]
    for _ in range(2): ao=.5*ao+.5*avg(ao)
    k=np.clip(ao[:,0]**1.15,0,1)*(1-.42*cavity*np.clip(cav,0,1))*(1+.16*cavity*np.clip(-cav,0,1)); k=np.clip(k,floor,1.12)/1.12
    ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for i in range(n): ca.data[i].color=(k[i],k[i],k[i],1)
    me.color_attributes.active_color=ca
def turn_hem(o,j):
    """fold the bottom edge in, so the cloth has a thickness there"""
    T,F=torso_axis(j); N=F*.584-T*.812; bm=bmesh.new(); bm.from_mesh(o.data); bm.normal_update(); E=[e for e in bm.edges if e.is_boundary and all((v.co-j['pel']).dot(T)<.18 and (v.co-j['pel']).length<.36 for v in e.verts)]; vs={v for e in E for v in e.verts}
    for _ in range(12): # an even edge
        P={v:sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary),V((0,0,0)))/max(1,sum(e.is_boundary for e in v.link_edges)) for v in vs}
        for v in vs: v.co=v.co.lerp(P[v],.5)
    for inn,up in((.0035,.002),(.0015,.018)):
        nr={v:v.normal.copy() for v in vs} if inn==.0035 else {v:nr2[v] for v in vs}; r=bmesh.ops.extrude_edge_only(bm,edges=E); nv=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; ne=[g for g in r['geom'] if isinstance(g,bmesh.types.BMEdge)]; nr2={}
        old=list(vs)
        for v in nv: b=min(old,key=lambda w:(w.co-v.co).length_squared); nr2[v]=nr[b]; 
        for v in nv: v.co+=-nr2[v]*inn-N*up
        vs=set(nv); E=ne
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
def clothes(q):
    j=J(); T,F=torso_axis(j); jer,pan=shapes(j,.0068 if q else .0125)
    ends=[(j['ha'+s],(j['ha'+s]-j['el'+s]).normalized()) for s in 'LR']
    for e,d in ends: cut(jer,e-d*.062,d,lambda c,e=e:(c-e).length<.13)
    cut(jer,j['neck']+T*.004-F*.004,(T+F*.42).normalized(),lambda c:abs(c.x)<.10 and (c-j['neck']).length<.2); cutN=F*.584-T*.812
    for v in jer.data.vertices: v.co-=cutN*hem_drop(j,v.co)
    cut(jer,j['pel']+cutN*.032,cutN,lambda c:(c-j['pel']).dot(T)<.17 and (c-j['pel']).length<.40)
    for v in jer.data.vertices: v.co+=cutN*hem_drop(j,v.co)
    ease(jer,.004); folds(jer,j,'jersey')
    kk=[(j['kn'+s]+(j['ft'+s]-j['kn'+s]).normalized()*.235,(j['ft'+s]-j['kn'+s]).normalized()) for s in 'LR']
    for e,d in kk: cut(pan,e,d,lambda c,e=e:(c-e).length<.13)
    cut(pan,j['pel']+T*.105,(T-F*.12).normalized(),lambda c:(c-j['pel']).length<.30) # the waistband clears the top of the thighs
    ease(pan,.004); folds(pan,j,'pants')
    nr=[v.normal.copy() for v in pan.data.vertices] # the trousers stay clear of the jersey that hangs over them
    for v,n_ in zip(pan.data.vertices,nr): v.co-=n_*(.020*smooth(.004,-.040,hem(j,v.co)))
    for v in pan.data.vertices: # waistband stays hidden under the jersey, cuffs go down inside the boots
        qv=v.co-j['pel']; t=qv.dot(T)
        if qv.length<.24: d=qv-T*t; v.co-=d.normalized()*(.016*smooth(.045,.095,t))
        S='L' if v.co.x>=0 else 'R'; D=(j['ft'+S]-j['kn'+S]).normalized(); l=(v.co-j['kn'+S]).dot(D); d=(v.co-j['kn'+S])-D*l
        if d.length<.13: v.co-=d.normalized()*(.016*smooth(.07,.12,l))
    out=[]
    for o,k in((jer,'jersey'),(pan,'pants')):
        m=o.modifiers.new('d','DECIMATE'); m.ratio=(.42 if q else .30); apply(o)
        if k=='jersey':
            for S in 'LR': D=(j['el'+S]-j['sh'+S]).normalized(); cut(o,j['sh'+S]+D*.03,D,lambda c,S=S,D=D:abs((c-j['sh'+S]).dot(D)-.03)<.06 and ((c-j['sh'+S])-D*(c-j['sh'+S]).dot(D)).length<.125 and (c.x>0)==(S=='L'),drop=False)
            turn_hem(o,j)
        out.append(o)
    for o,k in zip(out,('jersey','pants')): shade(o,[x for x in out if x is not o],40 if q else 24)
    ca=out[0].data.color_attributes['Col'] # the lap is only hidden while sitting, so the shirt front keeps its colour there
    for v in out[0].data.vertices:
        d=v.co-j['pel']; w=(1-smooth(.14,.30,d.dot(T)))*smooth(-.03,.05,d.dot(F)); k=ca.data[v.index].color[0]
        if k<.84: k+=(.84-k)*.78*w; ca.data[v.index].color=(k,k,k,1)
    Wp=weights(out[1],j,'pants'); uvs(out[1],j,'pants',Wp); W=weights(out[0],j,'jersey',(out[1],Wp)); uvs(out[0],j,'jersey',W)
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

# ---------------------------------------------------------------- surfaces made from a table of sections
class Skin:
    """rows go along the part; each row is (position, [distance from the axis at each angle]). Position may differ per angle"""
    def __init__(s,angs,rows,axis='y',centre=(0,0,0)):
        s.A=[math.radians(a) for a in angs]; s.Y=[r[0] if isinstance(r[0],(list,tuple)) else [r[0]]*len(angs) for r in rows]; s.R=[r[1] for r in rows]; s.axis=axis; s.c=V(centre); s.n=len(rows)
        s.TY=[[(k,s.Y[k][i]) for k in range(s.n)] for i in range(len(angs))]; s.TR=[[(k,s.R[k][i]) for k in range(s.n)] for i in range(len(angs))]; s.full=angs[-1]>181
    def raw(s,k,a):
        a=(a+math.pi)%(2*math.pi)-math.pi
        if not s.full: a=abs(a)
        else: a%=2*math.pi
        # neighbours past the ends mirror, so the front and back stay smooth
        A=s.A; ys=[table(t,k)[0] for t in s.TY]; rs=[table(t,k)[0] for t in s.TR]
        ext=[(-A[1],ys[1] if not s.full else ys[-2],rs[1] if not s.full else rs[-2])]+list(zip(A,ys,rs))+[(2*A[-1]-A[-2],ys[-2] if not s.full else ys[1],rs[-2] if not s.full else rs[1])]
        return table(ext,a)
    def at(s,k,a,off=0):
        y,r=s.raw(k,a); p=V((math.sin(a)*r,y,math.cos(a)*r)) if s.axis=='y' else V((math.sin(a)*r,math.cos(a)*r,y))
        if off:
            e=.02; p1=s.at(min(k+e*3,s.n-1),a); p0=s.at(max(k-e*3,0),a); q1=s.at(k,a+e); q0=s.at(k,a-e); n=(p1-p0).cross(q1-q0)
            if n.length<1e-9: n=V((0,1,0))
            else:
                n.normalize(); o=V((p.x,p.y*.25,p.z)) if s.axis=='y' else V((p.x,p.y,0))
                if n.dot(o)<0: n=-n
            p=p+n*off
        return p+s.c*(0 if off and False else 0)
    def find(s,y,a):
        lo,hi=0,s.n-1; up=s.raw(hi,a)[0]>s.raw(lo,a)[0]
        for _ in range(26):
            m=(lo+hi)/2
            if (s.raw(m,a)[0]<y)==up: lo=m
            else: hi=m
        return (lo+hi)/2
    def on(s,y,a,off=0): return s.at(s.find(y,a),a,off)
    def mesh(s,nu,nv,group,mat,k0=0,k1=None,cap=False,**kw):
        k1=s.n-1 if k1 is None else k1; vs=[s.at(k0+(k1-k0)*q/nv,i/nu*2*math.pi) for i in range(nu) for q in range(nv+1)]; w=nv+1
        fs=[(i*w+q,((i+1)%nu)*w+q,((i+1)%nu)*w+q+1,i*w+q+1) for i in range(nu) for q in range(nv)]
        if cap: fs+=[tuple(i*w for i in range(nu)),tuple(i*w+nv for i in range(nu))]
        o=mk(vs,fs,group,mat,**kw); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def raised(f,nu,nv,group,mat,h=.004,edge=.12,base=-.002,**kw):
    """a panel that follows a surface: f(u,v,off). It stands h proud with rounded shoulders and runs back into the surface at its edge"""
    if not Q: nu=max(3,nu//2); nv=max(3,nv//2)
    ed=lambda t:[0,edge*.35]+[edge+(1-2*edge)*i/t for i in range(t+1)]+[1-edge*.35,1]; U=ed(max(1,nu-4)); W=ed(max(1,nv-4)); vs=[]
    for u in U:
        for v in W: m=min(u,1-u,v,1-v); e=base if m<=0 else lerp(base,h,.72) if m<edge*.9 else h; vs.append(f(u,v,e))
    w=len(W); return mk(vs,[(i*w+k,(i+1)*w+k,(i+1)*w+k+1,i*w+k+1) for i in range(len(U)-1) for k in range(w-1)],group,mat,**{'angle':40,**kw})
def stitches(f,h,ins=.07,long=.0034,gap=.0024,group='bt',mat='stitch',sides='uUvV'):
    """thread sewn round the inside edge of a panel, one small raised stitch at a time"""
    if not Q: return
    vs=[];fs=[]
    for c,(p,q) in {'v':((ins,ins),(1-ins,ins)),'U':((1-ins,ins),(1-ins,1-ins)),'V':((1-ins,1-ins),(ins,1-ins)),'u':((ins,1-ins),(ins,ins))}.items():
        if c not in sides: continue
        P=[f(lerp(p[0],q[0],i/60),lerp(p[1],q[1],i/60),h) for i in range(61)]; O=[f(lerp(p[0],q[0],i/60),lerp(p[1],q[1],i/60),h+.004) for i in range(61)]; D=[0]
        for i in range(60): D.append(D[-1]+(P[i+1]-P[i]).length)
        def at(d):
            i=next((k for k in range(60) if D[k+1]>=d),59); t=(d-D[i])/((D[i+1]-D[i]) or 1); return P[i].lerp(P[i+1],t),(O[i].lerp(O[i+1],t)-P[i].lerp(P[i+1],t)).normalized()
        d=gap
        while d+long<D[-1]:
            a,o=at(d); b,_=at(d+long); r=(b-a).cross(o).normalized()*.00065; m=a.lerp(b,.5); k=len(vs); vs+=[a-o*.0004,m+r,m-r,b-o*.0004,m+o*.0008]; fs+=[(k,k+1,k+4),(k+1,k+3,k+4),(k+3,k+2,k+4),(k+2,k,k+4)]; d+=long+gap
    if vs: mk(vs,fs,group,mat,angle=80)
def ribbon(pts,nor,prof,group,mat,closed=False,**kw):
    """run a profile [(across, out), ...] along a line that has its own outward directions"""
    n=len(pts); m=len(prof); vs=[]; fs=[]
    for i,p in enumerate(pts): t=(pts[(i+1)%n if closed else min(i+1,n-1)]-pts[i-1 if closed or i else 0]).normalized(); o=nor[i]; r=t.cross(o).normalized(); vs+=[p+r*a+o*b for a,b in prof]
    for i in range(n if closed else n-1):
        for k in range(m): q=(i+1)%n; fs.append((i*m+k,q*m+k,q*m+(k+1)%m,i*m+(k+1)%m))
    if not closed: fs+=[tuple(range(m)),tuple(range((n-1)*m,n*m))]
    return mk(vs,fs,group,mat,**{'angle':45,**kw})

# ---------------------------------------------------------------- helmet and goggles
def helmet():
    G='head'; rad=math.radians
    rows=[
        (.1470,[.0004]*7),(.1420,[.050,.050,.048,.044,.042,.048,.054]),(.1240,[.096,.094,.088,.079,.075,.088,.100]),(.0930,[.128,.124,.114,.102,.098,.116,.135]),
        (.0540,[.147,.142,.130,.117,.113,.134,.158]),(.0100,[.155,.149,.136,.1245,.1205,.143,.170]),(-.0350,[.160,.153,.138,.1265,.1225,.1415,.1660]),
        # below the eyes the shell drops into a short chin: lowest and narrowest at the front, with an edge that climbs towards the back
        ([-.0740,-.0730,-.0690,-.0620,-.0580,-.0520,-.0500],[.1665,.1570,.1380,.1250,.1210,.1380,.1600]),([-.1020,-.1000,-.0940,-.0820,-.0740,-.0630,-.0600],[.1690,.1,.1280,.1210,.1180,.1340,.1540]),
        ([-.1360,-.1330,-.1240,-.1040,-.0880,-.0730,-.0690],[.1735,.1,.1160,.1120,.1140,.1290,.1470]),([-.1700,-.1650,-.1480,-.1200,-.0980,-.0810,-.0760],[.1770,.1,.1040,.1060,.1090,.1240,.1400]),
        ([-.1930,-.1860,-.1640,-.1300,-.1040,-.0860,-.0810],[.1500,.1,.0930,.0990,.1050,.1200,.1340])]
    # the chin is a wedge: a narrow flat front, a crisp corner each side of it, then flat flanks running back to the jaw
    KA=[3,6,9,12,15,18]; HA=[0]+KA+[20,40,65,90,135,180]; FL=rad(7.6)
    def wedge(y,R):
        ys=list(y) if isinstance(y,(list,tuple)) else [y]*7; q=lambda L,a:L[0]+(L[1]-L[0])*(a/20)**2; Y=[ys[0]]+[q(ys,a) for a in KA]+ys[1:]
        if R[1]!=.1: return (Y if isinstance(y,(list,tuple)) else y,[R[0]]+[q(R,a) for a in KA]+list(R[1:]))
        z=R[0]; x1=z*math.tan(FL); x2=R[2]*math.sin(rad(40)); z2=R[2]*math.cos(rad(40)); m=(z2-z)/(x2-x1); at=lambda a:(z-m*x1)/(math.cos(rad(a))-m*math.sin(rad(a)))
        return (Y,[z]+[z/math.cos(rad(a)) if a<10 else at(a) for a in KA]+[at(20)]+list(R[2:]))
    # everything under the eyes is squeezed up, so the chin guard is about as tall as the goggles
    up=lambda y:y if y>-.06 else -.06+(y+.06)*.74
    S=Skin(HA,[wedge([up(v) for v in y] if isinstance(y,list) else y,R) for y,R in rows])
    # shell with a clean cut eye opening
    shell=S.mesh(120 if Q else 40,60 if Q else 22,G,'helmet',angle=21); port=cat([(0,.0455,0),(.05,.0460,0),(.082,.0420,0),(.099,.0270,0),(.103,.002,0),(.099,-.022,0),(.080,-.0440,0),(.050,-.0610,0),(0,-.0630,0),(-.050,-.0610,0),(-.080,-.0440,0),(-.099,-.022,0),(-.103,.002,0),(-.099,.0270,0),(-.082,.0420,0),(-.05,.0460,0)],5 if Q else 2,True)
    sc=bpy.context.scene; me=bpy.data.meshes.new('cut'); n=len(port); me.from_pydata([(p.x,p.y,z) for z in(.026,.34) for p in port],[],[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); cu=bpy.data.objects.new('cut',me); sc.collection.objects.link(cu)
    bvh=BVHTree.FromPolygons([v.co[:] for v in shell.data.vertices],[p.vertices[:] for p in shell.data.polygons])
    m=shell.modifiers.new('cut','BOOLEAN'); m.object=cu; m.operation='DIFFERENCE'; m.solver='EXACT'; apply(shell); bpy.data.objects.remove(cu)
    bm=bmesh.new(); bm.from_mesh(shell.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if (lambda c,n_:(c.z<.03 and abs(n_.z)>.98 and abs(c.x)<.112 and -.077<c.y<.051 and c.z>.02) or (bvh.find_nearest(c)[3]>.0016))(f.calc_center_median(),f.normal)],context='FACES'); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(shell.data); bm.free()
    m=shell.modifiers.new('so','SOLIDIFY'); m.thickness=.006; m.offset=-1
    rim=[]; rn=[]
    for p in port:
        h=bvh.ray_cast(V((p.x,p.y,.4)),V((0,0,-1)))
        if h[0] is None: h=bvh.find_nearest(V((p.x,p.y,.06)))
        rim.append(h[0]); rn.append((h[1] if h[1].z>0 else -h[1]).normalized())
    rn=[(rn[i-2]+rn[i-1]+rn[i]+rn[(i+1)%n]+rn[(i+2)%n]).normalized() for i in range(n)]
    ribbon(rim,rn,[(-.0032,-.007),(-.0032,.0012),(-.0010,.0024),(.0022,.0020),(.0036,-.0004),(.0030,-.007)],G,'black',closed=True)
    # soft lining, face foam, neck roll
    L=Skin(HA,[(y,[max(.0002,r-(.0085 if y0>-.06 else .0125)) for r in R]) for y,R in zip(S.Y,S.R) for y0 in [min(y)]]); L.mesh(40 if Q else 20,18 if Q else 8,G,'black',angle=80)
    e=[S.at(S.n-1,i/72*2*math.pi) for i in range(72)]; ribbon(e,[V((p.x,-.02,p.z)).normalized() for p in e],[(-.004,-.012),(-.005,.0002),(-.001,.0018),(.003,.0002),(.003,-.012)],G,'black',closed=True)
    arc=lambda a,y,r=0: V((math.sin(a)*(.1135+r),y,.040+math.cos(a)*(.104+r)-.10*max(0,abs(y)-.02)**1.3))
    patch(lambda u,v:arc((u*2-1)*1.28,lerp(-.080,.054,v),-.012),18,6,G,'black',solid=0,sub=0,angle=80)
    # vents: every one is a dark slot with a raised lip
    def slot(a,y,da,dy,tilt=0,lip=True,mat_='black'):
        f=lambda u,v,o:S.on(y+(v-.5)*dy+(u-.5)*tilt,a+(u-.5)*da,o)
        if lip: raised(lambda u,v,o:f(lerp(-.10,1.10,u),lerp(-.28,1.28,v),o),10,8,G,'helmet',h=.0034,edge=.16)
        raised(f,8,6,G,mat_,h=(.0040 if lip else .0009),edge=.10,base=(.001 if lip else -.002))
    for s in(1,-1):
        raised(lambda u,v,o:S.on(up(lerp(-.1060,-.0880,u)+(v-.5)*lerp(.0440,.0080,u)),s*rad(lerp(14.5+1.5*v,58,u)),o),14,8,G,'black',h=.0012,edge=.10)
        raised(lambda u,v,o:S.on(up(lerp(-.0560,-.1390,u)+(v-.5)*lerp(.0120,.0190,u)),s*rad(lerp(118,16,u)),o),22,8,G,'helmet',h=.0040,edge=.07)
        # crown strakes with an intake at the front
        c=[(12,.118),(15,.133),(30,.1405),(120,.1395),(158,.127),(163,.108)]
        if Q:
            pts=[S.on(V_y,s*rad(a_),0) for a_,V_y in c]; pts=[V((s*.040,p.y,p.z)) for p in (V((0,.121,.088)),V((0,.136,.050)),V((0,.1445,.0)),V((0,.136,-.055)),V((0,.112,-.098)))]; pp=[]; nn=[]
            for p in cat(pts,8):
                h=bvh.ray_cast(V((p.x,.0,.0)),(p-V((0,0,0))).normalized()); pp.append(h[0]); nn.append(h[1] if h[1].dot(h[0])>0 else -h[1])
            m_=len(pp); vs=[]; fs=[]
            for i,p in enumerate(pp):
                t=i/(m_-1); w=.017*(.55+.45*math.sin(min(1,t*3+.25)*math.pi/2))*(1-.72*smooth(.55,1,t)); h=.0085*smooth(-.02,.12,t)*(1-smooth(.6,1,t))+.0004; o=nn[i]; r=(pp[min(i+1,m_-1)]-pp[max(i-1,0)]).normalized().cross(o).normalized()
                vs+=[p+r*a*w+o*b for a,b in((-1,-.002),(-.86,h*.55),(-.45,h),(.45,h),(.86,h*.55),(1,-.002))]
            for i in range(m_-1):
                for k in range(5): fs.append((i*6+k,(i+1)*6+k,(i+1)*6+k+1,i*6+k+1))
            mk(vs,fs,G,'helmet',angle=38)
        p=S.on(.121,s*rad(24),.004); box(p,(.024,.007,.007),G,'black',rot=Matrix.Rotation(s*.40,3,'Y')@Matrix.Rotation(.75,3,'X'),bevel=.002)
        # side intake behind the eye opening, jaw line, exhaust at the back
        raised(lambda u,v,o:S.on(lerp(.058,.040,u)+(v-.5)*lerp(.034,.014,u),s*rad(lerp(112,166,u)),o),14,8,G,'helmet',h=.0075,edge=.16)
        raised(lambda u,v,o:S.on(lerp(.047,.040,u)+(v-.5)*lerp(.010,.007,u),s*rad(lerp(142,164,u)),o),8,5,G,'black',h=.0084,edge=.12,base=.004)
    raised(lambda u,v,o:S.on(lerp(-.046,-.072,v)+0*u,rad(lerp(138,222,u)),o),20,8,G,'helmet',h=.0060,edge=.16)
    # mouth vent: a six sided opening with dark mesh, set in a painted frame
    hexw=lambda v:table([(0,8.0),(.34,15.5),(.42,15.8),(1,8.5)],v)[0]
    mouth=lambda g:lambda u,v,o:S.on(up(lerp(-.1270,-.1800,v)),(u-.5)*2*rad(lerp(5.2,6.8,v)),o) if g else S.on(up(lerp(-.1360,-.1710,v)),(u-.5)*2*rad(lerp(3.6,5.1,v)),o)
    raised(mouth(1),14,12,G,'helmet',h=.0026,edge=.07); raised(mouth(0),14,12,G,'black',h=.0034,edge=.05,base=.003)
    if Q:
        for d in(1,-1):
            for k in range(-7,8):
                P=[]
                for i in range(13):
                    v=i/12; u=.5+k*.10+d*(v-.5)*.62
                    if .04<u<.96 and .03<v<.97: P.append(mouth(0)(u,v,.0036))
                if len(P)>2: ribbon(P,[V((p.x*.6,0,p.z)).normalized() for p in P],[(-.0007,0),(0,.0011),(.0007,0)],G,'black')
    # visor: flat angled panels that meet in crisp lines. A raised centre, a panel each side of it, then wings that fold down to the side screws
    def fold(a,pts):
        for (a0,y0),(a1,y1) in zip(pts,pts[1:]):
            if a<=a1+1e-6: return lerp(y0,y1,(a-a0)/(a1-a0))
        return pts[-1][1]
    def pk(u,v):
        s=v*2-1; a=abs(s); w=table([(0,.1190),(.25,.1170),(.6,.1110),(.88,.1040),(1,.0960)],u)[0]; z=table([(0,.046),(.25,.106),(.6,.188),(1,.268)],u)[0]-fold(a,[(0,0),(8/15,.002),(1,lerp(.050,.042,u))])
        y=table([(0,.1000),(.25,.1160),(.6,.1030),(1,.0730)],u)[0]; k=smooth(.02,.2,u)
        return V((s*w,y+fold(a,[(0,.0085*k),(4/15,.0075*k),(1/3,0),(.6,-.0090),(1,-lerp(.054,.034,u))]),z))
    def pk2(u,v): p=pk(u,v); q=bvh.find_nearest(p); d=(p-q[0]).dot(q[1] if q[1].dot(q[0])>0 else -q[1]); return p if d>.004 or u>.55 else p+(q[1] if q[1].dot(q[0])>0 else -q[1])*(.004-d)
    patch(pk2,20 if Q else 7,30,G,'peak',solid=.0036,sub=0,angle=13)
    for s in(1,-1):
        if Q:
            for k in range(3): patch(lambda u,v,k=k:pk(.44+k*.135+u*.085-v*.05,.5+s*lerp(.185,.285,v))+V((0,.0026,0)),3,3,G,'black',solid=.0030,sub=0,angle=30)
        W=[(34,.066),(54,.060),(74,.058),(92,.058)]
        raised(lambda u,v,o:S.on(table([(0,.080),(.5,.066),(1,.057)],u)[0]+(v-.5)*lerp(.046,.022,u),s*rad(lerp(40,96,u)),o),14,8,G,'peak',h=.0062,edge=.12)
        p=S.on(.0580,s*rad(89),.006); q=S.on(.0580,s*rad(89),.0100); cyl(p,q,.0085,G,'black',n=20,bevel=.0015); cyl(q,q+(q-p).normalized()*.0014,.0052,G,'metal',n=6)
    # goggles
    def bent(pts,d,n):
        # straight runs with small rounded corners
        pts=[V((x*.115,y,0)) for x,y in pts]; o=[pts[0]]
        for a,b,c in zip(pts,pts[1:],pts[2:]):
            p=b+(a-b).normalized()*min(d,(a-b).length*.45); q=b+(c-b).normalized()*min(d,(c-b).length*.45)
            o+=[p.lerp(b,k/n).lerp(b.lerp(q,k/n),k/n) for k in range(n+1)]
        return [V((p.x/.115,p.y,0)) for p in o+[pts[-1]]]
    half=[(.955,.008),(.890,.0300),(.700,.0375),(.250,.0405)]; low=[(.955,.008),(.915,-.0170),(.470,-.0530),(.290,-.0535),(.135,-.0290)]; nc=5 if Q else 2
    top=bent([(-x,y) for x,y in half]+half[::-1],.0055,nc); bot=bent(low+[(-x,y) for x,y in low[::-1]],.0055,nc); ln=top[:-1]+bot[:-1]; P=[arc(p.x,p.y,.004) for p in ln]; O=[V((p.x,0,p.z-.030)).normalized() for p in P]
    ribbon(P,O,[(-.0074,-.015),(-.0078,.0040),(-.0060,.0078),(.0042,.0084),(.0064,.0058),(.0066,-.015)],G,'gog',closed=True,sub=1 if Q else 0)
    ribbon([p-o*.013 for p,o in zip(P,O)],O,[(-.0085,-.010),(-.0085,.001),(.0050,.001),(.0050,-.010)],G,'black',closed=True)
    ed=lambda L_,a:next((lerp(p.y,q.y,(a-p.x)/(q.x-p.x or 1)) for p,q in zip(L_,L_[1:]) if p.x<=a<=q.x),L_[-1].y); bt_=sorted([V(p) for p in bot],key=lambda p:p.x)
    def lens(u,v): a=(u*2-1)*.945; y=lerp(ed(bt_,a)+.002,ed(top,a)-.002,v); return arc(a,y,.0050+.0040*math.sin(v*math.pi))
    patch(lens,44 if Q else 16,12 if Q else 5,G,'lens',solid=0,sub=0,angle=80)
    raised(lambda u,v,o:arc((u*2-1)*lerp(.21,.12,v),lerp(-.0440,-.0700,v)+.012*(1-abs(u*2-1))*(1-v),.006+o+.010*v),10,6,G,'black',h=.003,edge=.14,base=-.002)
    if Q:
        for k in range(-3,4):
            if k: raised(lambda u,v,o,k=k:arc(k*.215+(u-.5)*.13,.0462-.0012*abs(k)+(v-.5)*.0026,.0040+o),6,4,G,'black',h=.0032,edge=.2,base=.000)
    for s in(1,-1):
        if Q: cyl(arc(s*.925,.008,.010),arc(s*.925,.008,.0140),.0030,G,'black',n=10)
        A=[arc(s*.945,-.002,.006),arc(s*1.08,-.002,.0085),S.on(-.003,s*rad(66),.0075),S.on(-.004,s*rad(72),.0055)]; B=cat(A,4); ribbon(B,[V((p.x,0,p.z*.35)).normalized() for p in B],[(-.0165,-.002),(-.0150,.0030),(.0150,.0030),(.0165,-.002)],G,'gog')
    # strap follows the shell all the way round the back
    N=64 if Q else 26; st=[S.on(-.004-.006*math.sin(i/N*math.pi),rad(70+i/N*220),.0042) for i in range(N+1)]; vs=[]
    for i in range(N+1):
        a=rad(70+i/N*220); y=-.004-.006*math.sin(i/N*math.pi)
        for k in range(4): vs.append(S.on(y+(k/3-.5)*.041,a,.0040))
    mk(vs,[(i*4+k,(i+1)*4+k,(i+1)*4+k+1,i*4+k+1) for i in range(N) for k in range(3)],G,'strap',angle=80)

# ---------------------------------------------------------------- boots (right foot, outside is -x)
def boots():
    G='bt'; rad=math.radians # y from the ankle to the knee, z toward the toe
    A=[0,35,70,110,145,180,215,250,290,325,360]; sy=lambda f,fs,s,b,bs:[f,fs,s,s,bs,b,bs,s,s,fs,f]
    S=Skin(A,[(-.012,sy(.060,.064,.0510,.062,.062)),(.040,sy(.062,.064,.0520,.064,.062)),(.085,sy(.064,.065,.0530,.066,.063)),(.150,sy(.066,.067,.0570,.072,.069)),(.225,sy(.066,.069,.0610,.078,.074)),(.300,sy(.070,.072,.0625,.076,.073)),(.352,sy(.074,.076,.0640,.071,.071)),(.388,sy(.078,.079,.0655,.070,.071))])
    S.mesh(44 if Q else 18,20 if Q else 7,G,'bootA',angle=60)
    e=[S.at(S.n-1,i/40*2*math.pi) for i in range(40)]; ribbon(e,[V((p.x,.0,p.z)).normalized() for p in e],[(-.012,.0024),(.006,.0036),(.010,.0010),(.009,-.006),(-.012,-.004)],G,'black',closed=True)
    # shin plate: one long moulded panel, a contrast insert with ribs, knee flare at the top
    f=lambda y0,y1,a0,a1:lambda u,v,o:S.on(lerp(y0,y1,v),rad(lerp(a0,a1,u)),o)
    def shin(u,v,o): w=lerp(38,58,smooth(0,.55,v))-6*smooth(.9,1,v); return S.on(lerp(.074,.378,v),rad((u*2-1)*w-4),o)
    raised(shin,18,24,G,'bootA',h=.0068,edge=.07); stitches(shin,.0068,.095)
    def ins(u,v,o): w=lerp(13,34,smooth(0,.7,v)); return S.on(lerp(.120,.352,v),rad((u*2-1)*w-4),o)
    raised(ins,14,18,G,'bootB',h=.0092,edge=.07,base=.005); stitches(ins,.0092,.11)
    if Q:
        for k in range(5): y=.150+k*.040; raised(lambda u,v,o,y=y,k=k:S.on(y+(v-.5)*.0085+.012*abs(u*2-1),rad((u*2-1)*(12+k*3.2)-4),o),10,5,G,'black',h=.0104,edge=.14,base=.008)
    raised(f(.070,.350,150,206),12,18,G,'bootB',h=.0052,edge=.08); stitches(f(.070,.350,150,206),.0052,.12) # heel spine
    stitches(f(.060,.345,78,142),.0032,.075)
    raised(f(.060,.345,78,142),14,18,G,'black',h=.0032,edge=.06)   # grippy inside panel against the frame
    if Q:
        for k in range(7): y=.092+k*.035; raised(lambda u,v,o,y=y:S.on(y+(v-.5)*.012+.010*u,rad(lerp(84,136,u)),o),6,5,G,'bootC',h=.0050,edge=.18,base=.002)
    # four straps, each with a lever and a catch on the outside
    for k,y in enumerate((.098,.172,.246,.318)):
        raised(lambda u,v,o,y=y:S.on(y+(v-.5)*.024+.012*(1-u),rad(lerp(318,212,u)),o),16,6,G,'black',h=.0100,edge=.14,base=.003)
        raised(lambda u,v,o,y=y:S.on(y+(v-.5)*.031+.006,rad(lerp(302,262,u)),o),10,8,G,'bootB',h=.0148,edge=.16,base=.006)
        raised(lambda u,v,o,y=y:S.on(y+(v-.5)*.015+.006,rad(lerp(299,258,u)),o),10,6,G,'metal',h=.0186,edge=.18,base=.012)
        if Q: raised(lambda u,v,o,y=y:S.on(y+(v-.5)*.034+.003,rad(lerp(256,240,u)),o),7,8,G,'bootC',h=.0125,edge=.18,base=.004)
    # soft ankle
    for k in range(4 if Q else 2): y=.022+k*.0135*(1 if Q else 2); P=[S.on(y,rad(-62+i*12.4),.0015) for i in range(11)]; ribbon(P,[V((p.x,0,p.z)).normalized() for p in P],[(-.0062,-.003),(-.0045,.0030),(0,.0048),(.0045,.0030),(.0062,-.003)],G,'black')
    for (g_,_),l in PARTS.items(): # the shaft stops a hand below the knee
        if g_=='bt':
            for o in l:
                for v in o.data.vertices: v.co.y*=.885; v.co.x*=.93; v.co.z*=.93
    G='ft' # z forward; angle 0 is the top of the foot
    F=Skin([0,30,60,90,125,155,180],[(-.0880,[.030,.030,.030,.026,.034,.042,.044]),(-.0780,[.044,.045,.043,.037,.043,.050,.050]),(-.0450,[.060,.058,.053,.0450,.050,.053,.052]),(.0000,[.066,.062,.055,.0480,.051,.054,.052]),(.0450,[.058,.055,.050,.0480,.052,.056,.053]),(.0900,[.036,.038,.043,.0490,.056,.058,.055]),(.1350,[.019,.022,.032,.0500,.060,.061,.057]),(.1700,[.011,.013,.022,.0440,.060,.061,.058]),(.1960,[.001,.002,.008,.030,.052,.060,.059]),(.2060,[-.012,-.010,-.004,.012,.036,.050,.058])],axis='z')
    F.mesh(40 if Q else 16,26 if Q else 10,G,'bootA',cap=True,angle=60)
    ring_=lambda z0,z1:[p for p in cat([(-.034,-.092,0),(0,-.100,0),(.034,-.092,0),(.043,-.045,0),(.041,.03,0),(.050,.105,0),(.047,.165,0),(.027,.206,0),(0,.215,0),(-.027,.206,0),(-.047,.165,0),(-.052,.105,0),(-.043,.03,0),(-.043,-.045,0)],5 if Q else 2,True)]
    M=lambda y:Matrix.Translation((0,y,0))@Matrix(((1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1))); so=[(p.x,p.y) for p in ring_(0,0)]
    plate([[(x*1.04,z*1.012) for x,z in so]],.013,G,'bootC',M(-.0480),bevel=.002); plate([so],.012,G,'black',M(-.0605),bevel=.002)
    if Q:
        for i in range(11): z=-.082+i*.0275; box((0,-.0685,z),(.078 if -.06<z<.06 else .086,.007,.013),G,'black',bevel=.0015)
    g=lambda z0,z1,a0,a1:lambda u,v,o:F.on(lerp(z0,z1,v),rad(lerp(a0,a1,u)),o)
    toe=lambda u,v,o:F.on(lerp(.128,.2000,v),rad((u*2-1)*lerp(96,104,v)),o); raised(toe,18,12,G,'bootB',h=.0040,edge=.08); stitches(toe,.0040,.13,group='ft',sides='v') # toe cap
    raised(lambda u,v,o:F.on(lerp(.050,.118,v),rad(lerp(8,78,u)),o),12,10,G,'black',h=.0036,edge=.10)            # shift pad
    raised(g(-.084,-.022,40,320),24,10,G,'bootB',h=.0044,edge=.08); stitches(g(-.084,-.022,40,320),.0044,.14,group='ft',sides='V')
    for z_ in(.118,.122): stitches(lambda u,v,o,z_=z_:F.on(z_,rad(lerp(-84,84,u)),o),.0003,.02,group='ft',sides='v')
    raised(lambda u,v,o:F.on(lerp(.020,.052,v)+.018*abs(u*2-1),rad((u*2-1)*88),o),20,7,G,'black',h=.0070,edge=.14,base=.002); raised(lambda u,v,o:F.on(lerp(.040,.066,v),rad(lerp(-80,-48,u)),o),9,8,G,'metal',h=.0122,edge=.16,base=.004)
    for s in(1,-1): cyl((s*.046,.016,-.006),(s*.0610,.016,-.006),.0235,G,'bootC',n=26,bevel=.004); cyl((s*.0605,.016,-.006),(s*.0640,.016,-.006),.0130,G,'bootB',n=22,bevel=.0015); cyl((s*.0635,.016,-.006),(s*.0655,.016,-.006),.0055,G,'metal',n=6)

# ---------------------------------------------------------------- gloves, wrapped round a grip at y .050, z 0
def slim_feet():
    for (g_,_),l in PARTS.items():
        if g_=='ft':
            for o in l:
                for v in o.data.vertices: v.co.x*=.92
def gloves():
    for G,m in(('haL',1),('haR',-1)): # inner (thumb) side is +x*m
        sweep([(0,-.066,.001),(0,-.040,.006),(0,-.014,.014),(0,.014,.0265),(0,.038,.0335)],lambda t:(table([(0,.0295),(.25,.0290),(.55,.0375),(.85,.0435),(1,.0425)],t)[0],table([(0,.0265),(.3,.0235),(.6,.0195),(1,.0135)],t)[0],2.5),G,'glove',n=24,per=5,sub=1 if Q else 0)
        for i in range(4):
            x=(-.0325+i*.0215)*-m; k=abs(i-1.35); r=.0104-.0006*k; R=.0262+r*.30; L=[1.86-q*.30 for q in range(12 if i<3 else 11)]; pts=[V((x,.050+math.cos(a)*R,math.sin(a)*R)) for a in L]
            sweep(pts,lambda t,r=r:(r*(1-.10*t)*(1+.05*math.cos(t*18.8)),r*(1-.16*t)*(1+.09*math.cos(t*18.8)),2.3),G,'glove',n=14,per=3,sub=0,angle=70)
            if Q: # a seam line and two soft creases on each finger
                for w_ in(1.52,.92): P=[V((x+(q/6-.5)*2*r*.86,.050,0))+V((0,math.cos(w_),math.sin(w_)))*(R+r*(1-.10*(q/3-1)**4)-.0040*(q/3-1)**2) for q in range(7)]; ribbon(P,[V((0,math.cos(w_),math.sin(w_)))]*7,[(-.0007,-.001),(0,.0006),(.0007,-.001)],G,'glove')
        for i in range(4): # rubber guards on the knuckles, printed grip lines past them
            x=(-.0325+i*.0215)*-m; r=.0104-.0006*abs(i-1.35); R=.0262+r*.30
            def fin(a0,a1,wd,x=x,r=r,R=R):
                def f(u,v,o): ph=(u-.5)*wd; a=lerp(a0,a1,v)+.10*abs(2*u-1); e=r+.0002+o; return V((x+math.sin(ph)*e,.050+math.cos(a)*(R+math.cos(ph)*e),math.sin(a)*(R+math.cos(ph)*e)))
                return f
            raised(fin(1.47,1.02,1.75),8,8,G,'gloveJ',h=.0019,edge=.16,base=-.0012)
            if Q:
                for k in range(3): raised(fin(.80-k*.15,.735-k*.15,1.5),7,4,G,'gloveJ',h=.0009,edge=.2,base=-.0008)
        x=.0425*m; sweep([V((x*.62,-.004,.010)),V((x*.95,.012,-.006)),V((x*1.04,.032,-.0240)),V((x*.92,.056,-.0315)),V((x*.72,.074,-.0260))],lambda t:(.0140-.0030*t,.0130-.0035*t,2.3),G,'glove',n=14,per=4,sub=0,angle=70)
        # back of the hand: moulded pad, wrist strap and a snug cuff
        top_=lambda u,v,o:V(((u-.5)*lerp(.050,.068,v)*1.0,lerp(-.022,.028,v),lerp(.0315,.0465,v)-.010*abs(2*u-1)**2.2))+V((0,-.34,.94))*o
        raised(lambda u,v,o:top_(lerp(.10,.90,u),lerp(.62,.96,v)-.10*abs(2*u-1),o),12,6,G,'gloveJ',h=.0026,edge=.10,base=-.004); stitches(lambda u,v,o:top_(lerp(.02,.98,u),lerp(.06,1.0,v),o),.0004,.05,long=.0024,gap=.0018,group=G)
        if Q:
            for k in range(5): raised(lambda u,v,o,k=k:top_(.5+(k-2)*.135+(u-.5)*.045,lerp(.10+.05*abs(k-2),.46-.05*abs(k-2),v),o),4,8,G,'gloveJ',h=.0010,edge=.2,base=-.003)
        sweep([(0,-.062,.0005),(0,-.050,.0035),(0,-.036,.0065)],lambda t:(lerp(.0325,.0322,t),lerp(.0290,.0275,t),2.3),G,'glove',n=24,per=4,sub=0,angle=70)
        sweep([(0,-.060,.0015),(0,-.052,.003),(0,-.044,.0050)],(.0345,.0305,2.3),G,'glove',n=24,per=2,angle=50); box((0,-.052,.0318),(.020,.010,.0022),G,'gloveJ',rot=Matrix.Rotation(-.2,3,'X'),bevel=.001)

# ---------------------------------------------------------------- neck, neck brace and roost guard, in the torso frame: y up the spine, z out of the chest
def extras():
    G='neck'; sweep([(0,.45,.000),(0,.51,.006),(0,.56,.020),(0,.63,.044)],lambda t:(lerp(.060,.0535,smooth(0,.6,t)),lerp(.061,.0565,smooth(0,.6,t)),2.05),G,'skin',n=28,per=5); sweep([(0,.485,.003),(0,.505,.006),(0,.522,.0098)],lambda t:(lerp(.0605,.0590,t),lerp(.0630,.0615,t),2.05),G,'black',n=28,per=4)
    # the collar follows the real edge of the jersey
    j=J(); T_,F_=torso_axis(j); X_=V((1,0,0)); jo=[o for o in bpy.data.objects if o.name.startswith('skin__jersey')][0]; me=jo.data; Ci=C.inverted(); cnt={}
    for p_ in me.polygons:
        for e_ in p_.edge_keys: cnt[e_]=cnt.get(e_,0)+1
    pos={}
    for e_,n_ in cnt.items():
        if n_==1:
            for i in e_: q=Ci@me.vertices[i].co-j['pel']; pos[i]=V((q.dot(X_),q.dot(T_),q.dot(F_)))
    L_=[v for v in pos.values() if v.y>.40 and abs(v.x)<.12]; N=48 if Q else 20; an=lambda v:math.atan2(v.x,v.z+.006); P=[];O=[]
    for i in range(N):
        a_=i/N*2*math.pi; W_=[(math.exp(-(((an(v)-a_+math.pi)%(2*math.pi)-math.pi)/.13)**2),v) for v in L_]; s_=sum(w for w,_ in W_); P.append(sum((v*w for w,v in W_),V((0,0,0)))/s_)
    for i in range(N): O.append(V((P[i].x,.045,P[i].z+.006)).normalized())
    ribbon(P,O,[(-.0100,-.007),(-.0095,.0014),(-.0060,.0030),(.0060,.0030),(.0088,.0012),(.0088,-.007)],G,'collar',closed=True)
    # brace: a slim yoke that rests on the shoulders, open at the sides, with a pad down the back
    G='brace'
    def yo(a): c,s_=math.cos(a),math.sin(a); return V((s_*.116,.503-.014*c+.012*abs(s_)**2-.030*max(0,c)**3,c*(.098 if c<0 else .092)+.004))
    N=60 if Q else 24; P=[yo(i/N*2*math.pi) for i in range(N)]; O=[V((p.x*.35,.10,p.z*.35)).normalized() for p in P]
    wd=lambda i:.0165+.0055*abs(math.cos(i/N*2*math.pi))**3
    def rb(prof,mt,off=0,**k):
        vs=[];fs=[];m=len(prof)
        for i,p in enumerate(P): t=(P[(i+1)%N]-P[i-1]).normalized(); o=O[i]; r=t.cross(o).normalized(); vs+=[p+r*(a*wd(i))+o*(b+off) for a,b in prof]
        for i in range(N):
            for k_ in range(m): q=(i+1)%N; fs.append((i*m+k_,q*m+k_,q*m+(k_+1)%m,i*m+(k_+1)%m))
        mk(vs,fs,G,mt,angle=45,**k)
    rb([(-1,-.006),(-1,.001),(-.72,.0055),(.72,.0055),(1,.001),(1,-.006)],'black'); rb([(-.46,.004),(-.40,.0072),(-.20,.0072),(-.14,.004)],'j2')
    back=lambda u,v,o:V(((u-.5)*lerp(.080,.054,v),lerp(.505,.425,v),-(lerp(.100,.122,v)+o-.010*abs(2*u-1)**2)))
    raised(back,10,16,G,'black',h=.0070,edge=.12,base=-.004); raised(lambda u,v,o:back(lerp(.28,.72,u),lerp(.12,.62,v),o),8,10,G,'j2',h=.0092,edge=.14,base=.004)
    front=lambda u,v,o:V(((u-.5)*lerp(.090,.060,v),lerp(.474,.425,v),lerp(.094,.116,v)+o-.012*abs(2*u-1)**2)); raised(front,10,9,G,'black',h=.0070,edge=.14,base=-.004); raised(lambda u,v,o:front(lerp(.3,.7,u),lerp(.3,.75,v),o),7,7,G,'j2',h=.0092,edge=.16,base=.004)
    G='chest'
    def fr(u,v): t=v*2-1; w=lerp(.112,.160,smooth(0,.6,u))-.05*smooth(.8,1,u); return V((t*w,lerp(.12,.455,u),.128+.020*math.sin(u*3)-abs(t)**2.6*.075+.007*smooth(.2,.12,abs(abs(t)-.42))))
    patch(fr,14,18,G,'black',solid=.009,sub=1 if Q else 0)
    def bk(u,v): t=v*2-1; w=lerp(.105,.155,smooth(0,.6,u))-.05*smooth(.8,1,u); return V((t*w,lerp(.12,.455,u),-(.146+.020*math.sin(u*3)-abs(t)**2.6*.075+.008*smooth(.22,.10,abs(t)))))
    patch(bk,14,16,G,'black',solid=.009,sub=1 if Q else 0)
    for s in(1,-1): sweep([(s*.114,.425,.112),(s*.136,.505,.02),(s*.118,.43,-.122)],(.026,.006,4),G,'black',n=8); sweep([(s*.140,.20,.092),(s*.176,.20,0),(s*.136,.20,-.118)],(.014,.003,4),G,'black',n=6,up=(0,1,0))
    patch(lambda u,v:V(((v*2-1)*.060,lerp(.33,.42,u),.153+.012*math.sin(u*3)-abs(v*2-1)**2*.012)),4,6,G,'j2',solid=.006,sub=1 if Q else 0)
def rider_groups(j):
    T,F=torso_axis(j)
    def fr(o,y,z): y=y.normalized(); z=(z-y*z.dot(y)).normalized(); x=y.cross(z); m=Matrix((x,y,z)).transposed().to_4x4(); m.translation=o; return m
    f=(j['toR']-j['ftR']).normalized(); g={'head':fr(j['head'],V((0,1,0)),V((0,0,1))),'brace':fr(j['pel'],T,F),'chest':fr(j['pel'],T,F),'neck':fr(j['pel'],T,F),'bt':fr(j['ftR'],j['knR']-j['ftR'],f)}
    up=(j['knR']-j['ftR']).normalized(); s=up.cross(f).normalized(); m=Matrix((s,f.cross(s),f)).transposed().to_4x4(); m.translation=j['ftR']; g['ft']=m
    for k in 'LR': d=(j['ha'+k]-j['el'+k]).normalized().lerp(V((0,0,1)),.55); h=j['ha'+k]+d*-.05; g['ha'+k]=fr(h,d,V((0,1,0)))
    return g
def shade_parts(parts):
    """contact shading inside each hard part, worked out in the part's own space"""
    by={}
    for o in parts: by.setdefault(o.name.split('__')[0],[]).append(o)
    for g,l in by.items():
        for o in l:
            o.data.update()
            if o.name.split('__')[1].split('.')[0] not in('lens','strap'): shade(o,[x for x in l if x is not o],28 if Q else 14,.05,.25,.40)
def build_hard(q,col):
    global Q; Q=q; helmet(); boots(); slim_feet(); gloves(); extras(); parts=join_all(col,rider_groups(J())); shade_parts(parts); return parts
def build_clothes(q,col):
    global Q; Q=q; obs,j=clothes(q); return obs,rig(obs,j,col,'Rider rig' if q else 'Rider rig low')
