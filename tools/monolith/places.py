"""What the builders left: furniture, machines, and the stones around them. Fronts face -y."""
from kit import *  # noqa: F403


def screen(m, w, h, at, rot=(0, 0, 0), tint=AMBER, frame=DARK, bone=None):
    x, y, z = at
    m.box((w + 0.07, 0.07, h + 0.07), (x, y, z), frame, "paint", 0.018, rot, bone=bone)
    a, c = math.radians(rot[0]), math.radians(rot[2])
    # The glass sits a little in front of its frame.
    ny, nz = -cos(a), -sin(a)
    ox, oy = -ny * -sin(c) if c else 0, ny * cos(c)
    m.box((w, 0.012, h), (x + (sin(c) * 0.034 if c else 0) + ox * 0, y + oy * 0.034 - sin(a) * 0.035 * -1 * 0, z + nz * 0.034 + 0.035), tint, "dim", 0.01, rot, bone=bone)


def knobs(m, x0, x1, y, z, n, tilt=0, r=None, bone=None):
    r = r or rnd(n)
    for i in range(n):
        x = x0 + (x1 - x0) * i / max(1, n - 1)
        k = r.randrange(3)
        if k == 0:
            m.cyl(0.02, 0.025, (x, y, z), CREAM, "ceramic", 10, 0.004, rot=(tilt, 0, 0), bone=bone)
        elif k == 1:
            m.box((0.035, 0.035, 0.014), (x, y, z), (RED, AMBER, CYAN)[r.randrange(3)], "dim", 0.004, (tilt, 0, 0), bone=bone)
        else:
            m.cyl(0.006, 0.05, (x, y, z), STEEL, "steel", 6, 0.001, rot=(tilt + 15, 0, 0), bone=bone)


# --- Rooms ------------------------------------------------------------------------------
@make("bunk")
def bunk(m):
    for x in (-0.42, 0.42):
        for y in (-0.95, 0.95):
            m.box((0.05, 0.05, 0.62), (x, y, 0), TEAL, "paint", 0.01)
        m.box((0.05, 1.9, 0.08), (x, 0, 0.26), TEAL, "paint", 0.01)
    for y in (-0.95, 0.95):
        m.box((0.84, 0.03, 0.26), (0, y, 0.34), TEAL, "paint", 0.02)
    m.cushion((0.8, 1.8, 0.16), (0, 0, 0.3), "#8d8570", "cloth", 0.25, rough=0.05)
    m.cushion((0.78, 0.9, 0.07), (0.05, -0.4, 0.44), "#8a4a2c", "cloth", 0.2, (2, 3, 4), 0.07)
    m.cushion((0.5, 0.3, 0.12), (-0.05, 0.72, 0.44), "#a59c84", "cloth", 0.7, (0, 0, 12))


@make("desk")
def desk(m):
    m.box((1.5, 0.7, 0.05), (0, 0, 0.72), "#a58a63", "varnish", 0.015)
    for x in (-0.68, 0.68):
        m.box((0.05, 0.62, 0.72), (x, 0, 0), CREAM, "paint", 0.012)
    m.box((0.42, 0.6, 0.44), (0.44, 0, 0.27), CREAM, "paint", 0.015)
    for i in range(3):
        m.box((0.38, 0.02, 0.12), (0.44, -0.31, 0.29 + i * 0.14), "#b8af96", "paint", 0.008)
        m.box((0.1, 0.02, 0.015), (0.44, -0.325, 0.35 + i * 0.14), DARK, "iron", 0.003)
    m.box((0.46, 0.34, 0.34), (-0.36, 0.08, 0.77), CREAM, "paint", 0.05)
    m.box((0.36, 0.02, 0.25), (-0.36, -0.092, 0.82), "#16201f", "glass", 0.02)
    m.box((0.42, 0.16, 0.03), (-0.36, -0.2, 0.77), "#b8af96", "paint", 0.008)
    for i in range(3):
        m.box((0.2, 0.28, 0.008), (0.2 + i * 0.01, -0.02, 0.77 + i * 0.008), "#cfc7ad", "paper", 0, (0, 0, i * 13 - 9))
    m.lathe([(0.03, 0), (0.035, 0.08), (0.03, 0.08), (0, 0.01)], (0.58, 0.2, 0.77), ORANGE, "ceramic", 14)


@make("locker")
def locker(m):
    m.box((0.9, 0.48, 1.86), (0, 0.01, 0.04), TEAL, "paint", 0.02)
    for x in (-0.225, 0.225):
        a = 0 if x < 0 else -24
        m.box((0.42, 0.025, 1.74), (x + (0.06 if a else 0), -0.25 - (0.08 if a else 0), 0.1), "#4d8b86", "paint", 0.012, (0, 0, a))
        for i in range(4):
            m.box((0.24, 0.03, 0.014), (x + (0.06 if a else 0), -0.255 - (0.08 if a else 0), 1.5 + i * 0.05), DARK, "iron", 0.002, (0, 0, a))
        m.box((0.03, 0.05, 0.14), (x - 0.12, -0.27, 0.95), STEEL, "steel", 0.006)
    m.box((0.5, 0.36, 0.1), (0.1, 0.02, 1.9), "#8d8570", "cloth", 0.03, (0, 0, 9))


def capsule_bed(m, opened):
    m.lathe([(0.78, 0), (0.8, 0.08), (0.7, 0.16), (0.62, 0.3), (0, 0.3)], tint=CREAM, surface="paint", seg=30, scale=(1, 0.8, 1))
    m.ring(0.72, 0.035, (0, 0, 0.18), ORANGE, "paint", 34, 8)
    m.box((1.1, 0.3, 2.3), (0, 0.4, 0.1), CREAM, "paint", 0.12)
    m.box((0.8, 0.12, 1.95), (0, 0.24, 0.3), "#3d4442", "leather", 0.05)
    for i in range(5):
        m.cushion((0.62, 0.12, 0.33), (0, 0.17, 0.36 + i * 0.36), "#59605a", "leather", 0.5)
    for s in (-1, 1):
        m.tube([(s * 0.56, 0.34, 0.2), (s * 0.66, 0.1, 0.5), (s * 0.67, 0.08, 1.6), (s * 0.5, 0.24, 2.3)], 0.05, "#b7b098", "paint", 10)
        m.tube([(s * 0.42, 0.5, 2.2), (s * 0.5, 0.62, 2.6), (s * 0.2, 0.55, 2.9)], 0.06, DARK, "rubber", 9)
    m.box((0.36, 0.08, 0.2), (0, 0.24, 2.18), DARK, "paint", 0.02)
    m.box((0.26, 0.02, 0.1), (0, 0.195, 2.23), CYAN if opened else "#2a2f2e", "dim" if opened else "black", 0.008)
    glass = [(0.6, 0.0), (0.62, 0.5), (0.6, 1.4), (0.42, 1.85), (0.1, 1.95)]
    if not opened:
        m.lathe(glass, (0, 0.18, 0.3), "#9fc4b8", "glass", 26, scale=(1, 0.86, 1))
        # Whatever slept in this one did not wake up.
        for a, b, r in (((-0.25, -0.25, 0.4), (0.1, -0.33, 1.4), 0.03), ((0.2, -0.24, 0.3), (0.3, -0.26, 1.1), 0.024)):
            m.tube([a, [(p + q) / 2 + 0.05 for p, q in zip(a, b)], b], r, "#5d6e39", "plant", 6)
    else:
        m.lathe(glass, (-1.05, -0.25, 0.42), "#9fc4b8", "glass", 26, (12, -10, 70), (1, 0.86, 1))


