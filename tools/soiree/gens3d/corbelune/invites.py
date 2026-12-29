# Les six invités de Corbelune : modelés, articulés, et leurs gestes. Regard vers -y, 1 unité = 1 case.
from outils import *
class Corps:
    """Des os (des repères vides) et ce qui y est accroché."""
    def __init__(s): s.o = {}; s.base = {}
    def os(s, nom, p, parent=None):
        e = bpy.data.objects.new(nom, None); bpy.context.scene.collection.objects.link(e); e.rotation_mode = 'XYZ'
        if parent: e.parent = s.o[parent]; e.location = Vector(p) - s.base[parent]
        else: e.location = p
        s.o[nom] = e; s.base[nom] = Vector(p); return e
    @contextmanager
    def chair(s, nom, colle=True):
        """Modelé à sa place définitive, puis accroché à l'os."""
        avant = set(bpy.data.objects); yield
        for x in set(bpy.data.objects) - avant:
            if x.parent is None: x.parent = s.o[nom]; x.matrix_parent_inverse = Matrix.Translation(-s.base[nom])
    def r(s, nom, x=0, y=0, z=0):
        """x > 0 : vers l'avant (une paupière : fermée). Un coude qui tourne en z ramène la main devant soi, ou l'écarte."""
        s.o[nom].rotation_euler = (math.radians(x if nom[:3] == 'pau' else -x if nom[:3] in ('ep' + nom[2:3], 'cou', 'mai', 'cui', 'gen', 'pie', 'doi', 'poi') else x), math.radians(y), math.radians(-z if nom[:5] == 'coude' else z))
    def p(s, nom, x=0, y=0, z=0): e = s.o[nom]; e.location = (s.base[nom] - (s.base[e.parent.name] if e.parent else Vector((0, 0, 0)))) + Vector((x, y, z))
PEAU = lambda c: mat(c, .42, sss=.25, spec=.45)
def yeux(c, P, h, ecart=.075, r=.052, iris='#5a3a1e', haut=0., cils=False, fard=None):
    """Le blanc, l'iris, et une paupière qui descend."""
    y = P['ty']; peau = mat(fard, .5) if fard else PEAU(P['peau'])
    for s, n in ((-1, 'G'), (1, 'D')):
        p = (s * ecart, y, h); c.os('oeil' + n, p, 'tete'); c.os('pau' + n, p, 'tete')
        with c.chair('oeil' + n): boule(p, r, mat('#f6f1e6', .12, verni=.6)); boule((p[0], p[1] - r * .72, p[2]), r * .52, mat(iris, .1, verni=1.), (1, .55, 1)); boule((p[0], p[1] - r * .945, p[2]), r * .27, mat('#080506', .05, verni=1.), (1, .42, 1)); boule((p[0] - r * .16, p[1] - r * 1.05, p[2] + r * .2), r * .1, mat('#ffffff', .1, emis='#ffffff', force=1.2))
        with c.chair('pau' + n):
            V, F = [], []; n2, k = 14, 6; R1 = r * 1.09
            for j in range(k + 1):
                b = PI / 2 * j / k
                for i in range(n2 + 1): a = PI * i / n2; V.append((p[0] - math.cos(a) * math.cos(b) * R1, p[1] - math.sin(a) * math.cos(b) * R1, p[2] + math.sin(b) * R1))
            F = [(j * (n2 + 1) + i, j * (n2 + 1) + i + 1, (j + 1) * (n2 + 1) + i + 1, (j + 1) * (n2 + 1) + i) for j in range(k) for i in range(n2)]; V2 = [(p[0] - math.cos(PI * i / n2) * R1, p[1] + math.sin(PI * i / n2) * R1 * .9, p[2] + 0) for i in range(n2 + 1)]
            maille(V, F, peau, lisse=True); tube([(p[0] - R1 * math.cos(a), p[1] - R1 * 1.02 * math.sin(a), p[2]) for a in np.linspace(.15, PI - .15, 7)], r * (.13 if cils else .07), mat('#1a0f10', .6))
def visage(c, P):
    """P : largeur, hauteur, menton, nez, oreilles, bouche, sourcils."""
    z = P['z']; l, h = P['l'], P['h']; q = PEAU(P['peau']); m = P.get('menton', .7)
    with c.chair('tete'):
        prof = [(0, -h), (l * m * .55, -h * .96), (l * m * .9, -h * .78), (l * .93, -h * .42), (l, -h * .05), (l * .99, h * .3), (l * .86, h * .66), (l * .55, h * .92), (0, h)]; o = tour(prof, q, 0, 0, z, 32, sub=1, ec=(1, .92, 1)); o.modifiers.remove(o.modifiers['e'])
        if P.get('joues', 1): [boule((s * l * .5, -l * .5, z - h * .3), l * .36, q, (1, .8, .8)) for s in (-1, 1)]
        n = P.get('nez', ('rond', .05)); y = -l * .9
        if n[0] == 'rond': boule((0, y - n[1] * .7, z - h * .08), n[1], mat(P.get('nezc', P['peau']), .4, sss=.3), (1, 1.1, .95)); [boule((s * n[1] * .75, y - n[1] * .2, z - h * .12), n[1] * .55, q) for s in (-1, 1)]
        elif n[0] == 'long': tube([(0, y + .03, z + h * .22), (0, y - n[1] * .7, z + h * .0), (0, y - n[1] * 1.25, z - h * .22), (0, y - n[1] * .3, z - h * .26)], .034, q, eff=[.55, .85, 1.1, .6])
        else: boule((0, y - .02, z - h * .1), n[1], q, (.85, 1.3, .8)); tube([(0, y + .02, z + h * .15), (0, y - n[1] * .6, z - h * .06)], .02, q)
        for s in (-1, 1): boule((s * l * 1.0, .01, z - h * .04), l * .24, q, (.42, .8, 1.1)); boule((s * l * 1.06, -.012, z - h * .04), l * .13, mat(P.get('nezc', P['peau']), .5), (.4, .8, 1.1))
        c_ = P.get('joue')
        if c_: [boule((s * l * .54, -l * .74, z - h * .26), l * .19, mat(c_, .7, alpha=.4), (1, .35, .8)) for s in (-1, 1)]
    c.os('bouche', (0, -l * .84, z - h * P.get('bh', .5)), 'tete'); B = c.base['bouche']
    with c.chair('bouche'): boule((B.x, B.y + .012, B.z), .052, mat('#3a0a12', .5), (1.15, .42, .5)); boule((B.x, B.y + .0, B.z + .013), .036, mat('#f6efe0', .2), (1.2, .5, .3)); boule((B.x, B.y - .003, B.z - .014), .03, mat('#c04a56', .3), (1.1, .5, .35))
    with c.chair('tete'):
        w, cl = P.get('levre', (.05, '#a8524a')); tube([(-w, B.y + .012, B.z + .012), (0, B.y - .018, B.z + .001), (w, B.y + .012, B.z + .012)], .0085 if P.get('fine', 1) else .014, mat(cl, .35))
    for s, n in ((-1, 'G'), (1, 'D')):
        e = P.get('ecart', .075); c.os('sour' + n, (s * e, -l * .93, z + h * P.get('sh', .33)), 'tete'); S = c.base['sour' + n]; ep, cs = P.get('sourcil', (.013, '#3a2416'))
        with c.chair('sour' + n): tube([(S.x - s * .055, S.y + .0, S.z - .008), (S.x, S.y - .014, S.z + .012), (S.x + s * .06, S.y + .03, S.z - .004)], ep, mat(cs, .8), eff=[1.2, 1.1, .4])
