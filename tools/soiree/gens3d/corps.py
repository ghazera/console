# Un corps humain à partir de curseurs, puis sa peau, ses yeux, ses dents, ses cheveux, ses vêtements. Unité : le décimètre, Z en haut.
import bpy, numpy as np, math, os, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import base, pose
D=base.lis(); NAMES=list(D['names']); BM=base.MP+'textures/'
Zup=lambda a: np.stack([a[:,0],-a[:,2],a[:,1]],1)
def groupe(n): f=D['f'][D['g']==NAMES.index(n)]; return np.unique(f[f>=0])
def forme(c):
    """c : genre 0 femme..1 homme, age 0 jeune..1 vieux, peau {caucasian,african,asian}, muscle/poids 0..1, et des cibles nommées."""
    v=D['v'].copy(); m,a=c.get('genre',1),c.get('age',.3); eth=c.get('peau',{'caucasian':1}); mu,po=c.get('muscle',.5),c.get('poids',.5)
    tri=lambda x:{'min':max(0,1-2*x),'average':1-abs(2*x-1),'max':max(0,2*x-1)}
    def add(n,k):
        if abs(k)<1e-3: return
        i,d=base.cible(n); v[i]+=d*k
    for g,kg in (('male',m),('female',1-m)):
        for ag,ka in (('young',1-a),('old',a)):
            for e,ke in eth.items(): add(f'macrodetails/{e}-{g}-{ag}',kg*ka*ke)
            for x,kx in tri(mu).items():
                for y,ky in tri(po).items(): add(f'macrodetails/universal-{g}-{ag}-{x}muscle-{y}weight',kg*ka*kx*ky)
    for n,k in c.get('traits',{}).items():
        if '*' in n:
            for s in 'lr': add(n.replace('*',s),k)
        else: add(n,k)
    ex=c.get('expr',{}); e0=max(eth,key=eth.get)
    for n,k in ex.items(): add(f'expression/units/{e0}/{n}',k)
    return pose.plie(v,c.get('pose'))
def objet(nom,V,F,uv=None,ft=None,mat=None,sub=0,lisse=True):
    me=bpy.data.meshes.new(nom); fs=[[int(i) for i in q if i>=0] for q in F]; me.from_pydata([tuple(p) for p in V],[],fs); me.update()
    if uv is not None:
        l=me.uv_layers.new(name='UVMap'); k=0; o=np.zeros(len(me.loops)*2)
        for q in ft:
            for i in q:
                if i>=0: o[k:k+2]=uv[i]; k+=2
        l.data.foreach_set('uv',o)
    if lisse: me.shade_smooth()
    ob=bpy.data.objects.new(nom,me); bpy.context.scene.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    if sub: s=ob.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return ob
def extrait(v,garde):
    """Un morceau du maillage, renuméroté."""
    f=D['f'][garde]; ft=D['ft'][garde]; u=np.unique(f[f>=0]); m=-np.ones(len(v)+1,int); m[u]=np.arange(len(u)); return Zup(v)[u],m[f],ft,u
