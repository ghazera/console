"""The hanging sea and the cold hall: islands, machines of the sea, machines of the cold, what was built to wait."""
from kit import *  # noqa: F403
from fauna import paint, blend, noise, np, Vector
from home import log
from deep import grain

IRON, FOAM, ICE, DEEPICE, SNOW, BRINE = "#4a4d50", "#dfeae6", "#bfe0ee", "#5f93b0", "#eef4f8", "#8fa39a"


def rusty(m, base, down="#6b4a34", lo=0.0, hi=2.0, k=1.7):
    """Paint at the top, what the salt did below."""
    paint(m, lambda c: blend(down, base, (c[:, 2] - lo) / max(0.01, hi - lo)) * grain(c, k, 0.8, 0.5))


def frost(m, at, size, n, r, tint=SNOW, bone=None):
    """Snow that stayed on whatever was flat enough."""
    x, y, z = at
    for i in range(n):
        a, d = r.uniform(0, tau), math.sqrt(r.random())
        q = r.uniform(0.12, 0.3) * min(size)
        m.ball(q, (x + cos(a) * d * size[0] * 0.5, y + sin(a) * d * size[1] * 0.5, z - q * 0.12), tint, "paper", 9, (1.5, 1.3, 0.34), bone=bone)


def shard(m, at, h, q, tint, lean=(0, 0), seg=6, surface="ice", yaw=0.0, bone=None):
    x, y, z = at
    m.lathe([(0, -0.3 * q), (q, 0), (q * 0.86, h * 0.45), (q * 0.42, h * 0.84), (0, h)], (x, y, z), tint, surface, seg, (lean[0], lean[1], yaw), angle=20, bone=bone)


# --- The hanging sea ---------------------------------------------------------------------------------
def isle(name, seed, squash):
    @make(name, ground=False)
    def f(m):
        """Ten metres across. The top is at zero; what held it is still hanging."""
        coarse(5)
        r = rnd(seed)
        o = noise.noise

        def crag(p, n):
            up = min(1, max(0, -p.z / 0.9))
            return p + n * up * (o(p * 0.35 + Vector((seed, 0, 0))) * 1.7 + o(Vector((p.x, p.y, p.z * 0.4)) * 1.1) * 0.7) + Vector((0, 0, (1 - up) * o(p * 0.3) * 0.12))
        balls = [("ball", (0, 0, -1.6), 9.0, (1.05, squash, 0.24)), ("ball", (0, 0, -4.6), 6.2, (1.0, squash, 0.55)), ("ball", (r.uniform(-1, 1), r.uniform(-1, 1), -8.2), 3.4, (0.9, 0.9, 1.2)), ("ball", (r.uniform(-1.4, 1.4), 0.4, -11.4), 1.5, (0.8, 0.8, 1.6))]
        for i in range(4):
            a = i / 4 * tau + r.uniform(0, 1)
            balls.append(("ball", (cos(a) * 5.4, sin(a) * 5.4 * squash, -4.0 - r.random() * 2), 1.7, (0.8, 0.8, 1.5)))
        m.blob(balls, "#6f6a5c", "stone", 0.34, 4, 5200, sculpt=crag)
        paint(m, lambda c: np.where((c[:, 2:3] > -0.95), blend("#5b7238", "#93a457", 0.5 + 0.5 * np.sin(c[:, 0] * 1.3 + c[:, 1])) * grain(c, 0.8, 0.8, 0.4), blend("#7d7868", "#b9b094", (c[:, 2] + 12) / 11) * grain(c, 0.6, 0.6, 0.7)))
        # What hangs: roots, a broken conduit, the cable it was hauled up with.
        for i in range(16):
            a, d = r.uniform(0, tau), r.uniform(6.6, 9.0)
            x, y, l = cos(a) * d, sin(a) * d * squash, r.uniform(1.6, 5.2)
            m.tube([(x, y, -0.7), (x * 1.06, y * 1.06, -1.4), (x * 1.04 + r.uniform(-0.3, 0.3), y * 1.04, -1.4 - l * 0.6), (x + r.uniform(-0.5, 0.5), y, -1.2 - l)], [0.1, 0.08, 0.05, 0.015], ("#5c4a32", "#6d6a3a", "#4a5a30")[i % 3], "bark", 5, 3)
        for i in range(3):
            a = r.uniform(0, tau)
            m.lathe([(0.55, 0), (0.55, 2.4), (0.68, 2.42), (0.68, 2.7), (0.44, 2.7), (0.44, 0.4), (0, 0.4)], (cos(a) * 5.2, sin(a) * 5.2 * squash, -5.0), RUST, "iron", 16, (cos(a) * 90 + 20, sin(a) * 100, 0))
        m.tube([(0.3, 0.2, -12.4), (0.2, 0, -15), (0.6, 0.2, -18.6)], 0.16, IRON, "iron", 7, 3)
        for i in range(9):
            a, d = r.uniform(0, tau), math.sqrt(r.random()) * 7.4
            q = r.uniform(0.3, 0.75)
            m.blob([("ball", (cos(a) * d, sin(a) * d * squash, 0.05), q, (1.2, 1, 0.6))], ("#8b877c", "#9b9684", "#77725f")[i % 3], "stone", 0.14, 3, 120, 0.12, 2)


isle("isle-1", 41, 0.98)
isle("isle-2", 58, 0.92)
isle("isle-3", 73, 1.04)


@make("bollard")
def bollard(m):
    r = rnd(3)
    m.box((0.7, 0.7, 0.09), (0, 0, 0), IRON, "iron", 0.02)
    m.lathe([(0, 0.05), (0.24, 0.06), (0.2, 0.2), (0.18, 0.55), (0.3, 0.66), (0.31, 0.78), (0.2, 0.86), (0, 0.88)], (0, 0, 0), "#7a3a24", "iron", 22)
    rusty(m, "#9c4a2c", "#4b3a30", 0, 0.7)
    for x, y in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        m.ball(0.045, (x * 0.27, y * 0.27, 0.1), BRASS, "brass", 8)
    lash(m, (0, 0, 0.38), 0.215, 5, thick=0.028)
    m.tube([(0.2, -0.05, 0.3), (0.5, -0.3, 0.06), (0.75, -0.1, 0.03), (0.62, 0.35, 0.03), (0.2, 0.55, 0.03), (-0.1, 0.42, 0.05)], 0.028, ROPE, "cloth", 7, 5)
    del r


@make("bench-long")
def bench_long(m):
    """Three metres of waiting room. The arms are there so that nobody sleeps."""
    r = rnd(9)
    for i in range(4):
        m.box((2.9, 0.1, 0.045), (0, -0.2 + i * 0.13, 0.44), (CREAM, "#c9bf9f")[i % 2], "paint", 0.012, (r.uniform(-1, 1), 0, 0))
    for i in range(3):
        m.box((2.9, 0.035, 0.11), (0, 0.33 + i * 0.035, 0.6 + i * 0.16), TEAL if i != 1 else CREAM, "paint", 0.01, (-12, 0, 0))
    for x in (-1.3, 0, 1.3):
        m.tube([(x, -0.24, 0), (x, -0.2, 0.4), (x, 0.22, 0.42), (x, 0.44, 1.05)], 0.026, IRON, "iron", 8, 3)
        m.tube([(x, 0.3, 0), (x, 0.2, 0.42)], 0.026, IRON, "iron", 8, 1)
        m.tube([(x, -0.22, 0.44), (x, -0.24, 0.68), (x, 0.3, 0.7)], 0.02, IRON, "iron", 7, 3)


