# Le sous-sol : python sous.py VUE LARGEUR SPP   (cave, allee, lit-0, lit-1, lit-oeil, lit-debout, chaufferie, cabine, grille, palier)
import sys; from decor import *
import json
from bpy_extras.object_utils import world_to_camera_view
quoi=sys.argv[1]; W=int(sys.argv[2]); SPP=int(sys.argv[3]); t=time.time(); S.vide(); sc=bpy.context.scene
def brique(c1='#6d5348',c2='#4a3830',joint='#8d867a',ech=.42,rug=.92,relief=1.):
    m=N('brique'); p=m.p; c=m.n('ShaderNodeTexCoord'); b=m.n('ShaderNodeTexBrick'); b.inputs['Scale'].default_value=ech; b.inputs['Color1'].default_value=(*lin(c1),1); b.inputs['Color2'].default_value=(*lin(c2),1); b.inputs['Mortar'].default_value=(*lin(joint),1); b.inputs['Mortar Size'].default_value=.018; b.inputs['Mortar Smooth'].default_value=.4; b.inputs['Bias'].default_value=-.2; m.l(c.outputs['UV'],b.inputs['Vector'])
    z=m.n('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=.35; z.inputs['Detail'].default_value=9; m.l(c.outputs['UV'],z.inputs['Vector']); r=m.n('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.35; r.inputs['From Max'].default_value=.68; r.inputs['To Min'].default_value=.38; r.inputs['To Max'].default_value=1.12; m.l(z.outputs[0],r.inputs[0])
    x=m.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; m.l(b.outputs['Color'],x.inputs[6]); m.l(r.outputs[0],x.inputs[7]); m.l(x.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rug
    z2=m.n('ShaderNodeTexNoise'); z2.inputs['Scale'].default_value=3; z2.inputs['Detail'].default_value=8; m.l(c.outputs['UV'],z2.inputs['Vector']); s=m.n('ShaderNodeMath',operation='MULTIPLY_ADD'); m.l(b.outputs['Fac'],s.inputs[0]); s.inputs[1].default_value=-.7; m.l(z2.outputs[0],s.inputs[2]); u=m.n('ShaderNodeBump'); u.inputs['Strength'].default_value=relief; u.inputs['Distance'].default_value=.18; m.l(s.outputs[0],u.inputs['Height']); m.l(u.outputs[0],p.inputs['Normal']); return m.m
BR=brique(); beton=uni('#5b5751',.88,bruit=.5,ech=.35,relief=.35); sale=uni('#3b3832',.95,bruit=.6,ech=.5,relief=.5); rouille=uni('#5a3524',.75,.4,bruit=.7,ech=.9,relief=.6); fonte=uni('#23211f',.55,.7,bruit=.5,ech=1.2,relief=.4); bois_=bois('#6b4d34','#2f1f13',(1,.1,1),.7); vieux=bois('#56412e','#241911',(1,1,.07),.75); laiton=uni('#a08048',.35,1.,bruit=.4,ech=3); noir=uni('#070707',.9); tissu=lambda c: uni(c,1.,bruit=.4,ech=1.5,relief=.6)
fer=uni('#2c2d30',.5,.8,bruit=.5,ech=2,relief=.2)
def mou(o,k=2,f=.5,e=1.4):
    q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=k; tx=bpy.data.textures.new('p','CLOUDS'); tx.noise_scale=e; q=o.modifiers.new('d','DISPLACE'); q.texture=tx; q.strength=f; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def tuyau(P,r,mat):
    for a,b in zip(P,P[1:]): cyl(a,b,r,mat); boule(b,r*1.04,mat,sub=2)
    for a,b in zip(P,P[1:]):
        d=Vector(b)-Vector(a); n=int(d.length//11)
        for k in range(1,n+1): c=Vector(a)+d*k/(n+1); u=d.normalized()*.5; cyl(c-u,c+u,r*1.25,mat)
def bocal(x,y,z,r,h,c):
    cyl((x,y,z),(x,y,z+h),r,verre('#cfd8c8',.12)); cyl((x,y,z+.1),(x,y,z+h*.78),r*.86,uni(c,.25,bruit=.5,ech=2)); cyl((x,y,z+h),(x,y,z+h+.35),r*1.03,rouille)
def drap(P,c='#8d877a',n=40,h=7.,r0=1.5,r1=4.2,seed=1):
    # Quelque chose sous un drap.
    rr=np.random.default_rng(seed); V=[]; F=[]; m=26
    for j in range(m+1):
        u=j/m; z=h*math.cos(u*math.pi/2)**.7 if u<1 else 0; r=r0*math.sin(min(1,u*2.2)*math.pi/2)+(r1-r0)*max(0,(u-.35)/.65)**1.3
        for i in range(n): a=2*math.pi*i/n; q=r*(1+.13*u*math.sin(a*9+seed)+.05*u*math.sin(a*17+2*seed)); V.append((P[0]+q*math.cos(a),P[1]+q*math.sin(a)*.85,P[2]+z))
    for j in range(m):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return mou(mesh('drap',V,F,uni(c,1.,bruit=.35,ech=.8,relief=.3),lisse=True),1,.25,1.)
def cage(X,Y0,Y1,H,mur=BR,plafond=beton,uv=1.):
    boite((-X,Y0,-1),(X,Y1,0),beton,0,uv=9.)
    boite((-X,Y1,0),(X,Y1+1,H),mur,0,uv=uv)
    for s in (-1,1): boite((s*X,Y0,0),(s*(X+1),Y1+1,H),mur,0,uv=uv)
    boite((-X,Y0,H),(X,Y1,H+1),plafond,0,uv=9.)
MARQUES={}
def ou(n,p): MARQUES[n]=p
def flaque(x,y,r,s=2):
    rr=np.random.default_rng(s); n=48; a=np.linspace(0,2*math.pi,n,endpoint=False); q=r*(1+.22*np.sin(a*2+s)+.12*np.sin(a*5+s*2)+.05*np.sin(a*9)); mesh('fl',[(x+q[i]*math.cos(a[i]),y+q[i]*.62*math.sin(a[i]),.02) for i in range(n)],[tuple(range(n))],uni('#0b0c0d',.04,spec=.8))
if quoi in ('cave','chaufferie'):
    X,Y1,H=32,14,27; cage(X,-46,Y1,H)
    for x in (-21,-7,7,21): boite((x-.9,-46,H-2.2),(x+.9,Y1,H),vieux,.12)
    # Rayonnages : bocaux, boîtes.
    for z in (8.6,15.6): boite((-30,8.6,z),(-13.5,13.6,z+.6),vieux,.08)
    for x in (-29.6,-14.6): boite((x,8.8,0),(x+.7,9.5,19),vieux,.08); boite((x,12.8,0),(x+.7,13.5,19),vieux,.08)
    for k,(x,h,c) in enumerate(((-28.4,3,'#5b1a14'),(-26.2,2.4,'#7a4a12'),(-24,3.3,'#2c3a18'),(-19.4,2.6,'#3d1a2a'))): bocal(x,10.4,16.2,.95,h,c)
    cyl((-21.8,10.6,16.2),(-21.8,10.6,20.4),1.35,verre('#c9d8b8',.1)); cyl((-21.8,10.6,16.3),(-21.8,10.6,19.4),1.2,uni('#8f9a68',.1,spec=.6)); boule((-21.8,9.75,17.8),.62,uni('#e6dfd2',.2)); boule((-21.8,9.22,17.8),.26,uni('#171412',.1)); ou('bocal',(-21.8,9.5,18.2))
    ou('confitures',(-27.2,9.6,17.4)); boite((-17.8,9.4,16.2),(-14.4,12.6,19.2),uni('#8a6a44',.9,bruit=.3,relief=.2),.05)
    boite((-29.2,9.2,9.2),(-25,12.8,12.2),uni('#7d6142',.9,bruit=.35,relief=.2),.05); boite((-24.4,9.3,9.2),(-22.2,12.5,13.4),uni('#39424a',.8,bruit=.3),.1); boule((-19,10.4,10.35),1.15,uni('#d8d0be',.5,bruit=.4,ech=2),(1,1.15,1.05)); boite((-19.7,9.3,9.2),(-18.3,10,9.9),uni('#cfc6b0',.5),.2)
    for s in (-.42,.42): boule((-19+s,9.35,10.6),.27,noir)
    ou('crâne',(-19,9.2,10.4)); ou('boîte',(-23.3,9,11.4))
    # La chaudière.
    cyl((-4.5,9.4,1.2),(-4.5,9.4,17),4.6,fonte,4.4,36); cyl((-4.5,9.4,17),(-4.5,9.4,18.6),4.5,fonte,2.2,36); cyl((-4.5,9.4,0),(-4.5,9.4,1.4),5,fonte,4.8,36)
    for z in (4.4,9.8,15.2): cyl((-4.5,9.4,z-.2),(-4.5,9.4,z+.2),4.72,fer,None,36)
    boite((-6.8,4.3,5.2),(-2.2,5.6,9),fer,.25); boite((-6.2,4.15,5.8),(-2.8,4.5,8.4),fonte,.15); feu=uni('#301006',.8,emis='#ff5a14',force=9 if quoi=='chaufferie' else 0.0)
    for k in range(5): boite((-5.9+k*.62,4.02,6.1),(-5.6+k*.62,4.18,8.1),feu,.0)
    cyl((-1.9,4.6,7.1),(-1.2,4.2,7.1),.18,laiton); cyl((-4.5,4.9,12.2),(-4.5,4.55,12.2),1.15,uni('#cfc8b2',.4),None,28); boite((-4.55,4.5,12.2),(-4.45,4.45,13),uni('#a01810',.6),0); ou('chaudière',(-4.5,4,7)); ou('dessous',(-1,5,.8))
    tuyau([(-4.5,9.4,18.4),(-4.5,9.4,23.6),(9,9.4,23.6),(9,9.4,28)],1.25,rouille); tuyau([(-32,12.6,24.6),(-9,12.6,24.6),(-9,12.6,20),(-7.4,11,14)],.55,fer); tuyau([(30,12.8,2),(30,12.8,22.5),(12,12.8,22.5)],.5,rouille); ou('tuyau',(5,8,23.6))
    # Une armoire entrouverte, un miroir qui n'en est plus un.
    boite((3,6.4,0),(13.6,13.6,20.4),vieux,.15); boite((3.6,6.2,1),(8.1,6.6,19.6),vieux,.1); boite((3.4,6.3,20),(13.2,13.8,21.4),vieux,.2); boite((8.3,6.5,1),(13,13,19.6),noir,0)
    e=bpy.data.objects.new('pv',None); sc.collection.objects.link(e); e.location=(13,6.4,0); bpy.context.view_layer.update(); o=boite((8.5,6.2,1),(13,6.6,19.6),vieux,.1); o2=cyl((8.9,6.1,10),(8.9,5.7,10),.22,laiton)
    for q in (o,o2): q.parent=e; q.matrix_parent_inverse=e.matrix_world.inverted()
    e.rotation_euler=(0,0,.95); cyl((7.7,6.1,10),(7.7,5.6,10),.22,laiton); ou('armoire',(10.2,7,8))
    for k,(x,c) in enumerate(((9.6,'#5a5140'),(10.9,'#3a2526'))): mou(boite((x-.55,7.6,5),(x+.55,10.4,16.6),tissu(c),.5),2,.5)
    # Une baignoire, une chaise tournée vers le mur, une valise, un poste de télévision, un portrait.
    em=uni('#b7b09e',.22,bruit=.35,ech=.6); V=[];F=[];n=40;m=10
    for j in range(m+1):
        u=j/m; z=1.7+4.6*u; r=(.55+.45*math.sin(u*math.pi/2))
        for i in range(n): a=2*math.pi*i/n; V.append((22.6+7*r*math.cos(a)*(1+.1*u*max(0,math.cos(a))),7.6+3.3*r*math.sin(a),z+(.9*u*max(0,math.cos(a))**2)))
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)]+[tuple(range(n))[::-1]]; b=mesh('baignoire',V,F,em,lisse=True); q=b.modifiers.new('e','SOLIDIFY'); q.thickness=.35
    for i in range(n): a=2*math.pi*i/n; a2=2*math.pi*(i+1)/n; f=lambda a: (22.6+7.1*math.cos(a)*(1+.1*max(0,math.cos(a))),7.6+3.4*math.sin(a),6.3+.9*max(0,math.cos(a))**2); cyl(f(a),f(a2),.3,em,n=10)
    for x in (18,27):
        for y in (5.6,9.6): boule((x,y,.8),.75,fonte,(.8,.8,1.1))
    mesh('eau',[(22.6+6.4*math.cos(2*math.pi*i/40),7.6+2.9*math.sin(2*math.pi*i/40),5.1) for i in range(40)],[tuple(range(40))],uni('#0a0b08',.03,spec=.9)); tuyau([(16.4,8,0),(16.4,8,8.6),(17.8,8,8.6),(17.8,8,7.8)],.25,laiton); ou('baignoire',(21,4.6,5.8))
    for x in (-11.5,-8.4):
        for y in (-1.5,1.6): boite((x-.22,y-.22,0),(x+.22,y+.22,4.6 if y>0 else 10.5),vieux,.05)
    boite((-11.9,-1.9,4.5),(-8,2,5),vieux,.1)
    for z in (6.6,8.2,9.8): boite((-11.6,-1.7,z),(-8.3,-1.4,z+.8),vieux,.08)
    ou('chaise',(-9.9,-1.8,5.2))
    cu=uni('#4a2f1f',.55,bruit=.4,ech=1.5,relief=.3); boite((-27,1.2,0),(-18.6,3.8,6),cu,.4); [boite((x,1.1,0),(x+.6,3.9,6.05),uni('#2a1a11',.5),.08) for x in (-25.4,-20.8)]; tuyau([(-24,2.4,6),(-24,2.4,6.8),(-21.8,2.4,6.8),(-21.8,2.4,6)],.17,uni('#2a1a11',.5)); ou('valise',(-22.8,1,3.6))
    boite((15.8,-3,0),(22.6,2.4,.8),vieux,.1); boite((15.8,-2.6,.8),(22.4,2.4,6.6),bois('#4e3524','#22150c',(.1,1,1),.4),.35); o=boite((16.4,-2.85,1.5),(20.6,-2.5,5.9),uni('#0d1210',.08,spec=.8),.5); [cyl((21.5,-2.6,z),(21.5,-3,z),.38,laiton) for z in (5.2,3.9)]; cyl((19,0,6.6),(17,1,11.6),.05,fer); cyl((19,0,6.6),(21,1,11.6),.05,fer); ou('poste',(18.5,-3,3.8))
    f='../../../src/soiree/images/odette-jour.webp'; from PIL import Image as Im
    i=Im.open(f).convert('RGBA'); b=Im.new('RGBA',i.size,(38,34,28,255)); b.alpha_composite(i); b=b.convert('L').convert('RGB'); b=Im.blend(b,Im.new('RGB',b.size,(96,74,48)),.42); b.save(TEX+'/portrait.png')
    boite((-1.3,13.2,8.6),(1.9,13.9,13.2),vieux,0) if 0 else None
    boite((14.4,13.3,12.2),(20.8,13.95,19.8),bois('#8a6a34','#3c2a12',(1,1,.2),.4),.25); mesh('p',[(15.1,13.25,12.9),(20.1,13.25,12.9),(20.1,13.25,19.1),(15.1,13.25,19.1)],[(0,1,2,3)],image('portrait',(1,1),.4),[(0,0),(1,0),(1,1),(0,1)]); ou('portrait',(17.6,13,13.6))
    drap((25.2,3,0),h=13.5,r0=2.4,r1=3.6,seed=3); ou('drap',(24.4,-1.2,8.6))
    for x in (-15.5,): cyl((x,11,H),(x,11,H),.1,fer)
    cyl((0,-6,H),(0,-6,22.4),.09,fer); cyl((0,-6,22.4),(0,-6,21.4),.42,noir); boule((0,-6,20.8),.62,verre('#ffffff',.05) if quoi=='cave' else uni('#ffffff',emis='#ffb060',force=0)); flaque(6,-9,7); flaque(-14,-14,4,5)
    if quoi=='cave': S.fond((.05,.05,.055),.5); S.lampe('AREA',(0,-40,24),(0,8,8),26000,(1,.94,.84),14); S.lampe('AREA',(-30,-20,26),(10,14,4),5200,(.6,.72,1),6)
    else: S.fond((.03,.02,.02),.4); S.lampe('POINT',(-4.5,1.5,7),(0,0,0),5200,(1,.32,.08),1.4); S.lampe('AREA',(20,-30,25),(6,10,8),4200,(.35,.45,.9),6); S.lampe('AREA',(-28,-30,25),(-20,10,8),2600,(1,.3,.15),6)
    S.camera((0,-46,14.4),(0,6,12.2),32,w=W,h=W*9//16,**({'flou':1.2,'net':22} if quoi=='chaufferie' else {}))
    if quoi=='cave':
        bpy.context.view_layer.update(); json.dump({n:[round(float(q)) for q in ((lambda c:(c.x*1600,(1-c.y)*900))(world_to_camera_view(sc,sc.camera,Vector(p))))] for n,p in MARQUES.items()},open('decors/caches.json','w'))
if quoi=='allee':
    # Le couloir des caves d'un immeuble : des portes à claire-voie, une ampoule sur deux.
    X,H,L=8.5,22,170; boite((-X,-10,-1),(X,L,0),beton,0,uv=9.); boite((-X-14,L,0),(X+14,L+1,H),BR,0,uv=1.); boite((-X,-10,H),(X,L,H+1),beton,0,uv=9.)
    for s in (-1,1):
        for k in range(12):
            y=-4+k*14.6; boite((s*X,y,0),(s*(X+1),y+4.4,H),BR,0,uv=1.); boite((s*X,y+4.4,18.6),(s*(X+1),y+14.6,H),BR,0,uv=1.)
            rr=np.random.default_rng(k*2+(s>0)); op=.5 if rr.random()<.25 else 0.
            e=bpy.data.objects.new('pv',None); sc.collection.objects.link(e); e.location=(s*(X+.3),y+14.5,0); bpy.context.view_layer.update(); l=[boite((s*(X+.2),y+4.5+i*1.12,.3),(s*(X+.5),y+5.25+i*1.12,18.4),vieux,.05) for i in range(9)]+[boite((s*(X+.05),y+4.5,z),(s*(X+.35),y+14.4,z+1.3),vieux,.05) for z in (3,14.6)]+[boite((s*(X-.15),y+5,9.4),(s*(X+.2),y+6,11),fer,.1)]
            for q in l: q.parent=e; q.matrix_parent_inverse=e.matrix_world.inverted()
            e.rotation_euler=(0,0,s*op)
            boite((s*(X+13),y,0),(s*(X+13.5),y+14.6,H),noir,0); boite((s*(X+3+3*rr.random()),y+7,0),(s*(X+9),y+13,4+9*rr.random()),tissu('#4a4438'),.3)
            pl=boite((s*(X-.12),y+1.5,14.8),(s*X,y+2.8,15.6),uni('#c9c0a4',.6,bruit=.4),.05)
    tuyau([(-6.4,-10,20.6),(-6.4,L,20.6)],.7,rouille); tuyau([(-4.7,-10,21),(-4.7,L,21)],.35,fer); tuyau([(6.6,-10,20.8),(6.6,L,20.8)],.5,fer)
    for y in (24,68,112,156):
        cyl((0,y,H),(0,y,20.4),.3,noir); al=y in (68,); boule((0,y,19.9),.6,uni('#ffffff',emis='#ffc27a',force=60 if al else 0.)); al and S.lampe('POINT',(0,y,19),(0,0,0),6400,(1,.68,.38),.7)
    flaque(2,20,4.4,3); flaque(-3,44,3.4,7); flaque(3.4,80,4,9)
    S.fond((.03,.04,.06),.4); S.lampe('AREA',(0,L-3,18),(0,60,4),5200,(.5,.62,1),6); S.lampe('AREA',(0,-8,19),(0,30,2),1500,(.45,.55,.9),5); S.camera((0,0,15.6),(0,60,13.2),24,w=W,h=W*9//16)
if quoi=='carrefour':
    # Trois passages dans le noir, pris au flash.
    H=21; boite((-30,-30,-1),(30,60,0),beton,0,uv=9.); boite((-30,-30,H),(30,60,H+1),beton,0,uv=9.)
    for s in (-1,1): boite((s*17,-30,0),(s*18,15,H),BR,0,uv=1.)
    Y=15; L=[(-17,-14.5),(-7,-3.4),(3.4,7),(14.5,17)]
    for a,b in L: boite((a,Y,0),(b,Y+1.6,H),BR,0,uv=1.)
    for a,b in ((-14.5,-7),(-3.4,3.4),(7,14.5)):
        boite((a,Y,16),(b,Y+1.6,H),BR,0,uv=1.); boite((a-.5,Y-.25,15.6),(b+.5,Y+.1,16.4),beton,.1)
        for x in (a,b): boite((x-.4,Y-.2,0),(x+.4,Y+.1,16),beton,.1)
    for x in (-10.8,0,10.8):
        for s in (-1,1): boite((x+s*3.9,Y+1.6,0),(x+s*4.3,60,H),BR,0,uv=1.)
    tuyau([(-16,-30,19.4),(-16,Y-1,19.4),(16,Y-1,19.4),(16,-30,19.4)],.6,rouille); tuyau([(-16.2,Y-1,18),(16.2,Y-1,18)],.3,fer)
    flaque(-6,6,3.6,3); flaque(9,1,3,7); S.fond((.02,.025,.04),.3); S.lampe('POINT',(3.4,-24,17),(0,0,0),21000,(1,.97,.92),.35); S.camera((0,-25,14.4),(0,15,9.6),26,w=W,h=W*9//16)
if quoi.startswith('lit'):
    import corps as C, pose
    from debout import GENS
    from tout import EX
    X,H=26,27; mm=image('papier2',(1,1),.9,.12); boite((-X,-40,-1),(X,30,0),bois('#4a3524','#20150c',(.12,1.2,1),.6),0); boite((-X,30,0),(X,31,H),mm,0,uv=9.)
    for s in (-1,1): boite((s*X,-40,0),(s*(X+1),31,H),mm,0,uv=9.)
    boite((-X,-40,H),(X,31,H+1),image('platre',(1,1),.95),0,uv=24.); assis=quoi=='lit-debout'
    # Un lit de fer.
    for y,h in ((25.4,15),(-2.6,8.6)):
        for x in (-7.6,7.6): cyl((x,y,0),(x,y,h),.36,fer); boule((x,y,h+.3),.55,laiton)
        for z in ((h-.6),6.4): cyl((-7.6,y,z),(7.6,y,z),.26,fer)
        for k in range(1,8): cyl((-7.6+k*1.9,y,6.4),(-7.6+k*1.9,y,h-.6),.16,fer)
    boite((-7.2,-2.2,3.6),(7.2,25,6.9),uni('#a59c88',.95,bruit=.35,ech=.5),.6); mou(boite((-5.6,17.4,6.6),(5.6,24.8,11.2 if quoi!='lit-debout' else 9.4),uni('#b3ab98',1.,bruit=.2),.9),2,.45,2.)
    avant=set(bpy.data.objects); d={**GENS['grand']}; ex='vrai' if assis else 'neutre' if quoi=='lit-oeil' else 'ferme'; d['expr']={**EX[ex],**({'mouth-open':.5} if ex=='ferme' else {})}
    if ex!='ferme': d.update({'pupille':2.4,'terne':False})
    d['habit']={**d['habit'],'col':'#8b8576','jupe':None}; d['pose']={**pose.DEBOUT,'upperarm01.L':(0,44,0),'upperarm01.R':(0,-44,0),**({'upperleg01.L':(-84,0,0),'upperleg01.R':(-84,0,0),'lowerarm01.L':(-40,0,0),'lowerarm01.R':(-40,0,0),'neck01':(8,0,0)} if assis else {'lowerarm01.L':(10,0,0),'lowerarm01.R':(10,0,0),'neck01':(10,0,0),'head':(6,0,0)})}
    h=C.humain(d); neufs=[o for o in bpy.data.objects if o not in avant and o.type!='LIGHT']; piv=bpy.data.objects.new('corps',None); sc.collection.objects.link(piv); bpy.context.view_layer.update()
    for o in neufs:
        if o.parent is None: o.parent=piv
    X0=h['X']; Zt=X0[:,2].max(); hanche=X0[(abs(X0[:,0])<1)&(X0[:,2]<.2)&(X0[:,2]>-.6)][:,1].mean() if 1 else 0
    if assis: piv.location=(0,12.6,8.3-float(X0[X0[:,2]>-1.2][:,2].min())*0+.6)
    else: piv.rotation_euler=(-1.3,0,0); piv.location=(0,20.4-float(Zt)*1.+2.,12.2)
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    # La couverture : la forme de ce qu'il y a dessous, adoucie.
    P=X0[:13380].copy(); M=np.array(piv.matrix_world); P=(np.c_[P,np.ones(len(P))]@M.T)[:,:3]; nx,ny=90,150; gx=np.linspace(-9.4,9.4,nx); gy=np.linspace(-3.4,16.6 if not assis else 12.4,ny); Zc=np.full((ny,nx),7.0); ix=np.clip(((P[:,0]+9.4)/18.8*(nx-1)).round().astype(int),0,nx-1); iy=((P[:,1]-gy[0])/(gy[-1]-gy[0])*(ny-1)).round().astype(int); ok=(iy>=0)&(iy<ny)&(P[:,2]<13.5)
    np.maximum.at(Zc,(iy[ok],ix[ok]),P[ok,2])
    def gaussian_filter(a,s):
        r=int(3*s); k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum(); a=np.pad(a,r,mode='edge'); a=np.apply_along_axis(lambda v: np.convolve(v,k,'valid'),0,a); return np.apply_along_axis(lambda v: np.convolve(v,k,'valid'),1,a)
    def grey_dilation(a,size):
        r=size[0]//2; b=a.copy()
        for i in range(-r,r+1):
            for j in range(-r,r+1): b=np.maximum(b,np.roll(np.roll(a,i,0),j,1))
        return b
    Zc=gaussian_filter(grey_dilation(Zc,size=(17,17)),3.6); resp=.0 if quoi!='lit-1' else .4; GX,GY=np.meshgrid(gx,gy); Zc+=.45+resp*np.exp(-((GY-12.6)/3.6)**2-(GX/3.)**2)
    Zc+=.13*np.sin(GX*2.1+1.4*np.sin(GY*.7))*np.sin(GY*.9+GX*.4)+.09*np.sin(GY*2.3+GX*1.2); tomb=np.clip((abs(GX)-7.3)/1.6,0,1); Zc=Zc*(1-tomb)+tomb*(1.6+.5*np.sin(GY*1.7)); GXX=np.where(abs(GX)>7.3,np.sign(GX)*(7.5+.35*np.sin(GY*1.7)+.2*tomb),GX)
    V=np.stack([GXX,GY,Zc],-1).reshape(-1,3); F=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]; o=mesh('couv',V,F,uni('#5b4a44',1.,bruit=.4,ech=.9,relief=.5),lisse=True); q=o.modifiers.new('e','SOLIDIFY'); q.thickness=.35; q.offset=1
    boite((10.4,19,0),(16.4,25,7.6),vieux,.2); cyl((13.2,21.6,7.6),(13.2,21.6,8.6),.9,laiton,.5); cyl((13.2,21.6,8.6),(13.2,21.6,11),.42,uni('#d8cfb4',.6)); fl=boule((13.2,21.6,11.7),.24,uni('#ffffff',emis='#ffb050',force=120),(1,1,2.4)); S.lampe('POINT',(13.2,20.6,12.2),(0,0,0),1100,(1,.6,.28),.25)
    boite((-24,21,0),(-13,29,19),vieux,.2); boite((-18.6,20.8,1),(-18.4,21.1,18),noir,0)
    S.fond((.02,.03,.05),.35); S.lampe('AREA',(-20,-26,24),(0,14,6),5200 if not assis else 3800,(.45,.6,1),5); assis and S.lampe('SPOT',(1,-20,17),(0,10,15),5200,(1,.92,.8),.2,.6)
    S.camera((.8,-12.5,19.6),(0,13,11.),30,w=W,h=W*9//16)
if quoi in ('cabine','grille','palier'):
    ac=bois('#5a3a28','#2a180e',(1,1,.08),.35)
    if quoi=='grille':
        for s in (-1,1):
            for k in range(9): cyl((s*(k+.5)*1.15,0,0),(s*(k+.5)*1.15,0,24),.13,laiton)
        for k in range(-9,9):
            for z in range(0,24,3): cyl((k*1.15,.15,z),((k+1)*1.15,.15,z+3),.09,laiton); cyl((k*1.15,-.15,z+3),((k+1)*1.15,-.15,z),.09,laiton); boule((k*1.15,0,z),.17,laiton,sub=1)
        S.fond((.6,.5,.4),.5); S.lampe('AREA',(-10,-30,34),(0,0,12),9000,(1,.8,.55),6); S.camera((0,-100,12),(0,0,12),50,w=int(W*.86),h=W); sc.camera.data.type='ORTHO'; sc.camera.data.ortho_scale=24.2; sc.render.resolution_x=int(W*20.8/24)
    elif quoi=='palier':
        boite((-20,8,0),(20,9,30),BR,0,uv=1.); boite((-20,-2,-3),(20,9,0),beton,0,uv=9.); S.fond((.1,.1,.12),.5); S.lampe('AREA',(0,-20,30),(0,8,8),4200,(1,.8,.6),6); S.camera((0,-60,13.5),(0,8,13.5),50,w=W,h=W); sc.camera.data.type='ORTHO'; sc.camera.data.ortho_scale=27
    else:
        X,H=12.5,24.6
        for s in (-1,1):
            boite((s*X,-30,0),(s*(X+1),0,H),ac,0)
            for k in range(3): y=-28+k*9.6; boite((s*(X-.25),y,2),(s*X,y+8,10),ac,.2); boite((s*(X-.25),y,11.4),(s*X,y+8,22),uni('#2f2320',.15,bruit=.5) if k==1 else ac,.2)
            cyl((s*(X-1),-30,10.7),(s*(X-1),-1,10.7),.22,laiton); boite((s*10.4,-1.2,0),(s*X,.4,H),ac,.15); boite((s*10.2,-1.3,0),(s*10.5,.5,22.6),laiton,.05)
        boite((-X,-1.2,22.4),(X,.4,H),ac,.15); boite((-X,-30,H),(X,.4,H+1),ac,.1); boite((-X,-30,-.6),(X,.4,0),image('dalles',(1,1),.4),0,uv=5.); boite((-10.4,-.6,-.02),(10.4,.6,.1),laiton,.02)
        cyl((0,-1.25,24.3),(0,-1.45,24.3),2.6,laiton,None,40); cyl((0,-1.4,24.3),(0,-1.5,24.3),2.35,uni('#d9cfae',.5,bruit=.2),None,40)
        boite((10.7,-1.7,8.4),(12.2,-1.2,16.4),laiton,.12)
        for k in range(6): cyl((11.45,-1.7,15.4-k*1.2),(11.45,-1.95,15.4-k*1.2),.38,uni('#1b1512',.3) if k else uni('#5a1a10',.3))
        boite((-3,-13,H-.35),(3,-7,H-.05),uni('#ffffff',emis='#ffd9a0',force=7),.1); S.lampe('AREA',(0,-12,H-.8),(0,-10,0),5200,(1,.8,.55),5); S.lampe('AREA',(0,-29,20),(0,0,14),2600,(1,.82,.6),6); S.fond((.05,.045,.04),.6); S.camera((0,-29.4,12.6),(0,0,12.4),19.5,w=W,h=W*9//16)
S.rend('decors/'+quoi+'.png',SPP,quoi in ('cabine','grille')); print(quoi,round(time.time()-t,1),flush=True)
