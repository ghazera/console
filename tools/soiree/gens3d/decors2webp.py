import sys,os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
from brouille import fait,R
from PIL import Image
import numpy as np
D='../../../src/soiree/images/'
for q in R:
    im=fait(q,*R[q]); a=np.asarray(im).astype(float)/255; a=np.clip(a*1.25,0,1)**.92; Image.fromarray((a*255).astype('uint8')).save(f'{D}perron-{q}.webp',quality=80,method=6)
G=dict(clair=1.05,noir=1.5,ouvert=1.15,fenetre=1.25,matin=1.08,escalier=1.35)
for q,g in G.items():
    f=f'decors/{q}.png'
    if not os.path.exists(f): print('manque',q); continue
    im=Image.open(f).convert('RGB'); a=np.asarray(im).astype(float)/255; Image.fromarray((np.clip(a*g,0,1)*255).astype('uint8')).resize((1280,720),Image.LANCZOS).save(f'{D}{q}.webp',quality=80,method=6)
im=Image.open('decors/matin-table.png').convert('RGBA'); a=np.asarray(im).astype(float); a[...,:3]=np.clip(a[...,:3]*1.08,0,255); Image.fromarray(a.astype('uint8')).save(D+'matin-table.webp',quality=80,method=6,alpha_quality=85)