@make("mast")
def mast(m):
    """Something to stand behind. It carried lights for ships."""
    coarse(2)
    m.lathe([(0, 0), (0.95, 0), (0.95, 0.24), (0.7, 0.34), (0.55, 1.2), (0.46, 1.3)], (0, 0, 0), IRON, "iron", 22)
    rusty(m, "#5b5c5a", "#503a2e", 0, 1.3)
    for i in range(8):
        z, q = 1.2 + i * 2.55, 0.46 - i * 0.0225
        m.lathe([(q, z), (q - 0.0225, z + 2.55)] + ([(0, z + 2.6)] if i == 7 else []), (0, 0, 0), (CREAM, "#c25a2c")[i % 2], "paint", 20)
        paint(m, lambda c, i=i: (blend("#b9ad8f", "#ded5bc", c[:, 2] / 20) if i % 2 == 0 else blend("#a2401f", "#cf6230", c[:, 2] / 20)) * grain(c, 1.4, 0.8, 0.4))
    for z in (4.2, 9.6, 15):
        m.ring(0.5, 0.05, (0, 0, z), IRON, "iron", 22, 6)
    for i in range(38):
        m.tube([(-0.2, -0.36, 1.5 + i * 0.52), (-0.2, -0.56, 1.5 + i * 0.52), (0.2, -0.56, 1.5 + i * 0.52), (0.2, -0.36, 1.5 + i * 0.52)], 0.022, IRON, "iron", 5, 1)
    for z, l in ((12.4, 2.7), (17.6, 2.0)):
        m.tube([(-l, 0, z), (l, 0, z)], 0.1, IRON, "iron", 9, 1)
        for s in (-1, 1):
            m.tube([(s * l, 0, z), (0, 0, z + 1.5)], 0.03, DARK, "iron", 6, 1)
            m.lathe([(0, 0), (0.2, 0), (0.24, 0.1), (0.24, 0.42), (0.12, 0.5), (0, 0.52)], (s * l * 0.94, 0, z - 0.56), "#d9c9a0", "glass", 14)
    m.lathe([(0.3, 21.6), (0.4, 21.7), (0.4, 22.3), (0.2, 22.5), (0, 22.6)], (0, 0, 0), RED, "dim", 16)
    for s in (-1, 1):
        m.tube([(0, 0, 21), (s * 0.4, 0.3, 14), (s * 0.55, 0.3, 1.2)], 0.018, DARK, "iron", 5, 2)


@make("beacon-lamp")
def beacon_lamp(m):
    """A lens as tall as a person, and the room it turned in."""
    m.lathe([(0, 0), (1.35, 0), (1.35, 0.22), (1.1, 0.3), (0.8, 0.62), (0.75, 0.9), (0, 0.92)], (0, 0, 0), "#54635f", "iron", 34)
    m.ring(1.2, 0.05, (0, 0, 0.32), BRASS, "brass", 40, 7)
    for i in range(9):
        z = 1.15 + i * 0.24
        q = 0.86 - abs(i - 4) * 0.055
        m.lathe([(q - 0.12, z - 0.09), (q, z - 0.1), (q + 0.07, z), (q, z + 0.1), (q - 0.12, z + 0.09)], (0, 0, 0), "#cfe9dd", "ice", 32, angle=15)
    m.lathe([(0, 1.6), (0.16, 1.62), (0.2, 2.1), (0.12, 2.5), (0, 2.52)], (0, 0, 0), "#ffe7b0", "glow", 16)
    for i in range(8):
        a = i / 8 * tau
        m.tube([(cos(a) * 0.98, sin(a) * 0.98, 0.9), (cos(a) * 0.98, sin(a) * 0.98, 3.35)], 0.032, BRASS, "brass", 7, 1)
        m.tube([(cos(a) * 1.55, sin(a) * 1.55, 0), (cos(a) * 1.55, sin(a) * 1.55, 4.0)], 0.05, CREAM, "paint", 7, 1)
    m.ring(1.55, 0.05, (0, 0, 1.0), CREAM, "paint", 40, 7)
    m.lathe([(0, 5.25), (0.18, 5.2), (0.2, 4.95), (0.9, 4.6), (1.75, 4.05), (1.78, 3.92), (1.5, 3.95), (0, 4.3)], (0, 0, 0), TEAL, "paint", 34)
    rusty(m, TEAL, "#6a4630", 3.8, 4.9)
    m.ball(0.16, (0, 0, 5.36), BRASS, "brass", 14)
    m.tube([(0.55, -1.1, 0.5), (0.8, -1.35, 0.9), (0.8, -1.35, 1.15)], 0.03, IRON, "iron", 7, 3)


@make("lifeboat")
def lifeboat(m):
    """Nobody ever untied it. Four and a half metres long, bow towards -y."""
    coarse(1.4)
    n, L = 13, 2.2
    import bmesh

    def hull(off, tint, surface, lo=0.0):
        bm = bmesh.new()
        rows = []
        for i in range(n):
            t = i / (n - 1) * 2 - 1
            w = 0.92 * (1 - abs(t) ** 2.6) ** 0.62 + 0.02
            keel = 0.05 + 0.42 * abs(t) ** 3.2
            rim = 0.78 + 0.26 * t * t
            row = []
            for j in range(11):
                u = j / 10 * 2 - 1
                k = abs(u) ** 1.7
                row.append(bm.verts.new((math.copysign(abs(u) ** 0.72, u) * (w - off), t * (L - off), keel + off + (rim - keel - off) * k + lo)))
            rows.append(row)
        for a, b in zip(rows, rows[1:]):
            for j in range(10):
                bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]) if off else (a[j], b[j], b[j + 1], a[j + 1]))
        return m.add(bm, tint, surface, soft=True)
    hull(0.0, CREAM, "paint")
    paint(m, lambda c: np.where((c[:, 2:3] < 0.42), blend("#8a3a20", "#b8532c", c[:, 2] / 0.4), blend("#a99f86", "#d9d0b6", (c[:, 2] - 0.4) / 0.5)) * grain(c, 2.4, 0.8, 0.4))
    hull(0.045, WOOD, "wood")
    pts = []
    for i in range(n):
        t = i / (n - 1) * 2 - 1
        pts.append((0.92 * (1 - abs(t) ** 2.6) ** 0.62 + 0.02, t * L, 0.79 + 0.26 * t * t))
    for s in (-1, 1):
        m.tube([(s * x, y, z) for x, y, z in pts], 0.045, ORANGE, "paint", 7, 1)
        m.tube([(s * x * 1.03, y, z - 0.16 + 0.07 * sin(i * 3.14)) for i, (x, y, z) in enumerate(pts)], 0.014, ROPE, "cloth", 5, 2)
    for y in (-1.15, -0.25, 0.7, 1.45):
        m.box((1.5 * (1 - (abs(y) / 2.6) ** 2), 0.24, 0.045), (0, y, 0.52), WOOD, "wood", 0.01)
    m.box((0.05, 2.7, 0.09), (0, 0, 0.0), DARKWOOD, "wood", 0.01)
    for s in (-1, 1):
        m.tube([(s * 0.3, -1.5, 0.66), (s * 0.26, 1.4, 0.62)], 0.024, PALE, "wood", 7, 1)
        m.box((0.13, 0.55, 0.02), (s * 0.31, -1.7, 0.66), ORANGE, "paint", 0.006)
        for y in (-1.75, 1.75):
            m.tube([(0, y, 0.9), (s * 0.18, y, 1.35), (0, y, 1.6)], 0.02, IRON, "iron", 6, 2)
    m.ring(0.26, 0.06, (0, 0.24, 0.62), CREAM, "paint", 24, 9)


@make("bigbell", ground=False)
def bigbell(m):
    """Hangs under what it is attached to. Two people inside, standing, would not touch."""
    m.lathe([(0, 0.0), (0.24, 0), (0.24, -0.5), (0.4, -0.62), (0.72, -0.74), (0.9, -1.1), (1.0, -1.9), (1.2, -2.5), (1.56, -2.95), (1.6, -3.06), (1.46, -3.08), (1.1, -2.55), (0.88, -1.9), (0.7, -1.0), (0, -0.92)], (0, 0, 0), "#7f7a4c", "brass", 44)
    paint(m, lambda c: blend("#3f6a5a", "#a08a4e", 0.4 + 0.6 * np.sin(c[:, 2] * 2.2 + np.sin(c[:, 0] * 4))) * grain(c, 1.6, 0.75, 0.6))
    for z, q in ((-1.2, 0.95), (-2.35, 1.16), (-2.55, 1.25)):
        m.ring(q, 0.035, (0, 0, z), BRASS, "brass", 44, 6)
    m.tube([(0, 0, -0.9), (0, 0, -2.6)], 0.07, IRON, "iron", 9, 1)
    m.ball(0.24, (0, 0, -2.8), IRON, "iron", 16)
    m.tube([(0.02, 0, -3.0), (0.03, 0.02, -5.4), (0.05, 0, -7.6)], 0.022, ROPE, "cloth", 6, 3)
    for s in (-1, 1):
        m.tube([(s * 0.9, 0, 0.1), (s * 0.5, 0, -0.1), (s * 0.2, 0, -0.3)], 0.08, IRON, "iron", 9, 3)


