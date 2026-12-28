# L'homme aux yeux bandés : python bande.py IMAGE HAUTEUR SPP   (face, gauche, droite, flaire, crie, debout, tend)
import sys,math,time; from decor import *
import corps as C, pose; from debout import GENS; from tout import EX
im,H,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); S.vide(); d={**GENS['grand']}; p=dict(pose.DEBOUT); ex='neutre'
def cou(a,b=0,c=0): return {'neck01':(b*.5,c,a*.3),'neck02':(b*.3,0,a*.3),'head':(b,c,a*.55)}
AZ,EL={'gauche':(42,-3),'droite':(-42,-3),'flaire':(10,-24)}.get(im,(0,0))
if im in ('gauche','droite','flaire'): ex='a'
if im=='crie': ex='o'
if im=='tend': p.update({'upperarm01.L':(-62,26,0),'upperarm01.R':(-48,-26,0),'lowerarm01.L':(-18,0,0),'lowerarm01.R':(-26,0,0)}); ex='a'
d['expr']={**d.get('expr',{}),**EX[ex],'eye-left-closure':1.,'eye-right-closure':1.}
if im=='crie': d['expr'].update({'mouth-open':1.05}); d.update({'dents_n':25,'dents_h':1.25,'dents_travers':.8})
d['pose']=p; h=C.humain(d); X=h['X']; o=h['oeil']
# La bande : une ceinture de toile, posée sur la tête elle-même.
T=X[:13380]; e3=X[C.groupe('joint-l-eye')].mean(0); e4=X[C.groupe('joint-r-eye')].mean(0); m=(e3+e4)/2; ax=Vector(e3-e4).normalized(); c=T[(T[:,2]>m[2]-1.4)&(T[:,2]<m[2]+1.6)&(abs(T[:,0]-m[0])<1.8)&(abs(T[:,1]-m[1])<2.6)]
cen=X[C.groupe('joint-head')].mean(0); av=Vector(m-cen); av=(av-ax*av.dot(ax)).normalized(); ha=av.cross(ax).normalized(); 
if ha.z<0: ha=-ha
cen=m-np.array(av)*.95; n=120; nz=9
def rayon(z,a):
    dv=ax*math.cos(a)+av*math.sin(a); org=Vector(cen)+ha*z; hit=h['arbre'].ray_cast(org+dv*4,-dv); return (hit[0]-org).length if hit[0] else .8
