import math
RK=math.atan2(.33,.61); LEN=math.hypot(.33,.61); SL=math.hypot(.6,.12)
def bike_mats():
    for n,c,me,r in [('liv','#d7182a',0,.32),('frame','#b9bdc2',.85,.36),('alu','#c8ccd2',.9,.3),('engine','#6b6f74',.7,.5),('case','#94989d',.85,.42),('black','#17181a',0,.55),('rubber','#101011',0,.85),('seat','#17171a',0,.8),('c1','#d7182a',0,.4),('c3','#16161a',0,.5),('gold','#c9a24e',.95,.28),('steel','#aeb2b8',.95,.3),('exh0','#b7a894',.9,.3),('exh1','#9aa0a8',.85,.35),('exh2','#30343a',.3,.45),('rim','#1b1b1e',.55,.3),('tyre','#151515',0,.92),('plate','#ffffff',0,.4),('chain','#8a7a48',.9,.4)]: mat(n,c,me,r)
def groups():
    I=Matrix.Identity(4); T=Matrix.Translation; turn=T((0,.95,.39))@Matrix.Rotation(-RK,4,'X'); low=turn@T((0,-LEN+.09/math.cos(RK),0)); sw=T((0,.46,-.14))@Matrix.Rotation(math.asin((.34+.09-.46)/SL),4,'X')
    return {**{'s'+k:I for k in STY},'mS':I,'mT':I,'body':I,'body4':I,'body2':I,'bodyE':I,'turn':turn,'lower':low,'guard':low,'wf':low,'wfS':low,'swing':sw,'wr':sw@T((0,0,-SL)),'wrS':sw@T((0,0,-SL))}
def shr(z,y): return .078+.112*smooth(-.12,.34,z)*smooth(.42,.74,y)-.055*smooth(.90,1,y)
def edge(P,n):
    """straight runs with tight corners, sampled evenly: modern plastics are drawn with a ruler, not a balloon"""
    P=[V((p[0],p[1],0)) for p in P]; L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+(b-a).length)
    o=[]
    for i in range(n+1):
        s=L[-1]*i/n; k=next((k for k in range(1,len(L)) if L[k]>=s-1e-9),len(L)-1); o.append(P[k-1].lerp(P[k],(s-L[k-1])/(L[k]-L[k-1])))
    for _ in range(2): o=[o[0]]+[(o[i-1]+o[i]*3+o[i+1])/5 for i in range(1,n)]+[o[-1]]
    return o
STY={'A':([(-.20,.952),(.05,.962),(.30,.945),(.545,.862)],[(-.20,.926),(.02,.880),(.20,.795),(.375,.690),(.440,.705),(.545,.838)],(.892,.16,.30,.10,.45,.16),[(-.180,.950),(-.45,.984),(-.82,1.040)],[(-.150,.690),(-.205,.640),(-.38,.640),(-.60,.800),(-.82,1.015)]),
 'B':([(-.19,.955),(.10,.968),(.37,.940),(.530,.885)],[(-.19,.922),(.06,.890),(.215,.830),(.400,.665),(.470,.700),(.530,.862)],(.905,.26,.34,.14,.50,.14),[(-.170,.952),(-.42,.978),(-.86,1.052)],[(-.140,.700),(-.215,.630),(-.42,.660),(-.62,.830),(-.86,1.026)]),
 'C':([(-.21,.950),(.04,.964),(.30,.962),(.480,.915),(.550,.835)],[(-.21,.924),(.00,.892),(.18,.800),(.315,.700),(.440,.665),(.550,.808)],(.878,.08,.28,.08,.40,.20),[(-.185,.948),(-.50,.990),(-.78,1.030)],[(-.165,.690),(-.29,.620),(-.44,.655),(-.62,.810),(-.78,1.000)]),
 'D':([(-.17,.957),(.14,.968),(.42,.925),(.540,.820)],[(-.17,.922),(.10,.892),(.255,.785),(.350,.690),(.465,.690),(.540,.795)],(.872,.22,.32,.18,.55,.12),[(-.155,.954),(-.45,.984),(-.84,1.044)],[(-.150,.700),(-.185,.645),(-.36,.628),(-.60,.812),(-.84,1.018)]),
 'R':([(-.10,.948),(.10,.962),(.30,.950),(.455,.918),(.500,.860)],[(-.10,.900),(.06,.812),(.17,.690),(.285,.600),(.395,.600),(.480,.700),(.500,.800)],(.90,.12,.30,.05,.30,.20),[(-.105,.940),(-.42,.962),(-.78,1.005)],[(-.135,.640),(-.20,.600),(-.37,.606),(-.52,.670),(-.66,.840),(-.78,.980)])}
