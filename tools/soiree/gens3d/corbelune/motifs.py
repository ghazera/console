# Les tissus, les papiers peints, les tapis et les tableaux de Corbelune : dessinés ici, à la règle et au hasard. python3 motifs.py DOSSIER
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; os.makedirs(D, exist_ok=True); R = np.random.default_rng(11); T = 2 * math.pi
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def bruit(h, w, o=5, s=0):
    r = np.random.default_rng(s); a = np.zeros((h, w)); f = 1.
    for k in range(o): n = 4 * 2 ** k; a += f * np.asarray(Image.fromarray(r.random((n, n)).astype('f')).resize((w, h), 3)); f *= .55
    return (a - a.min()) / (a.max() - a.min())
def use(im, k=.25, s=0): a = np.asarray(im.convert('RGB')).astype(float); b = bruit(*a.shape[:2], 6, s)[..., None]; return Image.fromarray(np.clip(a * (1 - k + 2 * k * b), 0, 255).astype('uint8'))
def garde(im, nom, k=.18): use(im, k, len(nom)).save(f'{D}/{nom}.png')
def fleur(d, x, y, r, c, n=8, a0=0., p=.45):
    for i in range(n): a = a0 + T * i / n; X, Y = x + math.cos(a) * r * .6, y + math.sin(a) * r * .6; q = [(X + math.cos(a) * r * .42 * math.cos(t) - math.sin(a) * r * p * .42 * math.sin(t), Y + math.sin(a) * r * .42 * math.cos(t) + math.cos(a) * r * p * .42 * math.sin(t)) for t in np.linspace(0, T, 18)]; d.polygon(q, fill=c)
    d.ellipse([x - r * .2, y - r * .2, x + r * .2, y + r * .2], fill=c)
def tapis(nom, w, h, c0, c1, c2, c3, seed=0):
    r = np.random.default_rng(seed); S = 2; W, L = w * S, h * S; im = Image.new('RGB', (W, L), H(c0)); d = ImageDraw.Draw(im); m = min(W, L); b = int(m * .035)
    for k, c in ((1, c2), (1.5, c0), (4.2, c1), (4.7, c2), (5.2, c0)): q = int(b * k); d.rectangle([q, q, W - q, L - q], fill=H(c))
    # La bordure : une frise de fleurs.
    q = b * 2.85; pas = b * 2.4
    for (x0, y0, x1, y1) in ((q, q, W - q, q), (q, L - q, W - q, L - q), (q, q, q, L - q), (W - q, q, W - q, L - q)):
        n = max(2, round(math.hypot(x1 - x0, y1 - y0) / pas))
        for i in range(n + 1): u = i / n; x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u; fleur(d, x, y, b * .95, H(c3 if i % 2 else c2), 6 if i % 2 else 4, .4 * i)
    # Le champ : un médaillon, des rinceaux en miroir.
    cx, cy = W / 2, L / 2; P = [(r.uniform(.12, .92), r.uniform(.12, .92), r.uniform(.04, .1), r.integers(5, 9), [c1, c2, c3][r.integers(3)]) for _ in range(26)]
    ax, ay = W / 2 - b * 6.2, L / 2 - b * 6.2
    for u, v, t, n, c in P:
        for sx in (-1, 1):
            for sy in (-1, 1): fleur(d, cx + sx * u * ax, cy + sy * v * ay, m * t, H(c), int(n), u * 9, .5)
    for k, c in ((.36, c2), (.33, c1), (.27, c0), (.22, c3), (.15, c1)):
        q = [(cx + math.cos(t) * m * k * (1 + .1 * math.cos(8 * t)) * (1.25 if W > L else 1), cy + math.sin(t) * m * k * (1 + .1 * math.cos(8 * t)) * (1.25 if L > W else 1)) for t in np.linspace(0, T, 160)]; d.polygon(q, fill=H(c))
    fleur(d, cx, cy, m * .13, H(c2), 12); im = im.resize((w, h), 1); a = np.asarray(im).astype(float); a *= (.93 + .07 * (np.arange(h) % 3 > 0))[:, None, None]; garde(Image.fromarray(a.astype('uint8')), nom, .16)
