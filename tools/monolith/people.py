"""The explorer: a body in layers, a face, and what one can pick at the start."""
from kit import *  # noqa: F403
from actors import mirrored, skin
from mathutils import Vector, noise

SURFACES["suit"], SURFACES["flesh"] = (0.88, 0, 0, 5), (0.52, 0, 0, 6)  # tinted by the game
SURFACES["hair"] = (0.78, 0, 0, 7)

EXPLORER = mirrored([
    ("hips", None, (0, 0, 0.95)), ("spine", "hips", (0, 0.01, 1.08)), ("chest", "spine", (0, 0.015, 1.24)), ("neck", "chest", (0, 0.015, 1.47)), ("head", "neck", (0, 0, 1.56)),
    ("armL", "chest", (0.175, 0.015, 1.41)), ("foreL", "armL", (0.35, 0.03, 1.215)), ("handL", "foreL", (0.505, -0.005, 1.03)),
    ("knuckL", "handL", (0.565, -0.02, 0.955)), ("tipL", "knuckL", (0.592, -0.026, 0.915)), ("thumbL", "handL", (0.53, -0.045, 0.99)),
    ("legL", "hips", (0.095, 0, 0.91)), ("shinL", "legL", (0.115, -0.01, 0.5)), ("footL", "shinL", (0.125, 0.02, 0.1)),
    ("lidL", "head", (0.036, -0.083, 1.662)),
])


def wrinkles(p, n):
    """Cloth that has been slept in."""
    x = abs(p.x)
    roll = 0
    if p.z < 0.95:
        roll = sin(p.z * 74 + sin(math.atan2(p.y, x - 0.11)) * 1.8) * 0.0045 * (0.5 + 0.5 * noise.noise(p * 6))
    elif x > 0.22:
        roll = sin((x - p.z) * 72 + p.y * 14) * 0.0045 * (0.55 + 0.45 * noise.noise(p * 7))
    elif p.z < 1.16:
        roll = sin(p.z * 66 + p.x * 9) * 0.004
    return p + n * roll


def head(m):
    from mathutils import Vector

    def face(p, n):
        # Sockets, then the crease under the lips.
        for s in (-1, 1):
            d = Vector((p.x - s * 0.036, 0, (p.z - 1.661) * 1.25)).length
            if p.y < -0.02:
                p = p + Vector((0, 0.02 * math.exp(-(d / 0.021) ** 2), 0))
        if p.y < -0.05:
            p = p + Vector((0, 0.0055 * math.exp(-((p.z - 1.583) / 0.0045) ** 2) * math.exp(-(p.x / 0.024) ** 4), 0))
            p = p + Vector((0, -0.004 * math.exp(-((p.z - 1.591) / 0.006) ** 2 - (p.x / 0.018) ** 2), 0))
            p = p + Vector((0, -0.005 * math.exp(-((p.z - 1.575) / 0.007) ** 2 - (p.x / 0.016) ** 2), 0))
        return p
    o = m.blob([
        ("ball", (0, 0.012, 1.69), 0.108, (0.88, 1.03, 1.0)), ("ball", (0, -0.018, 1.62), 0.082, (0.92, 0.98, 1.0)), ("ball", (0, -0.044, 1.563), 0.043, (1.08, 1, 0.8)),
        ("ball", (0.045, -0.04, 1.625), 0.036), ("ball", (-0.045, -0.04, 1.625), 0.036), ("limb", (-0.04, -0.074, 1.688), (0.04, -0.074, 1.688), 0.017, 0.017),
        ("limb", (0, -0.089, 1.668), (0, -0.109, 1.622), 0.008, 0.0135), ("ball", (0.011, -0.099, 1.617), 0.0085), ("ball", (-0.011, -0.099, 1.617), 0.0085),
        ("limb", (0, 0.022, 1.44), (0, 0.012, 1.58), 0.056, 0.052),
        *[("ball", (s * 0.095, 0.014, 1.646), 0.03, (0.36, 0.72, 1.05)) for s in (-1, 1)],
    ], "#d8a283", "flesh", 0.0062, 5, 4200, sculpt=face, wear=0.1)
    # Warmer cheeks, nose and ears.
    import numpy as np
    co = np.array([v.co for v in o.data.vertices])
    paint = np.repeat(srgb("#dba789")[None], len(co), 0)
    red = np.zeros(len(co))
    for at, r in (((0.05, -0.075, 1.622), 0.028), ((-0.05, -0.075, 1.622), 0.028), ((0, -0.11, 1.62), 0.016), ((0.098, 0.014, 1.646), 0.03), ((-0.098, 0.014, 1.646), 0.03)):
        red = np.maximum(red, np.exp(-(np.linalg.norm(co - np.array(at), axis=1) / r) ** 2))
    lips = np.exp(-((co[:, 2] - 1.583) / 0.0095) ** 2 - (co[:, 0] / 0.023) ** 4) * (co[:, 1] < -0.06)
    paint = paint * (1 - 0.42 * red[:, None] * np.array([0.35, 1, 1])) * (1 - 0.6 * lips[:, None] * np.array([0.3, 1, 0.9]))
    m.parts[-1]["paint"] = paint
    m.parts[-1]["bone"] = "head"
    for s, k in ((1, "L"), (-1, "R")):
        m.ball(0.0165, (s * 0.036, -0.0815, 1.661), "#f1ece2", "pearl", 16, bone="head")
        m.lathe([(0, 0.0012), (0.0082, 0.0002), (0.0086, -0.002)], (s * 0.0355, -0.0975, 1.661), "#4d7466", "varnish", 16, (90, 0, 0), bone="head", wear=0)
        m.lathe([(0, 0.0016), (0.0042, 0.0012), (0.0046, -0.001)], (s * 0.0355, -0.0979, 1.661), "#0c0c0e", "varnish", 12, (90, 0, 0), bone="head", wear=0)
        # The lid is a half shell that turns down over the eye.
        m.lathe([(0.0184, 0), (0.0172, 0.007), (0.012, 0.0142), (0, 0.0184)], (s * 0.036, -0.0812, 1.661), "#cf9678", "flesh", 16, (-38, 0, 0), bone="lid" + k, wear=0)
        m.tube([(s * 0.017, -0.0955, 1.6865), (s * 0.034, -0.0985, 1.6935), (s * 0.054, -0.085, 1.689)], [0.0042, 0.0052, 0.0028], "#6b4a34", "hair", 7, bone="head")


