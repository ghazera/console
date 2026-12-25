"""Twelve animals, or what became of them, and the keeper of the gardens. Fronts face -y."""
from kit import *  # noqa: F403
from actors import skin
from mathutils import Vector, noise
import numpy as np


def quad(shoulder, hip, front, back, wide, neck, head, tail, hock=0.0, extra=()):
    """Bones of a four-legged body. `front`/`back` are the y of the leg roots; the rest are points or heights."""
    fs, bs = shoulder * 0.86, hip * 0.86
    rows = [("hips", None, (0, back, hip)), ("spine", "hips", (0, (front + back) / 2, (shoulder + hip) / 2 + 0.02)), ("chest", "spine", (0, front, shoulder)), ("neck", "chest", neck), ("head", "neck", head),
            ("tail", "hips", tail[0]), ("tail2", "tail", tail[1])]
    for s, k in ((1, "L"), (-1, "R")):
        rows += [("legF" + k, "chest", (s * wide, front + 0.02, fs)), ("shinF" + k, "legF" + k, (s * wide, front + 0.06, fs * 0.52)), ("footF" + k, "shinF" + k, (s * wide, front + 0.02, fs * 0.13)),
                 ("legB" + k, "hips", (s * wide, back, bs)), ("shinB" + k, "legB" + k, (s * wide, back - 0.05 - hock, bs * 0.56)), ("footB" + k, "shinB" + k, (s * wide, back + 0.08 + hock, bs * 0.14))]
    return rows + list(extra)


def legs(rows, r, thin=0.55, foot=1.0):
    """Limbs that follow the bones: thigh, shin, foot."""
    at = {n: Vector(p) for n, _, p in rows}
    out = []
    for e in "FB":
        for k in "LR":
            a, b, c = at["leg" + e + k], at["shin" + e + k], at["foot" + e + k]
            big = 1.25 if e == "B" else 1.0
            out += [("limb", a, b, r * big, r * thin * 1.25), ("limb", b, c, r * thin * 1.15, r * thin * 0.72), ("limb", c, (c.x, c.y - 0.03 * foot, c.z * 0.35), r * thin * 0.75, r * thin * 0.9 * foot)]
    return out


def tips(rows, head, tail):
    at = {n: p for n, _, p in rows}
    t = {"head": head, "tail2": tail}
    for e in "FB":
        for k in "LR":
            x, y, z = at["foot" + e + k]
            t["foot" + e + k] = (x, y - 0.06, 0.0)
    return t


def paint(m, f):
    """Colours the last part by position: f(co) -> (n, 3)."""
    co = np.array([v.co for v in m.parts[-1]["o"].data.vertices])
    m.parts[-1]["paint"] = np.clip(f(co), 0, 1)


def blend(a, b, t):
    t = np.clip(t, 0, 1)[:, None]
    return srgb(a) * (1 - t) + srgb(b) * t


def eye(m, x, y, z, r, tint, bone="head", surface="glow"):
    m.ball(r, (x, y, z), tint, surface, 12, bone=bone)


# --- Jardins ----------------------------------------------------------------------------
RAMELIN = quad(1.0, 1.0, -0.34, 0.36, 0.11, (0, -0.42, 1.12), (0, -0.62, 1.42), ((0, 0.5, 1.0), (0, 0.58, 0.95)), 0.05)


@make("ramelin", bones=RAMELIN, ground=False)
def ramelin(m):
    o = m.blob([("limb", (0, -0.32, 0.98), (0, 0.34, 0.98), 0.165, 0.155, 1), ("ball", (0, -0.34, 0.95), 0.175, (0.85, 1, 1.12)), ("ball", (0, 0.32, 0.98), 0.165, (0.9, 1, 1.05)), ("limb", (0, -0.42, 1.04), (0, -0.61, 1.4), 0.1, 0.066), ("ball", (0, -0.64, 1.43), 0.083, (0.86, 1.05, 0.95)), ("limb", (0, -0.68, 1.41), (0, -0.83, 1.345), 0.054, 0.034),
                ("limb", (0, 0.48, 1.02), (0, 0.6, 0.96), 0.04, 0.026), *legs(RAMELIN, 0.085, 0.38)], "#9c7650", "fur", 0.017, 4, 4800, 0.004, 9)
    skin(m, o, tips(RAMELIN, (0, -0.84, 1.36), (0, 0.68, 0.9)))

    def coat(c):
        low = 1 - (c[:, 2] - 0.78) / 0.25
        col = blend("#8a6644", "#d9c5a0", np.where(np.abs(c[:, 0]) < 0.11, low, low - 0.7))
        spots = np.array([noise.noise(Vector(p) * 11) for p in c])
        col = np.where(((spots > 0.32) & (c[:, 2] > 0.98) & (c[:, 1] > -0.3))[:, None], srgb("#e6d6b4"), col)
        dark = np.clip(1 - c[:, 2] / 0.4, 0, 1)[:, None]
        return col * (1 - 0.55 * dark)
    paint(m, coat)
    for s in (-1, 1):
        eye(m, s * 0.066, -0.672, 1.445, 0.018, "#15100c", surface="varnish")
        m.box((0.05, 0.018, 0.13), (s * 0.085, -0.58, 1.47), "#b08a62", "fur", 0.008, (24, s * 58, 0), taper=0.35, bone="head")
        # Antlers that keep the light of the day.
        A = [(s * 0.03, -0.6, 1.5), (s * 0.1, -0.55, 1.62), (s * 0.2, -0.47, 1.73), (s * 0.23, -0.44, 1.9), (s * 0.17, -0.46, 2.02)]
        m.tube(A, [0.018, 0.016, 0.013, 0.01, 0.004], "#cbb998", "horn", 8, bone="head")
        for i, d in ((1, (0.0, -0.1, 0.1)), (2, (0.09, -0.02, 0.1)), (3, (0.07, -0.07, 0.07)), (3, (0.06, 0.09, 0.05))):
            p = Vector(A[i])
            q = p + Vector((s * d[0], d[1], d[2]))
            m.tube([p, (p + q) / 2 + Vector((0, 0, 0.012)), q], [0.01, 0.008, 0.003], "#cbb998", "horn", 6, bone="head")
            m.ball(0.017, q, CYAN, "glow", 9, (1, 1, 1.35), bone="head")
        m.ball(0.02, A[-1], CYAN, "glow", 9, (1, 1, 1.35), bone="head")
    m.ball(0.018, (0, -0.862, 1.352), "#1b1512", "varnish", 10, bone="head")
    for e in "FB":
        for s, k in ((1, "L"), (-1, "R")):
            x, y, z = dict((n, p) for n, _, p in RAMELIN)["foot" + e + k]
            m.box((0.06, 0.085, 0.05), (x, y - 0.03, 0), "#2a211b", "horn", 0.014, taper=0.8, bone="foot" + e + k)


FERLOU = quad(0.82, 0.78, -0.36, 0.38, 0.14, (0, -0.47, 0.9), (0, -0.66, 0.98), ((0, 0.5, 0.82), (0, 0.72, 0.72)), 0.06, [("jaw", "head", (0, -0.7, 0.93))])


