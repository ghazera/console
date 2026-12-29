"""« La dernière minute » : la maison, ce qu'on y ouvre, ce qu'on y prend. Des couleurs à plat, l'encre se fait à l'écran.
python minute.py CACHE [nom ...] ; sans nom, tout, à quatre. Les gens : minute_gens.py. L'assemblage : minute_monte.py"""
import math, os, pickle, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ICI, os.environ.get('MORTES') or os.path.join(ICI, '..', '..', 'mortes-eaux')]
import bpy, bmesh, numpy as np, lib  # noqa: E402
from mathutils import noise, Vector  # noqa: E402
BOIS, BRUN, MIEL, CREME, BLANC, SALE, ROUGE, SARCELLE, BLEU, PRUNE, VERT, GRIS, FER, OR, NOIR, ROSE, MOUTARDE = '#a5613a', '#6f3f28', '#d29a58', '#efe0c0', '#e9e4d6', '#cfc7b2', '#b23a30', '#4a8a86', '#3f6a96', '#5c3b60', '#5f7d4a', '#7f8895', '#565d6b', '#d9a93c', '#221b28', '#e08aa6', '#d6a03a'
CHOSES = {}
def chose(f): CHOSES[f.__name__] = f; return f
class Piece(lib.Model):
    """Un modèle, et ses morceaux qui bougent : chacun sa charnière ou sa glissière."""
    def __init__(self, nom, bones=None): super().__init__(nom, 0., True, bones); self.mobiles, self.g, self.no, self.fige = [], None, 0, None
    def add(self, bm, tint, surface, **k):
        gr = k.pop('id', None); o = super().add(bm, tint, surface, **k); self.no += 1; p = self.parts[-1]; p['id'] = gr or self.no; p['mobile'] = len(self.mobiles) if self.fige else 0; return o
    def box(self, size, at=(0, 0, 0), tint='#ffffff', surface='wood', bevel=.012, rot=None, taper=1., seg=1, **k):
        w, d, h = size; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: s = taper if v.co.z > 0 else 1; v.co = Vector((v.co.x * w * s, v.co.y * d * s, (v.co.z + .5) * h))
        b = min(bevel, min(w, d, h) * .4)
        if b >= .012: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.6, affect='EDGES')
        lib.place(bm, at, rot); return self.add(bm, tint, surface, **k)
    def blob(self, *a, **k): i = k.pop('id', None); o = super().blob(*a, **k); self.parts[-1]['id'] = i or self.parts[-1]['id']; return o
    def bouge(self, sorte, pivot):
        """sorte : g(auche), d(roite), t(iroir), h(aut), b(as), r(ideau)."""
        m = self
        class C:
            def __enter__(s): m.mobiles.append((sorte, pivot)); m.fige = True
            def __exit__(s, *a): m.fige = None
        return C()
def bx(m, w, d, h, x, y, z, c, s='wood', b=.018, r=None, t=1., **k): return m.box((w, d, h), (x, y, z), c, s, b, rot=r, taper=t, seg=1, **k)
def pieds(m, w, d, h, c, e=.05, z=0): [bx(m, e, e, h, sx * (w / 2 - e / 2 - .01), sy * (d / 2 - e / 2 - .01), z, c, t=1.25) for sx in (-1, 1) for sy in (-1, 1)]
def bouton(m, x, y, z, c=OR, r=.022): m.ball(r, (x, y, z), c, 'brass', 10)
def poignee(m, x, y, z, l=.14, c=FER, vert=False): m.tube([(x - l / 2, y + .02, z), (x - l / 2, y - .025, z), (x + l / 2, y - .025, z), (x + l / 2, y + .02, z)] if not vert else [(x, y + .02, z - l / 2), (x, y - .03, z - l / 2), (x, y - .03, z + l / 2), (x, y + .02, z + l / 2)], .011, c, 'iron', 6, 1)
def creux(m, w, d, h, x, y, z, c, fond=NOIR, e=.03, devant=True):
    """Une boîte ouverte devant : on voit dedans."""
    bx(m, w, d, e, x, y, z, c, b=.008); bx(m, w, d, e, x, y, z + h - e, c, b=.008); bx(m, e, d, h, x - w / 2 + e / 2, y, z, c, b=.008); bx(m, e, d, h, x + w / 2 - e / 2, y, z, c, b=.008); bx(m, w - .01, .02, h - .01, x, y + d / 2 - .012, z + .005, fond, b=0)
# --- Ce qui s'ouvre -------------------------------------------------------------------------------------------------------------------
def tiroirs(m, w, d, l, c, bord, b=OR, x=0, y=0):
    for z, h in l:
        with m.bouge('t', (x, y - d / 2, z)):
            bx(m, w - .06, .03, h - .02, x, y - d / 2 - .012, z + .01, c, b=.012); bx(m, w - .16, .012, h - .1, x, y - d / 2 - .03, z + .05, bord, b=.004); [bouton(m, x + s * w * .22, y - d / 2 - .045, z + h / 2, b) for s in (-1, 1)]
            bx(m, w - .1, d - .08, .015, x, y - .02, z + .025, BRUN, b=0); [bx(m, .015, d - .08, h * .6, x + s * (w / 2 - .055), y - .02, z + .025, BRUN, b=0) for s in (-1, 1)]; bx(m, w - .1, .015, h * .6, x, y + d / 2 - .07, z + .025, BRUN, b=0)
@chose
def commode(m):
    creux(m, .98, .5, .78, 0, 0, .1, BOIS); pieds(m, .98, .5, .12, BRUN); bx(m, 1.06, .56, .05, 0, 0, .88, BRUN); tiroirs(m, .98, .5, [(.13, .24), (.37, .24), (.61, .24)], MIEL, BOIS)
@chose
def frigo(m):
    creux(m, .74, .62, 1.42, 0, 0, .1, '#a9c9c2', '#dfeae6', .05); bx(m, .74, .62, .36, 0, 0, 1.52, '#a9c9c2', b=.07); bx(m, .7, .56, .1, 0, .02, 0, FER, b=.01); [bx(m, .62, .5, .012, 0, .03, z, '#eef6f4', 'glass', 0) for z in (.5, .86, 1.2)]; m.cyl(.05, .02, (0, .2, 1.44), '#fff4c0', 'glow', 10); bx(m, .7, .04, .32, 0, -.33, 1.54, '#94b8b0', b=.03); poignee(m, -.27, -.35, 1.68, .14, FER, True)
    with m.bouge('d', (.36, -.31, 0)): bx(m, .73, .06, 1.4, 0, -.345, .11, '#a9c9c2', b=.03); poignee(m, -.29, -.38, .95, .3, FER, True); [bx(m, .5, .09, .05, .02, -.28, z, '#eef6f4', b=.01) for z in (.4, .8, 1.15)]; bx(m, .13, .01, .16, .1, -.38, 1.1, '#f4e6b0', b=0, r=(0, 6, 0)); bx(m, .1, .01, .1, -.06, -.38, .9, ROSE, b=0, r=(0, -9, 0)); m.ball(.018, (.1, -.385, 1.24), ROUGE, 'ceramic', 8)
@chose
def armoire(m):
    creux(m, 1.24, .6, 2.0, 0, 0, .08, BRUN); pieds(m, 1.2, .56, .1, '#4f2c1c'); bx(m, 1.36, .68, .07, 0, 0, 2.08, BRUN); bx(m, .7, .5, .12, 0, 0, 2.15, BRUN, b=.05, t=.7); m.tube([(-.58, .02, 1.82), (.58, .02, 1.82)], .014, OR, 'brass', 6, 1)
    for x, c, h in ((-.44, '#4b5a6e', .85), (-.3, '#8a4a3a', 1.0), (.36, '#6d6a4a', .9), (.48, '#4a3a55', 1.05)): m.cushion((.1, .36, h), (x, .06, 1.78 - h), c, 'cloth', .3); m.tube([(x, .02, 1.74), (x, .02, 1.84)], .006, FER, 'iron', 4, 1)
    for s, k in ((-1, 'g'), (1, 'd')):
        with m.bouge(k, (s * .6, -.3, 0)): bx(m, .6, .04, 1.94, s * .305, -.32, .11, BOIS, b=.012); [bx(m, .4, .014, h, s * .305, -.345, z, MIEL, b=.006) for z, h in ((.24, .7), (1.08, .82))]; bouton(m, s * .06, -.36, 1.02)
