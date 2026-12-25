"""The other places: the wreck, the clinic, the fair, and the boat that takes you there."""
import math, random
import bmesh
from mathutils import Vector
from lib import Model
from props import make, jambs, legs, BRASS, DARK, IVORY, LINEN, PALE, TEAL, WINE, WOOD

HULL, RUST, BONE, MINT, STEEL = "#4d5f63", "#7a4427", "#d8d4c4", "#9db8a6", "#6d7270"
RED, CREAM, GOLD, NAVY = "#a32e2a", "#e2d3ac", "#d9a441", "#26384f"


def rivets(m, pts, r=0.014, tint=STEEL, **k):
    for p in pts:
        m.ball(r, p, tint, "iron", 6, **k)


def wheel(m, at, R, r=0.014, spokes=5, tint=RED, surface="iron", rot=(90, 0, 0), hub=0.03):
    m.ring(R, r, at, tint, surface, 26, 7, rot)
    c = Vector(at)
    for i in range(spokes):
        a = i / spokes * math.tau
        d = Vector((math.cos(a), 0, math.sin(a))) if rot[0] == 90 else Vector((math.cos(a), math.sin(a), 0))
        m.tube([c, c + d * R], r * 0.75, tint, surface, 6, 1)
    m.ball(hub, at, tint, surface, 10)


# --- Doors: hinge at x = 0, leaf towards +X ---------------------------------------
@make("hatch", drown=0.9)
def hatch(m):
    m.box((1.2, 0.055, 2.2), (0.6, 0, 0.012), HULL, "iron", 0.012)
    for s in (-1, 1):
        for z, h in ((0.12, 0.6), (0.82, 0.58), (1.5, 0.58)):
            m.box((1.0, 0.018, h), (0.6, s * 0.03, z), "#56696c", "iron", 0.03)
        wheel(m, (0.6, s * 0.1, 1.12), 0.19, 0.016, 5, "#93312a")
        m.cyl(0.03, 0.09, (0.6, s * 0.025, 1.12), STEEL, "iron", 12, rot=(90 * s, 0, 0))
        for z in (0.35, 1.85):
            m.box((0.22, 0.03, 0.05), (1.07, s * 0.045, z), STEEL, "iron", 0.01)
        rivets(m, [(x, s * 0.031, z) for x in (0.06, 1.14) for z in [0.15 + i * 0.24 for i in range(9)]])
        m.lathe([(0.0, 0.0), (0.09, 0), (0.1, 0.012), (0.115, 0.02), (0.12, 0.0)], (0.6, s * 0.03, 1.82), BRASS, "brass", 24, (90 * s, 0, 0))
        m.lathe([(0, 0.016), (0.092, 0.01)], (0.6, s * 0.032, 1.82), "#20353a", "glass", 20, (90 * s, 0, 0))


@make("hatchframe", drown=0.9)
def hatchframe(m):
    jambs(m, "#43565a", "#2c3a3d", "iron", 0.03)
    for s in (-1, 1):
        rivets(m, [(x * 0.7, s * 0.142, 0.15 + i * 0.23) for x in (-1, 1) for i in range(10)] + [(-0.5 + i * 0.25, s * 0.142, 2.29) for i in range(5)], 0.016)


@make("wardoor", drown=0.7)
def wardoor(m):
    m.box((1.2, 0.05, 2.2), (0.6, 0, 0.012), BONE, "ceramic", 0.008)
    for s in (-1, 1):
        m.box((1.12, 0.008, 0.34), (0.6, s * 0.028, 0.06), STEEL, "iron", 0.004)
        m.box((1.12, 0.01, 0.06), (0.6, s * 0.03, 1.02), "#7f9a88", "ceramic", 0.004)
        m.lathe([(0.155, 0), (0.17, 0.012), (0.19, 0.016), (0.195, 0)], (0.6, s * 0.025, 1.6), STEEL, "silver", 30, (90 * s, 0, 0))
        m.lathe([(0, 0.006), (0.158, 0.004)], (0.6, s * 0.026, 1.6), "#1a2a2a", "glass", 28, (90 * s, 0, 0))
        m.tube([(1.1, s * 0.03, 0.92), (1.1, s * 0.08, 0.94), (1.1, s * 0.08, 1.16), (1.1, s * 0.03, 1.18)], 0.012, STEEL, "silver", 8, 3)


@make("wardframe", drown=0.7)
def wardframe(m):
    jambs(m, "#aeb8a8", "#7f8c80", "ceramic")


@make("fairdoor", drown=0.7)
def fairdoor(m):
    for i in range(6):
        m.box((0.2, 0.05, 2.2), (0.1 + i * 0.2, 0, 0.012), (RED, CREAM)[i % 2], "wood", 0.005)
    for s in (-1, 1):
        for z in (0.16, 1.98):
            m.box((1.14, 0.02, 0.12), (0.6, s * 0.032, z), NAVY, "wood", 0.01)
        star = [(0.6 + math.sin(i * math.pi / 5) * (0.24 if i % 2 == 0 else 0.1), s * 0.028, 1.45 + math.cos(i * math.pi / 5) * (0.24 if i % 2 == 0 else 0.1)) for i in range(10)]
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in star]
        mid = bm.verts.new((0.6, s * 0.055, 1.45))
        for i in range(10):
            bm.faces.new((vs[i], vs[(i + 1) % 10], mid))
        m.add(bm, GOLD, "gold", angle=10)
        m.ball(0.035, (1.08, s * 0.06, 1.05), GOLD, "gold", 12)


@make("fairframe", drown=0.7)
def fairframe(m):
    jambs(m, NAVY, "#141d2a", "wood")
    for s in (-1, 1):
        for i in range(9):
            for x in (-1, 1):
                m.ball(0.024, (x * 0.68, s * 0.15, 0.2 + i * 0.245), "#ffcf86", "glow" if (i * 3 + (x > 0)) % 4 == 0 else "ceramic", 8)
        for i in range(5):
            m.ball(0.024, (-0.5 + i * 0.25, s * 0.15, 2.29), "#ffcf86", "glow" if i % 3 == 1 else "ceramic", 8)


# --- The wreck -------------------------------------------------------------------------
@make("bunk", drown=0.8)
def bunk(m):
    for x in (-0.95, 0.95):
        for y in (-0.36, 0.36):
            m.cyl(0.025, 1.75, (x, y, 0), HULL, "iron", 10)
        m.tube([(x, -0.36, 1.72), (x, 0.36, 1.72)], 0.02, HULL, "iron", 8, 1)
    for z in (0.32, 1.18):
        m.box((1.9, 0.76, 0.05), (0, 0, z), "#3c4a4d", "iron", 0.01)
        m.cushion((1.84, 0.72, 0.15), (0, 0, z + 0.04), LINEN, "cloth", 0.3, rough=0.02)
        m.cushion((1.0, 0.76, 0.1), (0.35, -0.03, z + 0.13), "#5a2a2c" if z < 1 else "#38474a", "cloth", 0.4, (0, 0, 3), rough=0.06)
        m.cushion((0.36, 0.5, 0.11), (-0.7, 0, z + 0.15), IVORY, "cloth", 0.7, (0, 10, 5), rough=0.02)
        m.box((1.9, 0.02, 0.14), (0, -0.38, z + 0.05), WOOD, "varnish", 0.008)
    # A blanket trailing to the floor.
    m.cushion((0.5, 0.05, 0.8), (0.5, -0.41, 0.42), "#38474a", "cloth", 0.5, (6, 0, 4), rough=0.09)
    for i in range(4):
        m.tube([(0.82, -0.39, 0.3 + i * 0.29), (0.98, -0.39, 0.3 + i * 0.29)], 0.011, STEEL, "iron", 6, 1)


@make("locker", drown=0.9)
def locker(m):
    for i in range(3):
        x = -0.42 + i * 0.42
        m.box((0.41, 0.5, 1.9), (x, 0, 0.06), HULL if i != 1 else "#5d6f62", "iron", 0.012)
        if i == 1:
            # One hangs open on nothing but dark.
            m.box((0.35, 0.02, 1.72), (x, -0.25, 0.15), "#060808", "black", 0, wear=0)
            m.box((0.36, 0.02, 1.76), (x - 0.29, -0.4, 0.13), "#5d6f62", "iron", 0.006, (0, 0, 62))
        else:
            m.box((0.36, 0.015, 1.76), (x, -0.255, 0.13), "#56696c", "iron", 0.006)
            for k in range(5):
                m.box((0.2, 0.01, 0.014), (x, -0.265, 1.62 + k * 0.035), "#101414", "black", 0.002)
            m.box((0.03, 0.03, 0.12), (x + 0.13, -0.27, 0.95), BRASS, "brass", 0.006)
    m.cushion((0.5, 0.36, 0.2), (0.3, 0.02, 1.96), "#8a4a2a", "leather", 0.6, rough=0.03)


@make("porthole", ground=False, drown=0.5)
def porthole(m):
    m.lathe([(0.24, 0), (0.33, 0), (0.33, 0.03), (0.3, 0.05), (0.27, 0.05), (0.245, 0.02)], (0, 0, 0), BRASS, "brass", 32, (90, 0, 0))
    m.lathe([(0, 0.012), (0.25, 0.012)], (0, 0, 0), "#5c8296", "glow", 28, (90, 0, 0), wear=0)
    for i in range(8):
        a = i / 8 * math.tau
        m.ball(0.016, (math.cos(a) * 0.3, -0.05, math.sin(a) * 0.3), BRASS, "gold", 8)
    m.tube([(-0.3, -0.05, 0.0), (-0.36, -0.07, 0.02), (-0.37, -0.07, 0.12)], 0.016, BRASS, "brass", 8)


@make("engine", drown=0.9)
def engine(m):
    m.box((2.5, 1.5, 0.35), (0, 0, 0), "#2f3a3c", "iron", 0.03)
    for i in range(3):
        x = -0.8 + i * 0.8
        m.cyl(0.3, 0.75, (x, 0.15, 1.45), HULL, "iron", 24, 0.02)
        m.lathe([(0, 0), (0.34, 0), (0.34, 0.07), (0.2, 0.12), (0, 0.13)], (x, 0.15, 2.2), "#3b4a4d", "iron", 24)
        rivets(m, [(x + math.cos(a) * 0.31, 0.15 + math.sin(a) * 0.31, 2.28) for a in [k / 8 * math.tau for k in range(8)]], 0.022)
        m.cyl(0.05, 0.95 - i * 0.14, (x, 0.15, 0.75 + i * 0.14), "#b9bdb8", "silver", 14)
        for s in (-1, 1):
            m.box((0.09, 0.12, 1.15), (x + s * 0.25, 0.15 + s * 0.28, 0.32), "#36454a", "iron", 0.015, (0, s * -4, 0))
        m.lathe([(0, -0.07), (0.3, -0.07), (0.34, -0.03), (0.34, 0.03), (0.3, 0.07), (0, 0.07)], (x, 0.15, 0.62), "#59686a", "iron", 24, (0, 90, 0))
        m.box((0.1, 0.1, 0.5), (x, 0.15, 0.55), "#a9aca4", "silver", 0.02, (0, 14 - i * 17, 0))
    m.tube([(-1.2, 0.15, 0.62), (1.35, 0.15, 0.62)], 0.07, "#8d918c", "silver", 14, 1)
    m.tube([(-1.1, 0.55, 2.0), (-0.3, 0.62, 2.1), (0.6, 0.62, 2.1), (1.15, 0.5, 1.7), (1.18, 0.5, 0.4)], 0.09, RUST, "iron", 12, 4)
    m.box((0.5, 0.12, 0.5), (0.95, -0.68, 1.0), "#2a3335", "iron", 0.02)
    for x, z in ((0.83, 1.32), (1.07, 1.32), (0.95, 1.12)):
        m.lathe([(0, 0.02), (0.085, 0.02), (0.095, 0.035), (0.105, 0.02), (0.105, 0)], (x, -0.74, z), BRASS, "gold", 20, (90, 0, 0))
        m.lathe([(0, 0.024), (0.084, 0.024)], (x, -0.74, z), IVORY, "ceramic", 20, (90, 0, 0), wear=0)
        m.tube([(x, -0.768, z), (x + 0.045, -0.768, z + 0.04)], 0.005, RED, "black", 4, 1)
    m.tube([(0.95, -0.68, 1.0), (0.95, -0.5, 0.5), (0.95, -0.3, 0.3)], 0.04, STEEL, "iron", 8)
    wheel(m, (-0.95, -0.72, 1.05), 0.2, 0.018, 5)
    m.tube([(-0.95, -0.72, 1.05), (-0.95, -0.2, 1.05)], 0.03, STEEL, "iron", 8, 1)


