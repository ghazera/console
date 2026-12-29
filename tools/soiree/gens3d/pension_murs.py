"""« Pension complète » : murs, sols et plafonds, 128 points de côté, seize couleurs chacun. Même ordre que MURS dans pension3d.ts.
python pension_murs.py HAUTS SORTIE.png"""
import os, pickle, sys
import numpy as np
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import pension_bas as B  # noqa: E402
A = os.path.join(ICI, '..', '..', '..', 'src', 'originals', 'mortes-eaux', 'assets'); T = 128; S = 4; G = T * S; ro = np.random.default_rng(11)
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.
def bruit(n, cel, oct=4, g=0):
    """Du bruit qui se raccorde."""
    o = np.zeros((n, n)); a = 1.; r = np.random.default_rng(g + 5)
    for _ in range(oct):
        k = r.random((cel, cel)); x = np.arange(n) * cel / n; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); j = (i + 1) % cel; l = k[i][:, i] * np.outer(1 - f, 1 - f) + k[j][:, i] * np.outer(f, 1 - f) + k[i][:, j] * np.outer(1 - f, f) + k[j][:, j] * np.outer(f, f); o += a * l; a *= .5; cel *= 2
        if cel > n: break
    return (o - o.min()) / np.ptp(o)
def flou(a, r): f = np.fft.fftfreq(len(a)); g = np.exp(-2 * (np.pi * r * f) ** 2); return np.fft.ifft2(np.fft.fft2(a) * np.outer(g, g)).real
def eclaire(h, force=3.): gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * force, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * force; n = np.sqrt(gx * gx + gy * gy + 1); return np.clip((gx * .5 + gy * .75 + .75) / n, 0, 1.6)
def sale(c, k=.5, g=1, bas=0.): t = np.clip((bruit(G, 3, 5, g) - .5) * 2.2, 0, 1) * k; t = np.clip(t + bas * np.clip((np.arange(G) / G - .72) / .28, 0, 1)[:, None] * (.4 + bruit(G, 9, 4, g + 3)), 0, .9); return c * (1 - t[..., None]) + np.array([.07, .055, .045]) * t[..., None]
def vide(c): return np.repeat(np.repeat(hexa(c)[None, None], G, 0), G, 1).copy()
def dessin(f, c=(0, 0, 0, 0)): im = Image.new('RGBA', (G, G), c); f(ImageDraw.Draw(im)); return np.asarray(im) / 255.
def pose(c, d, al=1.): a = d[..., 3:] * al; return c * (1 - a) + d[..., :3] * a
def photo(n, clair=1., vif=1.):
    a = np.asarray(Image.open(os.path.join(A, n + '.webp')).convert('RGB').resize((G, G), Image.LANCZOS)) / 255.; g = a.mean(2, keepdims=True); return np.clip((g + (a - g) * vif) * clair, 0, 1)
hauts = sys.argv[1] if __name__ == '__main__' else ''; _c = {}
def relief(nom, dens, os_=('tete', 'machoire')):
    """La hauteur d'un visage, ou d'une main, vu de face."""
    if (nom, dens, os_) in _c: return _c[nom, dens, os_]
    d = B.lit(pickle.load(open(os.path.join(hauts, nom + '.part'), 'rb'))); noms = [b[0] for b in d['bones']]; T_ = d['T'][np.isin(d['B'], [noms.index(o) for o in os_])[d['T']].all(1)]; P = d['P'][T_]; w = ro.dirichlet((1, 1, 1), (len(T_), 60)); Q = (P[:, None] * w[..., None]).sum(2).reshape(-1, 3)
    if os_[0] != 'tete': Q = Q[:, [2, 1, 0]]
    lo, hi = Q.min(0), Q.max(0); W, H = [int((hi[i] - lo[i]) * dens) + 1 for i in (0, 1)]; z = np.zeros((H, W)); x, y = ((Q[:, 0] - lo[0]) * dens).astype(int), ((hi[1] - Q[:, 1]) * dens).astype(int); np.maximum.at(z, (y, x), (Q[:, 2] - lo[2]) * dens); z = np.maximum(0, z - (.52 if os_[0] == 'tete' else .3) * z.max()); _c[nom, dens, os_] = z; return z