def damas(nom, c1, c2, n=512):
    im = Image.new('RGB', (n, n), H(c1)); d = ImageDraw.Draw(im); c = H(c2)
    for ox, oy in ((0, 0), (n / 2, n / 2), (n, 0), (0, n), (n, n)):
        for k, f in ((1, c), (.8, H(c1)), (.7, c)): d.polygon([(ox + math.sin(t) * n * .2 * k * (1 + .25 * math.cos(2 * t)), oy - math.cos(t) * n * .24 * k * (1 + .12 * math.cos(6 * t))) for t in np.linspace(0, T, 90)], fill=f)
        fleur(d, ox, oy, n * .1, H(c1), 8, 0, .5)
        for s in (-1, 1):
            for k in range(5): a = .5 + k * .5; d.ellipse([ox + s * math.sin(a) * n * .26 - 9, oy - math.cos(a) * n * .3 - 9, ox + s * math.sin(a) * n * .26 + 9, oy - math.cos(a) * n * .3 + 9], fill=c)
    garde(im, nom, .12)
def rayures(nom, c1, c2, c3, n=512):
    im = Image.new('RGB', (n, n), H(c1)); d = ImageDraw.Draw(im)
    for i in range(4): x = i * n / 4; d.rectangle([x, 0, x + n / 8, n], fill=H(c2)); d.rectangle([x + n / 8 - 3, 0, x + n / 8, n], fill=H(c3)); d.rectangle([x, 0, x + 3, n], fill=H(c3))
    for i in range(4):
        for j in range(4): fleur(d, i * n / 4 + n * 3 / 16, j * n / 4 + (n / 8 if i % 2 else 0), n * .035, H(c3), 5)
    garde(im, nom, .1)
