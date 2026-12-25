"""The three keepers below: the one in the drain, the one that is a furnace, and the thin one. Fronts face -y."""
from kit import *  # noqa: F403
from fauna import paint, blend, eye, noise, np, Vector
from things import blade
from deep import grain, HOT, SLAG, LUX

BILE, MUD, GUT = "#c6e04a", "#4d5638", "#a8485a"

MOTHER = [("root", None, (0, 0, 0)), ("body", "root", (0, 0, 1.1)), ("lid", "body", (0, 0.75, 2.35)), ("chin", "body", (0, 0.2, 1.25)), ("sac", "body", (0, 0.15, 1.75)), ("tongue", "body", (0, -0.4, 1.5)), ("eyeL", "lid", (1.05, 0.1, 3.35)), ("eyeR", "lid", (-1.05, 0.1, 3.35))]
FROND = [(i / 6 * tau + 0.5) for i in range(6)]
for _i, _a in enumerate(FROND):
    MOTHER += [(f"f{_i}", "body", (sin(_a) * 2.35, -cos(_a) * 2.1 + 0.35, 1.0))]


@make("mother", bones=MOTHER, ground=False)
def mother(m):
    """She filled the drain, then the drain filled her."""
    coarse(2.2)
    r = rnd(17)

    def warts(p, n):
        return p + n * (noise.noise(p * 2.1) * 0.09 + max(0, noise.noise(p * 4.6 + Vector((3, 1, 2)))) * 0.15 * (p.z > 1.2))
    # Trunk, a wide basin of flesh.
    m.blob([("ball", (0, 0.7, 0.7), 2.35, (1.12, 1.0, 0.85)), ("ball", (0, -0.2, 0.0), 2.3, (1.18, 1.05, 0.75)), ("ball", (0, 1.5, 1.7), 1.45, (1.25, 0.9, 1.0)), ("ball", (1.75, 0.4, 0.8), 1.1), ("ball", (-1.75, 0.4, 0.8), 1.1)], MUD, "flesh", 0.11, 4, 4200, sculpt=warts, bone="body")
    paint(m, lambda c: blend("#2c3222", "#77804f", (c[:, 2] + 0.2) / 2.8) * grain(c, 1.7, 0.75, 0.6))
    # Upper jaw: a lid as wide as she is.
    m.blob([("ball", (0, -0.35, 2.72), 1.75, (1.2, 1.08, 0.5)), ("ball", (0, 0.75, 2.75), 1.35, (1.2, 0.9, 0.62)), ("ball", (1.05, -0.1, 3.05), 0.62), ("ball", (-1.05, -0.1, 3.05), 0.62), ("limb", (-1.55, -1.25, 2.45), (1.55, -1.25, 2.45), 0.34, 0.34), ("limb", (-0.9, -1.85, 2.4), (0.9, -1.85, 2.4), 0.3, 0.3)], MUD, "flesh", 0.09, 4, 3600, sculpt=warts, bone="lid")
    paint(m, lambda c: blend("#434b2e", "#8f9660", (c[:, 2] - 2.1) / 1.3) * grain(c, 2, 0.75, 0.55))
    m.lathe([(0, 0.12), (1.0, 0.09), (1.72, 0.0), (1.82, 0.05)], (0, -0.4, 2.28), GUT, "flesh", 40, scale=(1.1, 0.98, 1), bone="lid")
    # Lower jaw.
    m.blob([("ball", (0, -0.5, 1.35), 1.72, (1.2, 1.05, 0.42)), ("limb", (-1.5, -1.35, 1.62), (1.5, -1.35, 1.62), 0.3, 0.3), ("limb", (-0.85, -1.95, 1.62), (0.85, -1.95, 1.62), 0.27, 0.27), ("ball", (0, -1.2, 1.05), 1.0, (1.3, 0.8, 0.6))], "#8d8c62", "flesh", 0.09, 4, 2600, 0.03, 2.4, bone="chin")
    paint(m, lambda c: blend("#4d5232", "#a7a274", (c[:, 2] - 0.7) / 1.0) * grain(c, 2.2, 0.8, 0.45))
    m.lathe([(0, 0.0), (1.0, 0.03), (1.7, 0.12), (1.8, 0.06)], (0, -0.45, 1.74), GUT, "flesh", 40, scale=(1.1, 0.98, 1), bone="chin")
    # Teeth: broken pipes on the top row, bars of the old grate below.
    for i in range(17):
        a = pi * (i + 0.5) / 17
        x, y = cos(a) * 1.85, -0.45 - sin(a) * 1.62
        h = r.uniform(0.3, 0.62) * (0.7 + 0.5 * sin(a))
        m.lathe([(0.085, 0.0), (0.075, -h * 0.6), (0.02, -h)], (x, y, 2.36), "#d9cfa6", "bone", 9, (sin(a) * 10, cos(a) * 12, 0), bone="lid")
        if i % 2:
            h2 = r.uniform(0.3, 0.6)
            m.lathe([(0.075, 0.0), (0.06, h2 * 0.6), (0.012, h2)], (cos(a + 0.09) * 1.76, -0.45 - sin(a + 0.09) * 1.54, 1.78), RUST, "iron", 8, (sin(a) * -10, cos(a) * -12, 0), bone="chin")
    # Behind them, what she guards.
    m.ball(1.2, (0, 0.35, 2.0), "#160a0c", "black", 22, (1.25, 0.85, 0.55), bone="body")
    m.blob([("ball", (0, -0.05, 1.98), 0.58, (1.15, 0.95, 0.85)), ("ball", (0.44, 0.1, 1.95), 0.32), ("ball", (-0.44, 0.08, 1.98), 0.34), ("ball", (0.12, 0, 2.3), 0.24)], BILE, "glow", 0.06, 5, 900, 0.03, 3, bone="sac")
    for i in range(7):
        a = i / 7 * tau
        m.tube([(cos(a) * 0.3, 0.1 + sin(a) * 0.2, 2.42), (cos(a) * 0.72, 0.0 + sin(a) * 0.45, 2.05), (cos(a) * 0.5, 0.05 + sin(a) * 0.3, 1.55)], [0.03, 0.05, 0.03], "#7c2f42", "flesh", 7, 4, bone="sac")
    m.tube([(0, 0.0, 1.72), (0, -0.9, 1.86), (0, -1.8, 1.92), (0.1, -2.6, 1.82), (0.16, -3.1, 1.6)], [0.5, 0.46, 0.42, 0.3, 0.06], "#c8566a", "flesh", 14, 5, flat=0.3, bone="tongue")
    # Eyes like the lamps of a station nobody uses.
    for s, k in ((1, "L"), (-1, "R")):
        m.tube([(s * 1.0, 0.05, 3.1), (s * 1.08, 0.0, 3.4), (s * 1.16, -0.1, 3.62)], [0.42, 0.32, 0.34], MUD, "flesh", 14, 3, bone="eye" + k)
        m.ball(0.36, (s * 1.18, -0.16, 3.74), "#b8a52e", "dim", 22, bone="eye" + k)
        m.ball(0.17, (s * 1.2, -0.45, 3.73), "#0d0b08", "varnish", 14, (1.7, 0.5, 0.34), bone="eye" + k)
        # A heavy brow, and the cage of the lamp it once was.
        m.blob([("ball", (s * 1.17, 0.02, 3.97), 0.42, (1.15, 1.15, 0.62)), ("limb", (s * 0.78, -0.46, 3.86), (s * 1.55, -0.34, 4.02), 0.13, 0.13)], "#39401f", "flesh", 0.055, 3, 320, 0.03, 5, bone="eye" + k)
        m.blob([("limb", (s * 0.85, -0.4, 3.46), (s * 1.5, -0.36, 3.5), 0.12, 0.12)], MUD, "flesh", 0.055, 3, 160, bone="eye" + k)
        for i in range(3):
            m.tube([(s * (0.98 + i * 0.2), -0.44, 3.42), (s * (0.98 + i * 0.2), -0.6, 3.72), (s * (0.98 + i * 0.2), -0.42, 4.02)], 0.028, RUST, "iron", 7, 4, bone="eye" + k)
        for x, y, z, q in ((0.52, -1.1, 3.38, 0.12), (0.78, -1.28, 3.14, 0.085), (0.3, -1.36, 3.24, 0.075)):
            m.ball(q * 1.5, (s * x, y + 0.05, z), MUD, "flesh", 12, bone="lid")
            m.ball(q, (s * x, y - q * 0.8, z + 0.02), "#b8a52e", "dim", 12, bone="lid")
    # The city she swallowed: grates, pipes, a sign, all grown in.
    for i in range(9):
        a = 0.35 + i / 8 * 2.45
        x, y = cos(a) * 2.35, 0.9 + sin(a) * 1.75
        z = 1.7 + 0.5 * sin(i * 2.1)
        kind = i % 3
        if kind == 0:
            m.lathe([(0.3, -0.5), (0.3, 0.42), (0.38, 0.44), (0.38, 0.54), (0.27, 0.54), (0.25, 0.1), (0, 0.08)], (x, y, z), RUST, "iron", 20, (-sin(a) * 48, cos(a) * 48, 0), bone="body")
        elif kind == 1:
            for j in range(4):
                m.box((0.06, 0.06, 0.95), (x + (j - 1.5) * 0.17 * sin(a), y - (j - 1.5) * 0.17 * cos(a), z - 0.35), "#5d4a3c", "iron", 0.015, (-sin(a) * 34, cos(a) * 34, 0), bone="body")
        else:
            m.box((0.95, 0.09, 0.6), (x, y, z - 0.1), CREAM if i > 4 else TEAL, "paint", 0.03, (-sin(a) * 38, cos(a) * 24, math.degrees(a) + 90), bone="body")
    # A garden on her back.
    m.blob([("ball", (0, 1.7, 2.75), 1.05, (1.5, 1.1, 0.42)), ("ball", (0.9, 1.2, 3.05), 0.55, (1.2, 1.1, 0.5)), ("ball", (-0.8, 1.35, 2.98), 0.62, (1.2, 1.1, 0.5))], "#5d7030", "plant", 0.085, 3, 1300, 0.1, 3, bone="body")
    for i in range(26):
        x, y = r.uniform(-1.5, 1.5), r.uniform(0.95, 2.4)
        h = r.uniform(0.4, 1.05)
        z = 3.0 - abs(x) * 0.12
        m.tube([(x, y, z), (x * 1.05, y + 0.04, z + h * 0.6), (x * 1.15 + r.uniform(-0.1, 0.1), y + 0.14, z + h)], [0.03, 0.022, 0.004], ("#8a9a44", "#6f8f3c", "#a3a850")[i % 3], "plant", 5, 3, bone="body")
    for i in range(5):
        x, y = (i - 2) * 0.62, 1.5 + 0.35 * (i % 2)
        z = 3.02 + 0.3 * (i % 2)
        m.lathe([(0.0, 0.05), (0.12, 0.05), (0.34, 0.2), (0.4, 0.34), (0.32, 0.26), (0.1, 0.12)], (x, y, z), "#e7d8d2" if i % 2 else "#d9a3b4", "flesh", 14, flute=0.13, bone="body")
        m.ball(0.07, (x, y, z + 0.16), BILE, "glow", 9, bone="body")
    # Fronds: leaves behind her, barbels in front.
    for i, a in enumerate(FROND):
        s, c = sin(a), -cos(a)
        x, y = s * 2.35, c * 2.1 + 0.35
        front = c < -0.3
        h = 1.1 if front else 3.4 + 0.5 * sin(i * 2)
        for j in (-1, 0, 1):
            d = j * 0.42
            sx, sy = x - c * d, y + s * d
            hh = h * (1 - 0.24 * abs(j))
            m.tube([(sx, sy, 0.7), (sx + s * hh * 0.16, sy + c * hh * 0.16, 0.9 + hh * 0.5), (sx + s * hh * 0.4 - c * d * 0.5, sy + c * hh * 0.4 + s * d * 0.5, 0.95 + hh * 0.9), (sx + s * hh * 0.72 - c * d, sy + c * hh * 0.72 + s * d, 0.95 + hh * 0.98)], [0.1, 0.2 if front else 0.44, 0.16 if front else 0.34, 0.01], srgb("#4f6a34") * r.uniform(0.75, 1.2), "plant", 10, 5, flat=0.14 if not front else 0.5, bone=f"f{i}")
            if not front:
                m.tube([(sx + s * 0.03, sy + c * 0.03, 0.9), (sx + s * hh * 0.2, sy + c * hh * 0.2, 0.9 + hh * 0.5), (sx + s * hh * 0.45 - c * d * 0.5, sy + c * hh * 0.45 + s * d * 0.5, 0.97 + hh * 0.9)], [0.035, 0.03, 0.008], "#b7c25a", "dim", 6, 4, bone=f"f{i}")


