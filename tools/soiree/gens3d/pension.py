"""« Pension complète » : ce qu'il manque dans l'hôtel. python pension.py CACHE [nom ...] ; sans nom, tout, à quatre.
Les corps : pension_corps.py. La réduction façon vieille console : pension_bas.py."""
import math, os, random, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import vice, bmesh, lib, places, props  # noqa: E402,F401
from mathutils import Vector  # noqa: E402
from props import WOOD, DARK, PALE, BRASS, IVORY, WINE, LINEN, legs  # noqa: E402
# Le nom ici, le nom là-bas.
VIEUX = dict(casier='locker', roulante='wheelchair', brancard='gurney', service='trolley', paravent='screen', laveuse='washer', comptoir='counter', vanne='valve', tuyaux='pipes', colonne='column', tableauclefs='keyboard', candelabre='candelabra', transat='lounger', billard='billiard', neon='tubelight', pharmacie='cabinet', cheval='horse', cireA='waxA', cireB='waxB', cireC='waxC', disjoncteur='breaker', perfusion='drip', reveil='alarm', boitemusique='musicbox')
NEUF = {}
def neuf(f): NEUF[f.__name__] = (f, 1); return f
def drape(m, prof, tint, plis=9, k=.12, seg=36, at=(0, 0, 0), surf='cloth', graine=1, scale=(1, 1, 1)):
    """Du tissu qui tombe : un profil, et des plis qui s'ouvrent vers le bas."""
    h = max(z for _, z in prof); f = lambda a, r, z: (r * (1 + k * min(1, (h - z) / max(.01, h) * 1.4) * (math.sin(a * plis + graine) * .7 + .3 * math.sin(a * (plis * 2 + 1) + graine * 3))), z)
    return m.lathe(prof, at, tint, surf, seg, petals=f, scale=scale)
@neuf
def chariot(m):
    """Le chariot à bagages : une cage dorée, une moquette rouge, des valises, et une manche qui dépasse."""
    m.box((1.35, .66, .09), (0, 0, .2), BRASS, 'brass', .02); m.box((1.26, .58, .03), (0, 0, .29), WINE, 'velvet', .01)
    for x in (-.58, .58):
        for y in (-.24, .24): m.cyl(.085, .05, (x, y - .025, .1), '#17120f', 'black', 14, rot=(90, 0, 0)); m.box((.05, .05, .1), (x, y, .12), BRASS, 'brass', .006)
    for x in (-.62, .62): m.tube([(x, -.3, .28), (x, -.3, 1.45), (x * .7, -.12, 1.78), (x * .45, 0, 1.86)], .02, BRASS, 'brass', 8, 4); m.tube([(x, .3, .28), (x, .3, 1.45), (x * .7, .12, 1.78), (x * .45, 0, 1.86)], .02, BRASS, 'brass', 8, 4)
    m.tube([(-.3, 0, 1.86), (.3, 0, 1.86)], .024, BRASS, 'brass', 8, 1); m.ball(.05, (0, 0, 1.92), BRASS, 'brass', 12)
    for (w, d, h), at, c, r in (((.62, .42, .26), (-.2, 0, .32), '#5a3a24', 3), ((.5, .4, .3), (.33, .02, .32), '#2f3a34', -6), ((.56, .36, .22), (-.16, .02, .58), '#6b1f24', -8), ((.44, .34, .24), (.3, 0, .62), '#7a6a48', 9), ((.4, .3, .18), (-.05, 0, .8), '#26221f', 14)):
        m.box((w, d, h), at, c, 'leather', .03, rot=(0, 0, r)); m.box((w * .22, .03, .03), (at[0], at[1] - d / 2 - .012, at[2] + h * .72), BRASS, 'brass', .006, rot=(0, 0, r)); m.box((.03, d + .01, h + .01), (at[0] - w * .26, at[1], at[2]), DARK, 'leather', .004, rot=(0, 0, r)); m.box((.03, d + .01, h + .01), (at[0] + w * .26, at[1], at[2]), DARK, 'leather', .004, rot=(0, 0, r))
    m.tube([(.12, -.2, .72), (.2, -.36, .66), (.22, -.4, .44)], [.045, .042, .036], '#c9c0ae', 'cloth', 10, 4); m.tube([(.22, -.4, .45), (.225, -.41, .37)], [.026, .034], '#a08a78', 'cloth', 8, 2); [m.tube([(.2 + k * .016, -.41, .38), (.196 + k * .02, -.42 - .01 * k, .29)], [.009, .006], '#a08a78', 'cloth', 6, 2) for k in range(4)]
