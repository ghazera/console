"""What stands in the two lower halls: ladles, rollers, moulds, shelves, a throne, and what one mines there."""
from kit import *  # noqa: F403
from fauna import paint, blend, noise, np, Vector
from deep import HOT, LUX, SLAG, grain
import places


def chain(m, x, y, z0, z1, r=0.09, tint=DARK):
    n = max(2, int((z1 - z0) / (r * 3.1)))
    for i in range(n):
        z = z0 + (z1 - z0) * (i + 0.5) / n
        m.ring(r, r * 0.3, (x, y, z), tint, "iron", 9, 5, (90, 0, 90 * (i % 2)), )


@make("ladle", ground=False)
def ladle(m):
    """A bucket for four tonnes of light, on its yoke and its chain."""
    coarse(3)
    m.lathe([(0, 0.0), (0.9, 0.02), (1.15, 0.2), (1.42, 1.9), (1.62, 2.0), (1.62, 2.2), (1.4, 2.2), (1.28, 1.9), (1.25, 1.75), (0, 1.75)], tint=SLAG, surface="iron", seg=30)
    m.lathe([(0, 0), (1.27, 0.0)], (0, 0, 1.78), HOT, "ember", 26)
    for z, q in ((0.6, 1.22), (1.35, 1.35)):
        m.ring(q, 0.075, (0, 0, z), RUST, "iron", 34, 7)
    # The crust that ran down its sides, and its lip.
    r = rnd(3)
    for i in range(9):
        a = i / 9 * tau + r.uniform(-0.2, 0.2)
        l = r.uniform(0.4, 1.4)
        m.tube([(cos(a) * 1.58, sin(a) * 1.58, 2.18), (cos(a) * 1.6, sin(a) * 1.6, 2.0), (cos(a) * (1.62 - l * 0.13), sin(a) * (1.62 - l * 0.13), 2.0 - l)], [0.13, 0.12, 0.05], "#1f1a18" if i % 3 else HOT, "stone" if i % 3 else "ember", 7, 3)
    m.tube([(0, -1.4, 2.1), (0, -1.75, 2.22), (0, -2.0, 2.12)], [0.42, 0.34, 0.26], SLAG, "iron", 12, 3, flat=0.4)
    for s in (-1, 1):
        m.cyl(0.24, 0.42, (s * 1.32, 0, 1.45), BRASS, "brass", 18, 0.03, rot=(0, 90 * s, 0))
        m.box((0.2, 0.5, 2.7), (s * 1.86, 0, 1.2), ORANGE, "paint", 0.05)
        m.box((0.12, 0.54, 0.28), (s * 1.86, 0, 2.4), DARK, "paint", 0.02)
    m.box((4.0, 0.6, 0.42), (0, 0, 3.8), ORANGE, "paint", 0.07)
    m.ring(0.32, 0.1, (0, 0, 4.5), STEEL, "iron", 20, 8, (90, 0, 0))
    chain(m, 0, 0, 4.75, 7.0, 0.2)


@make("spout", ground=False)
def spout(m):
    """Where the water comes down."""
    coarse(3)
    m.tube([(0, 2.6, 1.5), (0, 0.7, 1.55), (0, 0.12, 1.2), (0, 0, 0.3)], [0.62, 0.62, 0.66, 0.7], TEAL, "paint", 24, 6)
    m.lathe([(0.7, 0.32), (0.92, 0.3), (0.98, -0.28), (1.04, -0.5), (0.88, -0.5), (0.76, 0.1), (0, 0.2)], tint=RUST, surface="iron", seg=28)
    m.ring(0.74, 0.1, (0, 1.6, 1.52), RUST, "iron", 26, 8, (90, 0, 0))
    m.ring(0.8, 0.055, (0.78, 0.5, 1.9), ORANGE, "paint", 24, 7, (20, 70, 0))
    for i in range(3):
        a = i / 3 * pi
        m.tube([(0.78, 0.5 + cos(a) * 0.7, 1.9 + sin(a) * 0.7), (0.78, 0.5 - cos(a) * 0.7, 1.9 - sin(a) * 0.7)], 0.035, ORANGE, "paint", 6, 1)
    m.tube([(0.2, 0.4, 1.6), (0.78, 0.5, 1.9)], 0.09, STEEL, "steel", 9, 1)
    for s in (-1, 1):
        m.tube([(s * 0.5, 0.9, 1.7), (s * 0.5, 0.9, 2.6)], 0.07, STEEL, "steel", 8, 1)
    for i, a, x, y in ring_of(8, 0.98):
        m.ball(0.075, (x, y, -0.1), BRASS, "brass", 8)
    for i in range(5):
        m.tube([(0.9 * cos(i * 1.4), 0.9 * sin(i * 1.4), -0.45), (0.92 * cos(i * 1.4), 0.92 * sin(i * 1.4), -0.95 - 0.2 * (i % 2))], [0.03, 0.004], "#5d6f55", "plant", 5, 2)