@chose
def buffet(m):
    creux(m, 1.44, .5, .78, 0, 0, .1, BOIS); bx(m, .03, .46, .74, 0, 0, .12, BOIS, b=0); pieds(m, 1.44, .5, .12, BRUN); bx(m, 1.54, .56, .05, 0, 0, .88, BRUN)
    for s, k in ((-1, 'g'), (1, 'd')):
        with m.bouge(k, (s * .7, -.25, 0)): bx(m, .68, .035, .74, s * .35, -.268, .12, MIEL, b=.01); bx(m, .46, .014, .52, s * .35, -.29, .23, BOIS, b=.006); m.lathe([(0, 0), (.09, .004), (0, .012)], (s * .35, -.3, .49), BRUN, 'wood', 10, rot=(90, 0, 0)); bouton(m, s * .07, -.3, .52)
@chose
def evier(m):
    creux(m, 1.24, .6, .8, 0, 0, .06, '#c9d6c4'); bx(m, 1.2, .5, .08, 0, .03, 0, FER, b=0); bx(m, 1.32, .66, .05, 0, 0, .86, '#c8cdd4', 'iron', .015); bx(m, .5, .4, .02, .16, -.02, .905, '#8f98a4', 'iron', .004); m.tube([(.16, .24, .9), (.16, .24, 1.2), (.16, .12, 1.28), (.16, .02, 1.2)], .018, GRIS, 'silver', 8, 3); m.cyl(.13, .015, (-.4, 0, .91), BLANC, 'ceramic', 12); m.cyl(.12, .015, (-.4, .01, .93), SARCELLE, 'ceramic', 12); m.lathe([(0, 0), (.05, 0), (.06, .1), (.055, .1), (.045, .01)], (-.14, .1, .91), ROUGE, 'ceramic', 10)
    m.tube([(.16, .1, .86), (.16, .1, .5), (.1, .2, .4), (.1, .26, .4)], .03, SALE, 'ceramic', 6, 3)
    for s, k in ((-1, 'g'), (1, 'd')):
        with m.bouge(k, (s * .6, -.3, 0)): bx(m, .59, .035, .76, s * .305, -.318, .08, '#dfe6d2', b=.012); poignee(m, s * .1, -.335, .7, .12, FER, True)
@chose
def four(m):
    creux(m, .64, .58, .62, 0, 0, .12, BLANC, '#2a2024', .05); bx(m, .64, .6, .14, 0, 0, 0, FER, b=.01); bx(m, .66, .62, .17, 0, 0, .74, BLANC, b=.02); bx(m, .66, .06, .22, 0, .28, .91, BLANC, b=.02); [m.cyl(.09, .015, (x, y, .915), NOIR, 'black', 12) for x in (-.15, .15) for y in (-.13, .13)]; [m.cyl(.028, .03, (x, -.31, .83), NOIR, 'black', 8, rot=(90, 0, 0)) for x in (-.22, -.1, .02, .14, .25)]; bx(m, .54, .46, .01, 0, 0, .4, GRIS, 'iron', 0)
    with m.bouge('b', (0, -.29, .14)): bx(m, .6, .045, .56, 0, -.31, .15, BLANC, b=.02); bx(m, .38, .012, .26, 0, -.335, .28, '#3a2f3a', 'glass', .01); poignee(m, 0, -.335, .64, .4)
@chose
def coffre(m):
    for w, d, x, y in ((.94, .03, 0, -.235), (.94, .03, 0, .235), (.03, .47, -.455, 0), (.03, .47, .455, 0)): bx(m, w, d, .42, x, y, .02, ROUGE, b=.01)
    bx(m, .9, .46, .02, 0, 0, .02, '#4a1f1c', b=0); [bx(m, .06, .52, .42, x, 0, .02, OR, b=.01) for x in (-.36, .36)]; m.lathe([(0, 0), (.09, 0), (.09, .01), (0, .01)], (0, -.255, .24), MOUTARDE, 'wood', 5, rot=(90, 0, 0))
    with m.bouge('h', (0, .25, .44)): bx(m, .98, .54, .12, 0, 0, .44, '#c94a3a', b=.045); [bx(m, .06, .56, .13, x, 0, .44, OR, b=.03) for x in (-.36, .36)]; bx(m, .1, .03, .1, 0, -.28, .4, OR, 'brass', .01)
@chose
def congelo(m):
    for w, d, x, y in ((1.14, .06, 0, -.3), (1.14, .06, 0, .3), (.06, .6, -.54, 0), (.06, .6, .54, 0)): bx(m, w, d, .74, x, y, .06, BLANC, b=.02)
    bx(m, 1.1, .6, .04, 0, 0, .06, '#bfe0ea', b=0); bx(m, 1.04, .5, .3, 0, 0, .1, '#e8f6fa', 'cloth', .03); bx(m, 1.0, .5, .07, 0, 0, 0, FER, b=0); bx(m, .2, .01, .05, .36, -.335, .16, SARCELLE, b=0); m.ball(.014, (.2, -.335, .185), '#7de08a', 'glow', 8)
    with m.bouge('h', (0, .33, .8)): bx(m, 1.18, .68, .08, 0, 0, .8, '#f3efe4', b=.03); poignee(m, 0, -.35, .84, .22)
@chose
def laveuse(m):
    creux(m, .64, .58, .86, 0, 0, .02, BLANC, '#8f98a4', .04); bx(m, .66, .62, .04, 0, 0, .87, '#cfd6da'); bx(m, .62, .03, .14, 0, -.295, .72, '#cfd6da', b=.01); bx(m, .62, .03, .14, 0, -.295, .04, BLANC, b=.01); [bx(m, .1, .03, .56, s * .26, -.295, .17, BLANC, b=.01) for s in (-1, 1)]; m.cyl(.035, .03, (.2, -.31, .79), FER, 'iron', 10, rot=(90, 0, 0)); bx(m, .2, .012, .07, -.16, -.315, .755, NOIR, b=0); m.ring(.21, .035, (0, -.3, .45), GRIS, 'iron', 20, 6, rot=(90, 0, 0)); m.cushion((.4, .36, .2), (0, 0, .24), '#8a9ab8', 'cloth', .8, rough=.08)
    with m.bouge('g', (-.22, -.32, 0)): m.ring(.19, .032, (0, -.335, .45), '#aeb8c0', 'silver', 20, 6, rot=(90, 0, 0)); m.lathe([(0, .05), (.1, .035), (.17, 0)], (0, -.335, .45), '#8fc0cc', 'glass', 14, rot=(90, 0, 0)); bx(m, .05, .03, .1, .2, -.36, .4, FER)
@chose
def etabli(m):
    bx(m, 1.64, .64, .08, 0, 0, .8, MIEL); pieds(m, 1.6, .6, .8, BRUN, .09); bx(m, 1.4, .5, .03, 0, 0, .22, BRUN); creux(m, .7, .5, .2, .3, 0, .6, BOIS); bx(m, .16, .2, .14, -.62, -.18, .88, SARCELLE, 'iron', .02); m.cyl(.03, .1, (-.62, -.3, .95), GRIS, 'iron', 10, rot=(90, 0, 0)); m.tube([(-.2, .1, .89), (.02, -.02, .89)], .014, MIEL, 'wood', 6, 1); bx(m, .1, .04, .03, -.22, .11, .88, FER, 'iron', .006, r=(0, 0, 30)); [m.cyl(.06, .14, (x, .1, .25), c, 'iron', 10) for x, c in ((-.5, ROUGE), (-.3, BLEU), (-.1, MOUTARDE))]
    tiroirs(m, .7, .5, [(.6, .2)], MIEL, BOIS, FER, .3)
@chose
def bureau(m):
    bx(m, 1.5, .74, .05, 0, 0, .74, BRUN); creux(m, .46, .66, .68, .46, 0, .06, BOIS); bx(m, .05, .66, .7, -.68, 0, .04, BOIS); bx(m, 1.1, .03, .4, -.12, .3, .3, BOIS); m.cyl(.09, .02, (-.5, .12, .79), VERT, 'iron', 12); m.tube([(-.5, .12, .8), (-.52, .14, 1.0), (-.42, .06, 1.14)], .012, OR, 'brass', 6, 3); m.lathe([(.1, 0), (.045, .09), (.02, .1)], (-.38, .02, 1.05), VERT, 'iron', 12, rot=(0, 24, 0)); bx(m, .34, .24, .03, .05, -.06, .79, ROUGE, 'paper', .004, r=(0, 0, 9)); bx(m, .32, .22, .03, .06, -.05, .82, SARCELLE, 'paper', .004, r=(0, 0, -6)); m.cyl(.035, .1, (.3, .16, .79), FER, 'iron', 8)
    tiroirs(m, .46, .66, [(.08, .2), (.29, .2), (.5, .2)], MIEL, BOIS, OR, .46)