@make("ferlou", bones=FERLOU, ground=False)
def ferlou(m):
    o = m.blob([("limb", (0, -0.36, 0.8), (0, 0.36, 0.78), 0.2, 0.145), ("ball", (0, -0.38, 0.8), 0.22, (0.82, 1.05, 1.08)), ("limb", (0, -0.45, 0.88), (0, -0.66, 0.97), 0.15, 0.115), ("ball", (0, -0.7, 0.985), 0.105, (1, 1.05, 0.9)), ("limb", (0, -0.76, 0.985), (0, -0.96, 0.955), 0.058, 0.038), ("ball", (0, -0.42, 1.0), 0.13, (0.8, 1.2, 0.75)),
                ("limb", (0, 0.46, 0.82), (0, 0.72, 0.72), 0.062, 0.075), ("limb", (0, 0.72, 0.72), (0, 0.95, 0.6), 0.075, 0.03), *legs(FERLOU, 0.1, 0.46, 1.5)], "#4a4f52", "fur", 0.017, 3, 5200, 0.016, 13)
    skin(m, o, tips(FERLOU, (0, -0.97, 0.95), (0, 0.97, 0.58)))
    paint(m, lambda c: blend("#8b8779", "#33383b", (c[:, 2] - 0.62) / 0.3) * (0.75 + 0.35 * np.array([noise.noise(Vector(p) * 9) for p in c]))[:, None])
    m.blob([("limb", (0, -0.75, 0.94), (0, -0.925, 0.915), 0.042, 0.028)], "#8b8779", "fur", 0.013, 3, 260, bone="jaw")
    for s in (-1, 1):
        eye(m, s * 0.056, -0.79, 1.02, 0.0165, "#ffcf4a")
        m.lathe([(0.052, 0), (0.05, 0.03), (0, 0.16)], (s * 0.066, -0.645, 1.05), "#3b4043", "fur", 9, (12, s * 16, 0), (1, 0.5, 1), bone="head")
        for i in range(4):
            m.lathe([(0.009, 0), (0, -0.038)], (s * 0.028, -0.86 - i * 0.026, 0.945), "#e9e2cc", "bone", 6, bone="head")
            m.lathe([(0.007, 0), (0, 0.03)], (s * 0.023, -0.85 - i * 0.024, 0.925), "#e9e2cc", "bone", 6, bone="jaw")
        # Sheet iron it grew over, scale by scale.
        for i in range(5):
            y = -0.44 + i * 0.17
            m.box((0.17, 0.2, 0.016), (s * 0.095, y, 0.985 - i * 0.012 - (0.02 if i == 0 else 0)), (RUST, "#5b6260", "#8d5530")[i % 3], "iron", 0.02, (-9, s * 34, s * 6), bone="chest" if i < 2 else "spine" if i < 3 else "hips")
    for i in range(7):
        m.lathe([(0.02, 0), (0, 0.11 - i * 0.008)], (0, -0.5 + i * 0.14, 1.0 - i * 0.01), "#3a3532", "horn", 6, (-34, 0, 0), bone=("neck", "chest", "chest", "spine", "spine", "hips", "hips")[i])
    m.ball(0.021, (0, -0.99, 0.965), "#15110f", "varnish", 10, bone="head")
    at = dict((n, p) for n, _, p in FERLOU)
    for e in "FB":
        for s, k in ((1, "L"), (-1, "R")):
            x, y, _ = at["foot" + e + k]
            for i in (-1, 0, 1):
                m.lathe([(0.011, 0), (0, 0.05)], (x + i * 0.026, y - 0.075, 0.03), "#d8cfb4", "bone", 6, (105, 0, 0), bone="foot" + e + k)


BOUTOIR = quad(0.92, 0.8, -0.4, 0.44, 0.2, (0, -0.55, 0.9), (0, -0.74, 0.82), ((0, 0.66, 0.86), (0, 0.76, 0.78)), 0.02, [("jaw", "head", (0, -0.8, 0.72))])


@make("boutoir", bones=BOUTOIR, ground=False)
def boutoir(m):
    """A boar that carries a piece of the forest."""
    o = m.blob([("limb", (0, -0.36, 0.84), (0, 0.42, 0.76), 0.36, 0.28), ("ball", (0, -0.36, 0.95), 0.34, (0.9, 1.1, 0.95)), ("limb", (0, -0.6, 0.84), (0, -0.86, 0.72), 0.23, 0.14), ("limb", (0, -0.88, 0.72), (0, -1.06, 0.66), 0.105, 0.085), ("limb", (0, 0.66, 0.86), (0, 0.8, 0.7), 0.035, 0.022), *legs(BOUTOIR, 0.13, 0.52, 1.0)], "#5a4433", "fur", 0.023, 3, 4800, 0.018, 9)
    skin(m, o, tips(BOUTOIR, (0, -1.08, 0.65), (0, 0.84, 0.66)))
    paint(m, lambda c: blend("#6e5540", "#33271e", (c[:, 2] - 0.4) / 0.6) * (0.8 + 0.35 * np.array([noise.noise(Vector(p) * 8) for p in c]))[:, None])
    m.lathe([(0, 0), (0.088, 0.0), (0.094, 0.02), (0.08, 0.035), (0, 0.03)], (0, -1.115, 0.66), "#8a6250", "flesh", 18, (90, 0, 0), bone="head")
    m.blob([("limb", (0, -0.82, 0.65), (0, -1.0, 0.6), 0.07, 0.05)], "#5a4433", "fur", 0.018, 3, 240, bone="jaw")
    for s in (-1, 1):
        m.ball(0.017, (s * 0.034, -1.145, 0.668), "#1a100d", "black", 8, (1, 0.5, 1.2), bone="head")
        eye(m, s * 0.125, -0.87, 0.82, 0.017, "#1a120e", surface="varnish")
        m.box((0.1, 0.024, 0.14), (s * 0.15, -0.68, 0.95), "#4a382a", "fur", 0.01, (-20, s * 34, 0), taper=0.35, bone="head")
        m.tube([(s * 0.085, -0.98, 0.6), (s * 0.16, -1.06, 0.62), (s * 0.18, -1.08, 0.74), (s * 0.14, -1.06, 0.84)], [0.026, 0.024, 0.017, 0.004], "#e6dcc0", "bone", 9, bone="jaw")
    # Stones and moss that settled on its back.
    r = rnd(6)
    m.blob([("ball", (0, -0.34, 1.2), 0.25, (1, 1.25, 0.5)), ("ball", (0.05, 0.08, 1.1), 0.22, (1.05, 1.2, 0.5)), ("ball", (0, -0.55, 1.07), 0.16, (1.1, 1, 0.6))], "#5d7030", "plant", 0.026, 3, 700, 0.03, 9, bone="chest")
    for i in range(7):
        y, x = -0.55 + i * 0.12, r.uniform(-0.15, 0.15)
        m.box((r.uniform(0.12, 0.22), r.uniform(0.1, 0.2), r.uniform(0.08, 0.16)), (x, y, 1.26 - abs(i - 2) * 0.035), srgb(STONE) * r.uniform(0.7, 1.1), "stone", 0.035, (r.uniform(-20, 20), r.uniform(-20, 20), r.uniform(0, 90)), bone="chest" if i < 5 else "spine")
    for i in range(9):
        y, x = r.uniform(-0.55, 0.15), r.uniform(-0.2, 0.2)
        m.tube([(x, y, 1.22), (x * 1.2, y, 1.34), (x * 1.5, y + 0.03, 1.4)], [0.008, 0.006, 0.002], "#8a9a44", "plant", 5, 2, bone="chest")