@make("roller")
def roller(m):
    """Two cylinders that once drew the sky out flat."""
    coarse(3)
    for s in (-1, 1):
        m.box((1.35, 1.7, 0.5), (s * 3.9, 0, 0), SLAG, "iron", 0.08)
        m.box((1.05, 1.35, 3.3), (s * 3.9, 0, 0.45), CREAM, "paint", 0.12, taper=0.86)
        m.box((1.1, 0.5, 0.5), (s * 3.9, -0.5, 1.1), ORANGE, "paint", 0.06)
        m.cyl(0.42, 0.34, (s * 3.9, 0, 3.7), RUST, "iron", 20, 0.04)
        m.tube([(s * 3.9, 0, 3.9), (s * 3.9, 0, 4.4)], 0.13, STEEL, "steel", 12, 1)
        m.ring(0.46, 0.05, (s * 3.9, 0, 4.35), ORANGE, "paint", 24, 7)
        for z, q in ((0.66, 0.36), (2.1, 0.4)):
            m.cyl(q, 0.5, (s * 3.15 - (0.25 if s < 0 else 0.25), 0, z), DARK, "iron", 20, 0.03, rot=(0, 90, 0))
        for i in range(3):
            m.ball(0.07, (s * 4.42, -0.4 + i * 0.4, 0.9), BRASS, "brass", 8)
    m.cyl(0.6, 6.0, (-3.0, 0, 0.66), "#8b8f8d", "steel", 40, 0.03, rot=(0, 90, 0))
    m.cyl(0.66, 6.0, (-3.0, 0, 2.1), "#9ba09d", "steel", 40, 0.03, rot=(0, 90, 0))
    m.box((7.4, 0.5, 0.42), (0, 0, 3.62), RUST, "iron", 0.06)


@make("maw-fire", ground=False)
def maw_fire(m):
    """A bed of coals inside a tower, and the frame of its mouth."""
    coarse(4)
    r = rnd(8)
    m.lathe([(0, 0.95), (1.8, 0.9), (4.2, 0.55), (5.9, 0.05), (6.1, -0.1)], tint=HOT, surface="ember", seg=30)
    for i in range(120):
        q = 5.6 * math.sqrt(r.random())
        a = r.uniform(0, tau)
        z = 0.95 - 0.9 * (q / 6) ** 2
        hot = r.random() < 0.3
        s = r.uniform(0.28, 0.75)
        m.box((s, s * r.uniform(0.6, 1), s * 0.6), (cos(a) * q, sin(a) * q, z - 0.16), "#ff9a48" if hot else srgb("#2a221f") * r.uniform(0.6, 1.4), "ember" if hot else "stone", 0.07, (r.uniform(-30, 30), r.uniform(-30, 30), r.uniform(0, 90)), seg=1)
    for s in (-1, 1):
        m.box((0.7, 1.5, 3.3), (s * 2.15, -7.05, -0.1), "#5a4336", "stone", 0.1)
    m.box((5.2, 1.6, 0.8), (0, -7.05, 3.1), "#5a4336", "stone", 0.12)
    for i in range(9):
        m.box((0.12, 0.16, 0.9), (-1.6 + i * 0.4, -7.5, 0.0), DARK, "iron", 0.02, (0, r.uniform(-9, 9), 0))


