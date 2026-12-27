# Ce que l'on voit par le judas : python perron.py SCENE TAILLE SPP
import sys; from decor import *
quoi=sys.argv[1]; W=int(sys.argv[2]); SPP=int(sys.argv[3]); t=time.time(); S.vide(); V=Vector
eau=quoi=='crue'; neige=quoi=='neige'; radio=quoi=='radio'; brume=quoi=='brume'
b1=bois('#6b5a48','#2e241c',(1,.05,1),.6); b2=bois('#8a8274','#4a4238',(1,1,.06),.7); noir=uni('#15110f',.9,bruit=.3); fer=uni('#2a2a2c',.45,.8,bruit=.4); blanc=uni('#dfe6ee',.75,bruit=.12,ech=1.5,relief=.4)
for i in range(16): boite((-16+i*2,-2,-.6),(-14.08+i*2,14,0),b1,.1)
if neige: sol(.25,-16,16,7,14.2,blanc,24,.25)
boite((-5,2.4,0),(5,7.6,.35),uni('#3b3026',1.,bruit=.6,ech=30,relief=1.),.1)
for x in (-14.5,14.5):
    boite((x-.8,12.4,0),(x+.8,14,26),b2,.12); boite((x*1.0-.35 if x>0 else x-.35,0,9.4),(x+.35,13,10.2),b2,.1)
    for k in range(7): boite((x-.25,1+k*1.8,0),(x+.25,1.5+k*1.8,9.5),b2,.06)
boite((-20,-2,24.5),(20,15,25.4),b2); boite((-20,13,22.6),(20,14.4,24.6),b2)
cyl((3.2,6,24.5),(3.2,6,21.6),.09,fer); cyl((3.2,6,21.8),(3.2,6,20.6),.35,fer,1.7); boule((3.2,6,20.6),.62,uni('#ffd9a0',.3,emis='#ffb060',force=26 if not radio else 14))
sz=-5
for k in range(3): boite((-6,14+k*2.6,-1.6-k*1.6),(6,16.8+k*2.6,-1.1-k*1.6),b1,.1)
terre=uni('#1d2216',1.,bruit=.6,ech=.35,relief=.7) if not neige else blanc
if not radio: sol(sz,-300,300,14,420,terre,70,2.6)
else: sol(sz,-600,600,14,1400,uni('#4a4029',1.,bruit=.7,ech=.25,relief=.8),90,3.)
if not eau:
    pierre=uni('#5a5952',.85,bruit=.4,ech=2,relief=.5) if not neige else blanc
    for k in range(17): q=boite((-3.4+R.uniform(-.5,.5),22+k*4.6,sz-.1),(3.4+R.uniform(-.5,.5),25.6+k*4.6,sz+.35),pierre,.3,(0,0,R.uniform(-.06,.06)))
# La barrière, et son portillon ouvert.
for k in range(-26,27):
    if abs(k)<3: continue
    x=k*3.1; h=9+R.uniform(-.7,.7); boite((x-.75,100,sz),(x+.75,100.4,sz+h),b2,.05,(0,R.uniform(-.05,.05),0))
    if neige: boite((x-.8,99.9,sz+h),(x+.8,100.5,sz+h+.7),blanc,.3)
for s in (-1,1): boite((s*8,100.4,sz+3),(s*84,100.8,sz+3.8),b2); boite((s*8,100.4,sz+7),(s*84,100.8,sz+7.8),b2); boite((s*7.6-.6,99.6,sz),(s*7.6+.6,101,sz+12),b2)
boite((7.6,90,sz+1.5),(8,100,sz+9.5),b2,.1,(0,0,.5))
boite((-12.4,92,sz),(-11.6,92.8,sz+10),b2); boite((-13.6,89.5,sz+10),(-10.4,94.5,sz+12.6),fer,.4)
ec=uni('#17130f',.95,bruit=.5,ech=1.,relief=.6)
if not radio:
    for k,(x,y,h) in enumerate([(-46,72,42),(38,86,50),(-88,150,70),(70,170,76),(-30,210,80),(22,260,90),(120,240,90),(-150,260,90)]): arbre(x,y,h,ec,seed=k+3)
