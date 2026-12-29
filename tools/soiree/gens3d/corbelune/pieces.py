# Les neuf pièces de Corbelune, meublées. Origine : le coin du fond, à gauche ; x vers la droite du plan, y vers le bas.
from meubles import *
def fourneau():
    f = mat('#23232a', .35, .6, grain=.2); boite((-.6, -.55, .08), (.6, 0, .84), f, .025); boite((-.65, -.6, .84), (.65, 0, .9), f, .015); [boite((x, -.57, .16), (x + w, -.55, .68), f, .02) for x, w in ((-.55, .5), (.02, .52))]; boite((-.46, -.575, .3), (-.14, -.565, .5), mat('#ff8a2a', emis='#ff6a1a', force=9), .01); lampe((-.3, -.85, .42), 7, '#ff7a2c', .08); [cyl((x, -.58, .62), (x + .3, -.58, .62), .012, LAITON()) for x in (-.45, .13)]
    [cyl((x, -.3, .9), (x, -.3, .915), .14, mat('#15151a', .5), n=20) for x in (-.33, .33)]; tour([(.12, 0), (.15, .03), (.15, .2), (.16, .21), (0, .24)], CUIVRE(), -.33, -.3, .915, 20); tour([(.1, 0), (.11, .13), (.115, .14)], CUIVRE(), .33, -.3, .915, 18); cyl((.33, -.42, 1.02), (.33, -.72, 1.05), .014, NOYER())
    V = [(-.6, -.6, 1.55), (.6, -.6, 1.55), (.6, 0, 1.55), (-.6, 0, 1.55), (-.24, -.3, 2.15), (.24, -.3, 2.15), (.24, 0, 2.15), (-.24, 0, 2.15)]; maille(V, [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)], CUIVRE(), bev=.02); boite((-.24, -.3, 2.1), (.24, 0, 3), CUIVRE(), .02)
