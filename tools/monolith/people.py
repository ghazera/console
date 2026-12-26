"""The explorer: a body in layers, a face, and what one can pick at the start."""
from kit import *  # noqa: F403
from actors import mirrored, skin
from mathutils import Vector, noise

import clay
import numpy as np
from clay import carve, egg, fuse, limb, mottle, near, step

SURFACES["suit"], SURFACES["flesh"] = (0.88, 0, 0, 5), (0.52, 0, 0, 6)

EXPLORER = mirrored([
    ("hips", None, (0, 0, 0.95)), ("spine", "hips", (0, 0.01, 1.08)), ("chest", "spine", (0, 0.015, 1.24)), ("neck", "chest", (0, 0.015, 1.47)), ("head", "neck", (0, 0, 1.56)),
    ("armL", "chest", (0.175, 0.015, 1.41)), ("foreL", "armL", (0.35, 0.03, 1.215)), ("handL", "foreL", (0.505, -0.005, 1.03)),
    ("knuckL", "handL", (0.565, -0.02, 0.955)), ("tipL", "knuckL", (0.592, -0.026, 0.915)), ("thumbL", "handL", (0.53, -0.045, 0.99)),
    ("legL", "hips", (0.095, 0, 0.91)), ("shinL", "legL", (0.115, -0.01, 0.5)), ("footL", "shinL", (0.125, 0.02, 0.1)),
    ("lidL", "head", (0.0325, -0.0695, 1.6615)),
])


# What the players dye: one number each, read by the game.
for i, k in enumerate(("coat", "trim", "trousers", "boots", "gloves", "bag", "hat", "metal")):
    SURFACES[k] = (0.9 if i < 3 or i == 6 else 0.7 if i < 6 else 0.35, 0 if i < 7 else 0.8, i / 32, 5)
SURFACES.update({"skin": (0.5, 0, 0, 6), "eye": (0.07, 0, 1 / 32, 6), "lash": (0.6, 0, 2 / 32, 6), "gum": (0.4, 0, 3 / 32, 6), "hair": (0.62, 0, 0, 7), "brow": (0.8, 0, 1 / 32, 7), "beard": (0.75, 0, 2 / 32, 7)})
EYE, BALL = (0.0325, -0.0695, 1.6615), 0.0186


def almond(q, w, up, low, tilt):
    """Seen from the front: the opening between two lids. `q` counts from the middle of the eye."""
    c, s = math.cos(tilt), math.sin(tilt)
    u, v = q[:, 0] * c + q[:, 2] * s, q[:, 2] * c - q[:, 0] * s
    R1, R2 = (w * w + up * up) / (2 * up), (w * w + low * low) / (2 * low)
    return np.maximum(np.sqrt(u * u + (v + R1 - up) ** 2) - R1, np.sqrt(u * u + (v - R2 + low) ** 2) - R2)


