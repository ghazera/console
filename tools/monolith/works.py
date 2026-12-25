"""What two people build once there is current: machines, and things with wheels. Fronts face -y."""
from kit import *  # noqa: F403
from home import log, plank
from fauna import Vector
from deep import HOT

IRON, PLATE = "#5a6064", "#8d9698"


def bolts(m, pts, r=0.022, tint=BRASS):
    for p in pts:
        m.ball(r, p, tint, "brass", 7)


def feet(m, w, d, h=0.08, tint=DARK):
    for x in (-w, w):
        for y in (-d, d):
            m.box((0.13, 0.13, h), (x, y, 0), tint, "iron", 0.02)


def insulator(m, at, n=3, r=0.05):
    x, y, z = at
    for i in range(n):
        m.lathe([(0.012, 0), (r, 0.006), (r * 0.8, 0.028), (0.012, 0.032)], (x, y, z + i * 0.034), "#e9e4d6", "varnish", 14)


# --- Outside ------------------------------------------------------------------------------
@make("trough")
def trough(m):
    r = rnd(60)
    for y, a in ((-0.24, 18), (0.24, -18)):
        plank(m, 1.74, 0.34, 0.05, (0, y, 0.24), r, WOOD, (a, 0, 0))
    plank(m, 1.7, 0.05, 0.36, (0, 0, 0.22), r, DARKWOOD, (0, 0, 0))
    for x in (-0.86, 0.86):
        m.box((0.05, 0.62, 0.36), (x, 0, 0.23), WOOD, "wood", 0.012, taper=1.0)
        for y in (-0.22, 0.22):
            log(m, (x * 0.96, y * 1.35, 0), (x * 0.96, -y * 0.8, 0.62), 0.032, seg=7)
        lash(m, (x * 0.96, 0, 0.34), 0.06, 3)


@make("fence")
def fence(m):
    r = rnd(61)
    for x in (-0.94, 0, 0.94):
        log(m, (x, 0, -0.1), (x + r.uniform(-0.02, 0.02), 0, 1.24), 0.055)
    for z in (0.42, 0.84, 1.12):
        plank(m, 2.02, 0.1, 0.04, (0, -0.075, z), r, WOOD, (0, r.uniform(-1.2, 1.2), 0))
    plank(m, 1.9, 0.09, 0.035, (0, 0.075, 0.6), r, DARKWOOD, (0, 24, 0))
    for x in (-0.94, 0, 0.94):
        for z in (0.46, 0.88):
            m.ball(0.014, (x, -0.1, z), RUST, "iron", 6)


# --- Current --------------------------------------------------------------------------------
@make("pylon")
def pylon(m):
    for i, a, x, y in ring_of(3, 0.17, 0.5):
        m.tube([(x, y, 0), (x * 0.6, y * 0.6, 2.2), (x * 0.35, y * 0.35, 4.1)], 0.02, STEEL, "steel", 7, 2)
    for i in range(9):
        z = 0.3 + i * 0.44
        q = 0.17 * (1 - z / 6.3)
        for j in range(3):
            a, b = j / 3 * tau + 0.5, (j + 1) / 3 * tau + 0.5
            m.tube([(cos(a) * q, sin(a) * q, z), (cos(b) * q * 0.95, sin(b) * q * 0.95, z + 0.36)], 0.009, STEEL, "steel", 5, 1)
    m.box((0.4, 0.4, 0.08), (0, 0, 0), "#7b776d", "concrete", 0.03)
    m.box((0.62, 0.05, 0.05), (0, 0, 4.06), ORANGE, "paint", 0.01)
    for x in (-0.27, 0, 0.27):
        insulator(m, (x, 0, 4.11 + (0.05 if x == 0 else 0)), 4)
    m.box((0.18, 0.02, 0.16), (0, -0.13, 1.5), "#d8b23c", "paint", 0.004)


@make("solar")
def solar(m):
    feet(m, 0.7, 0.3)
    for x in (-0.6, 0.6):
        m.tube([(x, 0.3, 0.05), (x, 0.3, 1.12)], 0.03, STEEL, "steel", 8, 1)
        m.tube([(x, -0.32, 0.05), (x, -0.32, 0.42)], 0.03, STEEL, "steel", 8, 1)
        m.tube([(x, 0.3, 0.3), (x, -0.32, 0.12)], 0.018, STEEL, "steel", 6, 1)
    rot = (46, 0, 0)
    at = lambda u, v, w=0: (u, v * cos(0.803) - w * sin(0.803), 0.78 + v * sin(0.803) + w * cos(0.803))
    m.box((1.86, 1.02, 0.05), at(0, 0), IRON, "steel", 0.012, rot)
    for i in range(6):
        for j in range(3):
            m.box((0.285, 0.305, 0.012), at((i - 2.5) * 0.3, (j - 1) * 0.32, 0.05), "#16264a" if (i + j) % 5 else "#23406e", "crystal", 0.004, rot)
    m.box((1.86, 0.05, 0.07), at(0, -0.51), ORANGE, "paint", 0.01, rot)
    m.box((0.26, 0.12, 0.2), (0, 0.3, 0.5), CREAM, "paint", 0.02)
    insulator(m, (0, 0.3, 0.7), 4)