WING={'A':[(.115,.835),(.285,.735),(.395,.655),(.470,.690),(.500,.760),(.440,.590),(.345,.520),(.255,.600)],'B':[(.150,.850),(.300,.750),(.410,.640),(.485,.690),(.505,.770),(.460,.580),(.375,.490),(.285,.590)],'C':[(.095,.840),(.250,.740),(.375,.655),(.470,.660),(.515,.740),(.430,.570),(.330,.520),(.225,.620)],'D':[(.170,.840),(.300,.735),(.400,.670),(.480,.680),(.505,.750),(.455,.600),(.385,.530),(.290,.610)]}
def sides(st):
    B='s'+st; tp,bt,cr,tp2,bt2=STY[st]
    for s in(1,-1):
        n=40; top=edge(tp,n); bot=edge(bt,n)
        def f(u,v,s=s):
            i=u*n; a=int(min(i,n-1)); t=i-a; p=top[a].lerp(top[a+1],t).lerp(bot[a].lerp(bot[a+1],t),v); z,y=p.x,p.y
            d=y-(cr[0]-cr[1]*(z+.10)); base=.080+.108*smooth(-.16,.36,z)-.020*smooth(.40,.52,z)
            x=base-cr[2]*max(0,d)-cr[3]*max(0,-d)-cr[4]*max(0,-d-cr[5])-.012*max(0,1-abs(d+.075)/.010)*smooth(.02,.12,z)
            return V((s*(x-.010*(2*v-1)**10-.008*(2*u-1)**12),y,z))
        patch(f,24 if Q else 12,16 if Q else 8,B,'liv',solid=.005,sub=1,angle=24)
        t2=edge(tp2,n); b2=edge(bt2 if s>0 or st=='R' else [(bt2[0][0],.735),(-.27,.775),(-.46,.850),(-.64,.930),bt2[-1]],n)
        if st in WING: # lower wing: a second layer tucked under the shroud
            W=WING[st]; tw=edge(W[:5],n); bw=edge([W[0],W[7],W[6],W[5],W[4]],n)
            def fw(u,v,s=s):
                i=u*n; a=int(min(i,n-1)); p=tw[a].lerp(tw[a+1],i-a).lerp(bw[a].lerp(bw[a+1],i-a),v); z,y=p.x,p.y
                return V((s*(.108+.080*smooth(.05,.46,z)-.20*max(0,.70-y)+.006*math.sin(v*3.14)-.010*(2*v-1)**12),y+.012*(1-v),z))
            patch(fw,18 if Q else 10,8 if Q else 5,B,'c3',solid=.005,sub=1,angle=24)
        # inner duct behind the shroud gives the layered look
        patch(lambda u,v,s=s: V((s*(.092+.050*u-.02*v),lerp(lerp(.80,.86,u),lerp(.62,.60,u),v),lerp(.10,.485,u)-.03*v)),8,6,B,'black',solid=.006)
        def f2(u,v,s=s):
            i=u*n; a=int(min(i,n-1)); p=t2[a].lerp(t2[a+1],i-a).lerp(b2[a].lerp(b2[a+1],i-a),v); z,y=p.x,p.y
            x=.082+.044*smooth(-.08,-.34,z)-.052*smooth(-.45,-.80,z)-.30*max(0,y-(.915-.19*(z+.15)))-.35*max(0,(.655-.0*z)-y)*smooth(-.45,-.30,z)
            return V((s*(x-.008*(2*v-1)**10-.006*(2*u-1)**12),y,z))
        patch(f2,18 if Q else 10,12 if Q else 6,B,'liv',solid=.005,sub=1,angle=24)
def bodywork():
    B='body'
    for st in STY: sides(st)
    for s in(1,-1):
        # radiators: core, tanks, louvres, hose
        r=rx(-.16); box((s*.115,.73,.30),(.028,.23,.105),B,'black',rot=r); 
        for y in(-1,1): sweep([V((s*.115,.73,.30))+r@V((0,y*.122,-.055)),V((s*.115,.73,.30))+r@V((0,y*.122,.055))],(.019,.014,3),B,'alu',n=10,per=2)
        for i in range(11 if Q else 6): box(V((s*.115,.73,.30))+r@V((s*.017,(-.1+.2*i/(10 if Q else 5)),0)),(.006,.004,.1),B,'steel',rot=r@Matrix.Rotation(.5*s,3,'Z'),bevel=0)
        tube([(s*.115,.61,.27),(s*.10,.56,.22),(s*.06,.55,.16)],.014,B,'rubber')
        # lower engine guard
        patch(lambda u,v,s=s: V((s*(.066+.022*math.sin(v*math.pi)),lerp(.345,.235,v),lerp(.21,-.03,u))),6,5,B,'black',solid=.004)
    # tank cover and cap, seat: one flat line from headstock to tail
    sweep([(0,.880,.400),(0,.922,.335),(0,.938,.240),(0,.938,.130),(0,.930,.02)],lambda t:(.070+.012*math.sin(t*3.1),.046+.006*math.sin(t*3.1),3.2),B,'black',n=24,per=5,sub=1)
    lathe([(0,.050),(.020,.049),(.026,.043),(.027,.020),(.031,.016),(.031,0)],B,'c1',n=24,at=(0,0,0)); capo=PARTS[(B,'c1')][-1]; capo.data.transform(Matrix.Translation((0,.975,.268))@Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Identity(4))
    tube([(0,1.020,.268),(.012,1.055,.278),(.02,1.062,.315),(.02,1.02,.350)],.0042,B,'rubber',n=6)
    top=lambda z:1.006-.010*math.exp(-((z+.10)/.22)**2)+.030*smooth(-.35,-.68,z); hh=lambda t:lerp(.020,.052,smooth(0,.30,t))-.026*smooth(.80,1,t)
    zs=[.225-.905*i/16 for i in range(17)]; seat=[V((0,top(z)-hh(i/16),z)) for i,z in enumerate(zs)]
    sec=lambda t:(lerp(.040,.084,smooth(0,.50,t))-.022*smooth(.78,1,t),hh(t),3.6)
    sweep(seat,sec,B,'seat',n=28,raw=True,sub=1,angle=60)
    for i in range(6 if Q else 0): # grip ribs, same colour as the cover
        t=.42+i*.075; k=t*16; j=int(k); p=seat[j].lerp(seat[j+1],k-j); a,b,_=sec(t); arc=[V((math.copysign(abs(math.sin(q))**.555,q)*(a+.0006),0,0))+p+V((0,abs(math.cos(q))**.555*(b+.0006),0)) for q in [(-1.2+2.4*h/12) for h in range(13)]]; sweep(arc,(.0040,.0020,2),B,'seat',n=6,raw=True,up=(0,0,1))
    # rear fender: arched with a spine and rolled lips
    fp=cat([(0,.945,-.34),(0,.972,-.52),(0,1.010,-.70),(0,1.046,-.86),(0,1.066,-.985)],6)
    def rf(u,v):
        i=u*(len(fp)-1); a=int(min(i,len(fp)-2)); p=fp[a].lerp(fp[a+1],i-a); w=.086+.012*math.sin(u*2.6)-.040*smooth(.45,1,u)-.016*smooth(.92,1,u); t=v*2-1
        return p+V((t*w,-.110*max(0,abs(t)-.62)-.008*abs(t)+.007*max(0,1-abs(abs(t)-.30)*9),0))
    patch(rf,18,20,B,'liv',solid=.004,sub=1,angle=26)
