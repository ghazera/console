# Les motifs de l'hôtel, sans raccord visible : damas (et le même, avec des yeux), moquette, carreaux des bains.
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
R=np.random.default_rng(12); N=1024
def bruit(n,o=6,p=.55,s=0):
    r=np.random.default_rng(s); z=np.zeros((n,n)); a=1.
    for k in range(o):
        m=2**(k+2); g=r.random((m,m)); g=np.pad(g,((0,1),(0,1)),mode='wrap'); x=np.linspace(0,m,n,endpoint=False); i=x.astype(int); f=x-i; f=f*f*(3-2*f); A=g[i][:,i]*(1-f)[None]+g[i][:,i+1]*f[None]; B=g[i+1][:,i]*(1-f)[None]+g[i+1][:,i+1]*f[None]; z+=a*(A*(1-f)[:,None]+B*f[:,None]); a*=p
    return (z-z.min())/(z.max()-z.min())
def hexa(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def damas(yeux):
    s=2; W=N*s; i=Image.new('L',(W,W),0); d=ImageDraw.Draw(i); nx,ny=5,4; cw,ch=W/nx,W/ny
    def feuille(cx,cy,a,l,e,v=255):
        P=[]; 
        for t in np.linspace(0,1,24): P.append((l*t,e*math.sin(math.pi*t)**.8*(1-.35*t)))
        P+= [(x,-y) for x,y in P[::-1]]; c,s_=math.cos(a),math.sin(a); d.polygon([(cx+x*c-y*s_,cy+x*s_+y*c) for x,y in P],fill=v)
    for iy in range(-1,ny*2+1):
        for ix in range(-1,nx+1):
            cx=(ix+(.5 if iy%2 else 0))*cw+cw/2; cy=iy*ch/2+ch/4
            if yeux:
                P=[(cx+cw*.4*u,cy-ch*.17*(1-u*u)) for u in np.linspace(-1,1,30)]+[(cx+cw*.4*u,cy+ch*.13*(1-u*u)) for u in np.linspace(1,-1,30)]; d.polygon(P,fill=255); r=ch*.115; d.ellipse((cx-r,cy-r-ch*.02,cx+r,cy+r-ch*.02),fill=70); r*=.5; d.ellipse((cx-r,cy-r-ch*.02,cx+r,cy+r-ch*.02),fill=0); d.ellipse((cx+r*.2,cy-r*1.1-ch*.02,cx+r*1.,cy-r*.3-ch*.02),fill=255)
                for k in range(-3,4): feuille(cx+k*cw*.09,cy-ch*(.2-.012*k*k),-math.pi/2+k*.16,ch*.08,ch*.008)
                feuille(cx,cy+ch*.17,math.pi/2,ch*.1,ch*.03)
            else:
                for k,(a,l,e) in enumerate(((0,.27,.055),(.62,.2,.04),(1.15,.17,.034),(1.85,.13,.03),(2.6,.12,.026))):
                    for sg in (-1,1): feuille(cx,cy+ch*.05,-math.pi/2+sg*a,ch*l,ch*e)
                feuille(cx,cy+ch*.07,math.pi/2,ch*.16,ch*.028); r=ch*.026; d.ellipse((cx-r,cy+ch*.05-r,cx+r,cy+ch*.05+r),fill=0)
            for sg in (-1,1):
                P=[(cx+sg*cw*(.5-.5*.5*(1-math.cos(math.pi*t))*0-.46*math.sin(math.pi*t)*0)-0+sg*cw*(-.25+.25*math.cos(2*math.pi*(t-.5))*1.),cy-ch/2+ch*t) for t in np.linspace(0,1,40)]
                d.line(P,fill=150,width=int(W*.0035))
    m=np.asarray(i.resize((N,N),Image.LANCZOS),float)/255; f=hexa('#1f3a37'); c=hexa('#7d8f6a'); g=bruit(N,7,.6,3); tr=bruit(N,3,.6,9); st=.5+.5*np.sin(np.arange(N)/N*2*math.pi*180)[None]
    a=f+(c-f)*(m*(.62+.25*g))[...,None]; a*=(.86+.2*g+.03*st)[...,None]; a*=(1-.34*np.clip(tr-.56,0,1)*2.2)[...,None]; return Image.fromarray(np.clip(a,0,255).astype('uint8'))
damas(0).save('tex/damas.png'); damas(1).save('tex/damas-yeux.png')
def moquette(c1,c2,c3,seed):
    # Une travée : parquet, bordure, écailles d'éventail.
    s=2; W=N*s; i=Image.new('RGB',(W,W),c1); d=ImageDraw.Draw(i); r=W/8
    for iy in range(0,19):
        y=iy*r/2-r*.5
        for ix in range(-1,9):
            x=(ix+(.5 if iy%2 else 0))*r+r/2
            for k,c in ((1.,c2),(.93,c1),(.72,c3),(.66,c1),(.46,c2),(.4,c1),(.2,c3)): q=r*.5*k; d.ellipse((x-q,y-q+r*.5,x+q,y+q+r*.5),fill=c)
    a=np.asarray(i.resize((N,N),Image.LANCZOS),float); f=R.random((N,N)); f=np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)),float)/255; g=bruit(N,6,.6,seed)
    a*=(.62+.5*f+.22*(g-.3))[...,None]; x=np.arange(N)/N; b=np.minimum(x,1-x); bord=np.where((b>.135)&(b<.15),1,0)+np.where((b>.16)&(b<.166),1,0); a=a*(1-bord[None,:,None])+bord[None,:,None]*hexa(c3)*(.7+.4*f)[...,None]
    pq=np.zeros_like(a); lat=(b*N/36).astype(int); gr=bruit(N,7,.7,seed+1); et=np.asarray(Image.fromarray((R.random((64,N))*255).astype('uint8')).resize((N,N),Image.BICUBIC),float)/255
    for q in range(5): pq[:,lat==q]=hexa(('#4a2f1c','#54351f','#442a18','#5a3a22','#4c301c')[q])
    pq*=(.62+.5*et*.6+.35*gr)[...,None]; ar=np.abs(b*N/36-np.round(b*N/36))<.03; pq[:,ar]*=.3; m=(b<.125)[None,:,None]; a=np.where(m,pq,a); om=np.clip((b-.125)/.012,0,1); a*=np.where(b<.125,1-.5*np.exp(-(.125-b)/.012),.75+.25*om)[None,:,None]; return Image.fromarray(np.clip(a,0,255).astype('uint8'))
moquette('#5a1420','#7c2430','#a07a3c',5).save('tex/moquette.png'); moquette('#1a3a4a','#285a66','#a08a4c',5).save('tex/moquette-bleue.png')
