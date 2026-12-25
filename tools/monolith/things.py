"""Everything that fits in a bag. Tools are held at the origin, rise along z and strike towards -y."""
from kit import *  # noqa: F403


def shaft(m, a, b, r=0.017, tint=WOOD, wrap=0.0):
    m.tube([(0, 0, a), (0.002, 0.003, (a + b) / 2), (0, 0, b)], [r * 1.1, r, r * 0.95], tint, "wood", 9, 2)
    if wrap:
        for i in range(6):
            m.ring(r * 1.12, 0.006, (0, 0, wrap + i * 0.019), "#7d5b3a", "leather", 10, 5, (4, 3, 0))


def bind(m, z, r=0.03, n=4, y=0.0):
    for i in range(n):
        m.ring(r, 0.006, (0, y, z + (i - n / 2) * 0.013), ROPE, "cloth", 10, 5, (9 * (-1) ** i, 6, 0))


def blade(m, outline, thick, at=(0, 0, 0), tint="#aeb6b8", surface="steel", edge=0.35, bone=None):
    """A flat shape in the y-z plane, thinner towards its rim. `outline` is a list of (y, z)."""
    import bmesh
    from mathutils import Vector

    bm = bmesh.new()
    cy, cz = sum(p[0] for p in outline) / len(outline), sum(p[1] for p in outline) / len(outline)
    rows = []
    for s in (-1, 1):
        mid = bm.verts.new((s * thick / 2, cy, cz))
        ring = [bm.verts.new((s * thick / 2 * edge * 0.9, cy + (y - cy) * 0.72, cz + (z - cz) * 0.72)) if False else bm.verts.new((s * thick / 2 * 0.92, cy + (y - cy) * 0.66, cz + (z - cz) * 0.66)) for y, z in outline]
        rows.append((mid, ring))
    rim = [bm.verts.new((0, y, z)) for y, z in outline]
    n = len(outline)
    for (mid, ring) in rows:
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((mid, ring[i], ring[j]))
            bm.faces.new((ring[i], rim[i], rim[j], ring[j]))
    bmesh.ops.transform(bm, matrix=lib.Matrix.Translation(Vector(at)), verts=bm.verts)
    m.add(bm, tint, surface, angle=24, bone=bone)


def small(*names, **opt):
    return make(*names, ground=False, **opt)


# --- Raw matter -------------------------------------------------------------------------
@small("i-wood")
def wood(m):
    for i, (x, z) in enumerate(((-0.075, 0.05), (0.075, 0.05), (0, 0.15))):
        m.tube([(x, -0.24, z), (x + 0.005, 0, z), (x, 0.24, z)], 0.066, "#86684a", "bark", 11, 1)
        for s in (-1, 1):
            m.lathe([(0, 0), (0.058, 0)], (x, s * 0.242, z), PALE, "wood", 11, (90 * -s, 0, 0))
    for y in (-0.12, 0.12):
        m.tube([(-0.15, y, 0.02), (-0.13, y, 0.12), (0, y, 0.222), (0.13, y, 0.12), (0.15, y, 0.02)], 0.009, ROPE, "cloth", 6)


@small("i-stone")
def stone(m):
    from places import stone_blob
    stone_blob(m, 5, 0.17, 4, "#8d897d", 0.017, 420)


@small("i-fiber")
def fiber(m):
    r = rnd(3)
    for i in range(26):
        a, q = r.uniform(0, tau), r.uniform(0, 0.03)
        x, y = cos(a), sin(a)
        m.tube([(x * 0.09, y * 0.09, -0.02), (x * q * 0.6, y * q * 0.6, 0.12), (x * 0.1, y * 0.1, 0.34), (x * r.uniform(0.12, 0.2), y * r.uniform(0.12, 0.2), 0.42)], [0.006, 0.007, 0.006, 0.002], srgb("#a9ad68") * r.uniform(0.7, 1.2), "plant", 5, 2)
    bind(m, 0.12, 0.045, 5)


@small("i-resin")
def resin(m):
    m.blob([("ball", (0, 0, 0.08), 0.08, (1.2, 1, 1)), ("ball", (0.07, 0.02, 0.05), 0.05), ("ball", (-0.06, -0.03, 0.05), 0.045)], "#e08a24", "crystal", 0.014, 6, 500)
    m.box((0.2, 0.15, 0.02), (0, 0, -0.01), "#6b5441", "bark", 0.008)


@small("i-coal")
def coal(m):
    from places import stone_blob
    for i, (x, y, s) in enumerate(((0, 0, 0.12), (0.13, 0.04, 0.08), (-0.1, 0.08, 0.075))):
        stone_blob(m, 15 + i, s, 3, "#1d1c1e", s * 0.13, 220, surface="shell")
        for p in m.parts[-1:]:
            for v in p["o"].data.vertices:
                v.co.x += x
                v.co.y += y


@small("i-scrap")
def scrap(m):
    m.box((0.26, 0.18, 0.012), (0, 0, 0.02), RUST, "iron", 0.004, (8, -6, 12))
    m.box((0.2, 0.12, 0.012), (0.05, -0.03, 0.06), CREAM, "paint", 0.004, (-12, 14, -30))
    m.lathe([(0.03, 0), (0.075, 0), (0.075, 0.03), (0.03, 0.03), (0.03, 0)], (-0.06, 0.03, 0.05), STEEL, "iron", 8, (20, 0, 0))
    m.tube([(-0.13, -0.05, 0.03), (0, -0.09, 0.11), (0.14, -0.02, 0.04)], 0.012, "#8d5530", "iron", 7)


@small("i-ingot")
def ingot(m):
    for i, (x, z, a) in enumerate(((-0.055, 0, 0), (0.055, 0, 0), (0, 0.062, 90))):
        m.box((0.098, 0.25, 0.06), (x, 0, z), "#9ba4a6", "steel", 0.01, (0, 0, a if i == 2 else 0), taper=0.82)


@small("i-wire")
def wire(m):
    for i in range(9):
        a = i * 0.7
        m.ring(0.12 + (i % 3) * 0.012, 0.011, (0, 0, 0.02 + i * 0.012), ("#b5713a", "#c98545", ORANGE)[i % 3], "brass", 30, 6, (sin(a) * 5, cos(a) * 5, 0))
    m.tube([(0.12, 0, 0.1), (0.17, -0.06, 0.12), (0.2, -0.04, 0.05)], 0.011, "#c98545", "brass", 6)


@small("i-hide")
def hide(m):
    for i in range(3):
        m.cushion((0.3 - i * 0.02, 0.22, 0.045), (0, 0, i * 0.036), srgb("#9b6d45") * (0.85 + 0.12 * i), "leather", 0.3, (0, 0, i * 4 - 4), 0.02)
    m.tube([(-0.15, -0.02, 0.02), (0, -0.02, 0.135), (0.15, -0.02, 0.02)], 0.008, ROPE, "cloth", 6, flat=1)


@small("i-chitin")
def chitin(m):
    for i in range(3):
        m.lathe([(0, 0.05), (0.06, 0.042), (0.11, 0.02), (0.13, -0.01), (0.105, 0.005), (0, 0.032)], (i * 0.05 - 0.05, i * 0.03, 0.03 + i * 0.035), ("#36454a", "#46606a", "#5b7c82")[i], "shell", 18, (12 * i, 10, i * 30), (1, 1.4, 1.5))


@small("i-glow")
def antler(m):
    for s in (-1, 1):
        m.tube([(0, 0, 0), (s * 0.05, 0, 0.12), (s * 0.13, 0.02, 0.2), (s * 0.12, 0, 0.34)], [0.022, 0.018, 0.013, 0.004], "#cfc0a0", "horn", 8)
        m.tube([(s * 0.07, 0.01, 0.14), (s * 0.03, -0.05, 0.24), (s * 0.05, -0.06, 0.31)], [0.013, 0.009, 0.003], "#cfc0a0", "horn", 7)
        for p, q in (((s * 0.12, 0, 0.35), 0.026), ((s * 0.05, -0.06, 0.32), 0.021), ((s * 0.135, 0.02, 0.22), 0.016)):
            m.ball(q, p, CYAN, "glow", 10, (1, 1, 1.5))


@small("i-crystal")
def crystal(m):
    for i, (x, y, h, t) in enumerate(((0, 0, 0.3, 0), (0.06, 0.01, 0.2, 18), (-0.06, 0.02, 0.17, -20), (0.0, -0.05, 0.13, 8))):
        m.lathe([(0, 0), (0.032, 0.015), (0.036, h * 0.72), (0, h)], (x, y, 0), (CYAN, "#a6d8ff", "#8df5c8", CYAN)[i], "crystal", 6, (0, t, i * 20), wear=0, angle=20)


