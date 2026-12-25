"""Those who live in the two lower halls: what the furnace keeps warm, and what the dark keeps awake. Fronts face -y."""
from kit import *  # noqa: F403
from actors import skin
from fauna import quad, legs, tips, paint, blend, eye, many, crawler_legs, RIVET, LUCARNE, ARGENTULE, noise, np, Vector
from things import blade

HOT, COAL, SLAG = "#ff7a2c", "#2b2624", "#3b3532"
LUX, SKIN = "#8ff2ff", "#cfd6d2"


def grain(c, k, a=0.75, b=0.4):
    return (a + b * np.array([noise.noise(Vector(p) * k) for p in c]))[:, None]


# --- Foundry ----------------------------------------------------------------------------
BRAISIER = quad(1.02, 0.94, -0.42, 0.44, 0.2, (0, -0.58, 1.08), (0, -0.8, 1.02), ((0, 0.64, 0.98), (0, 0.9, 0.86)), 0.05, [("jaw", "head", (0, -0.84, 0.93))])


@make("braisier", bones=BRAISIER, ground=False)
def braisier(m):
    """A hound of slag: the crust is cold, the seams are not."""
    o = m.blob([("limb", (0, -0.4, 0.98), (0, 0.42, 0.92), 0.27, 0.19), ("ball", (0, -0.44, 1.0), 0.3, (0.86, 1.08, 1.08)), ("limb", (0, -0.56, 1.08), (0, -0.8, 1.04), 0.2, 0.155), ("ball", (0, -0.86, 1.05), 0.15, (1, 1.05, 0.88)), ("limb", (0, -0.92, 1.03), (0, -1.16, 0.97), 0.095, 0.066),
                ("limb", (0, 0.58, 0.98), (0, 0.9, 0.86), 0.075, 0.06), ("limb", (0, 0.9, 0.86), (0, 1.2, 0.78), 0.06, 0.02), *legs(BRAISIER, 0.135, 0.5, 1.4)], COAL, "stone", 0.021, 3, 5600, 0.016, 8)
    skin(m, o, tips(BRAISIER, (0, -1.18, 0.97), (0, 1.22, 0.77)))
    paint(m, lambda c: blend("#4a2c20", "#221f1e", (c[:, 2] - 0.3) / 0.6) * grain(c, 9, 0.8, 0.6))
    # The fire shows between the plates.
    r = rnd(31)
    for i in range(8):
        y = -0.6 + i * 0.16
        b = "chest" if i < 3 else "spine" if i < 5 else "hips"
        w = 0.25 - abs(i - 1.5) * 0.013
        z = 1.23 - i * 0.02
        m.tube([(-w * 1.02, y, z - 0.26), (-w * 0.72, y + 0.02, z - 0.03), (0, y + 0.03, z + 0.035), (w * 0.72, y + 0.02, z - 0.03), (w * 1.02, y, z - 0.26)], 0.03, HOT, "ember", 7, 4, bone=b)
        for s in (-1, 1):
            m.box((0.24 - i * 0.008, 0.19, 0.07), (s * 0.13, y + 0.085, z - 0.045 - 0.01 * (i % 2)), srgb(SLAG) * r.uniform(0.6, 1.15), "stone", 0.026, (-10, s * 36, r.uniform(-9, 9)), taper=0.72, bone=b)
        m.lathe([(0.045, 0), (0.028, 0.08), (0, 0.24 - 0.015 * i)], (0, y + 0.08, z), COAL, "stone", 6, (-32, r.uniform(-10, 10), 0), bone=b)
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.085, -0.985, 1.095, 0.021, "#ffc24a")
        m.box((0.12, 0.17, 0.045), (s * 0.075, -0.93, 1.13), COAL, "stone", 0.02, (14, s * 24, s * -14), bone="head")
        m.tube([(s * 0.1, -0.8, 1.14), (s * 0.19, -0.72, 1.28), (s * 0.2, -0.56, 1.38), (s * 0.15, -0.46, 1.4)], [0.05, 0.042, 0.026, 0.004], "#15120f", "horn", 8, bone="head")
        for i in range(4):
            m.lathe([(0.013, 0), (0, -0.055)], (s * 0.046, -1.0 - i * 0.045, 0.965), "#e8d2a0", "bone", 6, bone="head")
        m.tube([(s * 0.1, -0.32, 0.84), (s * 0.24, -0.2, 0.98), (s * 0.27, 0.06, 0.92)], [0.018, 0.022, 0.012], HOT, "ember", 6, 3, bone="chest")
    m.blob([("limb", (0, -0.86, 0.93), (0, -1.12, 0.89), 0.062, 0.042)], "#241d1a", "stone", 0.017, 3, 260, bone="jaw")
    m.tube([(0, -0.86, 0.955), (0, -1.1, 0.92)], [0.045, 0.026], HOT, "ember", 8, 1, flat=0.4, bone="jaw")
    at = {n: p for n, _, p in BRAISIER}
    for e in "FB":
        for s, k in ((1, "L"), (-1, "R")):
            x, y, z = at["foot" + e + k]
            m.ring(0.075, 0.016, (x, y, z + 0.05), HOT, "ember", 12, 5, bone="foot" + e + k)
            for i in (-1, 0, 1):
                m.lathe([(0.019, 0), (0, 0.085)], (x + i * 0.04, y - 0.1, 0.035), "#17120f", "horn", 6, (105, 0, 0), bone="foot" + e + k)
    m.lathe([(0.03, 0), (0.045, 0.05), (0, 0.17)], (0, 1.16, 0.785), HOT, "ember", 8, (-100, 0, 0), bone="tail2")


