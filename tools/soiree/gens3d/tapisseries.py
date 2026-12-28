# Des papiers peints de dessin animé, sans une tache.
from PIL import Image, ImageDraw; import math
def p(nom,fond,f,n=512):
    k=3; im=Image.new('RGB',(n*k,n*k),fond); d=ImageDraw.Draw(im); f(d,n*k); im.resize((n,n),Image.LANCZOS).save(f'tex/{nom}.png')
def goutte(d,x,y,r,c,a=0): d.polygon([(x+math.cos(t+a)*r*(.55+.45*abs(math.cos(t/2)))*(.62),y+math.sin(t+a)*r) for t in [i*.1 for i in range(63)]],fill=c)
def damas(c1,c2):
    def f(d,n):
        q=n//3
        for j in range(-1,4):
            for i in range(-1,4):
                x,y=i*q+(j%2)*q//2+q//4,j*q+q//2; r=q*.34; d.ellipse((x-r*.5,y-r,x+r*.5,y+r),fill=c1); d.ellipse((x-r*.24,y-r*.62,x+r*.24,y+r*.62),fill=c2); [d.ellipse((x+s*r*.72-r*.2,y+r*.2-r*.2,x+s*r*.72+r*.2,y+r*.2+r*.2),fill=c1) for s in (-1,1)]
    return f
def rayures(c1,c2):
    def f(d,n):
        q=n//4
        for i in range(4): d.rectangle((i*q,0,i*q+q*.42,n),fill=c1); [d.ellipse((i*q+q*.71-q*.09,y-q*.09,i*q+q*.71+q*.09,y+q*.09),fill=c2) for y in range(q//4,n,q//2)]
    return f
def tapis(d,n):
    d.rectangle((n*.05,n*.05,n*.95,n*.95),outline='#f0b83a',width=int(n*.03)); d.rectangle((n*.13,n*.13,n*.87,n*.87),outline='#3a2a6a',width=int(n*.02)); d.polygon([(n*.5,n*.22),(n*.78,n*.5),(n*.5,n*.78),(n*.22,n*.5)],fill='#3a2a6a'); d.polygon([(n*.5,n*.34),(n*.66,n*.5),(n*.5,n*.66),(n*.34,n*.5)],fill='#f0b83a')
p('damas','#2f7a5a',damas('#3f9a70','#2a6a50')); p('papier','#e0a040',rayures('#c8862f','#f4c870')); p('papier2','#8a6fc0',damas('#a08ad4','#7458ac')); p('tapis','#b03040',tapis)