@small("i-heart")
def heart(m):
    m.blob([("ball", (0, 0, 0.13), 0.12, (1, 0.9, 1.1)), ("ball", (0.06, 0, 0.2), 0.07), ("ball", (-0.055, 0, 0.19), 0.065)], "#ff5a34", "ember", 0.016, 5, 700)
    for i in range(6):
        a = i / 6 * tau
        m.tube([(cos(a) * 0.05, sin(a) * 0.05, 0.0), (cos(a) * 0.15, sin(a) * 0.135, 0.1), (cos(a) * 0.12, sin(a) * 0.11, 0.23), (cos(a) * 0.03, sin(a) * 0.03, 0.29)], 0.014, "#4c4a48", "iron", 7)
    for s in (-1, 1):
        m.tube([(s * 0.05, 0, 0.27), (s * 0.08, 0, 0.35), (s * 0.13, 0.01, 0.38)], [0.03, 0.026, 0.022], RUST, "iron", 9)


@small("i-cell")
def cell(m):
    m.lathe([(0, 0), (0.07, 0), (0.08, 0.02), (0.08, 0.05), (0.06, 0.06), (0.06, 0.25), (0.08, 0.26), (0.08, 0.29), (0.07, 0.31), (0, 0.31)], tint=CREAM, surface="paint", seg=22)
    m.cyl(0.064, 0.17, (0, 0, 0.07), CYAN, "glow", 22)
    for i in range(4):
        a = i * pi / 2
        m.box((0.02, 0.02, 0.2), (cos(a) * 0.07, sin(a) * 0.07, 0.055), STEEL, "steel", 0.004)
    m.tube([(-0.045, 0, 0.3), (-0.035, 0, 0.36), (0.035, 0, 0.36), (0.045, 0, 0.3)], 0.01, ORANGE, "paint", 7)


@small("i-peat")
def peat(m):
    for i in range(3):
        m.box((0.24, 0.12, 0.07), (0, 0.0, i * 0.066), srgb("#3b2a1c") * (0.8 + i * 0.15), "stone", 0.022, (0, 0, i * 34))


@small("i-verdigris")
def verdigris(m):
    from places import stone_blob
    stone_blob(m, 25, 0.14, 4, "#4f9c88", 0.015, 400, surface="shell")
    r = rnd(2)
    for i in range(9):
        a = r.uniform(0, tau)
        m.ball(r.uniform(0.015, 0.04), (cos(a) * 0.07, sin(a) * 0.07, r.uniform(0.06, 0.13)), "#8fd0b8", "shell", 9)


@small("i-alloy")
def alloy(m):
    for i, (x, z, a) in enumerate(((-0.055, 0, 0), (0.055, 0, 0), (0, 0.062, 90))):
        m.box((0.098, 0.25, 0.06), (x, 0, z), "#6fc0ae", "steel", 0.01, (0, 0, a if i == 2 else 0), taper=0.82)


def bottle(m, liquid, h=0.2, r=0.05, cork=WOOD):
    m.lathe([(0, 0), (r, 0.005), (r, h * 0.62), (r * 0.42, h * 0.8), (r * 0.42, h)], tint=liquid, surface="glass", seg=18)
    m.lathe([(0, 0.004), (r * 0.86, 0.008), (r * 0.86, h * 0.5), (0, h * 0.5)], tint=liquid, surface="dim", seg=16)
    m.cyl(r * 0.4, h * 0.16, (0, 0, h * 0.94), cork, "wood", 10)


@small("i-bile")
def bile(m):
    bottle(m, "#a8b93a", 0.22, 0.06)
    bind(m, 0.18, 0.03, 3)


# --- Food -------------------------------------------------------------------------------
@small("i-berry")
def berry(m):
    r = rnd(1)
    for i in range(9):
        a, q = i * 2.4, 0.018 * math.sqrt(i) * 1.3
        m.ball(0.032 * r.uniform(0.85, 1.1), (cos(a) * q, sin(a) * q, 0.035 + 0.03 * (i < 4)), "#d64a28", "flesh", 12)
    for s in (-1, 1):
        m.box((0.1, 0.05, 0.004), (s * 0.05, 0.03, 0.075), "#5c7c34", "plant", 0, (10, s * 20, s * 30), taper=0.4)


@small("i-cap")
def cap(m):
    m.lathe([(0, 0), (0.035, 0.005), (0.028, 0.07), (0.03, 0.11), (0, 0.11)], tint="#e5d6b8", surface="flesh", seg=14)
    m.lathe([(0.028, 0.1), (0.1, 0.1), (0.108, 0.115), (0.085, 0.16), (0.045, 0.185), (0, 0.19)], tint="#a4512a", surface="flesh", seg=20)


@small("i-meat")
def meat(m):
    m.blob([("ball", (0, 0, 0.05), 0.09, (1.35, 1, 0.55)), ("ball", (0.07, 0.03, 0.045), 0.06, (1, 1, 0.7))], "#b3473c", "flesh", 0.014, 5, 500)
    m.blob([("ball", (-0.02, -0.03, 0.055), 0.07, (1.4, 0.8, 0.45))], "#e6b9a0", "flesh", 0.012, 4, 260)
    m.tube([(0.1, 0.04, 0.05), (0.2, 0.09, 0.06)], [0.017, 0.015], "#e9dfc6", "bone", 9, 1)
    m.ball(0.025, (0.21, 0.09, 0.06), "#e9dfc6", "bone", 10)


@small("i-steak")
def steak(m):
    m.blob([("ball", (0, 0, 0.05), 0.09, (1.35, 1, 0.5)), ("ball", (0.07, 0.03, 0.045), 0.06, (1, 1, 0.7))], "#6d3820", "flesh", 0.014, 5, 500)
    for i in range(4):
        m.tube([(-0.09 + i * 0.05, -0.07, 0.08), (-0.07 + i * 0.05, 0, 0.1), (-0.05 + i * 0.05, 0.07, 0.08)], 0.006, "#2a140c", "flesh", 5)
    m.tube([(0.1, 0.04, 0.05), (0.2, 0.09, 0.06)], [0.017, 0.015], "#e9dfc6", "bone", 9, 1)
    m.ball(0.025, (0.21, 0.09, 0.06), "#e9dfc6", "bone", 10)


def fish(m, body, belly):
    m.blob([("limb", (0, -0.13, 0.04), (0, 0.1, 0.04), 0.03, 0.022, 1), ("ball", (0, -0.05, 0.04), 0.05, (0.65, 1.7, 1)), ("ball", (0, -0.16, 0.036), 0.024)], body, "shell", 0.01, 4, 500)
    blade(m, [(0.09, 0.04), (0.2, 0.11), (0.17, 0.04), (0.2, -0.03)], 0.008, tint=belly, surface="shell")
    blade(m, [(-0.06, 0.085), (0.03, 0.12), (0.05, 0.07)], 0.006, tint=belly, surface="shell")
    for s in (-1, 1):
        m.ball(0.009, (s * 0.018, -0.155, 0.047), "#101010", "black", 8)


@small("i-fish")
def raw_fish(m):
    fish(m, "#b9c9cf", "#7fa6b8")


@small("i-grilled")
def grilled(m):
    fish(m, "#9b6a35", "#5d3a1e")
    m.tube([(0, -0.26, 0.04), (0, 0.26, 0.04)], 0.007, PALE, "wood", 6, 1)


@small("i-bulb")
def bulb(m):
    m.lathe([(0, -0.02), (0.02, 0), (0.075, 0.04), (0.085, 0.08), (0.05, 0.13), (0.015, 0.16), (0, 0.16)], tint="#d6dcea", surface="flesh", seg=20)
    for i in range(4):
        a = i * 1.6
        m.tube([(0, 0, 0.14), (cos(a) * 0.04, sin(a) * 0.04, 0.22), (cos(a) * 0.1, sin(a) * 0.1, 0.27)], [0.012, 0.016, 0.003], "#5f8f7a", "plant", 6, flat=0.35)


def bowl(m, soup, bits):
    m.lathe([(0, 0), (0.05, 0), (0.105, 0.05), (0.115, 0.085), (0.105, 0.087), (0.09, 0.05), (0, 0.02)], tint=WOOD, surface="wood", seg=24)
    m.lathe([(0, 0.068), (0.103, 0.07)], tint=soup, surface="varnish", seg=20)
    r = rnd(len(soup))
    for i in range(8):
        a, q = r.uniform(0, tau), r.uniform(0, 0.075)
        m.ball(r.uniform(0.012, 0.022), (cos(a) * q, sin(a) * q, 0.071), bits[i % len(bits)], "flesh", 8, (1, 1, 0.7))
    m.tube([(0.03, 0.03, 0.07), (0.12, 0.08, 0.14)], [0.012, 0.009], PALE, "wood", 7, 1)


@small("i-soup")
def soup(m):
    bowl(m, "#cfd6d8", ["#d6dcea", "#86a98c", "#e8e2c8"])


@small("i-stew")
def stew(m):
    bowl(m, "#8f4a22", ["#6d3820", "#d98a3c", "#a4512a", "#6f8a3c"])