@neuf
def poupee(m):
    """Assise, en porcelaine, un peu trop grande."""
    drape(m, [(0, .34), (.07, .34), (.09, .24), (.17, .08), (.2, .02), (.19, .0), (0, .01)], '#7a3a44', 8, .1, 24); m.lathe([(0, .3), (.06, .3), (.05, .38), (.03, .41), (0, .41)], (0, 0, 0), '#d8cdb8', 'cloth', 14)
    m.ball(.115, (0, -.01, .52), '#e4d6c4', 'ceramic', 20, (1, .95, 1.08)); m.ball(.125, (0, .025, .545), '#3a2416', 'cloth', 18, (1.02, .95, 1.05)); [m.ball(.05, (s * .1, .03, .44), '#3a2416', 'cloth', 12, (1, 1, 2.1)) for s in (-1, 1)]
    for s in (-1, 1): m.ball(.026, (s * .043, -.106, .535), '#0a0808', 'black', 12, (1.1, .5, 1.25)); m.tube([(s * .06, -.02, .34), (s * .12, -.06, .24), (s * .1, -.14, .17)], [.024, .02, .016], '#e4d6c4', 'ceramic', 8, 3); m.tube([(s * .06, -.12, .05), (s * .07, -.26, .04)], [.034, .026], '#d8cdb8', 'cloth', 8, 2); m.ball(.03, (s * .07, -.28, .05), '#17120f', 'leather', 10, (1, 1, 1.4)); m.ball(.018, (s * .062, -.1, .49), '#c98a7a', 'ceramic', 8, (1, .3, 1))
    m.box((.034, .012, .012), (0, -.122, .468), '#8a2024', 'ceramic', .004)
@neuf
def berceau(m):
    for y in (-.42, .42): m.tube([(-.36, y, .1), (0, y, .02), (.36, y, .1)], .025, WOOD, 'varnish', 8, 5); m.box((.5, .04, .4), (0, y, .16), WOOD, 'varnish', .02, taper=1.25)
    for x in (-.28, .28): m.box((.03, .84, .34), (x, 0, .2), WOOD, 'varnish', .01, rot=(0, 8 if x > 0 else -8, 0))
    m.cushion((.5, .78, .14), (0, 0, .28), '#c9c0ae', 'cloth', .5, rough=.04); m.cushion((.5, .5, .1), (0, -.12, .4), '#5a6a70', 'cloth', .5, rough=.07); drape(m, [(.02, 1.25), (.1, 1.2), (.26, .9), (.34, .5), (.33, .48)], '#b8b0a0', 7, .14, 26, (0, .32, 0)); m.tube([(0, .46, .3), (0, .46, 1.2), (0, .32, 1.28)], .015, BRASS, 'brass', 6, 3)
@neuf
def landau(m):
    for x in (-.33, .33):
        for y in (-.3, .3): m.ring(.17, .014, (x, y, .18), '#17120f', 'black', 20, 6, rot=(0, 90, 0)); [m.tube([(x, y + .16 * math.cos(a), .18 + .16 * math.sin(a)), (x, y - .16 * math.cos(a), .18 - .16 * math.sin(a))], .005, BRASS, 'brass', 5, 1) for a in (0, 1.05, 2.1)]
    m.lathe([(0, .42), (.2, .4), (.36, .55), (.4, .8), (.38, .8), (.33, .58), (0, .5)], (0, 0, 0), '#1f242b', 'leather', 28, scale=(.8, 1.25, 1)); m.lathe([(.4, 0), (.38, .2), (.27, .36), (.1, .43), (0, .44)], (0, .22, .78), '#1b1f25', 'leather', 24, scale=(.78, .8, 1)); m.tube([(-.22, -.5, .74), (-.22, -.78, .98), (.22, -.78, .98), (.22, -.5, .74)], .014, BRASS, 'brass', 8, 4); m.cushion((.46, .6, .1), (0, -.1, .7), '#b9b0a0', 'cloth', .5, rough=.05)
