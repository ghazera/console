# L'entrée de la maison : python entree.py VUE LARGEUR SPP   (clair, noir, ouvert, fenetre, fenetre-lui, matin, matin-table, escalier)
import sys; from decor import *
quoi=sys.argv[1]; W=int(sys.argv[2]); SPP=int(sys.argv[3]); t=time.time(); S.vide(); BI='../bl/bin'
par=bois('#7a5636','#3a2413',(.12,1.2,1),.42); boiserie=bois('#6a6250','#4a4436',(1,1,.08),.55); porte=bois('#5d3a24','#2c180d',(1,1,.07),.45); sombre=bois('#3a2417','#1a0e08',(1,1,.08),.4)
laiton=uni('#b08a45',.32,1.,bruit=.35,ech=4); fer=uni('#26272a',.5,.8,bruit=.4); noir=uni('#0a0908',.8); lum=lambda f,c='#ffb870': uni('#fff0d8',.4,emis=c,force=f)
def piece(papier='papier',X=21,Y0=-46,H=27,porte_y=0):
    for i in range(int((X*2)/2.2)+1): boite((-X+i*2.2,Y0,-.5),(-X+i*2.2+2.14,porte_y+.2,0),par,.05)
    m=image(papier,(1,1),.85,.12)
    boite((-X-1,Y0,0),(-X,porte_y+1,H),m,0,uv=9.); boite((X,Y0,0),(X+1,porte_y+1,H),m,0,uv=9.)
    boite((-X-1,Y0,H),(X+1,porte_y+1,H+1),image('platre',(1,1),.95),0,uv=24.)
    for s in (-1,1): boite((s*X,Y0,0),(s*(X-.35),porte_y,9),boiserie,.05); boite((s*X,Y0,9),(s*(X-.6),porte_y,9.6),boiserie,.1); boite((s*X,Y0,0),(s*(X-.6),porte_y,1.4),boiserie,.1); boite((s*X,Y0,H-1.2),(s*(X-.6),porte_y,H),boiserie,.2)
    return m
def mur_porte(m,ouv=0.,px=-1.5,X=21,H=27):
    lx,rx,hz=px-5,px+5,21.5
    boite((-X,0,0),(lx,1.4,H),m,0,uv=9.); boite((rx,0,0),(X,1.4,H),m,0,uv=9.); boite((lx,0,hz),(rx,1.4,H),m,0,uv=9.)
    for a,b in ((-X,lx-1.3),(rx+1.3,X)): boite((a,0,0),(b,-.35,9),boiserie,.05); boite((a,0,9),(b,-.6,9.6),boiserie,.1); boite((a,0,0),(b,-.6,1.4),boiserie,.1)
    boite((-X,0,H-1.2),(X,-.6,H),boiserie,.2)
    for x in (lx-1.3,rx): boite((x,-.7,0),(x+1.3,1.4,hz+1.3),boiserie,.15)
    boite((lx-1.6,-.9,hz),(rx+1.6,1.4,hz+1.6),boiserie,.2)
    P=[]; q=lambda a,b,mat,bev=.12: P.append(boite(a,b,mat,bev))
    q((lx+.1,.1,.35),(rx-.1,.7,hz-.1),porte,.08)
    for a,b in ((lx+.1,lx+1.7),(rx-1.7,rx-.1),(px-.6,px+.6)): q((a,-.25,.35),(b,.2,hz-.1),porte,.1)
    for a,b in ((.35,2.6),(8.6,10.4),(15.4,16.8),(hz-1.8,hz-.1)): q((lx+.12,-.28,a),(rx-.12,.2,b),porte,.1)
    P.append(cyl((px,-.2,15.9),(px,-.55,15.9),.42,laiton)); P.append(cyl((px,-.5,15.9),(px,-.62,15.9),.26,noir))
    P.append(cyl((rx-1,-.2,9.6),(rx-1,-1.5,9.6),.28,laiton)); P.append(boule((rx-1,-1.7,9.6),.62,laiton)); P.append(boite((rx-1.5,-.5,7.4),(rx-.5,-.2,11),laiton,.15)); P.append(boite((rx-1.7,-.8,12.6),(rx-.2,-.2,13.8),laiton,.1))
    q((px-1.7,-.42,9.1),(px+1.7,-.2,9.9),laiton)
    for z in (3,11,18.6): P.append(cyl((lx+.05,-.35,z-.7),(lx+.05,-.35,z+.7),.2,laiton))
    for k in range(9): boule((rx-.9+k*.32,-.7-.12*math.sin(k*.4),17.2-.55*math.sin(k/8*math.pi)),.17,laiton,(1.4,.6,.8),sub=1)
    boite((rx+.2,-.95,16.9),(rx+.9,-.6,17.6),laiton,.1)
    if ouv:
        e=bpy.data.objects.new('pivot',None); bpy.context.scene.collection.objects.link(e); e.location=(lx,.4,0); bpy.context.view_layer.update()
        for o in P: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
        e.rotation_euler=(0,0,-ouv)