def presse(h, z, x, y, a=0., k=1.):
    """On appuie, de l'autre côté du tissu. Ça se raccorde."""
    im = Image.fromarray(z.astype(np.float32), 'F').rotate(a, expand=True, resample=Image.BILINEAR); z = np.asarray(im) * k; H, W = z.shape; iy, ix = (np.arange(H) + int(y) - H // 2) % G, (np.arange(W) + int(x) - W // 2) % G; h[np.ix_(iy, ix)] = np.maximum(h[np.ix_(iy, ix)], z)
MAIN = ('mainL', 'doigtsL')
def oeil(d, x, y, r, ouvert, iris, blanc='#cfc4a8'):
    if not ouvert: d.arc((x - r, y - r * .9, x + r, y + r * .5), 20, 160, fill='#2a1510', width=max(3, int(r * .16))); [d.line((x + r * k, y + r * .44 - abs(k) * r * .25, x + r * k * 1.25, y + r * .75 - abs(k) * r * .3), fill='#2a1510', width=3) for k in (-.7, -.35, 0, .35, .7)]; return
    p = [(x + r * 1.05 * np.cos(a), y + r * .62 * np.sin(a) * (1 - .25 * abs(np.cos(a)))) for a in np.linspace(0, 2 * np.pi, 26)]; d.polygon(p, fill=blanc); d.ellipse((x - r * .46, y - r * .46, x + r * .46, y + r * .46), fill=iris); d.ellipse((x - r * .2, y - r * .3, x + r * .2, y + r * .3), fill='#050303'); d.line(p + p[:1], fill='#1c0c0a', width=5); [d.line((x + r * k, y - r * .04, x + r * k * .3, y + r * (.1 - .2 * (k > 0))), fill='#8a2a20', width=2) for k in (-.95, -.8, .8, .95)]
def damas(c1, c2, ouvert=None, g=0):
    """Un papier à motifs ; dans le motif, il y a des yeux."""
    c = vide(c1); r = np.random.default_rng(g)
    def f(d):
        for i in range(-1, 3):
            for j in range(-1, 3):
                x, y = (i + .5 * (j % 2)) * G / 2 + G / 4, j * G / 2 + G / 4 - G / 8
                for s in (-1, 1): [d.arc((x + s * (20 + 26 * k) - 60, y - 118 + 14 * k, x + s * (20 + 26 * k) + 60, y + 118 - 14 * k), 90 if s > 0 else -90, 270 if s > 0 else 90, fill=c2, width=7 - k) for k in range(3)]
                d.polygon([(x, y - 150), (x + 16, y - 116), (x, y - 92), (x - 16, y - 116)], fill=c2); d.polygon([(x, y + 150), (x + 16, y + 116), (x, y + 92), (x - 16, y + 116)], fill=c2)
                if ouvert is None: d.ellipse((x - 24, y - 34, x + 24, y + 34), outline=c2, width=7); d.ellipse((x - 9, y - 14, x + 9, y + 14), fill=c2)
                else: oeil(d, x, y, 46, ouvert, ['#5a7a5a', '#6a5a2a', '#4a5a7a'][r.integers(3)])
    return pose(c, dessin(f))
def carreaux(c, joint, n, var=.12, g=3):
    r = np.random.default_rng(g); a = vide(c) * (1 + (np.kron(r.random((n, n)), np.ones((G // n, G // n)))[..., None] - .5) * var * 2); u = (np.arange(G) % (G // n)) / (G // n); b = np.minimum(u, 1 - u); m = (np.minimum.outer(b, b) < .035 + .001 * n); a[m] = hexa(joint); e = np.clip((.16 - u) / .16, 0, 1) * .16; return a * (1 + (np.add.outer(e, e))[..., None])
def enfant():
    def f(d):
        for i in range(3):
            for j in range(3):
                x, y = (i + .5 * (j % 2)) * G / 3 + 60, j * G / 3 + 80; x %= G; q = (i * 3 + j) % 4; c = ['#8a4a3a', '#4a6a72', '#6a7a4a', '#8a6a3a'][q]
                if q % 2: d.ellipse((x - 22, y - 44, x + 22, y), fill=c); d.polygon([(x - 26, y + 50), (x + 26, y + 50), (x, y - 14)], fill=c); [d.line((x + s * 12, y + 8, x + s * 40, y - 6 + 20 * (s > 0)), fill=c, width=7) for s in (-1, 1)]; (i + j) % 3 and [d.ellipse((x + s * 8 - 3, y - 26, x + s * 8 + 3, y - 18), fill='#17100c') for s in (-1, 1)]
                else: d.ellipse((x - 40, y - 12, x + 24, y + 26), fill=c); d.ellipse((x + 6, y - 38, x + 40, y - 6), fill=c); d.polygon([(x + 38, y - 24), (x + 56, y - 18), (x + 38, y - 14)], fill='#b88a3a'); [d.line((x + k, y + 24, x + k, y + 46), fill='#b88a3a', width=5) for k in (-18, 0)]
        [d.line((0, y, G, y), fill='#a8926a', width=5) for y in (8, G // 3 + 8, 2 * G // 3 + 8)]
    return sale(pose(vide('#b7a272'), dessin(f), .85), .75, 21)
def dechire():
    c = sale(damas('#6d6a48', '#8a8458', g=2), .5, 9); n = flou(bruit(G, 4, 5, 33), 2); m = n > .56; b = (n > .53) & ~m; lat = vide('#3a2418') * (1 + .5 * (np.sin(np.arange(G) * 2 * np.pi * 9 / G) > -.7)[:, None, None]) * (.7 + .5 * bruit(G, 20, 3, 4))[..., None]; v = np.clip((bruit(G, 5, 4, 8) - .45) * 4, 0, 1)[..., None]; lat = lat * (1 - v) + hexa('#5a0f12') * (.6 + .8 * bruit(G, 24, 3, 2))[..., None] * v; c[m] = lat[m]; c[b] = hexa('#c9bd98'); return c
def chair():
    h = bruit(G, 4, 5, 41); v = np.abs(bruit(G, 5, 4, 77) - .5); l = eclaire(flou(h, 3) * 60, .9); c = hexa('#7a2a28') * (.45 + .75 * l)[..., None]; k = np.clip((h - .55) * 3, 0, 1)[..., None]; c = c * (1 - k) + hexa('#b87a62') * (.4 + .7 * l)[..., None] * k; w = np.clip(1 - v / .02, 0, 1)[..., None]; return np.clip(c * (1 - w * .7) + hexa('#2a1a3a') * w * .7 + (np.clip(l - 1.02, 0, 1) * 2)[..., None], 0, 1)
def cheveux(): x = np.arange(G); w = flou(bruit(G, 6, 4, 13), 6) * 70; k = np.random.default_rng(6).random(G * 2); a = k[((x[None] + w * (1 + .4 * np.sin(x / G * 2 * np.pi))[:, None]).astype(int) % G)]; a = a * .6 + .4 * np.roll(a, 3, 1); return vide('#2a1d16') * (.25 + 1.7 * a ** 2)[..., None]
def dents():
    c = vide('#3a0d10'); r = np.random.default_rng(8); n = 8; g = G // n
    def f(d):
        for i in range(n):
            for j in range(-1, n + 1): x, y = i * g + g / 2, j * g + g / 2 + (g / 2 if i % 2 else 0); w, h = g * .46, g * .5; b = r.integers(150, 205); d.rounded_rectangle((x - w, y - h, x + w, y + h), 18, fill=(int(b), int(b * .9), int(b * .62))); d.rounded_rectangle((x - w + 8, y - h + 6, x + w - 14, y + h - 16), 14, fill=(int(b * 1.13), int(b * 1.04), int(b * .78))); d.line((x - 10, y - 8, x + 4, y + 2, x + 14, y - 6), fill=(90, 60, 40), width=3)
    r = np.random.default_rng(8); return sale(pose(c, dessin(f)), .5, 5)
def tend(k, pente=1.1):
    """La toile ne colle pas : elle descend en pente douce autour de ce qui la pousse."""
    k = flou(k, 2.2)
    for i in range(46):
        for a, b, d in ((1, 0, 1.), (-1, 0, 1.), (0, 1, 1.), (0, -1, 1.), (1, 1, 1.41), (-1, 1, 1.41), (1, -1, 1.41), (-1, -1, 1.41)): k = np.maximum(k, np.roll(k, (a, b), (0, 1)) - pente * d)
    return flou(k, 2.6)
def tissu(c, qui, fond=1.2, plis=1., g=2):
    h = flou(bruit(G, 5, 4, g), 5) * 26 * plis; k = np.zeros((G, G)); [presse(k, *q) for q in qui]; h = np.maximum(h, tend(k)) if qui else h; h = flou(h, 1.5); l = eclaire(h, .55 * fond); return np.clip(hexa(c) * (.22 + 1. * l)[..., None], 0, 1)
def visages(): R = lambda n, d=620: relief(n, d); return tissu('#a39a86', [(R('dame'), 130, 130, 10), (R('groom'), 390, 120, -16), (R('petit', 520), 230, 380, 8), (R('concierge', 600), 460, 380, -24), (relief('chef', 600, MAIN), 262, 190, 160), (relief('dame', 620, MAIN), 60, 420, 200)], 1.1)
def mains(): Z = [relief('chef', 520, MAIN), relief('dame', 640, MAIN), relief('groom', 590, MAIN)]; c = tissu('#6a5a3e', [(Z[i % 3], x, y, a) for i, (x, y, a) in enumerate(((90, 110, 170), (260, 70, 200), (420, 130, 150), (170, 270, 185), (350, 300, 165), (60, 430, 195), (250, 440, 175), (450, 440, 200)))], 1.3, .3); d = damas('#6a5a3e', '#8f7d52', g=4) / hexa('#6a5a3e'); return np.clip(c * (.4 + .6 * d), 0, 1)
def eau(): h = flou(bruit(G, 6, 4, 61), 3); l = eclaire(h * 30, 1.2); return np.clip(hexa('#0d2a2c') * (.5 + .9 * l)[..., None] + (np.clip(l - .98, 0, 1) * 1.6)[..., None] * hexa('#6fa39a'), 0, 1)
def brique():
    r = np.random.default_rng(4); c = vide('#241a16'); n = 12; h = G // n
    for j in range(n):
        for i in range(-1, 4): x0, x1 = int(i * G / 4 + (G / 8 if j % 2 else 0)) + 4, int((i + 1) * G / 4 + (G / 8 if j % 2 else 0)) - 4; c[j * h + 4:(j + 1) * h - 3, np.arange(x0, x1) % G] = hexa('#6a3226') * r.uniform(.6, 1.15)
    return sale(c * (.7 + .5 * bruit(G, 30, 3, 9))[..., None], .6, 14)
def combles():
    c = photo('planks', .62); x = np.arange(G); p = (x % (G // 2)); m = p < 70; c[:, m] = photo('wood', .8)[:, m] * (.55 + .5 * np.sin(p[m] / 70 * np.pi))[None, :, None]; c[:, (p >= 70) & (p < 92)] *= .35; return c
def moquette2():
    def f(d):
        for i in range(-1, 5):
            for j in range(-1, 9): x, y = (i + .5 * (j % 2)) * G / 4 + 64, j * G / 8 + 32; d.ellipse((x - 60, y - 58, x + 60, y + 58), fill='#4a1118', outline='#b0803a', width=8); d.ellipse((x - 34, y - 36, x + 34, y + 36), fill='#1c2a30', outline='#8a5a2a', width=6); d.ellipse((x - 9, y - 26, x + 9, y + 26), fill='#b0803a')
    return sale(pose(vide('#2a0c10'), dessin(f)) * (.75 + .35 * ro.random((G, G)))[..., None], .5, 31)
def caissons():
    c = photo('wood', .75); x = np.arange(G) % (G // 2) / (G / 2); b = np.minimum(x, 1 - x); m = np.minimum.outer(b, b); return c * (.35 + .75 * np.clip((m - .04) * 14, 0, 1) - .25 * np.clip((m - .16) * 9, 0, 1))[..., None]
def velours(): x = np.arange(G) * 2 * np.pi * 6 / G; f = .5 + .5 * np.sin(x + .6 * np.sin(x * .5)); return vide('#7a141e') * (.22 + .95 * f ** 1.6)[None, :, None] * (.85 + .25 * bruit(G, 9, 3, 2))[..., None]
def viandes(): return sale(carreaux('#b9b49c', '#5a5a4a', 8, .06), 1.0, 17, 1.2)
def tapisserie(c1, c2, g): return sale(damas(c1, c2, g=g), .55, g + 40, .5)
MURS = dict(sang=lambda: tapisserie('#5e1f22', '#8a4a34', 1), rideau=lambda: sale(photo('wall-a', 1.05), .4, 2, .4), kaki=lambda: tapisserie('#5d5c3a', '#857f4e', 3), moquette=lambda: photo('carpet', 1.25, 1.2), parquet=lambda: photo('parquet', 1.15), damier=lambda: sale(photo('tiles', 1.1), .35, 4), platre=lambda: sale(photo('plaster', .95), .6, 6), bois=lambda: photo('wood', 1.05), planches=lambda: photo('planks', 1.05), lino=lambda: sale(photo('lino', 1.), .5, 7), faience=viandes, pierre=lambda: photo('stone', .95),
    enfant=enfant, dechire=dechire, chair=chair, piscine=lambda: sale(carreaux('#5f9a94', '#2a4a4a', 16, .22), .75, 19, .7), eau=eau, dort=lambda: sale(damas('#3d4a44', '#6a7a62', False), .5, 23), veille=lambda: sale(damas('#3d4a44', '#6a7a62', True, 6), .5, 23), mains=mains, brique=brique, combles=combles, velours=velours, moquette2=moquette2, cheveux=cheveux, dents=dents, visages=visages, caissons=caissons, drap=lambda: tissu('#a9a08c', [], 1.3, 1.6, 7), noir=lambda: vide('#0a0808'))
if __name__ == '__main__':
    im = Image.new('RGB', (T, T * len(MURS)))
    for i, (n, f) in enumerate(MURS.items()):
        c = np.clip(f(), 0, 1); c = c.reshape(T, S, T, S, 3).mean((1, 3)); im.paste(Image.fromarray(B.pauvre([c], 16, 1.1)[0]), (0, T * i))
    im.save(sys.argv[2]); print(list(MURS)); q = Image.new('RGB', (T * 10, T * 3)); [q.paste(im.crop((0, T * i, T, T * i + T)), (T * (i % 10), T * (i // 10))) for i in range(len(MURS))]; q.save(sys.argv[2].replace('.png', '-pl.jpg'), quality=92)
