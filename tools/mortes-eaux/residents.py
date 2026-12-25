"""Those who live in the other places, the merchant and the ship's cat."""
import math, random
import bmesh
import numpy as np
from mathutils import Vector, noise
from lib import SURFACES
from props import make, BRASS, DARK, IVORY, WINE, WOOD
from actors import both, mirrored, skin

PALE = "#a9aa9b"


def thick(bm, t=0.006):
    """Cloth seen from both sides."""
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=t)
    return bm


def paint(m, dabs, front=-0.02):
    """Colours the last part. dabs: (x, z, rx, rz, linear rgb, power, exponent)."""
    part = m.parts[-1]
    co = np.array([v.co for v in part["o"].data.vertices])
    out = part.get("paint")
    if out is None:
        out = np.repeat(part["tint"][None], len(co), 0)
    face = co[:, 1] < front
    for x, z, rx, rz, tint, power, k in dabs:
        w = np.exp(-(np.abs((co[:, 0] - x) / rx) ** k + np.abs((co[:, 2] - z) / rz) ** k)) * face * power
        out = out * (1 - w[:, None]) + np.array(tint) * w[:, None]
    part["paint"] = out


def chain(m, part, names, axis, cuts):
    """Weights along one direction: `cuts` are the bones' positions on it."""
    all_names = [b[0] for b in m.bones]
    me = part["o"].data
    w = np.zeros((len(me.vertices), len(all_names)))
    ax = Vector(axis)
    for v in me.vertices:
        t = v.co.dot(ax)
        i = 0
        while i < len(cuts) - 1 and t > cuts[i + 1]:
            i += 1
        span = (cuts[i + 1] - cuts[i]) if i < len(cuts) - 1 else 1
        k = max(0, min(1, (t - cuts[i]) / span)) if i < len(cuts) - 1 else 0
        k = k * k * (3 - 2 * k)
        # Each bone rules its own segment and hands over around the joint.
        near = max(0, (k - 0.62) / 0.38)
        w[v.index, all_names.index(names[i])] += 1 - near
        w[v.index, all_names.index(names[min(i + 1, len(names) - 1)])] += near
    part["weights"] = w


def hand(m, w, s, bone, tint, surface="skin", reach=0.17, thin=1.0, voxel=0.0062, faces=1500, spread=0.024):
    """A left (s = 1) or right hand hanging from the wrist, fingers down."""
    w = Vector(w)
    g = [("limb", w + Vector((0, 0, 0.05)), w + Vector((s * 0.008, -0.012, -0.05)), 0.024 * thin, 0.031 * thin)]
    for i in range(4):
        l = reach * (1 + 0.12 * (i in (1, 2)) - 0.1 * (i == 3))
        b = w + Vector((s * 0.01, -0.045 + i * spread, -0.068))
        k1 = b + Vector((s * 0.014, -0.006 + i * 0.004, -l * 0.42))
        k2 = k1 + Vector((-s * 0.008, -0.004, -l * 0.34))
        g += [("limb", b, k1, 0.0125 * thin, 0.0112 * thin), ("limb", k1, k2, 0.0112 * thin, 0.0092 * thin), ("limb", k2, k2 + Vector((-s * 0.02, -0.006, -l * 0.26)), 0.0092 * thin, 0.0035)]
    t = w + Vector((-s * 0.012, -0.036, -0.025))
    g += [("limb", t, t + Vector((-s * 0.02, -0.04, -l * 0.3)), 0.0135 * thin, 0.011 * thin), ("limb", t + Vector((-s * 0.02, -0.04, -l * 0.3)), t + Vector((-s * 0.026, -0.05, -l * 0.6)), 0.011 * thin, 0.0045)]
    return m.blob(g, tint, surface, voxel, 2, faces, 0.0012, 34, bone=bone)


# --- The Bride --------------------------------------------------------------------------
BRIDE = mirrored([
    ("hips", None, (0, 0, 0.98)), ("spine", "hips", (0, 0.01, 1.12)), ("chest", "spine", (0, 0.015, 1.3)), ("neck", "chest", (0, 0.02, 1.46)), ("head", "neck", (0, 0.0, 1.56)), ("jaw", "head", (0, -0.01, 1.585)),
    ("veil0", "head", (0, 0.1, 1.66)), ("veil1", "veil0", (0, 0.17, 1.35)), ("veil2", "veil1", (0, 0.21, 1.0)),
    ("hair0L", "head", (0.05, -0.07, 1.735)), ("hair1L", "hair0L", (0.05, -0.125, 1.45)), ("hair2L", "hair1L", (0.05, -0.13, 1.18)),
    ("armL", "chest", (0.155, 0.01, 1.42)), ("foreL", "armL", (0.31, 0.03, 1.16)), ("handL", "foreL", (0.41, -0.03, 0.89)),
    ("legL", "hips", (0.085, 0, 0.95)), ("shinL", "legL", (0.095, -0.01, 0.52)), ("footL", "shinL", (0.1, 0.02, 0.08)),
])