@make("windmill")
def windmill(m):
    for i, a, x, y in ring_of(4, 0.46, pi / 4):
        log(m, (x, y, 0), (x * 0.3, y * 0.3, 5.1), 0.055)
    for i in range(5):
        z = 0.5 + i * 0.95
        q = 0.46 * (1 - z * 0.137) * 0.72
        for s in (-1, 1):
            log(m, (-q, s * q, z), (q, s * q * 0.93, z + 0.7), 0.026, seg=6, ends=False)
            log(m, (s * q, -q, z + 0.35), (s * q * 0.93, q, z + 1.0), 0.026, seg=6, ends=False)
    lash(m, (0, 0, 5.05), 0.2, 4)
    m.cyl(0.17, 0.62, (0, 0.32, 5.6), CREAM, "paint", 20, 0.03, rot=(90, 0, 0))
    m.lathe([(0.16, 0), (0.13, 0.06), (0, 0.08)], (0, 0.32, 5.6), ORANGE, "paint", 20, (-90, 0, 0))
    m.cyl(0.12, 0.4, (0, 0, 5.08), IRON, "iron", 16)
    m.box((0.03, 0.95, 0.09), (0, 0.72, 5.56), STEEL, "steel", 0.008)
    m.box((0.02, 0.46, 0.62), (0, 1.2, 5.3), ORANGE, "paint", 0.006, taper=0.8)
    insulator(m, (0, 0, 4.72), 4, 0.06)


@make("windmill-rotor", ground=False)
def windmill_rotor(m):
    m.lathe([(0.12, 0), (0.15, 0.05), (0.11, 0.16), (0, 0.2)], (0, 0, 0), ORANGE, "paint", 20, (90, 0, 0))
    for i in range(6):
        a = i / 6 * tau
        c, s = cos(a), sin(a)
        P = lambda q, w, y=0.0: (c * q - s * w, -0.05 + y, s * q + c * w)
        m.tube([P(0.1, 0), P(1.45, 0)], [0.022, 0.012], STEEL, "steel", 6, 1)
        m.tube([P(0.35, 0.09, 0.03), P(0.9, 0.12, 0.045), P(1.5, 0.12, 0.05)], [0.13, 0.2, 0.16], CREAM if i % 2 else "#b6ab94", "paint", 9, 2, flat=0.07)
        m.tube([P(1.42, 0.12, 0.048), P(1.52, 0.12, 0.05)], 0.165, ORANGE, "paint", 9, 1, flat=0.09)
    m.ring(0.72, 0.012, (0, -0.05, 0), STEEL, "steel", 36, 5, (90, 0, 0))


@make("wheel")
def wheel(m):
    r = rnd(62)
    for s in (-1, 1):
        for y in (-0.85, 0.85):
            log(m, (s * 0.6, y, 0), (s * 0.6, 0.0, 1.34), 0.06)
        plank(m, 0.1, 0.1, 1.7, (s * 0.6, 0, 0.12), r, DARKWOOD, (0, 0, 0))
        lash(m, (s * 0.6, 0, 1.28), 0.09, 4)
        m.cyl(0.09, 0.14, (s * 0.6 - 0.07, 0, 1.2), IRON, "iron", 14, rot=(0, 90, 0))
    m.box((0.32, 0.4, 0.42), (0.6, 0, 1.3), CREAM, "paint", 0.05)
    m.box((0.34, 0.42, 0.06), (0.6, 0, 1.44), ORANGE, "paint", 0.01)
    insulator(m, (0.72, 0, 1.7), 3)


@make("wheel-rotor", ground=False)
def wheel_rotor(m):
    r = rnd(63)
    m.cyl(0.05, 1.3, (-0.65, 0, 0), STEEL, "steel", 12, rot=(0, 90, 0))
    log(m, (-0.42, 0, 0), (0.42, 0, 0), 0.13)
    for i in range(10):
        a = i / 10 * tau
        c, s = cos(a), sin(a)
        for x in (-0.36, 0.36):
            m.tube([(x, c * 0.1, s * 0.1), (x, c * 1.08, s * 1.08)], 0.032, WOOD, "wood", 6, 1)
        m.box((0.8, 0.3, 0.035), (0, c * 1.02, s * 1.02), srgb(WOOD) * r.uniform(0.7, 1.1), "wood", 0.008, (math.degrees(a), 0, 0))
    for x in (-0.36, 0.36):
        for q in (0.94, 0.55):
            m.ring(q, 0.035, (x, 0, 0), DARKWOOD, "wood", 30, 6, (0, 90, 0))
    for i in range(5):
        a = i * 1.3
        m.tube([(0.2 * (i % 3 - 1), cos(a) * 1.1, sin(a) * 1.1), (0.2 * (i % 3 - 1), cos(a) * 1.16, sin(a) * 1.16 - 0.16)], [0.02, 0.004], "#5d7030", "plant", 5, 1)