def main_(c, n, p, peau, gant=None, r=.05):
    s = -1 if n == 'G' else 1; q = mat(gant, .6) if gant else PEAU(peau)
    with c.chair('main' + n): boule((p[0], p[1], p[2] - r * .7), r, q, (.8, .62, 1.05)); boule((p[0] - s * r * .25, p[1] - r * .75, p[2] - r * .55), r * .42, q, (.8, 1.2, 1.1))
    c.os('doigt' + n, (p[0], p[1] - .005, p[2] - r * 1.3), 'main' + n); c.os('poing' + n, (p[0], p[1] - .005, p[2] - r * 1.3), 'main' + n)
    with c.chair('poing' + n): [cyl((p[0] + (i - .5) * r * .5, p[1], p[2] - r * 1.35), (p[0] + (i - .5) * r * .5, p[1] - .004, p[2] - r * 2.3), r * .25, q, r * .2, 10) or boule((p[0] + (i - .5) * r * .5, p[1] - .004, p[2] - r * 2.3), r * .2, q, n=2) for i in (0, 1, 2)]
    with c.chair('doigt' + n): i = -.5; cyl((p[0] + i * r * .5, p[1], p[2] - r * 1.3), (p[0] + i * r * .5, p[1] - .004, p[2] - r * 2.6), r * .25, q, r * .2, 10); boule((p[0] + i * r * .5, p[1] - .004, p[2] - r * 2.6), r * .2, q, n=2)
def squelette(c, P):
    H, w = P['epaule'], P['large']; c.os('racine', (0, 0, 0)); c.os('bassin', (0, 0, P['hanche']), 'racine'); c.os('torse', (0, 0, P['hanche'] + .05), 'bassin'); c.os('tete', (0, 0, P['z'] - P['h'] - .01), 'torse')
    for s, n in ((-1, 'G'), (1, 'D')):
        b = P['bras']; c.os('ep' + n, (s * w, 0, H), 'torse'); c.os('coude' + n, (s * (w + .035), 0, H - b), 'ep' + n); c.os('main' + n, (s * (w + .045), 0, H - 2 * b), 'coude' + n)
        j = P['hanche']; c.os('cuisse' + n, (s * P.get('pas', .095), 0, j), 'bassin'); c.os('genou' + n, (s * P.get('pas', .095), 0, j * .52), 'cuisse' + n); c.os('pied' + n, (s * P.get('pas', .095), 0, .07), 'genou' + n)
def manche(c, P, t, r=.075, poignet=None, ev=1.):
    for s, n in ((-1, 'G'), (1, 'D')):
        a, b, d = c.base['ep' + n], c.base['coude' + n], c.base['main' + n]
        with c.chair('ep' + n): boule(a, r * 1.18, t); cyl(a, b, r * 1.05, t, r * .82, 18)
        with c.chair('coude' + n): boule(b, r * .84, t); cyl(b, d, r * .82, t, r * .8 * ev, 18); poignet and cyl(d + Vector((0, 0, .045)), d - Vector((0, 0, .012)), r * .86 * ev, mat(poignet, .6), r * .9 * ev, 18)
def jambes(c, P, t, soulier, r=.07, talon=0.):
    for n in 'GD':
        a, b, d = c.base['cuisse' + n], c.base['genou' + n], c.base['pied' + n]
        with c.chair('cuisse' + n): cyl(a, b, r * 1.15, t, r * .9, 16); boule(b, r * .9, t)
        with c.chair('genou' + n): cyl(b, d, r * .9, t, r * .8, 16)
        with c.chair('pied' + n): boule((d.x, -.045, .05), .078, soulier, (.82, 1.55, .66)); cyl((d.x, 0, .03), (d.x, 0, .13), .06, soulier, .062, 16); boite((d.x - .058, -.16, 0), (d.x + .058, .075, .02), mat('#140d0c', .6), .01)