def tapis():
    m=image('tapis',(1,1),1.,.3); d=mesh('t',[(-6.5,-46,.06),(3.5,-46,.06),(3.5,-3,.06),(-6.5,-3,.06)],[(0,1,2,3)],m,[(0,0),(1,0),(1,1),(0,1)]); boite((-6.5,-46,0),(3.5,-3,.05),uni('#3a1214',1.),.02)
def console(allume):
    boite((9.5,-5.2,7.6),(20.4,-.7,8.2),sombre,.12); boite((9.9,-4.8,6),(20,-.9,7.6),sombre,.08)
    for x in (10.2,19.6):
        for y in (-4.6,-1.3): boite((x-.32,y-.32,0),(x+.32,y+.32,7),sombre,.1)
    for x in (12.4,17.4): boule((x,-4.9,6.8),.26,laiton)
    # La radio.
    boite((10.4,-4.1,8.2),(15.4,-1.3,11.6),bois('#8a5a30','#4a2a14',(.1,1,1),.3),.4); boite((10.8,-4.2,8.7),(13.4,-4.05,11.2),uni('#8c7a54',1.,bruit=.4,ech=14,relief=.8),.05); boite((13.7,-4.2,10.),(15.1,-4.05,11.1),lum(5 if allume else 7,'#ffb040'),.05); boite((14.3,-4.3,10.1),(14.38,-4.2,11.),uni('#b01810',.5),.0)
    for x in (13.9,14.9): cyl((x,-4.1,9.2),(x,-4.45,9.2),.32,uni('#e0d4b8',.4))
    cyl((15.1,-2.6,11.6),(16.6,-2.2,17.6),.05,fer)
    # Le téléphone.
    boite((16.7,-3.7,8.2),(19.7,-1.6,9.4),uni('#121214',.18),.45); cyl((18.2,-3.35,9.3),(18.2,-3.75,9.75),.85,uni('#1c1c1f',.2),.8); boite((16.3,-3,9.7),(20.1,-2.2,10.4),uni('#121214',.16),.35); boule((16.6,-2.6,9.6),.62,uni('#121214',.16)); boule((19.8,-2.6,9.6),.62,uni('#121214',.16))
def lampe_table(x,y,z,f):
    cyl((x,y,z),(x,y,z+.4),1.1,laiton,.9); cyl((x,y,z+.4),(x,y,z+4.6),.26,laiton,.2); a=N('abat'); p=a.p; p.inputs['Base Color'].default_value=(*lin('#d8bf8a'),1); p.inputs['Roughness'].default_value=.9; p.inputs['Emission Color'].default_value=(*lin('#ffb060'),1); p.inputs['Emission Strength'].default_value=f*.09
    V=[]; n=28
    for i in range(n): c=2*math.pi*i/n; V+=[(x+2.4*math.cos(c),y+2.4*math.sin(c),z+4),(x+1.3*math.cos(c),y+1.3*math.sin(c),z+7.2)]
    mesh('abat',V,[(2*i,2*((i+1)%n),2*((i+1)%n)+1,2*i+1) for i in range(n)],a.m,lisse=True)
    if f: S.lampe('POINT',(x,y,z+5.2),(0,0,0),f*60,(1,.62,.32),.5)
