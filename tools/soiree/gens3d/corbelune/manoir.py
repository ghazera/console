# Le manoir entier, vu d'en haut. python manoir.py MOTIFS SORTIE [petit|grand|pieces] : la nuit seule, les bougies seules, les distances, et la carte des pièces.
import sys, json; sys.path.insert(0, '.')
import outils as O; O.MOTIFS = sys.argv[1]
from pieces import *
PLAN = json.load(open(os.path.join(sys.argv[2], 'plan.json'))); GR, PORTES = PLAN['plan'], PLAN['portes']; L, H = 26, 16
en = lambda x, y: GR[y][x] if 0 <= x < L and 0 <= y < H else ' '
LET = 'CMBOFDSVK'
def mur(x0, y0, x1, y1, h, m1, m2, ep=.075, cap=True):
    """Un pan de mur bas, lambrissé, avec sa cimaise. Dans le plan : horizontal ou vertical."""
    b = NOYER(); dx, dy = (0, ep) if y0 == y1 else (ep, 0); boite((x0 - dx, -y0 - dy, 0), (x1 + dx, -y1 + dy, h), m1, .008, uv=1.); 
    for z0, z1, e in ((0, .13, .03), (h * .5 - .025, h * .5 + .025, .022), (h - .045, h + .02, .045)): boite((x0 - (dx + e if dx else 0), -y0 - (dy + e if dy else 0), z0), (x1 + (dx + e if dx else 0), -y1 + (dy + e if dy else 0), z1), b, .012)
    n = max(1, round((abs(x1 - x0) + abs(y1 - y0)) / .5)); g = abs(x1 - x0) + abs(y1 - y0)
    for i in range(n):
        a, c = (i + .16) * g / n, (i + .84) * g / n
        for s in (-1, 1): boite((x0 + a, -y0 + s * (ep + .012), .18), (x0 + c, -y0 + s * ep, h * .5 - .07), b, .01) if dy else boite((x0 + s * (ep + .012), -y0 - a, .18), (x0 + s * ep, -y0 - c, h * .5 - .07), b, .01)
def cadre_porte(x, y, vertical):
    """Un encadrement, sans son battant ; x, y : milieu du seuil."""
    b = ACAJOU(); o = OR()
    with pose(x, y, 90 if vertical else 0):
        for s in (-1, 1): boite((s * .47 - .055, -.11, 0), (s * .47 + .055, .11, 1.72), b, .02); boite((s * .47 - .075, -.13, 0), (s * .47 + .075, .13, .16), b, .015); boite((s * .47 - .07, -.125, 1.62), (s * .47 + .07, .125, 1.7), b, .012)
        boite((-.58, -.12, 1.7), (.58, .12, 1.84), b, .02); boite((-.63, -.15, 1.84), (.63, .15, 1.89), b, .015); boule((0, 0, 1.94), .06, o, (1.6, 1, 1)); boite((-.42, -.1, 0), (.42, .1, .02), LAITON(), .006)
