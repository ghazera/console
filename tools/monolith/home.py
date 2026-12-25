"""The building set: everything stands on its foot, two metres wide, and faces -y."""
from kit import *  # noqa: F403


def plank(m, w, h, d, at, r, tint=WOOD, rot=None, surface="wood", **k):
    """A board that nobody cut twice the same way."""
    c = srgb(tint) * r.uniform(0.72, 1.18)
    m.box((w, d, h), at, c, surface, 0.012, rot or (r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5), 0), seg=1, **k)


def log(m, a, b, r, tint="#8a6a48", seg=9, ends=True):
    m.tube([a, [(p + q) / 2 + 0.006 for p, q in zip(a, b)], b], [r * 1.04, r, r * 0.95], tint, "bark", seg, 2)
    if ends:
        for p, q in ((a, b), (b, a)):
            d = [(x - y) for x, y in zip(p, q)]
            n = math.sqrt(sum(v * v for v in d))
            o = [x + v / n * 0.004 for x, v in zip(p, d)]
            m.tube([o, [x + v / n * 0.004 for x, v in zip(o, d)]], r * 0.86, PALE, "wood", seg, 1)


def boards(m, r, x0, x1, z0, z1, y=0.0, thick=0.07, n=None, tint=WOOD, vertical=True):
    """A skin of boards between two corners of a wall."""
    if vertical:
        n = n or max(1, round((x1 - x0) / 0.25))
        w = (x1 - x0) / n
        for i in range(n):
            plank(m, w - 0.008, z1 - z0 - r.uniform(0, 0.02), thick * r.uniform(0.85, 1.15), (x0 + w * (i + 0.5), y, z0), r, tint)
    else:
        n = n or max(1, round((z1 - z0) / 0.25))
        h = (z1 - z0) / n
        for i in range(n):
            plank(m, x1 - x0, h - 0.008, thick * r.uniform(0.85, 1.15), ((x0 + x1) / 2, y, z0 + h * i), r, tint)


def bolts(m, points, y, r=0.018):
    for x, z in points:
        for s in (-1, 1):
            m.ball(r, (x, s * y, z), STEEL, "steel", 8)


def frame(m, r, top=2.0, posts=True):
    if posts:
        for x in (-0.94, 0.94):
            plank(m, 0.13, top, 0.16, (x, 0, 0), r, DARKWOOD, (0, 0, 0))
    for z in (0.0, top - 0.13):
        plank(m, 1.99, 0.13, 0.155, (0, 0, z), r, DARKWOOD, (0, 0, 0))


@make("floor")
def floor(m):
    r = rnd(1)
    n = 8
    for i in range(n):
        plank(m, 2 / n - 0.007, 0.055, 1.99, (-1 + (i + 0.5) * 2 / n, 0, -0.056), r)
    for y in (-0.8, 0, 0.8):
        plank(m, 1.98, 0.085, 0.12, (0, y, -0.14), r, DARKWOOD)
    for y in (-0.8, 0.8):
        for i in range(n):
            m.ball(0.012, (-1 + (i + 0.5) * 2 / n, y, 0), STEEL, "steel", 6)


@make("wall")
def wall(m):
    r = rnd(2)
    frame(m, r)
    boards(m, r, -0.88, 0.88, 0.1, 1.9)
    plank(m, 1.86, 0.1, 0.13, (0, 0, 0.98), r, DARKWOOD, (0, 0, 0))
    m.box((0.09, 0.135, 2.05), (-0.86, 0, 0.12), DARKWOOD, "wood", 0.01, (0, 63, 0))
    bolts(m, [(x, z) for x in (-0.94, 0.94) for z in (0.07, 1.03, 1.93)], 0.08)


@make("low")
def low(m):
    r = rnd(3)
    frame(m, r, 1.0)
    boards(m, r, -0.88, 0.88, 0.1, 0.9)


@make("window")
def window(m):
    r = rnd(4)
    frame(m, r)
    boards(m, r, -0.88, 0.88, 0.1, 0.78)
    boards(m, r, -0.88, 0.88, 1.62, 1.9)
    for s in (-1, 1):
        boards(m, r, *sorted((s * 0.88, s * 0.62)), 0.76, 1.64)
        plank(m, 0.08, 0.9, 0.17, (s * 0.61, 0, 0.75), r, DARKWOOD, (0, 0, 0))
    for z in (0.73, 1.6):
        plank(m, 1.4, 0.08, 0.24 if z < 1 else 0.17, (0, 0, z), r, DARKWOOD, (0, 0, 0))
    plank(m, 0.045, 0.82, 0.05, (0, 0, 0.8), r, DARKWOOD, (0, 0, 0))
    plank(m, 1.16, 0.045, 0.05, (0, 0, 1.18), r, DARKWOOD, (0, 0, 0))
    m.box((1.16, 0.012, 0.8), (0, 0, 0.8), "#a9c4b8", "glass", 0)