@make("buoy", ground=False)
def buoy(m):
    m.lathe([(0, -0.7), (0.5, -0.66), (0.86, -0.2), (0.9, 0.12), (0.7, 0.42), (0.3, 0.52), (0, 0.54)], (0, 0, 0), ORANGE, "paint", 28)
    paint(m, lambda c: np.where((np.abs(c[:, 2:3] - 0.05) < 0.16), blend("#b8ae92", "#e2dac0", c[:, 2]), blend("#7c3418", "#d9702c", (c[:, 2] + 0.7) / 1.0)) * grain(c, 2, 0.8, 0.5))
    for i in range(4):
        a = i / 4 * tau + 0.4
        m.tube([(cos(a) * 0.4, sin(a) * 0.4, 0.46), (cos(a) * 0.14, sin(a) * 0.14, 2.1)], 0.03, IRON, "iron", 7, 1)
    for z, q in ((1.0, 0.31), (1.6, 0.21)):
        m.ring(q, 0.022, (0, 0, z), IRON, "iron", 18, 5)
    m.lathe([(0, 2.05), (0.17, 2.06), (0.17, 2.36), (0.1, 2.46), (0, 2.48)], (0, 0, 0), "#ffce7a", "dim", 14)
    m.lathe([(0.0, 1.35), (0.05, 1.32), (0.08, 1.2), (0.15, 1.06), (0.13, 1.05), (0, 1.2)], (0, 0, 0), BRASS, "brass", 14)
    m.tube([(0, 0, -0.7), (0.05, 0, -2.0), (0, 0.05, -3.6)], 0.035, IRON, "iron", 6, 3)
    for i in range(9):
        a = i * 2.4
        m.ball(0.06, (cos(a) * 0.84, sin(a) * 0.84, -0.12 + 0.05 * sin(i * 3)), "#c9c2ae", "shell", 7, (1, 1, 0.8))


@make("winch")
def winch(m):
    """The plate and the drum. What aims sits on top, in another model."""
    m.lathe([(0, 0), (1.12, 0), (1.12, 0.12), (0.98, 0.2), (0.62, 0.24), (0.5, 0.5), (0.46, 1.18), (0.62, 1.28), (0.62, 1.36), (0, 1.36)], (0, 0, 0), "#54585a", "iron", 32)
    rusty(m, "#5d6264", "#5a3f30", 0, 0.8)
    for i in range(10):
        a = i / 10 * tau
        m.ball(0.055, (cos(a) * 1.0, sin(a) * 1.0, 0.18), BRASS, "brass", 8)
    m.ring(0.55, 0.045, (0, 0, 0.62), ORANGE, "paint", 30, 7)
    m.ring(0.53, 0.045, (0, 0, 0.82), CREAM, "paint", 30, 7)
    m.cyl(0.4, 0.7, (-0.35, 0.95, 0.52), IRON, "iron", 24, 0.02, rot=(0, 90, 0))
    for i in range(9):
        m.ring(0.42 + 0.014 * (i % 2), 0.034, (-0.27 + i * 0.068, 0.95, 0.52), "#8b8f90", "steel", 24, 5, (0, 90, 0))
    for s in (-1, 1):
        m.lathe([(0, 0), (0.56, 0), (0.56, 0.05), (0, 0.05)], (s * 0.42 - 0.025, 0.95, 0.52), "#a3431f", "paint", 26, (0, 90, 0))
        m.box((0.09, 0.62, 0.56), (s * 0.5, 0.95, 0.0), IRON, "iron", 0.03)
    m.tube([(0.46, 0.95, 0.52), (0.72, 0.95, 0.52), (0.72, 0.95, 0.82), (0.98, 0.95, 0.82)], 0.03, STEEL, "steel", 8, 1)
    m.cyl(0.045, 0.2, (0.96, 0.95, 0.82), WOOD, "varnish", 12, rot=(0, 90, 0))


@make("winch-arm", ground=False)
def winch_arm(m):
    """A harpoon as long as the one who fires it. Points towards -y."""
    m.lathe([(0, -0.02), (0.44, 0), (0.44, 0.12), (0.3, 0.18), (0, 0.18)], (0, 0, 0), IRON, "iron", 26)
    for s in (-1, 1):
        m.box((0.09, 0.42, 0.72), (s * 0.33, 0, 0.1), "#a3431f", "paint", 0.03, taper=0.8)
        m.lathe([(0, 0), (0.11, 0), (0.11, 0.05), (0, 0.06)], (s * 0.37, 0, 0.62), BRASS, "brass", 16, (0, s * 90, 0))
    m.tube([(0, 0.85, 0.62), (0, -1.15, 0.62)], 0.17, "#565b5e", "steel", 18, 1)
    for y in (-1.1, -0.5, 0.25, 0.8):
        m.ring(0.18, 0.035, (0, y, 0.62), BRASS if y in (-1.1, 0.8) else ORANGE, "brass" if y in (-1.1, 0.8) else "paint", 22, 6, (90, 0, 0))
    m.tube([(0, -1.0, 0.62), (0, -2.1, 0.62)], 0.05, STEEL, "steel", 9, 1)
    m.lathe([(0, 0), (0.16, 0.05), (0.09, 0.28), (0, 0.62)], (0, -2.05, 0.62), "#c9d0d2", "steel", 4, (90, 0, 0), angle=10)
    for s in (-1, 1):
        m.tube([(0, -2.3, 0.62), (s * 0.2, -1.96, 0.62)], [0.045, 0.012], "#c9d0d2", "steel", 6, 1)
        m.tube([(s * 0.14, 0.85, 0.62), (s * 0.24, 1.2, 0.56), (s * 0.24, 1.36, 0.5)], 0.032, IRON, "iron", 8, 2)
        m.cyl(0.045, 0.24, (s * 0.24, 1.46, 0.46), WOOD, "varnish", 12, rot=(90, 0, 0))
    m.ring(0.1, 0.014, (0, -0.6, 0.94), BRASS, "brass", 18, 5, (90, 0, 0))
    m.box((0.02, 0.02, 0.2), (0, -0.6, 0.76), BRASS, "brass", 0.004)
    m.lathe([(0, 0), (0.14, 0), (0.16, 0.1), (0.16, 0.24), (0.08, 0.3), (0, 0.3)], (0, 0.5, 0.86), "#ffd08a", "dim", 14)


@make("diving-bell")
def diving_bell(m):
    """Air, a bench, a lamp. Its foot is open."""
    for i in range(4):
        a = (i + 0.5) / 4 * tau
        m.tube([(cos(a) * 1.25, sin(a) * 1.25, 0), (cos(a) * 1.22, sin(a) * 1.22, 1.35)], 0.075, IRON, "iron", 9, 1)
        m.box((0.4, 0.4, 0.07), (cos(a) * 1.27, sin(a) * 1.27, 0), IRON, "iron", 0.02)
    m.lathe([(1.28, 1.05), (1.38, 1.05), (1.38, 1.2), (1.3, 1.26), (1.28, 2.1), (1.1, 2.75), (0.7, 3.2), (0.3, 3.36), (0, 3.38)], (0, 0, 0), "#8f8f58", "brass", 40)
    paint(m, lambda c: blend("#4d6b56", "#b08f4c", 0.35 + 0.5 * (c[:, 2] - 1) / 2.4) * grain(c, 1.8, 0.75, 0.6))
    m.lathe([(1.24, 1.08), (1.22, 2.05), (1.0, 2.7), (0.6, 3.1), (0, 3.2)][::-1], (0, 0, 0), "#d9cfb4", "paint", 36)
    for z, q in ((1.14, 1.39), (2.06, 1.3), (2.72, 1.12)):
        m.ring(q, 0.045, (0, 0, z), BRASS, "brass", 40, 7)
        for j in range(20):
            a = j / 20 * tau
            m.ball(0.03, (cos(a) * (q + 0.035), sin(a) * (q + 0.035), z), BRASS, "brass", 6)
    for i in range(4):
        a = i / 4 * tau
        m.lathe([(0, 0), (0.27, 0), (0.29, 0.05), (0.21, 0.09), (0, 0.06)], (cos(a) * 1.27, sin(a) * 1.27, 1.66), BRASS, "brass", 22, (0, 90, math.degrees(a)))
        m.lathe([(0, 0.05), (0.2, 0.06), (0, 0.1)], (cos(a) * 1.27, sin(a) * 1.27, 1.66), "#ffdf9e", "dim", 20, (0, 90, math.degrees(a)))
    m.ring(0.17, 0.045, (0, 0, 3.55), IRON, "iron", 18, 8, (90, 0, 0))
    m.tube([(0, 0, 3.7), (0.05, 0, 4.6), (0, 0, 5.6)], 0.05, IRON, "iron", 7, 3)
    m.tube([(0.6, 0.6, 3.1), (0.9, 0.9, 3.5), (0.8, 1.0, 4.4)], 0.045, DARK, "rubber", 8, 4)
    m.tube([(cos(a) * 1.05, sin(a) * 1.05, 1.15) for a in [i / 20 * pi * 1.4 + 0.4 for i in range(21)]], 0.07, WOOD, "wood", 8, 1, flat=0.4)