@small("i-broth")
def broth(m):
    bowl(m, "#22201c", ["#4c7a56", "#8fd0b8", "#3b2a1c"])


@small("i-flask")
def flask(m):
    m.blob([("ball", (0, 0, 0.09), 0.09, (1, 0.62, 1.05)), ("ball", (0, 0, 0.17), 0.05, (1, 0.7, 1))], "#7d5a3b", "leather", 0.014, 4, 600, 0.004, 12)
    m.cyl(0.022, 0.06, (0, 0, 0.2), STEEL, "steel", 12)
    m.tube([(-0.05, 0, 0.17), (-0.12, 0.02, 0.24), (0, 0.03, 0.33), (0.12, 0.02, 0.24), (0.05, 0, 0.17)], 0.008, ORANGE, "cloth", 6)


@small("i-bandage")
def bandage(m):
    m.lathe([(0.02, 0), (0.06, 0), (0.062, 0.05), (0.06, 0.1), (0.02, 0.1), (0.02, 0)], (0, 0, 0.06), "#e2d8bf", "cloth", 24, (90, 0, 0))
    m.tube([(0, -0.05, 0.0), (0.08, -0.05, 0.002), (0.16, -0.05, 0.012)], 0.045, "#e2d8bf", "cloth", 6, flat=0.08) if False else m.box((0.15, 0.1, 0.006), (0.09, -0.05, 0.0), "#e2d8bf", "cloth", 0.001)
    m.box((0.05, 0.008, 0.016), (0, -0.103, 0.052), RED, "cloth", 0.001)
    m.box((0.016, 0.008, 0.05), (0, -0.103, 0.035), RED, "cloth", 0.001)


@small("i-tonic")
def tonic(m):
    bottle(m, "#5fd08a", 0.21, 0.045)
    m.box((0.05, 0.004, 0.05), (0, -0.045, 0.05), CREAM, "paper", 0)


@small("i-splint")
def splint(m):
    for x in (-0.035, 0.035):
        m.box((0.03, 0.02, 0.32), (x, 0, 0), WOOD, "wood", 0.006)
    for z in (0.07, 0.16, 0.25):
        for i in range(3):
            m.ring(0.05, 0.007, (0, 0, z + i * 0.012), "#e2d8bf", "cloth", 16, 5)


# --- Tools and weapons ------------------------------------------------------------------
@small("i-hammer")
def hammer(m):
    shaft(m, -0.14, 0.34, wrap=-0.08)
    m.box((0.06, 0.19, 0.075), (0, 0, 0.3), STEEL, "steel", 0.012)
    m.box((0.068, 0.045, 0.083), (0, -0.095, 0.296), ORANGE, "paint", 0.01)


@small("i-torch")
def torch(m):
    shaft(m, -0.16, 0.36, 0.02)
    m.blob([("ball", (0, 0, 0.42), 0.055, (1, 1, 1.35))], "#4a3527", "cloth", 0.012, 3, 400, 0.01, 20)
    bind(m, 0.36, 0.034, 4)
    m.ball(0.04, (0, 0, 0.47), "#ff7a26", "ember", 10)


@small("i-club")
def club(m):
    m.tube([(0, 0, -0.14), (0, 0, 0.1), (0.005, 0, 0.35), (0, 0, 0.62)], [0.02, 0.019, 0.036, 0.055], "#86684a", "bark", 11)
    m.ball(0.056, (0, 0, 0.62), "#86684a", "bark", 12)
    for i in range(7):
        a, z = i * 2.4, 0.42 + i * 0.028
        m.lathe([(0.016, 0), (0, 0.045)], (cos(a) * 0.043, sin(a) * 0.043, z), "#8b887c", "stone", 6, (0, 90, math.degrees(a)))
    bind(m, -0.05, 0.022, 6)


@small("i-axe")
def axe(m):
    shaft(m, -0.16, 0.56, 0.018, wrap=-0.1)
    blade(m, [(0.05, 0.44), (0.05, 0.53), (-0.06, 0.55), (-0.17, 0.6), (-0.19, 0.5), (-0.17, 0.39), (-0.06, 0.42)], 0.05, tint="#8b8d88", surface="stone")
    bind(m, 0.49, 0.036, 6)


@small("i-pick")
def pick(m):
    shaft(m, -0.18, 0.56, 0.019, wrap=-0.1)
    m.tube([(0, 0.17, 0.44), (0, 0.06, 0.505), (0, -0.08, 0.51), (0, -0.25, 0.41)], [0.018, 0.032, 0.032, 0.005], "#8b8d88", "stone", 8, flat=0.8)
    bind(m, 0.5, 0.038, 6)


@small("i-spear")
def spear(m):
    shaft(m, -0.7, 0.95, 0.017, wrap=-0.05)
    blade(m, [(0, 1.2), (-0.035, 1.08), (-0.032, 0.98), (-0.012, 0.92), (0.012, 0.92), (0.032, 0.98), (0.035, 1.08)], 0.028, tint="#8b8d88", surface="stone")
    bind(m, 0.93, 0.022, 6)


def bow_of(m, limb, tip, metal=False):
    pts = [(0, 0.17, -0.62), (0, 0.08, -0.5), (0, -0.03, -0.24), (0, -0.045, 0), (0, -0.03, 0.24), (0, 0.08, 0.5), (0, 0.17, 0.62)]
    m.tube(pts, [0.008, 0.014, 0.019, 0.02, 0.019, 0.014, 0.008], limb, "steel" if metal else "wood", 9, flat=0.62)
    for i in range(8):
        m.ring(0.021, 0.005, (0, -0.045, -0.06 + i * 0.016), tip, "leather", 10, 5)
    if metal:
        for s in (-1, 1):
            m.lathe([(0, 0), (0.045, 0), (0.05, 0.01), (0.045, 0.02), (0, 0.02)], (-0.01, 0.13, s * 0.56), BRASS, "brass", 18, (0, 90, 0))
            for i in range(5):
                m.ring(0.024, 0.005, (0, 0.0, s * (0.3 + i * 0.022)), STEEL, "steel", 12, 5, (s * 26, 0, 0))


@small("i-bow")
def bow(m):
    bow_of(m, "#8a6238", "#7d5b3a")


@small("i-recurve")
def recurve(m):
    bow_of(m, "#7f8a8c", ORANGE, True)


def arrow_of(m, tip, surface, fletch=CREAM, coal=False):
    m.tube([(0, 0, -0.36), (0, 0, 0.33)], 0.0065, PALE, "wood", 6, 1)
    if coal:
        m.ball(0.024, (0, 0, 0.34), "#ff7a26", "ember", 9, (1, 1, 1.5))
        bind(m, 0.3, 0.012, 4)
    m.lathe([(0.008, 0.3), (0.019, 0.33), (0, 0.41)], tint=tip, surface=surface, seg=4)
    for i in range(3):
        a = i / 3 * tau
        m.box((0.003, 0.03, 0.11), (sin(a) * 0.018, -cos(a) * 0.018, -0.34), fletch, "paper", 0, (0, 0, math.degrees(a)), taper=0.75)


@small("i-arrow")
def arrow(m):
    arrow_of(m, "#8b8d88", "stone")


@small("i-emberarrow")
def emberarrow(m):
    arrow_of(m, "#8b8d88", "stone", ORANGE, True)


@small("i-ironarrow")
def ironarrow(m):
    arrow_of(m, "#b4bcbe", "steel", TEAL)


@small("i-buckler")
def buckler(m):
    """Held by a strap; its face looks towards -y."""
    r = rnd(4)
    for i in range(6):
        x = -0.21 + i * 0.084
        h = 2 * math.sqrt(max(0.02, 0.27 ** 2 - x * x))
        m.box((0.08, 0.026, h), (x, 0, -h / 2), srgb(WOOD) * r.uniform(0.7, 1.15), "wood", 0.007)
    m.lathe([(0.255, -0.02), (0.28, -0.02), (0.285, 0.0), (0.28, 0.02), (0.255, 0.02), (0.255, -0.02)], (0, 0, 0), "#7d5b3a", "leather", 30, (90, 0, 0))
    m.lathe([(0.09, 0), (0.08, 0.03), (0.04, 0.055), (0, 0.06)], (0, -0.012, 0), "#8b8d88", "stone", 18, (90, 0, 0))


@small("i-targe")
def targe(m):
    m.box((0.5, 0.05, 0.74), (0, 0, -0.38), "#6d7679", "steel", 0.07)
    m.box((0.36, 0.06, 0.56), (0, -0.008, -0.29), ORANGE, "paint", 0.05)
    m.lathe([(0.12, 0), (0.1, 0.04), (0.05, 0.07), (0, 0.075)], (0, -0.03, 0), BRASS, "brass", 22, (90, 0, 0))
    for x in (-0.21, 0.21):
        for z in (-0.32, -0.1, 0.1, 0.3):
            m.ball(0.017, (x, -0.027, z), STEEL, "steel", 8)