@neuf
def panier(m):
    """Le linge sale, sur roulettes."""
    m.box((1.0, .66, .62), (0, 0, .16), '#8a8370', 'cloth', .03, taper=1.08); m.tube([(-.55, -.37, .8), (.55, -.37, .8), (.55, .37, .8), (-.55, .37, .8), (-.55, -.37, .8)], .02, '#6f7478', 'iron', 8, 1); [m.cyl(.06, .04, (x, y, .06), '#17120f', 'black', 10, rot=(90, 0, 0)) for x in (-.42, .42) for y in (-.26, .28)]
    for i, (x, y, a) in enumerate(((-.2, 0, 20), (.25, .05, -30), (0, -.1, 60))): m.cushion((.6, .5, .26), (x, y, .7 + .05 * i), ('#b9b2a2', '#a39a86', '#c2bcae')[i], 'cloth', .8, (0, 0, a), rough=.13)
    m.cushion((.3, .06, .5), (.3, -.38, .45), '#b9b2a2', 'cloth', .5, (0, 0, 5), rough=.08); m.cushion((.2, .03, .16), (-.1, -.12, .93), '#5a1a18', 'cloth', .5, rough=.05)
@neuf
def rideau(m):
    """Un grand rideau de velours : on peut se mettre derrière."""
    m.tube([(-.85, 0, 2.4), (.85, 0, 2.4)], .022, BRASS, 'brass', 8, 1); [m.ball(.045, (x, 0, 2.4), BRASS) for x in (-.88, .88)]
    bm = bmesh.new(); K, H = 60, 8; g = [[bm.verts.new((-.8 + 1.6 * u / K, .075 * math.sin(u * .82 + .5 * math.sin(v * .5)) * (.6 + .4 * v / H), 2.38 - 2.36 * v / H)) for v in range(H + 1)] for u in range(K + 1)]
    for u in range(K):
        for v in range(H): bm.faces.new((g[u][v], g[u + 1][v], g[u + 1][v + 1], g[u][v + 1]))
    m.add(bm, '#5b1a22', 'velvet', soft=True)
@neuf
def banc(m): m.box((1.6, .38, .05), (0, 0, .42), '#7a6a50', 'wood', .012); [m.box((.05, .34, .42), (x, 0, 0), '#4b4a45', 'iron', .01) for x in (-.66, .66)]; m.box((1.3, .04, .04), (0, 0, .12), '#4b4a45', 'iron', .008)
@neuf
def cabine(m):
    """Une cabine de bain, rideau à moitié tiré."""
    for x in (-.5, .5): m.box((.05, .95, 2.05), (x, 0, .08), '#8fa39c', 'ceramic', .01)
    m.box((1.0, .04, 2.05), (0, .46, .08), '#7d918b', 'ceramic', .008); m.box((1.06, .06, .1), (0, -.46, 2.06), '#5d6f6a', 'iron', .01); m.tube([(-.5, -.44, 2.02), (.5, -.44, 2.02)], .014, '#8f9296', 'silver', 8, 1)
    bm = bmesh.new(); K, H = 30, 6; g = [[bm.verts.new((-.47 + .62 * u / K, -.44 + .035 * math.sin(u * 1.1), 2.0 - 1.72 * v / H)) for v in range(H + 1)] for u in range(K + 1)]
    for u in range(K):
        for v in range(H): bm.faces.new((g[u][v], g[u + 1][v], g[u + 1][v + 1], g[u][v + 1]))
    m.add(bm, '#a8a48c', 'cloth', soft=True); m.box((.8, .3, .04), (0, .28, .44), '#7a6a50', 'wood', .01)
@neuf
def couvert(m):
    """Une assiette, sa cloche, et ce qu'il faut de chaque côté."""
    m.lathe([(0, 0), (.1, 0), (.15, .012), (.155, .016), (.1, .008), (0, .008)], (0, 0, 0), '#ddd6c6', 'ceramic', 24); m.lathe([(.125, .012), (.125, .03), (.115, .08), (.07, .125), (0, .14)], (0, 0, 0), '#b9bcc0', 'silver', 24); m.ball(.016, (0, 0, .155), '#b9bcc0', 'silver', 10); [m.box((.016, .17, .005), (x, 0, 0), '#b9bcc0', 'silver', .002) for x in (-.2, .2, .225)]
