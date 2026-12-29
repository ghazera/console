# Les meubles de Corbelune. Dos au mur en y = 0, face vers -y, posés avec `pose(x, y, rot)`.
from outils import *
def flamme(x, y, z, k=1.): tour([(0, 0), (.028, .02), (.034, .05), (.02, .1), (0, .15)], mat('#ffd9a0', emis='#ffb45a', force=22), x, y, z, 8, ec=(k, k, k * 1.1))
def bougie(x, y, z, h=.16, e=2.2): tour([(.03, 0), (.03, h - .01), (.022, h)], mat('#f1e2bd', .5, sss=.4), x, y, z, 10); flamme(x, y, z + h); e and lampe((x, y, z + h + .16), e)
def chandelier(x=0, y=0, h=1.35, e=9., bras=4, m=None):
    m = m or OR(); tour([(.17, 0), (.17, .03), (.06, .07), (.03, .16), (.05, .24), (.025, .3), (.022, h * .8), (.05, h * .84), (.02, h * .9), (.03, h)], m, x, y, 0, 18)
    for i in range(bras):
        a = 2 * PI * i / bras + .4; X, Y = x + math.cos(a) * .19, y + math.sin(a) * .19; tube([(x, y, h * .82), (x + math.cos(a) * .12, y + math.sin(a) * .12, h * .72), (X, Y, h * .8), (X, Y, h * .92)], .012, m); tour([(.012, 0), (.05, .02), (.045, .03), (0, .03)], m, X, Y, h * .92, 12); bougie(X, Y, h * .94, .12, 0)
    bougie(x, y, h, .14, 0); lampe((x, y, h + .34), e, r=.12)
def applique(z=1.55, e=5.): m = OR(); boite((-.06, -.03, z - .12), (.06, 0, z + .1), m); [tube([(0, -.02, z), (s * .1, -.1, z - .06), (s * .13, -.12, z + .04)], .011, m) or bougie(s * .13, -.12, z + .04, .1, 0) for s in (-1, 1)]; lampe((0, -.2, z + .3), e, r=.08)
def table(l, p, h=.72, m=None, nappe=None, x=0, y=0, pied='tourne'):
    m = m or NOYER(); boite((x - l / 2, y - p / 2, h - .05), (x + l / 2, y + p / 2, h), m, .02)
    if nappe: boite((x - l / 2 - .03, y - p / 2 - .03, h - .24), (x + l / 2 + .03, y + p / 2 + .03, h + .012), tissu(nappe, .3), .03)
    else: boite((x - l / 2 + .06, y - p / 2 + .06, h - .15), (x + l / 2 - .06, y + p / 2 - .06, h - .05), m, .01)
    for a in (-1, 1):
        for b in (-1, 1): tour([(.03, 0), (.045, .03), (.025, .08), (.03, .2), (.05, h * .45), (.03, h * .7), (.045, h - .06)], m, x + a * (l / 2 - .09), y + b * (p / 2 - .09), 0, 12)
def gueridon(r=.3, h=.62, m=None, x=0, y=0): m = m or ACAJOU(); tour([(.2, 0), (.18, .04), (.04, .1), (.03, .2), (.055, .34), (.03, .46), (.05, h - .05), (r, h - .04), (r, h - .005), (r - .02, h)], m, x, y, 0, 24)
def chaise(c='#7a2430', m=None, h=1.02):
    m = m or NOYER(); boite((-.2, -.2, .38), (.2, .2, .43), m, .015); boite((-.18, -.18, .42), (.18, .17, .49), tissu(c), .035); [boite((s * .19 - .022, y - .022, 0), (s * .19 + .022, y + .022, .4 if y < 0 else h), m, .01) for s in (-1, 1) for y in (-.18, .18)]
    boite((-.2, .165, h - .12), (.2, .2, h + .02), m, .03); boite((-.13, .16, .56), (.13, .19, h - .15), tissu(c), .03)