def chassis():
    B='body'
    cyl((0,.835,.435),(0,1.0,.355),.034,B,'frame',n=24,bevel=.003)
    for y,z in((.835,.435),(1.0,.355)): cyl((0,y-.006,z+.003),(0,y+.006,z-.003),.041,B,'black',n=24)
    for s in(1,-1):
        sweep([(s*.024,.900,.385),(s*.066,.866,.300),(s*.098,.790,.160),(s*.108,.700,.020),(s*.108,.625,-.080),(s*.100,.520,-.135),(s*.092,.400,-.150),(s*.086,.320,-.125)],lambda t:(.0125+.003*math.sin(t*3.1),.040+.004*math.sin(t*3.1)-.010*smooth(.6,1,t),7),B,'frame',n=20,per=6,sub=0,bevel=.003)
        sweep([(s*.02,.855,.42),(s*.05,.66,.375),(s*.062,.42,.285),(s*.07,.265,.18),(s*.075,.235,.02),(s*.082,.30,-.115)],(.013,.017,3),B,'frame',n=12,per=5)
        tube([(s*.082,.80,.02),(s*.064,.90,-.16),(s*.055,.935,-.38),(s*.05,.965,-.62)],.0115,B,'steel'); tube([(s*.096,.56,-.13),(s*.075,.74,-.33),(s*.055,.93,-.52)],.0105,B,'steel')
        for y,z,x in((.775,.130,.116),(.560,-.118,.118),(.455,-.146,.110),(.33,-.118,.100)): bolt((s*x,y,z),.011,B,ax=(s,0,0))
        slab([(.235,.60),(.245,.70),(.205,.72),(.180,.62)],s*.070,s*.078,B,'frame',n=3); bolt((s*.078,.695,.222),.007,B,ax=(s,0,0)); bolt((s*.078,.615,.215),.007,B,ax=(s,0,0))
        # foot pegs with teeth, pedals
        box((s*.125,.415,-.075),(.05,.03,.035),B,'steel'); fr=[(-.047,-.022),(.047,-.022),(.047,.022),(-.047,.022)]; box((s*.205,.42,-.06),(.095,.008,.046),B,'alu',bevel=.002)
        for i in range(6 if Q else 3):
            for z in(-.02,.02): cyl((s*(.165+i*(.016 if Q else .032)),.422,-.06+z),(s*(.165+i*(.016 if Q else .032)),.434,-.06+z),.0035,B,'steel',n=5,r1=.0015)
    tube([(-.125,.335,-.04),(-.15,.335,.02),(-.158,.355,.13),(-.165,.375,.17)],.007,B,'alu',n=8); box((-.168,.378,.178),(.03,.012,.03),B,'steel')
    tube([(.13,.385,-.015),(.15,.38,.03),(.155,.395,.12),(.17,.40,.145)],.0055,B,'alu',n=8); cyl((.158,.40,.142),(.195,.40,.142),.009,B,'rubber',n=10)
    # airbox, shock with a real coil, reservoir, linkage
    slab([(-.10,.92),(-.13,.66),(-.27,.62),(-.42,.80),(-.46,.93)],-.055,.055,B,'black')
    cyl((0,.80,-.115),(0,.56,-.175),.021,B,'gold',bevel=.002); cyl((0,.60,-.165),(0,.40,-.215),.0085,B,'steel'); cyl((-.052,.80,-.125),(-.052,.68,-.155),.02,B,'gold',bevel=.004)
    n=int(110 if Q else 44); tube([V((math.cos(i/n*6.6*2*math.pi)*.036,.765-.265*i/n,-.124-.066*i/n+math.sin(i/n*6.6*2*math.pi)*.036)) for i in range(n+1)],.0058,B,'c1',n=7,raw=True)
    for y,z in((.775,-.121),(.495,-.191)): cyl((0,y+.006,z),(0,y-.006,z-.002),.044,B,'black',n=20)
    box((0,.37,-.20),(.05,.05,.10),B,'alu',bevel=.01)
