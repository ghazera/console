"""What the sea and the cold give: shells, salt, wool, circuits, and what is made of them."""
from kit import *  # noqa: F403
from fauna import paint, blend, noise, np, Vector
from things import small, bowl, shaft, bind, blade, torso, metal_shaft
from home import log
from deep import grain
from beyond import ICE, DEEPICE, SNOW, shard, frost

COLD, KELP, RUBBER, FLEECE = "#8fe0ff", "#5a6a2e", "#2c3436", "#d8d2c2"


# --- What grows, what lies there ------------------------------------------------------------------------
@make("coral")
def coral(m):
    """Pipes. They went on growing after the plumbers left."""
    r = rnd(15)
    m.blob([("ball", (0, 0, 0.05), 0.42, (1.2, 1, 0.5)), ("ball", (0.3, 0.2, 0.02), 0.26, (1, 1, 0.5))], "#7d6a68", "coral", 0.08, 3, 420, 0.05, 4)
    for i in range(11):
        a, d = i * 2.4, 0.08 + 0.034 * i
        h, q = r.uniform(0.45, 1.25) * (1.15 - d), r.uniform(0.06, 0.12)
        x, y = cos(a) * d, sin(a) * d
        e = (x * 1.5, y * 1.5, h)
        m.tube([(x, y, 0.05), (x * 1.1, y * 1.1, h * 0.55), e], [q * 1.05, q * 0.9, q], ("#d9768a", "#e2a06a", "#c65f7e")[i % 3], "coral", 11, 3)
        paint(m, lambda c, i=i: blend(("#8a4258", "#9c5a38", "#7a3a55")[i % 3], ("#f0a6b0", "#f2c690", "#e58aa4")[i % 3], c[:, 2] / 1.1) * grain(c, 5, 0.8, 0.4))
        m.lathe([(q * 0.8, 0.0), (q * 1.25, 0.03), (q * 1.1, 0.07), (q * 0.7, 0.04), (0, -0.04)], e, "#f2d3c8", "coral", 13)
        m.lathe([(0, 0.0), (q * 0.62, 0.012)], e, "#ff9ac0", "dim", 11)
    for i in range(6):
        a = i * 1.1 + 0.4
        m.tube([(cos(a) * 0.35, sin(a) * 0.35, 0.1), (cos(a) * 0.52, sin(a) * 0.52, 0.3), (cos(a + 0.3) * 0.62, sin(a + 0.3) * 0.62, 0.42)], [0.035, 0.03, 0.02], "#5f8f8a", "coral", 7, 3)


@make("mussel")
def mussel(m):
    r = rnd(6)
    m.blob([("ball", (0, 0, 0.0), 0.3, (1.3, 1, 0.4))], "#6b675c", "stone", 0.07, 3, 200, 0.05, 4)
    for i in range(17):
        a, d = i * 2.4, 0.075 * math.sqrt(i)
        x, y, q = cos(a) * d * 1.2, sin(a) * d, r.uniform(0.75, 1.2)
        m.ball(0.075 * q, (x, y, 0.12 - d * 0.16), ("#23303f", "#2f3d55", "#1b2530")[i % 3], "varnish", 10, (0.62, 0.42, 1.25), (r.uniform(-30, 30), r.uniform(-30, 30), r.uniform(0, 180)))
    for i in range(5):
        m.tube([(r.uniform(-0.25, 0.25), r.uniform(-0.2, 0.2), 0.08), (r.uniform(-0.4, 0.4), r.uniform(-0.3, 0.3), 0.05)], 0.01, KELP, "plant", 5, 2)


@make("driftwood")
def driftwood(m):
    r = rnd(8)
    PALEW = "#b9b0a0"
    m.tube([(-1.3, 0.1, 0.12), (-0.6, -0.08, 0.2), (0.1, 0.06, 0.2), (0.8, -0.05, 0.3), (1.35, 0.12, 0.46)], [0.09, 0.16, 0.18, 0.13, 0.05], PALEW, "bark", 11, 4)
    paint(m, lambda c: blend("#8a8071", "#d3cbbb", 0.3 + c[:, 2] * 2) * grain(c, 4, 0.75, 0.6))
    for p in ([(-0.5, 0, 0.24), (-0.8, 0.34, 0.5), (-0.95, 0.46, 0.8)], [(0.3, 0, 0.26), (0.5, -0.32, 0.46), (0.52, -0.62, 0.52)], [(0.7, 0, 0.34), (0.8, 0.26, 0.62), (1.0, 0.4, 0.84)], [(-1.1, 0.06, 0.14), (-1.3, -0.2, 0.3), (-1.55, -0.26, 0.34)]):
        m.tube(p, [0.07, 0.045, 0.012], "#c6bdab", "bark", 7, 3)
    m.tube([(-0.2, -0.3, 0.02), (0.1, -0.1, 0.42), (0.4, 0.26, 0.04), (0.9, 0.5, 0.02)], 0.022, KELP, "plant", 6, 4)
    m.ball(0.1, (-0.9, 0.42, 0.09), ORANGE, "paint", 14)
    del r