def manteaux():
    boite((-20.3,-13,17),(-19.4,-4,18.2),sombre,.1)
    for k,(y,c,L) in enumerate(((-11.4,'#2e3530',11),(-8.4,'#4a3324',12.6),(-5.6,'#1c1e24',10))):
        cyl((-19.6,y,17.4),(-18.2,y,17.9),.14,laiton); o=boite((-19.6,y-1.6,17.6-L),(-17.7,y+1.6,17.6),uni(c,1.,bruit=.4,ech=2,relief=.7),.75); q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=2; tx=bpy.data.textures.new('p','CLOUDS'); tx.noise_scale=1.3; q=o.modifiers.new('d','DISPLACE'); q.texture=tx; q.strength=.5
    for y in (-11.6,-10.4,-7,-6): boite((-20,y-.45,0),(-17.4,y+.45,1.),uni('#1b1613',.35,bruit=.3),.35)
def cadre_(x,y,z,w,h,c='#2b2a26'):
    boite((x-w/2,-.15,z-h/2),(x+w/2,-.5,z+h/2),sombre,.12); boite((x-w/2+.5,-.45,z-h/2+.5),(x+w/2-.5,-.56,z+h/2-.5),uni(c,.25,bruit=.6,ech=.8),.02)
def escalier():
    for k in range(13): boite((13,-30+k*2.1,k*1.75),(21,-27.6+k*2.1,k*1.75+1.75),bois('#5a3c26','#2a190e',(.12,1,1),.5),.1)
def vitre_(noire=True):
    pass