def face(p):
    """The whole head as one solid. Everything about a pair of things is written once, for the left."""
    m = p * np.array([-1, 1, 1], np.float32)
    x = np.abs(p[:, 0])
    a = np.stack([x, p[:, 1], p[:, 2]], 1)
    two = lambda k, f: fuse(k, f(p), f(m))
    d = fuse(0.03, egg(p, (0, 0.018, 1.704), (0.083, 0.102, 0.095)), egg(p, (0, -0.032, 1.71), (0.064, 0.058, 0.056)), egg(p, (0, -0.02, 1.633), (0.0655, 0.073, 0.087)))
    d = fuse(0.03, d, two(0.02, lambda q: limb(q, (0.057, 0.005, 1.612), (0.02, -0.066, 1.562), 0.021, 0.017)))
    d = fuse(0.03, d, two(0.02, lambda q: egg(q, (0.043, -0.053, 1.622), (0.027, 0.028, 0.028))))
    d = fuse(0.02, d, egg(p, (0, -0.079, 1.561), (0.02, 0.0165, 0.0155)))
    # Under the jaw, then the neck.
    d = fuse(0.035, d, limb(p, (0, 0.024, 1.42), (0, 0.016, 1.585), 0.054, 0.047))
    d = fuse(0.012, d, two(0.01, lambda q: limb(q, (0.012, -0.034, 1.44), (0.05, 0.012, 1.585), 0.008, 0.012)))
    # Brow, sockets, lids.
    d = fuse(0.018, d, two(0.012, lambda q: limb(q, (0.014, -0.0835, 1.688), (0.05, -0.066, 1.688), 0.0105, 0.009)))
    d = carve(0.022, d, egg(a, (0.034, -0.1, 1.663), (0.02, 0.0165, 0.0125)))
    d = fuse(0.007, d, egg(a, EYE, BALL + 0.0024))
    q = near(a, EYE)
    d = carve(0.0014, d, np.maximum(almond(q, 0.0163, 0.0074, 0.0062, 0.07), q[:, 1] + 0.004))
    # Nose.
    nose = fuse(0.009, limb(p, (0, -0.083, 1.675), (0, -0.1075, 1.627), 0.0068, 0.0082), egg(p, (0, -0.1105, 1.6225), 0.0102), egg(a, (0.0112, -0.0985, 1.6185), (0.0078, 0.0098, 0.0072)))
    d = fuse(0.012, d, nose)
    d = carve(0.003, d, egg(a, (0.0062, -0.1035, 1.6115), (0.0032, 0.0055, 0.0042)))
    # Mouth: two lips, the line between them, the dip over and under.
    d = fuse(0.014, d, egg(p, (0, -0.074, 1.587), (0.027, 0.02, 0.019)))
    d = carve(0.006, d, limb(p, (0, -0.1005, 1.606), (0, -0.0995, 1.597), 0.0022))
    lift = 0.0014 * np.exp(-(x / 0.007) ** 2) + 0.055 * np.maximum(x - 0.01, 0)
    w = np.stack([x, p[:, 1], p[:, 2] - lift], 1)
    d = fuse(0.004, d, limb(w, (0.0, -0.0915, 1.5915), (0.021, -0.0815, 1.5898), 0.0052, 0.0022))
    d = fuse(0.004, d, limb(w, (0.0, -0.0898, 1.5815), (0.018, -0.0815, 1.584), 0.0066, 0.0028))
    line = np.sqrt((w[:, 2] - 1.5868 - 0.0012 * np.exp(-(x / 0.006) ** 2) * -1) ** 2 + (np.maximum(p[:, 1] + 0.0905 - 9 * x * x, 0)) ** 2)
    d = carve(0.0022, d, np.maximum(line - 0.0009, x - 0.0245))
    d = carve(0.012, d, limb(p, (-0.008, -0.0955, 1.5705), (0.008, -0.0955, 1.5705), 0.0028))
    # Ears: a shell, its rim, the hollow.
    e = near(a, (0.083, 0.012, 1.648))
    ear = egg(np.stack([e[:, 0] - 0.25 * (e[:, 1] - 0.012), e[:, 1] - 0.22 * e[:, 2], e[:, 2]], 1), (0, 0.006, 0.002), (0.0085, 0.0185, 0.031))
    ear = carve(0.004, ear, egg(np.stack([e[:, 0] - 0.25 * (e[:, 1] - 0.012), e[:, 1] - 0.22 * e[:, 2], e[:, 2]], 1), (0.0085, 0.004, 0.006), (0.006, 0.0125, 0.02)))
    d = fuse(0.007, d, ear, egg(a, (0.08, -0.004, 1.641), (0.006, 0.005, 0.0065)))
    return d


def features(p):
    """Where the head needs its triangles."""
    x = np.abs(p[:, 0])
    a = np.stack([x, p[:, 1], p[:, 2]], 1)
    k = np.exp(-(np.linalg.norm(a - np.array(EYE), axis=1) / 0.022) ** 4) + np.exp(-(np.linalg.norm((p - [0, -0.09, 1.587]) * [0.8, 1, 1.3], axis=1) / 0.022) ** 4) + 0.7 * np.exp(-(np.linalg.norm(p - [0, -0.105, 1.62], axis=1) / 0.018) ** 4) + 0.5 * np.exp(-(np.linalg.norm(a - [0.09, 0.014, 1.65], axis=1) / 0.034) ** 4)
    return 1 - 0.92 * np.clip(k, 0, 1)