@make("door")
def door(m):
    r = rnd(5)
    for x in (-0.86, 0.86):
        plank(m, 0.27, 2.2, 0.17, (x, 0, 0), r, DARKWOOD, (0, 0, 0))
    plank(m, 2.02, 0.19, 0.19, (0, 0, 2.02), r, DARKWOOD, (0, 0, 0))
    plank(m, 1.44, 0.03, 0.17, (0, 0, 0), r, DARKWOOD, (0, 0, 0))
    m.ball(0.04, (0, -0.11, 2.11), ORANGE, "paint", 12)


@make("door-leaf")
def leaf(m):
    """Hinged on x = 0, opens towards +x: 1.44 wide."""
    r = rnd(6)
    for i in range(6):
        plank(m, 0.236, 1.95, 0.05, (0.122 + i * 0.239, 0, 0.04), r, WOOD, (0, 0, 0))
    for z in (0.3, 1.6):
        plank(m, 1.4, 0.13, 0.085, (0.72, 0, z), r, DARKWOOD, (0, 0, 0))
        for s in (-1, 1):
            m.box((0.7, 0.012, 0.06), (0.36, s * 0.048, z + 0.035), STEEL, "iron", 0.005)
    m.box((0.1, 0.08, 1.5), (0.14, 0, 0.42), DARKWOOD, "wood", 0.01, (0, 40, 0))
    for s in (-1, 1):
        m.tube([(1.27, s * 0.03, 0.95), (1.27, s * 0.09, 0.98), (1.27, s * 0.09, 1.16), (1.27, s * 0.03, 1.19)], 0.014, STEEL, "iron", 7)


@make("pole")
def pole(m):
    log(m, (0, 0, 0.0), (0, 0, 2.0), 0.105, seg=12)
    lash(m, (0, 0, 0.14), 0.11)
    lash(m, (0, 0, 1.86), 0.105)


@make("beam")
def beam(m):
    log(m, (-1, 0, 0.11), (1, 0, 0.11), 0.105, seg=12)
    for x in (-0.86, 0.86):
        for i in range(3):
            m.ring(0.107, 0.011, (x + i * 0.022, 0, 0.11), ROPE, "cloth", 14, 5, (0, 90, 0))


@make("stairs")
def stairs(m):
    r = rnd(8)
    n = 8
    for i in range(n):
        z, y = (i + 1) / n * 2, 1 - (i + 0.5) / n * 2
        plank(m, 1.9, 0.055, 0.3, (0, y, z - 0.055), r, WOOD, (0, 0, 0))
    for x in (-0.86, 0.86):
        m.box((0.09, 2.86, 0.2), (x, 0.07, 0.8), DARKWOOD, "wood", 0.012, (-45, 0, 0))


@make("ladder")
def ladder(m):
    r = rnd(9)
    for x in (-0.3, 0.3):
        log(m, (x, 0, 0), (x * 0.94, 0, 3.05), 0.042)
    for i in range(9):
        z = 0.24 + i * 0.33
        log(m, (-0.36, -0.03, z), (0.36, -0.03, z + r.uniform(-0.01, 0.01)), 0.027, PALE, 7, False)
        for s in (-1, 1):
            lash(m, (s * 0.3, -0.012, z), 0.05, 2, axis=(60, 0, 0), thick=0.009)


def slope(m, f, rise=2.0):
    """Lays things on a plane that climbs `rise` over two metres towards -y."""
    a = math.atan2(rise, 2)
    L = math.hypot(rise, 2)
    def at(u, v, up=0.0):
        """u across (-1..1), v along (0..1), up off the plane."""
        return (u, 1 - 2 * v - math.sin(a) * -up * -1 if False else 1 - 2 * v + math.sin(a) * up, rise * v + math.cos(a) * up)
    f(at, -math.degrees(a), L)


@make("roof")
def roof(m):
    r = rnd(10)

    def lay(at, tilt, L):
        for u in (-0.9, 0, 0.9):
            x, y, z = at(u, 0.5, -0.13)
            m.box((0.1, L + 0.03, 0.12), (x, y, z), DARKWOOD, "wood", 0.01, (tilt, 0, 0))
        rows = 7
        for i in range(rows):
            for j in range(9):
                w = 2.06 / 9
                x, y, z = at(-1.03 + (j + 0.5 + (0.5 if i % 2 else 0) * 0.9 - 0.2) * w, (i + 0.5) / rows, 0.02)
                if abs(x) > 0.96:
                    continue
                m.box((w * r.uniform(0.86, 1.0), L / rows * 1.32, 0.035), (x, y + r.uniform(-0.012, 0.012), z), srgb("#7d5e3f") * r.uniform(0.6, 1.2), "wood", 0.006, (tilt + 5, r.uniform(-1, 1), r.uniform(-1.5, 1.5)), seg=1)
        for s in (-1, 1):
            x, y, z = at(s * 1.0, 0.5, -0.02)
            m.box((0.06, L + 0.05, 0.14), (x, y, z), DARKWOOD, "wood", 0.01, (tilt, 0, 0))
    slope(m, lay)


