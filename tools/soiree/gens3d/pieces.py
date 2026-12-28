# Les pièces du manoir, coupées comme une maison de poupée : python pieces.py PIECE,… LARGEUR SPP
import sys,time,os; from decor import *
D=dict; X,Y,H=26,24,34
_l=S.lampe; S.lampe=lambda t,p,v,e,*a,**k:_l(t,p,v,e*4.2,*a,**k)  # tout éclaire plus fort, d'un coup
SANG=lambda: uni('#b01210',.12)
def flaque(x,y,r,z=.04,g=1,mat=None,ax='z'):
    ro=np.random.default_rng(g); n=60; a=np.linspace(0,2*np.pi,n,endpoint=False); q=r*(1+sum(ro.uniform(.05,.22)/k**.6*np.sin(k*a+ro.uniform(0,6)) for k in range(2,9))); P=[(x,y,z)]+[(x+q[i]*math.cos(a[i]),y+q[i]*math.sin(a[i])*.8,z) for i in range(n)]
    if ax=='x': P=[(p[0],y,z+(p[1]-y)) for p in P]
    m=mat or SANG(); mesh('fl',P,[(0,1+i,1+(i+1)%n) for i in range(n)],m)
    for k in range(int(r*3)):
        d,b,s=r*ro.uniform(1.05,1.9),ro.uniform(0,6.28),r*ro.uniform(.02,.1); p=(x+d*math.cos(b),y+d*math.sin(b)*.8,z) if ax=='z' else (x+d*math.cos(b),y,z+d*math.sin(b)); o=boule(p,s,m,(1,1,.05) if ax=='z' else (1,.05,1),sub=2)
def main(x,z,y=-.05,k=1.,rot=0.,mat=None):
    m=mat or SANG(); c,s=math.cos(rot),math.sin(rot); T=lambda a,b:(x+k*(a*c-b*s),y,z+k*(a*s+b*c)); boule(T(0,0),.42*k,m,(1,.06,1.1),sub=2)
    for a,b,l in ((-.42,.34,.62),(-.16,.52,.78),(.12,.52,.74),(.38,.38,.58),(-.6,-.12,.42)): p,q=T(a*.8,b*.7),T(a*1.35,b*.7+l); cyl(p,q,.13*k,m,.11*k,n=8); boule(q,.12*k,m,(1,.1,1),sub=1)
def murs(m,uv=9.,sol_='planches',msol=None,plinthe='#4c4438',plafond=None,uvs=5.):
    if sol_=='planches':
        pr=uni('#8a5232',.4)
        for i in range(12): z0=-Y+i*2.05; boite((-X,z0,-.6),(X,z0+2.,0),pr,.05)
    else: boite((-X-1,-Y,-1),(X+1,1,0),msol,0,uv=uvs)
    boite((-X-1,0,0),(X+1,1,H+1),m,0,uv=uv); [boite((s*X,-Y,0),(s*(X+1),1,H+1),m,0,uv=uv) for s in (-1,1)]; boite((-X-1,-Y,H),(X+1,1,H+1),plafond or uni('#5a4a6a',.95),0)
    if plinthe: pl=uni(plinthe,.6,bruit=.2); boite((-X,-.35,0),(X,0,1.4),pl,.06); [boite((s*X,-Y,0),(s*(X-.35),0,1.4),pl,.06) for s in (-1,1)]
def porte(x,l=9.4,h=21.5,c='#5a4a38'):
    b=uni('#3b3228',.5,bruit=.25); boite((x-l/2-1.1,-.6,0),(x-l/2,.1,h+1.1),b,.12); boite((x+l/2,-.6,0),(x+l/2+1.1,.1,h+1.1),b,.12); boite((x-l/2-1.1,-.6,h),(x+l/2+1.1,.1,h+1.1),b,.12); boite((x-l/2,-.1,0),(x+l/2,.02,h),uni('#020203',1.),0)
    e=bpy.data.objects.new('p',None); bpy.context.scene.collection.objects.link(e); e.location=(x-l/2,-.2,0); bpy.context.view_layer.update(); m=bois('#8a5a34','#744826',(1,1,.08),.42); L=[boite((x-l/2,-.5,.2),(x+l/2,-.1,h),m,.08)]+[boite((x-l/2+1.2,-.68,a),(x+l/2-1.2,-.45,b),m,.15) for a,b in ((2,9.4),(11,19.6))]+[boule((x+l/2-.9,-1.,10),.42,uni('#9a7a3a',.3,1.))]
    for o in L: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    e.rotation_euler=(0,0,-1.18)
def ampoule(x,y,z,e,col=(1,.72,.42),fil=True,r=.6):
    fil and cyl((x,y,H),(x,y,z+.6),.09,uni('#0a0a0a')); boule((x,y,z),r,uni('#ffffff',emis='#ffcf90' if col[2]<.7 else '#dfeaff',force=30.),sub=2); S.lampe('POINT',(x,y,z-r-.4),(0,0,0),e,col,.7)