def head(m):
    clay.model(m, face, (-0.115, -0.135, 1.425), (0.115, 0.135, 1.815), 0.0017, 12500, "#ffffff", "skin", wear=0.0, keep=features,
               weights=lambda p: {"head": step(1.495, 1.572, p[:, 2]), "neck": (1 - step(1.495, 1.572, p[:, 2])) * step(1.44, 1.5, p[:, 2]), "chest": 1 - step(1.44, 1.5, p[:, 2])})
    for s, k in ((1, "L"), (-1, "R")):
        at = (s * EYE[0], EYE[1], EYE[2])
        m.ball(BALL, at, "#ffffff", "eye", 24, bone="head", wear=0)
        # The lid is part of a shell that turns down over the eye.
        m.lathe([(0.0182, 0.0072), (0.0163, 0.0108), (0.012, 0.0154), (0.0062, 0.0186), (0, 0.0196)], at, "#ffffff", "skin", 22, (-24, 0, 0), bone="lid" + k, wear=0)
        # Lashes follow the upper edge of the opening.
        rim, R = [], (0.0163 ** 2 + 0.0074 ** 2) / 0.0148
        for i in range(9):
            t = -0.0158 + i / 8 * 0.0328
            v = 0.0074 - (R - math.sqrt(max(1e-9, R * R - t * t))) + 0.07 * t
            y = -math.sqrt(max(1e-9, (BALL + 0.0017) ** 2 - min(t * t + v * v, 0.00037)))
            rim.append((s * (EYE[0] + t), EYE[1] + y, EYE[2] + v + 0.0002))
        m.tube(rim, [0.0004, 0.0008, 0.001, 0.0011, 0.0012, 0.0013, 0.0014, 0.0013, 0.0005], "#ffffff", "lash", 6, 1, bone="head", wear=0)
        # Brows: a thin leaf each, lying on the bone all the way.
        leaf = []
        for x, z in ((0.0118, 1.6888), (0.0195, 1.6904), (0.0285, 1.692), (0.0385, 1.6929), (0.048, 1.6915), (0.0575, 1.6867)):
            q = np.array([[x, -0.1, z]], np.float32)
            for _ in range(8):
                q = q - clay.gradient(face, q) * (clay.field(face, q) - 0.0006)[:, None] * [[0.3, 1, 0.3]]
            leaf.append((s * float(q[0, 0]), float(q[0, 1]), float(q[0, 2])))
        m.tube(leaf, [0.0016, 0.0029, 0.003, 0.0026, 0.0018, 0.0004], "#ffffff", "brow", 8, 3, bone="head", wear=0)


def creases(p, n):
    """Cloth that has been slept in: rolls where the limbs bend, long pulls elsewhere."""
    x = np.abs(p[:, 0])
    loose = 0.55 + 0.45 * mottle(p, 9)
    out = 0.0022 * mottle(p * [1, 1, 0.45], 24) + 0.0011 * mottle(p, 55, 3)
    around = np.arctan2(p[:, 1], x - 0.11)
    knee, ankle, hem = np.exp(-((p[:, 2] - 0.49) / 0.055) ** 2), np.exp(-((p[:, 2] - 0.27) / 0.05) ** 2), np.exp(-((p[:, 2] - 0.985) / 0.035) ** 2)
    hip = np.exp(-((p[:, 2] - 0.86) / 0.05) ** 2) * step(0.02, -0.05, p[:, 1])
    leg = np.sin(p[:, 2] * 150 + np.sin(around) * 2.4) * 0.0036 * (knee * step(-0.03, 0.03, p[:, 1]) + ankle) + np.sin((p[:, 2] - x * 0.8) * 105) * 0.003 * hip
    along = x - p[:, 2]
    elbow, wrist, pit = np.exp(-((along + 0.865) / 0.05) ** 2), np.exp(-((along + 0.60) / 0.05) ** 2), np.exp(-((x - 0.15) / 0.05) ** 2 - ((p[:, 2] - 1.31) / 0.06) ** 2)
    arm = np.sin(along * 125 + p[:, 1] * 22) * 0.0036 * (elbow + wrist)
    chest = np.sin((p[:, 2] + x * 0.9) * 95) * 0.0026 * pit + np.sin(p[:, 2] * 118 + p[:, 0] * 12) * 0.003 * hem
    return out + loose * np.where(p[:, 2] < 0.95, leg, np.where(x > 0.2, arm, chest))


def trousers(p):
    m = p * np.array([-1, 1, 1], np.float32)
    leg = lambda q: fuse(0.02, limb(q, (0.076, 0.006, 0.9), (0.113, -0.012, 0.5), 0.084, 0.061), limb(q, (0.113, -0.012, 0.5), (0.123, 0.014, 0.2), 0.061, 0.052), egg(q, (0.116, 0.022, 0.37), (0.055, 0.056, 0.11)))
    seat = fuse(0.04, egg(p, (0, 0.004, 0.955), (0.138, 0.104, 0.085)), egg(p, (0.062, 0.042, 0.9), (0.078, 0.07, 0.08)), egg(m, (0.062, 0.042, 0.9), (0.078, 0.07, 0.08)))
    return fuse(0.03, seat, fuse(0.008, leg(p), leg(m)))


def jacket(p):
    m = p * np.array([-1, 1, 1], np.float32)
    trunk = fuse(0.06, egg(p, (0, 0.012, 1.3), (0.152, 0.108, 0.165)), limb(p, (-0.035, 0.008, 1.09), (0.035, 0.008, 1.09), 0.1, 0.1, 0.92), egg(p, (0, 0.006, 0.99), (0.142, 0.112, 0.06)))
    def half(q):
        shoulder = fuse(0.05, egg(q, (0.142, 0.015, 1.392), (0.074, 0.07, 0.066)), limb(q, (0.115, 0.018, 1.425), (0.035, 0.016, 1.488), 0.034, 0.05))
        sleeve = fuse(0.018, limb(q, (0.165, 0.016, 1.39), (0.35, 0.03, 1.215), 0.06, 0.05), limb(q, (0.35, 0.03, 1.215), (0.478, 0.001, 1.065), 0.05, 0.041))
        return shoulder, sleeve, egg(q, (0.066, -0.042, 1.335), (0.085, 0.066, 0.075))
    (a, b, c), (d, e, f) = half(p), half(m)
    return fuse(0.035, fuse(0.05, trunk, a, d, c, f), fuse(0.01, b, e))