def many(n, body, rootz, spread, reach_, front, back, r, knee):
    """Bones of a crawler with n pairs of legs."""
    rows = [("body", None, body), ("head", "body", (0, front, rootz))]
    for i in range(n):
        y = front + 0.12 + (back - front - 0.12) * i / max(1, n - 1)
        for s, k in ((1, "L"), (-1, "R")):
            t = (i / max(1, n - 1) - 0.5) * 2
            rows += [(f"leg{i}{k}", "body", (s * spread, y, rootz)), (f"shin{i}{k}", f"leg{i}{k}", (s * (spread + reach_ * 0.45), y + t * 0.16, knee)), (f"foot{i}{k}", f"shin{i}{k}", (s * (spread + reach_), y + t * 0.34, 0.03))]
    return rows


CARABE = many(3, (0, 0, 0.62), 0.5, 0.3, 0.62, -0.62, 0.42, 0.06, 0.78)


@make("carabe", bones=CARABE, ground=False)
def carabe(m):
    """A beetle around a tank."""
    m.blob([("ball", (0, 0.22, 0.72), 0.52, (0.98, 1.28, 0.78)), ("ball", (0, -0.4, 0.6), 0.36, (1, 0.9, 0.75))], "#2f4a4f", "shell", 0.034, 5, 1600, bone="body")
    paint(m, lambda c: blend("#1f3034", "#4d8b86", (c[:, 2] - 0.55) / 0.55))
    m.box((0.02, 1.15, 0.03), (0, 0.28, 1.105), "#152022", "shell", 0.01, (3, 0, 0), bone="body")
    for i in range(3):
        m.ring(0.505 - abs(i - 1) * 0.05, 0.02, (0, -0.08 + i * 0.32, 0.72), BRASS, "brass", 36, 6, (90, 0, 0), bone="body")
    m.lathe([(0.1, 0), (0.1, 0.07), (0.13, 0.08), (0.13, 0.12), (0.05, 0.13), (0.045, 0.2), (0, 0.2)], (0, 0.3, 1.12), BRASS, "brass", 20, bone="body")
    m.box((0.18, 0.05, 0.03), (0, 0.3, 1.32), RED, "paint", 0.01, bone="body")
    for s in (-1, 1):
        m.lathe([(0, 0), (0.07, 0), (0.075, 0.02), (0.06, 0.03)], (s * 0.45, 0.2, 0.9), "#d8b05a", "dim", 16, (0, s * 60, 0), bone="body")
    m.blob([("ball", (0, -0.75, 0.55), 0.2, (1.15, 0.9, 0.75)), ("ball", (0, -0.62, 0.56), 0.18)], "#26393d", "shell", 0.022, 4, 700, bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.16, -0.86, 0.6, 0.035, "#ffb648", surface="dim")
        m.tube([(s * 0.1, -0.9, 0.48), (s * 0.2, -1.08, 0.46), (s * 0.17, -1.22, 0.47), (s * 0.05, -1.26, 0.48)], [0.05, 0.042, 0.03, 0.006], "#1b1512", "horn", 9, flat=0.7, bone="head")
        m.tube([(s * 0.09, -0.88, 0.66), (s * 0.24, -1.02, 0.84), (s * 0.42, -1.1, 0.8)], [0.012, 0.009, 0.004], "#1b1512", "horn", 6, bone="head")
    crawler_legs(m, CARABE, 3, "#26393d", "shell", 0.058)


def crawler_legs(m, rows, n, tint, surface, r, claw="#1b1512"):
    at = {b: Vector(p) for b, _, p in rows}
    for i in range(n):
        for k in "LR":
            a, b, c = at[f"leg{i}{k}"], at[f"shin{i}{k}"], at[f"foot{i}{k}"]
            m.tube([a, (a + b) / 2 + Vector((0, 0, 0.03)), b], [r * 1.1, r * 1.15, r * 0.8], tint, surface, 10, bone=f"leg{i}{k}")
            m.ball(r * 0.95, b, tint, surface, 12, bone=f"shin{i}{k}")
            m.tube([b, (b + c) / 2 + Vector(((c.x - b.x) * 0.1, 0, 0)), c], [r * 0.82, r * 0.72, r * 0.3], tint, surface, 10, bone=f"shin{i}{k}")
            m.tube([c, c + Vector(((c.x - b.x) * 0.25, 0, -0.03))], [r * 0.42, r * 0.1], claw, "horn", 7, 1, bone=f"foot{i}{k}")


RIVET = [("body", None, (0, 0, 0.2)), ("head", "body", (0, -0.08, 0.27)), ("tail", "body", (0, 0.1, 0.21)), ("wingL", "body", (0.045, 0, 0.23)), ("tipL", "wingL", (0.19, 0.01, 0.24)), ("wingR", "body", (-0.045, 0, 0.23)), ("tipR", "wingR", (-0.19, 0.01, 0.24)), ("legL", "body", (0.03, 0.01, 0.15)), ("legR", "body", (-0.03, 0.01, 0.15))]


@make("rivet", bones=RIVET, ground=False)
def rivet(m):
    """A bolt that learnt to fly."""
    m.lathe([(0, -0.12), (0.03, -0.11), (0.062, -0.02), (0.062, 0.05), (0.03, 0.13), (0, 0.14)], (0, 0, 0.205), CREAM, "paint", 14, (100, 0, 0), bone="body")
    m.ring(0.064, 0.009, (0, -0.005, 0.205), ORANGE, "paint", 18, 5, (100, 0, 0), bone="body")
    m.lathe([(0.05, 0), (0.05, 0.05), (0.03, 0.062), (0, 0.064)], (0, -0.09, 0.265), STEEL, "steel", 6, bone="head")
    m.lathe([(0.013, 0), (0, 0.07)], (0, -0.13, 0.295), BRASS, "brass", 6, (90, 0, 0), bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.036, -0.118, 0.303, 0.0085, CYAN)
        m.box((0.16, 0.1, 0.008), (s * 0.12, 0.01, 0.234), "#8d9698", "steel", 0.004, (0, 0, s * -6), bone="wing" + k)
        for i in range(4):
            m.box((0.17 - i * 0.02, 0.026, 0.006), (s * (0.27 - i * 0.012), -0.025 + i * 0.03, 0.238), (ORANGE if i == 0 else "#a7afb0"), "paint" if i == 0 else "steel", 0.002, (0, 0, s * (8 + i * 9)), bone="tip" + k)
        m.tube([(s * 0.03, 0.01, 0.15), (s * 0.032, 0.03, 0.08), (s * 0.032, 0.0, 0.012), (s * 0.032, -0.045, 0.004)], 0.006, STEEL, "steel", 6, bone="leg" + k)
    for i in (-1, 0, 1):
        m.box((0.03, 0.15, 0.006), (i * 0.022, 0.18, 0.21), "#a7afb0", "steel", 0.002, (4, 0, i * 9), bone="tail")


LUCARNE = [("body", None, (0, 0, 0)), ("iris", "body", (0, -0.2, 0)), ("ring", "body", (0, 0, 0)), ("finL", "body", (0.25, 0.05, 0.05)), ("finR", "body", (-0.25, 0.05, 0.05)), ("tail", "body", (0, 0.05, -0.25))]


