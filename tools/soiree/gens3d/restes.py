# Ce que l'on trouve : morceaux de corps, plaies, objets. python restes.py NOM,… TAILLE SPP
import sys,time,os,math; from pieces import *; from suspects import Q
import corps as C, pose, base
from mathutils import Matrix
S.lampe=__import__('pieces')._l
B=dict; V0=B(genre=1,age=.5,peau={'caucasian':1},muscle=.45,poids=.45,teint='#c7a08c',rouge=.2,levres='#6a4a4c',iris='#6a7c80',cheveux='#4a4038',long=.35,volume=.05,barbe=.8,barbe_l=.03,cernes=1.,cire=.25,habit={'col':'#3b3a36','maille':'toile'},graine=71)
def chair(k=1.):
    m=N('chair'); p=m.p; c=m.n('ShaderNodeTexCoord'); w=m.n('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=7*k; w.inputs['Detail'].default_value=7; w.inputs['Distortion'].default_value=1.2; m.l(c.outputs['Object'],w.inputs['Vector']); r=m.n('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.34; e[0].color=(.018,.001,.001,1); e[1].position=.72; e[1].color=(.55,.20,.15,1); q=e.new(.54); q.color=(.20,.012,.010,1); m.l(w.outputs[0],r.inputs[0]); m.l(r.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.13; p.inputs['Coat Weight'].default_value=1.; p.inputs['Subsurface Weight'].default_value=.35; p.inputs['Subsurface Scale'].default_value=.08
    b=m.n('ShaderNodeBump'); b.inputs['Strength'].default_value=.8; b.inputs['Distance'].default_value=.05; m.l(w.outputs[0],b.inputs['Height']); m.l(b.outputs[0],p.inputs['Normal']); return m.m
def os_(): return uni('#d9cba6',.35,bruit=.3,ech=6.)
def graisse(): return uni('#c79a58',.25,bruit=.35,ech=9.,relief=.5)
def poids_(l):
    if pose._p is None: pose._p=pose.poids()
    n,W=pose._p; k=[i for i,x in enumerate(n) if any(x.startswith(a) for a in l) and not x.endswith('.R')]; return W[:,k].sum(1)
def boucles(F):
    e={}
    for f in F:
        q=[int(i) for i in f if i>=0]
        for a,b in zip(q,q[1:]+q[:1]): e[(a,b)]=1
    nx={a:b for a,b in e if (b,a) not in e}; out=[]
    while nx:
        a=next(iter(nx)); l=[a]; b=nx.pop(a)
        while b!=a and b in nx: l.append(b); b=nx.pop(b)
        out.append(l)
    return sorted(out,key=len,reverse=True)
def morceau(c,os,seuil=.5,osn=((0,0),),osr=.2,longs=.35,rag=.10,sub=2,net=.6,brut=.05):
    """Une partie du corps, coupée net : la peau, puis la graisse, la chair et l'os."""
    v=C.forme(c); w=np.append(poids_(os),1.); D=C.D; gr=(D['g']==0)&(w[D['f']].min(1)>seuil); V,Fa,ft,u=C.extrait(v,gr); b=boucles(Fa)[0]; P=V[b]; ce=P.mean(0); q=np.linalg.svd(P-ce)[2]; n=q[2]; n=n if np.dot(n,V.mean(0)-ce)<0 else -n; V[b]=P=P-n[None]*((P-ce)@n)[:,None]*net; L=[C.objet('bout',V,Fa,D['vt'],ft,C.peau(c,v),sub=sub)]; k=len(b); ro=np.random.default_rng(3); R_=np.linalg.norm(P-ce,axis=1).mean()
    A=[]; ks=(1.,.93,.9,.7,.45,.2)
    for j,t in enumerate(ks): z=ro.normal(0,brut*R_,k) if j else np.zeros(k); A.append(ce+(P-ce)*t+n*(z+(.0,.03,-.02,.03,.05,.05)[j]*R_)[:,None])
    W_=np.concatenate(A+[ce[None]+n*.05*R_]); f1=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(2) for i in range(k)]; f2=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(2,5) for i in range(k)]+[(5*k+i,5*k+(i+1)%k,6*k) for i in range(k)]
    L.append(mesh('gras',W_,f1,graisse(),lisse=True)); L.append(mesh('chair',W_,f2,chair(),lisse=True,sub=1)); a,b_=q[0],q[1]
    for x,y in osn:
        o=ce+(a*x+b_*y)*R_; L.append(cyl(o-n*.1,o+n*longs*R_,osr*R_,os_(),osr*R_*.96)); L.append(cyl(o+n*(longs*R_-.002),o+n*(longs*R_+.004),osr*R_*.55,uni('#3a0a06',.2)))
    m=chair(2.)
    for i in range(int(12*rag*10)):
        s=ce+(P[ro.integers(k)]-ce)*ro.uniform(.55,.98); d=n*ro.uniform(.2,.7)+ro.normal(0,.35,3); p=s
        for j in range(3): p2=p+d*R_*.16; L.append(cyl(p,p2,.045*R_*(1-j*.28),m,.045*R_*(1-(j+1)*.28),n=6)); p=p2; d=d+ro.normal(0,.3,3)+np.array([0,0,-.25])
    return L,v,ce,n,R_