@make("pod")
def pod(m):
    capsule_bed(m, False)


@make("podopen")
def podopen(m):
    capsule_bed(m, True)


@make("console")
def console(m):
    m.box((2.4, 0.62, 0.72), (0, 0.08, 0), CREAM, "paint", 0.05)
    m.box((2.3, 0.5, 0.08), (0, -0.04, 0.68), "#4b5a58", "paint", 0.02, (18, 0, 0))
    m.box((2.4, 0.2, 0.62), (0, 0.3, 0.7), CREAM, "paint", 0.05)
    for x, w, c in ((-0.78, 0.5, AMBER), (0, 0.7, CYAN), (0.8, 0.5, AMBER)):
        m.box((w + 0.06, 0.04, 0.4), (x, 0.195, 0.82), DARK, "paint", 0.02)
        m.box((w, 0.02, 0.32), (x, 0.17, 0.86), srgb(c) * 0.55, "dim", 0.012)
    for row in range(2):
        knobs(m, -1.0, 1.0, -0.13 + row * 0.13, 0.755 + row * 0.042, 13, 18, rnd(row + 5))
    for x in (-1.0, -0.34, 0.34, 1.0):
        m.box((0.05, 0.03, 0.55), (x, -0.235, 0.1), ORANGE, "paint", 0.01)
    m.tube([(1.1, 0.35, 0.3), (1.35, 0.4, 0.1), (1.7, 0.3, 0.03)], 0.05, DARK, "rubber", 8)


@make("terminal")
def terminal(m):
    m.box((0.5, 0.4, 0.12), (0, 0.02, 0), "#6d7370", "iron", 0.03)
    m.box((0.3, 0.24, 0.8), (0, 0.06, 0.1), CREAM, "paint", 0.04, taper=0.9)
    m.box((0.64, 0.42, 0.44), (0, 0.02, 0.86), CREAM, "paint", 0.07, (-14, 0, 0))
    m.box((0.5, 0.03, 0.3), (0, -0.2, 0.96), "#0d1716", "black", 0.03, (-14, 0, 0))
    for i in range(5):
        m.box((0.4 * (0.5 + 0.5 * abs(sin(i * 2.1))), 0.006, 0.016), (-0.04, -0.212 + i * 0.011, 1.01 + i * 0.044), CYAN, "glow", 0, (-14, 0, 0))
    m.box((0.52, 0.2, 0.05), (0, -0.23, 0.8), "#b8af96", "paint", 0.015, (14, 0, 0))
    knobs(m, -0.2, 0.2, -0.25, 0.855, 7, 14)
    m.tube([(0.22, 0.1, 1.28), (0.24, 0.12, 1.55), (0.26, 0.12, 1.72)], [0.012, 0.008, 0.004], STEEL, "steel", 6)
    m.ball(0.022, (0.26, 0.12, 1.73), ORANGE, "glow", 10)


@make("crate")
def crate(m):
    m.box((1.08, 0.66, 0.42), (0, 0, 0.04), "#5e6b4a", "paint", 0.04)
    for x in (-0.42, 0.42):
        m.box((0.1, 0.7, 0.46), (x, 0, 0.01), "#4c5439", "paint", 0.02)
    m.box((0.32, 0.03, 0.2), (0, -0.335, 0.14), CREAM, "paint", 0.01)
    m.box((0.22, 0.012, 0.04), (0, -0.352, 0.22), ORANGE, "paint", 0.002)
    for x in (-0.55, 0.55):
        m.tube([(x, -0.14, 0.32), (x * 1.09, -0.12, 0.3), (x * 1.09, 0.12, 0.3), (x, 0.14, 0.32)], 0.014, STEEL, "steel", 7)


@make("crate-lid")
def crate_lid(m):
    """Hinged at its back edge, at the origin."""
    m.box((1.1, 0.68, 0.16), (0, -0.34, 0), "#66744f", "paint", 0.045)
    for x in (-0.42, 0.42):
        m.box((0.1, 0.71, 0.19), (x, -0.34, 0), "#4c5439", "paint", 0.02)
        m.box((0.09, 0.03, 0.12), (x, -0.7, -0.05), STEEL, "steel", 0.01)
    m.box((0.14, 0.02, 0.05), (0, -0.69, 0.05), AMBER, "glow", 0.006)


@make("lever")
def lever(m):
    m.box((0.7, 0.6, 0.12), (0, 0, 0), "#6d7370", "iron", 0.03)
    m.box((0.46, 0.4, 0.72), (0, 0.02, 0.1), CREAM, "paint", 0.05, taper=0.88)
    for i in range(5):
        m.box((0.47, 0.405, 0.03), (0, 0.02, 0.14 + i * 0.075), ORANGE if i % 2 == 0 else DARK, "paint", 0.004, taper=0.995)
    for s in (-1, 1):
        m.lathe([(0, 0), (0.17, 0), (0.17, 0.05), (0, 0.05)], (s * 0.13 - 0.025, 0, 0.86), STEEL, "iron", 22, (0, 90, 0))
    m.ball(0.035, (0, -0.16, 0.66), RED, "dim", 12)


@make("lever-arm")
def lever_arm(m):
    """Turns around the origin; stands up at rest."""
    m.box((0.06, 0.09, 0.62), (0, 0, -0.05), STEEL, "steel", 0.015)
    m.cyl(0.035, 0.44, (-0.22, 0, 0.6), ORANGE, "rubber", 14, rot=(0, 90, 0))
    m.cyl(0.07, 0.2, (-0.1, 0, 0), DARK, "iron", 16, rot=(0, 90, 0))