# --- The line that made husks ----------------------------------------------------------------
FLESHY = "#d9cdb8"


def husk_stand(m):
    m.cyl(0.26, 0.06, (0, 0, 0), DARK, "iron", 22)
    m.tube([(0, 0.15, 0.04), (0, 0.19, 0.6), (0, 0.13, 1.2)], 0.022, STEEL, "steel", 9, 3)
    m.box((0.3, 0.04, 0.05), (0, 0.14, 1.14), STEEL, "steel", 0.01)


def husk_body(m, parts, k=4):
    m.blob(parts, FLESHY, "bone", 0.015, k + 8, 3600, 0.0, 9)


LEGS = [("limb", (0.085, 0, 0.86), (0.095, -0.015, 0.47), 0.078, 0.052), ("limb", (0.095, -0.015, 0.47), (0.095, 0.02, 0.1), 0.054, 0.034), ("limb", (0.095, 0.02, 0.08), (0.1, -0.12, 0.075), 0.036, 0.03)]
TORSO = [("limb", (0, 0, 0.93), (0, 0, 1.1), 0.125, 0.115, 0.75), ("limb", (0, 0, 1.12), (0, 0, 1.34), 0.125, 0.15, 0.68), ("limb", (-0.14, 0, 1.4), (0.14, 0, 1.4), 0.062, 0.062)]
HEAD = [("limb", (0, 0.01, 1.42), (0, -0.005, 1.54), 0.046, 0.044), ("ball", (0, -0.012, 1.635), 0.094, (0.86, 1.02, 1.2))]
ARMS = [("limb", (0.19, 0, 1.39), (0.225, 0.015, 1.12), 0.045, 0.036), ("limb", (0.225, 0.015, 1.12), (0.225, -0.035, 0.87), 0.036, 0.026), ("ball", (0.225, -0.05, 0.81), 0.036, (0.6, 0.9, 1.4))]
flip = lambda parts: [(k, *[((-p[0], *p[1:]) if isinstance(p, tuple) and len(p) == 3 and i < (1 if k == "ball" else 2) else p) for i, p in enumerate(a)]) for k, *a in parts]


@make("husk")
def husk(m):
    """Finished, smooth, and nobody."""
    husk_stand(m)
    husk_body(m, [*LEGS, *flip(LEGS), *TORSO, *HEAD, *ARMS, *flip(ARMS)])
    m.box((0.05, 0.006, 0.03), (0, -0.128, 1.36), "#6b2f22", "paint", 0.001, (-8, 0, 0))
    for s in (-1, 1):
        m.tube([(s * 0.03, -0.112, 1.655), (s * 0.05, -0.105, 1.65)], 0.0035, "#7a6a58", "paper", 5, 1)
    for i in range(3):
        m.ring((0.052, 0.04, 0.03)[i], 0.0025, (0.095 if i < 2 else 0.225, 0, (0.47, 0.13, 0.87)[i]), "#8a7a66", "iron", 14, 4)


@make("husk-half")
def husk_half(m):
    husk_stand(m)
    husk_body(m, [*LEGS, *TORSO, *HEAD, *ARMS])
    m.tube([(-0.085, 0, 0.88), (-0.09, 0, 0.5)], 0.02, STEEL, "steel", 9, 1)
    m.ball(0.036, (-0.09, 0, 0.48), BRASS, "brass", 12)
    m.tube([(-0.19, 0, 1.38), (-0.22, 0.01, 1.12)], 0.016, STEEL, "steel", 8, 1)
    m.ball(0.028, (-0.22, 0.01, 1.1), BRASS, "brass", 10)
    # One side of the face is still a socket.
    m.lathe([(0, 0.012), (0.022, 0.012), (0.027, 0), (0.018, -0.008)], (-0.035, -0.095, 1.655), DARK, "iron", 14, (84, 0, 0))