@make("escarbille", bones=RIVET, ground=False)
def escarbille(m):
    """An ember with four scraps of foil for wings."""
    m.blob([("ball", (0, 0.0, 0.205), 0.062, (1, 1.45, 0.95)), ("ball", (0, -0.1, 0.262), 0.04)], "#2a211d", "stone", 0.012, 2, 500, 0.01, 22, bone="body")
    for i in range(4):
        m.ring(0.05 - abs(i - 1.3) * 0.006, 0.008, (0, -0.05 + i * 0.042, 0.207), HOT, "ember", 14, 5, (90, 0, 0), bone="body")
    m.blob([("ball", (0, -0.115, 0.27), 0.038)], "#2a211d", "stone", 0.01, 2, 200, bone="head")
    m.lathe([(0.014, 0), (0, 0.055)], (0, -0.146, 0.268), "#15110f", "horn", 6, (96, 0, 0), bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.026, -0.138, 0.287, 0.009, "#ffd27a")
        m.box((0.16, 0.09, 0.004), (s * 0.12, 0.01, 0.236), "#6e3a24", "shell", 0.002, (0, 0, s * -8), taper=0.9, bone="wing" + k)
        m.tube([(s * 0.04, -0.03, 0.238), (s * 0.19, -0.028, 0.24)], 0.004, HOT, "ember", 5, 1, bone="wing" + k)
        m.box((0.16, 0.075, 0.004), (s * 0.27, 0.01, 0.24), "#96502c", "shell", 0.002, (0, 0, s * 12), taper=0.5, bone="tip" + k)
        m.tube([(s * 0.19, -0.02, 0.242), (s * 0.35, 0.012, 0.243)], [0.004, 0.0015], HOT, "ember", 5, 1, bone="tip" + k)
        m.tube([(s * 0.03, 0.01, 0.16), (s * 0.034, 0.03, 0.08), (s * 0.033, 0, 0.01), (s * 0.033, -0.04, 0.004)], 0.0055, "#1a1512", "horn", 5, bone="leg" + k)
    for i in (-1, 0, 1):
        m.tube([(i * 0.012, 0.08, 0.21), (i * 0.03, 0.17, 0.205), (i * 0.05, 0.25, 0.2)], [0.012, 0.009, 0.002], HOT if i == 0 else "#3a241b", "ember" if i == 0 else "stone", 6, bone="tail")


CONVOYEUR = [("body", None, (0, 0, 1.2)), ("head", "body", (0, -1.02, 1.35))]
for _i, (_x, _y) in enumerate(((0.52, -0.66), (-0.52, -0.66), (0.52, 0.7), (-0.52, 0.7))):
    CONVOYEUR += [(f"leg{_i}", "body", (_x, _y, 1.12)), (f"shin{_i}", f"leg{_i}", (_x * 1.62, _y * 1.12, 0.72)), (f"foot{_i}", f"shin{_i}", (_x * 1.7, _y * 1.2, 0.07))]


def stilts(m, rows, n, thick, tint=ORANGE, joint=STEEL, foot=0.14):
    at = {b: Vector(p) for b, _, p in rows}
    for i in range(n):
        a, b, c = at[f"leg{i}"], at[f"shin{i}"], at[f"foot{i}"]
        m.ball(thick * 1.7, a, joint, "iron", 14, bone="body")
        m.tube([a, (a + b) / 2 + Vector((0, 0, 0.04)), b], [thick * 1.15, thick * 1.1, thick * 0.9], tint, "paint", 10, bone=f"leg{i}")
        m.cyl(thick * 1.35, thick * 2.2, (b.x - thick * 1.1, b.y, b.z), DARK, "iron", 16, 0.012, rot=(0, 90, 0), bone=f"shin{i}")
        m.tube([b, (b + c) / 2, c], [thick * 0.9, thick * 0.75, thick * 0.7], joint, "steel", 9, bone=f"shin{i}")
        m.tube([b + Vector((0, thick * 1.2, -0.04)), c + Vector((0, thick, 0.12))], thick * 0.3, BRASS, "brass", 7, 1, bone=f"shin{i}")
        m.lathe([(foot * 0.35, 0.1), (foot * 0.55, 0.05), (foot, 0.01), (foot, -0.05), (0, -0.05)], c, DARK, "rubber", 16, bone=f"foot{i}")