@make("iceblock")
def iceblock(m):
    r = rnd(14)
    for i in range(6):
        a = i / 6 * tau + r.uniform(-0.3, 0.3)
        d, h = (0.0, 1.45) if i == 0 else (r.uniform(0.35, 0.62), r.uniform(0.5, 1.1))
        shard(m, (cos(a) * d, sin(a) * d, -0.1), h, 0.44 if i == 0 else 0.24, (ICE, "#8fc0d6", "#d3ecf5")[i % 3], (-sin(a) * 14, cos(a) * 14), 5 + i % 2, yaw=r.uniform(0, 60))
        paint(m, lambda c: blend("#5f98b6", "#e2f3f9", c[:, 2] / 1.4) * grain(c, 1.4, 0.85, 0.3))
    frost(m, (0, 0, 0.0), (1.9, 1.7), 14, r)


@make("cryo")
def cryo(m):
    """A flower with needles for petals, colder than what is around it."""
    r = rnd(19)
    m.blob([("ball", (0, 0, 0.0), 0.46, (1.2, 1.1, 0.4))], "#48606d", "stone", 0.09, 3, 300, 0.06, 4)
    for ring_, (n, l, tilt) in enumerate(((9, 0.8, 68), (7, 1.05, 42), (5, 1.25, 16))):
        for i in range(n):
            a = i / n * tau + ring_ * 0.4
            t = math.radians(tilt + r.uniform(-6, 6))
            d = Vector((cos(a) * sin(t), sin(a) * sin(t), cos(t)))
            p = Vector((0, 0, 0.14)) + d * 0.1
            m.tube([p, p + d * l * 0.3, p + d * l * 0.72, p + d * l], [0.045, 0.085, 0.06, 0.004], ("#4fb4dc", "#86d3ee", "#cdf1fb")[ring_], "ice", 5, 1)
    m.ball(0.12, (0, 0, 0.3), COLD, "glow", 12)
    frost(m, (0, 0, 0.02), (1.7, 1.6), 10, r)


@make("cabinet")
def cabinet(m):
    """It fell out of the row. The light is off."""
    r = rnd(23)
    m.box((0.72, 0.62, 2.0), (0, 0, 0.02), CREAM, "paint", 0.03, (3, -4, 0))
    m.box((0.5, 0.03, 0.6), (0.06, -0.3, 1.2), "#121a20", "varnish", 0.02, (3, -4, 0))
    m.box((0.56, 0.02, 0.12), (0.04, -0.3, 0.98), "#b9c0bb", "paper", 0.004, (3, -4, 0))
    m.box((0.62, 0.05, 0.78), (0.5, -0.62, 0.06), CREAM, "paint", 0.02, (0, 0, -52))
    for i in range(5):
        m.box((0.44, 0.2, 0.08), (0.01, -0.2, 0.16 + i * 0.15), ("#2f3b48", "#3f7f7c")[i % 2], "iron", 0.01, (3, -4, 0))
        m.ball(0.018, (-0.14 + i * 0.05, -0.315, 0.22 + i * 0.15), AMBER if i == 2 else "#3a4146", "dim" if i == 2 else "varnish", 7)
    for i in range(4):
        m.tube([(0.1 + i * 0.05, -0.3, 0.3 + i * 0.1), (0.2 + i * 0.08, -0.5, 0.2), (0.1 + i * 0.12, -0.72, 0.03)], 0.014, (RED, TEAL, "#c08a45", CREAM)[i], "rubber", 6, 3)
    frost(m, (0.02, 0.02, 2.02), (0.72, 0.62), 8, r)
    frost(m, (0, 0, 0.0), (1.8, 1.6), 14, r)


# --- Raw matter ---------------------------------------------------------------------------------------
@small("i-kelp")
def i_kelp(m):
    for i in range(6):
        x = (i - 2.5) * 0.036
        m.tube([(x * 0.4, 0, 0.0), (x * 1.5, 0.02, 0.14), (x * 2.6, -0.02 + 0.01 * i, 0.27), (x * 3.4, 0.03, 0.42 - abs(x))], [0.016, 0.034, 0.03, 0.006], ("#4c5a26", "#6d7a34", "#7f7a34")[i % 3], "plant", 7, 4, flat=0.25)
    for i in range(5):
        m.ball(0.02, ((i - 2) * 0.05, -0.02, 0.14 + 0.04 * (i % 3)), "#8a8a3e", "plant", 9)
    bind(m, 0.03, 0.03, 4)


@small("i-salt")
def i_salt(m):
    r = rnd(4)
    m.blob([("ball", (0, 0, 0.03), 0.13, (1.2, 1, 0.45))], "#e9e6df", "paper", 0.018, 3, 420, 0.012, 14)
    for i in range(16):
        a, d = i * 2.4, 0.034 * math.sqrt(i)
        q = r.uniform(0.022, 0.05)
        m.box((q, q, q), (cos(a) * d, sin(a) * d, 0.07 - d * 0.25), "#ffffff" if i % 3 else "#f0d9d2", "ice", 0.002, (r.uniform(0, 60), r.uniform(0, 60), r.uniform(0, 90)))


