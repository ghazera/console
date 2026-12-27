import bpy, math, numpy as np
from mathutils import Vector
def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=3; c.volume_bounces=0; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; w=bpy.data.worlds.new('m'); s.world=w; w.use_nodes=True; s.render.threads_mode='FIXED'; s.render.threads=2; return s
def fond(col,k): n=bpy.context.scene.world.node_tree.nodes; b=n.get('Background') or next(x for x in n if x.type=='BACKGROUND'); b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=k
def vise(o,p,vers): o.location=p; o.rotation_euler=(Vector(vers)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def lampe(typ,p,vers,e,col=(1,1,1),t=1.,angle=1.):
    l=bpy.data.lights.new('l',typ); l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); vise(o,p,vers)
    if typ=='AREA': l.size=t
    else: l.shadow_soft_size=t
    if typ=='SPOT': l.spot_size=angle; l.spot_blend=.5
    return o
def camera(p,vers,mm=50,fish=0.,w=512,h=512,flou=0.,net=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); vise(o,p,vers); c.lens=mm; c.clip_start=.01; s=bpy.context.scene; s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    if fish: c.type='PANO'; c.panorama_type='FISHEYE_EQUISOLID'; c.fisheye_lens=fish; c.fisheye_fov=math.radians(200)
    if flou: c.dof.use_dof=True; c.dof.aperture_fstop=flou; c.dof.focus_distance=net
    return o
def rend(f,spp=32,alpha=False,q=None):
    s=bpy.context.scene; s.cycles.samples=spp; s.render.film_transparent=alpha; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; s.render.filepath=f; bpy.ops.render.render(write_still=True)
