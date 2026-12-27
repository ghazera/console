# Toutes les images d'une personne : python tout.py QUI DOSSIER [images,…]
import sys,time,math,json,os; sys.path.insert(0,'.')
import scene as S, corps as C, pose, numpy as np, bpy
from gens import GENS,YEUX,DENTS,MAINS
POSE={'lowerarm01.L':(-120,-40,0),'wrist.L':(208,)}
EX={'neutre':{}, 'a':{'mouth-open':.38,'mouth-part-later':.2}, 'o':{'mouth-open':.85,'mouth-protusion':.3}, 'ferme':{'eye-left-closure':1.,'eye-right-closure':1.}, 'sourire':{'mouth-retraction':1.1,'mouth-corner-puller':1.5,'eye-left-opened-up':1.,'eye-right-opened-up':1.,'mouth-open':.12}, 'dents':{'mouth-retraction':1.1,'mouth-upward-retraction':1.2,'mouth-depression':.9,'mouth-open':.22,'mouth-elevation':.3}, 'vrai':{'mouth-open':2.3,'eye-left-opened-up':1.8,'eye-right-opened-up':1.8,'mouth-depression':.6}}
def monte(c,ex,plus={}):
    S.vide(); d={**c,**plus}; d['traits']={**c.get('traits',{}),**plus.get('traits_',{})}; d['expr']={**c.get('expr',{}),**EX[ex]}; d['pose']={**pose.DEBOUT,**c.get('pose',{}),**plus.get('pose',{})}; return C.humain(d),d
def judas(h,lit,w=640,bord=None):
    o=h['oeil']; q=(0,o[1],o[2]-.28)
    if lit: S.fond((.01,.012,.02),.4); S.lampe('SPOT',(.5,o[1]-4.6,o[2]+.35),q,620,(1,.95,.86),.12,math.radians(62)); S.lampe('AREA',(0,o[1]-1.4,o[2]+4.2),q,38,(1,.62,.34),.8)
    else: S.fond((.03,.045,.075),.55); S.lampe('AREA',(.4,o[1]-1.1,o[2]+4.),q,95,(1,.6,.32),.55); S.lampe('AREA',(-3.4,o[1]+4,o[2]+1.2),q,110,(.42,.58,.95),2.4)
    S.camera((0,o[1]-2.9,o[2]-.2),(0,o[1],o[2]-.2),fish=26,w=w,h=w); r=bpy.context.scene.render
    if bord: r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=bord
    else: r.use_border=False
def jour(h):
    o=h['oeil']; q=(0,o[1],o[2]-.75); S.fond((.30,.34,.40),.55); S.lampe('AREA',(-3.6,o[1]-2.4,o[2]+1.4),q,170,(.78,.86,1),1.8); S.lampe('AREA',(3,o[1]+1.5,o[2]+1.5),q,40,(1,.8,.6),1.5); S.camera((0,o[1]-7.4,o[2]-.45),q,66,w=460,h=560)
if __name__=='__main__':
    qui,dos=sys.argv[1:3]; c=GENS[qui]; os.makedirs(dos,exist_ok=True); fait=lambda n: os.path.exists(f'{dos}/{qui}-{n}.png'); veux=sys.argv[3].split(',') if len(sys.argv)>3 else None
    BB=(.34,.66,.24,.46); BY=(.30,.70,.47,.62); t=time.time()
    L=[('sombre','neutre',{},0,None),('clair','neutre',{},1,None)]+[(f'{k}-{e}',e,{},l,b) for l,k in ((0,'sombre'),(1,'clair')) for e,b in (('a',BB),('o',BB),('ferme',BY))]+[('clair-sourire','sourire',{},1,None),('vrai','vrai',{'pupille':2.4,'terne':False,'cire':.6,'dents_n':25,'dents_h':1.25,'dents_travers':.8},1,None)]
    for n,ex,pl,lit,b in L:
        if fait(n) or (veux and n not in veux): continue
        h,d=monte(c,ex,pl); judas(h,lit,bord=b); S.rend(f'{dos}/{qui}-{n}.png',16,True); print(n,round(time.time()-t,1),flush=True)
    if not fait('jour') and (not veux or 'jour' in veux): h,d=monte(c,'neutre'); jour(h); S.rend(f'{dos}/{qui}-jour.png',14,True); print('jour',round(time.time()-t,1),flush=True)
    def macro(n,ex,pl,quoi):
        if fait(n) or (veux and n not in veux): return
        h,d=monte(c,ex,pl); o=h['oeil']; b=h['bouche']
        S.fond((.01,.012,.02),.25)
        if quoi=='yeux': q=(0,o[1],o[2]+.02); S.lampe('SPOT',(.7,o[1]-4.,o[2]+.6),q,480,(1,.95,.86),.09,.9); S.camera((0,o[1]-4.2,o[2]+.05),q,118,w=560,h=246)
        if quoi=='dents': q=(0,b[1]-.2,b[2]+.0); S.lampe('SPOT',(.6,o[1]-3.6,b[2]+.5),q,360,(1,.95,.86),.09,.9); S.camera((0,o[1]-4.,b[2]-.05),q,150,w=480,h=326)
        if quoi=='mains':
            m=h['main']; X=h['X']; f=X[C.groupe('joint-l-finger-3-2')].mean(0); q=(m+f)/2+(f-m)*.25; S.lampe('SPOT',(q[0]+.8,q[1]-3.6,q[2]+1.2),q,620,(1,.95,.86),.1,.9); S.camera((q[0]+.5,q[1]-4.,q[2]+.3),tuple(q),60,w=420,h=420)
        S.rend(f'{dos}/{qui}-{n}.png',int(os.environ.get('SPP',12)),False); print(n,round(time.time()-t,1),flush=True)
    for k,pl in YEUX.items(): macro('yeux-'+k,'neutre',pl,'yeux')
    for k,pl in DENTS.items(): macro('dents-'+k,'dents',pl,'dents')
    for k,pl in MAINS.items():
        pl=dict(pl)
        if 'teint_m' in pl: pl['teint']=pl.pop('teint_m')
        if pl.pop('ongles_non',0): pl['ongles']=c.get('teint','#c98f72')
        macro('mains-'+k,'neutre',{**pl,'pose':POSE},'mains')