@small("i-nacre")
def i_nacre(m):
    m.lathe([(0.0, 0.0), (0.06, 0.006), (0.12, 0.035), (0.15, 0.075), (0.143, 0.08), (0.11, 0.045), (0.05, 0.02), (0, 0.016)], (0, 0, 0.02), "#d9d2d6", "pearl", 28, (18, 0, 0), scale=(1.1, 0.95, 1), flute=0.05)
    paint(m, lambda c: blend("#c7d9d6", "#f3d9df", 0.5 + 0.5 * np.sin(c[:, 0] * 34 + c[:, 1] * 22)))
    m.ball(0.042, (0.01, -0.02, 0.075), "#fbf3f0", "pearl", 18)


@small("i-veil")
def i_veil(m):
    m.blob([("limb", (-0.12, 0, 0.05), (0.12, 0, 0.05), 0.055, 0.055), ("limb", (-0.11, 0.02, 0.12), (0.11, 0.02, 0.12), 0.045, 0.045)], "#4f6a78", "wet", 0.014, 4, 620, 0.006, 9)
    paint(m, lambda c: blend("#e6ecea", "#45626f", c[:, 2] / 0.11))
    for s in (-1, 1):
        m.ring(0.056, 0.007, (s * 0.07, 0.008, 0.075), ROPE, "cloth", 20, 5, (0, 90, 0))
    for i in range(9):
        m.ball(0.008, (-0.1 + i * 0.026, -0.03 + 0.01 * (i % 3), 0.165 - 0.004 * (i % 2)), "#9be8dc", "glow", 6)


@small("i-oil")
def i_oil(m):
    m.lathe([(0, 0), (0.085, 0), (0.1, 0.02), (0.1, 0.18), (0.06, 0.24), (0.034, 0.25), (0.034, 0.3), (0, 0.3)], (0, 0, 0), "#1d2a2c", "glass", 24)
    m.lathe([(0, 0.0), (0.103, 0.0), (0.103, 0.06), (0, 0.06)], (0, 0, 0.07), CREAM, "paper", 24)
    m.cyl(0.03, 0.045, (0, 0, 0.29), "#b98d57", "wood", 14)
    m.ring(0.036, 0.007, (0, 0, 0.26), BRASS, "brass", 18, 5)
    m.box((0.05, 0.004, 0.034), (0, -0.104, 0.083), TEAL, "paint", 0.004)


@small("i-wool")
def i_wool(m):
    r = rnd(8)
    m.blob([("ball", (r.uniform(-0.09, 0.09), r.uniform(-0.07, 0.07), 0.07 + r.uniform(0, 0.09)), r.uniform(0.05, 0.075)) for _ in range(13)], FLEECE, "fur", 0.014, 3, 900, 0.012, 16)
    for i in range(7):
        a = i * 0.9
        m.tube([(cos(a) * 0.1, sin(a) * 0.09, 0.09), (cos(a) * 0.14, sin(a) * 0.12, 0.12), (cos(a) * 0.12, sin(a) * 0.1, 0.15)], 0.006, "#efe9dc", "fur", 5, 3)


@small("i-ice")
def i_ice(m):
    for i, (x, y, z, q, w) in enumerate(((0, 0, 0, 0.17, 12), (0.12, 0.05, 0, 0.1, 40), (-0.1, -0.06, 0, 0.09, 70), (0.02, 0.01, 0.16, 0.1, 30))):
        m.box((q, q * 0.9, q), (x, y, z), ("#a8d8ea", "#d3ecf5", ICE, "#8fc6de")[i], "ice", 0.02, (0, 0, w))


@small("i-cryogen")
def i_cryogen(m):
    for s, z in ((1, 0), (1, 0.26)):
        m.lathe([(0, 0), (0.07, 0), (0.075, 0.012), (0.075, 0.03), (0.055, 0.045), (0, 0.045)], (0, 0, z), STEEL, "steel", 22)
    m.lathe([(0.05, 0.04), (0.056, 0.15), (0.05, 0.26)], (0, 0, 0), "#7fd6f2", "glow", 20)
    for i in range(3):
        a = i / 3 * tau
        m.tube([(cos(a) * 0.065, sin(a) * 0.065, 0.03), (cos(a) * 0.065, sin(a) * 0.065, 0.27)], 0.007, ORANGE, "paint", 7, 1)
    m.tube([(0, 0, 0.3), (0, 0, 0.34), (0.04, 0, 0.35)], 0.01, BRASS, "brass", 8, 2)
    for i in range(8):
        a = i * 0.8
        m.ball(0.014, (cos(a) * 0.072, sin(a) * 0.072, 0.045 + 0.2 * (i % 2)), SNOW, "paper", 7, (1.2, 1.2, 0.5))