@make("lucarne", bones=LUCARNE, ground=False)
def lucarne(m):
    m.lathe([(0, -0.27), (0.1, -0.255), (0.24, -0.12), (0.265, 0.02), (0.22, 0.15), (0.12, 0.24), (0, 0.26)], tint=CREAM, surface="paint", seg=34, bone="body")
    m.lathe([(0.17, 0), (0.2, 0.0), (0.205, 0.04), (0.17, 0.06), (0.14, 0.03)], (0, -0.165, 0), DARK, "iron", 32, (90, 0, 0), bone="body")
    m.ball(0.155, (0, -0.13, 0), "#101a1a", "varnish", 24, bone="body")
    m.lathe([(0.03, 0.006), (0.085, 0.0), (0.085, 0.008), (0.03, 0.014)], (0, -0.278, 0), CYAN, "glow", 28, (90, 0, 0), bone="iris")
    m.ball(0.022, (0, -0.283, 0), CYAN, "glow", 12, (1, 0.4, 1), bone="iris")
    m.ring(0.36, 0.018, (0, 0.02, 0), STEEL, "steel", 44, 7, (12, 0, 0), bone="ring")
    for i, a, x, y in ring_of(3, 0.36, 0.5):
        m.box((0.07, 0.05, 0.09), (x, 0.02 + y, -0.045 + y * 0.2), ORANGE, "paint", 0.012, (0, 0, math.degrees(a)), bone="ring")
    for s, k in ((1, "L"), (-1, "R")):
        m.box((0.26, 0.13, 0.02), (s * 0.37, 0.09, 0.06), "#b8af96", "paint", 0.008, (0, s * -22, s * 14), taper=0.8, bone="fin" + k)
    for i in range(4):
        x = (i - 1.5) * 0.05
        m.tube([(x, 0.05, -0.24), (x * 1.6, 0.08, -0.42), (x * 2, 0.12, -0.62 - 0.08 * (i % 2))], [0.012, 0.009, 0.003], DARK, "rubber", 7, bone="tail")
    m.tube([(0.05, 0.08, 0.25), (0.06, 0.1, 0.45)], [0.008, 0.004], STEEL, "steel", 6, 1, bone="body")
    m.ball(0.018, (0.06, 0.1, 0.46), RED, "dim", 8, bone="body")


SEMEUR = [("body", None, (0, 0, 1.45)), ("head", "body", (0, -0.2, 2.15)), ("armL", "body", (0.42, -0.1, 1.85)), ("foreL", "armL", (0.72, -0.42, 1.35)), ("handL", "foreL", (0.62, -0.95, 1.05)), ("cutL", "handL", (0.62, -1.05, 1.03)),
          ("armR", "body", (-0.42, -0.1, 1.85)), ("foreR", "armR", (-0.72, -0.3, 1.3)), ("handR", "foreR", (-0.55, -0.72, 0.95))]
for _i, (_x, _y) in enumerate(((0.3, -0.28), (-0.3, -0.28), (0.3, 0.32), (-0.3, 0.32))):
    SEMEUR += [(f"leg{_i}", "body", (_x, _y, 1.3)), (f"shin{_i}", f"leg{_i}", (_x * 1.95, _y * 1.9, 0.95)), (f"foot{_i}", f"shin{_i}", (_x * 2.1, _y * 2.2, 0.06))]


@make("semeur", bones=SEMEUR, ground=False)
def semeur(m):
    """The last gardener: a greenhouse on four legs."""
    m.lathe([(0, 1.12), (0.3, 1.14), (0.46, 1.28), (0.48, 1.5), (0.44, 1.56), (0, 1.56)], tint=CREAM, surface="paint", seg=34, bone="body")
    m.ring(0.475, 0.028, (0, 0, 1.42), ORANGE, "paint", 40, 7, bone="body")
    m.lathe([(0.42, 1.56), (0.43, 1.9), (0.36, 2.12), (0.2, 2.25), (0, 2.29)], tint="#b4d2c6", surface="glass", seg=30, bone="body")
    for i, a, x, y in ring_of(6, 0.43):
        m.tube([(x, y, 1.55), (x, y, 1.9), (x * 0.82, y * 0.82, 2.13), (0, 0, 2.31)], 0.016, STEEL, "steel", 6, bone="body")
    # What still grows inside.
    r = rnd(4)
    m.cyl(0.38, 0.1, (0, 0, 1.55), "#33241a", "stone", 20, bone="body")
    for i in range(13):
        a, q, h = r.uniform(0, tau), r.uniform(0, 0.26), r.uniform(0.2, 0.5)
        x, y = cos(a) * q, sin(a) * q
        m.tube([(x, y, 1.62), (x * 1.1, y * 1.1, 1.62 + h * 0.6), (x * 1.3, y * 1.3, 1.62 + h)], [0.014, 0.011, 0.004], "#6f8f3c", "plant", 6, 2, bone="body")
        m.ball(r.uniform(0.045, 0.085), (x * 1.3, y * 1.3, 1.62 + h), ("#7fa044", "#5c8034", "#d8879a", "#e8c25a")[i % 4], "plant", 9, (1, 1, 0.7), bone="body")
    m.box((0.36, 0.26, 0.24), (0, -0.44, 1.56), CREAM, "paint", 0.06, bone="head")
    for s in (-1, 1):
        m.lathe([(0, 0), (0.06, 0), (0.07, 0.03), (0.05, 0.05), (0, 0.03)], (s * 0.085, -0.57, 1.7), AMBER, "glow", 20, (90, 0, 0), bone="head")
    m.lathe([(0.03, 0), (0.33, -0.05), (0.35, -0.08), (0.12, 0.05), (0.03, 0.09)], (0, -0.42, 1.86), ORANGE, "paint", 26, bone="head")
    at = {n: Vector(p) for n, _, p in SEMEUR}
    for i in range(4):
        a, b, c = at[f"leg{i}"], at[f"shin{i}"], at[f"foot{i}"]
        m.ball(0.1, a, STEEL, "iron", 14, bone="body")
        m.tube([a, (a + b) / 2 + Vector((0, 0, 0.05)), b], [0.06, 0.055, 0.045], CREAM, "paint", 10, bone=f"leg{i}")
        m.ball(0.075, b, ORANGE, "paint", 14, bone=f"shin{i}")
        m.tube([b, (b + c) / 2, c], [0.045, 0.036, 0.03], STEEL, "steel", 9, bone=f"shin{i}")
        m.lathe([(0.03, 0.07), (0.05, 0.03), (0.11, 0.0), (0.11, -0.05), (0, -0.05)], c, DARK, "rubber", 16, bone=f"foot{i}")
    for k, s in (("L", 1), ("R", -1)):
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.ball(0.09, a, STEEL, "iron", 14, bone="body")
        m.tube([a, b], [0.05, 0.042], CREAM, "paint", 10, 2, bone="arm" + k)
        m.ball(0.062, b, ORANGE, "paint", 14, bone="fore" + k)
        m.tube([b, c], [0.042, 0.034], STEEL, "steel", 9, 2, bone="fore" + k)
        m.ball(0.055, c, DARK, "iron", 12, bone="hand" + k)
    # Shears on the left, a sowing claw on the right.
    import things
    x, y, z = at["handL"]
    for s, b in ((0.03, "handL"), (-0.03, "cutL")):
        things.blade(m, [(y - 0.02, z + 0.05 * (1 if s > 0 else -1)), (y - 0.35, z + 0.09 * (1 if s > 0 else -1)), (y - 0.75, z + 0.0), (y - 0.35, z - 0.02 * (1 if s > 0 else -1)), (y - 0.02, z - 0.03)], 0.03, (x + s, 0, 0), bone=b)
    x, y, z = at["handR"]
    for i, a, dx, dz in ring_of(4, 0.07):
        m.tube([(x, y, z), (x + dx, y - 0.12, z + dz), (x + dx * 1.2, y - 0.26, z + dz * 1.2 - 0.03), (x + dx * 0.3, y - 0.36, z + dz * 0.3 - 0.06)], [0.02, 0.018, 0.013, 0.004], STEEL, "steel", 7, bone="handR")