@make("bride", bones=BRIDE, ground=False, drown=0.35)
def bride(m):
    def gown(p, n):
        a, low = math.atan2(p.y, p.x), max(0, 0.95 - p.z)
        if abs(p.x) < 0.5 and p.z < 0.95:
            p = p + Vector((n.x, n.y, 0)) * math.sin(a * 13 + p.z * 2.2) * 0.026 * min(1, low * 2)
            h = math.hypot(p.x, p.y)
            if p.z < 0.12 and h > 0.05:
                # A rag for a hem.
                p.z = 0.1 - (0.12 - p.z) * 0.4 + 0.1 * noise.noise(Vector((math.cos(a) * 4, math.sin(a) * 4, 2))) + 0.05 * math.sin(a * 23)
        return p + n * noise.noise(p * 11) * 0.006
    dress = m.blob([("limb", (0, 0, 1.02), (0, 0.015, 1.3), 0.095, 0.108, 0.8), ("limb", (-0.11, 0.015, 1.38), (0.11, 0.015, 1.38), 0.06, 0.06), ("limb", (0, 0.0, 1.0), (0, 0.02, 0.3), 0.11, 0.27, 0.92), ("limb", (0, 0.02, 0.3), (0, 0.03, 0.1), 0.27, 0.31, 0.95)], "#b9b7a4", "cloth", 0.016, 4, 7000, 0.008, 6, sculpt=gown)
    tips = {"handL": (0.45, -0.05, 0.7), "handR": (-0.45, -0.05, 0.7), "footL": (0.1, -0.12, 0.03), "footR": (-0.1, -0.12, 0.03), "head": (0, 0, 1.8), "jaw": (0, -0.08, 1.53), "veil2": (0, 0.24, 0.7), "hair2L": (0.05, -0.13, 0.9), "hair2R": (-0.05, -0.13, 0.9)}
    skin(m, dress, tips)
    for part in m.parts:
        names = [b[0] for b in m.bones]
        for n in ("veil0", "veil1", "veil2", "hair0L", "hair1L", "hair2L", "hair0R", "hair1R", "hair2R", "jaw"):
            part["weights"][:, names.index(n)] = 0
    # Lace at the collar and a dead bouquet pinned to the waist.
    m.lathe([(0.055, 1.43), (0.075, 1.45), (0.062, 1.53), (0.055, 1.53)], (0, 0.018, 0), "#c9c5b0", "cloth", 28, flute=0.12, bone="chest")
    rnd = random.Random(3)
    for i in range(9):
        p = Vector((rnd.uniform(-0.06, 0.07), -0.11, 1.04 + rnd.uniform(-0.04, 0.05)))
        m.ball(0.02, p, rnd.choice(("#4a1c1e", "#3a2a22", "#5a4a3a")), "plant", 8, bone="spine")
        m.tube([p, p + Vector((rnd.uniform(-0.03, 0.03), -0.012, -0.13))], 0.003, "#2a3020", "plant", 4, 1, bone="spine")
    arms = m.blob([q for s in (1, -1) for q in (("limb", (s * 0.15, 0.01, 1.41), (s * 0.31, 0.03, 1.16), 0.036, 0.024), ("limb", (s * 0.31, 0.03, 1.16), (s * 0.41, -0.03, 0.89), 0.025, 0.018))], PALE, "skin", 0.008, 3, 2200, 0.003, 14)
    skin(m, arms, tips)
    legs = m.blob([q for s in (1, -1) for q in (("limb", (s * 0.085, 0, 0.93), (s * 0.095, -0.01, 0.52), 0.06, 0.04), ("limb", (s * 0.095, -0.01, 0.52), (s * 0.1, 0.02, 0.1), 0.04, 0.026))], PALE, "skin", 0.011, 3, 1600)
    skin(m, legs, tips)
    # The face she would rather you had not seen: sockets, no nose, a jaw that never stops.
    def skull(p, n):
        q = p - Vector((0, 0, 1.655))
        d = 0
        for s in (-1, 1):
            d -= 0.034 * math.exp(-((q.x - s * 0.036) ** 2 + (q.z - 0.012) ** 2) / 0.0006) * (q.y < 0)
            d -= 0.018 * math.exp(-((q.x - s * 0.06) ** 2 + (q.z + 0.045) ** 2) / 0.0012) * (q.y < 0)
        d -= 0.03 * math.exp(-(q.x ** 2 / 0.0011 + (q.z + 0.075) ** 2 / 0.0011)) * (q.y < 0)
        return p + n * d
    m.blob([("ball", (0, 0, 1.68), 0.1, (0.85, 1, 1.12)), ("limb", (0, -0.03, 1.63), (0, -0.035, 1.59), 0.062, 0.05), ("limb", (0, 0.02, 1.44), (0, 0.01, 1.58), 0.036, 0.036)], "#c2c0b0", "skin", 0.0065, 3, 4200, bone="head", sculpt=skull, wear=0.1)
    paint(m, [(s * 0.036, 1.667, 0.024, 0.024, (0.012, 0.01, 0.012), 0.96, 4) for s in (-1, 1)] + [(0, 1.575, 0.04, 0.03, (0.05, 0.006, 0.006), 0.95, 4), (0.036, 1.62, 0.006, 0.05, (0.02, 0.02, 0.02), 0.6, 2), (-0.036, 1.615, 0.006, 0.055, (0.02, 0.02, 0.02), 0.6, 2)])
    m.blob([("limb", (0.045, -0.012, 1.585), (0.02, -0.075, 1.535), 0.02, 0.022), ("limb", (-0.045, -0.012, 1.585), (-0.02, -0.075, 1.535), 0.02, 0.022), ("limb", (-0.02, -0.075, 1.535), (0.02, -0.075, 1.535), 0.022, 0.022)], "#c2c0b0", "skin", 0.006, 2, 900, bone="jaw")
    # What stretches when the jaw comes down: a throat, and strings at the corners.
    m.blob([("limb", (0, -0.026, 1.585), (0, -0.036, 1.545), 0.038, 0.038)], "#0a0405", "wet", 0.007, 2, 700, wear=0)
    chain(m, m.parts[-1], ["head", "jaw"], (0, 0, -1), [-1.6, -1.555])
    for s in (-1, 1):
        for i in range(4):
            x, y = s * (0.05 - i * 0.006), -0.03 - i * 0.014
            m.tube([(x, y, 1.6), (x * 1.02, y - 0.003, 1.575), (x * 0.96, y, 1.55)], [0.0045, 0.0022, 0.0045], "#3a0d10", "wet", 5, 4, wear=0)
            chain(m, m.parts[-1], ["head", "jaw"], (0, 0, -1), [-1.598, -1.552])
    for s in (-1, 1):
        m.ball(0.0065, (s * 0.036, -0.062, 1.667), "#f4fbff", "glow", 8, bone="head", wear=0)
    for i in range(9):
        a = math.radians(-60 + i * 15)
        x, y = math.sin(a) * 0.036, -0.045 - math.cos(a) * 0.045
        m.lathe([(0.0048, 0), (0, -0.026)], (x, y, 1.6), "#cbbf9c", "ceramic", 6, bone="head", wear=0)
        m.lathe([(0.0044, 0), (0, 0.022)], (x * 0.9, y + 0.006, 1.548), "#cbbf9c", "ceramic", 6, bone="jaw", wear=0)
    # Hair: wet ropes in front, in two halves that can be drawn like curtains, and more behind.
    for i in range(26):
        t = (i - 12.5) / 12.5
        x0, l = t * 0.075, rnd.uniform(0.52, 0.86)
        y0 = -0.085 + abs(t) ** 2 * 0.06
        pts = [(x0 * 0.35, 0.0, 1.795), (x0 * 0.9, y0 * 0.95, 1.745), (x0 * 1.12, y0 - 0.034, 1.62), (x0 * 1.2 + rnd.uniform(-0.01, 0.01), y0 - 0.05, 1.45), (x0 * 1.3 + rnd.uniform(-0.02, 0.02), y0 - 0.055, 1.72 - l * 0.75), (x0 * 1.2 + rnd.uniform(-0.03, 0.03), y0 - 0.045, 1.72 - l)]
        m.tube(pts, [0.012, 0.016, 0.015, 0.013, 0.009, 0.0015], "#0b0a0c", "wet", 6, 4, flat=0.55, wear=0)
        chain(m, m.parts[-1], ["head"] + [f"hair{j}{'L' if t > 0 else 'R'}" for j in range(3)], (0, 0, -1), [-1.8, -1.745, -1.45, -1.18])
    for i in range(24):
        a = math.radians(-100 + i * 200 / 23)
        x0, y0, l = math.sin(a) * 0.098, 0.012 + math.cos(a) * 0.1, rnd.uniform(0.7, 1.0)
        m.tube([(x0 * 0.3, 0.02, 1.8), (x0, y0, 1.72), (x0 * 1.1, y0 + 0.02, 1.52), (x0 * 1.15, y0 + 0.055, 1.25), (x0 * 1.1 + rnd.uniform(-0.03, 0.03), y0 + 0.075, 1.72 - l)], [0.014, 0.022, 0.02, 0.016, 0.002], "#0b0a0c", "wet", 6, 4, flat=0.5, wear=0)
        chain(m, m.parts[-1], ["head", "veil0", "veil1", "veil2"], (0, 0, -1), [-1.8, -1.68, -1.35, -1.0])
    # Veil: torn gauze from a crown of wire flowers.
    bm = bmesh.new()
    rows = []
    for j in range(15):
        z = 1.79 - j * 0.082
        r = 0.115 + 0.03 * j ** 0.8 * 0.55
        rows.append([bm.verts.new((math.sin(a) * r * (1 + 0.07 * math.sin(k * 2.3 + j * 0.3)), 0.015 + math.cos(a) * r + 0.012 * j * 0.6, z - (0.12 * noise.noise(Vector((k * 0.9, 0, 0))) if j == 14 else 0))) for k, a in ((k, math.radians(-115 + k * 230 / 26)) for k in range(27))])
    for p, q in zip(rows, rows[1:]):
        for k in range(26):
            if noise.noise(Vector((k * 0.45, rows.index(p) * 0.4, 5))) < 0.33:
                bm.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
    m.add(thick(bm, 0.003), "#a3a797", "cloth", soft=True, wear=0)
    chain(m, m.parts[-1], ["head", "veil0", "veil1", "veil2"], (0, 0, -1), [-1.8, -1.68, -1.35, -1.0])
    for i in range(13):
        a = math.radians(-120 + i * 20)
        p = Vector((math.sin(a) * 0.112, 0.01 - math.cos(a) * -0.112, 1.765))
        m.ball(0.017, p, rnd.choice(("#cfc8b0", "#8a7f6a", "#5a3a3a")), "paper", 7, (1, 1, 0.7), bone="head")
    m.ring(0.112, 0.004, (0, 0.01, 1.76), "#7d6a3a", "gold", 30, 5, bone="head")

    def side(s, k):
        hand(m, (s * 0.41, -0.03, 0.89), s, "hand" + k, PALE, reach=0.19, thin=0.86)
        m.blob([("limb", (s * 0.1, 0.035, 0.05), (s * 0.105, -0.12, 0.025), 0.032, 0.024), ("limb", (s * 0.1, 0.02, 0.1), (s * 0.1, 0.03, 0.04), 0.027, 0.03)], PALE, "skin", 0.008, 2, 500, bone="foot" + k)
    both(side)
    m.ring(0.0108, 0.0028, (0.407, -0.026, 0.79), "#d9a94e", "gold", 12, 5, bone="handL")