def metal_shaft(m, a, b, r=0.017, grip=-0.1):
    m.tube([(0, 0, a), (0, 0, b)], r, "#5f676a", "steel", 10, 1)
    m.cyl(r * 1.35, 0.2, (0, 0, grip), "#6d4a2f", "leather", 12)
    m.ball(r * 1.6, (0, 0, a), ORANGE, "paint", 10)


@small("i-ironaxe")
def ironaxe(m):
    metal_shaft(m, -0.18, 0.62)
    blade(m, [(0.07, 0.49), (0.07, 0.6), (-0.05, 0.6), (-0.19, 0.68), (-0.22, 0.55), (-0.19, 0.4), (-0.05, 0.49)], 0.045)
    m.box((0.055, 0.09, 0.13), (0, 0.01, 0.48), ORANGE, "paint", 0.012)


@small("i-ironpick")
def ironpick(m):
    metal_shaft(m, -0.2, 0.6)
    m.tube([(0, 0.2, 0.45), (0, 0.07, 0.545), (0, -0.09, 0.55), (0, -0.3, 0.42)], [0.012, 0.03, 0.03, 0.003], "#aeb6b8", "steel", 6, flat=0.8)
    m.box((0.06, 0.09, 0.1), (0, 0, 0.5), ORANGE, "paint", 0.012)


@small("i-sword")
def sword(m):
    m.cyl(0.02, 0.2, (0, 0, -0.12), "#6d4a2f", "leather", 12)
    m.ball(0.03, (0, 0, -0.13), BRASS, "brass", 12)
    m.box((0.05, 0.2, 0.035), (0, 0, 0.08), BRASS, "brass", 0.012)
    blade(m, [(-0.036, 0.11), (0.03, 0.11), (0.026, 0.5), (0.02, 0.8), (-0.02, 0.93), (-0.042, 0.78), (-0.046, 0.4)], 0.022)
    m.box((0.026, 0.014, 0.56), (0, 0.0, 0.14), "#7c8587", "steel", 0.004)


@small("i-mace")
def mace(m):
    metal_shaft(m, -0.18, 0.5)
    m.lathe([(0.03, 0.42), (0.07, 0.47), (0.075, 0.6), (0.03, 0.66), (0, 0.67)], tint="#8d9698", surface="steel", seg=16)
    for i in range(6):
        a = i / 6 * tau
        m.box((0.026, 0.07, 0.19), (cos(a) * 0.09, sin(a) * 0.09, 0.445), "#8d9698", "steel", 0.01, (0, 0, math.degrees(a) + 90), taper=0.7)


@small("i-pike")
def pike(m):
    metal_shaft(m, -0.8, 1.0, 0.016)
    blade(m, [(0, 1.42), (-0.04, 1.22), (-0.045, 1.08), (-0.014, 1.0), (0.014, 1.0), (0.045, 1.08), (0.04, 1.22)], 0.026)
    for s in (-1, 1):
        m.tube([(0, 0, 0.98), (0, s * 0.07, 1.0), (0, s * 0.1, 1.07)], [0.012, 0.01, 0.003], ORANGE, "paint", 7)


@small("i-maul")
def maul(m):
    """The clapper of the Stag: it hung in its chest and rang."""
    m.tube([(0, 0, -0.45), (0, 0, 0.75)], 0.024, "#5f676a", "steel", 11, 1)
    for z in (-0.32, 0.12):
        m.cyl(0.031, 0.22, (0, 0, z), "#6d4a2f", "leather", 12)
    m.lathe([(0.05, 0.62), (0.13, 0.7), (0.17, 0.85), (0.14, 0.99), (0.06, 1.06), (0, 1.07)], tint=RUST, surface="iron", seg=26)
    m.ring(0.166, 0.016, (0, 0, 0.85), "#ff5a34", "glow", 28, 6)
    for s in (-1, 1):
        m.tube([(0, s * 0.12, 0.9), (0, s * 0.24, 0.98), (0, s * 0.25, 1.14)], [0.03, 0.024, 0.005], "#7d746a", "horn", 8)
        m.tube([(0, s * 0.13, 0.78), (0, s * 0.27, 0.76), (0, s * 0.33, 0.86)], [0.026, 0.02, 0.005], "#7d746a", "horn", 8)


@small("i-arcblade")
def arcblade(m):
    m.cyl(0.021, 0.22, (0, 0, -0.13), DARK, "rubber", 12)
    m.lathe([(0.03, 0.08), (0.06, 0.1), (0.055, 0.15), (0.03, 0.16), (0, 0.16)], tint=CREAM, surface="paint", seg=16)
    for s in (-1, 1):
        m.box((0.018, 0.02, 0.78), (0, s * 0.036, 0.13), "#aeb6b8", "steel", 0.004, taper=0.5)
    m.box((0.007, 0.055, 0.68), (0, 0, 0.16), "#8fd8ff", "glow", 0.002)
    for i in range(4):
        m.box((0.03, 0.095, 0.016), (0, 0, 0.24 + i * 0.16), BRASS, "brass", 0.004)


@small("i-alloypick")
def alloypick(m):
    metal_shaft(m, -0.2, 0.62)
    m.tube([(0, 0.24, 0.42), (0, 0.08, 0.56), (0, -0.1, 0.565), (0, -0.34, 0.4)], [0.012, 0.034, 0.034, 0.003], "#6fc0ae", "steel", 6, flat=0.75)
    m.box((0.066, 0.1, 0.11), (0, 0, 0.51), CREAM, "paint", 0.012)
    m.ball(0.018, (0.036, 0, 0.56), CYAN, "glow", 8)


# --- Clothes, as they lie in a bag ------------------------------------------------------
def torso(m, tint, surface, trims=None):
    m.blob([("limb", (0, 0, 0.06), (0, 0, 0.34), 0.13, 0.15, 0.6), ("limb", (-0.13, 0, 0.36), (0.13, 0, 0.36), 0.065, 0.065), ("limb", (-0.17, 0, 0.35), (-0.24, 0, 0.18), 0.055, 0.045), ("limb", (0.17, 0, 0.35), (0.24, 0, 0.18), 0.055, 0.045)], tint, surface, 0.018, 4, 1000, 0.006, 9)


@small("i-hidesuit")
def hidesuit(m):
    torso(m, "#8a5f3c", "leather")
    m.blob([("limb", (-0.12, 0.0, 0.42), (0.12, 0.0, 0.42), 0.05, 0.05)], "#d9c49c", "fur", 0.016, 3, 400, 0.012, 14)
    for z in (0.12, 0.2, 0.28):
        m.tube([(-0.04, -0.095, z), (0, -0.115, z + 0.01), (0.04, -0.095, z)], 0.006, ROPE, "cloth", 5)


@small("i-hood")
def hood(m):
    m.blob([("ball", (0, 0.02, 0.16), 0.13, (1, 1, 1.15)), ("limb", (-0.11, 0, 0.04), (0.11, 0, 0.04), 0.06, 0.06)], "#8a5f3c", "leather", 0.016, 4, 700, 0.005, 9)
    m.ball(0.092, (0, -0.06, 0.15), "#15110e", "black", 14, (1, 0.6, 1.15))
    m.ring(0.098, 0.018, (0, -0.095, 0.15), "#d9c49c", "fur", 22, 7, (90, 0, 0))


@small("i-ironsuit")
def ironsuit(m):
    torso(m, "#4d4238", "leather")
    m.lathe([(0.13, 0.06), (0.15, 0.2), (0.175, 0.34), (0.1, 0.43), (0.09, 0.42), (0.16, 0.33)], tint="#8d9698", surface="steel", seg=22, scale=(1, 0.68, 1))
    m.box((0.05, 0.02, 0.24), (0, -0.115, 0.1), ORANGE, "paint", 0.006)
    for s in (-1, 1):
        m.lathe([(0, 0.06), (0.05, 0.05), (0.08, 0.0), (0.07, 0.0), (0, 0.045)], (s * 0.17, 0, 0.37), "#8d9698", "steel", 16)


@small("i-helm")
def helm(m):
    m.lathe([(0.115, 0.02), (0.13, 0.1), (0.125, 0.19), (0.08, 0.26), (0, 0.285)], tint="#8d9698", surface="steel", seg=24, scale=(1, 1.1, 1))
    m.box((0.035, 0.29, 0.05), (0, 0, 0.255), ORANGE, "paint", 0.012)
    m.box((0.22, 0.05, 0.035), (0, -0.125, 0.13), "#0d1110", "black", 0.01)
    m.box((0.03, 0.05, 0.13), (0, -0.142, 0.02), "#7c8587", "steel", 0.01)