@make("explorer", bones=EXPLORER, ground=False)
def explorer(m):
    ends = {"handL": (0.565, -0.02, 0.955), "handR": (-0.565, -0.02, 0.955), "footL": (0.13, -0.1, 0.04), "footR": (-0.13, -0.1, 0.04), "head": (0, 0, 1.78), "neck": (0, 0, 1.56), "tipL": (0.61, -0.03, 0.88), "tipR": (-0.61, -0.03, 0.88), "thumbL": (0.545, -0.075, 0.95), "thumbR": (-0.545, -0.075, 0.95),
            "lidL": (0.0325, -0.12, 1.7), "lidR": (-0.0325, -0.12, 1.7)}
    skin(m, clay.model(m, trousers, (-0.23, -0.16, 0.12), (0.23, 0.18, 1.06), 0.0068, 4200, "#ffffff", "trousers", wear=0.35, sculpt=creases), ends)
    skin(m, clay.model(m, jacket, (-0.56, -0.17, 0.9), (0.56, 0.17, 1.56), 0.0068, 6200, "#ffffff", "coat", wear=0.35, sculpt=creases), ends)
    head(m)

    # Collar, zip and its flap, hem, cuffs: the second colour of the coat.
    m.lathe([(0.079, 1.462), (0.078, 1.5), (0.083, 1.527), (0.0795, 1.532), (0.073, 1.526), (0.066, 1.49)], (0, 0.012, 0), "#ffffff", "trim", 30, scale=(1, 0.98, 1), bone="neck", wear=0.3)
    spine = [(0, -0.0665, 1.5), (0, -0.092, 1.43), (0, -0.1115, 1.34), (0, -0.108, 1.24), (0, -0.0965, 1.12), (0, -0.108, 0.985)]
    m.tube([(0.012, y - 0.003, z) for _, y, z in spine], 0.013, "#ffffff", "trim", 8, 4, flat=0.3, bone="chest", wear=0.3)
    m.tube([(-0.004, y - 0.006, z) for _, y, z in spine], 0.0034, "#c9c6bd", "metal", 6, 4, bone="chest")
    m.box((0.008, 0.006, 0.02), (-0.004, -0.123, 1.32), "#c9c6bd", "metal", 0.002, bone="chest")
    m.lathe([(0.143, 0.935), (0.15, 0.94), (0.151, 0.968), (0.145, 0.975), (0.137, 0.955)], (0, 0.007, 0), "#ffffff", "trim", 40, scale=(1, 0.79, 1), bone="hips", wear=0.3)
    # Chest pockets.
    for s in (1, -1):
        m.box((0.07, 0.012, 0.062), (s * 0.066, -0.1, 1.255), "#ffffff", "coat", 0.007, (6, 0, s * 14), bone="chest")
        m.box((0.076, 0.016, 0.022), (s * 0.0665, -0.102, 1.306), "#ffffff", "trim", 0.006, (6, 0, s * 14), bone="chest")
        m.cyl(0.0052, 0.004, (s * 0.069, -0.114, 1.314), "#c9c6bd", "metal", 12, 0.001, rot=(90, 0, s * 14), bone="chest")
    # Belt and pouches.
    m.lathe([(0.15, 0.968), (0.156, 0.972), (0.156, 1.004), (0.15, 1.008)], (0, 0.007, 0), "#ffffff", "gloves", 36, scale=(1, 0.79, 1), bone="hips", wear=0.6)
    m.box((0.056, 0.014, 0.046), (0, -0.115, 0.965), "#d8b070", "metal", 0.007, bone="hips")
    m.box((0.036, 0.016, 0.026), (0, -0.116, 0.975), "#2a2826", "rubber", 0.004, bone="hips")
    for a, w in ((58, 0.075), (118, 0.09), (-62, 0.085), (-112, 0.07)):
        t = math.radians(a - 90)
        m.box((w, 0.042, 0.095), (cos(t) * 0.17, 0.007 + sin(t) * 0.136, 0.892), "#ffffff", "gloves", 0.014, (0, 0, a), bone="hips")
        m.box((w * 1.05, 0.048, 0.034), (cos(t) * 0.172, 0.007 + sin(t) * 0.138, 0.958), "#d5d0c8", "gloves", 0.01, (0, 0, a), bone="hips")
        m.cyl(0.006, 0.005, (cos(t) * 0.197, 0.007 + sin(t) * 0.163, 0.97), "#d8b070", "metal", 12, 0.001, rot=(90, 0, a), bone="hips")

    def side(s, k):
        # Gloves without fingers: palm, back of the hand, cuff.
        glove = lambda p: fuse(0.012, limb(p, (s * 0.488, 0.001, 1.05), (s * 0.55, -0.016, 0.972), 0.026, 0.024, 1), limb(p, (s * 0.549, -0.043, 0.972), (s * 0.562, 0.008, 0.96), 0.0165, 0.0155), limb(p, (s * 0.515, -0.018, 1.01), (s * 0.533, -0.047, 0.981), 0.017, 0.0165))
        clay.model(m, glove, (min(s * 0.44, s * 0.61), -0.08, 0.92), (max(s * 0.44, s * 0.61), 0.05, 1.1), 0.0035, 900, "#ffffff", "gloves", bone="hand" + k, wear=0.5)
        for i in range(4):
            y, l, r = -0.0445 + i * 0.0172, (0.92, 1, 0.96, 0.8)[i], (1, 1.02, 1, 0.88)[i]
            a, b, c = Vector((s * 0.558, y + 0.003, 0.957)), Vector((s * 0.5905, y, 0.918)), Vector((s * (0.5905 + 0.016 * l), y - 0.003, 0.918 - 0.04 * l))
            m.tube([a, (a + b) / 2, b, b + (c - b) * 0.12], [0.0098 * r, 0.0093 * r, 0.0093 * r, 0.0085 * r], "#ffffff", "skin", 9, 2, bone="knuck" + k, wear=0)
            m.tube([b - (c - b) * 0.05, (b + c) / 2, b + (c - b) * 0.86, c], [0.0091 * r, 0.0086 * r, 0.0076 * r, 0.0036 * r], "#ffffff", "skin", 9, 2, bone="tip" + k, wear=0)
            m.tube([a - (b - a) * 0.1, a + (b - a) * 0.34], 0.0116 * r, "#ffffff", "gloves", 9, 1, bone="knuck" + k)
        m.tube([(s * 0.531, -0.044, 0.985), (s * 0.54, -0.062, 0.965), (s * 0.548, -0.0735, 0.944), (s * 0.5515, -0.078, 0.931)], [0.0128, 0.0112, 0.0092, 0.0042], "#ffffff", "skin", 10, 3, bone="thumb" + k, wear=0)
        m.lathe([(0.04, -0.03), (0.049, -0.024), (0.05, 0.02), (0.044, 0.028), (0.038, 0.02)], (s * 0.482, 0.002, 1.06), "#ffffff", "trim", 22, (0, s * 140, 0), bone="hand" + k, wear=0.4)
        # Boots: foot, shaft, sole, laces.
        boot = lambda p: fuse(0.03, limb(p, (s * 0.1235, 0.016, 0.285), (s * 0.125, 0.024, 0.1), 0.061, 0.053), limb(p, (s * 0.125, 0.026, 0.062), (s * 0.131, -0.1, 0.047), 0.051, 0.045), egg(p, (s * 0.1315, -0.108, 0.05), (0.051, 0.057, 0.046)))
        clay.model(m, boot, (s * 0.125 - 0.09, -0.2, -0.01), (s * 0.125 + 0.09, 0.11, 0.36), 0.0055, 2000, "#ffffff", "boots", bone="foot" + k, wear=0.5, sculpt=lambda p, n: np.sin(p[:, 2] * 150 - p[:, 1] * 60) * 0.0022 * np.exp(-((p[:, 2] - 0.12) / 0.04) ** 2))
        m.box((0.104, 0.262, 0.03), (s * 0.129, -0.04, 0.0), "#26221f", "rubber", 0.013, bone="foot" + k)
        m.box((0.1, 0.082, 0.04), (s * 0.127, 0.05, 0.0), "#26221f", "rubber", 0.01, bone="foot" + k)
        for i in range(5):
            z, y = 0.105 + i * 0.034, (-0.066, -0.05, -0.0435, -0.0435, -0.0445)[i]
            m.tube([(s * 0.126 - 0.021, y + 0.006, z), (s * 0.126, y - 0.004, z + 0.004), (s * 0.126 + 0.021, y + 0.006, z)], 0.0036, "#d8cfb4", "cloth", 6, 2, bone="foot" + k)
        m.lathe([(0.059, 0.3), (0.069, 0.302), (0.072, 0.318), (0.068, 0.334), (0.058, 0.334)], (s * 0.1225, 0.012, 0), "#ffffff", "boots", 24, bone="shin" + k)
        # Knee pads and their straps.
        m.cushion((0.108, 0.044, 0.128), (s * 0.115, -0.072, 0.445), "#ffffff", "gloves", 0.6, bone="shin" + k)
        for z in (0.475, 0.535):
            m.tube([(s * 0.115 + 0.066 * sin(t), -0.008 + 0.066 * -cos(t), z) for t in (i / 12 * tau for i in range(13))], 0.0075, "#a89a88", "gloves", 6, 1, caps=False, flat=0.5, bone="shin" + k)
    sides(side)
    # Straps of the pack.
    for s in (1, -1):
        m.tube([(s * 0.09, 0.13, 1.2), (s * 0.112, 0.112, 1.4), (s * 0.106, 0.03, 1.482), (s * 0.1, -0.052, 1.448), (s * 0.108, -0.1, 1.34), (s * 0.126, -0.092, 1.19), (s * 0.14, -0.03, 1.09)], 0.0195, "#ffffff", "bag", 8, 5, flat=0.3, bone="chest", wear=0.6)
        m.box((0.047, 0.013, 0.03), (s * 0.108, -0.112, 1.36), "#d8b070", "metal", 0.005, (-8, 0, s * 16), bone="chest")