@make("valve", ground=False, drown=0.8)
def valve(m):
    m.tube([(-0.55, -0.1, 0.8), (-0.5, -0.12, 0.1), (-0.3, -0.12, 0), (0.3, -0.12, 0), (0.5, -0.12, -0.1), (0.55, -0.1, -0.9)], 0.055, "#5c5146", "iron", 12, 5)
    m.lathe([(0.09, -0.06), (0.09, 0.06)], (0, -0.12, 0), "#4a4138", "iron", 16, (0, 90, 0))
    m.cyl(0.025, 0.14, (0, -0.15, 0), STEEL, "iron", 10, rot=(90, 0, 0))
    wheel(m, (0, -0.3, 0), 0.15, 0.015, 5)
    for x in (-0.42, 0.42):
        m.ring(0.07, 0.02, (x, -0.12, 0), RUST, "iron", 16, 6, (0, 90, 0))


@make("lifebuoy", ground=False, drown=0.4)
def lifebuoy(m):
    m.ring(0.28, 0.075, (0, -0.08, 0), "#d9d2c0", "cloth", 36, 12, (90, 0, 0))
    for i in range(4):
        a = i / 4 * math.tau + 0.785
        m.tube([(math.cos(a - 0.2) * 0.28, -0.08, math.sin(a - 0.2) * 0.28), (math.cos(a) * 0.283, -0.08, math.sin(a) * 0.283), (math.cos(a + 0.2) * 0.28, -0.08, math.sin(a + 0.2) * 0.28)], 0.081, "#a8382c", "cloth", 12, 3)
    m.tube([(0.26, -0.17, 0.2), (0.05, -0.18, 0.31), (-0.22, -0.17, 0.22), (-0.35, -0.1, -0.1), (-0.12, -0.17, -0.4), (0.1, -0.16, -0.62)], 0.012, "#b39a6c", "cloth", 6, 5)


@make("cagelamp", ground=False, drown=0.6)
def cagelamp(m):
    """Bulkhead lamp; same place as a sconce."""
    m.lathe([(0, 0), (0.13, 0), (0.13, 0.025), (0.1, 0.045), (0, 0.045)], (0, 0, 0.2), "#4c5a5c", "iron", 20, (90, 0, 0))
    m.lathe([(0, 0.17), (0.045, 0.16), (0.075, 0.12), (0.082, 0.045)], (0, 0, 0.2), "#ffd9a0", "glow", 18, (90, 0, 0), wear=0)
    for i in range(4):
        a = i / 4 * math.pi
        c, s = math.cos(a), math.sin(a)
        m.tube([(c * 0.105, -0.04, 0.2 + s * 0.105), (c * 0.1, -0.14, 0.2 + s * 0.1), (0, -0.2, 0.2), (-c * 0.1, -0.14, 0.2 - s * 0.1), (-c * 0.105, -0.04, 0.2 - s * 0.105)], 0.0075, STEEL, "iron", 6, 4)
    m.tube([(0, -0.02, 0.32), (0, -0.02, 1.1)], 0.014, "#38474a", "iron", 6, 1)


@make("chains", drown=0.9)
def chains(m):
    rnd = random.Random(5)
    for i in range(34):
        a, r, z = i * 0.62, 0.42 - i * 0.008, 0.035 + i * 0.0085
        m.ring(0.062, 0.017, (math.cos(a) * r + rnd.uniform(-0.03, 0.03), math.sin(a) * r * 0.8, z), RUST, "iron", 12, 6, (rnd.uniform(-20, 20) + (90 if i % 2 else 0), rnd.uniform(-25, 25), math.degrees(a)))
    m.box((0.12, 0.12, 0.9), (0.2, 0.1, 0.08), "#3b3f3f", "iron", 0.03, (0, 62, 20))
    m.tube([(-0.45, -0.25, 0.1), (-0.2, -0.38, 0.06), (0.15, -0.36, 0.08), (0.42, -0.12, 0.2)], [0.02, 0.06, 0.06, 0.02], "#3b3f3f", "iron", 10, 4)


@make("telegraph", drown=0.3)
def telegraph(m):
    m.lathe([(0, 0), (0.19, 0), (0.19, 0.04), (0.08, 0.1), (0.06, 0.3), (0.06, 0.85), (0.1, 0.92), (0, 0.95)], (0, 0, 0), BRASS, "brass", 24)
    m.lathe([(0, -0.09), (0.21, -0.09), (0.23, -0.06), (0.23, 0.06), (0.21, 0.09), (0, 0.09)], (0, 0, 1.12), BRASS, "gold", 36, (90, 0, 0))
    for s in (-1, 1):
        m.lathe([(0, 0.094), (0.19, 0.093)], (0, 0, 1.12), IVORY, "ceramic", 32, (90 * s, 0, 0), wear=0)
        for i in range(9):
            a = math.radians(-60 + i * 37.5)
            m.tube([(math.sin(a) * 0.07, -s * 0.097, 1.12 + math.cos(a) * 0.07), (math.sin(a) * 0.185, -s * 0.097, 1.12 + math.cos(a) * 0.185)], 0.003, "#1c1814", "black", 4, 1)
    m.tube([(0.02, -0.12, 1.12), (0.06, -0.14, 1.3), (0.09, -0.14, 1.45)], [0.02, 0.013, 0.012], BRASS, "gold", 8)
    m.ball(0.026, (0.095, -0.14, 1.47), WOOD, "varnish", 12)


# --- The clinic --------------------------------------------------------------------------
@make("wardbed", drown=0.6)
def wardbed(m):
    for y, h in ((0.98, 1.1), (-0.98, 0.78)):
        m.tube([(-0.44, y, 0), (-0.44, y, h - 0.12), (-0.34, y, h), (0.34, y, h), (0.44, y, h - 0.12), (0.44, y, 0)], 0.02, BONE, "ceramic", 10, 4)
        for i in range(5):
            m.tube([(-0.28 + i * 0.14, y, 0.42), (-0.28 + i * 0.14, y, h)], 0.0085, BONE, "ceramic", 6, 1)
        m.tube([(-0.44, y, 0.42), (0.44, y, 0.42)], 0.014, BONE, "ceramic", 8, 1)
        for x in (-0.44, 0.44):
            m.lathe([(0, -0.022), (0.05, -0.02), (0.05, 0.02), (0, 0.022)], (x, y, 0.05), "#22282a", "black", 14, (0, 90, 0))
    m.box((0.86, 1.94, 0.045), (0, 0, 0.4), STEEL, "iron", 0.008)
    m.cushion((0.84, 1.9, 0.14), (0, 0, 0.43), "#a8a28c", "cloth", 0.25, rough=0.018)
    m.cushion((0.5, 0.34, 0.1), (0, 0.74, 0.55), IVORY, "cloth", 0.7, (6, 0, 0), rough=0.02)
    # Restraints, buckled on nobody.
    for y in (0.35, -0.55):
        m.cushion((0.92, 0.09, 0.025), (0, y, 0.565), "#5b3a24", "leather", 0.2, rough=0.03)
        m.box((0.07, 0.11, 0.02), (0.18, y, 0.585), STEEL, "silver", 0.006)
        for s in (-1, 1):
            m.tube([(s * 0.42, y, 0.57), (s * 0.47, y, 0.48), (s * 0.45, y, 0.36)], 0.02, "#5b3a24", "leather", 6, 3, flat=0.4)


@make("drip", drown=0.4)
def drip(m):
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        m.tube([(0, 0, 0.1), (math.cos(a) * 0.24, math.sin(a) * 0.24, 0.05)], 0.012, STEEL, "silver", 6, 1)
        m.ball(0.026, (math.cos(a) * 0.24, math.sin(a) * 0.24, 0.026), "#16191a", "black", 8)
    m.tube([(0, 0, 0.08), (0, 0, 1.9)], 0.011, STEEL, "silver", 8, 1)
    m.tube([(-0.14, 0, 1.84), (-0.12, 0, 1.9), (0, 0, 1.9), (0.12, 0, 1.9), (0.14, 0, 1.84)], 0.007, STEEL, "silver", 6, 3)
    m.lathe([(0, 0), (0.05, 0.012), (0.056, 0.04), (0.056, 0.17), (0.02, 0.2), (0.02, 0.23), (0, 0.23)], (-0.14, 0, 1.6), "#4c1518", "glass", 18)
    m.tube([(-0.14, 0, 1.6), (-0.15, -0.02, 1.2), (-0.06, -0.1, 0.8), (-0.16, -0.16, 0.45), (-0.05, -0.2, 0.3)], 0.0055, "#6d2020", "wet", 5, 5)


@make("wheelchair", drown=0.6)
def wheelchair(m):
    for s in (-1, 1):
        m.ring(0.3, 0.014, (s * 0.3, 0.08, 0.31), "#1b1f20", "black", 36, 7, (0, 90, 0))
        m.ring(0.26, 0.007, (s * 0.335, 0.08, 0.31), STEEL, "silver", 32, 6, (0, 90, 0))
        for i in range(9):
            a = i / 9 * math.pi
            m.tube([(s * 0.3, 0.08 + math.cos(a) * 0.29, 0.31 + math.sin(a) * 0.29), (s * 0.3, 0.08 - math.cos(a) * 0.29, 0.31 - math.sin(a) * 0.29)], 0.0025, STEEL, "silver", 4, 1)
        m.ring(0.07, 0.014, (s * 0.24, -0.4, 0.085), "#1b1f20", "black", 18, 6, (0, 90, 0))
        m.tube([(s * 0.24, 0.32, 1.02), (s * 0.24, 0.24, 0.95), (s * 0.24, 0.2, 0.5), (s * 0.24, -0.26, 0.5), (s * 0.23, -0.34, 0.35), (s * 0.2, -0.52, 0.12)], 0.013, STEEL, "silver", 8, 4)
        m.tube([(s * 0.25, 0.2, 0.74), (s * 0.25, -0.2, 0.74), (s * 0.25, -0.22, 0.5)], 0.013, STEEL, "silver", 8, 3)
        m.box((0.05, 0.3, 0.03), (s * 0.25, 0, 0.745), "#4a2f22", "leather", 0.01)
        m.box((0.15, 0.14, 0.015), (s * 0.11, -0.52, 0.12), STEEL, "iron", 0.005, (18, 0, 0))
    m.cushion((0.46, 0.46, 0.06), (0, -0.02, 0.48), "#4a2f22", "leather", 0.3, rough=0.02)
    m.cushion((0.46, 0.05, 0.46), (0, 0.21, 0.52), "#4a2f22", "leather", 0.3, (-6, 0, 0), rough=0.02)
    m.cushion((0.4, 0.42, 0.05), (0.06, -0.08, 0.53), "#7c8a80", "cloth", 0.5, (0, 0, 16), rough=0.05)


@make("gurney", drown=0.4)
def gurney(m):
    for x in (-0.28, 0.28):
        for y in (-0.8, 0.8):
            m.tube([(x, y, 0.72), (x, y, 0.09)], 0.014, STEEL, "silver", 8, 1)
            m.lathe([(0, -0.016), (0.055, -0.015), (0.055, 0.015), (0, 0.016)], (x, y, 0.055), "#1b1f20", "black", 16, (0, 90, 0))
        m.tube([(x, -0.8, 0.24), (x, 0.8, 0.24)], 0.011, STEEL, "silver", 6, 1)
    m.box((0.62, 1.86, 0.035), (0, 0, 0.72), STEEL, "silver", 0.01)

    def sheet(p, n):
        # Cloth falls straight where nobody lies under it.
        f = 0
        if p.z < 0.86:
            f = math.sin(p.y * 24 + p.x * 9) * 0.014
        return p + Vector((n.x, n.y, 0)) * f
    # Somebody lies there. The feet are a little too far apart from the rest.
    m.blob([("limb", (0, 0.42, 0.88), (0, -0.05, 0.86), 0.14, 0.12, 1), ("limb", (-0.16, 0.42, 0.87), (0.16, 0.42, 0.87), 0.075, 0.075), ("ball", (0, 0.74, 0.86), 0.105, (0.85, 1, 1)), ("limb", (0, 0.74, 0.95), (0, 0.72, 0.965), 0.02, 0.02),
            ("limb", (0.07, -0.05, 0.84), (0.09, -0.7, 0.83), 0.075, 0.05), ("limb", (-0.07, -0.05, 0.84), (-0.09, -0.7, 0.83), 0.075, 0.05), ("limb", (0.1, -0.74, 0.84), (0.12, -0.76, 0.93), 0.04, 0.03), ("limb", (-0.1, -0.74, 0.84), (-0.13, -0.75, 0.93), 0.04, 0.03),
            ("ball", (0, 0, 0.76), 0.34, (1, 2.6, 0.16))], "#b9b5a2", "cloth", 0.016, 6, 5200, 0.012, 6, sculpt=sheet)
    m.blob([("limb", (0.3, 0.2, 0.78), (0.37, 0.12, 0.6), 0.036, 0.024), ("limb", (0.37, 0.12, 0.6), (0.375, 0.1, 0.5), 0.028, 0.026), *[("limb", (0.36 + i * 0.012, 0.07 + i * 0.02, 0.49), (0.365 + i * 0.012, 0.05 + i * 0.024, 0.4), 0.0095, 0.006) for i in range(4)]],
           "#8d9484", "skin", 0.008, 2, 900)
    m.tube([(0.375, 0.1, 0.55), (0.4, 0.08, 0.5)], 0.003, "#3a2a20", "cloth", 4, 1)
    m.box((0.06, 0.004, 0.09), (0.41, 0.075, 0.42), IVORY, "paper", 0.001)


