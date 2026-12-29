"""« Vice caché » : les meubles de la maison à vendre. python vice.py CACHE [nom ...] ; sans nom, tout, à quatre.
Le reste (corps, assemblage) : vice_corps.py et vice_monte.py."""
import math, os, pickle, random, subprocess, sys, time
ICI = os.path.dirname(os.path.abspath(__file__)); ME = os.environ.get('MORTES') or os.path.join(ICI, '..', '..', 'mortes-eaux'); sys.path.insert(0, ME)
import bpy, lib, props, places, residents  # noqa: E402,F401
from props import WOOD, DARK, PALE, BRASS, IVORY, legs  # noqa: E402
# Le nom ici, le nom là-bas, combien on en garde.
VIEUX = dict(lit=('bed', .6), chevet=('nightstand', .8), armoire=('wardrobe', .7), fauteuil=('armchair', .6), canape=('sofa', .6), table=('table', .8), ronde=('roundtable', .6), chaise=('chair', .8), bureau=('desk', .6), piano=('piano', .7), baignoire=('bathtub', .5), lavabo=('sink', .8), plan=('counter', .7),
    cuisiniere=('stove', .5), etagere=('shelf', .5), chaudiere=('boiler', .32), tonneau=('barrel', .7), caisse=('crate', .7), plante=('plant', .7), radiateur=('radiator', .7), glace=('mirror', .8), tableau=('painting', .8), horloge=('clock', .7), valise=('suitcase', 1), lave=('washer', .6), tapis=('rug', .8), roulant=('wheelchair', .5),
    statue=('statue', .6), coffre=('safe', .6), radio=('radio', .8), phono=('phonograph', .5), lustre=('chandelier', .5), applique=('sconce', .8), porte=('door', .7), cadre=('frame', .7), clef=('key', 1), coquille=('shell', .8), cloche=('bell', .8), bougie=('candelabra', .8))
NEUF = {}
def neuf(nom, garde=.8):
    def d(f): NEUF[nom] = (f, garde); return f
    return d
@neuf('frigo')
def frigo(m):
    m.box((.66, .62, 1.56), (0, .02, .04), '#cfd0c4', 'ceramic', .07, seg=4); m.box((.62, .05, 1.06), (0, -.31, .5), '#d8d8cc', 'ceramic', .05, seg=3); m.box((.62, .05, .38), (0, -.31, .1), '#d8d8cc', 'ceramic', .04, seg=3)
    m.tube([(.24, -.36, .74), (.24, -.4, .8), (.24, -.4, 1.06), (.24, -.36, 1.12)], .014, '#b9bcc0', 'silver'); m.box((.2, .02, .05), (-.12, -.34, 1.4), '#8a2f2a', 'ceramic', .008); [m.cyl(.03, .05, (x, y, 0), '#222222', 'iron', 10) for x in (-.26, .26) for y in (-.22, .26)]
@neuf('tele')
def tele(m):
    m.box((.92, .46, .36), (0, .02, .12), WOOD, 'varnish', .015); legs(m, .9, .44, .14, .022); m.box((.72, .42, .54), (0, .03, .48), DARK, 'varnish', .04, seg=3); m.box((.5, .03, .4), (-.07, -.19, .55), '#1b1f1c', 'black', .012)
    m.cushion((.46, .07, .36), (-.07, -.195, .57), '#20302c', 'glass', .5); [m.cyl(.026, .02, (.27, -.19, z), BRASS, 'brass', 12, rot=(90, 0, 0)) for z in (.88, .8)]; m.box((.11, .01, .18), (.27, -.185, .56), '#2b1a12', 'cloth', .004)
    for s in (-1, 1): m.tube([(0, .05, 1.02), (s * .28, .06, 1.42)], [.006, .003], '#b9bcc0', 'silver', 6, 2)
    m.ball(.045, (0, .05, 1.03), '#1a1512', 'black', 12, (1, 1, .6))
@neuf('wc')
def wc(m):
    m.lathe([(0, 0), (.13, 0), (.11, .1), (.1, .2), (.17, .32), (.2, .39), (.205, .41), (.17, .42), (.16, .36), (.09, .24), (0, .22)], (0, -.08, 0), '#dcdccf', 'ceramic', 24, scale=(.92, 1.25, 1)); m.ring(.17, .022, (0, -.08, .43), WOOD, 'varnish', 28, 8); m.box((.42, .18, .34), (0, .24, .46), '#dcdccf', 'ceramic', .03, seg=3); m.box((.44, .2, .035), (0, .24, .8), '#dcdccf', 'ceramic', .012)
    m.cyl(.05, .3, (0, .2, .18), '#dcdccf', 'ceramic', 16); m.tube([(.23, .2, .74), (.25, .1, .74)], .012, BRASS, 'brass')