def engine(B,two):
    slab([(.235,.40),(.215,.505),(.12,.565),(-.02,.565),(-.13,.53),(-.175,.44),(-.135,.335),(-.01,.27),(.13,.285),(.205,.33)],-.108,.108,B,'engine',sub=1)
    # clutch cover, ignition cover, with bolt circles
    for s,c,r,m in((-1,(.41,-.035),.088,'case'),(1,(.41,.105),.072,'case')):
        x=s*.10; pr=[(r+.012,x),(r+.012,x+s*.018),(r+.004,x+s*.026),(r*.86,x+s*.036),(r*.8,x+s*.046),(r*.42,x+s*.05),(r*.38,x+s*.046),(0,x+s*.046)]
        o=lathe(pr,B,m,n=40,at=(0,c[0],c[1]),angle=28)
        for i in range(8): a=i/8*6.283+.2; bolt((x+s*.018,c[0]+math.cos(a)*(r+.009),c[1]+math.sin(a)*(r+.009)),.0048,B,ax=(s,0,0))
    slab([(.20,.36),(.21,.45),(.14,.47),(.08,.42),(.10,.35)],-.145,-.10,B,'case',n=4); tube([(-.13,.44,.17),(-.13,.52,.20),(-.11,.60,.24)],.011,B,'rubber'); cyl((-.105,.485,.05),(-.105,.50,.07),.012,B,'black',n=10)
    slab([(-.12,.36),(-.115,.45),(-.17,.47),(-.215,.41),(-.18,.35)],.06,.118,B,'black',n=4)
    T=Matrix.Translation((0,.545,.085))@Matrix.Rotation(.17,4,'X')
    def sq(w,d,y0,y1,m,e=5,**k): rings([[T@p for p in ring(V((0,y,0)),V((1,0,0)),V((0,0,1)),w*f,d*f,e,28 if Q else 14)] for y,f in((y0,.97),(y0+.003,1),(y1-.003,1),(y1,.97))],B,m,**k)
    sq(.068,.070,0,.15,'engine')
    if two: sq(.074,.076,.030,.105,'case',e=4,bevel=.004)
    else: sq(.076,.074,.010,.022,'case',e=4); sq(.072,.074,.022,.112,'engine',e=3.4); sq(.080,.076,.112,.124,'case',e=4)
    if two:
        sq(.07,.072,.125,.165,'case',e=3); cyl(T@V((0,.165,0)),T@V((0,.19,0)),.014,B,'steel',n=6); cyl(T@V((0,.19,0)),T@V((0,.225,0)),.011,B,'rubber',n=12)
        for i in range(6): a=i/6*6.283; bolt(T@V((math.cos(a)*.052,.162,math.sin(a)*.052)),.006,B,ax=(0,1,0))
        tube([(0,.66,.02),(0,.69,-.05),(0,.70,-.11)],.026,B,'black',n=14); cyl((0,.695,-.045),(0,.64,-.04),.032,B,'alu',bevel=.004)
        pts=cat([(-.02,.625,.165),(-.05,.56,.30),(-.11,.43,.40),(-.145,.335,.33),(-.15,.315,.20),(-.155,.36,.07),(-.15,.52,-.02),(-.135,.70,-.13),(-.125,.80,-.27),(-.12,.835,-.38)],7)
        rad=lambda t:.021+.049*smooth(.10,.42,t)*(1-smooth(.50,.80,t)); sweep(pts,lambda t:(rad(t),rad(t),2),B,'exh0',n=20,raw=True,up=(.3,1,.1))
        for t in(.3,.4,.5,.6): p=pts[int(t*(len(pts)-1))]; d=(pts[int(t*(len(pts)-1))+1]-p).normalized(); cyl(p-d*.0015,p+d*.0015,rad(t)+.0022,B,'exh1',n=20)
        cyl((-.12,.83,-.37),(-.122,.905,-.62),.031,B,'exh1',bevel=.006,n=20); cyl((-.122,.90,-.61),(-.123,.925,-.69),.02,B,'exh2',r1=.012)
    else:
        sq(.080,.070,.124,.176,'case',e=5,bevel=.003); sq(.076,.062,.176,.206,'black',e=5,bevel=.006); sq(.060,.034,.206,.216,'black',e=5,bevel=.004)
        for k in range(3 if Q else 0): box(T@V((0,.150-.012*k,-.071)),(.13,.004,.008),B,'engine',bevel=0)
        slab([(.175,.415),(.185,.485),(.135,.505),(.100,.455),(.120,.400)],.098,.128,B,'case',n=4); tube([(.115,.47,.165),(.120,.535,.205),(.112,.60,.245)],.0125,B,'rubber'); tube([(.07,.70,.17),(.098,.755,.225),(.108,.815,.262)],.0125,B,'rubber'); tube([(-.07,.70,.17),(-.098,.755,.225),(-.108,.815,.262)],.0125,B,'rubber'); cyl((-.146,.352,.115),(-.158,.352,.115),.034,B,'case',n=28,bevel=.003); [bolt((-.150,.352+math.cos(q)*.038,.115+math.sin(q)*.038),.0046,B,ax=(-1,0,0)) for q in(.5,2.6,4.7)]
        for x in(-.05,.05):
            for z in(-.045,.045): bolt(T@V((x,.212,z)),.0065,B,ax=(0,1,0))
        cyl(T@V((-.078,.19,.02)),T@V((-.09,.19,.02)),.026,B,'c1',n=20,bevel=.003)
        tube([(0,.72,.03),(0,.745,-.04),(0,.76,-.12)],.027,B,'black',n=14); cyl((0,.74,-.03),(0,.752,-.07),.034,B,'alu',bevel=.004)
        hp=[(-.015,.688,.150),(-.022,.672,.235),(-.060,.610,.300),(-.105,.548,.275),(-.122,.530,.180),(-.119,.556,.060),(-.092,.612,-.060),(-.092,.668,-.170),(-.118,.708,-.285)]
        tube(hp,.0200,B,'exh0',n=18,per=8); hpp=cat(hp,8); k0=int(.40*len(hpp)); sweep(hpp[k0:k0+9],lambda t:(.021+.013*math.sin(t*3.14),.021+.013*math.sin(t*3.14),2),B,'exh0',n=18,raw=True,up=(.3,1,.1))
        for k in(0,.55,.8): 
            P=cat(hp,8); i=int(k*(len(P)-2)); d=(P[i+1]-P[i]).normalized(); cyl(P[i]-d*.004,P[i]+d*.004,.0245,B,'steel',n=16)
        for grp,sgn,kk in(('mS',-1,1),('mT',-1,.80),('mT',1,.80)): muffler(grp,sgn,kk)
        tube([(-.119,.702,-.27),(-.07,.690,-.285),(.07,.690,-.285),(.121,.706,-.30)],.0185,'mT','exh0',n=14)