@make("optable", drown=0.4)
def optable(m):
    m.lathe([(0, 0), (0.36, 0), (0.36, 0.05), (0.13, 0.11), (0.1, 0.3), (0.1, 0.66), (0, 0.66)], (0, 0, 0), STEEL, "silver", 28)
    m.box((0.62, 1.0, 0.06), (0, 0, 0.7), STEEL, "silver", 0.012)
    m.cushion((0.58, 0.98, 0.07), (0, 0, 0.75), "#1f2a2a", "leather", 0.15)
    m.box((0.56, 0.62, 0.05), (0, 0.78, 0.78), STEEL, "silver", 0.012, (12, 0, 0))
    m.cushion((0.52, 0.6, 0.06), (0, 0.78, 0.83), "#1f2a2a", "leather", 0.15, (12, 0, 0))
    m.box((0.56, 0.5, 0.05), (0, -0.75, 0.62), STEEL, "silver", 0.012, (-22, 0, 0))
    for s in (-1, 1):
        m.box((0.12, 0.62, 0.03), (s * 0.42, 0.25, 0.76), STEEL, "silver", 0.01, (0, 0, s * -28))
        m.cushion((0.14, 0.07, 0.03), (s * 0.46, 0.38, 0.79), "#5b3a24", "leather", 0.2, (0, 0, s * -28))
    # What was left on the sheet.
    m.blob([("ball", (0.05, 0.05, 0.805), 0.16, (1, 1.6, 0.1)), ("ball", (-0.12, -0.3, 0.8), 0.1, (1.2, 1, 0.12)), ("limb", (0.28, 0.0, 0.8), (0.31, -0.02, 0.6), 0.02, 0.01)], "#2a0607", "wet", 0.012, 2, 900, wear=0)


@make("oplamp", ground=False, drown=0.3)
def oplamp(m):
    """Hangs from the ceiling at the origin, over a table."""
    m.lathe([(0, 0), (0.12, 0), (0.1, -0.05), (0, -0.05)], (0, 0, 0), BONE, "ceramic", 20)
    m.tube([(0, 0, 0), (0, 0, -0.35), (0.3, 0, -0.5), (0.3, 0, -0.75), (0, 0, -0.8)], 0.022, BONE, "ceramic", 10, 4)
    m.lathe([(0, -0.78), (0.2, -0.8), (0.42, -0.87), (0.45, -0.93), (0.43, -0.93), (0.4, -0.89), (0, -0.84)], (0, 0, 0), BONE, "ceramic", 36)
    for i in range(7):
        a = i / 6 * math.tau
        x, y = (math.cos(a) * 0.27, math.sin(a) * 0.27) if i < 6 else (0, 0)
        m.lathe([(0, 0), (0.085, 0), (0.095, -0.02), (0.09, 0.03)], (x, y, -0.9), STEEL, "silver", 18)
        m.lathe([(0, -0.012), (0.078, -0.008)], (x, y, -0.905), "#e8fff2", "glow", 16, wear=0)


@make("cabinet", drown=0.6)
def cabinet(m):
    m.box((0.96, 0.36, 0.7), (0, 0, 0.08), BONE, "ceramic", 0.012)
    m.box((0.96, 0.03, 1.1), (0, 0.165, 0.78), BONE, "ceramic", 0.01)
    for x in (-0.465, 0.465):
        m.box((0.03, 0.36, 1.1), (x, 0, 0.78), BONE, "ceramic", 0.008)
    for z in (0.78, 1.14, 1.5, 1.86):
        m.box((0.96, 0.36, 0.02), (0, 0, z), BONE, "ceramic", 0.005)
    rnd = random.Random(2)
    for z in (0.8, 1.16, 1.52):
        x = -0.4
        while x < 0.4:
            r, h = rnd.uniform(0.022, 0.05), rnd.uniform(0.09, 0.22)
            tint = rnd.choice(("#5a2a14", "#20443c", "#74683a", "#3a1618", "#8d9a8c"))
            m.lathe([(0, 0), (r, 0.004), (r, h * 0.72), (r * 0.45, h * 0.82), (r * 0.45, h), (0, h)], (x + r, rnd.uniform(-0.07, 0.06), z), tint, "glass", 12)
            x += r * 2 + rnd.uniform(0.012, 0.05)
    # In the tallest jar, something keeps its shape.
    m.lathe([(0, 0), (0.1, 0.005), (0.1, 0.25), (0.105, 0.26), (0.105, 0.29), (0, 0.29)], (0.24, -0.02, 1.52), "#7f8f5a", "glass", 22)
    m.ball(0.062, (0.24, -0.075, 1.64), "#b49a86", "skin", 14, (0.9, 0.6, 1.1))
    for s in (-1, 1):
        m.box((0.46, 0.01, 0.62), (s * 0.235, -0.185, 0.12), "#c6c3b2", "ceramic", 0.005)
        m.ball(0.016, (s * 0.04, -0.2, 0.45), STEEL, "silver", 8)


@make("screen", drown=0.5)
def screen(m):
    for i, (x, y, a) in enumerate(((-0.62, 0.06, 18), (0, 0, -16), (0.6, 0.04, 20))):
        m.box((0.6, 0.02, 1.5), (x, y, 0.2), "#b3b7a4", "cloth", 0.004, (0, 0, a))
        c, s = math.cos(math.radians(a)) * 0.31, math.sin(math.radians(a)) * 0.31
        for k in (-1, 1):
            m.tube([(x + k * c, y + k * s, 0), (x + k * c, y + k * s, 1.75)], 0.012, STEEL, "silver", 8, 1)
        for z in (0.18, 1.72):
            m.tube([(x - c, y - s, z), (x + c, y + s, z)], 0.01, STEEL, "silver", 8, 1)
    m.blob([("ball", (0.02, -0.015, 1.1), 0.13, (1, 0.12, 1.2)), ("ball", (0.07, -0.015, 0.78), 0.06, (1, 0.16, 2.6))], "#4a1210", "cloth", 0.01, 2, 600, wear=0)


@make("morgue", drown=0.5)
def morgue(m):
    m.box((2.2, 0.7, 1.95), (0, 0.1, 0), "#9aa49c", "iron", 0.015)
    for c in range(3):
        for r in range(3):
            x, z = -0.72 + c * 0.72, 0.08 + r * 0.62
            if (c, r) == (1, 1):
                m.box((0.62, 0.02, 0.52), (x, -0.255, z), "#040605", "black", 0, wear=0)
                m.box((0.6, 0.85, 0.03), (x, -0.62, z + 0.05), STEEL, "silver", 0.008)
                m.box((0.64, 0.03, 0.54), (x + 0.45, -0.52, z), "#b4beb4", "iron", 0.02, (0, 0, 72))
                # Two feet and a label.
                for s in (-1, 1):
                    m.blob([("limb", (x + s * 0.09, -0.4, z + 0.13), (x + s * 0.1, -0.78, z + 0.12), 0.05, 0.036), ("limb", (x + s * 0.1, -0.8, z + 0.12), (x + s * 0.13, -0.84, z + 0.27), 0.036, 0.026),
                            *[("limb", (x + s * (0.105 + k * 0.014), -0.84, z + 0.28 - k * 0.008), (x + s * (0.108 + k * 0.015), -0.85, z + 0.31 - k * 0.012), 0.0115 - k * 0.001, 0.009) for k in range(4)]], "#8d9484", "skin", 0.008, 2, 900)
                m.box((0.06, 0.004, 0.1), (x + 0.1, -0.88, z + 0.14), IVORY, "paper", 0.001, (0, 12, 0))
                m.cushion((0.5, 0.5, 0.2), (x, -0.4, z + 0.08), "#b9b5a2", "cloth", 0.7, rough=0.04)
            else:
                m.box((0.64, 0.05, 0.54), (x, -0.26, z), "#b4beb4", "iron", 0.02)
                m.box((0.16, 0.05, 0.035), (x, -0.3, z + 0.27), STEEL, "silver", 0.01)
                m.box((0.12, 0.008, 0.06), (x, -0.288, z + 0.38), IVORY, "paper", 0.002)


@make("tub", drown=0.6)
def tub(m):
    """Hydrotherapy: the lid is laced around whoever is inside."""
    m.box((0.86, 1.8, 0.7), (0, 0, 0.06), BONE, "ceramic", 0.12, taper=1.06, seg=4)
    for x in (-0.3, 0.3):
        for y in (-0.7, 0.7):
            m.ball(0.06, (x, y, 0.05), STEEL, "iron", 10)
    m.cushion((0.92, 1.72, 0.1), (0, -0.04, 0.73), "#8b8467", "cloth", 0.35, rough=0.05)
    m.ring(0.15, 0.028, (0, 0.62, 0.83), "#6e6a55", "cloth", 28, 8)
    m.lathe([(0, 0), (0.14, 0)], (0, 0.62, 0.832), "#030404", "black", 24, wear=0)
    for s in (-1, 1):
        for i in range(7):
            y = -0.75 + i * 0.22
            m.ball(0.017, (s * 0.455, y, 0.74), BRASS, "brass", 8)
            m.tube([(s * 0.42, y, 0.8), (s * 0.47, y + 0.05, 0.72), (s * 0.45, y + 0.11, 0.62)], 0.008, "#4e3a26", "cloth", 5, 3)
    m.tube([(0.2, 0.92, 0.7), (0.2, 0.96, 1.05), (0.2, 0.8, 1.1), (0.2, 0.74, 1.0)], 0.02, STEEL, "silver", 10, 4)


@make("shockchair", drown=0.4)
def shockchair(m):
    m.box((0.62, 0.6, 0.08), (0, 0, 0.44), WOOD, "varnish", 0.012)
    m.box((0.6, 0.07, 0.95), (0, 0.28, 0.5), WOOD, "varnish", 0.015, (-6, 0, 0))
    for s in (-1, 1):
        for y in (-0.24, 0.25):
            m.box((0.08, 0.08, 0.45), (s * 0.26, y, 0), WOOD, "varnish", 0.012)
        m.box((0.09, 0.56, 0.05), (s * 0.31, -0.02, 0.68), WOOD, "varnish", 0.012)
        m.box((0.07, 0.07, 0.2), (s * 0.31, -0.24, 0.5), WOOD, "varnish", 0.01)
        m.ring(0.055, 0.014, (s * 0.31, -0.18, 0.76), "#5b3a24", "leather", 18, 6, (90, 0, 0))
        m.ring(0.06, 0.014, (s * 0.2, -0.28, 0.2), "#5b3a24", "leather", 18, 6)
    m.lathe([(0.125, 0), (0.13, 0.03), (0.09, 0.11), (0, 0.14)], (0, 0.16, 1.42), STEEL, "silver", 24)
    m.tube([(0, 0.34, 1.35), (0, 0.36, 1.62), (0, 0.16, 1.66), (0, 0.16, 1.55)], 0.016, STEEL, "iron", 8, 4)
    m.tube([(0.04, 0.16, 1.55), (0.2, 0.3, 1.6), (0.45, 0.4, 1.1), (0.55, 0.42, 0.6)], 0.013, "#1a1414", "black", 6, 5)
    m.box((0.34, 0.26, 0.62), (0.62, 0.3, 0), "#5a4030", "wood", 0.015)
    m.lathe([(0, 0.0), (0.09, 0), (0.09, 0.015), (0, 0.02)], (0.62, 0.17, 0.45), IVORY, "ceramic", 22, (90, 0, 0), wear=0)
    m.tube([(0.62, 0.14, 0.45), (0.67, 0.14, 0.5)], 0.005, RED, "black", 5, 1)


