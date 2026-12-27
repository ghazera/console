import os; from PIL import Image; import numpy as np
D='../../../src/soiree/images/'; os.chdir(os.path.dirname(os.path.abspath(__file__)))
def f(src,dst,w,h,g=1.,q=80):
    i=Image.open(src); a=i.mode=='RGBA' and i.getextrema()[3][0]<255; i=i.convert('RGBA' if a else 'RGB'); m=max(1,round(i.width*.003)) if not a else 0; i=i.crop((m,m,i.width-m,i.height-m)).resize((w,h),Image.LANCZOS); x=np.asarray(i).astype(float); x[...,:3]=np.clip(x[...,:3]*g,0,255); Image.fromarray(x.astype('uint8')).save(f'{D}{dst}.webp',quality=q,method=6)
f('hotel/mur.png','mur',1024,1024,1.12); f('hotel/porte.png','porte',512,1024,1.12); f('tex/moquette.png','moquette',1024,1024,1.,76); f('tex/moquette-bleue.png','moquette-bleue',1024,1024,1.,76)
if os.path.exists('hotel/mur-yeux.png'): f('hotel/mur-yeux.png','mur-yeux',1024,1024,1.12)
for n in ('plante','plante-morte'): i=Image.open(f'hotel/{n}.png'); f(f'hotel/{n}.png',n,512,round(512*i.height/i.width),1.5)
for n in ('chaussures','plateau'): i=Image.open(f'hotel/{n}.png'); f(f'hotel/{n}.png',n,256,round(256*i.height/i.width),1.2)
f('hotel/mur-bains.png','mur-bains',1024,1024,1.1,76); f('hotel/sol-bains.png','sol-bains',1024,1024,1.05,74); f('hotel/porte-bains.png','porte-bains',512,1024,1.05,76)