@make("explorer", bones=EXPLORER, ground=False)
def explorer(m):
    ends = {"handL": (0.565, -0.02, 0.955), "handR": (-0.565, -0.02, 0.955), "footL": (0.13, -0.1, 0.04), "footR": (-0.13, -0.1, 0.04), "head": (0, 0, 1.78), "neck": (0, 0, 1.56), "tipL": (0.61, -0.03, 0.88), "tipR": (-0.61, -0.03, 0.88), "thumbL": (0.545, -0.075, 0.95), "thumbR": (-0.545, -0.075, 0.95),
            "lidL": (0.036, -0.12, 1.7), "lidR": (-0.036, -0.12, 1.7)}
    two = lambda f: [q for s in (1, -1) for q in f(s)]
    trousers = m.blob([("ball", (0, 0.005, 0.94), 0.142, (1, 0.8, 0.8)), *two(lambda s: (("limb", (s * 0.075, 0.003, 0.9), (s * 0.115, -0.012, 0.5), 0.093, 0.071), ("limb", (s * 0.115, -0.012, 0.5), (s * 0.124, 0.012, 0.2), 0.073, 0.062)))],
                      "#5a5446", "cloth", 0.0115, 4, 3400, 0.007, 5, sculpt=wrinkles)
    skin(m, trousers, ends)
    jacket = m.blob([("limb", (0, 0.012, 0.97), (0, 0.012, 1.27), 0.148, 0.152, 0.78), ("limb", (-0.11, 0.015, 1.375), (0.11, 0.015, 1.375), 0.088, 0.088), ("ball", (0, -0.02, 1.33), 0.12, (1.15, 0.85, 0.85)), ("limb", (0, 0.018, 1.4), (0, 0.016, 1.475), 0.085, 0.064),
                     *two(lambda s: (("limb", (s * 0.155, 0.015, 1.4), (s * 0.35, 0.03, 1.215), 0.068, 0.056), ("limb", (s * 0.35, 0.03, 1.215), (s * 0.472, 0.002, 1.07), 0.057, 0.049)))],
                    "#d5d0c4", "suit", 0.0115, 4, 4600, 0.008, 5, sculpt=wrinkles)
    skin(m, jacket, ends)
    head(m)

    # Collar, zip, cream yoke.
    m.lathe([(0.082, 1.44), (0.079, 1.49), (0.087, 1.52), (0.076, 1.518), (0.064, 1.47)], (0, 0.01, 0), CREAM, "cloth", 24, scale=(1, 0.96, 1), bone="neck")
    m.box((0.016, 0.014, 0.34), (0, -0.128, 1.08), STEEL, "steel", 0.003, (-4, 0, 0), bone="chest")
    # Harness.
    for s, k in ((1, "L"), (-1, "R")):
        m.tube([(s * 0.09, 0.15, 1.2), (s * 0.118, 0.105, 1.42), (s * 0.115, 0.0, 1.478), (s * 0.105, -0.105, 1.4), (s * 0.115, -0.138, 1.25), (s * 0.125, -0.1, 1.09)], 0.02, LEATHER, "leather", 8, 5, flat=0.32, bone="chest")
        m.box((0.05, 0.016, 0.035), (s * 0.113, -0.142, 1.29), BRASS, "brass", 0.005, bone="chest")
    m.tube([(0.11, -0.142, 1.235), (0, -0.158, 1.23), (-0.11, -0.142, 1.235)], 0.013, LEATHER, "leather", 8, flat=0.4, bone="chest")
    # Belt and pouches.
    m.lathe([(0.15, 0.965), (0.158, 0.97), (0.158, 1.01), (0.15, 1.015)], (0, 0.01, 0), LEATHER, "leather", 30, scale=(1, 0.83, 1), bone="hips")
    m.box((0.06, 0.02, 0.05), (0, -0.124, 0.965), BRASS, "brass", 0.008, bone="hips")
    for a, w in ((58, 0.075), (118, 0.09), (-62, 0.085), (-112, 0.07)):
        t = math.radians(a - 90)
        m.box((w, 0.045, 0.1), (cos(t) * 0.172, 0.01 + sin(t) * 0.142, 0.895), "#7d5b3a", "leather", 0.014, (0, 0, a), bone="hips")
        m.box((w * 1.04, 0.05, 0.035), (cos(t) * 0.174, 0.01 + sin(t) * 0.144, 0.965), "#6a4a2e", "leather", 0.01, (0, 0, a), bone="hips")

    def side(s, k):
        # Hands: palm, four fingers in two links, a thumb. Gloves stop at the knuckles.
        m.blob([("limb", (s * 0.492, 0.0, 1.046), (s * 0.55, -0.016, 0.972), 0.03, 0.033, 0.8), ("limb", (s * 0.545, -0.036, 0.98), (s * 0.56, 0.006, 0.965), 0.024, 0.024)], "#6d4a2f", "leather", 0.0075, 3, 520, bone="hand" + k)
        for i in range(4):
            y, l = -0.046 + i * 0.0185, (0.9, 1, 0.97, 0.8)[i]
            a, b, c = Vector((s * 0.558, y + 0.004, 0.957)), Vector((s * 0.592, y, 0.916)), Vector((s * (0.592 + 0.017 * l), y - 0.003, 0.916 - 0.042 * l))
            m.tube([a, (a + b) / 2, b], [0.0112, 0.0108, 0.01], "#d8a283", "flesh", 8, 2, bone="knuck" + k)
            m.tube([b, (b + c) / 2, c], [0.0102, 0.0096, 0.0072], "#d8a283", "flesh", 8, 2, bone="tip" + k)
        m.tube([(s * 0.527, -0.03, 0.997), (s * 0.536, -0.058, 0.972), (s * 0.549, -0.074, 0.94)], [0.0145, 0.0125, 0.009], "#d8a283", "flesh", 9, 2, bone="thumb" + k)
        m.lathe([(0.044, -0.03), (0.052, -0.02), (0.052, 0.03), (0.046, 0.035)], (s * 0.482, 0.002, 1.058), LEATHER, "leather", 18, (0, s * 140, 0), bone="hand" + k)
        # Boots.
        m.blob([("limb", (s * 0.124, 0.014, 0.27), (s * 0.125, 0.018, 0.1), 0.067, 0.06), ("limb", (s * 0.125, 0.02, 0.065), (s * 0.131, -0.115, 0.045), 0.056, 0.05), ("ball", (s * 0.131, -0.105, 0.05), 0.055, (0.95, 1.1, 0.8))], "#4f3827", "leather", 0.011, 3, 900, 0.003, 14, bone="foot" + k)
        m.box((0.112, 0.27, 0.032), (s * 0.129, -0.045, 0.0), "#26221f", "rubber", 0.012, bone="foot" + k)
        for z in (0.17, 0.25):
            m.lathe([(0.064, 0), (0.071, 0.004), (0.071, 0.022), (0.064, 0.026)], (s * 0.1245, 0.015, z), "#2f241b", "leather", 20, bone="shin" + k if z > 0.2 else "foot" + k)
        m.box((0.03, 0.014, 0.022), (s * 0.19, 0.0, 0.252), BRASS, "brass", 0.004, (0, 0, s * 80), bone="shin" + k)
        # Knee pads.
        m.cushion((0.115, 0.05, 0.135), (s * 0.116, -0.075, 0.445), "#7d5b3a", "leather", 0.6, bone="shin" + k)
        m.tube([(s * 0.06, -0.05, 0.5), (s * 0.05, 0.03, 0.5), (s * 0.115, 0.07, 0.5), (s * 0.18, 0.03, 0.5), (s * 0.17, -0.05, 0.5)], 0.01, "#3d2c1f", "leather", 6, flat=0.5, bone="shin" + k)
        # A patch on the arm.
        m.lathe([(0.058, -0.02), (0.067, -0.014), (0.066, 0.014), (0.057, 0.02)], (s * 0.27, 0.024, 1.305), CREAM, "cloth", 20, (0, s * 138, 0), bone="arm" + k)
    sides(side)