N = 7
ARM = [(f"a{i}", f"a{i - 1}" if i else None, (0, -1.5 * i, 0.12)) for i in range(N)]


@make("mother-arm", bones=ARM, ground=False)
def mother_arm(m):
    """Ten metres of it, and the last two are the ones that see."""
    coarse(2)
    L = 10.5
    rad = lambda t: 0.58 * (1 - t) ** 0.7 + 0.17
    P = [(0.12 * sin(i * 0.9) * (i / 14), -L * i / 14, 0.32 + 0.12 * (1 - i / 14)) for i in range(15)]
    m.tube([(0, 0.8, 0.3), *P], [0.7, *[rad(i / 14) * (0.55 if i == 14 else 1) for i in range(15)]], MUD, "flesh", 22, 4)
    o = m.parts[-1]["o"]
    lib.bake(o)

    def weigh(part, ys):
        t = np.clip(-np.array(ys) / 1.5 - 0.0, 0, N - 1e-3)
        w = np.zeros((len(t), N))
        for n in range(N):
            # Each joint bends over half a metre on both sides.
            w[:, n] = np.clip(np.minimum((t - n) / 0.5 + 0.5 if n else 1, 1 - ((t - n - 1) / 0.5 + 0.5) if n < N - 1 else 1), 0, 1)
        w += 1e-6
        m.parts[-1]["weights"] = w / w.sum(1, keepdims=True)
    co = [v.co.copy() for v in o.data.vertices]
    for v in o.data.vertices:
        n = v.normal.copy()
        v.co += n * (noise.noise(v.co * 2.3) * 0.07 + max(0, noise.noise(v.co * 5.5)) * 0.1 + 0.035 * sin(v.co.y * 13))
    weigh(m.parts[-1], [c.y for c in co])
    paint(m, lambda c: blend("#a9a070", "#3d4629", (c[:, 2] - 0.02) / 0.6) * grain(c, 2.6, 0.75, 0.55))
    r = rnd(5)
    bone = lambda y: f"a{min(N - 1, max(0, int(-y / 1.5)))}"
    for i in range(23):
        t = (i + 0.8) / 24
        y, q = -L * t, rad(t)
        for s in (-1, 1):
            # Suckers, each with a grate in it.
            m.lathe([(q * 0.3, 0.05), (q * 0.36, 0.0), (q * 0.25, -0.035), (q * 0.16, 0.01), (0, 0.02)], (s * q * 0.5, y, 0.3 - q * 0.86), "#c78a86", "flesh", 14, (0, s * -28, 0), bone=bone(y))
        if i % 2 == 0:
            m.ball(0.06 + q * 0.1, (0.05 * sin(i), y, 0.33 + q * 0.98), BILE, "glow", 10, (1, 1.5, 0.5), bone=bone(y))
    for i in range(15):
        t = r.uniform(0.02, 0.95)
        y, q, a = -L * t, rad(t), r.uniform(0.3, 2.8)
        m.lathe([(0.055, -0.05), (0.03, 0.16), (0, r.uniform(0.3, 0.5))], (cos(a) * q, y, 0.33 + sin(a) * q), "#cbbf8e", "horn", 7, (18, cos(a) * 70, 0), bone=bone(y))
    # The end opens like a hand.
    for i in range(5):
        a = i / 5 * tau + 0.3
        c, s = cos(a), sin(a)
        m.tube([(c * 0.09, -10.35, 0.32 + s * 0.09), (c * 0.38, -10.75, 0.34 + s * 0.34), (c * 0.4, -11.2, 0.34 + s * 0.36), (c * 0.14, -11.5, 0.33 + s * 0.12)], [0.12, 0.13, 0.09, 0.01], "#77804f", "flesh", 9, 4, flat=0.6, bone="a6")
        m.lathe([(0.03, 0), (0, 0.24)], (c * 0.17, -11.44, 0.33 + s * 0.15), "#e0d6ac", "horn", 6, (110, 0, 0), bone="a6")
    m.ball(0.14, (0, -10.55, 0.33), BILE, "glow", 12, bone="a6")


