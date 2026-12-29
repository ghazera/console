# Le manoir de Corbelune : la caisse à outils. 1 unité = 1 case ; l'avant d'un meuble regarde vers -y.
import bpy, bmesh, math, os, sys, numpy as np
from mathutils import Matrix, Vector
from contextlib import contextmanager
R = np.random.default_rng(7); PI = math.pi; ICI = [Matrix()]; MOTIFS = ''; VIF = 3.6
def lin(h): h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(((x + .055) / 1.055) ** 2.4 if x > .04 else x / 12.92 for x in c)
def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; k = s.cycles; k.device = 'CPU'; k.use_denoising = True; k.denoiser = 'OPENIMAGEDENOISE'; k.use_adaptive_sampling = True; k.adaptive_threshold = .02
    k.max_bounces = 6; k.diffuse_bounces = 3; k.glossy_bounces = 3; k.transmission_bounces = 4; k.use_light_tree = True; k.sample_clamp_indirect = 4; k.caustics_reflective = k.caustics_refractive = False; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.use_persistent_data = True; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; MAT.clear(); ICI[:] = [Matrix()]; return s
def ciel(col, k): b = next(x for x in bpy.context.scene.world.node_tree.nodes if x.type == 'BACKGROUND'); b.inputs[0].default_value = (*lin(col), 1); b.inputs[1].default_value = k
@contextmanager
def pose(x=0, y=0, rot=0, z=0, k=1.):
    """x, y en cases (y vers le bas du plan), rot en degrés."""
    ICI.append(ICI[-1] @ Matrix.Translation((x, -y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(k, 4))
    try: yield
    finally: ICI.pop()
# --- Matières ---
MAT = {}
def mat(col, rug=.55, metal=0., grain=0., ech=6., relief=0., emis=None, force=0., spec=.5, velours=0., col2=None, etire=(1, 1, 1), sss=0., verni=0., alpha=1.):
    cle = (col, rug, metal, grain, ech, relief, emis, force, spec, velours, col2, etire, sss, verni, alpha)
    if cle in MAT: return MAT[cle]
    m = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); I = p.inputs
    I['Base Color'].default_value = (*lin(col), 1); I['Roughness'].default_value = rug; I['Metallic'].default_value = metal; I['Specular IOR Level'].default_value = spec; I['Alpha'].default_value = alpha
    if velours: I['Sheen Weight'].default_value = velours; I['Sheen Roughness'].default_value = .4; I['Sheen Tint'].default_value = (*[min(1, x * 3 + .1) for x in lin(col)], 1)
    if verni: I['Coat Weight'].default_value = verni; I['Coat Roughness'].default_value = .12
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.1, .04, .02); I['Subsurface Scale'].default_value = .4
    if emis: I['Emission Color'].default_value = (*lin(emis), 1); I['Emission Strength'].default_value = force
    if grain or relief or col2:
        c = t.nodes.new('ShaderNodeTexCoord'); g = t.nodes.new('ShaderNodeMapping'); g.inputs['Scale'].default_value = etire; t.links.new(c.outputs['Object'], g.inputs[0]); z = t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = ech; z.inputs['Detail'].default_value = 7; t.links.new(g.outputs[0], z.inputs['Vector'])
        r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .34, .66; a = lin(col2) if col2 else tuple(x * (1 - grain) for x in lin(col)); e[0].color = (*a, 1); e[1].color = (*lin(col), 1); t.links.new(z.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], I['Base Color'])
        if relief: b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = relief; b.inputs['Distance'].default_value = .02; t.links.new(z.outputs[0], b.inputs['Height']); t.links.new(b.outputs[0], I['Normal'])
    MAT[cle] = m; return m
def image(f, rug=.7, ech=(1, 1), relief=0., verni=0., emis=0., teinte=1.):
    cle = ('im', f, rug, ech, relief, verni, emis, teinte)
    if cle in MAT: return MAT[cle]
    m = bpy.data.materials.new('i'); m.use_nodes = True; t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); I = p.inputs; I['Roughness'].default_value = rug
    c = t.nodes.new('ShaderNodeTexCoord'); g = t.nodes.new('ShaderNodeMapping'); g.inputs['Scale'].default_value = (*ech, 1); t.links.new(c.outputs['UV'], g.inputs[0]); i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(MOTIFS, f + '.png'), check_existing=True); t.links.new(g.outputs[0], i.inputs[0]); s = i.outputs[0]
    if teinte != 1: h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = teinte; t.links.new(s, h.inputs['Color']); s = h.outputs[0]
    t.links.new(s, I['Base Color'])
    if verni: I['Coat Weight'].default_value = verni; I['Coat Roughness'].default_value = .1
    if emis: t.links.new(s, I['Emission Color']); I['Emission Strength'].default_value = emis
    if relief: b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = relief; b.inputs['Distance'].default_value = .02; t.links.new(i.outputs[0], b.inputs['Height']); t.links.new(b.outputs[0], I['Normal'])
    MAT[cle] = m; return m