@make("generator")
def generator(m):
    m.box((1.55, 0.84, 0.12), (0, 0, 0), IRON, "iron", 0.03)
    for y in (-0.3, 0.3):
        m.box((1.5, 0.1, 0.1), (0, y, 0.1), DARK, "iron", 0.02)
    m.cyl(0.32, 0.85, (-0.5, 0, 0.6), CREAM, "paint", 28, 0.03, rot=(0, 90, 0))
    for i in range(5):
        m.ring(0.325, 0.014, (-0.4 + i * 0.16, 0, 0.6), IRON, "iron", 30, 5, (0, 90, 0))
    m.box((0.42, 0.66, 0.6), (0.46, 0, 0.18), ORANGE, "paint", 0.06)
    # The mouth of the fire box.
    m.box((0.34, 0.05, 0.26), (0.46, -0.335, 0.26), DARK, "iron", 0.02)
    for i in range(4):
        m.box((0.04, 0.02, 0.2), (0.36 + i * 0.07, -0.365, 0.29), HOT, "ember", 0.004)
    m.tube([(-0.55, 0.0, 0.85), (-0.55, 0.0, 1.3), (-0.55, 0, 1.52)], [0.075, 0.07, 0.085], RUST, "iron", 14, 2)
    m.lathe([(0.12, 0), (0.05, 0.09), (0, 0.1)], (-0.55, 0, 1.58), DARK, "iron", 14)
    m.box((0.3, 0.06, 0.3), (-0.5, -0.38, 0.78), DARK, "iron", 0.02)
    m.lathe([(0, 0), (0.06, 0), (0.068, 0.012), (0.05, 0.016)], (-0.42, -0.41, 0.96), CREAM, "dim", 16, (90, 0, 0))
    insulator(m, (-0.6, 0.22, 0.9), 4)
    bolts(m, [(x, -0.38, 0.13) for x in (-0.7, -0.25, 0.2, 0.7)])


@make("generator-wheel", ground=False)
def generator_wheel(m):
    m.ring(0.32, 0.05, (0, 0, 0), IRON, "iron", 36, 8, (0, 90, 0))
    m.cyl(0.07, 0.1, (-0.05, 0, 0), BRASS, "brass", 14, rot=(0, 90, 0))
    for i in range(5):
        a = i / 5 * tau
        m.tube([(0, 0, 0), (0, cos(a) * 0.3, sin(a) * 0.3)], [0.034, 0.024], IRON, "iron", 7, 1)
    m.box((0.06, 0.09, 0.09), (0, 0.32, -0.045), ORANGE, "paint", 0.01)


@make("battery")
def battery(m):
    feet(m, 0.36, 0.2)
    m.box((0.86, 0.56, 0.96), (0, 0, 0.08), IRON, "iron", 0.05)
    m.box((0.78, 0.04, 0.5), (0, -0.285, 0.18), CREAM, "paint", 0.03)
    m.box((0.74, 0.05, 0.2), (0, -0.285, 0.76), DARK, "iron", 0.02)
    for i in range(6):
        m.box((0.04, 0.02, 0.4), (-0.3 + i * 0.12, -0.31, 0.23), "#b9b09a", "paint", 0.006)
    m.box((0.5, 0.05, 0.05), (0, -0.31, 0.66), ORANGE, "paint", 0.01)
    for x, t in ((-0.25, RED), (0.25, TEAL)):
        m.cyl(0.05, 0.1, (x, 0, 1.03), BRASS, "brass", 14)
        m.box((0.16, 0.1, 0.04), (x, 0, 1.1), t, "paint", 0.01)
    insulator(m, (0, 0, 1.04), 6, 0.06)
    for s in (-1, 1):
        m.tube([(s * 0.43, -0.12, 0.72), (s * 0.5, -0.12, 0.8), (s * 0.5, 0.12, 0.8), (s * 0.43, 0.12, 0.72)], 0.02, STEEL, "steel", 7, 3)


@make("bulblamp")
def bulblamp(m):
    m.lathe([(0, 0), (0.17, 0.0), (0.18, 0.04), (0.06, 0.08), (0, 0.08)], tint=IRON, surface="iron", seg=22)
    m.tube([(0, 0, 0.06), (0, 0, 1.92)], 0.026, STEEL, "steel", 10, 1)
    m.lathe([(0.03, 1.9), (0.06, 1.94), (0.055, 1.99), (0.03, 2.0)], tint=BRASS, surface="brass", seg=16)
    for i in range(5):
        a = i / 5 * tau
        m.tube([(cos(a) * 0.055, sin(a) * 0.055, 1.96), (cos(a) * 0.12, sin(a) * 0.12, 2.07), (0, 0, 2.2)], 0.006, STEEL, "steel", 5, 4)
    m.lathe([(0.2, 2.17), (0.12, 2.24), (0.03, 2.27), (0, 2.27)], tint=ORANGE, surface="paint", seg=22)
    m.tube([(0.03, 0, 0.3), (0.05, 0.01, 1.0), (0.03, 0, 1.8)], 0.008, DARK, "rubber", 5)