@make("boat", ground=False)
def boat(m):
    """What two people can sail: five metres of planks, a mast, a rudder. The water line is at zero; the bow is at -y."""
    import bmesh
    r = rnd(33)
    n, L = 17, 2.5

    def half(t):
        # Fine at the bow, square at the stern.
        return 0.98 * (1 - max(0, -t) ** 2.4) ** 0.72 * (1 - 0.32 * max(0, t) ** 2.2) + 0.015

    def rim(t):
        return 0.52 + 0.3 * max(0, -t) ** 2 + 0.1 * max(0, t) ** 2

    def shape(off):
        bm = bmesh.new()
        rows = []
        for i in range(n):
            t = i / (n - 1) * 2 - 1
            keel = -0.36 + 0.5 * max(0, -t) ** 3 + 0.14 * max(0, t) ** 2
            row = []
            for j in range(13):
                u = j / 12 * 2 - 1
                row.append(bm.verts.new((math.copysign(abs(u) ** 0.7, u) * (half(t) - off), t * (L - off * 0.7), keel + off + (rim(t) - keel - off) * abs(u) ** 1.9)))
            rows.append(row)
        for a, b in zip(rows, rows[1:]):
            for j in range(12):
                bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]) if off else (a[j], b[j], b[j + 1], a[j + 1]))
        for row, flip in ((rows[-1], False),):
            bm.faces.new(row if not off else row[::-1])
        return bm
    m.add(shape(0.0), WOOD, "wood", soft=True)
    paint(m, lambda c: np.where((c[:, 2:3] < 0.08), blend("#6b3a24", "#9a5230", (c[:, 2] + 0.4) / 0.5), np.where((np.abs(c[:, 2:3] - 0.13) < 0.05), blend("#c9bf9f", "#e4dcc2", c[:, 2]), blend("#8a6238", "#b98d57", (c[:, 2] - 0.1) / 0.6))) * grain(c, 3, 0.8, 0.4))
    m.add(shape(0.05), "#b98d57", "wood", soft=True)
    ts = [i / (n - 1) * 2 - 1 for i in range(n)]
    for s in (-1, 1):
        m.tube([(s * half(t), t * L, rim(t) + 0.02) for t in ts], 0.045, DARKWOOD, "wood", 8, 1)
        m.tube([(s * (half(t) - 0.09), t * L, rim(t) - 0.17) for t in ts[2:-1]], 0.022, DARKWOOD, "wood", 6, 1)
        # Ribs.
        for t in ts[3:-1:2]:
            h = half(t) - 0.06
            m.tube([(s * h, t * L, rim(t) - 0.04), (s * h * 0.8, t * L, 0.05), (0, t * L, -0.24)], 0.022, DARKWOOD, "wood", 6, 3)
        for t in (-0.45, 0.25):
            m.lathe([(0.03, 0), (0.05, 0.06), (0.03, 0.12), (0, 0.12)], (s * half(t), t * L, rim(t) + 0.05), BRASS, "brass", 10)
    m.tube([(0, -L - 0.05, 0.92), (0, -L + 0.1, 0.3), (0, -L * 0.8, -0.16)], [0.06, 0.055, 0.05], DARKWOOD, "wood", 8, 4)
    m.box((0.07, 3.6, 0.16), (0, 0.45, -0.52), DARKWOOD, "wood", 0.015)
    for i in range(8):
        m.box((0.92 * half(-0.62 + i * 0.19) + 0.2, 0.4, 0.03), (0, (-0.62 + i * 0.19) * L, -0.02), (WOOD, PALE, "#a67f50")[i % 3], "wood", 0.008, (0, 0, r.uniform(-0.6, 0.6)))
    for y, w in ((-0.75, 1.72), (0.95, 1.8), (1.95, 1.55)):
        m.box((w, 0.3, 0.05), (0, y, 0.33), WOOD, "wood", 0.012)
    m.cushion((0.62, 0.42, 0.09), (0, 1.75, 0.4), LEATHER, "leather")
    m.cushion((0.62, 0.42, 0.09), (0, -0.75, 0.4), LEATHER, "leather")
    # Rudder, a drum lashed on each side, the small things of a crew.
    m.box((0.05, 0.42, 0.75), (0, L + 0.14, -0.42), "#a3431f", "paint", 0.015)
    m.tube([(0, L + 0.06, 0.62), (0, L - 0.55, 0.74), (0, L - 0.95, 0.76)], 0.028, PALE, "wood", 8, 2)
    m.lathe([(0, 0), (0.15, 0), (0.16, 0.05), (0.13, 0.3), (0, 0.31)], (0.55, -1.35, 0.02), TEAL, "paint", 16)
    m.tube([(-0.4 + 0.2 * cos(a), -1.4 + 0.2 * sin(a), 0.05 + a * 0.012) for a in [i * 0.5 for i in range(38)]], 0.022, ROPE, "cloth", 6, 1)
    m.lathe([(0, 0), (0.09, 0), (0.11, 0.06), (0.11, 0.18), (0.05, 0.24), (0, 0.24)], (0, -L + 0.2, 1.0), "#ffd08a", "dim", 12)
    m.tube([(0, -L + 0.2, 0.86), (0, -L + 0.2, 1.02)], 0.02, IRON, "iron", 6, 1)
    # The mast stands forward of the middle; the yard turns with the sail, in another model.
    m.lathe([(0, -0.2), (0.075, -0.2), (0.07, 1.6), (0.045, 3.9), (0, 3.95)], (0, -0.95, 0), PALE, "wood", 14)
    m.ball(0.07, (0, -0.95, 4.0), BRASS, "brass", 12)
    lash(m, (0, -0.95, 0.42), 0.085, 5, thick=0.014)
    for s in (-1, 1):
        m.tube([(0, -0.95, 3.8), (s * 0.95, -0.35, rim(-0.14) + 0.04)], 0.011, ROPE, "cloth", 5, 1)
    m.tube([(0, -0.95, 3.85), (0, -L + 0.02, 0.92)], 0.011, ROPE, "cloth", 5, 1)


BOOM = [("root", None, (0, 0, 0)), ("s1", "root", (0, 0.75, 0.9)), ("s2", "s1", (0, 1.5, 0.9))]


