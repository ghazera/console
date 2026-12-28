# Les gens du manoir, en entier, de trois quarts : python suspects.py QUI POSES HAUTEUR SPP   (poses : « m0..m7,debout,mort,portrait,sang,dos »)
import sys,math,time,os; sys.path.insert(0,'.')
import scene as S, corps as C, pose, bpy, numpy as np
from mathutils import Vector
from debout import marche
from tout import EX
B=dict
M=lambda col,**k: B({'col':col,'maille':'toile','bas':-3.6,'pantalon':'#1c1d21','pieds':'#120e0c','ep':.18,'plis':.13},**k)
F=lambda col,**k: B({'col':col,'maille':'toile','bas':-2.6,'pantalon':'#15120f','pieds':'#100c0a','ep':.13,'plis':.11,'jupe':-5.2},**k)
# cheveux (noir, clair, gris), taille, et ce que chacun porte : lunettes, gants ou foulard rouge
Q=dict(
 veuve=B(genre=0,age=.42,peau={'caucasian':1},muscle=.35,poids=.35,traits={'head/head-oval':.6,'cheek/*-cheek-bones-incr':.7},teint='#dcbcac',levres='#6a1a20',iris='#3c3a38',cheveux='#0a0809',coiffure='arriere',long=1.1,sourcil=.7,cernes=.9,habit=F('#0d0d10',echarpe='#a3121a'),graine=31,t=.92),
 chirurgien=B(genre=1,age=.4,peau={'african':.85,'caucasian':.15},muscle=.5,poids=.42,traits={'head/head-oval':.4,'cheek/*-cheek-bones-incr':.5,'chin/chin-height-incr':.3},teint='#5a3826',levres='#43241f',iris='#24160d',cheveux='#0b0908',long=.1,meches=2400,brins=12,barbe=.5,barbe_l=.03,rouge=.25,habit=M('#c9cfcd',col_c='#7f9aa0',jupe=-5.),gants='#1f6d8c',graine=9,t=1.05),
 pharmacienne=B(genre=0,age=.36,peau={'asian':1},muscle=.4,poids=.4,traits={'head/head-round':.3,'mouth/mouth-scale-horiz-decr':.3},teint='#d0a684',iris='#20150e',cheveux='#0a0808',coiffure='long',long=1.3,raie=-.1,front=.6,sourcil=.7,lunettes='#20242a',habit=F('#8fa39a',col_c='#d8d2c4'),graine=21,t=.9),
 boucher=B(genre=1,age=.4,peau={'caucasian':.85,'asian':.15},muscle=.72,poids=.85,traits={'head/head-square':.7,'nose/nose-scale-horiz-incr':.5,'eyebrows/eyebrows-trans-down':.6,'neck/neck-double-incr':.5},teint='#bd8064',iris='#2f2217',cheveux='#120d0a',long=.12,meches=2400,brins=12,barbe=1.2,barbe_l=.09,sourcil=1.4,habit=M('#b9b0a2',col_c='#6a2420',jupe=-4.8),gants='#14100f',graine=27,t=1.06),
 comtesse=B(genre=0,age=.5,peau={'caucasian':1},muscle=.45,poids=.3,traits={'head/head-oval':.8,'nose/nose-scale-vert-incr':.4,'chin/chin-height-incr':.4,'cheek/*-cheek-bones-incr':.8},teint='#e0b9a6',levres='#8a2a2c',iris='#7fa0b5',cheveux='#c2a468',coiffure='arriere',long=1.4,sourcils='#8a6f48',sourcil=.6,habit=F('#23402f',echarpe='#a3121a'),graine=15,t=1.04),
 violoniste=B(genre=0,age=.12,peau={'caucasian':1},muscle=.35,poids=.33,traits={'cheek/*-cheek-volume-incr':.3,'nose/nose-point-up':.6,'eyes/*-eye-scale-incr':.4},teint='#e4bca8',iris='#5f7a52',cheveux='#7a2f10',sourcils='#6a2f16',coiffure='long',long=1.9,raie=0.,ondule=.16,sourcil=.6,rouge=.8,habit=F('#2b2438',col_c='#2b2438'),gants='#0e0c10',graine=24,t=.9),
 heritier=B(genre=1,age=.16,peau={'caucasian':1},muscle=.4,poids=.35,traits={'head/head-oval':.5,'chin/chin-width-incr':.3,'mouth/mouth-angles-up':.4},teint='#e0b39c',iris='#6f93ad',cheveux='#c9a765',sourcils='#94753f',long=.55,volume=.1,avant=.4,sourcil=.8,lunettes='#8a7434',habit=M('#3a2a4a',col_c='#e4dcc8'),graine=41,t=1.04),
 garde=B(genre=1,age=.45,peau={'caucasian':1},muscle=.65,poids=.65,traits={'head/head-round':.5,'nose/nose-hump-incr':.5,'eyes/*-eye-bag-incr':.4},teint='#cf917a',iris='#50663f',cheveux='#8a3a12',sourcils='#7a3411',long=.22,barbe=1.6,barbe_l=.26,barbe_c='#8f3d14',rouge=.9,habit=M('#3d4a2c',echarpe='#a3121a'),graine=44,t=.92),
 cuisiniere=B(genre=0,age=.85,peau={'caucasian':1},muscle=.4,poids=.75,traits={'eyes/*-eye-bag-incr':.8,'neck/neck-double-incr':.8,'head/head-round':.6},teint='#d2a28e',iris='#7f95a0',cheveux='#bdb8b0',coiffure='arriere',long=.8,volume=.12,sourcil=.5,cernes=.8,rouge=.8,habit=F('#5d6f80',col_c='#e0dccf'),gants='#b0541c',graine=8,t=.88),
 notaire=B(genre=1,age=.85,peau={'caucasian':1},muscle=.35,poids=.7,traits={'head/head-round':.6,'cheek/*-cheek-volume-incr':.5,'neck/neck-double-incr':.7},teint='#d3a08c',iris='#5f6f6a',cheveux='#9a958e',long=.18,couronne=1,lunettes='#6a5a30',sourcil=.8,habit=M('#33302e',col_c='#d8d2c4'),graine=18,t=.9),
 jardinier=B(genre=1,age=.72,peau={'caucasian':1},muscle=.5,poids=.4,traits={'nose/nose-hump-incr':.6,'cheek/*-cheek-bones-incr':.6,'eyes/*-eye-bag-incr':.6,'asym/asym-mouth-1-l':.5},teint='#c08a70',iris='#6f8790',cheveux='#8d8880',sourcils='#8d8880',long=.4,barbe=1.,barbe_l=.05,sale=.12,habit=M('#4a4030',echarpe='#a3121a'),graine=3,t=1.03),
 medium=B(genre=0,age=.78,peau={'caucasian':.8,'african':.2},muscle=.3,poids=.25,traits={'head/head-oval':1.,'cheek/*-cheek-bones-incr':.9,'cheek/*-cheek-volume-decr':.7,'eyes/*-eye-bag-incr':.7},teint='#c99c86',iris='#9ab0a4',cheveux='#d4cfc8',sourcils='#8d8880',coiffure='long',long=2.4,raie=.02,front=.66,sourcil=.5,cernes=1.1,lunettes='#5a1f5a',habit=F('#3b1f3f',col_c='#7a5a2a'),graine=52,t=1.03),
 # ceux qui cherchent : un imperméable, un chapeau, une torche
 un=B(genre=1,age=.3,peau={'caucasian':1},muscle=.45,poids=.42,teint='#c99a82',cheveux='#1c1512',long=.2,habit=M('#8d7750',jupe=-5.4,ech=40),chapeau='#6d5a3a',ruban='#ff8a3c',graine=60,t=.98),
 deux=B(genre=0,age=.3,peau={'caucasian':1},muscle=.45,poids=.38,teint='#d3a892',cheveux='#1c1512',coiffure='long',long=1.,habit=M('#39465c',jupe=-5.4,ech=40),chapeau='#2c3546',ruban='#4fd2ff',graine=61,t=.94),
)
def gants(c,v):
    if pose._p is None: pose._p=pose.poids()
    noms,W=pose._p; k=[i for i,n in enumerate(noms) if n.startswith(('finger','metacarpal','wrist')) or n.startswith('lowerarm02')]; f=C.D['f']; w=W[:,k].sum(1); w=np.append(w,1.)
    m=(C.D['g']==0)&(w[f].min(1)>.6); V,Fa,_,_=C.extrait(v,m); n=C.N('gant'); co=n('ShaderNodeTexCoord').outputs['Object']; b=n('ShaderNodeBump',{'Strength':.4,'Distance':.03,'Height':n.bruit(14,5,.6,co)}); p=n('ShaderNodeBsdfPrincipled',{'Base Color':C.lin(c['gants']),'Roughness':.34,'Normal':b.outputs[0],'Coat Weight':.4}); n.met(n.o,0,p)
    o=C.objet('gants',V,Fa,mat=n.m,sub=1); me=o.data; no=np.zeros(len(V)*3); me.vertices.foreach_get('normal',no); me.vertices.foreach_set('co',(V+no.reshape(-1,3)*.035).ravel())
