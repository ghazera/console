# Plier un corps : des os, des poids, des angles (degrés, axes du monde).
import json, math, numpy as np, base
B=base.MP+'rigs/standard/'; OS=json.load(open(B+'rig.default.json')); OS=OS.get('bones',OS); PO=json.load(open(B+'weights.default.json'))['weights']; D=base.lis(); NAMES=list(D['names'])
grp=lambda n: (lambda f: np.unique(f[f>=0]))(D['f'][D['g']==NAMES.index(n)])
def poids():
    n=len(D['v']); noms=list(OS); W=np.zeros((n,len(noms)))
    for k,l in PO.items():
        if k in OS:
            for i,w in l:
                if i<n: W[i,noms.index(k)]=w
    t=noms.index('head'); vide=W.sum(1)<1e-4
    for i in np.where(vide)[0]: W[i,t]=1
    for g in ('helper-l-eye','helper-r-eye','helper-upper-teeth','helper-hair','helper-l-eyelashes-1','helper-l-eyelashes-2','helper-r-eyelashes-1','helper-r-eyelashes-2','joint-l-eye','joint-r-eye','joint-head'): W[grp(g)]=0; W[grp(g),t]=1
    for g,b in (('joint-neck','neck01'),('joint-l-hand','wrist.L'),('joint-r-hand','wrist.R')): W[grp(g)]=0; W[grp(g),noms.index(b)]=1
    return noms,W/W.sum(1)[:,None]
_p=None
def rot(e):
    a,b,c=[math.radians(x) for x in e]; X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]); Y=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]); Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]); return Z@Y@X
def plie(v,p):
    """v : sommets, repère d'origine (Y en haut). p : {os: (rx,ry,rz)} dans le repère de Blender (Z en haut)."""
    global _p
    if not p: return v
    if _p is None: _p=poids()
    noms,W=_p; X=np.stack([v[:,0],-v[:,2],v[:,1]],1); M={}
    def tete(b):
        h=OS[b]['head']; s=h['strategy']
        if s=='CUBE': return X[grp(h['cube_name'])].mean(0)
        if s=='VERTEX': return X[h['vertex_index']]
        return X[h['vertex_indices']].mean(0)
    def mat(b):
        if b in M: return M[b]
        pa=OS[b].get('parent'); m=mat(pa) if pa else np.eye(4)
        if b in p:
            h=tete(b); t=np.eye(4)
            if len(p[b])==1:  # une torsion, autour de l'os lui-même
                e=[n for n in OS if OS[n].get('parent')==b]; x=np.mean([tete(k) for k in e],0)-h; x=x/np.linalg.norm(x); q=math.radians(p[b][0]); K=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]); r=np.eye(3)+math.sin(q)*K+(1-math.cos(q))*K@K
            elif len(p[b])==4:  # autour d'un axe donné
                q=math.radians(p[b][0]); x=np.array(p[b][1:],float); x=x/np.linalg.norm(x); K=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]); r=np.eye(3)+math.sin(q)*K+(1-math.cos(q))*K@K
            else: r=rot(p[b])
            t[:3,:3]=r; t[:3,3]=h-r@h; m=m@t
        M[b]=m; return m
    out=np.zeros_like(X); H=np.concatenate([X,np.ones((len(X),1))],1)
    for k,b in enumerate(noms):
        w=W[:,k]; i=w>0
        if i.any(): out[i]+=w[i,None]*(H[i]@mat(b).T)[:,:3]
    return np.stack([out[:,0],out[:,2],-out[:,1]],1)
DEBOUT={'upperarm01.L':(0,34,0),'upperarm01.R':(0,-34,0),'lowerarm01.L':(-12,6,0),'lowerarm01.R':(-12,-6,0)}