def verre(col='#ffffff', rug=.03):
    if ('v', col, rug) in MAT: return MAT[('v', col, rug)]
    m = bpy.data.materials.new('v'); m.use_nodes = True; t = m.node_tree; o = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); a = t.nodes.new('ShaderNodeBsdfTransparent'); a.inputs[0].default_value = (*lin(col), 1); b = t.nodes.new('ShaderNodeBsdfGlossy'); b.inputs['Roughness'].default_value = rug; f = t.nodes.new('ShaderNodeFresnel'); x = t.nodes.new('ShaderNodeMixShader')
    f.inputs[0].default_value = 1.35; t.links.new(f.outputs[0], x.inputs[0]); t.links.new(a.outputs[0], x.inputs[1]); t.links.new(b.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0]); MAT[('v', col, rug)] = m; return m
BOIS = lambda c='#5a3018', d='#2c140a', rug=.38, verni=.35, e=(1.2, 1.2, 9): mat(c, rug, col2=d, ech=2.2, etire=e, relief=.12, verni=verni)
NOYER = lambda: BOIS(); ACAJOU = lambda: BOIS('#7a2f1c', '#3a120c'); EBENE = lambda: BOIS('#2b1a16', '#120a0a'); CHENE = lambda: BOIS('#8a5a30', '#543218')
OR = lambda: mat('#d8a03c', .28, 1., grain=.25, ech=9); LAITON = lambda: mat('#c08a3a', .32, 1., grain=.3, ech=7); CUIVRE = lambda: mat('#c8683a', .26, 1., grain=.2, ech=6); FER = lambda: mat('#2c2c33', .5, .8, grain=.3, ech=8, relief=.2); ARGENT = lambda: mat('#c9ccd4', .25, 1.)
MARBRE = lambda c='#e6dccb', d='#b7a892': mat(c, .22, col2=d, ech=1.6, relief=0, verni=.3)
def tissu(c, v=.8): return mat(c, .85, grain=.35, ech=14, velours=v, relief=.1)
# --- Formes ---
def lie(o, m=None, lisse=False, bev=0., sub=0, seg=2):
    if m: o.data.materials.append(m)
    if lisse: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = seg; q.limit_method = 'ANGLE'; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.keep_sharp = False
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.render_levels = q.levels = sub
    return o
def maille(V, F, m=None, uv=None, loc=(0, 0, 0), **k):
    d = bpy.data.meshes.new('m'); d.from_pydata([tuple(map(float, v)) for v in V], [], F); d.update()
    if uv is not None:
        u = d.uv_layers.new(name='UVMap')
        for i, _ in enumerate(d.loops): u.data[i].uv = uv[i]
    o = bpy.data.objects.new('m', d); bpy.context.scene.collection.objects.link(o); o.matrix_world = ICI[-1] @ Matrix.Translation(loc); return lie(o, m, **k)