def parquet(nom, c, genre='chevron', n=1024):
    im = Image.new('RGB', (n, n)); d = ImageDraw.Draw(im); C = [np.array(H(x)) for x in c]; f = lambda: tuple(int(v) for v in np.clip(C[R.integers(len(C))] * R.uniform(.82, 1.12), 0, 255))
    if genre == 'chevron':
        k = n // 8; e = k // 4
        for i in range(-2, 9):
            for j in range(-6, 40): x, y = i * k, j * e; s = 1 if i % 2 else -1; q = [(x, y), (x + k, y + s * k * .7), (x + k, y + s * k * .7 + e), (x, y + e)]; d.polygon(q, fill=f(), outline=tuple(int(v * .45) for v in C[0]))
    elif genre == 'versailles':
        k = n // 4
        for i in range(4):
            for j in range(4):
                x, y = i * k, j * k; d.rectangle([x, y, x + k, y + k], fill=f(), outline=(30, 14, 8)); m = 14
                for q in range(5): u = m + q * (k - 2 * m) / 5; a = (k - 2 * m) / 5; (d.rectangle([x + u, y + m, x + u + a, y + k - m], fill=f(), outline=(30, 14, 8)) if (i + j) % 2 else d.rectangle([x + m, y + u, x + k - m, y + u + a], fill=f(), outline=(30, 14, 8)))
                d.polygon([(x + k / 2, y + k * .3), (x + k * .7, y + k / 2), (x + k / 2, y + k * .7), (x + k * .3, y + k / 2)], fill=tuple(int(v * .6) for v in C[-1]), outline=(30, 14, 8))
    else:
        e = n // 12
        for j in range(12):
            x = -R.integers(0, 300)
            while x < n: l = R.integers(240, 460); d.rectangle([x, j * e, x + l, j * e + e], fill=f(), outline=tuple(int(v * .4) for v in C[0])); x += l
    a = np.asarray(im).astype(float); g = np.asarray(Image.fromarray(R.random((n // 2, 24)).astype('f')).resize((n, n), 3)); a *= .86 + .28 * g[..., None]; garde(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), nom, .1)
def damier(nom, c1, c2, joint, k=4, n=1024, losange=False):
    im = Image.new('RGB', (n, n), H(joint)); d = ImageDraw.Draw(im); e = n / k; m = 5
    for i in range(k):
        for j in range(k):
            x, y = i * e, j * e; d.rectangle([x + m, y + m, x + e - m, y + e - m], fill=H(c1 if (i + j) % 2 else c2))
            if losange: q = e * .2; [d.polygon([(X, Y - q), (X + q, Y), (X, Y + q), (X - q, Y)], fill=H(losange)) for X in (x, x + e) for Y in (y, y + e)]
    a = np.asarray(im).astype(float); v = np.abs(bruit(n, n, 6, 5) - .5); a = a * (1 - .16 * np.exp(-v * 60))[..., None]; garde(Image.fromarray(a.astype('uint8')), nom, .12)
def tableau(nom, genre, c, s):
    r = np.random.default_rng(s); w, h = (300, 400) if genre in ('portrait', 'nature') else (480, 300); im = Image.new('RGB', (w, h), H(c[0])); d = ImageDraw.Draw(im)
    if genre == 'portrait':
        d.ellipse([w * .1, h * .02, w * .9, h * .75], fill=H(c[1])); d.polygon([(w * .06, h), (w * .24, h * .66), (w * .5, h * .58), (w * .76, h * .66), (w * .94, h)], fill=H(c[2])); d.rectangle([w * .42, h * .48, w * .58, h * .64], fill=H('#b98a68')); d.ellipse([w * .32, h * .2, w * .68, h * .56], fill=H('#d8ab86')); d.pieslice([w * .28, h * .13, w * .72, h * .5], 180, 360, fill=H(c[3]))
        for x in (.43, .57): d.ellipse([w * x - 9, h * .36, w * x + 9, h * .385], fill=(245, 236, 215)), d.ellipse([w * x - 4, h * .36, w * x + 4, h * .386], fill=(25, 14, 10))
        d.arc([w * .43, h * .42, w * .57, h * .48], 200, 340, fill=(90, 36, 30), width=4); d.polygon([(w * .5, h * .6), (w * .42, h * .72), (w * .5, h * .78), (w * .58, h * .72)], fill=(236, 226, 205))
    elif genre == 'mer':
        for y in range(h): u = y / h; d.line([0, y, w, y], fill=tuple(int(a * (1 - u) + b * u) for a, b in zip(H(c[0]), H(c[1]))))
        d.ellipse([w * .66, h * .12, w * .78, h * .31], fill=(240, 226, 190))
        for k in range(7): d.polygon([(x, h * (.55 + k * .07) + 9 * math.sin(x * .04 + k * 2)) for x in range(0, w + 9, 8)] + [(w, h), (0, h)], fill=tuple(int(v * (.55 + .08 * k)) for v in H(c[2])))
        d.polygon([(w * .28, h * .6), (w * .5, h * .6), (w * .46, h * .7), (w * .32, h * .7)], fill=H(c[3])); d.polygon([(w * .38, h * .2), (w * .38, h * .58), (w * .26, h * .58)], fill=(226, 212, 186)); d.polygon([(w * .4, h * .25), (w * .4, h * .58), (w * .5, h * .58)], fill=(206, 190, 160))
    else:
        d.rectangle([0, h * .7, w, h], fill=H(c[2])); d.polygon([(w * .34, h * .45), (w * .66, h * .45), (w * .6, h * .8), (w * .4, h * .8)], fill=H(c[3])); [fleur(d, w * r.uniform(.22, .78), h * r.uniform(.12, .46), w * r.uniform(.07, .13), H(['#c8434a', '#e6c25a', '#e9dcc4', '#8a4a8a'][i % 4]), int(r.integers(5, 9)), i) for i in range(16)]
    im = im.filter(ImageFilter.GaussianBlur(1.4)); a = np.asarray(im).astype(float); u, v = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h)); a *= (1 - .45 * np.clip(u * u + v * v - .4, 0, 1))[..., None]; garde(Image.fromarray(a.astype('uint8')), nom, .22)
def etoiles():
    n = 1024; im = Image.new('RGB', (n, n), H('#101c3c')); d = ImageDraw.Draw(im); c = n / 2; o = H('#d9ae58')
    for r, w in ((500, 8), (470, 3), (350, 3), (335, 8), (170, 3)): d.ellipse([c - r, c - r, c + r, c + r], outline=o, width=w)
    for i in range(12): a = T * i / 12; d.line([c + math.cos(a) * 335, c + math.sin(a) * 335, c + math.cos(a) * 470, c + math.sin(a) * 470], fill=o, width=4); fleur(d, c + math.cos(a + T / 24) * 410, c + math.sin(a + T / 24) * 410, 34, o, 3 + i % 6, i)
    for i in range(70): a, r = R.uniform(0, T), 325 * math.sqrt(R.random()); x, y, q = c + math.cos(a) * r, c + math.sin(a) * r, R.uniform(2, 7); d.ellipse([x - q, y - q, x + q, y + q], fill=(240, 226, 184))
    for i in range(16): a = T * i / 16; k = 165 if i % 2 else 120; d.polygon([(c + math.cos(a) * k, c + math.sin(a) * k), (c + math.cos(a + .2) * 60, c + math.sin(a + .2) * 60), (c + math.cos(a - .2) * 60, c + math.sin(a - .2) * 60)], fill=o)
    d.ellipse([c - 70, c - 70, c + 70, c + 70], fill=H('#e8c67a')); garde(im, 'tapis-etoiles', .14)
    im = Image.new('RGB', (600, 400), H('#e2cf9f')); d = ImageDraw.Draw(im)
    for k in range(5): d.ellipse([300 - 36 * k - 20, 200 - 34 * k - 16, 300 + 36 * k + 20, 200 + 34 * k + 16], outline=H('#5a3a20'), width=3)
    q = [(R.uniform(40, 560), R.uniform(30, 370)) for _ in range(26)]; [d.line([*q[i], *q[i + 1]], fill=H('#7a3a24'), width=2) for i in range(0, 24, 1) if i % 5]; [d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=H('#30344e')) for x, y in q]; garde(im, 'carte-ciel', .3)
tapis('tapis-rouge', 900, 620, '#5c1420', '#8f2430', '#d3a45a', '#23304f', 1); tapis('tapis-long', 1100, 420, '#6a1620', '#8f2430', '#d9b06a', '#2a2438', 2); tapis('tapis-vert', 900, 620, '#183a32', '#2a5a4a', '#d3b06c', '#7a2a2c', 3); tapis('tapis-bleu', 900, 620, '#1c2a4a', '#34507a', '#d6b478', '#8a3030', 4); tapis('tapis-brun', 900, 620, '#3c2016', '#7a4024', '#d9b26a', '#2c4a48', 5); etoiles()
damas('mur-rouge', '#6e1f28', '#8a3038'); damas('mur-vert', '#1f4a3e', '#2f6250'); damas('mur-bleu', '#24375c', '#34507e'); damas('mur-or', '#a87c3c', '#c49a56'); rayures('mur-raye', '#4d2a4e', '#5e3760', '#c9a25c'); rayures('mur-creme', '#d8c49a', '#c8b083', '#9a6a3c'); damas('mur-couloir', '#5a3626', '#6e4631')
parquet('sol-chevron', ['#7a4826', '#8c5630', '#693c20']); parquet('sol-versailles', ['#a06a38', '#b67c46', '#8a5528'], 'versailles'); parquet('sol-planches', ['#5a3620', '#6b4228', '#4a2a18'], 'planches'); parquet('sol-sombre', ['#472a1c', '#553422', '#3a2016'])
damier('sol-couloir', '#e2d3b6', '#54423e', '#2c211e', 2, 1024, '#8a3a30'); damier('sol-cuisine', '#c9b494', '#8a3f2c', '#4a3428', 8); damier('sol-serre', '#a7a58c', '#8f9480', '#4a5040', 5); damier('sol-vestibule', '#efe3cc', '#2a2a30', '#8a7a62', 6, 1024)
for i, c in enumerate((['#3a2418', '#5e4028', '#23304a', '#2a1810'], ['#20302a', '#3e5a48', '#6e1f2a', '#c9b8a0'], ['#2c2038', '#54406a', '#3a2a20', '#7a4a26'], ['#3c2c1c', '#6a5230', '#1f4038', '#1a1210'])): tableau(f'portrait-{i}', 'portrait', c, i)
tableau('marine', 'mer', ['#2c3a56', '#b88a5a', '#39586a', '#4a2a1a'], 9); tableau('marine-2', 'mer', ['#5a3048', '#d89a58', '#3a4a58', '#2a1a14'], 10); tableau('bouquet', 'nature', ['#2a1f1a', '#3a2c20', '#5a3a22', '#3a5a6a'], 11)
print(len(os.listdir(D)), 'motifs')