def torse_(prof, t, ec=(1, .78, 1)): o = tour(prof, t, n=32, sub=1, ec=ec); o.modifiers.remove(o.modifiers['e']); return o
def boutons(pts, m=None, r=.013): [boule(p, r, m or OR(), (1, .6, 1), 2) for p in pts]
def boucles(pts, r, m, bosse=.0): [boule(p, r * R.uniform(.8, 1.2), m, n=2, bosse=bosse) for p in pts]
def touffe(a, b, r, m, n=7, ev=.05): [tube([a, tuple((Vector(a) + Vector(b)) / 2 + Vector(R.normal(0, ev, 3))), tuple(Vector(b) + Vector(R.normal(0, ev, 3)))], r, m, eff=[1.2, 1., .15]) for _ in range(n)]
# --- Les six ---
def capitaine():
    c = Corps(); P = dict(z=1.24, l=.165, h=.18, epaule=.93, large=.23, bras=.2, hanche=.48, peau='#e0a07c', ty=-.125, menton=.95, nez=('rond', .055), nezc='#d07a60', sourcil=(.02, '#8a4a22'), joue='#c85a44', levre=(.045, '#a04a40')); squelette(c, P); cu = tissu('#d9762b', .4); cr = mat('#6a3a1e', .42, grain=.4, ech=9, relief=.25, verni=.2); lai = mat('#f0e2c8', .95, grain=.2, ech=30, relief=.9, velours=.6)
    with c.chair('torse'): torse_([(.23, .4), (.25, .5), (.245, .66), (.25, .82), (.235, .93), (.13, 1.01), (.09, 1.04), (.08, 1.12)], cr); torse_([(.27, .3), (.262, .5), (.258, .7)], cr); [tube([(s * .03, -.205, .98), (s * .045, -.21, .7), (s * .05, -.225, .34)], .022, cr) for s in (-1, 1)]; [boule((math.cos(a) * .15, math.sin(a) * .13 - .01, 1.03 + .02 * math.sin(a * 3)), .062, lai, n=2, bosse=.02) for a in np.linspace(0, 2 * PI, 13)]; boutons([(.085, -.215 - .004 * i, .92 - i * .11) for i in range(5)]); tour([(.258, .485), (.27, .49), (.27, .53), (.258, .535)], mat('#3a2014', .4), n=36, ec=(1, .79, 1)); boite((-.05, -.232, .478), (.05, -.19, .542), LAITON(), .012)
    with c.chair('torse'): tube([(-.12, -.1, 1.04), (0, -.16, .99), (.13, -.08, 1.05), (.03, .13, 1.06), (-.12, .04, 1.06)], .05, cu, ferme=True); tube([(.08, .12, 1.03), (.16, .24, .98), (.2, .34, .84), (.26, .42, .7)], .045, cu, eff=[1, 1.2, 1.3, 1.2])
    manche(c, P, cr, .078, '#f0e2c8', 1.1); jambes(c, P, tissu('#c9b48a', .2), mat('#3a2014', .35, verni=.4), .08); visage(c, P); yeux(c, P, 1.27, .07, .048, '#3a7a9a')
    for n in 'GD': main_(c, n, c.base['main' + n], P['peau'], '#5a3018')
    with c.chair('genouG'): cyl((-.095, 0, .1), (-.095, 0, .3), .09, mat('#3a2014', .35, verni=.4), .098)
    with c.chair('genouD'): cyl((.095, 0, .1), (.095, 0, .3), .09, mat('#3a2014', .35, verni=.4), .098)
    with c.chair('tete'):
        z = 1.24; o = tour([(.176, .0), (.186, .03), (.184, .1), (.15, .18), (.08, .225), (0, .235)], cr, 0, .012, z + .02, 32, sub=1, ec=(1, 1, 1)); [boule((s * .178, .02, z - .03), .06, cr, (.4, .95, 1.5)) for s in (-1, 1)]; tube([(-.18, .0, z + .11), (-.1, -.155, z + .125), (.1, -.155, z + .125), (.18, .0, z + .11)], .02, mat('#241410', .6))
        [tore(.052, .014, LAITON(), 90) and None for _ in ()]
        for s in (-1, 1): o = tore(.055, .016, LAITON(), 78); o.matrix_world = Matrix.Translation((s * .066, -.165, z + .135)) @ Matrix.Rotation(math.radians(72), 4, 'X'); boule((s * .066, -.158, z + .135), .05, mat('#8ab8c8', .05, verni=1.), (1, .5, 1), rot=(-18, 0, 0))
        b = mat('#a85a26', .85, grain=.4, ech=22, relief=.5); [touffe((s * .15, -.06, z - .06), (s * .19, -.09, z - .19), .02, b, 9, .016) for s in (-1, 1)]; [touffe((s * .012, -.185, z - .062), (s * .13, -.17, z - .1), .017, b, 8, .01) for s in (-1, 1)]; [tube([(s * .1, -.18, z - .085), (s * .15, -.17, z - .1), (s * .175, -.17, z - .05)], .014, b, eff=[1.2, .9, .2]) for s in (-1, 1)]
    return c, P
