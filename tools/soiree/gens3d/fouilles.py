# Les endroits à fouiller, les armes, la façade et la table : python fouilles.py NOM,… TAILLE SPP
import restes; from restes import *
def bord(c,l=5.,p=4.,m=None):  # une caisse ouverte, vue du dessus
    m=m or uni(c,.4,bruit=.4,ech=.7); boite((-l,-l,-p-1),(l,l,-p),m,0); [boite(a,b,m,.3) for a,b in (((-l-3,-l-3,-p-1),(-l,l+3,.4)),((l,-l-3,-p-1),(l+3,l+3,.4)),((-l,l,-p-1),(l,l+3,.4)),((-l,-l-3,-p-1),(l,-l,.4)))]; return m
alu=lambda: uni('#8d9296',.28,.9,bruit=.25,ech=1.5)
def cran(o,**k): bpy.ops.object.select_all(action='DESELECT')
def scene(q):
    S.vide(); al=False; v=dict(s=10.4,inc=8,haut=22,e=2600)
    if q=='congel':
        bord('#c9d2d6'); ic=verre('#dff0f6',.25); [boule((x,y,z),r,ic,(1.3,1,.6),bosse=.3) for x,y,z,r in ((-3.4,3,-3.4,1.6),(3.2,-3.2,-3.4,1.7),(3.6,3.4,-3.5,1.3),(-3.2,-3.4,-3.4,1.5))]; 
        for x,y,c,r in ((-2.6,.6,'#2f5a34',.3),(2.8,.9,'#b9b2a2',-.4),(-.6,-3.2,'#6a2420',.1),(.6,3.4,'#3a4a6a',-.2)): o=boite((-1.7,-1.2,-.5),(1.7,1.2,.5),uni(c,.25,bruit=.5,relief=.7,ech=2.),.45); o.location=(x,y,-3.2); o.rotation_euler=(.1,.1,r)
        flaque(0,-.4,2.6,-2.6,3); v.update(torche=(.86,.95,1)) 
    if q=='baignoire':
        n,m=56,18; V=[]
        for j in range(m+1):
            t=j/m; w=(1-(1-t)**2)**.5 if t<.8 else .98+.1*(t-.8)/.2
            for i in range(n): a=2*math.pi*i/n; V.append((3.9*w*math.cos(a),4.9*w*math.sin(a),-3.6+3.8*t**1.6))
        mesh('b',V,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)]+[tuple(range(n))[::-1]],uni('#cfcabb',.12,bruit=.35,ech=.5),lisse=True); boite((-9,-9,-.6),(9,9,-.5),uni('#1c1f1e',.4),0) if 0 else None; bpy.ops.mesh.primitive_torus_add(major_radius=1.,minor_radius=.01,location=(0,0,-20)); 
        for i in range(n): pass
        bo=[(x,y,.2) for x,y in ((-9,-9),(9,-9),(9,9),(-9,9))]; V2=[(4.28*math.cos(2*math.pi*i/n),5.38*math.sin(2*math.pi*i/n),.16) for i in range(n)]+[(5.2*math.cos(2*math.pi*i/n),6.4*math.sin(2*math.pi*i/n),.0) for i in range(n)]+[(16*math.cos(2*math.pi*i/n),16*math.sin(2*math.pi*i/n),-6) for i in range(n)]; mesh('r',V2,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(2) for i in range(n)],uni('#cfcabb',.15,bruit=.3),lisse=True)
        cyl((0,3.1,-2.9),(0,3.1,-2.76),.42,alu()); [cyl((.16*math.cos(a),3.1+.16*math.sin(a),-2.75),(.16*math.cos(a),3.1+.16*math.sin(a),-2.72),.07,uni('#000000',1.)) for a in (0,1.26,2.5,3.8,5)]; flaque(0,-.4,2.2,-3.2,8); [cyl((x,y,.1),(x*.8,y*.8,-2.2),.09,SANG(),.05) for x,y in ((3.8,1.5),(3.7,-1.6),(-3.8,.4),(-3.3,-2.6),(3.3,2.8))]
    if q=='hublot':
        boite((-9,-9,-2),(9,9,0),uni('#b9b5a8',.35,bruit=.3,ech=.5),0); 
        for R0,r0,z,c in ((4.5,.55,.2,alu()),(3.85,.3,.55,uni('#17181a',.5))): bpy.ops.mesh.primitive_torus_add(major_radius=R0,minor_radius=r0,major_segments=80,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(c); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
        cyl((0,0,-.01),(0,0,.06),3.9,uni('#050506',.3),n=64); [cyl((x,y,.06),(x,y,.09),.17,uni('#2a2c2f',.3,.9)) for x in np.arange(-3.4,3.5,.68) for y in np.arange(-3.4,3.5,.68) if math.hypot(x,y)<3.6]; boite((4.2,-.7,.3),(5.4,.7,1.),uni('#2b2d30',.4),.2); flaque(-1,-4.9,1.2,.03,6); [cyl((x,-4.9,.06),(x,-7-R.random()*2,.05),.12,SANG(),.05) for x in (-1.6,-.6,.4,1.1)]
    if q=='froid':
        boite((-9,-9,-3),(9,9,-2),carrele('#aab4b6','#93a0a4','#3a4244',2.,2.,.6),0,uv=1.); f=uni('#6a6e72',.3,.9); cyl((-9,4.6,0),(9,4.6,0),.24,f); cu=[(0,4.6,0),(0,3.4,.1),(.5,2.7,.2),(.4,2.0,.2),(-.2,1.8,.2),(-.55,2.2,.2)]; [cyl(a,b,.13,f,n=10) for a,b in zip(cu,cu[1:])]; [boule(p,.13,f,sub=1) for p in cu]; [cyl((x,9,-1.94),(x+R.normal(0,.2),-9,-1.94),.10+.1*R.random(),SANG(),.05) for x in (-.5,.2,.9)]; flaque(.2,-6,2.,-1.9,6); v.update(torche=(.8,.92,1))
    if q=='carcasse': carcasse(0,0,0,1.,3) if 0 else None; al=True; V=[]
    if q=='carcasse':
        ro=np.random.default_rng(5); n,m=34,34; V=[]
        for j in range(m+1):
            t=j/m; r=(.5+1.75*math.sin(min(1,t*1.1)*math.pi)**.75*(.8+.35*t))*(1 if j<m else .3)
            for i in range(n): a=2*math.pi*i/n; k=r*(1+.13*math.sin(3*a+t*4)+.05*math.sin(t*46)*(1 if math.sin(a)>-.2 else 0)+.03*ro.normal()); V.append((k*math.cos(a),4.9-t*9.6,k*.7*math.sin(a)+1.4))
        m_=uni('#a8685c',.22); N2=m_.node_tree; c=N2.nodes.new('ShaderNodeTexCoord'); z=N2.nodes.new('ShaderNodeTexNoise'); mp=N2.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,.35,1.6); z.inputs['Scale'].default_value=1.5; z.inputs['Detail'].default_value=9; r=N2.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.42; r.color_ramp.elements[1].position=.6; r.color_ramp.elements[0].color=(*lin('#5a1410'),1); r.color_ramp.elements[1].color=(*lin('#cfa48e'),1); N2.links.new(c.outputs['Object'],mp.inputs[0]); N2.links.new(mp.outputs[0],z.inputs['Vector']); N2.links.new(z.outputs[0],r.inputs[0]); N2.links.new(r.outputs[0],N2.nodes['Principled BSDF'].inputs['Base Color'])
        mesh('car',V,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m) for i in range(n)],m_,lisse=True,sub=1); [cyl((-1.7+.0*i,2.2-i*.62,2.55+.12*math.sin(i)),(1.5,2.0-i*.62,2.6+.1*math.sin(i)),.12,uni('#d9c9a8',.35),.10) for i in range(6)]; v.update(torche=(.8,.92,1),s=10.4,fond=.6)
    if q in('niche','livres'):
        s=bois('#3c2718','#170c07',(.12,1,1),.4)
        if q=='niche': boite((-9,-9,-4),(9,9,-3.4),bois('#24160d','#100805',(1,.1,1),.6),0); boite((-9,-4.9,-4),(9,-4.2,1),s,.1); boite((-9,4.2,-4),(9,4.9,1),s,.1); boite((-9,-9,-1),(9,-5,.4),uni('#1a100a',.8),0); boite((-9,5,-1),(9,9,.4),uni('#1a100a',.8),0); bp=[(3.1*math.cos(a)*(1+.14*math.sin(5*a+1)+.08*math.sin(11*a)),.1+3.2*math.sin(a)*(1+.12*math.sin(4*a)),-3.38) for a in np.linspace(0,6.28,60,endpoint=False)]; mesh('trou',bp,[tuple(range(60))],uni('#030202',1.)); [main(x,y,0,1.3,r) if 0 else None for x,y,r in ((-3,2,.2),)]; flaque(.4,-3.2,1.3,-3.36,3); [cyl((x,-3.6,-3.3),(x,-4.2,-.2),.1,SANG(),.08) for x in (-.6,.3,1.1)]
        else:
            al=True; x=-5.
            for i in range(10): w=1.; h=R.uniform(7.2,8.2); boite((x+.02,-4.15,0),(x+w-.02,-4.15+h,3),uni(['#5a1f1a','#2a3c48','#5e4c2e','#30402a','#3e2a42'][i%5],.6,bruit=.35),.14); [boite((x+.06,-4.15+h*t,2.96),(x+w-.06,-4.15+h*t+.12,3.03),uni('#b08a3a',.3,.9),.02) for t in (.12,.2,.8,.88)]; x+=w
            v.update(inc=0,fond=.6)
    if q in('cuir','bourre'):
        if q=='cuir': m=uni('#4a1c16',.32,bruit=.4,ech=1.2,relief=.5); sol(0,-9,9,-9,9,m,60,.25); [boule((x,y,.12),.3,uni('#2a0e0b',.3),(1,1,.5)) for x in (-4.4,4.4) for y in (-4.4,0,4.4)]; [cyl((-.16,-4+i*.5,.3),(.16,-3.8+i*.5,.3),.045,uni('#c9b98a',.7)) for i in range(17)]; flaque(.9,-2.8,1.1,.30,5)
        else: sol(0,-9,9,-9,9,uni('#b9ab8c',1.,bruit=.4,ech=2.,relief=1.),60,.9); [boule((R.uniform(-3,3),R.uniform(-5,5),.4),R.uniform(.7,1.4),uni('#b9ab8c' if i%3 else '#5a120d',1.,bruit=.5,relief=1.,ech=3.),bosse=.8) for i in range(26)]; flaque(0,-.3,2.6,1.1,4)
    if q in('matelas','drap'):
        if q=='matelas': m=uni('#a89f88',.95,bruit=.3,ech=.8,relief=.3); sol(0,-9,9,-9,9,m,50,.2); [boite((x,-9,.12),(x+.35,9,.2),uni('#5f6f80',.95),0) for x in np.arange(-8.4,9,2.1)]; flaque(0,-.4,4.4,.26,4); flaque(1.5,2.6,1.6,.27,7)
        else:
            V=[];n=90
            for j in range(n+1):
                for i in range(n+1): x=-9+18*i/n; y=-9+18*j/n; V.append((x,y,.3*math.sin(x*1.1+1.6*math.sin(y*.5))+.22*math.sin(y*1.7+x*.4)+1.5*math.exp(-(x*x*.5+(y+.4)**2*.16))))
            mesh('d',V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)],uni('#b9b3a4',1.,bruit=.15,ech=.8,relief=.1),lisse=True); q_=uni('#5a0806',.5,bruit=.5,ech=1.); bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(0,-.6,1.2)); o=bpy.context.object; o.scale=(2.,2.4,.75); o.data.materials.append(q_); w=o.modifiers.new('d','DISPLACE'); t=bpy.data.textures.new('t','CLOUDS'); t.noise_scale=.8; w.texture=t; w.strength=.6; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if q=='nappe': sol(0,-9,9,-9,9,uni('#a89f90',.9,bruit=.15,ech=.6,relief=.25),50,.12); cyl((0,0,.1),(0,0,.24),3.2,uni('#c9c4b4',.15),3.7,64); cyl((0,0,.24),(0,0,.27),3.5,uni('#bdb7a6',.12),n=64); [boite((s_*4.6-.1,-2.6,.1),(s_*4.6+.1,2.4,.2),alu(),.05) for s_ in (-1,1)]; flaque(0,-.4,1.7,.30,3); flaque(3.8,-4.6,.8,.16,8)
    if q in('cloche','plat-yeux','plat-doigts'):
        al=True
        if q=='cloche': boule((0,0,.2),3.55,uni('#c9ccd0',.34,.75),(1,1,.9),sub=5); cyl((0,0,3.2),(0,0,3.7),.3,alu()); boule((0,0,3.9),.42,alu()); v.update(s=9.,inc=34,z=1.4)
        if q=='plat-yeux':
            for i,(x,y) in enumerate(((-1.4,.4),(.2,-1.),(1.5,.6),(.1,1.3))): o=boule((x,y,.9),.86,uni('#d8cfc6',.06,bruit=.1),sub=4); d=Vector((R.normal(0,.5),R.normal(0,.5),1.2)).normalized(); boule(tuple(Vector((x,y,.9))+d*.5),.44,uni(['#5a7f8a','#4a3420','#5f7a52','#3a2a18'][i],.05),sub=4); boule(tuple(Vector((x,y,.9))+d*.79),.2,uni('#020202',.03),sub=3); [cyl((x,y,.4),(x+R.normal(0,.7),y-1.1,.2),.09,chair(4.),.04,n=6) for _ in range(3)]
            flaque(0,-.3,2.2,.05,3)
        if q=='plat-doigts':
            m=uni('#c9a08c',.35,bruit=.2,ech=2.); 
            for i in range(6): a=.52+i*.42; p=Vector((2.*math.cos(a)-0,2.1*math.sin(a)-1.6,.4)); d=Vector((math.cos(a),math.sin(a),.1)); a1=p-d*1.4; a2=p-d*.3; a3=p+d*.8; [cyl(b1,b2,r1,m,r2,n=16) for b1,b2,r1,r2 in ((a1,a2,.34,.33),(a2,a3,.33,.27))]; boule(tuple(a2),.345,m); boule(tuple(a3),.27,m); boule(tuple(a3+d*.08+Vector((0,0,.17))),.2,uni('#8a3a3a',.2),(1,1,.5)); boule(tuple(a1),.33,chair(4.),(1,1,1)); cyl(a1,a1-d*.32,.12,os_())
            [boule((R.normal(0,.6),-1.5+R.normal(0,.3),.5),.3,uni('#2f5a24',.6,bruit=.5,relief=.8,ech=4.),bosse=.4) for _ in range(9)]; flaque(0,-1.4,1.8,.05,5)
        v.setdefault('s',9.); v.update(fond=.6)
    if q in('cendres','terre','terre-dessus'):
        c,c2={'cendres':('#2a2724','#0c0a09'),'terre':('#2a1c12','#120b07'),'terre-dessus':('#4a3422','#2a1c12')}[q]; sol(-1.4 if q!='terre-dessus' else 0,-9,9,-9,9,uni(c,1.,bruit=.6,ech=2.,relief=1.),70,.5)
        if q=='cendres': [boule((R.uniform(-5,5),R.uniform(-5,5),-1.1),R.uniform(.3,.8),uni(c2,.9,bruit=.5,relief=1.,ech=4.,emis='#ff4a10' if i%5==0 else None,force=.7 if i%5==0 else 0),bosse=.35,sub=2) for i in range(70)]; [boite((x,-9,-.4),(x+.4,9,0),uni('#17181b',.5,.7),.1) for x in (-6.4,6)]
        if q=='terre': [cyl((x,y,-1.2),(x+R.normal(0,2),y+R.normal(0,2),-1.0),.09,uni('#6a5038',.8),.03,n=7) for x,y in R.uniform(-5,5,(22,2))]; [ [cyl((x+.24*k,y+.2*math.sin(k*1.1+x),-1.),(x+.24*(k+1),y+.2*math.sin((k+1)*1.1+x),-1.),.12,uni('#b0705c',.2),n=8) for k in range(7)] for x,y in ((-3.6,2.8),(2.4,-3.2),(1.2,3.6))]; flaque(0,-.2,2.4,-.95,6); [boule((R.uniform(-5,5),R.uniform(-5,5),-1.),R.uniform(.2,.6),uni('#3a2a1c',1.,bruit=.5,relief=1.),bosse=.2,sub=2) for _ in range(40)]
        if q=='terre-dessus': [boule((R.uniform(-6,6),R.uniform(-6,6),.1),R.uniform(.2,.7),uni('#4a3422',1.,bruit=.5,relief=1.),bosse=.25,sub=2) for _ in range(90)]; [boule((R.uniform(-5,5),R.uniform(-5,5),.4),.4,uni('#5a4424' if _%2 else '#6a3a1a',.7),(1.5,.8,.12),sub=2) for _ in range(16)]
    if q=='coffre': bord('#141518',5.,3.4,uni('#17181b',.9,bruit=.4,relief=.3)); o=boite((-3.8,-2.8,-3.4),(3.6,2.6,-2.7),uni('#4a4436',1.,bruit=.5,relief=.8,ech=2.),.4); o.rotation_euler=(0,0,.12); flaque(0,-.6,2.9,-2.62,6); cyl((-4.2,3.6,-3),(3.6,4.2,-3),.22,alu()); boite((3.4,-4.4,-3.4),(4.8,-1.6,-2.),uni('#6a1a14',.4),.2)
    if q=='capot': boite((-6.4,-6.4,-1),(6.4,6.4,0),uni('#4a1512',.22,.2,bruit=.3),1.); boite((-1.7,-4.9,0),(1.7,-3.9,.16),uni('#c9c4b2',.4),.05); [boite((-1.4+i*.42,-4.65,.15),(-1.14+i*.42,-4.15,.2),uni('#17181a',.5),.02) for i in range(7)]; cyl((0,-2.6,0),(0,-2.6,.3),.42,alu()); flaque(2.6,-3.4,.7,.02,4); [cyl((3.,y,.03),(3.4,y-1.3,.03),.09,SANG(),.03) for y in (-3.4,-3.9)]; al=True
    if q=='tombe': m=uni('#6a655a',.9,bruit=.5,ech=.6,relief=.5); bord('',4.2,4.,m); [cyl((R.uniform(-3,3),R.uniform(-3,3),-3.8),(R.uniform(-3,3),R.uniform(-3,3),-3.7),.16,os_(),.12) for _ in range(12)]; boule((-2.4,2.2,-3.2),.9,os_(),(1,1.15,.9)); [boule((-2.7+i*.62,1.75,-2.48),.23,uni('#050302',1.)) for i in (0,1)]; flaque(.3,-.6,2.6,-3.6,5)
    if q=='dalle': m=uni('#77726a',.85,bruit=.5,ech=.5,relief=.45); boite((-5.6,-5.6,-1),(5.6,5.6,0),m,.3); [boite(a,b,m,.08) for a,b in (((-4.6,-4.6,0),(4.6,-4.1,.2)),((-4.6,4.1,0),(4.6,4.6,.2)),((-4.6,-4.1,0),(-4.1,4.1,.2)),((4.1,-4.1,0),(4.6,4.1,.2)))]; cyl((0,.4,0),(0,.4,.2),1.5,m,n=48); cyl((0,.4,.2),(0,.4,.22),1.1,uni('#4a463f',.9,bruit=.4),n=48); [cyl((-3+i*1.4,-5.2,.02),(-3.2+i*1.4,-3.6-R.random(),.02),.1,SANG(),.05) for i in range(4)]; al=True; [main(x,y,0) if 0 else None for x,y in ()]
    v['fond']=v.get('fond',.45); vue(**v); S.rend(f'crime/f-{q}.png',SPP,al)
