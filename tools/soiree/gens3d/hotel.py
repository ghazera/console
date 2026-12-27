# Le couloir de l'hôtel, vu à plat : python hotel.py QUOI LARGEUR SPP   (mur, mur-yeux, porte, plante, plante-morte, chaussures, plateau, main)
from decor import *
quoi=sys.argv[1]; W=int(sys.argv[2]); SPP=int(sys.argv[3]); t=time.time(); S.vide(); sc=bpy.context.scene
def plat(w,h,x=0,z=None,y=-60,pente=0.):
    z=h/2 if z is None else z; a=math.radians(pente); S.camera((x,y*math.cos(a),z-y*math.sin(a)),(x,0,z),50,w=W,h=round(W*h/w)); c=sc.camera.data; c.type='ORTHO'; c.ortho_scale=max(w,h)
def jour(f=1.,k=4200): S.fond((.86,.87,.9),f); S.lampe('AREA',(0,-26,44),(0,0,9),k,(1,.96,.9),14)
bo=bois('#5b3a24','#2c1a0f',(1,1,.07),.42); bo2=bois('#5b3a24','#2c1a0f',(.07,1,1),.42); fonce=bois('#4a2a1a','#20110a',(1,1,.06),.38); fonce2=bois('#4a2a1a','#20110a',(.06,1,1),.38)
def carreaux(c1,c2,joint,w,h,rug=.16,seed=0):
    m=N('car'); p=m.p; c=m.n('ShaderNodeTexCoord'); b=m.n('ShaderNodeTexBrick'); b.offset=0; b.inputs['Scale'].default_value=1; b.inputs['Brick Width'].default_value=w; b.inputs['Row Height'].default_value=h; b.inputs['Color1'].default_value=(*lin(c1),1); b.inputs['Color2'].default_value=(*lin(c2),1); b.inputs['Mortar'].default_value=(*lin(joint),1); b.inputs['Mortar Size'].default_value=.045; b.inputs['Mortar Smooth'].default_value=.25; m.l(c.outputs['UV'],b.inputs['Vector'])
    z=m.n('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=.33; z.inputs['Detail'].default_value=9; m.l(c.outputs['UV'],z.inputs['Vector']); r=m.n('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.36; r.inputs['From Max'].default_value=.6; r.inputs['To Min'].default_value=.55; r.inputs['To Max'].default_value=1.03; m.l(z.outputs[0],r.inputs[0]); x=m.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; m.l(b.outputs['Color'],x.inputs[6]); m.l(r.outputs[0],x.inputs[7]); m.l(x.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rug
    u=m.n('ShaderNodeBump'); u.inputs['Strength'].default_value=1; u.inputs['Distance'].default_value=-.1; m.l(b.outputs['Fac'],u.inputs['Height']); m.l(u.outputs[0],p.inputs['Normal']); return m.m
if quoi=='mur-bains':
    boite((-13,0,0),(13,1,26),carreaux('#d8dccb','#c6ccb9','#5d5f52',1.3,1.3),0,uv=1.); vert=carreaux('#1f5a50','#2a6a5c','#4a4c42',1.3,1.3); boite((-13,-.06,13),(13,.5,15.6),vert,0,uv=1.); boite((-13,-.3,15.6),(13,.5,15.95),uni('#1c4a42',.2),.12); boite((-13,-.3,12.65),(13,.5,13),uni('#1c4a42',.2),.12); boite((-13,-.35,0),(13,.5,1.3),carreaux('#17201d','#1c2724','#4a4c42',1.3,1.3),.0,uv=1.); jour(.9,5200); plat(26,26)
elif quoi=='sol-bains':
    boite((-15,-15,-1),(15,15,0),carreaux('#b9bca9','#a6aa96','#4e5046',.75,.75,.3),0,uv=1.); [boite((s*13.5-1.5,-15,-.5),(s*13.5+1.5,15,.03),carreaux('#1f4a44','#26564e','#3e4038',.75,.75,.3),0,uv=1.) for s in (-1,1)]; S.fond((.9,.9,.9),1.); S.lampe('AREA',(0,0,60),(0,0,0),9000,(1,.97,.92),30); S.camera((0,-.001,60),(0,0,0),50,w=W,h=W); sc.camera.data.type='ORTHO'; sc.camera.data.ortho_scale=30; sc.camera.rotation_euler=(0,0,0)
elif quoi=='porte-bains':
    pe=uni('#5d7a6c',.42,bruit=.45,ech=.55,relief=.12); boite((-4.8,0,0),(4.8,1,21.4),pe,0); boite((-4.2,-.18,.7),(4.2,.2,4.2),uni('#8d8f8a',.35,.9,bruit=.35,ech=1.5),.08); boite((-3.6,-.25,5.4),(3.6,.3,13.),pe,.3); cyl((0,-.3,16.6),(0,.2,16.6),1.9,uni('#7e817c',.3,.9,bruit=.3),None,48); cyl((0,-.34,16.6),(0,-.2,16.6),1.55,uni('#0b1110',.08,spec=.9),None,48); [cyl((x,-.16,z),(x,-.24,z),.13,uni('#8d8f8a',.3,.9),n=10) for x in (-4,4) for z in (.95,2.4,3.9)]; jour(.9,5200); plat(9.4,21.)
elif quoi.startswith('mur'):
    f='damas-yeux' if 'yeux' in quoi else 'damas'; boite((-13,0,8),(13,1,26),image(f,(1,1),.85,.06),0,uv=26/1.6 if 0 else 26.)
    boite((-14,-.25,0),(14,1,9.2),bo,0); boite((-14,-.62,0),(14,1,1.7),bo2,.14); boite((-14,-.5,1.7),(14,1,2),bo2,.12); boite((-14,-.75,9.2),(14,1,9.7),bo2,.16); boite((-14,-.5,8.7),(14,1,9.2),bo2,.12); boite((-14,-.45,24.6),(14,1,25.2),bo2,.15); boite((-14,-.9,25.2),(14,1,26.2),bo2,.2)
    for k in range(-2,2):
        x=-13+6.5*(k+2); a,b=x+.75,x+5.75
        for q in ((a,2.9,a+.42,7.9),(b-.42,2.9,b,7.9)): boite((q[0],-.55,q[1]),(q[2],.2,q[3]),bo,.14)
        for q in ((a,2.9,b,3.32),(a,7.48,b,7.9)): boite((q[0],-.55,q[1]),(q[2],.2,q[3]),bo2,.14)
        boite((a+.75,-.45,3.65),(b-.75,.2,7.15),bo,.3)
    jour(.9,5200); plat(26,26); sc.render.resolution_y=W
elif quoi=='porte':
    boite((-4.8,0,0),(4.8,1,21.4),fonce,0)
    def cadre(x0,z0,x1,z1):
        for q in ((x0,z0,x0+.45,z1),(x1-.45,z0,x1,z1)): boite((q[0],-.32,q[1]),(q[2],.3,q[3]),fonce,.13)
        for q in ((x0,z0,x1,z0+.45),(x0,z1-.45,x1,z1)): boite((q[0],-.32,q[1]),(q[2],.3,q[3]),fonce2,.13)
        boite((x0+.8,-.26,z0+.8),(x1-.8,.3,z1-.8),fonce,.32)
    for s in (0,1): x=-3.7+s*3.9; cadre(x,1.8,x+3.5,8.); cadre(x,14.4,x+3.5,20.1)
    cadre(-3.7,8.6,3.7,9.9+.0) if 0 else None; cadre(-3.7,8.7,3.7,13.7); jour(.9,5200); plat(9.4,21.); 
elif quoi.startswith('plante'):
    mort='morte' in quoi; rr=np.random.default_rng(4); pot=uni('#6a4a2c',.35,.9,bruit=.5,ech=2,relief=.2); cyl((0,0,0),(0,0,4.6),1.9,pot,2.5,36); cyl((0,0,4.6),(0,0,5),2.65,pot,2.65,36); cyl((0,0,4.9),(0,0,5.02),2.45,uni('#1a120c',1.,bruit=.5,relief=.8))
    tige=uni('#4a4a26' if not mort else '#3f3222',.8,bruit=.4); fe=[uni(c,.45,bruit=.35,ech=2.5,spec=.4) for c in (('#2d5130','#3a6236','#264528') if not mort else ('#5a4424','#6b5530','#48381f'))]
    for k in range(26 if not mort else 17):
        a=k*2.4+rr.random()*.5; el=(.25+1.05*rr.random()) if not mort else (.5+.9*rr.random()); L=(7.5+5*rr.random())*(1 if not mort else .85); P=[]; p=np.array([.4*math.cos(a),.4*math.sin(a),4.9]); d=np.array([math.cos(a)*math.cos(math.pi/2-el*.55),math.sin(a)*math.cos(math.pi/2-el*.55),math.sin(math.pi/2-el*.55)]); n=16
        for q in range(n+1): P.append(p.copy()); d=d+np.array([math.cos(a)*.02,math.sin(a)*.02,-(.075+.05*el)*(1 if not mort else 2.1)]); d/=np.linalg.norm(d); p=p+d*L/n; p[2]=max(p[2],.15)
        for q in range(4): cyl(P[q],P[q+1],.12,tige,n=7)
        V=[];F=[]; tr=np.array([-math.sin(a),math.cos(a),0]); lar=(.95+.35*rr.random())*(1 if not mort else .55)
        for q in range(3,n+1):
            u=(q-3)/(n-3); w=lar*math.sin(math.pi*min(1,u*.93+.07))**.7*(1-.25*u); V+=[tuple(P[q]-tr*w+np.array([0,0,.22*w])),tuple(P[q]),tuple(P[q]+tr*w+np.array([0,0,.22*w]))]
        for q in range(n-3): F+=[(q*3,q*3+1,q*3+4,q*3+3),(q*3+1,q*3+2,q*3+5,q*3+4)]
        mesh('f',V,F,fe[k%3],lisse=True)
    if mort:
        for k in range(9): a=rr.random()*6.28; r=2.6+2.6*rr.random(); mesh('t',[(r*math.cos(a)-1,r*math.sin(a)*.4,.06),(r*math.cos(a),r*math.sin(a)*.4-.4,.2),(r*math.cos(a)+1.1,r*math.sin(a)*.4,.07),(r*math.cos(a),r*math.sin(a)*.4+.4,.1)],[(0,1,2,3)],fe[k%3])
    jour(.55,5200); plat(20,17,z=8.2,pente=6)
elif quoi=='chaussures':
    c=uni('#1b1411',.28,bruit=.3,ech=2,spec=.7); c2=uni('#0d0a09',.7); 
    for s in (-1,1):
        x=s*1.05; V=[];F=[];m=22;n=20
        for j in range(m+1):
            u=j/m; y=-2.6+5.2*u; w=(.62+.32*math.sin(math.pi*min(1,(1-u)*1.25)))*min(1,(math.sin(math.pi*min(.97,max(.03,u))))**.5*1.55); h=1.05+1.15*(1/(1+math.exp(-(u-.5)*13))); h*=min(1,((u+.02)*9)**.6)
            for i in range(n): a=2*math.pi*i/n; V.append((x+w*math.cos(a)*(1.05 if math.sin(a)<0 else .92),y,max(.12,h/2+h/2*math.sin(a)*(1 if math.sin(a)>0 else 1))))
        F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)]+[tuple(range(n)),tuple(range(m*n,m*n+n))[::-1]]; mesh('s',V,F,c,lisse=True); boule((x,1.45,2.16),.55,uni('#050404',.95),(.85,1.75,.22)); boule((x,-.2,.12),1.,c2,(.98,2.75,.2))
        for k in range(4): cyl((x-.3,-.55+k*.36,1.5+k*.17),(x+.3,-.55+k*.36+.12,1.52+k*.17),.06,c2,n=8)
    jour(.5,3600); plat(6.4,5.,z=1.15,pente=24)
elif quoi=='plateau':
    m=uni('#b9b4a8',.16,1.); cyl((0,0,.1),(0,0,.28),3.3,m,3.5,48); cyl((-.8,0,.28),(-.8,0,.4),1.9,uni('#e6e0d2',.3),2.05,40); b=boule((-.8,0,.42),1.72,m,(1,1,.78)); boule((-.8,0,1.86),.2,m)
    cyl((1.9,-.9,.28),(1.9,-.9,1.7),.42,verre(),.5); cyl((1.9,-.9,.32),(1.9,-.9,1.),.38,uni('#5a1020',.1)); boite((1.1,-2.5,.28),(2.5,-1.7,.36),uni('#e9e3d6',.9),.03,rot=(0,0,.3)); jour(.5,3600); plat(7.6,4.8,z=.9,pente=24)
S.rend('hotel/'+quoi+'.png',SPP,'mur' not in quoi and 'porte' not in quoi and 'sol' not in quoi); print(quoi,round(time.time()-t,1),flush=True)