def sol_et_murs():
    for i, (f, x, y, w, h) in enumerate(SALLES): nom, uv = SOLS[i]; dalle(x, -y - h, x + w, -y, -.1, .1, image(nom, .3, verni=.45, relief=.08), uv)
    mc = image('sol-couloir', .2, verni=.5); 
    for y in range(H):
        x = 0
        while x < L:
            if en(x, y) in '.#':
                a = x
                while x < L and en(x, y) in '.#': x += 1
                maille([(a, -y - 1, 0), (x, -y - 1, 0), (x, -y, 0), (a, -y, 0)], [(0, 1, 2, 3)], mc, [(a / 2, (-y - 1) / 2), (x / 2, (-y - 1) / 2), (x / 2, -y / 2), (a / 2, -y / 2)])
            else: x += 1
    boite((-.4, .4, -.5), (L + .4, -H - .4, -.11), mat('#4a4048', .8, grain=.35, ech=5, relief=.5), .04)
    P = {(tuple(p['a']), tuple(p['b'])) for p in PORTES} | {(tuple(p['b']), tuple(p['a'])) for p in PORTES}; HM = .92
    papier = lambda c: image(MURS[LET.index(c)] if c in LET else 'mur-couloir', .75)
    # Les murs du dedans, d'un seul tenant tant que rien ne change.
    for y in range(1, H):
        x = 0
        while x < L:
            u, d = en(x, y - 1), en(x, y); f = lambda q: en(q, y - 1) != en(q, y) and not (en(q, y - 1) in '.#' and en(q, y) in '.#') and ((q, y - 1), (q, y)) not in P
            if f(x):
                a = x
                while x < L and f(x) and en(x, y - 1) == u and en(x, y) == d: x += 1
                mur(a, y, x, y, HM, papier(d if d in LET else u), None)
            else: x += 1
    for x in range(1, L):
        y = 0
        while y < H:
            u, d = en(x - 1, y), en(x, y); f = lambda q: en(x - 1, q) != en(x, q) and not (en(x - 1, q) in '.#' and en(x, q) in '.#') and ((x - 1, q), (x, q)) not in P
            if f(y):
                a = y
                while y < H and f(y) and en(x - 1, y) == u and en(x, y) == d: y += 1
                mur(x, a, x, y, HM, papier(d if d in LET else u), None)
            else: y += 1
    for p in PORTES: (ax, ay), (bx, by) = p['a'], p['b']; v = ay == by; cadre_porte((ax + bx + 1) / 2, (ay + by + 1) / 2, v)
    # Dehors : deux façades hautes au fond, deux murets devant.
    ph = 2.95; b = NOYER()
    for f, x, y, w, h in SALLES:
        i = [s[0] for s in SALLES].index(f); m = image(MURS[i], .75)
        if f is serre: continue
        if y == 0: boite((x, 0, 0), (x + w, .16, ph), m, .01, uv=1.)
        if x == 0: boite((-.16, -y - h, 0), (0, -y, ph), m, .01, uv=1.)
    m = image('mur-couloir', .75)
    for x in range(L):
        if en(x, 0) == '.': boite((x, 0, 0), (x + 1, .16, ph), m, 0, uv=1.)
    for y in range(H):
        if en(0, y) == '.': boite((-.16, -y - 1, 0), (0, -y, ph), m, 0, uv=1.)
    for z0, z1, e in ((0, .2, .035), (.95, 1.02, .03), (ph - .08, ph + .05, .07)): boite((-.16, -e, z0), (L, .16 + e, z1), b, .012); boite((-.16 - e, -12, z0), (e, .16, z1), b, .012)
    boite((-.3, -.0, ph + .05), (L + .1, .3, ph + .2), mat('#3a3240', .7, grain=.3), .04); boite((-.3, -12, ph + .05), (0, .3, ph + .2), mat('#3a3240', .7, grain=.3), .04)
    p = mat('#7a6c70', .8, grain=.35, ech=5, relief=.5); boite((-.2, -H - .22, -.1), (L + .22, -H, .3), p, .04); boite((L, -H - .2, -.1), (L + .22, .2, .3), p, .04)
    # Ce qui pend dans les couloirs.
    for x, f in ((5.95, 'marine'), (12.95, 'portrait-2'), (19.95, 'marine-2')):
        with pose(x, .02): cadre(.8, .55 if 'marine' in f else .9, f, 1.85); applique(2.5, 0)
    for y, f in ((4.95, 'portrait-3'), (10.95, 'marine')):
        with pose(.02, y, 90): cadre(.8, .55 if 'marine' in f else .9, f, 1.85)
def lanterne(x, y, e=9):
    with pose(x, y): tour([(.12, 0), (.12, .05), (.05, .09), (.04, .5), (.06, .56), (.1, .6), (.1, .62), (0, .62)], LAITON(), n=16); [cyl((math.cos(a) * .08, math.sin(a) * .08, .62), (math.cos(a) * .08, math.sin(a) * .08, .86), .009, LAITON()) for a in [i * PI / 2 for i in range(4)]]; tour([(.11, 0), (.09, .05), (.02, .1), (0, .15)], LAITON(), z=.86, n=12); flamme(0, 0, .63, 1.2); lampe((0, 0, 1.12), e, r=.1)