def muffler(B,sgn,kk):
        a,b=V((sgn*.122,.708,-.285)),V((sgn*.134,.708+.142*kk,-.285-.365*kk)); hexr=lambda t:(.024+.026*smooth(0,.20,t),.026+.036*smooth(0,.20,t),3.4)
        sweep([a.lerp(b,t) for t in(0,.03,.07,.12,.5,.9,.92)],hexr,B,'exh1',n=24,raw=True); sweep([a.lerp(b,t) for t in(.905,.93,.97,1.02,1.04)],lambda t:(.0525-.026*t,.0645-.036*t,3.2),B,'exh2',n=24,raw=True); cyl(a.lerp(b,1.03),a.lerp(b,1.07),.021,B,'steel',n=16)
        sweep([a.lerp(b,t) for t in(.30,.33)],(.0518,.0640,3.4),B,'steel',n=24,raw=True); box((sgn*.095,.835,-.46),(.05,.02,.035),B,'steel')
def steering():
    G='turn'; up=.06
    for y,d in((up-.02,.034),(-.135,.044)):
        o=cat([(-.135,.0,0),(-.115,.058,0),(-.05,.04,0),(0,.028,0),(.05,.04,0),(.115,.058,0),(.135,0,0),(.10,-.035,0),(0,-.045,0),(-.10,-.035,0)],5 if Q else 2,True)
        plate([[(p.x,p.y) for p in o]],d,G,'frame',Matrix.Translation((0,y,0))@Matrix.Rotation(-math.pi/2,4,'X')@Matrix.Scale(-1,4,(0,1,0)),bevel=.003)
        for s in(1,-1): bolt((s*.128,y,.0),.006,G,ax=(s,0,0))
    cyl((0,up,0),(0,up+.014,0),.02,G,'steel',n=6)
    for s in(1,-1):
        cyl((s*.095,up+.012,.02),(s*.095,-.30,.02),.0265,G,'gold',n=24); cyl((s*.095,-.29,.02),(s*.095,-.36,.02),.031,G,'black',n=24,bevel=.003); cyl((s*.095,up+.008,.02),(s*.095,up+.024,.02),.025,G,'c1',n=16,bevel=.003)
        cyl((s*.045,up,-.005),(s*.045,up+.058,-.005),.017,G,'frame',n=14); cyl((s*.03,up+.062,-.006),(s*.06,up+.062,-.006),.022,G,'frame',n=16,bevel=.003)
        # grips: flange, ribs, end cap
        d=V((s*.105,.005,-.030)).normalized(); a=V((s*.30,up+.166,-.055)); cyl(a-d*.003,a+d*.005,.029,G,'rubber',n=20); cyl(a,a+d*.122,.0155,G,'rubber',n=16)
        for i in range(13 if Q else 5): p=a+d*(.012+i*(.0085 if Q else .021)); cyl(p,p+d*.004,.0174,G,'rubber',n=14)
        cyl(a+d*.12,a+d*.128,.019,G,'c1',n=16,bevel=.002)
        # lever, perch, master cylinder, hand guard-free look
        cyl((s*.265,up+.163,-.05),(s*.285,up+.165,-.052),.0215,G,'black',n=16); box((s*.272,up+.158,-.022),(.03,.018,.034),G,'black'); sweep([(s*.272,up+.156,-.008),(s*.30,up+.156,.008),(s*.35,up+.153,.004),(s*.405,up+.150,-.012)],lambda t:(.0035,.0072-.002*t,3),G,'alu',n=8,up=(0,1,0)); cyl((s*.405,up+.150,-.012),(s*.411,up+.150,-.014),.0065,G,'alu',n=10)
    box((-.235,up+.172,-.032),(.045,.032,.03),G,'black',bevel=.005); cyl((-.29,up+.166,-.054),(-.262,up+.166,-.052),.026,G,'black',n=16,bevel=.004)
    tube([(-.31,up+.166,-.055),(-.22,up+.156,-.038),(-.14,up+.085,-.012),(-.08,up+.062,-.006),(.08,up+.062,-.006),(.14,up+.085,-.012),(.22,up+.156,-.038),(.31,up+.166,-.055)],.0142,G,'c3',n=14,per=8)
    cyl((-.19,up+.140,-.030),(.19,up+.140,-.030),.0065,G,'c3',n=10); sweep([(-.105,up+.122,-.022),(-.09,up+.122,-.022),(.09,up+.122,-.022),(.105,up+.122,-.022)],(.028,.025,3.5),G,'c1',n=16,per=3,up=(0,1,0),sub=1)
    cyl((.095,-.215,.048),(.095,-.215,.060),.014,G,'c1',n=16,bevel=.002)
    # cables and brake line
    for P,r in(([(.262,up+.158,-.01),(.18,up+.15,.075),(.07,up+.05,.10),(.035,-.10,.02),(.05,-.22,-.10)],.0036),([(-.262,up+.158,-.03),(-.18,up+.13,.07),(-.06,up+.03,.095),(-.03,-.12,.03)],.0036),([(-.235,up+.165,-.012),(-.15,up+.14,.085),(-.05,up+.02,.10),(.05,-.12,.085),(.115,-.28,.06),(.122,-.40,.045)],.0034)): tube(P,r,G,'black',n=6,per=7)
    # front fender in upright coordinates, then into the raked frame
    inv=(Matrix.Translation((0,.95,.39))@Matrix.Rotation(-RK,4,'X')).inverted(); fp=cat([(0,.800,.235),(0,.858,.36),(0,.888,.52),(0,.888,.70),(0,.868,.88),(0,.832,1.045)],5)
    def ff(u,v):
        i=u*(len(fp)-1); a=int(min(i,len(fp)-2)); p=fp[a].lerp(fp[a+1],i-a); w=.050+.036*smooth(.05,.40,u)-.012*u-.026*smooth(.86,1,u); t=v*2-1
        return inv@(p+V((t*w,-(.150-.070*u)*max(0,abs(t)-.66)-.006*abs(t)+.007*max(0,1-abs(abs(t)-.40)*8),0)))
    patch(ff,22,20,G,'liv',solid=.004,sub=1,angle=26)
    # number plate
    ol=cat([(-.105,.14,0),(-.04,.150,0),(.04,.150,0),(.105,.14,0),(.120,.05,0),(.105,-.03,0),(.07,-.10,0),(0,-.115,0),(-.07,-.10,0),(-.105,-.03,0),(-.120,.05,0)],4,True)
    ob=plate([[(p.x,p.y) for p in ol]],.004,G,'plate',Matrix.Identity(4),bevel=.0015); bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.03],cuts=3,use_grid_fill=True); bmesh.ops.triangulate(bm,faces=bm.faces)
    for v in bm.verts: v.co.z-=v.co.x**2*2.4+max(0,v.co.y-.08)*.25
    bm.to_mesh(ob.data); bm.free(); ob.data.transform(Matrix.Translation((0,up+.012,.092))@Matrix.Rotation(.10,4,'X'))