@make("heater")
def heater(m):
    for x in (-0.4, 0.4):
        m.box((0.06, 0.32, 0.07), (x, 0, 0), DARK, "iron", 0.02)
    m.box((0.98, 0.2, 0.7), (0, 0.05, 0.07), CREAM, "paint", 0.05)
    m.box((0.84, 0.03, 0.56), (0, -0.055, 0.14), "#2a2422", "iron", 0.02)
    for i in range(7):
        m.box((0.02, 0.05, 0.56), (-0.42 + i * 0.14, -0.13, 0.14), STEEL, "steel", 0.005)
    m.box((0.94, 0.12, 0.05), (0, -0.1, 0.72), ORANGE, "paint", 0.014)
    insulator(m, (0.42, 0.08, 0.74), 2, 0.035)


@make("pump")
def pump(m):
    m.box((0.82, 0.82, 0.1), (0, 0, 0), IRON, "iron", 0.03)
    m.cyl(0.24, 0.62, (0, 0.05, 0.1), TEAL, "paint", 26, 0.03)
    m.ring(0.25, 0.026, (0, 0.05, 0.36), RUST, "iron", 28, 6)
    m.lathe([(0.24, 0), (0.12, 0.12), (0.1, 0.2), (0, 0.2)], (0, 0.05, 0.72), TEAL, "paint", 24)
    m.tube([(0.2, 0.05, 0.4), (0.4, 0.05, 0.4), (0.42, 0.05, 0.2), (0.42, 0.05, -0.05)], 0.06, STEEL, "steel", 12, 4)
    m.tube([(0, -0.18, 0.55), (0, -0.4, 0.55), (0, -0.44, 0.42)], [0.07, 0.065, 0.075], BRASS, "brass", 14, 3)
    for s in (-1, 1):
        m.box((0.05, 0.1, 0.5), (s * 0.12, 0.05, 0.62), ORANGE, "paint", 0.012)
    insulator(m, (0, 0.3, 1.1), 3, 0.045)
    m.tube([(0, 0.3, 0.1), (0, 0.3, 1.1)], 0.03, STEEL, "steel", 8, 1)
    bolts(m, [(x, y, 0.11) for x in (-0.34, 0.34) for y in (-0.34, 0.34)])


@make("pump-arm", ground=False)
def pump_arm(m):
    m.cyl(0.045, 0.32, (-0.16, 0, 0), BRASS, "brass", 14, rot=(0, 90, 0))
    m.box((0.09, 0.86, 0.09), (0, -0.05, -0.045), ORANGE, "paint", 0.02)
    m.cyl(0.13, 0.13, (-0.065, 0.36, 0), IRON, "iron", 18, 0.02, rot=(0, 90, 0))
    m.tube([(0, -0.42, 0), (0, -0.42, -0.3)], 0.018, STEEL, "steel", 7, 1)


@make("belt")
def belt(m):
    for s in (-1, 1):
        m.box((0.06, 2.0, 0.16), (s * 0.42, 0, 0.37), ORANGE if s > 0 else IRON, "paint" if s > 0 else "iron", 0.015)
        for y in (-0.8, 0.8):
            m.box((0.07, 0.08, 0.38), (s * 0.4, y, 0), IRON, "iron", 0.012)
    m.box((0.78, 2.0, 0.05), (0, 0, 0.45), "#26282b", "rubber", 0.012)
    m.box((0.78, 1.9, 0.03), (0, 0, 0.38), "#1b1c1e", "rubber", 0.01)
    for y in (-0.99, 0.99):
        m.cyl(0.055, 0.8, (-0.4, y * 0.97, 0.445), STEEL, "steel", 14, rot=(0, 90, 0))
    for i in range(5):
        m.cyl(0.03, 0.8, (-0.4, -0.7 + i * 0.35, 0.4), STEEL, "steel", 10, rot=(0, 90, 0))


@make("belt-slat", ground=False)
def belt_slat(m):
    m.box((0.74, 0.05, 0.014), (0, 0, -0.004), "#c9a13a", "paint", 0.003)


@make("drill")
def drill(m):
    for y in (-0.62, 0.62):
        m.box((1.62, 0.3, 0.14), (0, y, 0), IRON, "iron", 0.03)
    for x in (-0.66, 0.66):
        m.box((0.28, 1.5, 0.12), (x, 0, 0.01), IRON, "iron", 0.03)
        for y in (-0.62, 0.62):
            m.tube([(x, y, 0.1), (x * 0.52, y * 0.52, 2.0)], 0.055, ORANGE, "paint", 10, 1)
            m.tube([(x * 0.94, y * 0.94, 0.3), (-x * 0.72, y * 0.72, 1.2)], 0.02, STEEL, "steel", 6, 1)
    m.box((0.86, 0.86, 0.42), (0, 0, 1.96), CREAM, "paint", 0.07)
    m.box((0.9, 0.9, 0.07), (0, 0, 2.08), ORANGE, "paint", 0.02)
    m.cyl(0.24, 0.2, (0, 0, 2.36), IRON, "iron", 22, 0.03)
    insulator(m, (0, 0, 2.54), 2, 0.05)
    m.box((0.4, 0.03, 0.24), (0, -0.44, 2.05), DARK, "iron", 0.02)
    m.box((0.52, 0.5, 0.36), (0, -0.62, 0.12), WOOD, "wood", 0.03)
    for i in range(3):
        m.box((0.54, 0.02, 0.02), (0, -0.875, 0.18 + i * 0.12), DARK, "iron", 0.003)
    m.cyl(0.34, 0.05, (0, 0, 0.02), "#2b2420", "stone", 20)