# --- The Watcher ----------------------------------------------------------------------------
WATCHER = mirrored([
    ("hips", None, (0, 0, 1.18)), ("spine", "hips", (0, 0, 1.36)), ("chest", "spine", (0, 0.015, 1.62)), ("neck", "chest", (0, 0.02, 1.9)), ("head", "neck", (0, -0.02, 2.06)), ("eye", "head", (0, -0.02, 2.24)),
    ("armL", "chest", (0.2, 0.01, 1.82)), ("foreL", "armL", (0.36, 0.04, 1.4)), ("handL", "foreL", (0.46, -0.02, 0.96)),
    ("legL", "hips", (0.1, 0, 1.14)), ("shinL", "legL", (0.115, -0.015, 0.63)), ("footL", "shinL", (0.12, 0.02, 0.1)),
])


@make("watcher", bones=WATCHER, ground=False, drown=0.3)
def watcher(m):
    def coat(p, n):
        a, low = math.atan2(p.y, p.x), max(0, 1.25 - p.z)
        if abs(p.x) < 0.4 and p.z < 1.25:
            p = p + Vector((n.x, n.y, 0)) * math.sin(a * 9 + p.z) * 0.024 * min(1, low * 1.6)
            if p.z < 0.52:
                p.z = 0.52 - (0.52 - p.z) * 0.5 + 0.05 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, 4)))
        return p + n * noise.noise(p * 10) * 0.005
    body = m.blob([("limb", (0, 0, 1.2), (0, 0.015, 1.62), 0.125, 0.155, 0.78), ("limb", (-0.16, 0.015, 1.81), (0.16, 0.015, 1.81), 0.082, 0.082), ("limb", (0, 0.01, 1.6), (0, 0.03, 1.84), 0.155, 0.12, 0.8), ("limb", (0, 0, 1.2), (0, 0.01, 0.5), 0.145, 0.24, 0.85),
                   *[q for s in (1, -1) for q in (("limb", (s * 0.19, 0.01, 1.81), (s * 0.36, 0.04, 1.4), 0.072, 0.054), ("limb", (s * 0.36, 0.04, 1.4), (s * 0.45, -0.01, 1.03), 0.054, 0.062))]], "#b7bbb0", "cloth", 0.0155, 4, 7600, 0.007, 6, (1, 1, 0.5), sculpt=coat)
    tips = {"handL": (0.5, -0.05, 0.7), "handR": (-0.5, -0.05, 0.7), "footL": (0.12, -0.14, 0.04), "footR": (-0.12, -0.14, 0.04), "head": (0, 0, 2.5), "eye": (0, -0.1, 2.24)}
    skin(m, body, tips)
    # Rubber apron, soaked down the front.
    bm = bmesh.new()
    rows = []
    for j in range(13):
        z = 1.7 - j * 0.09
        w = 0.1 + 0.075 * min(1, j / 4)
        rows.append([bm.verts.new((w * k / 4, -0.135 - 0.035 * min(1, j / 9) - 0.055 * (1 - (k / 4) ** 2) + 0.01 * math.sin(k * 2 + j), z)) for k in range(-4, 5)])
    for p, q in zip(rows, rows[1:]):
        for k in range(8):
            bm.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
    m.add(bm, "#6d7263", "wet", soft=True, wear=0)
    me = m.parts[-1]["o"].data
    co = np.array([v.co for v in me.vertices])
    stain = np.clip(np.array([noise.noise(Vector((c[0] * 9, c[2] * 5, 1))) for c in co]) * 2.4 + 0.35 + (co[:, 2] < 1.2) * 0.25, 0, 1)[:, None]
    m.parts[-1]["paint"] = np.repeat(m.parts[-1]["tint"][None], len(co), 0) * (1 - stain) + np.array((0.075, 0.008, 0.008)) * stain
    chain(m, m.parts[-1], ["chest", "spine", "hips"], (0, 0, -1), [-1.75, -1.45, -1.2])
    for s in (-1, 1):
        m.tube([(s * 0.09, -0.14, 1.69), (s * 0.075, -0.06, 1.89), (s * 0.03, 0.09, 1.9)], 0.009, "#3a3a32", "leather", 6, 3, bone="chest")
    # Neck clamp, then the lantern room he has for a head.
    m.lathe([(0.05, 1.86), (0.046, 1.98), (0.06, 2.0), (0.12, 2.02), (0.155, 2.045), (0.155, 2.075), (0.0, 2.075)], (0, 0.0, 0), BRASS, "brass", 28, bone="neck")
    m.lathe([(0, 2.42), (0.165, 2.42), (0.17, 2.445), (0.14, 2.48), (0.06, 2.53), (0.03, 2.55), (0.035, 2.58), (0, 2.6)], (0, -0.02, 0), BRASS, "brass", 32, bone="head")
    m.lathe([(0, 2.06), (0.16, 2.06), (0.17, 2.075), (0.165, 2.1), (0, 2.1)], (0, -0.02, 0), BRASS, "brass", 32, bone="head")
    for i in range(6):
        a = i / 6 * math.tau + math.pi / 6
        m.tube([(math.cos(a) * 0.158, -0.02 + math.sin(a) * 0.158, 2.09), (math.cos(a) * 0.17, -0.02 + math.sin(a) * 0.17, 2.25), (math.cos(a) * 0.158, -0.02 + math.sin(a) * 0.158, 2.43)], 0.0085, BRASS, "gold", 7, 3, bone="head")
    # Fresnel rings front and sides: glass steps around a bull's-eye.
    for rx, deep in ((0, 1), (62, 0.9), (-62, 0.9), (124, 0.9), (-124, 0.9)):
        t = math.radians(rx)
        c = Vector((math.sin(t) * 0.118, -0.02 - math.cos(t) * 0.118, 2.255))
        for k, r in enumerate((0.052, 0.078, 0.102, 0.126)):
            m.lathe([(r - 0.011, 0), (r - 0.008, 0.017 - k * 0.003), (r + 0.011, 0.004 - k * 0.006), (r + 0.011, -0.004)], c, "#dfeee2", "visor", 30, (90, 0, rx), scale=(0.72, 1, 1), bone="head", wear=0)
    m.ball(0.083, (0, -0.02, 2.245), "#d9d2c2", "wet", 28, bone="eye", wear=0)
    m.lathe([(0, 0.0045), (0.028, 0.003), (0.041, -0.004)], (0, -0.1015, 2.245), "#3f6a62", "visor", 26, (90, 0, 0), bone="eye", wear=0)
    m.lathe([(0, 0.007), (0.013, 0.006), (0.018, 0.002)], (0, -0.1015, 2.245), "#020202", "black", 20, (90, 0, 0), bone="eye", wear=0)
    rnd = random.Random(5)
    for i in range(14):
        a = i / 14 * math.tau
        pts = []
        for j in range(4):
            r = math.radians(34 + j * 17)
            b = a + rnd.uniform(-0.2, 0.2) * j
            pts.append((math.cos(b) * math.sin(r) * 0.0838, -0.02 - math.cos(r) * 0.0838, 2.245 + math.sin(b) * math.sin(r) * 0.0838))
        m.tube(pts, [0.0008, 0.0013, 0.0016, 0.002], "#7c1512", "wet", 4, 2, bone="eye", wear=0)

    def side(s, k):
        m.ring(0.058, 0.011, (s * 0.455, -0.013, 1.02), "#6d7263", "wet", 22, 6, (0, s * -13, 0), bone="fore" + k)
        hand(m, (s * 0.46, -0.02, 0.96), s, "hand" + k, "#6e2620", "wet", reach=0.2, thin=1.05)
        for i in range(4):
            b = Vector((s * 0.462, -0.077 + i * 0.026, 0.71 - 0.02 * (i in (1, 2))))
            m.tube([b, b + Vector((-s * 0.012, -0.004, -0.13))], [0.0055, 0.0008], "#c9d0cc", "silver", 5, 1, bone="hand" + k, flat=0.35)
        l = m.blob([("limb", (s * 0.1, 0, 1.12), (s * 0.115, -0.015, 0.63), 0.07, 0.05), ("limb", (s * 0.115, -0.015, 0.63), (s * 0.12, 0.02, 0.12), 0.05, 0.042)], "#23282a", "cloth", 0.013, 4, 1100, 0.006, 8)
        skin(m, l, tips)
        m.blob([("limb", (s * 0.12, 0.05, 0.055), (s * 0.125, -0.13, 0.042), 0.055, 0.046), ("limb", (s * 0.12, 0.02, 0.14), (s * 0.12, 0.03, 0.06), 0.05, 0.055)], "#d2d2c4", "wet", 0.011, 3, 600, bone="foot" + k)
    both(side)


