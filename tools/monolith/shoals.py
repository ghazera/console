"""Who lives in the hanging sea, and who lives in the cold. Fronts face -y."""
from kit import *  # noqa: F403
from actors import skin
from fauna import quad, legs, tips, paint, blend, eye, noise, np, Vector, many, crawler_legs, RIVET, LUCARNE, ARGENTULE
from things import blade
from deep import grain
from beyond import ICE, SNOW, shard

SEALUX, HIDE_, WOOL, BARREL = "#8ff0de", "#3f5c6b", "#d6cfbf", "#a5834a"


# --- The sea ---------------------------------------------------------------------------------------------
RAIE = [("body", None, (0, 0, 0)), ("head", "body", (0, -0.75, 0.02))]
for _s, _k in ((1, "L"), (-1, "R")):
    RAIE += [("w1" + _k, "body", (_s * 0.42, 0.0, 0)), ("w2" + _k, "w1" + _k, (_s * 1.0, 0.02, 0)), ("w3" + _k, "w2" + _k, (_s * 1.5, 0.12, 0))]
RAIE += [("t1", "body", (0, 0.95, 0.0)), ("t2", "t1", (0, 1.5, 0)), ("t3", "t2", (0, 2.1, 0))]


@make("raie", bones=RAIE, ground=False)
def raie(m):
    """A sail that breathes. Four metres from tip to tip."""
    import bmesh
    bm = bmesh.new()
    U, V_ = 33, 15
    tops, bots = [], []
    for i in range(U):
        u = i / (U - 1) * 2 - 1
        a = abs(u)
        x = u * 2.05
        lead = -1.02 + 1.05 * a ** 1.35 + 0.16 * math.exp(-((a - 0.2) / 0.08) ** 2) * 0
        trail = 0.98 - 0.72 * a ** 0.75 + 0.06 * sin(a * 21) * (1 - a)
        t, b = [], []
        for j in range(V_):
            v = j / (V_ - 1)
            y = lead + (trail - lead) * v
            thick = 0.27 * (1 - a) ** 1.7 * (sin(pi * min(1, v ** 0.72)) ** 0.8) + 0.05 * (1 - a) * sin(pi * v)
            t.append(bm.verts.new((x, y, thick * 0.95 + 0.012)))
            b.append(bm.verts.new((x, y, -thick * 0.55 - 0.012)))
        tops.append(t)
        bots.append(b)
    for i in range(U - 1):
        for j in range(V_ - 1):
            bm.faces.new((tops[i][j], tops[i + 1][j], tops[i + 1][j + 1], tops[i][j + 1]))
            bm.faces.new((bots[i][j], bots[i][j + 1], bots[i + 1][j + 1], bots[i + 1][j]))
        bm.faces.new((tops[i][0], bots[i][0], bots[i + 1][0], tops[i + 1][0]))
        bm.faces.new((tops[i][-1], tops[i + 1][-1], bots[i + 1][-1], bots[i][-1]))
    for e, f in ((0, False), (U - 1, True)):
        for j in range(V_ - 1):
            q = (tops[e][j], tops[e][j + 1], bots[e][j + 1], bots[e][j])
            bm.faces.new(q[::-1] if f else q)
    o = m.add(bm, HIDE_, "wet", soft=True)
    skin(m, o, {"w3L": (2.05, 0.3, 0), "w3R": (-2.05, 0.3, 0), "head": (0, -1.0, 0)})

    def dye(c):
        r2 = np.hypot(c[:, 0] * 0.8, c[:, 1])
        spots = np.array([noise.noise(Vector((p[0] * 3.1, p[1] * 3.1, 2))) for p in c])
        top = blend("#6f93a2", "#2c4553", r2 / 1.4) * grain(c, 3, 0.8, 0.35)
        top = np.where((spots > 0.34)[:, None], srgb("#a9cdd0"), top)
        return np.where((c[:, 2:3] > 0), top, blend("#eef1ec", "#a9bfc0", r2 / 1.8))
    paint(m, dye)
    # Two horns that guide the water in, eyes on the sides, gills that glow a little.
    for s, k in ((1, "L"), (-1, "R")):
        m.tube([(s * 0.3, -0.86, 0.02), (s * 0.34, -1.12, 0.0), (s * 0.24, -1.36, -0.04)], [0.09, 0.07, 0.02], HIDE_, "wet", 10, 3, flat=0.5, bone="head")
        m.ball(0.06, (s * 0.44, -0.78, 0.09), "#0f1416", "varnish", 14, bone="head")
        m.ring(0.06, 0.014, (s * 0.45, -0.78, 0.09), "#c9d8d4", "wet", 18, 5, (0, 90, 0), bone="head")
        for i in range(5):
            m.tube([(s * (0.2 + 0.03 * i), -0.55 + i * 0.13, -0.12), (s * (0.34 + 0.02 * i), -0.5 + i * 0.13, -0.1)], 0.013, "#7f4a5a", "flesh", 6, 1, bone="body")
        for i in range(9):
            a = 0.18 + i * 0.09
            x = s * a * 2.05
            m.ball(0.02 - i * 0.001, (x, -0.98 + 1.05 * a ** 1.35 + 0.12, 0.27 * (1 - a) ** 1.7 * 0.55 + 0.03), SEALUX, "glow", 8, (1, 1, 0.5), bone="w1" + k if a < 0.4 else "w2" + k if a < 0.7 else "w3" + k)
    for i in range(7):
        m.ball(0.022, (0, -0.35 + i * 0.17, 0.27 - 0.022 * i), SEALUX, "glow", 8, (1, 1.4, 0.5), bone="body")
    m.tube([(0, 0.85, 0.02), (0, 1.5, 0.02), (0, 2.1, 0.0), (0, 2.9, 0.0)], [0.06, 0.04, 0.025, 0.006], HIDE_, "wet", 8, 4, bone="t1")
    m.parts.pop()
    for a, b, q, w, n in ((0.8, 1.5, 0.06, 0.042, "t1"), (1.5, 2.1, 0.042, 0.026, "t2"), (2.1, 3.0, 0.026, 0.004, "t3")):
        m.tube([(0, a, 0.02), (0, b, 0.0)], [q, w], "#2c4553", "wet", 8, 2, bone=n)
    for i in range(3):
        m.box((0.24 - i * 0.05, 0.02, 0.012), (0, 2.45 + i * 0.16, 0.0), "#c9d8d4", "wet", 0.003, (0, 0, 0), bone="t3")


BERNARD = many(3, (0, 0, 0.62), 0.36, 0.52, 0.5, -0.62, 0.05, 0.06, 0.74) + [("clawL", "body", (0.36, -0.62, 0.52)), ("pinchL", "clawL", (0.56, -1.02, 0.52)), ("clawR", "body", (-0.36, -0.62, 0.52)), ("pinchR", "clawR", (-0.48, -0.92, 0.48))]