ARGENTULE = [("body", None, (0, 0, 0)), ("mid", "body", (0, 0.1, 0)), ("tail", "mid", (0, 0.24, 0))]


@make("argentule", bones=ARGENTULE, ground=False)
def argentule(m):
    from things import blade
    def silver(c):
        return blend("#dfe8ea", "#4f7f97", (c[:, 2] + 0.03) / 0.09)
    o = m.blob([("limb", (0, -0.16, 0), (0, 0.24, 0), 0.04, 0.02), ("ball", (0, -0.03, 0), 0.075, (0.6, 1.9, 1)), ("ball", (0, -0.2, -0.004), 0.034)], "#c4d2d6", "shell", 0.0075, 4, 2400)
    skin(m, o, {"tail": (0, 0.4, 0)})
    paint(m, silver)
    blade(m, [(0.24, 0.0), (0.42, 0.12), (0.36, 0.0), (0.42, -0.11)], 0.01, tint="#7fd0e0", surface="shell", bone="tail")
    blade(m, [(-0.06, 0.065), (0.03, 0.14), (0.1, 0.12), (0.09, 0.05)], 0.008, tint="#7fd0e0", surface="shell", bone="body")
    for s in (-1, 1):
        m.ball(0.011, (s * 0.024, -0.195, 0.012), "#111111", "varnish", 8, bone="body")
        m.box((0.09, 0.05, 0.004), (s * 0.07, -0.08, -0.02), "#7fd0e0", "shell", 0.001, (0, s * 26, s * 24), taper=0.5, bone="body")


# --- Marais -----------------------------------------------------------------------------
GOBEUR = quad(0.62, 0.55, -0.35, 0.42, 0.42, (0, -0.4, 0.62), (0, -0.44, 0.62), ((0, 0.72, 0.4), (0, 0.84, 0.34)), 0.0, [("jaw", "head", (0, -0.25, 0.42)), ("tongue", "head", (0, -0.4, 0.45)), ("tongue2", "tongue", (0, -0.6, 0.45))])


@make("gobeur", bones=GOBEUR, ground=False)
def gobeur(m):
    """Asleep it is a rock. Awake it is mostly mouth."""
    def warts(p, n):
        d = noise.noise(p * 7) * 0.02 + max(0, noise.noise(p * 14 + Vector((3, 1, 2)))) * 0.03 * (p.z > 0.5)
        return p + n * d
    o = m.blob([("ball", (0, 0.1, 0.56), 0.5, (1.08, 1.15, 0.72)), ("ball", (0, 0.45, 0.45), 0.32, (1.1, 1.1, 0.8)), ("ball", (0, -0.42, 0.68), 0.36, (1.3, 1.05, 0.56)), *legs(GOBEUR, 0.15, 0.6, 1.45)], "#6b675a", "stone", 0.032, 3, 4200, sculpt=warts)
    skin(m, o, tips(GOBEUR, (0, -0.85, 0.62), (0, 0.95, 0.3)))
    paint(m, lambda c: blend(blend("#3e3b30", "#77735f", (c[:, 2] - 0.15) / 0.6).mean(0) if False else "#4a4638", "#7d7965", (c[:, 2] - 0.15) / 0.6) * (0.75 + 0.5 * np.array([noise.noise(Vector(p) * 6) for p in c]))[:, None])
    # Lower jaw, full of a pale mouth.
    m.blob([("ball", (0, -0.42, 0.4), 0.36, (1.28, 1.05, 0.42)), ("ball", (0, -0.2, 0.4), 0.28, (1.2, 1, 0.5))], "#8d8468", "flesh", 0.03, 4, 900, 0.01, 8, bone="jaw")
    m.lathe([(0, 0.0), (0.3, 0.02), (0.4, 0.06), (0.41, 0.03)], (0, -0.42, 0.5), "#a8485a", "flesh", 26, scale=(1, 0.84, 1), bone="jaw")
    m.lathe([(0, 0.0), (0.3, -0.02), (0.4, -0.05), (0.41, -0.02)], (0, -0.42, 0.56), "#7e3242", "flesh", 26, scale=(1, 0.84, 1), bone="head")
    for i in range(11):
        a = -pi * (i + 0.5) / 11
        m.lathe([(0.018, 0), (0, 0.06)], (cos(a) * 0.39, -0.42 + sin(a) * 0.33, 0.54), "#d9cfae", "bone", 6, bone="jaw")
    for s in (-1, 1):
        m.ball(0.095, (s * 0.27, -0.46, 0.86), "#6b675a", "stone", 14, bone="head")
        eye(m, s * 0.29, -0.53, 0.88, 0.055, "#e0b83a", surface="dim")
        m.ball(0.022, (s * 0.3, -0.58, 0.885), "#0d0b08", "varnish", 8, (0.5, 0.5, 1.5), bone="head")
        for i in range(3):
            m.ball(0.05, (s * (0.42 + i * 0.03), -0.05 + i * 0.2, 0.62 - i * 0.07), "#8fb0a0", "dim", 10, bone="chest" if i < 1 else "spine")
    m.tube([(0, -0.38, 0.48), (0, -0.6, 0.47)], [0.09, 0.08], "#c8566a", "flesh", 10, 2, flat=0.5, bone="tongue")
    m.tube([(0, -0.6, 0.47), (0, -0.74, 0.47), (0, -0.8, 0.48)], [0.08, 0.095, 0.03], "#c8566a", "flesh", 10, 2, flat=0.5, bone="tongue2")
    r = rnd(8)
    for i in range(10):
        a, q = r.uniform(0, tau), r.uniform(0.05, 0.42)
        m.ball(r.uniform(0.05, 0.1), (cos(a) * q, 0.12 + sin(a) * q, 0.95 - q * 0.42), "#5f6a34", "plant", 9, (1.3, 1.3, 0.45), bone="spine")


ROUILLARD = many(3, (0, 0, 0.55), 0.42, 0.34, 0.58, -0.45, 0.35, 0.07, 0.62) + [("clawL", "body", (0.36, -0.5, 0.46)), ("pinchL", "clawL", (0.5, -0.86, 0.46)), ("clawR", "body", (-0.36, -0.5, 0.46)), ("pinchR", "clawR", (-0.44, -0.8, 0.44))]


