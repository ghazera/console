# python objets.py MOTIFS SORTIE armes|petites|portes|trappe|enveloppe|fond N : tout ce qui se tient en main, s'ouvre, ou sert de décor aux gros plans.
import sys, time; sys.path.insert(0, '.')
import outils as O; O.MOTIFS = sys.argv[1]
from pieces import *
sortie, quoi, reste = sys.argv[2], sys.argv[3], sys.argv[4:]; t0 = time.time(); os.makedirs(sortie, exist_ok=True)
def cordon():
    m = mat('#c89a3c', .5, .3, grain=.3, ech=30, relief=.6); r = mat('#8f2430', .8, velours=.8)
    P = [(math.cos(a) * (.3 - .012 * a), math.sin(a) * (.3 - .012 * a) * .9, .03 + .012 * a) for a in np.linspace(0, 4.6 * PI, 60)]; tube(P, .032, m)
    for (x, y, z), a in (((.3, 0, .03), -40), ((math.cos(4.6 * PI) * .13, math.sin(4.6 * PI) * .12, .2), 200)):
        with pose(x, -y, a, z): tube([(0, 0, 0), (.12, 0, .0), (.2, .02, -.0)], .03, m); boule((.24, .02, .0), .055, r); cyl((.27, .02, 0), (.46, .03, 0), .045, r, .07, 18); [cyl((.44, .03 + math.cos(b) * .05, math.sin(b) * .05), (.52, .03 + math.cos(b) * .062, math.sin(b) * .062), .009, m) for b in np.linspace(0, 2 * PI, 13)[:-1]]
def coupepapier(): a = mat('#d3d8e0', .16, 1.); o = OR(); V = [(-.02, .006, .0), (0, -.012, 0), (.02, .006, 0)]; maille([(-.035, 0, .1), (0, -.014, .1), (.035, 0, .1), (0, .014, .1), (-.028, 0, .5), (0, -.012, .5), (.028, 0, .5), (0, .012, .5), (0, 0, .72)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], a); tour([(.02, -.2), (.03, -.16), (.022, -.1), (.032, -.02), (.024, .05), (.04, .09), (.03, .11)], EBENE()); tube([(-.12, 0, .08), (-.06, 0, .11), (0, 0, .09), (.06, 0, .11), (.12, 0, .08)], .018, o); [boule((s * .13, 0, .078), .026, o) for s in (-1, 1)]; boule((0, 0, -.25), .055, o, (.9, 1.1, 1)); cyl((0, -.04, -.255), (0, -.15, -.29), .022, o, .004); [boule((s * .03, -.035, -.235), .012, mat('#b01a2a', .05, verni=1., emis='#a01020', force=.6)) for s in (-1, 1)]
def tisonnier(): f = FER(); cyl((0, 0, -.42), (0, 0, .5), .018, f); tour([(.0, 0), (.022, .02), (.008, .16), (0, .2)], f, z=.49); tube([(0, 0, .5), (.08, 0, .53), (.12, 0, .47), (.1, 0, .41)], .017, f, eff=[1, 1.1, 1, .3]); tour([(.02, 0), (.034, .03), (.026, .1), (.034, .16), (.02, .2)], LAITON(), z=-.58); boule((0, 0, -.62), .045, LAITON()); tube([(math.cos(a) * .022, math.sin(a) * .022, -.35 + a * .02) for a in np.linspace(0, 10 * PI, 60)], .006, LAITON())
def fbuste(): m = mat('#8a6234', .3, 1., grain=.35, ech=7, relief=.12); boite((-.17, -.15, -.36), (.17, .15, -.28), mat('#1f3a34', .2, verni=.6), .015); buste(0, 0, -.28, m, .95); boule((0, -.12, .235), .05, m, (.8, .7, .5)); [tube([(s * .01, -.105, .19), (s * .07, -.1, .17), (s * .1, -.07, .2)], .012, m, eff=[1.2, 1, .3]) for s in (-1, 1)]
def pistolet():
    w = NOYER(); a = mat('#8d929c', .25, 1., grain=.2, ech=9); o = OR(); cyl((-.02, 0, .1), (.5, 0, .1), .032, a, .028, 20); cyl((.49, 0, .1), (.52, 0, .1), .036, o, .036, 20); cyl((.515, 0, .1), (.522, 0, .1), .02, mat('#0a0808', .9), n=16); tube([(.36, 0, .055), (.1, 0, .055), (-.05, 0, .06), (-.16, 0, .0), (-.25, 0, -.16)], .038, w, eff=[.7, 1, 1.25, 1.2, 1.35]); boule((-.262, 0, -.185), .058, o, (1, .9, .8)); boite((-.09, -.045, .05), (.07, -.036, .12), a, .008); tube([(-.05, -.05, .11), (-.09, -.05, .17), (-.06, -.05, .2), (-.03, -.05, .185)], .012, a); boite((.01, -.055, .1), (.045, -.03, .16), a, .008); tube([(-.02, 0, .025), (-.01, 0, -.05), (-.08, 0, -.06), (-.11, 0, .01)], .009, o); tube([(-.05, 0, .02), (-.055, 0, -.02), (-.045, 0, -.035)], .008, a); [tube([(x, -.04, .075), (x + .04, -.043, .09), (x + .08, -.04, .07)], .005, o) for x in (.1, .2)]