SMELTER = [("hips", None, (0, 0, 3.25)), ("spine", "hips", (0, 0, 3.7)), ("chest", "spine", (0, 0.05, 4.5)), ("head", "chest", (0, -0.75, 6.15)), ("doorL", "chest", (0.64, -1.18, 4.95)), ("doorR", "chest", (-0.64, -1.18, 4.95)), ("heart", "chest", (0, -0.45, 4.95))]
for _s, _k in ((1, "L"), (-1, "R")):
    SMELTER += [("arm" + _k, "chest", (_s * 1.6, 0, 5.75)), ("fore" + _k, "arm" + _k, (_s * 1.82, 0, 4.15)), ("hand" + _k, "fore" + _k, (_s * 1.82, -0.02, 2.55)),
                ("leg" + _k, "hips", (_s * 0.72, 0, 3.05)), ("shin" + _k, "leg" + _k, (_s * 0.8, -0.1, 1.72)), ("foot" + _k, "shin" + _k, (_s * 0.82, 0.06, 0.4))]


@make("smelter", bones=SMELTER, ground=False)
def smelter(m):
    """Seven metres of furnace. It was built to stand still."""
    coarse(2.2)
    PLATE, DEEP = "#4c423c", "#2a2523"
    at = {n: Vector(p) for n, _, p in SMELTER}
    # Pelvis and spine.
    m.lathe([(0, 0), (0.75, 0.04), (0.98, 0.25), (0.95, 0.55), (0.6, 0.72), (0, 0.74)], (0, 0, 2.88), PLATE, "iron", 30, scale=(1, 0.82, 1), bone="hips")
    m.ring(0.96, 0.07, (0, 0, 3.24), CREAM, "paint", 40, 8, bone="hips", )
    for i in range(3):
        m.box((0.52, 0.09, 1.1), ((i - 1) * 0.56, -0.78 + abs(i - 1) * 0.14, 1.98), "#6d625a" if i == 1 else PLATE, "iron", 0.035, (-6, 0, (i - 1) * -20), taper=1.12, bone="hips")
        m.box((0.4, 0.05, 0.12), ((i - 1) * 0.56, -0.83 + abs(i - 1) * 0.14, 2.2), ORANGE, "paint", 0.015, (-6, 0, (i - 1) * -20), bone="hips")
    m.tube([(0, 0.05, 3.5), (0, 0.08, 4.4)], 0.62, DEEP, "rubber", 22, 3, bone="spine")
    for i in range(4):
        m.ring(0.64, 0.055, (0, 0.06, 3.62 + i * 0.2), "#5e4636", "iron", 28, 7, bone="spine")
    for s in (-1, 1):
        m.tube([(s * 0.55, -0.35, 3.4), (s * 0.82, -0.5, 3.9), (s * 0.7, -0.6, 4.5)], 0.075, STEEL, "steel", 10, 4, bone="spine")
    # The boiler. Its front is open: the doors close it.
    shell = [(0.5, 4.25), (0.95, 4.32), (1.32, 4.7), (1.42, 5.3), (1.3, 5.95), (0.9, 6.3), (0.45, 6.38), (0, 6.38)]
    import bmesh
    bm = bmesh.new()
    SEG = 36
    rows = []
    for q, z in shell:
        rows.append([bm.verts.new((sin(j / SEG * tau) * q, -cos(j / SEG * tau) * q * 0.88 + 0.05, z)) for j in range(SEG)] if q else [bm.verts.new((0, 0.05, z))])
    for a, b in zip(rows, rows[1:]):
        for j in range(SEG):
            k = (j + 1) % SEG
            mid = (sum(v.co.z for v in (a[j], b[0])) / 2, min(j, SEG - 1 - j))
            if 4.6 < mid[0] < 5.75 and mid[1] < 3:
                continue
            bm.faces.new((a[j], a[k], b[k], b[j]) if len(b) > 1 else (a[j], a[k], b[0]))
    o = m.add(bm, PLATE, "iron", bone="chest")
    s_ = o.modifiers.new("t", "SOLIDIFY")
    s_.thickness = 0.09
    lib.bake(o)
    paint(m, lambda c: blend("#6b3e28", PLATE, (c[:, 2] - 4.2) / 1.5) * grain(c, 1.6, 0.8, 0.5))
    m.ball(1.08, (0, 0.12, 5.2), "#120c0a", "black", 24, (1, 0.8, 0.86), bone="chest")
    for z, q in ((4.62, 1.3), (5.78, 1.38)):
        for j in range(26):
            a = j / 26 * tau
            if abs(math.remainder(a, tau)) < 0.62:
                continue
            m.ball(0.052, (sin(a) * q, 0.05 - cos(a) * q * 0.88, z), BRASS, "brass", 7, bone="chest")
    for s in (-1, 1):
        m.tube([(s * 0.52, -1.16, 4.55), (s * 0.7, -1.12, 5.2), (s * 0.56, -1.1, 5.85)], 0.075, DEEP, "iron", 9, 4, bone="chest")
    m.tube([(-0.6, -1.14, 5.86), (0, -1.24, 6.0), (0.6, -1.14, 5.86)], 0.085, DEEP, "iron", 9, 4, bone="chest")
    m.box((1.24, 0.24, 0.16), (0, -1.14, 4.42), DEEP, "iron", 0.04, bone="chest")
    # The fire.
    m.blob([("ball", (0, -0.42, 4.98), 0.55, (0.95, 0.75, 0.95)), ("ball", (0.22, -0.5, 5.35), 0.26), ("ball", (-0.2, -0.46, 5.38), 0.3), ("ball", (0, -0.5, 4.68), 0.36, (1.3, 0.9, 0.7))], "#ff8a35", "glow", 0.06, 5, 900, 0.03, 4, bone="heart")
    for s, k in ((1, "L"), (-1, "R")):
        n = 7
        for i in range(n):
            z = 4.6 + i * 0.165
            m.box((0.6, 0.075, 0.1), (s * 0.33, -1.2 - 0.06 * cos((i - 3) * 0.4), z), "#5e4a3e", "iron", 0.02, bone="door" + k)
        for x in (0.07, 0.34, 0.62):
            m.box((0.085, 0.11, 1.2), (s * x, -1.21, 4.55), PLATE, "iron", 0.025, bone="door" + k)
        m.box((0.34, 0.05, 0.26), (s * 0.36, -1.3, 5.05), ORANGE, "paint", 0.02, bone="door" + k)
        m.tube([(s * 0.12, -1.28, 4.95), (s * 0.12, -1.42, 5.0), (s * 0.12, -1.42, 5.3), (s * 0.12, -1.28, 5.35)], 0.028, BRASS, "brass", 7, 3, bone="door" + k)
    # Stripes, a plate with a number, and the two flues.
    for i in range(6):
        a = 2.05 + i * 0.36
        m.box((0.36, 0.05, 0.2), (sin(a) * 1.44, 0.05 - cos(a) * 1.27, 5.2), ORANGE if i % 2 else CREAM, "paint", 0.015, (0, 0, math.degrees(a)), bone="chest")
    for s, h, q in ((1, 6.95, 0.27), (-1, 7.35, 0.31)):
        m.lathe([(q, 5.6), (q * 0.95, h - 0.3), (q * 1.28, h - 0.24), (q * 1.28, h), (q, h), (q * 0.82, h - 0.5), (0, h - 0.55)], (s * 0.72, 1.12, 0), RUST, "iron", 22, bone="chest")
        m.ring(q * 1.02, 0.045, (s * 0.72, 1.12, h - 0.75), CREAM, "paint", 24, 7, bone="chest")
        m.lathe([(0, 0), (q * 0.8, 0.0)], (s * 0.72, 1.12, h - 0.5), HOT, "ember", 16, bone="chest")
    # Head: low between the shoulders, a visor and what looks through it.
    m.tube([(0, -0.45, 6.05), (0, -0.78, 6.2)], 0.36, DEEP, "rubber", 16, 1, bone="chest")
    m.lathe([(0, 0.78), (0.26, 0.77), (0.5, 0.62), (0.6, 0.28), (0.62, -0.05), (0.52, -0.18), (0.3, -0.24), (0, -0.24)], (0, -0.95, 6.12), PLATE, "iron", 30, scale=(0.95, 1, 1), bone="head")
    m.box((0.82, 0.12, 0.12), (0, -1.5, 6.27), "#ffa23c", "glow", 0.02, bone="head")
    m.box((0.96, 0.22, 0.13), (0, -1.47, 6.41), DEEP, "iron", 0.04, (14, 0, 0), bone="head")
    for i in range(5):
        m.box((0.07, 0.1, 0.36), ((i - 2) * 0.17, -1.52 + abs(i - 2) * 0.035, 5.9), "#5e4a3e", "iron", 0.02, (-8, 0, (i - 2) * -9), bone="head")
    m.box((0.1, 0.85, 0.16), (0, -1.0, 6.82), ORANGE, "paint", 0.03, bone="head")
    for s in (-1, 1):
        m.lathe([(0, 0), (0.17, 0.0), (0.19, 0.08), (0.12, 0.14), (0, 0.15)], (s * 0.55, -0.95, 6.35), BRASS, "brass", 18, (0, s * 90, 0), bone="head")
    # Arms.
    for s, k in ((1, "L"), (-1, "R")):
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.lathe([(0, 0.62), (0.34, 0.56), (0.62, 0.3), (0.7, -0.05), (0.66, -0.2), (0.55, -0.22)], a + Vector((s * 0.12, 0, 0.05)), CREAM if s > 0 else ORANGE, "paint", 30, (0, s * 20, 0), scale=(1, 1.05, 1), bone="arm" + k)
        for i in range(9):
            t = i / 9 * tau
            m.ball(0.05, a + Vector((s * 0.06 + cos(t) * 0.67, sin(t) * 0.7, -0.1 - s * cos(t) * 0.2 * s)), BRASS, "brass", 7, bone="arm" + k)
        m.tube([a, a.lerp(b, 0.5), b], [0.36, 0.3, 0.26], PLATE, "iron", 16, 3, bone="arm" + k)
        m.tube([a + Vector((0, 0.3, -0.2)), b + Vector((0, 0.27, 0.15))], 0.075, STEEL, "steel", 9, 1, bone="arm" + k)
        m.cyl(0.34, 0.66, (b.x - 0.33, b.y, b.z), DEEP, "iron", 24, 0.05, rot=(0, 90, 0), bone="fore" + k)
        m.lathe([(0.2, 0), (0.34, -0.22), (0.44, -0.75), (0.42, -1.2), (0.3, -1.38), (0, -1.38)], b, RUST, "iron", 24, bone="fore" + k)
        m.ring(0.45, 0.05, b + Vector((0, 0, -0.85)), ORANGE, "paint", 28, 7, bone="fore" + k)
        m.tube([b + Vector((s * 0.36, 0, -0.1)), b + Vector((s * 0.52, 0, -0.5)), c + Vector((s * 0.36, 0, 0.35))], 0.055, DARK, "rubber", 8, 4, bone="fore" + k)
        for i in range(3):
            m.box((0.05, 0.03, 0.36), b + Vector(((i - 1) * 0.16, -0.43, -1.1)), HOT, "ember", 0.008, bone="fore" + k)
    # Left: a hand of four hooks around a ladle. Right: the hammer.
    c = at["handL"]
    m.ball(0.34, c, DEEP, "iron", 20, bone="handL")
    for i in range(4):
        a = i / 4 * tau + 0.78
        u, v = cos(a), sin(a)
        m.tube([c + Vector((u * 0.22, v * 0.22, -0.1)), c + Vector((u * 0.56, v * 0.56, -0.46)), c + Vector((u * 0.5, v * 0.5, -0.95)), c + Vector((u * 0.16, v * 0.16, -1.24))], [0.15, 0.14, 0.11, 0.03], "#6d625a", "iron", 10, 4, bone="handL")
        m.ball(0.13, c + Vector((u * 0.56, v * 0.56, -0.46)), BRASS, "brass", 10, bone="handL")
    c = at["handR"]
    m.tube([c + Vector((0, 0, 0.2)), c + Vector((0, 0, -0.5))], 0.22, STEEL, "steel", 16, 1, bone="handR")
    m.box((0.92, 1.25, 0.82), c + Vector((0, -0.02, -1.22)), PLATE, "iron", 0.1, bone="handR")
    m.box((0.98, 0.3, 0.9), c + Vector((0, -0.62, -1.26)), "#6d625a", "iron", 0.07, taper=0.96, bone="handR")
    m.box((0.98, 0.3, 0.9), c + Vector((0, 0.58, -1.26)), "#6d625a", "iron", 0.07, taper=0.96, bone="handR")
    m.box((0.96, 0.16, 0.86), c + Vector((0, 0.28, -1.24)), ORANGE, "paint", 0.03, bone="handR")
    # Legs like the piers of a bridge.
    for s, k in ((1, "L"), (-1, "R")):
        a, b, c = at["leg" + k], at["shin" + k], at["foot" + k]
        m.ball(0.44, a, DEEP, "iron", 22, bone="leg" + k)
        m.tube([a, a.lerp(b, 0.5), b], [0.4, 0.38, 0.3], PLATE, "iron", 18, 3, bone="leg" + k)
        m.box((0.6, 0.12, 0.85), (a.x + s * 0.02, a.y - 0.4, b.z + 0.28), CREAM, "paint", 0.05, (4, 0, 0), taper=1.08, bone="leg" + k)
        m.cyl(0.36, 0.76, (b.x - 0.38, b.y, b.z), DEEP, "iron", 24, 0.05, rot=(0, 90, 0), bone="shin" + k)
        m.lathe([(0.28, 0), (0.36, -0.2), (0.48, -0.72), (0.4, -1.18), (0.3, -1.3), (0, -1.3)], b, RUST, "iron", 24, bone="shin" + k)
        m.ring(0.47, 0.045, b + Vector((0, 0, -0.92)), ORANGE, "paint", 28, 7, bone="shin" + k)
        m.tube([b + Vector((0, 0.38, -0.1)), c + Vector((0, 0.36, 0.25))], 0.08, STEEL, "steel", 9, 1, bone="shin" + k)
        m.box((1.0, 1.5, 0.42), (c.x, c.y - 0.2, 0), DEEP, "iron", 0.1, taper=0.8, bone="foot" + k)
        m.box((0.92, 0.36, 0.3), (c.x, c.y - 0.86, 0.02), PLATE, "iron", 0.08, (-6, 0, 0), taper=0.8, bone="foot" + k)