@make("rouillard", bones=ROUILLARD, ground=False)
def rouillard(m):
    """It took a boiler plate for a shell, then another."""
    m.blob([("ball", (0, 0, 0.45), 0.42, (1.1, 1.15, 0.55)), ("ball", (0, -0.4, 0.42), 0.22, (1.2, 1, 0.7))], "#5c3a2a", "shell", 0.03, 4, 1100, bone="body")
    r = rnd(11)
    for i in range(9):
        a, q = i / 8 * tau if i < 8 else 0, 0.38 if i < 8 else 0.0
        m.box((0.46, 0.5, 0.03), (cos(a) * q, 0.05 + sin(a) * q * 1.1, 0.78 - q * 0.42 + (0.05 if i == 8 else r.uniform(-0.02, 0.02))), (RUST, "#8d5530", "#4f8a7c", CREAM)[i % 4], "iron" if i % 4 != 3 else "paint", 0.03, (-sin(a) * 34, cos(a) * 34, math.degrees(a) + r.uniform(-12, 12)), bone="body")
    for i in range(6):
        a = i * 1.1
        m.lathe([(0.04, 0), (0.03, 0.05), (0, 0.18)], (cos(a) * 0.24, 0.08 + sin(a) * 0.28, 0.84), RUST, "iron", 8, (sin(a) * -20, cos(a) * 20, 0), bone="body")
    for s in (-1, 1):
        m.tube([(s * 0.1, -0.55, 0.5), (s * 0.14, -0.68, 0.62), (s * 0.15, -0.73, 0.68)], [0.025, 0.018, 0.016], "#5c3a2a", "shell", 7, bone="head")
        eye(m, s * 0.15, -0.745, 0.7, 0.034, "#ff7a3a")
        for i in range(3):
            m.tube([(s * 0.04 * (i + 0.5), -0.58, 0.36), (s * 0.05 * (i + 0.5), -0.7, 0.3), (s * 0.03 * (i + 0.5), -0.72, 0.24)], [0.014, 0.01, 0.004], "#7a4a33", "shell", 6, bone="head")
    crawler_legs(m, ROUILLARD, 3, "#6b4230", "shell", 0.055)
    at = {n: Vector(p) for n, _, p in ROUILLARD}
    from things import blade
    for k, s, big in (("L", 1, 1.25), ("R", -1, 0.85)):
        a, b = at["claw" + k], at["pinch" + k]
        m.tube([a - Vector((s * 0.08, -0.12, 0)), a, (a + b) / 2 + Vector((s * 0.05, 0, 0.03)), b], [0.05, 0.062, 0.06 * big, 0.09 * big], "#6b4230", "shell", 11, bone="claw" + k)
        m.blob([("ball", b, 0.105 * big, (0.7, 1.15, 1)), ("limb", b + Vector((0, -0.05, -0.05)), b + Vector((0, -0.34 * big, -0.06)), 0.055 * big, 0.012)], "#8d5530", "iron", 0.017, 3, 420, bone="claw" + k)
        m.blob([("limb", b + Vector((0, -0.04, 0.05)), b + Vector((0, -0.2 * big, 0.12 * big)), 0.045 * big, 0.034 * big), ("limb", b + Vector((0, -0.2 * big, 0.12 * big)), b + Vector((0, -0.36 * big, 0.0)), 0.034 * big, 0.009)], "#8d5530", "iron", 0.015, 3, 320, bone="pinch" + k)


VOILE = [("body", None, (0, 0, 1.55)), ("head", "body", (0, -0.12, 1.72)), ("armL", "body", (0.26, -0.05, 1.6)), ("foreL", "armL", (0.55, -0.2, 1.35)), ("handL", "foreL", (0.62, -0.55, 1.2)), ("armR", "body", (-0.26, -0.05, 1.6)), ("foreR", "armR", (-0.55, -0.2, 1.35)), ("handR", "foreR", (-0.62, -0.55, 1.2))]
for _i in range(6):
    _a = _i / 6 * tau + 0.3
    VOILE += [(f"v{_i}a", "body", (cos(_a) * 0.2, sin(_a) * 0.16, 1.2)), (f"v{_i}b", f"v{_i}a", (cos(_a) * 0.26, sin(_a) * 0.22, 0.8)), (f"v{_i}c", f"v{_i}b", (cos(_a) * 0.28, sin(_a) * 0.25, 0.42))]


@make("voile", bones=VOILE, ground=False)
def voile(m):
    """Mist that learnt to hold a blade."""
    m.lathe([(0, 2.06), (0.13, 2.0), (0.25, 1.84), (0.31, 1.66), (0.3, 1.5), (0.24, 1.42), (0.2, 1.5), (0.1, 1.6), (0, 1.64)], (0, 0.02, 0), "#a9b8c4", "shell", 40, scale=(1, 0.86, 1), flute=0.03, bone="body")
    m.ball(0.16, (0, -0.14, 1.72), "#0f1518", "varnish", 20, (0.95, 0.8, 0.9), bone="head")
    for x, z, r in ((0, 1.75, 0.03), (-0.06, 1.71, 0.02), (0.06, 1.71, 0.02), (-0.09, 1.76, 0.014), (0.09, 1.76, 0.014)):
        eye(m, x, -0.262 + abs(x) * 0.35, z, r, "#d6f4ff")
    from things import blade
    for i in range(6):
        a = i / 6 * tau + 0.3
        c, s = cos(a), sin(a)
        for j, (z0, z1, w, b) in enumerate(((1.5, 1.2, 0.13, "a"), (1.2, 0.8, 0.15, "a"), (0.8, 0.42, 0.13, "b"), (0.42, 0.06, 0.08, "c"))):
            q0, q1 = 0.18 + 0.03 * j, 0.21 + 0.03 * j
            m.tube([(c * q0, s * q0 * 0.85, z0 + 0.01), (c * (q0 + q1) / 2 + s * 0.02, (s * (q0 + q1) / 2 - c * 0.02) * 0.85, (z0 + z1) / 2), (c * q1, s * q1 * 0.85, z1)], [w, w * 1.05, w * (0.3 if j == 3 else 1)], srgb("#9fb0be") * (1 - 0.1 * j), "cloth", 10, 3, flat=0.14, caps=False, bone=f"v{i}{b}")
    at = {n: Vector(p) for n, _, p in VOILE}
    for k, s in (("L", 1), ("R", -1)):
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.tube([a, (a + b) / 2, b], [0.04, 0.03, 0.026], "#5f6e7a", "shell", 9, bone="arm" + k)
        m.tube([b, (b + c) / 2, c], [0.028, 0.026, 0.022], "#5f6e7a", "shell", 9, bone="fore" + k)
        for i in range(3):
            e = c + Vector((s * (i - 1) * 0.07, -0.44 + abs(i - 1) * 0.1, -0.12 - 0.04 * i))
            m.tube([c, (c + e) / 2 + Vector((s * (i - 1) * 0.05, 0, 0.09)), e], [0.022, 0.018, 0.002], "#dff6ff", "crystal", 6, flat=0.5, bone="hand" + k)


AVALOIR = [("root", None, (0, 0, 0)), ("stalk", "root", (0, 0, 0.12)), ("stalk2", "stalk", (0, 0.1, 0.65)), ("head", "stalk2", (0, 0.0, 1.15))]
for _i in range(6):
    _a = _i / 6 * tau
    AVALOIR += [(f"petal{_i}", "head", (cos(_a) * 0.09, -0.12, 1.15 + sin(_a) * 0.09))]


