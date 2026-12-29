import math
# Shared measurements, small helpers and the build order. The bikes themselves are in rk.py and brands.py.
RK=math.atan2(.33,.61); LEN=math.hypot(.33,.61); SL=math.hypot(.6,.12)
STYLES='ABCDEFVR'
def bike_mats():
    for n,c,me,r in [('liv','#d7182a',0,.32),('frame','#b9bdc2',.85,.36),('alu','#c8ccd2',.9,.3),('engine','#6b6f74',.7,.5),('case','#94989d',.85,.42),('black','#17181a',0,.55),('rubber','#101011',0,.85),('seat','#17171a',0,.8),('c1','#d7182a',0,.4),('c3','#16161a',0,.5),('gold2','#6e5140',.6,.45),('gold','#c9a24e',.95,.28),('steel','#aeb2b8',.95,.3),('exh0','#b7a894',.9,.3),('exh1','#9aa0a8',.85,.35),('exh2','#30343a',.3,.45),('rim','#1b1b1e',.55,.3),('tyre','#151515',0,.92),('plate','#ffffff',0,.4),('chain','#8a7a48',.9,.4)]: mat(n,c,me,r)
def groups():
    """where each group of parts hangs on the bike"""
    I=Matrix.Identity(4); T=Matrix.Translation; turn=T((0,.95,.39))@Matrix.Rotation(-RK,4,'X'); low=turn@T((0,-LEN+.09/math.cos(RK),0)); sw=T((0,.46,-.14))@Matrix.Rotation(math.asin((.34+.09-.46)/SL),4,'X'); hub=sw@T((0,0,-SL))
    return bike_groups({**{k:I for k in('body','body2','body2s','body2b','bodyE')},**{p+k:I for p in('s','fr','se','mu') for k in STYLES},**{'nf'+k:turn for k in STYLES},**{'sw'+k:sw for k in STYLES},'turn':turn,'lower':low,'guard':low,'wf':low,'wfS':low,'swing':sw,'wr':hub,'wrS':hub})
def teardrop(c0,r0,c1,r1,n=9):
    """outline round two circles, the way side covers wrap a crank and a gear"""
    a=math.atan2(c1[1]-c0[1],c1[0]-c0[0]); d=math.hypot(c1[0]-c0[0],c1[1]-c0[1]); h=math.acos(max(-1,min(1,(r0-r1)/d))); o=[]
    for i in range(n): q=a+h+(2*math.pi-2*h)*i/(n-1); o.append((c0[0]+math.cos(q)*r0,c0[1]+math.sin(q)*r0))
    for i in range(n): q=a-h+2*h*i/(n-1); o.append((c1[0]+math.cos(q)*r1,c1[1]+math.sin(q)*r1))
    return o
def cover(O,x0,x1,B,m,face=.90,**k):
    """machined side cover: flat flange, straight wall, small chamfer, flat face"""
    s=1 if x1>x0 else -1; w=abs(x1-x0); P=[V((0,p[1],p[0])) for p in O]; c=sum(P,V())/len(P)
    st=[(0,1.05),(.006,1.05),(.0065,.985),(w-.005,.955),(w,face)]
    return rings([[V((x0+s*d,c.y+(p.y-c.y)*f,c.z+(p.z-c.z)*f)) for p in P] for d,f in st],B,m,angle=28,**k)
