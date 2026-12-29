# RK 450F, measured off a current factory motocross 450 (1481 mm wheelbase, 960 mm seat, 333 mm ground clearance).
# Every point is in metres on the real machine: z forward, y up, x to the rider's left.
# The running gear built here (wheels, forks, bars, pegs, chain) is shared by every brand.
def panel(ribs,B,m,seg=5,vseg=3,lip=.007,mirror=True,smoothv=(),solid=.0035,angle=22,off=0,**k):
    """moulded plastic: ribs of (z,y,x) points. Smooth along its length, a crisp fold at every row, edges turned in"""
    n=len(ribs[0]); rows=[cat([(p[2],p[1],p[0]) for p in [r[j] for r in ribs]],seg if Q else max(1,seg//2)) for j in range(n)]
    def grid(s):
        G=[]
        for i in range(len(rows[0])):
            P=[rows[j][i] for j in range(n)]; L=[]
            if lip: L.append(P[0]+V((-lip,-.001,0)))
            for j in range(n-1):
                q=vseg if Q else 1
                for t in range(q): L.append(P[j].lerp(P[j+1],t/q))
            L.append(P[-1])
            if lip: L.append(P[-1]+V((-lip,.001,0)))
            G.append([V((s*(p.x+off),p.y,p.z)) for p in L])
        return G
    for s in((1,-1) if mirror is True else (mirror,)):
        G=grid(s); w=len(G[0]); mk([p for r in G for p in r],[(i*w+j,(i+1)*w+j,(i+1)*w+j+1,i*w+j+1) for i in range(len(G)-1) for j in range(w-1)],B,m,solid=solid,angle=angle,**k)
def deck(ribs,G,m,seg=6,T=None,solid=.004,angle=20,**k):
    """fenders: each rib is half a cross-section from the centre line out, mirrored to the other side"""
    n=len(ribs[0]); rows=[cat([(p[2],p[1],p[0]) for p in [r[j] for r in ribs]],seg if Q else 2) for j in range(n)]; vs=[]
    for i in range(len(rows[0])):
        P=[rows[j][i] for j in range(n)]; F=[V((-p.x,p.y,p.z)) for p in P[:0:-1]]+P; F=[a.lerp(b,t) for a,b in zip(F,F[1:]) for t in((0,.5) if Q else (0,))]+[F[-1]]; vs.append(F)
    w=len(vs[0]); return mk([(T@p if T else p) for r in vs for p in r],[(i*w+j,(i+1)*w+j,(i+1)*w+j+1,i*w+j+1) for i in range(len(vs)-1) for j in range(w-1)],G,m,solid=solid,angle=angle,**k)
def flat(pts,x,d,G,m,bevel=.0015):
    """a cut plate lying along the side of the bike, from (z,y) points"""
    return plate([[(-z,y) for z,y in pts]],d,G,m,at(x,0,0),bevel=bevel)
def beam(P,B,m,s=1,sq=9,seg=6,**k):
    """aluminium beam: (z,y,x,half width,half height) along its length"""
    C=cat([(s*p[2],p[1],p[0]) for p in P],seg if Q else 3); W=cat([(p[3],p[4],0) for p in P],seg if Q else 3); it=iter(range(0))
    L=[0]
    for a,b in zip(C,C[1:]): L.append(L[-1]+(b-a).length)
    def sec(t):
        d=t*L[-1]; i=min(range(len(L)),key=lambda q:abs(L[q]-d)); return (W[i].x,W[i].y,sq)
    return sweep(C,sec,B,m,n=24,raw=True,angle=32,**k)
def rk_plastics():
    B='sA'
    # shroud: top edge, shoulder fold, middle, lower edge
    S=[[(-.196,.876,.092),(-.196,.872,.101),(-.196,.865,.103),(-.196,.858,.101)],
       [(-.122,.884,.091),(-.122,.877,.106),(-.122,.863,.110),(-.122,.847,.108)],
       [(-.062,.909,.088),(-.060,.897,.110),(-.060,.866,.117),(-.060,.838,.114)],
       [(-.006,.945,.080),( .000,.920,.114),( .000,.874,.123),( .000,.830,.121)],
       [( .030,.982,.066),( .044,.937,.119),( .050,.874,.130),( .062,.811,.129)],
       [( .095,.991,.062),( .092,.940,.128),( .104,.852,.139),( .113,.764,.138)],
       [( .158,.985,.072),( .150,.937,.141),( .146,.826,.149),( .144,.716,.147)],
       [( .212,.957,.098),( .204,.932,.156),( .186,.794,.160),( .171,.657,.154)],
       [( .256,.940,.130),( .250,.926,.170),( .228,.794,.173),( .204,.660,.164)],
       [( .303,.926,.160),( .299,.919,.182),( .278,.836,.184),( .246,.742,.178)],
       [( .352,.913,.186),( .351,.911,.191),( .346,.900,.192),( .336,.886,.190)]]
    panel(S,B,'liv',seg=6,vseg=4)
    # the pair of cooling slots, each with a turned-in frame
    def on(z,y): # outside surface of the shroud at (z,y)
        r=min(range(len(S)-1),key=lambda i:abs((S[i][2][0]+S[i+1][2][0])/2-z)); a,b=S[r],S[r+1]; t=max(0,min(1,(z-a[2][0])/(b[2][0]-a[2][0])))
        g=lambda j:V(a[j]).lerp(V(b[j]),t); P=[g(j) for j in range(4)]
        for j in range(3):
            if y>=P[j+1].y or j==2: q=max(0,min(1,(P[j].y-y)/(P[j].y-P[j+1].y))); return lerp(P[j].z,P[j+1].z,q)
    for s in(1,-1):
        for O in([(.176,.898),(.196,.904),(.186,.836),(.168,.838)],[(.166,.818),(.184,.817),(.171,.728),(.160,.724)]):
            for off,gr,m in((.0024,0,'black'),):
                vs=[V((s*(on(z,y)+off),y,z)) for z,y in O]; mk(vs,[(0,1,2,3)],B,m,solid=.002)
            a,b=O[1],O[2]; tube([(s*(on(z,y)+.001),y,z) for z,y in(a,((a[0]+b[0])/2,(a[1]+b[1])/2),b)],.0036,B,'liv',n=8,per=2)
        for z,y in((-.128,.866),(.199,.690)): lathe([(.0085,0),(.0085,.002),(.006,.0035),(0,.0035)],B,'steel',n=14,at=(0,0,0)); o=PARTS[(B,'steel')][-1]; o.data.transform(Matrix.Translation((s*(on(z,y)+.002),y,z))@Matrix.Scale(s,4,(1,0,0)))
        # radiator guard: slim black blades between the shroud and the fork
        for i in range(8 if Q else 4):
            y=.665+i*(.031 if Q else .062); z=.236+(y-.65)*.30; box((s*.106,y,z+.016),(.088,.0035,.022),B,'black',rot=rx(.35),bevel=0)
        flat([(.234,.650),(.262,.650),(.334,.892),(.308,.892)],s*.151,.004,B,'black')
    # side panel, one line with the shroud, running out into the rear fender
    P=[[(-.120,.866,.098),(-.120,.862,.103),(-.121,.859,.104),(-.122,.856,.103)],
       [(-.210,.870,.094),(-.210,.858,.116),(-.210,.840,.121),(-.210,.822,.118)],
       [(-.300,.889,.093),(-.300,.872,.121),(-.300,.829,.133),(-.300,.787,.130)],
       [(-.400,.912,.092),(-.402,.892,.122),(-.412,.813,.141),(-.426,.736,.138)],
       [(-.490,.931,.090),(-.492,.909,.119),(-.496,.842,.137),(-.502,.777,.135)],
       [(-.570,.947,.086),(-.572,.925,.112),(-.575,.873,.126),(-.578,.823,.124)],
       [(-.650,.964,.081),(-.652,.943,.102),(-.656,.910,.110),(-.662,.880,.107)],
       [(-.730,.968,.082),(-.732,.955,.092),(-.735,.934,.096),(-.738,.915,.093)],
       [(-.815,.972,.080),(-.816,.965,.083),(-.817,.953,.084),(-.818,.942,.082)]]
    panel(P,B,'liv',seg=6,vseg=4)
    mk([V((x+.004,y,z)) for z,y,x in((-.292,.846,.128),(-.436,.866,.130),(-.360,.806,.139))],[(0,1,2)],B,'black',solid=.003)
    tube([(.134,.846,-.292),(.137,.866,-.436),(.145,.806,-.360),(.134,.846,-.292)],.003,B,'liv',n=6,per=1)
    # airbox: textured black shell under the panel, with its filter door
    K=[[(-.126,.862,.094),(-.130,.850,.098),(-.134,.832,.096)],
       [(-.172,.866,.098),(-.178,.810,.104),(-.186,.750,.102)],
       [(-.235,.862,.106),(-.252,.740,.116),(-.274,.616,.104)],
       [(-.330,.858,.116),(-.340,.745,.124),(-.350,.627,.108)],
       [(-.430,.850,.122),(-.428,.745,.126),(-.420,.640,.108)],
       [(-.530,.862,.122),(-.512,.800,.124),(-.490,.726,.112)],
       [(-.605,.880,.112),(-.590,.850,.114),(-.575,.812,.108)]]
    panel(K,B,'black',seg=5,vseg=3)
    for s in(1,-1):
        flat([(-.160,.826),(-.286,.766),(-.250,.672),(-.198,.742)],s*.1175,.010,B,'black',bevel=.003); flat([(-.170,.812),(-.274,.762),(-.246,.690),(-.202,.746)],s*.1225,.004,B,'rubber',bevel=.002)
        for z,y in((-.322,.688),): cyl((s*.112,y,z),(s*.128,y,z),.010,B,'rubber',n=18,bevel=.002); bolt((s*.127,y,z),.0055,B,ax=(s,0,0),h=.003)
        for i in range(5 if Q else 0):
            for j in range(4): cyl((s*.118,.655+i*.020,-.295-j*.026-i*.004),(s*.1235,.655+i*.020,-.295-j*.026-i*.004),.0042,B,'rubber',n=6)
        flat([(-.268,.612),(-.300,.622),(-.262,.664),(-.246,.652)],s*.106,.007,B,'case')
    # rear inner fender and mud flap between the wheel and the airbox
    patch(lambda u,v: V(((2*v-1)*lerp(.078,.060,u),lerp(.925,.600,u)-.018*abs(2*v-1)**3,lerp(-.700,-.360,u**.8))),12,8,B,'black',solid=.004)
def rk_seat():
    B='seA'
    # metal tank, showing ahead of the seat
    beam([(.275,.930,0,.050,.020),(.235,.962,0,.062,.034),(.180,.968,0,.074,.044),(.110,.968,0,.078,.046),(.040,.955,0,.072,.040),(-.02,.94,0,.06,.02)],B,'alu',sq=2.7)
    cyl((0,1.006,.128),(0,1.014,.128),.041,B,'case',n=32,bevel=.002); cyl((0,1.012,.128),(0,1.031,.128),.034,B,'black',n=32,bevel=.003)
    for i in range(14 if Q else 6): a=i/(14 if Q else 6)*6.283; cyl((math.cos(a)*.034,1.013,.128+math.sin(a)*.034),(math.cos(a)*.034,1.029,.128+math.sin(a)*.034),.0050,B,'black',n=6)
    tube([(0,1.030,.128),(.004,1.066,.142),(.012,1.090,.190),(.014,1.082,.245),(.010,1.030,.285)],.0042,B,'rubber',n=8)
    # seat: long flat wedge, narrow at the tank, squared at the back
    R=[(.036,.992,.974,.040),(.018,.984,.958,.052),(-.010,.971,.938,.063),(-.060,.963,.905,.076),(-.120,.9575,.881,.082),(-.210,.954,.871,.085),(-.300,.9575,.888,.088),(-.400,.9645,.911,.089),(-.500,.971,.931,.087),(-.600,.977,.950,.083),(-.645,.977,.962,.078),(-.656,.968,.964,.074)]
    rows=[]
    C=cat([(w,t,z) for z,t,l,w in R],3 if Q else 1); D=cat([(w,l,z) for z,t,l,w in R],3 if Q else 1)
    for a,b in zip(C,D):
        w,t,z=a; l=b.y; h=t-l; half=[(w*1.02,l),(w*1.03,l+h*.30),(w*.985,l+h*.62),(w*.90,l+h*.86),(w*.76,t-h*.035-.0005),(w*.45,t+.0015),(0,t+.003)]
        rows.append([V((x,y,z)) for x,y in half]+[V((-x,y,z)) for x,y in half[-2::-1]])
    rings(rows,B,'seat',angle=50,sub=1)
    # stitched seam along each side, and the gripper ribs across the cover
    for s in(1,-1): tube([(s*(w*.905),t-(t-l)*.13,z) for z,t,l,w in R[2:-1]],.0010,B,'black',n=5,per=2)
    for i in range(9 if Q else 0):
        z=-.155-i*.030; k=next(i for i in range(len(R)-1) if R[i+1][0]<=z); f=(z-R[k][0])/(R[k+1][0]-R[k][0]); t=lerp(R[k][1],R[k+1][1],f); w=lerp(R[k][3],R[k+1][3],f)
        sweep([(-.90*w,t-.0105,z),(-.76*w,t-.0020,z),(-.4*w,t+.0022,z),(0,t+.0034,z),(.4*w,t+.0022,z),(.76*w,t-.0020,z),(.90*w,t-.0105,z)],(.0030,.0014,2),B,'seat',n=6,per=3,up=(0,0,1))
    # rear fender: flat slim blade with a raised spine and folded edges
    F=[[(-.600,.968,0),(-.600,.968,.040),(-.602,.962,.078),(-.604,.945,.088)],
       [(-.660,.973,0),(-.660,.971,.040),(-.662,.968,.080),(-.664,.940,.094)],
       [(-.735,.977,0),(-.735,.973,.040),(-.736,.970,.084),(-.738,.930,.095)],
       [(-.815,.981,0),(-.815,.976,.038),(-.816,.973,.078),(-.818,.944,.086)],
       [(-.890,.984,0),(-.890,.979,.034),(-.890,.976,.066),(-.890,.956,.072)],
       [(-.960,.987,0),(-.960,.983,.028),(-.960,.980,.054),(-.960,.970,.058)],
       [(-1.012,.989,0),(-1.010,.986,.022),(-1.006,.983,.042),(-1.004,.979,.044)],
       [(-1.022,.988,0),(-1.020,.985,.016),(-1.014,.982,.030),(-1.012,.978,.031)]]
    deck(F,B,'liv')
RK_BEAM=[(.385,.985,.026,.014,.050),(.320,.975,.044,.013,.046),(.235,.935,.070,.012,.038),(.130,.872,.095,.012,.033),(.010,.797,.105,.012,.030),(-.095,.735,.108,.013,.028),(-.170,.675,.106,.013,.026),(-.206,.608,.102,.0135,.024),(-.206,.535,.099,.014,.024),(-.184,.458,.096,.015,.030),(-.150,.398,.092,.014,.026),(-.105,.362,.086,.012,.020),(-.050,.350,.078,.011,.014)]
def rk_frame(B='frA',P=RK_BEAM):
    own=P is RK_BEAM
    # steering head: big hollow casting
    cyl((0,.840,.449),(0,1.085,.317),.033,B,'frame',n=32,bevel=.003)
    for a in(0,.236): cyl((0,.842+a*.88,.448-a*.4756),(0,.852+a*.88,.4427-a*.4756),.040,B,'steel',n=28,bevel=.002)
    for s in(1,-1):
        # twin beam: head to swingarm pivot in one bend
        beam(P,B,'frame',s)
        # weld seams where the forged ends meet the extrusion
        for z,y,x,a in((.118,.864,.0965,.98),(-.110,.725,.1080,.90)) if own else ():
            d=V((0,math.cos(a),-math.sin(a)*-1)).normalized(); d=V((0,.80,-.60)) if z<0 else V((0,.84,-.54)); c=V((s*(x+.0125),y,z)); tube([c-d*.031,c,c+d*.031],.0026,B,'case',n=6,per=3)
        if own: flat([(.060,.806),(.020,.780),(.022,.742),(.040,.700),(.056,.700),(.062,.740)],s*.088,.009,B,'frame',bevel=.003); flat([(-.040,.745),(-.075,.725),(-.050,.690),(-.030,.690)],s*.088,.009,B,'frame',bevel=.003)
        for z,y in((.047,.714),(-.042,.704),(.044,.780)) if own else ((-.030,.668),): bolt((s*.093,y,z),.0085,B,ax=(s,0,0))
        # pivot axle, its big nut, and the peg mount
        cyl((s*.100,.462,-.150),(s*.116,.462,-.150),.021,B,'steel',n=24,bevel=.002); bolt((s*.116,.462,-.150),.0135,B,ax=(s,0,0),h=.006)
        flat([(-.050,.352),(-.120,.340),(-.168,.372),(-.150,.412),(-.080,.398)],s*.098,.012,B,'black',bevel=.003)
        for z,y in((-.075,.372),(-.140,.388)): bolt((s*.104,y,z),.008,B,ax=(s,0,0))
        # lower rails under the engine
        sweep([(s*.018,.600,.196),(s*.040,.530,.186),(s*.058,.450,.166),(s*.066,.385,.118),(s*.068,.352,.040),(s*.072,.346,-.030),(s*.080,.354,-.085)],(.0115,.0165,4),B,'frame',n=16,per=6)
        # subframe
        tube([(s*.082,.735,-.150),(s*.074,.800,-.280),(s*.066,.880,-.480),(s*.060,.930,-.640)],.0105,B,'steel'); tube([(s*.088,.560,-.215),(s*.078,.680,-.320),(s*.068,.860,-.520)],.010,B,'steel')
    beam([(.418,.880,0,.026,.026),(.330,.800,0,.024,.022),(.255,.700,0,.026,.020),(.198,.605,0,.034,.018)],B,'frame',sq=5)
    box((0,.375,-.105),(.150,.030,.030),B,'frame',bevel=.006); box((0,.690,-.175),(.200,.040,.032),B,'frame',bevel=.008)
def rk_engine(B,face=0,cov='case',top='black',back=False,two=False,k=1,dy=0,dz=0):
    """face: how the clutch cover is finished. back: head leaned back with the exhaust behind it. two: two-stroke barrel, k its size"""
    X0=(.028,.443); C=(-.054,.492)
    case=[(.128,.420),(.146,.480),(.128,.545),(.060,.572),(-.060,.572),(-.124,.552),(-.146,.490),(-.130,.410),(-.060,.360),(.050,.356),(.108,.378)]
    slab(case,-.070,.070,B,'engine',steps=((0,.95),(.03,1),(.47,1),(.475,1.03),(.525,1.03),(.53,1),(.97,1),(1,.95)),angle=28)
    for s in(1,-1):
        for i in range(5): z=-.080+i*.040; box((s*.069,.376+.008*abs(i-2),z),(.012,.030,.005),B,'engine',bevel=.0015)
        for z,y in((.128,.440),(.118,.530),(-.125,.535)): cyl((s*.058,y,z),(s*.082,y,z),.012,B,'engine',n=16); bolt((s*.082,y,z),.0075,B,ax=(s,0,0))
    # right: primary cover, large round clutch cover with a flat machined face, water pump, oil filter
    O=teardrop(C,.094,(.098,.440),.048); cover(O,-.068,-.106,B,'case'); rim_bolts(O,-.075,-1,B,11)
    lathe([(.090,-.102),(.090,-.112),(.086,-.115),(.0855,-.125),(.082,-.1285),(.075,-.129),(.0745,-.1275),(0,-.1275)],B,cov,n=64,at=(0,C[1],C[0]),angle=24)
    for i in range(6): a=i/6*6.283+.52; cyl((-.108,C[1]+math.cos(a)*.0925,C[0]+math.sin(a)*.0925),(-.118,C[1]+math.cos(a)*.0925,C[0]+math.sin(a)*.0925),.0085,B,'case',n=14); bolt((-.118,C[1]+math.cos(a)*.0925,C[0]+math.sin(a)*.0925),.0050,B,ax=(-1,0,0))
    if face==0:
        for d in(-.014,0,.014): box((-.1280,C[1]-.030,C[0]-.030+d),(.0012,.050,.0035),B,'engine',rot=rx(-.6),bevel=0)
    if face==1: # a wide V pressed into the cover
        for q in(-.42,.42): box((-.1280,C[1]+.002,C[0]+math.sin(q)*.034),(.0014,.074,.010),B,'engine',rot=rx(q),bevel=0)
    if face==2: # rows of dimples
        for i in range(8 if Q else 0):
            for j in range(7): z,y=(i-3.5)*.0165+(j%2)*.008,(j-3)*.0165; z*z+y*y<.0033 and cyl((-.1272,C[1]+y,C[0]+z),(-.1292,C[1]+y,C[0]+z),.0052,B,cov,n=8,r1=.0040)
    if face==3: # slanted ribs
        for i in range(6): d=(i-2.5)*.019; box((-.1280,C[1]+d*.55,C[0]+d*.8),(.0022,2*math.sqrt(max(.0001,.0044-d*d)),.0050),B,cov,rot=rx(-.62),bevel=.0006)
    if face==4: lathe([(.056,-.1270),(.056,-.1292),(0,-.1292)],B,'engine',n=48,at=(0,C[1],C[0]),angle=24)
    lathe([(.036,-.095),(.036,-.118),(.031,-.124),(.014,-.130),(0,-.130)],B,'engine',n=32,at=(0,.470,.094),angle=28)
    for a in(.6,2.7,4.8): bolt((-.118,.470+math.cos(a)*.036,.094+math.sin(a)*.036),.0042,B,ax=(-1,0,0))
    tube([(-.108,.494,.116),(-.104,.530,.146),(-.094,.580,.196),(-.090,.632,.226)],.0120,B,'rubber'); cyl((-.106,.502,.124),(-.105,.512,.131),.0142,B,'steel',n=14)
    if not two:
        lathe([(.027,-.100),(.027,-.113),(.023,-.116),(0,-.116)],B,'engine',n=28,at=(0,.402,.052),angle=28); [bolt((-.111,.402+math.cos(q)*.027,.052+math.sin(q)*.027),.0040,B,ax=(-1,0,0)) for q in(.5,2.6,4.7)]
    cyl((-.100,.420,.010),(-.112,.420,.010),.010,B,'rubber',n=14)
    # left: round flywheel cover stepped in rings, starter gear cover, front sprocket under its black guard
    O=teardrop(X0,.070,(.104,.458),.034); cover(O,.066,.094,B,'case'); rim_bolts(O,.073,1,B,8)
    lathe([(.056,.090),(.056,.100),(.051,.103),(.044,.103),(.043,.100),(.030,.100),(.029,.105),(.012,.105),(.011,.102),(0,.102)],B,'case',n=48,at=(0,X0[1],X0[0]),angle=24)
    lathe([(.022,.090),(.022,.099),(.018,.101),(.008,.101),(.007,.099),(0,.099)],B,'engine',n=28,at=(0,.458,.104),angle=24)
    plate([[(math.cos(i/52*6.283)*(.034+(.004 if i%4 in(1,2) else -.003)),math.sin(i/52*6.283)*(.034+(.004 if i%4 in(1,2) else -.003))) for i in range(52)]],.006,B,'steel',at(.070,.468,-.112),bevel=0)
    flat([(-.060,.512),(-.052,.470),(-.076,.425),(-.092,.440),(-.082,.470),(-.094,.500),(-.128,.512),(-.110,.528)],.084,.010,B,'black',bevel=.003)
    cyl((.066,.512,-.060),(.092,.512,-.060),.016,B,'case',n=20,bevel=.003); cyl((.080,.512,-.060),(.080,.548,-.052),.008,B,'case',n=12); bolt((.092,.512,-.060),.008,B)
    tube([(.080,.545,-.052),(.090,.600,-.030),(.092,.680,.050),(.078,.770,.110),(.055,.900,.180)],.0045,B,'rubber',n=8)
    # cylinder and head: nearly upright, squared castings, tall black valve cover
    T=Matrix.Translation((0,.566,.046))@Matrix.Rotation(-.16 if back else .16 if two else .05,4,'X')@Matrix.Diagonal((k,.5+.5*k,k,1))
    def sq(w,d,y0,y1,m,e=5,z=0,x=0,ch=.003,**q): rings([[T@p for p in ring(V((x,y,z)),V((1,0,0)),V((0,0,1)),w-c,d-c,e,32 if Q else 14)] for y,c in((y0,ch),(y0+ch,0),(y1-ch,0),(y1,ch))],B,m,angle=28,**q)
    def tb(x,y,z,r=.0052): cyl(T@V((x,y,z)),T@V((x,y+.006,z)),r*1.7,B,'steel',n=12); bolt(T@V((x,y+.006,z)),r,B,ax=(0,1,0))
    if two: two_top(B,T,k,sq,tb)
    else:
        sq(.062,.064,-.014,.010,'engine',e=6); sq(.055,.057,.008,.088,'engine',e=4.2); sq(.058,.060,.020,.026,'engine',e=4.2,ch=.002); sq(.060,.062,.082,.092,'case',e=6); sq(.012,.032,.004,.150,'engine',e=5,x=.060)
        sq(.060,.059,.093,.142,'case',e=6); sq(.063,.062,.140,.147,'engine',e=7,ch=.0015); sq(.058,.056,.147,.176,top,e=5,ch=.008); sq(.046,.036,.170,.196,top,e=4,ch=.009)
        for x in(-.050,.050):
            for z in(-.044,.044): tb(x,.166,z,.0048)
        for y in(.104,.114,.124): box(T@V((-.0615,y,0)),(.006,.0035,.080),B,'case',bevel=.001)
        for y in(.034,.050,.066): box(T@V((.0,y,.0575)),(.080,.0035,.006),B,'case',bevel=.001)
        cyl(T@V((.050,.045,.020)),T@V((.074,.045,.020)),.015,B,'case',n=18,bevel=.002); tube([T@V((.072,.045,.020)),(.090,.620,.110),(.094,.640,.180),(.092,.655,.225)],.0125,B,'rubber'); cyl(T@V((.072,.045,.021)),T@V((.078,.046,.026)),.0150,B,'steel',n=14)
        cyl(T@V((0,.180,-.030)),T@V((0,.214,-.034)),.012,B,'rubber',n=16)
        # exhaust flange, throttle body, starter motor, black electrics behind the cylinder
        if back:
            cyl(T@V((0,.118,-.050)),T@V((0,.114,-.074)),.027,B,'case',n=24,bevel=.002); box(T@V((0,.114,-.076)),(.082,.026,.008),B,'steel',bevel=.004)
            tube([T@V((0,.130,.048)),(0,.745,.110),(0,.790,.130)],.026,B,'rubber',n=18); cyl((0,.775,.125),(0,.820,.140),.032,B,'black',n=26,bevel=.003)
        else:
            cyl(T@V((0,.118,.050)),T@V((0,.114,.074)),.027,B,'case',n=24,bevel=.002); box(T@V((0,.114,.076)),(.082,.026,.008),B,'steel',bevel=.004)
            for x in(-.033,.033): bolt(T@V((x,.114,.080)),.0055,B,ax=(0,0,1),h=.010)
            tube([T@V((0,.120,-.050)),(0,.700,-.040),(0,.716,-.070)],.026,B,'rubber',n=18); cyl((0,.712,-.062),(0,.732,-.110),.031,B,'black',n=26,bevel=.003); tube([(0,.730,-.105),(0,.742,-.150),(0,.752,-.200)],.032,B,'rubber',n=18)
        cyl((-.050,.592,-.052),(.052,.592,-.052),.023,B,'black',n=24,bevel=.004)
        box((.066,.640,-.078),(.030,.100,.066),B,'black',rot=rx(.62),bevel=.006); [box(V((.083,.640,-.078))+rx(.62)@V((0,-.036+i*.018,0)),(.006,.006,.054),B,'rubber',rot=rx(.62),bevel=.001) for i in range(5 if Q else 0)]
    if dy or dz:
        for m in list(PARTS):
            if m[0]==B:
                for o in PARTS[m]: o.data.transform(Matrix.Translation((0,dy,dz)))
def two_top(B,T,k,sq,tb):
    """finless water-cooled barrel, reed block, carburettor and a folded kick lever"""
    sq(.058,.060,-.014,.010,'engine',e=6); sq(.050,.052,.008,.092,'engine',e=3.0); sq(.056,.058,.026,.034,'engine',e=3.2,ch=.002); sq(.058,.060,.088,.100,'case',e=4)
    sq(.056,.058,.101,.122,'case',e=3.2,ch=.006); sq(.030,.030,.120,.136,'case',e=2,ch=.004)
    for i in range(6): a=i/6*6.283; tb(math.cos(a)*.046,.120,math.sin(a)*.046,.0050)
    cyl(T@V((0,.134,0)),T@V((0,.150,0)),.0115,B,'steel',n=6); cyl(T@V((0,.150,0)),T@V((0,.188,-.004)),.0095,B,'rubber',n=14); tube([T@V((0,.182,-.004)),T@V((.010,.210,-.030)),(.030,.800,-.060)],.0038,B,'rubber',n=8)
    cyl(T@V((.046,.062,.004)),T@V((.068,.062,.004)),.022,B,'case',n=22,bevel=.003); [bolt(T@V((.068,.062+math.cos(a)*.016,.004+math.sin(a)*.016)),.0032,B,ax=(1,0,0)) for a in(0,2.1,4.2)]
    box(T@V((.058,.030,-.012)),(.022,.036,.050),B,'black',bevel=.005)
    cyl(T@V((0,.072,.040)),T@V((0,.064,.074)),.028*k,B,'engine',n=22,bevel=.003)
    cyl(T@V((.030,.112,.030)),(.070,.735,.150),.0125,B,'rubber',n=14); cyl((.070,.735,.150),(.092,.700,.230),.0125,B,'rubber',n=14)
    sq(.038,.020,.026,.076,'engine',e=5,z=-.062); tube([(0,.612,-.010),(0,.630,-.050),(0,.645,-.080)],.024,B,'rubber',n=16)
    cyl((0,.640,-.070),(0,.662,-.122),.026,B,'case',n=24,bevel=.003); cyl((0,.645,-.096),(0,.600,-.080),.021,B,'case',n=18,bevel=.003); cyl((0,.604,-.081),(0,.594,-.078),.024,B,'steel',n=18); cyl((0,.655,-.098),(0,.710,-.116),.0165,B,'case',n=18); cyl((0,.708,-.115),(0,.722,-.120),.0195,B,'black',n=18)
    tube([(0,.658,-.114),(0,.680,-.155),(0,.705,-.195)],.029,B,'rubber',n=16)
    cyl((-.100,.545,-.118),(-.140,.545,-.118),.012,B,'steel',n=16); sweep([(-.135,.545,-.118),(-.140,.600,-.136),(-.140,.660,-.146),(-.136,.700,-.140)],lambda t:(.006,.0105-.003*t,3),B,'alu',n=12,per=5); cyl((-.132,.700,-.140),(-.168,.704,-.132),.0080,B,'steel',n=12)
def rk_exhaust():
    B='muA'
    hp=[(0,.681,.118),(-.006,.670,.170),(-.030,.622,.216),(-.062,.545,.236),(-.090,.478,.228),(-.108,.448,.202),(-.118,.474,.176),(-.122,.530,.152),(-.120,.584,.104),(-.106,.616,.030),(-.084,.625,-.060),(-.066,.622,-.150),(-.068,.618,-.250),(-.092,.632,-.340),(-.114,.658,-.412)]
    P=cat(hp,8); n=len(P)
    def rad(t): return .0195+.0105*smooth(.42,.50,t)*(1-smooth(.62,.70,t))+.003*smooth(.8,1,t)
    sweep(P,lambda t:(rad(t),rad(t),2),B,'exh0',n=24,raw=True,up=(.3,1,.1))
    for q in(.02,.40,.52,.66,.90): i=int(q*(n-2)); d=(P[i+1]-P[i]).normalized(); r=rad(q)+.0022; cyl(P[i]-d*.0035,P[i]+d*.0035,r,B,'exh1' if .3<q<.7 else 'steel',n=24)
    # silencer: raw aluminium, grows toward the back, bevelled end cap
    a,b=V((-.116,.662,-.418)),V((-.143,.812,-.722)); L=lambda t:a.lerp(b,t)
    sec=lambda t:(.026+.022*smooth(0,.22,t)+.003*t,.028+.024*smooth(0,.22,t)+.009*t,4.2)
    sweep([L(t) for t in(0,.03,.07,.12,.2,.35,.6,.86,.90)],sec,B,'exh1',n=32,raw=True,angle=30)
    w,h,e=sec(.9); sweep([L(t) for t in(.895,.90,.955,.985,1.045,1.06)],lambda t:(lerp(w+.0015,.030,smooth(.35,1,t)),lerp(h+.0015,.036,smooth(.35,1,t)),4.0),B,'exh1',n=32,raw=True,angle=24)
    cyl(L(1.055),L(1.085),.0205,B,'steel',n=28,bevel=.002); cyl(L(1.086),L(1.088),.0165,B,'black',n=20)
    for t in(.13,.88): w,h,e=sec(t); sweep([L(t),L(t+.018)],(w+.0014,h+.0014,e),B,'steel',n=32,raw=True)
    d=(b-a).normalized(); up=V((0,1,0)); up=(up-d*up.dot(d)).normalized()
    for t in(.139,.889):
        w,h,e=sec(t)
        for q in(-.6,0,.6): c=L(t)+up*(h*q)+V((-w*(1-.06*q*q),0,0)); cyl(c+V((.002,0,0)),c-V((.0035,0,0)),.0042,B,'steel',n=10)
    box(L(.30)+V((.040,.055,0)),(.030,.030,.030),B,'black',bevel=.005)
def rk_body(B='body',motor=True):
    for s in(1,-1):
        r=rx(-.27); c=V((s*.106,.760,.240 if motor else .335))
        box(c,(.080,.214,.030),B,'black',rot=r)
        for y in(-1,1): box(c+r@V((0,y*.116,0)),(.090,.018,.036),B,'alu',rot=r,bevel=.006)
        for i in range(13 if Q else 6): box(c+r@V((0,-.10+.2*i/(12 if Q else 5),.017)),(.080,.003,.004),B,'steel',rot=r,bevel=0)
        # footpegs: wide cleated platforms on a cast arm
        sweep([(s*.104,.384,-.098),(s*.130,.394,-.092),(s*.158,.408,-.088)],lambda t:(.016-.004*t,.012-.003*t,4),B,'steel',n=12,per=3,up=(0,0,1))
        flat_=[(-.112,-.024),(-.104,-.030),(.040,-.030),(.048,-.022),(.048,.022),(.040,.030),(-.112,.024)]
        for z in(-.024,.024): box((s*.204,.418,-.088+z),(.094,.013,.004),B,'steel',bevel=.001)
        for i in range(6 if Q else 3): x=.160+i*(.0175 if Q else .043); box((s*x,.418,-.088),(.004,.011,.048),B,'steel',bevel=.001)
        for i in range(7 if Q else 0):
            for z in(-.024,.024): cyl((s*(.160+i*.0145),.424,-.088+z),(s*(.160+i*.0145),.434,-.088+z),.0034,B,'steel',n=4,r1=.0012)
    # skid plate wraps the lower rails, brake pedal and gear lever
    if motor: rk_controls(B)
    rk_shock(B)
def rk_controls(B):
    SK=cat([(.052,.470,.196),(.060,.420,.178),(.068,.366,.128),(.074,.338,.040),(.078,.334,-.040),(.080,.344,-.090)],5)
    def skid(u,v):
        i=u*(len(SK)-1); a=int(min(i,len(SK)-2)); p=SK[a].lerp(SK[a+1],i-a); t=2*v-1; e=.052*smooth(.80,1,abs(t)); return V((t*(p.x+.017),p.y+e,p.z-e*.45*smooth(.08,.18,p.z)))
    patch(skid,16,16,B,'black',solid=.005,sub=1,angle=40)
    # rear brake pedal with a cleated tip, gear lever with folding tip
    sweep([(-.112,.384,-.075),(-.136,.350,-.030),(-.142,.344,.040),(-.150,.362,.096),(-.154,.376,.122)],lambda t:(.0045,.0100-.003*t,4),B,'alu',n=12,per=6); box((-.162,.382,.130),(.034,.007,.028),B,'steel',bevel=.002); [cyl((-.162+x,.385,.130+z),(-.162+x,.393,.130+z),.003,B,'steel',n=5,r1=.0015) for x in(-.011,.011) for z in(-.009,.009)]
    cyl((.090,.398,-.030),(.126,.398,-.030),.0075,B,'steel',n=12); sweep([(.120,.398,-.030),(.126,.396,.015),(.132,.400,.065),(.140,.410,.100)],lambda t:(.0040,.0085-.003*t,4),B,'alu',n=12,per=5); cyl((.136,.412,.102),(.174,.412,.102),.0085,B,'rubber',n=14)
def rk_shock(B):
    # shock: gold body, red spring, reservoir on the right where it shows through the frame
    cyl((0,.800,-.128),(0,.560,-.180),.022,B,'gold',bevel=.002); cyl((0,.600,-.172),(0,.410,-.215),.0085,B,'steel'); cyl((-.074,.752,-.176),(-.074,.690,-.206),.021,B,'case',bevel=.004); cyl((-.086,.712,-.196),(-.100,.712,-.196),.018,B,'gold',n=20,bevel=.003); bolt((-.100,.712,-.196),.007,B,ax=(-1,0,0))
    n=int(120 if Q else 44); tube([V((math.cos(i/n*7*2*math.pi)*.037,.765-.265*i/n,-.136-.062*i/n+math.sin(i/n*7*2*math.pi)*.037)) for i in range(n+1)],.0060,B,'c1',n=8,raw=True)
    for y,z in((.775,-.133),(.495,-.198)): cyl((0,y+.006,z+.001),(0,y-.006,z-.002),.045,B,'black',n=24)
    # rear master cylinder on the right, starter solenoid and wiring on the left
    cyl((-.110,.520,-.232),(-.110,.590,-.240),.011,B,'case',n=16,bevel=.002); cyl((-.110,.590,-.240),(-.110,.622,-.243),.015,B,'case',n=18,bevel=.003)
def rk_steer():
    G='turn'; zf=-.012; top=.196; low=-.012; bar=.094
    for y,d in((top,.030),(low,.046)):
        o=cat([(-.128,.0,0),(-.118,.036,0),(-.070,.040,0),(-.030,.026,0),(.030,.026,0),(.070,.040,0),(.118,.036,0),(.128,0,0),(.118,-.036,0),(.070,-.040,0),(.030,-.044,0),(-.030,-.044,0),(-.070,-.040,0),(-.118,-.036,0)],4 if Q else 2,True)
        plate([[(p.x,p.y-zf) for p in o]],d,G,'case',Matrix.Translation((0,y,0))@Matrix.Rotation(-math.pi/2,4,'X'),bevel=.003)
        for s in(1,-1):
            for q in((.0,) if y>0 else (-.010,.010)): bolt((s*.060,y+q,.030+zf),.0055,G,ax=(0,0,1),h=.012)
    cyl((0,top+.012,0),(0,top+.024,0),.017,G,'steel',n=6); cyl((0,low,0),(0,top,0),.017,G,'steel',n=16)
    for s in(1,-1):
        cyl((s*.095,top+.018,zf),(s*.095,-.330,zf),.0275,G,'gold',n=32); cyl((s*.095,-.318,zf),(s*.095,-.345,zf),.0305,G,'gold',n=32,bevel=.003); cyl((s*.095,-.345,zf),(s*.095,-.356,zf),.0275,G,'black',n=28,bevel=.002)
        cyl((s*.095,top+.016,zf),(s*.095,top+.026,zf),.026,G,'black',n=24,bevel=.003); cyl((s*.095,top+.024,zf),(s*.095,top+.032,zf),.012,G,'c1',n=6)
        cyl((s*.045,top+.010,.004),(s*.045,top+.034,.004),.017,G,'case',n=18); cyl((s*.030,top+.042,.004),(s*.060,top+.042,.004),.0215,G,'case',n=24,bevel=.003)
        for z in(-.014,.022): bolt((s*.045,top+.052,z),.0045,G,ax=(0,1,0),h=.010)
        d=V((s*.105,.003,-.026)).normalized(); a=V((s*.298,.324,-.056)); cyl(a-d*.004,a+d*.004,.026,G,'rubber',n=24); cyl(a,a+d*.124,.0150,G,'rubber',n=18)
        for i in range(15 if Q else 5): p=a+d*(.012+i*(.0076 if Q else .021)); cyl(p,p+d*.0036,.0168,G,'rubber',n=16)
        cyl(a+d*.122,a+d*.129,.0180,G,'rubber',n=18,bevel=.002)
        # lever, perch and reservoir
        cyl((s*.246,.322,-.050),(s*.272,.323,-.053),.0195,G,'case',n=20,bevel=.002); box((s*.256,.318,-.026),(.030,.018,.034),G,'case',bevel=.004)
        sweep([(s*.258,.314,-.012),(s*.288,.314,.008),(s*.340,.311,.006),(s*.398,.306,-.010)],lambda t:(.0036,.0074-.002*t,3),G,'alu',n=10,up=(0,1,0)); cyl((s*.396,.306,-.0095),(s*.405,.3055,-.013),.0066,G,'alu',n=12)
    box((-.236,.336,-.036),(.052,.026,.030),G,'case',bevel=.006); box((-.236,.351,-.036),(.054,.005,.032),G,'black',bevel=.002)
    cyl((-.294,.324,-.055),(-.262,.323,-.052),.0255,G,'black',n=24,bevel=.004); box((-.276,.336,-.036),(.030,.026,.020),G,'black',bevel=.004)
    for s,c in((1,'c1'),(-1,'gold')): box((s*.214,.326,-.048),(.022,.034,.030),G,'black',bevel=.005); cyl((s*.214,.326,-.062),(s*.214,.326,-.069),.0055,G,c,n=12)
    tube([(-.31,.324,-.057),(-.225,.318,-.046),(-.150,.262,-.010),(-.085,.238,.004),(.085,.238,.004),(.150,.262,-.010),(.225,.318,-.046),(.31,.324,-.057)],.0142,G,'black',n=18,per=8)
    # square bar pad
    rings([ring(V((x,.262,-.006)),V((0,1,0)),V((0,0,1)),.034-c,.024-c,7,24) for x,c in((-.105,.006),(-.100,0),(.100,0),(.105,.006))],G,'c1',angle=30)
    # cables and front brake line
    for P,r in(([(.256,.316,-.010),(.190,.338,.030),(.090,.290,.040),(.045,.120,.036),(.040,.040,-.030),(.045,.010,-.085)],.0040),([(-.270,.330,-.026),(-.180,.348,.024),(-.080,.290,.038),(-.040,.110,.034),(-.036,.040,-.034),(-.045,.005,-.085)],.0040),([(-.284,.330,-.026),(-.190,.356,.030),(-.090,.300,.044),(-.050,.120,.036),(-.046,.050,-.030),(-.055,.015,-.085)],.0036),
        ([(-.236,.326,-.014),(-.175,.350,.030),(-.040,.330,.052),(.090,.290,.060),(.143,.150,.054),(.134,-.080,.032),(.132,-.300,.026),(.130,-.420,.012)],.0038)): tube(P,r,G,'black',n=8,per=7)
    for y in(.0,-.300): box((.126,y+.004,.030),(.014,.016,.022),G,'black',bevel=.003)
    G='nfA'
    # number plate: leaned with the fork, folded down the middle, flared where it meets the fender
    N=[[(.262,.058,0),(.262,.052,.050),(.268,.024,.106)],[(.225,.064,0),(.225,.057,.056),(.228,.024,.124)],[(.165,.068,0),(.165,.060,.054),(.160,.026,.116)],[(.095,.070,0),(.095,.062,.048),(.088,.030,.098)],[(.040,.072,0),(.040,.064,.042),(.034,.036,.082)],[(.004,.074,0),(.004,.068,.040),(.0,.044,.076)]]
    deck([[(z,y,x) for y,z,x in r] for r in N],G,'plate',seg=5,solid=.004,angle=30)
    # front fender: rises off the clamp, folds over at the front and drops to a point
    inv=(Matrix.Translation((0,.95,.39))@Matrix.Rotation(-RK,4,'X')).inverted()
    F=[[(.395,.938,0),(.395,.936,.030),(.398,.930,.056),(.404,.872,.064)],
       [(.455,.963,0),(.455,.959,.036),(.458,.953,.070),(.466,.884,.080)],
       [(.550,.965,0),(.550,.959,.044),(.552,.953,.084),(.560,.886,.093)],
       [(.655,.950,0),(.655,.942,.048),(.656,.936,.090),(.662,.886,.098)],
       [(.735,.924,0),(.735,.914,.046),(.734,.908,.086),(.738,.872,.093)],
       [(.800,.888,0),(.799,.878,.038),(.796,.872,.072),(.798,.846,.078)],
       [(.862,.842,0),(.860,.834,.026),(.856,.828,.050),(.856,.812,.055)],
       [(.905,.805,0),(.903,.799,.013),(.900,.794,.026),(.899,.786,.029)],
       [(.918,.793,0),(.917,.790,.007),(.914,.787,.015),(.913,.782,.017)]]
    deck(F,G,'liv',T=inv,seg=6)
    patch(lambda u,v: V(((2*v-1)*.070,-.045-.020*u,lerp(.030,.105,u))),4,6,G,'liv',solid=.005)
def rk_lower():
    G='lower'; zf=-.012
    for s in(1,-1):
        cyl((s*.095,.42,zf),(s*.095,.050,zf),.0235,G,'steel',n=24); sweep([(s*.095,.085,zf),(s*.095,.060,zf),(s*.095,.020,zf+.004),(s*.095,-.026,0)],lambda t:(.029-.004*t,.031-.004*t,3),G,'case',n=20,per=4,angle=30); cyl((s*.066,0,0),(s*.122,0,0),.026,G,'case',n=28,bevel=.003); bolt((s*.122,0,0),.0145,G,ax=(s,0,0),h=.007)
        for y in(.030,-.016): bolt((s*.110,y,-.022),.0055,G,ax=(s,0,0),h=.012)
    cyl((-.12,0,0),(.12,0,0),.0095,G,'steel',n=12)
    # twin piston caliper behind the leg, disc cover in front of it
    slab([(-.066,.030),(-.060,.108),(-.092,.122),(-.122,.098),(-.126,.050),(-.100,.022)],.054,.066,G,'engine',n=4); slab([(-.070,.026),(-.064,.112),(-.090,.126),(-.116,.108),(-.120,.044),(-.098,.018)],.078,.100,G,'engine',n=4); box((.074,.072,-.112),(.030,.080,.016),G,'engine',bevel=.004); cyl((.080,.122,-.092),(.094,.122,-.092),.0065,G,'steel',n=8)
    for y,z in((.090,-.090),(.050,-.095)): cyl((.099,y,z),(.104,y,z),.0135,G,'case',n=24,bevel=.002); cyl((.104,y,z),(.1050,y,z),.008,G,'engine',n=6)
    flat([(-.020,.070),(-.060,.098),(-.060,.070),(-.024,.030)],.090,.010,G,'case'); bolt((.095,.078,-.050),.007,G); bolt((.095,.046,-.034),.007,G)
    n=28 if Q else 14; R=.128; arc=[(math.cos(.55+i/n*3.9)*R,math.sin(.55+i/n*3.9)*R) for i in range(n+1)]; inn=[(math.cos(.55+i/n*3.9)*(R-.024),math.sin(.55+i/n*3.9)*(R-.024)) for i in range(n+1)]
    P=[(math.sin(a)*r,math.cos(a)*r) for a,r in [(.10+i/n*3.35,R) for i in range(n+1)]+[(3.45-i/n*3.35,.096) for i in range(n+1)]]; flat([(z,y) for z,y in P],.0815,.006,G,'black',bevel=.002)
    P=[(math.sin(a)*r,math.cos(a)*r) for a,r in [(1.62+i/n*1.83,.100) for i in range(n+1)]+[(3.45-i/n*1.83,.030) for i in range(n+1)]]; flat(P,.0825,.006,G,'black',bevel=.002)
    for i in range(9 if Q else 0):
        for a in(-1,1): q=.20+i*.155; z,y=math.sin(q),math.cos(q); w=V((0,y*.064,z*.064)); d=V((0,math.cos(q+a*.8),math.sin(q+a*.8)))*.034; cyl(V((.0815,0,0))+w-d,V((.0815,0,0))+w+d,.0016,G,'black',n=5)
    flat([(-.026,.030),(.026,.040),(.100,.012),(.104,-.012),(.022,-.034),(-.026,-.020)],.092,.010,G,'black',bevel=.004)
    # fork guards wrap the outside and front of each leg
    for s in(1,-1):
        def f(u,v,s=s):
            y=lerp(.352,-.022,u); a=lerp(-1.75,1.55,v); w=.040+.006*math.sin(u*3.1)-.006*smooth(.80,1,u); n=.62
            return V((s*(.095+w*math.copysign(abs(math.cos(a))**n,math.cos(a))),y,zf+.004+w*1.04*math.copysign(abs(math.sin(a))**n,math.sin(a))))
        patch(f,14,16,'guard','liv',solid=.0035,sub=0,angle=38)
        for y in(.330,.010): bolt((s*.1345,y,zf+.020),.0055,'guard',ax=(s,0,0),h=.004)
def rk_swing():
    G='swA'; g='swing'
    for s in(1,-1):
        # forged yoke at the pivot, long straight tapered box, forged axle block
        sweep([(s*.086,.002,.012),(s*.090,.004,-.050),(s*.098,.008,-.110),(s*.101,.009,-.165)],lambda t:(.017-.002*t,.030+.004*t,6),G,'case',n=20,per=5,angle=30)
        sweep([(s*.101,.009,-.150),(s*.1015,.006,-.300),(s*.1000,.002,-.450),(s*.0985,.000,-SL+.060)],lambda t:(.0145,.0345-.0110*t,11),G,'frame',n=28,per=4,angle=30)
        sweep([(s*.0985,0,-SL+.066),(s*.098,0,-SL+.030),(s*.098,0,-SL-.044)],lambda t:(.0125,.0225-.003*t,9),G,'case',n=24,per=3,angle=30)
        box((s*.1115,0,-SL),(.004,.020,.052),g,'black',bevel=.003); box((s*.113,0,-SL),(.006,.028,.030),g,'steel',bevel=.002); bolt((s*.116,0,-SL),.0125,g,ax=(s,0,0),h=.008); cyl((s*.098,0,-SL-.044),(s*.098,0,-SL-.060),.0045,g,'steel',n=8)
        for z in(-.300,): pass
    box((0,.008,-.150),(.180,.064,.050),G,'case',bevel=.012); cyl((-.12,0,-SL),(.12,0,-SL),.011,g,'steel',n=16)
    # linkage under the arm
    for s in(1,-1): flat([(-.060,-.045),(-.130,-.020),(-.215,-.050),(-.205,-.078),(-.120,-.082)],s*.034,.010,g,'case',bevel=.003); bolt((s*.039,-.062,-.190),.010,g,ax=(s,0,0)); bolt((s*.039,-.055,-.085),.010,g,ax=(s,0,0))
    # chain slider, open alloy chain guide with its black block
    sweep([(.066,.030,.006),(.066,.046,-.060),(.066,.046,-.170),(.066,.041,-.280)],(.013,.005,4),g,'black',n=10,per=3)
    for x in(.046,.080): plate([[(-z,y) for z,y in O] for O in ([(-SL+.196,-.020),(-SL+.176,-.020),(-SL+.160,-.064),(-SL+.070,-.066),(-SL+.058,-.094),(-SL+.078,-.122),(-SL+.170,-.108),(-SL+.196,-.070)],[(-SL+.150,-.076),(-SL+.112,-.077),(-SL+.112,-.100),(-SL+.150,-.096)],[(-SL+.102,-.077),(-SL+.076,-.078),(-SL+.074,-.094),(-SL+.084,-.106),(-SL+.102,-.103)])],.004,g,'alu',at(x,0,0),bevel=.001)
    box((.063,-.088,-SL+.122),(.026,.036,.100),g,'black',bevel=.006)
    chain_run(g,.1115)
    # rear caliper and hose on the right
    slab([(-SL+.045,.052),(-SL+.040,.104),(-SL+.080,.116),(-SL+.112,.088),(-SL+.104,.046)],-.098,-.062,g,'engine',n=3); cyl((-.098,.084,-SL+.078),(-.103,.084,-SL+.078),.013,g,'case',n=20,bevel=.002); tube([(-.098,.090,-SL+.120),(-.106,.058,-.400),(-.108,.046,-.250),(-.106,.050,-.090),(-.104,.080,-.040)],.0042,g,'black',n=8)
def chain_run(G,r2):
    c1,r1,c2=V((0,.008,.030)),.036,V((0,0,-SL)); d=c1-c2; L=d.length; ang=math.atan2(d.y,d.z); al=math.acos((r2-r1)/L); pt=lambda c,r,a:c+V((0,math.sin(a)*r,math.cos(a)*r)); path=[]
    for i in range(33): path.append(pt(c2,r2,ang+al+(2*math.pi-2*al)*i/32))
    for i in range(11): path.append(pt(c1,r1,ang-al+2*al*i/10))
    path.append(path[0]); D=[0]
    for i in range(1,len(path)): D.append(D[-1]+(path[i]-path[i-1]).length)
    n=116 if Q else 44
    def pos(s):
        s%=D[-1]; i=next(k for k in range(1,len(D)) if D[k]>=s); return path[i-1].lerp(path[i],(s-D[i-1])/(D[i]-D[i-1]))
    for i in range(n):
        a,b=pos(i/n*D[-1]),pos((i+1)/n*D[-1]); m=(a+b)/2; t=b-a; ln=t.length*1.05
        R=Matrix.Rotation(-math.atan2(t.y,t.z),3,'X'); box(m+V((.063,0,0)),(.0085 if i%2 else .0135,.0125 if i%2 else .0140,ln),G,'case' if i%2 else 'steel',rot=R,bevel=0)
        if Q: cyl(a+V((.0550,0,0)),a+V((.0710,0,0)),.0032,G,'steel',n=6)
def rk_wheel(G,front):
    R=.3435; bead=.2665 if front else .2415; tw=.0405 if front else .0600; car=.3195 if front else .3180
    prof=[(bead-.004,-tw*.62),(bead+.010,-tw*.86),(bead+.026,-tw),(bead+(car-bead)*.62,-tw*.99),(car-.010,-tw*.80),(car-.002,-tw*.42),(car,0),(car-.002,tw*.42),(car-.010,tw*.80),(bead+(car-bead)*.62,tw*.99),(bead+.026,tw),(bead+.010,tw*.86),(bead-.004,tw*.62)]
    lathe(prof,G,'tyre',n=72,angle=60)
    vs=[];fs=[]
    def knob(a,x,w,l,tilt,ro,h,sk=0):
        """tall square block with straight sides and a flat top"""
        b=len(vs); up=V((math.sin(tilt),math.cos(tilt),0)); sd=V((math.cos(tilt),-math.sin(tilt),0)); M=Matrix.Rotation(a,3,'X')
        for hh,sc in((-.006,1.16),(h,.94)):
            for sx in(-1,1):
                for sz in(-1,1): p=V((x,ro,0))+up*hh+sd*(sx*w/2*sc)+V((0,0,sz*l/2*sc+sk*sx)); vs.append(M@p)
        fs.extend([(b,b+1,b+5,b+4),(b+2,b+6,b+7,b+3),(b,b+4,b+6,b+2),(b+1,b+3,b+7,b+5),(b+4,b+5,b+7,b+6)])
    n=44 if front else 40; H=R-car
    for i in range(n):
        a=i/n*6.28318; e=.5/n*6.28318
        if i%2==0:
            knob(a,0,.029 if front else .038,.0175,0,car-.001,H+.001)
            for s in(1,-1): knob(a+e*.55,s*tw*.83,.0165 if front else .021,.021,s*.62,car-.014,H*.88)
        else:
            for s in(1,-1): knob(a,s*tw*.43,.0195 if front else .026,.0175,s*.16,car-.002,H,s*.002); knob(a+e*.55,s*tw*.90,.015 if front else .019,.021,s*.80,car-.019,H*.86)
        if Q:
            for s in(1,-1): knob(a+e*1.1,s*tw*1.005,.012,.013,s*1.25,car-.033,.0050)
    mk(vs,fs,G,'tyre',angle=20)
    w=.0245 if front else .0315; rr=bead
    lathe([(rr+.006,-w),(rr+.006,-w+.004),(rr-.005,-w+.007),(rr-.012,-w*.40),(rr-.014,0),(rr-.012,w*.40),(rr-.005,w-.007),(rr+.006,w-.004),(rr+.006,w),(rr-.010,w-.001),(rr-.014,w-.006),(rr-.022,w*.40),(rr-.0235,0),(rr-.022,-w*.40),(rr-.014,-w+.006),(rr-.010,-w+.001)],G,'rim',n=80,closed=True,angle=36)
    hw=.050 if front else .056; hr=.021 if front else .030; fl=.034 if front else .047
    lathe([(0,-hw-.012),(.017,-hw-.012),(.019,-hw-.003),(fl-.006,-hw-.001),(fl,-hw+.003),(fl,-hw+.010),(hr+.004,-hw+.018),(hr,0),(hr+.004,hw-.018),(fl,hw-.010),(fl,hw-.003),(fl-.006,hw+.001),(.019,hw+.003),(.017,hw+.012),(0,hw+.012)],G,'steel',n=36,angle=30)
    k=36 if Q else 18
    for i in range(k):
        a=i/k*6.28318; s=1 if i%2 else -1; b=a+(.62 if i%4<2 else -.62); p0=V((s*(hw-.0065),math.cos(b)*(fl-.004),math.sin(b)*(fl-.004))); p1=V((s*.007,math.cos(a)*(rr-.020),math.sin(a)*(rr-.020))); cyl(p0,p1,.0016,G,'steel',n=6); cyl(p1.lerp(p0,.075),p1,.0032,G,'alu',n=6)
    # scalloped disc on spider arms
    dr=.130 if front else .120; dx=.072 if front else -.078; N=108 if Q else 36; wv=lambda t,r,q:(math.cos(t)*(r+q*math.sin(t*12)),math.sin(t)*(r+q*math.sin(t*12)))
    loops=[[wv(i/N*6.28318,dr-.003,.003) for i in range(N)],[wv(i/N*6.28318,dr-.032,.0028) for i in range(N)]]
    if Q: loops+=[circ(.0040,8,(math.cos(i/24*6.28318+j*.09)*(dr-.0105-j*.0085),math.sin(i/24*6.28318+j*.09)*(dr-.0105-j*.0085))) for i in range(24) for j in range(2)]
    plate(loops,.0032,G,'steel',at(dx,0,0),bevel=0); inx=dx*.80
    for i in range(6): a=i/6*6.28318; b=a+.42; sweep([(inx,math.cos(a)*(fl-.004),math.sin(a)*(fl-.004)),(dx-.004*(1 if dx>0 else -1),math.cos((a+b)/2)*(dr*.50),math.sin((a+b)/2)*(dr*.50)),(dx,math.cos(b)*(dr-.028),math.sin(b)*(dr-.028))],(.0035,.0075,4),G,'case',n=8,per=2); bolt((dx-.004*(1 if dx>0 else -1),math.cos(b)*(dr-.029),math.sin(b)*(dr-.029)),.0055,G,ax=(1 if dx>0 else -1,0,0),h=.007)
    if not front:
        T=49; o=[]
        for i in range(T*4): a=i/(T*4)*6.28318; r=.1115+(.0040 if i%4 in(1,2) else -.0040); o.append((math.cos(a)*r,math.sin(a)*r))
        holes=[]
        for i in range(6 if Q else 0): # windows between the arms, like a cut race sprocket
            a=i/6*6.28318; holes.append([(math.cos(a+q)*r,math.sin(a+q)*r) for q,r in [(-.34+.68*j/7,.099) for j in range(8)]+[(.26-.52*j/7,.077) for j in range(8)]])
        plate([o,circ(.046,32)]+holes,.0065,G,'alu',at(.063,0,0),bevel=0)
        for i in range(6): a=(i+.5)/6*6.28318; bolt((.066,math.sin(a)*.0625,-math.cos(a)*.0625),.0065,G,h=.006)
        for i in range(8 if Q else 0): a=i/8*6.28318; cyl((.045,math.cos(a)*.037,math.sin(a)*.037),(.060,math.cos(a)*.040,math.sin(a)*.040),.0060,G,'case',n=8)
def bike_groups(g):
    """brand engines and the electric body hang off the same joints as the shared ones"""
    I=g['body']; return {**g,**{k:I for k in('body4_A','body4_B','body4_C','body4_D','body4_E','body4_F','body_V')}}
def build_rk():
    rk_body(); rk_plastics(); rk_seat(); rk_frame(); rk_engine('body4_A'); rk_exhaust(); rk_steer(); rk_lower(); rk_swing(); rk_wheel('wf',True); rk_wheel('wr',False)