@make("pack", ground=False)
def pack(m):
    """Worn on the back; the origin is the joint of the chest."""
    z0 = -1.24
    m.blob([("limb", (0, 0.2, 1.06 + z0), (0, 0.2, 1.34 + z0), 0.115, 0.11, 0.75), ("limb", (-0.07, 0.19, 1.1 + z0), (0.07, 0.19, 1.1 + z0), 0.1, 0.1), ("limb", (-0.06, 0.19, 1.36 + z0), (0.06, 0.19, 1.36 + z0), 0.085, 0.085)], "#ffffff", "bag", 0.016, 4, 1200, 0.007, 8)
    m.box((0.2, 0.05, 0.16), (0, 0.29, 1.08 + z0), "#ffffff", "bag", 0.025)
    for s in (-1, 1):
        m.blob([("limb", (s * 0.155, 0.2, 1.08 + z0), (s * 0.155, 0.2, 1.2 + z0), 0.045, 0.042)], "#dcd4ca", "bag", 0.014, 3, 260)
        m.box((0.02, 0.012, 0.3), (s * 0.07, 0.293, 1.13 + z0), "#3d2c1f", "leather", 0.003, (4, 0, 0))
        m.box((0.032, 0.014, 0.024), (s * 0.07, 0.305, 1.27 + z0), BRASS, "brass", 0.004)
        m.ring(0.058, 0.009, (s * 0.12, 0.2, 1.48 + z0), "#3d2c1f", "leather", 16, 6, (0, 90, 0))
    m.cyl(0.054, 0.44, (-0.22, 0.2, 1.48 + z0), "#ffffff", "trim", 18, 0.014, rot=(0, 90, 0))
    # A lamp on the shoulder.
    m.cyl(0.03, 0.05, (-0.155, -0.03, 1.455 + z0), STEEL, "steel", 14, rot=(90, 0, 0))
    m.ball(0.024, (-0.155, -0.082, 1.455 + z0), AMBER, "dim", 12, (1, 0.5, 1))
    m.tube([(0.11, 0.24, 1.36 + z0), (0.13, 0.25, 1.62 + z0), (0.134, 0.25, 1.8 + z0)], [0.006, 0.0045, 0.003], STEEL, "steel", 6)