def cantatrice():
    c = Corps(); P = dict(z=1.26, l=.158, h=.185, epaule=.95, large=.215, bras=.2, hanche=.56, peau='#7a4a30', ty=-.12, menton=.85, nez=('rond', .036), sourcil=(.012, '#1a0c0a'), joue='#a03a3a', levre=(.042, '#c01c3c'), fine=0, bh=.52, ecart=.072); squelette(c, P); f = tissu('#c2255c', 1.); f2 = tissu('#8f1440', 1.); o_ = OR(); q = PEAU(P['peau'])
    with c.chair('bassin'):
        V, F = [], []; n, k = 72, 9
        for j in range(k):
            u = j / (k - 1); r = .19 + .27 * u ** .8 + .05 * math.sin(PI * u)
            for i in range(n): a = 2 * PI * i / n; e = r * (1 + .05 * u * math.sin(a * 12)); V.append((e * math.cos(a), e * math.sin(a) * .92, .64 - .62 * u))
        maille(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k - 1) for i in range(n)], f, lisse=True); [tube([(math.cos(a) * r, math.sin(a) * r * .92, z + .018 * math.sin(a * 9)) for a in np.linspace(0, 2 * PI, 40)][:-1], .022, f2, ferme=True) for r, z in ((.5, .05), (.462, .2))]; [tube([(math.cos(a) * r, math.sin(a) * r * .92, z + .02 * math.sin(a * 9)) for a in np.linspace(0, 2 * PI, 40)][:-1], .008, o_, ferme=True) for r, z in ((.505, .08), (.468, .23))]
        boule((0, .2, .56), .16, f2, (1.3, 1, .8), bosse=.03); [tube([(s * .04, .3, .6), (s * .16, .4, .42), (s * .12, .46, .16)], .035, f2, eff=[1, 1.5, 1]) for s in (-1, 1)]
    with c.chair('torse'):
        torse_([(.19, .6), (.165, .68), (.2, .8), (.215, .87), (.19, .93)], f, (1, .85, 1)); torse_([(.186, .92), (.17, .97), (.11, 1.0), (.068, 1.04), (.062, 1.1)], q, (1, .85, 1)); tube([(math.cos(a) * .2, math.sin(a) * .17, .925 + .02 * math.cos(a * 2)) for a in np.linspace(0, 2 * PI, 26)][:-1], .024, f2, ferme=True)
        [boule((math.cos(a) * .105, math.sin(a) * .1 - .02, 1.0 - .03 * math.sin(-a)), .019, o_, n=2) for a in np.linspace(-PI, 0, 11)]; boule((0, -.138, .965), .034, mat('#2fae8a', .05, verni=1., emis='#1f8a6a', force=.3), (1, .5, 1.3)); boite((-.012, -.2, .62), (.012, -.15, .9), o_, .006)
    for s, n in ((-1, 'G'), (1, 'D')):
        a, b, d = c.base['ep' + n], c.base['coude' + n], c.base['main' + n]
        with c.chair('ep' + n): boule(a - Vector((0, 0, .015)), .1, f, (1, 1, .85), bosse=.02); cyl(a, b, .056, q, .048, 16)
        with c.chair('coude' + n): g = tissu('#f1e4d2', .5); boule(b, .05, g); cyl(b, d, .052, g, .042, 16); tore(.05, .01, o_).matrix_world = Matrix.Translation(d + Vector((0, 0, .03)))
        main_(c, n, d, P['peau'], '#f1e4d2', .045)
    with c.chair('mainD'): d = c.base['mainD']; [boite((d.x - .003 + .001 * i, d.y - .16, d.z - .1), (d.x + .001 * i, d.y - .02, d.z - .085), mat(['#e8b84a', '#8f1440'][i % 2], .5), .002, (0, 0, 0)).matrix_world.__class__ for i in range(0)]
    visage(c, P); yeux(c, P, 1.285, .07, .05, '#4a2a14', cils=True, fard='#8a3a6a')
    with c.chair('tete'):
        z = 1.26; h = mat('#140a0c', .35, relief=.3, ech=20, verni=.3); boule((0, .035, z + .08), .185, h, (1, .95, .95), bosse=.012); [boule((s * .125, -.06, z + .13), .085, h, (1, .8, .9), bosse=.01) for s in (-1, 1)]; boule((0, .04, z + .27), .12, h, (1.05, .95, .9), bosse=.01); [tube([(s * .15, -.05, z + .06), (s * .185, -.05, z - .06), (s * .16, -.07, z - .15)], .02, h, eff=[1, 1, .3]) for s in (-1, 1)]
        tube([(-.13, -.1, z + .22), (0, -.13, z + .25), (.13, -.1, z + .22)], .014, o_); boule((0, -.135, z + .255), .03, mat('#2fae8a', .05, verni=1., emis='#1f8a6a', force=.3), (1, .6, 1.3)); [boule((s * .16, -.02, z - .1), .02, o_) for s in (-1, 1)]
        for a, l_, m in ((-26, .42, '#c2255c'), (0, .52, '#f1e4d2'), (24, .4, '#e8b84a')):
            p = Vector((0, .02, z + .34)); d = Vector((math.sin(math.radians(a)), .12, math.cos(math.radians(a)))); V, F = [], []; n = 16
            for i in range(n + 1):
                u = i / n; w = .085 * math.sin(PI * min(1, u * .9 + .08)) ** .7 * (1 + .12 * math.sin(i * 2.6)); g = p + d * l_ * u + Vector((math.sin(math.radians(a)) * .25 * u * u, .22 * u * u * l_, -.1 * u ** 3)); t = Vector((d.z, 0, -d.x)); V += [tuple(g - t * w), tuple(g - Vector((0, .02, 0))), tuple(g + t * w)]
            F = [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(n) for j in (0, 1)]; maille(V, F, mat(m, .8, grain=.3, ech=30, relief=.5, velours=.8), lisse=True); tube([tuple(p + d * l_ * u + Vector((math.sin(math.radians(a)) * .25 * u * u, .22 * u * u * l_ - .022, -.1 * u ** 3))) for u in np.linspace(0, .95, 6)], .006, mat('#f6ecd8', .5))
    P['jupe'] = True; return c, P
