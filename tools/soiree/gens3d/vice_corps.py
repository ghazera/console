"""« Vice caché » : ceux qui sont restés. Huit corps articulés, vêtus, avec leur peau.
CORPS=dossier-des-données python vice_corps.py CACHE [nom ...]"""
import math, os, pickle, sys, time
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.environ.get('CORPS', ICI), os.environ.get('MORTES') or os.path.join(ICI, '..', '..', 'mortes-eaux')]
import bpy, numpy as np, lib, pose, corps as C  # noqa: E402
from mathutils import Vector, noise  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402
from mathutils.kdtree import KDTree  # noqa: E402
B = dict; lib.SURFACES.update(peau=(.46, 0, 0, 5), oeil=(.08, 0, 0, 6), cheveu=(.4, 0, 0, 7), dent=(.2, 0, 0, 0), drapm=(.35, 0, 0, 2))
OS = ['racine', 'ventre', 'torse', 'cou', 'tete', 'machoire', 'claviculeL', 'brasL', 'avantL', 'mainL', 'doigtsL', 'claviculeR', 'brasR', 'avantR', 'mainR', 'doigtsR', 'cuisseL', 'tibiaL', 'piedL', 'cuisseR', 'tibiaR', 'piedR']
PERE = dict(racine=None, ventre='racine', torse='ventre', cou='torse', tete='cou', machoire='tete', **{f'{a}{s}': (b if b == 'torse' or b == 'racine' else b + s) for s in 'LR' for a, b in (('clavicule', 'torse'), ('bras', 'clavicule'), ('avant', 'bras'), ('main', 'avant'), ('doigts', 'main'), ('cuisse', 'racine'), ('tibia', 'cuisse'), ('pied', 'tibia'))})
DEPART = dict(racine='root', ventre='spine04', torse='spine02', cou='neck01', tete='head', machoire='jaw', **{f'{a}{s}': f'{b}.{s}' for s in 'LR' for a, b in (('clavicule', 'clavicle'), ('bras', 'upperarm01'), ('avant', 'lowerarm01'), ('main', 'wrist'), ('doigts', 'finger3-1'), ('cuisse', 'upperleg01'), ('tibia', 'lowerleg01'), ('pied', 'foot'))})
def groupe_de(n):
    while n:
        for k, d in DEPART.items():
            if n == d or (k.startswith('doigts') and n.startswith('finger') and n.endswith(k[-1])): return k
        n = pose.OS[n].get('parent')
    return 'racine'
_w = None
def poids():
    global _w
    if _w is None: noms, W = pose._p or pose.poids(); G = np.zeros((len(W), len(OS))); [G.__setitem__((slice(None), OS.index(groupe_de(n))), G[:, OS.index(groupe_de(n))] + W[:, i]) for i, n in enumerate(noms)]; _w = G
    return _w