@make("gable")
def gable(m):
    r = rnd(11)
    n = 8
    for i in range(n):
        h = (i + 0.75) / n * 2
        plank(m, 0.243, h - 0.02, 0.07, (-1 + (i + 0.5) / n * 2, 0, 0), r, WOOD, (0, 0, 0))
    m.box((2.84, 0.15, 0.12), (0, 0, 0.93), DARKWOOD, "wood", 0.01, (0, -45, 0))
    plank(m, 2, 0.12, 0.15, (0, 0, 0), r, DARKWOOD, (0, 0, 0))
    plank(m, 0.12, 1.95, 0.15, (0.93, 0, 0), r, DARKWOOD, (0, 0, 0))


@make("rail")
def rail(m):
    for x in (-0.95, 0, 0.95):
        log(m, (x, 0, 0), (x, 0, 1.0), 0.045)
    log(m, (-1, 0, 0.96), (1, 0, 0.97), 0.045)
    for a, b in ((-0.95, 0), (0, 0.95)):
        log(m, (a, 0.02, 0.12), (b, 0.02, 0.88), 0.028, PALE, 7)
        log(m, (a, -0.02, 0.88), (b, -0.02, 0.12), 0.028, PALE, 7)
    for x in (-0.95, 0, 0.95):
        lash(m, (x, 0, 0.93), 0.055, 3, axis=(20, 20, 0))


def masonry(m, r, x0, x1, z0, z1, depth, rows, cols, y=0.0, tint=STONE):
    h = (z1 - z0) / rows
    for i in range(rows):
        w = (x1 - x0) / cols
        off = 0.5 if i % 2 else 0
        for j in range(-1, cols + 1):
            a, b = max(x0, x0 + (j + off) * w), min(x1, x0 + (j + 1 + off) * w)
            if b - a < 0.05:
                continue
            m.box((b - a - 0.012, depth * r.uniform(0.93, 1.05), h - 0.012), ((a + b) / 2, y + r.uniform(-0.01, 0.01), z0 + i * h + 0.006), srgb(tint) * r.uniform(0.66, 1.18), "stone", 0.032, (0, 0, r.uniform(-1, 1)))
    m.box((x1 - x0 - 0.03, depth * 0.84, z1 - z0 - 0.02), ((x0 + x1) / 2, y, z0 + 0.01), "#4a453b", "stone", 0.01)


@make("slab")
def slab(m):
    r = rnd(12)
    masonry(m, r, -1, 1, -1, -0.12, 2.0, 3, 3)
    for i in range(3):
        for j in range(3):
            m.box((0.655, 0.655, 0.13), (-0.665 + i * 0.665, -0.665 + j * 0.665, -0.13), srgb("#99958a") * r.uniform(0.75, 1.12), "stone", 0.022, (r.uniform(-0.4, 0.4), r.uniform(-0.4, 0.4), 0))


@make("stonewall")
def stonewall(m):
    masonry(m, rnd(13), -1, 1, 0, 2, 0.44, 6, 4)


@make("pillar")
def pillar(m):
    r = rnd(14)
    for i in range(5):
        m.box((0.6 if i % 2 else 0.56,) * 2 + (0.395,), (0, 0, i * 0.4), srgb(STONE) * r.uniform(0.7, 1.15), "stone", 0.035, (0, 0, r.uniform(-1.5, 1.5)))


@make("stonestairs")
def stonestairs(m):
    r = rnd(15)
    for i in range(4):
        y = 1 - (i + 0.5) / 2
        for j in range(3):
            m.box((0.66, 0.53, 0.25 * (i + 1) + 0.48), (-0.665 + j * 0.665, y, -0.5), srgb(STONE) * r.uniform(0.72, 1.15), "stone", 0.03)


@make("arch")
def arch(m):
    r = rnd(16)
    for s in (-1, 1):
        for i in range(4):
            m.box((0.29, 0.5, 0.445), (s * 0.855, 0, i * 0.45), srgb(STONE) * r.uniform(0.7, 1.15), "stone", 0.03, (0, 0, r.uniform(-1, 1)))
    n = 7
    for i in range(n):
        a = pi * (i + 0.5) / n
        x, z = cos(a) * 0.86, 1.8 + sin(a) * 0.5
        m.box((0.32, 0.52, 0.42), (x, 0, z - 0.16), srgb(STONE) * r.uniform(0.75, 1.15), "stone", 0.03, (0, 90 - math.degrees(a), 0))
    m.box((2, 0.46, 0.2), (0, 0, 2.4), srgb(STONE) * 0.95, "stone", 0.03)