# --- The Arms: they hang from ceilings like an anemone ----------------------------------------
ARMS = [("base", None, (0, 0, 0))]
for i in range(9):
    a, r = i / 9 * math.tau, 0.2 if i % 2 else 0.13
    x, y, l = math.cos(a) * r, math.sin(a) * r, 0.5 + 0.09 * (i * 5 % 4)
    ARMS += [(f"a{i}", "base", (x, y, -0.05)), (f"b{i}", f"a{i}", (x * 1.2, y * 1.2, -0.05 - l)), (f"c{i}", f"b{i}", (x * 1.2, y * 1.2, -0.05 - l * 1.9))]


@make("arms", bones=ARMS, ground=False, drown=0.15)
def arms(m):
    rnd = random.Random(8)
    m.blob([("ball", (0, 0, 0.02), 0.34, (1, 1, 0.3)), *[("ball", (math.cos(i * 0.9) * 0.3, math.sin(i * 0.9) * 0.3, 0.01), rnd.uniform(0.09, 0.17), (1, 1, 0.5)) for i in range(7)]], "#6d4a44", "skin", 0.018, 3, 2200, 0.02, 9, bone="base")
    # A puckered mouth in the middle, ringed with finger bones.
    m.ring(0.075, 0.03, (0, 0, -0.1), "#5a1e20", "wet", 26, 8, bone="base", wear=0)
    m.lathe([(0, 0), (0.07, 0)], (0, 0, -0.098), "#050202", "black", 20, bone="base", wear=0)
    for i in range(14):
        t = i / 14 * math.tau
        m.tube([(math.cos(t) * 0.075, math.sin(t) * 0.075, -0.115), (math.cos(t) * 0.05, math.sin(t) * 0.05, -0.15), (math.cos(t) * 0.022, math.sin(t) * 0.022, -0.155)], [0.008, 0.0065, 0.002], "#cbbf9c", "ceramic", 5, 2, bone="base", wear=0)
    at = {n: Vector(p) for n, _, p in ARMS}
    for i in range(9):
        p, q, w = at[f"a{i}"], at[f"b{i}"], at[f"c{i}"]
        tint = ("#a3a192", "#948f83", "#aaa399", "#8a8a80")[i % 4]
        m.blob([("limb", p + Vector((0, 0, 0.05)), q, 0.055, 0.036), ("ball", q, 0.041), ("limb", q, w, 0.037, 0.024)], tint, "skin", 0.0095, 3, 900, 0.004, 12)
        chain(m, m.parts[-1], [f"a{i}", f"b{i}", f"c{i}"], (0, 0, -1), [-p.z, -q.z, -w.z])
        hand(m, w, 1 if i % 2 else -1, f"c{i}", tint, reach=0.16, thin=1.0, voxel=0.0075, faces=800)
        if i in (2, 5, 6):
            # Somebody's cuff, somebody's watch.
            m.ring(0.031, 0.012, w + Vector((0, 0, 0.07)), ("#1d2733", BRASS, "#c9c5b0")[i % 3], ("cloth", "gold", "cloth")[i % 3], 18, 6, bone=f"b{i}")


# --- Big-Head -------------------------------------------------------------------------------------
MASK = mirrored([
    ("hips", None, (0, 0, 0.8)), ("spine", "hips", (0, 0, 0.92)), ("chest", "spine", (0, 0, 1.1)), ("head", "chest", (0, 0, 1.3)), ("jaw", "head", (0, 0.12, 1.62)),
    ("armL", "chest", (0.2, 0, 1.22)), ("foreL", "armL", (0.36, 0.02, 0.98)), ("handL", "foreL", (0.44, -0.05, 0.72)),
    ("legL", "hips", (0.1, 0, 0.77)), ("shinL", "legL", (0.11, -0.01, 0.43)), ("footL", "shinL", (0.115, 0.01, 0.08)),
])