@chose
def chevet(m):
    creux(m, .48, .42, .46, 0, 0, .1, PRUNE); pieds(m, .48, .42, .12, '#3a2540', .04); bx(m, .54, .48, .04, 0, 0, .56, '#46304a'); m.lathe([(0, 0), (.06, 0), (.065, .02), (.02, .05), (.018, .16), (0, .16)], (.06, .04, .6), OR, 'brass', 12); m.lathe([(.12, 0), (.07, .15)], (.06, .04, .72), CREME, 'cloth', 12); bx(m, .1, .07, .09, -.13, 0, .6, ROUGE, b=.02)
    tiroirs(m, .48, .42, [(.14, .2), (.34, .2)], '#7a5580', PRUNE)
def matelas(m, w, l, z, c, tete, coul):
    bx(m, w, l, .1, 0, 0, z - .1, BRUN); [bx(m, .08, .08, z - .04, sx * (w / 2 - .05), sy * (l / 2 - .06), 0, BRUN) for sx in (-1, 1) for sy in (-1, 1)]; m.cushion((w - .04, l - .06, .24), (0, 0, z), BLANC, 'cloth', .25); bx(m, w + .06, .07, tete, 0, l / 2 + .02, .1, coul, b=.03); m.cushion((w * .42, .34, .14), (-w * .23 if w > 1.2 else 0, l / 2 - .26, z + .2), BLANC, 'cloth', .8); w > 1.2 and m.cushion((w * .42, .34, .14), (w * .23, l / 2 - .28, z + .2), BLANC, 'cloth', .8); m.cushion((w + .06, l * .68, .16), (0, -l * .15, z + .13), c, 'cloth', .35, rough=.05)
def draps(m, w, l, z, c):
    """Le drap qui pend au pied du lit : on le soulève."""
    with m.bouge('h', (0, -l / 2 - .03, z + .1)):
        bm = bmesh.new(); K, H = 26, 5; g = [[bm.verts.new((-w / 2 + w * u / K, -l / 2 - .045 - .03 * math.sin(u * 1.3) * (v / H), z + .14 - (z + .1) * v / H)) for v in range(H + 1)] for u in range(K + 1)]
        for u in range(K):
            for v in range(H): bm.faces.new((g[u][v], g[u][v + 1], g[u + 1][v + 1], g[u + 1][v]))
        m.add(bm, c, 'cloth', soft=True)
@chose
def lit(m): matelas(m, 1.5, 2.06, .4, '#8a4f6a', 1.15, BRUN); draps(m, 1.52, 2.06, .4, '#a5647f')
@chose
def petitlit(m): matelas(m, .96, 1.86, .38, '#4f86a0', .85, MOUTARDE); draps(m, .98, 1.86, .38, '#64a0b8'); m.ball(.09, (.2, .55, .7), '#b98a5a', 'cloth', 12); [m.ball(.035, (.2 + s * .07, .56, .78), '#b98a5a', 'cloth', 8) for s in (-1, 1)]; [m.ball(.012, (.2 + s * .03, .465, .72), NOIR, 'black', 6) for s in (-1, 1)]
@chose
def baignoire(m):
    m.lathe([(0, .12), (.26, .12), (.33, .3), (.36, .56), (.4, .57), (.37, .52), (.36, .3), (.28, .08), (0, .08)], (0, 0, 0), BLANC, 'ceramic', 24, scale=(2.1, .98, 1)); [m.ball(.05, (sx * .5, sy * .22, .05), OR, 'brass', 8) for sx in (-1, 1) for sy in (-1, 1)]; m.tube([(-.86, .3, .5), (-.86, .3, 1.95), (-.6, .2, 2.02)], .015, GRIS, 'silver', 6, 3); m.lathe([(0, 0), (.09, -.03), (.09, -.04)], (-.58, .2, 2.03), GRIS, 'silver', 12); m.tube([(-.9, -.4, 2.0), (.9, -.4, 2.0)], .013, FER, 'iron', 6, 1); m.cyl(.62, .01, (0, 0, .3), '#7fa6a0', 'glass', 20, scale=(1.05, .5, 1))
    with m.bouge('r', (.86, -.4, 0)):
        bm = bmesh.new(); K, H = 44, 6; g = [[bm.verts.new((-.84 + 1.7 * u / K, -.4 + .035 * math.sin(u * 1.15) * (.7 + .5 * v / H), 1.99 - 1.75 * v / H)) for v in range(H + 1)] for u in range(K + 1)]
        for u in range(K):
            for v in range(H): bm.faces.new((g[u][v], g[u][v + 1], g[u + 1][v + 1], g[u + 1][v]))
        m.add(bm, '#d9c46a', 'cloth', soft=True)
@chose
def pharmacie(m):
    creux(m, .5, .16, .6, 0, 0, 1.25, BLANC, SALE, .025); bx(m, .46, .12, .01, 0, 0, 1.55, BLANC, b=0); [m.cyl(.025, h, (x, 0, 1.56), c, 'ceramic', 8) for x, h, c in ((-.16, .1, ROUGE), (-.08, .14, SARCELLE), (.02, .09, MOUTARDE))]
    with m.bouge('g', (-.25, -.08, 0)): bx(m, .5, .03, .6, 0, -.095, 1.25, BLANC, b=.012); bx(m, .4, .01, .48, 0, -.114, 1.31, '#b8d0d0', 'glass', .004); m.tube([(-.13, -.12, 1.7), (.02, -.12, 1.52), (-.02, -.12, 1.4)], .004, FER, 'iron', 4, 1)
@chose
def comptoir(m):
    creux(m, 1.7, .5, .98, 0, 0, .04, BRUN, '#2a1712'); bx(m, .03, .46, .9, 0, 0, .06, BRUN, b=0); bx(m, 1.86, .66, .07, 0, -.02, 1.02, BOIS, b=.03); m.tube([(-.86, -.38, .18), (.86, -.38, .18)], .02, OR, 'brass', 8, 1); [m.lathe([(0, 0), (.035, 0), (.038, .16), (.014, .22), (.014, .3), (0, .3)], (x, .08, 1.09), c, 'glass', 10) for x, c in ((-.7, VERT), (-.56, '#8a4a2a'), (.62, SARCELLE), (.74, ROUGE))]
    for s, k in ((-1, 'g'), (1, 'd')):
        with m.bouge(k, (s * .83, -.25, 0)): bx(m, .8, .04, .92, s * .415, -.27, .07, ROUGE, 'leather', .015); [m.ball(.016, (s * (.12 + .195 * i), -.295, .2 + .22 * j + .11 * (i % 2)), OR, 'brass', 6) for i in range(4) for j in range(3)]; bouton(m, s * .06, -.3, .5)
@chose
def poubelle(m):
    m.lathe([(0, .02), (.17, .02), (.2, .56), (.18, .56), (.155, .05), (0, .05)], (0, 0, 0), GRIS, 'iron', 16); [m.ring(r, .008, (0, 0, z), FER, 'iron', 16, 5) for r, z in ((.178, .16), (.192, .4))]; bx(m, .1, .06, .02, 0, -.21, .03, NOIR)
    with m.bouge('h', (0, .2, .57)): m.lathe([(.215, .0), (.21, .03), (.12, .09), (0, .1)], (0, 0, .57), '#98a2ae', 'iron', 16); m.ball(.025, (0, 0, .68), NOIR, 'black', 8)
@chose
def horloge(m):
    bx(m, .56, .36, .14, 0, 0, 0, BRUN); creux(m, .42, .28, 1.14, 0, 0, .14, BOIS); bx(m, .54, .34, .5, 0, 0, 1.28, BRUN); bx(m, .3, .2, .16, 0, 0, 1.78, BRUN, b=.06, t=.4); m.cyl(.19, .015, (0, -.165, 1.53), CREME, 'ceramic', 20, rot=(90, 0, 0)); m.tube([(0, -.19, 1.53), (.05, -.19, 1.66)], .008, NOIR, 'black', 4, 1); m.tube([(0, -.19, 1.53), (-.1, -.19, 1.55)], .008, NOIR, 'black', 4, 1); [m.ball(.01, (.16 * math.sin(a), -.183, 1.53 + .16 * math.cos(a)), NOIR, 'black', 5) for a in (i * math.tau / 12 for i in range(12))]; m.tube([(0, 0, 1.2), (.03, 0, .7)], .006, OR, 'brass', 4, 1); m.cyl(.07, .02, (.03, 0, .62), OR, 'gold', 14, rot=(90, 0, 0))
    with m.bouge('g', (-.21, -.14, 0)): [bx(m, w, .03, h, x, -.155, z, MIEL, b=.008) for w, h, x, z in ((.06, 1.1, -.18, .16), (.06, 1.1, .18, .16), (.42, .06, 0, .16), (.42, .06, 0, 1.2))]; bouton(m, .18, -.18, .7)
