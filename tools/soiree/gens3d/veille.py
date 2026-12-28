# La maison vue par ses caméras : python veille.py PIECE ANOMALIES LARGEUR SPP   (anomalies : « rien,qui1,obj1,… »)
import sys; from decor import *
import corps as C, pose
from debout import GENS
from tout import EX
piece_,LISTE=sys.argv[1],sys.argv[2].split(','); W=int(sys.argv[3]); SPP=int(sys.argv[4]); D=dict
ASSIS={'upperleg01.L':(-86,0,0),'upperleg01.R':(-86,0,0),'lowerleg01.L':(84,0,0),'lowerleg01.R':(84,0,0),'upperarm01.L':(-22,40,0),'upperarm01.R':(-22,-40,0),'lowerarm01.L':(-52,0,0),'lowerarm01.R':(-52,0,0)}
ACCROUPI={'upperleg01.L':(-118,0,0),'upperleg01.R':(-118,0,0),'lowerleg01.L':(128,0,0),'lowerleg01.R':(128,0,0),'spine03':(24,0,0),'spine02':(16,0,0),'upperarm01.L':(-60,34,0),'upperarm01.R':(-60,-34,0),'lowerarm01.L':(-30,0,0),'lowerarm01.R':(-30,0,0),'neck01':(-20,0,0),'head':(-22,0,0)}
LEVE={'neck01':(-26,0,0),'neck02':(-10,0,0),'head':(-22,0,0)}
def qui(nom,x,y,z,cap,p=None,ex='neutre',pied=True,penche=None,vide=True,ech=1.):
    avant=set(bpy.data.objects); c=GENS[nom]; d={**c}; d['expr']={**c.get('expr',{}),**EX[ex]}; d['pose']={**pose.DEBOUT,**(p or {})}
    if vide: d.update({'pupille':2.4,'terne':False})
    h=C.humain(d); piv=bpy.data.objects.new('qui',None); bpy.context.scene.collection.objects.link(piv); bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o not in avant and o is not piv and o.parent is None and o.type!='LIGHT': o.parent=piv
    piv.scale=(ech,)*3; piv.location=(x,y,z-(float(h['X'][:,2].min())*ech if pied else 0)); piv.rotation_euler=penche or (0,0,math.radians(cap)); return h
par=lambda: bois('#6d4a30','#33200f',(.12,1.2,1),.42); sombre=lambda: bois('#40291a','#1d110a',(1,1,.08),.4); clair_=lambda: bois('#8a6a48','#5a4028',(1,1,.1),.5)
def boitepiece(X,Y,H,mur,sol_=None,uv=9.,plinthe='#8d8676'):
    # x de -X à X, y de 0 (fond) à -Y ; la caméra est au-dessus du bord avant.
    if sol_=='planches':
        for i in range(int(2*X/2.2)+1): boite((-X+i*2.2,-Y,-.5),(-X+i*2.2+2.14,.2,0),PAR,.05)
    else: boite((-X,-Y,-1),(X,0,0),sol_,0,uv=5.)
    boite((-X,0,0),(X,1,H),mur,0,uv=uv); [boite((s*X,-Y,0),(s*(X+1),1,H),mur,0,uv=uv) for s in (-1,1)]; boite((-X,-Y,H),(X,1,H+1),image('platre',(1,1),.95),0,uv=24.)
    pl=uni(plinthe,.6); boite((-X,-.3,0),(X,0,1.2),pl,.05); [boite((s*X,-Y,0),(s*(X-.3),0,1.2),pl,.05) for s in (-1,1)]
def porte_(mur,x,ouv=0.,larg=8.6,haut=20.5,y=0.,lum=None):
    # Une porte dans le mur du fond (ou un trou noir derrière).
    bl=uni('#9a917e',.5,bruit=.2); boite((x-larg/2-1,y-.5,0),(x-larg/2,y+.1,haut+1),bl,.1); boite((x+larg/2,y-.5,0),(x+larg/2+1,y+.1,haut+1),bl,.1); boite((x-larg/2-1,y-.5,haut),(x+larg/2+1,y+.1,haut+1),bl,.1)
    boite((x-larg/2,y-.06,0),(x+larg/2,y+.02,haut),uni('#030304',1.) if not lum else uni('#000000',emis=lum,force=2.),0)
    e=bpy.data.objects.new('pv',None); bpy.context.scene.collection.objects.link(e); e.location=(x-larg/2,y-.2,0); bpy.context.view_layer.update(); L=[boite((x-larg/2,y-.55,.2),(x+larg/2,y-.15,haut),uni('#a89f8a',.45,bruit=.25),.08)]
    for a,b in ((2,9),(10.6,18.6)): L.append(boite((x-larg/2+1.2,y-.68,a),(x+larg/2-1.2,y-.5,b),uni('#978e79',.5,bruit=.2),.15))
    L.append(boule((x+larg/2-.9,y-.95,9.8),.42,uni('#b08a45',.3,1.)))
    for o in L: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    e.rotation_euler=(0,0,-ouv)