@make("pack", ground=False)
def pack(m):
    """Worn on the back; the origin is the joint of the chest."""
    z0 = -1.24
    m.blob([("limb", (0, 0.2, 1.06 + z0), (0, 0.2, 1.34 + z0), 0.115, 0.11, 0.75), ("limb", (-0.07, 0.19, 1.1 + z0), (0.07, 0.19, 1.1 + z0), 0.1, 0.1), ("limb", (-0.06, 0.19, 1.36 + z0), (0.06, 0.19, 1.36 + z0), 0.085, 0.085)], "#7a5b3d", "leather", 0.016, 4, 1200, 0.007, 8)
    m.box((0.2, 0.05, 0.16), (0, 0.29, 1.08 + z0), "#8a6847", "leather", 0.025)
    for s in (-1, 1):
        m.blob([("limb", (s * 0.155, 0.2, 1.08 + z0), (s * 0.155, 0.2, 1.2 + z0), 0.045, 0.042)], "#6a4d32", "leather", 0.014, 3, 260)
        m.box((0.02, 0.012, 0.3), (s * 0.07, 0.293, 1.13 + z0), "#3d2c1f", "leather", 0.003, (4, 0, 0))
        m.box((0.032, 0.014, 0.024), (s * 0.07, 0.305, 1.27 + z0), BRASS, "brass", 0.004)
        m.ring(0.058, 0.009, (s * 0.12, 0.2, 1.48 + z0), "#3d2c1f", "leather", 16, 6, (0, 90, 0))
    m.cyl(0.054, 0.44, (-0.22, 0.2, 1.48 + z0), CREAM, "cloth", 18, 0.014, rot=(0, 90, 0))
    # A lamp on the shoulder.
    m.cyl(0.03, 0.05, (-0.155, -0.03, 1.455 + z0), STEEL, "steel", 14, rot=(90, 0, 0))
    m.ball(0.024, (-0.155, -0.082, 1.455 + z0), AMBER, "dim", 12, (1, 0.5, 1))
    m.tube([(0.11, 0.24, 1.36 + z0), (0.13, 0.25, 1.62 + z0), (0.134, 0.25, 1.8 + z0)], [0.006, 0.0045, 0.003], STEEL, "steel", 6)