def range_(L,ex,ey,ez,o,x=0.,y=0.,z=0.,k=1.):
    """Repose un morceau dans le repère du dessin : ex à droite, ey en haut, ez vers l'œil."""
    e=bpy.data.objects.new('r',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    for q in bpy.data.objects:
        if q in L: q.parent=e
    M=np.eye(4); M[:3,:3]=np.stack([ex,ey,ez]); M[:3,3]=-M[:3,:3]@np.array(o); e.matrix_world=Matrix.Translation((x,y,z))@Matrix.Scale(k,4)@Matrix(M.tolist()); return e
u_=lambda a: np.asarray(a,float)/np.linalg.norm(a)
def repere(c):
    X=C.Zup(C.forme({**c,'pose':None})); g=lambda n: X[C.groupe(n)].mean(0); h=g('joint-l-hand'); d=u_(g('joint-l-finger-3-1')-h); a=g('joint-l-finger-5-1')-g('joint-l-finger-2-1'); a=u_(a-d*np.dot(a,d)); return d,a,np.cross(a,d),h,g
POING=lambda a,ouv=(0,0,0,0),p=52: {**{f'finger{f}-{s}.L':(ang*(1-ouv[f-2]),*a) for f in (2,3,4,5) for s,ang in ((1,72),(2,92),(3,56))}}
def table(col='bois',r=9.,t=.06):
    m={'bois':bois('#3a2416','#170c06',(.12,1.4,1),.35),'inox':uni('#6f757a',.32,.8,bruit=.3,ech=.8),'noir':uni('#0c0c0e',.35,bruit=.4)}[col]; boite((-r*2,-r*2,-1),(r*2,r*2,0),m,0)
def vue(s=3.,inc=20,haut=16,torche=(1,.93,.82),e=2600,fond=.35,z=0.,y=0.,w=None,h=None):
    a=math.radians(inc); p=(0,y-haut*math.sin(a),z+haut*math.cos(a)); S.fond((.02,.024,.034),fond); _l=S.lampe; _l('SPOT',(-haut*.22,y-haut*.30,haut*1.05),(0,y,z),e*(haut/16)**2*4,torche,.35,math.radians(46)); _l('AREA',(haut*.5,y+haut*.4,haut*.5),(0,y,z),e*.10*(haut/16)**2,(.45,.6,1),haut*.3)
    S.camera(p,(0,y,z),36*haut/s,w=w or T,h=h or T)
def flaques(l,g=1): [flaque(x,y,r,.012+i*.004,g+i) for i,(x,y,r) in enumerate(l)]
def meche(P,col,n=260,l=2.2,g=1):
    ro=np.random.default_rng(g); K=12; A=np.zeros((n,K,3)); 
    for i in range(n):
        p=np.array(P)+ro.normal(0,.10,3)*np.array([1.6,.6,.5]); d=np.array([ro.normal(0,.22),1.,ro.normal(.25,.18)]); 
        for j in range(K): A[i,j]=p; d=d+np.array([ro.normal(0,.10)+.05*math.sin(j*.8+i*.02),-.05,-.085]); d/=np.linalg.norm(d); p=p+d*l/K; p[2]=max(p[2],.03)
    C.meches('meche',A,.0085,C.poil(col)); boule(P,.22,chair(3.),(1.5,.7,.5),bosse=.1)
CH=dict(noir='#0c0908',clair='#b98a45',gris='#b9b5ae')
def main_poing(ouv,cheveu=None,**k):
    d,a,p,h,g=repere(V0); c={**V0,'pose':{**POING(a,ouv)},'ensang':.42,'sang_ech':2.2,'ongles':'#6a5a5a','mouille':.3}; L,v,ce,n,R_=morceau(c,('finger','metacarpal','wrist','lowerarm02'),osn=((-.38,0),(.36,.05)),osr=.17); range_(L,-a,d,p,h+d*.55+p*(-.15),0,0,.42,1.75); return
def fait(q):
    S.vide(); a=q.split('-'); alu=lambda: uni('#8d9296',.28,.9,bruit=.25,ech=1.5)
    if a[0]=='main':
        k=int(a[1]); ouv=[.0]*4
        for i in range(k): ouv[i]=.86-.08*i
        main_poing(ouv); table('bois'); flaques([(0,-1.6,1.7),(1.4,.6,.5)],4); 
        if len(a)>2: meche((.05,.1,.95),CH[a[2]],l=2.4)
        vue(6.2,16,16,y=.2)
    if a[0]=='oeil':
        c={**V0,'expr':{'eye-left-opened-up':1.2,'eye-right-opened-up':1.2},'pupille':.66,'sang':1.6,'ensang':.36,'sang_ech':1.9,'mouille':.7,'cernes':1.2}; h=C.humain(c); X=h['X']; o=X[C.groupe('joint-l-eye')].mean(0); S.fond((.02,.024,.034),.4); S.lampe('SPOT',(o[0]+.9,o[1]-4,o[2]+1.),tuple(o),620,(1,.93,.82),.1,.8); S.lampe('AREA',(o[0]-3,o[1]-1,o[2]+1),tuple(o),26,(.45,.6,1),1.); S.camera((o[0]+.15,o[1]-4.2,o[2]+.02),(o[0]+.02,o[1],o[2]-.03),36*4.2/.62,w=T,h=T)
    if a[0]=='bouche':
        ex={'0':{'mouth-retraction':1.1,'mouth-upward-retraction':1.2,'mouth-depression':.9,'mouth-open':.12,'mouth-elevation':.3},'1':{'mouth-open':1.,'mouth-retraction':.5,'mouth-upward-retraction':.7,'mouth-depression':.8}}[a[1]]
        c={**V0,'expr':ex,'ensang':.4,'sang_ech':1.8,'mouille':.7,'dents_sale':1.,'dents':'#c9b98e','gencive':'#6a2024'}; h=C.humain(c); b=h['bouche']; q_=(0,b[1]-.2,b[2]-(.0 if a[1]=='0' else .13)); S.fond((.02,.024,.034),.4); S.lampe('SPOT',(.8,q_[1]-3.8,q_[2]+.7),q_,560,(1,.93,.82),.1,.9); S.camera((0,q_[1]-4,q_[2]-.03),q_,36*4/1.02,w=T,h=T)
    if a[0]=='ongles':
        d,ax,p,h,g=repere(V0); c={**V0,'pose':POING(ax,(.8,.86,.84,.78)),'ongles':'#4a2a22','sale':.5,'ensang':.44,'sang_ech':2.4,'mouille':.35}; L,v,ce,n,R_=morceau(c,('finger','metacarpal','wrist','lowerarm02'),osn=((-.38,0),(.36,.05)),osr=.17); range_(L,ax,d,-p,h+d*1.15,0,0,.62,2.2); table('inox'); flaques([(0,-1.2,1.5),(-1.5,.9,.4)],6); vue(4.6,14,16,y=.4,e=1900)
    if a[0]=='pied':
        c={**V0,'ensang':.34,'sang_ech':1.4,'sale':.5,'teint':'#c9a896'}; L,v,ce,n,R_=morceau(c,('foot','toe','lowerleg02'),osn=((0,0),(.42,.1)),osr=.2,longs=.45); X=C.Zup(v); g=lambda n_: X[C.groupe(n_)].mean(0); an,to=g('joint-l-ankle'),g('joint-l-foot-1'); ez=np.array([0,0,-1.]); ey=to-an; ey=u_(ey-ez*np.dot(ey,ez)); ex=np.cross(ey,ez); e=range_(L,ex,ey,ez,(an+to)/2+np.array([0,0,-.4]),0,0,1.1,1.55); table('inox'); flaques([(-.4,-2.2,1.8),(1.6,1,.4)],3); vue(6.6,12,16,y=.1,e=2300)
    if a[0]=='plaie':
        d,ax,p,h,g=repere(V0)
        if a[1]=='tranche':
            c={**V0,'ensang':.3,'sang_ech':1.4,'mouille':.3}; L,v,ce,n,R_=morceau(c,('upperarm02','lowerarm','finger','metacarpal','wrist'),osn=((0,0),),osr=.24,longs=.06,rag=.02,brut=.03,net=1.); d2=u_(-n); ex=u_(np.cross(d2,(0,1.,.2))); range_(L,ex,np.cross(-d2,ex)*-1,-d2,ce,0,0,2.2,3.4); table('inox'); flaques([(0,-1,3.)],3); vue(5.4,20,16,z=2.2,e=2100)
        if a[1]=='perce':
            c={**V0,'ensang':.22,'sang_ech':1.2,'mouille':.3,'teint':'#c4a898'}; L,v,ce,n,R_=morceau(c,('lowerarm','finger','metacarpal','wrist','upperarm02'),osn=((0,0),),osr=.2); e=g('joint-l-elbow'); ey=u_(h-e); ex=u_(np.cross(ey,p)); ez=np.cross(ex,ey); o=(e+h)/2
            hits=[]; dg=bpy.context.evaluated_depsgraph_get(); ob=L[0]; ro=np.random.default_rng(5)
            for i in range(9):
                s=o+ey*ro.uniform(-1.1,1.0)+ex*ro.uniform(-.28,.28)+ez*2; ok,loc,no,_=ob.evaluated_get(dg).ray_cast(Vector(s),Vector(-ez))
                if ok and all((loc-q2).length>.2 for q2,_ in hits): hits.append((loc,no))
            for loc,no in hits: L.append(cyl(loc-no*.03,loc+no*.006,.062,uni('#050001',.3),n=24)); bpy.ops.mesh.primitive_torus_add(major_radius=.072,minor_radius=.02,location=loc); t=bpy.context.object; t.rotation_euler=Vector(no).to_track_quat('Z','Y').to_euler(); t.data.materials.append(chair(4.)); L.append(t); q2=Vector(loc); [L.append(boule(tuple(q2+Vector(-ey*.045*j)+Vector(ex*ro.normal(0,.012))+Vector(no)*.004),.028*(1-j*.04),SANG(),(1,1,1),sub=1)) for j in range(int(ro.integers(4,14)))]
            range_(L,ex,ey,ez,o,0,0,1.1,1.9); table('inox'); flaques([(0,-1.6,1.6),(1.2,1.2,.5)],9); vue(5.6,12,16,e=2100)
        if a[1]=='ecrase':
            t=u_(ax+p*.6); ps={'finger2-1.L':(70,*p),'finger2-2.L':(-95,*ax),'finger3-1.L':(-70,*ax),'finger3-2.L':(60,*p),'finger4-1.L':(-55,*p),'finger4-2.L':(100,*t),'finger5-1.L':(-85,*p),'finger5-2.L':(-60,*ax),'finger1-2.L':(-80,*p),'metacarpal2.L':(16,*d)}
            c={**V0,'pose':ps,'ensang':.56,'sang_ech':1.7,'teint':'#8f6a72','ongles':'#2a1418','mouille':.5}; L,v,ce,n,R_=morceau(c,('finger','metacarpal','wrist','lowerarm02'),osn=((-.38,0),(.36,.05)),osr=.17); f=lambda q1,q2,r:L.append(cyl(q1,q2,r,os_(),r*.4,n=9)); k=h+d*.8-p*.12; ro=np.random.default_rng(2)
            for i in range(7): s=k+ax*ro.uniform(-.34,.34)+d*ro.uniform(-.25,.35); f(s,s-p*.28+d*ro.normal(0,.2)+ax*ro.normal(0,.2),.045); L.append(boule(tuple(s-p*.02),.12,chair(3.),(1.2,1,.7),bosse=.08))
            range_(L,ax,d,-p,h+d*.75,0,0,.6,2.2); table('inox'); flaques([(0,0,2.),(-1.5,1.4,.5),(1.8,-.8,.6)],12); vue(6.,14,16,e=2300)
    if a[0]=='tripes':
        ro=np.random.default_rng(4); m=uni('#a5544c',.12,bruit=.5,ech=3.,relief=.3); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1.; m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.4; boite((-9,-9,-1),(9,9,0),chair(.6),0)
        for c_ in range(9):
            cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.40+.08*(c_%3); cu.bevel_resolution=6; sp=cu.splines.new('NURBS'); K_=26; sp.points.add(K_-1); x,y=ro.uniform(-2.6,2.6),ro.uniform(-2.6,2.6); t=ro.uniform(0,6.28)
            for i in range(K_): t+=ro.normal(.0,.55)+.35*math.sin(i*.9+c_); x=np.clip(x+.62*math.cos(t),-3.2,3.2); y=np.clip(y+.62*math.sin(t),-3.2,3.2); sp.points[i].co=(x,y,.35+.34*(c_%4)+.16*math.sin(i),1); sp.points[i].radius=1+.16*math.sin(i*1.9+c_)
            sp.order_u=4; sp.use_endpoint_u=True; o=bpy.data.objects.new('t',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
        [boule((ro.uniform(-3,3),ro.uniform(-3,3),1.5),ro.uniform(.5,.9),uni(c3,.12,bruit=.4,relief=.3),(1.4,1,.5),bosse=.25) for c3 in ('#4a0f10','#5a1614','#c79a58','#3a0a0e')]; vue(6.4,8,16,e=1900,z=.8)
    # --- ce qu'on aperçoit d'abord, détouré ---
    if a[0]=='r':
        n=a[1]; S.fond((.05,.055,.07),.6); al=True; s=5.
        if n=='main': main_poing((0,0,0,0)); s=6.4
        if n=='bras': d,ax,p,h,g=repere(V0); c={**V0,'pose':POING(ax,(.6,.5,.4,.5)),'ensang':.44,'sang_ech':1.4}; L,v,ce,nn,R_=morceau(c,('lowerarm','finger','metacarpal','wrist'),osn=((0,0),),osr=.24,longs=.6); e=g('joint-l-elbow'); ey=u_(h-e); ex=u_(np.cross(ey,p)); range_(L,ex,ey,np.cross(ex,ey),(e+h)/2+ey*.4,0,0,.8,1.35); s=6.4
        if n=='pied': c={**V0,'ensang':.4,'sang_ech':1.4,'sale':.4}; L,v,ce,nn,R_=morceau(c,('foot','toe','lowerleg02'),osn=((0,0),(.42,.1)),osr=.2,longs=.5); X=C.Zup(v); an=X[C.groupe('joint-l-ankle')].mean(0); range_(L,np.array([0,-1.,0]),np.array([0,0,1.]),np.array([-1.,0,0]),an+np.array([0,-.8,.3]),0,0,1.,1.5); s=7.8
        if n=='tete':
            c={**V0,'expr':{'mouth-open':.45,'eye-left-closure':.35},'ensang':.4,'sang_ech':1.3,'mouille':.4,'pupille':.6,'regard':(.35,.12),'habit':None,'oeil_l':{'regard':(.1,-.3)}}
            _h=C.habits; C.habits=lambda *k:None; h=C.humain(c); C.habits=_h; v=C.forme(c); bpy.data.objects.remove(next(o for o in bpy.data.objects if o.name.startswith('corps'))); L,v,ce,nn,R_=morceau(c,('head','neck03','neck02','jaw','oris','levator','orbicularis','temporalis','risorius','special','oculi','tongue','eye'),osn=((0,-.25),),osr=.22,longs=.5,rag=.16)
            L=[o for o in bpy.data.objects if o.type!='LIGHT' and o.parent is None]; o=h['oeil']; t=math.radians(64); ex=np.array([math.cos(t),0,math.sin(t)]); ey=np.array([-math.sin(t),0,math.cos(t)]); range_(L,ex,ey,np.array([0,-1.,0]),np.array([0,o[1]+.9,o[2]-.25]),0,0,1.1,1.55); s=5.6
        if n=='chaussure':
            m=uni('#1d1510',.22,bruit=.4,relief=.2); K_=28; V=[]; P=[(0,.55,2.0,1.0),(.5,.74,2.5,1.25),(1.2,.76,2.55,1.28),(1.9,.72,2.0,1.0),(2.7,.70,1.35,.68),(3.6,.80,1.05,.53),(4.5,.78,.85,.43),(5.1,.56,.6,.3),(5.35,.2,.35,.2)]
            for x,w,hh,zc in P:
                for i in range(K_): q_=2*math.pi*i/K_; z_=zc+hh/2*math.sin(q_); V.append((x-2.6,w*math.cos(q_)*(1 if z_<zc else .8),max(.0,z_)+.28))
            n_=len(P); mesh('ch',V,[(j_*K_+i,j_*K_+(i+1)%K_,(j_+1)*K_+(i+1)%K_,(j_+1)*K_+i) for j_ in range(n_-1) for i in range(K_)]+[tuple(range(K_)),tuple((n_-1)*K_+i for i in range(K_))],m,lisse=True,sub=2)
            se=uni('#0a0806',.5); boite((-2.75,-.72,-.05),(-1.2,.72,.36),se,.12); boite((-1.3,-.7,.14),(2.7,.8,.36),se,.12); boule((-1.75,0,2.72),.62,uni('#b01210',.06),(1.25,.9,.16)); [cyl((-.3+i*.5,-.45,2.12-i*.24),(-.3+i*.5,.45,2.12-i*.24),.055,uni('#b9b09a',.8)) for i in range(4)]; [cyl((-1.5+i*.35,-.74,2.4),(-1.45+i*.36,-.80,1.9-R.random()*1.2),.07,SANG(),.05) for i in range(4)]; flaque(-1.8,-.9,.9,.0,4); vue(6.6,58,16,e=2300,fond=.7,z=1.1); S.rend(f'crime/{q}.png',SPP,True); return
        if n=='sac':
            o=boule((0,0,1.3),1.9,uni('#0c0c0e',.18,bruit=.3,relief=.7,ech=2.4),(1.1,1.15,.75),bosse=1.1,sub=5); cyl((0,1.6,1.7),(0,2.5,2.),.4,uni('#0c0c0e',.2,relief=.5),.75); flaque(0,-1.5,1.,.02,5); s=7.8
        if n=='magneto':
            m=uni('#24262a',.4,.3,bruit=.2); boite((-2.1,-1.5,0),(2.1,1.5,.8),m,.2); boite((-1.5,-.2,.78),(1.5,1.15,.84),uni('#0a0a0c',.1),.1); [ (cyl((x,.5,.84),(x,.5,.9),.38,uni('#d8d2c2',.4)),cyl((x,.5,.9),(x,.5,.94),.14,uni('#17181a',.4))) for x in (-.7,.7)]; [boite((-1.6+i*.68,-1.25,.78),(-1.05+i*.68,-.7,.95),uni('#8a1a14' if i==0 else '#b9b4a6',.4),.06) for i in range(5)]; flaque(1.2,-.6,.5,.97,3); s=5.4
        vue(s,18,16,e=2300,fond=.6,z=.5); S.rend(f'crime/{q}.png',SPP,True); return
    if a[0]=='b':
        n=a[1]; s=2.2
        if n=='eclat': o=mesh('ec',[(-.5,.9,0),(.42,.6,.03),(.02,-1.05,.02),(-.5,.9,.09),(.42,.6,.12),(.02,-1.05,.08)],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],verre('#cfe6e2',.03)); flaque(0,-.7,.2,.14,2); s=2.6
        if n=='gant': m=uni('#0d0b0b',.28,bruit=.3,relief=.4,ech=3.); o=cyl((0,-1.05,0),(0,.75,.05),.34,m,.30,30); boule((0,.78,.05),.30,m); [cyl((-.3+i*.1,-1.0,.0),(-.33+i*.11,-1.25-R.random()*.2,.02),.05,m,.01,n=5) for i in range(7)]; cyl((0,-1.06,0),(0,-1.0,0),.28,chair(3.)); s=3.
        if n=='parquet': o=boite((-.10,-1.,-.05),(.12,1.,.06),bois('#8a5a34','#4a2a14',(1,.1,1),.6),.02); o.rotation_euler=(0,.2,.06); s=2.4
        if n=='carrelage': mesh('ec',[(-.6,.4,0),(.5,.7,0),(.6,-.3,0),(-.1,-.8,0),(-.6,.4,.16),(.5,.7,.16),(.6,-.3,.16),(-.1,-.8,.16)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],uni('#d6d8cc',.15,bruit=.2),bev=.02); s=2.2
        if n=='pierre': boule((0,0,0),.6,uni('#6d675c',.9,bruit=.5,relief=.6,ech=3.),(1.1,.85,.7),bosse=.4); s=2.
        vue(s,14,16,e=2300,fond=.7); S.rend(f'crime/{q}.png',SPP,True); return
    S.rend(f'crime/{q}.png',SPP,False)
if __name__=='__main__':
    T,SPP=int(sys.argv[2]),int(sys.argv[3])
    for q in sys.argv[1].split(','):
        t=time.time()
        try: fait(q); print('FAIT',q,round(time.time()-t,1),flush=True)
        except Exception as ex: import traceback; traceback.print_exc(); print('RATE',q,ex,flush=True)