def fauteuil(c='#7a2430', cap=False, l=.72):
    t = tissu(c); m = EBENE(); boite((-l / 2 + .1, -.3, .16), (l / 2 - .1, .2, .42), t, .05); boite((-l / 2 + .1, -.32, .4), (l / 2 - .1, .16, .52), t, .06, sub=1); boite((-l / 2 + .04, .14, .2), (l / 2 - .04, .34, 1.08), t, .1, (-8, 0, 0), sub=1)
    for s in (-1, 1): boite((s * l / 2 - .07 - s * .04, -.3, .14), (s * l / 2 + .07 - s * .04, .28, .62), t, .06, sub=1); tour([(.03, 0), (.045, .1), (.03, .17)], m, s * (l / 2 - .1), -.24, 0, 10)
    if cap: [boule((x, -.02 + .19 * 1.12, .66 + .14 * j), .016, mat('#2a0c10', .4)) for j in range(3) for x in (-.16, 0, .16)]
def canape(l=1.7, c='#2f5a45'):
    t = tissu(c); boite((-l / 2 + .08, -.34, .14), (l / 2 - .08, .22, .4), t, .05); n = max(2, round(l / .62)); w = (l - .3) / n
    for i in range(n): x = -l / 2 + .15 + i * w; boite((x + .01, -.36, .38), (x + w - .01, .14, .52), t, .06, sub=1); boite((x + .01, .1, .46), (x + w - .01, .3, .92), t, .08, (-10, 0, 0), sub=1); [boule((x + w * u, .115 - .02 * j, .6 + .14 * j), .018, mat('#1a2a20', .4)) for u in (.25, .5, .75) for j in range(2)]
    for s in (-1, 1): cyl((s * (l / 2 - .02), -.34, .56), (s * (l / 2 - .02), .28, .56), .1, t); boite((s * (l / 2 - .02) - .07, -.33, .12), (s * (l / 2 - .02) + .07, .28, .56), t, .03)
    [tour([(.03, 0), (.045, .08), (.03, .15)], EBENE(), x, -.28, 0, 10) for x in (-l / 2 + .12, l / 2 - .12)]
def livres(x0, x1, y, z, p=.17, h=.26, serre=1.):
    C = ['#7a2a2a', '#2a4a5a', '#6a4a24', '#3a5a3a', '#5a2a4a', '#a07a3a', '#2a2a3a', '#8a4a30', '#c0a878']; x = x0
    while x < x1 - .03:
        w = R.uniform(.025, .055); k = R.uniform(.72, 1) * h
        if R.random() < .93 * serre: boite((x, y - p * R.uniform(.8, 1), z), (min(x + w, x1), y, z + k), mat(C[R.integers(len(C))], .6), .004)
        x += w + .003
def biblio(l=1.6, h=2.3, p=.26, n=6):
    m = NOYER(); boite((-l / 2, -.03, 0), (l / 2, 0, h), m, .01); [boite((s * l / 2 - .03, -p, 0), (s * l / 2 + .03, 0, h), m, .01) for s in (-1, 1)]; boite((-l / 2 - .06, -p - .05, h), (l / 2 + .06, 0, h + .08), m, .025); boite((-l / 2 - .03, -p - .02, 0), (l / 2 + .03, 0, .1), m, .015); e = (h - .1) / n
    for i in range(n): z = .1 + i * e; boite((-l / 2, -p + .01, z - .025), (l / 2, 0, z), m, .006); livres(-l / 2 + .04, l / 2 - .04, -.03, z, p - .06, e - .07)
def pile(n=4, x=0, y=0, z=0):
    C = ['#7a2a2a', '#2a4a5a', '#6a4a24', '#3a5a3a', '#a07a3a']
    for i in range(n): h = R.uniform(.035, .06); boite((x - .12, y - .085, z), (x + .12, y + .085, z + h), mat(C[(i + n) % 5], .6), .006, (0, 0, R.uniform(-25, 25))); z += h
    return z