def fiole(): v = mat('#1f7a4a', .06, verni=1., emis='#0f5a30', force=.5, alpha=.92); tour([(.12, -.3), (.17, -.27), (.18, -.1), (.13, .04), (.05, .12), (.045, .24), (.07, .25), (.07, .29), (.04, .3)], v, n=36, sub=1); tour([(.04, 0), (.035, .06), (0, .06)], mat('#6a4a2a', .8), z=.28, n=16); boule((0, 0, .4), .062, mat('#e6dcc4', .5), (.95, 1.05, 1)); boite((-.036, -.05, .33), (.036, -.01, .37), mat('#e6dcc4', .5), .012); [boule((s * .024, -.055, .405), .017, mat('#120a0a', .9)) for s in (-1, 1)]; n = 14; e = [(math.sin(a) * .186, -math.cos(a) * .186, z) for z in (-.22, -.06) for a in np.linspace(-.75, .75, n)]; maille(e, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mat('#e9dcb8', .8, grain=.2, ech=12), lisse=True); [tube([(math.sin(a) * .19, -math.cos(a) * .19, z) for a in np.linspace(-.5, .5, 8)], .005, mat('#3a1a14', .8)) for z in (-.12, -.15, -.18)]; tube([(math.cos(a) * .05, math.sin(a) * .05, .16) for a in np.linspace(0, 2 * PI, 12)][:-1], .012, mat('#8a2430', .7), ferme=True)
ARMES = [('cordon', cordon, (0, 0, 0)), ('coupepapier', coupepapier, (0, 38, 0)), ('tisonnier', tisonnier, (0, 40, 0)), ('buste', fbuste, (0, 0, 0)), ('pistolet', pistolet, (0, -14, 0)), ('fiole', fiole, (0, 0, 0))]
def tourne(objs, m): 
    for o, b in objs: o.matrix_world = m @ b
def studio(): s = vide(); ciel('#5a6488', .5); lampe((1.4, -2.2, 2.2), 120, '#ffd8a8', .4, nom='x'); lampe((-1.8, 1.4, 2.0), 130, '#7fa4ff', .25, nom='x'); lampe((1.6, 1.2, 1.4), 60, '#ff9a50', .25, nom='x'); lampe((-1.8, -1.8, .6), 34, '#ff9a60', .7, nom='x'); return s
if quoi == 'armes':
    for n, f, (a, b, c) in ARMES:
        studio(); f(); objs = [(o, o.matrix_world.copy()) for o in bpy.data.objects if o.type in ('MESH', 'CURVE')]; q = bpy.data.cameras.new('c'); q.lens = 85; o = bpy.data.objects.new('c', q); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; d = 3.0 if n != 'tisonnier' else 3.9; e = .95 if n == 'cordon' else .3; o.location = (0, -d * math.cos(e), d * math.sin(e)); o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler(); q.shift_y = .02 if n != 'cordon' else .0; base = Matrix.Rotation(math.radians(b), 4, 'Y')
        for i in range(12): tourne(objs, Matrix.Rotation(math.radians(20 * math.sin(2 * PI * i / 12) + (24 if n == 'pistolet' else 0)), 4, 'Z') @ base @ (Matrix.Translation((-.12, 0, 0)) if n == 'pistolet' else Matrix())); rend(f'{sortie}/arme-{n}-{i:02d}.png', 320, 320, 24, True)
        print(n, time.time() - t0, flush=True)
if quoi == 'petites':
    for n, f, _ in ARMES:
        scene_ = vide(); ciel('#5a6488', .55); lampe((2.2, -2.4, 3.4), 190, '#ffd2a0', .5, nom='x'); lampe((-2.6, 1.8, 3.2), 150, '#8fb0ff', .5, nom='x'); lampe((-2.4, -2.6, 1.8), 45, '#ffb070', .8, nom='x'); b = tissu('#6a1424')
        tour([(.26, 0), (.26, .05), (.2, .07), (.17, .3), (.2, .33), (.24, .34), (.24, .37)], ACAJOU(), n=26); boule((0, 0, .39), .22, b, (1, 1, .22))
        with pose(0, 0, 45, .43 + (.0 if n == 'cordon' else .28 if n in ('buste', 'fiole') else .08), .72 if n != 'tisonnier' else .62):
            k = set(bpy.data.objects); f(); L_ = [o for o in set(bpy.data.objects) - k]
            if n in ('coupepapier', 'tisonnier'):
                M = ICI[-1] @ Matrix.Rotation(math.radians(82), 4, 'Y') @ ICI[-1].inverted(); [setattr(o, 'matrix_world', M @ o.matrix_world) for o in L_]
        oeil(128 / 90, 0, 0, .4, 20); rend(f'{sortie}/petite-{n}.png', 128, 128, 32, True); print(n, time.time() - t0, flush=True)