@small("i-mask")
def mask(m):
    m.blob([("ball", (0, 0.02, 0.14), 0.11, (1, 0.9, 1.2)), ("ball", (0, -0.06, 0.08), 0.06)], "#3f4a44", "rubber", 0.014, 4, 700)
    for s in (-1, 1):
        m.lathe([(0, 0.012), (0.036, 0.012), (0.044, 0.0), (0.03, -0.01)], (s * 0.045, -0.085, 0.165), "#d8b05a", "glass", 18, (90, 0, s * 14))
        m.cyl(0.036, 0.05, (s * 0.062, -0.08, 0.05), CREAM, "paint", 16, rot=(75, 0, s * 40))


@small("i-sealsuit")
def sealsuit(m):
    torso(m, "#d8cfb4", "rubber")
    m.ring(0.085, 0.022, (0, 0, 0.42), ORANGE, "rubber", 24, 7)
    m.box((0.026, 0.02, 0.26), (0, -0.1, 0.1), DARK, "rubber", 0.004)
    for s in (-1, 1):
        m.tube([(s * 0.05, -0.09, 0.3), (s * 0.1, -0.13, 0.2), (s * 0.12, -0.05, 0.08)], 0.016, DARK, "rubber", 8)
    m.box((0.1, 0.04, 0.07), (0.05, -0.1, 0.27), TEAL, "paint", 0.01)


@small("i-glider")
def glider(m):
    m.blob([("limb", (-0.1, 0, 0.12), (0.1, 0, 0.12), 0.07, 0.07), ("limb", (-0.1, 0, 0.26), (0.1, 0, 0.26), 0.05, 0.05)], ORANGE, "cloth", 0.016, 4, 700, 0.008, 10)
    for x in (-0.1, 0.1):
        m.box((0.022, 0.17, 0.27), (x, 0, 0.04), "#6d4a2f", "leather", 0.01)
    for s in (-1, 1):
        m.tube([(s * 0.05, 0.02, 0.28), (s * 0.18, 0.02, 0.36), (s * 0.26, 0.0, 0.3)], 0.011, STEEL, "steel", 7)


# --- The open wing: worn on the back, spread by the game ---------------------------------
@small("wing")
def wing(m):
    """Spread cloth over a frame: 3.6 metres across, front towards -y, hangs from its origin."""
    import bmesh
    bm = bmesh.new()
    n, k = 14, 6
    grid = []
    for i in range(n + 1):
        u = i / n * 2 - 1
        row = []
        for j in range(k + 1):
            v = j / k
            lead = -0.55 + abs(u) * 0.55
            trail = 0.62 - 0.12 * cos(u * pi * 3) - abs(u) * 0.1
            y = lead + (trail - lead) * v
            z = 0.32 - abs(u) ** 1.6 * 0.34 + sin(v * pi) * 0.13 * (1 - abs(u) * 0.6) - 0.03 * abs(sin(u * pi * 2)) * (1 - v)
            row.append(bm.verts.new((u * 1.8, y, z)))
        grid.append(row)
    for a, b in zip(grid, grid[1:]):
        for j in range(k):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.012)
    o = m.add(bm, ORANGE, "cloth", soft=True)
    import numpy as np
    co = np.array([v.co for v in o.data.vertices])
    paint = np.repeat(srgb(ORANGE)[None], len(co), 0)
    band = (np.abs(np.abs(co[:, 0]) - 0.95) < 0.2) | (np.abs(co[:, 0]) < 0.12)
    paint[band] = srgb(CREAM)
    m.parts[-1]["paint"] = paint
    for s in (-1, 1):
        m.tube([(0, -0.5, 0.3), (s * 0.7, -0.3, 0.28), (s * 1.4, -0.08, 0.14), (s * 1.8, 0.02, -0.01)], [0.02, 0.018, 0.015, 0.01], STEEL, "steel", 8)
        m.tube([(0, -0.45, 0.31), (s * 0.5, 0.1, 0.36), (s * 0.95, 0.55, 0.2)], 0.01, STEEL, "steel", 6)
        m.tube([(s * 0.42, -0.36, 0.28), (s * 0.3, -0.25, -0.1), (s * 0.27, -0.18, -0.34)], 0.007, DARK, "rubber", 5)


# --- Worn over the explorer: each follows one bone, whose name ends the model's name -----
@small("w-hide-chest")
def w_hide(m):
    """Fur collar and shoulder skins, around the chest bone (origin at the joint)."""
    m.blob([("limb", (-0.12, 0.02, 0.2), (0.12, 0.02, 0.2), 0.075, 0.075), ("ball", (0, 0.07, 0.2), 0.1, (1.5, 0.8, 0.8)), ("ball", (0, -0.09, 0.15), 0.06, (1.6, 0.7, 0.8))], "#d2bb91", "fur", 0.018, 3, 900, 0.018, 12)
    for s in (-1, 1):
        m.blob([("ball", (s * 0.19, 0.01, 0.13), 0.098, (1, 1.05, 0.82))], "#8a5f3c", "leather", 0.018, 3, 420, 0.008, 10)


@small("w-iron-chest")
def w_iron(m):
    m.lathe([(0.155, -0.12), (0.17, -0.02), (0.2, 0.1), (0.175, 0.2), (0.1, 0.25), (0.09, 0.24), (0.16, 0.19), (0.185, 0.1), (0.155, -0.1)], tint="#8d9698", surface="steel", seg=26, scale=(1, 0.76, 1))
    m.box((0.055, 0.025, 0.26), (0, -0.15, -0.08), ORANGE, "paint", 0.008)
    for s in (-1, 1):
        for i in range(3):
            m.lathe([(0, 0.07), (0.055, 0.058), (0.09, 0.015), (0.082, 0.01), (0, 0.055)], (s * (0.185 + i * 0.022), 0, 0.14 - i * 0.045), "#8d9698", "steel", 18, (0, s * (12 + i * 12), 0))
        m.ball(0.013, (s * 0.12, -0.14, 0.14), BRASS, "brass", 8)


@small("w-seal-chest")
def w_seal(m):
    m.ring(0.105, 0.03, (0, 0.005, 0.235), ORANGE, "rubber", 26, 8)
    m.lathe([(0.16, -0.1), (0.185, 0.02), (0.195, 0.12), (0.13, 0.215), (0.12, 0.2)], tint=CREAM, surface="paint", seg=26, scale=(1, 0.76, 1))
    m.box((0.18, 0.06, 0.12), (0, -0.155, 0.02), "#6fc0ae", "steel", 0.02)
    m.box((0.1, 0.012, 0.05), (0, -0.19, 0.06), CYAN, "dim", 0.004)
    for s in (-1, 1):
        m.tube([(s * 0.07, -0.17, 0.05), (s * 0.17, -0.18, 0.0), (s * 0.19, 0.0, -0.04), (s * 0.12, 0.17, 0.02)], 0.02, DARK, "rubber", 9)
        m.lathe([(0, 0.06), (0.06, 0.045), (0.085, 0.0), (0, 0.04)], (s * 0.19, 0, 0.13), "#6fc0ae", "steel", 18, (0, s * 14, 0))


@small("w-hood-head")
def w_hood(m):
    from mathutils import Vector

    def open_face(p, n):
        # Pushes the front in, so that the face stays free.
        d = math.hypot(p.x / 0.105, (p.z - 0.105) / 0.125)
        return Vector((p.x, max(p.y, -0.045 + 0.02 * d), p.z)) if d < 1.15 and p.y < 0 else p
    m.blob([("ball", (0, 0.03, 0.13), 0.158, (0.98, 1.02, 1.1)), ("limb", (-0.09, 0.03, -0.02), (0.09, 0.03, -0.02), 0.085, 0.085)], "#8a5f3c", "leather", 0.014, 4, 1100, 0.006, 9, sculpt=open_face)
    m.ring(0.122, 0.024, (0, -0.045, 0.115), "#d2bb91", "fur", 28, 8, (90, 0, 0))


@small("w-helm-head")
def w_helm(m):
    m.lathe([(0.132, 0.07), (0.147, 0.12), (0.142, 0.2), (0.1, 0.275), (0, 0.305)], (0, 0.012, 0), "#8d9698", "steel", 26, scale=(1, 1.1, 1))
    m.box((0.036, 0.33, 0.055), (0, 0.012, 0.272), ORANGE, "paint", 0.014)
    m.box((0.27, 0.035, 0.03), (0, -0.14, 0.138), "#7c8587", "steel", 0.01)
    m.box((0.026, 0.03, 0.1), (0, -0.152, 0.045), "#7c8587", "steel", 0.008)
    for s in (-1, 1):
        m.box((0.02, 0.13, 0.15), (s * 0.135, 0.0, -0.02), "#8d9698", "steel", 0.01, (0, s * -6, 0))