@neuf
def banquet(m):
    """La table de la grande salle : une nappe qui descend jusqu'au sol."""
    m.box((3.4, 1.15, .05), (0, 0, .74), '#d3cbb9', 'cloth', .01)
    bm = bmesh.new(); P = [(-1.7, -.575), (1.7, -.575), (1.7, .575), (-1.7, .575)]; pts = [];
    for (x0, y0), (x1, y1) in zip(P, P[1:] + P[:1]): n = int(math.hypot(x1 - x0, y1 - y0) / .07); pts += [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(n)]
    N = len(pts); g = [[bm.verts.new((x * (1 + .03 * v * (1 + .6 * math.sin(i * .9))), y * (1 + .05 * v * (1 + .6 * math.sin(i * .9))), .78 - .74 * v / 3)) for v in range(4)] for i, (x, y) in enumerate(pts)]
    for i in range(N):
        for v in range(3): bm.faces.new((g[i][v], g[i][v + 1], g[(i + 1) % N][v + 1], g[(i + 1) % N][v]))
    m.add(bm, '#cdc4b1', 'cloth', soft=True); r = random.Random(5)
    for k in range(9): m.cushion((r.uniform(.1, .3), r.uniform(.08, .2), .004), (r.uniform(-1.5, 1.5), r.uniform(-.45, .45), .789), '#4a1210', 'cloth', .9)
@neuf
def cocon(m):
    """Un drap noué, suspendu à un crochet. C'est habité."""
    m.tube([(0, 0, 2.6), (0, 0, 2.2), (.04, 0, 2.12), (.05, 0, 2.05), (0, 0, 2.02)], .014, '#4b4a4d', 'iron', 8, 3); drape(m, [(.03, 2.12), (.05, 2.0), (.07, 1.92), (.17, 1.72), (.25, 1.4), (.27, 1.0), (.22, .72), (.1, .55), (0, .52)], '#a39a86', 7, .1, 30); m.ball(.13, (.02, -.13, 1.6), '#a39a86', 'cloth', 14, (.9, .7, 1.2)); m.tube([(-.2, -.12, 1.2), (-.05, -.24, 1.05), (.14, -.18, .98)], [.05, .05, .04], '#a39a86', 'cloth', 8, 3); m.cushion((.16, .04, .24), (.03, -.2, 1.42), '#4a1714', 'cloth', .8, rough=.05); [m.tube([(math.cos(a) * .19, math.sin(a) * .19, 1.72 - .36 * k) for a in [i * .7 for i in range(10)]], .012, '#5a5040', 'cloth', 6, 1) for k in range(3)]
@neuf
def ascenseur(m):
    """La cage, tout au bout : une grille dorée, et du noir derrière."""
    m.box((1.9, .12, .3), (0, 0, 2.2), BRASS, 'brass', .03); [m.box((.16, .16, 2.5), (x, 0, 0), BRASS, 'brass', .03) for x in (-.9, .9)]; m.box((1.7, .02, 2.2), (0, .3, 0), '#060505', 'black', 0, wear=0)
    for k in range(11): m.tube([(-.78 + k * .156, -.02 + .03 * (k % 2), .04), (-.78 + k * .156, -.02 + .03 * (k % 2), 2.18)], .012, BRASS, 'brass', 6, 1)
    for z in range(6):
        for k in range(10): m.tube([(-.78 + k * .156, 0, .3 + z * .34), (-.78 + (k + 1) * .156, 0, .3 + (z + (1 if k % 2 else -1) * .3) * .34)], .008, BRASS, 'brass', 5, 1)
    m.lathe([(0, 0), (.34, 0), (.36, .03), (.3, .05), (0, .05)], (0, -.08, 2.46), '#d9cfb8', 'ceramic', 28, rot=(90, 0, 0)); m.box((.02, .02, .24), (.05, -.16, 2.46), '#17120f', 'black', .004, rot=(0, 40, 0))
@neuf
def buste(m):
    """Un mannequin de couturière, plein d'épingles."""
    m.lathe([(0, 0), (.16, 0), (.15, .03), (.03, .06), (.025, .8), (0, .8)], (0, 0, 0), DARK, 'varnish', 16); m.lathe([(0, .78), (.16, .8), (.19, .92), (.135, 1.08), (.17, 1.28), (.16, 1.4), (.07, 1.47), (.05, 1.54), (0, 1.55)], (0, 0, 0), '#a08a66', 'cloth', 22, scale=(1.08, .78, 1)); m.ball(.03, (0, 0, 1.57), DARK, 'varnish', 10); r = random.Random(3); [m.ball(.008, (.17 * math.sin(a) * 1.0, -.125 * math.cos(a), z), '#8a2024', 'ceramic', 6) for a, z in ((r.uniform(-1, 1), r.uniform(.9, 1.35)) for _ in range(16))]