def lower():
    G='lower'
    for s in(1,-1):
        cyl((s*.095,.42,.02),(s*.095,.05,.02),.0215,G,'steel',n=20); sweep([(s*.095,.075,.02),(s*.095,.05,.02),(s*.095,.01,.008),(s*.095,-.028,0)],lambda t:(.027-.004*t,.029-.006*t,2.6),G,'case',n=16,per=3,sub=1); bolt((s*.12,0,0),.013,G,ax=(s,0,0),h=.008)
    cyl((-.12,0,0),(.12,0,0),.0095,G,'steel',n=12); slab([(-.02,.055),(-.02,.145),(-.075,.165),(-.115,.115),(-.09,.045)],.055,.098,G,'black',n=4); cyl((.098,.12,-.055),(.102,.12,-.055),.016,G,'gold',n=16); cyl((.098,.08,-.065),(.102,.08,-.065),.016,G,'gold',n=16)
    for s in(1,-1):
        def f(u,v,s=s):
            y=lerp(.335,-.045,u); w=.041+.013*math.sin(u*3.1)-.016*smooth(.8,1,u); t=v*2-1
            return V((s*(.128-.020*abs(t)**2.2),y,.022+t*w+.012*smooth(.7,1,u)))
        patch(f,14,8,'guard','liv',solid=.004,sub=1,angle=60)