@make("boat-sail", ground=False)
def boat_sail(m):
    """Turns around the mast. Sewn from the banners of three halls."""
    import bmesh
    m.tube([(0, 0.06, 0.95), (0, 2.75, 1.05)], 0.042, PALE, "wood", 9, 1)
    m.ring(0.095, 0.02, (0, 0, 0.98), IRON, "iron", 16, 6)
    N, K = 15, 13

    def at(i, j):
        u, v = i / (N - 1), j / (K - 1)
        return (0.34 * sin(pi * u ** 0.75) * (1 - v * 0.55) * (0.4 + 0.6 * sin(pi * min(1, v + 0.18))), 0.07 + (2.55 * (1 - v) ** 0.92 + 0.05) * u, 1.08 + v * 2.7 + 0.1 * u * (1 - v))
    for k, tint in enumerate(("#cfc4a4", "#c7653a", "#d8cfb4", TEAL)):
        bm = bmesh.new()
        rows = [[bm.verts.new(at(i, j)) for i in range(N)] for j in range(k * 3, k * 3 + 4)]
        for a, b in zip(rows, rows[1:]):
            for i in range(N - 1):
                bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
        o = m.add(bm, tint, "cloth", soft=True)
        s = o.modifiers.new("t", "SOLIDIFY")
        s.thickness = 0.016
        lib.bake(o)
        paint(m, lambda c, tint=tint: blend(tint, tint, c[:, 2]) * (0.86 + 0.14 * np.sin(c[:, 1:2] * 9)) * grain(c, 2.6, 0.85, 0.3))
    for j in (3, 6, 9):
        z = 1.08 + j / (K - 1) * 2.7
        w = 2.55 * (1 - j / (K - 1)) ** 0.92 + 0.05
        for q in range(int(w / 0.12)):
            m.box((0.03, 0.04, 0.012), (0.34 * sin(pi * (q * 0.12 / w) ** 0.75) * (1 - j / (K - 1) * 0.55) * 0.95, 0.1 + q * 0.12, z), DARKWOOD, "cloth", 0.002)
    m.tube([(0, 2.7, 1.04), (0.1, 2.72, 0.75), (0, 2.6, 0.5)], 0.011, ROPE, "cloth", 5, 3)


# --- The cold ----------------------------------------------------------------------------------------
@make("brazier")
def brazier(m):
    """Fire on three legs, older than the hall."""
    for i in range(3):
        a = i / 3 * tau + 0.3
        m.tube([(cos(a) * 0.62, sin(a) * 0.62, 0), (cos(a) * 0.36, sin(a) * 0.36, 0.45), (cos(a) * 0.5, sin(a) * 0.5, 0.98)], 0.045, IRON, "iron", 8, 3)
        m.box((0.18, 0.14, 0.04), (cos(a) * 0.64, sin(a) * 0.64, 0), IRON, "iron", 0.012, (0, 0, math.degrees(a)))
    m.ring(0.38, 0.03, (0, 0, 0.42), IRON, "iron", 26, 6)
    m.lathe([(0, 0.62), (0.28, 0.64), (0.52, 0.8), (0.62, 1.04), (0.66, 1.06), (0.66, 1.12), (0.58, 1.12), (0.48, 0.88), (0, 0.78)], (0, 0, 0), "#5a4a42", "iron", 32)
    rusty(m, "#6a625c", "#4d3529", 0.6, 1.1)
    for i in range(9):
        a = i / 9 * tau
        m.box((0.07, 0.03, 0.12), (cos(a) * 0.6, sin(a) * 0.6, 0.9), DARK, "black", 0.006, (0, 0, math.degrees(a) + 90))
    r = rnd(5)
    for i in range(9):
        a, d = r.uniform(0, tau), r.uniform(0.05, 0.34)
        m.blob([("ball", (cos(a) * d, sin(a) * d, 0.98 + r.uniform(0, 0.08)), r.uniform(0.09, 0.14), (1.2, 1, 0.8))], "#241d1a", "stone", 0.045, 2, 70, 0.1, 6)
    for i in range(5):
        a = i * 1.35
        log(m, (cos(a) * 0.42, sin(a) * 0.42, 1.02), (-cos(a) * 0.3, -sin(a) * 0.3, 1.16 + i * 0.02), 0.045)


@make("icicles", ground=False)
def icicles(m):
    """A fringe three metres long, under an edge."""
    r = rnd(12)
    m.blob([("limb", (-1.5, 0, -0.02), (1.5, 0, -0.02), 0.1, 0.1)] + [("ball", (r.uniform(-1.4, 1.4), 0, -0.05), r.uniform(0.09, 0.16), (1.6, 1, 0.8)) for _ in range(8)], ICE, "ice", 0.05, 3, 420)
    for i in range(23):
        x = -1.45 + i * 0.132 + r.uniform(-0.03, 0.03)
        h = r.uniform(0.25, 0.7) * (1.6 if i % 5 == 2 else 1)
        m.lathe([(0, 0.05), (0.07, 0.02), (0.05, -h * 0.3), (0.022, -h * 0.75), (0, -h)], (x, r.uniform(-0.04, 0.04), -0.06), ICE if i % 3 else "#e2f1f7", "ice", 7, (r.uniform(-3, 3), r.uniform(-3, 3), 0))


@make("icespire", ground=False)
def icespire(m):
    """What the lake pushed up. Six metres."""
    coarse(3)
    r = rnd(8)
    shard(m, (0, 0, 0), 6.2, 1.25, DEEPICE, (6, -4), 6, yaw=10)
    paint(m, lambda c: blend("#3f7391", "#d3ecf5", (c[:, 2] + 0.2) / 6.0) * grain(c, 0.7, 0.8, 0.4))
    for i in range(8):
        a = i / 8 * tau + r.uniform(-0.3, 0.3)
        d, h = r.uniform(0.7, 1.7), r.uniform(1.2, 3.8)
        shard(m, (cos(a) * d, sin(a) * d, -0.2), h, 0.24 + h * 0.13, ("#8fc0d6", ICE, "#74a9c4")[i % 3], (-sin(a) * r.uniform(8, 26), cos(a) * r.uniform(8, 26)), 5 + i % 2, yaw=r.uniform(0, 60))
    frost(m, (0, 0, 0.1), (4.2, 4.2), 22, r)


@make("rack")
def rack(m):
    """Four metres of cabinets, two rows of them. Behind each door, a small light."""
    coarse(1.6)
    r = rnd(21)
    m.box((4.3, 1.2, 0.16), (0, 0, 0), "#39434b", "iron", 0.02)
    m.box((4.3, 1.2, 0.14), (0, 0, 4.12), "#39434b", "iron", 0.02)
    for i in range(6):
        x = -1.78 + i * 0.71
        for s in (-1, 1):
            for z in (0.18, 2.16):
                m.box((0.64, 0.5, 1.9), (x, s * 0.31, z), CREAM if (i + s) % 3 else "#c3c9c4", "paint", 0.03)
                m.box((0.46, 0.03, 0.52), (x, s * 0.57, z + 1.14), "#16222a", "varnish", 0.02)
                # Frost on the glass, and what is lit behind.
                m.box((0.4, 0.012, 0.44), (x, s * 0.588, z + 1.18), ("#9fdcf0", "#7cc3dd", "#bfeaf5")[(i * 2 + int(z)) % 3], "dim", 0.02)
                m.box((0.5, 0.02, 0.1), (x, s * 0.572, z + 0.86), "#b9c0bb", "paper", 0.004)
                m.ball(0.026, (x + 0.21, s * 0.58, z + 0.76), "#8ef0b4" if r.random() < 0.9 else AMBER, "glow", 7)
                m.tube([(x + 0.24, s * 0.58, z + 0.3), (x + 0.24, s * 0.63, z + 0.34), (x + 0.24, s * 0.63, z + 0.6), (x + 0.24, s * 0.58, z + 0.64)], 0.014, STEEL, "steel", 6, 2)
    for x in (-2.14, 2.14):
        for y in (-0.52, 0.52):
            m.box((0.08, 0.08, 4.1), (x, y, 0.06), "#2f373d", "iron", 0.012)
    for i, y in enumerate((-0.3, 0, 0.3)):
        m.tube([(-2.1, y, 4.32), (0, y, 4.36 + 0.03 * i), (2.1, y, 4.32)], 0.055, (TEAL, STEEL, "#8d5a3a")[i], "paint" if i != 1 else "steel", 8, 3)
    frost(m, (0, 0, 4.28), (4.2, 1.1), 26, r)
    frost(m, (0, 0, 0.12), (4.4, 1.7), 20, r)
    for i in range(12):
        s = 1 if i % 2 else -1
        h = r.uniform(0.15, 0.45)
        m.lathe([(0.03, 0), (0.02, -h * 0.5), (0, -h)], (r.uniform(-2, 2), s * 0.58, 4.14), ICE, "ice", 6)