@chose
def malle(m):
    for w, d, x, y in ((.84, .03, 0, -.215), (.84, .03, 0, .215), (.03, .43, -.405, 0), (.03, .43, .405, 0)): bx(m, w, d, .36, x, y, .02, '#4d5f4a', b=.01)
    bx(m, .8, .42, .02, 0, 0, .02, BRUN, b=0); [bx(m, .07, .47, .37, x, 0, .015, BRUN, b=.01) for x in (-.39, 0, .39)]; bx(m, .2, .012, .12, -.18, -.235, .14, CREME, 'paper', 0, r=(0, 8, 0))
    with m.bouge('h', (0, .23, .38)): bx(m, .88, .47, .1, 0, 0, .38, '#5a6f55', b=.03); [bx(m, .07, .49, .11, x, 0, .38, BRUN, b=.02) for x in (-.39, 0, .39)]; bx(m, .08, .03, .09, .18, -.245, .34, OR, 'brass', .01)
@chose
def bac(m):
    for w, d, x, y in ((.84, .04, 0, -.24), (.84, .04, 0, .24), (.04, .5, -.4, 0), (.04, .5, .4, 0)): [bx(m, w, d, .12, x, y, z, MIEL, b=.01) for z in (.02, .16, .3)]
    bx(m, .8, .46, .1, 0, 0, .02, '#4a3224', b=0); [bx(m, .06, .06, .44, sx * .37, sy * .21, 0, BRUN, b=.006) for sx in (-1, 1) for sy in (-1, 1)]
    with m.bouge('h', (0, .26, .44)): [bx(m, .88, .16, .035, 0, y, .44, MIEL, b=.008) for y in (-.18, 0, .18)]; [bx(m, .07, .5, .03, x, 0, .475, BRUN, b=.006) for x in (-.28, .28)]
@chose
def canape(m):
    bx(m, 1.9, .8, .24, 0, 0, .1, '#7a3f34', 'cloth', .05); [bx(m, .09, .09, .12, sx * .84, sy * .3, 0, BRUN) for sx in (-1, 1) for sy in (-1, 1)]; m.cushion((1.9, .28, .62), (0, .32, .3), '#94503f', 'cloth', .3); [m.cushion((.26, .82, .4), (s * .88, 0, .28), '#94503f', 'cloth', .4) for s in (-1, 1)]; bx(m, 1.5, .6, .02, 0, -.06, .33, '#3a1f1c', b=0)
    for s in (-1, 1):
        with m.bouge('h', (0, .2, .36)): m.cushion((.76, .66, .18), (s * .385, -.08, .34), '#a85c48', 'cloth', .45)
@chose
def meubletele(m):
    creux(m, 1.2, .44, .42, 0, 0, .08, BOIS); pieds(m, 1.2, .44, .1, BRUN); bx(m, .84, .5, .6, 0, .02, .52, '#5a4a4a', b=.05); bx(m, .6, .02, .44, -.09, -.235, .6, '#1d2a2a', 'glass', .03); [m.cyl(.028, .03, (.31, -.25, z), OR, 'brass', 8, rot=(90, 0, 0)) for z in (.98, .88)]; [m.tube([(0, .05, 1.12), (s * .22, .1, 1.5)], .008, GRIS, 'silver', 5, 1) for s in (-1, 1)]; bx(m, .1, .02, .18, .31, -.24, .62, NOIR, b=0)
    for s, k in ((-1, 'g'), (1, 'd')):
        with m.bouge(k, (s * .58, -.22, 0)): bx(m, .57, .03, .38, s * .295, -.235, .1, MIEL, b=.01); bouton(m, s * .06, -.265, .3)
@chose
def voiture(m):
    """Une petite voiture rouge ; c'est le coffre qui s'ouvre."""
    R = '#b8402f'; m.blob([('l', (-.55, -1.5, .5), (-.55, 1.25, .56), .3, .34), ('l', (.55, -1.5, .5), (.55, 1.25, .56), .3, .34), ('l', (0, -1.45, .52), (0, 1.2, .58), .34, .38), ('l', (-.42, -.45, .98), (-.42, .62, 1.0), .26, .28), ('l', (.42, -.45, .98), (.42, .62, 1.0), .26, .28), ('l', (0, -.4, 1.05), (0, .6, 1.08), .26, .28)], R, 'ceramic', .06, 5, 900, id=1)
    [(m.ring(.25, .085, (sx * .78, y, .32), NOIR, 'black', 18, 8, rot=(0, 90, 0)), m.cyl(.16, .06, (sx * .78 - .03, y, .32), GRIS, 'silver', 12, rot=(0, 90, 0))) for sx in (-1, 1) for y in (-1.02, .88)]; bx(m, 1.02, .03, .34, 0, -.7, .94, '#a9c4c4', 'glass', .02, r=(-34, 0, 0)); [bx(m, .02, .86, .28, s * .71, .1, .96, '#a9c4c4', 'glass', .02) for s in (-1, 1)]; [m.ball(.11, (s * .55, -1.78, .56), '#f4e6b0', 'glass', 12, (1, .5, 1)) for s in (-1, 1)]; bx(m, 1.5, .1, .12, 0, -1.8, .3, GRIS, 'silver', .04); bx(m, 1.5, .1, .12, 0, 1.64, .3, GRIS, 'silver', .04); bx(m, 1.1, .5, .4, 0, 1.32, .5, NOIR, b=.02); [m.ball(.08, (s * .6, 1.58, .62), '#e2503a', 'glass', 10, (1, .4, 1)) for s in (-1, 1)]
    with m.bouge('H', (0, .98, 1.02)): bx(m, 1.24, .78, .06, 0, 1.32, .94, R, 'ceramic', .03, r=(-9, 0, 0)); bx(m, 1.2, .06, .36, 0, 1.66, .56, R, 'ceramic', .03); bx(m, .34, .02, .1, 0, 1.7, .66, CREME, b=0)
@chose
def etagere(m):
    [bx(m, .04, .34, 1.9, s * .5, 0, 0, BRUN) for s in (-1, 1)]; [bx(m, 1.02, .34, .035, 0, 0, z, BOIS) for z in (.06, .5, .94, 1.38, 1.86)]; bx(m, 1.0, .02, 1.84, 0, .165, .04, '#4a2a1e', b=0)
    for r, z in ((0, .535), (1, .975), (2, 1.415)):
        x = -.46
        for i in range(9):
            w, h = .045 + .02 * ((i * 7 + r * 3) % 3), .24 + .03 * ((i * 5 + r) % 4)
            if (i + r * 2) % 5 != 4: bx(m, w, .2, h, x + w / 2, .02, z, (ROUGE, SARCELLE, MOUTARDE, PRUNE, VERT, BLEU, CREME)[(i * 3 + r) % 7], 'paper', .006, r=(0, 9 if (i + r) % 6 == 5 else 0, 0))
            x += w + .012
# --- Ce qui encombre ------------------------------------------------------------------------------------------------------------------
@chose
def table(m): bx(m, 1.4, .84, .05, 0, 0, .72, MIEL); [m.tube([(sx * .6, sy * .33, .72), (sx * .64, sy * .36, 0)], [.04, .025], BRUN, 'wood', 8, 1) for sx in (-1, 1) for sy in (-1, 1)]; m.cyl(.13, .02, (.3, -.15, .77), BLANC, 'ceramic', 12); m.lathe([(0, 0), (.08, .0), (.15, .1), (.14, .1), (.07, .01)], (-.1, .08, .77), SARCELLE, 'ceramic', 14); [m.ball(.045, (-.1 + .06 * math.cos(a), .08 + .06 * math.sin(a), .85), c, 'ceramic', 8) for a, c in ((0, ROUGE), (2.1, VERT), (4.2, MOUTARDE))]
@chose
def chaise(m): bx(m, .42, .42, .04, 0, 0, .44, MIEL); [bx(m, .04, .04, .44, sx * .18, sy * .18, 0, BRUN) for sx in (-1, 1) for sy in (-1, 1)]; [bx(m, .04, .04, .5, s * .18, .19, .46, BRUN, r=(-7, 0, 0)) for s in (-1, 1)]; bx(m, .4, .03, .16, 0, .245, .76, MIEL, r=(-7, 0, 0))
@chose
def bascule(m):
    """Le fauteuil de Mamie."""
    [m.tube([(s * .28, -.46, .14), (s * .28, 0, .02), (s * .28, .5, .16)], .024, BRUN, 'wood', 6, 5) for s in (-1, 1)]; [m.tube([(s * .28, y, .08), (s * .27, y * .9, .42)], .02, BRUN, 'wood', 6, 1) for s in (-1, 1) for y in (-.26, .24)]; bx(m, .6, .56, .05, 0, 0, .4, BOIS); m.cushion((.52, .5, .1), (0, 0, .44), MOUTARDE, 'cloth', .6); [m.tube([(x, .26, .44), (x * 1.1, .4, 1.18)], .014, BRUN, 'wood', 6, 1) for x in (-.24, -.12, 0, .12, .24)]; bx(m, .66, .05, .12, 0, .41, 1.14, BOIS, r=(-10, 0, 0)); [m.tube([(s * .3, .3, .72), (s * .32, -.24, .68), (s * .29, -.26, .44)], .02, BRUN, 'wood', 6, 3) for s in (-1, 1)]