def rim_bolts(O,x,s,B,n,r=.0046,out=1.02):
    c=(sum(p[0] for p in O)/len(O),sum(p[1] for p in O)/len(O)); L=[0]; P=O+[O[0]]
    for a,b in zip(P,P[1:]): L.append(L[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    for i in range(n):
        d=(i+.5)/n*L[-1]; q=next(q for q in range(1,len(L)) if L[q]>=d); t=(d-L[q-1])/(L[q]-L[q-1]); z=lerp(P[q-1][0],P[q][0],t); y=lerp(P[q-1][1],P[q][1],t); z=c[0]+(z-c[0])*out; y=c[1]+(y-c[1])*out
        cyl((x-s*.004,y,z),(x+s*.004,y,z),r*1.7,B,'case',n=10); bolt((x+s*.004,y,z),r,B,ax=(s,0,0))
def slick(G,front):
    """supermoto wheel: wide 17 inch rim, cut slick and a big disc"""
    R=.336; tw=.060 if front else .078; rr=.250
    prof=[(rr+.004,-tw*.80),(rr+.018,-tw*.97),(rr+.038,-tw),(R-.036,-tw*.93),(R-.012,-tw*.62),(R-.002,-tw*.30),(R,0),(R-.002,tw*.30),(R-.012,tw*.62),(R-.036,tw*.93),(rr+.038,tw),(rr+.018,tw*.97),(rr+.004,tw*.80)]
    lathe(prof,G,'tyre',n=72,sub=1 if Q else 0,angle=60)
    w=tw*.80; lathe([(rr+.013,-w),(rr+.013,-w+.005),(rr-.003,-w+.010),(rr-.016,-w*.34),(rr-.017,0),(rr-.016,w*.34),(rr-.003,w-.010),(rr+.013,w-.005),(rr+.013,w),(rr-.010,w-.003),(rr-.026,w*.36),(rr-.027,0),(rr-.026,-w*.36),(rr-.010,-w+.003)],G,'rim',n=64,closed=True,angle=40)
    hw=.05 if front else .058; hr=.026 if front else .034
    lathe([(0,-hw-.012),(.017,-hw-.012),(.019,-hw-.002),(hr+.014,-hw+.002),(hr+.014,-hw+.008),(hr-.004,-hw+.016),(hr-.010,0),(hr-.004,hw-.016),(hr+.014,hw-.008),(hr+.014,hw-.002),(.019,hw+.002),(.017,hw+.012),(0,hw+.012)],G,'rim',n=28,angle=30)
    k=36 if Q else 18
    for i in range(k):
        a=i/k*6.2832; s=1 if i%2 else -1; b=a+(.55 if i%4<2 else -.55); p0=V((s*(hw-.006),math.cos(b)*(hr+.010),math.sin(b)*(hr+.010))); p1=V((s*.006,math.cos(a)*(rr-.020),math.sin(a)*(rr-.020))); cyl(p0,p1,.0018,G,'steel',n=5)
    dr=.165 if front else .115; dx=.078 if front else -.080; N=72 if Q else 36
    lp=lambda r:[(math.cos(i/N*6.2832)*r,math.sin(i/N*6.2832)*r) for i in range(N)]
    plate([lp(dr),lp(dr-.036)]+([circ(.0042,8,(math.cos(i/24*6.2832+j*.07)*(dr-.009-j*.0105),math.sin(i/24*6.2832+j*.07)*(dr-.009-j*.0105))) for i in range(24) for j in range(2)] if Q else []),.004,G,'steel',at(dx,0,0),bevel=0)
    for i in range(6): a=i/6*6.2832; b=a+.35; sweep([(dx,math.cos(a)*.03,math.sin(a)*.03),(dx,math.cos(b)*(dr-.030),math.sin(b)*(dr-.030))],(.003,.007,4),G,'case',n=6,per=1)
    if not front:
        T=42; o=[]
        for i in range(T*4): a=i/(T*4)*6.2832; r=.1035+(.0045 if i%4 in(1,2) else -.0035); o.append((math.cos(a)*r,math.sin(a)*r))
        plate([o,circ(.036,24)],.006,G,'case',at(.062,0,0),bevel=0)
def build_bike(q,colname,parts=None):
    """q: 1 for the player's detail, 0 for rivals"""
    globals()['Q']=q; col=bpy.data.collections.new(colname); bpy.context.scene.collection.children.link(col)
    for f in parts or (build_rk,build_brands): f()
    return join_all(col,groups())