@make("bernard", bones=BERNARD, ground=False)
def bernard(m):
    """The box said FRAGILE. It moved in at once."""
    m.blob([("ball", (0, -0.42, 0.55), 0.34, (1.05, 1.1, 0.72)), ("ball", (0, -0.75, 0.56), 0.2, (1.2, 1, 0.75)), ("limb", (0, -0.2, 0.62), (0, 0.4, 0.8), 0.3, 0.26)], "#c8653a", "shell", 0.03, 4, 1100, bone="body")
    paint(m, lambda c: blend("#7a3420", "#e08a52", (c[:, 2] - 0.3) / 0.6) * grain(c, 4, 0.8, 0.4))
    # The crate, tilted, corners of iron.
    rot = (-14, 6, 8)
    m.box((1.3, 1.45, 1.05), (0.02, 0.42, 0.62), "#a9814f", "wood", 0.02, rot, bone="body")
    R = lib.Matrix.Rotation(math.radians(8), 3, "Z") @ lib.Matrix.Rotation(math.radians(6), 3, "Y") @ lib.Matrix.Rotation(math.radians(-14), 3, "X")
    o = Vector((0.02, 0.42, 0.62))

    def on(x, y, z):
        return o + R @ Vector((x, y, z))
    for s in (-1, 1):
        for y in (-0.72, 0.72):
            m.box((0.12, 0.05, 1.06), on(s * 0.6, y, 0), "#7d5b34", "wood", 0.01, rot, bone="body")
        for z in (0.08, 0.92):
            m.box((1.32, 0.05, 0.11), on(0, s * 0.735, z), "#7d5b34", "wood", 0.01, rot, bone="body")
            m.box((0.05, 1.46, 0.11), on(s * 0.655, 0, z), "#7d5b34", "wood", 0.01, rot, bone="body")
        m.box((0.03, 0.62, 0.22), on(s * 0.665, 0.02, 0.42), "#b8391f", "paint", 0.004, rot, bone="body")
        m.box((0.034, 0.5, 0.03), on(s * 0.668, 0.02, 0.5), CREAM, "paper", 0.002, rot, bone="body")
    m.box((1.36, 1.5, 0.05), on(0, 0, 1.03), "#8c6a3e", "wood", 0.012, rot, bone="body")
    for i in range(3):
        m.box((0.05, 1.52, 0.02), on(-0.42 + i * 0.42, 0, 1.08), "#5f432b", "wood", 0.004, rot, bone="body")
    r = rnd(6)
    for i in range(17):
        m.lathe([(0.055, 0), (0.05, 0.03), (0.03, 0.06), (0.018, 0.05), (0, 0.02)], on(r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.7), 1.08), "#d9d2c2", "shell", 8, rot, bone="body")
    m.tube([on(-0.5, 0.5, 1.1), on(-0.7, 0.62, 0.8), on(-0.72, 0.7, 0.3)], [0.04, 0.05, 0.01], "#5a6a2e", "plant", 6, 3, flat=0.3, bone="body")
    for s in (-1, 1):
        m.tube([(s * 0.08, -0.82, 0.66), (s * 0.13, -0.95, 0.86), (s * 0.14, -1.0, 0.98)], [0.026, 0.02, 0.022], "#c8653a", "shell", 8, bone="head")
        m.ball(0.052, (s * 0.14, -1.01, 1.02), "#101314", "varnish", 14, bone="head")
        m.ball(0.014, (s * 0.15, -1.055, 1.04), "#ffffff", "glow", 7, bone="head")
        m.tube([(s * 0.05, -0.92, 0.6), (s * 0.3, -1.25, 0.8), (s * 0.55, -1.35, 0.62)], [0.013, 0.009, 0.002], "#e08a52", "shell", 6, bone="head")
        for i in range(3):
            m.tube([(s * 0.05 * (i + 0.4), -0.9, 0.5), (s * 0.07 * (i + 0.4), -1.0, 0.4), (s * 0.04 * (i + 0.4), -0.98, 0.32)], [0.018, 0.013, 0.004], "#a84e2c", "shell", 6, bone="head")
    crawler_legs(m, BERNARD, 3, "#c0592f", "shell", 0.062, "#f0d9b0")
    at = {n: Vector(p) for n, _, p in BERNARD}
    for k, s, big in (("L", 1, 1.55), ("R", -1, 0.95)):
        a, b = at["claw" + k], at["pinch" + k]
        m.tube([a - Vector((s * 0.08, -0.12, 0)), a, (a + b) / 2 + Vector((s * 0.05, 0, 0.03)), b], [0.055, 0.068, 0.06 * big, 0.08 * big], "#c0592f", "shell", 11, bone="claw" + k)
        m.blob([("ball", b, 0.115 * big, (0.75, 1.2, 1)), ("limb", b + Vector((0, -0.05, -0.05)), b + Vector((0, -0.36 * big, -0.06)), 0.06 * big, 0.012)], "#c8653a", "shell", 0.02, 3, 420, bone="claw" + k)
        paint(m, lambda c: blend("#8d3f22", "#f0b886", (c[:, 2] - 0.4) / 0.3) * grain(c, 6, 0.85, 0.3))
        m.blob([("limb", b + Vector((0, -0.04, 0.06)), b + Vector((0, -0.2 * big, 0.13 * big)), 0.05 * big, 0.036 * big), ("limb", b + Vector((0, -0.2 * big, 0.13 * big)), b + Vector((0, -0.38 * big, 0.0)), 0.036 * big, 0.009)], "#e08a52", "shell", 0.018, 3, 260, bone="pinch" + k)


def eel(name, n, step):
    rows = [("body", None, (0, 0, 0)), ("head", "body", (0, -0.05, 0)), ("jaw", "head", (0, -0.12, -0.05))]
    for i in range(n):
        rows.append((f"s{i}", f"s{i - 1}" if i else "body", (0, 0.12 + i * step, 0)))
    return rows


MURENE = eel("murene", 7, 0.46)