def couloirs():
    with pose(9.55, 4.95): pass
    for x0, y0, x1, y1 in ((.4, 4.25, 9.5, 5.75), (16.5, 4.25, 25.6, 5.75)): plan(x0, -y1, x1, -y0, .008, mat('#5c1a24', .95, grain=.3, ech=16, velours=.6)); [plan(x0, -y, x1, -y + .05, .011, mat('#c89a4a', .8)) for y in (y0 + .14, y1 - .09)]
    for x, y in ((6, 6.18), (18.82, 6.15), (12.95, .5), (19.95, .5), (5.95, .5), (6.2, 11.8), (18.6, 11.85), (.35, 10.6), (25.75, 11.8), (8.85, 15.75), (25.7, 4.2)): lanterne(x, y, 10)
    # Au milieu : trois marches, une table, une cloche de verre, et l'enveloppe.
    m = MARBRE('#d8cbb4', '#a8937a'); n = MARBRE('#4a3438', '#2e2024')
    for i, q in enumerate((0, .28, .56)): boite((10.12 + q, -8.88 + q, i * .13), (15.88 - q, -6.12 - q, (i + 1) * .13), n if i == 1 else m, .02)
    plan(10.8, -8.2, 15.2, -6.8, .394, image('tapis-long', .95)); z = .39
    with pose(13, 7.5, 0, z):
        tour([(.42, 0), (.4, .05), (.16, .12), (.12, .3), (.2, .42), (.14, .54), (.44, .6), (.46, .66)], NOYER(), n=30); boule((0, 0, .72), .28, tissu('#6a1424'), (1.1, .85, .22)); boite((-.2, -.13, .775), (.2, .13, .8), mat('#e9dcc0', .75, grain=.12), .006, (14, 0, 12)); boule((.0, -.01, .81), .04, mat('#a01020', .25, verni=.8), (1, 1, .5)); tour([(.38, .66), (.38, 1.02), (.34, 1.2), (.2, 1.34), (0, 1.39)], verre('#f4f8fa', .02), n=36); boule((0, 0, 1.42), .035, OR()); tour([(.4, .66), (.4, .69), (.37, .69)], OR(), n=36); lampe((0, -.25, 1.25), 5, '#ffe2b0', .05); lampe((0, -.2, 2.4), 40, '#ffe0b0', .3, 'SPOT', (0, 0, .6), angle=50)
    for x, y in ((11.35, 7.0), (14.65, 7.0), (11.35, 8.05), (14.65, 8.05)):
        with pose(x, y, 0, z): chandelier(0, 0, 1.25, 7)
    for x, y, k in ((10.45, 6.42, 1), (15.55, 6.42, 1)):
        with pose(x, y, 0, .13): tour([(.17, 0), (.15, .05), (.13, .5), (.17, .56)], n, n=20); corbeau(0, 0, .56)