# --- What one wears over the jacket: relative to the chest ------------------------------
C = -1.24


@make("suit-1", ground=False)
def scarf(m):
    """A long scarf, wound twice."""
    q = lambda p: p + np.array([0, 0, -C], np.float32)
    wool = lambda p, n: 0.0035 * np.sin(p[:, 2] * 150 + np.arctan2(p[:, 0], p[:, 1]) * 2.5) + 0.0025 * mottle(p, 40) + 0.0006 * np.sin(p[:, 0] * 900)
    def turns(p):
        a = q(p)
        ring = lambda z, R, r, tilt: np.sqrt((np.sqrt((a[:, 0] / 1.04) ** 2 + (a[:, 1] - 0.012) ** 2) - R) ** 2 + ((a[:, 2] - z - tilt * a[:, 0] + 0.16 * (a[:, 1] - 0.012) * -1) / 1.15) ** 2) - r
        return fuse(0.008, ring(1.468, 0.09, 0.028, 0.12), ring(1.503, 0.086, 0.025, -0.14))
    clay.model(m, turns, (-0.14, -0.13, 0.17), (0.14, 0.15, 0.33), 0.0058, 2600, "#ffffff", "trim", wear=0.4, sculpt=wool)
    for x, z1, z2, y, w in ((0.052, 1.46, 1.13, -0.128, 0.036), (0.085, 1.455, 1.2, -0.115, 0.033)):
        fall = lambda p: limb(q(p), (x - 0.012, y + 0.018, z1), (x + 0.012, y, z2), 0.024, w, 0.34)
        clay.model(m, fall, (-0.03, -0.18, -0.2), (0.18, -0.04, 0.27), 0.0058, 700, "#ffffff", "trim", wear=0.4, sculpt=lambda p, n: 0.002 * np.sin(p[:, 0] * 170) + 0.0015 * mottle(p, 40))
        for i in range(6):
            fx = x + 0.012 - w * 0.8 + i * w * 0.32
            m.tube([(fx, y, z2 - w * 0.9 + C), (fx + 0.002, y - 0.002, z2 - w - 0.02 + C)], [0.0035, 0.0018], "#ffffff", "trim", 5, 1)