def horloger():
    c = Corps(); P = dict(z=1.5, l=.125, h=.185, epaule=1.17, large=.175, bras=.27, hanche=.72, peau='#ecc9a8', ty=-.092, menton=.6, nez=('long', .075), sourcil=(.014, '#d8d4c8'), levre=(.035, '#a0605a'), bh=.6, ecart=.056, pas=.075); squelette(c, P); t = tissu('#5f8f3a', .5); t2 = tissu('#e2d6b0', .3); n = mat('#1c2418', .5); o_ = LAITON()
    with c.chair('torse'):
        torse_([(.155, .68), (.15, .8), (.17, .98), (.18, 1.1), (.165, 1.18), (.08, 1.24), (.055, 1.3)], t); cyl((0, 0, 1.24), (0, 0, 1.38), .046, PEAU(P['peau'])); boite((-.06, -.15, .74), (.06, -.115, 1.16), t2, .02); tube([(-.06, -.128, 1.18), (0, -.15, 1.1), (.06, -.128, 1.18)], .022, mat('#f2ead8', .7)); boule((0, -.145, 1.2), .036, mat('#8a2a2a', .6), (1.5, .6, .8)); [tube([(s * .055, -.12, 1.22), (s * .1, -.152, 1.1), (s * .06, -.165, .86)], .026, t) for s in (-1, 1)]; boutons([(0, -.158, 1.05 - i * .075) for i in range(4)], o_, .011); tube([(.0, -.162, .9), (.05, -.172, .84), (.11, -.155, .9)], .006, OR(), eff=[1, 1, 1]); cyl((.12, -.16, .88), (.12, -.172, .88), .03, OR(), n=20)
    with c.chair('bassin'):
        for s in (-1, 1): V = [(s * .03, .115, .74), (s * .16, .05, .74), (s * .19, .08, .3), (s * .05, .17, .24)]; o = maille(V, [(0, 1, 2, 3)], t, sub=2); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .015; o.modifiers.move(1, 0)
    manche(c, P, t, .058, '#f2ead8', .95); jambes(c, P, tissu('#3a3428', .2), mat('#1a1210', .15, verni=1.), .055); visage(c, P); yeux(c, P, 1.53, .056, .042, '#4a5a2a')
    for k in 'GD': main_(c, k, c.base['main' + k], P['peau'], None, .042)
    with c.chair('tete'):
        z = 1.5; b = mat('#e6e2d6', .8, grain=.2, ech=24, relief=.5); [touffe((s * .118, .01, z + .04), (s * .17, .03, z - .06), .013, b, 9, .014) for s in (-1, 1)]; touffe((0, -.072, z - .15), (0, -.12, z - .31), .015, b, 14, .012); [touffe((s * .008, -.118, z - .075), (s * .085, -.105, z - .1), .008, b, 5, .005) for s in (-1, 1)]
        tour([(.2, 0), (.205, .012), (.128, .02), (.12, .05), (.112, .2), (.125, .36), (.12, .37), (0, .37)], n, 0, .015, z + .115, 32, rot=(5, 0)); tour([(.13, .03), (.128, .085)], mat('#6f9f45', .6), 0, .015, z + .115, 32, rot=(5, 0)); cyl((0, -.095, z + .3), (0, -.118, z + .302), .062, OR(), n=28); cyl((0, -.11, z + .3), (0, -.122, z + .302), .052, mat('#f6ecd2', .3, emis='#ffe9b8', force=.25), n=28); boite((-.004, -.128, z + .3), (.004, -.123, z + .342), mat('#1a1210'), 0); boite((0, -.128, z + .298), (.03, -.123, z + .305), mat('#1a1210'), 0); [boule((math.cos(a) * .042, -.123, z + .301 + math.sin(a) * .042), .004, mat('#1a1210'), n=1) for a in np.linspace(0, 2 * PI, 13)[:-1]]
        o = tore(.05, .009, OR()); o.matrix_world = Matrix.Translation((.056, -.142, z + .03)) @ Matrix.Rotation(PI / 2, 4, 'X'); cyl((.056, -.14, z + .03), (.056, -.143, z + .03), .046, verre('#e8f4ff'), n=24); tube([(.1, -.135, z + .02), (.14, -.08, z - .08), (.1, -.1, z - .22)], .003, OR())
    return c, P
def docteure():
    c = Corps(); P = dict(z=1.35, l=.138, h=.175, epaule=1.03, large=.168, bras=.225, hanche=.62, peau='#c99468', ty=-.104, menton=.66, nez=('fin', .03), sourcil=(.012, '#16121c'), levre=(.036, '#8a2f3a'), ecart=.064, bh=.56, pas=.075); squelette(c, P); t = tissu('#2f6fc0', .5); t2 = tissu('#1c3f78', .5); w = mat('#f0ece2', .7)
    with c.chair('torse'):
        torse_([(.15, .6), (.128, .72), (.158, .88), (.172, .97), (.155, 1.04), (.07, 1.09), (.05, 1.15)], t); cyl((0, 0, 1.08), (0, 0, 1.24), .05, PEAU(P['peau'])); tour([(.075, 0), (.07, .05), (.056, .085)], w, 0, 0, 1.065, 24); boule((0, -.085, 1.085), .024, mat('#b02a3a', .1, verni=1.), (1, .6, 1.2)); [boutons([(s * .05, -.128 - .012 * min(i, 2), 1.0 - i * .085) for i in range(5)], ARGENT(), .012) for s in (-1, 1)]; [boite((s * .172 - .05, -.05, 1.02), (s * .172 + .05, .05, 1.045), t2, .012) for s in (-1, 1)]; tube([(-.13, -.09, 1.02), (-.03, -.155, .86), (.09, -.13, .74)], .012, mat('#4a2a18', .5))
    with c.chair('bassin'): torse_([(.24, .16), (.215, .3), (.17, .5), (.145, .64)], t, (1, .85, 1)); torse_([(.243, .15), (.246, .17), (.236, .2)], t2, (1, .85, 1)); tour([(.148, .605), (.158, .61), (.158, .645), (.146, .65)], mat('#2a1a14', .4), n=32, ec=(1, .85, 1)); boite((-.03, -.145, .603), (.03, -.12, .657), ARGENT(), .008)
    manche(c, P, t, .056, '#f0ece2', 1.); jambes(c, P, mat('#1a1620', .6), mat('#16121a', .15, verni=1.), .05); visage(c, P); yeux(c, P, 1.378, .062, .044, '#3a5a3a', cils=True)
    for k in 'GD': main_(c, k, c.base['main' + k], P['peau'], None, .042)
    with c.chair('mainG'): d = c.base['mainG']; m = mat('#3a1c12', .3, verni=.5, grain=.3); boite((d.x - .06, -.15, d.z - .33), (d.x + .06, .15, d.z - .12), m, .035); boite((d.x - .064, -.155, d.z - .2), (d.x + .064, .155, d.z - .185), LAITON(), .004); tube([(d.x, -.07, d.z - .12), (d.x, -.05, d.z - .06), (d.x, .05, d.z - .06), (d.x, .07, d.z - .12)], .012, m); boite((d.x - .068, -.03, d.z - .225), (d.x + .068, .03, d.z - .165), LAITON(), .006)
    with c.chair('tete'):
        z = 1.35; h = mat('#17131d', .3, relief=.25, ech=24, verni=.5); o = tour([(.17, -.17), (.176, -.08), (.168, .05), (.14, .14), (.08, .195), (0, .21)], h, 0, .03, z, 36, sub=1, ec=(1, .96, 1)); o.modifiers.remove(o.modifiers['e']); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.calc_center_median().y < -.055 and f.calc_center_median().z < .075) or f.normal.z < -.8], context='FACES'); bm.to_mesh(o.data); bm.free(); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .025; q.offset = -1
        boite((-.125, -.152, z + .07), (.125, -.1, z + .115), h, .02); boule((.075, -.1, z + .145), .055, mat('#e9e4dc', .4, relief=.2, ech=24), (.6, 1, .9)); tube([(.1, -.1, z + .13), (.158, -.06, z + .02), (.162, -.02, z - .16)], .02, mat('#e9e4dc', .4), eff=[1.2, 1, .7])
        for s in (-1, 1): o = tore(.052, .007, OR()); o.matrix_world = Matrix.Translation((s * .062, -.15, z + .028)) @ Matrix.Rotation(PI / 2, 4, 'X'); tube([(s * .113, -.148, z + .035), (s * .15, -.06, z + .04)], .005, OR())
        tube([(-.012, -.152, z + .034), (0, -.158, z + .04), (.012, -.152, z + .034)], .005, OR())
    P['robe'] = True; return c, P