@make("tubelight", ground=False, drown=0.4)
def tubelight(m):
    """Ceiling light of the wards, one end hanging."""
    m.box((0.2, 1.3, 0.05), (0, 0, -0.16), BONE, "ceramic", 0.012, (3, 0, 0))
    for x in (-0.05, 0.05):
        m.tube([(x, -0.6, -0.225), (x, 0.6, -0.16)], 0.018, "#d9fff0", "glow", 10, 1, wear=0)
    m.tube([(0, 0.5, -0.12), (0, 0.5, 0)], 0.006, STEEL, "iron", 5, 1)
    m.tube([(0, -0.5, -0.17), (0.02, -0.5, 0)], 0.006, STEEL, "iron", 5, 1)
    m.tube([(0, 0.0, -0.13), (0.05, 0.05, -0.05), (0, 0.1, 0)], 0.005, "#1a1414", "black", 5, 3)


@make("wallcross", ground=False, drown=0.4)
def wallcross(m):
    # Hung the wrong way up; nobody ever turned it back.
    m.box((0.07, 0.03, 0.62), (0, -0.02, -0.31), DARK, "varnish", 0.008)
    m.box((0.38, 0.03, 0.07), (0, -0.02, -0.16), DARK, "varnish", 0.008)


# --- The fair -------------------------------------------------------------------------------
def pony(m, coat="#d9cdb0", saddle=RED):
    def shape(p, n):
        return p
    m.blob([("limb", (0, 0.36, 1.12), (0, -0.34, 1.15), 0.175, 0.165, 1), ("ball", (0, 0.42, 1.14), 0.19), ("limb", (0, -0.36, 1.2), (0, -0.62, 1.62), 0.14, 0.085), ("limb", (0, -0.62, 1.64), (0, -0.9, 1.46), 0.088, 0.055),
            ("limb", (0.05, -0.6, 1.72), (0.065, -0.58, 1.82), 0.022, 0.008), ("limb", (-0.05, -0.6, 1.72), (-0.065, -0.58, 1.82), 0.022, 0.008),
            *[q for s in (1, -1) for q in (("limb", (s * 0.1, -0.36, 1.06), (s * 0.11, -0.62, 0.84), 0.07, 0.04), ("limb", (s * 0.11, -0.62, 0.84), (s * 0.11, -0.46 - 0.1 * s, 0.6), 0.04, 0.028),
              ("limb", (s * 0.1, 0.42, 1.04), (s * 0.11, 0.62, 0.8), 0.08, 0.042), ("limb", (s * 0.11, 0.62, 0.8), (s * 0.11, 0.82, 0.62), 0.042, 0.028))]],
           coat, "ceramic", 0.016, 5, 5200, 0.006, 5, sculpt=shape, wear=0.8)
    for s in (-1, 1):
        for x, y, z in ((s * 0.11, -0.46 - 0.1 * s, 0.57), (s * 0.11, 0.84, 0.6)):
            m.lathe([(0, -0.03), (0.045, -0.03), (0.034, 0.03), (0, 0.03)], (x, y, z), DARK, "ceramic", 12)
        m.ball(0.02, (s * 0.072, -0.7, 1.6), "#070606", "wet", 10, wear=0)
        m.ring(0.024, 0.006, (s * 0.074, -0.7, 1.6), "#7a1d1a", "ceramic", 14, 5, (0, 90, 0))
        # Lips drawn back on rows of human teeth.
        for i in range(5):
            m.box((0.008, 0.017, 0.022), (s * 0.045, -0.93 + i * 0.022, 1.415 + i * 0.012), IVORY, "ceramic", 0.003, seg=1, wear=0)
        m.tube([(s * 0.05, -0.95, 1.44), (s * 0.06, -0.88, 1.45), (s * 0.06, -0.81, 1.5)], 0.007, "#5a1414", "ceramic", 5, 3, wear=0)
        m.tube([(s * 0.075, -0.86, 1.47), (s * 0.12, -0.6, 1.4), (s * 0.15, -0.3, 1.34)], 0.009, GOLD, "gold", 6, 3)
    mane = random.Random(4)
    for i in range(9):
        t = i / 8
        y, z = -0.63 + 0.3 * t, 1.74 - 0.46 * t
        m.tube([(0, y, z), (0.08 * mane.choice((-1, 1)), y + 0.08, z - 0.02), (0.13 * mane.choice((-1, 1)), y + 0.13, z - 0.15)], [0.03, 0.03, 0.006], "#3b2a22", "ceramic", 7, 3)
    m.tube([(0, 0.58, 1.2), (0.02, 0.76, 1.16), (0, 0.84, 0.95), (0.03, 0.86, 0.72)], [0.04, 0.05, 0.04, 0.006], "#3b2a22", "ceramic", 8, 4)
    m.cushion((0.37, 0.46, 0.1), (0, 0.02, 1.25), saddle, "velvet", 0.7)
    m.cushion((0.42, 0.52, 0.2), (0, 0.02, 1.1), NAVY, "ceramic", 0.6)
    for x in (-0.21, 0.21):
        for i in range(4):
            m.ball(0.018, (x, -0.18 + i * 0.13, 1.14), GOLD, "gold", 8)


@make("pony", ground=False, drown=0.25)
def carousel_pony(m):
    pony(m)
    m.tube([(0, -0.04, -0.2), (0, -0.04, 3.0)], 0.024, GOLD, "gold", 12, 1)


@make("horse", drown=0.25)
def loose_horse(m):
    """Torn from its pole and heavy: it lies on a rocker."""
    pony(m, "#cdbb95", "#5a2350")
    for p in m.parts:
        for v in p["o"].data.vertices:
            v.co = Vector((v.co.x, v.co.y, v.co.z - 0.42)) * 0.86
    for s in (-1, 1):
        m.tube([(s * 0.14, -0.75, 0.16), (s * 0.15, -0.3, 0.045), (s * 0.15, 0.3, 0.045), (s * 0.14, 0.75, 0.16)], 0.03, WOOD, "varnish", 8, 5)
    for y in (-0.38, 0.45):
        m.tube([(-0.15, y, 0.07), (0.15, y, 0.07)], 0.02, WOOD, "varnish", 8, 1)


@make("platform", drown=0.4)
def platform(m):
    """The carousel's deck, 4 m wide each way; it turns around its axis."""
    m.lathe([(0, 0), (3.9, 0), (3.95, 0.05), (3.95, 0.2), (3.85, 0.24), (0, 0.24)], (0, 0, 0), "#6d4630", "wood", 48)
    for i in range(24):
        a = i / 24 * math.tau
        m.box((1.0, 0.05, 0.17), (math.cos(a) * 3.96, math.sin(a) * 3.96, 0.03), (RED, CREAM)[i % 2], "ceramic", 0.008, (0, 0, math.degrees(a) + 90))
    m.lathe([(1.05, 0.24), (1.05, 0.5), (0.95, 0.55), (0.95, 2.4), (1.15, 2.6), (1.15, 2.72), (0, 2.72)], (0, 0, 0), NAVY, "wood", 8, flute=0)
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        c, s = math.cos(a), math.sin(a)
        m.box((0.6, 0.02, 1.5), (c * 0.89, s * 0.89, 0.72), "#8fa3a3", "glass", 0.004, (0, 0, math.degrees(a) + 90), wear=0)
        for k in (-1, 1):
            m.box((0.05, 0.05, 1.7), (c * 0.9 - s * k * 0.33, s * 0.9 + c * k * 0.33, 0.65), GOLD, "gold", 0.012, (0, 0, math.degrees(a) + 90))
        m.ball(0.12, (c * 0.95, s * 0.95, 2.45), GOLD, "gold", 12, (1, 1, 0.8))


@make("canopy", ground=False, drown=0.3)
def canopy(m):
    """Its striped roof, bulbs under the rim. Origin at floor level."""
    for i in range(24):
        a0, a1 = i / 24 * math.tau, (i + 1) / 24 * math.tau
        bm = bmesh.new()
        ring = lambda a, r, z: bm.verts.new((math.cos(a) * r, math.sin(a) * r, z))
        p = [ring(a0, 1.0, 2.94), ring(a1, 1.0, 2.94), ring(a1, 4.1, 2.62), ring(a0, 4.1, 2.62), ring(a0, 4.12, 2.42), ring(a1, 4.12, 2.42), ring((a0 + a1) / 2, 4.12, 2.3)]
        bm.faces.new(p[:4])
        bm.faces.new((p[3], p[2], p[5], p[4]))
        bm.faces.new((p[4], p[5], p[6]))
        m.add(bm, (RED, CREAM)[i % 2], "cloth", angle=20, wear=0.2)
        if i % 2 == 0:
            m.ball(0.034, (math.cos(a0) * 4.14, math.sin(a0) * 4.14, 2.6), "#ffcf86", "glow", 8, wear=0)
    m.ring(4.1, 0.035, (0, 0, 2.62), GOLD, "gold", 64, 6)


@make("clownhead", drown=0.4)
def clownhead(m):
    """A float's giant head left on the floor, mouth wide enough to climb into."""
    def face(p, n):
        return p + n * (0.012 * math.sin(p.z * 40) * (p.y > 0.2))
    m.blob([("ball", (0, 0, 0.72), 0.7, (0.92, 0.85, 1.02)), ("ball", (0.42, -0.34, 0.62), 0.22), ("ball", (-0.42, -0.34, 0.62), 0.22), ("ball", (0, -0.42, 0.24), 0.3, (1.2, 0.8, 0.8)), ("limb", (-0.4, -0.5, 1.03), (0.4, -0.5, 1.03), 0.09, 0.09)],
           "#d8cdb6", "paper", 0.04, 5, 4200, 0.02, 2.2, sculpt=face, wear=1)
    m.ball(0.17, (0, -0.72, 0.72), "#b32b22", "ceramic", 18)
    for s in (-1, 1):
        m.ball(0.15, (s * 0.25, -0.55, 0.95), "#eae2cc", "ceramic", 18, (1, 0.5, 1.1), wear=0)
        m.ball(0.05, (s * 0.21, -0.63, 0.93), "#060505", "wet", 12, wear=0)
        m.tube([(s * 0.1, -0.62, 1.16), (s * 0.27, -0.62, 1.26), (s * 0.44, -0.48, 1.17)], [0.02, 0.035, 0.012], "#201614", "ceramic", 8, 4)
        for i in range(9):
            a = math.radians(20 + i * 14)
            m.ball(0.15, (s * (0.62 + 0.1 * math.sin(i * 2)), 0.02 + 0.12 * math.cos(i * 1.7), 0.55 + i * 0.085), "#a54a1e", "cloth", 10, (0.9, 1.2, 0.9), rough=0) if False else m.ball(0.15, (s * (0.62 + 0.1 * math.sin(i * 2)), 0.02 + 0.12 * math.cos(i * 1.7), 0.55 + i * 0.085), "#a54a1e", "cloth", 10, (0.9, 1.2, 0.9))
    lip = [(math.cos(a) * 0.4, -0.6 - 0.06 * math.sin(a), 0.36 + math.sin(a) * (0.2 if math.sin(a) < 0 else 0.1) + 0.12 * math.cos(a) ** 2) for a in (i / 24 * math.tau for i in range(25))]
    m.tube(lip, 0.05, "#9d1f1c", "ceramic", 10, 2)
    m.ball(0.36, (0, -0.52, 0.36), "#0a0404", "black", 18, (1, 0.42, 0.45), wear=0)
    for i in range(9):
        x = -0.28 + i * 0.07
        m.box((0.062, 0.04, 0.085), (x, -0.66 + x * x * 0.6, 0.42 + x * x * 0.6), IVORY, "ceramic", 0.012, wear=0)
    m.lathe([(0.24, 0), (0.05, 0.6), (0, 0.62)], (0.1, 0.02, 1.36), NAVY, "paper", 24, (0, 12, 0))