@neuf('basse')
def basse(m): m.box((1.1, .58, .04), (0, 0, .38), WOOD, 'varnish', .015); legs(m, 1.04, .52, .38, .026); m.box((.96, .46, .02), (0, 0, .15), DARK, 'varnish', .008); m.box((.24, .17, .025), (-.2, .05, .42), '#7a2f2a', 'leather', .005, rot=(0, 0, 14)); m.box((.2, .28, .012), (.22, -.03, .42), '#b8ab8c', 'paper', .002, rot=(0, 0, -20)); m.lathe([(0, 0), (.09, 0), (.1, .025), (.085, .03), (.08, .012), (0, .012)], (.42, .12, .42), '#6f7f7a', 'glass', 18)
@neuf('lampadaire')
def lampadaire(m): m.lathe([(0, 0), (.16, 0), (.15, .03), (.05, .06), (.022, .1), (.018, .6), (.03, .64), (.018, .68), (.015, 1.3), (0, 1.31)], (0, 0, 0), BRASS, 'brass', 20); m.lathe([(.21, 1.2), (.2, 1.22), (.13, 1.56), (.12, 1.56), (.19, 1.2)], (0, 0, 0), '#b59a6a', 'cloth', 26, flute=.012); m.ball(.045, (0, 0, 1.33), '#e8d9a8', 'dim', 12); m.tube([(.06, 0, 1.2), (.06, 0, 1.05)], .003, IVORY, 'cloth', 5, 1); m.ball(.012, (.06, 0, 1.04), IVORY)
@neuf('drap', .7)
def drap(m):
    # Quelque chose, sous un drap.
    m.blob([('limb', (0, .16, .3), (0, .16, .98), .28, .2, .8), ('ball', (0, .14, 1.06), .17), ('limb', (-.34, -.05, .5), (.34, -.05, .5), .19, .19), ('limb', (-.36, -.2, .05), (-.33, -.02, .5), .16, .14), ('limb', (.36, -.2, .05), (.33, -.02, .5), .16, .14), ('limb', (-.3, -.24, .1), (.3, -.24, .1), .16, .16), ('limb', (0, -.2, .1), (0, .1, .5), .3, .3)], '#a8a191', 'cloth', .03, 9, 3600, .035, 5, (1, 1, .35))
@neuf('telephone', 1)
def telephone(m):
    m.box((.2, .18, .07), (0, 0, 0), '#161312', 'black', .03, taper=.72, seg=3); m.cyl(.055, .015, (0, -.045, .07), IVORY, 'ceramic', 20, rot=(35, 0, 0)); [m.box((.03, .04, .04), (x, .03, .065), '#161312', 'black', .008) for x in (-.055, .055)]; m.tube([(-.11, .03, .118), (-.07, .03, .13), (.07, .03, .13), (.11, .03, .118)], [.022, .014, .014, .022], '#161312', 'black', 10, 4)
@neuf('plafonnier', 1)
def plafonnier(m): m.cyl(.05, .025, (0, 0, .275), '#2a2320', 'black', 16); m.tube([(0, 0, .28), (.004, 0, .2), (0, 0, .13)], .005, '#181412', 'cloth', 6, 3); m.lathe([(0, .14), (.022, .14), (.03, .12), (.2, .05), (.205, .045), (.195, .045), (.03, .105), (0, .105)], (0, 0, 0), '#4d5a52', 'ceramic', 24); m.lathe([(0, 0), (.02, .004), (.034, .03), (.026, .06), (.014, .085), (.014, .11), (0, .11)], (0, 0, 0), '#ffe2b0', 'glow', 14)
@neuf('fenetre')
def fenetre(m):
    # Largeur 1.1, de .9 à 2.1 m : le cadre, la croisée, un rideau tiré à moitié. Dos au mur.
    for x in (-.55, .55): m.box((.09, .1, 1.3), (x, 0, .86), '#8d8470', 'wood', .012)
    m.box((1.24, .1, .09), (0, 0, 2.1), '#8d8470', 'wood', .012); m.box((1.34, .17, .06), (0, -.03, .82), '#8d8470', 'wood', .015); m.box((.045, .06, 1.2), (0, .01, .9), '#8d8470', 'wood', .008)
    for z in (1.3, 1.72): m.box((1.02, .05, .035), (0, .01, z), '#8d8470', 'wood', .006)
    m.tube([(-.78, -.11, 2.27), (.78, -.11, 2.27)], .014, BRASS, 'brass', 8, 1); [m.ball(.03, (x, -.11, 2.27), BRASS) for x in (-.8, .8)]
    import bmesh
    for s, w in ((-1, .3), (1, .24)):
        bm = bmesh.new(); K, H = 26, 10; g = [[bm.verts.new((s * (.74 - w * (u / K) * (1 - .25 * math.sin(math.pi * v / H))), -.11 + .035 * math.sin(u * 1.45 + v * .12) - .02 * (v / H), 2.27 - 2.1 * v / H)) for v in range(H + 1)] for u in range(K + 1)]
        for u in range(K):
            for v in range(H): bm.faces.new((g[u][v], g[u + 1][v], g[u + 1][v + 1], g[u][v + 1]))
        m.add(bm, '#5b2027', 'velvet', soft=True)