def cadre(l, h, f, z=1.75, m=None): m = m or OR(); boite((-l / 2 - .06, -.05, z - h / 2 - .06), (l / 2 + .06, 0, z + h / 2 + .06), m, .03); maille([(-l / 2, -.056, z - h / 2), (l / 2, -.056, z - h / 2), (l / 2, -.056, z + h / 2), (-l / 2, -.056, z + h / 2)], [(0, 1, 2, 3)], image(f, .4, verni=.3), [(0, 0), (1, 0), (1, 1), (0, 1)])
def miroir(l, h, z=1.6): boite((-l / 2 - .07, -.05, z - h / 2 - .07), (l / 2 + .07, 0, z + h / 2 + .07), OR(), .035); boite((-l / 2, -.06, z - h / 2), (l / 2, -.05, z + h / 2), mat('#d8e0e4', .04, 1.), .002); boule((0, -.04, z + h / 2 + .1), .09, OR(), (1.6, .5, .8))
def cheminee(l=1.5, f='portrait-1', feu=16., m=None):
    m = m or MARBRE('#cfc0a8', '#8f7c66'); n = mat('#1a1210', .95)
    boite((-l / 2, -.34, 0), (-l / 2 + .28, 0, .95), m, .02); boite((l / 2 - .28, -.34, 0), (l / 2, 0, .95), m, .02); boite((-l / 2, -.34, .74), (l / 2, 0, .97), m, .02); boite((-l / 2 - .09, -.43, .97), (l / 2 + .09, 0, 1.05), m, .02); boite((-l / 2, -.05, 0), (l / 2, 0, .8), n, 0); boite((-l / 2 - .04, -.62, 0), (l / 2 + .04, -.3, .035), mat('#3a3436', .4), .01)
    boite((-l / 2 + .05, -.3, 1.05), (l / 2 - .05, 0, 2.3), NOYER(), .02)
    for s in (-1, 1): cyl((s * .22, -.26, .09), (s * .22, -.1, .09), .02, FER()); cyl((-.26, -.12 - .07 * (s + 1), .12), (.26, -.15 - .05 * (s + 1), .13), .05, mat('#3a1c10', .9, emis='#ff4a12', force=1.6))
    cyl((-.2, -.2, .22), (.2, -.14, .2), .045, mat('#2a140c', .9, emis='#ff5a1a', force=1.2)); [tour([(0, 0), (.07, .05), (.08, .13), (.035, .27), (0, .4)], mat('#ff9a3a', emis='#ff7a22', force=14), x, -.17, .16, 9, ec=(1, .6, k)) for x, k in ((-.15, .8), (0, 1.15), (.14, .9), (-.06, .7), (.08, .75))]; lampe((0, -.42, .34), feu, '#ff7a2c', .1)
    with pose(z=.0): cadre(.5, .66, f, 1.72)
    pendule(0, -.2, 1.05); [bougie(s * (l / 2 - .14), -.2, 1.05, .2, 1.2) for s in (-1, 1)]
def pendule(x, y, z): boite((x - .09, y - .05, z), (x + .09, y + .05, z + .05), EBENE(), .01); boite((x - .065, y - .04, z + .05), (x + .065, y + .04, z + .2), OR(), .03); cyl((x, y - .045, z + .14), (x, y - .05, z + .14), .045, mat('#f4e8cc', .3))
def comtoise(h=2.15):
    m = ACAJOU(); boite((-.24, -.24, 0), (.24, 0, .3), m, .02); boite((-.18, -.2, .3), (.18, 0, 1.5), m, .015); boite((-.25, -.26, 1.5), (.25, 0, 2.), m, .02); boite((-.29, -.29, 2.), (.29, 0, 2.07), m, .02); tour([(.16, 0), (.12, .08), (0, .14)], m, 0, -.13, 2.05, 20)
    cyl((0, -.262, 1.76), (0, -.275, 1.76), .19, OR(), n=28); cyl((0, -.27, 1.76), (0, -.283, 1.76), .165, mat('#f6ead0', .3, emis='#ffe9b8', force=.35), n=28); boite((-.008, -.292, 1.76), (.008, -.286, 1.9), mat('#1a1210'), 0); boite((-.008, -.292, 1.76), (.09, -.286, 1.776), mat('#1a1210'), 0); boite((-.12, -.206, .42), (.12, -.2, 1.38), mat('#1a0e0a', .15), .004); cyl((0, -.21, .62), (0, -.225, .62), .075, OR(), n=24); boite((-.006, -.214, .65), (.006, -.208, 1.38), OR(), 0)