@make("socket")
def socket(m):
    m.box((1.0, 0.3, 1.3), (0, 0.1, 0), CREAM, "paint", 0.05)
    for s in (-1, 1):
        m.tube([(s * 0.35, 0.05, 1.3), (s * 0.4, 0.1, 1.9), (s * 0.7, 0.2, 2.4)], 0.07, DARK, "rubber", 9)
    m.lathe([(0.24, 0), (0.24, 0.05), (0.16, 0.06), (0.14, -0.02), (0, -0.02)], (0, -0.06, 0.8), DARK, "iron", 24, (90, 0, 0))
    m.box((0.3, 0.02, 0.06), (0, -0.06, 0.34), RED, "dim", 0.01)


@make("cell")
def cell(m):
    """The pedestal; the cell itself is an item floating above."""
    m.lathe([(0.62, 0), (0.62, 0.1), (0.44, 0.16), (0.34, 0.5), (0.4, 0.86), (0.46, 0.92), (0.44, 0.98), (0.26, 0.98), (0.24, 0.9), (0, 0.9)], tint=CREAM, surface="paint", seg=32)
    m.ring(0.35, 0.02, (0, 0, 0.94), CYAN, "glow", 32, 6)
    for i, a, x, y in ring_of(4, 0.5, pi / 4):
        m.box((0.12, 0.24, 0.9), (x, y, 0), "#6d7370", "iron", 0.03, (0, 0, math.degrees(a) + 90), taper=0.7)
    for i, a, x, y in ring_of(3, 0.36):
        m.tube([(x, y, 0.96), (x * 1.25, y * 1.25, 1.2), (x * 0.85, y * 0.85, 1.42)], [0.03, 0.026, 0.012], STEEL, "steel", 8)


@make("forecast")
def forecast(m):
    """Stands on the console: a barometer as big as a window."""
    m.lathe([(0, 0), (0.62, 0), (0.66, 0.06), (0.6, 0.13), (0.55, 0.13), (0.54, 0.05), (0, 0.05)], (0, 0.1, 1.95), CREAM, "paint", 40, (90, 0, 0))
    m.lathe([(0, 0), (0.53, 0)], (0, 0.045, 1.95), srgb(AMBER) * 0.5, "dim", 36, (90, 0, 0))
    for i in range(12):
        a = pi * (0.1 + 0.8 * i / 11)
        m.box((0.02, 0.01, 0.09), (cos(a) * 0.42, 0.03, 1.95 + sin(a) * 0.42 - 0.04), DARK, "paint", 0.002, (0, 90 - math.degrees(a), 0))
    m.box((0.02, 0.012, 0.4), (0, 0.02, 1.95), RED, "paint", 0.004, (0, 34, 0))
    m.box((0.2, 0.12, 0.5), (0, 0.18, 1.28), "#6d7370", "iron", 0.02)
    for s in (-1, 1):
        m.lathe([(0.02, 0), (0.05, 0.05), (0.16, 0.2), (0.17, 0.2), (0.05, 0.02)], (s * 0.95, 0.0, 1.62), ORANGE, "paint", 20, (90, 0, 0))


@make("lamp")
def lamp(m):
    """Hangs from its origin."""
    m.tube([(0, 0, 0), (0, 0, -0.35)], 0.014, DARK, "rubber", 7)
    m.lathe([(0.03, -0.3), (0.06, -0.38), (0.34, -0.52), (0.36, -0.56), (0.33, -0.55), (0.05, -0.41)], tint=ORANGE, surface="paint", seg=28)
    m.ball(0.1, (0, 0, -0.5), AMBER, "glow", 14)


@make("lamppost")
def lamppost(m):
    m.lathe([(0.24, 0), (0.24, 0.12), (0.15, 0.2), (0.11, 0.5), (0.085, 4.4), (0, 4.4)], tint="#6f7a76", surface="iron", seg=16)
    m.tube([(0, 0, 4.3), (0, -0.05, 4.9), (0, -0.7, 5.15), (0, -1.2, 5.0)], [0.075, 0.07, 0.055, 0.05], "#6f7a76", "iron", 10)
    m.lathe([(0.05, 0.1), (0.12, 0.05), (0.38, -0.08), (0.4, -0.14), (0.34, -0.12), (0, -0.04)], (0, -1.25, 5.0), CREAM, "paint", 26)
    m.ball(0.13, (0, -1.25, 4.9), AMBER, "dim", 14, (1, 1, 0.6))
    for i in range(4):
        m.tube([(0.09, 0, 0.5 + i), (-0.05, -0.1, 0.8 + i), (-0.08, 0.06, 1.1 + i), (0.09, 0, 1.5 + i)], 0.018, "#4c5b2b", "plant", 5)


@make("dish")
def dish(m):
    m.lathe([(0.7, 0), (0.6, 0.3), (0.45, 1.4), (0, 1.4)], tint="#6f7a76", surface="iron", seg=20)
    prof = [(0, 0), (1.4, 0.22), (2.8, 0.85), (4.2, 1.95), (4.25, 1.98), (2.8, 0.93), (1.4, 0.3), (0, 0.08)]
    m.lathe(prof, (0, -0.35, 1.7), CREAM, "paint", 40, (62, 0, 0))
    a = math.radians(62)
    tip = (0, -0.35 - sin(a) * 3.4, 1.7 + cos(a) * 3.4)
    for i in range(3):
        t = i / 3 * tau + 0.5
        p = (cos(t) * 3.2, sin(t) * 3.2, 1.2)
        m.tube([(p[0], -0.35 + p[1] * cos(a) - p[2] * sin(a), 1.7 + p[1] * sin(a) + p[2] * cos(a)), tip], 0.05, STEEL, "steel", 7, 1)
    m.ball(0.24, tip, ORANGE, "paint", 14)
    m.ball(0.09, (tip[0], tip[1] - 0.22, tip[2] + 0.1), RED, "glow", 10)


@make("siren")
def siren(m):
    """Four horns on a stalk; it howls before the wind does."""
    m.lathe([(0.3, 0), (0.12, 0.3), (0.09, 6), (0, 6)], tint="#6f7a76", surface="iron", seg=14)
    for i in range(4):
        m.lathe([(0.05, 0), (0.09, 0.15), (0.16, 0.45), (0.38, 0.8), (0.4, 0.8), (0.18, 0.44)], (0, 0, 6.2 + (i % 2) * 0.42), ORANGE, "paint", 24, (90, 0, i * 90))
    m.cyl(0.14, 1.1, (0, 0, 5.8), CREAM, "paint", 16)