def chapeau(c,h):
    o=h['oeil']; t=np.array(h['X'])[:13380,2].max(); m=C.tissu(c['chapeau'],None,50,'toile'); r=C.tissu(c['ruban'],None,50,'toile'); z=t-.78; L=[]
    def tour(pr,mat):
        V=[];n=40
        for i in range(n):
            a=2*math.pi*i/n
            for q,zz in pr: V.append((q*math.cos(a),q*1.16*math.sin(a)+.02,zz+(.10*abs(math.cos(a))**3*max(0,q-1.0) if zz<.2 else -.16*math.exp(-((math.cos(a))**2)*9)*(zz>.9))))
        k=len(pr); Fa=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)]; ob=C.objet('ch',np.array(V),np.array(Fa),mat=mat,sub=1); ob.location=(0,0,z); ob.rotation_euler=(.10,0,0); return ob
    tour([(1.72,.02),(1.3,-.04),(.98,.0),(.95,.45),(.90,1.0),(.55,1.12),(.02,1.02)],m); tour([(.99,.03),(.985,.27),(.93,.29)],r)
MORT={'upperarm01.L':(-4,-22,0),'upperarm01.R':(4,26,0),'lowerarm01.L':(-14,-20,0),'lowerarm01.R':(-46,14,0),'upperleg01.L':(-6,16,0),'upperleg01.R':(-34,-20,0),'lowerleg01.R':(62,0,0),'lowerleg01.L':(8,0,0),'neck01':(14,30,0),'neck02':(6,20,0),'head':(6,22,0)}
LEVE_={'upperarm01.R':(-150,-10,0),'lowerarm01.R':(-50,0,0),'upperarm01.L':(-50,30,0),'lowerarm01.L':(-60,0,0),'spine03':(-10,0,-10),'upperleg01.L':(-22,0,0),'upperleg01.R':(20,0,0)}
ABAT={'upperarm01.R':(-62,-6,0),'lowerarm01.R':(-18,0,0),'upperarm01.L':(-30,30,0),'lowerarm01.L':(-60,0,0),'spine03':(24,0,8),'spine02':(12,0,0),'upperleg01.L':(-34,0,0),'lowerleg01.L':(30,0,0),'upperleg01.R':(20,0,0),'head':(14,0,0)}
PEUR={'upperarm01.R':(-96,-24,0),'lowerarm01.R':(-70,0,0),'upperarm01.L':(-90,26,0),'lowerarm01.L':(-76,0,0),'spine03':(-14,0,0),'neck01':(-10,0,0),'head':(-14,0,0),'upperleg01.L':(-24,0,0),'lowerleg01.L':(30,0,0),'upperleg01.R':(14,0,0)}
def fait(qui,im,H,SPP,dos='crime'):
    c=Q[qui]; S.vide(); d={**c}; p=dict(pose.DEBOUT); ex='neutre'; cap=52; C.SANG=0.
    if im[0]=='m' and im[1:].isdigit(): p={**p,**marche(int(im[1:]),8,1.)}
    if im=='debout': cap=16; ex='neutre'
    if im=='mort': p={**p,**MORT}; ex='a'; C.SANG=.5; d.update(ensang=.4,pupille=.62,cire=.35,teint_=1,regard=(-.12,.1),mouille=.25)
    if im=='leve': p={**p,**LEVE_}; cap=74
    if im=='abat': p={**p,**ABAT}; cap=74
    if im=='peur': p={**p,**PEUR}; cap=-74; ex='o'
    if im=='sang': ex='sourire'; d.update(ensang=.34,sang_ech=1.25,mouille=.3); C.SANG=.42
    d['expr']={**c.get('expr',{}),**EX[ex]}; d['pose']={**p,**c.get('pose',{})}
    if c['genre']==0: d['traits']={**c.get('traits',{}),**{f'breast/female-{a}-averagemuscle-averageweight-mincup-averagefirmness':k for a,k in (('young',1-c['age']),('old',c['age']))}}
    h=C.humain(d); v=C.forme(d)
    if c.get('gants'): gants(c,v)
    if c.get('chapeau'): chapeau(c,h)
    X=h['X']; o=h['oeil']
    if im in('portrait','sang'):
        q=(0,o[1],o[2]-.55); S.fond((.07,.075,.09),.8); S.lampe('AREA',(.6,o[1]-6,o[2]+.6),q,46,(1,.9,.8),2.); S.lampe('AREA',(-3.4,o[1]-2.6,o[2]+1.8),q,190,(1,.86,.68),1.2); S.lampe('AREA',(3.2,o[1]+1.8,o[2]+1.2),q,150,(.45,.6,1),1.4); S.camera((.9,o[1]-7.3,o[2]-.25),q,66,w=H*3//4,h=H)
        if c.get('t',1)<0: pass
        S.rend(f'{dos}/{qui}-{im}.png',SPP,True); return
    haut=o[2]+(1.25 if not c.get('chapeau') else 1.6); bas=float(X[:,2].min())-.1; mi=(haut+bas)/2; L=haut-bas; k=1.
    if im=='mort':
        e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); bpy.context.view_layer.update()
        for ob in list(bpy.data.objects):
            if ob is not e and ob.parent is None and ob.type!='LIGHT': ob.parent=e
        e.rotation_euler=(math.radians(-90),0,math.radians(82)); bpy.context.view_layer.update()
        S.fond((.5,.42,.36),.3); S.lampe('AREA',(3,-9,14),(0,0,0),1500,(1,.86,.7),3); S.lampe('AREA',(-9,6,9),(0,0,1),500,(.55,.66,1),4)
        S.camera((0,-26,11.5),(0,0,.2),36*28/(L*1.2),w=int(H*2.2),h=H); S.rend(f'{dos}/{qui}-{im}.png',SPP,True); return
    a=math.radians(cap); u=Vector((-math.sin(a),-math.cos(a),0))
    S.fond((.5,.44,.38),.30); R=Vector((-u.y,u.x,0)); S.lampe('AREA',tuple(u*8-R*4+Vector((0,0,12))),(0,0,1),1500,(1,.84,.64),3); S.lampe('AREA',tuple(-u*7+R*5+Vector((0,0,7))),(0,0,2),900,(.5,.64,1),3)
    w=int(H*(.62 if im[0]=='m' or im=='debout' else .86)); S.camera(tuple(u*30+Vector((0,0,mi+1.2))),(0,0,mi),36*30/(L*(1.05 if w<H*.7 else 1.22)),w=w,h=H); cam=bpy.context.scene.camera.data; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
    S.rend(f'{dos}/{qui}-{im}.png',SPP,True)
if __name__=='__main__':
    for qui in sys.argv[1].split(','):
        for im in sys.argv[2].split(','):
            if os.path.exists(f'crime/{qui}-{im}.png'): continue
            t=time.time(); fait(qui,im,int(sys.argv[3]),int(sys.argv[4])); print('FAIT',qui,im,round(time.time()-t,1),flush=True)