@make("convoyeur", bones=CONVOYEUR, ground=False)
def convoyeur(m):
    """A wagon that lost its rails and went on."""
    m.box((1.12, 1.9, 0.2), (0, 0.02, 1.12), SLAG, "iron", 0.05, bone="body")
    m.box((1.02, 1.7, 0.3), (0, 0.02, 1.3), CREAM, "paint", 0.07, taper=1.06, bone="body")
    m.box((0.86, 1.5, 0.02), (0, 0.02, 1.6), "#1f1b19", "iron", 0.005, bone="body")
    for s in (-1, 1):
        m.box((0.07, 1.78, 0.13), (s * 0.55, 0.02, 1.55), ORANGE, "paint", 0.02, bone="body")
        m.box((0.02, 0.9, 0.12), (s * 0.545, 0.1, 1.38), TEAL, "paint", 0.004, bone="body")
        for y in (-0.6, -0.2, 0.2, 0.6):
            m.ball(0.03, (s * 0.545, y, 1.2), BRASS, "brass", 8, bone="body")
        # A saddle rail someone welded much later.
        m.tube([(s * 0.42, -0.62, 1.62), (s * 0.42, -0.66, 1.86), (s * 0.42, 0.7, 1.86), (s * 0.42, 0.74, 1.62)], 0.024, STEEL, "steel", 8, 2, bone="body")
    for y in (-0.42, 0.24):
        m.cushion((0.62, 0.46, 0.14), (0, y, 1.6), LEATHER, "leather", bone="body")
    m.cyl(0.17, 0.3, (0, 0.86, 1.62), RUST, "iron", 18, bone="body")
    m.lathe([(0.1, 0), (0.1, 0.2), (0.14, 0.22), (0.14, 0.27), (0.08, 0.27), (0.07, 0.1)], (0, 0.86, 1.9), DARK, "iron", 16, bone="body")
    m.box((0.5, 0.05, 0.2), (0, 1.0, 1.18), HOT, "ember", 0.01, bone="body")
    for i in range(5):
        m.box((0.03, 0.07, 0.24), (-0.2 + i * 0.1, 1.01, 1.16), DARK, "iron", 0.006, bone="body")
    # Head: a lamp and a bumper.
    m.tube([(0, -0.9, 1.3), (0, -1.05, 1.36)], 0.12, DARK, "rubber", 12, 1, bone="body")
    m.box((0.56, 0.3, 0.36), (0, -1.18, 1.18), CREAM, "paint", 0.08, bone="head")
    m.box((0.72, 0.1, 0.12), (0, -1.36, 1.14), ORANGE, "paint", 0.03, bone="head")
    for s in (-1, 1):
        m.lathe([(0, 0.03), (0.06, 0.02), (0.085, 0), (0.095, 0.03), (0.08, 0.07)], (s * 0.14, -1.33, 1.41), DARK, "iron", 20, (90, 0, 0), bone="head")
        m.ball(0.062, (s * 0.14, -1.335, 1.41), "#ffcf8a", "glow", 14, (1, 0.4, 1), bone="head")
    m.tube([(0.2, -1.1, 1.54), (0.21, -1.08, 1.78)], [0.01, 0.006], STEEL, "steel", 6, 1, bone="head")
    m.ball(0.022, (0.21, -1.08, 1.8), RED, "dim", 8, bone="head")
    stilts(m, CONVOYEUR, 4, 0.085, ORANGE)


@make("vigie", bones=LUCARNE, ground=False)
def vigie(m):
    """A watch-lamp: it still counts."""
    m.lathe([(0, -0.3), (0.17, -0.29), (0.21, -0.22), (0.2, 0.1), (0.27, 0.16), (0.27, 0.22), (0.13, 0.32), (0.05, 0.36), (0, 0.36)], tint=RUST, surface="paint", seg=28, bone="body")
    for i, a, x, y in ring_of(6, 0.215, 0.52):
        m.box((0.03, 0.03, 0.4), (x, y, -0.24), DARK, "iron", 0.006, (0, 0, math.degrees(a)), bone="body")
    m.lathe([(0.12, 0), (0.17, 0.0), (0.2, 0.14), (0.17, 0.15), (0.13, 0.04)], (0, -0.17, -0.02), ORANGE, "paint", 28, (90, 0, 0), bone="body")
    m.ball(0.13, (0, -0.16, -0.02), "#1a1210", "varnish", 20, bone="body")
    m.lathe([(0.02, 0.008), (0.1, 0.0), (0.1, 0.01), (0.02, 0.016)], (0, -0.285, -0.02), "#ffd08a", "glow", 26, (90, 0, 0), bone="iris")
    m.ball(0.03, (0, -0.29, -0.02), "#ffe6bc", "glow", 12, (1, 0.4, 1), bone="iris")
    # The ring carries tallies, one tooth for each.
    m.ring(0.38, 0.016, (0, 0.03, 0), BRASS, "brass", 44, 6, (90, 0, 0), bone="ring")
    for i, a, x, y in ring_of(16, 0.4):
        if i in (3, 4, 11):
            continue
        m.box((0.045, 0.02, 0.012), (x, 0.03, y), BRASS, "brass", 0.003, (0, -math.degrees(a), 0), bone="ring")
    for s, k in ((1, "L"), (-1, "R")):
        m.box((0.24, 0.16, 0.018), (s * 0.39, 0.1, 0.08), "#6c5a4c", "iron", 0.006, (0, s * -20, s * 16), taper=0.75, bone="fin" + k)
        m.box((0.18, 0.02, 0.024), (s * 0.4, 0.02, 0.09), ORANGE, "paint", 0.004, (0, s * -20, s * 16), bone="fin" + k)
    for i in range(3):
        a = i / 3 * tau
        m.tube([(cos(a) * 0.06, 0.03 + sin(a) * 0.06, -0.28), (cos(a) * 0.08, 0.06 + sin(a) * 0.08, -0.5), (cos(a) * 0.03, 0.1 + sin(a) * 0.03, -0.74)], [0.014, 0.012, 0.004], DARK, "rubber", 7, bone="tail")
    m.tube([(0, 0, 0.35), (0, 0, 0.44)], 0.014, STEEL, "steel", 6, 1, bone="body")
    m.ring(0.05, 0.011, (0, 0, 0.485), STEEL, "steel", 18, 6, (90, 0, 0), bone="body")


