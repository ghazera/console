# Lit le maillage humain (CC0) une fois pour toutes et le garde en tableaux.
import numpy as np, json, os
R=os.path.dirname(os.path.abspath(__file__)); MH=R+'/mh/makehuman/data/'; MP=R+'/mpfb/src/mpfb/data/'
def lis():
    p=R+'/base.npz'
    if os.path.exists(p): z=np.load(p,allow_pickle=True); return {k:z[k] for k in z.files}
    v=[];vt=[];f=[];ft=[];g=[];cur='';names=[]
    for l in open(MH+'3dobjs/base.obj'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): vt.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '):
            cur=l.split()[1]
            if cur not in names: names.append(cur)
        elif l.startswith('f '):
            q=[x.split('/') for x in l.split()[1:]]
            f.append([int(a[0])-1 for a in q]+[-1]*(4-len(q))); ft.append([int(a[1])-1 for a in q]+[-1]*(4-len(q))); g.append(names.index(cur))
    d=dict(v=np.array(v),vt=np.array(vt),f=np.array(f),ft=np.array(ft),g=np.array(g),names=np.array(names))
    np.savez(p,**d); return d
_c={}
def cible(nom):
    """Un « target » : les sommets qui bougent, et de combien."""
    if nom not in _c:
        a=np.array([[float(x) for x in l.split()] for l in open(MH+'targets/'+nom+'.target') if l.strip() and l[0]!='#']).reshape(-1,4); _c[nom]=(a[:,0].astype(int),a[:,1:4])
    return _c[nom]
