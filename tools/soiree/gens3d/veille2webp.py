# Les images de surveillance et l'homme aux yeux bandés, prêtes pour la page : python veille2webp.py [nom …]
import sys,os,glob; os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
D='../../../src/soiree/images/'; seul=sys.argv[1:]; tot=0
def pose(a,g):
    c=a[...,:3]; c=1-np.exp(-c*g*1.15); c=c/max(1e-3,1-np.exp(-g*1.15)); a[...,:3]=np.clip(c,0,1); return a
for f in sorted(glob.glob('veille/*.png')):
    n=os.path.basename(f)[:-4]
    if seul and n not in seul: continue
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)/255; yeux=n.endswith('yeux')
    coin=None
    if not yeux and not n.startswith('jardin'):
        # Le coin par où l'on voit le ciel : noir.
        q=a[-6:,:6].reshape(-1,3).mean(0); m=np.abs(a-q).max(-1)<.02
        if q[2]>q[0]+.02: z=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).copy(); ImageDraw.floodfill(z,(1,z.height-2),128); coin=np.array(z)==128
    if yeux: a=pose(a,1.9)
    else:
        # Un vieux capteur : peu de couleurs, des noirs relevés, un peu de vert.
        r=np.asarray(Image.open('veille/'+n.rsplit('-',1)[0]+'-rien.png').convert('RGB')).astype(float)/255; l=np.percentile(r.mean(-1),97); a=pose(a,1.25 if n.startswith('jardin') else float(np.clip(1.6*.62/max(l,.12),1.3,4.6))); y=a@np.array([.3,.59,.11]); a=a*.42+y[...,None]*.58*np.array([.95,1.04,.97]); a=(.03+a*.62) if n.startswith('jardin') else .035+a*.94; coin is not None and a.__setitem__(coin,(.03,.032,.035))
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')); im=im.resize((1280,720),Image.LANCZOS) if yeux else im; p=f'{D}veille-{n}.webp'; im.save(p,quality=74 if yeux else 66,method=6); tot+=os.path.getsize(p)
for f in sorted(glob.glob('gens/aveugle-*.png')):
    n=os.path.basename(f)[:-4]
    if seul and n not in seul: continue
    im=Image.open(f).convert('RGBA'); a=pose(np.asarray(im).astype(float)/255,1.35); im=Image.fromarray((a*255).astype('uint8')); p=f'{D}{n}.webp'; im.save(p,quality=80,method=6,alpha_quality=85); tot+=os.path.getsize(p)
f='decors/carrefour.png'
if os.path.exists(f) and (not seul or 'carrefour' in seul): im=Image.fromarray((pose(np.asarray(Image.open(f).convert('RGB')).astype(float)/255,1.4)*255).astype('uint8')); im.resize((1280,720)).save(D+'carrefour.webp',quality=78,method=6); tot+=os.path.getsize(D+'carrefour.webp')
print(tot//1024,'Ko')