@make("compressor")
def compressor(m):
    """What keeps the hall cold. Seven metres wide, and it has not stopped."""
    coarse(4)
    r = rnd(31)
    m.box((7.2, 10.6, 0.5), (0, 0, 0), "#40484d", "iron", 0.06)
    for s in (-1, 1):
        m.lathe([(0, -4.6), (0.9, -4.55), (1.5, -4.1), (1.62, -3.6), (1.62, 3.4), (1.5, 3.9), (0.9, 4.35), (0, 4.4)], (s * 1.75, 0, 2.2), TEAL if s > 0 else CREAM, "paint", 34, (90, 0, 0))
        rusty(m, "#4b8a86" if s > 0 else "#d2caae", "#5a4636", 0.6, 2.6, 0.9)
        for y in (-3.3, -1.1, 1.1, 3.3):
            m.ring(1.66, 0.09, (s * 1.75, y, 2.2), IRON, "iron", 36, 7, (90, 0, 0))
        for y in (-2.6, 2.6):
            m.box((2.8, 0.7, 1.0), (s * 1.75, y, 0.4), "#343b40", "iron", 0.06, taper=0.8)
        for j in range(5):
            m.box((1.3, 0.05, 0.12), (s * 1.75, -4.5, 1.5 + j * 0.3), DARK, "iron", 0.01, (0, 0, 0))
    # The big wheel in front stays in its cage; pipes that sweat ice.
    m.lathe([(0, 0), (1.9, 0), (1.9, 0.5), (1.7, 0.56), (1.6, 0.2), (0, 0.2)], (0, 5.35, 3.0), "#2f373d", "iron", 40, (90, 0, 0))
    for i in range(12):
        a = i / 12 * tau
        m.box((0.07, 0.05, 1.68), (cos(a) * 0.86, 4.82, 3.0 + sin(a) * 0.86 - 0.84), IRON, "iron", 0.012, (0, 90 - math.degrees(a), 0))
    for i in range(4):
        m.ring(0.45 + i * 0.4, 0.028, (0, 4.8, 3.0), IRON, "iron", 34, 5, (90, 0, 0))
    for i, x in enumerate((-2.9, -1.0, 1.0, 2.9)):
        m.tube([(x, -3.6, 3.7), (x, -3.6, 5.0), (x * 0.8, -1.6, 5.6), (x * 0.4, 0.4, 5.7), (x * 0.3, 0.6, 6.4)], 0.2, ("#8d5a3a", STEEL, STEEL, "#8d5a3a")[i], "steel", 12, 4)
        m.blob([("ball", (x, -3.6, 4.6 + j * 0.24), 0.3, (1, 1, 0.8)) for j in range(3)], "#e6f2f8", "ice", 0.11, 3, 220, 0.1, 4)
    m.box((3.2, 2.4, 1.0), (0, -0.4, 4.2), "#5d666b", "iron", 0.08)
    m.box((1.4, 0.06, 0.6), (0, -1.64, 4.4), "#d8cfb4", "paint", 0.02)
    for i in range(3):
        m.lathe([(0, 0), (0.17, 0), (0.19, 0.05), (0.14, 0.07), (0, 0.06)], (-0.42 + i * 0.42, -1.68, 4.7), BRASS, "brass", 18, (90, 0, 0))
    frost(m, (0, 0, 5.2), (3.2, 2.4), 24, r)
    for s in (-1, 1):
        frost(m, (s * 1.75, 0, 3.82), (1.5, 7.6), 26, r)
    frost(m, (0, 0, 0.5), (7.4, 10.8), 34, r)


@make("compfan", ground=False)
def compfan(m):
    """The part that blows, on the roof of the machine."""
    m.lathe([(1.0, 0), (1.12, 0), (1.12, 0.6), (1.2, 0.66), (1.2, 0.74), (1.0, 0.74), (0.96, 0.1)], (0, 0, 0), ORANGE, "paint", 34)
    rusty(m, ORANGE, "#6a3b22", 0, 0.7)
    for i in range(6):
        a = i / 6 * 360
        m.box((0.86, 0.3, 0.035), (cos(math.radians(a)) * 0.5, sin(math.radians(a)) * 0.5, 0.36), STEEL, "steel", 0.01, (26, 0, a))
    m.ball(0.2, (0, 0, 0.4), IRON, "iron", 14)
    for i in range(3):
        m.ring(0.35 + i * 0.3, 0.018, (0, 0, 0.74), IRON, "iron", 28, 5)
    for i in range(4):
        a = i / 4 * tau
        m.tube([(0, 0, 0.74), (cos(a) * 1.05, sin(a) * 1.05, 0.74)], 0.02, IRON, "iron", 6, 1)


def day(name, seed, what):
    @make(name)
    def f(m):
        """A block of ice as wide as a room, and one afternoon inside."""
        coarse(1.6)
        r = rnd(seed)
        m.box((4.5, 1.4, 0.12), (0, 0, 0), "#39434b", "iron", 0.02)
        what(m, r)
        # The block is only drawn at its edges: what matters is what it holds.
        for x in (-2.14, 2.14):
            for y in (-0.62, 0.62):
                m.blob([("limb", (x, y, 0.1), (x + r.uniform(-0.03, 0.03), y, 2.95), 0.12, 0.09)], ICE, "ice", 0.06, 3, 200, 0.05, 4)
        for y in (-0.62, 0.62):
            m.blob([("limb", (-2.14, y, 2.98), (2.14, y, 2.98), 0.1, 0.1)] + [("ball", (r.uniform(-2, 2), y, 2.96), 0.15, (1.6, 1, 0.8)) for _ in range(5)], ICE, "ice", 0.06, 3, 420, 0.05, 4)
            m.blob([("limb", (-2.14, y, 0.16), (2.14, y, 0.16), 0.13, 0.13)] + [("ball", (r.uniform(-2, 2), y, 0.18), r.uniform(0.15, 0.24), (1.6, 1, 0.8)) for _ in range(7)], "#dbeef6", "ice", 0.06, 3, 460, 0.05, 4)
        for x in (-2.14, 2.14):
            m.blob([("limb", (x, -0.62, 2.98), (x, 0.62, 2.98), 0.1, 0.1)], ICE, "ice", 0.06, 3, 160)
        frost(m, (0, 0, 3.02), (4.3, 1.2), 24, r)
        m.box((0.5, 0.03, 0.2), (0, -0.74, 0.3), CREAM, "paper", 0.006, (-8, 0, 0))
        for i in range(9):
            s = 1 if i % 2 else -1
            h = r.uniform(0.15, 0.5)
            m.lathe([(0.035, 0), (0.022, -h * 0.5), (0, -h)], (r.uniform(-1.9, 1.9), s * 0.62, 2.92), ICE, "ice", 6)
    return f


def table(m, r):
    """A meal, set for two."""
    m.box((1.5, 0.75, 0.05), (0, 0, 0.78), WOOD, "varnish", 0.012)
    m.tube([(0, 0, 0.1), (0, 0, 0.8)], 0.05, DARKWOOD, "wood", 10, 1)
    m.lathe([(0, 0), (0.36, 0), (0.3, 0.05), (0, 0.06)], (0, 0, 0.12), DARKWOOD, "wood", 18)
    for s in (-1, 1):
        m.lathe([(0, 0), (0.12, 0.0), (0.15, 0.03), (0.1, 0.02), (0, 0.015)], (s * 0.45, 0, 0.83), CREAM, "ceramic", 20)
        m.lathe([(0, 0), (0.03, 0), (0.035, 0.1), (0.03, 0.1), (0, 0.02)], (s * 0.3, 0.2, 0.83), "#bfe0ee", "glass", 12)
        m.box((0.42, 0.42, 0.04), (s * 1.15, 0, 0.5), TEAL, "paint", 0.02)
        m.box((0.04, 0.42, 0.5), (s * 1.35, 0, 0.54), TEAL, "paint", 0.02, (0, s * 6, 0))
        for y in (-0.17, 0.17):
            m.tube([(s * 1.0, y, 0.1), (s * 1.0, y, 0.5)], 0.02, IRON, "iron", 6, 1)
            m.tube([(s * 1.32, y, 0.1), (s * 1.32, y, 0.55)], 0.02, IRON, "iron", 6, 1)
    m.lathe([(0, 0), (0.05, 0), (0.06, 0.08), (0.03, 0.16), (0.035, 0.2), (0, 0.2)], (0, 0.05, 0.83), TEAL, "ceramic", 14)
    m.tube([(0, 0.05, 1.0), (0.02, 0.04, 1.2), (0.07, 0.03, 1.32)], 0.007, "#6f8f3c", "plant", 5, 3)
    for i in range(5):
        a = i / 5 * tau
        m.ball(0.035, (0.07 + cos(a) * 0.045, 0.03, 1.33 + sin(a) * 0.045), "#fbf7ee", "paper", 8, (1, 0.4, 1))
    m.tube([(0, 0, 2.9), (0, 0, 2.1)], 0.01, DARK, "rubber", 5, 1)
    m.lathe([(0.03, 0.2), (0.24, 0.0), (0.22, 0.0), (0, 0.17)], (0, 0, 1.92), ORANGE, "paint", 22)
    m.ball(0.06, (0, 0, 1.96), "#ffe7b0", "glow", 10)