@make("booth", drown=0.4)
def booth(m):
    for i in range(10):
        m.box((0.2, 0.04, 0.95), (-0.9 + i * 0.2, -0.38, 0), (RED, CREAM)[i % 2], "wood", 0.004)
    m.box((2.1, 0.5, 0.05), (0, -0.26, 0.95), WOOD, "varnish", 0.015)
    for x in (-0.98, 0.98):
        m.box((0.07, 0.07, 2.3), (x, -0.38, 0), GOLD, "varnish", 0.01)
        m.box((0.06, 0.8, 0.95), (x, 0, 0), NAVY, "wood", 0.01)
        m.box((0.07, 0.07, 2.3), (x, 0.36, 0), GOLD, "varnish", 0.01)
    m.box((2.02, 0.04, 1.3), (0, 0.38, 0.95), NAVY, "wood", 0.008)
    for i in range(12):
        m.box((0.175, 0.95, 0.02), (-0.96 + i * 0.175, -0.24, 2.2), (RED, CREAM)[i % 2], "cloth", 0.003, (17, 0, 0))
        m.lathe([(0, 0), (0.0875, 0)], (-0.96 + i * 0.175, -0.695, 2.065), (RED, CREAM)[i % 2], "cloth", 14, (90, 0, 0))
    # Prizes nobody won.
    rnd = random.Random(9)
    for i in range(6):
        x, z = -0.75 + i * 0.3, 1.35 + (i % 2) * 0.32
        m.ball(0.075, (x, 0.3, z), rnd.choice(("#7a6a52", "#9a8f86", "#574a5f")), "cloth", 10, (1, 0.8, 1.2))
        m.ball(0.06, (x, 0.27, z + 0.125), rnd.choice(("#7a6a52", "#9a8f86")), "cloth", 10)
        for s in (-1, 1):
            m.ball(0.022, (x + s * 0.045, 0.27, z + 0.175), "#6a5a48", "cloth", 8)
            m.ball(0.0085, (x + s * 0.02, 0.215, z + 0.135), "#060505", "wet", 6)


@make("fortune", drown=0.3)
def fortune(m):
    m.box((0.76, 0.7, 0.95), (0, 0, 0), WOOD, "varnish", 0.02)
    m.box((0.86, 0.8, 0.06), (0, 0, 0.92), GOLD, "varnish", 0.015)
    for x in (-0.36, 0.36):
        for y in (-0.33, 0.33):
            m.box((0.05, 0.05, 0.95), (x, y, 0.95), GOLD, "varnish", 0.008)
    m.box((0.9, 0.84, 0.12), (0, 0, 1.88), WOOD, "varnish", 0.03)
    m.lathe([(0.3, 0), (0.24, 0.1), (0.05, 0.22), (0, 0.24)], (0, 0, 2.0), RED, "cloth", 8)
    m.box((0.7, 0.02, 0.9), (0, 0.33, 0.97), WINE, "velvet", 0.004)
    # The seer: wax, turban, one eyelid lower than the other.
    m.blob([("limb", (0, 0.06, 0.98), (0, 0.06, 1.25), 0.2, 0.13, 0.7), ("limb", (-0.17, 0.05, 1.25), (0.17, 0.05, 1.25), 0.06, 0.06), ("limb", (0.18, 0.05, 1.24), (0.2, -0.16, 1.06), 0.05, 0.035), ("limb", (-0.18, 0.05, 1.24), (-0.2, -0.16, 1.06), 0.05, 0.035)], "#4a2450", "velvet", 0.014, 4, 1800)
    m.blob([("ball", (0, 0.03, 1.46), 0.095, (0.9, 0.95, 1.15)), ("limb", (0, 0.04, 1.3), (0, 0.04, 1.4), 0.04, 0.04), ("limb", (0, -0.05, 1.47), (0, -0.075, 1.435), 0.014, 0.018)], "#c9a184", "ceramic", 0.008, 3, 1800)
    for s in (-1, 1):
        m.ball(0.018, (s * 0.035, -0.052, 1.478), "#e9e2d2", "wet", 10, wear=0)
        m.ball(0.008, (s * 0.035, -0.068, 1.478 - (s > 0) * 0.003), "#050404", "wet", 8, wear=0)
        m.blob([("ball", (s * 0.2, -0.2, 1.05), 0.032, (1, 1.1, 0.7)), *[("limb", (s * 0.2 + (i - 1.5) * 0.016, -0.22, 1.05), (s * 0.19 + (i - 1.5) * 0.02, -0.29, 1.035), 0.009, 0.006) for i in range(4)]], "#c9a184", "ceramic", 0.007, 2, 500)
    m.ball(0.115, (0, 0.05, 1.57), "#8c6a24", "cloth", 16, (1, 1, 0.72))
    m.ball(0.02, (0, -0.06, 1.58), "#ff5a48", "dim", 8)
    m.ball(0.085, (0, -0.2, 1.08), "#7fe6d2", "dim", 18, wear=0)


def figure(m, dress, coat, pose, hair, seed):
    """Wax people. Their faces ran a little when the sea came in."""
    rnd = random.Random(seed)
    lean, armL, armR, tilt = pose
    top = Vector((lean, 0, 1.42))
    body = [("limb", (0, 0, 0.95), top, 0.13, 0.135, 0.75), ("limb", top + Vector((-0.15, 0, 0)), top + Vector((0.15, 0, 0)), 0.065, 0.065)]
    for s, arm in ((1, armL), (-1, armR)):
        a = top + Vector((s * 0.18, 0, 0))
        body += [("limb", a, Vector(arm[0]), 0.052, 0.042), ("limb", Vector(arm[0]), Vector(arm[1]), 0.042, 0.032)]
    if dress:
        m.lathe([(0.0, 1.05), (0.12, 1.05), (0.2, 0.85), (0.33, 0.45), (0.42, 0.05), (0.41, 0.0), (0.38, 0.03)], (lean * 0.4, 0, 0), coat, "velvet", 28, scale=(1, 0.85, 1), flute=0.06)
    else:
        for s in (-1, 1):
            body += [("limb", (s * 0.08, 0, 0.92), (s * 0.1, 0, 0.5), 0.085, 0.066), ("limb", (s * 0.1, 0, 0.5), (s * 0.11, 0.02, 0.1), 0.064, 0.05)]
            m.blob([("limb", (s * 0.11, 0.04, 0.045), (s * 0.13, -0.13, 0.035), 0.045, 0.038)], "#14100e", "wet", 0.012, 2, 300)
    m.blob(body, coat, "cloth", 0.016, 4, 2600, 0.008, 7)
    h = top + Vector((lean * 0.25 + tilt * 0.06, -0.01, 0.27))

    def melt(p, n):
        q = p - h
        d = 0
        for s in (-1, 1):
            d -= 0.02 * math.exp(-((q.x - s * 0.036) ** 2 + (q.z - 0.015) ** 2) / 0.0005) * (q.y < 0)
        d += 0.018 * math.exp(-(q.x ** 2 / 0.00018 + (q.z + 0.012) ** 2 / 0.0007)) * (q.y < 0)
        run = max(0, -q.z - 0.02) * (q.y < 0.02)
        return p + n * d + Vector((0, 0, -run * 0.8 * (0.5 + 0.5 * math.sin(q.x * 90 + seed))))
    m.blob([("ball", h, 0.102, (0.82, 0.95, 1.18)), ("limb", top, h - Vector((0, 0, 0.06)), 0.045, 0.043)], "#d2b295", "ceramic", 0.0075, 3, 3200, sculpt=melt)
    for s in (-1, 1):
        m.ball(0.0155, h + Vector((s * 0.034, -0.079, 0.017)), "#e6ded0", "wet", 10, wear=0)
        m.ball(0.0068, h + Vector((s * 0.034 + 0.003, -0.0925, 0.017)), "#050404", "wet", 8, wear=0)
        w = Vector((armL if s > 0 else armR)[1])
        m.blob([("ball", w, 0.03), *[("limb", w, w + Vector((s * 0.012 + (i - 1.5) * 0.014, -0.05, -0.045)), 0.0115, 0.0065) for i in range(4)]], "#d2b295", "ceramic", 0.0075, 2, 420)
    m.tube([h + Vector((-0.03, -0.088, -0.052)), h + Vector((0, -0.096, -0.062)), h + Vector((0.034, -0.086, -0.045))], [0.003, 0.0065, 0.003], "#8d2a28", "ceramic", 6, 3, wear=0)
    if hair == "hat":
        m.lathe([(0.2, 0), (0.2, 0.012), (0.105, 0.02), (0.1, 0.17), (0, 0.175)], h + Vector((0, 0.01, 0.075)), "#17161a", "velvet", 28, (0, tilt * 14, 0))
    else:
        m.ball(0.112, h + Vector((0, 0.028, 0.035)), hair, "cloth", 16, (0.95, 0.95, 1.05))
        m.ball(0.06, h + Vector((0, 0.07, 0.14)), hair, "cloth", 12)
    m.box((0.55, 0.55, 0.05), (0, 0, -0.05), DARK, "varnish", 0.01) if False else None


@make("waxA", drown=0.2)
def wax_a(m):
    figure(m, False, "#23262e", (0.02, ((0.33, -0.05, 1.18), (0.3, -0.28, 1.28)), ((-0.3, 0.02, 1.15), (-0.32, -0.06, 0.92)), 1), "hat", 1)


@make("waxB", drown=0.2)
def wax_b(m):
    figure(m, True, "#5c2340", (-0.03, ((0.24, -0.16, 1.2), (0.04, -0.24, 1.3)), ((-0.3, -0.04, 1.2), (-0.34, -0.2, 1.4)), -1), "#2b1a12", 2)


@make("waxC", drown=0.2)
def wax_c(m):
    figure(m, True, "#31504a", (0.0, ((0.32, -0.02, 1.17), (0.34, -0.12, 0.94)), ((-0.32, -0.02, 1.17), (-0.34, -0.12, 0.94)), 0), "#8d6a34", 3)


@make("balloons", ground=False, drown=0.1)
def balloons(m):
    rnd = random.Random(6)
    for i in range(7):
        a, r = i / 7 * math.tau, 0.3 if i else 0
        x, y, z = math.cos(a) * r, math.sin(a) * r, 1.75 + rnd.uniform(0, 0.5)
        m.lathe([(0, -0.2), (0.03, -0.18), (0.11, -0.08), (0.145, 0.04), (0.12, 0.14), (0.06, 0.19), (0, 0.2)], (x, y, z), rnd.choice((RED, "#c9a03a", "#3d6a72", "#b9b2a0", "#6a3350")), "wet", 20, wear=0)
        m.tube([(x, y, z - 0.2), (x * 0.5, y * 0.5, 1.0), (0, 0, 0.12)], 0.0025, IVORY, "cloth", 4, 4)
    m.box((0.12, 0.12, 0.12), (0, 0, 0), "#3a3f42", "iron", 0.015)


@make("cart", drown=0.4)
def cart(m):
    """Ghost-train car: a jaw for a bonnet."""
    m.box((1.0, 1.5, 0.25), (0, 0, 0.16), "#30203a", "wood", 0.05, seg=3)
    m.cushion((0.96, 0.5, 0.6), (0, 0.5, 0.3), "#4a2a55", "ceramic", 0.5)
    m.cushion((0.8, 0.36, 0.42), (0, 0.32, 0.38), WINE, "leather", 0.4)
    m.cushion((0.8, 0.5, 0.16), (0, 0.06, 0.36), WINE, "leather", 0.4)
    m.cushion((1.0, 0.66, 0.5), (0, -0.62, 0.22), "#4a2a55", "ceramic", 0.7)
    for s in (-1, 1):
        m.box((0.06, 1.1, 0.4), (s * 0.48, 0.05, 0.3), "#4a2a55", "ceramic", 0.025, seg=3)
        m.ball(0.1, (s * 0.27, -0.86, 0.6), "#ffb457", "dim", 14)
        for y in (-0.5, 0.5):
            m.lathe([(0, -0.03), (0.13, -0.03), (0.13, 0.03), (0, 0.03)], (s * 0.42, y, 0.13), "#2b2f30", "iron", 18, (0, 90, 0))
    for i in range(11):
        x = -0.4 + i * 0.08
        y = -0.94 + abs(x) * 0.35
        m.lathe([(0.032, 0), (0, -0.13)], (x, y, 0.44), IVORY, "ceramic", 8, wear=0.4)
        m.lathe([(0.03, 0), (0, 0.11)], (x + 0.02, y, 0.24), IVORY, "ceramic", 8, wear=0.4)
    m.tube([(-0.4, -0.05, 0.72), (0.4, -0.05, 0.72)], 0.022, STEEL, "silver", 10, 1)