def arme(q):
    S.vide(); fer=uni('#8d9296',.22,1.,bruit=.35,ech=1.5); noir=uni('#17181a',.45,bruit=.2); s=bois('#6a3f22','#2c160a',(1,.1,1),.4); rg=uni('#8a1f16',.35,bruit=.3); or_=uni('#c98a1c',.35,bruit=.2); L=8.6
    if q=='hachoir': boite((-1.4,-.6,-.05),(1.5,3.4,.05),fer,.03); cyl((1.,2.9,.0),(1.,2.9,.07),.24,uni('#020202')); cyl((-.2,-.6,0),(-.2,-3.6,0),.36,s,.42); [cyl((-.2,y,.3),(-.2,y,.46),.12,fer) for y in (-1.4,-2.6)]; flaque(-.6,1.6,.9,.07,3)
    if q=='rasoir': o=boite((-.42,0,-.04),(.42,3.5,.04),fer,.03); cyl((0,0,-.1),(0,0,.1),.24,fer); a=1.9; d=Vector((math.sin(a),math.cos(a),0)); [cyl(Vector((0,0,z)),d*3.6+Vector((0,0,z)),.22,uni('#1f1512',.2,bruit=.4),.26) for z in (-.1,.1)]; flaque(.1,2.6,.5,.06,5); L=8.
    if q=='tronconneuse': boite((-3.2,-1.3,-.7),(.4,1.3,.7),or_,.4); boite((-3.6,1.1,-.25),(-.4,1.6,.25),noir,.2); boite((-3.8,-1.,-.3),(-3.2,1.5,.3),noir,.2); boite((.3,-.42,-.09),(5.2,.42,.09),fer,.09); [boite((.4+i*.32,s_*.42-.0,-.12),(.56+i*.32,s_*.42+s_*.2,.12),noir,.02) for i in range(15) for s_ in (-1,1)]; cyl((-1.6,0,.7),(-1.6,0,.9),.7,noir,.6); flaque(3.6,0,.8,.12,3); L=10.4
    if q=='scie': cyl((0,-.6,-.06),(0,-.6,.06),2.3,fer,n=60); [boite((2.2,-.12,-.07),(2.6,.12,.07),fer,.02).__setattr__('matrix_world',Matrix.Translation((0,-.6,0))@Matrix.Rotation(i*2*math.pi/30,4,'Z')@Matrix.Translation((2.4,0,0))) for i in range(30)]; boite((-2.4,-.4,.1),(2.5,2.,.9),rg,.5); boite((-.8,1.8,.2),(1.6,2.5,.8),noir,.25); cyl((0,-.6,.0),(0,-.6,1.),.4,noir); flaque(-.6,-2.,.7,.09,4)
    if q=='pic': cyl((0,-.6,0),(0,3.8,0),.16,fer,.015); cyl((0,-.6,0),(0,-3.4,0),.46,s,.36); cyl((0,-.55,0),(0,-.85,0),.5,fer); flaque(.02,2.6,.24,.14,3); [boule((0,3-i*.4,.1),.09,SANG()) for i in range(5)]
    if q=='crochet': P=[(0,3.2),(0,1.),(0,-.4),(.5,-1.5),(1.4,-1.7),(2.,-.9),(1.9,0)]; [cyl((*a,0),(*b,0),.22*(1-.12*i),fer,.22*(1-.12*(i+1)),n=14) for i,(a,b) in enumerate(zip(P,P[1:]))]; [boule((*p,0),.22*(1-.12*i),fer) for i,p in enumerate(P[:-1])]; cyl((-1.6,3.2,0),(1.6,3.2,0),.36,s); boule((1.8,-.4,.15),.2,SANG()); L=8.
    if q=='perceuse': boite((-2.4,.2,-.7),(1.2,1.9,.7),uni('#1f5a6a',.4,bruit=.2),.4); cyl((1.2,1.05,0),(2.2,1.05,0),.55,noir,.34); cyl((2.2,1.05,0),(4.4,1.05,0),.14,fer,.10); boite((-2.,-3.,-.5),(-.7,.4,.5),noir,.35); boite((-.75,-.8,-.2),(-.3,.1,.2),rg,.1); flaque(3.6,1.05,.3,.12,4); L=9.4
    if q=='cloueuse': boite((-2.2,.6,-.7),(1.6,2.2,.7),or_,.5); boite((-1.9,-2.6,-.45),(-.7,.8,.45),noir,.35); o=boite((.7,-2.6,-.35),(1.3,1.,.35),fer,.12); boite((1.4,.4,-.35),(2.1,1.8,.35),noir,.15); [cyl((2.1,y,0),(2.9,y,0),.06,fer) for y in (.8,)]; flaque(1.9,.7,.4,.37,5)
    if q=='masse': cyl((0,-3.6,0),(0,2.6,0),.3,s,.26); boite((-1.6,1.9,-.75),(1.6,3.4,.75),uni('#3a3c40',.4,.9,bruit=.4),.2); flaque(1.1,2.7,.7,.77,3); boule((1.6,2.6,0),.4,chair(4.),(.4,1.2,1),bosse=.1)
    if q=='fer': V=[(-2.4,-1.3,0),(1.2,-1.2,0),(3.,0,0),(1.2,1.2,0),(-2.4,1.3,0)]; mesh('f',V+[(x*.9,y*.85,.9) for x,y,_ in V],[(4,3,2,1,0),(5,6,7,8,9)]+[(i,(i+1)%5,5+(i+1)%5,5+i) for i in range(5)],fer,bev=.12); boite((-1.8,-.4,2.1),(1.4,.4,2.6),s,.2); boite((-1.7,-.3,.9),(-1.2,.3,2.2),noir,.1); boite((.8,-.3,.9),(1.3,.3,2.2),noir,.1); flaque(1.6,-.2,.7,.93,3); L=7.4
    if q=='broyeur': mesh('t',[(-2.4,3.6,-1.2),(2.4,3.6,-1.2),(2.4,3.6,1.2),(-2.4,3.6,1.2),(-1.,1.4,-.8),(1.,1.4,-.8),(1.,1.4,.8),(-1.,1.4,.8)],[(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],uni('#2a5a2c',.4,bruit=.3),bev=.05); boite((-1.6,-1.2,-1),(1.6,1.6,1),noir,.3); boite((-1.2,-.4,.9),(1.2,.9,1.1),uni('#2a5a2c',.4),.1); [cyl((x,-1.2,0),(x*1.5,-3.4,0),.16,fer) for x in (-1.2,1.2)]; [cyl((x-.15,-3.4,-.0),(x+.15,-3.4,0),.55,noir) for x in (-1.8,1.8)]; flaque(0,-.8,.9,1.02,4); [boule((R.normal(0,.4),-1.9+R.normal(0,.3),.6),.24,chair(4.),bosse=.08) for _ in range(7)]
    if q=='moulin': cyl((-1.7,.3,0),(1.7,.3,0),1.,fer,n=40); cyl((1.7,.3,0),(2.1,.3,0),1.15,fer,n=40); cyl((2.1,.3,0),(2.14,.3,0),.95,uni('#050505',.6),n=40); cyl((-.3,1.,0),(-.3,3.,0),.6,fer,1.2,36); boite((-3.2,-1.4,-1.),(-1.6,1.3,1.),uni('#b9b4a6',.4,bruit=.3),.3); boite((-3.2,-3.,-1.),(1.2,-1.4,1.),uni('#b9b4a6',.4,bruit=.3),.3); [cyl((2.1,.3+.5*math.cos(a),.5*math.sin(a)),(2.7,-.4+.5*math.cos(a)-R.random(),.5*math.sin(a)),.13,chair(4.),.11,n=8) for a in np.linspace(0,6.28,8)]; L=9.
    e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o is not e and o.parent is None: o.parent=e
    e.rotation_euler=(0,0,-.5 if q not in('fer','broyeur','moulin','scie') else 0); vue(L,26 if q not in('fer',) else 40,18,e=2600,fond=1.,z=.2); S.rend(f'crime/a-{q}.png',SPP,True)
def corps_table():
    fait_=__import__('pieces').fait; import pieces; pieces.W=T; k=S.lampe; S.lampe=lambda t,p,v,e,*a,**kk:k(t,p,v,e*3.4,*a,**kk); fait_('manger'); S.lampe=k
    for o in list(bpy.data.objects):  # on débarrasse : plats, cloches, chaises de devant
        if o.type=='MESH' and o.parent is None and -19<o.location.x<13 and -16<o.location.y<-13.2 and 9.3<o.location.z<12.2 and max(o.dimensions)<5: bpy.data.objects.remove(o)
    for o in list(bpy.data.objects):  # le chandelier de gauche cachait le cou
        if o.type=='MESH' and o.parent is None and abs(o.location.x+11.6)<3 and abs(o.location.y+12)<.6 and 9.3<o.location.z<17: bpy.data.objects.remove(o)
    for o in list(bpy.data.objects):
        if o.type=='EMPTY' and o.location.y<-17: [bpy.data.objects.remove(c) for c in list(o.children)]
    av={o.name for o in bpy.data.objects}; c={**V0,'ensang':.4,'sang_ech':.9,'mouille':.3,'pose':{**pose.DEBOUT,**__import__('suspects').MORT,'upperarm01.L':(0,-30,0),'lowerarm01.L':(10,-20,0),'upperarm01.R':(0,20,0),'lowerarm01.R':(-30,0,0),'upperleg01.R':(-4,-8,0),'lowerleg01.R':(6,0,0)},'habit':{'col':'#27303f','maille':'toile','bas':-3.2,'jupe':-4.2,'pantalon':'#1b1c20','pieds':'#120e0c','ep':.16,'plis':.13}}; C.SANG=.36; h=C.humain(c); v=C.forme(c)
    for o in list(bpy.data.objects):
        if o.name not in av and not o.name.startswith(('habit','pantalon','pan','Sphere')): bpy.data.objects.remove(o)
    X=h['X']
    for o in list(bpy.data.objects):
        if o.name not in av and o.name.startswith('Sphere') and (o.location.z>-2 or o.location.x>0): bpy.data.objects.remove(o)
    D=C.D; wt=np.append(np.maximum(poids_(('head','neck','jaw','tongue','oris','levator','orbicularis','temporalis','risorius','special','oculi','eye')),0),0); 
    if pose._p is None: pose._p=pose.poids()
    n_,W_=pose._p; k1=[i for i,x in enumerate(n_) if x.startswith(('head','neck02','neck03','jaw','tongue','oris','levator','orbicularis','temporalis','risorius','special','oculi','eye'))]; k2=[i for i,x in enumerate(n_) if x.endswith('.L') and x.startswith(('finger','metacarpal','wrist'))]; k3=[i for i,x in enumerate(n_) if x.endswith('.L') and x.startswith(('foot','toe'))]; w=np.append(W_[:,k1+k2+k3].sum(1),0); g=(D['g']==0)&(w[D['f']].max(1)<.5); V,Fa,ft,u=C.extrait(v,g); C.objet('bout',V,Fa,D['vt'],ft,C.peau(c,v),sub=1); ro=np.random.default_rng(3)
    for b in boucles(Fa)[:3]:
        P=V[b]; ce=P.mean(0); n=np.linalg.svd(P-ce)[2][2]; n=n if np.dot(n,V.mean(0)-ce)<0 else -n; k=len(b); r=np.linalg.norm(P-ce,axis=1).mean(); A=np.concatenate([P*1.,ce+(P-ce)*.9+n*.02,ce+(P-ce)*.5+n*(.06+ro.normal(0,.04*r,k))[:,None],ce[None]+n*.05]); mesh('c',A,[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(2) for i in range(k)]+[(2*k+i,2*k+(i+1)%k,3*k) for i in range(k)],chair(),lisse=True); cyl(ce-n*.1,ce+n*.42*r+n*.1,.24*r,os_())
    print(sorted(o.name for o in bpy.data.objects if o.name not in av)); L=[o for o in bpy.data.objects if o.name not in av and o.parent is None and o.type!='LIGHT']; e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
    for o in L: o.parent=e
    zz=float(np.percentile(V[:,1],98)); e.rotation_euler=(math.radians(-90),0,math.radians(90)); e.location=(-4.6,-13.2,9.5+zz)
    [flaque(x,y,r,9.44,g_) for x,y,r,g_ in ((-11,-13,2.6,3),(-3,-14.4,2.4,5),(2,-12.4,2.,8),(6.6,-13,1.4,2))]; [cyl((x,-16.42,9.3),(x+R.normal(0,.1),-16.45,8.4-R.random()*6),.13,SANG(),.07) for x in np.linspace(-13,-1,13)]; flaque(-9,-18.6,3.4,.2,9); flaque(-3,-19,2.2,.2,12)
    S.lampe('SPOT',(-4,-14,32),(-5,-13,9),52000,(1,.86,.66),1.4,math.radians(44)); S.camera((-24,-36,21.5),(-6.2,-12.6,10.2),44,w=T,h=T*9//16); S.rend('crime/table.png',SPP)
def dehors_():
    S.vide(); S.fond((.05,.075,.13),.55); p=brique('#4a463f','#37342f','#1a1917',1.3); t=uni('#17181c',.6,bruit=.5,ech=.4); he=uni('#1a2016',1.,bruit=.7,ech=.7,relief=.9); sol(0,-160,160,-60,140,he,60,1.4); f_=lambda x,z,l=4.6,h=8.,on=1.,y=-.06: (boite((x-l/2-.6,y-.5,z-h/2-.6),(x+l/2+.6,y,z+h/2+.6),uni('#2a2824',.8),.1),boite((x-l/2,y-.62,z-h/2),(x+l/2,y-.5,z+h/2),uni('#0a0c10',.1,emis='#ffb45a' if on else '#33456a',force=5.*on if on else .35),0),boite((x-.18,y-.8,z-h/2),(x+.18,y-.6,z+h/2),uni('#17140f'),.02),boite((x-l/2,y-.8,z-.16),(x+l/2,y-.6,z+.16),uni('#17140f'),.02))
    def toit(x0,x1,y0,y1,z,h): mesh('t',[(x0-1,y0-1,z),(x1+1,y0-1,z),(x1+1,y1,z),(x0-1,y1,z),(x0+(x1-x0)*.28,(y0+y1)/2,z+h),(x1-(x1-x0)*.28,(y0+y1)/2,z+h)],[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4)],t)
    def pignon(x,l,z,h,y): mesh('p',[(x-l/2,y,z),(x+l/2,y,z),(x,y,z+h)],[(0,1,2)],p,[(0,0),(l,0),(l/2,h)]); mesh('p2',[(x-l/2-1,y-1,z-.8),(x,y-1,z+h+.8),(x+l/2+1,y-1,z-.8),(x-l/2-1,y+24,z-.8),(x,y+24,z+h+.8),(x+l/2+1,y+24,z-.8)],[(0,1,4,3),(1,2,5,4)],t)
    boite((-46,0,0),(46,30,34),p,0,uv=1.); toit(-46,46,0,30,34,19); [ (boite((x-9,-6,0),(x+9,4,38),p,0,uv=1.),pignon(x,18,38,14,-6)) for x in (-36,36)]; cyl((0,-4,0),(0,-4,46),8,p,n=40); cyl((0,-4,46),(0,-4,66),9.4,t,.1,40); [boite((x,10,40),(x+5,15,64),p,.1,uv=1.) for x in (-24,18)]
    on={(-36,26):1,(-36,10):0,(36,26):0,(36,10):1,(-19,25):0,(-13,25):0,(13,25):1,(19,25):0,(-19,9):1,(-13,9):0,(13,9):0,(19,9):1}
    [f_(x,z,on=o,y=(-6 if abs(x)>30 else 0)) for (x,z),o in on.items()]; f_(0,26,3.6,9,.0,-12) ; f_(-36,42,2.6,4,0,-6); f_(36,42,2.6,4,0,-6); boite((-3.4,-12.6,0),(3.4,-11.8,13),bois('#2c1a10','#120a06',(1,1,.1),.5),.2); boite((-5,-16,0),(5,-11,1.4),uni('#4a4740',.9),.1)
    for x,y,h,g in ((-64,-20,46,1),(62,-26,50,2),(-84,4,56,3),(86,8,54,4),(-50,-46,40,7)): arbre(x,y,h,uni('#0c0b0a',1.),g,g)
    for i in range(23):
        x=-66+i*6; 
        if abs(x)>9: cyl((x,-52,0),(x,-52,11),.24,uni('#08090b',.5,.6)); boule((x,-52,11.4),.4,uni('#08090b',.5)); [cyl((x+k_,-52,0),(x+k_,-52,9.6),.12,uni('#08090b',.5,.6),n=8) for k_ in (1.5,3,4.5)]; boite((x,-52.1,8.4),(x+6,-51.9,8.8),uni('#08090b',.5),0)
    S.lampe('AREA',(-90,-60,110),(0,0,20),260000,(.5,.64,1),30); S.lampe('AREA',(40,70,90),(0,0,30),90000,(.5,.64,1),30); S.lampe('POINT',(0,-19,9),(0,0,0),2600,(1,.7,.4),1.); S.camera((-14,-122,7),(0,0,29),34,w=T,h=T*9//16); S.rend('crime/dehors.png',SPP)
if __name__=='__main__':
    restes.T=T=int(sys.argv[2]); restes.SPP=SPP=int(sys.argv[3])
    for q in sys.argv[1].split(','):
        t=time.time()
        try: (corps_table() if q=='table' else dehors_() if q=='dehors' else arme(q[2:]) if q[:2]=='a-' else scene(q)); print('FAIT',q,round(time.time()-t,1),flush=True)
        except Exception as ex: import traceback; traceback.print_exc(); print('RATE',q,ex,flush=True)