@make("pipe")
def pipe(m):
    """Three metres across, nine long, along y."""
    m.lathe([(1.62, -4.5), (1.86, -4.5), (1.86, 4.5), (1.62, 4.5), (1.62, -4.5)], (0, 0, 1.75), RUST, "iron", 36, (90, 0, 0), angle=30)
    for y in (-4.3, -1.5, 1.5, 4.3):
        m.ring(1.88, 0.1, (0, y, 1.75), "#8d5530", "iron", 40, 7, (90, 0, 0))
    for y in (-4.3, 4.3):
        for i, a, x, z in ring_of(16, 1.9):
            m.cyl(0.05, 0.28, (x, y + 0.14, 1.75 + z), STEEL, "iron", 6, rot=(90, 0, 0))


@make("tank")
def tank(m):
    coarse(9)
    m.lathe([(0, 0), (4.1, 0), (4.1, 8.2), (3.9, 8.5), (2.4, 8.95), (0, 9.05)], tint=CREAM, surface="paint", seg=48)
    for z in (0.4, 2.6, 4.8, 7.0, 8.1):
        m.ring(4.12, 0.07, (0, 0, z), "#8d5530", "iron", 48, 6)
    m.lathe([(4.115, 5.1), (4.13, 5.1), (4.13, 6.6), (4.115, 6.6)], tint=ORANGE, surface="paint", seg=48)
    for i in range(20):
        m.box((0.7, 0.05, 0.05), (0, -4.3, 0.5 + i * 0.42), STEEL, "iron", 0.008)
    for x in (-0.35, 0.35):
        m.tube([(x, -4.3, 0), (x, -4.3, 8.4), (x, -3.9, 9.0), (x, -3.2, 9.0)], 0.035, STEEL, "iron", 7)
    m.lathe([(0.7, 8.9), (0.7, 9.3), (0.8, 9.35), (0.8, 9.45), (0, 9.5)], tint="#6f7a76", surface="iron", seg=24)
    m.tube([(3.6, 0, 1), (4.8, 0, 1), (5.2, 0, 0.5), (5.2, 0, -0.5)], 0.3, "#6f7a76", "iron", 14)


@make("tram")
def tram(m):
    """Open at both ends; one walks through it."""
    coarse(3)
    W, L = 1.35, 5.5
    m.box((2.9, 11, 0.5), (0, 0, 0.3), "#454b4c", "iron", 0.08)
    m.box((2.75, 10.9, 0.06), (0, 0, 0.8), "#7d7a6a", "wood", 0.01)
    for s in (-1, 1):
        m.box((0.12, 11, 0.85), (s * W, 0, 0.82), CREAM, "paint", 0.03)
        m.box((0.14, 11, 0.16), (s * W, 0, 1.2), ORANGE, "paint", 0.02)
        m.box((0.12, 11, 0.55), (s * W, 0, 2.7), CREAM, "paint", 0.03)
        for i in range(7):
            y = -L + 0.1 + i * (2 * L - 0.2) / 6
            m.box((0.13, 0.22, 1.1), (s * W, y, 1.64), CREAM, "paint", 0.02)
            if i < 6 and (i * 3 + s) % 4:
                m.box((0.02, 1.6, 1.05), (s * W, y + 0.9, 1.65), "#9dbdb2", "glass", 0)
        for i in range(4):
            y = -3.6 + i * 2.4
            m.box((0.55, 0.95, 0.1), (s * 0.98, y, 1.22), TEAL, "leather", 0.04)
            m.box((0.55, 0.1, 0.55), (s * 0.98, y + 0.48, 1.25), TEAL, "leather", 0.04, (-8, 0, 0))
            m.box((0.4, 0.08, 0.36), (s * 0.98, y, 0.86), STEEL, "iron", 0.02)
        m.tube([(s * 0.75, -5.2, 2.75), (s * 0.75, 5.2, 2.75)], 0.025, STEEL, "steel", 7)
    m.box((2.9, 11.1, 0.14), (0, 0, 3.22), "#b7b098", "paint", 0.06)
    m.box((1.5, 4, 0.32), (0, 1, 3.34), "#8f8a76", "paint", 0.08)
    for y in (-3.6, 3.6):
        m.box((1.9, 1.9, 0.36), (0, y, -0.05), DARK, "iron", 0.05)
        for s in (-1, 1):
            for q in (-0.6, 0.6):
                m.cyl(0.42, 0.14, (s * 0.95 - 0.07, y + q, 0.18), "#4f5557", "steel", 24, 0.02, rot=(0, 90, 0))
    for s in (-1, 1):
        for e in (-1, 1):
            m.box((0.35, 0.16, 1.9), (s * 1.18, e * 5.5, 0.85), CREAM, "paint", 0.05)
            m.lathe([(0, 0), (0.13, 0), (0.15, 0.04), (0.1, 0.05), (0, 0.03)], (s * 1.16, e * 5.58, 1.25), AMBER, "dim", 18, (90 * e, 0, 0))