@chose
def plante(m):
    m.lathe([(0, 0), (.15, 0), (.21, .3), (.24, .3), (.24, .36), (.19, .36), (.18, .3), (0, .3)], (0, 0, 0), '#b8643a', 'stone', 14)
    for i in range(9):
        a, l = i * 2.4, .7 + .25 * (i % 3); c, s = math.cos(a), math.sin(a); m.tube([(c * .04, s * .04, .3), (c * .16, s * .16, .3 + l * .7), (c * .42 * l, s * .42 * l, .3 + l), (c * .7 * l, s * .7 * l, .22 + l * .8)], [.02, .05, .07, .004], VERT if i % 2 else '#4a6a3c', 'plant', 5, 3, flat=.25)
@chose
def lampadaire(m): m.cyl(.15, .03, (0, 0, 0), BRUN, 'wood', 14); m.tube([(0, 0, .03), (.01, 0, 1.4)], .014, OR, 'brass', 6, 1); m.lathe([(.23, 0), (.13, .28)], (0, 0, 1.36), MOUTARDE, 'cloth', 16); m.ball(.05, (0, 0, 1.46), '#fff0b8', 'glow', 8)
@chose
def plafonnier(m): m.cyl(.05, .03, (0, 0, -.03), OR, 'brass', 10); m.tube([(0, 0, -.03), (0, 0, -.34)], .008, NOIR, 'black', 5, 1); m.lathe([(.2, -.5), (.16, -.42), (.05, -.34), (0, -.33)], (0, 0, 0), SARCELLE, 'iron', 16); m.ball(.055, (0, 0, -.47), '#fff0b8', 'glow', 8)
@chose
def tapis(m): m.cyl(1., .012, (0, 0, 0), '#8c3f3a', 'cloth', 28, bevel=0, scale=(1.15, .78, 1)); m.cyl(.86, .016, (0, 0, 0), '#d2a35c', 'cloth', 28, bevel=0, scale=(1.15, .78, 1)); m.cyl(.72, .02, (0, 0, 0), '#6a2f3a', 'cloth', 28, bevel=0, scale=(1.15, .78, 1)); m.cyl(.3, .024, (0, 0, 0), '#d2a35c', 'cloth', 8, bevel=0, scale=(1.15, .78, 1))
@chose
def toilettes(m): m.lathe([(0, 0), (.13, 0), (.1, .2), (.19, .36), (.2, .4), (.15, .4), (.1, .26), (0, .24)], (0, -.08, 0), BLANC, 'ceramic', 18, scale=(1, 1.2, 1)); bx(m, .42, .18, .36, 0, .2, .4, BLANC, 'ceramic', .04); m.lathe([(0, .02), (.19, .02), (.2, 0)], (0, -.08, .41), BOIS, 'wood', 18, scale=(1, 1.2, 1)); m.tube([(.14, .1, .74), (.14, .06, .5)], .006, OR, 'brass', 4, 1)
@chose
def lavabo(m): m.lathe([(0, 0), (.1, 0), (.07, .5), (.09, .7), (0, .7)], (0, .08, 0), BLANC, 'ceramic', 14); m.lathe([(0, 0), (.2, .02), (.27, .16), (.29, .17), (.23, .15), (.12, .06), (0, .05)], (0, 0, .7), BLANC, 'ceramic', 20, scale=(1.1, .85, 1)); [m.cyl(.018, .07, (s * .1, .17, .87), GRIS, 'silver', 8) for s in (-1, 1)]; m.tube([(0, .18, .87), (0, .16, .98), (0, .04, .96)], .014, GRIS, 'silver', 6, 2)
@chose
def velo(m):
    [(m.ring(.3, .02, (0, y, .32), NOIR, 'black', 22, 5, rot=(0, 90, 0)), [m.tube([(0, y + .29 * math.cos(a), .32 + .29 * math.sin(a)), (0, y - .29 * math.cos(a), .32 - .29 * math.sin(a))], .003, GRIS, 'silver', 3, 1) for a in (0, .8, 1.6, 2.4)]) for y in (-.5, .5)]; [m.tube(p, .018, BLEU, 'iron', 6, 1) for p in ([(0, .5, .32), (0, .1, .3), (0, .24, .78), (0, .5, .32)], [(0, .1, .3), (0, -.36, .74), (0, .24, .74)], [(0, -.5, .32), (0, -.36, .74), (0, -.32, .92)])]; m.tube([(-.26, -.24, .96), (0, -.34, .93), (.26, -.24, .96)], .014, GRIS, 'silver', 6, 3); m.cushion((.14, .26, .07), (0, .25, .8), NOIR, 'leather', .5)
@chose
def pneus(m): [m.ring(.25, .1, (.02 * (i % 2), .03 * (i % 3), .1 + .19 * i), NOIR, 'black', 18, 8) for i in range(4)]
@chose
def echellebois(m): [m.tube([(s * .2, 0, 0), (s * .17, .45, 2.1)], .024, MIEL, 'wood', 6, 1) for s in (-1, 1)]; [m.tube([(-.19, .06 + .07 * i, .28 + .3 * i), (.19, .06 + .07 * i, .28 + .3 * i)], .017, MIEL, 'wood', 6, 1) for i in range(6)]
@chose
def cheval(m):
    """Le cheval à bascule. Il a l'air de savoir."""
    [m.tube([(s * .15, -.5, .1), (s * .15, 0, .02), (s * .15, .5, .1)], .025, ROUGE, 'wood', 6, 4) for s in (-1, 1)]; [m.tube([(s * .13, y, .08), (s * .09, y * .6, .5)], [.022, .04], CREME, 'wood', 7, 1) for s in (-1, 1) for y in (-.3, .3)]; m.blob([('l', (0, -.22, .56), (0, .24, .56), .13, .14), ('l', (0, -.24, .6), (0, -.42, .92), .1, .075), ('l', (0, -.42, .92), (0, -.6, .82), .075, .05)], CREME, 'wood', .02, 4, 500); m.cushion((.2, .26, .06), (0, .02, .68), ROUGE, 'leather', .5); [m.ball(.02, (s * .06, -.47, .93), NOIR, 'black', 7) for s in (-1, 1)]; [m.tube([(0, -.3 - .05 * i, .84 + .04 * i), (0, -.22 - .05 * i, .9 + .03 * i)], [.03, .012], BRUN, 'cloth', 5, 1) for i in range(4)]; m.tube([(0, .36, .62), (0, .5, .5), (0, .5, .34)], [.035, .04, .008], BRUN, 'cloth', 6, 3)