@make("murene", bones=MURENE, ground=False)
def murene(m):
    """It lived in the ducts. It wears what was in them."""
    import bmesh

    def radius(y):
        return 0.2 * min(1, 0.72 + (y + 0.3) * 0.7) * (1 - max(0, y - 0.6) / 3.0) ** 0.75 + 0.012
    n, SEG = 60, 16
    bm = bmesh.new()
    rows = []
    for i in range(n):
        y = -0.1 + 3.3 * i / (n - 1)
        q = radius(y) * (1.06 if i % 3 == 0 else 1.0)
        rows.append([bm.verts.new((sin(a) * q * 0.78, y, cos(a) * q * 1.08 + (max(0, cos(a)) ** 9) * 0.1 * min(1, (y + 0.1) * 2) * (1 - y / 3.3))) for a in [j / SEG * tau for j in range(SEG)]])
    for a, b in zip(rows, rows[1:]):
        for j in range(SEG):
            k = (j + 1) % SEG
            bm.faces.new((a[j], b[j], b[k], a[k]))
    bm.faces.new(rows[-1])
    bm.faces.new(rows[0][::-1])
    o = m.add(bm, "#23282b", "rubber", soft=True)
    skin(m, o, {"s6": (0, 3.25, 0), "head": (0, -0.2, 0)})

    def dye(c):
        band = np.floor((c[:, 1] + 0.1) / 0.3) % 4 == 1
        base = blend("#4a5558", "#1b2023", (c[:, 2] + 0.2) / 0.36) * grain(c, 5, 0.8, 0.4)
        return np.where(band[:, None], blend("#e07a35", "#a8481f", (c[:, 2] + 0.2) / 0.36), base)
    paint(m, dye)
    m.blob([("ball", (0, -0.12, 0.03), 0.17, (0.95, 1.25, 0.85)), ("limb", (0, -0.2, 0.05), (0, -0.48, 0.02), 0.125, 0.075, 0.8), ("ball", (0, 0.05, 0.02), 0.18, (0.9, 1, 1))], "#23282b", "rubber", 0.018, 4, 900, bone="head")
    m.blob([("limb", (0, -0.1, -0.09), (0, -0.44, -0.075), 0.095, 0.05, 0.6)], "#4a5558", "rubber", 0.018, 3, 420, bone="jaw")
    for s in (-1, 1):
        for i in range(6):
            y = -0.24 - i * 0.045
            m.lathe([(0.014, 0), (0.008, -0.045), (0, -0.08)], (s * (0.075 - i * 0.008), y, -0.02), "#d9b06a", "brass", 6, (12, 0, 0), bone="head")
            if i % 2:
                m.lathe([(0.012, 0), (0.007, 0.04), (0, 0.065)], (s * (0.065 - i * 0.007), y + 0.02, -0.06), "#d9b06a", "brass", 6, (-12, 0, 0), bone="jaw")
        m.ball(0.032, (s * 0.115, -0.25, 0.085), "#bff6ff", "glow", 12, bone="head")
        m.tube([(s * 0.05, -0.46, 0.07), (s * 0.12, -0.62, 0.1), (s * 0.16, -0.72, 0.03)], [0.008, 0.006, 0.002], "#c96a2c", "brass", 5, bone="head")
        # Bare copper along the flank: that is where it hurts.
        for i in range(5):
            y = 0.3 + i * 0.46
            b = f"s{min(6, i)}"
            q = radius(y) * 0.8
            m.tube([(s * q, y, 0.02), (s * (q + 0.05), y + 0.1, 0.0), (s * (q + 0.01), y + 0.24, -0.02)], 0.011, "#e08a42", "brass", 6, 3, bone=b)
            m.ball(0.016, (s * (q + 0.05), y + 0.1, 0.0), "#9fefff", "glow", 7, bone=b)


@make("virgule", bones=ARGENTULE, ground=False)
def virgule(m):
    """Ink that swims."""
    o = m.blob([("ball", (0, -0.06, 0.01), 0.1, (0.72, 1.05, 1)), ("limb", (0, 0.02, 0.0), (0, 0.18, -0.045), 0.07, 0.035), ("limb", (0, 0.18, -0.045), (0, 0.34, -0.14), 0.035, 0.006)], "#10131a", "wet", 0.012, 5, 900)
    skin(m, o, {"tail": (0, 0.4, -0.12)})
    paint(m, lambda c: blend("#0b0d14", "#33405e", (c[:, 2] + 0.05) / 0.16))
    for s in (-1, 1):
        m.ball(0.024, (s * 0.05, -0.1, 0.035), "#fff6dc", "glow", 10, (0.6, 1, 1), bone="body")
        m.ball(0.011, (s * 0.064, -0.108, 0.036), "#0b0d14", "varnish", 7, bone="body")
        m.box((0.1, 0.07, 0.004), (s * 0.09, -0.01, -0.03), "#5a6c9a", "wet", 0.001, (0, s * 24, s * 20), taper=0.4, bone="body")
    m.box((0.004, 0.11, 0.08), (0, 0.0, 0.07), "#5a6c9a", "wet", 0.001, (-14, 0, 0), taper=0.4, bone="body")


@make("corne", bones=LUCARNE, ground=False)
def corne(m):
    """A fog horn that kept its post when the post left."""
    m.blob([("ball", (0, 0.12, 0.5), 0.36, (1, 1.2, 0.88))], "#d9b98a", "cloth", 0.035, 4, 700, bone="body")
    paint(m, lambda c: np.where((np.abs(c[:, 0:1]) < 0.1), blend("#b8431f", "#d9702c", c[:, 2]), blend("#a08c66", "#e2cfa4", (c[:, 2] - 0.2) / 0.6)) * grain(c, 5, 0.85, 0.3))
    for i in range(7):
        a = i / 7 * tau
        m.tube([(cos(a) * 0.3, 0.12 + sin(a) * 0.36, 0.36), (cos(a) * 0.17, 0.08 + sin(a) * 0.2, 0.1)], 0.008, ROPE, "cloth", 5, 1, bone="body")
    m.lathe([(0, -0.32), (0.08, -0.32), (0.09, -0.1), (0.12, 0.14), (0.2, 0.34), (0.33, 0.45), (0.35, 0.47), (0.3, 0.46), (0.17, 0.34), (0.08, 0.1), (0, 0.06)], (0, 0.04, 0.0), BARREL, "brass", 34, (90, 0, 0), bone="body")
    m.ring(0.345, 0.018, (0, -0.42, 0.0), RED, "paint", 40, 7, (90, 0, 0), bone="body")
    m.lathe([(0, 0), (0.12, 0.0), (0.09, 0.02), (0, 0.03)], (0, -0.14, 0.0), "#ffd9a0", "glow", 22, (90, 0, 0), bone="iris")
    m.ring(0.2, 0.012, (0, 0.2, 0.0), "#5d666b", "steel", 26, 6, (90, 0, 0), bone="ring")
    for i in range(3):
        a = i / 3 * tau
        m.box((0.09, 0.016, 0.24), (cos(a) * 0.04, 0.42, sin(a) * 0.04), CREAM, "paint", 0.006, (0, 90 - math.degrees(a), 24), bone="ring")
    m.ball(0.05, (0, 0.44, 0), BRASS, "brass", 12, bone="ring")
    for s, k in ((1, "L"), (-1, "R")):
        m.box((0.3, 0.2, 0.014), (s * 0.34, 0.12, 0.04), TEAL, "paint", 0.004, (0, s * -14, s * 12), taper=0.7, bone="fin" + k)
        m.cyl(0.06, 0.24, (s * 0.12, 0.12, -0.13), "#5d666b", "steel", 14, rot=(90, 0, 0), bone="body")
    m.box((0.02, 0.24, 0.3), (0, 0.42, 0.12), RED, "paint", 0.004, (0, 0, 0), taper=0.7, bone="body")
    m.tube([(0, 0.1, -0.15), (0.03, 0.14, -0.4), (-0.02, 0.18, -0.68)], [0.014, 0.01, 0.004], ROPE, "cloth", 6, bone="tail")
    m.lathe([(0, 0), (0.03, 0), (0.045, 0.05), (0.03, 0.1), (0, 0.11)], (-0.02, 0.18, -0.78), BRASS, "brass", 12, bone="tail")


