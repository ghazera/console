# En dessin animé : les mêmes pièces, en aplats de couleur, deux tons d'ombre et un trait d'encre. python bd.py NOM,… LARGEUR
import sys,time,os,math,numpy as np,bpy
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import pieces, restes, fouilles, scene as S
def simple(f):
    def u(col,rug=.6,metal=0.,bruit=0.,ech=8.,emis=None,force=0.,spec=.5,relief=0.): return f(col,rug,metal,bruit*.16,ech,emis,force,spec,0.)
    return u
for _m in (pieces,restes,fouilles): _m.uni=simple(_m.uni)
restes.SANG=fouilles.SANG=pieces.SANG
REN=S.rend; TMP=f'crime/tmp{os.getpid()}'
def lis(f): return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255
def passes():
    """Chaque matière, vue quatre fois : sa couleur, la lumière, son numéro, son relief."""
    P={}
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        t=m.node_tree; o=next((x for x in t.nodes if x.type=='OUTPUT_MATERIAL'),None); b=next((x for x in t.nodes if x.type=='BSDF_PRINCIPLED'),None)
        if o is None: continue
        N=lambda k: t.nodes.new(k); L=t.links.new
        a=N('ShaderNodeEmission'); em=0.
        if b:
            i=b.inputs['Base Color']; e=b.inputs['Emission Strength'].default_value; ec=b.inputs['Emission Color']; em=e
            src=ec if (e>.25 and not i.is_linked) else i
            if src.is_linked: L(src.links[0].from_socket,a.inputs[0])
            else: a.inputs[0].default_value=src.default_value
        d=N('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.8,.8,.8,1); f=N('ShaderNodeEmission'); f.inputs[0].default_value=(1,1,1,1); f.inputs[1].default_value=1.6
        q=N('ShaderNodeObjectInfo'); w=N('ShaderNodeTexWhiteNoise'); w.noise_dimensions='1D'; L(q.outputs['Random'],w.inputs['W']); n=N('ShaderNodeEmission'); L(w.outputs['Color'],n.inputs[0])
        g=N('ShaderNodeNewGeometry'); v=N('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,.5,.5); v.inputs[2].default_value=(.5,.5,.5); L(g.outputs['Normal'],v.inputs[0]); r=N('ShaderNodeEmission'); L(v.outputs[0],r.inputs[0])
        P[m]=(o,a,f if em>.25 else d,n,r)
    return P
PROPRE=False
def rouge():
    m=pieces.SANG(); m.name='SANG'; return m
restes_sang=fouilles.SANG
def rend(f,spp=0,alpha=False,**k):
    if PROPRE:
        f=f.replace('/a-','/p-')
        for o in bpy.data.objects:
            if o.type=='MESH' and any(m and m.name.startswith('SANG') for m in o.data.materials): o.hide_render=True
    s=bpy.context.scene; P=passes(); vs=s.view_settings; vs.view_transform='Standard'; vs.look='None'; vs.exposure=0; W,H=s.render.resolution_x,s.render.resolution_y; out=[]
    lum={l:l.energy for l in bpy.data.lights}; w=s.world.node_tree.nodes; bg=next(x for x in w if x.type=='BACKGROUND'); bc,bk=tuple(bg.inputs[0].default_value),bg.inputs[1].default_value
    # les noeuds de lampes : visibles dans l'aplat seulement par leur propre matière
    for k_,(nom,ech,s_) in enumerate((('coul',2,6),('lum',1,24),('num',2,5),('rel',2,5))):
        for m,p in P.items(): m.node_tree.links.new(p[k_+1].outputs[0],p[0].inputs[0])
        s.render.resolution_x,s.render.resolution_y=W*ech,H*ech; s.cycles.use_denoising=(nom=='lum'); s.cycles.use_adaptive_sampling=nom=='lum'; vs.view_transform='Raw' if nom in('num','rel') else 'Standard'
        if nom=='lum': bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.16
        else: bg.inputs[0].default_value=(bc if nom=='coul' else (0,0,0,1)); bg.inputs[1].default_value=1 if nom!='coul' else 1.4
        for l in bpy.data.lights: l.color=(1,1,1)
        REN(f'{TMP}-{nom}.png',s_,True); out.append(lis(f'{TMP}-{nom}.png'))
    coul,lu,num,rel=out; dessine(f,coul,lu,num,rel,W,H,alpha)
def dessine(f,coul,lu,num,rel,W,H,alpha):
    a=coul[...,3:]; c=coul[...,:3]/np.maximum(a,1e-3)
    # la couleur : lissée en taches, plus vive
    c=np.stack([nd.median_filter(c[...,i],5) for i in range(3)],-1); g=c.mean(-1,keepdims=True); c=np.clip(g+(c-g)*SAT,0,1); c=np.clip(c,0,1)**GAM
    l=np.asarray(Image.fromarray((np.clip(lu[...,:3].mean(-1)/np.maximum(lu[...,3],.01),0,1)*255).astype(np.uint8)).resize((W*2,H*2),Image.BICUBIC)).astype(np.float32)/255; l=nd.gaussian_filter(l,3.)
    lv=np.sort(l[a[...,0]>.5].ravel()); s0,s1=(lv[int(len(lv)*OMB)],lv[int(len(lv)*.90)]) if len(lv) else (.2,.8)
    st=lambda x,s: np.clip((x-s)/.018+.5,0,1)[...,None]
    so=np.array(OMBRE)[None,None]; k=so+(1-so)*st(l,s0); k=k*(1+.17*st(l,s1)*np.array([1.,.95,.8])); im=np.clip(c*k,0,1)
    # le trait : là où l'objet change, là où ça plie
    n=num[...,:3]*num[...,3:]; r=rel[...,:3]*rel[...,3:]; E=np.zeros(l.shape,np.float32)
    for d in (1,2):
        for ax in (0,1): E=np.maximum(E,(np.abs(np.roll(n,d,ax)-n).max(-1)>.02)*1.); E=np.maximum(E,(np.abs(np.roll(r,d,ax)-r).max(-1)>.42)*1.)
    E=nd.binary_dilation(E>0,iterations=TRAIT)*1.; E=nd.gaussian_filter(E,1.1)[...,None]; E=np.clip(E*1.5,0,1); im=im*(1-E)+np.array(ENCRE)[None,None]*E; al=np.maximum(a,E if alpha else 0) if alpha else np.ones_like(a)
    q=np.concatenate([im,al],-1); o=Image.fromarray((np.clip(q,0,1)*255).astype(np.uint8),'RGBA').resize((W,H),Image.LANCZOS); (o if alpha else o.convert('RGB')).save(f)
    [os.remove(f'{TMP}-{x}.png') for x in ('coul','lum','num','rel')]
SAT,GAM,OMB,TRAIT,ENCRE,OMBRE=1.45,.80,.42,1,(.10,.05,.14),(.50,.42,.66)
if __name__=='__main__':
    W=int(sys.argv[2]); S.rend=rend; pieces.S.rend=rend; restes.T=fouilles.T=W; restes.SPP=fouilles.SPP=8; pieces.W=W
    for q in sys.argv[1].split(','):
        t=time.time()
        try:
            if q.startswith('piece-'): pieces.S.lampe=restes.__dict__.get('_LP') or pieces.S.lampe; pieces.fait(q[6:]); rend(f'crime/{q}.png')
            elif q=='dehors': fouilles.dehors_()
            elif q[:2]=='p-': PROPRE=True; fouilles.SANG=rouge; fouilles.arme(q[2:]); PROPRE=False
            elif q[:2]=='a-': fouilles.arme(q[2:])
            elif q[:2] in('r-','b-') or q in('tripes',): restes.fait(q)
            else: fouilles.scene(q)
            print('FAIT',q,round(time.time()-t,1),flush=True)
        except Exception as ex: import traceback; traceback.print_exc(); print('RATE',q,ex,flush=True)