def dompteuse():
    c = Corps(); P = dict(z=1.28, l=.145, h=.172, epaule=.97, large=.165, bras=.21, hanche=.58, peau='#f0bf9c', ty=-.11, menton=.74, nez=('rond', .028), nezc='#e09a7c', sourcil=(.012, '#a8441c'), joue='#e88a6a', levre=(.04, '#b83a4a'), ecart=.067, bh=.52, pas=.08); squelette(c, P); t = tissu('#7d5cc4', .7); t2 = tissu('#4a2f86', .7); o_ = OR(); n = mat('#1a1420', .35, verni=.4)
    with c.chair('torse'):
        torse_([(.145, .56), (.12, .68), (.158, .82), (.17, .9), (.15, .98), (.07, 1.025), (.05, 1.08)], t); cyl((0, 0, 1.02), (0, 0, 1.18), .048, PEAU(P['peau'])); [tube([(s * .035, -.13, .98), (s * .085, -.148, .88), (s * .045, -.125, .66)], .02, t2) for s in (-1, 1)]; boite((-.035, -.145, .68), (.035, -.1, .94), mat('#f2e8d6', .7), .015); tube([(-.05, -.12, 1.0), (0, -.15, .97), (.05, -.12, 1.0)], .02, mat('#f2e8d6', .8)); [tube([(-.045, -.15, z), (.045, -.15, z)], .006, o_) for z in (.72, .78, .84)]; [boule((s * .165, 0, .985), .05, o_, (1, 1, .3)) for s in (-1, 1)]; [boule((s * .165 + math.cos(a) * .042, math.sin(a) * .042, .965), .01, o_, (1, 1, 2), 1) for s in (-1, 1) for a in np.linspace(0, 2 * PI, 9)[:-1]]
    with c.chair('bassin'):
        torse_([(.225, .28), (.2, .38), (.16, .52), (.138, .6)], t2, (1, .88, 1)); [boule((math.cos(a) * .224, math.sin(a) * .197, .285), .03, mat('#f2e8d6', .85), n=2, bosse=.01) for a in np.linspace(0, 2 * PI, 27)[:-1]]
        for s in (-1, 1): V = [(s * .02, .12, .62), (s * .16, .03, .62), (s * .26, .16, .22), (s * .1, .3, .12)]; o = maille(V, [(0, 1, 2, 3)], t, sub=2); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .015; o.modifiers.move(1, 0)
    manche(c, P, t, .058, '#f2e8d6', .95); jambes(c, P, mat('#e8dcc8', .6), n, .052); visage(c, P); yeux(c, P, 1.305, .066, .048, '#4f8a5a', cils=True)
    for k in 'GD':
        main_(c, k, c.base['main' + k], P['peau'], '#1a1420' if k == 'D' else None, .042); s = -1 if k == 'G' else 1
        with c.chair('genou' + k): cyl((s * .08, 0, .1), (s * .08, 0, .3), .066, n, .072); boutons([(s * .08 + s * .066, -.03, .14 + .05 * i) for i in range(4)], o_, .009)
    with c.chair('tete'):
        z = 1.28; h = mat('#c2501c', .45, grain=.35, ech=16, relief=.35, col2='#8a2c0e'); boule((0, .035, z + .06), .17, h, (1, .92, .95), bosse=.02); r = np.random.default_rng(3)
        for i in range(46): a = r.uniform(-.55, PI + .55); k = r.uniform(0, 1); boule((math.cos(a) * (.155 + .07 * k), .03 + math.sin(a) * (.12 + .06 * k), z + .08 - .34 * k), r.uniform(.035, .06), h, n=2, bosse=.012)
        [boule((s * (.09 + .02 * i), -.105 + .012 * i, z + .125 - .035 * i), .036, h, n=2, bosse=.008) for s in (-1, 1) for i in range(4)]; [boule((s * .07 + dx, -.128 - (.004 if abs(dx) < .01 else 0), z - .045 + dy), .0055, mat('#c06a42', .8), n=1) for s in (-1, 1) for dx, dy in ((-.02, 0), (.0, -.012), (.018, .004), (.006, .014))]
        tour([(.13, 0), (.135, .01), (.085, .016), (.08, .05), (.088, .15), (0, .155)], n, .06, -.0, z + .185, 28, rot=(4, 16)); tour([(.088, .02), (.087, .05)], mat('#8f6fe0', .6), .06, 0, z + .185, 28, rot=(4, 16)); tube([(.1, .02, z + .23), (.2, .06, z + .32), (.3, .12, z + .28)], .018, mat('#141020', .6), eff=[.6, 1.6, .2])
    c.os('corbeau', (.165, .02, .99), 'torse')
    with c.chair('corbeau'):
        m = mat('#1c1828', .35, .3, verni=.3); boule((.18, .03, 1.09), .06, m, (.85, 1.4, .95), rot=(24, 0, 0)); boule((.175, -.055, 1.17), .042, m); cyl((.174, -.09, 1.168), (.172, -.155, 1.155), .015, mat('#d8a03c', .4), .003); [boule((.175 + s * .026, -.078, 1.182), .009, mat('#ffd24a', .1, emis='#ffc03a', force=1.5), n=1) for s in (-1, 1)]; cyl((.182, .09, 1.07), (.19, .2, 1.01), .03, m, .02); [cyl((.17 + s * .018, 0, 1.0), (.17 + s * .018, .01, 1.05), .006, mat('#d8a03c', .4)) for s in (-1, 1)]
    P['jupette'] = True; return c, P