@make("mask", bones=MASK, ground=False, drown=0.25)
def big_head(m):
    tips = {"handL": (0.47, -0.07, 0.58), "handR": (-0.47, -0.07, 0.58), "footL": (0.12, -0.15, 0.03), "footR": (-0.12, -0.15, 0.03), "head": (0, 0, 2.3), "jaw": (0, -0.4, 1.5)}
    suit = m.blob([("limb", (0, 0, 0.8), (0, 0, 1.12), 0.165, 0.165, 0.8), ("ball", (0, -0.05, 0.93), 0.17, (1, 0.9, 1)), ("limb", (-0.14, 0, 1.21), (0.14, 0, 1.21), 0.082, 0.082),
                   *[q for s in (1, -1) for q in (("limb", (s * 0.19, 0, 1.21), (s * 0.36, 0.02, 0.98), 0.075, 0.056), ("limb", (s * 0.36, 0.02, 0.98), (s * 0.43, -0.04, 0.77), 0.056, 0.056))],
                   *[q for s in (1, -1) for q in (("limb", (s * 0.1, 0, 0.76), (s * 0.11, -0.01, 0.43), 0.09, 0.07), ("limb", (s * 0.11, -0.01, 0.43), (s * 0.115, 0.01, 0.12), 0.07, 0.066))]], "#4a2036", "cloth", 0.0145, 4, 6200, 0.007, 7)
    skin(m, suit, tips)
    names = [b[0] for b in m.bones]
    m.parts[-1]["weights"][:, names.index("jaw")] = 0
    m.cushion((0.2, 0.1, 0.36), (0, -0.165, 0.86), "#c9b887", "cloth", 0.6, bone="spine")
    for i in range(4):
        m.ball(0.014, (0, -0.222 + abs(i - 1.5) * 0.008, 0.92 + i * 0.075), BRASS, "gold", 10, (1, 0.5, 1), bone="spine" if i < 2 else "chest")
    for s in (-1, 1):
        m.cushion((0.14, 0.05, 0.1), (s * 0.075, -0.19, 1.19), "#a32e2a", "velvet", 0.7, (0, s * 14, 0), bone="chest")
    m.ball(0.03, (0, -0.2, 1.235), "#a32e2a", "velvet", 12, bone="chest")
    # The head: papier-mache, painted, seams showing. The upper half carries the grin's teeth.
    c = Vector((0, -0.02, 1.8))

    def carve(p, n):
        q = p - c
        d = 0.012 * noise.noise(p * 7)
        for s in (-1, 1):
            d += 0.09 * math.exp(-((q.x - s * 0.27) ** 2 / 0.018 + (q.z + 0.06) ** 2 / 0.016)) * (q.y < 0)
            d -= 0.05 * math.exp(-((q.x - s * 0.17) ** 2 / 0.008 + (q.z - 0.12) ** 2 / 0.006)) * (q.y < 0)
        return p + n * d
    m.blob([("ball", c + Vector((0, 0, 0.04)), 0.47, (0.96, 0.92, 1.0)), ("ball", c + Vector((0, -0.44, 0.0)), 0.115, (1.05, 1, 0.95)), ("limb", c + Vector((-0.26, -0.33, 0.24)), c + Vector((0.26, -0.33, 0.24)), 0.055, 0.055)], "#d9c3a2", "paper", 0.0235, 4, 5200, bone="head", sculpt=carve, wear=0.7)
    # Cut the lower part away for the jaw.
    me = m.parts[-1]["o"].data
    b = bmesh.new()
    b.from_mesh(me)
    bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=c + Vector((0, 0, -0.17)), plane_no=Vector((0, -0.12, 1)).normalized(), clear_inner=True)
    b.to_mesh(me)
    b.free()
    me.shade_smooth()
    paint(m, [(s * 0.27, 1.74, 0.1, 0.09, (0.55, 0.09, 0.07), 0.8, 2) for s in (-1, 1)] + [(0, 1.8, 0.09, 0.08, (0.5, 0.06, 0.05), 0.75, 2)] + [(s * 0.17, 1.93, 0.115, 0.085, (0.1, 0.16, 0.24), 0.55, 2) for s in (-1, 1)])
    def chin(p, n):
        return p + n * 0.01 * noise.noise(p * 8)
    m.blob([("ball", c + Vector((0, 0.0, 0.0)), 0.455, (0.96, 0.92, 1.0)), ("ball", c + Vector((0, -0.32, -0.33)), 0.14, (1.3, 0.9, 0.8))], "#d9c3a2", "paper", 0.0235, 4, 4200, bone="jaw", sculpt=chin, wear=0.7)
    me = m.parts[-1]["o"].data
    b = bmesh.new()
    b.from_mesh(me)
    bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=c + Vector((0, 0, -0.185)), plane_no=Vector((0, -0.12, 1)).normalized(), clear_outer=True)
    b.to_mesh(me)
    b.free()
    me.shade_smooth()
    # Inside: black felt, and between the teeth, someone looking out.
    m.ball(0.4, c + Vector((0, 0.02, -0.08)), "#070404", "black", 22, (0.94, 0.9, 0.9), bone="head", wear=0)
    for s in (-1, 1):
        m.ball(0.026, c + Vector((s * 0.062, -0.365, -0.185)), "#e4dccb", "wet", 12, bone="head", wear=0)
        m.ball(0.011, c + Vector((s * 0.06, -0.387, -0.185)), "#050404", "wet", 8, bone="head", wear=0)
        m.ball(0.092, c + Vector((s * 0.17, -0.375, 0.11)), "#eee6d2", "ceramic", 22, (1.15, 0.5, 0.9), bone="head", wear=0)
        m.ball(0.036, c + Vector((s * 0.155, -0.418, 0.1)), "#231811", "ceramic", 16, (1, 0.35, 1), bone="head", wear=0)
        m.ball(0.01, c + Vector((s * 0.168, -0.43, 0.115)), "#fff6e6", "glow", 8, bone="head", wear=0)
        m.tube([c + Vector((s * 0.05, -0.43, 0.2)), c + Vector((s * 0.17, -0.44, 0.26)), c + Vector((s * 0.3, -0.35, 0.19))], [0.012, 0.03, 0.008], "#1d1210", "cloth", 8, 4, bone="head")
        m.ball(0.075, c + Vector((s * 0.47, 0.0, 0.0)), "#d9c3a2", "paper", 14, (0.5, 1, 1.35), bone="head")
        for i in range(8):
            m.ball(0.095, c + Vector((s * (0.4 + 0.05 * math.sin(i)), 0.1 + 0.05 * math.cos(i * 2), 0.02 + i * 0.05)), "#7a2f14", "cloth", 9, (0.7, 1.3, 0.8), bone="head")
    for i in range(15):
        a = math.radians(-56 + i * 8)
        x, y = math.sin(a) * 0.4, -math.cos(a) * 0.4
        m.box((0.052, 0.022, 0.075), c + Vector((x, y - 0.012, -0.225 + 0.08 * abs(math.sin(a)) ** 2)), IVORY, "ceramic", 0.008, (0, 0, math.degrees(a)), bone="head", wear=0.3)
        m.box((0.05, 0.02, 0.055), c + Vector((x * 0.98, y * 0.985 - 0.012, -0.262 + 0.07 * abs(math.sin(a)) ** 2)), IVORY, "ceramic", 0.008, (0, 0, math.degrees(a)), bone="jaw", wear=0.3)
    for z, bone in ((-0.125, "head"), (-0.275, "jaw")):
        m.tube([c + Vector((math.sin(a) * 0.425, -math.cos(a) * 0.415 - 0.015, z + 0.1 * math.sin(a) ** 2)) for a in [math.radians(-64 + i * 16) for i in range(9)]], [0.006, 0.02, 0.026, 0.028, 0.028, 0.028, 0.026, 0.02, 0.006], "#8f201c", "ceramic", 9, 3, bone=bone, wear=0.4)
    m.lathe([(0.36, 0), (0.36, 0.02), (0.2, 0.03), (0.185, 0.3), (0, 0.31)], c + Vector((0.07, 0.03, 0.44)), "#1a1418", "velvet", 32, (0, 11, 0), bone="head")
    m.ring(0.198, 0.016, c + Vector((0.083, 0.03, 0.505)), "#a32e2a", "velvet", 32, 6, (0, 11, 0), bone="head")

    def side(s, k):
        m.ring(0.06, 0.02, (s * 0.435, -0.043, 0.765), IVORY, "cloth", 22, 7, (0, s * -16, 0), bone="fore" + k)
        w = Vector((s * 0.44, -0.05, 0.72))
        g = [("limb", w, w + Vector((s * 0.008, -0.01, -0.055)), 0.042, 0.047)]
        for i in range(3):
            b0 = w + Vector((s * 0.008, -0.045 + i * 0.037, -0.08))
            g += [("limb", b0, b0 + Vector((s * 0.008, -0.012, -0.06)), 0.021, 0.018)]
        g += [("limb", w + Vector((-s * 0.01, -0.045, -0.03)), w + Vector((-s * 0.03, -0.08, -0.075)), 0.02, 0.017)]
        m.blob(g, "#d9d4c4", "cloth", 0.0085, 3, 900, bone="hand" + k)
        m.blob([("limb", (s * 0.115, 0.04, 0.055), (s * 0.13, -0.15, 0.05), 0.058, 0.068), ("limb", (s * 0.115, 0.01, 0.13), (s * 0.115, 0.02, 0.06), 0.052, 0.058)], "#17110f", "wet", 0.0115, 3, 700, bone="foot" + k)
        m.cushion((0.14, 0.2, 0.05), (s * 0.12, -0.02, 0.1), IVORY, "cloth", 0.6, bone="foot" + k)
    both(side)