sc=bpy.context.scene
if quoi in ('clair','noir','ouvert'):
    m=piece(); mur_porte(m,1.35 if quoi=='ouvert' else 0.); tapis(); console(quoi=='clair'); manteaux(); cadre_(14.6,-.2,17.6,5.4,4.2); cadre_(-13,-.2,16.5,4.4,6,'#33302a')
    boite((-9.5,-.12,.0),(4.5,-.02,.33),noir,0)
    lampe_table(18.6,-2.6,8.2,0) if quoi=='noir' else None
    if quoi!='noir':
        cyl((-1.5,-18,27),(-1.5,-18,23.4),.1,fer); cyl((-1.5,-18,23.6),(-1.5,-18,21.8),.5,uni('#d6cfae',.7,bruit=.2),2.5); boule((-1.5,-18,21.9),.75,lum(38,'#ffc27a')); S.lampe('POINT',(-1.5,-18,21),(0,0,0),11500,(1,.7,.42),.8); S.fond((.03,.032,.04),.6)
    else:
        S.fond((.02,.03,.05),.35); S.lampe('AREA',(-19,-34,21),(4,-2,3),2200,(.4,.55,.95),4); S.lampe('POINT',(14.4,-5.2,10.6),(0,0,0),110,(1,.62,.25),.2)
    if quoi=='ouvert': S.lampe('AREA',(-1.5,40,30),(-1.5,-20,4),60000,(.45,.6,.95),14); sol(-1.,-200,200,1.4,300,uni('#20262e',1.,bruit=.4),1)
    else: S.lampe('AREA',(-1.5,1.6,.2),(-1.5,-6,0),60,(.5,.65,1),3)
    S.camera((-2.2,-41,15.2),(-.4,0,12.6),30,w=W,h=W*9//16)
if quoi.startswith('fenetre'):
    m=image('papier2',(1,1),.85,.12); X=30
    for a,b in (((-X,0,0),(-8,1.4,40)),((8,0,0),(X,1.4,40)),((-8,0,0),(8,1.4,9)),((-8,0,28),(8,1.4,40))): boite(a,b,m,0,uv=9.)
    boite((-X,-40,-1),(X,1,0),par,0); boite((-9.4,-1.5,8.2),(9.4,1.4,9),boiserie,.15)
    for x in (-8.6,7.4): boite((x,-.5,9),(x+1.2,1.2,29),boiserie,.12)
    boite((-8.6,-.5,28),(8.6,1.2,29.4),boiserie,.12)
    for x in (-.35,): boite((x,.1,9),(x+.7,.7,28),boiserie,.08)
    for z in (15.2,21.6): boite((-8,.2,z),(8,.6,z+.5),boiserie,.05)
    ri=uni('#6e5a4a',1.,bruit=.35,ech=.6,relief=.2)
    for s in (-1,1):
        n=60; V=[]; F=[]
        for i in range(n+1): x=s*(5.4+7.4*i/n); y=-1.9+.55*math.sin(i*1.05)+.2*math.sin(i*2.3); V+=[(x,y,3),(x*(1 if i>20 else 1.04),y*.9-.1,31)]
        mesh('r',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],ri,lisse=True)
    cyl((-15,-1.8,31),(15,-1.8,31),.3,laiton); boite((-8,.3,9),(8,.36,28),verre(),0)
    ec=uni('#17130f',.95); arbre(-20,60,60,ec,seed=4); arbre(26,80,70,ec,seed=9); arbre(4,130,90,ec,seed=12); sol(-5,-300,300,2,400,uni('#1d2620',1.,bruit=.5,ech=.3,relief=.4),30,2.)
    S.fond((.05,.075,.12),1.); S.lampe('AREA',(-60,200,150),(0,10,10),7e5,(.5,.65,1),40); S.lampe('POINT',(16,-22,20),(0,0,0),900,(1,.6,.3),1.)
    S.camera((1.5,-27,16),(0,0,18),34,w=W,h=W*9//16)
if quoi.startswith('matin'):
    table=quoi=='matin-table'; ch=bois('#7c5a3e','#46301f',(1,1,.08),.5); bt=bois('#8a6444','#4c3220',(.1,1.2,1),.45)
    if not table:
        m=image('papier2',(1,1),.85,.12); X=36; boite((-X,-60,-1),(X,20,0),image('dalles',(1,1),.6),0,uv=12.)
        for a,b in (((-X,14,0),(-14,15,34)),((14,14,0),(X,15,34)),((-14,14,0),(14,15,14)),((-14,14,28),(14,15,34))): boite(a,b,m,0,uv=9.)
        for s in (-1,1): boite((s*X,-60,0),(s*(X+1),15,34),m,0,uv=9.)
        boite((-X,-60,34),(X,15,35),image('platre',(1,1),.95),0,uv=24.); boite((-X,13.6,0),(X,14.1,10),boiserie,.05); boite((-X,13.4,10),(X,14.1,10.7),boiserie,.1)
        for x in (-15,-.5,13.8): boite((x,13.4,14),(x+1.2,14.8,28.6),boiserie,.1)
        boite((-15,13.2,13.2),(15,14.8,14),boiserie,.1); boite((-15,13.4,28),(15,14.8,29.2),boiserie,.1)
        bl=uni('#dfe8ef',emis='#b8c8d8',force=.85); boite((-14,16,14),(14,16.2,28),bl,0)
        boite((-34,6,0),(-20,14,9),boiserie,.2); boite((-34.4,5.6,9),(-19.6,14,9.8),uni('#8f8f88',.35,bruit=.3),.1); boite((22,8,0),(33,14,21),boiserie,.2); boite((27.2,7.9,1),(27.5,8,20),noir,.0)
        for k in range(5): cyl((-32+k*2.7,11,9.8),(-32+k*2.7,11,12+k%2),.8,[uni('#a04a34',.5),uni('#d8d2c2',.4),uni('#47604c',.4)][k%3])
        cyl((0,-6,34),(0,-6,27),.1,fer); cyl((0,-6,27.2),(0,-6,25),.6,uni('#39443e',.4,.3),3.4)
        for x in (-17,-8.6,0,8.6,17): boite((x-2.3,1.2,17.4),(x+2.3,1.8,19),ch,.3); [boite((x+u-.3,1.3,8),(x+u+.3,1.7,17.6),ch,.12) for u in (-2,-.7,.7,2)]; boite((x-2.2,-3,7.6),(x+2.2,1.6,8.2),sombre,.2)
    boite((-23,-11,8.6),(23,-3.2,9.5),bt,.2)
    for x in (-21,21):
        for y in (-10.2,-4): boite((x-.6,y-.6,0),(x+.6,y+.6,8.6),bt,.15)
    f=uni('#e6e0d2',.3,bruit=.08)
    for x in (-17,-8.6,0,8.6,17): cyl((x,-5.6,9.5),(x,-5.6,9.75),1.5,f,1.8); cyl((x+2.6,-6.2,9.5),(x+2.6,-6.2,11.1),.6,f,.8); cyl((x+2.6,-6.2,10.9),(x+2.6,-6.2,11.12),.68,uni('#2a1608',.15),.7)
    cyl((4.4,-8,9.5),(4.4,-8,13.4),1.1,uni('#7a8a8c',.25,.9),.8); boite((-6,-9,9.5),(-1.6,-7.4,10.6),uni('#a5713c',.8,bruit=.4,ech=3,relief=.4),.5); boite((9.4,-9.4,9.5),(13.6,-6.8,9.62),uni('#cfc8b4',.9),.02)
    S.fond((.35,.4,.48),.5); S.lampe('AREA',(0,13.4,21),(0,-20,9),5200,(.8,.88,1),14); S.lampe('AREA',(-10,-44,31),(0,4,12),15000,(.95,.92,.88),18)
    S.camera((0,-45,19.5),(0,-2,13.4),34,w=W,h=W*9//16)
if quoi=='escalier':
    m=image('papier',(1,1),.85,.12); X=9
    for k in range(16): boite((-X,k*2.8,k*1.75-1.75),(X,k*2.8+2.9,k*1.75),bois('#5a3c26','#2a190e',(.12,1,1),.5),.12); boite((-4,k*2.8-.06,k*1.75-1.7),(4,k*2.8+2.8,k*1.75+.06),image('tapis',(.3,.1),1.),.05,uv=12.)
    for s in (-1,1): boite((s*X,-20,-10),(s*(X+1),64,60),m,0,uv=9.)
    boite((-X,60,-10),(X,61,60),m,0,uv=9.); boite((-X,44,26),(X,61,28),par,0); boite((-X,-20,54),(X,61,55),image('platre',(1,1),.95),0,uv=24.); boite((-X,-20,-2),(X,0,-1.75),par,0)
    for k in range(9): cyl((-X+1.2,k*5,k*3.1),(-X+1.2,k*5,k*3.1+9),.35,sombre)
    cyl((-X+1.2,0,9),(-X+1.2,44,37),.5,sombre)
    S.fond((.02,.03,.05),.25); S.lampe('SPOT',(1,-15,14),(0,30,18),9000,(1,.93,.82),.4,.8); S.lampe('AREA',(6,57,50),(0,46,30),1500,(.4,.55,.95),3)
    S.camera((.6,-16,13),(0,22,20),28,w=W,h=W*9//16)
S.rend('decors/'+quoi+'.png',SPP,quoi=='matin-table'); print(quoi,round(time.time()-t,1),flush=True)