SCAPH = [("hips", None, (0, 0, 1.0)), ("spine", "hips", (0, 0, 1.12)), ("chest", "spine", (0, 0, 1.38)), ("head", "chest", (0, 0, 1.72)), ("jaw", "head", (0, -0.18, 1.8))]
for _s, _k in ((1, "L"), (-1, "R")):
    SCAPH += [("arm" + _k, "chest", (_s * 0.32, 0, 1.58)), ("fore" + _k, "arm" + _k, (_s * 0.4, 0, 1.24)), ("hand" + _k, "fore" + _k, (_s * 0.42, -0.02, 0.88)),
              ("leg" + _k, "hips", (_s * 0.16, 0, 0.94)), ("shin" + _k, "leg" + _k, (_s * 0.18, -0.03, 0.54)), ("foot" + _k, "shin" + _k, (_s * 0.18, 0.02, 0.13))]


@make("scaphandre", bones=SCAPH, ground=False)
def scaphandre(m):
    """An old suit, standing. The air in it is newer."""
    at = {n: Vector(p) for n, _, p in SCAPH}

    def wrinkle(p, n):
        return p + n * (sin(p.z * 46 + noise.noise(p * 5) * 3) * 0.008)
    parts = [("limb", (0, 0, 0.98), (0, 0, 1.2), 0.25, 0.23, 0.8), ("limb", (0, 0, 1.2), (0, 0, 1.52), 0.24, 0.29, 0.78), ("limb", (-0.27, 0, 1.56), (0.27, 0, 1.56), 0.13, 0.13)]
    for k in "LR":
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        p, q, f = at["leg" + k], at["shin" + k], at["foot" + k]
        parts += [("limb", a, b, 0.125, 0.105), ("limb", b, c, 0.11, 0.085), ("limb", p, q, 0.15, 0.125), ("limb", q, f, 0.13, 0.1)]
    o = m.blob(parts, "#9a8a62", "leather", 0.024, 4, 4200, sculpt=wrinkle)
    skin(m, o, {"handL": (0.44, -0.03, 0.72), "handR": (-0.44, -0.03, 0.72), "footL": (0.18, -0.1, 0.02), "footR": (-0.18, -0.1, 0.02), "head": (0, 0, 2.0)})
    paint(m, lambda c: blend("#4f5a40", "#b5a274", (c[:, 2] - 0.1) / 1.2) * grain(c, 3, 0.7, 0.6))
    # Collar, helmet, three windows and nobody behind.
    m.lathe([(0.2, 0.2), (0.3, 0.12), (0.37, 0.0), (0.36, -0.05), (0.3, -0.04)], (0, 0, 1.55), BARREL, "brass", 34, scale=(1, 0.88, 1), bone="chest")
    m.lathe([(0.19, -0.03), (0.22, 0.0), (0.25, 0.14), (0.235, 0.28), (0.15, 0.4), (0, 0.44)], (0, 0, 1.72), BARREL, "brass", 34, bone="head")
    paint(m, lambda c: blend("#4d6b56", "#c09a55", (c[:, 2] - 1.6) / 0.5) * grain(c, 4, 0.7, 0.6))
    for i in range(12):
        a = i / 12 * tau
        m.ball(0.019, (cos(a) * 0.335, sin(a) * 0.295, 1.6), "#d9b06a", "brass", 7, bone="chest")
    for a in (0, 82, -82):
        c, s = cos(math.radians(a - 90)), sin(math.radians(a - 90))
        w = 1.25 if a == 0 else 1
        m.lathe([(0.07 * w, 0.0), (0.095 * w, 0.0), (0.098 * w, 0.03), (0.075 * w, 0.04), (0.068 * w, 0.02)], (c * 0.235, s * 0.235, 1.88), BRASS, "brass", 26, (90, 0, a), bone="head")
        m.lathe([(0, 0.0), (0.075 * w, 0.006)], (c * 0.235, s * 0.235, 1.88), "#0d1a1c", "varnish", 24, (90, 0, a), bone="head")
        for i in (-1, 0, 1):
            m.box((0.008, 0.012, 0.16 * w), (c * 0.275 + (i * 0.04 if a == 0 else 0), s * 0.275 + (0 if a == 0 else i * 0.04), 1.8 if a == 0 else 1.81), BRASS, "brass", 0.002, bone="head")
    m.ball(0.036, (0.028, -0.235, 1.885), SEALUX, "glow", 12, (1, 0.4, 1), bone="head")
    m.ball(0.016, (-0.036, -0.235, 1.87), SEALUX, "glow", 9, (1, 0.4, 1), bone="head")
    m.box((0.1, 0.03, 0.03), (0, -0.27, 1.76), BRASS, "brass", 0.006, bone="jaw")
    m.tube([(0.1, 0.18, 2.0), (0.18, 0.36, 1.98), (0.14, 0.4, 1.6), (0.06, 0.34, 1.2), (0.2, 0.46, 0.7)], [0.03, 0.028, 0.026, 0.024, 0.01], DARK, "rubber", 9, 4, bone="chest")
    m.box((0.26, 0.05, 0.2), (0, -0.25, 1.3), "#6d7376", "iron", 0.02, bone="chest")
    m.ring(0.255, 0.022, (0, 0, 1.06), "#5a4632", "leather", 30, 6, bone="hips")
    for i in range(6):
        a = -pi / 2 + (i - 2.5) * 0.4
        m.box((0.075, 0.035, 0.1), (cos(a) * 0.265, sin(a) * 0.225, 0.99), "#6d7376", "iron", 0.012, (0, 0, math.degrees(a) + 90), bone="hips")
    for s, k in ((1, "L"), (-1, "R")):
        f, h = at["foot" + k], at["hand" + k]
        m.box((0.19, 0.36, 0.13), (f.x, f.y - 0.06, 0), "#6d7376", "iron", 0.045, taper=0.85, bone="foot" + k)
        m.ring(0.1, 0.016, (f.x, f.y, 0.17), BRASS, "brass", 20, 6, bone="foot" + k)
        m.ring(0.09, 0.015, (h.x, h.y, h.z + 0.05), BRASS, "brass", 20, 6, bone="hand" + k)
        if s > 0:
            for i in range(3):
                m.tube([(h.x + (i - 1) * 0.05, h.y, h.z - 0.02), (h.x + (i - 1) * 0.07, h.y - 0.05, h.z - 0.13), (h.x + (i - 1) * 0.03, h.y - 0.1, h.z - 0.2)], [0.036, 0.028, 0.012], "#4f5a40", "leather", 8, bone="handL")
        else:
            # The right one lost its glove and found a grapnel.
            for i in range(4):
                a = i / 4 * tau
                m.tube([(h.x, h.y, h.z + 0.02), (h.x + cos(a) * 0.1, h.y + sin(a) * 0.1, h.z - 0.18), (h.x + cos(a) * 0.17, h.y + sin(a) * 0.17, h.z - 0.1)], [0.026, 0.022, 0.004], STEEL, "steel", 7, bone="handR")
    r = rnd(9)
    for i in range(14):
        a, z = r.uniform(0, tau), r.uniform(0.95, 1.5)
        m.lathe([(0.028, 0), (0.024, 0.016), (0.012, 0.03), (0, 0.012)], (cos(a) * 0.26, sin(a) * 0.2, z), "#d9d2c2", "shell", 7, (-math.degrees(sin(a)), 90 * cos(a), 0), bone="chest" if z > 1.25 else "hips")
    for i in range(4):
        x = (i - 1.5) * 0.14
        m.tube([(x, 0.18, 1.62), (x * 1.3, 0.26, 1.35), (x * 1.1, 0.24, 1.05), (x * 1.5, 0.3, 0.75)], [0.012, 0.035, 0.03, 0.005], "#5a6a2e", "plant", 6, 4, flat=0.25, bone="chest")