FEMME = lambda a: {f'breast/female-{x}-averagemuscle-averageweight-mincup-averagefirmness': k for x, k in (('young', 1 - a), ('old', a))}
MAIGRE = {'cheek/*-cheek-bones-incr': .9, 'cheek/*-cheek-volume-decr': .9, 'eyes/*-eye-bag-incr': .8, 'head/head-oval': .5}
MORT = B(cire=.35, cernes=1.4, rouge=.05, iris='#8f9a98', blanc='#cfcfc4')
E = dict(
    # Une garde de nuit : robe grise, tablier, voile. Elle tient ses mains devant elle.
    veilleuse=B(genre=0, age=.8, muscle=.3, poids=.25, traits={**MAIGRE, 'chin/chin-height-incr': .6}, expr={'mouth-open': .35, 'eye-left-opened-up': 1, 'eye-right-opened-up': 1}, teint='#a89c8a', levres='#5a4a46', cheveux='#9a958c', coiffure='aucun', habit=B(tour='robe', bas=-7.4, col='#3d4852', ampleur=.26, sale=.35), tablier='#8f8a7a', bavette=1, voile='#9c978a', col=('#c9c4b4', .14), pupille=.16, taille=.98, pleure=1., noirs=.5),
    # Le gros locataire : chemise de pyjama rayée, bretelles.
    locataire=B(genre=1, age=.62, muscle=.6, poids=.95, traits={'head/head-square': .6, 'neck/neck-double-incr': .9, 'eyes/*-eye-bag-incr': 1, 'nose/nose-scale-horiz-incr': .5}, expr={'mouth-depression': .8, 'eyebrows-left-down': 1, 'eyebrows-right-down': 1}, teint='#8f8066', levres='#5b4038', sale=.35, cheveux='#2b241d', long=.16, couronne=1, meches=300, habit=B(tour='chemise', col='#7d7a6a', bas=-1.2, sale=.55, raies='#38424f'), bretelles='#2a1512', col=('#7d7a6a', .1), pantalon='#26241f', pupille=.3, taille=1.03, bouche_sale=.9, veines=.8, noirs=.3),
    # Celle du bain : les cheveux devant, la robe collée.
    noyee=B(genre=0, age=.25, muscle=.35, poids=.35, traits={'cheek/*-cheek-volume-decr': .5}, expr={'mouth-open': .5, 'eye-left-opened-up': .6, 'eye-right-opened-up': .6}, teint='#83918e', levres='#33424c', mouille=.6, cheveux='#0b0b0c', coiffure='long', long=4.6, meches=520, front=.7, devant=1, habit=B(tour='robe', bas=-5.6, col='#26363c', ampleur=.05, sale=.5, mouille=1), col=('#7f8a84', .07), blanc='#e2e4dc', iris='#b8c4c0', pupille=.12, taille=.97, veines=1.2, noirs=1.),
    # Un grand maigre en veston, sans yeux.
    aveugle=B(genre=1, age=.7, muscle=.35, poids=.1, traits={**MAIGRE, 'nose/nose-hump-incr': .6, 'armslegs/l-hand-fingers-length-incr': 1.8, 'armslegs/r-hand-fingers-length-incr': 1.8}, expr={'mouth-open': .8, 'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1}, teint='#9b8e7e', levres='#4b3a36', cheveux='#4f4a43', long=.2, degarni=.9, couronne=1, meches=300, sans_yeux=1, habit=B(tour='chemise', col='#33291f', bas=-1.4, sale=.4), plastron='#7f7867', col=('#7f7867', .12), pantalon='#1c1b1d', taille=1.13, pleure=1.6, noirs=1.2),
    # Celle qui marche au plafond : combinaison noire, tout en longueur.
    plafond=B(genre=0, age=.35, muscle=.3, poids=.08, traits={**MAIGRE, 'armslegs/l-hand-fingers-length-incr': 2.2, 'armslegs/r-hand-fingers-length-incr': 2.2}, expr={'mouth-open': 1., 'eye-left-opened-up': 1, 'eye-right-opened-up': 1, 'mouth-retraction': .8}, teint='#8c8478', levres='#2a2020', sale=.4, cheveux='#0d0a09', coiffure='long', long=2.6, meches=420, front=.68, habit=B(tour='robe', bas=-3.4, col='#191518', ampleur=.02, sale=.3), collant='#201d1f', blanc='#e8e4d8', iris='#5a5a52', pupille=.09, dents_n=20, dents_h=1.5, taille=1.12, bouche_sale=1.2, veines=1.2, noirs=1.4),
    # Un monsieur en manteau. On ne voit que ses dents.
    visiteur=B(genre=1, age=.5, muscle=.45, poids=.35, traits={'head/head-oval': .9, 'mouth/mouth-scale-horiz-incr': 1., 'chin/chin-height-incr': .5}, expr={'mouth-corner-puller': 1., 'mouth-part-later': .7, 'mouth-retraction': .5}, teint='#7d7468', levres='#2f2322', cheveux='#0e0c0b', coiffure='aucun', habit=B(tour='manteau', bas=-6.4, col='#1b1a1f', ampleur=.12, sale=.15), col=('#4a1318', .3), chapeau='#19171b', pantalon='#101013', blanc='#0a0a0a', iris='#0a0a0a', dents='#e6dcc2', dents_n=20, dents_h=1.35, taille=1.2, pleure=.5, noirs=1.),
    # La couturière : noire, minuscule, les lèvres cousues.
    couturiere=B(genre=0, age=1., muscle=.2, poids=.3, traits={**MAIGRE, 'nose/nose-point-down': .7, 'mouth/mouth-scale-horiz-decr': .4, 'neck/neck-double-incr': .4}, expr={'mouth-compression': 1., 'eyebrows-left-inner-up': .7, 'eyebrows-right-inner-up': .7}, teint='#a59681', levres='#6a4a42', cheveux='#c9c4ba', coiffure='aucun', cousue=1, habit=B(tour='robe', bas=-7.6, col='#17141a', ampleur=.3, sale=.2), col=('#8f887a', .06), voile='#1a171d', sans_pieds=1, blanc='#d8d4c6', iris='#c9c9bf', pupille=.05, taille=.93, bouche_sale=.8, veines=.6, noirs=.4),
    # Le collègue : le même gilet que vous. Il n'a pas eu le temps de faire le visage.
    semblable=B(genre=.6, age=.25, muscle=.5, poids=.42, traits={}, teint='#a38a7a', levres='#a38a7a', cernes=0., cheveux='#16110e', long=.22, meches=320, lisse=1, habit=B(tour='blouson', bas=-1., col='#23262b', sale=.2), col=('#2f333a', .16), gilet='#76821a', pantalon='#20242c', taille=1., veines=.7),
)
def patron(v):
    """Un patron à nous : la tête, déroulée comme une étiquette, prend l'essentiel ; le reste tient en bas."""
    D = C.D; X = C.Zup(v); g = np.where(D['g'] == 0)[0]; f, ft = D['f'][g], D['ft'][g]; q = np.where(ft >= 0, ft, ft[:, [0]]); uv = D['vt'][q]; m = uv.mean(1); tete = (m[:, 0] > .632) & (1 - m[:, 1] > .17) & (1 - m[:, 1] < .862); oe = X[C.groupe('joint-l-eye')].mean(0); ax = np.array([0, oe[1] + .85]); fs = np.where(f >= 0, f, f[:, [0]]); P = X[fs]; a = np.arctan2(P[..., 0] - ax[0], -(P[..., 1] - ax[1])); a = np.where((np.ptp(a, axis=1) > np.pi)[:, None] & (a < 0), a + 2 * np.pi, a)
    u = np.minimum(.999, .5 + .49 * np.sign(a) * (np.abs(a) / np.pi) ** .62); w = np.clip((P[..., 2] - (oe[2] - 2.3)) / 3.7, 0, 1); N = np.where(tete[:, None, None], np.stack([u, .43 + .56 * w], 2), uv * [.98, .41] + [.01, .005]); return N, tete
def salit(m, c, v):
    """Ce que les années ont fait : orbites, larmes noires, veines, bouche, doigts."""
    n = C.N.__new__(C.N); n.m = m; n.t = m.node_tree; p = next(k for k in n.t.nodes if k.type == 'BSDF_PRINCIPLED'); col = p.inputs['Base Color'].links[0].from_socket; co = n('ShaderNodeTexCoord').outputs['Object']; X = C.Zup(v); oe = X[C.groupe('joint-l-eye')].mean(0); lv = X[C.groupe('helper-upper-teeth')].mean(0); z = n('ShaderNodeSeparateXYZ', {0: co}); x, y, h = z.outputs; ax = n.math('ABSOLUTE', x); ton = C.lin(c['teint'])
    def tache(q, r, k): d = n('ShaderNodeVectorMath', operation='DISTANCE'); n.met(d, 0, co); d.inputs[1].default_value = tuple(q); return n.math('MULTIPLY', n.rampe(n.math('DIVIDE', d.outputs['Value'], r), [(.35, (1, 1, 1)), (1., (0, 0, 0))]), k, clamp=True)
    gros, fin, moyen = n.bruit(.9, 6, .62, co), n.bruit(7, 6, .68, co), n.bruit(2.6, 6, .6, co)
    col = n.mix(n.math('MULTIPLY', n.rampe(gros, [(.42, (0, 0, 0)), (.62, (1, 1, 1))]), .62), col, (ton[0] * .42, ton[1] * .46, ton[2] * .5, 1)); col = n.mix(n.math('MULTIPLY', n.rampe(fin, [(.52, (0, 0, 0)), (.68, (1, 1, 1))]), .5), col, (ton[0] * .4, ton[1] * .3, ton[2] * .24, 1))
    if c.get('veines', .4): ve = n.rampe(n.math('ABSOLUTE', n.math('SUBTRACT', n.bruit(1.9, 5, .55, co, 1.4), .5)), [(0., (1, 1, 1)), (.017, (0, 0, 0))]); col = n.mix(n.math('MULTIPLY', n.math('MULTIPLY', ve, n.rampe(moyen, [(.4, (0, 0, 0)), (.55, (1, 1, 1))])), min(1, .75 * c.get('veines', .4))), col, (.035, .045, .075, 1))
    if not c.get('lisse'):
        for sg in (1, -1): col = n.mix(tache((sg * oe[0] * 1.02, oe[1] - .1, oe[2] - .03), .52, .95), col, (.03, .016, .02, 1))
        if c.get('pleure'):
            bande = n.math('SUBTRACT', 1, n.math('DIVIDE', n.math('ABSOLUTE', n.math('SUBTRACT', ax, n.math('ADD', oe[0] * .98, n.math('MULTIPLY', n.math('SUBTRACT', moyen, .5), .5)))), .1 + .05 * c['pleure']), clamp=True); bas = n.rampe(n.math('DIVIDE', n.math('SUBTRACT', oe[2], h), 1.35 * min(1.2, c['pleure'])), [(0., (0, 0, 0)), (.06, (1, 1, 1)), (.5, (.8, .8, .8)), (1., (0, 0, 0))]); dev = n.math('LESS_THAN', y, oe[1] + .7); col = n.mix(n.math('MULTIPLY', n.math('MULTIPLY', n.math('MULTIPLY', bande, bas), dev), n.math('ADD', .4, fin), clamp=True), col, (.012, .008, .01, 1))
        bs = c.get('bouche_sale', .5); col = n.mix(n.math('MULTIPLY', tache((0, lv[1] - .1, lv[2] - .1), .5 + .15 * bs, bs), n.rampe(n.math('ADD', fin, n.math('MULTIPLY', moyen, .4)), [(.55, (0, 0, 0)), (.78, (1, 1, 1))]), clamp=True), col, (.06, .008, .007, 1))
    at = n('ShaderNodeAttribute', attribute_name='noirci'); col = n.mix(n.math('MULTIPLY', at.outputs['Color'], n.math('ADD', .55, n.math('MULTIPLY', fin, .8)), clamp=True), col, (.014, .012, .014, 1)); n.met(p, 'Base Color', col)
def peau_cuite(nom, c, v, cache, cote=1024):
    """La peau peinte par les nœuds, éclairée de partout, posée sur son patron."""
    lib.reset(); C.pose = pose; d = {**c, 'mat': .6, 'mouille': 0}; g = C.D['g'] == 0; V, F, ft, u = C.extrait(v, g); pa, _ = patron(v); ob = C.objet('corps', V, F, C.D['vt'], ft, C.peau(d, v), sub=1); m = ob.data.materials[0]; l = ob.data.uv_layers.new(name='patron'); l.data.foreach_set('uv', np.array([pa[i, k] for i, q in enumerate(F) for k in range(4) if q[k] >= 0]).ravel()); ob.data.uv_layers.active = l
    # Au bout des doigts, la peau est noire.
    W = poids()[u]; dg = W[:, [OS.index('doigtsL'), OS.index('doigtsR')]].sum(1); mn = W[:, [OS.index('mainL'), OS.index('mainR'), OS.index('piedL'), OS.index('piedR')]].sum(1); pt = np.clip((dg * 1.1 + mn * .35) * c.get('noirs', .3), 0, .96); at = ob.data.color_attributes.new('noirci', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.stack([pt] * 3 + [np.ones(len(pt))], 1).ravel()); salit(m, d, v); [setattr(k, 'uv_map', 'UVMap') for k in m.node_tree.nodes if k.type == 'UVMAP']
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); p.inputs['Subsurface Weight'].default_value = 0; p.inputs['Specular IOR Level'].default_value = 0; [m.node_tree.links.remove(l) for l in list(p.inputs['Coat Weight'].links)]; p.inputs['Coat Weight'].default_value = 0
    im = bpy.data.images.new('cuit', cote, cote); n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 14; w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); bg = w.node_tree.nodes.new('ShaderNodeBackground'); o = w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], o.inputs[0]); bg.inputs[0].default_value = (1, 1, 1, 1)
    # Une lampe douce, d'en haut et devant : les rides se voient, même sans relief.
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(38), 0, 0)); bpy.context.object.data.energy = 1.1; bpy.context.object.data.angle = .6; bg.inputs[1].default_value = .62
    s.view_settings.view_transform = 'Standard'; s.render.bake.margin = 10; s.render.bake.use_pass_glossy = False; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'} if c.get('lisse') else {'COLOR', 'DIRECT', 'INDIRECT'})
    a = np.empty(cote * cote * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(cote, cote, 4)[::-1, :, :3]
    from PIL import Image
    a = np.clip(a, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055); Image.fromarray((a * 255 + .5).astype(np.uint8)).save(os.path.join(cache, nom + '.png'))
def lisse_face(v):
    """Plus de visage : la peau tendue d'un bord à l'autre."""
    X = C.Zup(v); n = 13380; oe = X[C.groupe('joint-l-eye')].mean(0); r = np.hypot(X[:n, 0] / .84, (X[:n, 2] - oe[2] + .32) / 1.08); dev = X[:n, 1] < oe[1] + .75; k = (r < 1) & dev; b = np.where((r >= 1) & (r < 1.16) & dev)[0]; b = b[:: max(1, len(b) // 160)]
    A = np.stack([X[b, 0], X[b, 2]], 1); d = np.linalg.norm(A[:, None] - A[None], axis=2); f = lambda t: np.where(t > 1e-6, t * t * np.log(np.maximum(t, 1e-6)), 0); Pb = np.concatenate([np.ones((len(b), 1)), A], 1); M = np.block([[f(d) + 1e-3 * np.eye(len(b)), Pb], [Pb.T, np.zeros((3, 3))]]); co = np.linalg.solve(M, np.concatenate([X[b, 1], np.zeros(3)])); Q = np.stack([X[:n, 0], X[:n, 2]], 1)[k]; y = f(np.linalg.norm(Q[:, None] - A[None], axis=2)) @ co[:len(b)] + np.concatenate([np.ones((len(Q), 1)), Q], 1) @ co[len(b):]
    # Un creux où étaient les yeux, une arête où était le nez.
    q = Q - [0, oe[2]]; y += .13 * np.exp(-((np.abs(q[:, 0]) - .34) / .2) ** 2 - (q[:, 1] / .15) ** 2) - .13 * np.exp(-(q[:, 0] / .13) ** 2 - ((q[:, 1] + .35) / .32) ** 2) + .05 * np.exp(-(q[:, 0] / .3) ** 2 - ((q[:, 1] + .82) / .05) ** 2); e = np.clip((1 - r[k]) * 7, 0, 1); v = v.copy(); i = np.where(k)[0]; v[i, 2] = -(X[i, 1] * (1 - e) + y * e)
    def nappe(P): return f(np.linalg.norm(P[:, None] - A[None], axis=2)) @ co[:len(b)] + np.concatenate([np.ones((len(P), 1)), P], 1) @ co[len(b):]
    return v, nappe, oe
def objet_pese(m, V, F, W, tint, surf, garde=1., uv=None, ft=None, peinture=None, usure=.2):
    me = bpy.data.meshes.new('p'); me.from_pydata([tuple(p) for p in V], [], [[int(i) for i in q if i >= 0] for q in F]); me.update()
    if uv is not None: l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.array([uv[i] for q in ft for i in q if i >= 0]).ravel())
    if peinture is not None: a = me.color_attributes.new('pt', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([peinture, np.ones((len(V), 1))], 1).ravel())
    me.shade_smooth(); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o)
    for i, n in enumerate(OS):
        k = np.where(W[:, i] > .004)[0]
        if len(k):
            g = o.vertex_groups.new(name=n)
            for j in k: g.add([int(j)], float(W[j, i]), 'REPLACE')
    if garde < 1: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = garde; d.use_collapse_triangulate = True
    p = dict(o=o, tint=lib.srgb(tint), surface=lib.SURFACES[surf], wear=usure, bone=None, name=surf, groups=1)
    if uv is not None: p['unfolded'] = 1
    m.parts.append(p)
    if peinture is not None:
        lib.bake(o); c = np.empty(len(o.data.vertices) * 4); at = o.data.color_attributes['pt']; at.data.foreach_get('color', c); p['paint'] = c.reshape(-1, 4)[:, :3]; o.data.color_attributes.remove(at)
    return p
smooth_ = lambda x: x * x * (3 - 2 * x)
def bruit(P, f, g=0): return np.array([noise.noise(Vector((p[0] * f + g, p[1] * f, p[2] * f))) for p in P])
def corps(nom, cache):
    c = {**MORT, 'graine': sum(map(ord, nom)), **E[nom]}; a = c['age']; eth = {'caucasian': 1}; d = {**c, 'peau': eth, 'pose': pose.DEBOUT}
    if c['genre'] < .5: d['traits'] = {**d['traits'], **FEMME(a)}
    v = C.forme(d)
    if c.get('lisse'): v, nappe, oe0 = lisse_face(v)
    if not os.path.exists(os.path.join(cache, nom + '.png')) or os.environ.get('CUIT'): peau_cuite(nom, d, v, cache)
    lib.reset(); X = C.Zup(v); W = poids(); D = C.D; n0 = 13380; sol = X[:n0, 2].min(); ech = c['taille'] / 10; Z = lambda P: (np.asarray(P) - [0, 0, sol]) * ech; ro = np.random.default_rng(c['graine']); h = c['habit']; f = D['f']; cou = X[C.groupe('joint-neck')].mean(0); oe = X[C.groupe('joint-l-eye')].mean(0)
    def tete_os(k):
        q = pose.OS[DEPART[k]]['head']; s = q['strategy']; return X[C.groupe(q['cube_name'])].mean(0) if s == 'CUBE' else X[q['vertex_index']] if s == 'VERTEX' else X[q['vertex_indices']].mean(0)
    J = {k: Z(tete_os(k)) for k in OS}; m = lib.Model(nom, drown=0, ground=False, bones=[(k, PERE[k], tuple(J[k])) for k in OS]); bvh = BVHTree.FromPolygons([tuple(p) for p in X[:n0]], [[int(i) for i in q if i >= 0] for q in f[D['g'] == 0]]); kd = KDTree(n0); [kd.insert(X[i], i) for i in range(n0)]; kd.balance()
    g = D['g'] == 0; q = f[g]; s = np.where(q >= 0, q, q[:, [0]]); ce = X[s].mean(1); We = W[s].mean(1); par = lambda *l: sum(We[:, OS.index(x)] for x in l)
    haut = par('tete', 'machoire', 'cou'); bras = par('brasL', 'brasR'); avant = par('avantL', 'avantR'); mains = par('mainL', 'mainR', 'doigtsL', 'doigtsR'); jambes = par('cuisseL', 'cuisseR', 'tibiaL', 'tibiaR'); pieds = par('piedL', 'piedR'); tronc = 1 - haut - bras - avant - mains - jambes - pieds; tour = h['tour']; col = cou[2] - .12 + .25 * np.clip(np.hypot(ce[:, 0], ce[:, 1] - cou[1]) - .6, 0, 1)
    # --- Le vêtement du haut ---
    if h.get('manches', 1) == 0: vh = (tronc > .5) & (ce[:, 2] < cou[2] - .75)
    else: vh = (ce[:, 2] < col) & (mains < .4) & (haut < .75)
    vh &= (ce[:, 2] > h['bas'] if tour in ('tricot', 'chemise', 'blouson') else ce[:, 2] > -1.4); caches = vh.copy()
    def habit(sel, ep, tint, plis=.1, garde=.3, sale=0., surf='cloth', freq=1.7, marques=None):
        fs = q[sel]; u = np.unique(fs[fs >= 0]); mp = -np.ones(len(X) + 1, int); mp[u] = np.arange(len(u)); P = X[u]; me = bpy.data.meshes.new('n'); me.from_pydata([tuple(p) for p in P], [], [[int(i) for i in z if i >= 0] for z in mp[fs]]); me.update(); no = np.zeros(len(P) * 3); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
        b = bruit(P * [1, 1, .45], freq, 3) + .5 * bruit(P * [1, 1, .6], freq * 2.6, 9); P = P + no * (ep * (1 + .5 * bruit(P, .8, 5)) + plis * b)[:, None]; pt = np.repeat(lib.srgb(tint)[None], len(P), 0) * (1 + .35 * bruit(P, 1.2, 2) + .5 * np.minimum(0, b))[:, None]
        if sale: k = np.clip((bruit(P, .7, 21) + .45 * bruit(P, 2.1, 4) - .28 + .25 * sale) * 3, 0, .85)[:, None] * min(1, sale * 1.3); pt = pt * (1 - k) + lib.srgb('#2a1710') * k
        if marques is not None: pt = marques(X[u], pt)
        objet_pese(m, Z(P), mp[fs], W[u], tint, surf, garde, peinture=np.clip(pt, 0, 1)); return u
    surf = 'drapm' if h.get('mouille') else 'cloth'; ep = dict(robe=.1, tricot=.05, chemise=.13, manteau=.34, blouson=.24)[tour]
    def motif(P, pt):
        if h.get('raies'): k = np.sin(P[:, 0] * 15 + .3 * np.sin(P[:, 2] * 2)) > .35; pt[k] = lib.srgb(h['raies'])
        if c.get('bretelles'): k = (np.abs(np.abs(P[:, 0]) - .62 - .05 * P[:, 2]) < .13) & (np.abs(P[:, 0]) < 1.3); pt[k] = lib.srgb(c['bretelles'])
        if c.get('plastron'): k = (np.abs(P[:, 0]) < .1 + .17 * np.clip(P[:, 2] - .2, 0, 9)) & (P[:, 1] < .1); pt[k] = lib.srgb(c['plastron'])
        return pt
    habit(vh, ep, h['col'], .05 if h.get('mouille') else .11, .5 if h.get('raies') or c.get('plastron') else .34, h['sale'], surf, marques=motif)
    if c.get('bavette'): habit((tronc > .6) & (np.abs(ce[:, 0]) < .62) & (ce[:, 1] < -.1) & (ce[:, 2] < cou[2] - 1.0) & (ce[:, 2] > -.9), ep + .1, c['tablier'], .06, .5, .7)
    # Boutons, et un col : on voit où finit l'habit.
    if tour in ('chemise', 'manteau', 'robe') and not c.get('bavette'):
        for k in range(5): q0 = bvh.ray_cast(Vector((.0, -4, cou[2] - .9 - k * .62)), Vector((0, 1, 0)))[0]; q0 and m.ball(.0075, tuple(Z(np.array(q0) + [0, -ep * 1.35 - .03, 0])), '#0f0d0c' if tour != 'robe' else '#6a6a60', 'ceramic', 8, (1, .5, 1), bone='torse' if k < 3 else 'ventre')
    if c.get('col'):
        tc, hc = c['col']; K = 30; P = []
        for r_, (dz, dr) in enumerate(((-.34, ep + .12), (-.12, ep + .1), (hc, ep * .6 + .13), (hc - .05, ep * .3 + .03))):
            for a_ in np.linspace(0, 2 * math.pi, K, endpoint=False): z_ = cou[2] - .1 + dz + .16 * math.sin(a_) - (.22 if r_ < 1 and tour != 'manteau' else 0) * max(0, -math.sin(a_)) ** 6; d_ = Vector((math.cos(a_), math.sin(a_), 0)); q_ = bvh.ray_cast(Vector((cou[0], cou[1], z_)) + d_ * 3, -d_)[0]; q_ = np.array(q_) if q_ else np.array([cou[0], cou[1], z_]) + np.array(d_) * .6; q_[:2] = cou[:2] + (q_[:2] - cou[:2]) * min(1, 1.25 / max(.01, np.linalg.norm(q_[:2] - cou[:2]))); P.append(q_ + np.array(d_) * dr)
        P = np.array(P); F = [(r_ * K + k, r_ * K + (k + 1) % K, (r_ + 1) * K + (k + 1) % K, (r_ + 1) * K + k) for r_ in range(3) for k in range(K)]; w = np.zeros((len(P), len(OS))); w[:, OS.index('cou')] = .55; w[:, OS.index('torse')] = .45; objet_pese(m, Z(P), F, w, tc, 'cloth', 1, peinture=np.clip(np.repeat(lib.srgb(tc)[None], len(P), 0) * (1 + .3 * bruit(P, 1.7))[:, None], 0, 1))
    if c.get('gilet'):
        def bandes(P, pt): k = (np.abs(P[:, 2] - .9) < .22) | (np.abs(P[:, 2] - 2.5) < .22) | (np.abs(np.abs(P[:, 0]) - .95) < .2); pt[k] = [.78, .8, .8]; return pt
        habit((tronc > .6) & (ce[:, 2] < cou[2] - .4) & (ce[:, 2] > -.6) & ~((np.abs(ce[:, 0]) < .12) & (ce[:, 1] < 0)), .42, c['gilet'], .07, .55, .25, marques=bandes)
    for cl, e2, dec in ((c.get('pantalon'), .2, .3), (c.get('collant'), .025, .3)):
        if cl: vj = (jambes > .5) & (pieds < .5) | ((ce[:, 2] < h['bas'] + .5) & (jambes + tronc > .8) & (pieds < .5)) if e2 > .1 else (jambes > .4) & (pieds < .6); habit(vj, e2, cl, .1 if e2 > .1 else .0, dec, .3); caches |= vj & (jambes > .55)
    if c.get('pantalon'):
        # Des souliers.
        for sd in 'LR': k = W[:n0, OS.index('pied' + sd)] > .55; P = X[:n0][k]; lo, hi = P.min(0), P.max(0); ct = (lo + hi) / 2; o = m.ball(1, (0, 0, 0), '#17120f', 'leather', 18); me = o.data; co = np.array([x.co for x in me.vertices]); co = np.sign(co) * np.abs(co) ** .8; co[:, 2] = np.where(co[:, 2] < 0, co[:, 2] * .7, co[:, 2] * (1 + .5 * (co[:, 1] > .1))); T = Z(co * [(hi[0] - lo[0]) * .56, (hi[1] - lo[1]) * .54, .55] + [ct[0], ct[1], lo[2] + .34]); [setattr(x, 'co', tuple(t)) for x, t in zip(me.vertices, T)]; m.parts[-1]['bone'] = 'pied' + sd
        caches |= pieds > .3
    # --- La jupe, le tablier, le manteau ---
    if tour in ('robe', 'manteau'):
        gj = D['g'] == C.NAMES.index('helper-skirt'); fj = f[gj]; sj = np.where(fj >= 0, fj, fj[:, [0]]); cz = X[sj].mean(1)[:, 2]; fj = fj[cz > h['bas']]; u = np.unique(fj[fj >= 0]); mp = -np.ones(len(X) + 1, int); mp[u] = np.arange(len(u)); P = X[u].copy(); ax = X[C.groupe('joint-pelvis')].mean(0) if 'joint-pelvis' in C.NAMES else np.array([0, 0, .3]); t = np.clip((ax[2] - P[:, 2]) / 6.5, 0, 1); an = np.arctan2(P[:, 1] - ax[1], P[:, 0] - ax[0])
        pli = np.sin(an * 11 + 1.3 * np.sin(an * 3)) * .13 * t + .16 * t * bruit(P * [1, 1, .3], 1.1, 8); k = 1 + h['ampleur'] * t + pli; P[:, 0] = ax[0] + (P[:, 0] - ax[0]) * k; P[:, 1] = ax[1] + (P[:, 1] - ax[1]) * k; P += 0
        if tour == 'manteau': P[:, :2] = ax[:2] + (P[:, :2] - ax[:2]) * (1.12 + .1 * (1 - t))[:, None]
        bord = P[:, 2] < h['bas'] + 1.; P[bord, 2] += .34 * bruit(P[bord] * [1, 1, 0], 1.4, 6)
        wj = np.zeros((len(u), len(OS))); lr = 1 / (1 + np.exp(-P[:, 0] * 3.2)); cu = np.clip(t * 2.1, 0, .8); ti = np.clip((t - .45) * 1.6, 0, .75) * (0 if c.get('sans_pieds') else 1); wj[:, 0] = 1 - cu
        for sd, l in (('L', lr), ('R', 1 - lr)): wj[:, OS.index('cuisse' + sd)] = cu * l * (1 - ti); wj[:, OS.index('tibia' + sd)] = cu * l * ti
        pt = np.repeat(lib.srgb(h['col'])[None], len(P), 0) * (1 + .3 * bruit(P, 1.1, 2) + 1.6 * np.minimum(0, pli))[:, None]; kk = np.clip((t - .55) * 1.6 + bruit(P, 1.3, 7) * .7, 0, .85)[:, None] * h['sale']; pt = pt * (1 - kk) + lib.srgb('#1c140f') * kk
        if h.get('mouille'): pt *= (1 - .45 * t)[:, None]
        objet_pese(m, Z(P), mp[fj], wj, h['col'], surf, .5, peinture=np.clip(pt, 0, 1))
        if c.get('tablier'):
            k = (np.abs(an + math.pi / 2) < .95); fa = fj[np.array([all(k[mp[i]] for i in z if i >= 0) for z in fj])]; ua = np.unique(fa[fa >= 0]); ma = -np.ones(len(X) + 1, int); ma[ua] = np.arange(len(ua)); Pa = P[mp[ua]] + [0, -.12, 0]; pa = np.repeat(lib.srgb(c['tablier'])[None], len(Pa), 0) * (1 + .25 * bruit(Pa, 1.2, 2))[:, None]; kk = np.clip((bruit(Pa, .8, 31) + .4 * bruit(Pa, 2.3, 3) - .05) * 4, 0, .92)[:, None]; pa = pa * (1 - kk) + lib.srgb('#3a100c') * kk; objet_pese(m, Z(Pa), ma[fa], wj[mp[ua]], c['tablier'], 'cloth', .6, peinture=np.clip(pa, 0, 1))
        if tour == 'robe' and not c.get('collant'): caches |= (jambes > .5) & (ce[:, 2] > h['bas'] + 1.4)
        if tour == 'manteau' or c.get('sans_pieds'): caches |= jambes > .3
    if c.get('sans_pieds'): caches |= pieds > .1
    # --- Les cheveux : des mèches plates, posées sur le crâne ---
    pris = {}; C.meches = lambda n, P, R, mat: pris.__setitem__(n, np.array(P)); C.poil = lambda *a, **k: None; ck = {**c, 'brins': 1, 'meche_r': .02}
    C.cheveux(ck, v, bvh, ro); H = pris.get('cheveux'); racines = KDTree(1)
    if H is not None:
        H = H[:, np.linspace(0, H.shape[1] - 1, 8).round().astype(int)]; ctr = np.array([0, -.1, oe[2]]); n, K = H.shape[:2]; racines = KDTree(n); [racines.insert(H[i, 0], i) for i in range(n)]; racines.balance()
        if c.get('devant'):
            # Rabattus sur le visage.
            fr = (H[:, 0, 1] < .2) & (ro.random(n) < .85); t = np.linspace(0, 1, K)[None, :, None]; vis = np.stack([H[:, 0, 0] * .8, np.full(n, oe[1] - .62), np.full(n, oe[2] - .1)], 1)[:, None]; bas_ = vis + np.stack([ro.normal(0, .16, n), ro.uniform(-.1, .16, n), -2.4 - 1.6 * ro.random(n)], 1)[:, None]; A = H[:, :1]; Hn = (1 - t) ** 2 * A + 2 * t * (1 - t) * (A * [1, 1, 0] + vis * [0, 0, 1] + [0, -1.1, .9]) + t * t * bas_; Hn = np.where(t < .35, Hn, Hn); H = np.where(fr[:, None, None], Hn, H)
        dr = np.gradient(H, axis=1); dr /= np.maximum(np.linalg.norm(dr, axis=2, keepdims=True), 1e-6); no = H - ctr; no[:, :, 2] *= .3; no /= np.linalg.norm(no, axis=2, keepdims=True); co = np.cross(dr, no); co /= np.maximum(np.linalg.norm(co, axis=2, keepdims=True), 1e-6); la = (.15 if c.get('coiffure', 'court') != 'court' else .1) * (1 - .55 * np.linspace(0, 1, K) ** 2)[None, :, None] * ro.uniform(.7, 1.3, (n, 1, 1)); G, Dd = H - co * la + no * .02, H + co * la + no * .02
        P = np.stack([G, Dd], 2).reshape(-1, 3); F = [(b + k * 2, b + k * 2 + 1, b + k * 2 + 3, b + k * 2 + 2) for b in range(0, n * K * 2, K * 2) for k in range(K - 1)]; uvs = np.stack([np.tile([0., 1.], n * K), np.repeat(np.tile(np.linspace(0, 1, K), n), 2)], 1); uvs[:, 0] += np.repeat(ro.integers(0, 6, n), K * 2); w = np.zeros((len(P), len(OS))); bz = np.clip((cou[2] + .2 - P[:, 2]) / 2.2, 0, .85); w[:, OS.index('tete')] = 1 - bz; w[:, OS.index('torse')] = bz
        cc = np.repeat(lib.srgb(c['cheveux'])[None] * ro.uniform(.6, 1.5, (n, 1)), K * 2, 0); pr = objet_pese(m, Z(P), F, w, c['cheveux'], 'cheveu', 1., peinture=np.clip(cc, 0, 1), usure=0); pr['uvs'] = uvs; pr['normales'] = no.repeat(2, 1).reshape(-1, 3)
    # --- La peau ---
    vis = ~caches; fs, ft = q[vis], D['ft'][g][vis]; u = np.unique(fs[fs >= 0]); mp = -np.ones(len(X) + 1, int); mp[u] = np.arange(len(u)); pt = np.ones((len(u), 3))
    if H is not None and c.get('coiffure') != 'aucun' and not c.get('voile'):
        for i, j in enumerate(u): dd = racines.find(X[j])[2]; dd is not None and dd < .3 and X[j][2] > oe[2] - .9 and pt.__setitem__(i, np.minimum(1, lib.srgb(c['cheveux']) * 2.4 + max(0, (dd - .1) / .2) ** 2))
    if c.get('sans_yeux'):
        for sd in (1, -1): e = X[C.groupe('helper-l-eye' if sd > 0 else 'helper-r-eye')]; ct = (e.min(0) + e.max(0)) / 2; k = np.linalg.norm((X[u] - ct) / [1.25, 1.6, 1.], axis=1); pt *= np.clip((k - .16) / .2, .015, 1)[:, None]
    if c.get('lisse'):
        # Une seule peau tendue, posée d'un bord à l'autre : plus de paupières, plus de lèvres.
        K, R = 40, 12; Q = np.array([(0, 0)] + [(r_ / R * math.cos(t_), r_ / R * math.sin(t_)) for r_ in range(1, R + 1) for t_ in np.linspace(0, 2 * math.pi, K, endpoint=False)]); XZ = Q * [.95, 1.18] + [0, oe0[2] - .32]; y = nappe(XZ); rr = np.hypot(Q[:, 0], Q[:, 1]); q_ = XZ - [0, oe0[2]]; y += .11 * np.exp(-((np.abs(q_[:, 0]) - .34) / .2) ** 2 - (q_[:, 1] / .16) ** 2) - .15 * np.exp(-(q_[:, 0] / .15) ** 2 - ((q_[:, 1] + .35) / .32) ** 2) + .04 * np.exp(-(q_[:, 0] / .3) ** 2 - ((q_[:, 1] + .82) / .07) ** 2)
        for i_, (x_, z_) in enumerate(XZ):
            t_ = bvh.ray_cast(Vector((x_, -6, z_)), Vector((0, 1, 0)))[0]; bord = min(1, max(0, (rr[i_] - .8) / .2)); y[i_] = (y[i_] - .035) * (1 - bord) + ((t_.y if t_ else y[i_]) + .02) * bord
        P = np.stack([XZ[:, 0], y, XZ[:, 1]], 1); F = [(0, 1 + k, 1 + (k + 1) % K, -1) for k in range(K)] + [(1 + r_ * K + k, 1 + r_ * K + (k + 1) % K, 1 + (r_ - 1) * K + (k + 1) % K, 1 + (r_ - 1) * K + k) for r_ in range(1, R) for k in range(K)]
        w = np.zeros((len(P), len(OS))); w[:, OS.index('tete')] = 1; av = np.array([0, oe[1] + .85]); an = np.arctan2(P[:, 0], -(P[:, 1] - av[1])); uvp = np.stack([.5 + .49 * np.sign(an) * (np.abs(an) / np.pi) ** .62, .43 + .56 * np.clip((P[:, 2] - (oe[2] - 2.3)) / 3.7, 0, 1)], 1); objet_pese(m, Z(P), F, w, '#ffffff', 'peau', 1., uvp, F, np.ones((len(P), 3)), 0)
    pa, _ = patron(v); pa = pa[vis]; objet_pese(m, Z(X[u]), mp[fs], W[u], '#ffffff', 'peau', .45, pa.reshape(-1, 2), np.where(fs >= 0, np.arange(len(fs) * 4).reshape(-1, 4), -1), pt, 0)
    # --- Les yeux, les dents, la langue, les coutures ---
    for sd, gg in ((1, 'l'), (-1, 'r')):
        if c.get('lisse'): break
        e = X[C.groupe(f'helper-{gg}-eye')]; ct = (e.min(0) + e.max(0)) / 2; ra = (e.max(0) - e.min(0)).max() / 2 * (.8 if c.get('sans_yeux') else 1); o = m.ball(1, (0, 0, 0), '#050303' if c.get('sans_yeux') else c['blanc'], 'oeil', 16, bone='tete', wear=0); me = o.data; P = np.array([x.co for x in me.vertices]); m.parts[-1]['uvs'] = np.where(P[:, [1]] < 0, P[:, [0, 2]], 4.); m.parts[-1]['paint'] = np.repeat(lib.srgb('#050303' if c.get('sans_yeux') else c['blanc'])[None], len(P), 0); T = Z(P * ra + ct + ([0, .1, 0] if c.get('sans_yeux') else [0, 0, 0])); [setattr(x, 'co', tuple(t)) for x, t in zip(me.vertices, T)]
        m.parts[-1]['surface'] = (.08, c.get('pupille', .2), 0 if c.get('sans_yeux') else np.mean(lib.srgb(c['iris'])), 6)
    up, lo = X[C.groupe('helper-upper-teeth')], X[C.groupe('helper-lower-teeth')]; nb = c.get('dents_n', 14)
    if not c.get('lisse') and not c.get('cousue'):
        for ht, e in ((1, up), (0, lo)):
            y0, y1 = e[:, 1].min(), e[:, 1].max(); zc = (e[:, 2].min() + e[:, 2].max()) / 2; We2 = (e[:, 0].max() - e[:, 0].min()) / 2; L = (y1 - y0) * .8
            for k in range(nb):
                aa = (k + .5) / nb * 2 - 1; th = aa * 1.35; px, py = We2 * .93 * math.sin(th) / math.sin(1.35), y0 + .03 + L * (1 - math.cos(th)) / (1 - math.cos(1.35)); w_ = 1.9 * We2 / nb * 1.1; hh = .115 * c.get('dents_h', 1.) * (1 - .18 * abs(aa)) * ro.uniform(.8, 1.15); o = m.ball(1, (0, 0, 0), c.get('dents', '#b9a67c'), 'dent', 8, bone='tete' if ht else 'machoire', wear=.3); me = o.data; P = np.array([x.co for x in me.vertices]); P = np.sign(P) * np.abs(P) ** .7 * [w_ * .54, w_ * .45, hh]; r = ro.uniform(-.2, .2); P = np.stack([P[:, 0] * math.cos(th * .7) - P[:, 1] * math.sin(th * .7), P[:, 0] * math.sin(th * .7) + P[:, 1] * math.cos(th * .7), P[:, 2] + r * P[:, 0]], 1); T = Z(P + [px, py, zc + (-.035 if ht else .035)]); [setattr(x, 'co', tuple(t)) for x, t in zip(me.vertices, T)]
        l = D['g'] == C.NAMES.index('helper-tongue'); fl = f[l]; ul = np.unique(fl[fl >= 0]); ml = -np.ones(len(X) + 1, int); ml[ul] = np.arange(len(ul)); wl = np.zeros((len(ul), len(OS))); wl[:, OS.index('machoire')] = 1; objet_pese(m, Z(X[ul]), ml[fl], wl, '#4a2220', 'wet', .5)
    if c.get('cousue'):
        lv = X[C.groupe('helper-upper-teeth')].mean(0)
        for k in range(8):
            x = (k - 3.5) * .085; a_ = bvh.ray_cast(Vector((x - .02, -3, lv[2] + .13)), Vector((0, 1, 0)))[0]; b_ = bvh.ray_cast(Vector((x + .03, -3, lv[2] - .17)), Vector((0, 1, 0)))[0]
            if a_ and b_: mi = (a_ + b_) / 2 + Vector((0, -.05, 0)); m.tube([tuple(Z(a_ + Vector((0, .02, 0)))), tuple(Z(mi)), tuple(Z(b_ + Vector((0, .02, 0))))], .0011, '#0d0a0a', 'cloth', 5, 3, bone='machoire', wear=0)
        for k in range(3): b_ = bvh.ray_cast(Vector((.2 + k * .06, -3, lv[2] - .1)), Vector((0, 1, 0)))[0]; p0 = np.array(b_); m.tube([tuple(Z(p0 + [0, -.03, 0])), tuple(Z(p0 + [.06, -.4, -.5 - k * .2])), tuple(Z(p0 + [.02 + k * .05, -.3, -1.6 - k * .5]))], .0009, '#5a1014', 'cloth', 4, 5, bone='tete', wear=0)
    if c.get('voile'):
        # Un voile : il épouse le crâne depuis le front, passe derrière les oreilles, tombe sur les épaules.
        K, R = 34, 14; ce_ = Vector((0, oe[1] + .95, oe[2] + .3)); P = []; dern = {}
        def contre(o_, d_, e_): t_ = bvh.ray_cast(o_ + d_ * 5, -d_)[0]; return (t_ if t_ else o_ + d_ * 1.) + d_ * e_
        for r_ in range(R):
            u_ = r_ / (R - 1); el = math.radians(88 - 96 * min(1, u_ / .55)); bas_ = max(0, u_ - .55) / .45; ouv = math.radians(2 + 76 * smooth_(min(1, max(0, (52 - math.degrees(el)) / 46))) - 14 * bas_)
            for k_, a_ in enumerate(np.linspace(ouv, 2 * math.pi - ouv, K)):
                if not bas_: p_ = contre(ce_, Vector((math.sin(a_) * math.cos(el), -math.cos(a_) * math.cos(el), math.sin(el))), .085 + .02 * math.sin(a_ * 13) * u_)
                else: o_ = Vector((0, ce_.y, dern[k_].z)); r0 = (dern[k_] - o_).length; o_.z -= 3.1 / 6; d_ = Vector((math.sin(a_), -math.cos(a_), 0)); q_ = contre(o_, d_, .16); r1 = max(r0 * (1.0 + .03 * math.sin(a_ * 11)), min((q_ - o_).length, r0 * 1.3)); p_ = o_ + d_ * r1
                dern[k_] = p_; P.append(tuple(p_))
        P = np.array(P); F = [(r_ * K + k, r_ * K + k + 1, (r_ + 1) * K + k + 1, (r_ + 1) * K + k) for r_ in range(R - 1) for k in range(K - 1)]; w = np.zeros((len(P), len(OS))); bz = np.clip((cou[2] + .25 - P[:, 2]) / 1.4, 0, .8); w[:, OS.index('tete')] = 1 - bz; w[:, OS.index('torse')] = bz; pv = np.repeat(lib.srgb(c['voile'])[None], len(P), 0) * (1 + .35 * bruit(P, 1.6))[:, None]; kk = np.clip((bruit(P, .9, 12) - .1) * 2.5, 0, .6)[:, None]; pv = pv * (1 - kk) + lib.srgb('#2a1a12') * kk; objet_pese(m, Z(P), F, w, c['voile'], 'cloth', 1, peinture=np.clip(pv, 0, 1))
        # Le bandeau, sur le front.
        P = [tuple(contre(ce_, Vector((math.sin(a_) * math.cos(e_), -math.cos(a_) * math.cos(e_), math.sin(e_))), .06 + .06 * (i_ == 1))) for i_, e_ in enumerate((math.radians(27), math.radians(38), math.radians(50))) for a_ in np.linspace(-1.75, 1.75, 24)]; F = [(j_ * 24 + k, j_ * 24 + k + 1, j_ * 24 + 24 + k + 1, j_ * 24 + 24 + k) for j_ in (0, 1) for k in range(23)]; w = np.zeros((72, len(OS))); w[:, OS.index('tete')] = 1; objet_pese(m, Z(np.array(P)), F, w, c['voile'], 'cloth', 1)
    if c.get('chapeau'): t = X[:n0, 2].max(); m.lathe([(0, 1.12), (.55, 1.14), (.9, 1.), (.97, .3), (1., .06), (1.75, .0), (1.78, .04), (1.0, .12), (.99, .2)], (0, 0, 0), c['chapeau'], 'cloth', 30, bone='tete'); o = m.parts[-1]['o']; me = o.data; P = np.array([x.co for x in me.vertices]); P[:, 1] *= 1.14; P[:, 2] += .1 * np.abs(P[:, 0]) * (np.hypot(P[:, 0], P[:, 1]) > 1.1); T = Z(P * [1, 1, 1] + [0, .02 + 0, t - .72]); [setattr(x, 'co', tuple(w_)) for x, w_ in zip(me.vertices, T)]; m.lathe([(.985, .12), (1.0, .2), (.98, .34)], (0, 0, 0), '#3a1014', 'velvet', 30, bone='tete'); me = m.parts[-1]['o'].data; T = Z(np.array([x.co for x in me.vertices]) * [1.01, 1.15, 1] + [0, .02, t - .72]); [setattr(x, 'co', tuple(w_)) for x, w_ in zip(me.vertices, T)]
    return m
if __name__ == '__main__':
    cache, noms = os.path.abspath(sys.argv[1]), sys.argv[2:] or list(E); os.makedirs(cache, exist_ok=True)
    for nom in noms: t = time.time(); m = corps(nom, cache); out = lib.finish(m, 24); pickle.dump(out, open(os.path.join(cache, nom + '.part'), 'wb')); print(f"{nom:12} {len(out['verts']):6} sommets {len(out['index']) // 3:6} triangles {time.time() - t:5.1f} s", flush=True)
