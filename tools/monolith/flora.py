"""Trees and plants, written straight into arrays: trunks are tubes, leaves are cards from the atlas."""
import math
import numpy as np
from kit import lib, srgb

tau, pi = math.tau, math.pi
OAK, NEEDLE, VINE, BUSH, BERRY, FLAX, REED, MANGROVE, FROND, TUFT, MOON, IVY, DEAD, ELDER, GLOW, PETAL = range(16)
PLANTS = {}


def plant(*names):
    def deco(f):
        for n in names:
            PLANTS[n] = f
        return f
    return deco


unit = lambda v: v / max(1e-9, np.linalg.norm(v))
UP = np.array([0.0, 1, 0])


class Grower:
    """Works in the space of the game: y is up."""

    def __init__(self, seed, far=False):
        self.r = np.random.default_rng(seed)
        self.far = far
        self.rows, self.heart, self.crown = [], None, 1.0

    def u(self, a=0.0, b=1.0):
        return a + (b - a) * self.r.random()

    def tri(self, p, n, uv, tint, fx):
        for i in range(3):
            self.rows.append((*p[i], *n[i], *uv[i], *tint[i], *fx))

    def tube(self, pts, rad, sides, tint, fx=(0.9, 0, 0, 1 / 8), v0=0.0, moss=0.0, ridges=0.0):
        """Bark: u goes round in metres, v along. Darker near the ground and inside the crown."""
        pts = [np.array(p, float) for p in pts]
        rings, side, length = [], None, v0
        for i, p in enumerate(pts):
            d = unit(pts[min(i + 1, len(pts) - 1)] - pts[max(0, i - 1)])
            if side is None:
                side = unit(np.cross(d, UP if abs(d[1]) < 0.9 else np.array([1.0, 0, 0])))
            side = unit(side - d * side.dot(d))
            up = np.cross(d, side)
            if i:
                length += np.linalg.norm(p - pts[i - 1])
            ring = []
            for k in range(sides + 1):
                a = k / sides * tau
                n = side * math.cos(a) + up * math.sin(a)
                rr = rad[i] * (1 + ridges * math.sin(a * 5 + i * 0.4) * (1 - i / len(pts)))
                ring.append((p + n * rr, n, (a / tau * max(0.6, round(rad[0] * tau / 0.9)) * 0.9, length)))
            rings.append(ring)
        base = srgb(tint)
        for i, (a, b) in enumerate(zip(rings, rings[1:])):
            for k in range(sides):
                q = [a[k], a[k + 1], b[k + 1], b[k]]
                for t in ((0, 2, 1), (0, 3, 2)):
                    pp, nn, uu, cc = [], [], [], []
                    for j in t:
                        p, n, uv = q[j]
                        shade = 0.55 + 0.45 * min(1, max(0, p[1]) / 1.2)
                        c = base * shade * (0.85 + 0.3 * abs(math.sin(uv[1] * 3 + k)))
                        g = max(0, n[1] * 0.7 + 0.3) * moss
                        pp.append(p), nn.append(n), uu.append(uv), cc.append(c * (1 - g) + srgb("#5c7030") * shade * g)
                    self.tri(pp, nn, uu, cc, fx)

    def card(self, at, out, size, cell, tint=(1, 1, 1), fold=0.25, up=None, wide=1.0, soft=0.75, glow=0.0):
        """A leafy twig: starts at `at`, grows along `out`. Two halves folded like a book."""
        at, out = np.array(at, float), unit(np.array(out, float))
        up = unit(np.array(up, float)) if up is not None else unit(UP + 0.6 * self.r.normal(size=3))
        side = np.cross(out, up)
        if np.linalg.norm(side) < 0.1:
            side = np.cross(out, np.array([1.0, 0, 0.3]))
        side = unit(side)
        face = np.cross(side, out)
        cx, cy = (cell % 4) / 4, (cell // 4) / 4
        m = 0.004
        # Rows along the twig: bottom, middle (sagging), top.
        w = size * 0.5 * wide
        pts, uvs = [], []
        for t in (0.0, 1.0):
            for s in (-1, 0, 1):
                p = at + out * size * t + side * w * s - face * abs(s) * w * fold - UP * size * 0.1 * t * t * (0 if self.far else 1)
                pts.append(p)
                uvs.append((cx + m + (s + 1) / 2 * (0.25 - 2 * m), 1 - (cy + 0.25 - m - t * (0.25 - 2 * m))))
        quad = [(0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4)]
        nor, col = [], []
        for p in pts:
            if self.heart is not None:
                o = p - self.heart
                n = unit(unit(o) * soft + face * (1 - soft) * (1 if face.dot(o) > 0 else -1) + UP * 0.15)
                deep = min(1, np.linalg.norm(o / self.crown))
                k = 0.32 + 0.68 * deep ** 1.6
                k *= 0.78 + 0.22 * min(1, max(0, 0.5 + 0.5 * o[1] / self.crown[1]))
            else:
                n, k = unit(UP + face * 0.4), 0.45 + 0.55 * min(1, max(0, (p[1] - at[1])) / (size * 0.7))
            nor.append(n)
            col.append(np.array(tint, float) * k)
        for a, b, c in quad:
            self.tri([pts[a], pts[b], pts[c]], [nor[a], nor[b], nor[c]], [uvs[a], uvs[b], uvs[c]], [col[a], col[b], col[c]], (0.7, 0, glow, 7 / 8))

    def box(self, at, size, rot, tint, fx=(0.9, 0, 0, 3 / 8)):
        """A broken slab."""
        a, b, c = rot
        R = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]) @ np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]) @ np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
        h = np.array(size) / 2
        for ax in range(3):
            for s in (-1, 1):
                n = np.zeros(3)
                n[ax] = s
                u, v = np.eye(3)[(ax + 1) % 3], np.eye(3)[(ax + 2) % 3]
                q = [(n + u * i + v * j) * h for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                p = [np.array(at) + R @ x for x in q]
                uv = [(x[(ax + 1) % 3], x[(ax + 2) % 3]) for x in q]
                order = ((0, 1, 2), (0, 2, 3)) if s > 0 else ((0, 2, 1), (0, 3, 2))
                g = srgb("#61703a") if n[1] > 0 else srgb(tint)
                col = [(g * 0.6 + srgb(tint) * 0.4) * (0.5 + 0.5 * min(1, max(0, x[1]) + 0.2)) for x in p]
                for t in order:
                    self.tri([p[j] for j in t], [R @ n] * 3, [uv[j] for j in t], [col[j] for j in t], fx)

    def curve(self, a, d, length, steps, lift=0.0, wander=0.15):
        """Points of a branch that starts along d and bends up (or down) as it goes."""
        p, d, out = np.array(a, float), unit(np.array(d, float)), []
        for i in range(steps + 1):
            out.append(p.copy())
            d = unit(d + UP * lift / steps + self.r.normal(size=3) * wander / steps ** 0.5)
            p = p + d * length / steps
        return out, d

    def finish(self, name):
        data = np.array(self.rows)
        data[:, 8:11] = np.clip(data[:, 8:11], 0, 1) ** (1 / 2.2)
        out = lib.pack(data, False)
        out["name"] = name
        return out


def broad(g, height, r0, crown_at, crown, branches, twigs, cards, cell, size, bark, lift=0.35, lean=0.5, start=0.35, moss=0.35, flare=1.7, tint=(1, 1, 1), droop=0.0):
    """A broad-leaved tree around an ellipsoid crown."""
    far = g.far
    g.heart, g.crown = np.array([0, crown_at, 0.0]), np.array(crown, float)
    n = 4 if far else 9
    path = [np.array([lean * math.sin(t * 2.3 + 1) * t, height * 0.8 * t, lean * math.cos(t * 3.1) * t]) for t in np.linspace(0, 1, n + 1)]
    path[0][1] = -0.6
    rad = [r0 * (1 + (flare - 1) * max(0, 1 - i / n * 6) ** 2) * (1 - 0.78 * i / n) for i in range(n + 1)]
    g.tube(path, rad, 5 if far else 9, bark, moss=moss, ridges=0 if far else 0.12)
    tips = []
    at = lambda t: path[min(n - 1, int(t * n))] * (1 - (t * n) % 1) + path[min(n, int(t * n) + 1)] * ((t * n) % 1) if t < 1 else path[n]
    for i in range(branches):
        t = start + (1 - start) * (i + 0.5) / branches
        a = i * 2.4 + g.u(-0.3, 0.3)
        o = at(t)
        # As long as the crown allows in this direction.
        y = (o[1] + 0.8 - crown_at) / crown[1]
        reach = crown[0] * math.sqrt(max(0.12, 1 - min(1, y * y))) * g.u(0.72, 0.95)
        rr = r0 * (1 - 0.78 * t) * 0.62
        pts, d = g.curve(o, (math.cos(a), 0.25 + 0.7 * t, math.sin(a)), reach, 2 if far else 4, lift)
        g.tube(pts, [rr * (1 - 0.8 * k / (len(pts) - 1)) for k in range(len(pts))], 3 if far else 5, bark, moss=moss * 0.5)
        tips.append((pts[-1], d))
        for k in range(0 if far else twigs):
            j = 1 + k % (len(pts) - 1)
            side = np.cross(d, UP) * (1 if k % 2 else -1)
            tp, td = g.curve(pts[j], unit(d * 0.7 + side * 0.9 + UP * 0.35), reach * g.u(0.3, 0.5), 2, lift * 0.5)
            g.tube(tp, [rr * 0.35, rr * 0.2, rr * 0.08], 3, bark)
            tips.append((tp[-1], td))
        tips.append((pts[len(pts) // 2], d))
    tips.append((path[-1], UP))
    for i in range(cards):
        if i < len(tips) * 2:
            p, d = tips[i % len(tips)]
        else:
            # Fills the outside of the crown.
            v = unit(g.r.normal(size=3) + UP * 0.25)
            p = g.heart + v * g.crown * g.u(0.55, 0.92)
            near = min(tips, key=lambda q: np.linalg.norm(q[0] - p))
            p, d = near[0] * 0.45 + p * 0.55, v
        o = unit(p - g.heart)
        out = unit(o * 0.75 + d * 0.35 + g.r.normal(size=3) * 0.42 + UP * (0.1 - droop))
        k = 0.82 + 0.36 * g.r.random()
        g.card(p - out * size * 0.25, out, size * g.u(0.8, 1.25), cell, np.array(tint) * k * (1, 1, 0.94 + 0.1 * g.r.random()))


@plant("oak", "oak-far")
def oak(g):
    broad(g, 11, 0.42, 7.6, (4.4, 3.5, 4.4), 6 if g.far else 9, 3, 46 if g.far else 190, OAK, 3.1 if g.far else 1.75, "#7a6750", tint=(1.05, 1.0, 0.85))
    # It grew through the floor, and lifted it.
    if not g.far:
        for i in range(5):
            a = i * 1.35 + g.u(0, 0.4)
            g.box((math.cos(a) * 0.95, 0.02, math.sin(a) * 0.95), (g.u(0.7, 1.2), 0.22, g.u(0.6, 1.1)), (math.sin(a) * -0.5, -a + g.u(-0.3, 0.3), math.cos(a) * 0.5), "#a19c8e")


@plant("filin", "filin-far")
def filin(g):
    """Its branches hang like cables."""
    g.heart, g.crown = np.array([0, 7.2, 0.0]), np.array([2.7, 3.2, 2.7])
    n = 4 if g.far else 9
    path = [np.array([0.35 * math.sin(t * 4) * t, -0.5 + 9.2 * t, 0.3 * math.sin(t * 3 + 2) * t]) for t in np.linspace(0, 1, n + 1)]
    g.tube(path, [0.2 * (1.5 if i == 0 else 1 - 0.7 * i / n) for i in range(n + 1)], 4 if g.far else 7, "#8a8474", moss=0.1)
    arms = 7 if g.far else 13
    for i in range(arms):
        t, a = 0.5 + 0.5 * (i + 0.5) / arms, i * 2.4
        o = path[min(n, int(t * n))]
        long = 2.7 * (1.15 - 0.55 * t) + 0.3
        pts, _ = g.curve(o, (math.cos(a), 1.0, math.sin(a)), long, 2 if g.far else 5, -1.7, 0.08)
        g.tube(pts, [0.06 * (1 - 0.7 * k / (len(pts) - 1)) for k in range(len(pts))], 3 if g.far else 4, "#565148")
        for k in range(2 if g.far else 5):
            p = pts[-1 - k % (len(pts) - 1)]
            s = (3.4 if g.far else 2.4) * g.u(0.7, 1.2)
            b = a + g.u(-1.2, 1.2)
            g.card(p + UP * 0.1, (0, -1, 0), s, VINE, np.array((1.0, 1.0, 0.9)) * g.u(0.85, 1.15), 0.2, (math.cos(b), 0, math.sin(b)), 0.62, 0.6)


@plant("pine", "pine-far")
def pine(g):
    g.heart, g.crown = np.array([0, 7.5, 0.0]), np.array([2.6, 7.5, 2.6])
    n = 3 if g.far else 8
    g.tube([(0, -0.6 + 15.4 * i / n, 0.12 * math.sin(i)) for i in range(n + 1)], [0.34 * (1.4 if i == 0 else 1 - 0.95 * i / n) for i in range(n + 1)], 5 if g.far else 8, "#6b5441", moss=0.2, ridges=0.06)
    rows = 8 if g.far else 19
    for i in range(rows):
        t = i / (rows - 1)
        y, long = 2.6 + 12.2 * t ** 0.92, (3.1 * (1 - t) ** 0.8 + 0.35) * g.u(0.85, 1.1)
        k = 4 if g.far else 6 if t < 0.7 else 4
        for j in range(k):
            a = j / k * tau + i * 0.9 + g.u(-0.2, 0.2)
            d = np.array((math.cos(a), -0.32 + 0.45 * t, math.sin(a)))
            if not g.far and t < 0.8:
                g.tube([(0, y, 0), d * long * 0.6 + UP * y], [0.05 * (1.2 - t), 0.015], 3, "#5b4735")
            g.card(UP * y + d * long * 0.12, d, long * (1.2 if g.far else 1.02), NEEDLE, np.array((0.95, 1.0, 0.95)) * g.u(0.8, 1.2), 0.28, UP, 1.15 if g.far else 0.95, 0.45)
    g.card(UP * 13.6, UP, 2.0, NEEDLE, (1, 1, 1), 0.2, (1, 0, 0), 0.7)


@plant("elder", "elder-far")
def elder(g):
    """Older than the machine. Its roots hold a whole hillside."""
    broad(g, 26, 1.25, 18.5, (10.5, 7.5, 10.5), 8 if g.far else 13, 4, 90 if g.far else 420, ELDER, 6.4 if g.far else 3.5, "#6f6150", lean=1.4, moss=0.7, flare=2.2, start=0.42, tint=(0.95, 1.05, 0.95))
    for i in range(5 if g.far else 9):
        a = i / (5 if g.far else 9) * tau + g.u(-0.2, 0.2)
        c, s = math.cos(a), math.sin(a)
        l = g.u(3.2, 5)
        g.tube([(c * 0.5, 3.0, s * 0.5), (c * 1.5, 1.4, s * 1.5), (c * l * 0.7, 0.35, s * l * 0.7), (c * l, -0.5, s * l)], [0.35, 0.42, 0.3, 0.12], 4 if g.far else 6, "#6f6150", moss=0.8)
    if not g.far:
        for i in range(26):
            a, q = g.u(0, tau), g.u(3, 9)
            g.card((math.cos(a) * q, g.u(12.5, 15), math.sin(a) * q), (0, -1, 0), g.u(3, 5.5), VINE, (0.75, 0.85, 0.7), 0.2, (math.sin(a), 0, math.cos(a)), 0.35, 0.6)


@plant("deadwood", "deadwood-far")
def deadwood(g):
    n = 4 if g.far else 8
    path = [np.array([0.5 * math.sin(t * 3) * t, -0.6 + 8 * t, 0.5 * math.cos(t * 2.6) * t]) for t in np.linspace(0, 1, n + 1)]
    g.tube(path, [0.32 * (1.6 if i == 0 else 1 - 0.85 * i / n) for i in range(n + 1)], 5 if g.far else 8, "#6d675c", ridges=0.15)
    for i in range(5 if g.far else 9):
        t, a = 0.35 + 0.62 * i / 9, i * 2.4
        o = path[min(n, int(t * n))]
        pts, d = g.curve(o, (math.cos(a), 0.6, math.sin(a)), g.u(1.6, 3.2) * (1.2 - t * 0.6), 2 if g.far else 4, 0.5, 0.5)
        g.tube(pts, [0.11 * (1.1 - t) * (1.2 - k / len(pts)) + 0.015 for k in range(len(pts))], 3 if g.far else 5, "#6d675c")
        for k in range(1 if g.far else 3):
            g.card(pts[-1 - k % len(pts)], unit(d + g.r.normal(size=3) * 0.5), g.u(1.4, 2.2), DEAD, (0.8, 0.8, 0.8), 0.15)
    for i in range(2 if g.far else 5):
        g.card((0.3 * math.cos(i), g.u(3, 6.5), 0.3 * math.sin(i)), (0, -1, 0), g.u(1.2, 2.2), VINE, (0.45, 0.42, 0.36), 0.2, (math.cos(i * 2), 0, math.sin(i * 2)), 0.5)


@plant("mangrove", "mangrove-far")
def mangrove(g):
    """Stands on its toes above the bad water."""
    broad(g, 9, 0.36, 7.6, (4.6, 1.9, 4.6), 6 if g.far else 9, 3, 34 if g.far else 130, MANGROVE, 2.9 if g.far else 1.7, "#5d5040", lift=0.15, start=0.55, moss=0.15, flare=1.0, tint=(1, 0.95, 0.8))
    for i in range(5 if g.far else 10):
        a = i / (5 if g.far else 10) * tau + g.u(-0.25, 0.25)
        c, s, l, h = math.cos(a), math.sin(a), g.u(1.3, 2.4), g.u(1.6, 3)
        g.tube([(c * 0.2, h, s * 0.2), (c * l * 0.55, h * 0.82, s * l * 0.55), (c * l * 0.9, h * 0.35, s * l * 0.9), (c * l, -1, s * l)], [0.13, 0.12, 0.1, 0.07], 3 if g.far else 5, "#4d4234")


def clump(g, cell, n, size, spread, tint=(1, 1, 1), tilt=0.5, wide=1.0, glow=0.0):
    for i in range(n):
        a = i / n * tau + g.u(-0.4, 0.4)
        c, s = math.cos(a), math.sin(a)
        g.card((c * spread, -0.03, s * spread), (c * tilt, 1, s * tilt), size * g.u(0.8, 1.2), cell, np.array(tint) * g.u(0.8, 1.2), 0.15, (c, 0.2, s), wide, 0.6, glow)


@plant("bush")
def bush(g):
    g.heart, g.crown = np.array([0, 0.35, 0.0]), np.array([0.9, 0.85, 0.9])
    clump(g, BERRY, 9, 0.95, 0.12, tilt=0.9)
    clump(g, BERRY, 6, 0.85, 0.05, tilt=0.35)


@plant("flax")
def flax(g):
    clump(g, FLAX, 5, 1.0, 0.1, tilt=0.18)


@plant("reed")
def reed(g):
    clump(g, REED, 6, 1.7, 0.2, tilt=0.12)


@plant("fern")
def fern(g):
    clump(g, FROND, 7, 0.95, 0.05, tilt=0.95)


@plant("bulb")
def bulb(g):
    clump(g, MOON, 5, 0.5, 0.03, (1.1, 1.2, 1.25), tilt=0.7)
    pts = [(0, -0.05, 0), (0, 0.03, 0), (0, 0.1, 0), (0, 0.15, 0)]
    g.tube(pts, [0.05, 0.12, 0.1, 0.02], 9, "#d6dcea", (0.35, 0, 0.25, 0))


@plant("cap")
def cap(g):
    for i in range(4):
        a, q, h = i * 1.9, 0.02 + 0.13 * (i > 0), g.u(0.14, 0.3)
        x, z, r = math.cos(a) * q, math.sin(a) * q, g.u(0.07, 0.13)
        g.tube([(x, -0.03, z), (x * 1.1, h * 0.6, z * 1.1), (x * 1.15, h, z * 1.15)], [0.035, 0.026, 0.03], 7, "#e5d6b8", (0.7, 0, 0, 0))
        prof = [(0.35, -0.01), (1.0, -0.015), (1.0, 0.012), (0.8, 0.055), (0.45, 0.085), (0.0, 0.095)]
        g.tube([(x * 1.15, h + y * (r / 0.1), z * 1.15) for _, y in prof], [r * k + 1e-4 for k, _ in prof], 11, "#a4512a", (0.4, 0, 0, 0))


@plant("lume")
def lume(g):
    clump(g, GLOW, 4, 0.7, 0.06, (1, 1, 1), tilt=0.35, glow=0.8)


@plant("stick")
def stick(g):
    pts, d = g.curve((-0.55, 0.05, 0), (1, 0.02, 0.1), 1.15, 5, 0, 0.35)
    for p in pts:
        p[1] = 0.045 + abs(p[1] - 0.05) * 0.3
    g.tube(pts, [0.045, 0.042, 0.038, 0.032, 0.026, 0.012], 6, "#8a7051")
    tw, _ = g.curve(pts[2], (0.6, 0.35, 0.8), 0.42, 2, 0, 0.2)
    g.tube(tw, [0.024, 0.018, 0.006], 4, "#8a7051")
    g.card(tw[-1], (0.5, 0.2, 0.9), 0.35, OAK, (0.8, 0.75, 0.5))


@plant("ivy")
def ivy(g):
    """A curtain for walls: hangs from its top edge, faces +z."""
    for i, (x, w, l) in enumerate(((-0.75, 1.5, 2.3), (0.5, 1.7, 2.9), (0.0, 1.4, 1.7))):
        g.card((x, 0, 0.05 + 0.03 * i), (0, -1, 0.02), l, IVY, np.array((1, 1, 1)) * (0.85 + 0.12 * i), 0.05, (0, 0, 1), w / l, 0.2)


@plant("maw-petal")
def petal(g):
    g.card((0, 0, 0), (0, 0.3, 1), 1.2, PETAL, (1, 1, 1), 0.3)


def build(name):
    g = Grower(abs(hash_of(name.replace("-far", ""))) % 9973, name.endswith("-far"))
    PLANTS[name](g)
    return g.finish(name)


def hash_of(s):
    h = 7
    for c in s:
        h = (h * 31 + ord(c)) & 0x7FFFFFFF
    return h