def buffet(l=1.5, h=.95, m=None):
    m = m or NOYER(); boite((-l / 2, -.4, .08), (l / 2, 0, h - .04), m, .015); boite((-l / 2 - .04, -.45, h - .04), (l / 2 + .04, 0, h), m, .015); n = round(l / .5); w = (l - .08) / n
    for i in range(n): x = -l / 2 + .04 + i * w; boite((x + .03, -.42, .14), (x + w - .03, -.4, h - .3), m, .015); boite((x + .03, -.42, h - .26), (x + w - .03, -.4, h - .08), m, .012); boule((x + w / 2, -.435, h - .17), .02, OR()); boule((x + w - .08, -.435, h * .42), .018, OR())
def armure(k=1.):
    a = mat('#8d96a4', .28, 1., grain=.3, ech=9); n = FER(); boite((-.26, -.24, 0), (.26, .2, .1), MARBRE('#5a4a48', '#3a2c2a'), .02)
    with pose(0, 0, 0, .1, k):
        for s in (-1, 1): tour([(.07, 0), (.075, .06), (.05, .12), (.07, .34), (.085, .46), (.06, .5), (.09, .74), (.05, .8)], a, s * .1, 0, 0, 14); boite((s * .1 - .06, -.17, 0), (s * .1 + .06, .05, .06), a, .025); boule((s * .24, 0, 1.24), .1, a, (1, 1, .8)); tour([(.045, 0), (.06, .24), (.045, .3), (.06, .52)], a, s * .26, -.02, .7, 12); boule((s * .26, -.05, .68), .06, a)
        tour([(.13, 0), (.2, .02), (.15, .16), (.17, .26), (.21, .42), (.17, .54), (.06, .58)], a, 0, 0, .74, 20, ec=(1, .75, 1)); tour([(.07, 0), (.115, .05), (.12, .16), (.09, .25), (0, .3)], a, 0, 0, 1.32, 18, ec=(1, 1.1, 1)); boite((-.09, -.128, 1.45), (.09, -.1, 1.475), n, .004); tube([(0, .06, 1.6), (0, .12, 1.78), (0, .28, 1.74), (0, .34, 1.52)], .045, tissu('#a02838'), eff=[.6, 1.2, 1.2, .4])
        cyl((.33, -.1, 0), (.33, -.1, 1.75), .016, NOYER()); tour([(.03, 0), (.045, .08), (0, .3)], a, .33, -.1, 1.72, 8, ec=(1, .4, 1)); boite((.33, -.11, 1.55), (.52, -.09, 1.76), a, .02)
def feuille(p, a, l, w, m, ch=.5, up=.8, n=5):
    """Une feuille qui part de p, vers l'angle a, monte puis retombe."""
    V, F = [], []
    for i in range(n + 1):
        u = i / n; r = l * u; z = l * (up * u - ch * u * u * 1.5); e = w * math.sin(PI * min(1, u * .92 + .06)) ** .8
        for s in (-1, 0, 1): V.append((p[0] + math.cos(a) * r - math.sin(a) * s * e, p[1] + math.sin(a) * r + math.cos(a) * s * e, p[2] + z - (0 if s else .12 * w)))
    for i in range(n): F += [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for j in (0, 1)]
    return maille(V, F, m, lisse=True, sub=1)