@make("colossus")
def colossus(m):
    """The head of a gardener as tall as a tower, fallen on its chin."""
    coarse(5)
    m.lathe([(2.2, 0), (3.2, 0.5), (3.6, 1.8), (3.55, 3.6), (3.1, 4.9), (2.1, 5.7), (0.9, 6.05), (0, 6.1)], (0, 0.2, 0), CREAM, "paint", 48, scale=(1, 1.05, 1))
    m.box((5.4, 1.5, 1.5), (0, -2.75, 2.7), "#4e5553", "iron", 0.3)
    for s in (-1, 1):
        m.lathe([(0, 0), (0.85, 0), (0.95, 0.2), (0.8, 0.36), (0.62, 0.36), (0.6, 0.1), (0, 0.08)], (s * 1.35, -3.42, 3.42), DARK, "iron", 32, (90, 0, 0))
        m.lathe([(0, 0), (0.55, 0.02)], (s * 1.35, -3.52, 3.42), "#2b3a38", "glass", 26, (90, 0, 0))
        m.lathe([(0, 0), (0.95, 0), (1.05, 0.3), (0.85, 0.75), (0, 0.8)], (s * 3.35, 0.3, 3), ORANGE, "paint", 32, (0, s * 90, 0))
        m.tube([(s * 3.6, 0.2, 3.7), (s * 3.9, 0.6, 5.4), (s * 3.7, 1.3, 7.4)], [0.14, 0.1, 0.05], STEEL, "iron", 9)
        m.tube([(s * 1.8, 2.8, 1.2), (s * 2.6, 4.2, 0.6), (s * 2.2, 5.8, 0.1)], 0.28, DARK, "rubber", 10)
    for i in range(9):
        m.box((0.32, 0.4, 0.95), (-1.6 + i * 0.4, -3.3, 1.0), "#5b6260", "iron", 0.05)
    m.ring(3.58, 0.12, (0, 0.2, 2.2), ORANGE, "paint", 56, 6)
    m.box((0.7, 2.6, 0.25), (0, 0.4, 5.75), ORANGE, "paint", 0.1)
    m.blob([("ball", (1.6, 0.8, 5.35), 0.9, (1.2, 1.1, 0.4)), ("ball", (-1.2, 1.6, 5.4), 1.1, (1.2, 1.1, 0.4)), ("ball", (0.3, -0.7, 6.0), 0.8, (1.4, 1, 0.3))], "#4f6428", "plant", 0.13, 4, 1600, 0.12, 2)


# --- Machines ---------------------------------------------------------------------------
@make("lift")
def lift(m):
    """Its top is at 0.3."""
    coarse(4)
    m.box((4.1, 4.1, 0.24), (0, 0, 0.05), "#5b6260", "iron", 0.05)
    for i in range(5):
        for j in range(5):
            m.box((0.76, 0.76, 0.03), (-1.56 + i * 0.78, -1.56 + j * 0.78, 0.275), "#8b8f86", "metal" if False else "iron", 0.012)
    for s in (-1, 1):
        for i in range(10):
            m.box((0.41, 0.12, 0.022), (-1.85 + i * 0.41, s * 1.98, 0.29), ORANGE if i % 2 else DARK, "paint", 0.003)
        for q in (-1, 1):
            m.box((0.12, 0.12, 1.05), (s * 1.96, q * 1.7, 0.3), CREAM, "paint", 0.02)
        for z in (0.75, 1.28):
            m.tube([(s * 1.96, -1.7, z), (s * 1.96, 1.7, z)], 0.035, ORANGE, "paint", 8, 1)
        m.box((0.34, 0.5, 0.5), (s * 2.18, -1.2 if s > 0 else 1.2, 0.1), DARK, "iron", 0.04)
    m.box((0.3, 0.24, 0.95), (1.7, 1.0, 0.3), CREAM, "paint", 0.04)
    m.ball(0.06, (1.7, 0.86, 1.1), CYAN, "glow", 12)
    m.box((3.4, 3.4, 0.4), (0, 0, -0.35), DARK, "iron", 0.1, taper=1.08)


@make("turbine")
def turbine(m):
    """A water wheel that nobody turned off, only slowed. Its axle runs along x."""
    coarse(5)
    m.cyl(0.55, 12.6, (-6.3, 0, 0), "#5b6260", "iron", 24, 0.05, rot=(0, 90, 0))
    for x in (-6, -2, 2, 6):
        m.lathe([(3.3, 0), (3.5, 0), (3.5, 0.3), (3.3, 0.3), (3.3, 0)], (x - 0.15, 0, 0), RUST, "iron", 40, (0, 90, 0))
        for i in range(8):
            a = i / 8 * tau
            m.box((0.24, 0.24, 2.9), (x, -sin(a) * 0.45, cos(a) * 0.45), RUST, "iron", 0.03, (math.degrees(a), 0, 0))
    for i in range(16):
        a = i / 16 * tau
        for x in (-4, 0, 4):
            m.box((3.8, 0.1, 1.0), (x, -sin(a) * 2.75, cos(a) * 2.75), CREAM if i % 4 else ORANGE, "paint", 0.03, (math.degrees(a), 0, 0))


@make("zip")
def zipline(m):
    m.box((0.6, 0.6, 0.14), (0, 0, 0), "#6d7370", "iron", 0.03)
    m.tube([(0, 0.2, 0.1), (0, 0.24, 2.0), (0, 0.05, 2.75)], [0.08, 0.07, 0.05], ORANGE, "paint", 12)
    m.lathe([(0, 0), (0.17, 0), (0.2, 0.03), (0.13, 0.06), (0.2, 0.09), (0.17, 0.12), (0, 0.12)], (-0.06, 0.05, 2.75), STEEL, "steel", 24, (0, 90, 0))
    m.tube([(0, 0.0, 2.6), (0, -0.05, 2.35), (0, -0.05, 2.2)], 0.02, STEEL, "steel", 7)
    m.cyl(0.028, 0.6, (-0.3, -0.05, 2.18), ORANGE, "rubber", 12, rot=(0, 90, 0))


@make("vault")
def vault(m):
    """One leaf of the vault: 1.3 wide, slides along x."""
    m.box((1.3, 0.24, 2.68), (0, 0, 0), "#5b6260", "iron", 0.05)
    m.box((1.05, 0.3, 2.3), (0, 0, 0.18), CREAM, "paint", 0.05)
    for z in (0.5, 1.35, 2.15):
        m.box((1.2, 0.36, 0.13), (0, 0, z), ORANGE, "paint", 0.03)
    for s in (-1, 1):
        m.lathe([(0, 0), (0.24, 0), (0.24, 0.05), (0.1, 0.09), (0, 0.09)], (0, s * 0.15, 1.0), STEEL, "steel", 24, (90 * s, 0, 0))


@make("column")
def column(m):
    coarse(4)
    m.box((2.0, 2.0, 1.4), (0, 0, -1), CONCRETE, "concrete", 0.09)
    m.box((1.55, 1.55, 9.2), (0, 0, 0.35), CONCRETE, "concrete", 0.12, taper=0.93)
    for i in range(4):
        a = i * pi / 2
        m.box((0.42, 0.16, 8.8), (cos(a) * 0.74, sin(a) * 0.74, 0.4), "#8f8a7c", "concrete", 0.04, (0, 0, i * 90 + 90))
    for z in (2.6, 5.6, 8.4):
        m.box((1.78, 1.78, 0.2), (0, 0, z), "#6d7370", "iron", 0.03)
    m.box((2.1, 2.1, 0.7), (0, 0, 9.4), CONCRETE, "concrete", 0.09)


