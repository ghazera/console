# Les matières des décors, dessinées : papier peint, taches, affiches, carrelage.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import glob, sys
O=sys.argv[1]; R=np.random.default_rng(7)
def bruit(w,h,e,s=1):
    a=np.zeros((h,w)); k=1.
    for i in range(5):
        n=max(2,int(e*2**i)); b=Image.fromarray((R.random((max(2,n*h//w),n))*255).astype('uint8')).resize((w,h),Image.BICUBIC); a+=np.asarray(b)/255*k; k*=.55
    a-=a.min(); return a/a.max()
def sauve(a,n): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{O}/{n}.png')
# Papier peint : des fleurs qui ont trop vécu.
def papier(n,fond,motif,sale):
    w=1024; im=Image.new('RGB',(w,w),fond); d=ImageDraw.Draw(im)
    for r in range(9):
        for c in range(9):
            x=c*128+(r%2)*64; y=r*128
            for k in range(6):
                a=k*np.pi/3; d.ellipse([x+18*np.cos(a)-11,y+18*np.sin(a)-11,x+18*np.cos(a)+11,y+18*np.sin(a)+11],fill=motif)
            d.ellipse([x-8,y-8,x+8,y+8],fill=fond); d.line([x,y+26,x+4,y+72],fill=motif,width=4); d.ellipse([x+4,y+40,x+26,y+52],fill=motif); d.ellipse([x-22,y+52,x+2,y+64],fill=motif)
    for c in range(0,w,64): d.line([c,0,c,w],fill=tuple(int(v*.93) for v in fond),width=2)
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(.8))).astype(float); t=bruit(w,w,4); u=bruit(w,w,3); a*=(1-sale*np.clip((t-.45)*2.2,0,1))[...,None]*[1,.93,.8]; a*=(1-.3*np.clip((u-.74)*4,0,1))[...,None]
    # Des coulures.
    for k in range(18):
        x=R.integers(20,w-30); L=R.integers(150,700); ww=R.integers(6,26); y=np.arange(L); f=(1-y/L)*.28; a[:L,x:x+ww]*=(1-f)[:,None,None]
    sauve(a,n)
papier('papier',(158,147,116),(118,104,78),.3); papier('papier2',(118,134,124),(86,104,96),.32)
w=1024; a=np.full((w,w,3),(176,170,158.)); a*=(1-.35*np.clip((bruit(w,w,5)-.5)*2,0,1))[...,None]; a*=(1-.5*np.clip((bruit(w,w,3)-.7)*4,0,1))[...,None]*[1,.94,.84]; sauve(a,'platre')
# Tapis de couloir.
im=Image.new('RGB',(512,2048),(92,24,26)); d=ImageDraw.Draw(im)
for b,c in ((18,(150,118,62)),(34,(40,16,22)),(48,(150,118,62))): d.rectangle([b,b,511-b,2047-b],outline=c,width=8)
for y in range(140,2000,170):
    for k,c in ((74,(40,16,22)),(54,(150,118,62)),(34,(92,24,26)),(16,(40,16,22))): d.polygon([(256,y-k),(256+k*1.6,y),(256,y+k),(256-k*1.6,y)],fill=c)
a=np.asarray(im).astype(float)*(.72+.4*bruit(512,2048,30))[...,None]*(1-.4*np.clip((bruit(512,2048,3)-.6)*3,0,1))[...,None]; sauve(a,'tapis')
# Carrelage du souterrain.
def carreau(n,col,joint,sale,g=8):
    w=1024; a=np.full((w,w,3),col,float); p=w//g; v=R.random((g,g))
    for r in range(g):
        for c in range(g): a[r*p:(r+1)*p,c*p:(c+1)*p]*=.95+.07*v[r,c]
    for k in range(g): a[k*p:k*p+5]=joint; a[:,k*p:k*p+5]=joint
    a*=(1-sale*np.clip((bruit(w,w,4)-.5)*2,0,1))[...,None]*[1,.97,.9]; sauve(a,n)
carreau('carreau',(226,227,219),(150,150,142),.16); carreau('dalles',(120,122,120),(84,85,84),.28,4)
print('ok')