class N:
    """Des noeuds, sans y passer la nuit."""
    def __init__(s,nom):
        s.m=bpy.data.materials.new(nom); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.o=s('ShaderNodeOutputMaterial')
    def __call__(s,typ,inp={},**k):
        n=s.t.nodes.new(typ)
        for a,b in k.items(): setattr(n,a,b)
        for a,b in inp.items(): s.met(n,a,b)
        return n
    def met(s,n,a,b):
        i=n.inputs[a]
        if isinstance(b,bpy.types.NodeSocket): s.t.links.new(b,i)
        elif isinstance(b,bpy.types.Node): s.t.links.new(b.outputs[0],i)
        else: i.default_value=b
    def mix(s,f,a,b,mode='MIX'):
        n=s('ShaderNodeMix',data_type='RGBA',blend_type=mode,clamp_factor=True); s.met(n,0,f); s.met(n,6,a); s.met(n,7,b); return n.outputs[2]
    def math(s,op,a,b=0.,c=0.,clamp=False):
        n=s('ShaderNodeMath',operation=op,use_clamp=clamp); s.met(n,0,a); s.met(n,1,b); s.met(n,2,c); return n.outputs[0]
    def rampe(s,f,l):
        n=s('ShaderNodeValToRGB'); s.met(n,0,f); e=n.color_ramp.elements
        while len(e)<len(l): e.new(.5)
        for x,(p,c) in zip(e,l): x.position=p; x.color=c if len(c)==4 else (*c,1)
        return n.outputs[0]
    def bruit(s,ech,det=4,rug=.55,co=None,dist=0.):
        n=s('ShaderNodeTexNoise',{'Scale':ech,'Detail':det,'Roughness':rug,'Distortion':dist}); co is not None and s.met(n,'Vector',co); return n.outputs[0]
    def image(s,p,nc=True):
        im=bpy.data.images.load(p,check_existing=True)
        if nc: im.colorspace_settings.name='Non-Color'
        return s('ShaderNodeTexImage',image=im).outputs[0]
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
def peau(c,v):
    n=N('peau'); co=n('ShaderNodeTexCoord').outputs['Object']; ton,rouge,age,sale,cire=lin(c.get('teint','#c98f72')),c.get('rouge',.5),c.get('age',.3),c.get('sale',0.),c.get('cire',0.)
    fonce=tuple(x*.62 for x in ton[:3])+(1,)
    b1,b2,b3=n.bruit(1.3,5,.6,co),n.bruit(9,6,.6,co),n.bruit(46,3,.6,co)
    col=n.mix(n.math('MULTIPLY',n.rampe(b1,[(.38,(0,0,0)),(.66,(1,1,1))]),.35*(1-cire)),ton,fonce)
    # le sang sous la peau : nez, joues, oreilles, autour des yeux
    sang=(ton[0]*.92,ton[1]*.42,ton[2]*.36,1); X=Zup(v); xyz=n('ShaderNodeSeparateXYZ',{0:co})
    def tache(p,r,k):
        d=n('ShaderNodeVectorMath',operation='DISTANCE'); n.met(d,0,co); d.inputs[1].default_value=tuple(p); return n.math('MULTIPLY',n.math('SUBTRACT',1,n.math('DIVIDE',d.outputs['Value'],r),clamp=True),k,clamp=True)
    nez=X[np.argmin(X[:,1]+ (np.abs(X[:,0])>.15)*9 + (np.abs(X[:,2]-X[groupe('joint-l-eye')].mean(0)[2]+.35)>.3)*9)]; oe=X[groupe('joint-l-eye')].mean(0)
    s=n.math('ADD',tache(nez,.42,.9),n.math('ADD',tache((oe[0]*1.6,oe[1]+.1,oe[2]-.42),.5,.55),tache((-oe[0]*1.6,oe[1]+.1,oe[2]-.42),.5,.55)),clamp=True)
    col=n.mix(n.math('MULTIPLY',n.math('MULTIPLY',s,rouge),n.math('ADD',b2,.25)),col,sang)
    cer=n.math('ADD',tache((oe[0]*1.02,oe[1]-.14,oe[2]-.1),.24,1.),tache((-oe[0]*1.02,oe[1]-.14,oe[2]-.1),.24,1.),clamp=True)
    col=n.mix(n.math('MULTIPLY',cer,c.get('cernes',.5)),col,(ton[0]*.42,ton[1]*.26,ton[2]*.33,1))
    # taches, grains de beauté, barbe naissante
    vo=n('ShaderNodeTexVoronoi',{'Scale':7.,'Vector':co}).outputs['Distance']; col=n.mix(n.math('MULTIPLY',n.rampe(vo,[(.045,(1,1,1)),(.075,(0,0,0))]),n.math('MULTIPLY',n.rampe(b1,[(.5,(0,0,0)),(.56,(1,1,1))]),.75*(1-cire))),col,(ton[0]*.24,ton[1]*.14,ton[2]*.1,1))
    if age>.45: col=n.mix(n.math('MULTIPLY',n.rampe(n.bruit(5.5,4,.6,co),[(.58,(0,0,0)),(.66,(1,1,1))]),.45*age),col,(ton[0]*.5,ton[1]*.33,ton[2]*.24,1))
    uv=n('ShaderNodeUVMap').outputs[0]
    def masque(f): i=n.image(BM+f); n.met(i.node,'Vector',uv); return n.rampe(i,[(.15,(0,0,0)),(.75,(1,1,1))])
    lev=masque('mpfb_lips.jpg'); col=n.mix(n.math('MULTIPLY',lev,.75),col,lin(c.get('levres','#8f4a44')))
    ong=masque('mpfb_fingernails.jpg'); col=n.mix(n.math('MULTIPLY',ong,.7),col,lin(c.get('ongles','#d9a996')))
    if sale: col=n.mix(n.math('MULTIPLY',n.rampe(n.bruit(6,6,.7,co),[(.44,(0,0,0)),(.7,(1,1,1))]),sale),col,(.028,.018,.011,1))
    if c.get('ensang'): col=n.mix(n.math('MULTIPLY',n.rampe(n.bruit(c.get('sang_ech',1.1),7,.68,co,.5),[(.62-.3*c['ensang'],(0,0,0)),(.66-.3*c['ensang'],(1,1,1))]),.93),col,(.16,.004,.003,1))
    # rides et pores : du relief, pas du dessin
    pores=n('ShaderNodeTexVoronoi',{'Scale':95.,'Vector':co}).outputs['Distance']; ma=n('ShaderNodeMapping',{'Vector':co,'Scale':(1.6,1.6,9.)}); rid=n.bruit(3.4,7,.62,ma.outputs[0],.6)
    h=n.math('ADD',n.math('MULTIPLY',pores,.30*(1-cire)),n.math('ADD',n.math('MULTIPLY',b3,.32*(1-cire)),n.math('MULTIPLY',rid,(.35+2.3*age)*(1-cire)))); bu=n('ShaderNodeBump',{'Strength':.55,'Distance':.02,'Height':h})
    p=n('ShaderNodeBsdfPrincipled',{'Base Color':col,'Roughness':n.math('ADD',n.math('MULTIPLY',b2,.22),c.get('mat',.34)-.24*n_(c,'mouille')),'Normal':bu.outputs[0],'Subsurface Weight':1.,'Subsurface Radius':(1.,.32,.16),'Subsurface Scale':.055+.05*cire,'Specular IOR Level':.45,'Coat Weight':.05+.75*n_(c,'mouille'),'Coat Roughness':.18})
    p.subsurface_method='RANDOM_WALK'; n.met(n.o,0,p); return n.m