@small("w-mask-head")
def w_mask(m):
    m.blob([("ball", (0, -0.045, 0.06), 0.1, (0.95, 0.85, 0.85)), ("ball", (0, -0.12, 0.035), 0.05)], "#3f4a44", "rubber", 0.012, 4, 600)
    for s in (-1, 1):
        m.lathe([(0, 0.014), (0.04, 0.014), (0.049, 0.0), (0.034, -0.012)], (s * 0.052, -0.125, 0.115), "#d8b05a", "glass", 20, (90, 0, s * 16))
        m.cyl(0.036, 0.055, (s * 0.07, -0.11, 0.015), CREAM, "paint", 16, rot=(80, 0, s * 42))
        m.tube([(s * 0.09, -0.06, 0.1), (s * 0.135, 0.02, 0.13), (s * 0.06, 0.135, 0.14)], 0.012, DARK, "rubber", 6)


# --- What the two lower halls give -----------------------------------------------------------
HOT = "#ff7a2c"


@small("i-slag")
def i_slag(m):
    from places import stone_blob
    stone_blob(m, 81, 0.17, 4, "#3a3330", 0.017, 420)
    for i in range(3):
        a = i * 2.1
        m.tube([(cos(a) * 0.05, sin(a) * 0.05, 0.15), (cos(a) * 0.12, sin(a) * 0.11, 0.1), (cos(a) * 0.15, sin(a) * 0.13, 0.03)], [0.006, 0.011, 0.005], HOT, "ember", 5)


@small("i-steel")
def i_steel(m):
    for i, (x, z, a) in enumerate(((-0.055, 0, 0), (0.055, 0, 0), (0, 0.062, 90))):
        m.box((0.098, 0.27, 0.06), (x, 0, z), "#c3cbd0", "steel", 0.008, (0, 0, a if i == 2 else 0), taper=0.84)
    m.box((0.1, 0.03, 0.002), (0, -0.05, 0.122), ORANGE, "paint", 0)


@small("i-cinder")
def i_cinder(m):
    for i, (x, y, h, a) in enumerate(((0, 0, 0.26, 0), (0.07, 0.03, 0.17, 18), (-0.07, 0.02, 0.19, -16), (0.02, -0.07, 0.14, 6))):
        m.lathe([(0.026, 0), (0.044, h * 0.3), (0.036, h * 0.75), (0, h)], (x, y, 0.02), "#ff9a48" if i % 2 else HOT, "ember", 6, (y * -200, a, 0))
    m.blob([("ball", (0, 0, 0.02), 0.09, (1.2, 1.1, 0.5))], "#2f2825", "stone", 0.014, 2, 260, 0.008, 14)


@small("i-scale")
def i_scale(m):
    for i, (x, z, a) in enumerate(((0, 0, 0), (0.05, 0.03, 24), (-0.055, 0.045, -30))):
        m.tube([(x, -0.13, z + 0.02), (x, -0.02, z + 0.05), (x * 1.2, 0.11, z + 0.025)], [0.03, 0.105, 0.05], ("#3a2620", "#5a3324", "#2b2220")[i], "shell", 12, 4, flat=0.16)
    m.tube([(0, -0.1, 0.045), (0, 0.0, 0.085), (0, 0.1, 0.05)], 0.006, HOT, "ember", 5)


@small("i-gear")
def i_gear(m):
    for (x, y, z, q, n, t) in ((0, 0, 0.02, 0.13, 12, BRASS), (0.12, 0.1, 0.05, 0.075, 9, STEEL)):
        m.lathe([(q * 0.28, 0), (q * 0.82, 0), (q * 0.82, 0.035), (q * 0.28, 0.035), (q * 0.28, 0)], (x, y, z), t, "brass" if t == BRASS else "steel", 28)
        for i in range(n):
            a = i / n * tau
            m.box((q * 0.26, q * 0.24, 0.035), (x + cos(a) * q * 0.9, y + sin(a) * q * 0.9, z), t, "brass" if t == BRASS else "steel", 0.004, (0, 0, math.degrees(a)), taper=0.92)


@small("i-silk")
def i_silk(m):
    m.lathe([(0.02, -0.13), (0.065, -0.125), (0.065, -0.105), (0.03, -0.1), (0.03, 0.1), (0.065, 0.105), (0.065, 0.125), (0.02, 0.13)], (0, 0, 0.09), "#6d5a45", "wood", 20, (0, 90, 0))
    m.lathe([(0.03, -0.1), (0.075, -0.07), (0.085, 0.0), (0.075, 0.07), (0.03, 0.1)], (0, 0, 0.09), "#eef2fa", "varnish", 26, (0, 90, 0), flute=0.02)
    m.tube([(0.03, -0.08, 0.09), (0.05, -0.15, 0.03), (0.13, -0.17, 0.012), (0.2, -0.1, 0.01)], 0.004, "#eef2fa", "varnish", 5, 5)


@small("i-spore")
def i_spore(m):
    m.lathe([(0, 0), (0.07, 0.01), (0.12, 0.08), (0.11, 0.16), (0.05, 0.21), (0.035, 0.24), (0.05, 0.25), (0.02, 0.25)], tint="#b9a07a", surface="flesh", seg=22, flute=0.05)
    for i in range(11):
        a = i * 2.4
        m.ball(0.011, (cos(a) * 0.06 * (1 + i * 0.05), sin(a) * 0.06 * (1 + i * 0.05), 0.27 + 0.02 * (i % 4)), "#d8e07a", "glow", 6)


@small("i-pearl")
def i_pearl(m):
    m.ball(0.085, (0, 0, 0.09), "#f1ece6", "varnish", 26)
    m.lathe([(0.02, 0.02), (0.1, 0.03), (0.15, 0.075), (0.14, 0.08), (0.09, 0.045), (0, 0.035)], tint="#23232c", surface="varnish", seg=20, flute=0.04)
    m.ball(0.03, (0.13, -0.09, 0.035), "#f1ece6", "varnish", 16)


@small("i-gullet")
def i_gullet(m):
    m.blob([("ball", (0, 0, 0.13), 0.1, (1, 0.9, 1.1)), ("limb", (0, 0, 0.2), (0.03, 0, 0.3), 0.045, 0.035)], "#c6e04a", "glow", 0.014, 5, 700, 0.008, 12)
    for i in range(5):
        a = i / 5 * tau
        m.tube([(cos(a) * 0.03, sin(a) * 0.03, 0.02), (cos(a) * 0.11, sin(a) * 0.1, 0.11), (cos(a) * 0.05, sin(a) * 0.05, 0.24)], [0.012, 0.015, 0.008], "#7c2f42", "flesh", 6, 4)
    m.ring(0.045, 0.016, (0.035, 0, 0.3), "#a8485a", "flesh", 18, 7, (0, 12, 0))


@small("i-pulse")
def i_pulse(m):
    m.blob([("ball", (0, 0, 0.15), 0.1, (1, 0.9, 1.1)), ("ball", (0.04, 0, 0.21), 0.05), ("ball", (-0.04, 0, 0.21), 0.055)], "#ff8a35", "ember", 0.014, 5, 700, 0.006, 12)
    for i in range(6):
        a = i / 6 * tau
        m.tube([(cos(a) * 0.03, sin(a) * 0.03, 0.02), (cos(a) * 0.125, sin(a) * 0.12, 0.13), (cos(a) * 0.1, sin(a) * 0.1, 0.22), (0, 0, 0.29)], 0.011, "#2a2523", "iron", 7, 4)
    m.cyl(0.05, 0.05, (0, 0, 0.27), BRASS, "brass", 14)


@small("i-crown")
def i_crown(m):
    m.ring(0.12, 0.014, (0, 0, 0.05), "#d9d6cc", "bone", 34, 8)
    for i in range(9):
        a = i / 9 * tau
        if i == 6:
            continue
        h = 0.12 + 0.07 * (1 + sin(i * 2.4)) * 0.5
        c, s = cos(a), sin(a)
        m.tube([(c * 0.12, s * 0.12, 0.05), (c * 0.135, s * 0.135, 0.05 + h * 0.6), (c * 0.15, s * 0.15, 0.05 + h)], [0.012, 0.008, 0.007], "#d9d6cc", "flesh", 7)
        q = 0.026 + 0.012 * (i % 3)
        m.lathe([(0, q * 0.8), (q * 0.7, q * 0.55), (q, 0), (0, q * 0.1)], (c * 0.15, s * 0.15, 0.05 + h), "#8f7f86", "flesh", 14)
        m.lathe([(q * 0.8, -0.002), (0.004, q * 0.08)], (c * 0.15, s * 0.15, 0.05 + h), "#8ff2ff", "glow", 14)


@small("i-pepper")
def i_pepper(m):
    for i, (x, y, a) in enumerate(((0, 0, 0), (0.05, 0.02, 40), (-0.05, 0.01, -35))):
        t = math.radians(a)
        m.tube([(x + sin(t) * -0.1, y - cos(t) * -0.1, 0.04 + 0.015 * i), (x, y, 0.05 + 0.015 * i), (x + sin(t) * 0.1, y - cos(t) * 0.1, 0.035 + 0.015 * i), (x + sin(t) * 0.16, y - cos(t) * 0.16, 0.05 + 0.015 * i)], [0.018, 0.032, 0.022, 0.003], "#ff6a26", "varnish", 10, 4)
        m.tube([(x - sin(t) * 0.1, y + cos(t) * 0.1, 0.04 + 0.015 * i), (x - sin(t) * 0.14, y + cos(t) * 0.14, 0.07 + 0.015 * i)], [0.012, 0.006], "#4c6330", "plant", 6, 2)