# --- Doll-crabs ---------------------------------------------------------------------------------------
CRAB = [("body", None, (0, 0, 0.12)), ("clawL", "body", (0.07, -0.08, 0.1)), ("clawR", "body", (-0.07, -0.08, 0.1))]
for s, k in ((1, "L"), (-1, "R")):
    for i in range(3):
        y = -0.03 + i * 0.05
        CRAB += [(f"leg{k}{i}", "body", (s * 0.075, y, 0.1)), (f"tip{k}{i}", f"leg{k}{i}", (s * 0.19, y + (i - 1) * 0.05, 0.15))]


@make("crab", bones=CRAB, ground=False, drown=0.1)
def crab(m):
    shell, white = "#8a4a32", "#e2d8c8"
    m.blob([("ball", (0, 0.0, 0.1), 0.085, (1, 1.05, 0.55)), ("ball", (0, -0.06, 0.1), 0.05, (1.3, 0.8, 0.7))], shell, "coral", 0.0085, 3, 900, 0.004, 26, bone="body")
    # The head it lives in, tipped back so that the face looks up at you.
    h = Vector((0, 0.035, 0.215))
    up = Vector((0, 0.5, 0.866))

    def features(p, n):
        q = p - h
        f = Vector((q.x, 0, 0))
        front = q.dot(Vector((0, -0.866, 0.5)))
        v = q.dot(up)
        d = 0
        if front > 0:
            for s in (-1, 1):
                d -= 0.018 * math.exp(-((q.x - s * 0.043) ** 2 + (v - 0.0) ** 2) / 0.00055)
                d += 0.01 * math.exp(-((q.x - s * 0.06) ** 2 + (v + 0.045) ** 2) / 0.0011)
            d += 0.016 * math.exp(-(q.x ** 2 / 0.0002 + (v + 0.03) ** 2 / 0.0004))
        return p + n * d
    m.blob([("ball", h, 0.125, (0.97, 0.97, 1.0)), ("ball", h - up * 0.045 + Vector((0, -0.02, -0.01)), 0.1)], white, "ceramic", 0.0062, 4, 3400, bone="body", sculpt=features, wear=0.1)
    out = Vector((0, -0.866, 0.5))
    for s in (-1, 1):
        e = h + Vector((s * 0.043, 0, 0)) + out * 0.1
        if s > 0:
            m.ball(0.02, e, "#c9d6d8", "wet", 12, bone="body", wear=0)
            m.ball(0.0095, e + out * 0.0135, "#04060a", "wet", 8, bone="body", wear=0)
        else:
            # The other eye is missing; stalks come out of it.
            m.ball(0.0215, e, "#050303", "black", 12, bone="body", wear=0)
            for dx in (-0.006, 0.008):
                m.tube([e, e + out * 0.03 + Vector((dx, 0, 0.012)), e + out * 0.042 + Vector((dx * 2.2, 0, 0.034))], [0.004, 0.0035, 0.003], shell, "coral", 5, 3, bone="body", wear=0)
                m.ball(0.0065, e + out * 0.043 + Vector((dx * 2.2, 0, 0.037)), "#050404", "wet", 8, bone="body", wear=0)
        m.tube([e + up * 0.027 + Vector((-s * 0.02, 0, 0)) + out * 0.012, e + up * 0.035 + out * 0.01, e + up * 0.025 + Vector((s * 0.022, 0, 0))], [0.001, 0.0032, 0.001], "#3a2418", "ceramic", 5, 3, bone="body", wear=0)
    lip = h + out * 0.117 - up * 0.062
    m.tube([lip + Vector((-0.02, 0, 0)) + up * 0.004, lip + out * 0.005, lip + Vector((0.02, 0, 0)) + up * 0.004], [0.002, 0.0065, 0.002], "#a32a2a", "ceramic", 6, 3, bone="body", wear=0)
    rnd = random.Random(12)
    for i in range(15):
        a = i / 15 * math.tau
        side = Vector((math.cos(a), 0, 0)) + Vector((0, 0.866, -0.5)) * 0.55 * abs(math.sin(a)) + up * 0.85 * (0.4 + 0.6 * abs(math.sin(a)))
        p = h + side.normalized() * 0.118
        m.tube([p, p + side.normalized() * 0.018 + Vector((0, 0.03, -0.02)), p + Vector((rnd.uniform(-0.02, 0.02), 0.06, -0.09))], [0.022, 0.02, 0.003], "#b98a3c", "cloth", 6, 3, bone="body", wear=0)
    at = {n: Vector(p) for n, _, p in CRAB}
    for s, k in ((1, "L"), (-1, "R")):
        for i in range(3):
            a, b = at[f"leg{k}{i}"], at[f"tip{k}{i}"]
            m.tube([a, (a + b) / 2 + Vector((0, 0, 0.014)), b], [0.016, 0.017, 0.012], shell, "coral", 7, 2, bone=f"leg{k}{i}")
            e = Vector((s * 0.285, b.y + (i - 1) * 0.045, 0.0))
            m.tube([b, (b + e) / 2 + Vector((s * 0.012, 0, 0.02)), e], [0.013, 0.01, 0.002], "#a55c3c", "coral", 7, 3, bone=f"tip{k}{i}")
            m.ball(0.0145, b, shell, "coral", 8, bone=f"tip{k}{i}")
        c = at[f"claw{k}"]
        m.tube([c, c + Vector((s * 0.05, -0.045, 0.02)), c + Vector((s * 0.03, -0.1, 0.01))], [0.016, 0.017, 0.015], shell, "coral", 7, 3, bone=f"claw{k}")
        big = 1.25 if s > 0 else 0.85
        q = c + Vector((s * 0.022, -0.125, 0.012))
        m.blob([("ball", q, 0.03 * big, (0.7, 1.1, 0.85)), ("limb", q + Vector((0, -0.02, 0.012)), q + Vector((-s * 0.012, -0.075 * big, 0.006)), 0.013 * big, 0.003), ("limb", q + Vector((0, -0.015, -0.014)), q + Vector((-s * 0.008, -0.065 * big, -0.004)), 0.011 * big, 0.003)], "#a55c3c", "coral", 0.0062, 2, 500, bone=f"claw{k}")


# --- The Merchant ----------------------------------------------------------------------------------------
MERCHANT = mirrored([
    ("hips", None, (0, 0, 0.9)), ("chest", "hips", (0, 0.02, 1.3)), ("head", "chest", (0, -0.03, 1.72)), ("jaw", "head", (0, -0.04, 1.76)), ("lure0", "head", (0, -0.06, 2.05)), ("lure1", "lure0", (0, -0.34, 2.22)), ("lure2", "lure1", (0, -0.55, 2.02)),
    ("armL", "chest", (0.24, 0.0, 1.55)), ("foreL", "armL", (0.5, 0.02, 1.22)), ("handL", "foreL", (0.44, -0.36, 1.06)),
    ("brasL", "chest", (0.2, 0.05, 1.36)), ("avantL", "brasL", (0.44, 0.06, 1.04)), ("mainL", "avantL", (0.4, -0.3, 0.9)),
])