@make("drill-bit", ground=False)
def drill_bit(m):
    m.cyl(0.085, 1.3, (0, 0, 0.75), STEEL, "steel", 16)
    m.lathe([(0, -0.1), (0.05, 0.02), (0.13, 0.3), (0.16, 0.7), (0.13, 0.78), (0, 0.78)], tint="#6c7274", surface="steel", seg=20)
    for k in range(2):
        pts = [(cos(k * pi + i * 0.7) * (0.06 + 0.022 * min(i, 6)), sin(k * pi + i * 0.7) * (0.06 + 0.022 * min(i, 6)), 0.0 + i * 0.075) for i in range(11)]
        m.tube(pts, [0.03] * 10 + [0.01], "#c8cdce", "steel", 6, 3, flat=0.6)
    m.ring(0.13, 0.03, (0, 0, 1.0), ORANGE, "paint", 22, 7)


@make("sensor")
def sensor(m):
    m.lathe([(0, 0), (0.18, 0.0), (0.19, 0.04), (0.05, 0.09), (0, 0.09)], tint=IRON, surface="iron", seg=20)
    m.tube([(0, 0, 0.05), (0, 0, 2.28)], 0.024, STEEL, "steel", 9, 1)
    m.box((0.14, 0.12, 0.2), (0, 0.0, 1.25), CREAM, "paint", 0.02)
    m.lathe([(0.05, 0), (0.055, 0.04), (0.03, 0.06)], (0, 0, 2.27), BRASS, "brass", 16)


@make("sensor-eye", ground=False)
def sensor_eye(m):
    m.ball(0.12, (0, 0, 0), CREAM, "paint", 22)
    m.lathe([(0.03, 0), (0.075, 0.0), (0.085, 0.03), (0.06, 0.04)], (0, -0.095, 0), DARK, "iron", 20, (90, 0, 0))
    m.box((0.25, 0.1, 0.02), (0, -0.05, 0.1), ORANGE, "paint", 0.008, (12, 0, 0))
    m.tube([(0, 0.02, 0.11), (0, 0.03, 0.24)], 0.006, STEEL, "steel", 5, 1)


@make("turret")
def turret(m):
    for i, a, x, y in ring_of(3, 0.4, pi / 6):
        m.tube([(0, 0, 0.75), (x * 0.7, y * 0.7, 0.42), (x, y, 0.02)], [0.055, 0.05, 0.045], IRON, "iron", 9, 3)
        m.lathe([(0, 0), (0.09, 0), (0.08, 0.04), (0, 0.05)], (x, y, 0), DARK, "rubber", 14)
    m.cyl(0.13, 0.5, (0, 0, 0.62), CREAM, "paint", 20, 0.02)
    m.ring(0.14, 0.022, (0, 0, 0.84), ORANGE, "paint", 22, 6)
    m.lathe([(0.2, 1.1), (0.22, 1.14), (0.2, 1.2), (0, 1.2)], tint=STEEL, surface="steel", seg=24)
    insulator(m, (0, 0.4, 0.78), 3, 0.045)
    m.tube([(0, 0.1, 0.7), (0, 0.4, 0.78)], 0.02, STEEL, "steel", 6, 1)


@make("turret-head", ground=False)
def turret_head(m):
    m.box((0.34, 0.5, 0.28), (0, 0.02, -0.12), CREAM, "paint", 0.05)
    m.box((0.36, 0.14, 0.3), (0, 0.12, -0.13), ORANGE, "paint", 0.02)
    m.box((0.07, 0.95, 0.06), (0, -0.42, 0.0), IRON, "iron", 0.012)
    for s in (-1, 1):
        # The bow of it.
        m.tube([(0, -0.76, 0.03), (s * 0.24, -0.7, 0.03), (s * 0.4, -0.54, 0.03)], [0.03, 0.024, 0.012], STEEL, "steel", 8, 4)
        m.tube([(s * 0.4, -0.54, 0.03), (0, -0.2, 0.06)], 0.005, ROPE, "cloth", 4, 1)
        m.box((0.02, 0.4, 0.34), (s * 0.235, -0.02, -0.1), PLATE, "steel", 0.008, (0, s * 7, 0))
    m.lathe([(0, 0.02), (0.035, 0.02), (0.045, 0), (0.036, 0.03)], (0.09, -0.24, 0.06), DARK, "iron", 16, (90, 0, 0))
    m.ball(0.028, (0.09, -0.245, 0.06), "#ff6a4a", "glow", 10)
    m.box((0.16, 0.2, 0.3), (0, 0.1, 0.14), WOOD, "wood", 0.015)
    for i in range(4):
        m.tube([(-0.045 + i * 0.03, 0.1, 0.4), (-0.045 + i * 0.03, 0.1, 0.56)], 0.007, WOOD, "wood", 5, 1)