@make("mirrorpane", ground=True, drown=0.15)
def mirrorpane(m):
    """1.5 m of the maze, 2.7 m high, glass on both faces."""
    m.box((1.42, 0.03, 2.5), (0, 0, 0.1), "#aebfbf", "silver", 0.004, wear=0)
    for x in (-0.73, 0.73):
        m.box((0.07, 0.12, 2.75), (x, 0, 0), GOLD, "varnish", 0.015)
    m.box((1.46, 0.12, 0.1), (0, 0, 0), RED, "varnish", 0.012)
    m.box((1.46, 0.12, 0.14), (0, 0, 2.6), RED, "varnish", 0.012)
    for s in (-1, 1):
        for i in range(6):
            m.ball(0.022, (-0.6 + i * 0.24, s * 0.065, 2.67), "#ffcf86", "ceramic" if i % 4 else "glow", 8, wear=0)


@make("bulbs", ground=False, drown=0.2)
def bulbs(m):
    """A crescent of coloured bulbs; same place as a sconce."""
    m.lathe([(0.0, 0), (0.17, 0), (0.17, 0.03), (0, 0.035)], (0, 0, 0.2), RED, "wood", 24, (90, 0, 0))
    m.ball(0.055, (0, -0.05, 0.2), GOLD, "gold", 12, (1, 0.6, 1))
    for i in range(8):
        a = i / 8 * math.tau
        m.ball(0.026, (math.cos(a) * 0.125, -0.05, 0.2 + math.sin(a) * 0.125), ("#ffc070", "#ff8d5c", "#ffd9a0")[i % 3], "glow", 8, wear=0)


# --- Outdoors ------------------------------------------------------------------------------------
@make("streetlamp", ground=False, drown=0.5)
def streetlamp(m):
    m.lathe([(0, 0), (0.17, 0), (0.17, 0.12), (0.1, 0.3), (0.06, 0.6), (0.05, 2.4), (0.07, 2.5), (0.05, 2.6), (0.045, 3.1)], (0, 0, 0), "#1f2a2b", "iron", 14)
    m.tube([(0, 0, 3.05), (0, -0.1, 3.4), (0, -0.4, 3.5), (0, -0.55, 3.3)], 0.035, "#1f2a2b", "iron", 8, 4)
    m.lathe([(0.02, 0.1), (0.15, 0.02), (0.17, 0), (0.12, 0.0)], (0, -0.55, 3.2), "#1f2a2b", "iron", 14)
    m.ball(0.11, (0, -0.55, 3.15), "#ffd08a", "glow", 14, wear=0)


@make("deadtree", ground=False, drown=0.2)
def deadtree(m):
    rnd = random.Random(14)
    def grow(p, d, r, depth):
        n = p + d * rnd.uniform(0.5, 0.8) * (1.25 if depth > 3 else 1)
        m.tube([p, (p + n) / 2 + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)) * 0.07, n], [r, r * 0.85, r * 0.7], "#2c2a26", "wood", 7, 2)
        if depth == 0:
            return
        for _ in range(3 if depth in (2, 3) else 2):
            grow(n, (d + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.25, 0.5))) * 0.8).normalized(), r * 0.66, depth - 1)
    grow(Vector((0, 0, -0.1)), Vector((0.08, 0, 1)), 0.17, 4)


@make("grave", ground=False, drown=0.7)
def grave(m):
    m.box((0.75, 0.2, 0.25), (0, 0, 0), "#6f756f", "stone", 0.03)
    m.box((0.14, 0.13, 1.3), (0, 0, 0.2), "#7d837b", "stone", 0.025)
    m.box((0.7, 0.13, 0.14), (0, 0, 0.98), "#7d837b", "stone", 0.025)


@make("gondola", ground=False, drown=0.3)
def gondola(m):
    m.lathe([(0, -1.5), (0.5, -1.5), (0.75, -1.35), (0.8, -0.95), (0.74, -0.95), (0.7, -1.3), (0, -1.4)], (0, 0, 0), RED, "ceramic", 16)
    for i in range(4):
        a = i / 4 * math.tau + 0.78
        m.tube([(math.cos(a) * 0.75, math.sin(a) * 0.75, -0.95), (math.cos(a) * 0.7, math.sin(a) * 0.7, -0.15)], 0.025, STEEL, "iron", 6, 1)
    m.lathe([(0.95, -0.2), (0.6, 0.02), (0, 0.15)], (0, 0, 0), CREAM, "cloth", 12)


@make("face", drown=0.5, ground=False)
def giant_face(m):
    """The way into the fair: 9 m of painted plaster. The mouth is the door (2.2 x 2.62 m)."""
    def carve(p, n):
        d = 0
        for s in (-1, 1):
            d -= 0.5 * math.exp(-((p.x - s * 1.55) ** 2 / 0.75 + (p.z - 5.6) ** 2 / 0.35))
            d += 0.35 * math.exp(-((p.x - s * 2.5) ** 2 / 0.9 + (p.z - 3.6) ** 2 / 0.7))
            d += 0.25 * math.exp(-((p.x - s * 1.6) ** 2 / 1.4 + (p.z - 6.75 - 0.2 * math.cos(p.x)) ** 2 / 0.12))
        q = p + n * d * (n.y < 0.3)
        return q
    m.blob([("ball", (0, 0.9, 4.6), 4.1, (1.04, 0.42, 1.08)), ("ball", (0, 0.4, 2.2), 2.9, (1.15, 0.5, 0.85)), ("ball", (0, -1.05, 4.35), 0.75, (1, 0.9, 0.8))], "#cdbd9d", "stone", 0.12, 4, 12000, 0.06, 0.8, sculpt=carve, wear=0.6)
    # Flat against the wall, and the mouth cut straight through.
    me = m.parts[-1]["o"].data
    b = bmesh.new()
    b.from_mesh(me)
    for co, no in (((0, 0, 0), (0, 1, 0)),):
        bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    for co, no in (((1.5, 0, 0), (1, 0, 0)), ((-1.5, 0, 0), (1, 0, 0)), ((0, 0, 2.85), (0, 0, 1))):
        bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=co, plane_no=no)
    bmesh.ops.delete(b, geom=[f for f in b.faces if abs(f.calc_center_median().x) < 1.5 and f.calc_center_median().z < 2.85], context="FACES")
    b.to_mesh(me)
    b.free()
    me.shade_smooth()
    for s in (-1, 1):
        m.ball(0.72, (s * 1.55, -0.75, 5.6), "#e8e0c8", "ceramic", 26, (1.1, 0.55, 0.85), wear=0.2)
        m.ball(0.27, (s * 1.42, -1.13, 5.5), "#7a2a1c", "ceramic", 20, (1, 0.3, 1), wear=0)
        m.ball(0.14, (s * 1.42, -1.2, 5.5), "#ffb05a", "glow", 16, (1, 0.35, 1), wear=0)
        m.tube([(s * 0.75, -0.95, 6.15), (s * 1.5, -1.12, 6.45), (s * 2.35, -0.75, 6.05)], [0.05, 0.13, 0.05], "#2a1712", "ceramic", 10, 5)
        m.ball(0.55, (s * 2.55, -0.62, 3.7), "#b4463a", "ceramic", 20, (1, 0.35, 0.9))
    # Lips and teeth around the doorway.
    lip = [(-2.0, 0.02), (-2.15, 1.3), (-1.9, 2.75), (-1.0, 3.12), (0, 3.02), (1.0, 3.12), (1.9, 2.75), (2.15, 1.3), (2.0, 0.02)]
    m.tube([(x, -0.95 + 0.12 * abs(x), z) for x, z in lip], [0.2, 0.26, 0.3, 0.27, 0.24, 0.27, 0.3, 0.26, 0.2], "#8f201c", "ceramic", 14, 5)
    for i in range(8):
        x = -1.4 + i * 0.4
        m.box((0.37, 0.24, 0.5 + 0.05 * (i % 3)), (x, -0.72 + 0.08 * abs(x), 2.62), IVORY, "ceramic", 0.07, seg=3)
    for s in (-1, 1):
        m.box((0.5, 0.5, 2.75), (s * 1.42, -0.45, 0), "#3a0d0d", "velvet", 0.12, seg=3)
    # A crown of points and bulbs.
    for i in range(11):
        a = math.radians(-75 + i * 15)
        x, z = math.sin(a) * 4.25, 4.6 + math.cos(a) * 4.4
        m.lathe([(0.42, 0), (0.0, 1.7)], (x, 0.9, z), (RED, GOLD)[i % 2], "ceramic", 5, (0, math.degrees(a), 0))
        m.ball(0.13, (x + math.sin(a) * 1.75, 0.9, z + math.cos(a) * 1.75), "#ffcf86", "glow", 10, wear=0)


@make("propeller", ground=False, drown=0.8)
def propeller(m):
    m.lathe([(0, -0.9), (0.3, -0.6), (0.42, 0), (0.36, 0.7), (0, 0.8)], (0, 0, 0), "#8a6a3a", "brass", 20, (90, 0, 0))
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        c, s = math.cos(a), math.sin(a)
        m.blob([("limb", (c * 0.3, 0, s * 0.3), (c * 2.3, 0, s * 2.3), 0.35, 0.75, 1)], "#8a6a3a", "brass", 0.09, 3, 700,
               sculpt=lambda p, n, c=c, s=s: Vector((p.x, p.y * 0.16 + (p.x * -s + p.z * c) * 0.45, p.z)))