if quoi == 'portes':
    for v in (0, 1):
        for i in range(7):
            vide(); ciel('#5a6488', .55); lampe((2.2, -2.4, 3.4), 190, '#ffd2a0', .5, nom='x'); lampe((-2.6, 1.8, 3.2), 150, '#8fb0ff', .5, nom='x'); lampe((-2.4, -2.6, 1.8), 45, '#ffb070', .8, nom='x'); b = ACAJOU()
            with pose(0, 0, 90 if v else 0):
                with pose(-.41, 0, 100 * (i / 6) * (1 if v else 1)):
                    boite((0, -.03, .02), (.82, .03, 1.6), b, .012); [boite((x0, s * .042 - .008, z0), (x0 + .28, s * .042 + .008, z1), b, .02) for s in (-1, 1) for x0 in (.09, .45) for z0, z1 in ((.14, .7), (.82, 1.48))]; [boule((.74, s * .06, .78), .032, OR()) for s in (-1, 1)]; [boite((.7, s * .036 - .006, .68), (.78, s * .036 + .006, .9), LAITON(), .008) for s in (-1, 1)]
            oeil(240 / 90, 0, 0, .8, 20); rend(f'{sortie}/porte-{v}-{i}.png', 240, 240, 16, True)
    print('portes', time.time() - t0)
if quoi == 'trappe':
    for i in range(7):
        vide(); ciel('#5a6488', .4); lampe((2.2, -2.4, 3.4), 190, '#ffd2a0', .5, nom='x'); lampe((-2.6, 1.8, 3.2), 120, '#8fb0ff', .5, nom='x'); u = i / 6; f = FER(); b = CHENE()
        boite((-.44, -.44, .0), (.44, .44, .012), mat('#050304', 1.), 0); [boite((-.4, .36 - .16 * k, .012), (.4, .4 - .16 * k, .014 ), mat(['#5a4a40', '#3a2e28', '#241c18', '#140f0d', '#0a0706'][k], .9), 0) for k in range(5)]; [boite(a, c, f, .01) for a, c in (((-.48, -.48, 0), (.48, -.42, .04)), ((-.48, .42, 0), (.48, .48, .04)), ((-.48, -.48, 0), (-.42, .48, .04)), ((.42, -.48, 0), (.48, .48, .04)))]
        with pose(0, -.42):
            ICI[-1] = ICI[-1] @ Matrix.Translation((0, 0, .03)) @ Matrix.Rotation(math.radians(-108 * u), 4, 'X')
            [boite((-.42 + .21 * k, -.84, 0), (-.215 + .21 * k, 0, .05), b, .01) for k in range(4)]; [boite((-.42, y - .04, .045), (.42, y + .04, .065), f, .01) for y in (-.7, -.14)]; tube([(-.08, -.74, .07), (-.07, -.8, .09), (.07, -.8, .09), (.08, -.74, .07)], .014, f)
        i and lampe((0, .2, .1), 6 * u, '#ff9a40', .1, nom='x'); oeil(200 / 90, 0, 0, .3, 20); rend(f'{sortie}/trappe-{i}.png', 200, 200, 16, True)
    print('trappe', time.time() - t0)
if quoi == 'fond':
    # Le décor des gros plans : la pièce vue à hauteur d'œil, un peu floue. Deux murs du fond, hauts pour l'occasion.
    for i in map(int, reste):
        vide(); f, _, _, w, h = SALLES[i]; nom, uv = SOLS[i]; b = NOYER(); dalle(-1.5, -h - 3, w + 3, 0, -.1, .1, image(nom, .3, verni=.45, relief=.08), uv); H_ = 3.6; m = image(MURS[i], .75)
        if f is not serre:
            boite((-.2, 0, 0), (w + 3, .16, H_), m, 0, uv=1.); boite((-.16, -h - 3, 0), (0, .16, H_), m, 0, uv=1.)
            for z0, z1, e in ((0, .22, .035), (.95, 1.03, .03), (H_ - .12, H_, .08)): boite((-.16, -e, z0), (w + 3, .16, z1), b, .012); boite((-.16, -h - 3, z0), (e, .16, z1), b, .012)
        else: [plan(-20, 3, 20, 30, -.5, mat('#182a20', .9)), boule((-7, 14, 9), 1.1, mat('#e8e6d8', .8, emis='#e8ecff', force=3))]
        f(w, h); ciel('#1a2648', .6); l = lampe((-9, 9, 13), 1.2, '#a8c0ff', 1, 'SUN', (6, -6, 0), nom='soleil')
        c = bpy.data.cameras.new('c'); c.lens = 27; o = bpy.data.objects.new('c', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; o.location = (w * .5 + 1.35, -h - .95, 1.5); o.rotation_euler = (Vector((w * .42, -1.0, 1.12)) - o.location).to_track_quat('-Z', 'Y').to_euler(); c.dof.use_dof = True; c.dof.aperture_fstop = 1.6; c.dof.focus_distance = 2.2; rend(f'{sortie}/fond-{i}.png', 1280, 720, 26); print('fond', i, time.time() - t0, flush=True)