# --- The cold ---------------------------------------------------------------------------------------------
GRAND = quad(1.62, 1.42, -0.62, 0.62, 0.32, (0, -0.86, 1.62), (0, -1.2, 1.5), ((0, 0.98, 1.4), (0, 1.12, 1.2)), 0.03, [("jaw", "head", (0, -1.28, 1.36))])


@make("grandlaine", bones=GRAND, ground=False)
def grandlaine(m):
    """Two and a half metres of wool around a stove. Its horns are coils, and they are lit."""
    coarse(1.3)

    def fleece(p, n):
        if p.z < 0.55:
            return p
        k = min(1, (p.z - 0.55) / 0.4)
        return p + n * k * (noise.noise(p * 5.2) * 0.07 + noise.noise(p * 11) * 0.03)
    o = m.blob([("ball", (0, -0.5, 1.62), 0.68, (0.92, 1, 1.02)), ("ball", (0, 0.1, 1.56), 0.62, (0.95, 1.1, 0.95)), ("ball", (0, 0.62, 1.42), 0.58, (0.92, 0.95, 0.98)), ("ball", (0, -0.62, 2.08), 0.4, (0.9, 1.05, 0.85)),
                ("limb", (0, -0.5, 1.05), (0, 0.5, 0.98), 0.42, 0.38, 1), ("limb", (0, -0.85, 1.66), (0, -1.12, 1.56), 0.36, 0.27), *legs(GRAND, 0.21, 0.62, 1.4)], WOOL, "fur", 0.042, 3, 6200, sculpt=fleece)
    skin(m, o, tips(GRAND, (0, -1.5, 1.38), (0, 1.3, 1.05)))
    paint(m, lambda c: blend("#6d6152", "#e6e0d2", (c[:, 2] - 0.35) / 1.35) * grain(c, 3.4, 0.72, 0.5))
    m.blob([("ball", (0, -1.26, 1.5), 0.23, (0.9, 1.1, 1.05)), ("limb", (0, -1.32, 1.46), (0, -1.6, 1.3), 0.17, 0.12)], "#4a4038", "flesh", 0.026, 4, 800, bone="head")
    m.blob([("limb", (0, -1.32, 1.33), (0, -1.56, 1.22), 0.1, 0.07, 0.8)], "#3c342e", "flesh", 0.024, 3, 300, bone="jaw")
    m.blob([("ball", (0, -1.16, 1.74), 0.26, (1.05, 1, 0.62)), ("ball", (0.12, -1.3, 1.7), 0.12), ("ball", (-0.12, -1.3, 1.7), 0.12)], WOOL, "fur", 0.028, 3, 500, 0.02, 12, bone="head")
    m.ball(0.05, (0, -1.7, 1.33), "#1b1613", "varnish", 12, (1.4, 0.8, 0.8), bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.17, -1.42, 1.52, 0.032, "#17110d", surface="varnish")
        m.tube([(s * 0.22, -1.16, 1.68), (s * 0.4, -1.14, 1.6), (s * 0.5, -1.16, 1.48)], [0.05, 0.07, 0.01], "#8a7d6a", "fur", 8, flat=0.4, bone="head")
        # Coils: the stove shows here.
        pts = []
        for i in range(34):
            t = i / 33
            a = t * tau * 1.55 - 0.6
            q = 0.3 * (1 - 0.55 * t)
            pts.append((s * (0.25 + 0.2 * min(1, t * 5) + 0.42 * t), -1.36 - cos(a) * q * 1.05 + 0.1, 1.84 - sin(a) * q * 1.05 + 0.02))
        m.tube(pts, [0.075 * (1 - 0.72 * i / 33) for i in range(34)], "#8d5a34", "brass", 10, 1, bone="head")
        paint(m, lambda c: blend("#7c4a2c", "#d99a5a", (c[:, 2] - 1.6) / 0.5) * grain(c, 9, 0.85, 0.3))
        for i in range(4, 33, 3):
            x, y, z = pts[i]
            m.ring(0.079 * (1 - 0.72 * i / 33), 0.009, (x, y, z), "#ff8a3a", "ember", 14, 5, (0, 90, 0) if i % 2 else (90, 0, 0), bone="head")
    # Long locks at the belly, snow on the back.
    r = rnd(17)
    for i in range(30):
        s = 1 if i % 2 else -1
        y = -0.85 + i / 29 * 1.7
        b = "chest" if y < -0.25 else "spine" if y < 0.3 else "hips"
        z = 1.02 - 0.05 * abs(y)
        m.tube([(s * 0.44, y, z + 0.16), (s * 0.48, y + 0.02, z - 0.12), (s * 0.43, y + r.uniform(-0.04, 0.04), z - r.uniform(0.34, 0.52))], [0.09, 0.075, 0.008], ("#cfc7b6", "#b8ae9a", "#ded8ca")[i % 3], "fur", 7, 3, flat=0.6, bone=b)
    for i in range(16):
        y = r.uniform(-0.8, 0.9)
        m.ball(r.uniform(0.09, 0.17), (r.uniform(-0.24, 0.24), y, (2.24 if y < -0.35 else 2.12 - 0.13 * max(0, y)) - 0.02), SNOW, "paper", 9, (1.3, 1.4, 0.35), bone="chest" if y < -0.25 else "spine" if y < 0.3 else "hips")
    at = {n: p for n, _, p in GRAND}
    for e in "FB":
        for s, k in ((1, "L"), (-1, "R")):
            x, y, z = at["foot" + e + k]
            m.box((0.24, 0.29, 0.13), (x, y - 0.05, 0), "#2f2823", "horn", 0.045, taper=0.82, bone="foot" + e + k)