# --- The boat -----------------------------------------------------------------------------------------
@make("boat", drown=0.35, ground=False)
def boat(m):
    """« La Têtue »: a small trawler. Deck at z = 0, stern at y = 0 against the pier, bow at -8.6."""
    L, N = 8.6, 25
    def beam(t):
        return 2.12 * (1 - max(0, (t - 0.55) / 0.45) ** 2.3 * 0.96) * (0.9 + 0.1 * min(1, t * 5))
    def sheer(t):
        return 0.7 + 1.0 * max(0, t - 0.42) ** 2 * 2.9 + 0.1 * (1 - t) ** 3
    def flare(t, z):
        return -(0.55 * max(0, z + 0.1) + 0.18) * max(0, t - 0.6) * 2.2
    profile = [(1.05, 1.0), (1.07, 0.55), (1.03, 0.2), (0.96, -0.25), (0.8, -0.7), (0.5, -1.08), (0.18, -1.3), (0.0, -1.36)]
    # Clinker planking: each strake overlaps the one below.
    for s in (-1, 1):
        for k in range(len(profile) - 1):
            bm = bmesh.new()
            rows = []
            for i in range(N):
                t = i / (N - 1)
                w, up = beam(t), sheer(t)
                def at(j, out):
                    q, f = profile[j]
                    z = f * up if f > 0 else f * (1 - 0.25 * max(0, t - 0.7) / 0.3)
                    return Vector((s * (w * q + out * (1 if j < 6 else 0.3)), -L * t + flare(t, z), z))
                rows.append([bm.verts.new(at(k, 0.0)), bm.verts.new(at(k + 1, 0.045))])
            for a, b in zip(rows, rows[1:]):
                bm.faces.new((a[0], b[0], b[1], a[1]))
            tint = "#d8d0ba" if k == 0 else "#22454a" if k < 4 else "#6e2b22"
            m.add(bm, tint, "wood", angle=30, wear=0.9)
        # Inner bulwark, cap rail, rubbing strake and stanchions.
        path = [(s * (beam(i / 24) * 1.03), -L * i / 24 + flare(i / 24, sheer(i / 24)), sheer(i / 24) + 0.02) for i in range(25)]
        m.tube(path, 0.07, "#8a5a34", "varnish", 10, 2, flat=0.6)
        m.tube([(x * 1.03, y, z * 0.5) for x, y, z in path], 0.055, "#3a2a20", "wood", 8, 2)
        bm = bmesh.new()
        low = [bm.verts.new((s * (beam(i / 24) * 0.985), -L * i / 24 + flare(i / 24, 0), -0.02)) for i in range(25)]
        high = [bm.verts.new((x * 0.965, y, z)) for x, y, z in path]
        for i in range(24):
            bm.faces.new((low[i], low[i + 1], high[i + 1], high[i]))
        m.add(bm, "#b9b09a", "wood", angle=40)
        for i in range(2, 22, 2):
            t = i / 24
            m.box((0.05, 0.07, sheer(t) - 0.02), (s * beam(t) * 0.955, -L * t + flare(t, 0) * 0.6, 0), "#8d8571", "wood", 0.01)
        for i, t in enumerate((0.12, 0.34, 0.56)):
            # Old tyres for fenders.
            m.ring(0.25, 0.09, (s * (beam(t) * 1.09 + 0.08), -L * t, 0.12), "#151718", "leather", 26, 10, (0, 90, 0))
            m.tube([(s * beam(t) * 1.05, -L * t, sheer(t)), (s * (beam(t) * 1.09 + 0.08), -L * t, 0.36)], 0.014, "#b39a6c", "cloth", 6, 1)
    # Transom and stem.
    bm = bmesh.new()
    rim = [(s * beam(0) * q, 0, (f * sheer(0) if f > 0 else f)) for s, idx in ((-1, range(8)), (1, range(6, -1, -1))) for q, f in (profile[j] for j in idx)]
    bm.faces.new([bm.verts.new(p) for p in rim if p[2] < 0.36])
    m.add(bm, "#22454a", "wood", angle=30)
    m.tube([(0, -L * 1.0 + flare(1, sheer(1)) - 0.02, sheer(1) + 0.15), (0, -L + flare(1, 0.5), 0.5), (0, -L + 0.05, -0.3), (0, -L * 0.93, -1.0)], [0.09, 0.09, 0.08, 0.07], "#8a5a34", "varnish", 10, 5)
    # Deck planks, hatch coaming, scuppers.
    for i in range(17):
        x = -2.0 + i * 0.25
        reach = -(L - 0.55) + 3.2 * (abs(x) / 2.1) ** 2.6
        m.box((0.238, abs(reach), 0.05), (x, reach / 2, -0.05), ("#7a5b3c", "#6d5034", "#846445", "#735538")[(i * 5) % 4], "wood", 0.006, seg=1)
    # Wheelhouse: planked walls, real window openings, brass-edged roof.
    zc, cream, green = -5.15, "#d3c9ad", "#27494a"
    for s in (-1, 1):
        for y in (zc - 0.72, zc, zc + 0.76):
            m.box((0.085, 0.085, 2.12), (s * 0.96, y, 0), green, "wood", 0.012)
        for i in range(9):
            m.box((0.045, 0.158, 0.9), (s * 0.965, zc - 0.64 + i * 0.165, 0.02), cream, "wood", 0.008, seg=1)
        m.box((0.09, 1.56, 0.05), (s * 0.965, zc + 0.02, 0.92), "#8a5a34", "varnish", 0.012)
        m.box((0.06, 1.5, 0.12), (s * 0.965, zc + 0.02, 1.86), cream, "wood", 0.01)
        for y in (zc - 0.36, zc + 0.38):
            m.box((0.02, 0.62, 0.9), (s * 0.965, y, 0.95), "#16282c", "glass", 0.003, wear=0)
        # Side lamps, red to port and green to starboard.
        m.box((0.1, 0.2, 0.22), (s * 1.05, zc - 0.5, 1.72), "#1c2222", "iron", 0.02)
        m.ball(0.055, (s * 1.08, zc - 0.62, 1.82), "#ff4a35" if s > 0 else "#3dffac", "dim", 12)
    for i in range(12):
        m.box((0.155, 0.045, 0.9), (-0.86 + i * 0.157, zc - 0.72, 0.02), cream, "wood", 0.008, seg=1)
    m.box((1.96, 0.1, 0.05), (0, zc - 0.73, 0.92), "#8a5a34", "varnish", 0.012)
    m.box((1.96, 0.06, 0.12), (0, zc - 0.72, 1.86), cream, "wood", 0.01)
    for x in (-0.32, 0.32):
        m.box((0.05, 0.06, 0.95), (x, zc - 0.72, 0.94), green, "wood", 0.008)
    for x in (-0.64, 0, 0.64):
        m.box((0.58, 0.02, 0.9), (x, zc - 0.72, 0.95), "#16282c", "glass", 0.003, wear=0)
    m.box((2.4, 2.15, 0.09), (0, zc - 0.02, 2.12), "#8f3527", "wood", 0.035, seg=3)
    m.box((2.46, 2.21, 0.035), (0, zc - 0.02, 2.11), BRASS, "brass", 0.01)
    # Inside: chart table, compass, wheel, voice pipe, radio, photographs.
    m.box((1.8, 0.46, 0.06), (0, zc - 0.45, 0.9), WOOD, "varnish", 0.015)
    m.box((0.62, 0.36, 0.008), (0.42, zc - 0.42, 0.965), "#cbbd94", "paper", 0.002, (0, 0, -7))
    m.tube([(0.2, zc - 0.36, 0.978), (0.42, zc - 0.46, 0.978), (0.6, zc - 0.38, 0.978)], 0.004, RED, "black", 4, 2)
    m.lathe([(0, 0), (0.1, 0), (0.1, 0.05), (0.075, 0.08), (0, 0.09)], (0.02, zc - 0.5, 0.96), BRASS, "gold", 24)
    m.ring(0.29, 0.02, (-0.38, zc - 0.16, 1.1), "#8a5a34", "varnish", 34, 8, (78, 0, 0))
    m.ring(0.2, 0.01, (-0.38, zc - 0.163, 1.1), BRASS, "gold", 30, 6, (78, 0, 0))
    for i in range(8):
        a = i / 8 * math.tau
        c, s = math.cos(a), math.sin(a)
        m.tube([(-0.38, zc - 0.18, 1.1), (-0.38 + c * 0.28, zc - 0.16 - s * 0.058, 1.1 + s * 0.28), (-0.38 + c * 0.39, zc - 0.155 - s * 0.08, 1.1 + s * 0.385)], [0.014, 0.012, 0.014], "#8a5a34", "varnish", 7, 1)
    m.ball(0.04, (-0.38, zc - 0.17, 1.1), BRASS, "gold", 14)
    m.box((0.32, 0.18, 0.24), (0.72, zc - 0.56, 1.0), "#3a2a20", "varnish", 0.02)
    m.lathe([(0, 0.0), (0.05, 0), (0.055, 0.01), (0, 0.012)], (0.66, zc - 0.655, 1.13), "#ffcf86", "dim", 18, (90, 0, 0))
    m.tube([(-0.84, zc - 0.62, 0.95), (-0.84, zc - 0.62, 1.35), (-0.84, zc - 0.52, 1.45)], 0.022, BRASS, "brass", 10, 4)
    m.lathe([(0.025, 0), (0.06, 0.06), (0.07, 0.065)], (-0.84, zc - 0.5, 1.46), BRASS, "gold", 16, (110, 0, 0))
    # Mast, lantern, boom with its hook, stovepipe, aerial.
    m.tube([(0, zc + 0.78, 2.15), (0, zc + 0.78, 4.7)], [0.065, 0.04], "#8a5a34", "varnish", 12, 1)
    m.lathe([(0, 0), (0.11, 0), (0.11, 0.02), (0.08, 0.04), (0.09, 0.2), (0.12, 0.22), (0.05, 0.3), (0, 0.32)], (0, zc + 0.35, 2.75), BRASS, "brass", 20)
    m.lathe([(0.072, 0), (0.09, 0.08), (0.08, 0.16)], (0, zc + 0.35, 2.79), "#ffd08a", "glow", 20)
    m.tube([(0, zc + 0.78, 3.2), (0, zc + 0.5, 3.3), (0, zc + 0.35, 3.22), (0, zc + 0.35, 3.05)], 0.016, "#3a3a38", "iron", 8, 4)
    m.tube([(0, zc + 0.84, 2.45), (0.2, zc + 2.0, 3.05), (0.42, zc + 3.1, 3.55)], [0.05, 0.045, 0.03], "#8a5a34", "varnish", 10, 2)
    m.tube([(0, zc + 0.8, 4.5), (0.42, zc + 3.1, 3.55)], 0.009, "#b39a6c", "cloth", 5, 1)
    m.tube([(0.42, zc + 3.1, 3.53), (0.42, zc + 3.1, 2.75)], 0.009, "#b39a6c", "cloth", 5, 1)
    m.tube([(0.42, zc + 3.1, 2.76), (0.42, zc + 3.03, 2.66), (0.42, zc + 3.1, 2.58), (0.42, zc + 3.17, 2.64)], 0.014, "#3a3a38", "iron", 7, 4)
    for s in (-1, 1):
        m.tube([(0, zc + 0.78, 4.6), (s * beam(0.5) * 1.02, zc + 1.6, 0.8)], 0.007, "#5d5140", "cloth", 5, 1)
        m.tube([(0, zc + 0.78, 4.6), (s * 0.2, -L - 0.35, sheer(1) + 0.15)], 0.007, "#5d5140", "cloth", 5, 1) if s > 0 else None
    m.lathe([(0.07, 0), (0.07, 0.65), (0.1, 0.66), (0.1, 0.72), (0.05, 0.78), (0, 0.78)], (-0.75, zc - 0.55, 2.18), "#24292a", "iron", 16)
    # Searchlight on the roof.
    m.lathe([(0.05, 0), (0.05, 0.14)], (0.62, zc - 0.62, 2.2), STEEL, "iron", 12)
    m.lathe([(0, 0.14), (0.09, 0.12), (0.15, 0.0), (0.16, -0.05), (0.15, -0.05), (0, 0.02)], (0.62, zc - 0.68, 2.46), BRASS, "brass", 24, (-90, 0, 0))
    m.lathe([(0, 0), (0.14, 0)], (0.62, zc - 0.725, 2.46), "#fff0cc", "dim", 22, (90, 0, 0), wear=0)
    # Strongbox for the loot, where the tide's thanks are weighed.
    m.box((1.5, 0.75, 0.42), (0, -2.35, 0), WOOD, "wood", 0.02)
    m.cushion((1.5, 0.75, 0.24), (0, -2.35, 0.34), "#5b2f1c", "wood", 0.3)
    for x in (-0.55, 0, 0.55):
        m.box((0.07, 0.79, 0.44), (x, -2.35, 0), "#9a7434", "brass", 0.01)
        m.tube([(x, -2.74, 0.42), (x, -2.6, 0.55), (x, -2.35, 0.59), (x, -2.1, 0.55), (x, -1.96, 0.42)], 0.03, "#9a7434", "brass", 8, 3, flat=0.4)
    m.box((0.14, 0.05, 0.17), (0, -1.97, 0.3), BRASS, "gold", 0.02)
    # Clutter: ropes, a net with floats, lobster pot, buckets, lifebuoy, anchor at the bow.
    for x, y, r, z in ((-1.55, -1.25, 0.24, 0.04), (-1.5, -1.3, 0.17, 0.05), (-1.53, -1.27, 0.2, 0.1), (1.5, -7.0, 0.0, 0)):
        if r:
            m.ring(r, 0.035, (x, y, z), "#b39a6c", "cloth", 28, 8)
    rnd = random.Random(21)
    m.cushion((0.75, 1.1, 0.3), (1.55, -3.2, -0.02), "#3c4a3c", "cloth", 0.6, rough=0.12)
    for i in range(10):
        m.ball(0.065, (1.55 + rnd.uniform(-0.34, 0.34), -3.2 + rnd.uniform(-0.5, 0.5), 0.26 + rnd.uniform(-0.04, 0.04)), rnd.choice(("#b5622c", "#c98a3a", "#7f8f86")), "wood", 10)
    for i in range(5):
        m.tube([(-1.75, -3.5 + i * 0.17, 0.0), (-1.75, -3.5 + i * 0.17, 0.3), (-1.55, -3.5 + i * 0.17, 0.42), (-1.35, -3.5 + i * 0.17, 0.3), (-1.35, -3.5 + i * 0.17, 0.0)], 0.013, "#7a5b3c", "wood", 6, 3)
    for z, x in ((0.02, -1.75), (0.02, -1.35), (0.3, -1.75), (0.3, -1.35), (0.42, -1.55)):
        m.tube([(x, -3.52, z), (x, -2.8, z)], 0.012, "#7a5b3c", "wood", 6, 1)
    m.lathe([(0, 0.01), (0.12, 0.01), (0.15, 0.26), (0.155, 0.27), (0.14, 0.26), (0.11, 0.03), (0, 0.03)], (1.62, -4.3, 0), STEEL, "iron", 20)
    m.ring(0.26, 0.06, (1.04, zc + 0.3, 0.48), "#d9d2c0", "cloth", 32, 10, (0, 90, 0))
    for i in range(4):
        a = i / 4 * math.tau + 0.78
        m.ball(0.068, (1.04, zc + 0.3 + math.cos(a) * 0.26, 0.48 + math.sin(a) * 0.26), "#b8382c", "cloth", 12, (0.95, 1.2, 1.2))
    for x in (-1.72, 1.72):
        m.lathe([(0, 0), (0.09, 0), (0.09, 0.02), (0.045, 0.05), (0.045, 0.26), (0.085, 0.29), (0.085, 0.33), (0, 0.34)], (x, -0.55, 0), "#3b3f3f", "iron", 16)
        m.lathe([(0, 0), (0.09, 0), (0.09, 0.02), (0.045, 0.05), (0.045, 0.26), (0.085, 0.29), (0.085, 0.33), (0, 0.34)], (x * 0.5, -7.0, 0), "#3b3f3f", "iron", 16)
    m.lathe([(0, -0.35), (0.16, -0.34), (0.1, -0.28), (0.1, 0.28), (0.16, 0.34), (0, 0.35)], (0, -6.75, 0.32), "#4a4f4e", "iron", 18, (0, 90, 0))
    for s in (-1, 1):
        m.box((0.05, 0.3, 0.4), (s * 0.36, -6.75, 0), "#3b3f3f", "iron", 0.02)