@make("merchant", bones=MERCHANT, ground=False, drown=0.3)
def merchant(m):
    cloak = "#2a2a26"

    def rags(p, n):
        a = math.atan2(p.y, p.x)
        return p + Vector((n.x, n.y, 0)) * math.sin(a * 12 + p.z * 3) * 0.02 * min(1, max(0, 1.45 - p.z) * 2) + n * noise.noise(p * 8) * 0.012
    m.blob([("limb", (0, 0.03, 0.35), (0, 0.02, 1.2), 0.42, 0.29, 0.85), ("limb", (0, 0.02, 1.2), (0, 0.03, 1.55), 0.29, 0.2, 0.85), ("limb", (-0.2, 0.03, 1.55), (0.2, 0.03, 1.55), 0.12, 0.12)], cloak, "cloth", 0.022, 4, 5200, sculpt=rags)
    names = [b[0] for b in m.bones]
    chain(m, m.parts[-1], ["hips", "chest"], (0, 0, 1), [0.9, 1.35])
    # The hood: a deep shell, open in front, nothing much inside but teeth.
    bm = bmesh.new()
    rows = []
    for j in range(12):
        t = j / 11
        r = 0.2 + 0.075 * math.sin(t * 2.2)
        y = 0.2 - t * 0.42
        rows.append([bm.verts.new((math.cos(a) * r * (0.92 + 0.1 * t), y + 0.03 * math.sin(a * 3 + j) - 0.05 * (math.sin(a) > 0.8) * t, 1.86 + math.sin(a) * r * 1.18 + 0.05 * (1 - t) * math.sin(a) + 0.012 * noise.noise(Vector((k, j * 0.7, 0))))) for k, a in ((k, math.radians(-58 + k * 296 / 26)) for k in range(27))])
    for p, q in zip(rows, rows[1:]):
        for k in range(26):
            bm.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
    bm.faces.new(rows[0])
    m.add(thick(bm, 0.014), cloak, "cloth", soft=True, wear=0.3, bone="head")
    m.blob([("ball", (0, 0.07, 1.86), 0.17, (0.95, 0.8, 1.1)), ("limb", (0, 0.05, 1.55), (0, 0.05, 1.75), 0.09, 0.08), ("ball", (0, -0.02, 1.79), 0.115, (1.15, 0.9, 0.62))], "#5c665c", "skin", 0.011, 4, 2600, 0.004, 14, bone="head", wear=0.2)
    m.ball(0.1, (0, -0.045, 1.755), "#0a0505", "black", 18, (1.2, 0.85, 0.42), bone="head", wear=0)
    m.blob([("limb", (-0.095, -0.01, 1.73), (0, -0.125, 1.695), 0.022, 0.028), ("limb", (0.095, -0.01, 1.73), (0, -0.125, 1.695), 0.022, 0.028)], "#5c665c", "skin", 0.008, 3, 1000, bone="jaw", wear=0.2)
    rnd = random.Random(31)
    for i in range(21):
        a = math.radians(-72 + i * 7.2)
        x, y = math.sin(a) * 0.115, -0.01 - math.cos(a) * 0.112
        l = rnd.uniform(0.03, 0.062)
        m.lathe([(0.0052, 0), (0.0035, -l * 0.5), (0, -l)], (x, y, 1.782), "#d6cda8", "ceramic", 6, (8, 0, 0), bone="head", wear=0)
        l = rnd.uniform(0.028, 0.055)
        m.lathe([(0.005, 0), (0.0034, l * 0.5), (0, l)], (x * 0.96, y + 0.004, 1.71), "#d6cda8", "ceramic", 6, (-8, 0, 0), bone="jaw", wear=0)
    for s in (-1, 1):
        for x, z, r in ((0.055, 1.875, 0.017), (0.1, 1.9, 0.011), (0.082, 1.845, 0.009)):
            m.ball(r, (s * x, -0.085 + x * 0.3, z), "#e9fff4", "dim", 12, bone="head", wear=0)
            m.ball(r * 0.36, (s * x, -0.085 + x * 0.3 - r * 0.86, z), "#030303", "black", 6, bone="head", wear=0)
    # The lure that lights her own smile.
    m.tube([(0, -0.02, 2.06), (0, -0.2, 2.22), (0, -0.4, 2.2), (0, -0.55, 2.02)], [0.018, 0.014, 0.011, 0.008], "#5c665c", "wet", 8, 5)
    chain(m, m.parts[-1], ["lure0", "lure1", "lure2"], (0, -1, 0), [0.05, 0.34, 0.55])
    m.ball(0.042, (0, -0.555, 1.985), "#9dffd8", "glow", 18, (1, 1, 1.25), bone="lure2", wear=0)
    for i in range(5):
        a = i / 5 * math.tau
        m.tube([(math.cos(a) * 0.02, -0.555 + math.sin(a) * 0.02, 1.945), (math.cos(a) * 0.035, -0.555 + math.sin(a) * 0.035, 1.9), (math.cos(a) * 0.025, -0.555 + math.sin(a) * 0.025, 1.85)], [0.006, 0.004, 0.001], "#5c665c", "wet", 5, 3, bone="lure2", wear=0)

    def side(s, k):
        for up, lo, ha, r in (("arm", "fore", "hand", 1.0), ("bras", "avant", "main", 0.85)):
            at = {n: Vector(p) for n, _, p in m.bones}
            a, b, c = at[up + k], at[lo + k], at[ha + k]
            m.blob([("limb", a, b, 0.085 * r, 0.06 * r), ("limb", b, b + (c - b) * 0.72, 0.062 * r, 0.075 * r)], cloak, "cloth", 0.013, 4, 1300, 0.01, 9)
            chain(m, m.parts[-1], [up + k, lo + k], (0, 0, -1), [-a.z, -b.z])
            m.blob([("limb", b + (c - b) * 0.55, c, 0.03 * r, 0.022 * r)], "#8c9384", "skin", 0.008, 2, 300, bone=lo + k)
            d = (c - b).normalized()
            g = [("limb", c - d * 0.02, c + d * 0.05, 0.024, 0.032)]
            for i in range(4):
                o = Vector((s * (0.03 - i * 0.02), 0, 0))
                p1 = c + d * 0.07 + o
                p2 = p1 + d * 0.075 + o * 0.25 + Vector((0, 0, 0.018))
                p3 = p2 + d * 0.06 + Vector((0, 0, -0.022))
                g += [("limb", p1, p2, 0.0125, 0.0108), ("limb", p2, p3, 0.0108, 0.0088), ("limb", p3, p3 + d * 0.045 + Vector((0, 0, -0.028)), 0.0088, 0.003)]
            t = c + d * 0.02 + Vector((-s * 0.034, 0, 0))
            g += [("limb", t, t + d * 0.05 + Vector((-s * 0.022, 0, 0.004)), 0.0125, 0.01), ("limb", t + d * 0.05 + Vector((-s * 0.022, 0, 0.004)), t + d * 0.095 + Vector((-s * 0.016, 0, -0.012)), 0.01, 0.004)]
            m.blob(g, "#8c9384", "skin", 0.0066, 2, 1400, 0.0012, 34, bone=ha + k)
        m.ring(0.0125, 0.003, (s * 0.4, -0.46, 1.035), "#d9a94e", "gold", 12, 5, (70, 0, 0), bone="hand" + k)
    both(side)