@make("avaloir", bones=AVALOIR, ground=False)
def avaloir(m):
    r = rnd(13)
    m.tube([(0, 0, -0.1), (0, 0.02, 0.15), (0, 0.12, 0.45), (0, 0.1, 0.8), (0, 0.02, 1.1)], [0.16, 0.12, 0.08, 0.075, 0.1], "#4c6330", "plant", 14, 5)
    o = m.parts[-1]["o"]
    lib.bake(o)
    z = np.array([v.co.z for v in o.data.vertices])
    names = [b[0] for b in AVALOIR]
    w = np.zeros((len(z), len(names)))
    t = np.clip((z - 0.12) / 1.0, 0, 1)
    w[:, names.index("stalk")] = np.clip(1 - np.abs(t - 0.25) * 2.6, 0, 1)
    w[:, names.index("stalk2")] = np.clip(1 - np.abs(t - 0.7) * 2.6, 0, 1)
    w[:, names.index("head")] = np.clip((t - 0.8) * 5, 0, 1)
    w[:, names.index("root")] = np.clip(1 - t * 9, 0, 1) + 1e-4
    m.parts[-1]["weights"] = w / w.sum(1, keepdims=True)
    for i in range(7):
        a = i / 7 * tau + r.uniform(-0.2, 0.2)
        l = r.uniform(0.8, 1.2)
        m.tube([(cos(a) * 0.08, sin(a) * 0.08, 0.05), (cos(a) * l * 0.5, sin(a) * l * 0.5, 0.26), (cos(a) * l, sin(a) * l, 0.04)], [0.05, 0.17, 0.01], srgb("#5b7434") * r.uniform(0.7, 1.15), "plant", 10, 4, flat=0.12, bone="root")
    m.blob([("ball", (0, -0.04, 1.15), 0.17, (1, 0.9, 1))], "#7a3446", "flesh", 0.018, 4, 500, 0.01, 12, bone="head")
    m.lathe([(0.0, 0), (0.09, 0.0), (0.13, 0.07), (0.12, 0.08)], (0, -0.13, 1.15), "#2a0d14", "black", 20, (90, 0, 0), bone="head")
    for i in range(12):
        a = i / 12 * tau
        m.lathe([(0.012, 0), (0, 0.09)], (cos(a) * 0.115, -0.2, 1.15 + sin(a) * 0.115), "#efe3c4", "bone", 6, (90, 0, 0), bone="head")
    for i in range(6):
        a = i / 6 * tau
        c, s = cos(a), sin(a)
        p = lambda q, y: (c * q, y, 1.15 + s * q)
        m.tube([p(0.09, -0.08), p(0.3, -0.24), p(0.5, -0.2), p(0.66, -0.02)], [0.07, 0.17, 0.14, 0.01], "#c0445a" if i % 2 else "#a83650", "flesh", 12, 5, flat=0.16, bone=f"petal{i}")
        m.tube([p(0.12, -0.13), p(0.3, -0.265), p(0.48, -0.225)], [0.016, 0.012, 0.004], "#f0c060", "dim", 6, 3, bone=f"petal{i}")


# --- The keeper ---------------------------------------------------------------------------
STAG = [("hips", None, (0, 1.55, 2.75)), ("spine", "hips", (0, 0.35, 2.85)), ("chest", "spine", (0, -0.95, 2.8)), ("neck", "chest", (0, -1.6, 3.2)), ("neck2", "neck", (0, -2.0, 3.85)), ("head", "neck2", (0, -2.25, 4.4)), ("jaw", "head", (0, -2.4, 4.22)), ("tail", "hips", (0, 2.15, 2.75)), ("tail2", "tail", (0, 2.4, 2.35)),
        ("heart", "chest", (0, -0.75, 2.2)), ("plateL", "chest", (0.55, -0.6, 2.95)), ("plateR", "chest", (-0.55, -0.6, 2.95))]
for _s, _k in ((1, "L"), (-1, "R")):
    STAG += [("legF" + _k, "chest", (_s * 0.55, -1.15, 2.5)), ("shinF" + _k, "legF" + _k, (_s * 0.58, -0.95, 1.4)), ("footF" + _k, "shinF" + _k, (_s * 0.58, -1.05, 0.32)),
             ("legB" + _k, "hips", (_s * 0.52, 1.6, 2.5)), ("shinB" + _k, "legB" + _k, (_s * 0.56, 1.3, 1.55)), ("footB" + _k, "shinB" + _k, (_s * 0.56, 1.75, 0.34))]