@make("suit-2", ground=False)
def poncho(m):
    """A cape cut from a tarpaulin."""
    def sheet(u, t, grow=0.0):
        a = u * tau
        R = np.interp(t, (0, 0.05, 0.15, 0.27, 0.42, 0.64, 1.0), (0.08, 0.087, 0.13, 0.212, 0.262, 0.288, 0.306)) * (1 + 0.055 * t * t * np.sin(a * 9 + 0.6 * np.sin(a * 2)) + 0.018 * t * np.sin(a * 21)) + grow
        low = 1.085 + 0.06 * np.sin(a) ** 2
        z = np.interp(t, (0, 0.05, 0.15, 0.27, 0.42, 1.0), (1.53, 1.5, 1.468, 1.432, 1.37, 0)) * (t <= 0.42) + (t > 0.42) * (1.37 - (t - 0.42) / 0.58 * (1.37 - low))
        return np.stack([np.sin(a) * R, 0.014 - np.cos(a) * R / 1.16, z + C], 1)
    clay.cloth(m, sheet, 110, 26, 0.005, "#ffffff", "trim", True, wear=0.5)
    clay.cloth(m, lambda u, t: sheet(u, 0.93 + t * 0.045, 0.0035), 110, 3, 0.004, "#ffffff", "coat", True, wear=0.4)
    m.ball(0.017, (0.05, -0.094, 1.468 + C), "#d8b070", "metal", 16, (1, 0.5, 1))
    m.tube([(0.02, -0.1, 1.474 + C), (0.05, -0.105, 1.468 + C), (0.085, -0.098, 1.458 + C)], 0.0042, "#ffffff", "gloves", 7, 4)


@make("suit-4", ground=False)
def puffer(m):
    """A quilted vest, too warm for a garden."""
    q = lambda p: p + np.array([0, 0, -C], np.float32)
    def vest(p):
        a = q(p)
        m_ = a * np.array([-1, 1, 1], np.float32)
        rows_ = np.abs(np.sin((a[:, 2] - 1.0) * pi / 0.062)) ** 0.55
        d = jacket(a) - 0.0085 - 0.013 * rows_
        hole = np.minimum(egg(a, (0.24, 0.015, 1.345), (0.092, 0.13, 0.115)), egg(m_, (0.24, 0.015, 1.345), (0.092, 0.13, 0.115)))
        d = np.maximum(np.maximum(d, 1.005 - a[:, 2]), a[:, 2] - 1.475)
        d = -fuse(0.012, -d, hole)
        zipped = np.where(a[:, 1] < 0, np.abs(a[:, 0] - 0.002) - 0.004, 1.0)
        return -fuse(0.008, -d, np.maximum(zipped, -(jacket(a) - 0.009)))
    clay.model(m, vest, (-0.25, -0.2, -0.26), (0.25, 0.2, 0.26), 0.0055, 9000, "#ffffff", "trim", wear=0.4, sculpt=lambda p, n: 0.0009 * mottle(p, 46))
    collar = lambda p: fuse(0.01, *[np.sqrt((np.sqrt(q(p)[:, 0] ** 2 + (q(p)[:, 1] - 0.014) ** 2) - 0.0875) ** 2 + (q(p)[:, 2] - z) ** 2) - 0.0155 for z in (1.482, 1.508)])
    clay.model(m, collar, (-0.12, -0.11, 0.2), (0.12, 0.14, 0.31), 0.005, 1800, "#ffffff", "trim", wear=0.3)
    m.box((0.03, 0.004, 0.018), (0.088, -0.143, 1.33 + C), "#ffffff", "gloves", 0.003, (0, 0, 20))