BLANCH = quad(0.96, 0.92, -0.42, 0.44, 0.14, (0, -0.54, 1.02), (0, -0.78, 1.1), ((0, 0.56, 0.96), (0, 0.86, 0.94)), 0.09, [("jaw", "head", (0, -0.84, 1.04))])


@make("blanchard", bones=BLANCH, ground=False)
def blanchard(m):
    """White on white. You see the eyes, then you count them."""
    o = m.blob([("limb", (0, -0.38, 0.94), (0, 0.4, 0.92), 0.17, 0.14, 1), ("ball", (0, -0.4, 0.92), 0.21, (0.82, 1.05, 1.15)), ("ball", (0, 0.4, 0.92), 0.17, (0.86, 1, 1)), ("limb", (0, -0.5, 0.98), (0, -0.76, 1.08), 0.14, 0.1),
                ("limb", (0, 0.54, 0.96), (0, 0.86, 0.94), 0.07, 0.11), ("limb", (0, 0.86, 0.94), (0, 1.22, 0.86), 0.12, 0.02), *legs(BLANCH, 0.1, 0.42, 1.2)], "#e8ecef", "fur", 0.02, 4, 4600, 0.006, 11)
    skin(m, o, tips(BLANCH, (0, -1.14, 1.0), (0, 1.25, 0.85)))
    paint(m, lambda c: blend("#8d9aa4", "#f4f6f7", (c[:, 2] - 0.05) / 0.8) * grain(c, 5, 0.86, 0.3))
    m.blob([("ball", (0, -0.86, 1.1), 0.115, (0.95, 1.1, 0.92)), ("limb", (0, -0.92, 1.08), (0, -1.16, 1.02), 0.075, 0.042)], "#eef2f4", "fur", 0.016, 4, 900, 0.002, 9, bone="head")
    paint(m, lambda c: blend("#5d6a74", "#f4f6f7", (c[:, 1] + 1.2) / 0.2))
    m.blob([("limb", (0, -0.88, 1.01), (0, -1.12, 0.97), 0.05, 0.026, 0.8)], "#7d8a94", "flesh", 0.014, 3, 300, bone="jaw")
    m.ball(0.026, (0, -1.2, 1.03), "#1b2126", "varnish", 10, (1.2, 0.8, 0.8), bone="head")
    for s in (-1, 1):
        # Three pairs, the last one far back where nothing should look from.
        for y, z, x, q in ((-0.965, 1.15, 0.062, 0.017), (-0.9, 1.175, 0.088, 0.013), (-0.83, 1.18, 0.105, 0.0105)):
            eye(m, s * x, y, z, q, "#9fe6ff")
        m.tube([(s * 0.06, -0.8, 1.19), (s * 0.1, -0.74, 1.34), (s * 0.115, -0.68, 1.47)], [0.045, 0.036, 0.003], "#dfe6ea", "fur", 8, flat=0.4, bone="head")
        for i in range(4):
            m.lathe([(0.01, 0), (0.006, -0.03), (0, -0.052)], (s * (0.045 - 0.004 * i), -1.0 - i * 0.042, 1.01), "#dff2fa", "ice", 6, bone="head")
        for i in range(7):
            y = -0.36 + i * 0.06
            m.tube([(s * 0.05, y, 1.12), (s * 0.1, y + 0.05, 1.22 + 0.03 * sin(i * 2)), (s * 0.12, y + 0.14, 1.26 + 0.05 * sin(i * 2))], [0.03, 0.02, 0.003], "#f4f6f7", "fur", 6, 3, bone="chest")
    for i in range(9):
        y = -0.3 + i * 0.095
        h = 0.09 + 0.06 * sin(i * 1.7) ** 2
        shard(m, (0, y, 1.1 - 0.012 * i), h, 0.022, "#cfeaf6", (-32, 0), 5, "ice", bone="chest" if i < 3 else "spine" if i < 6 else "hips")
    at = {n: p for n, _, p in BLANCH}
    for e in "FB":
        for s, k in ((1, "L"), (-1, "R")):
            x, y, z = at["foot" + e + k]
            m.box((0.12, 0.17, 0.055), (x, y - 0.05, 0), "#c3cdd4", "fur", 0.022, taper=0.8, bone="foot" + e + k)
            for i in (-1, 0, 1):
                m.lathe([(0.011, 0), (0, 0.05)], (x + i * 0.034, y - 0.13, 0.022), "#27323a", "horn", 6, (98, 0, 0), bone="foot" + e + k)


FENDEUR = eel("fendeur", 5, 0.62)