# --- Hair, relative to the joint of the head ---------------------------------------------
Z = -1.56


def locks(m, parts, faces=1500, voxel=0.0085, fold=0.0055, freq=26):
    """`stretch` turns the noise into strands."""
    m.blob([(k, (a[0], a[1], a[2] + Z), *rest) if k == "ball" else (k, (a[0], a[1], a[2] + Z), (rest[0][0], rest[0][1], rest[0][2] + Z), *rest[1:]) for k, a, *rest in parts], "#c9b8a4", "hair", voxel, 3, faces, fold, freq, stretch=(1, 1, 0.22))


CAP = [("ball", (0, 0.026, 1.705), 0.113, (0.92, 1.03, 0.98)), ("ball", (0, 0.05, 1.66), 0.1, (0.95, 0.95, 1.0))]


def fringe(m, n, seed, long=0.05, spread=1.15, tilt=0.35):
    r = rnd(seed)
    for i in range(n):
        a = -pi / 2 + (i / (n - 1) - 0.5) * 2 * spread
        c, s = cos(a), sin(a)
        l = long * r.uniform(0.7, 1.2)
        m.tube([(c * 0.075, 0.02 + s * 0.08, 1.79 + Z), (c * 0.102, 0.018 + s * 0.114, 1.755 + Z), (c * 0.108 + tilt * l, 0.014 + s * 0.124, 1.745 - l * 0.55 + Z), (c * 0.104 + tilt * l * 1.6, 0.014 + s * 0.12, 1.73 - l + Z)], [0.018, 0.021, 0.014, 0.003], "#c9b8a4", "hair", 7, flat=0.5)