AN=[2*math.pi*i/n for i in range(n)]; haut_=[rayon(.62,a) for a in AN]
def tour(z0,larg,pente,ep,ph):
    rs=np.zeros((nz,n))
    for j in range(nz):
        for i,a in enumerate(AN): z=z0+(j/(nz-1)-.5)*2*larg+pente*math.cos(a+ph)+.03*math.sin(a*5+ph); r=rayon(z,a); cote=abs(math.cos(a))>.55; rs[j,i]=min(r,haut_[i]+.03) if cote or math.sin(a)<0 else r
    for _ in range(2): rs=(rs+np.roll(rs,1,1)+np.roll(rs,-1,1))/3+.004
    V=[]
    for j in range(nz):
        for i,a in enumerate(AN):
            z=z0+(j/(nz-1)-.5)*2*larg+pente*math.cos(a+ph)+.03*math.sin(a*5+ph); dv=ax*math.cos(a)+av*math.sin(a); u=(j/(nz-1)-.5)*2; pl=.018*math.sin(u*7+a*3+ph)+.012*math.sin(u*13-a*5)
            V.append(tuple(Vector(cen)+ha*z+dv*float(rs[j,i]+ep+pl+.02*(1-u**4))))
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(nz-1) for i in range(n)]; o=mesh('bande',V,F,to.m,lisse=True); q=o.modifiers.new('e','SOLIDIFY'); q.thickness=.04
to=N('toile'); q=to.p; tc=to.n('ShaderNodeTexCoord'); z=to.n('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=.9; z.inputs['Detail'].default_value=9; to.l(tc.outputs['Object'],z.inputs['Vector']); ra=to.n('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position=.3; ra.color_ramp.elements[1].position=.5; ra.color_ramp.elements[0].color=(*lin('#3a1a12'),1); ra.color_ramp.elements[1].color=(*lin('#b3a78f'),1); to.l(z.outputs[0],ra.inputs[0]); 
der=ra.outputs[0]
for e_,r_ in ((e3,.62),(e4,.5)):
    dn=to.n('ShaderNodeVectorMath',operation='DISTANCE'); dn.inputs[1].default_value=(float(e_[0]),float(e_[1])-.35,float(e_[2])-.05); ad=to.n('ShaderNodeVectorMath',operation='ADD'); z2=to.n('ShaderNodeTexNoise'); z2.inputs['Scale'].default_value=3.; to.l(tc.outputs['Object'],z2.inputs['Vector']); sc_=to.n('ShaderNodeVectorMath',operation='SCALE'); sc_.inputs['Scale'].default_value=.5; to.l(z2.outputs[1],sc_.inputs[0]); to.l(tc.outputs['Object'],ad.inputs[0]); to.l(sc_.outputs[0],ad.inputs[1])
    of=to.n('ShaderNodeVectorMath',operation='SUBTRACT'); of.inputs[1].default_value=(.25,.25,.25); to.l(ad.outputs[0],of.inputs[0]); to.l(of.outputs[0],dn.inputs[0]); mr=to.n('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=r_*.35; mr.inputs['From Max'].default_value=r_*1.15; mr.inputs['To Min'].default_value=.94; mr.inputs['To Max'].default_value=0.; to.l(dn.outputs['Value'],mr.inputs[0])
    mx=to.n('ShaderNodeMix',data_type='RGBA'); to.l(mr.outputs[0],mx.inputs[0]); to.l(der,mx.inputs[6]); mx.inputs[7].default_value=(*lin('#2a0c08'),1); der=mx.outputs[2]
to.l(der,q.inputs['Base Color']); q.inputs['Roughness'].default_value=1.
w=to.n('ShaderNodeTexWave'); w.inputs['Scale'].default_value=60; to.l(tc.outputs['Object'],w.inputs['Vector']); bu=to.n('ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.02; to.l(w.outputs[0],bu.inputs['Height']); to.l(bu.outputs[0],q.inputs['Normal'])
tour(.02,.2,.05,.03,0.); tour(.1,.17,-.07,.075,.6); tour(-.03,.13,.02,.115,2.)
S.fond((.012,.016,.026),.5); corps_=im in ('debout','tend'); bas=float(X[:,2].min())-.1; haut=float(X[:,2].max())+.4
if corps_:
    mi=(haut+bas)/2; S.lampe('SPOT',(-3,-15,9),(0,0,2.),5200,(.8,.88,1),.5,math.radians(80)); S.lampe('AREA',(5,6,8),(0,0,2),500,(.45,.6,1),2.5); S.lampe('AREA',(-5,4,5),(0,0,1),240,(1,.6,.35),2.)
    S.camera((0,-30,mi+1.),(0,0,mi),36*30/((haut-bas)*1.03),w=int(H*(.95 if im=='tend' else .56)),h=H); k=bpy.context.scene.camera.data; k.sensor_fit='VERTICAL'; k.sensor_height=36
else:
    q=(0,o[1],o[2]-.3); S.lampe('SPOT',(-2.6,o[1]-7,o[2]+2.6),q,1500,(.86,.93,1),.25,math.radians(60)); S.lampe('AREA',(3.6,o[1]+3,o[2]+2),q,190,(.42,.58,1),2.2); S.lampe('AREA',(2.4,o[1]-2.5,o[2]-2.4),q,34,(1,.55,.3),1.4)
    S.camera((0,o[1]-9,o[2]+.1),(0,o[1],o[2]-.35),82,w=H,h=H); ce=Vector((0,o[1]+.9,o[2]-.35)); from mathutils import Matrix; M=Matrix.Translation(ce)@Matrix.Rotation(math.radians(AZ),4,'Z')@Matrix.Rotation(math.radians(EL),4,'X')@Matrix.Translation(-ce); bpy.context.view_layer.update()
    for ob in bpy.context.scene.objects:
        if ob.type in ('LIGHT','CAMERA'): ob.matrix_world=M@ob.matrix_world
S.rend(f'gens/aveugle-{im}.png',SPP,True); print(im,flush=True)
