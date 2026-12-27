# Les décors : tout en boîtes, en bois et en lampes. 1 unité = 10 cm.
import sys,math,os,time; sys.path.insert(0,'.')
import scene as S, bpy, numpy as np
from mathutils import Vector
TEX=os.path.abspath('tex'); R=np.random.default_rng(3)
def lin(h): h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x+.055)/1.055)**2.4 if x>.04 else x/12.92 for x in c)
class N:
    def __init__(s,nom):
        s.m=bpy.data.materials.new(nom); s.m.use_nodes=True; s.t=s.m.node_tree; s.p=next(x for x in s.t.nodes if x.type=='BSDF_PRINCIPLED')
    def n(s,typ,**k):
        o=s.t.nodes.new(typ)
        for a,b in k.items(): setattr(o,a,b)
        return o
    def l(s,a,b): s.t.links.new(a,b)
def uni(col,rug=.6,metal=0.,bruit=0.,ech=8.,emis=None,force=0.,spec=.5,relief=0.):
    m=N('uni'); p=m.p; p.inputs['Base Color'].default_value=(*lin(col),1); p.inputs['Roughness'].default_value=rug; p.inputs['Metallic'].default_value=metal; p.inputs['Specular IOR Level'].default_value=spec
    if emis: p.inputs['Emission Color'].default_value=(*lin(emis),1); p.inputs['Emission Strength'].default_value=force
    if bruit or relief:
        c=m.n('ShaderNodeTexCoord'); z=m.n('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=ech; z.inputs['Detail'].default_value=8; m.l(c.outputs['Object'],z.inputs['Vector'])
        if bruit:
            r=m.n('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.7; r.inputs['To Min'].default_value=1-bruit; r.inputs['To Max'].default_value=1+bruit*.3; m.l(z.outputs[0],r.inputs[0]); x=m.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; x.inputs[6].default_value=(*lin(col),1); m.l(r.outputs[0],x.inputs[7]); m.l(x.outputs[2],p.inputs['Base Color'])
        if relief: b=m.n('ShaderNodeBump'); b.inputs['Strength'].default_value=relief; b.inputs['Distance'].default_value=.1; m.l(z.outputs[0],b.inputs['Height']); m.l(b.outputs[0],p.inputs['Normal'])
    return m.m
def bois(col,col2,ech=(1,1,.06),rug=.5,planche=0.,axe='Z'):
    m=N('bois'); p=m.p; c=m.n('ShaderNodeTexCoord'); g=m.n('ShaderNodeMapping'); g.inputs['Scale'].default_value=ech; m.l(c.outputs['Object'],g.inputs[0]); z=m.n('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2.2; z.inputs['Detail'].default_value=9; z.inputs['Distortion'].default_value=1.4; m.l(g.outputs[0],z.inputs[0])
    r=m.n('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=(*lin(col2),1); r.color_ramp.elements[1].color=(*lin(col),1); m.l(z.outputs[0],r.inputs[0]); m.l(r.outputs[0],p.inputs['Base Color'])
    b=m.n('ShaderNodeBump'); b.inputs['Strength'].default_value=.25; b.inputs['Distance'].default_value=.06; m.l(z.outputs[0],b.inputs['Height']); m.l(b.outputs[0],p.inputs['Normal'])
    q=m.n('ShaderNodeMapRange'); q.inputs['To Min'].default_value=rug-.12; q.inputs['To Max'].default_value=rug+.2; m.l(z.outputs[0],q.inputs[0]); m.l(q.outputs[0],p.inputs['Roughness']); return m.m
def image(f,ech=(1,1),rug=.7,relief=.0,teinte=None,rot=0,emis=0.):
    m=N('img'); p=m.p; c=m.n('ShaderNodeTexCoord'); g=m.n('ShaderNodeMapping'); g.inputs['Scale'].default_value=(*ech,1); g.inputs['Rotation'].default_value=(0,0,rot); m.l(c.outputs['UV'],g.inputs[0]); i=m.n('ShaderNodeTexImage'); i.image=bpy.data.images.load(f if '/' in f else f'{TEX}/{f}.png',check_existing=True); m.l(g.outputs[0],i.inputs[0]); m.l(i.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rug
    if emis: m.l(i.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emis
    if relief: b=m.n('ShaderNodeBump'); b.inputs['Strength'].default_value=relief; b.inputs['Distance'].default_value=.05; m.l(i.outputs[0],b.inputs['Height']); m.l(b.outputs[0],p.inputs['Normal'])
    return m.m
def verre(col='#ffffff',rug=.02,ior=1.45):
    m=N('verre'); p=m.p; p.inputs['Base Color'].default_value=(*lin(col),1); p.inputs['Roughness'].default_value=rug; p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=ior; return m.m
def mesh(nom,V,F,mat,uv=None,lisse=False,bev=0.,sub=0):
    d=bpy.data.meshes.new(nom); d.from_pydata([tuple(map(float,v)) for v in V],[],F); d.update()
    if uv is not None:
        u=d.uv_layers.new(name='UVMap')
        for i,l in enumerate(d.loops): u.data[i].uv=uv[i]
    if lisse: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    o=bpy.data.objects.new(nom,d); bpy.context.scene.collection.objects.link(o); d.materials.append(mat)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=2; q.limit_method='ANGLE'
    if sub: q=o.modifiers.new('s','SUBSURF'); q.render_levels=sub; q.levels=sub
    return o
FB=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def boite(a,b,mat,bev=.12,rot=None,uv=None):
    a,b=np.minimum(a,b),np.maximum(a,b); c=(a+b)/2; h=(b-a)/2; V=[(x*h[0],y*h[1],z*h[2]) for x in (-1,1) for y in (-1,1) for z in (-1,1)]
    U=None
    if uv:
        U=[]
        for f in FB:
            P=np.array([V[i] for i in f]); n=np.cross(P[1]-P[0],P[2]-P[0]); k=int(np.argmax(abs(n))); ax=[i for i in (0,1,2) if i!=k]
            U+=[((q[ax[0]]+c[ax[0]])/uv,(q[ax[1]]+c[ax[1]])/uv) for q in P]
    o=mesh('b',V,FB,mat,U,bev=bev); o.location=c
    if rot: o.rotation_euler=rot
    return o
def cyl(p,q,r,mat,r2=None,n=20,lisse=True):
    p,q=Vector(p),Vector(q); r2=r if r2 is None else r2; d=(q-p); L=d.length; V=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),0) for i in range(n)]+[(r2*math.cos(2*math.pi*i/n),r2*math.sin(2*math.pi*i/n),L) for i in range(n)]; F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]
    o=mesh('c',V,F,mat); o.location=p; o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    if lisse:
        for f in o.data.polygons: f.use_smooth=len(f.vertices)==4
    return o
def boule(p,r,mat,ech=(1,1,1),bosse=0.,sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=p); o=bpy.context.object; o.scale=ech; o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if bosse: t=bpy.data.textures.new('t','CLOUDS'); t.noise_scale=r*.7; q=o.modifiers.new('d','DISPLACE'); q.texture=t; q.strength=bosse
    return o
def sol(z,x0,x1,y0,y1,mat,n=1,relief=0.,uv=10.):
    X,Y=np.meshgrid(np.linspace(x0,x1,n+1),np.linspace(y0,y1,n+1)); Z=np.full(X.shape,float(z))
    if relief:
        for k in range(1,6): a=R.random(2)*6; f=.05*1.8**k; Z+=relief/(1.6**k)*np.sin(X*f+a[0]+2*np.sin(Y*f*.6))*np.cos(Y*f*.9+a[1])
    V=np.stack([X,Y,Z],-1).reshape(-1,3); F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]; U=[(V[i][0]/uv,V[i][1]/uv) for f in F for i in f]
    return mesh('sol',V,F,mat,U,lisse=n>1)
def arbre(x,y,h,mat,g=0,seed=0):
    r=np.random.default_rng(seed)
    def br(p,d,l,ra,n):
        q=p
        for k in range(3):
            d2=(d+Vector(r.normal(0,.13,3))).normalized(); q2=q+d2*l/3; cyl(q,q2,ra*(1-k*.22),mat,ra*(1-(k+1)*.22),n=7); q=q2; d=d2
            if n and r.random()<.9:
                for _ in range(2): a=(d+Vector((r.normal(0,.8),r.normal(0,.8),r.normal(.15,.35)))).normalized(); br(q,a,l*r.uniform(.45,.7),ra*.42,n-1)
    br(Vector((x,y,-7)),Vector((r.normal(0,.05),r.normal(0,.05),1)),h,h*.03,3)
def distances(f,L):
    # La même vue, en gris : à quelle distance est chaque chose. Sert au brouillard.
    m=N('dist'); t=m.t; t.nodes.remove(m.p); c=m.n('ShaderNodeCameraData'); q=m.n('ShaderNodeMath',operation='DIVIDE'); q.inputs[1].default_value=L; m.l(c.outputs['View Distance'],q.inputs[0]); e=m.n('ShaderNodeEmission'); m.l(q.outputs[0],e.inputs[0]); o=next(x for x in t.nodes if x.type=='OUTPUT_MATERIAL'); m.l(e.outputs[0],o.inputs[0])
    s=bpy.context.scene; s.view_layers[0].material_override=m.m; v=s.view_settings; a=(v.view_transform,v.look,v.exposure); v.view_transform='Raw'; v.look='None'; v.exposure=0; S.fond((1,1,1),1.); s.render.image_settings.color_depth='16'; S.rend(f,4); s.render.image_settings.color_depth='8'; v.view_transform,v.look,v.exposure=a; s.view_layers[0].material_override=None
