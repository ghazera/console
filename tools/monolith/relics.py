"""Small things people left behind, and the ring that asks."""
from kit import AMBER, BRASS, CREAM, CYAN, DARK, LEATHER, NAVY, ORANGE, PALE, RED, ROPE, RUST, STEEL, STONE, TEAL, WOOD, cos, lash, make, pi, rnd, sin, srgb, tau


def sheet(m, w, h, at, tint="#e8dfc4", turn=0, tilt=0):
    m.box((w, h, 0.004), at, tint, "paper", 0, (tilt, 0, turn))


def lines(m, n, w, at, turn=0, tint="#4a4238", gap=0.022):
    x, y, z = at
    for i in range(n):
        k = (i - n / 2) * gap
        a = turn / 360 * tau
        m.box((w * (0.6 + 0.4 * ((i * 7) % 5) / 4), 0.005, 0.0015), (x - sin(a) * k, y + cos(a) * k, z), tint, "paper", 0, (0, 0, turn))


@make("r-shoes")
def shoes(m):
    for i in range(3):
        for s in (-1, 1):
            x, y, tint = i * 0.36 - 0.36 + s * 0.065, (i % 2) * 0.05, ("#6d4a2f", "#46606a", "#8a5a34")[i]
            k = (1, 0.72, 0.95)[i]
            m.blob([("limb", (x, y - 0.1 * k, 0.045), (x, y + 0.07 * k, 0.05), 0.042 * k, 0.045 * k, 1), ("ball", (x, y + 0.08 * k, 0.09 * k), 0.044 * k, (0.95, 1, 1.2))], tint, "leather", 0.012, 4, 420)
            m.box((0.085 * k, 0.27 * k, 0.018), (x, y - 0.01, 0.0), DARK, "rubber", 0.006)
            m.ring(0.034 * k, 0.007, (x, y + 0.085 * k, 0.142 * k), CREAM, "cloth", 14, 5)


@make("r-paper")
def paper(m):
    m.box((0.34, 0.26, 0.02), (0, 0, 0), WOOD, "wood", 0.006)
    sheet(m, 0.24, 0.18, (0.01, 0, 0.022), turn=6)
    lines(m, 6, 0.17, (0.01, 0, 0.026), 6)
    sheet(m, 0.2, 0.15, (-0.05, 0.02, 0.019), "#d9cda8", -14)
    m.ball(0.035, (0.13, -0.09, 0.036), STONE, "stone", 12, (1.2, 1, 0.6))


@make("r-book")
def book(m):
    for s in (-1, 1):
        m.box((0.17, 0.24, 0.018), (s * 0.088, 0, 0.0), "#5a3527", "leather", 0.006, (0, s * -5, 0))
        m.box((0.155, 0.22, 0.02), (s * 0.082, 0, 0.018), "#e3d8b8", "paper", 0.004, (0, s * -7, 0))
        lines(m, 8, 0.11, (s * 0.085, 0, 0.034 + 0.004))
    m.tube([(-0.07, -0.05, 0.05), (-0.03, 0.02, 0.06), (0.0, 0.06, 0.055)], 0.004, "#5c7c34", "plant", 5)
    for i in range(5):
        a = i / 5 * tau
        m.ball(0.013, (cos(a) * 0.016, 0.075 + sin(a) * 0.016, 0.056), "#f4f1e6", "plant", 8, (1, 1, 0.4))
    m.ball(0.007, (0, 0.075, 0.062), AMBER, "plant", 8)


@make("r-tag")
def tag(m):
    m.box((0.2, 0.1, 0.012), (0, 0, 0.012), CREAM, "paint", 0.004, (0, 0, 12))
    m.box((0.12, 0.012, 0.003), (0.012, 0.018, 0.025), DARK, "paper", 0, (0, 0, 12))
    m.box((0.09, 0.012, 0.003), (0.0, -0.012, 0.025), DARK, "paper", 0, (0, 0, 12))
    m.tube([(-0.09, -0.02, 0.02), (-0.16, -0.05, 0.03), (-0.2, 0.0, 0.015), (-0.17, 0.06, 0.012), (-0.1, 0.02, 0.02)], 0.005, ORANGE, "rubber", 6)