@make("grate")
def grate(m):
    for s in (-1, 1):
        m.box((0.07, 2, 0.1), (s * 0.965, 0, -0.1), STEEL, "iron", 0.008)
        m.box((2, 0.07, 0.1), (0, s * 0.965, -0.1), STEEL, "iron", 0.008)
    for i in range(17):
        m.box((0.022, 1.9, 0.055), (-0.86 + i * 0.1075, 0, -0.056), "#5f676a", "iron", 0.003, seg=1)
    for i in range(6):
        m.box((1.9, 0.02, 0.05), (0, -0.75 + i * 0.3, -0.075), "#565d60", "iron", 0.003, seg=1)


@make("plate")
def plate(m):
    r = rnd(18)
    for x in (-0.95, 0.95):
        m.box((0.09, 0.1, 2), (x, 0, 0), STEEL, "iron", 0.01)
    for z in (0, 0.96, 1.91):
        m.box((1.9, 0.09, 0.09), (0, 0, z), STEEL, "iron", 0.01)
    for i, (x, w) in enumerate(((-0.61, 0.64), (0.0, 0.62), (0.61, 0.64))):
        m.box((w, 0.045, 1.92), (x, 0, 0.04), (CREAM, "#b9b69e", TEAL)[i], "paint", 0.012, (0, r.uniform(-0.6, 0.6), 0))
    bolts(m, [(x, z) for x in (-0.9, -0.31, 0.31, 0.9) for z in (0.14, 0.7, 1.25, 1.8)], 0.03, 0.017)


@make("mast")
def mast(m):
    for x in (-0.1, 0.1):
        for y in (-0.1, 0.1):
            m.box((0.05, 0.05, 4), (x, y, 0), STEEL, "iron", 0.006)
    for i in range(10):
        z = 0.2 + i * 0.38
        for s in (-1, 1):
            m.box((0.024, 0.024, 0.42), (0, s * 0.1, z), "#5f676a", "iron", 0.003, (0, 28 if i % 2 else -28, 0), seg=1)
            m.box((0.024, 0.024, 0.42), (s * 0.1, 0, z), "#5f676a", "iron", 0.003, (28 if i % 2 else -28, 0, 0), seg=1)
    for z in (0, 1.97, 3.94):
        m.box((0.28, 0.28, 0.06), (0, 0, z), ORANGE, "paint", 0.01)


@make("glass")
def glass(m):
    for x in (-0.965, 0, 0.965):
        m.box((0.07, 0.09, 2), (x, 0, 0), "#54625f", "iron", 0.01)
    for z in (0, 0.965, 1.93):
        m.box((2, 0.08, 0.07), (0, 0, z), "#54625f", "iron", 0.01)
    m.box((1.9, 0.014, 1.9), (0, 0, 0.05), "#b4d2c6", "glass", 0)


@make("glassroof")
def glassroof(m):
    def lay(at, tilt, L):
        for u in (-0.985, 0, 0.985):
            x, y, z = at(u, 0.5, -0.03)
            m.box((0.07, L, 0.08), (x, y, z), "#54625f", "iron", 0.01, (tilt, 0, 0))
        for v in (0.015, 0.5, 0.985):
            x, y, z = at(0, v, -0.03)
            m.box((2.02, 0.07, 0.07), (x, y, z), "#54625f", "iron", 0.01, (tilt, 0, 0))
        x, y, z = at(0, 0.5, 0.012)
        m.box((1.94, L - 0.06, 0.014), (x, y, z), "#b4d2c6", "glass", 0, (tilt, 0, 0))
    slope(m, lay)


# --- Workshop ---------------------------------------------------------------------------
def rocks_around(m, n, R, size, r, z=0.0, tint=STONE):
    for i, a, x, y in ring_of(n, R):
        s = size * r.uniform(0.8, 1.25)
        m.blob([("ball", (x, y, z + s * 0.35), s * 0.5, (1.1, 0.85, 0.75)), ("ball", (x + r.uniform(-0.3, 0.3) * s, y + r.uniform(-0.3, 0.3) * s, z + s * 0.4), s * 0.42, (1, 1, 0.8))], srgb(tint) * r.uniform(0.6, 1.1), "stone", s * 0.13, 2, 170, s * 0.06, 9)


@make("fire")
def fire(m):
    r = rnd(20)
    rocks_around(m, 9, 0.46, 0.27, r)
    m.lathe([(0.4, 0), (0.3, 0.04), (0, 0.075)], tint="#1c1815", surface="stone", seg=18)
    for i, a, x, y in ring_of(5, 0.3, 0.3):
        log(m, (x, y, 0.06), (-x * 0.12, -y * 0.12, 0.34), 0.042, "#3a2a1e", 8)
    for i in range(12):
        a, q = r.uniform(0, tau), r.uniform(0, 0.2)
        m.ball(r.uniform(0.018, 0.035), (cos(a) * q, sin(a) * q, 0.07), "#ff7a2a", "ember", 7)