def bicycle(m, r):
    """Someone was about to come back for it."""
    for x in (-0.72, 0.72):
        m.ring(0.42, 0.028, (x, 0, 0.56), DARK, "rubber", 34, 7, (90, 0, 0))
        m.ring(0.38, 0.012, (x, 0, 0.56), STEEL, "steel", 34, 5, (90, 0, 0))
        for i in range(9):
            a = i / 9 * tau
            m.tube([(x, 0, 0.56), (x + cos(a) * 0.38, 0, 0.56 + sin(a) * 0.38)], 0.004, STEEL, "steel", 4, 1)
    q = [(-0.72, 0, 0.56), (-0.12, 0, 0.5), (-0.3, 0, 1.06), (0.5, 0, 1.1), (0.72, 0, 0.56)]
    for a, b in ((0, 1), (0, 2), (1, 2), (2, 3), (1, 3), (3, 4)):
        m.tube([q[a], q[b]], 0.022, ORANGE, "paint", 8, 1)
    m.tube([(0.5, 0, 1.1), (0.46, 0, 1.28), (0.5, -0.26, 1.3), (0.4, -0.3, 1.28)], 0.014, STEEL, "steel", 7, 2)
    m.tube([(0.46, 0, 1.28), (0.5, 0.26, 1.3), (0.4, 0.3, 1.28)], 0.014, STEEL, "steel", 7, 2)
    m.tube([(-0.3, 0, 1.06), (-0.33, 0, 1.2)], 0.014, STEEL, "steel", 7, 1)
    m.cushion((0.3, 0.15, 0.06), (-0.34, 0, 1.2), LEATHER, "leather")
    m.lathe([(0.0, 0), (0.12, 0), (0.17, 0.24), (0.15, 0.24), (0, 0.02)], (0.76, 0, 1.02), PALE, "wood", 16)
    for i in range(6):
        a = i / 6 * tau
        m.ball(0.05, (0.76 + cos(a) * 0.08, sin(a) * 0.08, 1.27), "#fbf7ee" if i % 2 else "#8a9a44", "paper", 8)
    m.tube([(-1.8, 0.35, 0.1), (-1.8, 0.35, 2.4)], 0.04, IRON, "iron", 8, 1)
    m.lathe([(0, 0), (0.24, 0), (0.24, 0.04), (0, 0.04)], (-1.8, 0.33, 2.15), TEAL, "paint", 26, (90, 0, 0))
    m.lathe([(0, 0), (0.09, 0), (0.09, 0.03), (0, 0.03)], (-1.8, 0.28, 2.15), CREAM, "paper", 20, (90, 0, 0))


def swing(m, r):
    """One of the two is higher than the other: it was moving."""
    for s in (-1, 1):
        m.tube([(s * 1.3, -0.35, 0.1), (s * 1.12, 0, 2.6), (s * 1.3, 0.35, 0.1)], 0.045, RED, "paint", 9, 1)
    m.tube([(-1.12, 0, 2.6), (1.12, 0, 2.6)], 0.05, CREAM, "paint", 9, 1)
    for x, a in ((-0.5, 0.0), (0.5, 0.34)):
        y = -sin(a) * 1.75
        z = 2.6 - cos(a) * 1.85
        for s in (-1, 1):
            m.tube([(x + s * 0.2, 0, 2.6), (x + s * 0.2, y, z)], 0.012, STEEL, "steel", 5, 1)
        m.box((0.46, 0.22, 0.035), (x, y, z), WOOD, "varnish", 0.01, (math.degrees(a), 0, 0))
    m.ball(0.16, (1.75, 0.1, 0.27), TEAL, "paint", 18)
    m.ring(0.161, 0.012, (1.75, 0.1, 0.27), CREAM, "paint", 24, 5, (30, 20, 0))
    m.lathe([(0, 0), (0.08, 0), (0.1, 0.16), (0.09, 0.16), (0, 0.02)], (-1.75, -0.1, 0.12), AMBER, "paint", 14)
    m.box((0.02, 0.02, 0.22), (-1.62, -0.05, 0.13), RED, "paint", 0.005, (0, 20, 0))


day("day-0", 91, table)
day("day-1", 92, bicycle)
day("day-2", 93, swing)


@make("icetree", ground=False)
def icetree(m):
    """An apple tree that was in flower when it stopped."""
    coarse(1.5)
    r = rnd(44)

    def grow(p, d, l, q, n):
        e = p + d * l
        mid = p.lerp(e, 0.5) + Vector((r.uniform(-1, 1), r.uniform(-1, 1), 0)) * l * 0.08
        m.tube([p, mid, e], [q, q * 0.85, q * 0.66], "#7d8d95" if n < 2 else "#a9c3ce", "bark" if n < 2 else "ice", 8 if n < 2 else 5, 2)
        if n >= 4:
            for _ in range(3):
                c = e + Vector((r.uniform(-0.2, 0.2), r.uniform(-0.2, 0.2), r.uniform(-0.12, 0.16)))
                m.ball(r.uniform(0.05, 0.085), c, "#f6f4ee" if r.random() < 0.85 else "#e8cfd6", "paper", 6, (1, 1, 0.75))
            if r.random() < 0.6:
                h = r.uniform(0.12, 0.34)
                m.lathe([(0.02, 0), (0.012, -h * 0.5), (0, -h)], e, ICE, "ice", 5)
            return
        k = 3 if n in (0, 2) else 2
        for i in range(k):
            a = i / k * tau + r.uniform(-0.5, 0.5)
            side = Vector((cos(a), sin(a), 0))
            v = (d * r.uniform(0.7, 1.0) + side * r.uniform(0.55, 0.9) + Vector((0, 0, 0.22))).normalized()
            grow(e, v, l * r.uniform(0.62, 0.82), q * 0.62, n + 1)
    grow(Vector((0, 0, -0.1)), Vector((0.06, 0, 1)).normalized(), 1.25, 0.17, 0)
    frost(m, (0, 0, 0.0), (1.5, 1.5), 12, r)
    m.box((0.18, 0.012, 0.12), (0.18, -0.16, 0.9), CREAM, "paper", 0.003, (0, 8, 0))


@make("lastdoor")
def lastdoor(m):
    """Twenty-four metres wide, twenty-six tall, and no handle."""
    coarse(9)
    m.box((23.6, 1.6, 26.4), (0, 0, 0), "#59646b", "concrete", 0.2)
    paint(m, lambda c: blend("#434c52", "#8e9aa0", c[:, 2] / 26) * grain(c, 0.25, 0.75, 0.5))
    m.box((0.18, 0.4, 26.2), (0, -0.72, 0.1), "#15191c", "black", 0.02)
    for s in (-1, 1):
        for i in range(4):
            m.box((9.6, 0.5, 5.4), (s * 5.7, -0.72, 0.7 + i * 6.4), "#6e7a80", "metal" if False else "steel", 0.22)
            m.box((8.2, 0.3, 4.0), (s * 5.7, -0.98, 1.4 + i * 6.4), "#535e64", "iron", 0.18)
            for x in (-1, 1):
                for z in (0.5, 4.9):
                    m.lathe([(0, 0), (0.24, 0), (0.24, 0.12), (0.14, 0.2), (0, 0.2)], (s * 5.7 + x * 4.4, -0.95, 0.7 + i * 6.4 + z), "#8b8066", "brass", 14, (90, 0, 0))
        for i in range(3):
            m.cyl(0.7, 2.6, (s * 11.9, -0.4, 3 + i * 8.4), IRON, "iron", 22, 0.08)
    # A place to knock, at the height of a hand. Worn by hands.
    m.lathe([(0, 0), (1.05, 0), (1.05, 0.1), (0.94, 0.16), (0.3, 0.1), (0, 0.06)], (0, -0.95, 1.6), "#a08a4e", "brass", 40, (90, 0, 0))
    # Two hands wide apart, drawn once, very high.
    for s in (-1, 1):
        m.ring(1.5, 0.11, (s * 2.3, -1.2, 17.2), "#cfd8da", "steel", 40, 7, (90, 0, 0))
    m.box((1.4, 0.16, 0.24), (0, -1.2, 17.08), "#cfd8da", "steel", 0.03)
    r = rnd(2)
    for i in range(26):
        h = r.uniform(0.5, 1.8)
        m.lathe([(0.16, 0), (0.1, -h * 0.5), (0, -h)], (r.uniform(-11, 11), -1.0, 26.1 if i % 2 else 13.7 + 0.2 * (i % 3)), ICE, "ice", 6)
    frost(m, (0, -1.6, 0.05), (23, 2.6), 40, r)