def rubble(m, r, n, R, size, tint=CONCRETE, z=0.0):
    for i in range(n):
        a, q, s = r.uniform(0, tau), R * r.random() ** 0.6, size * r.uniform(0.4, 1.2)
        m.box((s, s * r.uniform(0.5, 1), s * r.uniform(0.4, 0.8)), (cos(a) * q, sin(a) * q, z - s * 0.12), srgb(tint) * r.uniform(0.75, 1.1), "concrete", s * 0.06, (r.uniform(-30, 30), r.uniform(-30, 30), r.uniform(0, 180)), taper=r.uniform(0.75, 1))


@make("column-broken")
def column_broken(m):
    coarse(4)
    r = rnd(3)
    m.box((2.0, 2.0, 1.4), (0, 0, -1), CONCRETE, "concrete", 0.09)
    m.box((1.5, 1.5, 0.9), (0.05, 0, 0.3), CONCRETE, "concrete", 0.1, (4, -7, 0), taper=0.8)
    for i in range(9):
        x, y = r.uniform(-0.55, 0.55), r.uniform(-0.55, 0.55)
        m.tube([(x, y, 0.9), (x * 1.2, y * 1.2, 1.5), (x * 1.2 + r.uniform(-0.5, 0.5), y * 1.2 + r.uniform(-0.5, 0.5), 1.8 + r.random() * 0.5)], 0.022, RUST, "iron", 6)
    rubble(m, r, 16, 2.4, 0.8)
    m.box((1.5, 1.5, 3.4), (2.6, -1.4, 0.55), CONCRETE, "concrete", 0.12, (0, 84, -28), taper=0.95)


@make("altar")
def altar(m):
    m.box((2.6, 1.0, 0.22), (0, 0, 0), CONCRETE, "concrete", 0.05)
    m.box((2.2, 0.8, 0.72), (0, 0, 0.2), CONCRETE, "concrete", 0.06, taper=0.94)
    m.box((2.6, 1.05, 0.2), (0, 0, 0.9), "#8f8a7c", "concrete", 0.05)
    for x in (-0.8, 0, 0.8):
        m.lathe([(0.24, 0), (0.24, 0.05), (0.19, 0.07), (0.17, 0.0), (0, 0.0)], (x, 0, 1.09), BRASS, "brass", 26)
        m.box((0.03, 0.014, 0.6), (x, -0.4, 0.25), CYAN, "dim", 0.004)
    for s in (-1, 1):
        m.tube([(s * 1.1, 0.2, 1.0), (s * 1.3, 0.3, 1.8), (s * 1.0, 0.3, 2.5), (s * 1.35, 0.2, 3.1)], [0.05, 0.04, 0.03, 0.01], "#7d746a", "horn", 8)
        m.tube([(s * 1.14, 0.27, 2.1), (s * 1.6, 0.2, 2.5), (s * 1.7, 0.1, 2.9)], [0.03, 0.02, 0.006], "#7d746a", "horn", 7)


@make("heartlock")
def heartlock(m):
    m.box((1.6, 1.2, 0.2), (0, 0, 0), "#6d7370", "iron", 0.05)
    m.lathe([(0.55, 0.2), (0.4, 0.4), (0.34, 0.95), (0.5, 1.15), (0.62, 1.22), (0.6, 1.3), (0.34, 1.26), (0.26, 1.0), (0, 0.98)], tint=CREAM, surface="paint", seg=32)
    for i, a, x, y in ring_of(6, 0.5):
        m.tube([(x, y, 1.26), (x * 1.3, y * 1.3, 1.55), (x * 0.7, y * 0.7, 1.95)], [0.055, 0.045, 0.012], RUST, "iron", 9)
    m.ring(0.36, 0.025, (0, 0, 1.27), RED, "dim", 32, 6)
    for s in (-1, 1):
        m.tube([(s * 0.6, 0.2, 0.3), (s * 1.0, 0.5, 0.2), (s * 1.6, 1.2, 0.05), (s * 2.6, 2.6, 0.0)], 0.13, DARK, "rubber", 10)


@make("gate")
def gate(m):
    """One of the two leaves of the great door: 13.6 wide, 35 high. Its inner edge is at x = 0, it spreads towards +x."""
    coarse(9)
    m.box((13.6, 1.6, 35), (6.8, 0, 0), "#6c716c", "iron", 0.12)
    for i in range(7):
        z = 0.8 + i * 4.9
        m.box((13.2, 2.3, 0.9), (6.9, 0, z), "#8a8d82", "iron", 0.12)
        for j in range(3):
            m.box((3.7, 2.0, 3.4), (2.5 + j * 4.25, 0, z + 1.2), CREAM if (i + j) % 3 else "#9aa595", "paint", 0.2)
            for q in (-1, 1):
                for s in (-1, 1):
                    m.cyl(0.16, 2.14, (2.5 + j * 4.25 + q * 1.55, 1.07, z + 2.9 + s * 1.4), STEEL, "iron", 8, rot=(90, 0, 0))
    m.box((0.5, 2.4, 35), (0.2, 0, 0), ORANGE, "paint", 0.1)
    for i in range(18):
        m.box((0.55, 2.46, 0.9), (0.2, 0, i * 1.95), DARK, "paint", 0.05, (0, 0, 0))
    # Half of a ring: the two leaves draw one great eye.
    for i in range(10):
        a = -pi / 2 + pi * (i + 0.5) / 10
        m.box((2.05, 2.7, 1.1), (cos(a) * 6 , 0, 17 + sin(a) * 6 - 0.55 * abs(cos(a) * 0) - 0.55), BRASS, "brass", 0.12, (0, 90 - math.degrees(a), 0))


@make("fan")
def fan(m):
    """Blades of a ventilator ten metres across; turns around y."""
    coarse(9)
    m.lathe([(0, -0.6), (0.9, -0.5), (1.1, 0), (0.9, 0.5), (0, 0.6)], tint="#6d7370", surface="iron", seg=24, rot=(90, 0, 0))
    for i in range(6):
        a = i / 6 * tau
        m.box((1.5, 0.12, 4.0), (sin(a) * 0.9, 0, cos(a) * 0.9), "#7f867f", "iron", 0.05, (0, math.degrees(a), 0) if False else (0, math.degrees(a), 0), taper=1.25)