@make("bench")
def bench(m):
    r = rnd(21)
    for i in range(4):
        plank(m, 1.8, 0.07, 0.195, (0, -0.3 + i * 0.2, 0.83), r, PALE, (0, 0, 0))
    for x in (-0.78, 0.78):
        for y in (-0.28, 0.28):
            plank(m, 0.12, 0.83, 0.12, (x, y, 0), r, DARKWOOD, (0, 0, 0))
        plank(m, 0.09, 0.1, 0.5, (x, 0, 0.22), r, DARKWOOD, (0, 0, 0))
    plank(m, 1.6, 0.05, 0.42, (0, 0, 0.24), r)
    plank(m, 1.8, 0.4, 0.04, (0, 0.38, 0.9), r)
    for x, l in ((-0.6, 0.3), (-0.35, 0.24), (-0.12, 0.28)):
        m.cyl(0.014, l, (x, 0.35, 0.93), WOOD, "varnish", 8)
        m.box((0.13, 0.04, 0.05), (x, 0.35, 0.93 + l), STEEL, "iron", 0.01)
    m.box((0.2, 0.16, 0.13), (0.66, -0.28, 0.9), "#4f6b68", "paint", 0.02)
    m.cyl(0.018, 0.26, (0.66, -0.4, 0.96), STEEL, "steel", 8, rot=(0, 90, 0))
    m.box((0.44, 0.1, 0.03), (-0.2, -0.05, 0.9), WOOD, "wood", 0.006, (0, 0, 18))
    m.lathe([(0.05, 0), (0.06, 0.09), (0.05, 0.1), (0, 0.1)], (0.25, 0.1, 0.9), RUST, "iron", 14)
    for i in range(4):
        m.tube([(-0.5 + i * 0.09, 0.02, 0.31), (-0.48 + i * 0.09, -0.1, 0.32)], 0.04, STEEL, "steel", 8, 1)


@make("furnace")
def furnace(m):
    r = rnd(22)
    for i in range(6):
        q, z = 0.74 - i * 0.055 - max(0, i - 3) * 0.06, i * 0.27
        n = 11 - i
        for k, a, x, y in ring_of(n, q, i * 0.4):
            if i in (1, 2) and y < -q * 0.72:
                continue
            m.box((tau * q / n * 0.98, 0.26, 0.265), (x * 0.86, y * 0.86, z), srgb("#8f6f58") * r.uniform(0.6, 1.1), "stone", 0.035, (0, 0, math.degrees(a) + 90))
    m.lathe([(0.52, 0), (0.5, 0.9), (0.3, 1.5), (0.2, 1.6)], tint="#2a211c", surface="stone", seg=16)
    m.lathe([(0.24, 1.55), (0.21, 1.6), (0.19, 2.1), (0.24, 2.12), (0.24, 2.18), (0.15, 2.18), (0.14, 1.9)], tint=RUST, surface="iron", seg=18)
    m.box((0.62, 0.2, 0.09), (0, -0.7, 0.83), DARK, "iron", 0.02)
    m.box((0.44, 0.05, 0.4), (0, -0.52, 0.36), "#ff7a26", "ember", 0.02)
    for i in range(4):
        m.box((0.03, 0.04, 0.44), (-0.17 + i * 0.113, -0.6, 0.34), DARK, "iron", 0.005)
    m.box((0.6, 0.34, 0.08), (0, -0.78, 0.2), STONE, "stone", 0.02)