n_=lambda c,k: c.get(k,0.)
def oeil(c,cote):
    """Une sphère dont l'avant est peint par anneaux. L'axe : vers -Y, tourné par regard."""
    n=N('oeil'); co=n('ShaderNodeTexCoord').outputs['Object']; s=n('ShaderNodeSeparateXYZ',{0:co}); r=n.math('SQRT',n.math('ADD',n.math('POWER',s.outputs[0],2.),n.math('POWER',s.outputs[2],2.)))
    iris,pup=lin(c.get('iris','#5a6f78')),c.get('pupille',.3); R=.47
    an=n.math('ARCTAN2',s.outputs[2],s.outputs[0]); fib=n('ShaderNodeCombineXYZ',{0:n.math('MULTIPLY',an,9.),1:n.math('MULTIPLY',r,3.)}); b=n.bruit(2.4,5,.7,fib.outputs[0])
    ic=n.mix(b,tuple(x*.35 for x in iris[:3])+(1,),tuple(min(1,x*2.1) for x in iris[:3])+(1,)); ic=n.mix(n.rampe(n.math('DIVIDE',r,R),[(.72,(0,0,0)),(1.,(1,1,1))]),ic,(.006,.006,.008,1))
    bl=lin(c.get('blanc','#d8cfc6')); v=n.bruit(2.1,8,.72,co,2.2); vein=n.rampe(n.math('ABSOLUTE',n.math('SUBTRACT',v,.5)),[(.0,(1,1,1)),(.022+.03*c.get('sang',.15),(0,0,0))]); bord=n.rampe(r,[(.45,(0,0,0)),(.95,(1,1,1))])
    blanc=n.mix(n.math('MULTIPLY',vein,n.math('MULTIPLY',n.math('ADD',bord,.25+c.get('sang',.15)*.6),min(1,.25+c.get('sang',.15)*1.4))),bl,(.42,.02,.018,1)); blanc=n.mix(n.math('MULTIPLY',bord,.25+.55*c.get('sang',.15)),blanc,(.5,.12,.1,1))
    dans=n.rampe(n.math('DIVIDE',r,R),[(.97,(1,1,1)),(1.04,(0,0,0))]); col=n.mix(dans,blanc,ic); pu=n.rampe(n.math('DIVIDE',r,R),[(pup-.02,(1,1,1)),(pup+.03,(0,0,0))]); col=n.mix(pu,col,(.0008,.0008,.001,1))
    dev=n.math('LESS_THAN',s.outputs[1],0.); col=n.mix(dev,bl,col)
    p=n('ShaderNodeBsdfPrincipled',{'Base Color':col,'Roughness':.35 if c.get('terne') else .06,'Specular IOR Level':.1 if c.get('terne') else .6,'Coat Weight':0. if c.get('terne') else 1.,'Coat Roughness':.015,'Subsurface Weight':.12,'Subsurface Scale':.02}); n.met(n.o,0,p); return n.m
def yeux(c,v):
    X=Zup(v)
    for s,g in ((1,'l'),(-1,'r')):
        q=X[groupe(f'helper-{g}-eye')]; ce=(q.min(0)+q.max(0))/2; ra=(q.max(0)-q.min(0)).max()/2
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=1,location=tuple(ce)); o=bpy.context.object; o.scale=(ra*1.0,)*3
        # la cornée : une petite bosse
        me=o.data; p=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',p); p=p.reshape(-1,3); r=np.hypot(p[:,0],p[:,2]); k=np.clip(1-(r/.52)**2,0,1)*(p[:,1]<0); p*=(1+.07*k)[:,None]; me.vertices.foreach_set('co',p.ravel()); me.shade_smooth()
        rx,rz=c.get('regard',(0,0)); d=c.get('derive',0)*s; o.rotation_euler=(rx,0,rz+d); me.materials.append(oeil({**c,**c.get('oeil_'+g,{})},s))
