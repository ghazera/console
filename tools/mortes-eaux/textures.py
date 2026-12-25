"""Paints the seamless surfaces of every place: python textures.py OUT_DIR [NAME...]

Every surface gives a colour image and a relief image (normal x, normal y, roughness).
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 1024
OUT = sys.argv[1]
ONLY = set(sys.argv[2:])
os.makedirs(OUT, exist_ok=True)
yy, xx = np.mgrid[0:N, 0:N] / N
rng = np.random.default_rng(20)


def field(power=2.0, low=1, high=N, seed=0, stretch=(1, 1)):
    """Periodic random field, normalised to mean 0 and deviation 1."""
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
    """Samples with wrap-around displacement, in texture units."""
    x, y = ((xx + dx) % 1) * N, ((yy + dy) % 1) * N
    x0, y0 = x.astype(int) % N, y.astype(int) % N
    fx, fy = x - np.floor(x), y - np.floor(y)
    x1, y1 = (x0 + 1) % N, (y0 + 1) % N
    if img.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    return (img[y0, x0] * (1 - fx) + img[y0, x1] * fx) * (1 - fy) + (img[y1, x0] * (1 - fx) + img[y1, x1] * fx) * fy


def hexa(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255


def mix(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def blur(a, r):
    f = np.fft.fftfreq(N)
    g = np.exp(-2 * (math.pi * r) ** 2 * (f[None] ** 2 + f[:, None] ** 2))
    return np.fft.ifft2(np.fft.fft2(a) * g).real


def save(name, color=None, height=None, rough=None, bump=1.0):
    if ONLY and name not in ONLY:
        return
    if color is not None:
        Image.fromarray((np.clip(color, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{name}.webp", quality=82, method=6)
    if height is not None:
        dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * bump * N / 256
        dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * bump * N / 256
        n = np.sqrt(dx * dx + dy * dy + 1)
        rgb = np.stack([-dx / n * 0.5 + 0.5, dy / n * 0.5 + 0.5, np.broadcast_to(rough, (N, N))], -1)
        Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{name}-relief.webp", quality=84, method=6)


# --- Wallpaper: ogees of kelp around an open shell ----------------------------
def motif():
    q = 2
    size = N * q
    ink, gold = Image.new("L", (size, size), 0), Image.new("L", (size, size), 0)
    di, dg = ImageDraw.Draw(ink), ImageDraw.Draw(gold)
    cw, ch = size / 4, size / 2

    def stroke(d, pts, w):
        for ox in (-size, 0, size):
            for oy in (-size, 0, size):
                p = [(x + ox, y + oy) for x, y in pts]
                if max(x for x, _ in p) < -60 or min(x for x, _ in p) > size + 60 or max(y for _, y in p) < -60 or min(y for _, y in p) > size + 60:
                    continue
                for i, (x, y) in enumerate(p):
                    r = w(i / (len(p) - 1)) / 2
                    d.ellipse((x - r, y - r, x + r, y + r), fill=255)

    def curve(f, n=150):
        return [f(i / n) for i in range(n + 1)]

    for c in range(4):
        for r in range(2):
            for half in (0, 1):
                cx, cy = (c + 0.5 * half + 0.5) * cw, (r + 0.5 * half + 0.5) * ch
                for s in (-1, 1):
                    # The ogee frame.
                    stroke(dg, curve(lambda t: (cx + s * cw * 0.5 * math.sin(math.pi * t) ** 0.9 * 0.98, cy - ch * 0.5 + ch * t)), lambda t: 5 + 3 * math.sin(t * math.pi))
                    # Kelp blades curling off the frame.
                    for k, (t0, turn, l) in enumerate(((0.62, 1.0, 0.24), (0.74, 1.25, 0.2), (0.5, 0.8, 0.22), (0.86, 1.5, 0.13))):
                        x0, y0 = cx + s * cw * 0.49 * math.sin(math.pi * t0) ** 0.9, cy - ch * 0.5 + ch * t0
                        stroke(di, curve(lambda t: (x0 - s * cw * l * math.sin(t * 1.9 * turn) * 0.95, y0 - ch * l * 0.72 * t - ch * 0.03 * math.sin(t * 5)), 80), lambda t: 22 * math.sin(math.pi * min(1, t * 0.93 + 0.07)) ** 0.8 + 2)
                # Shell: ribs fanning out.
                for i in range(9):
                    a = math.radians(-68 + i * 17)
                    l = ch * 0.17 * (0.86 + 0.14 * math.cos(a * 1.4))
                    stroke(di, curve(lambda t: (cx + math.sin(a) * l * t, cy + ch * 0.07 - math.cos(a) * l * t), 60), lambda t: 3 + 20 * t ** 1.3)
                    stroke(dg, [(cx + math.sin(a) * l * 1.07, cy + ch * 0.07 - math.cos(a) * l * 1.07)] * 2, lambda t: 11)
                stroke(dg, curve(lambda t: (cx + math.cos(t * 6.283) * 13, cy + ch * 0.085 + math.sin(t * 6.283) * 9), 40), lambda t: 7)
                stroke(di, curve(lambda t: (cx + math.sin(t * 6) * 6, cy + ch * (0.1 + 0.17 * t)), 60), lambda t: 9 * (1 - t) + 2)
    f = lambda im: np.asarray(im.resize((N, N), Image.LANCZOS)) / 255
    return f(ink), f(gold)


ink, gold = motif()
fine, cloud, big = field(1.2, 40, 400, 1), field(2.4, 2, 90, 2), field(3, 1, 8, 3)
wob = (field(3, 1, 12, 4) * 0.0035, field(3, 1, 12, 5) * 0.0035)
ink, gold = warp(ink, *wob), warp(gold, *wob)
# The sea climbed up the walls: runs, blooms of mould, lost paper.
runs = smooth(0.1, 1.6, field(2.2, 3, 200, 6, (1, 9)) * 0.8 + big * 0.7)
mould = smooth(0.95, 2.1, cloud + field(1.6, 12, 200, 7) * 0.45)
torn = smooth(1.62, 1.68, cloud * 0.75 + field(2.0, 3, 60, 8) * 0.95)
edge = np.clip(blur(torn, 3) * 4 * (1 - torn), 0, 1)
stripe = 0.5 + 0.5 * np.sign(np.sin(xx * math.tau * 8))
for name, base, dark, metal in (("wall-a", "#3f6f6a", "#24484a", "#c9a55c"), ("wall-b", "#7a3239", "#4d1c27", "#cfa35a"), ("wall-c", "#8d8357", "#5d5b3a", "#d9c48a")):
    c = mix(np.ones((N, N, 3)) * hexa(base), hexa(dark), ink * 0.85)
    c = c * (0.94 + 0.06 * stripe[..., None])
    c = mix(c, hexa(metal), gold * (0.75 + 0.1 * fine).clip(0, 1) * smooth(-1.6, 0.4, cloud + 0.7))
    c *= (1 + 0.045 * fine + 0.06 * cloud)[..., None]
    c = mix(c, hexa("#2c2a20"), runs * 0.5)
    c = mix(c, hexa("#1d241c"), mould * 0.72)
    plaster = np.ones((N, N, 3)) * hexa("#9a917c") * (0.86 + 0.09 * cloud + 0.05 * fine)[..., None]
    c = mix(c, plaster, torn)
    c = mix(c, hexa("#cfc4a4"), edge * 0.5)
    save(name, c)
save("wall", None, gold * 0.5 + ink * 0.22 - torn * 1.3 + fine * 0.045 + cloud * 0.1, 0.72 - gold * 0.3 + torn * 0.2 - runs * 0.14, 1.1)

# --- Carpet: fish scales ---------------------------------------------------------
cols, rows = 8, 16
best = np.full((N, N), 9.0)
idx = np.zeros((N, N))
for r in range(-2, rows + 3):
    shift = (r % 2) * 0.5
    fx = (xx * cols - shift) % 1 - 0.5
    d = np.hypot(fx / cols * 2, (yy - (r + 1) / rows) * 1.12) * cols / 2
    # Lower rows cover upper ones.
    inside = (d < 0.5) & (yy < (r + 1) / rows + 0.002)
    best = np.where(inside, d, best)
    idx = np.where(inside, r % 4, idx)
bands = best * 2
c = np.ones((N, N, 3)) * hexa("#173e44")
for lo, hi, col in ((0.0, 0.2, "#c96a4c"), (0.27, 0.42, "#d9b27a"), (0.5, 0.74, "#1f5c60"), (0.82, 1.0, "#0e2a32")):
    m = smooth(lo - 0.02, lo + 0.02, bands) * (1 - smooth(hi - 0.02, hi + 0.02, bands))
    c = mix(c, hexa(col), m)
tuft = np.sin(xx * math.tau * 170) * np.sin(yy * math.tau * 170)
c *= (0.86 + 0.13 * tuft + 0.07 * fine + 0.1 * cloud)[..., None]
silt = smooth(0.25, 1.7, big * 0.7 + cloud * 0.75)
c = mix(c, hexa("#33372c"), silt * 0.72)
save("carpet", c, tuft * 0.16 + fine * 0.08 - smooth(0.93, 1, bands) * 0.35 + silt * 0.25, 0.95 - silt * 0.35, 1.2)


# --- Parquet: herringbone -----------------------------------------------------------
def grain(seed, u, v):
    """Wood figure along u."""
    g = field(1.8, 2, 500, seed, (0.12, 2.2))
    return g


gw = field(1.7, 3, 500, 11, (3.2, 0.14))  # lines along y
gh = field(1.7, 3, 500, 12, (0.14, 3.2))  # lines along x
L, W = 4, 1  # plank proportions
cell = N // 32
c = np.zeros((N, N, 3))
h = np.zeros((N, N))
ix, iy = (np.arange(N) // cell)[None].repeat(N, 0), (np.arange(N) // cell)[:, None].repeat(N, 1)
# Herringbone on a unit grid: period 8 along both axes.
k = (ix - iy) % 8
horizontal = k < 4
start_x = np.where(horizontal, ix - k, ix)
start_y = np.where(horizontal, iy, iy - (7 - k))
ident = (start_x % 32) * 37 + (start_y % 32) * 101 + horizontal * 7
tone = np.random.default_rng(5).random(8192)[ident.astype(int) % 8192]
fxp, fyp = xx * 32 - start_x, yy * 32 - start_y
a = np.where(horizontal, fxp % 32, fyp % 32)
b = np.where(horizontal, fyp % 1, fxp % 1)
gap = np.minimum(np.minimum(a, 4 - a) * 1.0, np.minimum(b, 1 - b))
seam = 1 - smooth(0.012, 0.06, gap)
g = np.where(horizontal, gh, gw)
base = mix(np.ones((N, N, 3)) * hexa("#6d4527"), hexa("#8d6238"), tone * 0.9)
base = mix(base, hexa("#412613"), np.clip(g * 0.28 + 0.12, 0, 0.75))
base = mix(base, hexa("#150d08"), seam * 0.85)
damp = smooth(0.2, 1.7, big * 0.75 + cloud * 0.6)
base = mix(base, hexa("#262820"), damp * 0.62)
save("parquet", base * (1 + 0.05 * fine)[..., None], -seam * 0.8 + g * 0.05 + tone * 0.12, 0.5 + seam * 0.3 - damp * 0.3 + 0.05 * g, 1.0)

# --- Tiles: chequer with a small inlay -----------------------------------------------
n = 8
fx, fy = (xx * n) % 1, (yy * n) % 1
tx, ty = (xx * n).astype(int), (yy * n).astype(int)
check = (tx + ty) % 2
edge_d = np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy))
joint = 1 - smooth(0.018, 0.04, edge_d)
diamond = 1 - smooth(0.17, 0.19, np.abs(fx - 0.5) + np.abs(fy - 0.5))
tint = np.random.default_rng(6).random((n, n))[ty, tx]
c = mix(np.ones((N, N, 3)) * hexa("#cfc8b4"), hexa("#25484c"), check.astype(float))
c = mix(c, hexa("#b5623f"), diamond * (1 - check) * 0.85)
c *= (0.88 + 0.16 * tint + 0.03 * fine)[..., None]
crack = 1 - smooth(0.0, 0.05, np.abs(field(2.6, 2, 60, 21)))
crack *= smooth(0.4, 1.2, field(3, 1, 6, 22))
c = mix(c, hexa("#2a2a22"), joint * 0.85)
c = mix(c, hexa("#26261f"), crack * 0.8)
scum = smooth(0.1, 1.8, cloud * 0.8 + big * 0.5 + blur(joint, 6) * 1.2)
c = mix(c, hexa("#454a38"), scum * 0.6)
save("tiles", c, -joint * 1.0 - crack * 0.7 + 0.12 * tint + 0.02 * cloud, 0.2 + joint * 0.6 + scum * 0.4 + 0.04 * fine, 1.0)

# --- Plaster -------------------------------------------------------------------------
c = np.ones((N, N, 3)) * hexa("#b3aa94")
c *= (0.92 + 0.07 * cloud + 0.035 * fine)[..., None]
ringy = np.abs(((field(3, 1, 7, 31) * 1.4) % 1) - 0.5) * 2
rings = smooth(0.82, 1.0, ringy) * smooth(0, 0.9, field(3, 1, 7, 31))
c = mix(c, hexa("#6b4f2c"), np.clip(rings * 0.55 + smooth(0.6, 2.2, big + cloud * 0.4) * 0.5, 0, 0.8))
c = mix(c, hexa("#20271d"), mould[::-1] * 0.8)
crack2 = 1 - smooth(0.0, 0.028, np.abs(field(2.5, 2, 90, 33)))
crack2 *= smooth(0.3, 1.1, field(3, 1, 6, 34))
c = mix(c, hexa("#3a3428"), crack2 * 0.75)
save("plaster", c, cloud * 0.16 + fine * 0.06 - crack2 * 0.9, 0.9 - smooth(0.6, 2.2, big) * 0.3, 0.9)

# --- Wood panels -----------------------------------------------------------------------
g1 = warp(field(1.6, 2, 500, 41, (3.4, 0.1)), field(3, 1, 6, 42) * 0.02, 0 * xx)
ringsw = np.sin((g1 * 1.3 + xx * 22 + field(3, 1, 5, 43) * 2.2) * 2.2)
c = mix(np.ones((N, N, 3)) * hexa("#6e4024"), hexa("#3c2012"), np.clip(0.38 + ringsw * 0.2 + g1 * 0.17, 0, 1))
c *= (1 + 0.05 * fine)[..., None]
c = mix(c, hexa("#23251c"), smooth(0.5, 2, cloud + big * 0.6) * 0.55)
save("wood", c, g1 * 0.09 + ringsw * 0.04 + fine * 0.02, 0.42 + 0.09 * g1 + smooth(0.5, 2, cloud) * 0.3, 0.9)

# --- Planks: pier and service rooms -------------------------------------------------------
n = 6
fy = (yy * n) % 1
row = (yy * n).astype(int)
off = np.random.default_rng(8).random(n)[row]
fx = (xx * 1.0 + off) % 1
gp = 1 - smooth(0.012, 0.045, np.minimum(np.minimum(fy, 1 - fy), np.minimum(fx, 1 - fx) * n))
gpl = field(1.7, 3, 500, 51, (0.12, 3))
tn = np.random.default_rng(9).random(n)[row]
c = mix(np.ones((N, N, 3)) * hexa("#5b5142"), hexa("#7a6c55"), tn)
c = mix(c, hexa("#2e2a22"), np.clip(gpl * 0.3 + 0.2, 0, 0.85))
c = mix(c, hexa("#0e0d0b"), gp * 0.92)
for i in range(n):
    for x0 in (0.02, 0.98):
        for dy in (0.25, 0.75):
            dd = np.hypot(((xx + off[i * N // n, 0] if False else xx + np.random.default_rng(8).random(n)[i]) % 1) - x0, (yy * n - i - dy) / n)
            c = mix(c, hexa("#3a2418"), 1 - smooth(0.003, 0.007, dd))
c = mix(c, hexa("#33402f"), smooth(0.4, 1.9, cloud + big * 0.5) * 0.6)
save("planks", c, -gp * 1.2 + gpl * 0.1, 0.72 - smooth(0.2, 1.6, big + cloud * 0.4) * 0.42 + 0.05 * gpl, 1.0)

# --- Grain shared by furniture and characters: wood, cloth, stone, metal --------------------
wood = np.clip(0.5 + 0.17 * field(1.5, 2, 500, 61, (0.1, 3.0)) + 0.06 * np.sin(yy * math.tau * 24 + field(3, 1, 6, 62) * 5), 0, 1)
weave = 0.5 + 0.22 * np.sin(xx * math.tau * 160) * np.sign(np.sin(yy * math.tau * 80)) + 0.22 * np.sin(yy * math.tau * 160) * np.sign(np.sin(xx * math.tau * 80)) + 0.05 * fine
stone = np.clip(0.5 + 0.16 * field(1.5, 3, 300, 63) + 0.1 * field(2.6, 1, 30, 64), 0, 1)
scratch = 0.5 + 0.1 * field(1.0, 6, 512, 65, (0.05, 2)) + 0.12 * field(2.2, 2, 120, 66)
grain4 = np.stack([wood, np.clip(weave, 0, 1), stone, np.clip(scratch, 0, 1)], -1)
g8 = (grain4 * 255).astype(np.uint8)
# Four grey tiles in one image: colour compression would mix the channels.
sheet = np.concatenate([np.concatenate([g8[..., 0], g8[..., 1]], 1), np.concatenate([g8[..., 2], g8[..., 3]], 1)], 0)
Image.fromarray(sheet).resize((1024, 1024), Image.LANCZOS).save(f"{OUT}/grain.webp", quality=88, method=6)

# --- Water: two scales of ripples ------------------------------------------------------------
wv = field(3.4, 2, 60, 71) + 0.35 * field(2.6, 8, 160, 72)
save("water", None, wv * 0.5, 0.5 + 0.25 * np.clip(1 - np.abs(field(3.2, 3, 24, 73)) * 1.6, 0, 1) ** 2 * 2 - 0.0, 1.0)
# --- The other places ------------------------------------------------------------------------
flat = lambda h: np.ones((N, N, 3)) * hexa(h)
drip = smooth(0.0, 1.8, field(2.3, 3, 220, 80, (1, 10)) * 0.8 + field(3, 1, 8, 81) * 0.6)

# Ship plates: old paint, rivets, rust running from every seam.
sx, sy = (xx * 2) % 1, (yy * 2 + (np.floor(xx * 2) % 2) * 0.5) % 1
seam = np.minimum(np.minimum(sx, 1 - sx), np.minimum(sy, 1 - sy))
lap = 1 - smooth(0.004, 0.012, seam)
rx, ry = (xx * 32) % 1 - 0.5, (yy * 32) % 1 - 0.5
near = (np.abs(np.minimum(sx, 1 - sx) - 1 / 32) < 1 / 33) | (np.abs(np.minimum(sy, 1 - sy) - 1 / 32) < 1 / 33)
rv = np.hypot(rx, ry)
rivet = np.sqrt(np.clip(1 - (rv / 0.3) ** 2, 0, 1)) * near
flake = smooth(0.75, 0.86, field(1.9, 3, 160, 82) * 0.7 + field(3, 1, 9, 83) * 0.75 + blur(lap + rivet * 0.5, 10) * 1.1)
rust = np.clip(0.5 + 0.22 * fine + 0.25 * field(2, 6, 200, 84), 0, 1)
c = flat("#8f9a86") * (0.93 + 0.05 * cloud + 0.03 * fine)[..., None]
c = mix(c, hexa("#6b4326"), np.clip(drip * 0.55 + blur(flake, 14) * 0.35, 0, 0.8))
c = mix(c, mix(flat("#3b1c10"), hexa("#8a4319"), rust), flake)
c = mix(c, hexa("#15110d"), lap * 0.8)
save("steel", c, rivet * 1.3 - lap * 0.9 - flake * 0.5 + fine * 0.05 * flake, 0.46 + flake * 0.4 + 0.05 * fine, 0.9)

# Tread plate: raised lozenges, worn to bare metal in the middle of the way.
q = 12
ux, uy = (xx + yy) * q, (xx - yy) * q
odd = (np.floor(ux) + np.floor(uy)) % 2
ax, ay = ux % 1 - 0.5, uy % 1 - 0.5
bar = np.where(odd > 0, np.hypot(ax / 0.44, ay / 0.13), np.hypot(ax / 0.13, ay / 0.44))
stud = 1 - smooth(0.7, 1.0, bar)
grime = smooth(0, 1.6, cloud * 0.8 + big * 0.7)
c = mix(flat("#3f4442"), hexa("#6a3a1c"), np.clip(rust * 0.7 + grime * 0.3 - stud * 0.3, 0, 0.9))
c = mix(c, hexa("#8d9290"), stud * 0.45 * (1 - grime))
c = mix(c, hexa("#181510"), grime * 0.45)
save("deck", c, stud * 0.9 + fine * 0.05, 0.62 - stud * 0.22 + grime * 0.1, 0.9)

# Glazed ward tiles in running bond, crazed, some gone.
nx_, ny_ = 12, 12
row = (yy * ny_).astype(int)
fx, fy = (xx * nx_ + (row % 2) * 0.5) % 1, (yy * ny_) % 1
tid = (((xx * nx_ + (row % 2) * 0.5).astype(int) % nx_) + row * nx_)
tr = np.random.default_rng(90).random(nx_ * ny_ + 1)[tid]
tr2 = np.random.default_rng(91).random(nx_ * ny_ + 1)[tid]
ed = np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy))
joint = 1 - smooth(0.02, 0.05, ed)
gone = (tr2 > 0.94).astype(float) * (1 - joint)
craze = (1 - smooth(0, 0.035, np.abs(field(2.0, 6, 140, 92)))) * smooth(0.55, 0.8, tr)
c = mix(flat("#d3d9cc"), hexa("#a9bfb0"), (tr * 0.6))
c *= (0.94 + 0.03 * fine)[..., None]
c = mix(c, hexa("#7a6a45"), np.clip(drip * 0.62 + smooth(0.8, 2.2, cloud) * 0.3, 0, 0.8))
c = mix(c, hexa("#4b3a24"), craze * 0.55)
c = mix(c, hexa("#2e2a20"), joint * 0.85)
c = mix(c, flat("#6f6757") * (0.8 + 0.1 * fine[..., None]), gone)
save("ward", c, np.clip(ed * 6, 0, 0.5) * 1.2 - joint * 0.8 - gone * 0.9 - craze * 0.12, 0.12 + joint * 0.6 + gone * 0.7 + drip * 0.25 + 0.03 * fine, 1.0)

# Linoleum: a big dull chequer, waxed for forty years, then drowned.
tx, ty = (xx * 6).astype(int), (yy * 6).astype(int)
fx, fy = (xx * 6) % 1, (yy * 6) % 1
ed = np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy))
joint = 1 - smooth(0.006, 0.018, ed)
fleck = smooth(0.9, 1.4, field(0.8, 30, 300, 93))
c = mix(flat("#8d927a"), hexa("#38493f"), ((tx + ty) % 2).astype(float))
c = mix(c, hexa("#c3c0a4"), fleck * 0.35)
scuff = smooth(0.9, 1.8, field(2, 4, 200, 94, (1, 5)))
c = mix(c, hexa("#1f211b"), scuff * 0.4 + joint * 0.7)
puddle = smooth(0.2, 1.5, big * 0.8 + cloud * 0.6)
c = mix(c, hexa("#3e3a26"), puddle * 0.55)
curl = np.random.default_rng(95).random((6, 6))[ty, tx]
save("lino", c, -joint * 0.7 + (curl > 0.86) * np.clip(0.5 - ed, 0, 1) * 0.8 + cloud * 0.05, 0.36 - puddle * 0.2 + scuff * 0.3 + joint * 0.3, 0.9)

# Circus canvas: stripes, seams, and everything that has run down them.
st = (xx * 4) % 1
red = smooth(0.0, 0.012, st) * (1 - smooth(0.5, 0.512, st))
thread = np.sin(xx * math.tau * 200) * np.sin(yy * math.tau * 200)
fold = field(2.6, 1, 14, 96, (1, 0.18))
sew = 1 - smooth(0.004, 0.012, np.minimum(np.abs(st - 0.506), np.minimum(st, 1 - st) + 0.004))
stitch = sew * (np.sin(yy * math.tau * 48) > -0.2)
c = mix(flat("#c9b48a"), hexa("#8e1f1c"), red)
c *= (0.9 + 0.05 * thread + 0.09 * fold + 0.04 * cloud)[..., None]
c = mix(c, hexa("#3a2a1a"), np.clip(drip * 0.6 + smooth(0.7, 2, cloud + big * 0.5) * 0.4, 0, 0.85))
c = mix(c, hexa("#1d241c"), mould * 0.6)
c = mix(c, hexa("#e2d3a8"), stitch * 0.35)
save("canvas", c, fold * 0.55 + thread * 0.05 - sew * 0.35 + stitch * 0.3, 0.88 - drip * 0.25, 1.0)

# Coursed stone, for what stands in the weather.
rows_ = 10
row = (yy * rows_).astype(int)
offs = np.random.default_rng(97).random(rows_)[row]
wd = np.array([3, 4, 5, 4, 3, 5, 4, 3, 4, 5])[row]
fx, fy = (xx * wd + offs) % 1, (yy * rows_) % 1
bid = ((xx * wd + offs).astype(int) % wd) + row * 7
br = np.random.default_rng(98).random(200)[bid]
wobx = field(2.4, 4, 80, 99) * 0.012
ed = np.minimum(np.minimum(fx, 1 - fx) * rows_ / wd, np.minimum(fy, 1 - fy)) + wobx
joint = 1 - smooth(0.03, 0.09, ed)
pit = smooth(0.8, 1.6, field(1.6, 10, 240, 100))
c = mix(flat("#6c7270"), hexa("#8b8a7e"), br)
c *= (0.86 + 0.1 * cloud + 0.06 * fine)[..., None]
c = mix(c, hexa("#26352a"), np.clip(drip * 0.7 + smooth(0.5, 1.8, cloud + big * 0.6) * 0.4, 0, 0.85))
c = mix(c, hexa("#1c1f1d"), joint * 0.75 + pit * 0.3)
save("stone", c, np.clip(ed * 3, 0, 0.6) + br * 0.35 - pit * 0.35 + cloud * 0.12 + fine * 0.05, 0.8 - drip * 0.35, 1.0)

# Wet ground: silt ribbed by the tide, gravel, dead weed.
warpy = field(3, 1, 7, 101) * 0.05
rib = np.sin((yy + warpy) * math.tau * 14 + field(2.8, 2, 20, 102) * 0.9)
peb = smooth(1.1, 1.35, field(1.0, 24, 90, 103))
weed = smooth(1.2, 1.7, field(1.8, 6, 200, 104, (0.5, 2)) + big * 0.4)
c = mix(flat("#4a4636"), hexa("#6b634c"), smooth(-0.6, 1, rib) * 0.6)
c *= (0.88 + 0.1 * cloud + 0.06 * fine)[..., None]
c = mix(c, hexa("#7f7d70"), peb * 0.6)
c = mix(c, hexa("#1f2a19"), weed * 0.8)
pool = smooth(0.5, 1.5, -rib * 0.4 + big * 0.9)
c = mix(c, hexa("#1e1f19"), pool * 0.6)
save("sand", c, rib * 0.32 + peb * 0.7 + weed * 0.25 + fine * 0.06, 0.8 - pool * 0.62 + peb * 0.05, 1.0)
print(sum(os.path.getsize(f"{OUT}/{f}") for f in os.listdir(OUT)) // 1024, "Ko")