@make("barge", ground=False, drown=0.6)
def barge(m):
    """The merchant's flat boat: a counter, a canopy of oilcloth, and everything for sale."""
    m.box((3.4, 2.4, 0.42), (0, 0.25, -0.45), "#4b3b2a", "wood", 0.06, taper=1.05, seg=3)
    for i in range(12):
        m.box((0.27, 2.3, 0.04), (-1.52 + i * 0.277, 0.25, -0.04), ("#6d5a40", "#5d4c36", "#75624a")[i % 3], "wood", 0.006, seg=1)
    for i in range(8):
        m.box((0.3, 0.05, 0.86), (-1.05 + i * 0.3, -0.66, 0), ("#5d4a34", "#6d5a40", "#54432f")[i % 3], "wood", 0.008, seg=1)
    m.box((2.6, 0.62, 0.06), (0, -0.52, 0.86), "#6b3a22", "varnish", 0.02)
    m.cushion((1.5, 0.66, 0.025), (0, -0.53, 0.915), WINE, "velvet", 0.2, rough=0.02)
    for x in (-1.45, 1.45):
        for y, h in ((-0.72, 2.5), (1.2, 2.2)):
            m.tube([(x, y, -0.05), (x * 1.01, y, h)], 0.045, "#4b3b2a", "wood", 9, 1)
    bm = bmesh.new()
    rows = [[bm.verts.new((-1.65 + i * 0.22, -1.05 + j * 0.4, 2.56 - j * 0.055 - 0.1 * math.sin(i / 15 * math.pi) - 0.16 * (j == 0) - 0.04 * math.sin(i * 1.3 + j))) for i in range(16)] for j in range(7)]
    for p, q in zip(rows, rows[1:]):
        for k in range(15):
            bm.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
    m.add(thick(bm, 0.02), "#4a3a2a", "leather", soft=True)
    rnd = random.Random(17)
    # Hanging wares: hooks, dried fish, keys, a birdcage with a hand in it.
    for i in range(9):
        x = -1.25 + i * 0.31
        y, z = -0.8, 2.36
        l = rnd.uniform(0.15, 0.42)
        m.tube([(x, y, z), (x, y, z - l)], 0.004, "#b39a6c", "cloth", 4, 1)
        if i % 3 == 0:
            m.blob([("limb", (x, y, z - l), (x + 0.02, y, z - l - 0.26), 0.032, 0.01), ("limb", (x + 0.02, y, z - l - 0.24), (x + 0.02, y, z - l - 0.31), 0.008, 0.034)], "#7f8a86", "wet", 0.009, 2, 300)
        elif i % 3 == 1:
            m.tube([(x, y, z - l), (x, y - 0.02, z - l - 0.1), (x + 0.04, y - 0.02, z - l - 0.15), (x + 0.07, y - 0.02, z - l - 0.09)], [0.007, 0.008, 0.007, 0.001], "#8d918c", "silver", 6, 4)
        else:
            for k in range(3):
                m.ring(0.018, 0.004, (x + (k - 1) * 0.02, y, z - l - 0.015), BRASS, "gold", 12, 5, (90, 0, 0))
                m.tube([(x + (k - 1) * 0.02, y, z - l - 0.03), (x + (k - 1) * 0.045, y, z - l - 0.14)], 0.0045, BRASS, "gold", 5, 1)
    for x in (-1.15, 1.2):
        m.lathe([(0, 0), (0.08, 0), (0.08, 0.02), (0.06, 0.035)], (x, -0.55, 0.92), BRASS, "brass", 18)
        m.lathe([(0.055, 0), (0.07, 0.07), (0.06, 0.15)], (x, -0.55, 0.955), "#ffc070", "glow", 18, wear=0)
        m.lathe([(0.075, 0), (0.05, 0.05), (0.0, 0.08)], (x, -0.55, 1.105), BRASS, "brass", 18)
    for i in range(3):
        m.box((0.5, 0.42, 0.34), (1.15, 0.5 + i * 0.05, -0.02 + i * 0.34), ("#5d4a34", "#6d5a40", "#54432f")[i], "wood", 0.015, (0, 0, i * 9 - 8))
    m.lathe([(0, 0), (0.24, 0.0), (0.29, 0.3), (0.24, 0.62), (0, 0.62)], (-1.1, 0.75, 0), "#5d4630", "wood", 18)
    for i in range(12):
        a = i / 12 * math.tau
        m.tube([(-0.78 + math.cos(a) * 0.12, -0.45 + math.sin(a) * 0.12, 0.92), (-0.78 + math.cos(a) * 0.125, -0.45 + math.sin(a) * 0.125, 1.16), (-0.78, -0.45, 1.3)], 0.003, BRASS, "gold", 4, 3)


# --- The cat -----------------------------------------------------------------------------------------------
CAT = [("body", None, (0, 0.05, 0.1)), ("chest", "body", (0, -0.02, 0.17)), ("head", "chest", (0, -0.05, 0.27)), ("tail0", "body", (0, 0.13, 0.05)), ("tail1", "tail0", (0.09, 0.19, 0.03)), ("tail2", "tail1", (0.19, 0.14, 0.03))]


@make("cat", bones=CAT, ground=False, drown=0)
def cat(m):
    black = "#191a1d"
    m.blob([("limb", (0, 0.06, 0.1), (0, -0.02, 0.2), 0.092, 0.06), ("ball", (0.055, 0.06, 0.065), 0.062, (0.8, 1.2, 1)), ("ball", (-0.055, 0.06, 0.065), 0.062, (0.8, 1.2, 1)), *[("limb", (s * 0.032, -0.045, 0.17), (s * 0.03, -0.085, 0.012), 0.024, 0.017) for s in (-1, 1)], *[("ball", (s * 0.07, -0.02, 0.018), 0.022, (1, 1.7, 0.8)) for s in (-1, 1)]], black, "cloth", 0.0085, 4, 2600)
    chain(m, m.parts[-1], ["body", "chest"], (0, 0, 1), [0.08, 0.17])
    m.blob([("ball", (0, -0.065, 0.3), 0.056, (1.05, 0.95, 0.92)), ("ball", (0, -0.11, 0.283), 0.024, (1.2, 1, 0.8)), ("limb", (0, -0.04, 0.22), (0, -0.055, 0.28), 0.042, 0.04), *[("limb", (s * 0.034, -0.055, 0.335), (s * 0.044, -0.05, 0.378), 0.02, 0.004) for s in (-1, 1)]], black, "cloth", 0.006, 3, 2200, bone="head")
    for s in (-1, 1):
        m.ball(0.0125, (s * 0.023, -0.111, 0.31), "#d8c23a", "dim", 12, (1, 0.6, 1), bone="head", wear=0)
        m.ball(0.0062, (s * 0.023, -0.1185, 0.31), "#030303", "black", 8, (0.45, 0.6, 1.5), bone="head", wear=0)
        for i in range(3):
            m.tube([(s * 0.02, -0.128, 0.282), (s * 0.075, -0.128, 0.288 + (i - 1) * 0.014)], 0.0007, IVORY, "paper", 3, 1, bone="head", wear=0)
    m.ball(0.0055, (0, -0.1345, 0.292), "#8a4a4a", "wet", 6, bone="head", wear=0)
    m.ring(0.044, 0.006, (0, -0.045, 0.245), "#a32e2a", "velvet", 20, 6, (18, 0, 0), bone="chest")
    m.ball(0.011, (0, -0.093, 0.236), BRASS, "gold", 10, bone="chest")
    m.tube([(0, 0.13, 0.05), (0.09, 0.19, 0.03), (0.19, 0.14, 0.03), (0.2, 0.0, 0.03)], [0.024, 0.022, 0.02, 0.012], black, "cloth", 9, 5)
    me = m.parts[-1]["o"].data
    names = [b[0] for b in m.bones]
    w = np.zeros((len(me.vertices), len(names)))
    at = np.array([(0, 0.13, 0.05), (0.09, 0.19, 0.03), (0.19, 0.14, 0.03)])
    for v in me.vertices:
        d = np.exp(-((np.array(v.co) - at) ** 2).sum(1) / 0.004)
        w[v.index, [names.index(f"tail{i}") for i in range(3)]] = d / d.sum()
    m.parts[-1]["weights"] = w