FONDEUR = [("hips", None, (0, 0, 1.42)), ("spine", "hips", (0, 0, 1.6)), ("chest", "spine", (0, 0, 1.95)), ("head", "chest", (0, -0.24, 2.46)), ("jaw", "head", (0, -0.36, 2.5))]
for _s, _k in ((1, "L"), (-1, "R")):
    FONDEUR += [("arm" + _k, "chest", (_s * 0.66, 0, 2.4)), ("fore" + _k, "arm" + _k, (_s * 0.76, 0, 1.72)), ("hand" + _k, "fore" + _k, (_s * 0.76, 0, 1.04)),
                ("leg" + _k, "hips", (_s * 0.3, 0, 1.34)), ("shin" + _k, "leg" + _k, (_s * 0.33, -0.05, 0.74)), ("foot" + _k, "shin" + _k, (_s * 0.34, 0.03, 0.17))]


@make("fondeur", bones=FONDEUR, ground=False)
def fondeur(m):
    """A caster with an apron of iron. The mould it holds is always empty."""
    m.lathe([(0, 0), (0.36, 0.02), (0.42, 0.14), (0.36, 0.26), (0, 0.3)], (0, 0, 1.3), SLAG, "iron", 26, scale=(1, 0.8, 1), bone="hips")
    m.tube([(0, 0.02, 1.5), (0, 0.04, 1.95)], 0.24, DARK, "rubber", 18, 2, flat=0.85, bone="spine")
    m.lathe([(0, 0), (0.42, 0.02), (0.6, 0.22), (0.62, 0.46), (0.48, 0.64), (0.26, 0.7), (0, 0.7)], (0, 0.02, 1.86), RUST, "iron", 30, scale=(1, 0.82, 1), bone="chest")
    m.ring(0.6, 0.032, (0, 0.02, 2.1), CREAM, "paint", 36, 7, bone="chest")
    for i, a, x, y in ring_of(12, 0.6):
        m.ball(0.026, (x, 0.02 + y * 0.84, 2.22), BRASS, "brass", 7, bone="chest")
    # The hatch in the belly.
    m.lathe([(0, 0), (0.2, 0), (0.22, 0.03), (0.16, 0.05), (0, 0.04)], (0, -0.47, 2.12), DARK, "iron", 24, (90, 0, 0), bone="chest")
    for i in range(4):
        m.box((0.26, 0.02, 0.03), (0, -0.53, 2.02 + i * 0.06), HOT, "ember", 0.006, bone="chest")
    # Apron.
    for i in range(3):
        m.box((0.24, 0.035, 0.62), ((i - 1) * 0.245, -0.34 + abs(i - 1) * 0.035, 0.86), "#8f8a80" if i == 1 else "#77716a", "steel", 0.012, (-5, 0, (i - 1) * -14), bone="hips")
        m.box((0.24, 0.04, 0.06), ((i - 1) * 0.245, -0.36 + abs(i - 1) * 0.035, 0.98), ORANGE, "paint", 0.006, (-5, 0, (i - 1) * -14), bone="hips")
    # Head: an upturned crucible with a slot, and a flue.
    m.lathe([(0, 0.42), (0.12, 0.42), (0.2, 0.36), (0.26, 0.12), (0.28, 0.0), (0.24, 0.0), (0.2, 0.1)], (0, -0.24, 2.42), SLAG, "iron", 26, bone="head")
    m.ring(0.272, 0.022, (0, -0.24, 2.46), BRASS, "brass", 28, 6, bone="head")
    m.box((0.32, 0.03, 0.045), (0, -0.485, 2.6), "#ffb04a", "glow", 0.008, bone="head")
    m.box((0.36, 0.05, 0.04), (0, -0.475, 2.655), DARK, "iron", 0.01, (12, 0, 0), bone="head")
    m.lathe([(0.0, 0.0), (0.14, 0.0), (0.2, 0.07), (0.18, 0.08), (0.12, 0.03), (0, 0.02)], (0, -0.3, 2.36), SLAG, "iron", 20, scale=(1, 1, -1), bone="jaw")
    m.tube([(0.3, 0.32, 2.3), (0.32, 0.36, 2.75), (0.32, 0.38, 2.98)], [0.09, 0.085, 0.1], RUST, "iron", 12, 2, bone="chest")
    m.tube([(-0.26, 0.34, 2.3), (-0.28, 0.38, 2.62), (-0.28, 0.39, 2.78)], [0.07, 0.065, 0.08], RUST, "iron", 12, 2, bone="chest")
    at = {n: Vector(p) for n, _, p in FONDEUR}
    for s, k in ((1, "L"), (-1, "R")):
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.lathe([(0, 0.2), (0.14, 0.17), (0.23, 0.02), (0.22, -0.1), (0.17, -0.12)], a, CREAM, "paint", 22, (0, s * 18, 0), bone="arm" + k)
        m.tube([a, b], [0.1, 0.085], SLAG, "iron", 12, 2, bone="arm" + k)
        m.ball(0.115, b, ORANGE, "paint", 16, bone="fore" + k)
        m.tube([b, b.lerp(c, 0.5), c], [0.1, 0.13, 0.11], RUST, "iron", 14, 3, bone="fore" + k)
        m.ring(0.125, 0.02, b.lerp(c, 0.72), BRASS, "brass", 20, 6, bone="fore" + k)
        p, q, f = at["leg" + k], at["shin" + k], at["foot" + k]
        m.tube([p, q], [0.13, 0.1], SLAG, "iron", 12, 2, bone="leg" + k)
        m.cyl(0.12, 0.22, (q.x - 0.11, q.y, q.z), DARK, "iron", 16, 0.02, rot=(0, 90, 0), bone="shin" + k)
        m.tube([q, q.lerp(f, 0.5), f], [0.1, 0.12, 0.09], RUST, "iron", 12, 3, bone="shin" + k)
        m.box((0.3, 0.46, 0.17), (f.x, f.y - 0.07, 0), DARK, "iron", 0.05, taper=0.78, bone="foot" + k)
    # Right: a ladle for a fist. Left: tongs.
    x, y, z = at["handR"]
    m.lathe([(0, -0.42), (0.12, -0.41), (0.2, -0.3), (0.23, -0.02), (0.26, 0.02), (0.22, 0.02), (0.18, -0.04), (0, -0.05)], (x, y - 0.02, z - 0.02), SLAG, "iron", 24, bone="handR")
    m.lathe([(0, 0), (0.185, 0.0)], (x, y - 0.02, z - 0.045), HOT, "ember", 20, bone="handR")
    m.tube([(x - 0.24, y - 0.02, z), (x - 0.15, y, z + 0.14), (x, y, z + 0.18), (x + 0.15, y, z + 0.14), (x + 0.24, y - 0.02, z)], 0.026, STEEL, "steel", 8, 3, bone="handR")
    x, y, z = at["handL"]
    m.ball(0.12, (x, y, z), DARK, "iron", 14, bone="handL")
    for s in (-1, 1):
        m.tube([(x + s * 0.06, y, z), (x + s * 0.17, y - 0.03, z - 0.2), (x + s * 0.12, y - 0.06, z - 0.4), (x + s * 0.02, y - 0.08, z - 0.5)], [0.05, 0.045, 0.036, 0.018], STEEL, "steel", 9, bone="handL")