KING = [("hips", None, (0, 0, 1.78)), ("spine", "hips", (0, 0, 1.98)), ("chest", "spine", (0, 0, 2.35)), ("neck", "chest", (0, 0, 2.86)), ("head", "neck", (0, -0.03, 3.12))]
for _s, _k in ((1, "L"), (-1, "R")):
    KING += [("arm" + _k, "chest", (_s * 0.33, 0, 2.74)), ("fore" + _k, "arm" + _k, (_s * 0.39, 0, 2.08)), ("hand" + _k, "fore" + _k, (_s * 0.39, 0, 1.4))]
for _i in range(8):
    _a = _i / 8 * tau + 0.3
    KING += [(f"s{_i}a", "hips", (cos(_a) * 0.2, sin(_a) * 0.17, 1.72)), (f"s{_i}b", f"s{_i}a", (cos(_a) * 0.36, sin(_a) * 0.32, 0.88))]


@make("king", bones=KING, ground=False)
def king(m):
    """Thin, tall, and wearing everything that ever grew on him."""
    coarse(1.2)
    r = rnd(9)
    IVORY, THREAD, ASH = "#d9d6cc", "#aebfc6", "#56616a"
    at = {n: Vector(p) for n, _, p in KING}
    m.blob([("ball", (0, 0, 1.78), 0.19, (1.05, 0.8, 0.9)), ("limb", (0, 0, 1.85), (0, 0.01, 2.3), 0.115, 0.13), ("ball", (0, 0, 2.52), 0.21, (1.12, 0.78, 1.25)), ("limb", (-0.27, 0, 2.74), (0.27, 0, 2.74), 0.085, 0.085)], ASH, "bark", 0.022, 4, 1900, 0.012, 8, bone="chest")
    o = m.parts[-1]["o"]
    z = np.array([v.co.z for v in o.data.vertices])
    names = [b[0] for b in KING]
    w = np.zeros((len(z), len(names)))
    t1, t2 = np.clip((z - 1.86) / 0.18, 0, 1), np.clip((z - 2.24) / 0.2, 0, 1)
    w[:, names.index("hips")] = 1 - t1
    w[:, names.index("spine")] = t1 * (1 - t2)
    w[:, names.index("chest")] = t1 * t2
    m.parts[-1]["weights"] = w
    m.parts[-1]["bone"] = None
    # Threads wound around the trunk, some of them lit.
    for i in range(16):
        a0 = r.uniform(0, tau)
        pts = []
        for j in range(6):
            zz = 1.95 + j * 0.155
            q = 0.125 + 0.095 * max(0, (zz - 2.2)) * 1.6
            a = a0 + j * 0.55
            pts.append((cos(a) * q * 1.15, sin(a) * q * 0.95, zz))
        lit = i % 4 == 0
        m.tube(pts, 0.007 if lit else r.uniform(0.008, 0.016), LUX if lit else THREAD, "glow" if lit else "flesh", 5, 3, bone="chest" if i % 2 else "spine")
    m.tube([(0, 0, 2.78), (0, -0.01, 2.95), (0, -0.03, 3.14)], [0.075, 0.058, 0.06], ASH, "bark", 12, 3, bone="neck")
    # A face like a plate: smooth, no eyes, a light under the skin.
    m.lathe([(0, 0.27), (0.07, 0.262), (0.128, 0.2), (0.146, 0.08), (0.128, -0.06), (0.07, -0.2), (0.02, -0.25), (0, -0.252)], (0, -0.1, 3.3), IVORY, "bone", 30, scale=(1, 0.62, 1), bone="head")
    m.blob([("ball", (0, 0.02, 3.34), 0.145, (1, 0.9, 1.2))], ASH, "bark", 0.02, 3, 420, 0.012, 10, bone="head")
    for s in (-1, 1):
        m.tube([(s * 0.03, -0.19, 3.36), (s * 0.062, -0.182, 3.33), (s * 0.075, -0.176, 3.24), (s * 0.06, -0.178, 3.13)], [0.004, 0.0075, 0.0055, 0.002], LUX, "glow", 6, 4, bone="head")
        # Gills that hang like hair.
        for i in range(5):
            m.tube([(s * 0.11, 0.0 + i * 0.03, 3.42), (s * (0.2 + i * 0.012), 0.03 + i * 0.045, 3.2), (s * (0.19 + i * 0.01), 0.05 + i * 0.05, 2.9 - i * 0.06), (s * (0.15 + i * 0.014), 0.07 + i * 0.05, 2.62 - i * 0.1)], [0.014, 0.022, 0.016, 0.002], IVORY if i % 2 else THREAD, "flesh", 6, 4, flat=0.4, bone="head")
    # The crown: caps on stems, and one place left empty.
    for i, a, x, y in ring_of(9, 0.13, 0.35):
        if i == 6:
            m.tube([(x, y * 0.8 + 0.0, 3.46), (x * 1.3, y * 1.1, 3.58)], [0.014, 0.011], IVORY, "flesh", 7, 2, bone="head")
            continue
        h = 0.34 + 0.2 * (1 + sin(i * 2.4)) * 0.5
        tip = (x * 2.0, y * 1.8, 3.48 + h)
        m.tube([(x, y * 0.8, 3.44), (x * 1.6, y * 1.35, 3.48 + h * 0.55), tip], [0.018, 0.013, 0.009], IVORY, "flesh", 8, 4, bone="head")
        q = 0.05 + 0.028 * (i % 3)
        m.lathe([(0, q * 0.8), (q * 0.6, q * 0.62), (q, 0.0), (q * 0.85, -0.006), (0.01, q * 0.18)], tip, "#c4b2a4" if i % 2 else "#8f7f86", "flesh", 18, (y * 60, x * 60, 0), bone="head")
        m.lathe([(q * 0.8, -0.004), (0.012, q * 0.12)], tip, LUX, "glow", 18, (y * 60, x * 60, 0), bone="head")
    # Shoulders: shelves of fungus.
    for s, k in ((1, "L"), (-1, "R")):
        for i in range(4):
            q = 0.2 - i * 0.03
            m.lathe([(0, 0.035), (q * 0.7, 0.03), (q, 0.0), (q * 0.9, -0.018), (0, -0.02)], (s * (0.3 + 0.02 * i), 0.03 - 0.02 * i, 2.76 + i * 0.062), ("#8f7f86", "#c4b2a4")[i % 2], "bark", 20, (0, s * (24 - i * 5), 0), scale=(1.15, 0.9, 1), bone="chest")
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.tube([a, a.lerp(b, 0.5), b], [0.058, 0.044, 0.04], ASH, "bark", 10, 3, bone="arm" + k)
        m.tube([b, b.lerp(c, 0.5), c], [0.043, 0.038, 0.03], ASH, "bark", 10, 3, bone="fore" + k)
        for i in range(3):
            o0 = i * 2.1
            m.tube([a + Vector((cos(o0 + j * 1.3) * 0.055, sin(o0 + j * 1.3) * 0.055, -j * 0.16)) for j in range(5)], 0.006, LUX if i == 0 else THREAD, "glow" if i == 0 else "flesh", 5, 3, bone="arm" + k)
            m.tube([b + Vector((cos(o0 + j * 1.3) * 0.044, sin(o0 + j * 1.3) * 0.044, -j * 0.16)) for j in range(5)], 0.006, LUX if i == 0 else THREAD, "glow" if i == 0 else "flesh", 5, 3, bone="fore" + k)
        # Sleeves of web.
        for i in range(5):
            u = a.lerp(b, 0.25 + i * 0.19)
            m.tube([u + Vector((0, 0.03, 0)), u + Vector((s * 0.05, 0.1, -0.24)), u + Vector((s * 0.03, 0.16, -0.5 - 0.09 * (i % 2)))], [0.03, 0.06, 0.004], THREAD, "cloth", 7, 4, flat=0.12, bone="arm" + k)
            u = b.lerp(c, 0.1 + i * 0.17)
            m.tube([u + Vector((0, 0.03, 0)), u + Vector((s * 0.04, 0.09, -0.2)), u + Vector((s * 0.02, 0.13, -0.42 - 0.07 * (i % 2)))], [0.024, 0.045, 0.003], THREAD, "cloth", 7, 4, flat=0.12, bone="fore" + k)
        for i in range(5):
            d = (i - 2) * 0.026
            l = 0.44 - abs(i - 2) * 0.05
            m.tube([c + Vector((d * 0.7, 0, 0.01)), c + Vector((d * 1.6, -0.035, -l * 0.45)), c + Vector((d * 1.5, -0.015, -l))], [0.017, 0.012, 0.002], IVORY, "bone", 7, 4, bone="hand" + k)
    # Robe: eight falls, each of three layers.
    for i in range(8):
        a = i / 8 * tau + 0.3
        c, s = cos(a), sin(a)
        for j, (da, tint, top, low, wid) in enumerate(((0.0, "#8b9aa3", 1.94, 0.1, 0.15), (0.24, IVORY, 1.9, 0.34, 0.095), (-0.22, "#66737c", 1.9, 0.02, 0.12))):
            u, v = cos(a + da), sin(a + da)
            q = 0.012 * j
            P = lambda f, zz: (u * (f + q), v * (f + q) * 0.9, zz)
            m.tube([P(0.13, top), P(0.23, 1.62), P(0.31, 1.24), P(0.375, 0.88)], [wid * 0.5, wid * 0.9, wid * 1.1, wid * 1.15], tint, "cloth", 9, 4, flat=0.16, caps=False, bone=f"s{i}a")
            m.tube([P(0.375, 0.89), P(0.44, 0.55), P(0.5, (0.55 + low) / 2), P(0.53, low)], [wid * 1.15, wid * 1.15, wid * 0.9, wid * 0.12], tint, "cloth", 9, 4, flat=0.16, caps=False, bone=f"s{i}b")
        m.tube([(c * 0.3, s * 0.27, 1.4), (c * 0.4, s * 0.36, 0.95)], 0.006, LUX, "glow", 5, 2, bone=f"s{i}a")
        m.tube([(c * 0.4, s * 0.36, 0.95), (c * 0.5, s * 0.45, 0.5), (c * 0.55, s * 0.5, 0.2)], [0.006, 0.005, 0.001], LUX, "glow", 5, 3, bone=f"s{i}b")
        if i % 2:
            for j in range(3):
                q = 0.055 - j * 0.012
                m.lathe([(0, q * 0.6), (q * 0.7, q * 0.42), (q, 0), (0, q * 0.1)], (c * (0.4 + j * 0.05), s * (0.36 + j * 0.045), 0.8 - j * 0.17), "#c4b2a4", "flesh", 12, (s * -40, c * 40, 0), bone=f"s{i}b")