@make("hair-0", ground=False)
def hair0(m):
    """Short, pushed to the side."""
    locks(m, CAP)
    fringe(m, 9, 1, 0.032, 1.0, 0.7)
    r = rnd(2)
    for i in range(12):
        a = r.uniform(0, tau)
        m.tube([(cos(a) * 0.05, 0.03 + sin(a) * 0.055, 1.8 + Z), (cos(a) * 0.075 + 0.015, 0.03 + sin(a) * 0.08, 1.812 + Z), (cos(a) * 0.1 + 0.03, 0.03 + sin(a) * 0.1, 1.79 + Z)], [0.02, 0.017, 0.003], "#c9b8a4", "hair", 6, flat=0.6)


@make("hair-1", ground=False)
def hair1(m):
    """A high bun."""
    locks(m, [*CAP, ("ball", (0, 0.085, 1.815), 0.058, (1, 1, 0.92))])
    m.ring(0.034, 0.012, (0, 0.07, 1.782 + Z), ORANGE, "cloth", 18, 7, (30, 0, 0))
    fringe(m, 5, 3, 0.05, 1.25, 0.1)


@make("hair-2", ground=False)
def hair2(m):
    """A long braid."""
    locks(m, CAP)
    fringe(m, 8, 5, 0.055, 1.2, 0.35)
    for i in range(7):
        t = i / 6
        m.ball(0.032 * (1 - t * 0.45), (sin(i * 1.6) * 0.008, 0.135 + 0.035 * sin(t * 2.4), 1.63 - i * 0.043 + Z), "#c9b8a4", "hair", 12, (1.1, 0.8, 0.95))
    m.ring(0.015, 0.008, (0, 0.16, 1.375 + Z), ORANGE, "cloth", 14, 6)


@make("hair-3", ground=False)
def hair3(m):
    """Curls."""
    r = rnd(9)
    parts = [("ball", (0, 0.035, 1.71), 0.13, (0.98, 1, 0.95))]
    for i in range(46):
        a, b = i * 2.4, math.acos(1 - 1.25 * (i + 0.5) / 46)
        parts.append(("ball", (sin(b) * cos(a) * 0.125, 0.04 + sin(b) * sin(a) * 0.125, 1.71 + cos(b) * 0.12), 0.027 * r.uniform(0.85, 1.2)))
    locks(m, [p for p in parts if not (p[1][1] < -0.055 and p[1][2] < 1.735)], 2200, 0.0085, 0.004, 40)


@make("hair-4", ground=False)
def hair4(m):
    """To the shoulders."""
    locks(m, [*CAP, *[("limb", (s * 0.085, 0.045, 1.67), (s * 0.092, 0.05, 1.51), 0.036, 0.026) for s in (-1, 1)], ("limb", (0, 0.085, 1.66), (0, 0.1, 1.5), 0.07, 0.05), *[("limb", (s * 0.05, 0.08, 1.66), (s * 0.055, 0.09, 1.49), 0.055, 0.036) for s in (-1, 1)]], 2000)
    fringe(m, 8, 8, 0.075, 1.1, -0.3)