@make("keeper")
def keeper(m):
    m.box((0.72, 0.72, 0.1), (0, 0, 0), IRON, "iron", 0.03)
    m.lathe([(0.3, 0.1), (0.32, 0.4), (0.26, 0.62), (0.14, 0.72), (0.12, 0.84), (0, 0.84)], tint=CREAM, surface="paint", seg=28)
    m.ring(0.31, 0.022, (0, 0, 0.3), "#c94a3a", "paint", 30, 6)
    m.box((0.16, 0.02, 0.05), (0, -0.315, 0.48), "#c94a3a", "paint", 0.004, (-14, 0, 0))
    m.box((0.05, 0.02, 0.16), (0, -0.31, 0.425), "#c94a3a", "paint", 0.004, (-14, 0, 0))
    m.tube([(0, 0.25, 0.15), (0, 0.34, 0.5), (0, 0.34, 0.74)], 0.02, STEEL, "steel", 7, 3)
    insulator(m, (0, 0.34, 0.72), 2, 0.04)


@make("keeper-arm", ground=False)
def keeper_arm(m):
    m.ball(0.09, (0, 0, 0), ORANGE, "paint", 16)
    m.tube([(0, 0, 0.02), (0, -0.05, 0.4)], [0.045, 0.036], CREAM, "paint", 10, 2)
    m.ball(0.055, (0, -0.05, 0.42), ORANGE, "paint", 14)
    m.tube([(0, -0.05, 0.42), (0, -0.42, 0.52)], [0.034, 0.026], STEEL, "steel", 9, 2)
    m.ball(0.04, (0, -0.42, 0.52), IRON, "iron", 12)
    for i in range(3):
        a = i / 3 * tau
        m.tube([(0, -0.42, 0.52), (cos(a) * 0.06, -0.5, 0.52 + sin(a) * 0.06), (cos(a) * 0.02, -0.6, 0.5 + sin(a) * 0.02)], [0.012, 0.01, 0.003], STEEL, "steel", 6, 3)
    m.lathe([(0, 0), (0.05, 0), (0.06, 0.05), (0.03, 0.09), (0, 0.09)], (0, -0.2, 0.52), "#5fd08a", "glass", 14)


# --- Things that carry two people ----------------------------------------------------------------
@make("raft", ground=False)
def raft(m):
    """Six logs, four drums. The water line is at zero."""
    r = rnd(70)
    for i in range(7):
        x = (i - 3) * 0.32
        log(m, (x + r.uniform(-0.02, 0.02), -1.62 - 0.12 * (i % 2), 0.1), (x + r.uniform(-0.02, 0.02), 1.55 + 0.14 * (i % 2), 0.1), 0.15)
    for y in (-1.15, 0, 1.15):
        log(m, (-1.12, y, 0.27), (1.12, y, 0.27), 0.05)
        for i in range(0, 7, 2):
            lash(m, ((i - 3) * 0.32, y, 0.2), 0.12, 2, axis=(90, 0, 0))
    for s in (-1, 1):
        for y in (-0.85, 0.75):
            m.cyl(0.22, 0.85, (s * 1.16, y + 0.42, 0.02), (ORANGE, TEAL, CREAM, RUST)[(y > 0) * 2 + (s > 0)], "paint", 20, 0.03, rot=(90, 0, 0))
            for d in (-0.2, 0.2):
                m.ring(0.225, 0.018, (s * 1.16, y + d, 0.02), IRON, "iron", 22, 5, (90, 0, 0))
    for y in (-0.62, 0.78):
        m.cushion((0.62, 0.44, 0.1), (0, y, 0.26), LEATHER, "leather")
    m.tube([(0.78, 1.4, 0.3), (0.82, 1.42, 1.5)], 0.03, WOOD, "bark", 7, 1)
    m.box((0.02, 0.4, 0.26), (0.82, 1.62, 1.2), ORANGE, "cloth", 0.004)
    m.tube([(-0.4, -1.62, 0.26), (0, -1.86, 0.4), (0.4, -1.62, 0.26)], 0.03, ROPE, "cloth", 7, 4)