@neuf('entree')
def entree(m):
    # La porte de la rue : pleine, une boîte aux lettres, un oeil.
    m.box((.9, .05, 2.06), (0, 0, 0), '#3a2118', 'varnish', .008)
    for z, h in ((.14, .56), (.82, .1), (1.04, .86)): m.box((.68, .07, h), (0, 0, z), '#4b2c1f', 'varnish', .02)
    m.box((.26, .085, .05), (0, 0, .85), BRASS, 'brass', .008); m.cyl(.016, .09, (0, .045, 1.52), BRASS, 'brass', 12, rot=(90, 0, 0)); [m.ball(.034, (.37, y, 1.02), BRASS, 'brass', 14) for y in (-.07, .07)]
@neuf('mouchoir', 1)
def mouchoir(m): m.cushion((.2, .15, .02), (0, 0, 0), '#cfc6b2', 'cloth', .2, rough=.02); m.box((.05, .01, .004), (.04, -.03, .02), '#7a2430', 'cloth', .001)
@neuf('boite', 1)
def boite(m): m.box((.3, .16, .11), (0, 0, 0), '#4a5348', 'iron', .012); m.box((.31, .17, .03), (0, 0, .11), '#59624f', 'iron', .012); m.tube([(-.07, 0, .14), (-.06, 0, .18), (.06, 0, .18), (.07, 0, .14)], .008, DARK, 'leather'); m.box((.03, .02, .03), (0, -.085, .1), BRASS, 'brass', .004)
@neuf('medaille', 1)
def medaille(m): m.cushion((.2, .15, .03), (0, 0, 0), '#4a1c26', 'velvet', .6); m.cyl(.034, .008, (0, -.02, .03), BRASS, 'gold', 20); m.box((.03, .06, .006), (0, .035, .03), '#7a8fa0', 'cloth', .002)
@neuf('clou', 1)
def clou(m): m.tube([(-.1, 0, .012), (.08, 0, .012)], [.003, .008], '#4b4a4d', 'iron', 6, 1); m.cyl(.018, .006, (.08, 0, .012), '#4b4a4d', 'iron', 8, rot=(0, 90, 0)); m.tube([(-.06, .04, .012), (.1, .06, .012)], [.003, .008], '#5a3a2a', 'iron', 6, 1)
@neuf('ciseaux', 1)
def ciseaux(m):
    for s in (-1, 1): m.box((.16, .016, .005), (-.05, s * .012, .008), '#8f9296', 'silver', .002, rot=(0, 0, s * 9), taper=.7); m.ring(.024, .006, (.06, s * .03, .01), '#17120f', 'black', 18, 6); m.tube([(.0, s * .004, .01), (.04, s * .016, .01)], .006, '#17120f', 'black', 6, 1)
    m.cyl(.007, .012, (0, 0, .004), BRASS, 'brass', 10)
@neuf('miroir', 1)
def miroir(m): m.lathe([(0, 0), (.07, 0), (.075, .006), (.07, .014), (0, .012)], (0, .03, .004), '#6a5a34', 'brass', 24, scale=(.85, 1.1, 1)); m.cyl(.055, .003, (0, .03, .018), '#9fb0b4', 'silver', 24); m.tube([(0, -.05, .01), (0, -.17, .01)], [.009, .012], '#6a5a34', 'brass')
@neuf('boutons', 1)
def boutons(m):
    m.lathe([(0, 0), (.045, 0), (.05, .01), (.05, .08), (.04, .095), (.04, .1), (.037, .1), (.036, .012), (0, .012)], (0, 0, 0), '#7f9a94', 'glass', 18); r = random.Random(4)
    for k in range(26): m.cyl(.011, .004, (r.uniform(-.026, .026), r.uniform(-.026, .026), .014 + k * .0022), r.choice(['#8a2f2a', '#d8c9a0', '#2f4f6a', '#1a1512', '#b58a3a']), 'ceramic', 8, .001, rot=(r.uniform(-30, 30), r.uniform(-30, 30), 0))