@make("suit-5", ground=False)
def cape(m):
    """Over one shoulder, held by a pin."""
    q = lambda p: p + np.array([0, 0, -C], np.float32)
    def sheet(u, t, grow=0.0):
        # From the pin on the chest, over the left arm, to the back.
        a = (-0.2 + 0.42 * t) + u * (2.5 + 0.06 * t)
        R = np.interp(t, (0, 0.05, 0.13, 0.22, 0.34, 0.6, 1.0), (0.086, 0.104, 0.172, 0.226, 0.268, 0.292, 0.312)) * (1 + 0.05 * t * np.sin(a * 11 + 1.3) + 0.018 * t * np.sin(a * 25)) + grow
        low = 0.93 + 0.13 * np.abs(a - 1.35) ** 1.6
        z = 1.492 - (1.492 - low) * np.interp(t, (0, 0.05, 0.13, 0.22, 0.34, 1.0), (0, 0.03, 0.075, 0.135, 0.25, 1.0))
        return np.stack([np.sin(a) * R, 0.014 - np.cos(a) * R / 1.16, z + C], 1)
    clay.cloth(m, sheet, 74, 28, 0.005, "#ffffff", "trim", wear=0.5)
    clay.cloth(m, lambda u, t: sheet(u, 0.95 + t * 0.03, 0.0035), 74, 3, 0.004, "#ffffff", "coat", wear=0.4)
    roll = lambda p: fuse(0.012, limb(q(p), (-0.03, -0.098, 1.462), (0.075, -0.07, 1.478), 0.017, 0.02), limb(q(p), (0.075, -0.07, 1.478), (0.112, 0.02, 1.492), 0.02, 0.022), limb(q(p), (0.112, 0.02, 1.492), (0.05, 0.1, 1.49), 0.022, 0.02))
    clay.model(m, roll, (-0.07, -0.14, 0.17), (0.16, 0.15, 0.3), 0.005, 1500, "#ffffff", "trim", wear=0.4, sculpt=lambda p, n: 0.0018 * np.sin(p[:, 2] * 260 + p[:, 0] * 60))
    m.lathe([(0, 0.006), (0.014, 0.0045), (0.0185, 0.002), (0.0195, 0)], (-0.028, -0.117, 1.462 + C), "#d8b070", "metal", 26, (78, 0, -12))
    m.lathe([(0, 0.0035), (0.006, 0.002), (0.007, 0)], (-0.028, -0.1225, 1.462 + C), "#ffffff", "hat", 16, (78, 0, -12))


@make("suit-6", bones=EXPLORER, ground=False)
def tunic(m):
    """A long coat, open in front: it walks with the legs."""
    def skirt(u, t, grow=0.0):
        half = np.pi - 0.1 - 0.3 * t
        a = np.pi + (u * 2 - 1) * half
        R = np.interp(t, (0, 0.15, 0.4, 1.0), (0.152, 0.164, 0.192, 0.238)) * (1 + 0.035 * t * np.sin(a * 12 + 0.5) + 0.012 * t * np.sin(a * 27)) + grow
        return np.stack([np.sin(a) * R, 0.006 - np.cos(a) * R / 1.18, 0.99 - (0.47 + 0.02 * np.cos(a * 2)) * t], 1)
    def weights(p):
        left, down = step(-0.05, 0.05, p[:, 0]), step(0.96, 0.72, p[:, 2]) * 0.72
        knee = step(0.6, 0.5, p[:, 2]) * 0.0
        return {"hips": 1 - down, "legL": down * left * (1 - knee), "legR": down * (1 - left) * (1 - knee)}
    clay.cloth(m, skirt, 84, 20, 0.0055, "#ffffff", "coat", wear=0.5, weights=weights)
    clay.cloth(m, lambda u, t: skirt(u, 0.93 + 0.055 * t, 0.0035), 84, 3, 0.004, "#ffffff", "trim", wear=0.5, weights=weights)
    # A wide sash over the belt.
    m.lathe([(0.15, 0.985), (0.16, 0.99), (0.158, 1.03), (0.152, 1.055), (0.142, 1.058)], (0, 0.007, 0), "#ffffff", "trim", 40, scale=(1, 0.8, 1), bone="hips", wear=0.4)
    m.tube([(0.06, -0.125, 1.02), (0.075, -0.15, 0.97), (0.08, -0.165, 0.86), (0.082, -0.168, 0.76)], [0.012, 0.018, 0.02, 0.021], "#ffffff", "trim", 9, 4, flat=0.25, bone="hips", wear=0.4)


@make("suit-3", ground=False)
def padded(m):
    """Shoulder guards cut from a tyre."""
    for s in (-1, 1):
        for i in range(3):
            m.lathe([(0, 0.078), (0.06, 0.06), (0.092, 0.012), (0.083, 0.008), (0, 0.062)], (s * (0.17 + i * 0.026), 0.012, 1.4 + C - i * 0.042), "#3a3d40", "rubber", 18, (0, s * (16 + i * 13), 0))
        m.box((0.05, 0.1, 0.012), (s * 0.18, 0.012, 1.482 + C), "#ffffff", "trim", 0.004, (0, s * 14, 0))
    m.box((0.2, 0.026, 0.12), (0, -0.158, 1.3 + C), "#3a3d40", "rubber", 0.014)
    m.box((0.12, 0.012, 0.03), (0, -0.176, 1.345 + C), "#ffffff", "trim", 0.004)