@make("cart", ground=False)
def cart(m):
    r = rnd(71)
    for i in range(5):
        plank(m, 0.19, 0.045, 1.3, ((i - 2) * 0.2, 0.08, 0.5), r, WOOD, (0, 0, 0))
    for s in (-1, 1):
        for z in (0.56, 0.78):
            plank(m, 0.04, 0.17, 1.3, (s * 0.5, 0.08, z), r, WOOD, (0, 0, 0))
        for y in (-0.5, 0.08, 0.66):
            m.box((0.055, 0.07, 0.52), (s * 0.535, y, 0.46), DARKWOOD, "wood", 0.01)
        m.tube([(s * 0.4, 0.6, 0.46), (s * 0.4, -0.7, 0.48), (s * 0.34, -1.45, 0.86)], 0.034, WOOD, "bark", 9, 3)
    for y in (-0.58, 0.74):
        for z in (0.56, 0.78):
            plank(m, 1.0, 0.17, 0.04, (0, y, z), r, WOOD, (0, 0, 0))
    m.tube([(-0.34, -1.42, 0.85), (0.34, -1.42, 0.85)], 0.026, STEEL, "steel", 9, 1)
    for x in (-0.18, 0.18):
        m.cyl(0.034, 0.16, (x - 0.08, -1.42, 0.85), LEATHER, "leather", 10, rot=(0, 90, 0))
    m.cyl(0.035, 1.2, (-0.6, 0, 0.42), IRON, "iron", 12, rot=(0, 90, 0))
    for s in (-1, 1):
        m.tube([(s * 0.3, -0.45, 0.48), (s * 0.3, -0.5, 0.05)], 0.026, WOOD, "bark", 7, 1)


def wheel_of(m, q, w, spokes, rim, tyre):
    m.ring(q - w * 0.42, w * 0.42, (0, 0, 0), tyre, "rubber", 40, 10, (0, 90, 0))
    m.ring(q * 0.78, 0.022, (0, 0, 0), rim, "paint", 32, 6, (0, 90, 0))
    m.cyl(0.07, w * 1.15, (-w * 0.57, 0, 0), IRON, "iron", 16, rot=(0, 90, 0))
    m.lathe([(0, 0.03), (0.045, 0.02), (0.05, 0)], (w * 0.58, 0, 0), BRASS, "brass", 14, (0, 90, 0))
    for i in range(spokes):
        a = i / spokes * tau
        m.tube([(0, cos(a) * 0.05, sin(a) * 0.05), (0, cos(a) * q * 0.78, sin(a) * q * 0.78)], 0.017, rim, "paint", 6, 1)


@make("cart-wheel", ground=False)
def cart_wheel(m):
    wheel_of(m, 0.42, 0.11, 8, ORANGE, DARK)


@make("buggy-wheel", ground=False)
def buggy_wheel(m):
    m.ring(0.32, 0.13, (0, 0, 0), "#1d1e20", "rubber", 34, 12, (0, 90, 0))
    for i in range(18):
        a = i / 18 * tau
        for s in (-1, 1):
            m.box((0.11, 0.07, 0.035), (s * 0.055, cos(a + s * 0.08) * 0.435, sin(a + s * 0.08) * 0.435), "#1d1e20", "rubber", 0.008, (math.degrees(a) - 90, 0, s * 12))
    m.lathe([(0, 0.09), (0.09, 0.09), (0.16, 0.05), (0.24, 0.09), (0.26, 0.07), (0.25, -0.09), (0, -0.09)], tint=CREAM, surface="paint", seg=28, rot=(0, 90, 0))
    for i in range(5):
        a = i / 5 * tau
        m.ball(0.018, (0.095, cos(a) * 0.12, sin(a) * 0.12), BRASS, "brass", 7)