@make("forge")
def forge(m):
    r = rnd(23)
    masonry(m, r, -0.95, 0.1, 0, 0.74, 0.95, 3, 3, tint="#8a7463")
    m.box((1.12, 1.02, 0.08), (-0.42, 0, 0.74), "#6f665a", "stone", 0.02)
    m.lathe([(0.4, 0.82), (0.44, 0.9), (0.4, 0.92), (0.32, 0.85), (0, 0.84)], (-0.42, 0, 0), DARK, "iron", 22)
    for i in range(22):
        a, q = r.uniform(0, tau), r.uniform(0, 0.28)
        m.ball(r.uniform(0.03, 0.055), (-0.42 + cos(a) * q, sin(a) * q, 0.86), "#ff7a26" if r.random() < 0.6 else "#241d1a", "ember" if r.random() < 0.6 else "stone", 7)
    m.box((0.1, 0.1, 1.5), (-0.88, 0.4, 0.74), STEEL, "iron", 0.01)
    m.lathe([(0.52, 1.6), (0.3, 1.95), (0.13, 2.05), (0.13, 2.5)], (-0.42, 0.05, 0), RUST, "iron", 18, scale=(1, 0.9, 1))
    # The anvil on its block.
    log(m, (0.62, 0, 0), (0.62, 0, 0.58), 0.24, seg=14)
    m.box((0.26, 0.2, 0.12), (0.62, 0, 0.58), "#4b5053", "steel", 0.02, taper=0.7)
    m.box((0.5, 0.17, 0.14), (0.62, 0, 0.7), "#5b6164", "steel", 0.018)
    m.lathe([(0, 0), (0.05, 0.12), (0.075, 0.24)], (0.62, -0.02, 0.78), "#5b6164", "steel", 12, (0, 90, 180), (0.7, 1, 1)) if False else m.cyl(0.07, 0.2, (0.87, 0, 0.78), "#5b6164", "steel", 12, 0.004, 0.02, rot=(0, 90, 0))
    m.cyl(0.016, 0.34, (0.5, -0.05, 0.87), WOOD, "varnish", 8, rot=(0, 90, 25))
    m.box((0.12, 0.07, 0.07), (0.8, 0.08, 0.84), STEEL, "steel", 0.01, (0, 0, 25))


@make("cauldron")
def cauldron(m):
    r = rnd(24)
    rocks_around(m, 7, 0.4, 0.2, r)
    for i, a, x, y in ring_of(3, 0.44, 0.5):
        log(m, (x, y, 0), (-x * 0.08, -y * 0.08, 1.36), 0.03, "#5a6063", 8, False)
    lash(m, (0, 0, 1.28), 0.05, 4)
    m.tube([(0, 0, 1.28), (0, 0, 0.98)], 0.01, STEEL, "steel", 6)
    m.lathe([(0, 0.36), (0.2, 0.37), (0.34, 0.5), (0.37, 0.68), (0.32, 0.82), (0.36, 0.87), (0.33, 0.88), (0.29, 0.83), (0.3, 0.74)], tint="#3c4144", surface="iron", seg=26)
    m.lathe([(0, 0.76), (0.3, 0.765)], tint="#b98540", surface="varnish", seg=22)
    m.tube([(-0.35, 0, 0.84), (-0.24, 0, 1.0), (0, 0, 1.07), (0.24, 0, 1.0), (0.35, 0, 0.84)], 0.013, STEEL, "steel", 7)
    for i in range(6):
        m.ball(r.uniform(0.03, 0.05), (r.uniform(-0.2, 0.2), r.uniform(-0.2, 0.2), 0.765), ("#d6dcea", "#a4512a", "#7c9142")[i % 3], "flesh", 8, (1, 1, 0.6))
    m.tube([(0.12, 0.05, 0.7), (0.24, 0.1, 1.02)], 0.014, WOOD, "varnish", 7)
    for i in range(8):
        a = i * 0.8
        m.ball(0.035, (cos(a) * 0.17, sin(a) * 0.17, 0.05), "#ff7a26", "ember", 7)


@make("chest")
def chest(m):
    r = rnd(25)
    for i in range(3):
        for y in (-0.29, 0.29):
            plank(m, 1.04, 0.155, 0.045, (0, y, 0.05 + i * 0.16), r, WOOD, (0, 0, 0))
        for x in (-0.52, 0.52):
            plank(m, 0.045, 0.155, 0.54, (x, 0, 0.05 + i * 0.16), r, WOOD, (0, 0, 0))
    plank(m, 1.02, 0.04, 0.56, (0, 0, 0.04), r, DARKWOOD, (0, 0, 0))
    for x in (-0.36, 0.36):
        m.box((0.07, 0.645, 0.5), (x, 0, 0.03), STEEL, "iron", 0.01)
    for x in (-0.53, 0.53):
        for y in (-0.3, 0.3):
            m.box((0.06, 0.06, 0.53), (x, y, 0), DARKWOOD, "wood", 0.01)


@make("chest-lid")
def chest_lid(m):
    """Hinged along its back edge, at the origin; opens upwards."""
    r = rnd(26)
    n = 6
    for i in range(n):
        a = pi * (i + 0.5) / n
        m.box((1.08, 0.19, 0.04), (0, -0.31 + cos(a) * 0.29, sin(a) * 0.17), srgb(WOOD) * r.uniform(0.75, 1.1), "wood", 0.008, (90 - math.degrees(a) + 0, 0, 0) if False else (math.degrees(a) - 90, 0, 0))
    for x in (-0.54, 0.54):
        m.lathe([(0, 0), (0.3, 0), (0.3, 0.03), (0, 0.03)], (x - 0.015, -0.31, 0), WOOD, "wood", 18, (0, 90, 0), (0.6, 1, 1))
    for x in (-0.36, 0.36):
        m.tube([(x, -0.62, 0.0), (x, -0.55, 0.12), (x, -0.31, 0.2), (x, -0.07, 0.12), (x, 0, 0)], 0.03, STEEL, "iron", 6, 3, flat=0.35)
    m.box((0.13, 0.04, 0.15), (0, -0.63, -0.09), BRASS, "brass", 0.015)