def taxidermiste():
    c = Corps(); P = dict(z=1.1, l=.17, h=.165, epaule=.82, large=.24, bras=.175, hanche=.42, peau='#f2d2b6', ty=-.13, menton=1.0, nez=('rond', .046), nezc='#e6a48c', sourcil=(.012, '#6a4a2a'), joue='#e09a84', levre=(.05, '#a85a52'), ecart=.07, sh=.36); squelette(c, P); t = tissu('#e8dcc0', .3); g = tissu('#8a5a34', .4); br = mat('#7a4a2a', .6)
    with c.chair('torse'):
        torse_([(.23, .34), (.3, .46), (.31, .58), (.275, .72), (.22, .82), (.12, .89), (.08, .92)], g, (1, .92, 1)); cyl((0, 0, .86), (0, 0, 1.0), .085, PEAU(P['peau'])); V, F = [], []; pr = [(.245, .33), (.318, .46), (.328, .58), (.293, .72), (.24, .83), (.13, .9)]; n = 28; [V.append((r * math.sin(a), -r * .93 * math.cos(a), z)) for r, z in pr for a in np.linspace(.42, 2 * PI - .42, n)]; o = maille(V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(5) for i in range(n - 1)], t, lisse=True, sub=1); q = o.modifiers.new('e', 'SOLIDIFY'); q.thickness = .018; tube([(0, -.292, .72), (0, -.3, .58), (0, -.27, .42)], .008, br); boutons([(0, -.297 + .01 * abs(i - 1), .7 - i * .09) for i in range(4)], OR(), .014); [tube([(s * .075, -.17, .885), (s * .15, -.255, .76), (s * .14, -.31, .56)], .026, t) for s in (-1, 1)]
        [boule((s * .055, -.2, .885), .045, tissu('#a8402e'), (1.2, .5, .8), rot=(0, s * 14, 0)) for s in (-1, 1)]; boule((0, -.21, .885), .024, tissu('#a8402e')); tube([(-.02, -.31, .56), (-.1, -.31, .5), (-.18, -.27, .56)], .006, OR()); [cyl((.17 + .02 * i, -.262, .7), (.17 + .02 * i, -.268, .79), .006, [ARGENT(), br, ARGENT()][i]) for i in range(3)]
    manche(c, P, t, .08, '#f6efdf', .95); jambes(c, P, tissu('#5a4030', .3), mat('#4a2a18', .25, verni=.8), .085); visage(c, P); yeux(c, P, 1.125, .07, .046, '#5a4a6a')
    for k in 'GD': main_(c, k, c.base['main' + k], P['peau'], None, .05)
    with c.chair('tete'):
        z = 1.1; h = mat('#7a5230', .8, grain=.35, ech=22, relief=.5); [touffe((s * .165, .02, z + .03), (s * .245, .05, z + .06), .02, h, 10, .024) for s in (-1, 1)]; [tube([(s * .01, -.172, z - .052), (s * .06, -.182, z - .06), (s * .115, -.16, z - .035), (s * .13, -.15, z - .0)], .011, h, eff=[1.3, 1.1, .7, .2]) for s in (-1, 1)]
        [tube([(.0 + .02 * i, -.0, z + .165), (.03 + .03 * i, .02, z + .235), (.08 + .03 * i, -.02, z + .25)], .006, h, eff=[1, .8, .2]) for i in (-1, 0, 1)]
        for s in (-1, 1): o = tore(.045, .008, ARGENT()); o.matrix_world = Matrix.Translation((s * .06, -.12, z + .125)) @ Matrix.Rotation(math.radians(58), 4, 'X'); cyl((s * .06, -.118, z + .125), (s * .06, -.121, z + .128), .04, verre('#dff0ff'), n=20)
        tube([(-.165, .0, z + .1), (-.11, -.09, z + .125), (.11, -.09, z + .125), (.165, 0, z + .1)], .009, br)
    with c.chair('torse'):
        p = mat('#a85a2a', .85, grain=.4, ech=20, relief=.6); x, y, z = -.235, .0, .89; boule((x, y, z + .06), .06, p, (.9, 1, 1.35)); boule((x, y - .04, z + .17), .042, p); [boule((x + s * .022, y - .03, z + .21), .014, p, n=2) or boule((x + s * .02, y - .075, z + .178), .008, mat('#0a0606', .1), n=1) for s in (-1, 1)]; boule((x, y - .025, z + .04), .035, mat('#f0dcc0', .8), (.8, 1, 1.3)); tube([(x, y + .05, z + .02), (x, y + .15, z + .08), (x, y + .13, z + .22), (x, y + .2, z + .27)], .042, p, eff=[.6, 1.1, 1.3, .5])
    return c, P
SIX = [('capitaine', capitaine), ('cantatrice', cantatrice), ('horloger', horloger), ('docteure', docteure), ('dompteuse', dompteuse), ('taxidermiste', taxidermiste)]
# --- Les gestes : u de 0 à 1 ---
S_, C_ = math.sin, math.cos; adouci = lambda u: u * u * (3 - 2 * u); elan = lambda u, k=1.7: 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2
def neutre(c, P):
    for n in c.o: c.r(n); c.p(n)
    for s, n in ((-1, 'G'), (1, 'D')): c.r('ep' + n, 0, s * -7, 0); c.r('coude' + n, 14, 0, 0); c.r('pau' + n, -34); c.r('doigt' + n, 25); c.r('poing' + n, 28)
    c.o['bouche'].scale = (.01, .01, .01)
    if 'corbeau' in c.o: c.o['corbeau'].scale = (1, 1, 1)
def ouvre(c, k): c.o['bouche'].scale = (max(.01, .7 + .3 * k) if k > .02 else .01, 1 if k > .02 else .01, max(.01, k * 1.5))
def marche(c, P, u):
    neutre(c, P); a = 2 * PI * u; J = P.get('jupe') or P.get('robe'); A = 14 if J else 30
    for s, n in ((-1, 'G'), (1, 'D')): q = a + (PI if s > 0 else 0); c.r('cuisse' + n, A * S_(q)); c.r('genou' + n, -max(0, 46 * (.5 if J else 1) * C_(q)) - 4); c.r('pied' + n, 12 * max(0, S_(q))); c.r('ep' + n, -30 * S_(q) * (.7 if J else 1), -7 * s); c.r('coude' + n, 26 + 12 * S_(q))
    c.p('bassin', .018 * S_(a), 0, .028 * abs(C_(a)) - .012); c.r('bassin', 0, 3 * S_(a), 7 * S_(a)); c.r('torse', 5, -2 * S_(a), -11 * S_(a)); c.r('tete', -4 + 2 * C_(2 * a), 0, 5 * S_(a))
    if 'corbeau' in c.o: c.r('corbeau', 8 * C_(2 * a)); 