def fen(x,z,l,h,f=1.):
    b=uni('#2f2a24',.5); boite((x-l/2,-.05,z-h/2),(x+l/2,.02,z+h/2),uni('#05070c',emis='#6f8fd0',force=.7*f),0); [boite((x-l/2-.5 if i==0 else x+l/2,-.5,z-h/2-.5),(x-l/2 if i==0 else x+l/2+.5,0,z+h/2+.5),b,.06) for i in (0,1)]; [boite((x-l/2-.5,-.5,q),(x+l/2+.5,0,q+.5),b,.06) for q in (z-h/2-.5,z+h/2)]; boite((x-.18,-.4,z-h/2),(x+.18,0,z+h/2),b,.04); boite((x-l/2,-.4,z-.18),(x+l/2,0,z+.18),b,.04); S.lampe('AREA',(x,-1.,z),(x*.6,-22,2),1100*f,(.45,.6,1),l*.8)
def pieds(x0,x1,y0,y1,h,m,e=.8): [boite((x,y,0),(x+e,y+e,h),m,.06) for x in (x0,x1-e) for y in (y0,y1-e)]
sombre=lambda: bois('#6a3a24','#532b1a',(1,1,.08),.36); fer=lambda: uni('#26282c',.45,.85,bruit=.5); alu=lambda: uni('#8d9296',.28,.9,bruit=.25,ech=1.5)
def carcasse(x,y,z,k=1.,g=0):
    V=[];n,m=18,22; ro=np.random.default_rng(g)
    for j in range(m+1):
        t=j/m; r=k*(1.1+2.3*math.sin(min(1,t*1.15)*math.pi)**.7*(.75+.45*t))*(1 if j<m else .3)
        for i in range(n): a=2*math.pi*i/n; q=r*(1+.10*math.sin(3*a+t*5+g)+.05*ro.normal()); V.append((x+q*math.cos(a),y+q*.72*math.sin(a),z-t*15*k))
    N_=N('viande'); p=N_.p; c=N_.n('ShaderNodeTexCoord'); w=N_.n('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=1.; w.inputs['Detail'].default_value=8; mp=N_.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.9,.9,.16); N_.l(c.outputs['Object'],mp.inputs[0]); r=N_.n('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*lin('#5a1410'),1); r.color_ramp.elements[1].color=(*lin('#c0917c'),1); r.color_ramp.elements[0].position=.44; r.color_ramp.elements[1].position=.62; N_.l(mp.outputs[0],w.inputs['Vector']); N_.l(w.outputs[0],r.inputs[0]); N_.l(r.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.28; p.inputs['Subsurface Weight'].default_value=.3
    mesh('car',V,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)],N_.m,lisse=True,sub=1); cyl((x,y,H),(x,y,z-.4),.16,fer())
def bougie(x,y,z,h=2.,e=260,r=.32): cyl((x,y,z),(x,y,z+h),r,uni('#cfc3a4',.5),r*.92); boule((x,y,z+h+.5),.22,uni('#ffffff',emis='#ffb050',force=60.),(1,1,2.2),sub=2); e and S.lampe('POINT',(x,y,z+h+1.1),(0,0,0),e,(1,.62,.28),.3)
def rideau(x,z0,z1,l,c,y=-.8,n=40):
    V=[(x-l/2+l*i/n,y+.35*math.sin(i*1.5)+.12*math.sin(i*.6),z) for i in range(n+1) for z in (z0,z1)]; return mesh('rid',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],uni(c,1.,bruit=.35,ech=.8),lisse=True)
def cadre(x,z,l,h,f=None,rot=0.): fr=bois('#6a4f26','#2a1c0c',(1,1,.2),.35); a=boite((x-l/2-.5,-.4,z-h/2-.5),(x+l/2+.5,-.02,z+h/2+.5),fr,.12); b=boite((x-l/2,-.46,z-h/2),(x+l/2,-.4,z+h/2),image(f,(1/l,1/h),.4) if 0 else uni('#1c1a16',.5,bruit=.8,ech=.35),0); a.rotation_euler=b.rotation_euler=(0,rot,0)
def fauteuil(x,y,l,c,cap=0.):
    m=uni(c,.6,bruit=.4,ech=1.4,relief=.3); L=[boite((-l,-3.2,1),(l,3.2,4.4),m,.7),boite((-l,1.8,2),(l,4,12),m,1.),boite((-l-1.4,-3.2,1),(-l+.1,3.4,7),m,.7),boite((l-.1,-3.2,1),(l+1.4,3.4,7),m,.7)]; e=bpy.data.objects.new('f',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    for o in L: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,math.radians(cap))
def chaise(x,y,cap,m):
    L=[boite((sx-.2,-1.7,0),(sx+.2,-1.3,4.5),m,.06) for sx in (-1.7,1.7)]+[boite((sx-.2,1.3,0),(sx+.2,1.7,11),m,.06) for sx in (-1.7,1.7)]+[boite((-2,-1.9,4.5),(2,1.9,5),m,.15),boite((-1.8,1.4,8),(1.8,1.65,10.8),m,.1)]; e=bpy.data.objects.new('f',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    for o in L: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,math.radians(cap))