def cadre(x,z,l,h,f=None,y=0.,rot=0.,cote=0,X=0):
    m=image(f,(1,1),.5) if f else uni('#4a4a40',.7,bruit=.6,ech=.6); fr=bois('#8a6a34','#3c2a12',(1,1,.2),.4)
    if not cote: a=boite((x-l/2-.5,y-.35,z-h/2-.5),(x+l/2+.5,y-.02,z+h/2+.5),fr,.12); b=mesh('p',[(-l/2,0,-h/2),(l/2,0,-h/2),(l/2,0,h/2),(-l/2,0,h/2)],[(0,1,2,3)],m,[(0,0),(1,0),(1,1),(0,1)]); b.location=(x,y-.38,z); a.rotation_euler=b.rotation_euler=(0,rot,0)
    else:
        s=cote; a=boite((s*X,x-l/2-.5,z-h/2-.5),(s*(X-.35),x+l/2+.5,z+h/2+.5),fr,.12); b=mesh('p',[(0,-l/2*s,-h/2),(0,l/2*s,-h/2),(0,l/2*s,h/2),(0,-l/2*s,h/2)],[(0,1,2,3)],m,[(1,0),(0,0),(0,1),(1,1)]); b.location=(s*(X-.38),x,z); a.rotation_euler=b.rotation_euler=(rot,0,0)
def lampe(x,y,z,on,h=1.,e=1400):
    cyl((x,y,z),(x,y,z+.3*h),.9*h,uni('#6a5030',.4,.8),.7*h); cyl((x,y,z),(x,y,z+4.4*h),.2*h,uni('#6a5030',.4,.8)); V=[];n=28
    for i in range(n): c=2*math.pi*i/n; V+=[(x+2.1*h*math.cos(c),y+2.1*h*math.sin(c),z+4*h),(x+1.2*h*math.cos(c),y+1.2*h*math.sin(c),z+6.8*h)]
    mesh('abat',V,[(2*i,2*((i+1)%n),2*((i+1)%n)+1,2*i+1) for i in range(n)],uni('#cdb78a',.9,emis='#ffd9a0',force=2.6 if on else 0.),lisse=True)
    if on: S.lampe('POINT',(x,y,z+5*h),(0,0,0),e,(1,.8,.55),.8)
def chaise(x,y,cap,mat,z=0,rx=0.):
    L=[]; b=lambda a,c,v=.08: L.append(boite(a,c,mat,v))
    for sx in (-1.7,1.7): b((sx-.2,-1.7,0),(sx+.2,-1.3,4.5)); b((sx-.2,1.3,0),(sx+.2,1.7,9.6))
    b((-2,-1.9,4.5),(2,1.9,4.95),.15); b((-1.8,1.4,8.6),(1.8,1.65,9.5)); b((-1.8,1.4,6.6),(1.8,1.6,7.3)); return pose_(L,x,y,z,cap,rx)
def pose_(L,x,y,z,cap,rx=0.,ry=0.):
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    for o in L: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(rx,ry,math.radians(cap)); return e
def fauteuil(x,y,cap,c='#5a3a34',l=3.4):
    m=uni(c,.95,bruit=.35,ech=1.2,relief=.25); L=[boite((-l,-3.2,1),(l,3.2,4),m,.6),boite((-l,1.8,2),(l,4,10),m,.8),boite((-l-1.3,-3.2,1),(-l+.1,3.4,6.2),m,.6),boite((l-.1,-3.2,1),(l+1.3,3.4,6.2),m,.6),boite((-l+.2,-3.,3.8),(l-.2,2.,5),uni(c,1.,bruit=.4),.6)]; return pose_(L,x,y,0,cap)
def fenetre(x,z,l,h,y=0.,lune=1.,ouvre=0.):
    bl=uni('#a59c88',.5,bruit=.2); boite((x-l/2,y-.03,z-h/2),(x+l/2,y+.05,z+h/2),uni('#05070c',emis='#6f8fd0',force=.5*lune),0)
    for a,b in (((x-l/2-.7,z-h/2-.7),(x+l/2+.7,z-h/2)),((x-l/2-.7,z+h/2),(x+l/2+.7,z+h/2+.7)),((x-l/2-.7,z-h/2),(x-l/2,z+h/2)),((x+l/2,z-h/2),(x+l/2+.7,z+h/2)),((x-.2,z-h/2),(x+.2,z+h/2)),((x-l/2,z-.2),(x+l/2,z+.2))): boite((a[0],y-.5,a[1]),(b[0],y,b[1]),bl,.06)
    if lune: S.lampe('AREA',(x,y-.8,z),(x*.4,-20,0),900*lune,(.5,.66,1),l*.8)