def corbeau(x, y, z, m=None): m = m or mat('#201c2a', .4, .5); boule((x, y, z + .16), .1, m, (.8, 1.5, .85), rot=(28, 0, 0)); boule((x, y - .12, z + .3), .065, m); cyl((x, y - .17, z + .3), (x, y - .27, z + .28), .022, mat('#8a6a3a', .4, .6), .004); cyl((x, y + .08, z + .12), (x, y + .24, z + .02), .05, m, .03); [cyl((x + s * .03, y, z), (x + s * .03, y, z + .1), .009, m) for s in (-1, 1)]
def dehors():
    """Le parc : ce qu'on voit dans les coins."""
    g = mat('#23301f', .95, col2='#141d16', ech=1.2, relief=.9); plan(-34, -46, 60, 34, -.52, g); a = mat('#4c463f', .9, col2='#332e2a', ech=3, relief=.8)
    plan(11.2, -40, 14.8, -16.2, -.5, a); [boite((11.6 - .16 * i, -16.25 - .3 * i, -.5), (14.4 + .16 * i, -16.0, -.1 - .13 * i), mat('#7a6c70', .8, grain=.35, relief=.5), .03) for i in range(3)]
    with pose(13, 16.12):
        for s in (-1, 1): boite((s * .95 - .13, -.13, -.1), (s * .95 + .13, .13, 1.0), mat('#7a6c70', .8, grain=.35, relief=.5), .03); boule((s * .95, 0, 1.12), .15, mat('#7a6c70', .8, grain=.35))
    r = np.random.default_rng(4); ec = mat('#2a2226', .9, grain=.4, relief=.6); h = mat('#1f3a28', .9, col2='#12241a', ech=7, relief=1.)
    def arbre(x, y, k, s):
        q = np.random.default_rng(s)
        def br(p, d, l, ra, n):
            P = [p]
            for _ in range(3): d = (d + Vector(q.normal(0, .16, 3))).normalized(); P.append(P[-1] + d * l / 3)
            tube([tuple(v) for v in P], ra, ec, eff=[1, .85, .7, .5 if n else .15])
            if n:
                for i in (1, 2, 2, 3): br(P[i], (d + Vector((q.normal(0, .75), q.normal(0, .75), q.normal(.2, .35)))).normalized(), l * q.uniform(.5, .72), ra * .48, n - 1)
        br(Vector((x, -y, -.55)), Vector((0, 0, 1)), 2.2 * k, .16 * k, 3)
    for x, y, k, s in ((-2.6, 13.5, 1.25, 1), (3.5, 19.6, 1.35, 2), (28.6, 1.0, 1.2, 3), (30.2, 8.5, 1.3, 5), (24.8, 20.2, 1.25, 6), (-4.5, 5, 1.5, 8), (8, -3.4, 1.4, 9), (18, -4, 1.5, 11), (30.5, 15.5, 1.1, 12), (8.2, 22.6, 1.0, 14)): arbre(x, y, k, s)
    for x0, y0, x1, y1 in ((-.6, 17.4, 10.4, 18.1), (15.6, 17.4, 27.6, 18.1), (27.3, -.5, 28.0, 17.6)):
        boite((x0, -y1, -.5), (x1, -y0, .15), h, .12); [boule((r.uniform(x0, x1), -r.uniform(y0, y1), r.uniform(-.1, .18)), r.uniform(.22, .4), h, n=2, bosse=.12) for _ in range(int((x1 - x0) * (y1 - y0) * 3))]
    # Des tombes, une statue, une grille, deux lanternes : on ne vient pas ici par hasard.
    p = mat('#6d6a78', .85, grain=.4, relief=.6)
    for x, y, a in ((22.4, 21.2, 8), (23.5, 21.9, -5), (21.4, 22.2, 14), (24.6, 22.8, 3), (22.7, 23.3, -9)):
        with pose(x, y, a, -.52): boite((-.26, -.08, 0), (.26, .08, .6), p, .05); boule((0, 0, .6), .26, p, (1, .31, .9)); boite((-.4, -.9, 0), (.4, -.1, .06), p, .03)
    for s in (-1, 1):
        with pose(13 + s * 2.4, 21.4, 0, -.5): boite((-.3, -.3, 0), (.3, .3, 1.5), p, .04); boite((-.36, -.36, 1.5), (.36, .36, 1.6), p, .03); tour([(.14, 0), (.17, .3), (.05, .42), (0, .5)], mat('#ffcf90', .3, emis='#ffa84a', force=6), z=1.62, n=8); lampe((0, 0, 2.25), 26, '#ffa84a', .15)
        for i in range(9): x = 13 + s * (2.8 + i * .32); cyl((x, -21.4, -.5), (x, -21.4, 1.05), .022, FER()); cyl((x, -21.4, 1.05), (x, -21.4, 1.25), .035, FER(), 0.002)
        [cyl((13 + s * 2.6, -21.4, z), (13 + s * 5.6, -21.4, z), .022, FER()) for z in (-.2, .8)]
    with pose(29.2, 5.0, 0, -.5): boite((-.35, -.35, 0), (.35, .35, .7), p, .05); tour([(.26, 0), (.3, .1), (.17, .8), (.13, 1.05), (.17, 1.1), (.06, 1.2)], p, z=.7, n=16); boule((0, 0, 2.02), .15, p); [boule((s * .32, .12, 1.65), .34, p, (.5, .16, 1.15), rot=(0, s * 24, 0)) for s in (-1, 1)]
    with pose(17.4, 19.4, 0, -.5): tour([(1.15, 0), (1.18, .3), (1.05, .32), (1.0, .2), (0, .16)], p, n=40); tour([(0, 0), (1.0, 0)], mat('#1c3440', .03, verni=1.), z=.25, n=40); tour([(.18, .15), (.12, .5), (.14, .7), (.5, .85), (.45, .9), (0, .84)], p, n=24)
