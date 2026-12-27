# Des rendus aux images du jeu : lumière remontée, reflets calmés, WebP.
import sys,glob,os,numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
D='../../../src/soiree/images'
def ton(a,gain,gamma): return np.clip(a*gain,0,1.6)**gamma
def doux(a,s=.62): return np.where(a>s,s+(1-s)*(1-np.exp(-(a-s)/(1-s))),a)
def une(f):
    n=os.path.basename(f)[:-4]; q,k=n.split('-',1); im=Image.open(f).convert('RGBA'); A=np.asarray(im).astype(float)/255; a,al=A[...,:3],A[...,3:]
    macro=k.startswith(('yeux','dents','mains'))
    if k.startswith('clair') or k=='vrai': a=doux(ton(a,1.35,.86))
    elif k.startswith('sombre'): a=doux(ton(a,1.5,.84))
    elif k=='jour': a=doux(ton(a,1.18,.92))
    else: a=doux(ton(a,1.12,.95),.7)
    if q in ('ingrid','moussa') and not macro and im.height>300:
        # Le ciré brille trop : on calme le bas de l'image.
        h=a.shape[0]; y=np.linspace(0,1,h)[:,None,None]; m=np.clip((y-(.58 if k!='jour' else .5))/.06,0,1); l=a.max(2,keepdims=True); c=.30+(l-.30)*.22; g=np.where(l>.30,c/np.maximum(l,1e-3),1); sat=(a.max(2)-a.min(2))[...,None]; w=np.clip(1-sat*3,0,1); a=a*(1-m*w)+a*g*m*w
    if q in ('ingrid','moussa') and not macro and im.height>300:
        # Ce qu'il reste de blanc sur le ciré : la couleur du ciré.
        h,w_=a.shape[:2]; bas=np.zeros((h,w_),bool); bas[int(h*(.62 if k!='jour' else .56)):]=True; s_=a.max(2)-a.min(2); ok=bas&(al[...,0]>.9)&(s_>.05); med=np.median(a[ok],0) if ok.sum()>50 else np.array([.2,.07,.07])
        bl=(bas&(((s_<.055)&(a.max(2)>.16))|((s_<.16)&(a.max(2)>.34)))).astype('uint8')*255; m=np.asarray(Image.fromarray(bl).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)[...,None]/255; l=a.mean(2,keepdims=True); a=a*(1-m)+med*(.8+.5*l)*m
    if k=='jour':
        x=np.linspace(0,1,a.shape[1])[None,:,None]; al=al*np.clip(np.minimum(x,1-x)/.13,0,1)**.8
    # La peau rendue tire sur l'orange et la cire : plus froide, plus dure, et du grain dedans.
    l=(a@np.array([.3,.59,.11]))[...,None]; s=.86 if macro else .56 if k.startswith('sombre') else .6 if k!='jour' else .72
    a=l+(a-l)*s
    if not macro:
        a=a*np.array([.97,1.0,1.035]); l=(a@np.array([.3,.59,.11]))[...,None]
        a=a*(.66+.5*np.clip(l*1.25,0,1)); r=np.random.default_rng(len(q)); b=r.normal(0,1,a.shape[:2]); b=(np.asarray(Image.fromarray(np.clip(128+45*b,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))).astype(float)-128)/45
        a=a*(1+.065*b[...,None])
        m=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.UnsharpMask(2.2,55,2)); a=np.asarray(m).astype(float)/255
    out=Image.fromarray((np.clip(np.concatenate([a,al],2),0,1)*255).astype('uint8')); out=out if al.min()<1 else out.convert('RGB')
    out.save(f'{D}/{n}.webp',quality=78 if not macro else 74,method=6,alpha_quality=80); return os.path.getsize(f'{D}/{n}.webp')
if __name__=='__main__':
    l=sorted(glob.glob('rendus/*.png'))
    with ProcessPoolExecutor(3) as e: t=list(e.map(une,l,chunksize=8))
    print(len(l),sum(t)//1024,'Ko')