@neuf('cahier', 1)
def cahier(m): m.box((.22, .3, .008), (0, 0, 0), '#22344a', 'leather', .003); m.box((.205, .285, .012), (0, 0, .008), '#d9d2bd', 'paper', .002); m.tube([(.13, -.1, .012), (.15, .06, .012)], .005, '#a5762c', 'wood', 6, 1)
@neuf('lampe', 1)
def lampe(m): m.cyl(.018, .13, (0, 0, 0), '#1a1a1c', 'black', 14); m.lathe([(.018, 0), (.03, .03), (.032, .06), (.028, .06), (0, .05)], (0, 0, .13), '#1a1a1c', 'black', 16); m.cyl(.026, .003, (0, 0, .185), '#fff1cf', 'glow', 14)
@neuf('cartons')
def cartons(m):
    for x, y, z, w, h, a in ((0, 0, 0, .52, .4, 6), (.03, .02, .4, .42, .3, -12), (-.4, -.1, 0, .3, .26, 25)): m.box((w, w * .8, h), (x, y, z), '#8f6f49', 'paper', .008, rot=(0, 0, a)); m.box((.05, w * .8 + .004, h + .004), (x, y, z), '#b59b6d', 'paper', .002, rot=(0, 0, a))
@neuf('vendre', 1)
def vendre(m): m.box((.05, .05, 1.5), (-.32, 0, 0), '#8a8170', 'wood', .006); m.box((.05, .05, 1.5), (.32, 0, 0), '#8a8170', 'wood', .006); m.box((.9, .03, .6), (0, -.04, .88), '#d8d2c2', 'paper', .006); m.box((.82, .01, .2), (0, -.06, 1.22), '#c8364f', 'paper', .002)
TOUT = {**{k: (props.MAKERS[a][0], g) for k, (a, g) in VIEUX.items()}, **NEUF}
COMPTE = dict(chaudiere=2000, etagere=2200, lustre=1700, porte=1300, statue=2400, lit=1900, cuisiniere=1700, piano=1700, roulant=1900, fenetre=1000, bureau=1500, drap=1700, canape=1700, plante=1700, armoire=1400, fauteuil=1400, cadre=700, radiateur=800, horloge=1300, baignoire=1500, wc=1200, bougie=900, boutons=800, tapis=250, tableau=500, glace=700, plafonnier=500, applique=500, chevet=800, tonneau=700, lavabo=1000)
def fait(noms, cache):
    for nom in noms:
        t = time.time(); lib.reset(); f, garde = TOUT[nom]; m = lib.Model(nom, drown=0, ground=nom not in ('plafonnier', 'glace', 'tableau', 'applique', 'lustre', 'fenetre', 'porte', 'cadre', 'entree', 'radiateur')); f(m)
        if garde < 1:
            for p in m.parts:
                if len(p['o'].data.polygons) > 90: d = p['o'].modifiers.new('d', 'DECIMATE'); d.ratio = garde; d.use_collapse_triangulate = True; p['o'].modifiers.move(len(p['o'].modifiers) - 1, 0)
        # Une maison entière doit tenir dans un vidéoprojecteur : chaque meuble a son compte.
        dg = bpy.context.evaluated_depsgraph_get(); dg.update(); n = [sum(len(q.vertices) - 2 for q in p['o'].evaluated_get(dg).data.polygons) for p in m.parts]; k = COMPTE.get(nom, 1000) / max(1, sum(n))
        if k < .97:
            for p, x in zip(m.parts, n):
                if x > 40: d = p['o'].modifiers.new('d2', 'DECIMATE'); d.ratio = max(k, 24 / x); d.use_collapse_triangulate = True
        out = lib.finish(m, 24); pickle.dump(out, open(os.path.join(cache, nom + '.part'), 'wb')); print(f"{nom:12} {len(out['verts']):6} {len(out['index']) // 3:6} {time.time() - t:5.1f} s", flush=True)
if __name__ == '__main__':
    cache, noms = os.path.abspath(sys.argv[1]), sys.argv[2:]; os.makedirs(cache, exist_ok=True)
    if noms and noms[0] == '--': fait(noms[1:], cache); sys.exit()
    noms = noms or list(TOUT); j = [subprocess.Popen([sys.executable, __file__, cache, '--', *noms[i::4]]) for i in range(min(4, len(noms)))]; sys.exit(any(x.wait() for x in j))