def tout():
    sol_et_murs(); couloirs(); dehors()
    for f, x, y, w, h in SALLES:
        with pose(x, y): f(w, h)
def lumieres(genre):
    """« nuit » : la lune et le ciel ; « bougies » : tout ce qui brûle."""
    ciel('#1a2648' if genre == 'nuit' else '#000000', .95 if genre == 'nuit' else 0)
    for o in bpy.data.objects:
        if o.type == 'LIGHT': n = o.name.startswith(('lune', 'soleil')); o.hide_render = n != (genre == 'nuit')
    for m in bpy.data.materials:
        for x in (m.node_tree.nodes if m.node_tree else []):
            if x.type == 'BSDF_PRINCIPLED' and x.inputs['Emission Strength'].default_value + x.get('f', 0) > 0:
                if 'f' not in x: x['f'] = x.inputs['Emission Strength'].default_value; c = x.inputs['Emission Color'].default_value; x['froid'] = c[2] > c[0]
                x.inputs['Emission Strength'].default_value = x['f'] if bool(x['froid']) == (genre == 'nuit') else 0
def lune(): l = lampe((-9, 9, 13), 1.5, '#a8c0ff', 1, 'SUN', (6, -6, 0), nom='soleil'); l.data.angle = .02; return l
def distances(f, w, h):
    """16 bits : la hauteur au-dessus du sol le long du regard ; sert à passer derrière les meubles."""
    s = bpy.context.scene; m = bpy.data.materials.new('z'); m.use_nodes = True; t = m.node_tree; t.nodes.remove(next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')); c = t.nodes.new('ShaderNodeCameraData'); q = t.nodes.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value = 50; q.inputs['From Max'].default_value = 90; q.clamp = True; t.links.new(c.outputs['View Z Depth'], q.inputs[0]); e = t.nodes.new('ShaderNodeEmission'); t.links.new(q.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
    v = s.view_settings; avant = (v.view_transform, v.look); v.look = 'None'; v.view_transform = 'Raw'; s.view_layers[0].material_override = m; s.cycles.use_denoising = False; a = s.render.filter_size; s.render.filter_size = .01; rend(f, w, h, 1, prof=16, mode='BW'); s.render.filter_size = a; s.cycles.use_denoising = True; s.view_layers[0].material_override = None; v.view_transform = avant[0]; v.look = avant[1]
if __name__ == '__main__':
    import time; t = time.time(); sortie, quoi = sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'petit'; s = vide()
    if quoi.startswith('piece'):
        i = int(quoi[5:]); sol_et_murs(); f, x, y, w, h = SALLES[i]
        with pose(x, y): f(w, h)
        oeil(11.5, x + w / 2, y + h / 2, .7); lune(); ciel('#1a2648', .4); print('modele', time.time() - t); rend(f'{sortie}/piece-{i}.png', 960, 540, 24); print('rendu', time.time() - t); sys.exit()
    tout(); lune(); oeil(); print('modele', time.time() - t, len(bpy.data.objects), flush=True)
    w, h, n = (1600, 900, 20) if quoi == 'petit' else (800, 450, 12) if quoi == 'mini' else (3072, 1728, 26)
    for g in (sys.argv[4].split(',') if len(sys.argv) > 4 else ('bougies', 'nuit', 'fond')):
        if g == 'fond': distances(f'{sortie}/{quoi}-fond.png', w, h)
        else: lumieres(g); rend(f'{sortie}/{quoi}-{g}.png', w, h, n)
        print(g, time.time() - t, flush=True)