@make("bed")
def bed(m):
    r = rnd(27)
    for x in (-0.45, 0.45):
        log(m, (x, -0.98, 0.24), (x, 0.98, 0.24), 0.05)
    for y in (-0.94, 0.94):
        log(m, (-0.5, y, 0.24), (0.5, y, 0.24), 0.045)
        for x in (-0.45, 0.45):
            log(m, (x, y, 0), (x, y, 0.78 if y > 0 else 0.42), 0.055)
    log(m, (-0.5, 0.94, 0.68), (0.5, 0.94, 0.68), 0.04)
    m.cushion((0.86, 1.82, 0.2), (0, 0, 0.24), "#b7a57f", "cloth", 0.3, rough=0.02)
    m.cushion((0.6, 0.34, 0.14), (0, 0.72, 0.41), CREAM, "cloth", 0.7)
    m.cushion((0.93, 1.18, 0.1), (0, -0.32, 0.39), ORANGE, "cloth", 0.25, rough=0.035)
    m.cushion((0.95, 0.26, 0.12), (0, 0.24, 0.395), "#e4d3ad", "fur", 0.4, rough=0.03)


@make("table")
def table(m):
    r = rnd(28)
    for i in range(4):
        plank(m, 1.8, 0.06, 0.232, (0, -0.35 + i * 0.236, 0.74), r, WOOD, (0, 0, 0))
    for x in (-0.68, 0.68):
        for s in (-1, 1):
            m.box((0.1, 0.1, 0.93), (x, s * 0.31, -0.02), DARKWOOD, "wood", 0.01, (s * 36, 0, 0))
    log(m, (-0.7, 0, 0.36), (0.7, 0, 0.36), 0.04)
    m.lathe([(0, 0.8), (0.1, 0.805), (0.15, 0.85), (0.14, 0.85), (0.09, 0.815), (0, 0.815)], (0.35, -0.12, 0), "#7b8f8a", "ceramic", 20)
    m.lathe([(0.045, 0.8), (0.05, 0.9), (0.043, 0.9), (0.04, 0.815), (0, 0.815)], (-0.4, 0.15, 0), ORANGE, "ceramic", 16)


@make("chair")
def chair(m):
    r = rnd(29)
    for x in (-0.2, 0.2):
        log(m, (x, -0.2, 0), (x, -0.2, 0.44), 0.03)
        log(m, (x, 0.2, 0), (x, 0.26, 0.98), 0.03)
        log(m, (x, -0.2, 0.2), (x, 0.21, 0.2), 0.018, PALE, 7, False)
    for i in range(3):
        plank(m, 0.47, 0.04, 0.155, (0, -0.16 + i * 0.16, 0.43), r, WOOD, (0, 0, 0))
    for z in (0.62, 0.8):
        plank(m, 0.42, 0.12, 0.03, (0, 0.235 + (z - 0.62) * 0.07, z), r, WOOD, (-3, 0, 0))
    m.cushion((0.42, 0.42, 0.08), (0, -0.01, 0.46), TEAL, "cloth", 0.5)


@make("rug")
def rug(m):
    m.blob([("ball", (0, 0, 0), 0.5, (1.5, 1.05, 0.03)), *[("limb", (s * 0.5, q * 0.3, 0), (s * 0.95, q * 0.62, 0), 0.09, 0.05, 0.3) for s in (-1, 1) for q in (-1, 1)], ("ball", (0.82, 0, 0), 0.17, (1.2, 0.9, 0.09))], "#a9815a", "fur", 0.03, 4, 1400, 0.01, 9)


@make("lantern")
def lantern(m):
    log(m, (0, 0, 0), (0, 0, 1.62), 0.035)
    for i, a, x, y in ring_of(3, 0.17):
        log(m, (x, y, 0), (0, 0, 0.3), 0.022, DARKWOOD, 7)
    m.tube([(0, 0, 1.58), (0, -0.14, 1.72), (0, -0.24, 1.64)], 0.018, DARKWOOD, "wood", 7)
    m.tube([(0, -0.24, 1.64), (0, -0.24, 1.54)], 0.006, ROPE, "cloth", 5)
    m.ball(0.095, (0, -0.24, 1.45), CYAN, "glow", 16, (1, 1, 1.1))
    for i, a, x, y in ring_of(6, 0.1):
        m.tube([(x * 0.3, -0.24 + y * 0.3, 1.56), (x, -0.24 + y, 1.45), (x * 0.3, -0.24 + y * 0.3, 1.34)], 0.007, DARKWOOD, "wood", 5)
    m.cyl(0.05, 0.02, (0, -0.24, 1.55), BRASS, "brass", 12)


