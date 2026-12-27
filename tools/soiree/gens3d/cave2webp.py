import sys,os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter
import numpy as np
D='../../../src/soiree/images/'
G=dict(cave=1.5,allee=1.35,**{'lit-0':1.35,'lit-1':1.35,'lit-debout':1.35,'lit-oeil':1.35},chaufferie=1.5,cabine=1.4,grille=1.3)
for q,g in G.items():
    f=f'decors/{q}.png'
    if not os.path.exists(f): print('manque',q); continue
    im=Image.open(f); a=np.asarray(im.convert('RGBA')).astype(float)/255; c=a[...,:3]
    c=1-np.exp(-c*g*1.15); c=c/max(1e-3,1-np.exp(-g*1.15)); a[...,:3]=np.clip(c,0,1)
    o=Image.fromarray((a*255).astype('uint8')); al=a[...,3].min()<.99
    if not al: o=o.convert('RGB')
    print(q,im.size,'alpha' if al else '')
    o.resize((1280,720),Image.LANCZOS).save(f'{D}{q}.webp',quality=80,method=6,alpha_quality=85)
    if q=='cave': o.convert('RGB').resize((960,540),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3.2)).save(f'{D}cave-flou.webp',quality=72,method=6)
