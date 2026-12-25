"""Paints the ground, the walls and the leaves: python textures.py OUT_DIR [NAME...]

Grounds and walls are seamless. Each gives a colour image, whose alpha is its height,
and a relief image (normal x, normal y, roughness). Leaves share one atlas of 4 x 4.
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 1024
OUT, ONLY = sys.argv[1], set(sys.argv[2:])
os.makedirs(OUT, exist_ok=True)
yy, xx = np.mgrid[0:N, 0:N] / N


def field(power=2.0, low=1, high=N, seed=0, stretch=(1, 1)):
    r = np.random.default_rng(seed)
    f = np.fft.fftfreq(N) * N
    k = np.hypot(f[None] * stretch[0], f[:, None] * stretch[1])
    amp = np.where((k >= low) & (k <= high), 1 / np.maximum(k, 1) ** (power / 2 + 0.5), 0)
    v = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * amp).real
    return (v - v.mean()) / v.std()


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def warp(img, dx, dy):
    x, y = ((xx + dx) % 1) * N, ((yy + dy) % 1) * N
    x0, y0 = x.astype(int) % N, y.astype(int) % N
    fx, fy = x - np.floor(x), y - np.floor(y)
    x1, y1 = (x0 + 1) % N, (y0 + 1) % N
    if img.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def cells(count, seed, jitter=0.9):
    """Periodic Worley: distance to the first and second points, and which one is first."""
    r = np.random.default_rng(seed)
    g = np.stack(np.meshgrid(np.arange(count), np.arange(count)), -1).reshape(-1, 2)
    pts = (g + 0.5 + (r.random(g.shape) - 0.5) * jitter) / count
    d1, d2, who = np.full((N, N), 9.0), np.full((N, N), 9.0), np.zeros((N, N), int)
    for i, (px, py) in enumerate(pts):
        r0 = 2.2 / count
        ys, xs = np.arange(int((py - r0) * N), int((py + r0) * N) + 1), np.arange(int((px - r0) * N), int((px + r0) * N) + 1)
        d = np.hypot(ys[:, None] / N - py, xs[None] / N - px) * count
        ix = np.ix_(ys % N, xs % N)
        a, b, w = d1[ix], d2[ix], who[ix]
        closer = d < a
        d2[ix] = np.where(closer, a, np.minimum(b, d))
        d1[ix] = np.where(closer, d, a)
        who[ix] = np.where(closer, i, w)
    return d1, d2, who


def hexa(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255


def mix(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def ramp(v, *stops):
    """Colours along 0..1."""
    v = np.clip(v, 0, 1) * (len(stops) - 1)
    out = np.zeros((*v.shape, 3))
    for i, (a, b) in enumerate(zip(stops, stops[1:])):
        t = np.clip(v - i, 0, 1)
        on = (v >= i) & ((v < i + 1) | (i == len(stops) - 2))
        out[on] = (hexa(a) * (1 - t[..., None]) + hexa(b) * t[..., None])[on]
    return out


def unit(h):
    lo, hi = np.percentile(h, 1), np.percentile(h, 99)
    return np.clip((h - lo) / (hi - lo), 0, 1)


def save(name, color, height, rough, bump):
    if ONLY and name not in ONLY:
        return
    h = unit(height)
    rgba = np.concatenate([np.clip(color, 0, 1), h[..., None] * 0.9 + 0.1], -1)
    Image.fromarray((rgba * 255).astype(np.uint8), "RGBA").save(f"{OUT}/{name}.webp", quality=72, method=6, exact=True, alpha_quality=40)
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * bump * N / 256
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * bump * N / 256
    n = np.sqrt(dx * dx + dy * dy + 1)
    rgb = np.stack([-dx / n * 0.5 + 0.5, dy / n * 0.5 + 0.5, np.broadcast_to(np.clip(rough, 0, 1), (N, N))], -1)
    Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{name}-relief.webp", quality=62, method=6)
    print(name, flush=True)


def want(name):
    return not ONLY or name in ONLY


def strokes(count, long, wide, seed, lean=0.0, spread=3.14):
    """Many small blades on top of each other; returns height, a random number per blade and the place along it."""
    r = np.random.default_rng(seed)
    q = 1
    img, who, along = np.zeros((N, N)), np.zeros((N, N)), np.zeros((N, N))
    for i in range(count):
        a = lean + (r.random() - 0.5) * 2 * spread
        x, y, l, w, tint, z = r.random() * N, r.random() * N, long * (0.6 + 0.8 * r.random()), wide * (0.7 + 0.6 * r.random()), r.random(), 0.35 + 0.65 * i / count
        n = int(l)
        t = np.arange(n) / n
        bend = (r.random() - 0.5) * 1.6
        px, py = x + np.cos(a + bend * t) * t * l, y + np.sin(a + bend * t) * t * l
        for k in range(-int(w) - 1, int(w) + 2):
            ww = w * (1 - t ** 1.7) + 0.35
            on = np.abs(k) <= ww
            ix, iy = (px - np.sin(a + bend * t) * k).astype(int) % N, (py + np.cos(a + bend * t) * k).astype(int) % N
            hh = z * (0.55 + 0.45 * t) - np.abs(k) / (w + 1) * 0.12
            img[iy[on], ix[on]] = hh[on]
            who[iy[on], ix[on]] = tint
            along[iy[on], ix[on]] = t[on]
    return img, who, along


def grounds():
    if want("grass"):
        h, who, t = strokes(15000, 46, 2.6, 1)
        patch = field(2.2, 1, 9, 2)
        c = ramp(0.18 + 0.42 * who + 0.32 * t + 0.09 * patch, "#1e2814", "#38461f", "#5b6b30", "#858f48", "#b0a962")
        c = mix(c, c * hexa("#d9a860") * 1.25, smooth(0.9, 0.99, who) * 0.8) * (0.45 + 0.75 * h[..., None])
        save("grass", c, h + 0.05 * patch, 0.82 - 0.12 * t, 2.4)
    if want("soil"):
        d1, d2, who = cells(38, 4)
        crumbs, big = np.clip(1 - d1 * 1.5, 0, 1), field(1.8, 1, 200, 5)
        d3, _, w3 = cells(11, 6)
        stones = np.clip(0.42 - d3 + 0.05 * field(1.5, 8, 60, 7), 0, 1) * (np.random.default_rng(1).random(121)[w3] > 0.55)
        h = 0.35 * big + 0.55 * crumbs + stones * 3
        c = ramp(0.45 + 0.16 * big + 0.2 * (crumbs - 0.4), "#1f150d", "#3c2a1a", "#5b4329", "#7b6142")
        c = mix(c, ramp(0.5 + 0.2 * big, "#5d5a50", "#8d8a7c"), smooth(0.02, 0.1, stones))
        litter = field(1.2, 30, 160, 9)
        c = mix(c, np.broadcast_to(hexa("#7a5a2c"), c.shape), smooth(1.5, 2.2, litter) * 0.6)
        save("soil", c, h, 0.92, 0.9)
    if want("rock"):
        w = field(2.2, 1, 40, 11)
        layers = field(2.0, 2, 300, 12, (0.16, 1))
        layers = warp(layers, w * 0.02, w * 0.03)
        d1, d2, _ = cells(6, 13)
        crack = np.clip((d2 - d1) * 5 + 0.25 * field(1.6, 8, 90, 14), 0, 1)
        h = layers * 0.6 + 0.8 * crack + 0.2 * field(1.4, 30, N, 15)
        c = ramp(0.48 + 0.15 * layers + 0.08 * w, "#2f302e", "#5a5b55", "#7f7d73", "#a7a396") * (0.55 + 0.45 * crack[..., None])
        lichen = smooth(0.9, 1.7, field(1.9, 4, 200, 16))
        c = mix(c, np.broadcast_to(hexa("#9aa05c"), c.shape), lichen * 0.55)
        save("rock", c, h, 0.85 - 0.1 * lichen, 1.5)
    if want("gravel"):
        # An old road: broken slabs, joints full of grit and grass.
        d1, d2, who = cells(5, 21, 0.75)
        joint = d2 - d1 + 0.05 * field(1.4, 20, 200, 22)
        slab = smooth(0.05, 0.16, joint)
        g1, g2, gw = cells(46, 23)
        grit = np.clip(1 - g1 * 1.35, 0, 1)
        tilt = np.random.default_rng(3).normal(size=25)[who] * 0.25
        h = slab * (1.6 + tilt) + (1 - slab) * grit * 0.7 + 0.1 * field(1.3, 30, N, 24)
        pits = smooth(1.3, 2.2, field(1.1, 40, 300, 25))
        c = mix(ramp(0.3 + 0.5 * grit, "#3a332a", "#8b8270"), ramp(0.52 + tilt * 0.5 + 0.13 * field(2, 1, 200, 26), "#5b5a55", "#87857c", "#a9a69a"), slab)
        c = mix(c, np.broadcast_to(hexa("#4c5a26"), c.shape), smooth(0.4, 1.4, field(2, 3, 100, 27)) * (1 - slab) * 0.85) * (1 - 0.35 * pits * slab)[..., None]
        save("gravel", c, h, 0.86, 1.0)
    if want("mud"):
        w = field(2.4, 1, 60, 31)
        ripple = np.sin((yy * 22 + w * 0.5) * math.tau) * 0.3
        d1, _, _ = cells(17, 33)
        holes = np.clip(0.3 - d1, 0, 1) * 3
        wet = smooth(0.2, -0.7, w)
        h = w * 0.7 + ripple * 0.5 - holes + 0.08 * field(1.3, 30, N, 32)
        c = ramp(0.5 + 0.15 * w + 0.1 * ripple, "#15130d", "#2c281a", "#474029", "#66593a")
        c = mix(c, np.broadcast_to(hexa("#7c3f1d"), c.shape), smooth(0.7, 2.0, field(2, 2, 120, 34)) * 0.5)
        save("mud", c, h, 0.72 - 0.55 * wet, 1.1)
    if want("moss"):
        d1, d2, who = cells(30, 41)
        tuft = np.clip(1 - d1 ** 2 * 1.3, 0, 1)
        fine = field(1.1, 60, N, 42)
        big = field(2.2, 1, 12, 43)
        h = tuft + 0.18 * fine + 0.3 * big
        c = ramp(0.3 + 0.4 * tuft + 0.1 * fine + 0.12 * big, "#16210c", "#33481a", "#5d7a2a", "#93a746")
        save("moss", c, h, 0.95, 1.3)


def walls():
    if want("concrete"):
        # Board-marked: the grain of planks that were taken away a thousand years ago.
        rows = 8
        r = np.random.default_rng(51)
        row = np.floor(yy * rows).astype(int)
        grain = field(1.7, 2, N, 52, (1, 0.05))
        shift = r.random(rows)[row]
        grain = warp(grain, shift, 0 * yy)
        edge = np.abs((yy * rows) % 1 - 0.5) * 2
        seam = smooth(0.94, 1.0, edge)
        d1, _, _ = cells(26, 53)
        bubbles = smooth(0.16, 0.05, d1) * (field(1.6, 2, 20, 54) > 0.5)
        big = field(2.2, 1, 16, 55)
        stain = field(2.0, 1, 200, 56, (0.12, 1))
        h = grain * 0.12 - bubbles * 1.6 + seam * 0.5 + (r.normal(size=rows) * 0.18)[row] + 0.08 * field(1.0, 60, N, 57)
        c = ramp(0.56 + 0.1 * big + 0.045 * grain + 0.07 * (r.normal(size=rows))[row], "#55534d", "#86837a", "#aeaa9e", "#c9c4b5")
        c = c * (1 - 0.3 * smooth(0.3, 1.9, stain))[..., None] * (1 - 0.45 * bubbles)[..., None]
        save("concrete", c, h, 0.86 - 0.05 * big, 1.3)
    if want("slab"):
        big, fine = field(2.2, 1, 30, 61), field(1.2, 40, N, 62)
        d1, d2, who = cells(24, 63)
        aggregate = np.clip(0.42 - d1, 0, 1) * smooth(0.0, 1.1, field(1.8, 3, 60, 64))
        c1, c2, _ = cells(3, 65, 1.0)
        crack = smooth(0.02, 0.0, (c2 - c1) + 0.02 * field(1.6, 10, 200, 66)) * (field(2, 1, 5, 67) > -0.2)
        h = 0.18 * big + 0.1 * fine + aggregate * 1.6 - crack * 2.2
        c = ramp(0.5 + 0.13 * big + 0.03 * fine, "#4d4c48", "#77756d", "#9c998d", "#b9b4a6")
        c = mix(c, ramp(np.random.default_rng(4).random(576)[who], "#5b4a3a", "#8f8c80", "#b5a98e"), smooth(0.05, 0.2, aggregate)) * (1 - 0.6 * crack)[..., None]
        save("slab", c, h, 0.8, 1.2)
    if want("metal"):
        # Painted plates, scratched down to the steel, with rust running from the bolts.
        r = np.random.default_rng(71)
        big, fine = field(2.1, 1, 60, 72), field(1.2, 60, N, 73)
        run = field(1.9, 1, N, 74, (0.07, 1))
        chips = smooth(0.9, 1.25, field(1.7, 5, 300, 75) + 0.35 * run)
        scratch, _, _ = strokes(500, 120, 0.4, 76, 1.2, 0.5)
        h = 0.05 * fine - chips * 0.5 - scratch * 0.15 + 0.1 * big
        c = ramp(0.5 + 0.12 * big, "#7d8a82", "#a9b3a4", "#c9cbb6")
        c = mix(c, ramp(0.5 + 0.2 * fine, "#4a2a17", "#7b4420", "#a8622b"), np.clip(chips + smooth(0.8, 2.4, run) * 0.55, 0, 1))
        save("metal", c, h, 0.52 + 0.35 * chips, 1.0)
    if want("rust"):
        big, fine, run = field(2.1, 1, 80, 81), field(1.3, 20, N, 82), field(1.9, 1, N, 83, (0.1, 1))
        d1, _, _ = cells(33, 84)
        blister = np.clip(0.4 - d1, 0, 1) * (big > 0.1)
        h = 0.3 * fine + blister * 1.4 + 0.3 * big
        c = ramp(0.45 + 0.17 * big + 0.09 * fine + 0.08 * run, "#24140d", "#4e2a17", "#7f4522", "#a9652f", "#c58f55")
        c = mix(c, np.broadcast_to(hexa("#3f7f72"), c.shape), smooth(1.3, 2.3, field(2, 2, 120, 85)) * 0.55)
        save("rust", c, h, 0.9 - 0.12 * smooth(0, 2, run), 0.9)
    if want("bark"):
        w = field(2.2, 1, 24, 91)
        d1, d2, _ = cells(12, 92)
        ridges = field(1.7, 5, 400, 93, (0.17, 1))
        ridges = warp(ridges, w * 0.03, w * 0.012)
        deep = smooth(-0.6, 0.7, ridges)
        h = deep * 1.6 + 0.2 * field(1.2, 40, N, 94)
        c = ramp(0.2 + 0.55 * deep + 0.08 * w, "#1a130d", "#3d2f22", "#6a5641", "#94826a")
        c = mix(c, np.broadcast_to(hexa("#66763a"), c.shape), smooth(0.6, 1.8, field(2, 2, 60, 95)) * 0.5 * deep)
        save("bark", c, h, 0.92, 1.7)


# --- Leaves -----------------------------------------------------------------------------
Q = 2
CELL = 256


def leaf(d, x, y, a, l, w, shade, vein=True, curve=0.0, point=1.4):
    """A pointed leaf from its stalk at (x, y) along angle a."""
    n, left, right, mid = 12, [], [], []
    for i in range(n + 1):
        t = i / n
        b = a + curve * t
        cx, cy = x + math.cos(b) * l * t, y + math.sin(b) * l * t
        ww = w * math.sin(math.pi * t ** 0.75) ** point * 0.5 if 0 < t < 1 else 0
        left.append((cx - math.sin(b) * ww, cy + math.cos(b) * ww))
        right.append((cx + math.sin(b) * ww, cy - math.cos(b) * ww))
        mid.append((cx, cy))
    col = lambda k: tuple(int(max(0, min(255, c * k))) for c in shade) + (255,)
    d.polygon(left + mid[::-1], fill=col(1.0))
    d.polygon(right + mid[::-1], fill=col(0.82))
    if vein:
        d.line(mid, fill=col(1.3), width=max(1, int(w * 0.05)))


def atlas():
    if not want("leaves"):
        return
    r = np.random.default_rng(7)
    S = CELL * Q
    sheet = Image.new("RGBA", (S * 4, S * 4), (0, 0, 0, 0))

    def cell(i, paint, under):
        im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        paint(ImageDraw.Draw(im))
        # Bleeds colour outwards so that edges never turn black at a distance.
        base = Image.new("RGBA", (S, S), (*under, 0))
        px = np.array(im).astype(float)
        a = px[..., 3:] / 255
        small = im.resize((32, 32), Image.BOX)
        s = np.array(small).astype(float)
        fill = np.where(s[..., 3:] > 8, s[..., :3] / np.maximum(s[..., 3:] / 255, 0.03), np.array(under, float))
        fill = np.array(Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8)).resize((S, S), Image.BICUBIC)).astype(float)
        px[..., :3] = px[..., :3] * a + fill * (1 - a)
        sheet.paste(Image.fromarray(np.clip(px, 0, 255).astype(np.uint8), "RGBA"), ((i % 4) * S, (i // 4) * S))
        del base

    def tint(*c):
        k = 0.75 + 0.5 * r.random()
        return tuple(float(v) * k * (0.95 + 0.1 * r.random()) for v in c)

    def spray(d, count, size, wide, color, stem, spread=1.0, droop=0.0):
        """A twig from the bottom middle, leaves on both sides, the last at the tip."""
        for branch in range(5):
            a0 = -math.pi / 2 + (branch - 2) * 0.42 * spread + (r.random() - 0.5) * 0.2
            x, y, a = S * 0.5, S * 0.97, a0
            long = S * (0.88 if branch == 2 else 0.74 if branch in (1, 3) else 0.56)
            steps = count
            for i in range(steps):
                nx, ny = x + math.cos(a) * long / steps, y + math.sin(a) * long / steps
                d.line([(x, y), (nx, ny)], fill=(*stem, 255), width=max(2, int(S * 0.012 * (1 - i / steps))))
                x, y = nx, ny
                a += droop + (r.random() - 0.5) * 0.12
                for s in (-1, 1):
                    if i > 0:
                        leaf(d, x, y, a + s * (0.75 + 0.3 * r.random()), S * size * (0.7 + 0.5 * r.random()), S * wide, tint(*color), curve=-s * 0.3)
            leaf(d, x, y, a, S * size, S * wide, tint(*color))

    def oak(d):
        spray(d, 6, 0.17, 0.1, (92, 120, 44), (74, 58, 36))

    def needles(d):
        for branch in range(7):
            a = -math.pi / 2 + (branch - 3) * 0.3
            long = S * (0.9 - abs(branch - 3) * 0.09)
            x0, y0 = S / 2, S * 0.98
            x1, y1 = x0 + math.cos(a) * long, y0 + math.sin(a) * long
            for i in range(60):
                t = 0.12 + 0.88 * i / 60
                x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                for s in (-1, 1):
                    b = a + s * (0.55 + 0.25 * r.random())
                    l = S * 0.085 * (1.15 - t * 0.6)
                    d.line([(x, y), (x + math.cos(b) * l, y + math.sin(b) * l)], fill=(*[int(v) for v in tint(58, 92, 66)], 255), width=3)
            d.line([(x0, y0), (x1, y1)], fill=(70, 52, 36, 255), width=5)

    def vine(d):
        # Hangs from the top: a cable that grew leaves.
        for k in range(5):
            x = S * (0.14 + 0.18 * k)
            y, a = 0.0, math.pi / 2
            end = S * (0.98 - 0.32 * r.random())
            while y < end:
                nx, ny = x + math.cos(a) * S * 0.04, y + S * 0.04
                d.line([(x, y), (nx, ny)], fill=(48, 44, 38, 255), width=5)
                x, y = nx, ny
                a = math.pi / 2 + (r.random() - 0.5) * 0.5
                for s in (-1, 1):
                    if r.random() < 0.8:
                        leaf(d, x, y, math.pi / 2 - s * (0.8 + 0.4 * r.random()), S * 0.085, S * 0.05, tint(120, 142, 62), curve=s * 0.3)

    def bush(d):
        spray(d, 7, 0.12, 0.085, (70, 104, 48), (80, 54, 40), 1.25)

    def berries(d):
        spray(d, 6, 0.13, 0.085, (76, 102, 50), (86, 50, 44), 1.2)
        for _ in range(16):
            x, y, q = S * (0.2 + 0.6 * r.random()), S * (0.15 + 0.6 * r.random()), S * 0.028
            d.ellipse([x - q, y - q, x + q, y + q], fill=(214, 74, 40, 255))
            d.ellipse([x - q * 0.5, y - q * 0.6, x, y - q * 0.1], fill=(255, 190, 140, 255))

    def flax(d):
        for _ in range(26):
            x, a = S * (0.42 + 0.16 * r.random()), -math.pi / 2 + (r.random() - 0.5) * 0.8
            l = S * (0.6 + 0.35 * r.random())
            leaf(d, x, S * 0.99, a, l, S * 0.022, tint(142, 150, 78), False, (r.random() - 0.5) * 0.5)
            if r.random() < 0.5:
                ex, ey = x + math.cos(a) * l * 0.96, S * 0.99 + math.sin(a) * l * 0.96
                for k in range(5):
                    leaf(d, ex, ey, k * 1.257 + r.random(), S * 0.05, S * 0.035, tint(120, 160, 228), False)

    def reed(d):
        for _ in range(16):
            x, a = S * (0.38 + 0.24 * r.random()), -math.pi / 2 + (r.random() - 0.5) * 0.42
            l = S * (0.7 + 0.27 * r.random())
            leaf(d, x, S * 0.99, a, l, S * 0.03, tint(128, 118, 62), False, (r.random() - 0.5) * 0.4)
            if r.random() < 0.55:
                ex, ey = x + math.cos(a) * l * 0.8, S * 0.99 + math.sin(a) * l * 0.8
                d.line([(ex, ey), (ex + math.cos(a) * S * 0.12, ey + math.sin(a) * S * 0.12)], fill=(92, 52, 30, 255), width=int(S * 0.03))

    def mangrove(d):
        spray(d, 6, 0.15, 0.075, (104, 98, 40), (60, 48, 38), 1.0, 0.0)

    def frond(d):
        # A fern: one long rachis with leaflets getting shorter.
        for k, a0 in enumerate((-0.75, -0.25, 0.3, 0.8)):
            x, y, a = S * 0.5, S * 0.98, -math.pi / 2 + a0 * 0.8
            for i in range(26):
                t = i / 26
                x, y = x + math.cos(a) * S * 0.034, y + math.sin(a) * S * 0.034
                a += a0 * 0.045
                for s in (-1, 1):
                    leaf(d, x, y, a + s * 1.15, S * 0.13 * math.sin(math.pi * (0.12 + 0.88 * t)) + 2, S * 0.026, tint(82, 116, 50), False)

    def tuft(d):
        for i in range(34):
            x, a = S * (0.3 + 0.4 * r.random()), -math.pi / 2 + (r.random() - 0.5) * 0.9
            leaf(d, x, S * 1.0, a, S * (0.45 + 0.5 * r.random()), S * 0.032, tint(120, 142, 62), False, (r.random() - 0.5) * 0.9)

    def moonleaf(d):
        for k in range(7):
            a = -math.pi / 2 + (k - 3) * 0.36
            leaf(d, S * 0.5, S * 0.97, a, S * (0.8 - abs(k - 3) * 0.08), S * 0.17, tint(86, 124, 104), True, (k - 3) * 0.12)

    def ivy(d):
        for _ in range(120):
            x, y = S * r.random(), S * r.random()
            if r.random() > 1.15 - y / S * 0.8:
                continue
            for k in (-0.7, 0, 0.7):
                leaf(d, x, y, math.pi / 2 + k + (r.random() - 0.5), S * 0.07, S * 0.05, tint(66, 98, 44), False)

    def dead(d):
        def go(x, y, a, l, w):
            if l < S * 0.03:
                return
            nx, ny = x + math.cos(a) * l, y + math.sin(a) * l
            d.line([(x, y), (nx, ny)], fill=(*[int(v) for v in tint(96, 84, 70)], 255), width=max(2, int(w)))
            for s in (-1, 1):
                go(nx, ny, a + s * (0.25 + 0.4 * r.random()), l * (0.66 + 0.2 * r.random()), w * 0.65)
        go(S / 2, S * 0.99, -math.pi / 2, S * 0.27, 14)

    def elder(d):
        spray(d, 5, 0.22, 0.13, (72, 108, 58), (70, 58, 40))

    def glowcap(d):
        for _ in range(9):
            x, l = S * (0.2 + 0.6 * r.random()), S * (0.3 + 0.5 * r.random())
            d.line([(S * 0.5, S * 0.99), (x, S - l)], fill=(70, 96, 92, 255), width=6)
            q = S * 0.05
            d.pieslice([x - q * 1.5, S - l - q, x + q * 1.5, S - l + q], 180, 360, fill=(150, 255, 226, 255))

    def petal(d):
        for k in range(9):
            leaf(d, S * 0.5, S * 0.5, k / 9 * math.tau, S * 0.46, S * 0.2, tint(196, 70, 86), True)
        d.ellipse([S * 0.42, S * 0.42, S * 0.58, S * 0.58], fill=(250, 214, 120, 255))

    for i, (f, under) in enumerate([(oak, (84, 108, 42)), (needles, (54, 84, 60)), (vine, (110, 130, 58)), (bush, (66, 96, 46)), (berries, (76, 98, 48)), (flax, (136, 144, 80)), (reed, (120, 108, 58)), (mangrove, (98, 92, 40)),
                                    (frond, (78, 108, 48)), (tuft, (112, 132, 58)), (moonleaf, (84, 118, 100)), (ivy, (62, 90, 42)), (dead, (92, 80, 66)), (elder, (70, 100, 54)), (glowcap, (90, 150, 140)), (petal, (180, 70, 80))]):
        cell(i, f, under)
    im = sheet.resize((CELL * 4, CELL * 4), Image.LANCZOS)
    im.save(f"{OUT}/leaves.webp", quality=88, method=6, exact=True)
    print("leaves", flush=True)


grounds()
walls()
atlas()