def carrele(c1,c2,joint,w=3.,h=3.,rug=.2):
    m=N('car'); p=m.p; c=m.n('ShaderNodeTexCoord'); b=m.n('ShaderNodeTexBrick',offset=0.); b.inputs['Scale'].default_value=1.; b.inputs['Brick Width'].default_value=w; b.inputs['Row Height'].default_value=h; b.inputs['Mortar Size'].default_value=.10; b.inputs['Color1'].default_value=(*lin(c1),1); b.inputs['Color2'].default_value=(*lin(c2),1); b.inputs['Mortar'].default_value=(*lin(joint),1); m.l(c.outputs['UV'],b.inputs['Vector'])
    z=m.n('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=.25; z.inputs['Detail'].default_value=9; m.l(c.outputs['Object'],z.inputs['Vector']); r=m.n('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.35; r.inputs['From Max'].default_value=.68; r.inputs['To Min'].default_value=.86; r.inputs['To Max'].default_value=1.; m.l(z.outputs[0],r.inputs[0]); x=m.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1.; m.l(b.outputs['Color'],x.inputs[6]); m.l(r.outputs[0],x.inputs[7]); m.l(x.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rug; return m.m
def brique(c1,c2,joint,k=1.): m=carrele(c1,c2,joint,2.6*k,1.1*k,.9); b=next(x for x in m.node_tree.nodes if x.type=='TEX_BRICK'); b.offset=.5; b.inputs['Mortar Size'].default_value=.1; return m
PORTE=dict(cuisine=-17,bains=17,buanderie=17,froide=-17,biblio=16,salon=-18,chambre=-18,manger=18,cave=17,serre=-18,garage=18,chapelle=-18)
def fait(p):
    S.vide(); S.fond((.03,.04,.06),.5); s=sombre(); f=fer(); a=alu(); K=PORTE[p]
    if p in('cuisine','bains','buanderie','froide'): murs(*{'cuisine':(carrele('#b9c65c','#acba52','#6d7a30'),1.),'bains':(carrele('#63cfc0','#56c0b4','#23757a'),1.),'buanderie':(carrele('#e6ae5e','#dba052','#96602c'),1.),'froide':(carrele('#a6dcf4','#96cfea','#4a8ab4',4.,2.),1.)}[p],'dalle',carrele('#6b5f7c','#4a4160','#2c2440',3.6,3.6,.16),'#2e2a24',uvs=1.)
    if p in('biblio','salon','chambre','manger'): murs(image({'biblio':'damas','salon':'papier','chambre':'papier2','manger':'damas'}[p],(1,1),.85,.12,teinte=None),10.)
    if p=='cave' or p=='garage' or p=='chapelle': murs(brique(*{'cave':('#9a4f3c','#874232','#4a1f20'),'garage':('#8d97ac','#7f899e','#4a5268'),'chapelle':('#857fae','#7771a0','#463f6c')}[p],2. if p=='chapelle' else 1.),1.,'dalle',uni({'cave':'#6a4a44','garage':'#5f6478','chapelle':'#5a5480'}[p],.85),None,plafond=uni('#4a3040',1.))
    if p=='serre': murs(uni('#3f6a5a',.9),9.,'dalle',uni('#6a4630',1.),None,plafond=uni('#0b0f16',.2,emis='#24324c',force=.5))
    porte(K)
    if p=='cuisine':
        boite((-9,-6,0),(25.6,0,9),uni('#2f8a8c',.5),.2); boite((-9.3,-6.4,9),(25.8,0,9.7),bois('#8a5230','#744224',(.2,1,1),.3),.1); [boite((-8.6+i*5.8,-6.2,1),(-3.2+i*5.8,-6,8.4),uni('#3a9c9a',.45),.12) for i in range(6)]; [boule((-4+i*5.8,-6.4,5),.25,f) for i in range(6)]
        cyl((-6,-2.4,26),(23,-2.4,26),.2,f); [(cyl((x,-2.4,26),(x,-2.4,24.6),.08,f),boite((x-.7,-2.5,17.6+(i%3)),(x+.7,-2.4,23),a,.03),boite((x-.28,-2.6,22.6),(x+.28,-2.3,25),s,.05)) for i,x in enumerate((-4,-1.6,.6,2.8))]; [(cyl((x,-2.4,26),(x,-2.4,23),.08,f),cyl((x,-2.4,20.6),(x,-2.4,23),r,f)) for x,r in ((8,1.7),(12.5,2.1),(17,1.5))]
        cyl((5,-3.4,9.7),(5,-3.4,13.6),2.5,f,n=36); boite((14.4,-5.4,9.6),(20.6,-1.4,9.85),a,.1); cyl((17.5,-.8,9.8),(17.5,-.8,14),.22,a); cyl((17.5,-.8,14),(17.5,-3.2,13.4),.2,a)
        t=bois('#a86a3a','#90562c',(.15,1,1),.5); boite((-7,-17.6,8.4),(10,-10.6,9.2),t,.15); pieds(-6.6,9.6,-17.2,-11,8.4,t); boite((-3.4,-16,9.2),(3.2,-12,9.8),bois('#8a6a48','#4a3220',(.2,1,1),.6),.1); o=boite((.6,-14.8,10.2),(1.0,-12.4,12.4),a,.03); o.rotation_euler=(0,.5,.4); boule((-1.2,-14,10.6),1.3,uni('#5a1512',.2,bruit=.4,ech=1.),(1.5,1,.6),bosse=.5); flaque(-.4,-14,2.4,9.84,3)
        boite((14.4,-22,0),(25.6,-12,8.6),uni('#b8b6ac',.35,bruit=.25),.5); boite((14.2,-22.2,8.6),(25.8,-11.8,10),uni('#c4c2b8',.3,bruit=.2),.5); boite((18.6,-22.5,7.4),(21.2,-22.2,8.2),f,.1)
        ampoule(1,-13,23,3400); cyl((1,-13,23.4),(1,-13,26),3.2,uni('#1f2a24',.4,.5),.5,30); flaque(12,-9,1.5,.05,8); 
    if p=='bains':
        boite((-24,-15,0),(-4,-6,.6),uni('#1c1b19'),0) if 0 else None; V=[];n,m=44,14
        for j in range(m+1):
            t=j/m
            for i in range(n):
                q=2*math.pi*i/n; k=(1 if t<.5 else 1-.07); zz=9.4*(t/.5) if t<.5 else 9.4*(1-(t-.5)/.5*.82); w=(.62+.38*min(1,(zz/9.4)**.5)); V.append((-12+10.4*k*w*math.cos(q),-11+4.7*k*w*math.sin(q),1.6+zz+(.9 if math.cos(q)<-.6 and zz>9 else 0)))
        mesh('baignoire',V,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)]+[tuple(m*n+i for i in range(n))],uni('#c9c4b6',.16,bruit=.3,ech=.5),lisse=True); [cyl((-12+sx*6,-11+sy*2.6,0),(-12+sx*6.6,-11+sy*3,2.4),.5,f,.8) for sx in (-1,1) for sy in (-1,1)]
        flaque(-12,-11,7.4,8.9,4); cyl((-22,-11,11),(-22,-11,16),.3,a); cyl((-22,-11,16),(-19.6,-11,15.4),.28,a); cyl((-25,-17,27),(0,-17,27),.16,a); o=rideau(-20.4,1.5,27,9,'#e0d8b0',-17); [main(-20+i*2.4,12-i*2.2,-17.6,1.5,.3) for i in range(2)]
        boite((2.6,-5,8),(10,-.2,10),uni('#c9c4b6',.16,bruit=.3),.5); cyl((6.3,-2.6,0),(6.3,-2.6,8),1.,uni('#b9b4a6',.2),1.3); cyl((6.3,-.8,10),(6.3,-.8,12),.2,a); cyl((6.3,-.8,12),(6.3,-2.6,11.8),.18,a); boite((2.4,-.4,14.4),(10.2,-.1,24),uni('#1b2224',.04,.9),.1); boite((2,-.3,14),(10.6,-.05,24.4),f,.1); flaque(6.3,-2.6,1.8,10.05,5)
        boite((22.6,-13,6),(25.8,-6,7.6),uni('#c9c4b6',.2),.6); boite((23.6,-12,13),(25.8,-7,20),uni('#c9c4b6',.2),.4); cyl((22.4,-9.5,0),(22.4,-9.5,6),1.7,uni('#c9c4b6',.2,bruit=.2)); cyl((12.6,-15,0),(12.6,-15,4.6),2.,uni('#6a6f70',.4,.7,bruit=.3),2.5); ampoule(4,-9,28,3000,(.86,.95,.88)); flaque(3,-15,1.6,.05,9); flaque(-1.5,-12,1.,.05,11)
    if p=='buanderie':
        for i,x in enumerate((-20,-8.4)):
            boite((x-5,-8.6,0),(x+5,-.6,13.4),uni('#bdb9ac',.35,bruit=.3,ech=.6),.5); cyl((x,-8.5,6.4),(x,-9.1,6.4),3.6,a,n=48); cyl((x,-9.05,6.4),(x,-9.2,6.4),2.9,uni('#1a0302' if i else '#0a0a0c',.05,emis='#7a0a06' if i else None,force=.9 if i else 0),n=48); boite((x-4.4,-8.8,11.4),(x+4.4,-8.5,12.8),uni('#3a3a38',.4),.1); cyl((x+3.4,-8.8,12.1),(x+3.4,-9.2,12.1),.5,a)
        flaque(-8,-12,3.4,.05,2); cyl((3.4,-4.4,1),(3.4,-4.4,18),3.4,uni('#8d8a7c',.4,.3,bruit=.4),n=36); cyl((3.4,-4.4,18),(3.4,-4.4,H),.8,f); cyl((5.6,-4.4,18),(5.6,-4.4,H),.4,uni('#7a4a2a',.3,1.)); cyl((3.4,-7.9,8),(3.4,-8.1,8),1.,uni('#e0dccc',.3))
        cyl((-25,-14,25.4),(25,-14,25.8),.07,uni('#aaaaaa')); 
        for x,l,c in ((-15,8,'#a49d8c'),(-4,7,'#9a9384'),(10,9,'#a8a190')): rideau(x,14+(x%3),25.5,l,c,-14)
        [main(9+i*1.8,19-i*1.6,-14.6,1.6,-.3+i*.3) for i in range(2)]; flaque(-4.4,-14.7,1.6,18,5,ax='x'); [boite((20,-22+i*.1,0),(25.6,-16,5.6),bois('#7a5c3a','#3a2818',(1,.3,1),.8),.2) for i in range(1)]; boule((22.8,-19,5.8),2.6,uni('#8a8272',1.,bruit=.4),(1,1,.6),bosse=1.); ampoule(4,-15,28,3000,(1,.86,.6))
    if p=='froide':
        cyl((-26,-10,31),(26,-10,31),.3,a); [carcasse(x,-10+(i%2)*1.6,29.6,.92+.12*(i%3),i) for i,x in enumerate((-7.4,-.6,6.4,13.4,20.6))]; [flaque(x,-10,1.6+(i%2),.05,i) for i,x in enumerate((-7,0,7,14,21))]
        boite((-24,-22,8),(-10,-15.6,8.7),a,.1); pieds(-23.6,-10.4,-21.6,-16,8,a,.5); o=boite((-19.6,-19.8,8.8),(-15,-18.6,9.2),a,.03); boite((-15,-19.6,8.8),(-12.6,-18.8,9.5),s,.1); flaque(-17,-18.6,2.6,8.75,6); boite((-26,-23,10),(-25.6,-14,22),a,.1); [cyl((x,-1,H),(x,-1,0),.4,a) for x in (-10.4,24.6)]; S.lampe('AREA',(2,-14,33),(2,-10,0),4200,(.66,.84,1),14); boite((-10,-13,33.2),(14,-12,33.8),uni('#ffffff',emis='#cfe4ff',force=4.),.1)
    if p=='biblio':
        for x0,x1 in ((-25.6,-13.4),(-12.8,-.6),(0,9.4)):
            boite((x0,-4,0),(x1,-.1,30),s,.1); boite((x0+.5,-4.1,1),(x1-.5,-3.6,29.4),uni('#0a0705',1.),0)
            for j in range(6):
                boite((x0+.4,-4.5,1+j*4.8),(x1-.4,-3.4,1.4+j*4.8),s,.03); x=x0+.7
                while x<x1-1.2:
                    w=R.uniform(.45,1.05); h=R.uniform(2.6,3.9)
                    if R.random()<.9: o=boite((x,-4.7-R.random()*.3,1.4+j*4.8),(x+w,-3.6,1.4+j*4.8+h),uni(['#c0392b','#2f6f9a','#d99a2b','#3f8f4a','#8a4aa0','#c9b48a'][int(R.integers(6))],.75,bruit=.3),.05)
                    x+=w+.06
        for sx in (3.,6.6): cyl((sx,-11,0),(sx,-5,29),.3,s)
        for j in range(9): t=(j+1)/10; cyl((3,-11+6*t,29*t),(6.6,-11+6*t,29*t),.22,s)
        fauteuil(-12,-14.6,3.6,'#c0453a',18); boite((-4.6,-16,0),(-1.4,-13,7),s,.15); cyl((-3,-14.5,7),(-3,-14.5,11.4),.24,uni('#8a6a30',.3,1.)); cyl((-3,-14.5,11),(-3,-14.5,14),2.2,uni('#1f4a34',.5,emis='#2f6a48',force=.5),1.,30); S.lampe('POINT',(-3,-14.5,12),(0,0,0),2600,(1,.74,.44),.7); boule((15,-15,8),3.,uni('#5a4a2c',.4,bruit=.7,ech=.8)); cyl((15,-15,0),(15,-15,5),.4,s); cyl((15,-15,0),(15,-15,.5),2.,s); boite((-20,-21,0),(6,-8,.12),image('tapis',(1,1),1.,.3),0,uv=20.); S.lampe('POINT',(20,-12,26),(0,0,0),700,(1,.7,.45),1.); flaque(-14,-19,1.6,.16,12)
    if p=='salon':
        boite((2,-3.4,0),(20,0,17),brique('#5a463a','#3e3029','#1c1714',.9),.2,uv=1.); boite((1,-4.2,17),(21,0,18.4),s,.2); boite((6,-3.6,0),(16,-.8,10.6),uni('#050302',1.),.2); S.lampe('POINT',(11,-5.,3.4),(0,0,0),1900,(1,.42,.12),1.4); [cyl((7.4+i*1.1,-3,1+.5*(i%2)),(12.4+i*.5,-3.2,1.8+.6*(i%2)),.6,uni('#1a0f08',1.,emis='#ff5a14',force=1.6)) for i in range(4)]; [boule((8.6+i*1.2,-2.6,3+R.random()),.9,uni('#ff8a2a',emis='#ff6a14',force=9.),(.5,.3,1.8),sub=2) for i in range(5)]
        boite((9.6,-.7,23.6),(12.4,-.1,27.4),s,.3); boule((11,-1.8,24.8),1.5,uni('#4a3424',.9,bruit=.3),(.9,1.6,1.1)); 
        for sx in (-1,1):
            q=Vector((11+sx*.7,-1.6,26)); 
            for d in ((sx*2.2,0,1.6),(sx*1.6,-.4,2.4),(sx*-.2,-.3,2.2)): r=q+Vector(d); cyl(q,r,.24,uni('#b9a888',.5),.17); cyl(r,r+Vector((sx*1.1,-.4,.9)),.15,uni('#b9a888',.5),.04); q=r
        fauteuil(-7,-9,7.,'#2f9a68'); fauteuil(21,-17,2.6,'#b0403a',62); boite((-3,-20.4,4),(6,-15,4.6),s,.15); pieds(-2.8,5.8,-20.2,-15.2,4,s,.5); cyl((1,-17.6,4.6),(1,-17.6,7),.55,verre('#ffffff',.05)); boite((-16,-22,0),(14,-7,.12),image('tapis',(1,1),1.,.3),0,uv=22.); cadre(-7,23,9,7.6,rot=.09); cadre(-24.4+6,29,0.1,.1) if 0 else None; ampoule(-24,-5,12.6,900,(1,.7,.42),False,.5); cyl((-24,-5,0),(-24,-5,11.6),.24,f); cyl((-24,-5,11),(-24,-5,14.6),1.9,uni('#a88a5a',.9,emis='#ffb870',force=1.),1.,26); flaque(-13,-16,1.3,.2,15); main(-13.2,14,-.1,1.5,.5)
    if p=='chambre':
        fen(18,18,9,13,1.2); rideau(12.4,3,27,4.4,'#a02c4a'); rideau(23.6,3,27,4.4,'#a02c4a'); cyl((9,-1,27),(26,-1,27),.24,f)
        for sx in (-11,5): 
            for y in (-16,-1.4): cyl((sx,y,0),(sx,y,27),.4,s)
        boite((-11.4,-16.4,26.4),(5.4,-1,27.6),s,.2); boite((-11,-1.4,0),(5,-.6,16),s,.4); boite((-10.6,-16,2.4),(4.6,-1.4,6.6),uni('#8a8272',.95,bruit=.3),.7); V=[];nx,ny=44,40
        for j in range(ny+1):
            for i in range(nx+1): x=-11.2+16.4*i/nx; y=-16.8+12.4*j/ny; b=min(1,max(0,(abs(x+3)-7.2)/1.)); c=min(1,max(0,(-15.6-y)/1.2)); d=max(b,c); z=7.4+.2*math.sin(x*1.7+math.sin(y*.7)*1.4)+.16*math.sin(y*2.1+x)+1.7*math.exp(-((x+3.4+.8*math.sin(y*.4))/2.2)**2); V.append((x,y,z*(1-d)+d*(2.2+.5*math.sin(y*1.7+x))))
        mesh('couv',V,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],uni('#e6d9b8',1.),lisse=True); flaque(-3,-10,3.4,9.35,7); [boite((x-2.8,-5.4,6.6),(x+2.8,-1.8,9),uni('#b5ae9c',1.,bruit=.2),.9) for x in (-7,1)]
        rideau(-10,8,26.6,3,'#a02c4a',-15.8); boite((6.4,-6,0),(10.4,-1.6,7),s,.15); cyl((8.4,-3.8,7),(8.4,-3.8,10.6),.22,f); cyl((8.4,-3.8,10),(8.4,-3.8,13),1.8,uni('#a88a5a',.9,emis='#ffb870',force=2.),1.,26); S.lampe('POINT',(8.4,-5.4,11.6),(0,0,0),2200,(1,.72,.44),.8); boite((-14,-22,0),(10,-9,.12),image('tapis',(1,1),1.,.3),0,uv=20.); boite((20.6,-18,0),(25.6,-8,22),s,.3); boite((20.4,-12.9,1),(20.6,-12.8,21),uni('#050302',1.),0); boule((20.3,-12,11),.3,f)
    if p=='manger':
        t=bois('#7a4228','#66341e',(.12,1,1),.22); boite((-19,-16.4,8.6),(12,-9.6,9.4),t,.2); [cyl((x,y,0),(x,y,8.6),.6,t,.9) for x in (-17,10) for y in (-15,-11)]; [chaise(x,-8,0,s) for x in (-15,-8,-1,6)]; [chaise(x,-18.4,180,s) for x in (-12,2)]
        for i,x in enumerate((-15,-8.6,-2,4.8,9.6)): cyl((x,-14.4,9.4),(x,-14.4,9.6),1.7,uni('#b9b3a2',.25),2.); cl=boule((x,-14.4,9.6),1.7,a,(1,1,.95)) if i!=2 else None; cl and boule((x,-14.4,11.5),.28,a)
        flaque(-2,-14.6,1.6,9.66,5); 
        for x in (-11.6,1.6): cyl((x,-12,9.4),(x,-12,13),.24,uni('#8a6a30',.3,1.)); [ (cyl((x,-12,12),(x+d,-12,13),.14,uni('#8a6a30',.3,1.)),bougie(x+d,-12,13,1.8,300)) for d in (-1.6,0,1.6)]
        cyl((-4,-12,H),(-4,-12,27),.12,f); [ (cyl((-4,-12,26.6),(-4+5*math.cos(q),-12+3*math.sin(q),27.4),.16,uni('#8a6a30',.3,1.)),bougie(-4+5*math.cos(q),-12+3*math.sin(q),27.4,1.4,190)) for q in np.linspace(0,5.2,6)]; cadre(-15,21,8,10); cadre(-3,21.4,9,8,rot=-.07); cadre(7.6,21,6,8.6); boite((-24,-22,0),(18,-4,.12),image('tapis',(1,1),1.,.3),0,uv=26.); boite((-25.8,-14,0),(-22,-3,11),s,.2); flaque(13.6,-17,2.,.2,21)
    if p=='cave':
        [boite((x-.8,-Y,H-2.4),(x+.8,0,H),s,.1) for x in (-17,-3,11,24)]; b=uni('#17181b',.45,.7,bruit=.4); cyl((-14,-6.4,0),(-14,-6.4,19),5.6,b,n=48); cyl((-14,-6.4,19),(-14,-6.4,21.4),5.6,b,2.4,48); cyl((-14,-6.4,21),(-14,-6.4,H),1.6,b); boite((-17,-12.6,5),(-11,-11.6,11),b,.3); boite((-16.2,-12.75,5.8),(-11.8,-12.5,10.2),uni('#1a0802',emis='#ff4a10',force=3.4),.2); [boite((-16.3+i*1.1,-12.95,5.6),(-15.95+i*1.1,-12.7,10.4),b,.03) for i in range(5)]; S.lampe('AREA',(-14,-13.6,8),(-10,-24,0),2600,(1,.36,.1),4)
        w=bois('#8a5a30','#744822',(1,1,.12),.6)
        for i,(x,z) in enumerate(((0,3.6),(7.6,3.6),(3.8,10))): cyl((x,-10,z),(x,-2.,z),3.5,w,n=36); [cyl((x,y,z),(x,y-.4,z),3.6,f,n=36) for y in (-9,-3.4)]; cyl((x,-10.02,z),(x,-10.1,z),3.,w,n=36)
        flaque(4,-12.6,3.,.1,3); cyl((3.8,-10.2,10),(3.8,-11.4,9.8),.3,f); [cyl((x,-9,H),(x,-9,h_),.09,f) or boule((x,-9,h_-.7),.6,f,(.5,.2,1.2)) for x,h_ in ((22.4,20),(24.4,17))]; cyl((-22,-14,0),(-24.6,-9,17),.3,w); boite((-23.2,-15.4,0),(-20.4,-14,4.6),f,.1); boule((-7,-13,.4),3.,uni('#3a3632',1.,bruit=.5),(1.5,1.,.5),bosse=.8); ampoule(8,-13,25,1500,(1,.68,.38))
    if p=='serre':
        [boite((-26+i*6.5-.2,-.3,3),(-26+i*6.5+.2,0,H),f,.04) for i in range(9)]; [boite((-26,-.3,z),(26,0,z+.4),f,.04) for z in (3,12,21,30)]; boite((-12,-.22,3.4),(26,-.16,H),uni('#05070c',.1,emis='#5a78b4',force=.55),0); S.lampe('AREA',(4,-1,20),(0,-24,0),2600,(.45,.62,1),20); b=bois('#8a7040','#745a30',(.2,1,1),.8)
        for x0,x1,y0,y1 in ((-10,24,-7,-1.4),(-24,-6,-22,-16)): boite((x0,y0,6.6),(x1,y1,7.4),b,.1); pieds(x0+.3,x1-.3,y0+.2,y1-.2,6.6,b)
        v=[uni(c,.6,bruit=.4) for c in ('#3f9a3a','#5ab84a','#2f7f4a','#8ac43f')]; te=uni('#6a3a22',.8,bruit=.4)
        for i in range(16):
            x,y=(-8+i*3.2,-4.4) if i<10 else (-22.6+(i-10)*3.,-19); cyl((x,y,7.4),(x,y,9.6),.9,te,1.3)
            for k in range(26): q=R.uniform(0,6.28); l=R.uniform(1.6,4.6); d=Vector((math.cos(q)*.6,math.sin(q)*.4,R.uniform(.3,1.1))); e=Vector((x,y,9.6))+d*l; o=boule(e,.62,v[k%4],(1.,.22,1.7),sub=1); o.rotation_euler=(R.uniform(-1,1),R.uniform(-1,1),q); k%3==0 and cyl((x,y,9.4),e,.07,v[2],n=6)
        for i in range(9):
            x=-24+i*6; z=H
            for k in range(int(R.integers(8,20))): x2=x+R.normal(0,.5); cyl((x,-6-i%3*4,z),(x2,-6-i%3*4,z-1),.09,v[2],n=5); o=boule((x2,-6.1-i%3*4,z-.8),.55,v[(k+i)%4],(1,.25,1.3),sub=1); x=x2; z-=1
        o=boule((8,-14,.2),5.,uni('#231810',1.,bruit=.6,relief=.9),(1.5,.8,.28),bosse=1.); cyl((14.6,-14,0),(16.6,-12.6,13),.28,b); boite((13.6,-14.7,-.4),(15.4,-14.2,2.6),f,.1); ampoule(-4,-13,26,1900,(1,.74,.42)); cyl((-21,-14.4,0),(-21,-14.4,4),1.8,uni('#5a6460',.4,.7,bruit=.4),1.6)
    if p=='garage':
        c=uni('#4a3a7a',.12); boite((-14,-16,3.4),(9,-4,9.4),c,1.2); boite((-12.6,-15,9),(5,-5,15.4),c,1.6); boite((-11.6,-15.3,10),(-3.6,-14.7,14.2),uni('#07090c',.05,emis='#1c2636',force=.3),.5); boite((-2.6,-15.3,10),(3.6,-14.7,14.2),uni('#07090c',.05,emis='#1c2636',force=.3),.5); 
        for x in (-9,4.4): cyl((x,-16.4,2.9),(x,-14.4,2.9),2.9,uni('#0a0a0a',.8),n=40); cyl((x,-16.6,2.9),(x,-16.3,2.9),1.6,a,n=30)
        boite((-14.6,-15.6,3.6),(-13.8,-4.4,5),a,.3); boite((8.8,-15.6,3.6),(9.8,-4.4,5),a,.3); [cyl((9.2,y,7.4),(9.5,y,7.4),.9,uni('#fff2d0',.1,emis='#ffe2a0',force=.6)) for y in (-14,-6)]; flaque(-15,-13,2.4,.1,6); boite((-4,-.4,16),(12,-.1,28),b_(),.1) 
        for i in range(7): x=-3+i*2.2; cyl((x,-.6,26),(x,-.6,19+(i%3)),.22,f); boite((x-.6,-.8,18+(i%3)),(x+.6,-.4,19.6+(i%3)),a if i%2 else f,.1)
        [cyl((-22.4,-8,1+i*2.),(-22.4,-8,2.8+i*2.),3.,uni('#0c0c0c',.8,relief=.4,ech=2.),n=36) for i in range(4)]; boite((12.6,-22,7.4),(25.8,-15,8.4),b_(),.1); pieds(12.8,25.6,-21.8,-15.2,7.4,b_()); boite((17,-20,8.4),(20,-17,11.4),f,.2); cyl((18.5,-21.6,9.6),(18.5,-19.6,9.6),.3,a); flaque(16.4,-19,1.4,8.45,9); boite((-16,-11.6,33),(12,-10.8,33.6),uni('#ffffff',emis='#ffe9c4',force=4.),.1); S.lampe('AREA',(-2,-12,32.6),(-2,-12,0),3600,(1,.88,.68),12)
    if p=='chapelle':
        for x in (4,): 
            g=boite((x-6,-.12,8),(x+6,-.04,30),uni('#0a0a10',.2),0); r_=np.random.default_rng(7)
            for i in range(6):
                for j in range(11): boite((x-6+i*2+.12,-.2,8+j*2+.12),(x-4+i*2-.12,-.1,10+j*2-.12),uni('#200000',.2,emis=['#7a1420','#1c3a7a','#8a5a14','#3a1c5a','#14503a'][int(r_.integers(5))],force=1.3),0)
            boite((x-6.8,-.4,7.2),(x+6.8,0,8),uni('#4a4740',.9),.1); S.lampe('AREA',(x,-1.4,19),(0,-22,0),1700,(.8,.5,.75),10)
        pi=uni('#57534b',.8,bruit=.45,ech=.5,relief=.35); boite((-9,-16,0),(10,-9,6.6),pi,.2); o=boite((-10,-16.8,6.6),(11,-8.2,8.4),pi,.25); o.rotation_euler=(0,0,.10); [boite((-7+i*4.2,-16.2,1.2),(-4.2+i*4.2,-15.9,5.6),pi,.2) for i in range(4)]; [bougie(x,y,z,h_,e) for x,y,z,h_,e in ((-15,-6,0,9,420),(-13,-5,0,6,0),(-11.6,-6.6,0,4,300),(15,-6,0,8,420),(17,-5,0,5,0),(18.6,-7,0,10,420),(-8,-10,8.4,1.6,240),(9,-14,8.4,1.2,240))]; [boite((s_*21-1.4,-10,0),(s_*21+1.4,-1,H),pi,.3) for s_ in (1,)]; flaque(0,-17.8,2.6,.1,14); [cyl((3.4+i*1.4,-16.85,7),(3.4+i*1.4+R.normal(0,.1),-16.7,3.6-R.random()*2),.16,SANG(),.1) for i in range(4)]
    _l('AREA',(-6,-Y-34,40),(0,0,10),{'froide':16000,'serre':17000}.get(p,21000),{'froide':(.7,.86,1),'serre':(.6,.74,1),'bains':(.86,.96,.92)}.get(p,(1,.84,.66)),26)
    S.camera((0,-Y-60,24),(0,0,24),41.54,w=W,h=round(W*34/52)); c=bpy.context.scene.camera; c.rotation_euler=(math.pi/2,0,0); c.data.shift_y=-7/52; c.data.clip_start=59.9
b_=lambda: bois('#6a5236','#33251a',(.3,1,1),.7)
if __name__=='__main__':
    W=int(sys.argv[2])
    for p in sys.argv[1].split(','):
        t=time.time(); fait(p); S.rend(f'crime/piece-{p}.png',int(sys.argv[3])); print('FAIT',p,round(time.time()-t,1),flush=True)