@small("i-bloom")
def i_bloom(m):
    for i, (x, y, h, q) in enumerate(((0, 0, 0.17, 0.075), (0.08, 0.02, 0.11, 0.05), (-0.07, -0.01, 0.1, 0.055))):
        m.tube([(x * 0.6, y, 0), (x, y, h)], [0.022, 0.016], "#e8d3b8", "flesh", 9, 2)
        m.lathe([(0, q * 0.85), (q * 0.65, q * 0.62), (q, 0.0), (q * 0.9, -0.008), (0.01, q * 0.15)], (x, y, h), "#c9884e", "flesh", 20)
        m.lathe([(q * 0.85, -0.004), (0.012, q * 0.12)], (x, y, h), "#ffc27a", "glow", 20)


@small("i-roast")
def i_roast(m):
    m.blob([("ball", (0, 0, 0.09), 0.1, (1.25, 0.95, 0.8)), ("limb", (0.08, 0, 0.09), (0.17, 0, 0.12), 0.05, 0.028)], "#8a4a24", "varnish", 0.014, 4, 700, 0.006, 14)
    m.tube([(0.15, 0, 0.115), (0.25, 0, 0.15)], [0.014, 0.018], "#efe3c4", "bone", 9, 1)
    for i in range(4):
        m.tube([(-0.09 + i * 0.045, -0.07, 0.115), (-0.08 + i * 0.045, 0, 0.17), (-0.07 + i * 0.045, 0.07, 0.12)], 0.007, "#ff6a26" if i % 2 else "#4c2414", "varnish", 5)
    m.lathe([(0, 0.0), (0.19, 0.0), (0.21, 0.02), (0.19, 0.015), (0, 0.012)], tint=WOOD, surface="wood", seg=26)


@small("i-velvet")
def i_velvet(m):
    bowl(m, "#3a2f4a", ["#ffc27a", "#e8d3b8", "#8ff2ff", "#6a5a86"])


@small("i-blacksword")
def i_blacksword(m):
    m.cyl(0.02, 0.24, (0, 0, -0.14), "#2a2320", "leather", 12)
    m.lathe([(0, -0.03), (0.028, -0.01), (0.022, 0.02), (0, 0.02)], (0, 0, -0.15), HOT, "ember", 10)
    m.box((0.055, 0.26, 0.035), (0, 0, 0.09), "#2a2523", "iron", 0.01, taper=0.9)
    blade(m, [(-0.05, 0.12), (0.042, 0.12), (0.05, 0.45), (0.03, 0.86), (-0.03, 1.08), (-0.062, 0.86), (-0.055, 0.45)], 0.026, tint="#63636f", surface="steel")
    m.box((0.028, 0.012, 0.66), (0, -0.004, 0.15), HOT, "ember", 0.003)


@small("i-blackpike")
def i_blackpike(m):
    metal_shaft(m, -0.8, 1.05, 0.017)
    blade(m, [(0, 1.62), (-0.055, 1.3), (-0.05, 1.1), (-0.016, 1.03), (0.016, 1.03), (0.05, 1.1), (0.055, 1.3)], 0.028, tint="#63636f", surface="steel")
    m.box((0.03, 0.01, 0.34), (0, 0, 1.12), HOT, "ember", 0.003)
    for s in (-1, 1):
        m.tube([(0, 0, 1.0), (0, s * 0.1, 1.05), (0, s * 0.13, 1.2)], [0.014, 0.012, 0.003], "#63636f", "steel", 7)


@small("i-stinger")
def i_stinger(m):
    m.tube([(0, 0, -0.14), (0, 0, 0.1)], [0.017, 0.02], "#4a4557", "shell", 10, 1)
    for i in range(5):
        m.ring(0.021, 0.006, (0, 0, -0.1 + i * 0.03), "#dfe6f2", "varnish", 12, 5)
    m.tube([(0, 0.0, 0.08), (0, 0.03, 0.26), (0, 0.0, 0.46), (0, -0.07, 0.62)], [0.032, 0.03, 0.02, 0.002], "#23232c", "varnish", 10, 5, flat=0.6)
    m.tube([(0, 0.0, 0.1), (0, 0.045, 0.26), (0, 0.012, 0.46)], [0.006, 0.008, 0.003], "#c59bff", "glow", 5, 5)
    for s in (-1, 1):
        m.tube([(0, 0, 0.09), (s * 0.07, 0.0, 0.1), (s * 0.09, -0.02, 0.17)], [0.014, 0.011, 0.002], "#23232c", "varnish", 7)


@small("i-cleaver")
def i_cleaver(m):
    metal_shaft(m, -0.55, 0.62, 0.02)
    blade(m, [(0.05, 0.4), (0.06, 0.95), (-0.1, 1.12), (-0.34, 1.02), (-0.4, 0.78), (-0.3, 0.5), (-0.1, 0.42)], 0.036, tint="#c3cbd0", surface="steel")
    m.box((0.05, 0.09, 0.5), (0, 0.02, 0.42), "#2a2523", "iron", 0.012)
    m.tube([(0, 0.02, 0.92), (0, 0.12, 0.98), (0, 0.18, 0.92)], [0.02, 0.015, 0.003], ORANGE, "paint", 7)


@small("i-nailer")
def i_nailer(m):
    """Held like a bow: the stock rises along z, it shoots towards -y."""
    m.box((0.05, 0.07, 0.2), (0, 0, -0.1), LEATHER, "leather", 0.02)
    m.box((0.075, 0.4, 0.09), (0, -0.1, 0.09), CREAM, "paint", 0.02)
    m.box((0.08, 0.14, 0.095), (0, 0.02, 0.0875), ORANGE, "paint", 0.012)
    m.cyl(0.022, 0.3, (0, -0.28, 0.135), STEEL, "steel", 14, rot=(90, 0, 0))
    m.ring(0.03, 0.009, (0, -0.56, 0.135), BRASS, "brass", 16, 6, (90, 0, 0))
    m.cyl(0.045, 0.2, (0, 0.14, 0.18), TEAL, "paint", 16, 0.012, rot=(90, 0, 0))
    m.cyl(0.07, 0.05, (-0.025, -0.16, 0.05), "#2a2523", "iron", 20, 0.01, rot=(0, 90, 0))


@small("i-nail")
def i_nail(m):
    for i, (x, y, a) in enumerate(((0, 0, 0), (0.05, 0.02, 14), (-0.05, 0.01, -12), (0.02, 0.05, 40), (-0.02, -0.04, -34))):
        m.tube([(x + sin(math.radians(a)) * -0.12, y + cos(math.radians(a)) * 0.12, 0.012 + i * 0.01), (x + sin(math.radians(a)) * 0.12, y - cos(math.radians(a)) * 0.12, 0.012 + i * 0.01)], [0.009, 0.002], "#aeb6b8", "steel", 6, 1)
        m.ball(0.016, (x - sin(math.radians(a)) * 0.12, y + cos(math.radians(a)) * 0.12, 0.012 + i * 0.01), "#aeb6b8", "steel", 8, (1, 0.4, 1))


@small("i-tether")
def i_tether(m):
    for i in range(7):
        m.ring(0.1 + 0.008 * (i % 3), 0.011, (0, 0, 0.02 + i * 0.014), ROPE, "cloth", 26, 6, (sin(i) * 6, cos(i) * 6, 0))
    m.ring(0.05, 0.012, (0.14, -0.08, 0.03), BRASS, "brass", 22, 7)
    m.box((0.05, 0.07, 0.012), (0.09, -0.14, 0.02), ORANGE, "leather", 0.004, (0, 0, 30))


@small("i-raftkit")
def i_raftkit(m):
    for i in range(4):
        m.tube([((i - 1.5) * 0.09, -0.22, 0.05), ((i - 1.5) * 0.09, 0.22, 0.05)], 0.045, "#8a6a48", "bark", 9, 1)
    m.cyl(0.07, 0.24, (0, 0.12, 0.15), ORANGE, "paint", 18, 0.01, rot=(90, 0, 0))
    for y in (-0.13, 0.13):
        m.tube([(-0.19, y, 0.03), (-0.17, y, 0.1), (0, y, 0.23 if abs(y) < 0.2 else 0.12), (0.17, y, 0.1), (0.19, y, 0.03)], 0.01, ROPE, "cloth", 6, 4)
    m.tube([(0.24, -0.26, 0.04), (0.24, 0.12, 0.06)], 0.014, WOOD, "wood", 7, 1)
    m.box((0.1, 0.16, 0.015), (0.24, 0.2, 0.055), WOOD, "wood", 0.006)