@make("stag", bones=STAG, ground=False)
def stag(m):
    """Four metres of bells, ribs and moss around a heart that still burns."""
    IRON, DARKIRON, BONE = "#6b5a4c", "#3b3634", "#b6ab94"
    at = {n: Vector(p) for n, _, p in STAG}
    # Spine: vertebrae of cast iron.
    line = [(0, 2.15, 2.8), (0, 1.55, 3.05), (0, 0.9, 3.12), (0, 0.2, 3.12), (0, -0.5, 3.2), (0, -1.1, 3.3)]
    for i in range(16):
        t = i / 15 * (len(line) - 1)
        k = min(int(t), len(line) - 2)
        p = Vector(line[k]).lerp(Vector(line[k + 1]), t - k)
        b = "hips" if p.y > 1.1 else "spine" if p.y > -0.3 else "chest"
        m.box((0.3, 0.2, 0.26), p - Vector((0, 0, 0.13)), IRON, "iron", 0.05, (0, 0, 0), bone=b)
        m.lathe([(0.075, 0), (0.05, 0.12), (0, 0.38 + 0.12 * sin(i * 0.5))], p + Vector((0, 0, 0.08)), DARKIRON, "iron", 8, (-24, 0, 0), (0.6, 1, 1), bone=b)
    # Ribs: one can see the heart through them.
    for i in range(8):
        y = -1.25 + i * 0.29
        b = "chest" if i < 5 else "spine"
        w, d = 0.78 - abs(i - 2.5) * 0.045, 1.35 - abs(i - 2) * 0.09
        for s in (-1, 1):
            m.tube([(s * 0.12, y, 3.16), (s * w * 0.82, y - 0.04, 3.02), (s * w, y - 0.1, 2.5), (s * w * 0.8, y - 0.16, 3.16 - d), (s * 0.2, y - 0.2, 3.02 - d)], [0.075, 0.085, 0.08, 0.07, 0.04], IRON, "iron", 9, 4, flat=0.62, bone=b)
    # Hips, shoulders and belly of cable.
    m.blob([("ball", (0, 1.55, 2.7), 0.62, (0.95, 1.05, 0.9)), ("ball", (0.42, 1.55, 2.5), 0.36, (0.8, 1.1, 1.2)), ("ball", (-0.42, 1.55, 2.5), 0.36, (0.8, 1.1, 1.2)), ("limb", (0, 1.4, 2.7), (0, 0.8, 2.65), 0.4, 0.26)], DARKIRON, "iron", 0.055, 4, 1500, 0.02, 4, bone="hips")
    for s in (-1, 1):
        m.blob([("ball", (s * 0.58, -1.1, 2.6), 0.36, (0.75, 1.1, 1.25))], DARKIRON, "iron", 0.045, 4, 600, 0.015, 4, bone="chest")
        for i in range(4):
            m.tube([(s * 0.3, 1.0 - i * 0.08, 2.35 + i * 0.12), (s * (0.42 + i * 0.05), 0.3, 1.95 + i * 0.14), (s * 0.32, -0.6, 1.98 + i * 0.1)], 0.055, (DARKIRON, "#8d5530", "#26292b")[i % 3], "rubber", 8, 5, bone="spine")
    # The heart hangs in the chest.
    m.blob([("ball", (0, -0.75, 2.2), 0.34, (1, 0.95, 1.15)), ("ball", (0.14, -0.78, 2.42), 0.18), ("ball", (-0.13, -0.72, 2.4), 0.17)], "#ff5a2a", "ember", 0.04, 5, 900, 0.012, 7, bone="heart")
    for i in range(6):
        a = i / 6 * tau
        m.tube([(cos(a) * 0.12, -0.75 + sin(a) * 0.12, 1.8), (cos(a) * 0.4, -0.75 + sin(a) * 0.38, 2.1), (cos(a) * 0.32, -0.75 + sin(a) * 0.3, 2.5), (cos(a) * 0.08, -0.75 + sin(a) * 0.08, 2.68)], 0.035, DARKIRON, "iron", 8, 4, bone="heart")
    m.tube([(0, -0.75, 2.62), (0, -0.75, 3.1)], 0.06, "#8d5530", "iron", 9, 1, bone="chest")
    # Two armour plates that columns can tear off.
    for s, k in ((1, "L"), (-1, "R")):
        for i in range(4):
            y, z = -1.12 + i * 0.44, 3.12 - i * 0.03
            m.tube([(s * 0.3, y, z + 0.14), (s * 0.78, y, z - 0.08), (s * 0.98, y - 0.02, z - 0.62), (s * 0.84, y - 0.04, z - 1.22)], [0.27, 0.3, 0.29, 0.2], (CREAM, "#c6bd9f")[i % 2], "paint", 10, 4, flat=0.17, bone="plate" + k)
            m.ball(0.05, (s * 0.96, y, z - 0.3), BRASS, "brass", 10, bone="plate" + k)
            m.ball(0.045, (s * 0.99, y, z - 0.7), BRASS, "brass", 10, bone="plate" + k)
        m.tube([(s * 1.03, -1.25, 2.72), (s * 1.06, -0.45, 2.7), (s * 1.0, 0.35, 2.7)], 0.05, ORANGE, "paint", 8, 4, bone="plate" + k)
    # Neck of cables under a mane of moss.
    for i in range(9):
        a = i / 9 * tau
        c, s = cos(a), sin(a)
        for p, q, b, r0, r1 in (((0, -1.15, 3.0), (0, -1.62, 3.3), "neck", 0.33, 0.27), ((0, -1.62, 3.3), (0, -2.02, 3.9), "neck", 0.27, 0.2), ((0, -2.02, 3.9), (0, -2.25, 4.42), "neck2", 0.2, 0.15)):
            m.tube([(c * r0, p[1] + s * r0 * 0.6, p[2] + s * r0 * 0.7), (c * r1, q[1] + s * r1 * 0.6, q[2] + s * r1 * 0.7)], [0.085, 0.075], (DARKIRON, IRON, "#8d5530")[i % 3], "iron", 8, 2, bone="chest" if p[2] < 3.2 else b)
    m.blob([("limb", (0, -1.0, 3.35), (0, -1.55, 3.7), 0.24, 0.21), ("limb", (0, -1.55, 3.7), (0, -1.86, 4.2), 0.2, 0.13)], "#5c6f30", "plant", 0.045, 3, 900, 0.07, 5, bone="neck")
    # Head: a long mask of bone and iron.
    m.blob([("ball", (0, -2.35, 4.5), 0.27, (0.85, 1.05, 0.95)), ("limb", (0, -2.45, 4.46), (0, -3.02, 4.16), 0.2, 0.115), ("ball", (0, -3.03, 4.15), 0.13, (0.95, 1, 0.85))], BONE, "bone", 0.03, 4, 1300, 0.012, 5, bone="head")
    m.blob([("limb", (0, -2.42, 4.27), (0, -2.95, 4.02), 0.12, 0.075)], DARKIRON, "iron", 0.028, 3, 400, bone="jaw")
    m.box((0.12, 0.62, 0.05), (0, -2.72, 4.42), ORANGE, "paint", 0.02, (27, 0, 0), bone="head")
    for s in (-1, 1):
        m.lathe([(0.055, 0.02), (0.09, 0.0), (0.1, 0.03), (0.06, 0.05)], (s * 0.2, -2.52, 4.5), DARKIRON, "iron", 18, (90, 0, s * 62), bone="head")
        eye(m, s * 0.2, -2.53, 4.5, 0.055, "#ffb648")
        m.box((0.2, 0.06, 0.34), (s * 0.32, -2.2, 4.5), IRON, "iron", 0.02, (-14, s * 62, 0), taper=0.4, bone="head")
        m.ball(0.03, (s * 0.06, -3.13, 4.17), "#17110e", "black", 8, bone="head")
        # Antlers: girders, bent by the years, with lamps.
        A = [(s * 0.14, -2.26, 4.68), (s * 0.5, -2.12, 5.05), (s * 1.0, -1.98, 5.4), (s * 1.3, -1.98, 6.0), (s * 1.2, -2.2, 6.7), (s * 0.95, -2.4, 7.1)]
        m.tube(A, [0.12, 0.11, 0.1, 0.085, 0.06, 0.02], IRON, "iron", 9, 4, bone="head")
        for i, (dx, dy, dz) in ((1, (0.05, -0.62, 0.42)), (2, (0.12, -0.6, 0.55)), (2, (0.5, 0.18, 0.35)), (3, (0.55, -0.12, 0.55)), (3, (0.1, -0.55, 0.45)), (4, (0.42, 0.1, 0.55))):
            p = Vector(A[i])
            q = p + Vector((s * dx, dy, dz))
            m.tube([p, p.lerp(q, 0.5) + Vector((s * 0.05, 0, -0.07)), q], [0.075, 0.06, 0.012], IRON, "iron", 8, 3, bone="head")
            m.ball(0.045, p.lerp(q, 0.55) + Vector((s * 0.05, 0, 0.03)), CYAN, "glow", 8, bone="head")
        for i, y in ((2, -0.02), (3, 0.05)):
            p = Vector(A[i])
            m.tube([p, p - Vector((0, 0, 0.32))], 0.012, DARKIRON, "iron", 5, 1, bone="head")
            m.lathe([(0.03, 0), (0.07, -0.04), (0.09, -0.15), (0.13, -0.2), (0.11, -0.2), (0, -0.1)], p - Vector((0, 0, 0.3)), BRASS, "brass", 16, bone="head")
    # Legs: pistons and hooves like anvils.
    for e in "FB":
        for k, s in (("L", 1), ("R", -1)):
            a, b, c = at["leg" + e + k], at["shin" + e + k], at["foot" + e + k]
            big = 1.18 if e == "B" else 1
            m.tube([a + Vector((0, 0, 0.15)), a.lerp(b, 0.45), b], [0.26 * big, 0.2 * big, 0.14], IRON, "iron", 11, 4, bone="leg" + e + k)
            m.tube([a + Vector((s * 0.12, -0.12, 0)), b + Vector((s * 0.12, -0.06, 0.1))], 0.045, STEEL, "steel", 8, 1, bone="leg" + e + k)
            m.cyl(0.17, 0.34, (b.x - 0.17, b.y, b.z), DARKIRON, "iron", 18, 0.03, rot=(0, 90, 0), bone="shin" + e + k)
            m.tube([b, b.lerp(c, 0.5), c], [0.135, 0.1, 0.1], IRON, "iron", 10, 3, bone="shin" + e + k)
            m.tube([b + Vector((0, 0.13, -0.1)), c + Vector((0, 0.09, 0.2))], 0.035, STEEL, "steel", 7, 1, bone="shin" + e + k)
            m.ring(0.13, 0.035, b.lerp(c, 0.75), ORANGE, "paint", 16, 6, bone="shin" + e + k)
            m.box((0.36, 0.44, 0.34), (c.x, c.y - 0.07, 0), DARKIRON, "iron", 0.07, taper=0.74, bone="foot" + e + k)
            m.box((0.05, 0.3, 0.3), (c.x, c.y - 0.2, 0.02), "#17110e", "black", 0.01, taper=0.8, bone="foot" + e + k)
    m.tube([(0, 2.1, 2.85), (0, 2.4, 2.6), (0, 2.5, 2.2)], [0.1, 0.12, 0.05], "#5c6f30", "plant", 9, 4, bone="tail")
    r = rnd(21)
    for i in range(18):
        y = r.uniform(-0.9, 1.8)
        s = r.choice((-1, 1))
        z = r.uniform(0.35, 0.9)
        m.tube([(s * 0.3, y, 3.12), (s * 0.55, y, 3.0), (s * 0.62, y + 0.03, 3.0 - z)], [0.03, 0.022, 0.006], ("#5c6f30", "#71853a", "#46572a")[i % 3], "plant", 5, 3, bone="hips" if y > 1.1 else "spine" if y > -0.3 else "chest")