# --- Ground -----------------------------------------------------------------------------
def stone_blob(m, seed, size, n, tint, voxel, faces, flat=0.7, surface="stone"):
    r = rnd(seed)
    parts = [("ball", (0, 0, size * 0.32), size * 0.62, (1.1, 0.95, flat))]
    for i in range(n):
        a, q = r.uniform(0, tau), size * r.uniform(0.25, 0.55)
        parts.append(("ball", (cos(a) * q, sin(a) * q, size * r.uniform(0.05, 0.4)), size * r.uniform(0.25, 0.48), (r.uniform(0.8, 1.2), r.uniform(0.8, 1.2), r.uniform(0.6, 0.95))))
    from mathutils import Vector, noise

    planes = [(Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-0.1, 1))).normalized(), size * r.uniform(0.5, 0.72)) for _ in range(9)]

    def facets(p, no):
        # Clean breaks, like a block that split.
        for d, k in planes:
            over = p.dot(d) - k
            if over > 0:
                p = p - d * over * 0.88
        return p + no * noise.noise(p * (3.2 / size)) * size * 0.045
    return m.blob(parts, tint, surface, voxel, 2, faces, 0, 1, sculpt=facets, wear=0.7)


for k in range(3):
    @make(f"rock-{k}", ground=False)
    def rock(m, k=k):
        stone_blob(m, 40 + k, 0.86, 5, ("#8b887c", "#7f7f77", "#959083")[k], 0.075, 620)


for k in range(2):
    @make(f"boulder-{k}", ground=False)
    def boulder(m, k=k):
        stone_blob(m, 60 + k, 2.15, 6, ("#85837a", "#8f8a7d")[k], 0.16, 1300, 0.95)


@make("pebble", ground=False)
def pebble(m):
    for i, (x, y, s) in enumerate(((0, 0, 0.15), (0.2, 0.08, 0.11), (-0.12, 0.19, 0.1), (0.06, -0.2, 0.08), (-0.2, -0.08, 0.07))):
        m.blob([("ball", (x, y, s * 0.3), s, (1.15, 0.9, 0.66))], srgb("#8f8b7e") * (0.8 + 0.1 * i), "stone", s * 0.26, 1, 130, s * 0.1, 8)


@make("heap", ground=False)
def heap(m):
    r = rnd(70)
    m.blob([("ball", (0, 0, 0.05), 0.85, (1.1, 0.95, 0.55)), ("ball", (0.35, 0.2, 0.2), 0.5, (1, 1, 0.6))], "#4a3626", "stone", 0.12, 3, 420, 0.08, 4)
    for i in range(15):
        a, q = r.uniform(0, tau), r.uniform(0.1, 0.8)
        z = 0.62 * (1 - q) + 0.1
        c = (RUST, "#8d5530", CREAM, TEAL, ORANGE, STEEL)[r.randrange(6)]
        m.box((r.uniform(0.3, 0.75), r.uniform(0.2, 0.5), 0.03), (cos(a) * q, sin(a) * q, z), c, "paint" if c in (CREAM, TEAL, ORANGE) else "iron", 0.008, (r.uniform(-40, 40), r.uniform(-40, 40), r.uniform(0, 180)))
    for i in range(6):
        a = r.uniform(0, tau)
        m.tube([(cos(a) * 0.2, sin(a) * 0.2, 0.3), (cos(a) * 0.7, sin(a) * 0.7, r.uniform(0.5, 1.0)), (cos(a) * 1.05, sin(a) * 1.05, r.uniform(0.1, 0.7))], r.uniform(0.025, 0.06), (RUST, STEEL)[i % 2], "iron", 8)
    m.lathe([(0.1, -0.08), (0.36, -0.08), (0.36, 0.08), (0.1, 0.08), (0.1, -0.08)], (0.3, -0.45, 0.55), "#5b6260", "iron", 20, (62, 10, 20))
    for i in range(10):
        a = i / 10 * tau
    m.lathe([(0, 0), (0.24, 0.02), (0.26, 0.3), (0.2, 0.36), (0, 0.36)], (-0.45, -0.3, 0.35), CREAM, "paint", 18, (50, 20, 0))


@make("crystal", ground=False)
def crystal(m):
    r = rnd(80)
    stone_blob(m, 81, 0.5, 4, "#6d6a68", 0.07, 420)
    for i in range(9):
        a, t = i * 2.4, r.uniform(4, 34)
        h, w = r.uniform(0.55, 1.45) * (1.15 - t / 60), r.uniform(0.06, 0.13)
        m.lathe([(0, -0.1), (w, 0), (w * 1.1, h * 0.7), (0, h)], (cos(a) * 0.22, sin(a) * 0.22, 0.15), (CYAN, "#a6d8ff", "#8df5c8")[i % 3], "crystal", 6, (0, t, math.degrees(a)), wear=0, angle=20)


@make("crust", ground=False)
def crust(m):
    r = rnd(90)
    stone_blob(m, 91, 0.95, 6, "#3f8375", 0.1, 700, 0.9)
    for i in range(16):
        a, q = r.uniform(0, tau), r.uniform(0.2, 0.75)
        m.ball(r.uniform(0.08, 0.22), (cos(a) * q, sin(a) * q, 0.75 - q * 0.5), ("#5fae98", "#2f6a62", "#8fd0b8")[i % 3], "shell", 10, (1, 1, 0.8))
    for i in range(4):
        a = i * 1.7
        m.box((0.6, 0.5, 0.03), (cos(a) * 0.6, sin(a) * 0.6, 0.35), RUST, "iron", 0.008, (r.uniform(-50, 50), r.uniform(-50, 50), i * 40))


@make("peat", ground=False)
def peat(m):
    m.blob([("ball", (0, 0, 0), 0.85, (1.1, 0.95, 0.62)), ("ball", (0.4, 0.25, 0.05), 0.45, (1, 1, 0.7)), ("ball", (-0.35, -0.2, 0.15), 0.42, (1, 1, 0.8))], "#2e2116", "stone", 0.09, 3, 700, 0.07, 5)
    r = rnd(95)
    for i in range(22):
        a, q = r.uniform(0, tau), r.uniform(0.1, 0.8)
        z = 0.55 * math.sqrt(max(0, 1 - q * q))
        m.tube([(cos(a) * q, sin(a) * q, z), (cos(a) * (q + 0.05), sin(a) * (q + 0.05), z + 0.1), (cos(a) * (q + 0.14), sin(a) * (q + 0.14), z + r.uniform(0.02, 0.16))], [0.01, 0.007, 0.002], "#77683a", "plant", 4, 2)