@make("r-cups")
def cups(m):
    m.box((0.62, 0.4, 0.05), (0, 0, 0.42), WOOD, "wood", 0.01)
    for x in (-0.26, 0.26):
        for y in (-0.15, 0.15):
            m.box((0.05, 0.05, 0.42), (x, y, 0), WOOD, "wood", 0.006)
    for x, full in ((-0.16, 1), (0.16, 0)):
        m.lathe([(0, 0.006), (0.034, 0.006), (0.045, 0.09), (0.049, 0.09), (0.039, 0), (0, 0)], (x, 0, 0.47), CREAM, "ceramic", 20)
        m.ring(0.024, 0.006, (x + 0.055, 0, 0.518), CREAM, "ceramic", 14, 6, (90, 0, 0))
        if full:
            m.cyl(0.04, 0.004, (x, 0, 0.545), "#3b2214", "wet", 18)


@make("r-key")
def key(m):
    m.ring(0.05, 0.011, (0, -0.09, 0.02), BRASS, "brass", 22, 7)
    m.tube([(0, -0.045, 0.02), (0, 0.11, 0.02)], 0.01, BRASS, "brass", 9)
    for y, w in ((0.1, 0.05), (0.075, 0.035), (0.05, 0.045)):
        m.box((w, 0.014, 0.012), (w / 2, y, 0.014), BRASS, "brass", 0.002)
    m.box((0.075, 0.045, 0.006), (0.08, -0.13, 0.012), ORANGE, "paint", 0.003, (0, 0, 30))
    lash(m, (0.03, -0.12, 0.02), 0.012, 2, ROPE)


@make("r-clock")
def clock(m):
    m.lathe([(0, 0), (0.14, 0), (0.15, 0.03), (0.15, 0.08), (0.14, 0.095), (0.128, 0.095), (0.125, 0.075), (0, 0.075)], (0, 0, 0.16), BRASS, "brass", 30, (90, 0, 0))
    m.cyl(0.124, 0.006, (0, -0.074, 0.16), "#e9e2cc", "ceramic", 28, rot=(90, 0, 0))
    for i in range(12):
        a = i / 12 * tau
        m.box((0.006, 0.004, 0.022), (sin(a) * 0.104, -0.083, 0.149 + cos(a) * 0.104), DARK, "black", 0, (0, a / tau * 360, 0))
    m.box((0.007, 0.004, 0.09), (0.0, -0.085, 0.16), DARK, "black", 0)
    m.box((0.009, 0.004, 0.062), (0.026, -0.086, 0.145), RED, "black", 0, (0, 90, 0))
    for s in (-1, 1):
        m.cyl(0.016, 0.03, (s * 0.09, -0.04, 0), BRASS, "brass", 10)


@make("r-pillow")
def pillow(m):
    m.cushion((0.52, 0.34, 0.14), (0, 0, 0), "#d9d2bd", "cloth", 0.5)
    m.blob([("ball", (0.03, 0, 0.12), 0.09, (1.3, 1, 0.25))], "#c9c0a6", "cloth", 0.016, 4, 260)
    m.box((0.08, 0.06, 0.012), (0.16, 0.12, 0.13), "#e3d8b8", "paper", 0.002, (0, 0, 24))


@make("r-jar")
def jar(m):
    m.lathe([(0, 0), (0.085, 0.004), (0.095, 0.03), (0.095, 0.2), (0.07, 0.235), (0.07, 0.26)], tint="#8fd8c8", surface="glass", seg=26)
    m.lathe([(0, 0.01), (0.083, 0.012), (0.086, 0.15), (0, 0.15)], tint="#e8b25c", surface="dim", seg=22)
    m.cyl(0.078, 0.035, (0, 0, 0.25), STEEL, "steel", 24)
    m.box((0.1, 0.004, 0.07), (0, -0.096, 0.07), "#e8dfc4", "paper", 0)
    m.box((0.06, 0.002, 0.006), (0, -0.099, 0.11), DARK, "paper", 0)