@chose
def cubes(m): [bx(m, .13, .13, .13, x, y, z, c, 'wood', .015, r=(0, 0, a)) for x, y, z, c, a in ((-.12, 0, 0, ROUGE, 10), (.06, .05, 0, BLEU, -14), (-.02, .01, .13, MOUTARDE, 32), (.2, -.14, 0, VERT, 50))]; m.ball(.1, (-.3, -.2, .1), ROSE, 'ceramic', 12)
@chose
def tabouret(m): m.cyl(.17, .02, (0, 0, 0), FER, 'iron', 14); m.tube([(0, 0, .02), (0, 0, .7)], .02, GRIS, 'silver', 6, 1); m.ring(.13, .01, (0, 0, .26), GRIS, 'silver', 14, 5); m.cushion((.36, .36, .1), (0, 0, .68), ROUGE, 'leather', .9)
@chose
def ronde(m): m.cyl(.42, .03, (0, 0, .7), BLANC, 'iron', 20); m.tube([(0, 0, 0), (0, 0, .7)], .02, BLANC, 'iron', 6, 1); [m.tube([(0, 0, .12), (.28 * math.cos(a), .28 * math.sin(a), 0)], .014, BLANC, 'iron', 5, 1) for a in (0, 2.1, 4.2)]; m.lathe([(0, 0), (.05, 0), (.07, .12), (.05, .17), (.06, .19)], (.08, .04, .73), SARCELLE, 'ceramic', 12)
@chose
def fauteuil(m): m.cushion((.84, .76, .3), (0, 0, .1), SARCELLE, 'cloth', .3); m.cushion((.84, .22, .8), (0, .32, .2), '#3d7672', 'cloth', .35); [m.cushion((.2, .74, .5), (s * .36, 0, .14), '#3d7672', 'cloth', .45) for s in (-1, 1)]; m.cushion((.56, .56, .14), (0, -.06, .36), '#5b9d98', 'cloth', .6); [bx(m, .07, .07, .12, sx * .34, sy * .3, 0, BRUN) for sx in (-1, 1) for sy in (-1, 1)]
@chose
def radiateur(m): [bx(m, .07, .1, .6, -.36 + .09 * i, 0, .1, SALE, 'iron', .03) for i in range(9)]; [m.tube([(-.4, 0, z), (.4, 0, z)], .02, SALE, 'iron', 6, 1) for z in (.16, .62)]
@chose
def outils(m): bx(m, 1.3, .03, .7, 0, 0, 1.2, '#8a7a5a', b=.01); [(m.tube([(x, -.03, 1.3), (x, -.03, 1.62)], .014, c, 'wood', 6, 1), bx(m, .12, .03, .06, x, -.035, 1.62, FER, 'iron', .01)) for x, c in ((-.48, MIEL), (-.26, ROUGE))]; m.ring(.07, .012, (0, -.03, 1.6), FER, 'iron', 12, 5, rot=(90, 0, 0)); m.tube([(0, -.03, 1.53), (0, -.03, 1.3)], .012, FER, 'iron', 5, 1); bx(m, .2, .012, .3, .36, -.03, 1.36, GRIS, 'silver', .004, t=.4)
@chose
def corde(m): m.tube([(-1.1, 0, 2.2), (0, 0, 2.06), (1.1, 0, 2.2)], .008, CREME, 'cloth', 4, 5); [m.cushion((w, .03, h), (x, 0, 2.08 - h), c, 'cloth', .4, rough=.03) for x, w, h, c in ((-.66, .44, .5, BLANC), (-.1, .3, .62, ROUGE), (.4, .4, .42, BLEU), (.8, .16, .3, MOUTARDE))]
# --- La maison ------------------------------------------------------------------------------------------------------------------------
@chose
def porte(m):
    bx(m, .9, .05, 2.04, 0, 0, .01, '#a8744a', b=.01); [bx(m, .3, .064, h, s * .2, 0, z, '#8a5a36', b=.012) for s in (-1, 1) for z, h in ((.22, .66), (1.06, .78))]; [(m.ball(.035, (.36, s * .06, 1.0), OR, 'brass', 10), m.cyl(.035, .01, (.36, s * .035, 1.0), OR, 'brass', 10, rot=(90, 0, 0))) for s in (-1, 1)]
@chose
def cadre(m): [bx(m, .1, .24, 2.12, s * .5, 0, 0, '#6a452c', b=.014) for s in (-1, 1)]; bx(m, 1.16, .26, .12, 0, 0, 2.08, '#6a452c', b=.014)
@chose
def fenetre(m): [bx(m, .08, .14, 1.16, s * .56, 0, 0, CREME, b=.012) for s in (-1, 1)]; [bx(m, 1.26, .16, .09, 0, 0, z, CREME, b=.012) for z in (-.06, 1.12)]; bx(m, .04, .06, 1.1, 0, 0, .02, CREME, b=.006); bx(m, 1.1, .06, .04, 0, 0, .56, CREME, b=.006); bx(m, 1.34, .26, .05, 0, -.04, -.1, CREME, b=.014)
@chose
def voilage(m):
    """Un rideau de chaque côté."""
    m.tube([(-.86, -.1, 1.3), (.86, -.1, 1.3)], .016, OR, 'brass', 6, 1)
    for s in (-1, 1):
        bm = bmesh.new(); K, H = 14, 6; g = [[bm.verts.new((s * (.5 + .34 * u / K), -.1 + .03 * math.sin(u * 1.7 + v * .2), 1.3 - 1.5 * v / H)) for v in range(H + 1)] for u in range(K + 1)]
        for u in range(K):
            for v in range(H): bm.faces.new((g[u][v], g[u][v + 1], g[u + 1][v + 1], g[u + 1][v]))
        m.add(bm, '#a05a4a', 'cloth', soft=True)
@chose
def cadretrappe(m):
    """Le bord du trou : une couronne d'acier, des rivets, une échelle."""
    for w, d, x, y in ((1.5, .16, 0, -.67), (1.5, .16, 0, .67), (.16, 1.18, -.67, 0), (.16, 1.18, .67, 0)): bx(m, w, d, .07, x, y, 0, FER, 'iron', .015)
    [m.ball(.02, (sx * x, sy * y, .075), GRIS, 'iron', 6) for sx in (-1, 1) for sy in (-1, 1) for x, y in ((.67, .67), (.3, .67), (.67, .3))]; [bx(m, .05, .05, 2.3, s * .24, .52, -2.4, GRIS, 'iron', .01) for s in (-1, 1)]; [bx(m, .48, .04, .04, 0, .52, -.3 - .3 * i, GRIS, 'iron', .01) for i in range(7)]; [bx(m, .1, .16, .1, s * .4, .72, .02, FER, 'iron', .01) for s in (-1, 1)]
@chose
def trappe(m):
    """Le couvercle, couché, la charnière au fond : dessous, la roue et les verrous."""
    bx(m, 1.24, 1.24, .1, 0, 0, 0, '#8a7f3a', 'iron', .03); [bx(m, 1.2, .1, .03, 0, y, .1, NOIR, 'iron', .006, r=(0, 0, 0)) for y in (-.36, 0, .36)]; bx(m, .34, .08, .05, 0, -.46, .1, GRIS, 'iron', .015); [bx(m, 1.1, .07, .05, 0, y, -.05, FER, 'iron', .01) for y in (-.42, .42)]; [bx(m, .12, .12, .2, s * .4, .6, -.02, FER, 'iron', .02) for s in (-1, 1)]
@chose
def verrou(m): bx(m, .4, .09, .07, 0, 0, 0, GRIS, 'silver', .015); m.ball(.03, (0, -.05, .03), ROUGE, 'iron', 8)
@chose
def volant(m): m.ring(.24, .026, (0, 0, 0), ROUGE, 'iron', 22, 7); [m.tube([(.24 * math.cos(a), .24 * math.sin(a), 0), (-.24 * math.cos(a), -.24 * math.sin(a), 0)], .016, ROUGE, 'iron', 6, 1) for a in (.3, 1.87)]; m.cyl(.06, .05, (0, 0, -.025), FER, 'iron', 12); m.ball(.035, (.24, 0, .05), NOIR, 'black', 8)
@chose
def gyrophare(m): m.cyl(.09, .04, (0, 0, 0), FER, 'iron', 14); m.lathe([(.07, .04), (.07, .13), (.04, .17), (0, .175)], (0, 0, 0), '#ff4a3a', 'glow', 14)
@chose
def marches(m):
    """Douze marches, d'un étage à l'autre."""
    for i in range(12): z = 2.9 * (i + 1) / 12; bx(m, 1.24, .3, .05, 0, 3.3 * (i + .5) / 12, z - .05, MIEL, b=.012); bx(m, 1.18, .02, 2.9 / 12, 0, 3.3 * i / 12 + .02, z - 2.9 / 12, BRUN, b=0)
    [m.tube([(s * .63, 0, -.02), (s * .63, 3.3, 2.88)], .03, BRUN, 'wood', 4, 1) for s in (-1, 1)]