@make("fendeur", bones=FENDEUR, ground=False)
def fendeur(m):
    """A keel with an appetite. It was made to open the ice, and that is all it was told."""
    coarse(1.4)
    o = m.blob([("ball", (0, 0.25, 0), 0.5, (0.86, 1.3, 0.92)), ("ball", (0, 0.95, 0), 0.42, (0.84, 1.3, 0.9)), ("limb", (0, 1.2, 0), (0, 2.2, 0.0), 0.36, 0.2, 1), ("limb", (0, 2.2, 0), (0, 3.0, 0.03), 0.2, 0.07)], "#54636d", "wet", 0.045, 4, 2600)
    skin(m, o, {"s4": (0, 3.1, 0), "head": (0, -0.4, 0)})
    paint(m, lambda c: blend("#c9d4d8", "#33434e", (c[:, 2] + 0.35) / 0.6) * grain(c, 2.4, 0.75, 0.5))
    m.blob([("ball", (0, -0.3, 0.02), 0.44, (0.9, 1.2, 0.85)), ("limb", (0, -0.5, 0.05), (0, -1.0, 0.1), 0.34, 0.16, 0.9)], "#3c4d58", "wet", 0.04, 4, 1100, bone="head")
    paint(m, lambda c: blend("#9fb0b8", "#33434e", (c[:, 2] + 0.25) / 0.4) * grain(c, 3, 0.8, 0.4))
    m.blob([("limb", (0, -0.25, -0.24), (0, -0.92, -0.14), 0.28, 0.12, 0.6)], "#b5c3c9", "wet", 0.04, 3, 500, bone="jaw")
    # The blade: from the snout to the back, what the ice meets first.
    blade(m, [(-1.28, 0.1), (-0.95, 0.42), (-0.5, 0.66), (0.0, 0.78), (0.42, 0.7), (0.7, 0.42), (0.2, 0.34), (-0.5, 0.26), (-0.95, 0.08)], 0.1, tint="#aebcc2", surface="steel", edge=0.3, bone="head")
    for i in range(7):
        y = -1.08 + i * 0.2
        z = 0.32 + 0.44 * sin((i + 0.6) / 7.2 * pi * 0.62)
        m.lathe([(0.055, 0), (0.03, 0.09), (0, 0.17)], (0, y, z), "#d3dde1", "steel", 5, (-38, 0, 0), bone="head")
    for s in (-1, 1):
        eye(m, s * 0.33, -0.52, 0.14, 0.042, "#ffdf9e")
        m.ring(0.05, 0.014, (s * 0.34, -0.52, 0.14), "#2a363d", "wet", 18, 6, (0, 90, 0), bone="head")
        for i in range(7):
            m.lathe([(0.024, 0), (0.014, -0.07), (0, -0.13)], (s * (0.25 - 0.025 * i), -0.48 - i * 0.075, -0.07), "#f1ead6", "bone", 6, bone="head")
            if i < 6:
                m.lathe([(0.022, 0), (0.012, 0.06), (0, 0.11)], (s * (0.23 - 0.025 * i), -0.44 - i * 0.075, -0.13), "#f1ead6", "bone", 6, bone="jaw")
        # Oars.
        m.blob([("limb", (s * 0.36, 0.15, -0.14), (s * 0.95, 0.5, -0.32), 0.12, 0.05, 0.45), ("ball", (s * 0.72, 0.42, -0.26), 0.2, (1.2, 1.2, 0.22))], "#44555f", "wet", 0.03, 3, 380, bone="s0")
        m.blob([("limb", (s * 0.2, 1.5, -0.1), (s * 0.55, 1.8, -0.22), 0.08, 0.03, 0.45)], "#44555f", "wet", 0.026, 3, 200, bone="s2")
        # Rivets: some of it was built.
        for i in range(8):
            m.ball(0.022, (s * 0.4, -0.05 + i * 0.13, 0.12 - 0.01 * i), "#8b8066", "brass", 7, bone="body" if i < 3 else "s0")
    blade(m, [(2.75, 0.04), (3.3, 0.56), (3.18, 0.06), (3.3, -0.44)], 0.05, tint="#44555f", surface="wet", bone="s4")
    for i in range(5):
        shard(m, (0, 0.75 + i * 0.32, 0.36 - i * 0.045), 0.24 - i * 0.02, 0.05, "#bfe0ee", (-36, 0), 5, "ice", bone=f"s{min(4, i // 2 + 1)}")


FRIGO = [("hips", None, (0, 0, 1.24)), ("spine", "hips", (0, 0, 1.4)), ("chest", "spine", (0, 0, 1.72)), ("head", "chest", (0, -0.2, 2.42)), ("jaw", "head", (0, -0.4, 2.42))]
for _s, _k in ((1, "L"), (-1, "R")):
    FRIGO += [("arm" + _k, "chest", (_s * 0.62, 0, 2.28)), ("fore" + _k, "arm" + _k, (_s * 0.72, 0, 1.66)), ("hand" + _k, "fore" + _k, (_s * 0.74, -0.02, 1.04)),
              ("leg" + _k, "hips", (_s * 0.27, 0, 1.16)), ("shin" + _k, "leg" + _k, (_s * 0.3, -0.06, 0.66)), ("foot" + _k, "shin" + _k, (_s * 0.3, 0.03, 0.15))]