@make("buggy", ground=False)
def buggy(m):
    """A cage, four wheels, and a stove for an engine."""
    m.box((1.24, 1.9, 0.07), (0, 0.0, 0.3), IRON, "iron", 0.02)
    m.box((1.0, 0.62, 0.3), (0, -1.12, 0.42), ORANGE, "paint", 0.08, (-7, 0, 0), taper=0.86)
    m.box((0.24, 0.6, 0.02), (0, -1.12, 0.725), CREAM, "paint", 0.004, (-7, 0, 0))
    m.box((1.12, 0.07, 0.16), (0, -1.5, 0.36), IRON, "iron", 0.03)
    for s in (-1, 1):
        # Tubes of the cage.
        m.tube([(s * 0.52, -1.36, 0.42), (s * 0.66, -0.78, 0.72), (s * 0.6, -0.36, 1.5), (s * 0.58, 0.42, 1.58), (s * 0.62, 0.96, 0.98), (s * 0.52, 1.32, 0.62)], 0.034, CREAM, "paint", 9, 5)
        m.tube([(s * 0.66, -0.78, 0.7), (s * 0.7, 0.1, 0.62), (s * 0.62, 0.98, 0.96)], 0.03, CREAM, "paint", 9, 4)
        m.tube([(s * 0.58, 0.42, 1.56), (s * 0.64, 0.5, 0.36)], 0.028, CREAM, "paint", 8, 1)
        m.box((0.1, 1.2, 0.2), (s * 0.64, 0.0, 0.3), ORANGE, "paint", 0.03)
        # Seats.
        m.cushion((0.48, 0.48, 0.12), (s * 0.42, 0.12, 0.34), LEATHER, "leather")
        m.cushion((0.46, 0.13, 0.62), (s * 0.42, 0.4, 0.42), LEATHER, "leather", rot=(-12, 0, 0))
        # Arms of the wheels.
        for y, z in ((-1.08, 0.42), (1.02, 0.46)):
            m.tube([(s * 0.4, y + 0.1, 0.36), (s * 0.76, y, z)], 0.036, IRON, "iron", 8, 1)
            m.tube([(s * 0.5, y * 0.9, 0.72), (s * 0.72, y, z)], 0.024, STEEL, "steel", 8, 1)
            for i in range(5):
                a = Vector((s * 0.5, y * 0.9, 0.72)).lerp(Vector((s * 0.72, y, z)), 0.2 + i * 0.13)
                m.ring(0.045, 0.011, a, ORANGE, "paint", 12, 5, (0, s * 40, 0))
        # A guard bent over each front wheel.
        for i in range(7):
            t = math.radians(20 + i * 23)
            m.box((0.32, 0.225, 0.025), (s * 0.83, -1.08 - cos(t) * 0.53, 0.42 + sin(t) * 0.53), ORANGE, "paint", 0.008, (90 - math.degrees(t), 0, 0))
        m.lathe([(0, 0.02), (0.07, 0.015), (0.1, 0), (0.11, 0.03), (0.06, 0.1)], (s * 0.32, -1.46, 0.6), DARK, "iron", 20, (90, 0, 0))
        m.ball(0.072, (s * 0.32, -1.455, 0.6), "#ffe3b0", "dim", 14, (1, 0.4, 1))
    for y, z in ((-0.36, 1.5), (0.42, 1.58)):
        m.tube([(-0.6, y, z), (0.6, y, z)], 0.032, CREAM, "paint", 9, 1)
    m.box((1.1, 0.72, 0.03), (0, 0.04, 1.56), TEAL, "paint", 0.012, (5, 0, 0))
    m.box((1.1, 0.1, 0.16), (0, -0.72, 0.78), DARK, "iron", 0.03)
    for i in range(3):
        m.lathe([(0, 0), (0.04, 0), (0.046, 0.01), (0.034, 0.014)], (0.1 + i * 0.13, -0.665, 0.87), CREAM, "dim", 14, (-90, 0, 0))
    m.tube([(-0.42, -0.7, 0.8), (-0.42, -0.46, 0.92)], 0.022, STEEL, "steel", 8, 1)
    # Behind: the stove, its flue, and the tray.
    m.cyl(0.24, 0.6, (-0.3, 0.86, 0.6), RUST, "iron", 22, 0.03, rot=(0, 90, 0))
    m.box((0.28, 0.04, 0.12), (0, 0.63, 0.55), HOT, "ember", 0.01)
    m.tube([(-0.2, 0.92, 0.8), (-0.24, 1.0, 1.3), (-0.24, 1.08, 1.5)], [0.06, 0.055, 0.07], RUST, "iron", 12, 3)
    m.box((1.0, 0.62, 0.05), (0, 1.1, 0.72), IRON, "iron", 0.015)
    for s in (-1, 1):
        m.box((0.04, 0.62, 0.14), (s * 0.5, 1.1, 0.74), ORANGE, "paint", 0.01)
    m.box((1.0, 0.04, 0.14), (0, 1.41, 0.74), ORANGE, "paint", 0.01)


@make("buggy-helm", ground=False)
def buggy_helm(m):
    """Turns about its own axis, which is z here before the game leans it."""
    m.ring(0.16, 0.018, (0, 0, 0), DARK, "rubber", 30, 8, (90, 0, 0))
    for i in range(3):
        a = i / 3 * tau + pi / 6
        m.tube([(0, 0, 0), (cos(a) * 0.155, 0, sin(a) * 0.155)], 0.012, STEEL, "steel", 6, 1)
    m.lathe([(0, 0.02), (0.035, 0.016), (0.04, 0), (0, 0)], (0, 0, 0), ORANGE, "paint", 14, (-90, 0, 0))


@make("parcel", ground=False)
def parcel(m):
    m.box((0.46, 0.38, 0.3), (0, 0, 0), "#a98a63", "wood", 0.02)
    for x in (-0.13, 0.13):
        m.box((0.05, 0.395, 0.312), (x, 0, -0.006), DARK, "cloth", 0.006)
    m.box((0.14, 0.008, 0.1), (0, -0.194, 0.1), CREAM, "paper", 0)


@make("paddle", ground=False)
def paddle(m):
    """One for two. A blade at each end; it lies along x, held in the middle."""
    m.tube([(-0.95, 0, 0), (0.95, 0, 0)], 0.019, WOOD, "wood", 9, 1)
    for s in (-1, 1):
        m.box((0.36, 0.022, 0.17), (s * 1.08, 0, -0.085), DARKWOOD, "wood", 0.01)
        m.box((0.05, 0.026, 0.175), (s * 1.24, 0, -0.0875), ORANGE, "paint", 0.004)
        m.tube([(s * 0.24, 0, 0), (s * 0.12, 0, 0)], 0.024, LEATHER, "leather", 9, 1)