if neige:
    sap=uni('#10201a',1.,bruit=.5,ech=1)
    for k in range(26):
        x=R.uniform(-260,260); y=R.uniform(180,380); h=R.uniform(60,110)
        for i in range(5): cyl((x,y,sz+h*(.12+.17*i)),(x,y,sz+h*(.36+.17*i)),h*.2*(1-i*.17),sap,.2,n=9); cyl((x,y,sz+h*(.2+.17*i)),(x,y,sz+h*(.37+.17*i)),h*.13*(1-i*.17),blanc,.1,n=9)
    # Des pas. Ils viennent, et ne repartent pas.
    pas=uni('#8a97a8',1.)
    for k in range(15): s=(-1)**k; boule((s*1.5+.6*math.sin(k*.4),24+k*5,sz+.6),.9,pas,(.75,1.6,.18),sub=2)
if brume:
    cyl((-34,135,sz),(-34,135,sz+48),.9,fer,.5); cyl((-34,135,sz+48),(-26,133,sz+50),.5,fer); boule((-26,133,sz+49),2.2,uni('#ffe0b0',emis='#ffd090',force=60)); S.lampe('POINT',(-26,133,sz+46),(0,0,0),90000,(1,.78,.5),2.)
if eau:
    m=uni('#0a1214',.06,spec=.9); p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); q=m.node_tree; z=q.nodes.new('ShaderNodeTexNoise'); c=q.nodes.new('ShaderNodeTexCoord'); g=q.nodes.new('ShaderNodeMapping'); g.inputs['Scale'].default_value=(.16,.05,1); q.links.new(c.outputs['Object'],g.inputs[0]); q.links.new(g.outputs[0],z.inputs[0]); z.inputs['Detail'].default_value=4; b=q.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.32; b.inputs['Distance'].default_value=1.; q.links.new(z.outputs[0],b.inputs['Height']); q.links.new(b.outputs[0],p.inputs['Normal'])
    sol(-1.35,-400,400,14.2,600,m)
    # Une chaise qui passe, une bassine, un ballon.
    for a,bb in (((-.2,-.2,-3),(.2,.2,5)),((3.6,-.2,-3),(4,.2,5)),((-.2,3.6,-3),(.2,4,0)),((3.6,3.6,-3),(4,4,0)),((-.2,-.2,0),(4,4,.4)),((-.2,-.2,3.6),(4,.1,4.6))): o=boite(a,bb,b2,.05); c=o.location.copy(); o.location=Vector((17,46,-.8))+Vector((c.x*.9-c.z*.4,c.y,c.z*.9+c.x*.4)); o.rotation_euler=(.1,.42,.3)
    boule((-19,60,-.7),1.6,uni('#8c2a20',.5,bruit=.2)); cyl((-8,120,-2),(-8,120,-.2),4,uni('#9aa4a6',.4,.6))
if radio:
    ex,ey=-210,560
    for s in (-1,1):
        for u in (-1,1): cyl((ex+s*14,ey+u*14,sz),(ex+s*1.4,ey+u*1.4,330),1.1,fer,.5,n=6)
    for k in range(15):
        z0=sz+k*22; r0=14*(1-(z0-sz)/370); z1=z0+22; r1=14*(1-(z1-sz)/370)
        for (a,b0),(c0,d) in (((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))): cyl((ex+a*r0,ey+b0*r0,z0),(ex+c0*r1,ey+d*r1,z1),.5,fer,n=5); cyl((ex+a*r0,ey+b0*r0,z0),(ex+c0*r0,ey+d*r0,z0),.5,fer,n=5)
    for z0 in (110,220,332): boule((ex,ey-3,z0),4.2,uni('#ff2010',emis='#ff1808',force=40))
    herbe=uni('#6a5c38',1.,bruit=.4,ech=.6)
    for k in range(1500): x=R.uniform(-150,150); y=24+R.random()**1.6*260; (abs(x)>7) and cyl((x,y,sz),(x+R.normal(0,1.2),y+R.normal(0,1.2),sz+R.uniform(5,10)),.12,herbe,.02,n=4)
    for k in range(6): cyl((-60+k*2,140+k*130,sz),(-60+k*2,140+k*130,sz+70),1.,ec); cyl((-68+k*2,140+k*130,sz+62),(-52+k*2,140+k*130,sz+62),.6,ec)
S.lampe('AREA',(3.2,6.2,20),(1,12,0),150 if not radio else 80,(1,.6,.32),1.4)
S.lampe('AREA',(-120,330,200),(0,40,0),2.2e6 if not neige else 1.3e6,(.45,.6,.95),60)
S.fond((.03,.045,.075),.55 if not radio else .8)
S.camera((0,0,15.6),(0,10,15.6),fish=26,w=W,h=W); d='decors/perron-'+quoi
S.rend(d+'.png',SPP); print(quoi,round(time.time()-t,1),flush=True)
if not radio: distances(d+'-z.png',300.)