@chose
def rampe(m): bx(m, 1., .06, .05, 0, 0, .9, BRUN, b=.015); [bx(m, .035, .035, .9, -.42 + .21 * i, 0, 0, MIEL, b=.006) for i in range(5)]; bx(m, 1., .05, .04, 0, 0, .04, BRUN, b=.006)
# --- Ce qu'on prend -------------------------------------------------------------------------------------------------------------------
@chose
def conserve(m): m.cyl(.075, .19, (0, 0, 0), GRIS, 'silver', 14); m.cyl(.0765, .13, (0, 0, .03), ROUGE, 'paper', 14, bevel=0); m.cyl(.0775, .05, (0, 0, .07), CREME, 'paper', 14, bevel=0); m.ball(.022, (0, -.074, .095), '#e8a03a', 'paper', 8, (1, .3, 1))
@chose
def eau(m): m.lathe([(0, 0), (.07, 0), (.075, .02), (.068, .1), (.075, .18), (.03, .25), (.03, .28), (0, .28)], (0, 0, 0), '#7fc4dc', 'glass', 14); m.cyl(.034, .03, (0, 0, .275), BLEU, 'ceramic', 10); m.cyl(.0765, .07, (0, 0, .07), BLANC, 'paper', 14, bevel=0)
@chose
def radio(m): bx(m, .32, .12, .2, 0, 0, 0, '#c8703a', b=.03); m.cyl(.07, .012, (-.08, -.06, .1), NOIR, 'black', 14, rot=(90, 0, 0)); bx(m, .11, .01, .05, .08, -.062, .12, CREME, b=0); [m.cyl(.016, .02, (x, -.062, .06), OR, 'brass', 8, rot=(90, 0, 0)) for x in (.05, .11)]; m.tube([(.12, .03, .2), (.24, .03, .46)], .005, GRIS, 'silver', 4, 1); m.tube([(-.13, 0, .2), (-.1, 0, .26), (.08, 0, .26), (.11, 0, .2)], .01, NOIR, 'black', 5, 2)
@chose
def lampe(m): m.lathe([(0, 0), (.032, 0), (.032, .17), (.055, .22), (.055, .26), (.04, .255), (0, .24)], (0, -.12, .055), MOUTARDE, 'iron', 14, rot=(-90, 0, 0)); m.cyl(.045, .008, (0, .13, .055), '#fff6cc', 'glow', 12, rot=(-90, 0, 0)); bx(m, .02, .04, .015, 0, -.02, .085, ROUGE, b=.004)
@chose
def poele(m): m.lathe([(0, 0), (.13, 0), (.16, .045), (.15, .045), (.125, .012), (0, .012)], (0, 0, 0), NOIR, 'iron', 18); m.tube([(.14, 0, .035), (.26, 0, .06), (.38, 0, .06)], [.014, .016, .018], BRUN, 'wood', 7, 2)
@chose
def masque(m): m.lathe([(0, 0), (.11, 0), (.12, .05), (.1, .07)], (0, .02, .1), '#e0803a', 'leather', 16, rot=(90, 0, 0), scale=(1.15, 1, .8)); m.cyl(.095, .01, (0, -.045, .1), '#8fc8d0', 'glass', 16, rot=(90, 0, 0), scale=(1.12, 1, .74)); m.tube([(.13, 0, .06), (.17, 0, .14), (.16, 0, .4), (.12, 0, .44)], .016, '#e0803a', 'leather', 7, 3)
@chose
def trousse(m): bx(m, .28, .12, .18, 0, 0, 0, BLANC, b=.02); bx(m, .11, .01, .035, 0, -.063, .075, ROUGE, b=0); bx(m, .035, .01, .11, 0, -.063, .038, ROUGE, b=0); m.tube([(-.06, 0, .18), (-.05, 0, .22), (.05, 0, .22), (.06, 0, .18)], .01, NOIR, 'black', 5, 2)
@chose
def carte(m): [bx(m, .09, .2, .006, -.135 + .09 * i, 0, .02, (CREME, '#e4d3a4')[i % 2], 'paper', 0, r=(0, 14 if i % 2 else -14, 0)) for i in range(4)]; m.tube([(-.13, -.04, .036), (-.04, .03, .034), (.06, -.01, .036), (.12, .05, .036)], .004, ROUGE, 'paper', 4, 3)
@chose
def hache(m): m.tube([(0, 0, .02), (.2, 0, .03), (.44, 0, .02)], [.014, .013, .018], MIEL, 'wood', 7, 2); bx(m, .1, .03, .15, .02, 0, -.045, ROUGE, 'iron', .006); bx(m, .1, .016, .02, .02, 0, .1, GRIS, 'silver', .004, t=1.3)
@chose
def cartes(m): [bx(m, .08, .12, .006, x, 0, z, c, 'paper', 0, r=(0, 0, a)) for x, z, c, a in ((-.06, .01, ROUGE, 24), (0, .016, CREME, 4), (.06, .022, BLEU, -18))]; m.ball(.014, (0, 0, .025), ROUGE, 'paper', 6, (1, 1, .2))
@chose
def manuel(m): bx(m, .17, .23, .04, 0, 0, 0, VERT, 'paper', .006); bx(m, .16, .22, .032, .008, 0, .004, CREME, 'paper', 0); m.cyl(.04, .006, (0, .02, .038), MOUTARDE, 'paper', 12)
@chose
def cadenas(m): bx(m, .13, .06, .11, 0, 0, 0, OR, 'brass', .02); m.tube([(-.04, 0, .1), (-.04, 0, .16), (0, 0, .2), (.04, 0, .16), (.04, 0, .1)], .012, GRIS, 'silver', 7, 3); m.cyl(.014, .01, (0, -.032, .055), NOIR, 'black', 8, rot=(90, 0, 0))
@chose
def insecticide(m): m.cyl(.04, .2, (0, 0, 0), VERT, 'iron', 12); m.cyl(.0412, .08, (0, 0, .06), MOUTARDE, 'paper', 12, bevel=0); m.cyl(.018, .035, (0, 0, .2), ROUGE, 'ceramic', 8); m.tube([(-.02, -.042, .13), (.02, -.042, .07)], .005, NOIR, 'black', 4, 1); m.tube([(.02, -.042, .13), (-.02, -.042, .07)], .005, NOIR, 'black', 4, 1)
@chose
def harmonica(m): bx(m, .19, .045, .04, 0, 0, 0, GRIS, 'silver', .008); bx(m, .17, .05, .014, 0, 0, .013, BRUN, 'wood', 0); [bx(m, .01, .01, .01, -.07 + .02 * i, -.024, .015, NOIR, b=0) for i in range(8)]
@chose
def bras(m):
    """Un bras, en pyjama, qui sort de là où il ne devrait pas tenir."""
    P = '#c9c0c4'; m.blob([('l', (0, .1, 0), (.02, -.3, .03), .055, .045), ('l', (.02, -.3, .03), (0, -.36, .03), .05, .052)], '#8f98ae', 'cloth', .014, 3, 420); m.blob([('l', (0, -.34, .03), (-.02, -.56, .06), .03, .026), ('l', (-.02, -.55, .06), (-.02, -.64, .055), .034, .04)], P, 'skin', .011, 3, 420)
    for i in range(4): x = -.05 + .024 * i; m.tube([(x, -.63, .06), (x * 1.5 + .01, -.73, .085), (x * 1.6 + .01, -.8, .05), (x * 1.5 + .01, -.82, .0)], [.013, .011, .01, .004], P, 'skin', 7, 4)
    m.tube([(.02, -.58, .05), (.065, -.64, .04), (.06, -.71, .0)], [.014, .012, .004], P, 'skin', 7, 3)
@chose
def pince(m):
    """Celle de la voisine. Elle voulait juste du sucre."""
    K, O = '#f0876e', '#d65a4c'; m.blob([('l', (0, .1, 0), (0, -.34, .02), .05, .05), ('l', (0, -.34, .02), (0, -.48, .0), .055, .075)], K, 'wet', .013, 3, 460); m.blob([('l', (0, .2, 0), (0, -.02, .01), .085, .08)], '#7fb0b4', 'cloth', .016, 3, 260)
    m.blob([('l', (0, -.46, .03), (0, -.68, .07), .05, .014), ('l', (0, -.68, .07), (0, -.76, .04), .016, .005)], O, 'wet', .011, 3, 260); m.blob([('l', (0, -.46, -.03), (0, -.64, -.075), .038, .012), ('l', (0, -.64, -.075), (0, -.72, -.05), .014, .004)], O, 'wet', .011, 3, 240)
@chose
def manche(m): m.blob([('l', (0, .34, -.03), (0, .02, 0), .062, .048)], '#ffffff', 'cloth', .014, 3, 300); m.ring(.046, .012, (0, .015, 0), '#e8e0d8', 'cloth', 14, 6, rot=(90, 0, 0))
@chose
def main(m):
    """La vôtre."""
    P = '#e8b892'; m.blob([('l', (0, .0, 0), (0, -.1, .008), .032, .044), ('ball', (0, -.09, .01), .042, (1.15, 1, .7))], P, 'skin', .01, 3, 320)
    for i in range(4): x = -.036 + .024 * i; m.tube([(x, -.11, .015), (x * 1.05, -.165, .016), (x * 1.05, -.19, -.02), (x, -.165, -.05)], [.0125, .012, .011, .008], P, 'skin', 7, 4)
    m.tube([(-.035, -.06, .0), (-.062, -.11, -.02), (-.035, -.145, -.045)], [.015, .013, .009], P, 'skin', 7, 3)
# --- La cave ---------------------------------------------------------------------------------------------------------------------------
@chose
def couchettes(m):
    [bx(m, .07, .07, 1.7, sx * .95, sy * .36, 0, FER, 'iron', .01) for sx in (-1, 1) for sy in (-1, 1)]
    for z, c in ((.34, '#5a6b52'), (1.16, '#6b5a4a')): bx(m, 1.9, .74, .05, 0, 0, z, FER, 'iron', .01); m.cushion((1.84, .7, .14), (0, 0, z + .05), SALE, 'cloth', .3); m.cushion((1.1, .74, .1), (.3, 0, z + .15), c, 'cloth', .4, rough=.04); m.cushion((.36, .5, .1), (-.7, 0, z + .17), BLANC, 'cloth', .8)