def rideau(x,z0,z1,l,c='#6a5a4a',y=-.7,n=34):
    V=[];F=[]
    for i in range(n+1):
        for z in (z0,z1): V.append((x-l/2+l*i/n,y+.28*math.sin(i*1.7)+.1*math.sin(i*.6),z))
    F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; mesh('rid',V,F,uni(c,1.,bruit=.3,ech=.8),lisse=True)
def oeil(p,v,e=2600): S.lampe('AREA',(p[0]-.6,p[1]-.4,p[2]+.4),v,e,(.86,.95,1),1.2)
def cam(X,Y,H,vers,mm=17,cote=1): p=(cote*(X-3.2),-Y-1.,H-2.2); oeil(p,vers); S.camera(p,vers,mm+1.5,w=W,h=W*11//16)
def fait(a):
    global PAR; S.vide(); PAR=par(); k=lambda *n: a in n; lum=not k('lum1','lum2','yeux'); S.fond((.05,.06,.08),.5)
    if piece_=='salon':
        X,Y,H=24,40,26; boitepiece(X,Y,H,image('papier',(1,1),.85,.12),'planches'); boite((-9,-27,0),(11,-9,.12),image('tapis',(1,1),1.,.3),0,uv=18.)
        porte_(None,-17.4,1.5 if k('por1') else 0.); fenetre(12,14.4,12,12,lune=1.3); rideau(4.2,2,22.6,5.4); rideau(19.8,2,22.6,5.4); cyl((1,-.9,22.8),(23,-.9,22.8),.2,uni('#6a5030',.4,.8))
        if not k('obj2'): cadre(-6,16,7,8.6,'portrait')
        else: cadre(-6,4.9,7,8.6,'portrait',rot=0.,y=-1.2)
        cadre(-14,15.6,6,7,None,cote=-1,X=X); cadre(-24,16,8,6,None,cote=-1,X=X)
        fauteuil(2,-12.5,0,'#4c5a52',7.4) if not k('obj1') else fauteuil(2,-12.5,180,'#4c5a52',7.4); fauteuil(-14,-18,62); s=sombre(); boite((-2.4,-22,3.4),(7,-17,4),s,.15); [boite((x,y,0),(x+.6,y+.6,3.4),s,.05) for x in (-2,6) for y in (-21.6,-18)]; cyl((3,-19,4),(3,-19,5.4),.5,verre('#ffffff',.05)); boite((-1,-20.6,4),(1.4,-18.8,4.3),uni('#7a2a22',.6),.05)
        # La télévision, de dos à la caméra ou presque.
        boite((15.6,-32,0),(22,-20,5),s,.2); boite((17,-30.6,5),(21.6,-21.4,12.6),uni('#18181a',.5),.4); boite((16.85,-30,5.7),(17,-22,12),uni('#0a0c10',.1,emis='#a8c4ff',force=6. if k('lum2') else 0.),.1)
        if k('lum2'): S.lampe('AREA',(16.4,-26,9),(0,-20,6),2600,(.65,.78,1),6)
        boite((-23.4,-9,0),(-17.6,-3.6,6.4),s,.2); lampe(-20.4,-6.2,6.4,lum,1.2,2400)
        for j in range(5): boite((-23.6,-37,2+j*4),(-20,-29,2.3+j*4),s,.05); [boite((-23.4,-36.6+i*.92,2.3+j*4),(-20.6,-35.9+i*.92,4.6+j*4+.8*R.random()),uni(['#5a2620','#2e3f4a','#6a5a34','#3a4a30','#4a3040'][(i*3+j)%5],.8),.04) for i in range(8) if (i+j)%7]
        if k('qui1'): qui('grand',9.5,-6.4,0,8,ex='sourire')
        if k('qui2'): qui('femme',-14.3,-17.4,4.6,62,ASSIS,pied=False)
        cam(X,Y,H,(-3,-13,6.5),16)
    if piece_=='cuisine':
        X,Y,H=22,36,25; boitepiece(X,Y,H,uni('#8f927f',.8,bruit=.2,ech=.4),image('dalles',(1,1),.35)); m=uni('#b9b29c',.45,bruit=.15); pl=bois('#6a4a30','#3a2415',(.2,1,1),.35)
        ouvert=k('obj2')
        for i in range(4):
            x=-8+i*6.2; boite((x,-6,1),(x+6.1,0,8.6),m,.1); boite((x,-3.4,15),(x+6.1,0,22),m,.1)
            for z0,z1,y in ((1.4,8.2,-6),(15.4,21.6,-3.4)):
                e=pose_([boite((0,-.3,0),(5.7,0,z1-z0),uni('#c4bda6',.45,bruit=.15),.12),cyl((5.1,-.5,(z1-z0)/2-1),(5.1,-.5,(z1-z0)/2+1),.12,uni('#777777',.3,1.))],x+.2,y-.05,z0,-100+i*9 if ouvert else 0)
                ouvert and boite((x+.4,y-.1,z0),(x+5.7,y-.02,z1),uni('#0a0a0a',1.),0)
        boite((-8.2,-6.4,8.6),(17,0,9.2),pl,.1); boite((-2,-5.4,9.1),(3.4,-1.4,9.3),uni('#8a8d90',.25,1.),.1); cyl((.7,-1,9.2),(.7,-1,12.4),.18,uni('#9a9da0',.2,1.)); cyl((.7,-1,12.4),(.7,-3,12),.16,uni('#9a9da0',.2,1.))
        for x in (6.4,10): cyl((x,-3.2,9.2),(x,-3.2,9.35),1.4,uni('#0c0c0d',.3)); 
        cyl((6.4,-3.2,9.4),(6.4,-3.2,11.8),1.3,uni('#5a6a78',.4,.3))
        # Le frigo, avec sa lumière.
        boite((-20.6,-7.4,0),(-13,0,18.6),uni('#d2cfc4',.3),.4); fr=k('por2'); e=pose_([boite((0,-.6,0),(7.4,0,18),uni('#d8d5ca',.3),.35),cyl((6.6,-1,8),(6.6,-1,13),.18,uni('#888888',.2,1.))],-20.5,-7.4,.3,-112 if fr else 0)
        if fr: boite((-20,-7.5,.8),(-13.6,-7.42,18),uni('#ffffff',emis='#eaf4ff',force=5.),0); S.lampe('AREA',(-16.8,-8.4,10),(-10,-22,0),2600,(.9,.96,1),5)
        s=clair_(); t0=(-10,-24,8.2)
        boite((-10,-25,7.7),(8,-14,8.4),s,.2); [boite((x,y,0),(x+.9,y+.9,7.7),s,.08) for x in (-9.4,6.6) for y in (-24.4,-15.6)]
        if k('obj1'):
            for i,(x,r) in enumerate(((-5,20),(-1.5,-35),(2.6,70),(-2,150))): chaise(x,-19.5+(i%2)*1.2,r,s,8.4+(5.2 if i==3 else 0))
        else: chaise(-5.6,-12.4,0,s); chaise(3.6,-12.6,8,s); chaise(-4.4,-27,176,s); chaise(3.4,-27.2,190,s); cyl((-1,-19,8.4),(-1,-19,8.7),1.9,uni('#d8d2c2',.4),2.2); [boule((-1+.8*math.cos(q),-19+.8*math.sin(q),9.4),.72,uni('#7a3020',.4)) for q in (0,2.1,4.2)]
        porte_(None,X-.0,0) if 0 else None
        # La porte du jardin, à gauche.
        e=pose_([boite((-.5,-8.6,0),(0,0,20),uni('#8d8a78',.5,bruit=.2),.1),boite((-.55,-7.6,10.6),(.05,-1,18.6),uni('#10161c',.1,emis='#6f8fd0',force=.5),.05)],-X+.5,-12,0,78 if k('por1') else 0); boite((-X-.02,-20.6,0),(-X+.06,-12,20),uni('#020203',1.),0)
        if k('por1'): S.lampe('AREA',(-X+1,-16.4,10),(0,-18,0),1500,(.5,.66,1),6)
        cyl((-1,-19,H),(-1,-19,17.6),.08,uni('#111111')); boule((-1,-19,17),1.5,uni('#e8dcc0',.5,emis='#ffe2b0',force=5. if lum else 0.),(1,1,.62)); lum and S.lampe('POINT',(-1,-19,15.6),(0,0,0),3000,(1,.84,.62),1.4)
        if k('lum2'): boite((7.2,-6.4,2),(9.8,-6.36,6.4),uni('#220000',emis='#ff5a1a',force=9.),0); S.lampe('AREA',(8.4,-7.4,4.4),(4,-20,2),900,(1,.4,.12),3)
        cadre(-14,16,3.6,3.6,None,cote=1,X=X)
        if k('qui1'): qui('grand',X-4.4,-31,0,140,vide=False)
        if k('qui2'): qui('passant',-1.4,-19.6,0,28,ACCROUPI,ex='sourire')
        cam(X,Y,H,(-3,-13,5.4),16)
    if piece_=='couloir':
        X,Y,H=9.5,62,25; boitepiece(X,Y,H,image('papier2',(1,1),.85,.12),'planches'); boite((-4.4,-58,0),(4.4,-3,.1),uni('#5a2420',1.,bruit=.5,ech=1.4,relief=.4),0)
        porte_(None,0,1.35 if k('por1') else 0.)
        for s,y in ((-1,-12),(1,-20),(-1,-32),(1,-42)):
            bl=uni('#9a917e',.5,bruit=.2); o=k('por2') and s<0 and y==-32
            boite((s*X,y-4.6,0),(s*(X-.5),y-3.7,21),bl,.08); boite((s*X,y+3.7,0),(s*(X-.5),y+4.6,21),bl,.08); boite((s*X,y-4.6,20.2),(s*(X-.5),y+4.6,21.2),bl,.08); boite((s*X,y-3.7,0),(s*(X-.06),y+3.7,20.2),uni('#020203',1.),0)
            pose_([boite((0,-7.4,.2),(-.4*s,0,20),uni('#a89f8a',.45,bruit=.25),.08),boite((-.36*s,-6.2,2),(-.55*s,-1.2,9),uni('#978e79',.5),.12),boite((-.36*s,-6.2,10.6),(-.55*s,-1.2,18.4),uni('#978e79',.5),.12),boule((-.9*s,-6.6,9.8),.42,uni('#b08a45',.3,1.))],s*(X-.1),y+3.7,0,(-70 if s<0 else 70) if o else 0)
        for i,(s,y) in enumerate(((1,-10.6),(-1,-22),(1,-31),(-1,-42.4))): cadre(y,15.6,4.6,5.8,'portrait' if i%2 else None,cote=s,X=X,rot=math.pi if k('obj1') else 0.)
        if not k('obj2'): boite((5.6,-52,0),(9.2,-47,7.4),sombre(),.15); cyl((7.4,-49.5,7.4),(7.4,-49.5,10),.8,uni('#4a6a72',.2),1.2)
        else: pose_([boite((-1.8,-2.5,0),(1.8,2.5,7.4),sombre(),.15)],0,-30,0,24)
        for y in (-16,-44): cyl((0,y,H),(0,y,H-.6),1.5,uni('#e8dcc0',emis='#ffdca0',force=5. if lum else 0.)); lum and S.lampe('POINT',(0,y,H-3),(0,0,0),1700,(1,.8,.56),1.)
        if k('lum1'): S.lampe('AREA',(0,-2,14),(0,-40,2),900,(.5,.62,1),5)
        if k('qui1'): qui('grand',0,-6,0,0,vide=False)
        if k('qui2'): qui('grand',5.4,-Y+6.6,0,120,LEVE,ex='vrai')
        oeil((X-3.4,-Y-1,H-2.4),(-1.,-26,5.),3600); S.camera((X-3.4,-Y-1,H-2.4),(-1.,-26,5.),18.5,w=W,h=W*11//16)
    if piece_=='chambre':
        X,Y,H=22,38,25; boitepiece(X,Y,H,image('papier2',(1,1),.85,.12),'planches'); s=sombre()
        fenetre(-10,14.6,9,12,lune=1.6); rideau(-16,3,22.4,4.6,'#4a4e58'); rideau(-4,3,22.4,4.6,'#4a4e58')
        # Le lit, contre le mur de droite.
        boite((3.4,-7,0),(19,-.6,1),s,.1); boite((5,-1.4,0),(17,-.4,13),s,.3); boite((5.2,-24,2),(16.8,-1.4,5.4),uni('#8a8272',.95,bruit=.3),.6)
        V=[];F=[];nx,ny=40,60; corps_=k('qui1')
        for j in range(ny+1):
            for i in range(nx+1):
                x=4.4+13.2*i/nx; y=-24.6+18*j/ny; b=min(1,max(0,(abs(x-11)-5.4)/1.2)); z=6.3+.16*math.sin(x*1.9+math.sin(y*.7)*1.4)+.12*math.sin(y*2.1+x)
                if corps_: z+=2.1*math.exp(-((x-9.4)/2.)**2)*min(1,max(0,(y+24)/2))
                V.append((x,y,z*(1-b)+b*(1.8+.5*math.sin(y*1.7))))
        F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]; mesh('couv',V,F,uni('#5a5f72',1.,bruit=.4,ech=1.2,relief=.4),lisse=True)
        for x in (8,14): boite((x-2.6,-6,5.4),(x+2.6,-2,7.6),uni('#cfc8b6',1.,bruit=.15),.8)
        boite((18.4,-6,0),(21.8,-1.6,6),s,.15); lampe(20,-3.8,6,lum,.9,1900)
        # L'armoire, à gauche, au fond ; la chaise à bascule.
        y0=-26; boite((-21.8,y0,0),(-16,y0+13,20),s,.25); o=k('por1'); boite((-16.05,y0+.6,1),(-15.95,y0+12.4,19),uni('#020203',1.),0)
        pose_([boite((-.1,-6.1,0),(.45,0,18),bois('#4a3020','#22130b',(1,1,.08),.35),.12)],-15.9,y0+12.5,.9,64 if o else 0); pose_([boite((-.1,0,0),(.45,6.1,18),bois('#4a3020','#22130b',(1,1,.08),.35),.12)],-15.9,y0+.5,.9,-50 if o else 0)
        c=(-9,-9,150) if not k('obj1') else (11.,-28.4,180); L=[boite((-2.2,-2.2,4.4),(2.2,2.2,4.9),s,.15)]+[boite((sx-.2,1.7,4.6),(sx+.2,2.1,13),s,.08) for sx in (-1.9,-.95,0,.95,1.9)]+[boite((-2.3,1.6,12.6),(2.3,2.2,13.8),s,.2)]+[boite((sx-.2,sy-.2,1),(sx+.2,sy+.2,4.5),s,.05) for sx in (-1.9,1.9) for sy in (-1.7,1.7)]+[boite((sx-.2,-4,.5),(sx+.2,4,1.),s,.15) for sx in (-1.9,1.9)]; pose_(L,c[0],c[1],0,c[2])
        cadre(-2,16.4,5,6.4,'portrait') if not k('obj2') else [cadre(-2+i*1.,8+i*3.4,2.4,2.9,'portrait',rot=.2*(i-2)) for i in range(5)]; boite((-6,-24,0),(4,-12,.1),image('tapis',(1,1),1.,.3),0,uv=11.)
        if k('qui1'): h=qui('femme',9.4,-3.4,6.9,0,{'upperarm01.L':(0,44,0),'upperarm01.R':(0,-44,0)},pied=False,penche=(-1.5,0,0),ex='vrai'); 
        if k('qui2'): qui('passant',.6,-13,0,96,{'neck01':(16,0,0),'head':(20,0,0)})
        if k('lum1'): pass
        cam(X,Y,H,(-1,-13,5.6),16,1)
    if piece_=='cave':
        X,Y,H=22,40,23; BRI=N('br'); p=BRI.p; c=BRI.n('ShaderNodeTexCoord'); b=BRI.n('ShaderNodeTexBrick'); b.inputs['Scale'].default_value=.42; b.inputs['Color1'].default_value=(*lin('#77665c'),1); b.inputs['Color2'].default_value=(*lin('#4e423b'),1); b.inputs['Mortar'].default_value=(*lin('#8d867a'),1); BRI.l(c.outputs['UV'],b.inputs['Vector']); BRI.l(b.outputs['Color'],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.95
        q=BRI.n('ShaderNodeBump'); q.inputs['Strength'].default_value=.6; q.inputs['Distance'].default_value=.1; BRI.l(b.outputs['Fac'],q.inputs['Height']); q.invert=True; BRI.l(q.outputs[0],p.inputs['Normal'])
        boitepiece(X,Y,H,BRI.m,uni('#6a655d',.9,bruit=.5,ech=.35,relief=.35),uv=1.,plinthe='#4a453e'); v=clair_(); fer=uni('#3a3c40',.5,.8,bruit=.4)
        for x in (-14,0,14): boite((x-.8,-Y,H-2),(x+.8,0,H),sombre(),.1)
        # La machine, le ballon, l'établi, le tas de linge, le trou.
        boite((-20,-7,0),(-13,-.6,8.6),uni('#c9c7bd',.35),.4); cyl((-16.5,-7.05,4.4),(-16.5,-7.3,4.4),2.3,uni('#1a1c20',.1),None,40); cyl((-7.6,-4.2,1),(-7.6,-4.2,15),3.2,uni('#a8a598',.4,.2),None,36); cyl((-7.6,-4.2,15),(-7.6,-4.2,H),.5,fer); cyl((-9,-4.2,15),(-9,-4.2,H),.3,fer)
        boite((9,-26,7.6),(21.6,-20,8.4),v,.15) if 0 else None; boite((16,-26,7.6),(21.8,-9,8.4),v,.15); [boite((x,y,0),(x+.8,y+.8,7.6),v,.06) for x in (16.4,20.6) for y in (-25.6,-10.4)]; boite((21.2,-25,11),(21.6,-11,19),v,.05)
        for i in range(5): boite((20.9,-23.6+i*2.6,12.4),(21.2,-23.1+i*2.6,17.6-(i%3)),fer,.05)
        por=k('por1'); boite((-2,-24,-.02),(8,-14,.04),uni('#020203',1.),0) if por else None; pose_([boite((0,0,0),(10,10,.6),v,.1)]+[boite((.4,y,.6),(9.6,y+.9,1.),v,.05) for y in (1,8)]+[cyl((4.5,1.4,1.1),(5.5,1.4,1.1),.15,fer)],-2,-14.4 if por else -24,.1,0,1.75 if por else 0.)
        boite((-21.4,-34,0),(-15,-26,5),bois('#7a5c3a','#4a3420',(1,.2,1),.7),.1); boite((-20.6,-33,5),(-16,-28,9),bois('#7a5c3a','#4a3420',(1,.2,1),.7),.1)
        L=[(-1,-33,0)] if not k('obj1') else [(-10,-20,0),(-7,-21,0),(-4,-22,0),(-10.4,-24,0),(-7.6,-25,0)]
        for (x,y,z) in L: chaise(x,y,180 if len(L)>1 else 30,v,z)
        for x in ((-3,1,5) if not k('obj2') else ()): V=[];n=20; [V.extend([(x+1.8*(i/n-.5)*2,-3.4+.15*math.sin(i*1.3),18.6),(x+1.8*(i/n-.5)*2,-3.4+.35*math.sin(i*1.3),10.4)]) for i in range(n+1)]; mesh('drap',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],uni('#a8a294',1.,bruit=.2),lisse=True)
        cyl((-5,-3.4,18.7),(9,-3.4,18.7),.06,uni('#cccccc'))
        cyl((3,-20,H),(3,-20,19),.07,uni('#111111')); boule((3,-20,18.4),.6,uni('#ffffff',emis='#ffd9a0',force=60. if lum else 0.)); lum and S.lampe('POINT',(3,-20,17),(0,0,0),3600,(1,.8,.55),.6)
        if k('lum1'): S.lampe('AREA',(3,-19,.6),(3,-19,20),1500,(1,.3,.12),7); boite((-1.9,-23.9,.02),(7.9,-14.1,.08),uni('#220000',emis='#ff4a18',force=3.),0)
        if k('qui1'): qui('grand',1.6,-5.6,0,176,{'neck01':(0,8,0),'head':(14,0,0)})
        if k('qui2'): qui('femme',-11,-12,0,185); qui('passant',-5,-11,0,176); qui('grand',.6,-12,0,182,vide=False)
        cam(X,Y,H,(-3,-12,4.6),16)
    if piece_=='jardin':
        S.fond((.045,.06,.1),.8); h=uni('#2f3a24',1.,bruit=.7,ech=.7,relief=.8); sol(0,-60,60,-50,70,h,40,.5); r=np.random.default_rng(5); V=[];F=[]
        for i in range(9000): x,y=r.uniform(-40,40),r.uniform(-38,34); l=r.uniform(.5,1.5); an=r.uniform(0,6.3); n=len(V); V+=[(x,y,0),(x+.08*math.cos(an),y+.08*math.sin(an),0),(x+.4*math.cos(an*2),y+.4*math.sin(an*3),l)]; F.append((n,n+1,n+2))
        mesh('herbe',V,F,uni('#46562f',1.)); bo=bois('#6a5a48','#3a3026',(1,1,.1),.8)
        por=k('por1')
        for i in range(34):
            x=-50+i*3; 
            if 9<=i<=11: continue
            boite((x,30,0),(x+2.6,30.5,15+.7*math.sin(i*2.3)),bo,.08)
        [boite((-50,30.5,z),(-23,31,z+.8),bo,.05) for z in (4,11)]; [boite((-14,30.5,z),(52,31,z+.8),bo,.05) for z in (4,11)]
        pose_([boite((i*3,0,.4),(i*3+2.8,.4,14.4),bo,.08) for i in range(3)],-23,30,0,-84 if por else 0)
        for i in range(9): arbre(-46+i*12+3*math.sin(i*3),44+6*math.sin(i*5),34+4*(i%3),uni('#15120f',1.),0,i+3)
        # L'arbre et sa balançoire, la cabane, le linge.
        arbre(15,8,30,uni('#2a221b',1.,bruit=.5,ech=1.,relief=.8),0,11); boite((-2,6.6,20),(15,8,21.2),uni('#2a221b',1.),.3)
        if k('obj1'): [cyl((x,7.3,20.4),(x+0,7.3,20.4),.1,bo) for x in (0,)]; [cyl((x,7.3,20.4),(x+4.2,7.3+7,9),.1,uni('#9a8f7a',1.)) for x in (1,5)]; boite((4.8,13.6,8.6),(9.6,15.2,9),bo,.05)
        else: [cyl((x,7.3,20.4),(x,7.3,5),.1,uni('#9a8f7a',1.)) for x in (1,5)]; boite((.6,6.5,4.6),(5.4,8.1,5),bo,.05)
        boite((-34,6,0),(-20,18,15),bo,.1); mesh('toit',[(-35,5,15),(-19,5,15),(-19,19,15),(-35,19,15),(-35,12,21),(-19,12,21)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],uni('#26231f',1.,bruit=.5)); boite((-30,5.7,0),(-24.4,5.95,12),uni('#020203',1.),0); pose_([boite((0,-.4,0),(5.6,0,12),bo,.08)],-30,5.9,0,-96 if k('por2') else 0)
        lum and S.lampe('SPOT',(24,-36,24),(-4,8,0),26000,(1,.86,.62),.8,1.5); S.lampe('AREA',(-40,50,50),(0,0,0),16000,(.5,.66,1),20)
        if k('lum2'): S.lampe('POINT',(-27,11,8),(0,0,0),5200,(1,.5,.2),1.); boite((-19.9,9,6),(-19.8,14,11),uni('#221100',emis='#ff9a40',force=8.),0); boite((-32,5.6,8),(-31,5.7,10),uni('#221100',emis='#ff9a40',force=8.),0)
        if k('obj2'):
            q=uni('#1a140e',1.,bruit=.6); V=[(-7+4.6*math.cos(t),-6+2.4*math.sin(t),.62) for t in np.linspace(0,6.283,30,endpoint=False)]; mesh('trou',V,[tuple(range(30))],uni('#020203',1.)); [boule((-1+r.normal(0,1.6),-3+r.normal(0,1.2),r.uniform(.4,2.2)),r.uniform(.6,1.4),uni('#33261a',1.,bruit=.5),bosse=.4,sub=2) for _ in range(34)]; cyl((-13,-4,0),(-12.4,-3.6,12),.25,bo); boite((-13.8,-4.4,0),(-12.2,-3.8,2.6),uni('#777777',.5,1.),.05)
        if k('qui1'): qui('grand',-17,22,0,12)
        if k('qui2'): [qui(n,x,y,.3,c,vide=False) for n,x,y,c in (('passant',-12,-2,36),('femme',-5,2,28),('passant',2.4,-4,20),('grand',-1,12,18))]
        oeil((25,-40,25),(-6,4,4.6),16000); S.camera((25,-40,25),(-6,4,4.6),22,w=W,h=W*11//16)
    if piece_=='vous':
        # Un canapé vu de derrière, un mur éclairé : la pièce où l'on est.
        X,Y,H=24,46,26; boitepiece(X,Y,H,uni('#7d7a74',.9,bruit=.2,ech=.4),'planches'); boite((-15,-.1,7),(15,.02,23.6),uni('#111111',emis='#7f9f8a',force=1.6),0); S.lampe('AREA',(0,-1,15),(0,-30,6),3000,(.72,.92,.8),18)
        fauteuil(0,-22,0,'#3a3f48',8.6); boite((-24,-14,0),(-17,-8,7),sombre(),.2); porte_(None,0,0,y=-Y+1) if 0 else None
        qui('passant',-4.6,-22.6,4.7,180,ASSIS,pied=False,vide=False); qui('femme',4.4,-22.4,4.7,180,ASSIS,pied=False,vide=False)
        if a=='un': qui('grand',18.6,-7,0,150,vide=False)
        if a=='deux': qui('grand',.4,-30,0,180,{'spine03':(26,0,0),'spine02':(20,0,0),'neck01':(10,0,0)},vide=False)
        oeil((13,-Y-5,H-2),(-2,-20,7),2400); S.camera((13,-Y-5,H-2),(-1,-18,8),19,w=W,h=W*11//16)
def yeux():
    # À hauteur d'homme, sans lampe : ce que l'on voit quand on traverse la maison la nuit.
    for o in list(bpy.data.objects):
        if o.type=='LIGHT' and o.data.type=='AREA' and abs(o.data.color[0]-.86)<.01: bpy.data.objects.remove(o)
    S.fond((.03,.045,.08),.5); w=dict(w=W,h=W*9//16)
    if piece_=='salon': S.lampe('AREA',(12,-1.4,15),(2,-24,2),5200,(.45,.62,1),9); S.lampe('AREA',(-10,-44,20),(-4,-6,8),900,(1,.7,.45),5); S.camera((6,-42,15),(-3,0,10.5),21,**w)
    if piece_=='couloir': S.lampe('AREA',(0,-1.5,15),(0,-40,0),2600,(.45,.62,1),6); S.lampe('SPOT',(-9,-32,14),(9,-30,4),5200,(.5,.66,1),1.,1.2); S.lampe('AREA',(0,-64,22),(0,-30,2),1200,(1,.66,.4),4); S.camera((0,-61,15.4),(0,0,12.4),25,**w)
    if piece_=='cuisine': S.lampe('AREA',(-20,-16,16),(4,-16,4),3600,(.45,.62,1),6); S.lampe('AREA',(12,-40,20),(0,-6,8),900,(1,.7,.45),5); S.camera((8,-38,15),(-4,0,10),21,**w)
t=time.time()
for a in LISTE:
    if os.path.exists(f'veille/{piece_}-{a}.png'): continue
    fait(a); a=='yeux' and yeux(); S.rend(f'veille/{piece_}-{a}.png',SPP); print(piece_,a,round(time.time()-t,1),flush=True)