@make("shelfrack", drown=0.3)
def shelfrack(m):
    """Bolted behind the wheelhouse: finds pile up there in plain sight."""
    for x in (-0.7, 0.7):
        m.box((0.05, 0.36, 1.1), (x, 0, 0), WOOD, "varnish", 0.01)
    for z in (0.05, 0.42, 0.79):
        m.box((1.4, 0.36, 0.03), (0, 0, z), PALE, "varnish", 0.006)
        m.tube([(-0.7, -0.17, z + 0.11), (0.7, -0.17, z + 0.11)], 0.008, BRASS, "brass", 6, 1)


# --- Comforts and tools ---------------------------------------------------------------------------
@make("garland", ground=False, drown=0)
def garland(m):
    """One metre of string with four bulbs, sagging."""
    pts = [(-0.5 + i / 8, 0, -0.12 * (1 - ((i - 4) / 4) ** 2)) for i in range(9)]
    m.tube(pts, 0.005, "#1a1d1c", "black", 5, 2)
    for i, c in enumerate(("#ffb457", "#ff7a5c", "#ffd9a0", "#7fe6c0")):
        x = -0.375 + i * 0.25
        z = -0.12 * (1 - (x / 0.5) ** 2)
        m.lathe([(0, -0.075), (0.026, -0.055), (0.028, -0.035), (0.013, -0.01), (0, 0)], (x, 0, z), c, "glow", 12, wear=0)


@make("figurehead", ground=False, drown=0.2)
def figurehead(m):
    """A carved deep-sea fish, mouth open on the swell ahead."""
    m.blob([("limb", (0, 0.35, 0), (0, -0.15, 0.3), 0.12, 0.24, 1), ("ball", (0, -0.3, 0.42), 0.26, (0.85, 1.1, 1)), ("limb", (0, -0.42, 0.52), (0, -0.66, 0.6), 0.15, 0.09), ("limb", (0, -0.36, 0.22), (0, -0.62, 0.12), 0.13, 0.08), ("limb", (0, -0.05, 0.5), (0, 0.2, 0.72), 0.07, 0.02),
            *[("limb", (s * 0.18, -0.12, 0.3), (s * 0.36, 0.2, 0.34), 0.05, 0.015) for s in (-1, 1)]], "#c9a45e", "varnish", 0.016, 3, 3600, 0.012, 13, wear=0.7)
    m.ball(0.12, (0, -0.52, 0.36), "#4a1412", "ceramic", 14, (0.9, 1.3, 0.8), wear=0)
    for s in (-1, 1):
        m.ball(0.065, (s * 0.19, -0.36, 0.56), "#e9e0c4", "ceramic", 14, wear=0)
        m.ball(0.032, (s * 0.235, -0.385, 0.565), "#050404", "wet", 10, wear=0)
    for i in range(9):
        a = math.radians(-70 + i * 17.5)
        x, y = math.sin(a) * 0.1, -0.5 - math.cos(a) * 0.15
        m.lathe([(0.018, 0), (0, -0.11)], (x, y, 0.5), IVORY, "ceramic", 6, wear=0)
        m.lathe([(0.017, 0), (0, 0.1)], (x * 0.95, y + 0.02, 0.17), IVORY, "ceramic", 6, wear=0)


@make("monkey", drown=0)
def monkey(m):
    """Wind-up toy; its cymbals carry very far."""
    fur, vest = "#5a3a24", "#a32e2a"
    m.blob([("limb", (0, 0, 0.07), (0, 0, 0.16), 0.05, 0.042), ("ball", (0, -0.005, 0.235), 0.05), *[q for s in (1, -1) for q in (("limb", (s * 0.03, 0, 0.06), (s * 0.05, -0.07, 0.025), 0.024, 0.018), ("limb", (s * 0.045, 0, 0.165), (s * 0.08, -0.05, 0.14), 0.018, 0.014), ("limb", (s * 0.08, -0.05, 0.14), (s * 0.045, -0.09, 0.155), 0.014, 0.012), ("ball", (s * 0.05, 0.005, 0.25), 0.018))]], fur, "cloth", 0.0065, 3, 2400, 0.002, 60)
    m.cushion((0.105, 0.09, 0.085), (0, 0, 0.085), vest, "velvet", 0.8)
    m.ball(0.032, (0, -0.032, 0.222), "#c9a184", "skin", 14, (1, 0.7, 0.85))
    for s in (-1, 1):
        m.ball(0.0125, (s * 0.018, -0.044, 0.25), "#efe6d0", "wet", 10, wear=0)
        m.ball(0.005, (s * 0.018, -0.0555, 0.25), "#050404", "wet", 6, wear=0)
        m.lathe([(0, 0.0), (0.012, 0.004), (0.042, 0.0), (0.043, 0.002), (0.012, 0.007), (0, 0.007)], (s * 0.034, -0.095, 0.157), GOLD, "gold", 22, (0, s * 90, 0))
    m.tube([(-0.02, -0.052, 0.213), (0, -0.058, 0.207), (0.02, -0.052, 0.213)], 0.0035, "#3a0a0a", "wet", 5, 3, wear=0)
    m.cyl(0.028, 0.03, (0, 0, 0.275), vest, "velvet", 18, 0.004)
    m.tube([(0, 0.045, 0.12), (0, 0.08, 0.12)], 0.005, BRASS, "gold", 6, 1)
    m.ring(0.016, 0.005, (0, 0.092, 0.12), BRASS, "gold", 14, 5, (0, 90, 0))


@make("serum", ground=False, drown=0)
def serum(m):
    m.lathe([(0, 0), (0.017, 0), (0.017, 0.1), (0.022, 0.1), (0.022, 0.106), (0, 0.106)], (0, 0, 0.05), "#9fd8c0", "glass", 16)
    m.lathe([(0, 0), (0.0135, 0), (0.0135, 0.06), (0, 0.06)], (0, 0, 0.056), "#58ffb0", "dim", 14, wear=0)
    m.tube([(0, 0, 0.05), (0, 0, -0.03)], [0.004, 0.0009], STEEL, "silver", 6, 1)
    m.cyl(0.004, 0.07, (0, 0, 0.12), STEEL, "silver", 8)
    m.cyl(0.018, 0.005, (0, 0, 0.19), STEEL, "silver", 14, 0.001)
    for s in (-1, 1):
        m.ring(0.012, 0.0035, (s * 0.03, 0, 0.153), STEEL, "silver", 12, 5, (90, 0, 0))


# --- New finds ----------------------------------------------------------------------------------------
FIND = dict(ground=False, drown=0.25)


@make("sextant", **FIND)
def sextant(m):
    m.tube([(math.sin(a) * 0.15, 0, 0.17 - math.cos(a) * 0.15) for a in [math.radians(-38 + i * 9.5) for i in range(9)]], 0.009, BRASS, "gold", 8, 2)
    for a in (-38, 38, 4):
        r = math.radians(a)
        m.tube([(0, 0, 0.17), (math.sin(r) * 0.15, 0, 0.17 - math.cos(r) * 0.15)], 0.007, BRASS, "gold", 7, 1)
    m.cyl(0.014, 0.09, (0.05, 0.02, 0.12), BRASS, "gold", 16, rot=(0, 90, 0))
    m.box((0.05, 0.012, 0.04), (0, 0, 0.165), "#8fa3a3", "glass", 0.003)
    m.box((0.02, 0.05, 0.08), (0.02, 0.04, 0.05), WOOD, "varnish", 0.006)


@make("dentures", **FIND)
def dentures(m):
    for up, z in ((1, 0.045), (-1, 0.012)):
        arc = [(math.sin(a) * 0.04, -math.cos(a) * 0.048, z) for a in [math.radians(-100 + i * 20) for i in range(11)]]
        m.tube(arc, 0.011, "#a8504c", "wet", 8, 2)
        for i in range(12):
            a = math.radians(-92 + i * 16.7)
            m.box((0.0105, 0.009, 0.017), (math.sin(a) * 0.04, -math.cos(a) * 0.048, z + (-0.021 if up > 0 else 0.005)), GOLD if i in (3, 4, 8) else IVORY, "gold" if i in (3, 4, 8) else "ceramic", 0.0025, (0, 0, math.degrees(a)), seg=1, wear=0.2)


@make("doll", **FIND)
def doll(m):
    m.lathe([(0, 0.13), (0.03, 0.125), (0.045, 0.09), (0.075, 0.01), (0.07, 0.0), (0, 0.01)], tint="#8c6a72", surface="cloth", seg=20, flute=0.08)
    m.blob([("ball", (0, 0, 0.185), 0.045, (0.95, 0.92, 1.05)), ("limb", (0, 0, 0.12), (0, 0, 0.15), 0.014, 0.014), *[("limb", (s * 0.03, 0, 0.115), (s * 0.072, -0.02, 0.075), 0.013, 0.009) for s in (-1, 1)], *[("limb", (s * 0.025, 0, 0.02), (s * 0.03, -0.055, 0.008), 0.013, 0.012) for s in (-1, 1)]], "#dccdb8", "ceramic", 0.0055, 3, 1800)
    m.ball(0.048, (0, 0.009, 0.195), "#7a5226", "cloth", 14, (1, 1, 1))
    m.ball(0.0095, (0.017, -0.0395, 0.19), "#1a2a3a", "wet", 8, wear=0)
    m.ball(0.0105, (-0.017, -0.038, 0.19), "#030303", "black", 8, wear=0)
    m.tube([(-0.01, -0.043, 0.168), (0, -0.0455, 0.166), (0.01, -0.043, 0.168)], 0.0028, "#a03030", "ceramic", 5, 2, wear=0)


@make("waxhead", **FIND)
def waxhead(m):
    m.lathe([(0, 0), (0.075, 0), (0.075, 0.015), (0.04, 0.035), (0.036, 0.06)], tint=DARK, surface="varnish", seg=24)
    h = Vector((0, 0, 0.2))

    def melt(p, n):
        q = p - h
        d = 0
        for s in (-1, 1):
            d -= 0.018 * math.exp(-((q.x - s * 0.034) ** 2 + (q.z - 0.015) ** 2) / 0.0005) * (q.y < 0)
        d += 0.018 * math.exp(-(q.x ** 2 / 0.00018 + (q.z + 0.012) ** 2 / 0.0007)) * (q.y < 0)
        return p + n * d
    m.blob([("ball", h, 0.098, (0.82, 0.95, 1.15)), ("limb", (0, 0, 0.05), (0, 0, 0.13), 0.04, 0.042)], "#d2b295", "ceramic", 0.0065, 3, 3000, sculpt=melt)
    for s in (-1, 1):
        m.ball(0.014, h + Vector((s * 0.033, -0.075, 0.016)), "#e6ded0", "wet", 10, wear=0)
        m.ball(0.0062, h + Vector((s * 0.033, -0.087, 0.016)), "#050404", "wet", 8, wear=0)
    m.tube([h + Vector((-0.03, -0.083, -0.048)), h + Vector((0, -0.092, -0.055)), h + Vector((0.03, -0.083, -0.048))], 0.0055, "#8d2a28", "ceramic", 6, 3, wear=0)
    m.ball(0.106, h + Vector((0, 0.022, 0.03)), "#3a2216", "cloth", 16, (0.93, 0.98, 1.02))