@make("husk-frame")
def husk_frame(m):
    husk_stand(m)
    for s in (-1, 1):
        m.tube([(s * 0.085, 0, 0.88), (s * 0.095, -0.01, 0.47), (s * 0.095, 0.02, 0.1)], 0.018, STEEL, "steel", 8, 1)
        m.ball(0.034, (s * 0.095, -0.01, 0.47), BRASS, "brass", 12)
        m.box((0.05, 0.18, 0.02), (s * 0.095, -0.04, 0.06), STEEL, "steel", 0.004)
        m.tube([(s * 0.18, 0, 1.39), (s * 0.22, 0.015, 1.12), (s * 0.22, -0.03, 0.87)], 0.014, STEEL, "steel", 8, 1)
        m.ball(0.026, (s * 0.22, 0.015, 1.12), BRASS, "brass", 10)
        for i in range(4):
            m.tube([(s * 0.012, 0.06, 1.12 + i * 0.065), (s * 0.12, 0.02, 1.13 + i * 0.065), (s * 0.05, -0.09, 1.1 + i * 0.065)], 0.0075, STEEL, "steel", 6, 3)
    m.tube([(0, 0.05, 0.88), (0, 0.06, 1.2), (0, 0.02, 1.54)], 0.02, STEEL, "steel", 8, 3)
    m.lathe([(0, 0), (0.1, 0.01), (0.12, 0.06), (0.06, 0.09), (0, 0.09)], (0, 0, 0.84), DARK, "iron", 20, scale=(1, 0.7, 1))
    m.box((0.38, 0.03, 0.03), (0, 0, 1.38), STEEL, "steel", 0.008)
    m.ring(0.085, 0.006, (0, -0.005, 1.64), STEEL, "steel", 24, 5, (90, 0, 0))
    m.ring(0.085, 0.006, (0, -0.005, 1.64), STEEL, "steel", 24, 5, (0, 90, 0))


# --- Moulds: sand that remembers a shape ----------------------------------------------------------
def sand(m, hollow, w=7.2, d=5.8, n=96):
    """`hollow(x, y)` gives a depth between 0 and 1."""
    import bmesh
    bm = bmesh.new()
    k = int(n * d / w)
    g = [[None] * (k + 1) for _ in range(n + 1)]
    deep = {}
    for i in range(n + 1):
        for j in range(k + 1):
            x, y = (i / n - 0.5) * w, (j / k - 0.5) * d
            h = min(1, max(0, hollow(x, y)))
            z = 0.5 - 0.42 * h + 0.03 * noise.noise(Vector((x * 1.3, y * 1.3, 0))) + 0.01 * noise.noise(Vector((x * 6, y * 6, 2)))
            v = bm.verts.new((x, y, z))
            g[i][j] = v
    for i in range(n):
        for j in range(k):
            bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
    m.add(bm, "#6e5a47", "stone", raw=True, soft=True)
    paint(m, lambda c: blend("#241b16", "#8a7259", (c[:, 2] - 0.1) / 0.4) * grain(c, 1.4, 0.85, 0.3))
    del deep
    # A little of what was poured stayed at the bottom.
    m.box((0.5, 0.36, 0.05), (0.9, 0.2, 0.1), "#8f9492", "steel", 0.02, (0, 0, 24))


soft = lambda v, e=0.06: min(1, max(0, 0.5 - v / e))  # signed distance -> depth
box2 = lambda x, y, cx, cy, hx, hy: max(abs(x - cx) - hx, abs(y - cy) - hy)
disc = lambda x, y, cx, cy, r: math.hypot(x - cx, y - cy) - r


@make("mould-door", ground=False)
def mould_door(m):
    def f(x, y):
        door = min(box2(x, y, 0, -0.4, 1.0, 1.7), disc(x, y, 0, 1.3, 1.0))
        panels = min(box2(x, y, -0.45, -1.2, 0.3, 0.55), box2(x, y, 0.45, -1.2, 0.3, 0.55), box2(x, y, -0.45, 0.35, 0.3, 0.7), box2(x, y, 0.45, 0.35, 0.3, 0.7))
        return soft(door) * (0.72 + 0.28 * min(1, max(0, soft(panels)))) if disc(x, y, 0.82, -0.35, 0.1) > 0 else 1
    sand(m, f)