FB = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
def boite(a, b, m, bev=.02, rot=None, uv=0, sub=0):
    """Deux coins ; tourne autour de son centre."""
    a, b = np.minimum(a, b), np.maximum(a, b); c, h = (a + b) / 2, (b - a) / 2; V = [(x * h[0], y * h[1], z * h[2]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; U = None
    if uv:
        U = []
        for f in FB:
            P = np.array([V[i] for i in f]); n = np.cross(P[1] - P[0], P[2] - P[0]); k = int(np.argmax(abs(n))); q = [i for i in (0, 1, 2) if i != k]; U += [((p[q[0]] + c[q[0]]) / uv, (p[q[1]] + c[q[1]]) / uv) for p in P]
    o = maille(V, FB, m, U, bev=min(bev, float(min(h)) * .9), sub=sub); o.matrix_world = ICI[-1] @ Matrix.Translation(c) @ (Matrix.Rotation(math.radians(rot[0]), 4, 'X') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y') @ Matrix.Rotation(math.radians(rot[2]), 4, 'Z') if rot else Matrix()); return o
def plan(x0, y0, x1, y1, z, m, uv=None):
    """Un carré posé à plat, l'image entière dessus (ou répétée tous les `uv`)."""
    U = [(0, 0), (1, 0), (1, 1), (0, 1)] if not uv else [(x0 / uv, y0 / uv), (x1 / uv, y0 / uv), (x1 / uv, y1 / uv), (x0 / uv, y1 / uv)]
    return maille([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, U)
def dalle(x0, y0, x1, y1, z, e, m, uv=None, bev=.012): plan(x0, y0, x1, y1, z + e, m, uv); boite((x0, y0, z), (x1, y1, z + e - .002), mat('#2a1712', .9), bev)
def tour(prof, m, x=0, y=0, z=0, n=28, sub=0, ec=(1, 1, 1), rot=None):
    """Un profil (rayon, hauteur) qui tourne."""
    V, F = [], []; k = len(prof)
    for r, h in prof: V += [(r * math.cos(2 * PI * i / n) * ec[0], r * math.sin(2 * PI * i / n) * ec[1], h * ec[2]) for i in range(n)]
    for j in range(k - 1): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    if prof[0][0] > .001: F.append(tuple(range(n))[::-1])
    if prof[-1][0] > .001: F.append(tuple((k - 1) * n + i for i in range(n)))
    o = maille(V, F, m, loc=(x, y, z), lisse=True, sub=sub); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(48)
    if rot: o.matrix_world = o.matrix_world @ Matrix.Rotation(math.radians(rot[0]), 4, 'X') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y')
    return o
def cyl(p, q, r, m, r2=None, n=16):
    p, q = Vector(p), Vector(q); d = q - p; r2 = r if r2 is None else r2; V = [(a * math.cos(2 * PI * i / n), a * math.sin(2 * PI * i / n), h) for a, h in ((r, 0), (r2, d.length)) for i in range(n)]; F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    o = maille(V, F, m, lisse=True); o.matrix_world = ICI[-1] @ Matrix.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(48); return o
def boule(p, r, m, ec=(1, 1, 1), n=3, bosse=0., rot=None):
    d = bpy.data.meshes.new('b'); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=n, radius=r); b.to_mesh(d); b.free(); o = bpy.data.objects.new('b', d); bpy.context.scene.collection.objects.link(o); o.matrix_world = ICI[-1] @ Matrix.Translation(p) @ (Matrix.Rotation(math.radians(rot[0]), 4, 'X') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y') @ Matrix.Rotation(math.radians(rot[2]), 4, 'Z') if rot else Matrix()) @ Matrix.Diagonal((*ec, 1)); lie(o, m, lisse=True)
    if bosse: t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = r * .7; q = o.modifiers.new('d', 'DISPLACE'); q.texture = t; q.strength = bosse
    return o
def tore(R1, r, m, a=0, b=0, z=0):
    n, k = 48, 8; V = [((R1 + r * math.cos(2 * PI * j / k)) * math.cos(2 * PI * i / n), (R1 + r * math.cos(2 * PI * j / k)) * math.sin(2 * PI * i / n), r * math.sin(2 * PI * j / k)) for i in range(n) for j in range(k)]; o = maille(V, [(i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)], m, lisse=True)
    o.matrix_world = ICI[-1] @ Matrix.Translation((0, 0, z)) @ Matrix.Rotation(math.radians(a), 4, 'X') @ Matrix.Rotation(math.radians(b), 4, 'Y'); return o
def tube(P, r, m, ferme=False, n=6, eff=None):
    """Un fil épais qui passe par des points ; `eff` : épaisseur de chaque point."""
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = n // 2; c.use_fill_caps = True; s = c.splines.new('NURBS' if len(P) > 2 else 'POLY'); s.points.add(len(P) - 1)
    for i, p in enumerate(P): s.points[i].co = (*p, 1); s.points[i].radius = eff[i] if eff else 1
    if len(P) > 2: s.use_endpoint_u = not ferme; s.order_u = min(4, len(P))
    s.use_cyclic_u = ferme; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); o.matrix_world = ICI[-1].copy(); c.materials.append(m); return o
def lampe(p, e, col='#ff9a48', r=.05, typ='POINT', vers=None, taille=1., angle=60, nom='chaud'):
    l = bpy.data.lights.new('l', typ); l.energy = e * (VIF if nom == 'chaud' else 1); l.color = lin(col); o = bpy.data.objects.new(nom, l); bpy.context.scene.collection.objects.link(o); q = ICI[-1] @ Vector(p); o.location = q
    if typ == 'AREA': l.size = taille
    else: l.shadow_soft_size = r
    if typ == 'SPOT': l.spot_size = math.radians(angle); l.spot_blend = .6
    if vers is not None: o.rotation_euler = (ICI[-1] @ Vector(vers) - q).to_track_quat('-Z', 'Y').to_euler()
    return o
def rend(f, w, h, spp, alpha=False, prof=8, mode=None):
    s = bpy.context.scene; s.cycles.samples = spp; s.render.film_transparent = alpha; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100; i = s.render.image_settings; i.file_format = 'PNG'; i.color_mode = mode or ('RGBA' if alpha else 'RGB'); i.color_depth = str(prof); s.render.filepath = f; bpy.ops.render.render(write_still=True)
# --- La vue du plateau : la même partout ---
HAUT, TOURNE, LARGE, CX, CY = 46, 45, 45., 12.4, 7.4
def oeil(ech=LARGE, x=CX, y=CY, z=.35, d=70):
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = ech; c.clip_end = 200; o = bpy.data.objects.new('c', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; e, a = math.radians(HAUT), math.radians(TOURNE)
    o.location = (x + d * math.cos(e) * math.sin(a), -y - d * math.cos(e) * math.cos(a), z + d * math.sin(e)); o.rotation_euler = (PI / 2 - e, 0, a); return o