@make("brazier")
def brazier(m):
    log(m, (0, 0, -0.1), (0.02, 0, 1.24), 0.04)
    lash(m, (0.02, 0, 1.12), 0.045, 4)
    m.blob([("ball", (0.02, 0, 1.32), 0.09, (1, 1, 1.25))], "#4a3527", "cloth", 0.018, 3, 500, 0.014, 14)
    m.ball(0.065, (0.02, 0, 1.4), "#ff7a26", "ember", 10)
    for i, a, x, y in ring_of(4, 0.1):
        m.tube([(0.02 + x * 0.4, y * 0.4, 1.14), (0.02 + x * 1.1, y * 1.1, 1.28), (0.02 + x, y, 1.44)], 0.01, STEEL, "iron", 6)


@make("stakes")
def stakes(m):
    r = rnd(33)
    for i in range(8):
        x, h = -0.875 + i * 0.25, r.uniform(2.1, 2.5)
        t = r.uniform(-0.03, 0.03)
        log(m, (x, 0, -0.4), (x + t, r.uniform(-0.04, 0.04), h), 0.115, seg=9, ends=False)
        m.cyl(0.108, 0.32, (x + t, 0, h - 0.02), PALE, "wood", 9, 0.002, 0.006)
    for z in (0.7, 1.7):
        log(m, (-1, 0.13, z), (1, 0.13, z + 0.02), 0.045)
        for i in range(0, 8, 2):
            lash(m, (-0.875 + i * 0.25, 0.05, z), 0.14, 2, axis=(20, 0, 0))


@make("planter")
def planter(m):
    r = rnd(34)
    for z in (0.02, 0.23):
        for y in (-0.44, 0.44):
            plank(m, 1.88, 0.2, 0.05, (0, y, z), r, WOOD, (0, 0, 0))
        for x in (-0.92, 0.92):
            plank(m, 0.05, 0.2, 0.86, (x, 0, z), r, WOOD, (0, 0, 0))
    for x in (-0.93, 0.93):
        for y in (-0.45, 0.45):
            m.box((0.08, 0.08, 0.47), (x, y, 0), DARKWOOD, "wood", 0.01)
    m.cushion((1.8, 0.84, 0.3), (0, 0, 0.13), "#33241a", "stone", 0.12, rough=0.05)


@make("collector")
def collector(m):
    r = rnd(35)
    m.lathe([(0, 0.02), (0.36, 0.02), (0.42, 0.35), (0.38, 0.72), (0.34, 0.72), (0.36, 0.4), (0.3, 0.1), (0, 0.1)], tint=WOOD, surface="wood", seg=18, flute=0.02)
    for z in (0.14, 0.58):
        m.ring(0.4 if z < 0.4 else 0.4, 0.014, (0, 0, z), STEEL, "iron", 26, 5)
    for i, a, x, y in ring_of(4, 0.52, pi / 4):
        log(m, (x, y, 0), (x * 1.02, y * 1.02, 1.18), 0.03)
    m.lathe([(0.03, 0.76), (0.2, 0.86), (0.5, 1.06), (0.72, 1.16), (0.71, 1.18), (0.5, 1.085), (0.2, 0.885), (0.0, 0.79)], tint="#a98a63", surface="leather", seg=8, rot=(0, 0, 22.5))
    m.tube([(0, 0, 0.8), (0, 0, 0.6)], 0.025, "#8c6d49", "leather", 8)


@make("beacon")
def beacon(m):
    log(m, (0, 0, 0), (0, 0, 3.6), 0.07)
    for i, a, x, y in ring_of(3, 0.42):
        log(m, (x, y, 0), (0, 0, 0.9), 0.04, DARKWOOD, 8)
    lash(m, (0, 0, 0.86), 0.09, 5)
    for i, a, x, y in ring_of(4, 0.2, pi / 4):
        m.tube([(0, 0, 3.4), (x, y, 3.55), (x, y, 4.0), (0, 0, 4.22)], 0.014, STEEL, "iron", 6)
    m.ball(0.17, (0, 0, 3.78), AMBER, "glow", 18, (1, 1, 1.1))
    m.lathe([(0.28, 4.06), (0.2, 4.14), (0.05, 4.24), (0, 4.26)], tint=ORANGE, surface="paint", seg=16)
    m.tube([(0.07, 0, 3.1), (0.5, 0, 3.02), (0.62, 0, 2.7), (0.1, 0, 2.75)], 0.012, ORANGE, "cloth", 5)
    m.box((0.5, 0.012, 0.32), (0.33, 0, 2.72), ORANGE, "cloth", 0.004, (0, 4, 6))