@make("mould-bell", ground=False)
def mould_bell(m):
    def f(x, y):
        t = (y + 1.6) / 3.2
        if t < 0 or t > 1:
            return soft(min(disc(x, y, 0, -1.72, 0.3), abs(disc(x, y, 0, 1.85, 0.32)) - 0.11))
        half = 1.75 - 0.95 * min(1, t * 2.6) ** 0.6 if t < 0.4 else 0.85 - 0.5 * max(0, (t - 0.4) / 0.6) ** 3
        return soft(abs(x) - half) * (0.7 + 0.3 * (1 - (x / max(half, 0.1)) ** 2))
    sand(m, f)


@make("mould-chair", ground=False)
def mould_chair(m):
    def f(x, y):
        v = min(box2(x, y, -0.62, 0.0, 0.14, 1.95), box2(x, y, 0.68, -1.05, 0.14, 0.9), box2(x, y, 0.05, -0.2, 0.75, 0.16), box2(x, y, 0.05, -1.2, 0.7, 0.09), box2(x, y, -0.5, 1.5, 0.24, 0.42))
        return soft(v)
    sand(m, f)


@make("mould-key", ground=False)
def mould_key(m):
    def f(x, y):
        v = min(abs(disc(x, y, -1.55, 0, 0.7)) - 0.24, box2(x, y, 0.5, 0, 1.6, 0.17), box2(x, y, 1.75, -0.42, 0.14, 0.42), box2(x, y, 1.25, -0.32, 0.14, 0.32), box2(x, y, -0.5, 0, 0.1, 0.3))
        return soft(v)
    sand(m, f)


# --- Depths -------------------------------------------------------------------------------------------
@make("shelf", ground=False)
def shelf(m):
    """One side of an archive: five rows, and gaps."""
    coarse(6)
    r = rnd(44)
    W, H = 13.6, 4.3
    for i in range(6):
        m.box((W, 0.42, 0.06), (0, 0, i * 0.84 + 0.02), "#6d7276", "steel", 0.008)
    for i in range(8):
        m.box((0.09, 0.46, H), (-W / 2 + i * W / 7, 0, 0), "#5a6064", "iron", 0.01)
    for i in range(5):
        x = -W / 2 + 0.12
        z = i * 0.84 + 0.08
        while x < W / 2 - 0.2:
            if r.random() < 0.1:
                x += r.uniform(0.4, 1.5)
                continue
            w, h = r.uniform(0.07, 0.17), r.uniform(0.46, 0.66)
            c = r.choice(("#8b8676", "#75705f", "#5e6a68", "#7a5a44", "#9a937c", "#4f5a5f"))
            m.box((w, 0.28, h), (x + w / 2, -0.03, z), srgb(c) * r.uniform(0.6, 1.1), "paper", 0.0, (0, r.choice((0, 0, 0, 0, 7)), 0))
            if r.random() < 0.14:
                m.box((w * 0.6, 0.01, 0.07), (x + w / 2, -0.175, z + h * 0.6), CREAM, "paper", 0)
            x += w + 0.012
    # Where the damp settled, something reads.
    for i in range(16):
        x, z = r.uniform(-6.4, 6.4), r.choice(range(5)) * 0.84 + r.uniform(0.12, 0.6)
        q = r.uniform(0.09, 0.2)
        m.lathe([(0, q * 0.42), (q * 0.7, q * 0.32), (q, 0), (q * 0.86, -q * 0.1), (0, 0)], (x, -0.22, z), "#d6cabb", "flesh", 12, scale=(1.2, 0.8, 1))
        m.ball(0.02, (x, -0.24 - q * 0.6, z - 0.02), LUX, "glow", 7)