# --- Depths -------------------------------------------------------------------------------
LANTERNE = quad(1.12, 1.08, -0.32, 0.34, 0.115, (0, -0.42, 1.24), (0, -0.62, 1.62), ((0, 0.46, 1.08), (0, 0.6, 0.98)), 0.08)


@make("lanterne", bones=LANTERNE, ground=False)
def lanterne(m):
    """A pale deer that carries its own evening."""
    o = m.blob([("limb", (0, -0.3, 1.1), (0, 0.32, 1.06), 0.155, 0.14, 1), ("ball", (0, -0.32, 1.08), 0.17, (0.8, 1, 1.15)), ("ball", (0, 0.32, 1.06), 0.155, (0.86, 1, 1.05)), ("limb", (0, -0.4, 1.17), (0, -0.6, 1.58), 0.09, 0.055), ("ball", (0, -0.64, 1.62), 0.078, (0.84, 1.1, 0.95)), ("limb", (0, -0.68, 1.6), (0, -0.86, 1.52), 0.05, 0.034),
                ("limb", (0, 0.44, 1.1), (0, 0.6, 0.98), 0.036, 0.03), ("limb", (0, 0.6, 0.98), (0, 0.82, 0.72), 0.03, 0.01), *legs(LANTERNE, 0.076, 0.36)], SKIN, "flesh", 0.0165, 4, 4800, 0.003, 9)
    skin(m, o, tips(LANTERNE, (0, -0.88, 1.51), (0, 0.84, 0.7)))

    def pale(c):
        up = (c[:, 2] - 0.86) / 0.4
        col = blend("#8fb4bd", "#e6e2dc", up)
        rim = np.array([noise.noise(Vector(p) * 7) for p in c])
        return np.where(((rim > 0.25) & (c[:, 2] > 0.9))[:, None], srgb("#b8d6dc"), col) * (1 - 0.55 * np.clip(1 - c[:, 2] / 0.5, 0, 1))[:, None]
    paint(m, pale)
    for s, k in ((1, "L"), (-1, "R")):
        eye(m, s * 0.06, -0.705, 1.64, 0.02, "#e8f6f8", surface="varnish")
        m.tube([(s * 0.05, -0.58, 1.67), (s * 0.14, -0.53, 1.72), (s * 0.2, -0.46, 1.68)], [0.02, 0.034, 0.004], "#d9d4d0", "flesh", 8, flat=0.35, bone="head")
        # Threads along the flank, each with a bead.
        for i in range(6):
            y = -0.34 + i * 0.13
            b = "chest" if i < 2 else "spine" if i < 4 else "hips"
            m.tube([(s * 0.13, y, 1.12), (s * 0.165, y + 0.02, 0.98), (s * 0.15, y + 0.04, 0.8 - 0.05 * (i % 2))], [0.006, 0.005, 0.002], "#dff4f6", "flesh", 5, 3, bone=b)
            m.ball(0.013, (s * 0.15, y + 0.04, 0.79 - 0.05 * (i % 2)), LUX, "glow", 8, bone=b)
        for i in range(5):
            m.ball(0.012 + 0.003 * (i % 2), (s * (0.108 - 0.004 * i), -0.22 + i * 0.13, 1.2 - 0.008 * i), LUX, "glow", 8, (1, 1, 0.6), bone="chest" if i < 2 else "spine" if i < 3 else "hips")
    # The lantern hangs before its face.
    S = [(0, -0.6, 1.69), (0, -0.62, 1.95), (0, -0.78, 2.16), (0, -0.99, 2.14), (0, -1.07, 2.0)]
    m.tube(S, [0.02, 0.016, 0.012, 0.009, 0.006], "#d9d4d0", "horn", 8, 5, bone="head")
    m.ball(0.075, (0, -1.07, 1.92), LUX, "glow", 18, (1, 1, 1.25), bone="head")
    m.lathe([(0.02, 0.1), (0.07, 0.06), (0.105, -0.01), (0.1, -0.02), (0.05, 0.03), (0, 0.04)], (0, -1.07, 1.97), "#cbe4e8", "flesh", 20, bone="head")
    for i, a, x, y in ring_of(5, 0.06):
        m.tube([(x, -1.07 + y, 1.9), (x * 1.3, -1.07 + y * 1.3, 1.78), (x * 0.8, -1.07 + y * 0.8, 1.66 - 0.03 * (i % 2))], [0.006, 0.005, 0.001], "#dff4f6", "flesh", 5, bone="head")
    for s in (-1, 1):
        m.tube([(s * 0.03, -0.58, 1.69), (s * 0.1, -0.5, 1.86), (s * 0.13, -0.36, 1.98), (s * 0.1, -0.24, 2.02)], [0.014, 0.012, 0.008, 0.002], "#d9d4d0", "horn", 7, bone="head")
    at = {n: p for n, _, p in LANTERNE}
    for e in "FB":
        for s, k in ((1, "L"), (-1, "R")):
            x, y, z = at["foot" + e + k]
            m.box((0.055, 0.08, 0.05), (x, y - 0.03, 0), "#55666c", "horn", 0.014, taper=0.8, bone="foot" + e + k)


