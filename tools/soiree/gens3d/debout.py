# Des gens en entier : python debout.py QUI IMAGE HAUTEUR SPP
import sys,math,time; sys.path.insert(0,'.')
import scene as S, corps as C, pose, bpy
from gens import GENS
from tout import EX
B=dict
GENS['grand']=B(genre=1,age=.55,peau={'caucasian':1},muscle=.2,poids=.05,hauteur=1.,traits={'head/head-oval':1.,'head/head-scale-vert-incr':.7,'cheek/*-cheek-bones-incr':.9,'cheek/*-cheek-volume-decr':1.,'eyes/*-eye-bag-incr':.8,'nose/nose-scale-horiz-decr':.5,'mouth/mouth-scale-horiz-incr':.5,'neck/neck-scale-vert-incr':1.,'armslegs/l-hand-fingers-length-incr':.8,'armslegs/r-hand-fingers-length-incr':.8},teint='#d3cdc4',levres='#8f7d7c',iris='#cfd2d0',cheveux='#6a645c',long=.03,meches=2,sourcil=.12,habit={'col':'#131418','maille':'toile','bas':-3.2,'pantalon':'#0e0f11','pieds':'#0a0a0b','ep':.2,'plis':.18,'jupe':-5.6},graine=8,cernes=1.1)
GENS['passant']=B(genre=1,age=.5,peau={'caucasian':1},muscle=.45,poids=.5,traits={'head/head-square':.4,'nose/nose-scale-vert-incr':.3,'chin/chin-height-incr':.3},teint='#c99a82',iris='#5a6468',cheveux='#3a3028',long=.35,volume=.06,habit={'col':'#4a4338','maille':'toile','bas':-3.6,'pantalon':'#2a2c30','pieds':'#1a1310','ep':.22,'plis':.16,'jupe':-4.2},graine=21)
GENS['femme']=B(genre=0,age=.45,peau={'caucasian':1},muscle=.35,poids=.35,traits={'head/head-oval':.6},teint='#d3b2a2',iris='#3c3a38',cheveux='#17120f',coiffure='arriere',long=.8,habit={'col':'#5a5f66','maille':'toile','bas':-3.,'pantalon':'#2a2624','pieds':'#17120f','ep':.17,'plis':.14,'jupe':-4.4},graine=31)
def marche(k,n=8,a=1.):
    t=2*math.pi*k/n; s=math.sin(t); c=math.cos(t); gl=max(0,-c)
    return {'upperleg01.L':(-24*s*a,0,0),'upperleg01.R':(24*s*a,0,0),'lowerleg01.L':((8+44*max(0,math.cos(t)))*a,0,0),'lowerleg01.R':((8+44*max(0,-math.cos(t)))*a,0,0),'upperarm01.L':(16*s*a,38,0),'upperarm01.R':(-16*s*a,-38,0),'lowerarm01.L':(-14*a,0,0),'lowerarm01.R':(-14*a,0,0),'spine03':(3,0,3*s*a)}
def lumiere(q):
    if q=='couloir': S.fond((.5,.42,.32),.34); S.lampe('AREA',(0,-7,12),(0,0,0),900,(1,.8,.58),3); S.lampe('AREA',(-5,3,9),(0,0,2),350,(1,.78,.55),3); S.lampe('AREA',(5,3,9),(0,0,2),350,(1,.78,.55),3)
    if q=='torche': S.fond((.01,.012,.02),.4); S.lampe('SPOT',(.8,-15,5),(0,0,1.),7600,(1,.95,.86),.14,math.radians(100)); S.lampe('AREA',(-4,5,6),(0,0,2),160,(.4,.55,.95),2.)
    if q=='noir': S.fond((.03,.045,.075),.5); S.lampe('AREA',(-4,5,6),(0,0,2),520,(.42,.58,.95),2.4); S.lampe('AREA',(3,4,8),(0,0,3),160,(.42,.58,.95),2.)
if __name__=='__main__':
    qui,im,H,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); t=time.time(); c=GENS[qui]; S.vide(); d={**c}; bits=im.split('-'); lum=bits[0]; ex='neutre'; p=dict(pose.DEBOUT); tourne=0
    for b in bits[1:]:
        if b.startswith('m') and b[1:].isdigit(): p={**p,**marche(int(b[1:]))}
        elif b.startswith('c') and b[1:].isdigit(): p={**p,**marche(int(b[1:]),8,1.7)}
        elif b in EX: ex=b
        elif b=='dos': tourne=1
        elif b=='tete': p={**p,'neck01':(0,14,0),'neck02':(0,12,0),'neck03':(0,10,0),'head':(0,14,0)}
        elif b=='bras': p={**p,'upperarm01.L':(-52,30,0),'upperarm01.R':(-52,-30,0),'lowerarm01.L':(-24,0,0),'lowerarm01.R':(-24,0,0)}
        elif b=='main': p={**p,'upperarm01.L':(-78,24,0),'lowerarm01.L':(-8,0,0)}
        elif b=='vide': d.update({'pupille':2.4,'terne':False})
    d['expr']={**c.get('expr',{}),**EX[ex]}; d['pose']={**p,**c.get('pose',{})}; h=C.humain(d); o=h['oeil']; haut=o[2]+1.25; bas=float(h['X'][:,2].min())-.1; mi=(haut+bas)/2; L=haut-bas
    lumiere(lum); s=-1 if tourne else 1
    if tourne:
        for q in list(bpy.context.scene.objects):
            if q.type=='LIGHT' : q.location.y*=-1; S.vise(q,q.location,(0,0,1))
    if 'buste' in bits: S.camera((0,s*(o[1]-9),o[2]+.1),(0,o[1],o[2]-.35),82,w=H,h=H)
    else: S.camera((0,s*-30,mi+1.),(0,0,mi),36*30/(L*1.03),w=int(H*.56),h=H); bpy.context.scene.camera.data.sensor_fit='VERTICAL'; bpy.context.scene.camera.data.sensor_height=36
    S.rend(f'gens/{qui}-{im}.png',SPP,True); print(qui,im,round(L,2),round(time.time()-t,1),flush=True)