@make("throne")
def throne(m):
    """It grew. Someone only sat down."""
    coarse(4)
    r = rnd(12)
    IV, GR, DK = "#cfc8ba", "#8f8a86", "#57606a"
    # Seat: tables and cabinets, taken into the mass.
    m.blob([("ball", (0, 0.4, 0.3), 1.7, (1.35, 0.95, 0.55)), ("ball", (0, 1.4, 1.6), 1.6, (1.3, 0.8, 1.2)), ("ball", (1.35, 0.35, 0.95), 0.72, (0.8, 1.1, 1.2)), ("ball", (-1.35, 0.35, 0.95), 0.72, (0.8, 1.1, 1.2)), ("ball", (0, 1.6, 3.4), 1.25, (1.2, 0.7, 1.5)), ("ball", (0, 0.15, 0.85), 0.78, (1, 1, 0.75))], GR, "bark", 0.09, 4, 3600, 0.09, 2.6)
    paint(m, lambda c: blend("#4a4d50", IV, (c[:, 2] - 0.2) / 4.5) * grain(c, 1.5, 0.75, 0.5))
    m.cushion((1.3, 1.1, 0.16), (0, -0.05, 1.36), "#a99b8c", "flesh", 0.3)
    # The back: a fan of blades of fungus, tallest in the middle.
    for i in range(11):
        t = (i - 5) / 5
        a = t * 0.95
        h = 8.6 - 3.6 * abs(t) ** 1.5 + r.uniform(-0.3, 0.3)
        x0 = t * 1.2
        m.tube([(x0, 1.35, 1.4), (x0 + sin(a) * h * 0.3, 1.5 - 0.15 * abs(t), 1.4 + h * 0.36), (x0 + sin(a) * h * 0.52, 1.3 - 0.45 * abs(t), 1.4 + h * 0.66), (x0 + sin(a) * h * 0.62, 0.85 - 0.8 * abs(t), h)], [0.34, 0.5, 0.42, 0.03], srgb(IV if i % 2 else GR) * r.uniform(0.8, 1.05), "bark", 12, 5, flat=0.34)
        m.tube([(x0, 1.12, 1.9), (x0 + sin(a) * h * 0.3, 1.3 - 0.15 * abs(t), 1.4 + h * 0.36), (x0 + sin(a) * h * 0.5, 1.13 - 0.45 * abs(t), 1.4 + h * 0.62)], [0.025, 0.035, 0.008], LUX, "glow", 6, 5)
    # Shelves on the sides.
    for i in range(26):
        s = 1 if i % 2 else -1
        z = 0.5 + (i // 2) * 0.33
        q = r.uniform(0.35, 0.8) * (1 - z * 0.07)
        x = s * (1.75 - z * 0.14 + r.uniform(-0.12, 0.12))
        y = r.uniform(0.2, 1.5)
        m.lathe([(0, q * 0.26), (q * 0.7, q * 0.2), (q, 0), (q * 0.92, -q * 0.09), (0, -q * 0.05)], (x, y, z), srgb(("#a8968a", IV, "#7f7a80")[i % 3]) * r.uniform(0.8, 1.1), "bark", 18, (0, s * 10, 0), scale=(1.1, 0.85, 1))
        m.lathe([(q * 0.86, -q * 0.1), (0.05, -q * 0.07)], (x, y, z), LUX, "dim", 18, (0, s * 10, 0), scale=(1.1, 0.85, 1))
    # What it was made of, still showing: two chairs, a door, a clock with no hands.
    m.box((0.9, 0.1, 1.9), (1.95, 0.9, 0.2), "#6d5a45", "wood", 0.03, (8, -24, 34))
    for x, y, z, a in ((-2.0, -0.35, 0.0, 28), (2.2, -0.5, 0.0, -36)):
        for dx in (-0.2, 0.2):
            for dy in (-0.2, 0.2):
                m.box((0.05, 0.05, 0.46), (x + dx, y + dy, z), WOOD, "wood", 0.008)
        m.box((0.48, 0.48, 0.05), (x, y, z + 0.46), WOOD, "wood", 0.01, (0, 0, a * 0.2))
        m.box((0.48, 0.05, 0.6), (x, y + 0.22, z + 0.5), WOOD, "wood", 0.01, (-8, 0, a * 0.2))
    m.lathe([(0, 0.04), (0.4, 0.04), (0.46, 0), (0.46, -0.08), (0, -0.08)], (-1.55, 0.45, 2.7), CREAM, "paint", 26, (72, 0, -24))
    for i in range(22):
        a, q = r.uniform(pi, tau), r.uniform(1.4, 3.4)
        x, y = cos(a) * q, 0.4 + sin(a) * q * 0.8
        m.tube([(x * 0.5, 0.3, 0.3), (x * 0.8, y * 0.7, 0.14), (x, y, 0.02), (x * 1.3, y * 1.35, -0.05)], [0.12, 0.08, 0.05, 0.01], IV if i % 3 else LUX, "bark" if i % 3 else "dim", 7, 4)


@make("lilypad", ground=False)
def lilypad(m):
    coarse(4)
    import bmesh
    bm = bmesh.new()
    n, rows = 56, [(0.0, 0.0), (0.5, 0.0), (1.1, 0.015), (1.7, 0.02), (2.05, 0.05), (2.24, 0.2), (2.3, 0.46), (2.36, 0.52), (2.38, 0.44), (2.32, 0.1), (2.0, -0.1), (1.0, -0.14), (0.0, -0.15)]
    rings = []
    for q, z in rows:
        rings.append([bm.verts.new((cos(j / n * tau) * q * (1 + 0.02 * sin(j / n * tau * 9)), sin(j / n * tau) * q, z + 0.03 * sin(j / n * tau * 5) * (q > 1.9)) if q else (0, 0, z)) for j in range(n if q else 1)])
    for a, b in zip(rings, rings[1:]):
        for j in range(n):
            k = (j + 1) % n
            if len(a) == 1:
                bm.faces.new((a[0], b[j], b[k]))
            elif len(b) == 1:
                bm.faces.new((a[j], b[0], a[k]))
            else:
                bm.faces.new((a[j], b[j], b[k], a[k]))
    m.add(bm, "#5c7a35", "plant", soft=True)
    paint(m, lambda c: np.where((np.abs(np.sin(np.arctan2(c[:, 1], c[:, 0]) * 9)) < 0.09)[:, None], srgb("#a9bd5a"), blend("#6f8f3e", "#8d4a3c", (np.hypot(c[:, 0], c[:, 1]) - 1.75) / 0.6)) * grain(c, 2.4, 0.85, 0.35))
    m.lathe([(0, 0.16), (0.08, 0.15), (0.14, 0.0), (0, 0)], (0, 0, 0.01), "#a9bd5a", "plant", 12)


# --- What one mines ---------------------------------------------------------------------------------------
@make("slagheap", ground=False)
def slagheap(m):
    places.stone_blob(m, 71, 1.0, 6, "#3a3330", 0.08, 760, 0.6)
    r = rnd(71)
    for i in range(9):
        a, q = r.uniform(0, tau), r.uniform(0.25, 0.8)
        m.tube([(cos(a) * q * 0.4, sin(a) * q * 0.4, 0.72 - q * 0.25), (cos(a) * q * 0.8, sin(a) * q * 0.8, 0.52 - q * 0.2), (cos(a) * q * 1.2, sin(a) * q * 1.2, 0.12)], [0.03, 0.045, 0.02], HOT if i % 2 else "#7a3a20", "ember" if i % 2 else "stone", 6, 3)
    for i in range(8):
        a, q = i * 0.9, r.uniform(0.75, 1.15)
        s = r.uniform(0.18, 0.36)
        m.box((s, s * 0.8, s * 0.7), (cos(a) * q, sin(a) * q, -0.04), srgb("#4a403a") * r.uniform(0.6, 1.2), "stone", 0.05, (r.uniform(-30, 30), r.uniform(-30, 30), a * 50))


@make("wreckage", ground=False)
def wreckage(m):
    r = rnd(72)
    m.box((1.5, 0.9, 0.7), (0, 0, -0.1), RUST, "iron", 0.06, (6, -8, 12), taper=0.9)
    m.box((1.1, 0.06, 0.7), (0.1, -0.52, 0.0), CREAM, "paint", 0.03, (-14, -8, 12))
    m.lathe([(0.12, 0), (0.42, 0.02), (0.44, 0.14), (0.3, 0.16), (0.12, 0.12)], (0.55, -0.35, 0.62), SLAG, "iron", 18, (60, 14, 0), flute=0.09)
    m.lathe([(0.1, 0), (0.3, 0.02), (0.31, 0.1), (0.1, 0.09)], (-0.62, 0.35, 0.5), BRASS, "brass", 16, (24, -40, 0), flute=0.1)
    for i in range(6):
        a = r.uniform(0, tau)
        m.tube([(cos(a) * 0.3, sin(a) * 0.3, 0.4), (cos(a) * 0.7, sin(a) * 0.7, 0.75 + r.uniform(0, 0.5)), (cos(a) * 1.05, sin(a) * 1.0, r.uniform(0.1, 0.9))], r.uniform(0.02, 0.05), (STEEL, DARK, RUST)[i % 3], "iron", 7, 4)
    for i in range(7):
        a, q = r.uniform(0, tau), r.uniform(0.7, 1.15)
        m.box((r.uniform(0.2, 0.5), r.uniform(0.15, 0.4), 0.04), (cos(a) * q, sin(a) * q, 0.02), (RUST, "#5d6568", ORANGE)[i % 3], "iron" if i % 3 != 2 else "paint", 0.015, (r.uniform(-30, 30), r.uniform(-30, 30), a * 57))
    m.cyl(0.07, 1.25, (-0.2, 0.1, 0.3), STEEL, "steel", 10, 0.01, rot=(28, 20, 0))


@make("vein", ground=False)
def vein(m):
    """The rock split and one can see that it is still warm inside."""
    places.stone_blob(m, 73, 1.05, 5, "#2f2825", 0.075, 820, 1.0)
    r = rnd(73)
    for i in range(7):
        a = i * 0.92
        pts = [(cos(a + j * 0.12) * (0.74 - 0.13 * j - (0.12 if j == 3 else 0)), sin(a + j * 0.12) * (0.7 - 0.13 * j), 0.16 + j * 0.31) for j in range(4)]
        m.tube(pts, [0.015, 0.042, 0.035, 0.01], "#ff8a35", "ember", 7, 4)
    for i in range(8):
        a, q, h = r.uniform(0, tau), r.uniform(0.1, 0.45), r.uniform(0.25, 0.6)
        m.lathe([(0.075, 0), (0.085, h * 0.7), (0, h)], (cos(a) * q, sin(a) * q, 0.86 - q * 0.5), "#ffb060" if i % 2 else "#ff7a2a", "ember", 6, (sin(a) * -34, cos(a) * 34, 0))
    for i in range(6):
        a = i + 0.4
        s = r.uniform(0.2, 0.36)
        m.box((s, s * 0.8, s * 0.7), (cos(a) * 1.0, sin(a) * 0.95, -0.05), "#3a302c", "stone", 0.05, (r.uniform(-30, 30), r.uniform(-30, 30), a * 50))


@make("blackrock", ground=False)
def blackrock(m):
    """Black, polished by nobody. There is a pearl in it, as there is in what hurts long enough."""
    places.stone_blob(m, 74, 1.1, 5, "#1b1b22", 0.075, 820, 1.05, "flesh")
    r = rnd(74)
    for i in range(6):
        a, q = i * 1.05, r.uniform(0.5, 0.95)
        h = r.uniform(0.6, 1.3)
        m.lathe([(0.17, 0), (0.15, h * 0.7), (0, h)], (cos(a) * q, sin(a) * q, -0.05), "#1f2028", "varnish", 6, (sin(a) * -22, cos(a) * 22, 0))
    for i in range(5):
        a = i * 1.4 + 0.3
        z = 0.35 + 0.16 * i
        q = 0.74 - i * 0.07
        m.ball(0.075, (cos(a) * q, sin(a) * q, z), "#f1ece6", "varnish", 12)
        m.ring(0.1, 0.022, (cos(a) * q * 0.98, sin(a) * q * 0.98, z), "#4b4a58", "stone", 14, 5, (90, 0, math.degrees(a) + 90))
