# Le brouillard, après coup : plus c'est loin, plus ça s'efface.
import numpy as np, sys
from PIL import Image, ImageFilter
def fait(q,L,col,k=1.,halo=.35,dos='decors'):
    a=np.asarray(Image.open(f'{dos}/perron-{q}.png').convert('RGB')).astype(float)/255
    try: z=np.asarray(Image.open(f'{dos}/perron-{q}-z.png')).astype(float); z=(z[...,0] if z.ndim==3 else z); z=z/(65535 if z.max()>255 else 255)*300
    except FileNotFoundError: z=np.full(a.shape[:2],0.)
    f=(1-np.exp(-np.clip(z-14,0,None)/L))[...,None]*k if L else 0.
    b=np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.GaussianBlur(a.shape[0]/45))).astype(float)/255
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; lum=np.exp(-(((x-w*.55)/w*2.2)**2+((y-h*.42)/h*2.6)**2))[...,None]
    c=np.array(col)*(.62+.75*lum); r=a*(1-f)+c*f+b*halo*(.4+f if L else 1.)*.6
    return Image.fromarray((np.clip(r,0,1)*255).astype('uint8'))
R=dict(brume=(46,(.115,.135,.16),.97),crue=(150,(.05,.075,.09),.8),neige=(230,(.12,.15,.2),.75),radio=(0,(0,0,0),0))
if __name__=='__main__':
    for q in sys.argv[2:]: fait(q,*R[q]).save(f'{sys.argv[1]}/{q}.png')