def swing():
    G='swing'
    for s in(1,-1):
        sweep([(s*.088,0,.02),(s*.094,.002,-.10),(s*.105,.006,-.28),(s*.104,.004,-.46),(s*.094,0,-SL-.03)],lambda t:(.0135+.003*math.sin(t*3.1),.042-.014*t+.006*math.sin(t*3.1),4),G,'frame',n=16,per=5,sub=1); box((s*.098,0,-SL+.005),(.028,.044,.075),G,'case',bevel=.004); bolt((s*.112,0,-SL),.014,G,ax=(s,0,0),h=.008); cyl((s*.098,0,-SL-.035),(s*.098,0,-SL-.05),.0045,G,'steel',n=8)
    box((0,.004,-.115),(.18,.062,.075),G,'frame',bevel=.014); cyl((-.12,0,-SL),(.12,0,-SL),.011,G,'steel',n=12); box((.062,-.045,-.50),(.026,.05,.09),G,'black',bevel=.006)
    slab([(-SL+.02,-.10),(-SL+.09,-.095),(-SL+.10,-.045),(-SL+.03,-.04)],-.095,-.06,G,'black',n=3)
    # chain with real links between the two sprockets
    c1,r1,c2,r2=V((0,.012,.0)),.034,V((0,0,-SL)),.104; d=c1-c2; L=d.length; ang=math.atan2(d.y,d.z); al=math.acos((r2-r1)/L); pt=lambda c,r,a:c+V((0,math.sin(a)*r,math.cos(a)*r)); path=[]
    for i in range(25): path.append(pt(c2,r2,ang+al+(2*math.pi-2*al)*i/24))
    for i in range(9): path.append(pt(c1,r1,ang-al+2*al*i/8))
    path.append(path[0]); D=[0]
    for i in range(1,len(path)): D.append(D[-1]+(path[i]-path[i-1]).length)
    n=104 if Q else 40
    def pos(s):
        s%=D[-1]; i=next(k for k in range(1,len(D)) if D[k]>=s); return path[i-1].lerp(path[i],(s-D[i-1])/(D[i]-D[i-1]))
    for i in range(n):
        a,b=pos(i/n*D[-1]),pos((i+1)/n*D[-1]); m=(a+b)/2; t=b-a; R=Matrix.Rotation(-math.atan2(t.y,t.z),3,'X'); box(m+V((.062,0,0)),(.007 if i%2 else .011,.0095,t.length*1.05),G,'chain',rot=R,bevel=0)
    tt=[]; 
    for i in range(13*4): a=i/52*6.283; r=.034+(.004 if i%4 in(1,2) else -.003); tt.append((math.cos(a)*r,math.sin(a)*r))
    plate([tt],.005,G,'steel',at(.062,.012,0),bevel=0)
def emotor():
    B='bodyE'
    # battery case with cooling ribs, motor drum and inverter
    slab([(.300,.50),(.285,.74),(.20,.835),(.02,.825),(-.085,.72),(-.105,.50),(-.03,.445),(.20,.435)],-.088,.088,B,'engine',sub=1)
    for s in(1,-1):
        for i in range(7): z=-.05+i*.050; tube([(s*.090,.50+.002*i,z+.010),(s*.0935,.62,z+.014),(s*.089,.755-.03*abs(i-3.4)/3,z+.018)],.0075,B,'case',n=6,per=4)
        box((s*.094,.63,.10),(.006,.052,.20),B,'black',bevel=.002)
        lathe([(.098,s*.070),(.102,s*.082),(.102,s*.104),(.088,s*.116),(.070,s*.119),(.040,s*.119),(.034,s*.112),(0,s*.112)],B,'case',n=40,at=(0,.365,.005),angle=28)
        for i in range(10): a=i/10*6.283; bolt((s*.104,.365+math.cos(a)*.092,.005+math.sin(a)*.092),.0048,B,ax=(s,0,0))
    cyl((-.074,.365,.005),(.074,.365,.005),.105,B,'engine',n=40)
    for i in range(9): x=-.06+i*.015; cyl((x-.0025,.365,.005),(x+.0025,.365,.005),.114,B,'case',n=40)
    slab([(.27,.29),(.285,.40),(.13,.425),(.10,.30),(.16,.265)],-.075,.075,B,'black',n=4); slab([(-.10,.36),(-.10,.45),(-.17,.47),(-.215,.41),(-.18,.35)],.06,.118,B,'black',n=4)
    for s in(1,-1): tube([(s*.05,.42,.15),(s*.098,.46,.19),(s*.100,.53,.215),(s*.06,.57,.24)],.0095,B,'c1',n=10); tube([(s*.03,.40,.17),(s*.082,.44,.215),(s*.085,.50,.245),(s*.05,.55,.26)],.0095,B,'c1',n=10)
def slick(G,front):
    """supermoto wheel: wide 17 inch rim, cut slick and a big disc"""
    R=.336; tw=.060 if front else .078; rr=.232
    prof=[(rr+.004,-tw*.80),(rr+.035,-tw*.98),(rr+.062,-tw),(R-.036,-tw*.93),(R-.012,-tw*.62),(R-.002,-tw*.30),(R,0),(R-.002,tw*.30),(R-.012,tw*.62),(R-.036,tw*.93),(rr+.062,tw),(rr+.035,tw*.98),(rr+.004,tw*.80)]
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
    for i in range(6): a=i/6*6.2832; b=a+.35; sweep([(dx,math.cos(a)*.03,math.sin(a)*.03),(dx,math.cos(b)*(dr-.030),math.sin(b)*(dr-.030))],(.003,.007,4),G,'gold',n=6,per=1)
    if not front:
        T=42; o=[]
        for i in range(T*4): a=i/(T*4)*6.2832; r=.1035+(.0045 if i%4 in(1,2) else -.0035); o.append((math.cos(a)*r,math.sin(a)*r))
        plate([o,circ(.036,24)],.006,G,'gold',at(.062,0,0),bevel=0)