@make("knocker", ground=False)
def knocker(m):
    """A ring, polished on one side only. Swings from its top."""
    m.lathe([(0, 0), (0.2, 0), (0.22, 0.08), (0.12, 0.16), (0, 0.17)], (0, 0, 1.92), BRASS, "brass", 22, (90, 0, 0))
    m.ring(0.32, 0.045, (0, -0.14, 1.58), "#c9a35c", "brass", 34, 9, (84, 0, 0))
    m.ball(0.085, (0, -0.18, 1.26), "#e2c583", "brass", 16)
    m.lathe([(0, 0), (0.13, 0), (0.13, 0.05), (0, 0.06)], (0, 0.02, 1.26), "#7c6a42", "brass", 18, (90, 0, 0))


@make("hulk")
def hulk(m):
    """A ferry that the sea put down on its side. Eighteen metres."""
    import bmesh
    coarse(5)
    r = rnd(63)
    n, L = 17, 9.0
    bm = bmesh.new()
    rows = []
    for i in range(n):
        t = i / (n - 1) * 2 - 1
        w = 3.1 * (1 - max(0, -t) ** 2.8) ** 0.7 * (1 - 0.25 * max(0, t) ** 3) + 0.05
        top = 3.3 + 0.9 * max(0, -t) ** 2
        rows.append([bm.verts.new((math.copysign(abs(u) ** 0.55, u) * w, t * L, 0.1 + 0.9 * max(0, -t) ** 3 + (top - 0.1) * abs(u) ** 2.4)) for u in [j / 14 * 2 - 1 for j in range(15)]])
    for i, (a, b) in enumerate(zip(rows, rows[1:])):
        for j in range(14):
            if (i in (9, 10) and j in (11, 12)) or (i == 4 and j == 2):
                continue
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.faces.new(rows[-1])
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=lib.Matrix.Rotation(math.radians(17), 3, "Y"))
    o = m.add(bm, "#7a5a44", "iron", soft=True)
    s_ = o.modifiers.new("t", "SOLIDIFY")
    s_.thickness = 0.14
    lib.bake(o)
    paint(m, lambda c: np.where((c[:, 2:3] < 1.5), blend("#4d3a30", "#7d4c32", c[:, 2] / 1.5), blend("#8a5c40", "#b9b298", (c[:, 2] - 1.5) / 2.4)) * grain(c, 0.7, 0.55, 0.9))
    for i in range(7):
        y = -6 + i * 2.1
        m.tube([(-2.6, y, 0.9), (-0.4, y, 0.5), (2.2, y, 1.5), (3.2, y, 3.9)], 0.1, "#4b3a30", "iron", 7, 3)
    m.box((3.4, 5.2, 2.3), (0.7, 3.0, 2.5), "#b9b298", "paint", 0.1, (0, 17, 0))
    for i in range(3):
        m.box((0.1, 0.9, 0.8), (-0.95, 1.6 + i * 1.5, 3.2), "#1a2326", "varnish", 0.03, (0, 17, 0))
    m.lathe([(0.7, 0), (0.62, 2.2), (0.75, 2.25), (0.75, 2.4), (0.55, 2.4), (0.5, 0.2), (0, 0.2)], (1.3, 4.2, 4.5), "#a3431f", "paint", 20, (0, 24, 0))
    for i in range(24):
        a = r.uniform(0, tau)
        m.ball(r.uniform(0.12, 0.3), (cos(a) * r.uniform(2.4, 3.2), r.uniform(-7.5, 7.5), r.uniform(0.1, 1.1)), ("#c9c2ae", "#8a7f6a", "#6f8a6a")[i % 3], "shell", 8, (1, 1, 0.8))


@make("tent")
def tent(m):
    """A camp that was struck in a hurry, or not at all."""
    import bmesh
    bm = bmesh.new()
    N, K = 13, 9
    rows = []
    for j in range(K):
        v = j / (K - 1)
        rows.append([bm.verts.new((math.copysign(1, u) * abs(u) ** 0.9 * 1.45 * (1 + 0.05 * sin(v * 9)), (v - 0.5) * 3.1, 1.75 * (1 - abs(u) ** 1.25) + 0.02 - 0.12 * sin(pi * v) * (1 - abs(u)))) for u in [i / (N - 1) * 2 - 1 for i in range(N)]])
    for a, b in zip(rows, rows[1:]):
        for i in range(N - 1):
            bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    o = m.add(bm, ORANGE, "cloth", soft=True)
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness = 0.025
    lib.bake(o)
    paint(m, lambda c: np.where((np.abs(c[:, 1:2]) < 0.5), blend("#a89c80", "#d8cfb4", c[:, 2] / 1.7), blend("#8a3f1c", "#d9702c", c[:, 2] / 1.7)) * grain(c, 2.2, 0.8, 0.4))
    m.tube([(0, -1.62, 1.8), (0, 1.62, 1.8)], 0.028, IRON, "iron", 7, 1)
    for y in (-1.56, 1.56):
        for s_ in (-1, 1):
            m.tube([(0, y, 1.82), (s_ * 0.62, y * 1.02, 0)], 0.026, IRON, "iron", 7, 1)
        m.tube([(0, y, 1.8), (0, y * 1.75, 0.04)], 0.01, ROPE, "cloth", 5, 1)
    m.cushion((0.62, 1.9, 0.12), (-0.5, 0, 0.02), TEAL, "cloth")
    m.cushion((0.62, 1.9, 0.12), (0.5, 0.05, 0.02), "#7f4a3a", "cloth")
    r = rnd(4)
    for s_ in (-1, 1):
        for i in range(7):
            m.ball(r.uniform(0.16, 0.3), (s_ * 1.45 + r.uniform(-0.1, 0.14), -1.4 + i * 0.47, 0), SNOW, "paper", 9, (1.3, 1.4, 0.55))


def floe(name, seed):
    @make(name, ground=False)
    def f(m):
        """A piece of the lake. One metre; the size comes later."""
        import bmesh
        r = rnd(seed)
        n = 7 + seed % 3
        pts = [(cos(i / n * tau + r.uniform(-0.2, 0.2)) * r.uniform(0.75, 1.1), sin(i / n * tau + r.uniform(-0.2, 0.2)) * r.uniform(0.75, 1.1)) for i in range(n)]
        bm = bmesh.new()
        top, bot = [bm.verts.new((x, y, 0.1)) for x, y in pts], [bm.verts.new((x * 0.9, y * 0.9, -0.16)) for x, y in pts]
        bm.faces.new(top)
        bm.faces.new(bot[::-1])
        for i in range(n):
            k = (i + 1) % n
            bm.faces.new((bot[i], bot[k], top[k], top[i]))
        m.add(bm, "#d9ecf5", "ice", angle=20)
        paint(m, lambda c: np.where((c[:, 2:3] > 0.05), blend("#cfe3ec", "#f3f9fc", 0.5 + 0.5 * np.sin(c[:, 0] * 4)), blend("#4f86a4", "#8fc0d6", (c[:, 2] + 0.16) / 0.26)))
    return f


for _i in range(3):
    floe(f"floe-{_i + 1}", 11 + _i)