def cuisine(L=5, P=4):
    with pose(3.55, .02): fourneau()
    with pose(1.55, .02): fenetre(1.0, 1.35, 1.25, '#b8483a')
    with pose(1.45, .02):
        buffet(1.9, .88, CHENE()); boite((-.55, -.42, .84), (.15, -.06, .9), MARBRE(), .02); boite((-.45, -.36, .885), (.05, -.12, .905), mat('#8a9aa4', .1, .8), .01); tube([(-.2, -.05, .88), (-.2, -.05, 1.12), (-.2, -.16, 1.14), (-.2, -.2, 1.06)], .016, LAITON()); porcelaine(.45, -.2, .88, .8); [bouteille(.62 + i * .1, -.18, .88, c, .26) for i, c in enumerate(('#1f3a26', '#6a3a1a', '#d8c490'))]
    with pose(.02, 2.1, 90):
        boite((-.9, -.3, 0), (.9, 0, .06), CHENE(), .01); [boite((-.9, -.3, z), (.9, 0, z + .04), CHENE(), .01) for z in (.5, .95, 1.4, 1.85)]; [boite((x - .03, -.3, 0), (x + .03, 0, 2.05), CHENE(), .01) for x in (-.88, 0, .88)]
        for i in range(24): x, z = -.78 + (i % 8) * .22, (.54, .99, 1.44)[i // 8]; c = ['#c84a3a', '#d8b04a', '#5a7a3a', '#e9e0cc', '#8a5a8a'][int(R.integers(5))]; tour([(.06, 0), (.07, .03), (.07, .17), (.05, .2), (.055, .24), (0, .24)], mat(c, .2, verni=.5), x, -.15, z, 14); tour([(.056, 0), (.056, .03), (0, .03)], CHENE(), x, -.15, z + .24, 12)
        [tour([(.08, 0), (.13, .1), (.11, .2), (.12, .22)], CUIVRE(), x, -.15, 1.89, 16) for x in (-.6, -.2, .25, .62)]; [boule((-.7 + i * .16, -.16, .12), .075, mat(['#c8702a', '#8a2a4a', '#d8c070'][i % 3], .6)) for i in range(9)]
    plan(1.1, -3.1, 3.5, -1.65, .012, image('tapis-brun', .95))
    with pose(2.3, 2.35):
        table(1.7, .8, .8, CHENE()); boite((-.7, -.28, .8), (-.15, .12, .83), NOYER(), .01); [boule((-.55 + i * .13, -.08 + .05 * (i % 2), .87), .055, mat('#c8402a', .3)) for i in range(4)]; boite((-.3, -.2, .83), (-.12, -.17, .835), ARGENT(), 0); boule((.2, .05, .9), .16, mat('#d9a45c', .8, grain=.4, ech=9), (1.3, .8, .7)); tour([(.1, 0), (.17, .06), (.18, .12)], mat('#e9e0cc', .2, verni=.5), .55, -.05, .8, 20); [boule((.5 + .07 * (i % 3), -.1 + .06 * (i // 2), .94), .05, mat(['#d8a02a', '#7a9a3a', '#c84a3a'][i % 3], .35)) for i in range(6)]; bougie(.0, .22, .8, .2, 5); bouteille(.76, .2, .8, '#6a1a24', .32)
    with pose(4.55, 3.4): tour([(.2, 0), (.26, .2), (.26, .4), (.2, .58), (.18, .6), (0, .6)], CHENE(), n=18); [tour([(.232 + .03 * q, 0), (.232 + .03 * q, .04)], FER(), z=z, n=18) for z, q in ((.08, .3), (.45, .3))]
    [cyl((x, -.35, 2.15 - .1 * (i % 2)), (x, -.3, 2.15 - .1 * (i % 2)), .1 + .03 * (i % 3), CUIVRE(), n=20) for i, x in enumerate((2.45, 2.75))]
    lampe((2.4, -2.1, 2.5), 34, '#ffb066', .35)
def manger(L=5, P=4):
    with pose(1.15, .02): fenetre(.95, 1.75, .8, '#1f5a4a')
    with pose(2.75, .02): cheminee(1.35, 'portrait-0', 14)
    with pose(4.2, .02): fenetre(.95, 1.75, .8, '#1f5a4a')
    with pose(.02, 2.1, 90): buffet(1.7, .95, ACAJOU()); porcelaine(-.55, -.2, .95, 1.1); chandelier_table(.0, -.2, .95); [assiette(.4, -.2, .95 + .018 * i, .12) for i in range(5)]; tour([(.09, 0), (.14, .05), (.13, .1), (0, .13)], ARGENT(), .7, -.2, .95, 20)
    plan(.75, -3.6, 4.55, -1.15, .012, image('tapis-vert', .95))
    with pose(2.65, 2.35):
        table(2.3, .95, .74, NOYER(), '#efe6d3'); boite((-1.18, -.17, .752), (1.18, .17, .757), tissu('#8f2430'), .002)
        for i in range(3):
            for s in (-1, 1): x = -.72 + i * .72; assiette(x, s * .33, .755, .11); assiette(x, s * .33, .77, .075); verrep(x + .17, s * .24, .755); boite((x - .16, s * .33 - .07, .756), (x - .15, s * .33 + .07, .76), ARGENT(), 0)
        chandelier_table(-.38, 0, .757); chandelier_table(.42, 0, .757); boule((0, 0, .84), .13, mat('#c07a3a', .35, grain=.3, verni=.5), (1.25, .8, .75)); tour([(.2, 0), (.24, .01), (.23, .02)], ARGENT(), 0, 0, .752, 24, ec=(1.1, .8, 1))
    for i in range(3):
        for s in (-1, 1):
            with pose(1.93 + i * .72, 2.35 - s * .68, 0 if s > 0 else 180): chaise('#2f5a4a')
    with pose(.45, .5): plante('palme', .95, pc='#3a5a7a')
    with pose(4.55, 3.5): gueridon(.24, .7); porcelaine(0, 0, .7, 1.2, '#e9e2d2', '#8a3a3a')
    lampe((2.65, -2.3, 2.6), 36, '#ffb872', .35)
def chandelier_table(x, y, z):
    m = OR(); tour([(.08, 0), (.07, .02), (.018, .05), (.03, .12), (.014, .2), (.02, .3)], m, x, y, z, 14); [tube([(x, y, z + .2), (x + s * .07, y, z + .17), (x + s * .12, y, z + .22), (x + s * .12, y, z + .27)], .009, m) or bougie(x + s * .12, y, z + .27, .09, 0) for s in (-1, 1)]; bougie(x, y, z + .3, .1, 0); lampe((x, y, z + .62), 5.5, r=.09)
def globe(k=1.): m = ACAJOU(); [tube([(math.cos(a) * .22 * k, math.sin(a) * .22 * k, 0), (math.cos(a) * .14 * k, math.sin(a) * .14 * k, .25 * k), (math.cos(a) * .27 * k, math.sin(a) * .27 * k, .55 * k)], .02 * k, m) for a in (0.4, 2.5, 4.6)]; tour([(.27 * k, 0), (.32 * k, 0), (.32 * k, .03), (.27 * k, .03)], m, z=.56 * k, n=28); boule((0, 0, .6 * k), .25 * k, mat('#5a8a9a', .3, col2='#d0a85a', ech=2.6, verni=.5)); cyl((0, 0, .3 * k), (.0, 0, .9 * k), .008, OR())
def bibliotheque(L=5, P=4):
    for x in (.95, 2.55, 4.15):
        with pose(x, .02): biblio(1.5, 2.45, .28)
    with pose(.1, 3.05, 90): biblio(1.5, 1.15, .28, 3); pile(4, -.4, -.14, 1.23); buste(.35, -.14, 1.23, None, .75)
    with pose(3.35, .42, 0): m = CHENE(); [tube([(s * .17, -.42, 0), (s * .17, .06, 2.2)], .02, m) for s in (-1, 1)]; [cyl((-.17, -.42 + .48 * i / 8, 2.2 * i / 8), (.17, -.42 + .48 * i / 8, 2.2 * i / 8), .014, m) for i in range(1, 8)]
    plan(1.0, -3.65, 4.4, -1.25, .012, image('tapis-rouge', .95))
    with pose(2.7, 2.2, 0): bureau_()
    with pose(2.7, 1.55, 180): chaise('#5a2a1a', h=1.1)
    with pose(4.35, 1.5, -62): fauteuil('#8a3a24', True)
    with pose(4.5, 2.6): globe(.95)
    with pose(1.1, 3.35, 150): fauteuil('#2f5a45', True)
    pile(5, 1.55, -3.62, 0); pile(3, 4.6, -3.55, 0); lampe((2.6, -2.1, 2.6), 34, '#ffb066', .35)
def bureau_(l=1.5):
    m = ACAJOU(); boite((-l / 2, -.36, .7), (l / 2, .36, .76), m, .02); boite((-l / 2 + .08, -.28, .758), (l / 2 - .08, .28, .764), mat('#24503c', .5), .002); [boite((s * (l / 2 - .22) - .18, -.32, 0), (s * (l / 2 - .22) + .18, .32, .7), m, .015) for s in (-1, 1)]; [boite((s * (l / 2 - .22) - .15, -.335, .08 + i * .2), (s * (l / 2 - .22) + .15, -.32, .25 + i * .2), m, .008) for s in (-1, 1) for i in range(3)]; [boule((s * (l / 2 - .22), -.345, .165 + i * .2), .016, OR()) for s in (-1, 1) for i in range(3)]
    tour([(.08, 0), (.07, .02), (.014, .04), (.014, .28)], LAITON(), -.5, .1, .764, 16); boite((-.66, .03, 1.03), (-.34, .17, 1.12), mat('#1f7a4a', .2, emis='#2fae6a', force=1.6), .05); lampe((-.5, .1, .98), 4, '#ffe0a0', .05); [boite((x - .1, y - .07, .764), (x + .1, y + .07, .768), mat('#efe4c8', .8), 0, (0, 0, a)) for x, y, a in ((0, -.05, 8), (.12, .05, -14), (-.12, .1, 20))]; pile(3, .52, .12, .764); tour([(.03, 0), (.035, .03), (.02, .05)], mat('#16202e', .1, verni=.8), .25, .2, .764, 12); tube([(.25, .2, .8), (.3, .16, .92), (.36, .1, 1.0)], .006, mat('#e6dccb', .6), eff=[.5, 1.5, .3]); bougie(.36, -.2, .764, .12, 2)
def telescope():
    m = LAITON(); [tube([(0, 0, .95), (math.cos(a) * .5, math.sin(a) * .5, 0)], .035, ACAJOU()) for a in (.5, 2.6, 4.7)]; tour([(.1, 0), (.12, .05), (.05, .1), (.06, .18)], m, z=.92, n=18); d = Vector((-.55, .55, .75)).normalized(); c = Vector((0, 0, 1.2)); q = lambda t: tuple(c + d * t); cyl(q(-.55), q(.1), .1, m, n=24); cyl(q(.1), q(.62), .13, m, n=24); cyl(q(.6), q(.68), .155, m, n=24); cyl(q(.68), q(.69), .13, mat('#a8c8f0', .05, emis='#88b0ff', force=.8), n=24); cyl(q(-.78), q(-.55), .055, EBENE(), n=18); cyl(q(-.82), q(-.78), .075, m, n=18); cyl(tuple(c + d * -.3 + Vector((0, 0, .16))), tuple(c + d * .2 + Vector((0, 0, .16))), .03, m)
def armillaire(k=1.):
    m = OR(); tour([(.22, 0), (.2, .05), (.05, .1), (.035, .3), (.06, .42), (.03, .5)], ACAJOU(), n=20, ec=(k, k, k)); c = .86 * k
    for a, b, r in ((0, 0, .36), (90, 0, .36), (60, 30, .34), (23, -40, .32), (90, 70, .35)): tore(r * k, .013 * k, m, a, b, c)
    boule((0, 0, c), .08 * k, mat('#ffce5a', .3, .6, emis='#ffb03a', force=1.2)); [boule((math.cos(a) * r, math.sin(a) * r, c + math.sin(a * 2) * .06), q, mat(h, .3)) for a, r, q, h in ((.6, .2 * k, .03, '#c85a3a'), (2.4, .26 * k, .035, '#4a7ac0'), (4.4, .23 * k, .025, '#d8c8a0'))]
def observatoire(L=5, P=4):
    with pose(1.3, .02): fenetre(1.5, 1.95, .7, '#24375c', 4)
    with pose(3.6, .02): fenetre(1.5, 1.95, .7, '#24375c', 4)
    V, F = [], []; n = 40; c = (2.5, -2.15)
    maille([(c[0] + math.cos(2 * PI * i / n) * 1.5, c[1] + math.sin(2 * PI * i / n) * 1.5, .014) for i in range(n)], [tuple(range(n))], image('tapis-etoiles', .9), [(.5 + .5 * math.cos(2 * PI * i / n), .5 + .5 * math.sin(2 * PI * i / n)) for i in range(n)])
    with pose(2.45, 1.75): telescope()
    with pose(.5, 2.3): armillaire(1.05)
    with pose(.1, 3.1, 90): buffet(1.1, .85, ACAJOU()); pile(4, -.3, -.2, .85); chandelier_table(.2, -.2, .85)
    with pose(.75, .85, 40): chevalet()
    with pose(4.3, 1.1, -30): table(1.0, .6, .74); boite((-.4, -.24, .74), (.35, .22, .745), image('carte-ciel', .9), 0); bougie(.38, .12, .74, .16, 4); [cyl((-.42 + .06 * i, .2, .76), (-.1 + .1 * i, .24, .76), .022, mat('#e6d3a4', .8)) for i in range(3)]
    with pose(4.45, 2.9, -70): fauteuil('#34507a', True)
    with pose(4.5, 3.6): pile(4)
    lampe((2.6, -2.1, 2.6), 26, '#ffc088', .35); lampe((2.4, -.6, 2.2), 24, '#7fa4ff', .5, nom='lune')
def cerf(z=1.75):
    p = mat('#6a4426', .85, grain=.4, ech=12); m = NOYER(); tour([(.0, 0), (.2, 0), (.2, .03), (0, .04)], m, 0, 0, 0, 20, ec=(1, 1.3, 1), rot=None).matrix_world = ICI[-1] @ Matrix.Translation((0, 0, z)) @ Matrix.Rotation(PI / 2, 4, 'X'); cyl((0, -.02, z - .02), (0, -.26, z + .1), .11, p, .085); boule((0, -.33, z + .13), .105, p, (.9, 1.35, .9), rot=(-25, 0, 0)); boule((0, -.47, z + .05), .06, mat('#3a2416', .6), (1, 1.1, .8)); [boule((s * .075, -.36, z + .17), .018, mat('#0a0606', .1)) for s in (-1, 1)]
    for s in (-1, 1): tube([(s * .05, -.28, z + .2), (s * .2, -.24, z + .38), (s * .24, -.2, z + .6), (s * .14, -.18, z + .78)], .018, mat('#c9b088', .6), eff=[1.4, 1.2, 1, .4]); [tube([(s * a, -.23, z + b), (s * (a + .02), -.36, z + b + .16)], .012, mat('#c9b088', .6), eff=[1.2, .4]) for a, b in ((.2, .4), (.235, .56))]; boule((s * .13, -.27, z + .17), .05, p, (1.4, .4, .7))
def ours(k=1.):
    p = mat('#4a2e1c', .95, col2='#2e1a10', ech=16, relief=.8, velours=.5); n = mat('#140c0a', .2); boite((-.36, -.34, 0), (.36, .3, .12), EBENE(), .03)
    with pose(0, 0, 0, .12, k):
        [boule((s * .15, -.02, .2), .15, p, (.85, 1, 1.5)) or boule((s * .16, -.12, .05), .1, p, (1, 1.5, .55)) for s in (-1, 1)]; boule((0, 0, .72), .3, p, (1, .85, 1.45)); boule((0, .02, 1.12), .24, p, (1.15, .85, .9)); boule((0, -.06, 1.46), .18, p); boule((0, -.22, 1.41), .085, mat('#7a5636', .9), (1, 1.2, .8)); boule((0, -.32, 1.44), .03, n)
        [boule((s * .13, .0, 1.61), .055, p) or boule((s * .07, -.2, 1.5), .018, n) or tube([(s * .24, -.02, 1.18), (s * .42, -.14, 1.22), (s * .46, -.3, 1.42)], .085, p, eff=[1.2, 1, .9]) or boule((s * .46, -.32, 1.47), .09, p) for s in (-1, 1)]; [cyl((s * .46 + d, -.38, 1.5), (s * .46 + d, -.44, 1.55), .012, n, .002) for s in (-1, 1) for d in (-.05, 0, .05)]; tour([(.14, 0), (.13, .015), (.08, .02), (.075, .13), (0, .14)], mat('#7a1f2a', .5), 0, .02, 1.62, 16)
def psyche(): m = OR(); boite((-.46, -.1, .16), (.46, -.03, 2.05), m, .04); boite((-.38, -.11, .24), (.38, -.1, 1.97), mat('#cfd8de', .03, 1.), .002); boule((0, -.07, 2.1), .12, m, (1.7, .4, .9)); [boite((s * .5 - .035, -.2, 0), (s * .5 + .035, .12, .07), m, .02) or cyl((s * .5, -.05, 0), (s * .5, -.05, 1.5), .028, m) for s in (-1, 1)]
def chevalet(): m = CHENE(); [tube([(s * .05, 0, 1.5), (s * .3, -.12, 0)], .018, m) for s in (-1, 1)]; tube([(0, .02, 1.5), (0, .4, 0)], .018, m); boite((-.32, -.13, .55), (.32, -.03, .59), m, .01); boite((-.36, -.09, .59), (.36, -.06, 1.12), OR(), .01, (-9, 0, 0)); o = maille([(-.33, 0, -.24), (.33, 0, -.24), (.33, 0, .24), (-.33, 0, .24)], [(0, 1, 2, 3)], image('carte-ciel', .8), [(0, 0), (1, 0), (1, 1), (0, 1)]); o.matrix_world = ICI[-1] @ Matrix.Translation((0, -.1, .855)) @ Matrix.Rotation(math.radians(-9), 4, 'X')
def fumoir(L=6, P=4):
    with pose(.02, 1.9, 90): cheminee(1.5, 'portrait-1', 18, MARBRE('#6a3a34', '#3a1e1c')); 
    with pose(.02, .55, 90): fenetre(.62, 1.75, .8, '#8a5a24', 2)
    with pose(.02, 3.25, 90): fenetre(.62, 1.75, .8, '#8a5a24', 2)
    with pose(1.05, .5, 20): ours()
    with pose(2.75, .1): buffet(1.3, .9, EBENE()); [bouteille(-.45 + i * .13, -.2, .9, c, .3) for i, c in enumerate(('#6a3a1a', '#1f3a26', '#a8642a', '#3a1a24', '#d8b060'))]; [verrep(.3 + .1 * i, -.2 + .04 * (i % 2), .9, False) for i in range(3)]
    with pose(4.35, .1): biblio(1.1, 1.25, .28, 3); pile(4, -.3, -.14, 1.33); porcelaine(.25, -.14, 1.33, .8)
    plan(1.05, -3.45, 4.95, -.95, .012, image('tapis-brun', .95))
    with pose(3.0, 1.25, 0): canape(1.9, '#7a3420')
    with pose(1.55, 2.9, 128): fauteuil('#6a2a1c', True)
    with pose(4.35, 2.75, -125): fauteuil('#6a2a1c', True)
    with pose(2.95, 2.3):
        gueridon(.42, .5, ACAJOU())
        for i in range(8):
            for j in range(8): boite((-.24 + i * .06, -.24 + j * .06, .5), (-.18 + i * .06, -.18 + j * .06, .52), mat('#e6d3a4' if (i + j) % 2 else '#4a2416', .3), 0)
        [tour([(.02, 0), (.012, .02), (.014, .04), (0, .065)], mat('#f0e6cc' if k % 2 else '#2a1410', .3), -.21 + .06 * int(R.integers(8)), -.21 + .06 * int(R.integers(8)), .52, 9) for k in range(13)]
    with pose(5.45, .55): boite((-.35, -.35, .0), (.35, .35, .7), NOYER(), .03); tour([(.14, 0), (.12, .03), (.03, .06), (.03, .1)], EBENE(), z=.7); tour([(.02, 0), (.05, .1), (.1, .3), (.26, .5), (.27, .5), (.09, .28)], LAITON(), 0, .05, .82, 22, rot=(24, 0)); boite((-.2, -.2, .7), (.2, .2, .74), EBENE(), .01); cyl((0, 0, .745), (0, 0, .755), .16, mat('#121014', .2), n=26)
    with pose(5.4, 3.45): chandelier(0, 0, 1.3, 8)
    with pose(.95, 3.5): plante('large', .9, pc='#2a3a5a')
    lampe((3.0, -2.2, 2.6), 34, '#ffa65c', .35)
def piano():
    m = mat('#141016', .12, verni=.8); P = [(-.7, -.5), (.7, -.5), (.7, .1), (.35, .5), (.25, 1.05), (-.05, 1.35), (-.5, 1.3), (-.7, .9)]; V = [(x, y, z) for z in (.56, .82) for x, y in P]; k = len(P); maille(V, [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m, bev=.02); boite((-.7, -.78, .56), (.7, -.48, .66), m, .015); boite((-.62, -.76, .66), (.62, -.56, .685), mat('#f4efe2', .2), .004)
    [boite((-.6 + i * .06, -.69, .685), (-.572 + i * .06, -.56, .7), mat('#121014', .2), 0) for i in range(20) if i % 7 not in (2, 6)]; [tour([(.05, 0), (.03, .05), (.045, .3), (.06, .56)], m, x, y, 0, 12) for x, y in ((-.6, -.4), (.6, -.4), (-.2, 1.1))]
    W = [(x + .72, y) for x, y in P]; o = maille([(x, y, z) for z in (0, .03) for x, y in W], [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m, bev=.01); o.matrix_world = ICI[-1] @ Matrix.Translation((-.72, 0, .84)) @ Matrix.Rotation(math.radians(-42), 4, 'Y'); cyl((.5, .2, .82), (.18, .2, 1.4), .012, m); boite((-.3, -.5, .82), (.3, -.47, 1.05), m, .01, (-14, 0, 0)); boite((-.2, -.53, .85), (.2, -.51, 1.05), mat('#efe4c8', .8), 0, (-14, 0, 0)); bougie(-.55, -.3, .82, .16, 4)
def harpe():
    m = OR(); boite((-.2, -.16, 0), (.2, .16, .08), m, .03); tube([(.16, 0, .06), (.2, 0, .8), (.2, 0, 1.6)], .035, m); tube([(-.14, 0, .06), (-.3, 0, .7), (-.42, 0, 1.18)], .06, ACAJOU(), eff=[1.6, 1.1, .7]); tube([(-.42, 0, 1.18), (-.2, 0, 1.46), (0, 0, 1.36), (.2, 0, 1.62)], .032, m); [cyl((-.17 - .025 * i, 0, .2 + .095 * i), (.12 - .055 * i, 0, 1.44 - .02 * i), .003, mat('#f0dca0', .3, .6)) for i in range(9)]
def bal(L=7, P=5):
    with pose(4.2, .12): psyche()
    with pose(6.0, .12): psyche()
    for x in (.32, 1.86, 3.14, 5.1, 6.7):
        with pose(x, .3): colonne(2.3, .11)
    with pose(.3, 4.0, 90): colonne(2.3, .11)
    with pose(.12, 3.4, 90): canape(1.0, '#8f2430')
    with pose(5.45, 1.85, -12): piano()
    with pose(5.2, 2.85, 0): gueridon(.2, .46, EBENE()); boule((0, 0, .49), .2, tissu('#8f2430'), (1, 1, .3))
    with pose(1.15, 1.2, 20): harpe()
    n = 48; [maille([(3.2 + math.cos(2 * PI * i / n) * r, -3.1 + math.sin(2 * PI * i / n) * r * .82, z) for i in range(n)], [tuple(range(n))], mat(c, .16, verni=.6, col2=d, ech=3)) for r, z, c, d in ((1.62, .012, '#3a1c12', '#2a120c'), (1.54, .015, '#d8a860', '#b88440'), (1.1, .018, '#5a2a18', '#42200f'), (1.04, .021, '#c89048', '#a87436'))]
    m = mat('#2a120c', .2, verni=.6); [maille([(3.2 + math.cos(a) * q, -3.1 + math.sin(a) * q * .82, .024) for a, q in ((b, 1.0), (b + .2, .4), (b + PI / 4, .28), (b - .2, .4))][:3] + [(3.2, -3.1, .024)], [(0, 1, 3)], m) for b in [i * PI / 4 for i in range(8)]]
    for x, y in ((.5, 4.5), (6.5, 4.45)):
        with pose(x, y): chandelier(0, 0, 1.5, 10)
    for x, c in ((1.4, '#8f2430'), (2.1, '#8f2430')):
        with pose(x, .55): chaise(c, OR(), 1.0)
    with pose(6.55, 2.6, 0): buste_col()
    lampe((3.4, -2.6, 2.9), 50, '#ffbe7a', .45)
def buste_col(m=None): tour([(.2, 0), (.2, .06), (.14, .1), (.13, .75), (.18, .8), (.2, .85)], MARBRE('#6a5450', '#4a3632'), n=22); buste(0, 0, .85, m)
def serre(L=6, P=4):
    v = verre('#dfeee6'); f = mat('#2f4a3e', .5, .5); H = 2.3
    for x0, x1, y in ((0, 4, .05), (5, 6, .05)):
        boite((x0, -y - .06, 0), (x1, -y + .02, .45), mat('#8a7a68', .8, grain=.3, relief=.3), .015); boite((x0, -y - .03, .45), (x1, -y - .02, H), v, 0); [boite((x - .025, -y - .05, .45), (x + .025, -y, H), f, .008) for x in np.linspace(x0 + .02, x1 - .02, 2 + int((x1 - x0) / 1.4))]; [boite((x0, -y - .045, z - .02), (x1, -y - .005, z + .02), f, .006) for z in (.47, 1.1, 1.7, H)]
    with pose(.0, 2.0, 90):
        boite((-2, -.1, 0), (2, 0, .45), mat('#8a7a68', .8, grain=.3, relief=.3), .015); boite((-2, -.06, .45), (2, -.05, H), v, 0); [boite((x - .025, -.08, .45), (x + .025, -.03, H), f, .008) for x in np.linspace(-1.98, 1.98, 7)]; [boite((-2, -.075, z - .02), (2, -.035, z + .02), f, .006) for z in (.47, 1.1, 1.7, H)]
    for x, y, g, k, c in ((.55, .55, 'palme', 1.6, '#3f7a3c'), (1.45, .45, 'large', 1.25, '#4a8a44'), (2.3, .4, 'fleurs', 1.1, '#3f7a3c'), (3.05, .45, 'gueule', 1.35, '#4f8a3a'), (3.72, .42, 'cactus', 1.1, '#5a8a5a'), (5.5, .5, 'palme', 1.5, '#357a4a'), (.45, 1.55, 'large', 1.35, '#3a7a4a'), (.42, 2.6, 'fleurs', 1.25, '#4a8a3a'), (.5, 3.5, 'palme', 1.35, '#4a8a3c'), (5.5, 3.45, 'large', 1.2, '#3f7a3c')):
        with pose(x, y): plante(g, k, c, pc=['#a4563a', '#7a4a34', '#c0744a'][int(x * 7) % 3])
    p = MARBRE('#b8b4a2', '#8c8a78')
    with pose(2.95, 2.25): tour([(.78, 0), (.8, .05), (.76, .28), (.82, .3), (.82, .36), (.7, .36), (.68, .2), (0, .18)], p, n=36); tour([(0, 0), (.69, 0)], mat('#3f7a82', .03, verni=1.), z=.3, n=36); tour([(.13, .15), (.09, .3), (.07, .6), (.12, .68), (.4, .78), (.42, .84), (.34, .82), (.08, .78), (.06, 1.), (.1, 1.06), (0, 1.12)], p, n=26); tour([(0, 0), (.35, 0)], mat('#5a9aa2', .03, verni=1.), z=.825, n=26); [feuille((math.cos(i) * .5, math.sin(i) * .5, .305), i * 2.1, .16, .1, mat('#4f8a3a', .4), 0, .02) for i in range(7)]; [boule((math.cos(i * 1.9) * .42, math.sin(i * 1.9) * .42, .33), .04, mat('#f0c8d4', .5)) for i in range(4)]
    with pose(4.55, 2.4, -80): f2 = mat('#e6e0cc', .5, .2); [boite((-.6, -.34 + i * .09, .42), (.6, -.27 + i * .09, .45), f2, .008) for i in range(4)]; [boite((-.6, .06, .55 + i * .11), (.6, .09, .62 + i * .11), f2, .008, (-8, 0, 0)) for i in range(3)]; [tube([(s * .52, -.34, 0), (s * .52, -.3, .42), (s * .52, .04, .42), (s * .52, .12, .92)], .02, f2) or tube([(s * .52, .12, 0), (s * .52, .03, .42)], .02, f2) for s in (-1, 1)]
    [tour([(.05, 0), (.075, .02), (.075, .16), (.05, .18)], mat('#ffd9a0', .3, emis='#ffb45a', force=5), x, y, 1.62, 12) or cyl((x, y, 0), (x, y, 1.62), .018, FER()) or lampe((x, y, 1.72 + .2), 9, '#ffb868') for x, y in ((1.35, -3.35), (4.9, -1.35))]
    lampe((2.9, -2.2, 2.6), 26, '#ffd09a', .4); lampe((1.6, -.9, 2.4), 20, '#8fc0ff', .5, nom='lune')
def portemanteau():
    m = NOYER(); tour([(.2, 0), (.18, .04), (.04, .08), (.025, .2), (.03, 1.5), (.05, 1.58), (0, 1.7)], m, n=16); [tube([(0, 0, 1.45), (math.cos(a) * .12, math.sin(a) * .12, 1.42), (math.cos(a) * .2, math.sin(a) * .2, 1.55)], .014, m) for a in [i * PI / 2 for i in range(4)]]
    with pose(.17, .05): tour([(.13, 0), (.15, .1), (.1, .55), (.07, .72), (0, .76)], tissu('#4a3a5a'), z=.72, n=14, ec=(1, .6, 1))
    with pose(-.16, .05): tour([(.12, 0), (.13, .1), (.09, .45), (.06, .6), (0, .62)], tissu('#6a4a2a'), z=.86, n=14, ec=(1, .6, 1))
    tour([(.17, 0), (.16, .015), (.09, .02), (.085, .14), (0, .15)], tissu('#1a1418'), 0, 0, 1.68, 18)
def valise(l=.5, h=.34, c='#8a5a30', x=0, y=0, z=0): boite((x - l / 2, y - .1, z), (x + l / 2, y + .1, z + h), mat(c, .5, grain=.3), .03); [boite((x + s * l * .28 - .02, y - .108, z), (x + s * l * .28 + .02, y + .108, z + h + .004), mat('#3a2010', .5), .004) for s in (-1, 1)]; tube([(x - .07, y, z + h), (x - .05, y, z + h + .05), (x + .05, y, z + h + .05), (x + .07, y, z + h)], .012, mat('#3a2010', .5))
def vestibule(L=8, P=4):
    # L'entrée est côté parc : le fond est percé de deux portes, les meubles s'adossent entre elles.
    with pose(1.2, .1): comtoise()
    with pose(4.05, .1): buffet(1.0, .82, ACAJOU()); porcelaine(-.3, -.2, .82, 1.1); chandelier_table(.12, -.2, .82)
    with pose(6.9, .1): portemanteau()
    with pose(.12, 1.0, 90): armure(1.0)
    with pose(.12, 3.1, 90): armure(1.0)
    plan(2.1, -3.95, 5.9, -.9, .012, image('tapis-rouge', .95)); plan(3.2, -4.0, 4.8, -2.9, .02, mat('#5a4a34', .95, grain=.4, ech=20))
    with pose(7.45, 1.35): valise(.55, .36, '#8a5a30'); valise(.42, .26, '#5a2a34', 0, .02, .37); valise(.36, .3, '#3a5a4a', -.1, -.35)
    with pose(7.4, 3.4): tour([(.13, 0), (.15, .05), (.13, .5), (.16, .56)], LAITON(), n=18); [tube([(x * .05, y * .05, .1), (x * .1, y * .1, .75), (x * .16, y * .16, .82)], .016, mat(c, .6)) for x, y, c in ((1, .3, '#1a1418'), (-.6, .8, '#6a1a24'), (0, -1, '#2a4a5a'))]
    with pose(1.4, 3.3): plante('palme', 1.05, pc='#2a3a5a')
    with pose(6.4, 3.3): plante('palme', 1.05, pc='#2a3a5a')
    lampe((4.0, -2.1, 2.7), 42, '#ffb872', .4)
def vitrine(l=1.0, h=1.7, dedans=0):
    m = EBENE(); boite((-l / 2, -.42, 0), (l / 2, 0, .5), m, .015); boite((-l / 2, -.42, h), (l / 2, 0, h + .08), m, .02); boite((-l / 2, -.02, .5), (l / 2, 0, h), mat('#4a1a24', .9), 0); [boite((x - .02, y - .02, .5), (x + .02, y + .02, h), m, .004) for x in (-l / 2 + .02, l / 2 - .02) for y in (-.4, -.02)]; boite((-l / 2 + .02, -.41, .5), (l / 2 - .02, -.405, h), verre('#f0f6f4'), 0); boite((-l / 2, -.4, 1.08), (l / 2, 0, 1.1), verre('#dfeaea'), 0); o = mat('#e9dfc6', .6)
    if dedans == 0: boule((-.2, -.2, .64), .13, o, (.9, 1.1, 1)); boite((-.27, -.33, .5), (-.13, -.2, .6), o, .03); [boule((-.2 + s * .05, -.32, .65), .032, mat('#120a0a', .9)) for s in (-1, 1)]; porcelaine(.2, -.2, .5, .95, '#2a4a5a', '#d8a84a'); [tour([(.05, 0), (.055, .02), (.055, .2), (.03, .24), (.04, .27), (0, .27)], mat(c, .1, verni=.8, emis=c, force=.25), x, -.2, 1.1, 12) for x, c in ((-.3, '#5a9a4a'), (-.1, '#c89a3a'), (.1, '#9a4a7a'), (.3, '#4a8a9a'))]
    else: boule((0, -.2, .75), .13, mat('#16141c', .6), (.75, 1.25, .8), rot=(20, 0, 0)); boule((0, -.33, .88), .07, mat('#16141c', .6)); cyl((0, -.38, .88), (0, -.5, .86), .025, mat('#2a2a30', .4), 0.004); [cyl((s * .04, -.2, .5), (s * .04, -.2, .66), .01, mat('#2a2a30', .4)) for s in (-1, 1)]; [tour([(.07, 0), (.09, .1), (.05, .2), (.055, .24)], mat(c, .5, .4), x, -.2, 1.1, 14) for x, c in ((-.25, '#b8763a'), (.22, '#7a8a6a'))]; boite((-.06, -.24, 1.1), (.06, -.16, 1.34), OR(), .03)
    lampe((0, -.3, h - .1), 2.2, '#ffd8a0', .04)
def cabinet(L=6, P=4):
    with pose(2.55, .1): vitrine(1.0, 1.75, 0)
    with pose(3.75, .1): vitrine(1.0, 1.75, 1)
    with pose(5.2, .1): biblio(1.3, 1.9, .28, 5)
    with pose(.1, 1.1, 90): m = mat('#c8a04a', .4, .4, col2='#7a5a2a', ech=3); V = [(-.3, 0), (.3, 0), (.36, .9), (.28, 1.35), (.14, 1.75), (-.14, 1.75), (-.28, 1.35), (-.36, .9)]; maille([(x, y, z) for y in (-.42, -.02) for x, z in V], [tuple(range(8)), tuple(range(8, 16))[::-1]] + [(i, i + 8, (i + 1) % 8 + 8, (i + 1) % 8) for i in range(8)], m, bev=.05); boule((0, -.42, 1.45), .15, OR(), (.9, .5, 1.1)); [boule((s * .06, -.5, 1.47), .022, mat('#16100c', .3), (1.4, .5, .8)) for s in (-1, 1)]; [boite((-.24, -.435, .3 + i * .16), (.24, -.42, .37 + i * .16), mat(['#2a5a8a', '#a03a2a'][i % 2], .4), .006) for i in range(5)]
    plan(1.3, -3.6, 5.0, -1.2, .012, image('tapis-bleu', .95))
    with pose(3.1, 2.35): bureau_(1.6)
    with pose(3.1, 1.75, 180): fauteuil('#3a2a5a', True, .66)
    with pose(5.4, 2.1): boite((-.3, -.3, 0), (.3, .3, .72), mat('#3a4a44', .35, .7, grain=.2), .03); cyl((0, -.31, .42), (0, -.34, .42), .09, LAITON(), n=20); [cyl((0, -.35, .42), (.09 * math.cos(a), -.35, .42 + .09 * math.sin(a)), .01, LAITON()) for a in (.5, 2.6, 4.7)]; buste(0, 0, .72, mat('#6a4a2a', .3, .9, grain=.3), .8)
    with pose(5.45, 3.4): chandelier(0, 0, 1.3, 8)
    with pose(1.0, 3.4): globe(.8)
    [boule((4.6 + .12 * i, -3.6, .1), .09, mat('#b8a07a', .7), (1, 1, 1.1)) for i in range(0)]
    lampe((3.0, -2.1, 2.6), 34, '#ffaf6a', .35)
SALLES = [(cuisine, 0, 0, 5, 4), (manger, 7, 0, 5, 4), (bibliotheque, 14, 0, 5, 4), (observatoire, 21, 0, 5, 4), (fumoir, 0, 6, 6, 4), (bal, 19, 6, 7, 5), (serre, 0, 12, 6, 4), (vestibule, 9, 12, 8, 4), (cabinet, 20, 12, 6, 4)]
SOLS = [('sol-cuisine', 2.), ('sol-versailles', 2.4), ('sol-sombre', 2.2), ('sol-planches', 2.4), ('sol-chevron', 2.2), ('sol-versailles', 2.4), ('sol-serre', 2.6), ('sol-vestibule', 2.4), ('sol-sombre', 2.2)]
MURS = ['mur-creme', 'mur-vert', 'mur-or', 'mur-bleu', 'mur-rouge', 'mur-or', 'mur-vert', 'mur-rouge', 'mur-raye']
