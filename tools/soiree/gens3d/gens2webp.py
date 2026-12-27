import os,glob,sys; from PIL import Image,ImageFilter; import numpy as np
D='../../../src/soiree/images/'; os.chdir(os.path.dirname(os.path.abspath(__file__)))
def range_(im,gain,sat,tein,gam=.9):
    a=np.asarray(im.convert('RGBA')).astype(float)/255; c=a[...,:3]; l=c@np.array([.3,.55,.15]); c=l[...,None]+(c-l[...,None])*sat; c=np.clip(c*gain*np.array(tein),0,1.4); c=c/(1+.42*c**1.6)*1.3; c=np.clip(c,0,1)**gam; n=np.random.default_rng(1).normal(0,.03,c.shape[:2]); c=np.clip(c*(1+n[...,None]),0,1); a[...,:3]=c
    al=a[...,3]; al=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(float)/255; a[...,3]=np.minimum(a[...,3],al); return Image.fromarray((a*255).astype('uint8'),'RGBA')
def sort(src,dst,h,gain,sat,tein,larg=None,gam=.9):
    if not os.path.exists(f'gens/{src}.png'): print('manque',src); return
    i=Image.open(f'gens/{src}.png').convert('RGBA'); w,H=i.size; b=i.getbbox(); m=larg or max(w/2-b[0],b[2]-w/2)/H+.012; m=min(m,w/2/H); i=i.crop((round(w/2-m*H),0,round(w/2+m*H),H)); i=i.resize((round(i.width*h/H),h),Image.LANCZOS); range_(i,gain,sat,tein,gam).save(f'{D}{dst}.webp',quality=82,method=6,alpha_quality=88)
F=(1.02,1.,.94)
for k in range(8):
    for v in ('','-sourire','-dos','-vide'): sort(f'passant-couloir{v}-m{k}',f'passant{v}-{k}',512,1.3,.6,(.88,1.,1.16),.21)
    sort(f'grand-couloir-vrai-vide-c{k}',f'grand-court-{k}',560,1.15,.55,(.92,1.,1.1))
sort('femme-couloir-dos','femme-dos',512,1.25,.6,(.88,1.,1.18)); sort('femme-couloir','femme',512,1.25,.6,(.88,1.,1.18)); sort('femme-couloir-vide-vrai','femme-vrai',512,1.25,.55,(.88,1.,1.18))
for s,d in (('torche','grand'),('noir','grand-noir'),('torche-tete','grand-tete'),('torche-bras','grand-bras'),('torche-main','grand-main'),('torche-dos','grand-dos')): sort('grand-'+s,d,860,.82 if s!='noir' else 1.5,.62,(.97,1.,1.02),None,1.12)
for v in ('','-a','-o','-ferme','-sourire','-tete','-vrai','-vrai-vide'): sort('grand-torche-buste'+v,'grand-buste'+v,600,.74,.62,(.98,1.,1.),None,1.18)
sort('grand-noir-buste','grand-buste-noir',600,1.5,.6,(.95,1.,1.05))