@make("hair-5", ground=False)
def hair5(m):
    """A crest between shaved sides."""
    locks(m, [("ball", (0, 0.028, 1.7), 0.1085, (0.885, 1.03, 1.0))], 700, 0.011, 0)
    r = rnd(12)
    for i in range(15):
        t = i / 14
        a = -0.35 + t * 2.75
        y, z = 0.022 - cos(a) * 0.112, 1.7 + sin(a) * 0.108
        for s in (-0.6, 0.6):
            m.tube([(s * 0.018, y, z + Z), (s * 0.022, y - cos(a) * 0.03 + 0.01, z + sin(a) * 0.035 + Z), (s * r.uniform(-0.02, 0.05), y - cos(a) * 0.045 + 0.045, z + sin(a) * 0.075 + Z)], [0.019, 0.017, 0.003], "#c9b8a4", "hair", 6, flat=0.7)


# --- What one wears over the jacket: relative to the chest ------------------------------
C = -1.24


@make("suit-1", ground=False)
def scarf(m):
    """A long scarf."""
    m.blob([("limb", (-0.05, -0.06, 1.47 + C), (0.07, -0.05, 1.475 + C), 0.036, 0.036), ("limb", (0.07, -0.05, 1.475 + C), (0.08, 0.06, 1.49 + C), 0.036, 0.034), ("limb", (0.08, 0.06, 1.49 + C), (-0.06, 0.085, 1.49 + C), 0.034, 0.034), ("limb", (-0.06, 0.085, 1.49 + C), (-0.09, -0.02, 1.475 + C), 0.034, 0.036), ("limb", (-0.09, -0.02, 1.475 + C), (-0.03, -0.075, 1.465 + C), 0.036, 0.036),
            ("limb", (0.03, -0.09, 1.46 + C), (0.065, -0.155, 1.3 + C), 0.034, 0.028, 0.6), ("limb", (0.065, -0.155, 1.3 + C), (0.075, -0.165, 1.13 + C), 0.03, 0.034, 0.5)], "#d5d0c4", "suit", 0.011, 4, 1500, 0.007, 12)


@make("suit-2", ground=False)
def poncho(m):
    """A cape cut from a tarpaulin."""
    def shape(a, r, z):
        k = max(0, (1.42 - z) / 0.36)
        front = cos(a + pi / 2)
        return r * (1 + 0.05 * k * sin(a * 9) + 0.02 * sin(a * 23) * k), z - 0.05 * k * abs(sin(a * 4)) - 0.05 * k * front
    m.lathe([(0.075, 1.52 + C), (0.1, 1.49 + C), (0.2, 1.435 + C), (0.262, 1.36 + C), (0.285, 1.25 + C), (0.3, 1.13 + C), (0.292, 1.13 + C), (0.275, 1.25 + C), (0.25, 1.35 + C), (0.19, 1.42 + C), (0.09, 1.475 + C)],
            (0, 0.02, 0), "#d5d0c4", "suit", 60, scale=(1, 0.86, 1), petals=lambda a, r, z: shape(a, r, z - C)[0:1] + (shape(a, r, z - C)[1] + C,))
    m.ball(0.024, (0.055, -0.115, 1.455 + C), BRASS, "brass", 14)


@make("suit-3", ground=False)
def padded(m):
    """Shoulder guards cut from a tyre."""
    for s in (-1, 1):
        for i in range(3):
            m.lathe([(0, 0.078), (0.06, 0.06), (0.092, 0.012), (0.083, 0.008), (0, 0.062)], (s * (0.17 + i * 0.026), 0.012, 1.4 + C - i * 0.042), "#3a3d40", "rubber", 18, (0, s * (16 + i * 13), 0))
        m.box((0.05, 0.1, 0.012), (s * 0.18, 0.012, 1.482 + C), "#d5d0c4", "suit", 0.004, (0, s * 14, 0))
    m.box((0.2, 0.026, 0.12), (0, -0.158, 1.3 + C), "#3a3d40", "rubber", 0.014)
    m.box((0.12, 0.012, 0.03), (0, -0.176, 1.345 + C), "#d5d0c4", "suit", 0.004)