def pot(r=.18, h=.26, c='#a4563a', x=0, y=0, z=0): tour([(r * .68, 0), (r * .95, h * .8), (r * 1.1, h * .82), (r * 1.12, h), (r * .92, h), (r * .88, h * .86), (0, h * .86)], mat(c, .7, grain=.25, relief=.2), x, y, z, 20); return z + h * .86
def plante(genre='palme', k=1., c='#3f7a3c', r=.18, pc='#a4563a', x=0, y=0):
    z = pot(r * k, .28 * k, pc, x, y); V = [mat(c, .45, grain=.35, ech=9), mat(['#2f6438', '#5a8a3a', '#2a5a4a'][R.integers(3)], .45, grain=.3, ech=9)]
    if genre == 'palme':
        for i in range(13): feuille((x, y, z), i * 2.4 + R.uniform(-.2, .2), k * R.uniform(.45, .75), .075 * k, V[i % 2], .55, R.uniform(.9, 1.7))
    elif genre == 'large':
        for i in range(9): a = i * 2.4; h = k * R.uniform(.2, .75); X, Y = x + math.cos(a) * .12 * k, y + math.sin(a) * .12 * k; tube([(x, y, z), (x + math.cos(a) * .04, y + math.sin(a) * .04, z + h * .6), (X, Y, z + h)], .012 * k, V[1]); feuille((X, Y, z + h), a, .34 * k, .13 * k, V[i % 2], .7, .5)
    elif genre == 'cactus':
        for a, b, h, q in ((0, 0, .8, .1), (.16, 0, .4, .065), (-.15, .02, .5, .07)): tour([(q * .8, 0), (q, .1), (q, h - .1), (q * .7, h - .02), (0, h)], V[0], x + a * k, y + b * k, z + (.18 if a else 0) * k, 12, ec=(k, k, k)); a and tube([(x, y, z + .2 * k), (x + a * k, y, z + .18 * k)], .05 * k, V[0])
    elif genre == 'gueule':
        for i in range(5):
            a = i * 1.26 + .5; h = k * (.5 + .16 * (i % 3)); X, Y = x + math.cos(a) * .24 * k, y + math.sin(a) * .24 * k; tube([(x, y, z), (x + math.cos(a) * .06, y + math.sin(a) * .06, z + h * .7), (X, Y, z + h)], .018 * k, V[0]); [boule((X + math.cos(a) * .05 * k, Y + math.sin(a) * .05 * k, z + h + s * .045 * k), .1 * k, mat('#5f9a3c' if s < 0 else '#74a840', .4), (1, .8, .42), rot=(0, 0, math.degrees(a))) for s in (-1, 1)]
            boule((X + math.cos(a) * .07 * k, Y + math.sin(a) * .07 * k, z + h), .085 * k, mat('#c02a4a', .35), (1, .8, .4), rot=(0, 0, math.degrees(a)))
        [feuille((x, y, z), i * 1.05, .42 * k, .1 * k, V[1], .8, .5) for i in range(6)]
    elif genre == 'fleurs':
        for i in range(16): a = i * 2.4; q = .16 * k * math.sqrt(R.random()); h = k * R.uniform(.24, .5); X, Y = x + math.cos(a) * q * 1.5, y + math.sin(a) * q * 1.5; tube([(x + math.cos(a) * q * .4, y + math.sin(a) * q * .4, z), (X, Y, z + h)], .007 * k, V[1]); boule((X, Y, z + h), .05 * k, mat(['#d8506a', '#e8b84a', '#e6dccb', '#a05ac0'][i % 4], .6), (1, 1, .7), 2)
        [feuille((x, y, z), i * 1.26, .26 * k, .06 * k, V[0], .6, .9) for i in range(8)]