def dents(c,v,ouvert):
    """Chaque dent est une dent : on peut donc en mettre trop."""
    X=Zup(v); up,lo=X[groupe('helper-upper-teeth')],X[groupe('helper-lower-teeth')]; nb,ser,col=c.get('dents_n',14),c.get('dents_h',1.),c.get('dents','#d9cdb0'); n=N('dent'); co=n('ShaderNodeTexCoord'); z=n('ShaderNodeSeparateXYZ',{0:co.outputs['Object']}).outputs[2]
    cc=n.mix(n.math('MULTIPLY',n.bruit(18,4,.6,co.outputs['Object']),.6*c.get('dents_sale',.4)),lin(col),(.16,.085,.03,1)); p=n('ShaderNodeBsdfPrincipled',{'Base Color':cc,'Roughness':.16,'Subsurface Weight':.5,'Subsurface Scale':.02,'Coat Weight':.6,'Coat Roughness':.08}); n.met(n.o,0,p)
    rnd=random.Random(c.get('graine',1)); des=c.get('dents_travers',.35)
    for haut,q in ((1,up),(0,lo)):
        x0,x1=q[:,0].min(),q[:,0].max(); yf,yb=q[:,1].min(),q[:,1].max(); zc=(q[:,2].min()+q[:,2].max())/2; W=(x1-x0)/2; L=(yb-yf)*.8
        for k in range(nb):
            a=(k+.5)/nb*2-1; th=a*1.35; px,py=W*.93*math.sin(th)/math.sin(1.35),yf+.03+L*(1-math.cos(th))/(1-math.cos(1.35))
            w=1.9*W/nb*(1.18 if abs(a)<.18 else 1.)*1.12; hh=.105*ser*(1.12 if abs(a)<.18 else 1.-.18*abs(a))*(1 if haut else .88)
            if abs(abs(a)-.36)<.08 and c.get('crocs'): hh*=1+c['crocs']
            bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12,radius=1); o=bpy.context.object; me=o.data; P=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); P=np.sign(P)*np.abs(P)**(.62); P[:,0]*=1-.12*(P[:,2]*(1 if haut else -1)); me.vertices.foreach_set('co',P.ravel()); me.shade_smooth()
            o.scale=(w*.53,w*.42,hh); o.location=(px,py,zc+(-.035 if haut else .035)+rnd.uniform(-1,1)*.018*des); o.rotation_euler=(rnd.uniform(-1,1)*.12*des,rnd.uniform(-1,1)*.2*des,math.atan2(L*math.sin(th),W*1.25*math.cos(th))+rnd.uniform(-1,1)*.35*des); me.materials.append(n.m)
        # la gencive
        g=N('gencive'); pg=g('ShaderNodeBsdfPrincipled',{'Base Color':lin(c.get('gencive','#8a3a3c')),'Roughness':.2,'Subsurface Weight':.6,'Subsurface Scale':.03,'Coat Weight':.7}); g.met(g.o,0,pg)
        pts=[]
        for k in range(25): th=(k/24*2-1)*1.38; pts.append((W*.9*math.sin(th)/math.sin(1.35),yf+.05+L*(1-math.cos(th))/(1-math.cos(1.35)),zc+(.085 if haut else -.075)))
        cu=bpy.data.curves.new('g','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.062; cu.bevel_resolution=4; sp=cu.splines.new('POLY'); sp.points.add(24); [setattr(sp.points[i],'co',(*pts[i],1)) for i in range(25)]; ob=bpy.data.objects.new('g',cu); bpy.context.scene.collection.objects.link(ob); cu.materials.append(g.m)
def meches(nom,P,R,mat):
    """P : (nb, pas, 3) ; R : épaisseur, qui s'affine."""
    n,k=P.shape[:2]; h=bpy.data.hair_curves.new(nom); h.add_curves([k]*n); h.attributes['position'].data.foreach_set('vector',P.reshape(-1).astype(np.float32))
    r=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT'); t=np.linspace(0,1,k); r.data.foreach_set('value',(R*np.tile(1-.75*t**2,n)).astype(np.float32)); o=bpy.data.objects.new(nom,h); bpy.context.scene.collection.objects.link(o); h.materials.append(mat); return o
def poil(col,rug=.32,gris=0.):
    n=N('poil'); hi=n('ShaderNodeHairInfo'); rd=hi.outputs['Random']; c0=lin(col); cc=n.mix(rd,tuple(x*.5 for x in c0[:3])+(1,),tuple(min(1,x*1.5) for x in c0[:3])+(1,))
    p=n('ShaderNodeBsdfHairPrincipled',{'Color':cc,'Roughness':rug,'Radial Roughness':.45}); n.met(n.o,0,p); return n.m
def cheveux(c,v,arbre,ro):
    st=c.get('coiffure','court')
    if st=='aucun': return
    X=Zup(v); f=D['f'][D['g']==0]; oreille=np.zeros(len(v),bool)
    for s in 'lr': oreille[base.cible(f'ears/{s}-ear-scale-incr')[0]]=True
    tete=X[groupe('helper-hair')]; q=f[(D['f'][D['g']==0]>=0).all(1)]; Q=X[q]; ce=Q.mean(1); haut=X[:13380,2].max(); oe=X[groupe('joint-l-eye')].mean(0); y=ce[:,1]; 
    # la ligne des cheveux, d'avant en arrière
    front=c.get('front',.62); L=np.interp(y,[-1.5,-1.15,-.75,-.35,.1,.6,1.2],[front+.12,front,.36,.12,-.05,-.55,-.85])+oe[2]; k=(ce[:,2]>L+c.get('degarni',0)*np.clip(-y-.2,0,1)*np.clip(1-np.abs(ce[:,0])/.55,0,1))&~oreille[q].any(1)&(ce[:,2]>oe[2]-.95)
    if c.get('couronne'): k&=~((ce[:,2]>haut-.62)&(np.abs(ce[:,0])<.78))
    q,Q=q[k],Q[k]; ar=np.linalg.norm(np.cross(Q[:,2]-Q[:,0],Q[:,3]-Q[:,1]),axis=1); nb=c.get('meches',1500); enf=c.get('brins',16); i=ro.choice(len(q),nb,p=ar/ar.sum()); a,b=ro.random((2,nb,1)); P0=(Q[i,0]*(1-a)+Q[i,1]*a)*(1-b)+(Q[i,3]*(1-a)+Q[i,2]*a)*b
    ctr=np.array([0,-.15,oe[2]+.1]); Nn=P0-ctr; Nn/=np.linalg.norm(Nn,axis=1)[:,None]; K=14; lg=c.get('long',.45)*(1+.35*(ro.random(nb)-.5))
    raie=c.get('raie',.12); sg=np.where(P0[:,0]>raie,1.,-1.); 
    if st=='court': dr=Nn*.55+np.array([0,-.35,.0])*c.get('avant',1)+np.stack([sg*.3,0*sg,0*sg-.1],1)
    elif st=='arriere': dr=Nn*.4+np.array([0,1.,.12])
    else: dr=Nn*.22+np.stack([sg*.8,.3+0*sg,-.45+0*sg],1)
    dr+=ro.normal(0,c.get('fou',.14),dr.shape); dr/=np.linalg.norm(dr,axis=1)[:,None]; gr=np.array([0,.0,-1.])*c.get('poids_ch',.16 if st!='long' else .55); T=np.zeros((nb,K,3)); T[:,0]=P0; pas=(lg/(K-1))[:,None]; marge=.015+c.get('volume',.05)*ro.random(nb); on=c.get('ondule',.03); ph=ro.random((nb,3))*6.28
    for s in range(1,K):
        dr=dr+gr+on*np.sin(ph+s*1.1); dr/=np.linalg.norm(dr,axis=1)[:,None]; p=T[:,s-1]+dr*pas
        for j in range(nb):
            hit=arbre.find_nearest(Vector(p[j]),.5)
            if hit[0] is not None:
                d=(Vector(p[j])-hit[0]); m=marge[j]*min(1,s/3); 
                if d.dot(hit[1])<m: q2=hit[0]+hit[1]*m; dd=np.array(q2)-p[j]; p[j]+=dd; dr[j]+=dd/np.maximum(pas[j],1e-4)*.35
        dr/=np.linalg.norm(dr,axis=1)[:,None]; T[:,s]=p
    ec=c.get('meche_r',.05); off=ro.normal(0,1,(nb,enf,1,3))*ec; sh=np.linspace(1,.35,K)[None,None,:,None]; A=(T[:,None]+off*sh+ro.normal(0,.006,(nb,enf,K,3))).reshape(-1,K,3)
    meches('cheveux',A,c.get('fin',.0013),poil(c.get('cheveux','#2a1c14')))
def sourcils(c,v,arbre,ro):
    X=Zup(v); mat=poil(c.get('sourcils',c.get('cheveux','#2a1c14')),.4)
    # le pli bouge avec la cible « eyebrows » : c'est là qu'ils poussent
    i,d=base.cible('eyebrows/eyebrows-trans-up'); w=np.linalg.norm(d,axis=1); P=X[i]; oe=X[groupe('joint-l-eye')].mean(0); out=[]
    ep=c.get('sourcil',1.)
    for s in (1,-1):
        for k in range(int(420*ep)):
            u=ro.random(); x=oe[0]+(-.20+.42*u); z=oe[2]+c.get('sourcil_h',.185)+.05*math.sin(min(1,u*1.2)*math.pi*.6)-.06*u+ro.normal(0,.017*(1-.6*u))*ep; hit=arbre.ray_cast(Vector((s*x,-3,z)),Vector((0,1,0)))
            if hit[0] is None: continue
            p=np.array(hit[0]); nn=np.array(hit[1]); dr=np.array([s*(.5+.6*u),0,.75-1.0*u])+nn*.35+ro.normal(0,.12,3); dr/=np.linalg.norm(dr); L=.085*(1-.35*u)*(.8+.5*ro.random()); out.append([p+dr*L*t+np.array([s*.02,0,-.03])*t*t for t in np.linspace(0,1,6)])
    out and meches('sourcils',np.array(out),.0013,mat)
    ci=[]
    for s,g in ((1,'l'),(-1,'r')):
        for hb in (2,1):
            q=X[groupe(f'helper-{g}-eyelashes-{hb}')]; o=q[np.argsort(q[:,0]*s)]; e=X[groupe(f'helper-{g}-eye')]; ce=(e.min(0)+e.max(0))/2
            xs=np.linspace(o[:,0].min(),o[:,0].max(),34 if hb==2 else 20)
            for x in xs:
                pr=q[np.abs(q[:,0]-x)<.04]
                if not len(pr): continue
                r=pr[np.argmin(pr[:,2]*(1 if hb==2 else -1))]; r=np.array([x,r[1]+.01,r[2]]); dr=np.array([(x-ce[0])*1.4,-1.,.35 if hb==2 else -.5])+ro.normal(0,.1,3); dr/=np.linalg.norm(dr); L=(.062 if hb==2 else .03)*c.get('cils',1.); ci.append([r+dr*L*t+np.array([0,0,(.05 if hb==2 else -.02)])*t*t for t in np.linspace(0,1,6)])
    ci and meches('cils',np.array(ci),.0011,poil('#0c0806',.4))
def barbe(c,v,arbre,ro):
    k=c.get('barbe',0)
    if not k: return
    X=Zup(v); oe=X[groupe('joint-l-eye')].mean(0); out=[]; L=c.get('barbe_l',.09); lv=X[groupe('helper-upper-teeth')].mean(0)
    while len(out)<int(9000*k):
        a=ro.uniform(-1.75,1.75); z=ro.uniform(oe[2]-1.35,oe[2]-.28); d=Vector((math.sin(a),-math.cos(a),0)); hit=arbre.ray_cast(Vector((0,0,z))+d*3,-d)
        if hit[0] is None: continue
        p=np.array(hit[0]); joue=abs(p[0])
        # pas sur les lèvres, pas sur les pommettes
        if p[2]>lv[2]+.30 or (p[2]>oe[2]-.42-.0*joue and joue<.5) or (joue<.24+.0*z and lv[2]-.17<p[2]<lv[2]+.13) or (joue>=.24 and p[2]>oe[2]-.62+1.1*max(0,joue-.45)): continue
        if p[2]<oe[2]-1.22 and p[1]>-.7: continue
        if joue<.34 and p[2]>lv[2]+.1: continue
        nn=np.array(hit[1]); dr=nn*.5+np.array([p[0]*.25,-.05,-.9])+ro.normal(0,.22,3); dr/=np.linalg.norm(dr); l=L*(.6+.8*ro.random()); out.append([p+dr*l*t for t in np.linspace(0,1,5)])
    meches('barbe',np.array(out),.0012,poil(c.get('barbe_c',c.get('cheveux','#2a1c14')),.4))
SANG=0.
def tissu(col,col2=None,ech=60,maille='laine'):
    n=N('tissu'); co=n('ShaderNodeTexCoord').outputs['Object']; a,b=lin(col),lin(col2) if col2 else tuple(x*.45 for x in lin(col)[:3])+(1,)
    w=n('ShaderNodeTexWave',{'Scale':ech/6 if maille=='laine' else ech/3,'Distortion':1.4,'Detail':3.,'Detail Scale':2.,'Vector':co},bands_direction='Z' if maille!='laine' else 'X').outputs[1]; br=n.bruit(ech,4,.7,co); gd=n.bruit(1.6,4,.6,co)
    cc=n.mix(n.math('ADD',n.math('MULTIPLY',w,.45),n.math('MULTIPLY',gd,.5),clamp=True),b,a)
    if SANG: cc=n.mix(n.math('MULTIPLY',n.rampe(n.bruit(.62,8,.7,co,.6),[(.60-.3*SANG,(0,0,0)),(.65-.3*SANG,(1,1,1))]),.95),cc,(.075,.002,.0015,1))
    h=n.math('ADD',n.math('MULTIPLY',w,1.),n.math('MULTIPLY',br,.6)); bu=n('ShaderNodeBump',{'Strength':.7,'Distance':.05,'Height':h})
    p=n('ShaderNodeBsdfPrincipled',{'Base Color':cc,'Roughness':.9 if maille!='cire' else .22,'Normal':bu.outputs[0],'Sheen Weight':.25 if maille!='cire' else 0.,'Coat Weight':.7 if maille=='cire' else 0.}); n.met(n.o,0,p); return n.m
def main_(q):
    if pose._p is None: pose._p=pose.poids()
    noms,W=pose._p; k=[i for i,n in enumerate(noms) if n.startswith(('finger','metacarpal','wrist'))]; return W[:,k].sum(1)[np.where(q>=0,q,q[:,[0]])].max(1)>.8
def habits(c,v,ro):
    """Le haut du corps, gonflé, froissé ; et un col."""
    X=Zup(v); f=D['f']; oe=X[groupe('joint-l-eye')].mean(0); cou=X[groupe('joint-neck')].mean(0); h=c.get('habit',{'col':'#3a4038'}); g=(D['g']==0); q=f[g]; ce=X[np.where(q>=0,q,q[:,[0]])].mean(1); mainz=X[groupe('joint-l-hand')].mean(0)
    r=np.hypot(ce[:,0],ce[:,1]-cou[1]); col=cou[2]+h.get('haut',-.04); k=((ce[:,2]<col+.35*np.clip(r-.55,0,.6)*0)&((ce[:,2]<cou[2]-.05)|(r>.0)))&~main_(q)&(ce[:,2]>h.get('bas',-3)); idx=np.where(g)[0][k]; V,F,ft,u=extrait(v,idx)
    ob=objet('habit',V,F,mat=tissu(h['col'],h.get('col2'),h.get('ech',60),h.get('maille','laine')),sub=2); me=ob.data; me.update(); no=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('normal',no); no=no.reshape(-1,3); e=h.get('ep',.14); s=np.sin(V[:,2]*7+V[:,0]*3)*np.sin(V[:,0]*6-V[:,1]*4); W=V+no*(e*(1+.35*s))[:,None]; me.vertices.foreach_set('co',W.ravel()); so=ob.modifiers.new('e','SOLIDIFY'); so.thickness=.05
    tx=bpy.data.textures.new('pli','CLOUDS'); tx.noise_scale=.7; dm=ob.modifiers.new('p','DISPLACE'); dm.texture=tx; dm.strength=h.get('plis',.13); dm.mid_level=.5
    if h.get('pantalon'):
        k2=(ce[:,2]<h.get('bas',-3)+.6)&(np.abs(ce[:,0])<2.6); V3,F3,_,_=extrait(v,np.where(g)[0][k2&(ce[:,2]>-7.55)]); o3=objet('pantalon',V3,F3,mat=tissu(h['pantalon'],None,50,'toile'),sub=2); n3=np.zeros(len(o3.data.vertices)*3); o3.data.vertices.foreach_get('normal',n3); o3.data.vertices.foreach_set('co',(V3+n3.reshape(-1,3)*.13).ravel()); d3=o3.modifiers.new('p','DISPLACE'); d3.texture=tx; d3.strength=.2
        for cote in ('l','r'):
            # Des souliers : une forme ronde, une semelle.
            sg=1 if cote=='l' else -1; nw,W_=pose._p or pose.poids(); kk=[i for i,n in enumerate(nw) if n.endswith('.'+cote.upper()) and n.startswith(('foot','toe'))]; pi=X[(W_[:,kk].sum(1)>.6)&(np.arange(len(X))<13380)]; pi=pi[pi[:,2]<pi[:,2].min()+.9] if abs(pi[:,2].max()-pi[:,2].min())<1.6 else pi; lo,hi=pi.min(0),pi.max(0); ct=(lo+hi)/2; di=np.minimum((hi-lo)/2,(.62,1.35,1.))
            for dz,ec,mt in ((.12,(1.22,1.1,1.5),h.get('pieds','#14110f')),):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=18,radius=1,location=(ct[0],ct[1]-.05,lo[2]+.32)); o=bpy.context.object; o.scale=(di[0]*ec[0],di[1]*ec[1],.62); o.data.materials.append(tissu(mt,mt,20,'cire')); o.data.shade_smooth()
    if h.get('jupe') is not None:
        gj=D['g']==NAMES.index('helper-skirt'); qj=f[gj]; cz=X[np.where(qj>=0,qj,qj[:,[0]])].mean(1)[:,2]; V5,F5,_,_=extrait(v,np.where(gj)[0][cz>h['jupe']]); o5=objet('pan',V5,F5,mat=ob.data.materials[0] if not h.get('tablier_seul') else ob.data.materials[0],sub=2); n5=np.zeros(len(V5)*3); o5.data.vertices.foreach_get('normal',n5); s5=np.sin(np.arctan2(V5[:,1],V5[:,0])*9+V5[:,2]*.3); o5.data.vertices.foreach_set('co',(V5+n5.reshape(-1,3)*(h.get('ep',.14)+.1+.09*s5)[:,None]).ravel()); d5=o5.modifiers.new('p','DISPLACE'); d5.texture=tx; d5.strength=.18; o5.modifiers.new('e','SOLIDIFY').thickness=.06
    if not h.get('echarpe'):
        m2=tissu(h.get('col_c',h['col']),None,h.get('ech',60),h.get('maille','laine'))
        for i,(rr,zz,ep) in enumerate(h.get('cols',[(.66,.10,.10),(.70,-.04,.11),(.78,-.2,.11)])):
            cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=ep; cu.bevel_resolution=3; sp=cu.splines.new('NURBS'); sp.use_cyclic_u=True; sp.points.add(15)
            for j in range(16): t=j/16*6.283; sp.points[j].co=(cou[0]+rr*math.cos(t)*1.02,cou[1]-.06+rr*math.sin(t),cou[2]+zz+.16*math.sin(t)+.015*math.sin(3*t+i),1)
            sp.order_u=4; o=bpy.data.objects.new('c',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m2)
    if h.get('echarpe'):
        m=tissu(h['echarpe'],None,40)
        for i in range(4):
            cu=bpy.data.curves.new('e','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.135+.03*i%.05; cu.bevel_resolution=4; sp=cu.splines.new('NURBS'); sp.use_cyclic_u=True; K=14; sp.points.add(K-1); ra=.72+.07*i+h.get('ech_r',0)
            for j in range(K): t=j/K*6.283; sp.points[j].co=(cou[0]+ra*math.cos(t)*(1.02+.04*math.sin(3*t+i)),cou[1]-.18+ra*.98*math.sin(t),cou[2]+.34-.19*i+.11*math.sin(t+.6*i+1.)+.05*math.sin(4*t+i*2),1)
            sp.order_u=4; o=bpy.data.objects.new('e',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
def humain(c):
    """Tout, posé dans la scène. Rend les points utiles."""
    ro=np.random.default_rng(c.get('graine',1)); v=forme(c); g=(D['g']==0); V,F,ft,u=extrait(v,g); ob=objet('corps',V,F,D['vt'],ft,peau(c,v),sub=2)
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); ev=ob.evaluated_get(dg); m=ev.to_mesh(); arbre=BVHTree.FromPolygons([x.co for x in m.vertices],[p.vertices for p in m.polygons]); ev.to_mesh_clear()
    yeux(c,v); dents(c,v,0)
    lg=D['f'][D['g']==NAMES.index('helper-tongue')]; V2,F2,ft2,_=extrait(v,D['g']==NAMES.index('helper-tongue')); l=N('langue'); p=l('ShaderNodeBsdfPrincipled',{'Base Color':lin(c.get('langue','#8a3a3c')),'Roughness':.25,'Subsurface Weight':.5,'Subsurface Scale':.04,'Coat Weight':.5}); l.met(l.o,0,p); objet('langue',V2,F2,mat=l.m,sub=1)
    cheveux(c,v,arbre,ro); sourcils(c,v,arbre,ro); barbe(c,v,arbre,ro); habits(c,v,ro); X=Zup(v)
    oe=Zup(v)[groupe('joint-l-eye')].mean(0)
    for x0,z0,x1,z1 in c.get('cicatrices',[]):
        pts=[]
        for t in np.linspace(0,1,14):
            hit=arbre.ray_cast(Vector((x0+(x1-x0)*t+.006*math.sin(t*6),-3,oe[2]+z0+(z1-z0)*t)),Vector((0,1,0)))
            if hit[0]: pts.append(hit[0]+hit[1]*.004)
        cu=bpy.data.curves.new('ci','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.014; cu.bevel_resolution=2; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); [(setattr(sp.points[i],'co',(*q,1)),setattr(sp.points[i],'radius',.35+.65*math.sin(math.pi*(i+.5)/len(pts)))) for i,q in enumerate(pts)]
        n=N('ci'); p=n('ShaderNodeBsdfPrincipled',{'Base Color':lin('#a8443c'),'Roughness':.3,'Subsurface Weight':1.,'Subsurface Scale':.04}); n.met(n.o,0,p); cu.materials.append(n.m); o=bpy.data.objects.new('ci',cu); bpy.context.scene.collection.objects.link(o)
    if c.get('lunettes'):
        n=N('lu'); p=n('ShaderNodeBsdfPrincipled',{'Base Color':lin(c['lunettes']),'Metallic':.9,'Roughness':.25}); n.met(n.o,0,p); hit=arbre.ray_cast(Vector((0,-3,oe[2]-.05)),Vector((0,1,0)))[0]; y=hit[1]-.12
        for s in (1,-1):
            bpy.ops.mesh.primitive_torus_add(major_radius=.215,minor_radius=.014,major_segments=48,minor_segments=8,location=(s*(abs(oe[0])+.01),y,oe[2]-.02),rotation=(math.pi/2-.08,0,0)); o=bpy.context.object; o.scale=(1.08,.9,1); o.data.materials.append(n.m); o.data.shade_smooth()
        for a,b in (((-.1,y-.01,oe[2]+.03),(.1,y-.01,oe[2]+.03)),((abs(oe[0])+.23,y,oe[2]+.02),(.86,y+1.05,oe[2]+.05)),((-abs(oe[0])-.23,y,oe[2]+.02),(-.86,y+1.05,oe[2]+.05))):
            cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.014; sp=cu.splines.new('POLY'); sp.points.add(1); sp.points[0].co=(*a,1); sp.points[1].co=(*b,1); o=bpy.data.objects.new('b',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(n.m)
    if c.get('doigt'):
        if pose._p is None: pose._p=pose.poids()
        noms,W=pose._p; k=[i for i,n in enumerate(noms) if n.startswith('finger5') and n.endswith('.L')]; fq=D['f']; m=(D['g']==0)&(W[:,k].sum(1)[np.where(fq>=0,fq,fq[:,[0]])].min(1)>.5); V6,F6,ft6,_=extrait(v,m); a=X6=Zup(v); r5=X6[groupe('joint-l-finger-5-1')].mean(0); r4=X6[groupe('joint-l-finger-4-1')].mean(0); d=(r5-r4); V6=(V6-r5)*np.array([1.12,1.12,1.12])+r5+d*.92; objet('doigt',V6,F6,D['vt'],ft6,ob.data.materials[0],sub=2)
    return dict(oeil=X[groupe('joint-l-eye')].mean(0)*np.array([0,1,1]),bouche=X[groupe('helper-upper-teeth')].mean(0)*np.array([0,1,1]),cou=X[groupe('joint-neck')].mean(0),main=X[groupe('joint-l-hand')].mean(0),X=X,arbre=arbre)