@small("i-circuit")
def i_circuit(m):
    m.box((0.26, 0.2, 0.012), (0, 0, 0.02), "#2f6a5a", "varnish", 0.004, (12, 0, 0))
    r = rnd(3)
    for i in range(7):
        x, y = -0.09 + (i % 4) * 0.06, -0.055 + (i // 4) * 0.09
        m.box((0.036, 0.045, 0.018), (x, y, 0.034 + y * 0.2), ("#15191b", "#26333a", CREAM)[i % 3], "varnish" if i % 3 else "ceramic", 0.003, (12, 0, 0))
    for i in range(9):
        m.tube([(-0.11 + i * 0.027, -0.09, 0.015), (-0.11 + i * 0.027, -0.115, 0.009)], 0.004, BRASS, "brass", 5, 1)
        y = r.uniform(-0.08, 0.08)
        m.tube([(-0.12, y, 0.034 + y * 0.2), (r.uniform(0, 0.12), y, 0.034 + y * 0.2)], 0.0022, "#d9b06a", "brass", 4, 1)
    m.ball(0.013, (0.095, 0.07, 0.056), COLD, "glow", 8)


@small("i-lens")
def i_lens(m):
    m.ball(0.13, (0, 0, 0.16), "#8fd8cc", "ice", 30, (1, 0.62, 1))
    paint(m, lambda c: blend("#2f7f86", "#d9fbef", 0.5 + (c[:, 2] - 0.16) * 4))
    m.ball(0.05, (0, -0.03, 0.16), "#e8fff4", "glow", 14, (0.28, 0.6, 1.5))
    m.ring(0.133, 0.014, (0, 0, 0.16), "#4c5f55", "flesh", 32, 8, (90, 0, 0))
    for i in range(7):
        a = i / 7 * tau
        m.tube([(cos(a) * 0.135, 0, 0.16 + sin(a) * 0.135), (cos(a) * 0.17, 0.03, 0.16 + sin(a) * 0.17)], [0.012, 0.003], "#7c4a52", "flesh", 6, 2)


@small("i-zerocore")
def i_zerocore(m):
    shard(m, (0, 0, 0.12), 0.24, 0.085, "#bfeaf8", seg=6)
    m.lathe([(0, 0.0), (0.05, -0.05), (0.085, -0.004)], (0, 0, 0.12), "#8fd0ea", "ice", 6, angle=10)
    m.ball(0.036, (0, 0, 0.2), "#ffffff", "glow", 12)
    for i in range(3):
        m.ring(0.13 + 0.006 * i, 0.006, (0, 0, 0.2), STEEL if i % 2 else BRASS, "steel" if i % 2 else "brass", 36, 5, (62 + i * 34, i * 50, 0))


@small("i-mussel")
def i_mussel(m):
    for i, (x, y, a) in enumerate(((0, 0, 20), (0.1, 0.03, 100), (-0.09, 0.04, -40), (0.02, -0.08, 160))):
        m.ball(0.06, (x, y, 0.035), ("#23303f", "#2f3d55", "#1b2530", "#2a3a4d")[i], "varnish", 14, (0.62, 1.25, 0.55), (10, 0, a))


@small("i-mussels")
def i_mussels(m):
    m.lathe([(0, 0.0), (0.18, 0.0), (0.21, 0.03), (0.19, 0.022), (0, 0.012)], tint="#3b3f42", surface="iron", seg=26)
    for i in range(7):
        a = i * 2.4
        d = 0.045 * math.sqrt(i) + 0.01
        x, y = cos(a) * d, sin(a) * d
        w = math.degrees(a)
        m.lathe([(0, 0), (0.03, 0.006), (0.05, 0.022), (0.044, 0.024), (0, 0.008)], (x, y, 0.02 + 0.006 * i), "#22303f", "varnish", 12, (0, 14, w), scale=(1, 0.6, 1))
        m.ball(0.022, (x, y, 0.045 + 0.006 * i), "#e88a42", "varnish", 9, (1.3, 0.75, 0.6), (0, 0, w))


@small("i-chowder")
def i_chowder(m):
    bowl(m, "#e4d3b4", ["#e88a42", "#22303f", "#8a9a44", "#f3ead6"])


@small("i-snowberry")
def i_snowberry(m):
    for i, (x, y, z) in enumerate(((0, 0, 0.05), (0.06, 0.02, 0.045), (-0.055, 0.02, 0.045), (0.01, -0.06, 0.045), (0.02, 0.05, 0.1), (-0.03, -0.02, 0.105))):
        m.ball(0.04, (x, y, z), ("#c22f45", "#d9455a", "#a82439")[i % 3], "varnish", 14)
        m.ball(0.036, (x, y, z + 0.012), SNOW, "paper", 10, (1, 1, 0.82))
    for s in (-1, 1):
        m.tube([(0, 0, 0.1), (s * 0.05, 0.03, 0.17), (s * 0.12, 0.04, 0.18)], [0.006, 0.026, 0.003], "#5d7a4a", "plant", 6, 3, flat=0.25)


@small("i-hotpot")
def i_hotpot(m):
    m.lathe([(0, 0), (0.12, 0.0), (0.16, 0.04), (0.17, 0.12), (0.18, 0.135), (0.16, 0.135), (0.14, 0.06), (0, 0.05)], tint="#4a3f3a", surface="iron", seg=28)
    m.lathe([(0, 0.112), (0.155, 0.11)], tint="#b8431f", surface="varnish", seg=26)
    for i in range(8):
        a = i * 2.4
        d = 0.042 * math.sqrt(i)
        m.ball(0.024, (cos(a) * d, sin(a) * d, 0.118), ("#7a3b20", "#e88a42", "#c22f45", "#8a9a44")[i % 4], "varnish", 9, (1.2, 1, 0.7))
    for s in (-1, 1):
        m.ring(0.034, 0.009, (s * 0.195, 0, 0.1), BRASS, "brass", 16, 6, (90, 0, 0))
    m.lathe([(0.0, 0.0), (0.1, 0.0)], (0, 0, 0.004), "#ff7a2c", "ember", 18)


# --- Tools of the sea and of the cold -----------------------------------------------------------------------
@small("i-harpoon")
def i_harpoon(m):
    metal_shaft(m, -0.75, 1.0)
    blade(m, [(0, 1.34), (-0.045, 1.14), (-0.115, 1.02), (-0.05, 1.05), (-0.02, 0.98), (0.02, 0.98), (0.05, 1.05), (0.115, 1.02), (0.045, 1.14)], 0.03, tint="#b9c4c6")
    m.ring(0.03, 0.009, (0, 0, 0.93), BRASS, "brass", 16, 6)
    m.box((0.05, 0.05, 0.13), (0, 0, 0.72), ORANGE, "paint", 0.012)
    m.tube([(0.02, 0.02, 0.9), (0.06, 0.05, 0.5), (0.05, 0.04, 0.1), (0.03, 0.02, -0.2)], 0.008, ROPE, "cloth", 6, 4)
    for i in range(6):
        m.ring(0.032 + 0.002 * (i % 2), 0.008, (0, 0, -0.32 + i * 0.016), ROPE, "cloth", 16, 5)


@small("i-leviafang")
def i_leviafang(m):
    """One tooth, and a handle for two hands that only ever needed one."""
    m.tube([(0, 0.0, 0.16), (0, -0.05, 0.42), (0, -0.05, 0.7), (0, 0.04, 0.96), (0, 0.17, 1.14)], [0.05, 0.066, 0.055, 0.034, 0.003], "#ece3c9", "varnish", 14, 4, flat=0.42)
    paint(m, lambda c: blend("#a48f68", "#f6f0dc", (c[:, 2] - 0.15) / 0.5) * grain(c, 9, 0.9, 0.3))
    for i in range(6):
        t = 0.26 + i * 0.11
        m.lathe([(0.014, 0), (0, 0.05)], (0, -0.1 + 0.02 * i, t), "#cbb98f", "bone", 7, (70, 0, 0))
    m.blob([("ball", (0, 0, 0.14), 0.07, (0.8, 1.2, 0.9)), ("ball", (0, 0.03, 0.18), 0.05)], "#3d5a5c", "flesh", 0.014, 3, 420, 0.01, 14)
    m.tube([(0, 0, 0.12), (0, 0.01, -0.02), (0, 0, -0.18)], [0.028, 0.021, 0.024], "#5a4632", "leather", 10, 2)
    for i in range(9):
        m.ring(0.026, 0.006, (0, 0.004, -0.13 + i * 0.024), "#7fe6d8" if i == 4 else "#3a2c20", "glow" if i == 4 else "leather", 14, 5)
    m.ball(0.034, (0, 0, -0.2), "#8ff0de", "ice", 12)


@small("i-frostaxe")
def i_frostaxe(m):
    metal_shaft(m, -0.32, 0.86)
    import bmesh
    for s in (-1, 1):
        k = 1 if s < 0 else 0.72
        pts = [(0.03 * s, 0.6), (0.09 * s, 0.86 * 1), (0.3 * s * k, 1.0), (0.42 * s * k, 0.86), (0.4 * s * k, 0.66), (0.28 * s * k, 0.5), (0.1 * s, 0.62)]
        blade(m, pts if s < 0 else pts[::-1], 0.06, tint="#9fd8ee", surface="ice", edge=0.25)
    m.lathe([(0.045, 0), (0.06, 0.03), (0.06, 0.24), (0.045, 0.27)], (0, 0, 0.62), "#4a5459", "iron", 14)
    m.ball(0.045, (0, 0, 0.76), "#ffffff", "glow", 12, (1.5, 1, 1))
    shard(m, (0, 0, 0.86), 0.2, 0.05, "#d3f0fa", seg=5)
    for i in range(7):
        m.ring(0.024, 0.007, (0, 0, -0.2 + i * 0.03), "#d8d2c2", "fur", 14, 5)
    del bmesh


@small("i-boatkit")
def i_boatkit(m):
    """A sail rolled around a mast, and the boat drawn on it."""
    m.tube([(-0.3, 0, 0.09), (0.3, 0, 0.09)], 0.075, CREAM, "cloth", 18, 1)
    m.tube([(-0.38, 0, 0.09), (0.38, 0, 0.09)], 0.022, PALE, "wood", 10, 1)
    for x in (-0.17, 0.17):
        m.ring(0.08, 0.012, (x, 0, 0.09), ORANGE, "cloth", 22, 6, (0, 90, 0))
    m.tube([(-0.2, -0.09, 0.03), (0, -0.13, 0.0), (0.2, -0.09, 0.03)], [0.012, 0.05, 0.012], WOOD, "wood", 9, 4, flat=0.6)
    m.box((0.012, 0.012, 0.2), (0.0, -0.13, 0.02), PALE, "wood", 0.003)
    m.box((0.11, 0.006, 0.12), (0.06, -0.13, 0.07), TEAL, "cloth", 0.002, taper=0.4)


# --- Clothes ------------------------------------------------------------------------------------------------
@small("i-divesuit")
def i_divesuit(m):
    torso(m, RUBBER, "rubber")
    m.ring(0.085, 0.022, (0, 0, 0.42), ORANGE, "rubber", 24, 7)
    m.box((0.25, 0.02, 0.026), (0, -0.1, 0.24), ORANGE, "paint", 0.006)
    m.box((0.022, 0.02, 0.24), (0, -0.105, 0.08), STEEL, "steel", 0.004)
    for s in (-1, 1):
        m.blob([("ball", (s * 0.12, -0.12, 0.03), 0.06, (0.9, 1.9, 0.3))], TEAL, "rubber", 0.014, 3, 200)


@small("i-bellhelm")
def i_bellhelm(m):
    m.lathe([(0.13, 0.0), (0.145, 0.02), (0.14, 0.05), (0.15, 0.14), (0.12, 0.25), (0.06, 0.3), (0, 0.305)], tint="#a5834a", surface="brass", seg=28)
    for a in (0, 90, -90):
        c, s = cos(math.radians(a - 90)), sin(math.radians(a - 90))
        m.lathe([(0.0, 0.01), (0.052, 0.01), (0.062, 0.0), (0.055, 0.03), (0.045, 0.025), (0, 0.02)], (c * 0.142, s * 0.142, 0.15), BRASS, "brass", 20, (90, 0, a))
        m.lathe([(0, 0.02), (0.045, 0.022)], (c * 0.142, s * 0.142, 0.15), "#bfe9dc", "dim", 18, (90, 0, a))
    m.ring(0.146, 0.012, (0, 0, 0.02), BRASS, "brass", 30, 6)
    m.tube([(0.05, 0.06, 0.28), (0.1, 0.12, 0.34), (0.05, 0.2, 0.3)], 0.016, DARK, "rubber", 8, 3)


@small("i-rebreather")
def i_rebreather(m):
    m.blob([("ball", (0, 0.02, 0.15), 0.118, (1, 1.02, 1.12))], RUBBER, "rubber", 0.014, 4, 700)
    m.box((0.19, 0.06, 0.085), (0, -0.095, 0.17), "#a8e6da", "glass", 0.03)
    m.ring(0.05, 0.012, (0, -0.12, 0.075), ORANGE, "paint", 20, 6, (90, 0, 0))
    m.cyl(0.04, 0.06, (0, -0.09, 0.075), "#40484c", "iron", 18, rot=(90, 0, 0))
    for s in (-1, 1):
        m.tube([(s * 0.03, -0.12, 0.07), (s * 0.12, -0.08, 0.04), (s * 0.13, 0.05, 0.08), (s * 0.07, 0.13, 0.12)], 0.02, DARK, "rubber", 9, 4)
        m.ball(0.022, (s * 0.09, -0.1, 0.235), "#e8fff4", "glow", 10)


@small("i-woolsuit")
def i_woolsuit(m):
    torso(m, "#c9bfa8", "fur")
    for z in (0.16, 0.24):
        m.box((0.27, 0.02, 0.025), (0, -0.098, z), ORANGE if z > 0.2 else TEAL, "cloth", 0.006)
    m.blob([("limb", (-0.11, 0.0, 0.42), (0.11, 0.0, 0.42), 0.058, 0.058)], "#efe9dc", "fur", 0.016, 3, 400, 0.012, 14)


@small("i-woolhood")
def i_woolhood(m):
    m.blob([("ball", (0, 0.01, 0.14), 0.13, (1, 1.02, 0.95))], "#c9bfa8", "fur", 0.015, 3, 600, 0.004, 14)
    m.ring(0.12, 0.034, (0, 0.01, 0.07), "#efe9dc", "fur", 28, 9)
    m.ring(0.126, 0.012, (0, 0.01, 0.13), ORANGE, "cloth", 28, 6)
    m.blob([("ball", (0, 0.01, 0.29), 0.045)], "#efe9dc", "fur", 0.012, 2, 200, 0.01, 16)
    for s in (-1, 1):
        m.blob([("ball", (s * 0.125, 0.0, 0.03), 0.045, (0.6, 1, 1.3))], "#efe9dc", "fur", 0.014, 2, 160)


@small("i-thermsuit")
def i_thermsuit(m):
    torso(m, "#e4e6e2", "suit")
    for s in (-1, 1):
        m.tube([(s * 0.03, -0.106, 0.05), (s * 0.07, -0.112, 0.18), (s * 0.03, -0.11, 0.26), (s * 0.12, -0.07, 0.36)], 0.009, "#ff8a4a", "glow", 6, 4)
    m.box((0.08, 0.035, 0.08), (0, -0.115, 0.28), "#3a4247", "iron", 0.012)
    m.ball(0.02, (0, -0.135, 0.32), "#ffd0a0", "glow", 10)
    m.ring(0.085, 0.026, (0, 0, 0.42), "#5a646a", "rubber", 24, 8)


@small("w-dive-chest")
def w_dive(m):
    m.lathe([(0.175, -0.2), (0.185, -0.05), (0.192, 0.1), (0.13, 0.2), (0.105, 0.22)], tint=RUBBER, surface="rubber", seg=28, scale=(1, 0.8, 1))
    m.ring(0.112, 0.026, (0, 0.005, 0.218), ORANGE, "rubber", 26, 8)
    m.box((0.3, 0.02, 0.03), (0, -0.147, 0.03), ORANGE, "paint", 0.006)
    m.box((0.02, 0.016, 0.28), (0, -0.152, -0.16), STEEL, "steel", 0.004)
    # Weights around the waist, two bottles behind.
    for i in range(7):
        a = -pi / 2 + (i - 3) * 0.42
        m.box((0.065, 0.032, 0.06), (cos(a) * 0.19, sin(a) * 0.155, -0.22), "#6d7376", "iron", 0.01, (0, 0, math.degrees(a) + 90))
    for s in (-1, 1):
        m.lathe([(0, -0.2), (0.05, -0.19), (0.055, -0.16), (0.055, 0.08), (0.03, 0.13), (0, 0.135)], (s * 0.062, 0.2, 0), TEAL, "paint", 18)
        m.ring(0.056, 0.008, (s * 0.062, 0.2, -0.05), DARK, "rubber", 18, 5)
    m.tube([(0.06, 0.2, 0.14), (0.0, 0.22, 0.19), (-0.06, 0.2, 0.14)], 0.013, BRASS, "brass", 8, 3)


@small("w-wool-chest")
def w_wool(m):
    m.lathe([(0.205, -0.24), (0.21, -0.1), (0.215, 0.06), (0.15, 0.19), (0.12, 0.22)], tint="#c9bfa8", surface="fur", seg=30, scale=(1, 0.82, 1))
    paint(m, lambda c: np.where((np.abs(c[:, 2:3] - 0.02) < 0.028), blend("#c7653a", "#c7653a", c[:, 2]), np.where((np.abs(c[:, 2:3] + 0.06) < 0.022), blend(TEAL, TEAL, c[:, 2]), blend("#a99e86", "#d9d0ba", (c[:, 2] + 0.24) / 0.45))) * grain(c, 22, 0.85, 0.3))
    m.ring(0.125, 0.048, (0, 0.0, 0.215), "#efe9dc", "fur", 30, 10)
    m.ring(0.2, 0.026, (0, 0, -0.24), "#efe9dc", "fur", 34, 8)
    for i in range(3):
        m.tube([(-0.03, -0.18, -0.13 + i * 0.1), (0.03, -0.18, -0.13 + i * 0.1)], 0.012, PALE, "wood", 8, 1)
    for s in (-1, 1):
        m.blob([("ball", (s * 0.195, 0, 0.12), 0.095, (0.85, 1, 0.8))], "#c9bfa8", "fur", 0.02, 3, 300, 0.004, 14)


@small("w-therm-chest")
def w_therm(m):
    m.lathe([(0.18, -0.22), (0.19, -0.06), (0.198, 0.09), (0.14, 0.2), (0.115, 0.225)], tint="#e4e6e2", surface="suit", seg=30, scale=(1, 0.82, 1), flute=0.006)
    m.ring(0.118, 0.034, (0, 0.004, 0.22), "#5a646a", "rubber", 28, 9)
    m.lathe([(0, 0), (0.05, 0), (0.056, 0.015), (0.04, 0.032), (0, 0.03)], (0, -0.158, 0.05), "#3a4247", "iron", 22, (90, 0, 0))
    m.ball(0.03, (0, -0.186, 0.05), "#ffd0a0", "glow", 12, (1, 0.4, 1))
    for s in (-1, 1):
        for x, z0 in ((0.05, -0.18), (0.1, -0.14)):
            m.tube([(s * x, -0.148, z0), (s * (x + 0.015), -0.146, -0.04), (s * x * 0.7, -0.162, 0.05)], 0.0085, "#ff8a4a", "glow", 6, 4)
        m.tube([(s * 0.05, 0.155, -0.16), (s * 0.08, 0.16, 0.0), (s * 0.13, 0.08, 0.16)], 0.0085, "#ff8a4a", "glow", 6, 4)
        m.lathe([(0, 0.07), (0.07, 0.05), (0.098, -0.02), (0, 0.03)], (s * 0.198, 0, 0.13), "#c9cdc8", "paint", 20, (0, s * 16, 0))
    m.box((0.2, 0.08, 0.24), (0, 0.18, -0.12), "#5a646a", "iron", 0.02)


@small("w-bell-head")
def w_bell(m):
    m.lathe([(0.16, -0.06), (0.178, -0.05), (0.172, -0.02), (0.185, 0.08), (0.165, 0.2), (0.1, 0.285), (0, 0.305)], (0, 0.01, 0), "#a5834a", "brass", 32)
    for a in (0, 88, -88):
        c, s = cos(math.radians(a - 90)), sin(math.radians(a - 90))
        m.lathe([(0.06, 0.0), (0.075, 0.0), (0.078, 0.016), (0.062, 0.026), (0.055, 0.012)], (c * 0.176, 0.01 + s * 0.176, 0.085), BRASS, "brass", 24, (90, 0, a))
        m.lathe([(0, 0.013), (0.06, 0.011)], (c * 0.176, 0.01 + s * 0.176, 0.085), "#9fd6cc", "varnish", 22, (90, 0, a))
        if a:
            for i in range(3):
                m.box((0.008, 0.012, 0.11), (c * 0.198, 0.01 + s * 0.198 + (i - 1) * 0.03, 0.03), BRASS, "brass", 0.002)
    m.ring(0.18, 0.014, (0, 0.01, -0.045), BRASS, "brass", 34, 7)
    for i in range(8):
        a = i / 8 * tau
        m.ball(0.011, (cos(a) * 0.192, 0.01 + sin(a) * 0.192, -0.045), "#d9b06a", "brass", 7)
    m.tube([(0.06, 0.1, 0.25), (0.1, 0.18, 0.26), (0.08, 0.24, 0.1), (0.05, 0.22, -0.1)], 0.018, DARK, "rubber", 9, 4)


@small("w-rebreather-head")
def w_rebreather(m):
    m.blob([("ball", (0, 0.015, 0.13), 0.142, (1, 1.08, 1.12)), ("ball", (0, 0.03, 0.0), 0.11, (1, 1, 0.7))], RUBBER, "rubber", 0.015, 4, 1200, 0.002, 9)
    m.box((0.22, 0.06, 0.1), (0, -0.128, 0.065), "#8fd8cc", "varnish", 0.035)
    m.box((0.24, 0.05, 0.12), (0, -0.12, 0.055), "#40484c", "iron", 0.035)
    m.cyl(0.045, 0.06, (0, -0.115, 0.0), "#40484c", "iron", 20, rot=(90, 0, 0))
    m.ring(0.045, 0.01, (0, -0.175, 0.0), ORANGE, "paint", 22, 6, (90, 0, 0))
    for s in (-1, 1):
        m.tube([(s * 0.04, -0.15, -0.01), (s * 0.12, -0.12, -0.05), (s * 0.15, 0.02, -0.06), (s * 0.09, 0.16, -0.08)], 0.021, DARK, "rubber", 9, 4)
        m.lathe([(0, 0.02), (0.026, 0.018), (0.032, 0), (0.024, 0.045), (0, 0.05)], (s * 0.125, -0.1, 0.19), "#23232c", "iron", 16, (90, 0, 0))
        m.ball(0.026, (s * 0.125, -0.112, 0.19), "#e8fff4", "glow", 12, (1, 0.4, 1))


@small("w-wool-head")
def w_woolhead(m):
    m.blob([("ball", (0, 0.015, 0.155), 0.15, (1, 1.08, 0.98)), ("ball", (0, 0.05, 0.05), 0.13, (1, 0.9, 1))], "#c9bfa8", "fur", 0.016, 4, 900, 0.004, 14)
    m.ring(0.143, 0.032, (0, 0.012, 0.145), "#efe9dc", "fur", 32, 9, (-8, 0, 0))
    m.ring(0.145, 0.011, (0, 0.012, 0.195), ORANGE, "cloth", 32, 6, (-8, 0, 0))
    m.blob([("ball", (0, 0.03, 0.325), 0.05)], "#efe9dc", "fur", 0.013, 2, 220, 0.012, 16)
    for s in (-1, 1):
        m.blob([("ball", (s * 0.138, 0.0, 0.035), 0.055, (0.55, 1, 1.4))], "#c9bfa8", "fur", 0.015, 3, 220, 0.004, 14)
        m.tube([(s * 0.14, -0.01, -0.03), (s * 0.13, -0.03, -0.12), (s * 0.12, -0.03, -0.16)], [0.007, 0.007, 0.016], ORANGE, "cloth", 6, 3)