FILEUSE = [("body", None, (0, 0, 0.72)), ("head", "body", (0, -0.4, 0.68)), ("tail", "body", (0, 0.28, 0.76)), ("fangL", "head", (0.09, -0.62, 0.62)), ("fangR", "head", (-0.09, -0.62, 0.62))]
for _i in range(4):
    for _s, _k in ((1, "L"), (-1, "R")):
        _t = (_i - 1.5) / 1.5
        FILEUSE += [(f"leg{_i}{_k}", "body", (_s * 0.24, -0.22 + _i * 0.13, 0.7)), (f"shin{_i}{_k}", f"leg{_i}{_k}", (_s * (0.72 - abs(_t) * 0.12), _t * 0.72 - 0.05, 1.3)), (f"foot{_i}{_k}", f"shin{_i}{_k}", (_s * (1.18 - abs(_t) * 0.22), _t * 1.36 - 0.05, 0.03))]


@make("fileuse", bones=FILEUSE, ground=False)
def fileuse(m):
    """It spins, and everything it ever caught is still written on its back."""
    m.blob([("ball", (0, -0.1, 0.72), 0.27, (1, 1.15, 0.7)), ("ball", (0, -0.36, 0.7), 0.2, (1, 1, 0.8))], "#3a3744", "shell", 0.022, 4, 900, 0.006, 9, bone="body")
    paint(m, lambda c: blend("#26242e", "#6d687e", (c[:, 2] - 0.62) / 0.3) * grain(c, 9))
    o = m.blob([("ball", (0, 0.72, 0.94), 0.44, (0.95, 1.2, 0.88)), ("ball", (0, 0.36, 0.8), 0.16), ("ball", (0, 1.2, 0.82), 0.16, (1, 1.2, 1))], "#cfcadb", "flesh", 0.03, 5, 1500, 0.012, 6, bone="tail")
    del o
    paint(m, lambda c: np.where((np.abs(np.sin(c[:, 1] * 15 + np.abs(c[:, 0]) * 9)) < 0.28)[:, None], srgb("#5b5470"), blend("#8c86a0", "#d9d4e4", (c[:, 2] - 0.6) / 0.6)))
    for i in range(5):
        y = 0.42 + i * 0.17
        z = 1.305 - abs(i - 1.7) * 0.055
        m.ball(0.035 - 0.004 * abs(i - 2), (0, y, z), LUX, "glow", 10, (1.5, 1, 0.5), bone="tail")
        for s in (-1, 1):
            m.ball(0.02, (s * 0.18, y + 0.04, z - 0.055), LUX, "glow", 8, (1, 1, 0.5), bone="tail")
    for s, k in ((1, "L"), (-1, "R")):
        for x, y, z, r in ((0.05, -0.62, 0.77, 0.032), (0.11, -0.57, 0.8, 0.022), (0.145, -0.5, 0.78, 0.016), (0.035, -0.6, 0.83, 0.016)):
            eye(m, s * x, y, z, r, "#d8c8ff")
        m.blob([("limb", (s * 0.08, -0.56, 0.65), (s * 0.1, -0.7, 0.58), 0.065, 0.05)], "#3a3744", "shell", 0.016, 3, 220, bone="fang" + k)
        m.tube([(s * 0.1, -0.7, 0.57), (s * 0.11, -0.78, 0.48), (s * 0.08, -0.76, 0.36)], [0.036, 0.026, 0.003], "#171419", "horn", 8, bone="fang" + k)
        m.tube([(s * 0.12, -0.5, 0.66), (s * 0.22, -0.72, 0.72), (s * 0.18, -0.92, 0.5)], [0.028, 0.026, 0.02], "#5b5470", "shell", 8, bone="head")
        m.tube([(s * 0.05, 1.32, 0.8), (s * 0.06, 1.44, 0.74)], [0.03, 0.012], "#5b5470", "shell", 8, 1, bone="tail")
    m.blob([("ball", (0, -0.46, 0.7), 0.17, (1.05, 1, 0.85))], "#3a3744", "shell", 0.018, 3, 420, bone="head")
    at = {b: Vector(p) for b, _, p in FILEUSE}
    for i in range(4):
        for k in "LR":
            a, b, c = at[f"leg{i}{k}"], at[f"shin{i}{k}"], at[f"foot{i}{k}"]
            m.tube([a, a.lerp(b, 0.5) + Vector((0, 0, 0.05)), b], [0.055, 0.05, 0.034], "#4a4557", "shell", 10, 4, bone=f"leg{i}{k}")
            m.ball(0.042, b, "#d9d4e4", "shell", 10, bone=f"shin{i}{k}")
            m.tube([b, b.lerp(c, 0.5) + Vector(((c.x - b.x) * 0.12, 0, 0.03)), c], [0.034, 0.026, 0.008], "#6d687e", "shell", 9, 4, bone=f"shin{i}{k}")
            m.ring(0.034, 0.008, b.lerp(c, 0.32), LUX, "dim", 12, 5, bone=f"shin{i}{k}")
            m.tube([c, c + Vector(((c.x - b.x) * 0.12, 0, -0.03))], [0.01, 0.002], "#171419", "horn", 6, 1, bone=f"foot{i}{k}")