@make("rubble-0", ground=False)
def rubble0(m):
    rubble(m, rnd(101), 13, 1.5, 0.75)
    for i in range(4):
        m.tube([(i * 0.3 - 0.5, 0, 0.1), (i * 0.35 - 0.6, 0.3, 0.7), (i * 0.5 - 0.7, 0.2, 1.0 + i * 0.1)], 0.02, RUST, "iron", 5)


@make("rubble-1", ground=False)
def rubble1(m):
    rubble(m, rnd(102), 7, 1.0, 1.1)


@make("stump", ground=False)
def stump(m):
    m.lathe([(0.62, -0.2), (0.5, 0.1), (0.42, 0.42), (0.4, 0.44)], tint="#6d5a44", surface="bark", seg=14, flute=0.05)
    m.lathe([(0, 0.46), (0.37, 0.45), (0.41, 0.42)], tint=PALE, surface="wood", seg=14)


@make("grave", ground=False)
def grave(m):
    """The pack of someone who did not make it back to it."""
    m.blob([("ball", (0, 0, 0.26), 0.3, (0.95, 0.7, 0.95)), ("ball", (0, -0.02, 0.5), 0.22, (1, 0.8, 0.7))], "#7a5b3d", "leather", 0.035, 4, 700, 0.015, 7)
    m.cyl(0.09, 0.62, (-0.31, 0.02, 0.62), ORANGE, "cloth", 14, 0.02, rot=(0, 90, 0))
    for x in (-0.13, 0.13):
        m.tube([(x, -0.2, 0.05), (x, -0.26, 0.35), (x, -0.12, 0.66)], 0.018, DARK, "leather", 6)
    m.tube([(0.24, 0.1, 0.0), (0.26, 0.12, 1.2)], 0.018, WOOD, "wood", 7, 1)
    m.tube([(0.26, 0.12, 1.15), (0.5, 0.1, 1.05), (0.7, 0.14, 1.12)], [0.012, 0.01, 0.006], ORANGE, "cloth", 5)
    m.box((0.42, 0.012, 0.24), (0.47, 0.12, 0.9), ORANGE, "cloth", 0.003, (0, 5, 4))


@make("capsule", ground=False)
def capsule(m):
    """Falls from above, now and then, still sealed."""
    m.lathe([(0, 0), (0.7, 0.05), (0.95, 0.4), (0.95, 1.5), (0.6, 2.1), (0.2, 2.25), (0, 2.25)], tint=CREAM, surface="paint", seg=32)
    m.ring(0.96, 0.05, (0, 0, 0.6), ORANGE, "paint", 36, 8)
    m.ring(0.96, 0.05, (0, 0, 1.35), ORANGE, "paint", 36, 8)
    for i, a, x, y in ring_of(4, 1.05, 0.4):
        m.box((0.1, 0.5, 0.9), (x, y, -0.1), "#5b6260", "iron", 0.03, (0, 0, math.degrees(a) + 90), taper=0.6)
    m.box((0.5, 0.1, 0.6), (0, -0.93, 0.7), DARK, "iron", 0.04)
    m.ball(0.06, (0, -1.0, 1.42), CYAN, "glow", 12)


@make("train")
def train(m):
    """Never stops. Far up on the walls, one carriage 24 metres long, along y."""
    coarse(20)
    m.box((3.4, 23.4, 3.6), (0, 0, 0), CREAM, "paint", 0.5)
    m.box((3.5, 23.5, 0.5), (0, 0, 1.0), ORANGE, "paint", 0.1)
    for s in (-1, 1):
        for i in range(9):
            m.box((0.08, 1.7, 1.0), (s * 1.71, -10 + i * 2.5, 1.9), AMBER, "glow", 0.1)
    m.box((2.6, 22, 0.5), (0, 0, -0.45), DARK, "iron", 0.1)


@make("titan")
def titan(m):
    """What walks behind the haze: legs, a hull, and lamps. Forty metres; drawn from far away."""
    coarse(30)
    m.blob([("ball", (0, 0, 30), 7, (1.5, 1.15, 0.72)), ("ball", (0, 4, 31), 6, (1.2, 1.1, 0.7)), ("ball", (0, -8, 32), 3.6, (1, 1.1, 0.8))], CREAM, "paint", 0.6, 4, 2600, 0.12, 0.4, wear=0.8)
    m.ring(8.6, 0.5, (0, 0.5, 29.5), ORANGE, "paint", 48, 6)
    for s in (-1, 1):
        m.lathe([(0, 0), (1.1, 0), (1.2, 0.4), (0, 0.5)], (s * 1.8, -11.2, 32.2), AMBER, "glow", 20, (90, 0, 0))
        for i in range(3):
            m.box((1.4, 0.4, 0.8), (s * 9.6, -4 + i * 3.6, 30), AMBER, "glow", 0.1)
    r = rnd(5)
    for i in range(16):
        a, q = r.uniform(0, tau), r.uniform(0, 7)
        m.ball(r.uniform(0.9, 2.2), (cos(a) * q, 2 + sin(a) * q, 34.4), ("#4c6429", "#5c7431", "#3e5526")[i % 3], "plant", 10, (1, 1, 0.75))
    for i in range(3):
        m.tube([(i * 3 - 3, 4, 34), (i * 3.4 - 3, 4.5, 40), (i * 3.2 - 3, 4, 45 + i)], [0.4, 0.3, 0.1], STEEL, "iron", 8)


@make("titan-leg")
def titan_leg(m):
    """Hangs from its hip at the origin: the upper half."""
    coarse(20)
    m.lathe([(0, 1.6), (1.6, 1.2), (1.8, 0), (1.2, -1.4), (0.8, -7), (1.0, -14), (0.7, -15.4), (0, -15.6)], tint="#6d7370", surface="iron", seg=20)
    m.box((2.6, 1.6, 7), (0, -0.4, -10), CREAM, "paint", 0.4, taper=1.15)


@make("titan-shin")
def titan_shin(m):
    coarse(20)
    m.lathe([(0, 1.1), (1.2, 0.8), (1.3, 0), (0.7, -1.6), (0.55, -9), (0.9, -13), (1.6, -14.4), (2.4, -15), (2.4, -15.8), (0, -15.8)], tint="#7d837d", surface="iron", seg=20)
    m.box((1.7, 1.5, 6), (0, -0.3, -9), CREAM, "paint", 0.35, taper=0.8)
    for i, a, x, y in ring_of(4, 2.3):
        m.box((1.1, 2.2, 0.9), (x, y, -15.9), "#5b6260", "iron", 0.2, (0, 0, math.degrees(a) + 90), taper=0.7)