@chose
def bancabri(m): bx(m, 2.9, .44, .06, 0, 0, .4, MIEL); [bx(m, .3, .36, .4, x, 0, 0, '#8d8578', 'stone', .02) for x in (-1.15, 0, 1.15)]
@chose
def rayonnage(m): [bx(m, .05, .4, 1.8, s * .72, 0, 0, FER, 'iron', .008) for s in (-1, 1)]; [bx(m, 1.46, .42, .03, 0, 0, z, GRIS, 'iron', .006) for z in (.2, .62, 1.04, 1.46)]
@chose
def cageampoule(m): m.cyl(.03, .06, (0, 0, -.06), NOIR, 'black', 8); m.ball(.05, (0, 0, -.1), '#fff0b8', 'glow', 10, (1, 1, 1.25))
@chose
def seau(m): m.lathe([(0, 0), (.12, 0), (.16, .28), (.15, .28), (.11, .02), (0, .02)], (0, 0, 0), GRIS, 'iron', 14); m.tube([(-.16, 0, .27), (-.1, 0, .4), (.1, 0, .4), (.16, 0, .27)], .006, FER, 'iron', 4, 3)
@chose
def aeration(m): bx(m, .7, .05, .46, 0, 0, 0, FER, 'iron', .015); bx(m, .58, .02, .34, 0, -.03, .06, NOIR, b=0); [bx(m, .6, .03, .025, 0, -.045, .09 + .055 * i, GRIS, 'iron', .004, r=(28, 0, 0)) for i in range(6)]
@chose
def telephone(m): bx(m, .22, .2, .1, 0, 0, 0, ROUGE, 'ceramic', .03, t=.75); m.cyl(.06, .02, (0, -.05, .085), CREME, 'ceramic', 14, rot=(20, 0, 0)); m.tube([(-.13, .02, .13), (-.1, .02, .17), (.1, .02, .17), (.13, .02, .13)], [.034, .02, .02, .034], ROUGE, 'ceramic', 8, 3)
@chose
def bougie(m): m.cyl(.03, .1, (0, 0, 0), CREME, 'paper', 10); m.lathe([(0, 0), (.012, .015), (.006, .04), (0, .055)], (0, 0, .105), '#ffcf5a', 'glow', 8)
@chose
def photo(m): bx(m, .26, .03, .34, 0, 0, 0, MOUTARDE, 'wood', .012, r=(-10, 0, 0)); bx(m, .24, .01, .01, 0, .06, 0, BRUN, b=0)
@chose
def cuillere(m): m.tube([(0, 0, 0), (0, 0, .16)], .006, GRIS, 'silver', 5, 1); m.ball(.022, (0, 0, .185), GRIS, 'silver', 8, (1, .35, 1.4))
# --- Dehors ----------------------------------------------------------------------------------------------------------------------------
@chose
def arbre(m):
    m.tube([(0, 0, 0), (.06, 0, .9), (-.05, .04, 1.9), (.04, 0, 2.9)], [.2, .14, .11, .05], '#3a2c30', 'wood', 8, 4)
    for z, a, l in ((1.5, .5, 1.2), (1.9, 2.8, 1.0), (2.3, 4.4, .9), (2.6, 1.6, .8), (2.8, 5.6, .7)): c, s = math.cos(a), math.sin(a); m.tube([(0, 0, z), (c * l * .5, s * l * .5, z + l * .45), (c * l, s * l, z + l * .5)], [.06, .035, .008], '#3a2c30', 'wood', 6, 3); m.tube([(c * l * .5, s * l * .5, z + l * .45), (c * l * .6 - s * .3, s * l * .6 + c * .3, z + l * .8)], [.025, .006], '#3a2c30', 'wood', 5, 2)
@chose
def reverbere(m): m.cyl(.13, .2, (0, 0, 0), FER, 'iron', 12); m.tube([(0, 0, .2), (0, 0, 3.4), (0, -.3, 3.8), (0, -.8, 3.85)], .045, FER, 'iron', 8, 3); m.lathe([(.2, 0), (.12, .1), (.03, .14)], (0, -.8, 3.74), FER, 'iron', 14); m.ball(.09, (0, -.8, 3.74), '#ffd0e0', 'glow', 8)
@chose
def cloture(m): [bx(m, .12, .03, .9 + .06 * ((i * 5) % 3), -.84 + .28 * i, 0, 0, SALE, 'wood', .02, r=(0, (0, 4, -6, 2, 0, 9, -3)[i], 0), t=.8) for i in range(7)]; [bx(m, 2., .03, .07, 0, .03, z, SALE, 'wood', .01) for z in (.24, .64)]
@chose
def boitelettres(m): bx(m, .07, .07, 1., 0, 0, 0, BRUN); bx(m, .24, .4, .26, 0, 0, 1., SARCELLE, 'iron', .06); bx(m, .02, .04, .16, .13, .05, 1.2, ROUGE, b=.004)
@chose
def cabas(m): m.box((.46, .7, .42), (0, 0, .42), GRIS, 'iron', .02, taper=1.12, seg=1); [m.cyl(.06, .04, (x, y, .08), NOIR, 'black', 10, rot=(0, 90, 0)) for x in (-.2, .16) for y in (-.26, .26)]; [m.tube([(x, -.28, .1), (x, .28, .1), (x, .32, .42)], .012, FER, 'iron', 5, 1) for x in (-.18, .18)]; m.tube([(-.22, .36, .86), (-.22, .5, 1.0), (.22, .5, 1.0), (.22, .36, .86)], .016, ROUGE, 'iron', 6, 1)
@chose
def banquette(m): [bx(m, 1.5, .1, .04, 0, y, .44, VERT, 'wood', .01) for y in (-.16, -.03, .1)]; [bx(m, 1.5, .04, .1, 0, .2 + .03 * i, .6 + .16 * i, VERT, 'wood', .01) for i in range(2)]; [bx(m, .06, .4, .44, x, .02, 0, FER, 'iron', .01) for x in (-.6, .6)]
# --- Finir ------------------------------------------------------------------------------------------------------------------------------
RAIDES = {'conserve', 'eau', 'porte', 'cadre', 'fenetre', 'trappe', 'cadretrappe', 'marches', 'rampe', 'verrou', 'volant', 'carte', 'cartes', 'plafonnier', 'cageampoule', 'aeration'}
def penche(P, nom):
    """Rien n'est tout à fait droit, dans cette maison."""
    if nom in RAIDES: return P
    g = sum(map(ord, nom)); h = max(.5, P[:, 2].max()); z = P[:, 2:3]; k = .035 * min(1, h); a = (g % 7 - 3) / 3; d = np.concatenate([k * np.sin(z / h * 2.6 + g) - k * math.sin(g) + .02 * a * z, .3 * k * np.sin(z / h * 2.1 + g * 2) - .3 * k * math.sin(g * 2), 0 * z], 1); return P + d
def finir(m, ombre=10, faces=None):
    """Un tableau par morceau : place, normale, couleur, trait, os. Et de quoi hachurer les creux."""
    [lib.bake(p['o']) for p in m.parts]; ao = lib.occlusion(m, ombre); de, l = 0, []
    for p in m.parts:
        me = p['o'].data; me.calc_loop_triangles(); n = len(me.vertices); co = np.empty(n * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); tr = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', tr); lv = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', lv); cn = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get('vector', cn); v = lv[tr]
        c = np.clip(p['tint'], 0, 1) ** (1 / 2.2) if not isinstance(p['tint'], str) else p['tint']; l.append(dict(P=co[v], N=cn.reshape(-1, 3)[tr], C=np.repeat(c[None], len(v), 0), A=ao[de:de + n][v], I=np.full(len(v), p['id']), O=np.full(len(v), p.get('os', 0)), M=np.full(len(v), p.get('mobile', 0)), F=np.full(len(v), p['surface'][2] > .3))); de += n
    d = {k: np.concatenate([x[k] for x in l]) for k in l[0]}; d['mobiles'] = getattr(m, 'mobiles', []); return d
if __name__ == '__main__':
    cache = os.path.abspath(sys.argv[1]); os.makedirs(cache, exist_ok=True); noms = sys.argv[2:]
    if not noms:
        t = list(CHOSES); r = [subprocess.Popen([sys.executable, __file__, cache, *t[i::4]]) for i in range(4)]; sys.exit(max(p.wait() for p in r))
    for nom in noms: lib.reset(); m = Piece(nom); CHOSES[nom](m); d = finir(m); d['P'] = penche(d['P'], nom); pickle.dump(d, open(os.path.join(cache, nom + '.part'), 'wb')); print(f"{nom:14} {len(d['P']) // 3:6} faces, {len(d['mobiles'])} morceaux", flush=True)