def rideau(l, h, c, m=None, z=0):
    n = 40; V, F = [], []
    for i in range(n + 1):
        u = i / n; X = (u - .5) * l; Y = -.05 - .035 * math.sin(u * l * 34) - .02 * math.sin(u * 23)
        for zz, e in ((z, 1.), (z + h * .3, .82), (z + h * .42, .72), (z + h * .6, .9), (z + h, 1.)): V.append((X * e, Y, zz))
    F = [(i * 5 + j, (i + 1) * 5 + j, (i + 1) * 5 + j + 1, i * 5 + j + 1) for i in range(n) for j in range(4)]; maille(V, F, tissu(c, 1.), lisse=True); boite((-l * .37, -.12, z + h * .4), (l * .37, -.01, z + h * .43), OR(), .01)
def fenetre(l=1.0, h=1.75, z=.75, c='#7a2430', croise=3):
    n = NOYER(); g = mat('#8fb0e0', .15, emis='#7f9fe0', force=1.5); boite((-l / 2 - .07, -.05, z - .08), (l / 2 + .07, .0, z + h + .09), n, .02); boite((-l / 2, -.056, z), (l / 2, -.05, z + h), g, 0)
    for i in range(1, croise): x = -l / 2 + l * i / croise; boite((x - .014, -.07, z), (x + .014, -.05, z + h), n, .004)
    for i in range(1, 5): boite((-l / 2, -.07, z + h * i / 5 - .012), (l / 2, -.05, z + h * i / 5 + .012), n, .004)
    boite((-l / 2 - .12, -.14, z - .1), (l / 2 + .12, 0, z - .05), n, .015); cyl((-l / 2 - .32, -.1, z + h + .17), (l / 2 + .32, -.1, z + h + .17), .022, OR())
    for s in (-1, 1):
        with pose(s * (l / 2 + .14), .03): rideau(.34, z + h + .14, c)
def porcelaine(x, y, z, k=1., c='#e9e2d2', c2='#3a5a9a'): tour([(.05, 0), (.06, .02), (.1, .12), (.09, .2), (.035, .27), (.045, .32), (.03, .32), (0, .3)], mat(c, .15, col2=c2, ech=9, verni=.6), x, y, z, 18, ec=(k, k, k))
def assiette(x, y, z, r=.1): tour([(r * .6, 0), (r, .015), (r * .95, .02), (r * .55, .008), (0, .008)], mat('#f0eadc', .15, verni=.6), x, y, z, 20)
def verrep(x, y, z, vin=True): tour([(.028, 0), (.006, .01), (.006, .06), (.03, .09), (.028, .14)], verre('#f2f6fa'), x, y, z, 12); vin and tour([(0, .065), (.024, .09), (.024, .11), (0, .11)], mat('#6a0f22', .1), x, y, z, 10)
def bouteille(x, y, z, c='#1f3a26', h=.3): tour([(.036, 0), (.038, .16), (.014, .21), (.014, .28), (0, .28)], mat(c, .1, verni=.8), x, y, z, 12, ec=(1, 1, h / .28))
def buste(x=0, y=0, z=0, m=None, k=1.):
    m = m or MARBRE('#e9e1d2', '#c7b8a2')
    with pose(x, -y, 0, z, k): tour([(.14, 0), (.14, .05), (.07, .08), (.06, .15)], m, n=20); boule((0, 0, .27), .17, m, (1.15, .7, .8)); cyl((0, 0, .32), (0, -.01, .46), .055, m); boule((0, -.02, .54), .1, m, (.85, 1, 1.2)); boule((0, -.12, .53), .022, m, (.8, 1, 1.2)); boule((0, .02, .6), .1, m, (1, 1, .8), 3, .03)
def colonne(h=2.4, r=.13): m = MARBRE('#d9ccb4', '#a8937a'); boite((-r * 1.5, -r * 1.5, 0), (r * 1.5, r * 1.5, .1), m, .02); tour([(r * 1.3, .1), (r * 1.2, .16), (r, .2), (r * .92, h * .55), (r * .86, h - .16), (r * 1.1, h - .12), (r * 1.35, h - .04)], m, n=22); boite((-r * 1.5, -r * 1.5, h - .05), (r * 1.5, r * 1.5, h), m, .02)