def attente(c, P, u):
    neutre(c, P); a = 2 * PI * u; c.p('torse', 0, 0, .007 * S_(a)); c.r('torse', 1.4 * S_(a), 0, 2 * S_(a)); c.r('tete', -1.5 * S_(a + .6), 2 * S_(a), 9 * S_(a)); c.r('bassin', 0, 1.2 * S_(a))
    for s, n in ((-1, 'G'), (1, 'D')): c.r('ep' + n, 2 * S_(a), -8 * s - 1.5 * s * S_(a)); c.r('coude' + n, 18 + 3 * S_(a)); c.r('pau' + n, 62 if .52 < u < .62 else -34)
    if P['nom'] == 'horloger': c.r('coudeD', 96, 0, 46); c.r('epD', -6, -4)
    if P['nom'] == 'cantatrice': c.r('coudeG', 78, 0, -58); c.r('coudeD', 78, 0, 58)
    if P['nom'] == 'capitaine': c.r('epG', -14, 34); c.r('coudeG', 88, 0, -70); c.r('epD', -14, -34); c.r('coudeD', 88, 0, 70)
    if P['nom'] == 'docteure': c.r('coudeD', 104, 0, 52); c.r('epD', 0, 4)
    if P['nom'] == 'dompteuse': c.r('corbeau', 0, 0, 26 * S_(a)); c.r('epG', -14, 30); c.r('coudeG', 84, 0, -66)
    if P['nom'] == 'taxidermiste': c.r('coudeG', 88, 0, -52); c.r('epG', 8, 10); c.r('coudeD', 88, 0, 52); c.r('epD', 8, -10)
def suppose(c, P, u):
    """Un doigt se lève : une idée."""
    attente(c, P, u * .4); k = elan(min(1, u * 2.2)); b = S_(max(0, u - .45) * 2 * PI * 2); c.r('epD', 58 * k, -20 * k); c.r('coudeD', 18 + 92 * k, 0, 10 * k); c.r('mainD', 0, 0, 0); c.r('poingD', 28 + 110 * k); c.r('doigtD', 25 - 25 * k); c.r('torse', 6 * k, 3 * k, 12 * k); c.r('tete', -3 * k + 2 * b, 6 * k, -8 * k); ouvre(c, .45 * abs(b) if u > .3 else 0)
    c.p('sourD', 0, 0, .022 * k); c.r('sourD', 0, 10 * k); c.p('sourG', 0, 0, -.006 * k); [c.r('pau' + n, -48) for n in 'GD']
def accuse(c, P, u):
    """Recul, puis le bras part droit devant."""
    attente(c, P, 0); a = adouci(min(1, u / .28)) * (1 - adouci(min(1, max(0, u - .28) / .16))); k = elan(min(1, max(0, u - .3) / .2), 2.4) if u > .3 else 0; t = S_(u * 90) * .6 * k
    c.r('epD', -34 * a + 84 * k + t, -12 * a - 4 * k); c.r('coudeD', 18 + 66 * a - 14 * k); c.r('poingD', 28 + 110 * max(a, k)); c.r('doigtD', 25 - 25 * max(a, k)); c.r('torse', -9 * a + 15 * k, 0, -18 * a + 20 * k); c.r('tete', 4 * a - 8 * k, 0, 10 * a - 14 * k); c.r('epG', -30 * k, 22 * k); c.r('coudeG', 24 + 50 * k, 0, -40 * k); c.p('bassin', 0, .03 * a - .05 * k, -.02 * k)
    if not (P.get('jupe') or P.get('robe')): c.r('cuisseD', 22 * k); c.r('genouD', -18 * k); c.r('cuisseG', -16 * k)
    for s, n in ((-1, 'G'), (1, 'D')): c.r('sour' + n, 0, s * -20 * max(a, k)); c.p('sour' + n, 0, 0, -.012 * max(a, k)); c.r('pau' + n, -26)
    ouvre(c, .9 * k)
def surprise(c, P, u):
    """Son nom vient d'être prononcé."""
    attente(c, P, 0); k = elan(min(1, u * 3), 2.6); t = S_(u * 70) * (1 - u) * 2
    c.r('torse', -10 * k, 0, t); c.r('tete', -6 * k, 3 * k, t); c.p('bassin', 0, .04 * k, .02 * S_(PI * min(1, u * 3)))
    for s, n in ((-1, 'G'), (1, 'D')): c.r('ep' + n, 40 * k + t, s * (-34 * k)); c.r('coude' + n, 18 + 84 * k, 0, s * -10); c.r('poing' + n, 28 - 40 * k); c.r('doigt' + n, 25 - 40 * k); c.r('pau' + n, -78 * k); c.p('sour' + n, 0, 0, .034 * k); c.r('sour' + n, 0, s * 12 * k)
    ouvre(c, 1.0 * k)
    if P['nom'] == 'taxidermiste': c.r('coudeG', 84, 0, -56); c.r('epG', 6, 12)
def coupable(c, P, u):
    """Démasqué : la tête descend, le regard remonte, et ça sourit."""
    attente(c, P, 0); k = adouci(min(1, u * 1.5)); r = S_(max(0, u - .5) * 2 * PI * 4) * max(0, u - .5) * 2; c.r('torse', 8 * k + 2 * r, 0, 0); c.r('tete', 16 * k + 3 * r, 5 * k, 0)
    for s, n in ((-1, 'G'), (1, 'D')): c.r('oeil' + n, -16 * k); c.r('pau' + n, -8 * k - 20 * (1 - k)); c.r('sour' + n, 0, s * -26 * k); c.p('sour' + n, 0, 0, -.014 * k); c.r('ep' + n, 34 * k, s * -8); c.r('coude' + n, 18 + 88 * k, 0, s * 44 * k); c.r('poing' + n, 28 + 30 * k)
    ouvre(c, .5 * k + .3 * abs(r))
GESTES = dict(marche=marche, attente=attente, suppose=suppose, accuse=accuse, surprise=surprise, coupable=coupable)