@small("i-cartkit")
def i_cartkit(m):
    m.box((0.36, 0.3, 0.05), (0, 0, 0.0), WOOD, "wood", 0.01)
    m.box((0.34, 0.28, 0.05), (0.01, 0, 0.05), DARKWOOD, "wood", 0.01, (0, 0, 4))
    m.ring(0.13, 0.024, (0.0, 0, 0.13), DARK, "rubber", 28, 8)
    m.ring(0.1, 0.008, (0.0, 0, 0.135), ORANGE, "paint", 24, 5)
    for i in range(6):
        a = i / 6 * tau
        m.tube([(0, 0, 0.13), (cos(a) * 0.1, sin(a) * 0.1, 0.13)], 0.007, ORANGE, "paint", 5, 1)
    m.cyl(0.022, 0.04, (0, 0, 0.115), "#5a6064", "iron", 12)


@small("i-buggykit")
def i_buggykit(m):
    m.box((0.4, 0.28, 0.2), (0, 0.02, 0.0), ORANGE, "paint", 0.03)
    m.box((0.41, 0.06, 0.21), (0, 0.02, -0.003), DARK, "iron", 0.008)
    m.ring(0.1, 0.045, (0.0, -0.17, 0.12), "#1d1e20", "rubber", 26, 10, (90, 0, 0))
    m.lathe([(0, 0.02), (0.05, 0.02), (0.065, 0), (0, 0)], (0, -0.17, 0.12), CREAM, "paint", 18, (90, 0, 0))
    m.ring(0.07, 0.01, (0.05, 0.05, 0.25), DARK, "rubber", 22, 6, (24, 0, 0))
    m.tube([(0.05, 0.05, 0.2), (0.05, 0.03, 0.25)], 0.01, STEEL, "steel", 6, 1)


@small("i-ashsuit")
def ashsuit(m):
    torso(m, "#7a7168", "leather")
    m.box((0.24, 0.05, 0.26), (0, -0.09, 0.08), "#a99b86", "leather", 0.02)
    m.ring(0.085, 0.022, (0, 0, 0.42), ORANGE, "cloth", 24, 7)
    for i in range(3):
        m.box((0.2, 0.02, 0.018), (0, -0.12, 0.13 + i * 0.07), HOT if i == 1 else DARK, "ember" if i == 1 else "iron", 0.004)


@small("i-ashhood")
def ashhood(m):
    m.blob([("ball", (0, 0.01, 0.16), 0.13, (1, 1, 1.15)), ("limb", (-0.11, 0, 0.04), (0.11, 0, 0.04), 0.065, 0.065)], "#7a7168", "leather", 0.016, 4, 700, 0.004, 9)
    m.box((0.19, 0.04, 0.09), (0, -0.115, 0.13), "#241a12", "varnish", 0.02)
    m.ring(0.1, 0.012, (0, -0.1, 0.17), BRASS, "brass", 24, 6, (90, 0, 0))


@small("i-silksuit")
def silksuit(m):
    torso(m, "#d5dcea", "cloth")
    for s in (-1, 1):
        m.tube([(s * 0.02, -0.105, 0.06), (s * 0.05, -0.115, 0.2), (s * 0.13, -0.06, 0.36)], 0.007, "#8ff2ff", "glow", 5, 4)
    m.ring(0.085, 0.02, (0, 0, 0.42), "#6d687e", "cloth", 24, 7)
    m.box((0.05, 0.02, 0.05), (0, -0.12, 0.3), "#23232c", "varnish", 0.01, (0, 45, 0))


@small("i-lamphelm")
def lamphelm(m):
    m.lathe([(0.115, 0.02), (0.13, 0.1), (0.125, 0.19), (0.08, 0.26), (0, 0.285)], tint=CREAM, surface="paint", seg=24, scale=(1, 1.1, 1))
    m.box((0.27, 0.03, 0.03), (0, -0.02, 0.1), DARK, "rubber", 0.008)
    m.lathe([(0, 0.02), (0.045, 0.015), (0.06, 0), (0.065, 0.03), (0.04, 0.08)], (0, -0.205, 0.2), "#23232c", "iron", 20, (90, 0, 0))
    m.ball(0.046, (0, -0.2, 0.2), "#fff1d6", "glow", 14, (1, 0.4, 1))


@small("w-ash-chest")
def w_ash(m):
    m.lathe([(0.17, -0.16), (0.195, -0.02), (0.2, 0.1), (0.14, 0.2), (0.11, 0.21)], tint="#7a7168", surface="leather", seg=26, scale=(1, 0.8, 1))
    m.box((0.25, 0.05, 0.38), (0, -0.155, -0.2), "#a99b86", "leather", 0.02, (3, 0, 0))
    m.ring(0.12, 0.032, (0, 0.005, 0.215), ORANGE, "cloth", 26, 8)
    for i in range(3):
        m.box((0.2, 0.014, 0.016), (0, -0.187 + 0.004 * i, -0.08 + i * 0.07), HOT if i == 1 else DARK, "ember" if i == 1 else "iron", 0.003)
    for s in (-1, 1):
        m.lathe([(0, 0.07), (0.07, 0.05), (0.095, -0.02), (0, 0.03)], (s * 0.195, 0, 0.13), "#5a4336", "iron", 18, (0, s * 16, 0))
        m.tube([(s * 0.11, -0.16, 0.12), (s * 0.12, -0.03, 0.225), (s * 0.1, 0.13, 0.12)], 0.017, "#4b3a2c", "leather", 7, 4, flat=0.5)


@small("w-silk-chest")
def w_silk(m):
    m.lathe([(0.2, -0.24), (0.175, -0.1), (0.19, 0.05), (0.185, 0.13), (0.12, 0.21), (0.105, 0.24)], tint="#d5dcea", surface="cloth", seg=28, scale=(1, 0.78, 1), flute=0.012)
    m.ring(0.112, 0.024, (0, 0.005, 0.232), "#6d687e", "cloth", 26, 8)
    for s in (-1, 1):
        m.tube([(s * 0.025, -0.148, -0.16), (s * 0.045, -0.15, 0.0), (s * 0.12, -0.09, 0.15), (s * 0.18, 0.02, 0.15)], 0.0065, "#8ff2ff", "glow", 5, 5)
        m.tube([(s * 0.02, 0.15, -0.14), (s * 0.05, 0.155, 0.02), (s * 0.13, 0.1, 0.15)], 0.005, "#8ff2ff", "glow", 5, 5)
        m.lathe([(0, 0.05), (0.06, 0.035), (0.085, -0.02), (0, 0.02)], (s * 0.19, 0, 0.13), "#23232c", "varnish", 18, (0, s * 16, 0))
    m.box((0.055, 0.02, 0.055), (0, -0.155, 0.08), "#23232c", "varnish", 0.01, (0, 45, 0))


@small("w-ash-head")
def w_ashhead(m):
    m.blob([("ball", (0, 0.015, 0.13), 0.148, (1, 1.08, 1.12)), ("limb", (-0.12, 0.0, -0.04), (0.12, 0.0, -0.04), 0.075, 0.075)], "#7a7168", "leather", 0.015, 4, 1200, 0.004, 9)
    m.box((0.2, 0.05, 0.1), (0, -0.142, 0.05), "#241a12", "varnish", 0.022, (-4, 0, 0))
    m.box((0.22, 0.03, 0.02), (0, -0.155, 0.155), BRASS, "brass", 0.006)
    m.box((0.2, 0.02, 0.016), (0, -0.165, 0.1), "#ff9a48", "dim", 0.004)
    for s in (-1, 1):
        m.cyl(0.03, 0.03, (s * 0.075, -0.13, -0.015), BRASS, "brass", 14, rot=(90, 0, s * 20))


@small("w-lamp-head")
def w_lamp(m):
    m.lathe([(0.134, 0.07), (0.15, 0.12), (0.145, 0.2), (0.1, 0.275), (0, 0.3)], (0, 0.012, 0), CREAM, "paint", 26, scale=(1, 1.1, 1))
    m.ring(0.149, 0.012, (0, 0.012, 0.115), DARK, "rubber", 30, 6)
    m.lathe([(0, 0.02), (0.045, 0.015), (0.058, 0), (0.064, 0.03), (0.04, 0.075)], (0, -0.2, 0.2), "#23232c", "iron", 22, (90, 0, 0))
    m.ball(0.047, (0, -0.198, 0.2), "#fff1d6", "glow", 16, (1, 0.4, 1))
    m.blob([("ball", (0, -0.06, 0.0), 0.085, (0.95, 0.85, 0.7))], "#3f4a44", "rubber", 0.012, 4, 400)
    for s in (-1, 1):
        m.cyl(0.03, 0.045, (s * 0.06, -0.11, -0.01), "#d5dcea", "paint", 14, rot=(80, 0, s * 42))