def wheel(G,front):
    R=.34; tw,tr=(.041,.0385) if front else (.058,.0485); rr=R-2*tr-.002
    prof=[(rr+.004,-tw*.62),(rr+tr*.55,-tw*.98),(rr+tr*1.15,-tw*1.0),(R-.024,-tw*.78),(R-.014,-tw*.4),(R-.012,0),(R-.014,tw*.4),(R-.024,tw*.78),(rr+tr*1.15,tw),(rr+tr*.55,tw*.98),(rr+.004,tw*.62)]
    lathe(prof,G,'tyre',n=56,sub=0,angle=60)
    vs=[];fs=[]
    def knob(a,x,w,l,h,tilt):
        b=len(vs); ro=R-.016-abs(x)**2*(3.6 if front else 2.6); up=V((math.sin(tilt),math.cos(tilt),0)); sd=V((math.cos(tilt),-math.sin(tilt),0)); M=Matrix.Rotation(a,3,'X')
        for k,(hh,sc) in enumerate(((-.006,1.12),(h,.9))):
            for sx in(-1,1):
                for sz in(-1,1): p=V((x,ro,0))+up*hh+sd*(sx*w/2*sc)+V((0,0,sz*l/2*sc)); vs.append(M@p)
        fs.extend([(b,b+1,b+5,b+4),(b+2,b+6,b+7,b+3),(b,b+4,b+6,b+2),(b+1,b+3,b+7,b+5),(b+4,b+5,b+7,b+6)])
    n=42 if front else 36
    for i in range(n):
        a=i/n*6.2832; h=.0145 if front else .017
        if i%2: knob(a,0,.030 if front else .036,.017,h,0); knob(a,tw*.74,.020,.018,h,.55); knob(a,-tw*.74,.020,.018,h,-.55)
        else: knob(a,tw*.40,.022,.017,h,.18); knob(a,-tw*.40,.022,.017,h,-.18)
        if Q: knob(a+.5/n*6.2832,tw*1.0,.013,.018,.010,1.0); knob(a+.5/n*6.2832,-tw*1.0,.013,.018,.010,-1.0)
    mk(vs,fs,G,'tyre',angle=20)
    w=.026 if front else .034
    lathe([(rr+.013,-w),(rr+.013,-w+.005),(rr-.001,-w+.009),(rr-.012,-w*.34),(rr-.013,0),(rr-.012,w*.34),(rr-.001,w-.009),(rr+.013,w-.005),(rr+.013,w),(rr-.007,w-.003),(rr-.02,w*.36),(rr-.021,0),(rr-.02,-w*.36),(rr-.007,-w+.003)],G,'rim',n=64,closed=True,angle=40)
    hw=.05 if front else .058; hr=.026 if front else .034
    lathe([(0,-hw-.012),(.017,-hw-.012),(.019,-hw-.002),(hr+.014,-hw+.002),(hr+.014,-hw+.008),(hr-.004,-hw+.016),(hr-.010,0),(hr-.004,hw-.016),(hr+.014,hw-.008),(hr+.014,hw-.002),(.019,hw+.002),(.017,hw+.012),(0,hw+.012)],G,'rim',n=28,angle=30)
    for i in range(36 if Q else 18):
        k=36 if Q else 18; a=i/k*6.2832; s=1 if i%2 else -1; b=a+(.55 if i%4<2 else -.55); p0=V((s*(hw-.006),math.cos(b)*(hr+.010),math.sin(b)*(hr+.010))); p1=V((s*.006,math.cos(a)*(rr-.016),math.sin(a)*(rr-.016))); cyl(p0,p1,.0016,G,'steel',n=5); cyl(p1.lerp(p0,.06),p1,.0031,G,'alu',n=5)
    # wave disc on a drilled carrier
    dr=.128 if front else .112; dx=.072 if front else -.078; N=72 if Q else 36
    outer=[(math.cos(i/N*6.2832)*(dr+.004*math.sin(i/N*6.2832*9)),math.sin(i/N*6.2832)*(dr+.004*math.sin(i/N*6.2832*9))) for i in range(N)]; loops=[outer]
    inner=[(math.cos(i/N*6.2832)*(dr-.030+.003*math.sin(i/N*6.2832*9)),math.sin(i/N*6.2832)*(dr-.030+.003*math.sin(i/N*6.2832*9))) for i in range(N)]; loops.append(inner)
    if Q: loops+=[circ(.0042,8,(math.cos(i/18*6.2832+j*.09)*(dr-.009-j*.0105),math.sin(i/18*6.2832+j*.09)*(dr-.009-j*.0105))) for i in range(18) for j in range(2)]
    plate(loops,.0035,G,'steel',at(dx,0,0),bevel=0)
    for i in range(6): a=i/6*6.2832; b=a+.35; sweep([(dx,math.cos(a)*.03,math.sin(a)*.03),(dx,math.cos(b)*(dr-.026),math.sin(b)*(dr-.026))],(.003,.007,4),G,'rim',n=6,per=1)
    if not front:
        T=48; o=[]
        for i in range(T*4): a=i/(T*4)*6.2832; r=.1035+(.0045 if i%4 in(1,2) else -.0035); o.append((math.cos(a)*r,math.sin(a)*r))
        plate([o,circ(.036,24)]+([circ(.019,14,(math.cos(i/6*6.2832)*.066,math.sin(i/6*6.2832)*.066)) for i in range(6)] if Q else []),.006,G,'gold',at(.062,0,0),bevel=0)
def build_bike(q,colname):
    global Q; Q=q; globals()['Q']=q
    col=bpy.data.collections.new(colname); bpy.context.scene.collection.children.link(col)
    bodywork(); chassis(); engine('body4',False); engine('body2',True); steering(); lower(); swing(); wheel('wf',True); wheel('wr',False); emotor(); slick('wfS',True); slick('wrS',False); return join_all(col,groups())