CHUCHOTEUR = [("hips", None, (0, 0, 1.18)), ("spine", "hips", (0, 0.02, 1.32)), ("chest", "spine", (0, 0.0, 1.6)), ("head", "chest", (0, -0.1, 1.94)), ("jaw", "head", (0, -0.11, 1.96))]
for _s, _k in ((1, "L"), (-1, "R")):
    CHUCHOTEUR += [("arm" + _k, "chest", (_s * 0.21, 0, 1.83)), ("fore" + _k, "arm" + _k, (_s * 0.25, 0.02, 1.32)), ("hand" + _k, "fore" + _k, (_s * 0.25, 0, 0.8)),
                   ("leg" + _k, "hips", (_s * 0.1, 0, 1.14)), ("shin" + _k, "leg" + _k, (_s * 0.12, -0.05, 0.62)), ("foot" + _k, "shin" + _k, (_s * 0.12, 0.05, 0.1))]


@make("chuchoteur", bones=CHUCHOTEUR, ground=False)
def chuchoteur(m):
    """No eyes and no mouth to speak of: a great many ears."""
    at = {n: Vector(p) for n, _, p in CHUCHOTEUR}
    limbs = []
    for k in "LR":
        a, b, c, p, q, f = (at[n + k] for n in ("arm", "fore", "hand", "leg", "shin", "foot"))
        limbs += [("limb", a, b, 0.045, 0.034), ("limb", b, c, 0.036, 0.026), ("limb", p, q, 0.068, 0.045), ("limb", q, f, 0.048, 0.03), ("limb", f, (f.x, f.y - 0.17, 0.035), 0.032, 0.026)]
    o = m.blob([("ball", (0, 0, 1.17), 0.115, (1.1, 0.8, 0.85)), ("limb", (0, 0.02, 1.2), (0, 0.01, 1.55), 0.075, 0.1), ("ball", (0, 0, 1.68), 0.145, (1.2, 0.8, 1.15)), ("limb", (-0.18, 0, 1.82), (0.18, 0, 1.82), 0.055, 0.055), ("limb", (0, -0.02, 1.82), (0, -0.09, 1.98), 0.05, 0.05), *limbs], "#8f9a96", "flesh", 0.0155, 4, 5200, 0.004, 14)
    skin(m, o, {"head": (0, -0.12, 2.2), "handL": at["handL"] + Vector((0, 0, -0.12)), "handR": at["handR"] + Vector((0, 0, -0.12)), "footL": (0.12, -0.14, 0.03), "footR": (-0.12, -0.14, 0.03)})
    paint(m, lambda c: blend("#57625f", "#a9b2ad", (c[:, 2] - 0.7) / 1.0) * grain(c, 12, 0.85, 0.3))
    # Ribs one could count.
    for i in range(6):
        z = 1.5 + i * 0.052
        for s in (-1, 1):
            m.tube([(s * 0.02, -0.115, z - 0.02), (s * 0.1, -0.105, z), (s * 0.158, -0.02, z + 0.02), (s * 0.12, 0.085, z + 0.045)], [0.007, 0.011, 0.01, 0.005], "#a9b2ad", "flesh", 6, 3, bone="chest")
    # Head: closed petals of ears around a slit.
    m.blob([("ball", (0, -0.11, 2.08), 0.105, (0.86, 1, 1.32))], "#a9b2ad", "flesh", 0.015, 4, 500, 0.003, 14, bone="head")
    m.lathe([(0, 0), (0.05, 0.0), (0.062, 0.02), (0.05, 0.03)], (0, -0.19, 2.02), "#1d1416", "black", 18, (84, 0, 0), (0.6, 1.5, 1), bone="head")
    m.blob([("ball", (0, -0.13, 1.985), 0.062, (0.9, 1, 0.7))], "#8f9a96", "flesh", 0.013, 3, 200, bone="jaw")
    for s in (-1, 1):
        for i, (z, y, h, r) in enumerate(((2.1, -0.06, 0.34, 0.085), (2.16, -0.02, 0.24, 0.066), (2.03, -0.02, 0.24, 0.066), (2.2, 0.02, 0.17, 0.05))):
            tip = (s * (0.07 + h * 0.75), y + 0.12 + 0.05 * i, z + h * (0.7 - 0.45 * i if i != 2 else -0.15))
            m.tube([(s * 0.06, y, z), (s * (0.07 + h * 0.42), y + 0.02, (z + tip[2]) / 2 + 0.015), tip], [r * 0.4, r, 0.004], "#b9a9a4", "flesh", 10, 5, flat=0.22, bone="head")
            m.tube([(s * 0.075, y - 0.012, z), (s * (0.07 + h * 0.42), y - 0.002, (z + tip[2]) / 2 + 0.015)], [r * 0.18, r * 0.5], "#7a4b50", "flesh", 8, 3, flat=0.2, bone="head")
    for i in range(3):
        m.ball(0.011, ((i - 1) * 0.03, -0.205 + abs(i - 1) * 0.008, 2.15), "#7fd8c8", "glow", 8, bone="head")
    for s, k in ((1, "L"), (-1, "R")):
        x, y, z = at["hand" + k]
        for i in range(4):
            d = (i - 1.5) * 0.03
            m.tube([(x + d * 0.6, y - 0.01, z), (x + d * 1.3, y - 0.035, z - 0.17), (x + d * 1.1, y - 0.03, z - 0.33 + abs(i - 1.5) * 0.03)], [0.016, 0.012, 0.002], "#46504d", "horn", 7, 4, bone="hand" + k)
        m.tube([(s * 0.13, 0.06, 1.78), (s * 0.17, 0.12, 1.4), (s * 0.14, 0.13, 0.95), (s * 0.18, 0.15, 0.62)], [0.02, 0.05, 0.045, 0.004], "#6a7672", "cloth", 8, 5, flat=0.12, bone="spine")