@make("r-bell")
def bell(m):
    m.box((0.13, 0.03, 0.2), (0, 0, 0), BRASS, "brass", 0.01, (-18, 0, 8))
    m.cyl(0.026, 0.016, (0, -0.01, 0.13), CREAM, "ceramic", 18, rot=(72, 0, 8))
    m.box((0.085, 0.004, 0.03), (0.005, -0.004, 0.05), "#e8dfc4", "paper", 0, (-18, 0, 8))
    m.tube([(0, 0.02, 0.02), (0.05, 0.1, 0.03), (0.16, 0.13, 0.012), (0.22, 0.06, 0.01)], 0.006, DARK, "rubber", 6)


@make("r-tomb")
def tomb(m):
    r = rnd(5)
    for i in range(16):
        a = i / 16 * tau
        m.ball(r.uniform(0.09, 0.14), (cos(a) * 0.5, sin(a) * 0.95, 0.03), STONE, "stone", 9, (1.2, 1, 0.7), (0, 0, r.uniform(0, 90)))
    m.blob([("ball", (0, 0, -0.06), 0.42, (1, 1.9, 0.42))], "#5b4a35", "stone", 0.05, 4, 500, 0.02)
    m.tube([(0, 0.8, 0), (0.01, 0.8, 0.95)], 0.035, WOOD, "bark", 9)
    m.box((0.5, 0.05, 0.17), (0, 0.76, 0.62), PALE, "wood", 0.01, (0, 5, 0))
    m.box((0.32, 0.004, 0.02), (0, 0.733, 0.71), DARK, "paper", 0, (0, 5, 0))
    for i in range(5):
        x, y = r.uniform(-0.2, 0.2), r.uniform(-0.6, 0.3)
        m.tube([(x, y, 0.1), (x + 0.01, y, 0.27)], 0.005, "#5c7c34", "plant", 5)
        for k in range(5):
            a = k / 5 * tau
            m.ball(0.024, (x + 0.01 + cos(a) * 0.028, y + sin(a) * 0.028, 0.275), "#f4f1e6", "plant", 8, (1, 1, 0.35))
        m.ball(0.013, (x + 0.01, y, 0.285), AMBER, "plant", 8)


@make("asker")
def asker(m):
    """A ring as tall as a house door, standing by itself; two worn places for two hands."""
    m.box((3.5, 0.9, 0.3), (0, 0, -0.12), "#8b877c", "concrete", 0.04)
    m.box((2.7, 0.7, 0.16), (0, 0, 0.18), "#9a958a", "concrete", 0.03)
    m.ring(1.42, 0.17, (0, 0, 1.82), STEEL, "steel", 72, 14, (90, 0, 0))
    m.ring(1.42, 0.055, (0, -0.16, 1.82), BRASS, "brass", 72, 8, (90, 0, 0))
    m.ring(1.27, 0.022, (0, -0.02, 1.82), CYAN, "glow", 72, 6, (90, 0, 0))
    m.cyl(1.24, 0.05, (0, 0.05, 1.82), "#15191a", "stone", 64, rot=(90, 0, 0))
    for i in range(12):
        a = i / 12 * tau
        m.box((0.16, 0.4, 0.2), (sin(a) * 1.42, 0, 1.82 - 0.1 + cos(a) * 1.42), "#5f6668", "iron", 0.02, (0, a / tau * 360, 0))
    for s in (-1, 1):
        m.lathe([(0, 0), (0.2, 0), (0.17, 0.06), (0.11, 0.12), (0.1, 0.82), (0.17, 0.93), (0.21, 0.96), (0.21, 1.02), (0, 1.02)], (s * 1.15, -0.78, 0.0), "#8b877c", "concrete", 24)
        m.lathe([(0, 0), (0.165, 0), (0.175, 0.012), (0.165, 0.03), (0.12, 0.018), (0, 0.012)], (s * 1.15, -0.78, 1.02), BRASS, "brass", 28)
        m.ring(0.19, 0.012, (s * 1.15, -0.78, 1.03), CYAN, "glow", 28, 6)
        m.tube([(s * 1.15, -0.65, 0.05), (s * 1.0, -0.4, 0.1), (s * 0.75, -0.1, 0.36)], 0.035, DARK, "rubber", 9)