@neuf
def ours(m):
    """Un ours en peluche. Il a un œil de trop."""
    m.ball(.16, (0, 0, .16), '#6a4a2c', 'cloth', 16, (1, .9, 1.1)); m.ball(.13, (0, -.02, .4), '#6a4a2c', 'cloth', 16); [m.ball(.045, (s * .1, 0, .5), '#6a4a2c', 'cloth', 10, (1, .6, 1)) for s in (-1, 1)]; m.ball(.055, (0, -.13, .37), '#9a7a50', 'cloth', 12); m.ball(.02, (0, -.18, .39), '#0d0a08', 'black', 8)
    for x, z in ((-.045, .44), (.05, .435), (.004, .475)): m.ball(.018, (x, -.125, z), '#0d0a08', 'black', 8)
    for s in (-1, 1): m.tube([(s * .13, -.02, .26), (s * .2, -.1, .16)], [.05, .042], '#6a4a2c', 'cloth', 8, 2); m.tube([(s * .08, -.08, .06), (s * .11, -.24, .06)], [.06, .055], '#6a4a2c', 'cloth', 8, 2)
    m.tube([(-.02, -.146, .24), (.01, -.15, .06)], .006, '#c8bfa8', 'cloth', 4, 1)
@neuf
def pile(m): m.cyl(.03, .1, (0, 0, 0), '#2c4f6a', 'iron', 12); m.cyl(.031, .03, (0, 0, .07), '#c9a24a', 'iron', 12); m.cyl(.01, .012, (0, 0, .1), '#b9bcc0', 'silver', 8)
@neuf
def fiole(m): m.lathe([(0, 0), (.04, 0), (.045, .02), (.045, .08), (.016, .11), (.016, .14), (.02, .145), (0, .145)], (0, 0, 0), '#7a2a1c', 'glass', 14); m.box((.05, .02, .045), (0, -.035, .025), '#d9cfb8', 'paper', .002); m.cyl(.014, .02, (0, 0, .143), PALE, 'wood', 8)
@neuf
def pancarte(m): m.box((.1, .006, .24), (0, 0, 0), '#b32030', 'paper', .002); m.ring(.036, .008, (0, 0, .2), '#d9cfb8', 'paper', 16, 6, rot=(90, 0, 0)); m.box((.076, .008, .06), (0, -.001, .04), '#d9cfb8', 'paper', .002)
@neuf
def sou(m): m.cyl(.035, .008, (0, 0, .03), '#c9a24a', 'gold', 14, rot=(90, 0, 0))
@neuf
def note(m): m.box((.16, .004, .21), (0, 0, 0), '#cfc6ae', 'paper', .001); [m.box((.11 - .02 * (k % 2), .006, .008), (-.008 * (k % 2), 0, .03 + k * .03), '#3a3026', 'paper', 0) for k in range(5)]
@neuf
def sonnette(m): m.cyl(.06, .015, (0, 0, 0), '#17120f', 'black', 18); m.lathe([(.055, .018), (.052, .035), (.03, .06), (0, .066)], (0, 0, 0), BRASS, 'gold', 20); m.cyl(.008, .015, (0, 0, .066), BRASS, 'brass', 8)
@neuf
def levier(m): m.box((.26, .1, .42), (0, 0, 0), '#4a5348', 'iron', .015); m.box((.05, .03, .26), (0, -.06, .08), '#0d0d0d', 'black', .004); m.tube([(0, -.06, .2), (0, -.2, .34)], .016, '#8f9296', 'iron', 8, 1); m.ball(.035, (0, -.21, .35), '#b32030', 'ceramic', 12); [m.ball(.014, (x, -.055, .38), c, 'ceramic', 8) for x, c in ((-.08, '#2f7a3a'), (.08, '#b32030'))]
vice.TOUT.update({**{k: (props.MAKERS[a][0], 1) for k, a in VIEUX.items()}, **NEUF}); vice.COMPTE.update({k: 6000 for k in [*VIEUX, *NEUF]})
if __name__ == '__main__':
    cache, noms = os.path.abspath(sys.argv[1]), sys.argv[2:]; os.makedirs(cache, exist_ok=True)
    if noms and noms[0] == '--': vice.fait(noms[1:], cache); sys.exit()
    noms = noms or [*VIEUX, *NEUF]; j = [subprocess.Popen([sys.executable, __file__, cache, '--', *noms[i::4]]) for i in range(min(4, len(noms)))]; sys.exit(any(x.wait() for x in j))