OMBELLE = [("body", None, (0, 0, 0.62)), ("bell", "body", (0, 0, 0.62))]
for _i in range(6):
    _a = _i / 6 * tau
    OMBELLE += [(f"a{_i}", "body", (sin(_a) * 0.17, -cos(_a) * 0.17, 0.56)), (f"b{_i}", f"a{_i}", (sin(_a) * 0.2, -cos(_a) * 0.2, 0.28))]


@make("ombelle", bones=OMBELLE, ground=False)
def ombelle(m):
    m.lathe([(0, 0.86), (0.1, 0.845), (0.22, 0.76), (0.29, 0.62), (0.3, 0.53), (0.27, 0.51), (0.25, 0.58), (0.16, 0.69), (0, 0.73)], tint="#c9a8ff", surface="crystal", seg=32, flute=0.025, bone="bell")
    m.ball(0.085, (0, 0, 0.66), "#f1e2ff", "glow", 14, (1, 1, 0.8), bone="body")
    for i, a, x, y in ring_of(16, 0.285):
        m.ball(0.012, (x, y, 0.525), "#c59bff", "glow", 7, bone="bell")
    for i in range(6):
        a = i / 6 * tau
        s, c = sin(a), -cos(a)
        m.tube([(s * 0.17, c * 0.17, 0.57), (s * 0.19, c * 0.19, 0.42), (s * 0.2, c * 0.2, 0.28)], [0.011, 0.009, 0.007], "#e3d3ff", "flesh", 6, bone=f"a{i}")
        m.tube([(s * 0.2, c * 0.2, 0.28), (s * 0.19, c * 0.19, 0.12), (s * 0.2, c * 0.2, -0.06 - 0.05 * (i % 2))], [0.007, 0.005, 0.001], "#e3d3ff", "flesh", 6, bone=f"b{i}")
        m.ball(0.01, (s * 0.2, c * 0.2, 0.28), "#c59bff", "glow", 7, bone=f"b{i}")
    for i in range(3):
        a = i / 3 * tau + 0.4
        m.tube([(cos(a) * 0.03, sin(a) * 0.03, 0.62), (cos(a) * 0.07, sin(a) * 0.07, 0.44), (cos(a) * 0.03, sin(a) * 0.03, 0.24)], [0.02, 0.04, 0.003], "#f1e2ff", "flesh", 8, 4, flat=0.3, bone="body")


@make("aveugle", bones=ARGENTULE, ground=False)
def aveugle(m):
    """A cave fish. Where the eyes were the skin is smooth."""
    o = m.blob([("limb", (0, -0.2, 0.01), (0, 0.24, 0), 0.046, 0.018), ("ball", (0, -0.12, 0.012), 0.074, (0.72, 1.8, 0.95)), ("ball", (0, -0.27, 0.0), 0.038, (1, 1.1, 0.8))], "#e9d9d6", "flesh", 0.011, 5, 1400)
    skin(m, o, {"tail": (0, 0.42, 0)})
    paint(m, lambda c: blend("#f1e6e2", "#d9b2b4", (c[:, 2] + 0.02) / 0.09))
    blade(m, [(0.22, 0.0), (0.44, 0.09), (0.4, 0.0), (0.44, -0.09)], 0.006, tint="#f0cfd2", surface="flesh", bone="tail")
    blade(m, [(-0.02, 0.07), (0.05, 0.13), (0.16, 0.09), (0.12, 0.04)], 0.006, tint="#f0cfd2", surface="flesh", bone="body")
    for s in (-1, 1):
        m.ball(0.02, (s * 0.032, -0.235, 0.018), "#e2c4c4", "flesh", 9, (0.5, 1, 1), bone="body")
        m.box((0.1, 0.06, 0.003), (s * 0.08, -0.1, -0.02), "#f0cfd2", "flesh", 0.001, (0, s * 24, s * 26), taper=0.4, bone="body")
        for i in range(3):
            m.tube([(s * 0.02, -0.3, -0.005 - i * 0.008), (s * (0.05 + i * 0.012), -0.34, -0.03 - i * 0.012), (s * (0.08 + i * 0.012), -0.33, -0.06 - i * 0.014)], [0.003, 0.0025, 0.0008], "#e2c4c4", "flesh", 4, bone="body")
        for i in range(5):
            m.ball(0.0055, (s * (0.049 - i * 0.004), -0.14 + i * 0.07, 0.012), LUX, "glow", 6, bone="body" if i < 3 else "mid")