@make("frigoriste", bones=FRIGO, ground=False)
def frigoriste(m):
    """It was a cupboard with legs, then it was given rounds to do."""
    at = {n: Vector(p) for n, _, p in FRIGO}
    PAINT = "#dfe3df"
    m.box((0.66, 0.46, 0.26), (0, 0, 1.12), "#4a565d", "iron", 0.05, bone="hips")
    m.tube([(0, 0, 1.36), (0, 0, 1.74)], 0.17, DARK, "rubber", 16, 2, bone="spine")
    m.box((1.06, 0.66, 0.98), (0, 0.04, 1.68), PAINT, "paint", 0.09, bone="chest")
    paint(m, lambda c: blend("#a9b0ac", "#eef0ec", (c[:, 2] - 1.6) / 0.9) * grain(c, 1.8, 0.8, 0.4))
    # The door, its handle, its dial; it never quite shuts.
    m.box((0.84, 0.05, 0.78), (0, -0.31, 1.78), "#cdd3ce", "paint", 0.03, (0, 0, 2.5), bone="chest")
    m.box((0.66, 0.03, 0.14), (0, -0.34, 2.32), TEAL, "paint", 0.01, bone="chest")
    m.box((0.42, 0.02, 0.34), (-0.12, -0.345, 1.94), "#14242c", "varnish", 0.02, bone="chest")
    m.box((0.36, 0.012, 0.28), (-0.12, -0.356, 1.97), "#8fdcf4", "dim", 0.02, bone="chest")
    m.tube([(0.32, -0.33, 1.9), (0.32, -0.41, 1.95), (0.32, -0.41, 2.2), (0.32, -0.33, 2.25)], 0.018, STEEL, "steel", 8, 3, bone="chest")
    for i in range(3):
        m.lathe([(0, 0), (0.05, 0), (0.055, 0.02), (0.04, 0.03), (0, 0.026)], (-0.24 + i * 0.14, -0.335, 1.86), (BRASS, RED, BRASS)[i], "brass" if i != 1 else "paint", 16, (90, 0, 0), bone="chest")
    for i in range(6):
        m.box((0.76, 0.02, 0.035), (0, 0.385, 1.8 + i * 0.12), "#4a565d", "iron", 0.006, bone="chest")
    for s in (-1, 1):
        m.lathe([(0, 0), (0.12, 0.01), (0.14, 0.06), (0.14, 0.58), (0.08, 0.68), (0, 0.7)], (s * 0.27, 0.5, 1.72), ORANGE if s > 0 else "#6fc4dc", "paint", 22, bone="chest")
        m.tube([(s * 0.27, 0.5, 2.42), (s * 0.3, 0.42, 2.56), (s * 0.5, 0.18, 2.5)], 0.03, DARK, "rubber", 8, 4, bone="chest")
    # Head: a lamp in a cage, looking for warmth.
    m.tube([(0, -0.05, 2.6), (0, -0.2, 2.72)], 0.09, DARK, "rubber", 12, 1, bone="chest")
    m.lathe([(0, 0.32), (0.13, 0.31), (0.2, 0.24), (0.22, 0.05), (0.2, 0.0), (0, 0.0)], (0, -0.24, 2.6), PAINT, "paint", 26, bone="head")
    m.lathe([(0.1, 0.0), (0.135, 0.0), (0.14, 0.05), (0.1, 0.07)], (0, -0.42, 2.74), "#4a565d", "iron", 26, (90, 0, 0), bone="head")
    m.ball(0.1, (0, -0.43, 2.74), "#ff9a4a", "glow", 18, (1, 0.5, 1), bone="head")
    for i in (-1, 0, 1):
        m.tube([(i * 0.055, -0.46, 2.63), (i * 0.06, -0.53, 2.74), (i * 0.055, -0.46, 2.85)], 0.01, "#4a565d", "iron", 6, 3, bone="head")
    m.box((0.12, 0.03, 0.04), (0, -0.44, 2.58), "#4a565d", "iron", 0.008, bone="jaw")
    m.tube([(0.14, -0.15, 2.88), (0.17, -0.1, 3.06)], 0.012, STEEL, "steel", 6, 1, bone="head")
    m.ball(0.03, (0.17, -0.1, 3.08), RED, "dim", 10, bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.ball(0.17, a, "#4a565d", "iron", 18, bone="arm" + k)
        m.tube([a, b], [0.1, 0.085], "#6d787e", "steel", 12, 2, bone="arm" + k)
        m.box((0.24, 0.27, 0.26), (a.x + s * 0.05, a.y, a.z - 0.02), PAINT, "paint", 0.05, bone="arm" + k)
        m.ball(0.11, b, ORANGE, "paint", 16, bone="fore" + k)
        m.box((0.2, 0.22, 0.48), (b.x + s * 0.01, b.y - 0.01, c.z + 0.08), PAINT, "paint", 0.04, bone="fore" + k)
        p, q, f = at["leg" + k], at["shin" + k], at["foot" + k]
        m.tube([p, q], [0.12, 0.1], "#6d787e", "steel", 12, 2, bone="leg" + k)
        m.cyl(0.115, 0.22, (q.x - 0.11, q.y, q.z), "#4a565d", "iron", 16, 0.02, rot=(0, 90, 0), bone="shin" + k)
        m.box((0.22, 0.25, 0.46), (q.x, q.y + 0.03, f.z + 0.04), PAINT, "paint", 0.05, bone="shin" + k)
        m.box((0.32, 0.5, 0.15), (f.x, f.y - 0.07, 0), "#4a565d", "iron", 0.05, taper=0.84, bone="foot" + k)
        for i in range(3):
            m.lathe([(0.02, 0), (0, 0.09)], (f.x + (i - 1) * 0.1, f.y - 0.3, 0.03), STEEL, "steel", 6, (100, 0, 0), bone="foot" + k)
    # Left: the nozzle. Right: tongs for ice.
    c = at["handL"]
    m.lathe([(0.0, 0.1), (0.07, 0.1), (0.08, -0.1), (0.06, -0.26), (0.1, -0.4), (0.12, -0.42), (0.08, -0.38), (0, -0.2)], c, "#4a565d", "iron", 20, bone="handL")
    m.lathe([(0, 0), (0.085, 0.0)], (c.x, c.y, c.z - 0.37), "#bff0ff", "glow", 16, bone="handL")
    m.tube([(c.x + 0.05, c.y + 0.08, c.z), (c.x + 0.2, c.y + 0.2, c.z + 0.3), (0.62, 0.35, 2.0), (0.4, 0.5, 2.2)], 0.028, DARK, "rubber", 8, 4, bone="foreL")
    c = at["handR"]
    m.ball(0.1, c, "#4a565d", "iron", 14, bone="handR")
    for s in (-1, 1):
        m.tube([(c.x + s * 0.03, c.y, c.z), (c.x + s * 0.2, c.y - 0.03, c.z - 0.2), (c.x + s * 0.2, c.y - 0.05, c.z - 0.36), (c.x + s * 0.05, c.y - 0.06, c.z - 0.48)], [0.036, 0.034, 0.03, 0.006], STEEL, "steel", 8, bone="handR")
    r = rnd(12)
    for i in range(10):
        m.ball(r.uniform(0.05, 0.1), (r.uniform(-0.45, 0.45), r.uniform(-0.2, 0.3), 2.66), SNOW, "paper", 8, (1.5, 1.4, 0.4), bone="chest")
    for i in range(9):
        h = r.uniform(0.08, 0.22)
        m.lathe([(0.018, 0), (0.01, -h * 0.5), (0, -h)], (r.uniform(-0.46, 0.46), -0.31, 1.7), ICE, "ice", 6, bone="chest")


@make("flocon", bones=RIVET, ground=False)
def flocon(m):
    """One of them always goes back up."""
    m.ball(0.052, (0, 0, 0.21), "#f7fafc", "fur", 14, (0.9, 1.25, 0.95), bone="body")
    m.ball(0.034, (0, -0.075, 0.262), "#f7fafc", "fur", 12, bone="head")
    m.lathe([(0.01, 0), (0, 0.05)], (0, -0.105, 0.258), "#38464f", "horn", 6, (92, 0, 0), bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.02, -0.1, 0.272, 0.006, "#12181c", surface="varnish")
        # Half a snowflake for each wing.
        for i in range(3):
            a = math.radians(-34 + i * 34)
            d = Vector((cos(a) * s, -sin(a), 0))
            r0, l = Vector((s * 0.05, 0.0, 0.232)), 0.25 if i == 1 else 0.2
            b = "wing" + k
            m.tube([r0, r0 + d * l], [0.007, 0.0025], "#cdeaf6", "ice", 5, 1, bone=b)
            for t in (0.45, 0.72):
                p = r0 + d * l * t
                for q in (-1, 1):
                    e = Vector((cos(a + q * 0.9) * s, -sin(a + q * 0.9), 0)) * l * (0.42 - t * 0.28)
                    m.tube([p, p + e], [0.005, 0.0015], "#e6f5fb", "ice", 4, 1, bone=b)
        m.box((0.2, 0.13, 0.003), (s * 0.13, 0.01, 0.231), "#e6f2f8", "paper", 0.001, (0, 0, s * -4), taper=0.7, bone="wing" + k)
        m.box((0.12, 0.08, 0.003), (s * 0.27, 0.02, 0.234), "#cfe6f2", "paper", 0.001, (0, 0, s * 8), taper=0.5, bone="tip" + k)
        m.tube([(s * 0.02, 0.01, 0.17), (s * 0.022, 0.0, 0.08), (s * 0.022, -0.02, 0.006)], 0.004, "#38464f", "horn", 5, bone="leg" + k)
    for i in (-1, 0, 1):
        m.tube([(0, 0.06, 0.21), (i * 0.05, 0.19, 0.215)], [0.008, 0.002], "#cdeaf6", "ice", 5, 1, bone="tail")
