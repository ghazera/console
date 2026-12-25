"""Furniture, marine growth, loot and the boat. Front faces -Y, back to the wall."""
import math, random
from mathutils import Vector
from lib import Model

WOOD, DARK, PALE = "#6b3a22", "#3b2117", "#8a6242"
BRASS, IVORY, TEAL, WINE, LINEN = "#c08d3e", "#d9cfb8", "#2f6460", "#74242f", "#a9a48f"
MAKERS = {}


def make(name, **opt):
    def deco(f):
        MAKERS[name] = (f, opt)
        return f
    return deco


def legs(m, w, d, h, r=0.03, tint=WOOD, inset=0.05, surface="varnish"):
    for x in (-1, 1):
        for y in (-1, 1):
            m.lathe([(0, 0), (r * 0.7, 0), (r * 0.8, 0.02), (r * 0.55, h * 0.18), (r, h * 0.55), (r * 0.7, h * 0.8), (r * 1.15, h * 0.9), (r * 1.15, h)],
                    (x * (w / 2 - inset), y * (d / 2 - inset), 0), tint, surface, 10)


@make("bed")
def bed(m):
    m.box((1.6, 1.95, 0.2), (0, 0.03, 0.2), WOOD, "varnish", 0.03)
    legs(m, 1.66, 2.06, 0.24, 0.045)
    # Headboard with a shell-shaped crest.
    m.box((1.66, 0.07, 0.72), (0, 1.0, 0.24), WOOD, "varnish", 0.025)
    m.box((1.4, 0.04, 0.42), (0, 0.955, 0.42), TEAL, "velvet", 0.03)
    for i in range(7):
        a = math.radians(-72 + i * 24)
        m.ball(0.09, (math.sin(a) * 0.24, 0.99, 0.95 + math.cos(a) * 0.16), PALE, "varnish", 12, (0.55, 0.5, 1.7), (0, math.degrees(a), 0))
    for x in (-0.83, 0.83):
        m.lathe([(0, 0), (0.05, 0), (0.05, 0.7), (0.035, 0.76), (0.06, 0.82), (0.05, 0.9), (0, 0.94)], (x, 1.0, 0.2), WOOD, "varnish", 12)
        m.lathe([(0, 0), (0.045, 0), (0.045, 0.34), (0.03, 0.38), (0.05, 0.44), (0, 0.5)], (x, -0.98, 0.15), WOOD, "varnish", 12)
    m.box((1.66, 0.06, 0.34), (0, -0.98, 0.22), WOOD, "varnish", 0.025)
    m.cushion((1.54, 1.86, 0.24), (0, 0.02, 0.36), LINEN, "cloth", 0.25, rough=0.015)
    m.cushion((1.62, 1.25, 0.2), (0.02, -0.3, 0.45), WINE, "velvet", 0.3, (0, 0, 2), rough=0.05)
    m.cushion((0.62, 0.38, 0.16), (-0.36, 0.7, 0.58), IVORY, "cloth", 0.75, (18, 0, 6), rough=0.02)
    m.cushion((0.62, 0.38, 0.16), (0.4, 0.66, 0.57), IVORY, "cloth", 0.75, (10, 4, -14), rough=0.02)


@make("nightstand")
def nightstand(m):
    m.box((0.46, 0.4, 0.34), (0, 0, 0.2), WOOD, "varnish", 0.015)
    m.box((0.52, 0.45, 0.035), (0, 0, 0.54), DARK, "varnish", 0.012)
    m.box((0.38, 0.02, 0.24), (0, -0.2, 0.25), PALE, "varnish", 0.008)
    m.ball(0.02, (0, -0.22, 0.38), BRASS)
    legs(m, 0.46, 0.4, 0.22, 0.025, inset=0.035)


@make("wardrobe")
def wardrobe(m):
    m.box((1.24, 0.56, 1.9), (0, 0.02, 0.1), WOOD, "varnish", 0.02)
    m.box((1.3, 0.62, 0.1), (0, 0, 0), DARK, "varnish", 0.02)
    m.box((1.32, 0.62, 0.08), (0, 0, 1.98), DARK, "varnish", 0.03)
    m.cushion((0.9, 0.08, 0.22), (0, -0.25, 2.02), WOOD, "varnish", 1)
    for x, a in ((-0.3, 0), (0.3, 5)):
        m.box((0.56, 0.035, 1.72), (x, -0.275 - a * 0.004, 0.18), WOOD, "varnish", 0.012, (0, 0, a))
        m.box((0.4, 0.03, 0.62), (x, -0.29 - a * 0.004, 0.3), PALE, "varnish", 0.02, (0, 0, a))
        m.box((0.4, 0.02, 0.76), (x, -0.29 - a * 0.004, 1.02), "#3c4a4a", "glass", 0.02, (0, 0, a), wear=0)
        m.ball(0.022, (x - math.copysign(0.24, x), -0.32, 0.98), BRASS)


@make("armchair")
def armchair(m):
    m.cushion((0.8, 0.78, 0.3), (0, 0, 0.14), TEAL, "velvet", 0.35)
    m.cushion((0.62, 0.66, 0.16), (0, -0.04, 0.38), TEAL, "velvet", 0.6, rough=0.02)
    m.cushion((0.78, 0.22, 0.7), (0, 0.3, 0.32), TEAL, "velvet", 0.55, (-9, 0, 0))
    for x in (-0.37, 0.37):
        m.cushion((0.18, 0.76, 0.46), (x, -0.02, 0.18), TEAL, "velvet", 0.6)
        m.ball(0.05, (x, -0.38, 0.55), BRASS, "brass", 12, (1, 0.4, 1))
    legs(m, 0.78, 0.76, 0.16, 0.035, DARK)


@make("sofa")
def sofa(m):
    m.cushion((1.86, 0.8, 0.28), (0, 0, 0.14), WINE, "velvet", 0.22)
    for x in (-0.44, 0.44):
        m.cushion((0.86, 0.66, 0.17), (x, -0.05, 0.38), WINE, "velvet", 0.55, (0, x * 3, 0), rough=0.02)
        m.cushion((0.86, 0.22, 0.56), (x, 0.28, 0.42), WINE, "velvet", 0.55, (-10, 0, x * 3))
    for x in (-0.89, 0.89):
        m.cushion((0.18, 0.8, 0.5), (x, -0.01, 0.16), WINE, "velvet", 0.6)
    m.tube([(-0.95, 0.36, 0.72), (-0.5, 0.4, 0.95), (0, 0.41, 1.04), (0.5, 0.4, 0.95), (0.95, 0.36, 0.72)], 0.035, WOOD, "varnish")
    legs(m, 1.84, 0.78, 0.16, 0.035, DARK)


@make("table")
def table(m):
    m.box((2.1, 1.0, 0.05), (0, 0, 0.73), WOOD, "varnish", 0.018)
    m.box((1.9, 0.8, 0.09), (0, 0, 0.64), DARK, "varnish", 0.01)
    legs(m, 2.0, 0.9, 0.66, 0.05, inset=0.08)


@make("roundtable")
def roundtable(m):
    m.cyl(0.58, 0.04, (0, 0, 0.71), WOOD, "varnish", 36, 0.015)
    # A cloth hanging in folds, torn by the tide.
    m.lathe([(0, 0.758), (0.5, 0.758), (0.585, 0.752), (0.605, 0.72), (0.62, 0.6), (0.65, 0.42)], tint=IVORY, surface="cloth", seg=64,
            petals=lambda a, r, z: (r + (0.752 - z) * 0.16 * math.sin(a * 9) + (0.752 - z) * 0.08 * math.sin(a * 4 + 1), z - (0.752 - z) * 0.22 * math.sin(a * 5 + 2) if z < 0.74 else z), angle=80)
    m.lathe([(0.05, 0), (0.07, 0.2), (0.045, 0.35), (0.08, 0.55), (0.06, 0.72)], (0, 0, 0.02), DARK, "varnish", 14)
    for i in range(3):
        a = i / 3 * math.tau
        m.tube([(0, 0, 0.22), (math.cos(a) * 0.2, math.sin(a) * 0.2, 0.16), (math.cos(a) * 0.36, math.sin(a) * 0.36, 0.03)], [0.045, 0.035, 0.03], DARK, "varnish")


@make("chair")
def chair(m):
    m.cushion((0.42, 0.42, 0.07), (0, 0, 0.44), WINE, "velvet", 0.5)
    m.box((0.44, 0.44, 0.05), (0, 0, 0.4), WOOD, "varnish", 0.012)
    legs(m, 0.44, 0.44, 0.42, 0.024, inset=0.03)
    for x in (-0.19, 0.19):
        m.tube([(x, 0.2, 0.42), (x, 0.225, 0.7), (x * 0.92, 0.27, 0.96)], 0.018, WOOD, "varnish")
    m.tube([(-0.18, 0.27, 0.95), (0, 0.29, 1.02), (0.18, 0.27, 0.95)], 0.024, WOOD, "varnish")
    m.tube([(-0.18, 0.23, 0.62), (0, 0.25, 0.64), (0.18, 0.23, 0.62)], 0.014, WOOD, "varnish")
    m.ball(0.1, (0, 0.25, 0.79), PALE, "varnish", 14, (0.9, 0.16, 1.3))


@make("desk")
def desk(m):
    m.box((3.1, 0.7, 0.98), (0, 0.02, 0.05), WOOD, "varnish", 0.02)
    m.box((3.2, 0.84, 0.06), (0, 0, 1.03), DARK, "varnish", 0.022)
    m.box((3.16, 0.78, 0.09), (0, 0, 0), DARK, "varnish", 0.02)
    for i in range(5):
        m.box((0.5, 0.03, 0.66), (-1.2 + i * 0.6, -0.335, 0.2), PALE, "varnish", 0.02)
        m.ball(0.08, (-1.2 + i * 0.6, -0.35, 0.53), BRASS, "brass", 12, (1, 0.25, 1.3))
    m.lathe([(0, 0), (0.06, 0), (0.065, 0.015), (0.055, 0.045), (0.02, 0.065), (0, 0.068)], (0.7, -0.15, 1.09), BRASS, seg=20)
    m.ball(0.012, (0.7, -0.15, 1.165), BRASS)
    m.box((0.42, 0.3, 0.05), (-0.3, 0, 1.09), "#3a2b20", "leather", 0.01, (0, 0, 8))
    m.box((0.39, 0.27, 0.02), (-0.3, 0, 1.135), IVORY, "paper", 0.004, (0, 0, 8))


@make("piano")
def piano(m):
    # A small grand, its case drawn by hand.
    outline = [(-0.74, -0.8), (0.74, -0.8), (0.74, 0.1), (0.7, 0.36), (0.5, 0.52), (0.2, 0.62), (0.02, 0.82), (-0.2, 0.93), (-0.5, 0.9), (-0.7, 0.72), (-0.74, 0.4)]
    import bmesh
    def slab(z, h, tint, grow=0.0, surface="varnish"):
        bm = bmesh.new()
        ring = [bm.verts.new((x * (1 + grow), y * (1 + grow), z)) for x, y in outline]
        f = bm.faces.new(ring)
        g = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in g["geom"]:
            if isinstance(v, bmesh.types.BMVert):
                v.co.z += h
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-4], offset=0.012, segments=2, affect="EDGES", profile=0.5)
        m.add(bm, tint, surface)
    slab(0.66, 0.28, "#1b1513")
    slab(0.94, 0.035, "#241a16", 0.03)
    m.box((1.4, 0.2, 0.05), (0, -0.86, 0.68), "#1b1513", "varnish", 0.012)
    for i in range(26):
        m.box((0.047, 0.17, 0.02), (-0.6 + i * 0.048, -0.86, 0.725 - (0.012 if i in (7, 12, 13, 20) else 0)), IVORY, "ceramic", 0.003, seg=1)
        if i % 7 not in (2, 6):
            m.box((0.024, 0.1, 0.018), (-0.576 + i * 0.048, -0.82, 0.745), "#0c0a0a", "wet", 0.003, seg=1)
    for x, y in ((-0.6, -0.6), (0.6, -0.6), (-0.35, 0.65)):
        m.lathe([(0, 0), (0.035, 0), (0.035, 0.05), (0.03, 0.08), (0.055, 0.4), (0.07, 0.62), (0.07, 0.68)], (x, y, 0), "#1b1513", "varnish", 12)
    m.box((0.7, 0.02, 0.24), (0, -0.42, 0.97), "#241a16", "varnish", 0.01, (-18, 0, 0))
    m.box((0.36, 0.01, 0.22), (0.02, -0.44, 1.0), IVORY, "paper", 0.002, (-18, 0, 4))


@make("bathtub")
def bathtub(m):
    m.lathe([(0, 0.13), (0.3, 0.13), (0.41, 0.2), (0.455, 0.42), (0.47, 0.55), (0.492, 0.565), (0.49, 0.585), (0.465, 0.585), (0.445, 0.55), (0.43, 0.42), (0.38, 0.24), (0.3, 0.17), (0, 0.17)],
            tint=IVORY, surface="ceramic", seg=44, scale=(1.74, 0.85, 1), angle=60)
    for x in (-0.5, 0.5):
        for y in (-0.24, 0.24):
            m.tube([(x, y, 0.2), (x * 1.1, y * 1.2, 0.1), (x * 1.14, y * 1.3, 0.025)], [0.045, 0.03, 0.04], BRASS)
    m.tube([(0.72, 0.1, 0.55), (0.74, 0.1, 0.75), (0.66, 0.1, 0.82), (0.56, 0.1, 0.76)], 0.02, BRASS)
    for y in (-0.02, 0.22):
        m.ring(0.03, 0.009, (0.76, y, 0.68), BRASS, seg=12, rot=(0, 90, 0))
    m.cyl(0.4, 0.02, (0, 0, 0.34), "#20302e", "wet", 32, 0.004, r2=0.4, scale=(1.65, 0.8, 1))


@make("sink")
def sink(m):
    m.lathe([(0.13, 0), (0.14, 0.05), (0.08, 0.12), (0.075, 0.5), (0.12, 0.66), (0.16, 0.7)], (0, 0.05, 0), IVORY, "ceramic", 20)
    m.box((0.64, 0.46, 0.13), (0, 0.0, 0.7), IVORY, "ceramic", 0.05, seg=3)
    m.lathe([(0, 0.0), (0.14, 0.005), (0.2, 0.03)], (0, -0.03, 0.802), "#6d7a74", "wet", 24, scale=(1.15, 0.75, 1))
    m.tube([(0, 0.18, 0.82), (0, 0.17, 0.96), (0, 0.08, 0.98), (0, 0.04, 0.92)], 0.016, BRASS)
    for x in (-0.14, 0.14):
        m.cyl(0.02, 0.06, (x, 0.17, 0.82), BRASS, seg=10)
        m.ball(0.026, (x, 0.17, 0.9), IVORY, "ceramic", 10, (1, 1, 0.5))


@make("counter")
def counter(m):
    m.box((1.86, 0.62, 0.8), (0, 0.02, 0.08), "#5d6a5e", "wood", 0.012)
    m.box((1.9, 0.68, 0.055), (0, 0, 0.88), "#a9a294", "stone", 0.012)
    m.box((1.8, 0.56, 0.08), (0, 0.04, 0), DARK, "wood", 0.005)
    for i in range(3):
        m.box((0.56, 0.025, 0.6), (-0.61 + i * 0.61, -0.295, 0.15), "#6c7a6c", "wood", 0.015, (0, 0, -7 if i == 1 else 0))
        m.tube([(-0.71 + i * 0.61, -0.32, 0.66), (-0.61 + i * 0.61, -0.345, 0.65), (-0.51 + i * 0.61, -0.32, 0.66)], 0.008, BRASS)
    m.lathe([(0, 0), (0.09, 0), (0.12, 0.03), (0.13, 0.14), (0.135, 0.145)], (0.55, 0.08, 0.935), "#7a4a30", "brass", 20)
    m.tube([(0.67, 0.08, 1.04), (0.8, 0.1, 1.07), (0.9, 0.12, 1.06)], 0.012, "#2a2624", "iron")


@make("stove")
def stove(m):
    m.box((1.06, 0.7, 0.74), (0, 0.02, 0.14), "#23272a", "iron", 0.02)
    m.box((1.1, 0.75, 0.05), (0, 0, 0.88), "#2c3033", "iron", 0.015)
    for x, w in ((-0.26, 0.44), (0.27, 0.42)):
        m.box((w, 0.03, 0.42), (x, -0.335, 0.3), "#2f3539", "iron", 0.02)
        m.tube([(x - w * 0.36, -0.37, 0.67), (x, -0.4, 0.68), (x + w * 0.36, -0.37, 0.67)], 0.011, BRASS)
    for x in (-0.28, 0.24):
        for y in (-0.14, 0.17):
            m.cyl(0.115, 0.012, (x, y, 0.93), "#14171a", "iron", 24)
            m.ring(0.075, 0.006, (x, y, 0.944), "#3b4145", "iron", 20, 5)
    legs(m, 1.0, 0.64, 0.16, 0.04, "#1d2022", surface="iron")
    m.tube([(0.38, 0.28, 0.9), (0.38, 0.3, 1.6), (0.38, 0.32, 2.3), (0.38, 0.33, 2.98)], 0.075, "#23272a", "iron", 14)
    m.tube([(-0.5, -0.36, 0.86), (0, -0.42, 0.86), (0.5, -0.36, 0.86)], 0.014, BRASS)


@make("shelf")
def shelf(m):
    rnd = random.Random(4)
    for x in (-0.72, 0.72):
        m.box((0.05, 0.36, 2.1), (x, 0, 0), WOOD, "varnish", 0.01)
    m.box((1.42, 0.02, 2.05), (0, 0.17, 0.02), DARK, "wood", 0.003)
    m.box((1.56, 0.42, 0.08), (0, 0, 2.08), DARK, "varnish", 0.025)
    for i in range(5):
        z = 0.06 + i * 0.41
        m.box((1.4, 0.34, 0.03), (0, 0, z), WOOD, "varnish", 0.006)
        x = -0.68
        while x < 0.6 and i < 5:
            if rnd.random() < 0.16:
                x += rnd.uniform(0.08, 0.3)
                continue
            w, h, lean = rnd.uniform(0.025, 0.06), rnd.uniform(0.2, 0.32), rnd.choice((0, 0, 0, 7, -5))
            m.box((w, rnd.uniform(0.18, 0.25), h), (x + w / 2, -0.02, z + 0.031), rnd.choice(("#6e2a2a", "#2d4a48", "#7a6236", "#3b3a52", "#4d3522", "#8b8167")), "leather", 0.005, (0, lean, 0), seg=1)
            x += w + 0.004 + abs(lean) * 0.003


@make("boiler")
def boiler(m):
    m.lathe([(0, 0.1), (0.68, 0.1), (0.72, 0.16), (0.72, 1.75), (0.6, 1.98), (0.3, 2.1), (0, 2.12)], tint="#4a4540", surface="iron", seg=36)
    for z in (0.22, 0.8, 1.38, 1.74):
        m.ring(0.725, 0.022, (0, 0, z), "#5b544c", "iron", 40, 6)
        for i in range(20):
            a = i / 20 * math.tau
            m.ball(0.014, (math.cos(a) * 0.74, math.sin(a) * 0.74, z + 0.05), "#6b6258", "iron", 6)
    m.lathe([(0, 0), (0.25, 0), (0.26, 0.03), (0.2, 0.06), (0, 0.075)], (0, -0.72, 0.62), "#332e2b", "iron", 24, (90, 0, 0))
    m.lathe([(0, 0), (0.1, 0), (0.1, 0.02), (0, 0.02)], (0, -0.795, 0.62), "#ff7a2c", "dim", 16, (90, 0, 0))
    for i in range(5):
        m.box((0.012, 0.012, 0.2), (-0.08 + i * 0.04, -0.815, 0.52), "#1d1a18", "iron", 0.003, seg=1)
    m.lathe([(0, 0), (0.11, 0), (0.115, 0.03), (0.09, 0.045), (0, 0.045)], (0.2, -0.7, 1.3), BRASS, "brass", 20, (90, 0, 16))
    m.lathe([(0, 0), (0.085, 0), (0, 0.006)], (0.213, -0.744, 1.3), IVORY, "paper", 20, (90, 0, 16))
    m.tube([(0.3, 0.2, 2.05), (0.32, 0.25, 2.5), (0.34, 0.28, 2.98)], 0.11, "#544c44", "iron", 14)
    m.tube([(-0.7, 0, 1.55), (-0.84, 0.1, 1.5), (-0.84, 0.4, 1.2), (-0.8, 0.75, 1.15)], 0.045, "#7a4a30", "brass", 10)
    for i in range(3):
        a = 2.1 + i * math.tau / 3
        m.box((0.12, 0.12, 0.12), (math.cos(a) * 0.6, math.sin(a) * 0.6, 0), "#2c2825", "iron", 0.02)


@make("pipes", ground=False)
def pipes(m):
    for z, r, t in ((0, 0.045, "#7a4a30"), (0.13, 0.03, "#4d4a45"), (-0.14, 0.055, "#4d4a45")):
        m.tube([(-0.9, -0.08, z), (-0.3, -0.08, z), (0.3, -0.08, z), (0.9, -0.08, z)], r, t, "iron", 12)
        for x in (-0.7, 0.05, 0.72):
            m.ring(r + 0.008, 0.012, (x, -0.08, z), "#5d5750", "iron", 16, 6, (0, 90, 0))
    m.tube([(0.4, -0.08, 0), (0.42, -0.1, -0.3), (0.42, -0.1, -0.7)], 0.03, "#7a4a30", "iron", 10)
    m.ring(0.075, 0.012, (0.42, -0.19, -0.45), "#8e2f25", "iron", 20, 6, (90, 0, 0))
    m.tube([(0.42, -0.1, -0.45), (0.42, -0.19, -0.45)], 0.012, BRASS)


@make("barrel")
def barrel(m):
    m.lathe([(0, 0.02), (0.24, 0.02), (0.24, 0), (0.255, 0), (0.3, 0.25), (0.31, 0.42), (0.3, 0.6), (0.255, 0.85), (0.24, 0.85), (0.24, 0.82), (0, 0.82)], tint=PALE, surface="wood", seg=20, flute=0.008)
    for z, r in ((0.08, 0.27), (0.27, 0.306), (0.58, 0.306), (0.77, 0.27)):
        m.ring(r, 0.014, (0, 0, z), "#4a443e", "iron", 28, 5)


@make("crate")
def crate(m):
    m.box((0.68, 0.68, 0.7), (0, 0, 0.05), "#6a5236", "wood", 0.006)
    for x in (-0.34, 0.34):
        for y in (-0.34, 0.34):
            m.box((0.09, 0.09, 0.8), (x, y, 0), PALE, "wood", 0.01)
    for z in (0.04, 0.68):
        for y in (-0.355, 0.355):
            m.box((0.64, 0.035, 0.09), (0, y, z), PALE, "wood", 0.008)
        for x in (-0.355, 0.355):
            m.box((0.035, 0.64, 0.09), (x, 0, z), PALE, "wood", 0.008)
    m.box((0.82, 0.03, 0.08), (0, -0.36, 0.37), PALE, "wood", 0.008, (0, 42, 0))


@make("trolley")
def trolley(m):
    m.box((0.96, 0.56, 0.05), (0, 0, 0.16), WINE, "velvet", 0.02)
    m.ring(0.03, 0.01, (0, 0, 0), BRASS, seg=8)
    for x in (-0.46, 0.46):
        for y in (-0.26, 0.26):
            m.ring(0.055, 0.022, (x * 0.9, y * 0.9, 0.077), "#1b1a19", "black", 16, 8, (90, 0, 0))
            m.cyl(0.012, 0.1, (x * 0.9, y * 0.9, 0.08), BRASS, seg=8)
        m.tube([(x, -0.27, 0.2), (x, -0.27, 1.2), (x * 0.8, -0.2, 1.55), (x * 0.3, 0, 1.75), (0, 0, 1.78)], 0.02, BRASS)
        m.tube([(x, 0.27, 0.2), (x, 0.27, 1.2), (x * 0.8, 0.2, 1.55), (x * 0.3, 0, 1.75), (0, 0, 1.78)], 0.02, BRASS)
    m.ball(0.05, (0, 0, 1.82), BRASS)
    m.box((0.55, 0.34, 0.2), (-0.08, 0.02, 0.21), "#5a3a26", "leather", 0.03, (0, 0, 7))


@make("plant")
def plant(m):
    rnd = random.Random(2)
    m.lathe([(0, 0), (0.15, 0), (0.17, 0.05), (0.21, 0.3), (0.25, 0.36), (0.24, 0.4), (0.2, 0.38), (0.19, 0.32), (0, 0.32)], tint="#2f5f66", surface="ceramic", seg=24)
    m.tube([(0, 0, 0.3), (0.02, 0.01, 0.7), (-0.01, 0.03, 1.1)], [0.035, 0.028, 0.02], "#4d4231", "wood")
    for i in range(11):
        a, tilt, n = i * 2.4 + rnd.random(), rnd.uniform(0.35, 0.95), 0.62 + rnd.random() * 0.2
        base = Vector((0, 0.03, 0.75 + i * 0.035))
        d = Vector((math.cos(a), math.sin(a), 0))
        pts = [base + d * (n * t) + Vector((0, 0, tilt * t - 1.15 * t * t)) for t in (0, 0.3, 0.6, 0.85, 1)]
        m.tube(pts, [0.012, 0.045, 0.05, 0.03, 0.004], rnd.choice(("#33502f", "#4a5a30", "#5b5530")), "plant", 6, 3, flat=0.12)


@make("radiator")
def radiator(m):
    for i in range(8):
        x = -0.35 + i * 0.1
        m.tube([(x, 0, 0.1), (x, 0, 0.4), (x, 0, 0.72)], 0.042, IVORY, "iron", 10, 2, wear=0.3)
        m.ball(0.045, (x, 0, 0.74), IVORY, "iron", 10)
    m.tube([(-0.42, 0, 0.16), (0.42, 0, 0.16)], 0.02, IVORY, "iron")
    m.tube([(-0.42, 0, 0.68), (0.42, 0, 0.68)], 0.02, IVORY, "iron")
    m.ring(0.03, 0.01, (0.46, 0, 0.2), BRASS, seg=12, rot=(0, 90, 0))


@make("mirror", ground=False)
def mirror(m):
    m.lathe([(0, 0), (0.3, 0), (0, 0.004)], (0, -0.02, 0), "#31403f", "glass", 40, (90, 0, 0), (1, 1.4, 1), wear=0)
    m.lathe([(0.27, 0.0), (0.29, 0.03), (0.33, 0.035), (0.36, 0.015), (0.36, 0)], (0, 0, 0), BRASS, "gold", 48, (90, 0, 0), (1, 1.4, 1), flute=0.02)
    for i in range(5):
        a = math.radians(-50 + i * 25)
        m.ball(0.06, (math.sin(a) * 0.12, -0.02, 0.5 + math.cos(a) * 0.08), BRASS, "gold", 10, (0.5, 0.35, 1.5), (0, math.degrees(a), 0))


@make("painting", ground=False)
def painting(m):
    for x in (-0.38, 0.38):
        m.box((0.075, 0.05, 0.66), (x, -0.025, -0.33), BRASS, "gold", 0.018)
    for z in (-0.36, 0.29):
        m.box((0.83, 0.05, 0.075), (0, -0.025, z), BRASS, "gold", 0.018)
    m.box((0.7, 0.012, 0.6), (0, -0.012, -0.3), "#1d2f33", "varnish", 0.002)
    # A little seascape in relief: moon, waves and a sail.
    m.lathe([(0, 0), (0.06, 0), (0, 0.004)], (0.16, -0.02, 0.12), "#e8dfc0", "paper", 20, (90, 0, 0))
    for i in range(4):
        m.tube([(-0.33, -0.02, -0.08 - i * 0.055), (-0.12, -0.02, -0.055 - i * 0.055), (0.08, -0.02, -0.09 - i * 0.055), (0.33, -0.02, -0.06 - i * 0.055)], 0.022, ("#3d6a6c", "#2f565c", "#25464d", "#1b353c")[i], "varnish", 6, flat=0.3)
    m.tube([(-0.14, -0.022, -0.05), (-0.1, -0.022, 0.07), (-0.06, -0.022, -0.05)], 0.025, IVORY, "varnish", 6, flat=0.2)


@make("sconce", ground=False)
def sconce(m):
    m.lathe([(0, 0), (0.07, 0), (0.075, 0.012), (0.04, 0.03), (0, 0.035)], (0, 0, 0), BRASS, "brass", 20, (90, 0, 0), (1, 1.5, 1))
    m.tube([(0, -0.03, -0.02), (0, -0.11, -0.05), (0, -0.16, 0.0), (0, -0.16, 0.05)], 0.012, BRASS)
    m.lathe([(0.02, 0), (0.035, 0.01), (0.03, 0.025), (0.02, 0.03)], (0, -0.16, 0.04), BRASS, "brass", 16)
    # Tulip shade.
    m.lathe([(0.02, 0), (0.055, 0.03), (0.07, 0.08), (0.062, 0.13), (0.085, 0.17)], (0, -0.16, 0.065), "#ffd9a0", "glow", 24, petals=lambda a, r, z: (r * (1 + 0.05 * math.cos(a * 6) * (z / 0.17)), z), angle=80)


@make("chandelier", ground=False)
def chandelier(m):
    m.tube([(0, 0, 0), (0, 0, -0.5)], 0.012, BRASS)
    m.lathe([(0, 0), (0.09, 0), (0.07, -0.04), (0, -0.05)], tint=BRASS, seg=20)
    m.lathe([(0, -0.45), (0.05, -0.5), (0.03, -0.58), (0.09, -0.66), (0.05, -0.76), (0.02, -0.82), (0, -0.85)], tint=BRASS, seg=20)
    for i in range(8):
        a = i / 8 * math.tau
        c, s = math.cos(a), math.sin(a)
        m.tube([(c * 0.05, s * 0.05, -0.66), (c * 0.25, s * 0.25, -0.8), (c * 0.46, s * 0.46, -0.74), (c * 0.5, s * 0.5, -0.62)], 0.011, BRASS)
        m.lathe([(0, 0), (0.045, 0.01), (0.03, 0.03), (0.016, 0.03), (0.016, 0.1), (0, 0.1)], (c * 0.5, s * 0.5, -0.62), BRASS, "brass", 12)
        m.ball(0.022, (c * 0.5, s * 0.5, -0.49), "#ffdca8", "glow", 10, (1, 1, 1.8))
        b = a + math.pi / 8
        m.tube([(c * 0.5, s * 0.5, -0.64), (math.cos(b) * 0.42, math.sin(b) * 0.42, -0.8), (math.cos(a + math.pi / 4) * 0.5, math.sin(a + math.pi / 4) * 0.5, -0.64)], 0.007, "#9fc4c4", "glass", 5)
        m.ball(0.022, (c * 0.3, s * 0.3, -0.86), "#a8cfd0", "glass", 8, (0.8, 0.8, 1.6))
    m.ring(0.32, 0.01, (0, 0, -0.76), BRASS, seg=32, tube=6)


@make("statue")
def statue(m):
    m.box((0.6, 0.6, 0.12), (0, 0, 0), "#8f8a7c", "stone", 0.02)
    m.lathe([(0, 0.12), (0.24, 0.12), (0.2, 0.18), (0.17, 0.55), (0.23, 0.64), (0.23, 0.7), (0, 0.7)], tint="#9b9585", surface="stone", seg=24)
    # A veiled bather: smooth volumes under one cloth.
    m.blob([("limb", (0, 0, 0.72), (0, 0.02, 1.1), 0.17, 0.12), ("limb", (0, 0.02, 1.1), (0, 0, 1.36), 0.11, 0.125), ("ball", (0, -0.01, 1.62), 0.085, (0.9, 1, 1.15)),
            ("limb", (0, 0, 1.38), (0, 0, 1.55), 0.07, 0.045), ("limb", (-0.13, 0, 1.4), (-0.19, -0.05, 1.16), 0.045, 0.035), ("limb", (-0.19, -0.05, 1.16), (-0.05, -0.15, 1.26), 0.035, 0.03),
            ("limb", (0.13, 0, 1.4), (0.2, -0.03, 1.14), 0.045, 0.035), ("limb", (0.2, -0.03, 1.14), (0.1, -0.13, 0.98), 0.035, 0.03), ("limb", (0, 0.06, 1.6), (0, 0.1, 1.1), 0.07, 0.1)],
           "#b8b2a0", "stone", 0.014, 8, 5000, 0.012, 5, (1, 1, 0.35))


@make("column")
def column(m):
    m.box((0.6, 0.6, 0.14), (0, 0, 0), "#8d8672", "stone", 0.02)
    m.lathe([(0.26, 0.14), (0.27, 0.18), (0.24, 0.22), (0.25, 0.26), (0.215, 0.3)], tint="#a39b86", surface="stone", seg=36)
    m.lathe([(0.205, 0.3), (0.215, 0.9), (0.205, 1.6), (0.185, 2.5)], tint="#a39b86", surface="stone", seg=40, flute=0.03, angle=20)
    m.lathe([(0.19, 2.5), (0.22, 2.53), (0.2, 2.57), (0.22, 2.66), (0.3, 2.8)], tint=BRASS, surface="gold", seg=40, petals=lambda a, r, z: (r * (1 + 0.09 * math.cos(a * 8) * (z - 2.5) * 3), z))
    m.box((0.62, 0.62, 0.2), (0, 0, 2.8), "#a39b86", "stone", 0.02)


def longclock(m):
    m.box((0.5, 0.36, 0.34), (0, 0.02, 0), WOOD, "varnish", 0.02)
    m.box((0.36, 0.26, 0.92), (0, 0.04, 0.34), WOOD, "varnish", 0.015)
    m.box((0.22, 0.02, 0.7), (0, -0.095, 0.44), "#1f2a2c", "glass", 0.01, wear=0)
    m.box((0.52, 0.36, 0.5), (0, 0.02, 1.26), WOOD, "varnish", 0.02)
    m.lathe([(0, 0), (0.19, 0), (0.19, 0.012), (0, 0.012)], (0, -0.165, 1.52), IVORY, "paper", 32, (90, 0, 0))
    m.ring(0.195, 0.016, (0, -0.175, 1.52), BRASS, "gold", 36, 8, (90, 0, 0))
    for a, n in ((-38, 0.1), (64, 0.15)):
        m.box((0.014, 0.008, n), (0, -0.185, 1.52), "#16110e", "black", 0.002, (0, a, 0), seg=1)
    m.tube([(0, -0.115, 1.1), (0, -0.115, 0.75)], 0.006, BRASS)
    m.lathe([(0, 0), (0.055, 0), (0, 0.012)], (0, -0.112, 0.7), BRASS, "gold", 20, (90, 0, 0))
    m.lathe([(0, 0), (0.18, 0), (0.12, 0.08), (0.05, 0.12), (0.03, 0.2), (0, 0.24)], (0, 0.02, 1.76), DARK, "varnish", 4, (0, 0, 45))
    for x in (-0.21, 0.21):
        m.ball(0.03, (x, -0.1, 1.8), BRASS)


make("clock")(longclock)


@make("suitcase")
def suitcase(m):
    m.box((0.66, 0.24, 0.44), (0, 0, 0.01), "#6b4226", "leather", 0.035, seg=3)
    for x in (-0.2, 0.2):
        m.box((0.05, 0.255, 0.455), (x, 0, 0.003), "#38231a", "leather", 0.012)
        m.box((0.04, 0.015, 0.05), (x, -0.13, 0.33), BRASS, "brass", 0.005)
    m.tube([(-0.09, 0, 0.45), (-0.07, 0, 0.5), (0.07, 0, 0.5), (0.09, 0, 0.45)], 0.014, "#38231a", "leather")
    m.box((0.13, 0.004, 0.1), (0.04, -0.122, 0.12), "#a35c36", "paper", 0.001, (0, 12, 0))


@make("washer")
def washer(m):
    m.box((0.66, 0.64, 0.84), (0, 0.02, 0.03), "#b7b9ac", "ceramic", 0.04, seg=3)
    m.ring(0.2, 0.03, (0, -0.31, 0.44), "#7f8a88", "silver", 36, 10, (90, 0, 0))
    m.ball(0.19, (0, -0.28, 0.44), "#1c2a2c", "glass", 24, (1, 0.3, 1), wear=0)
    m.box((0.56, 0.02, 0.1), (0, -0.31, 0.73), "#7f8a88", "silver", 0.01)
    for x in (-0.2, -0.08):
        m.cyl(0.028, 0.03, (x, -0.35, 0.78), "#23282a", "black", 16, rot=(90, 0, 0))


@make("billiard")
def billiard(m):
    m.box((2.5, 1.4, 0.06), (0, 0, 0.74), "#1f5a43", "velvet", 0.005)
    for y in (-0.73, 0.73):
        m.box((2.66, 0.13, 0.15), (0, y, 0.7), WOOD, "varnish", 0.03)
    for x in (-1.3, 1.3):
        m.box((0.13, 1.5, 0.15), (x, 0, 0.7), WOOD, "varnish", 0.03)
    m.box((2.4, 1.3, 0.2), (0, 0, 0.55), DARK, "varnish", 0.02)
    legs(m, 2.4, 1.3, 0.56, 0.09, inset=0.12)


@make("lounger")
def lounger(m):
    m.cushion((0.62, 1.25, 0.1), (0, -0.28, 0.3), LINEN, "cloth", 0.35, rough=0.015)
    m.cushion((0.62, 0.72, 0.1), (0, 0.55, 0.36), LINEN, "cloth", 0.35, (34, 0, 0), rough=0.015)
    for x in (-0.31, 0.31):
        m.tube([(x, -0.9, 0.04), (x, -0.86, 0.28), (x, 0, 0.3), (x, 0.3, 0.32), (x, 0.85, 0.72)], 0.022, PALE, "varnish")
        m.tube([(x, 0.2, 0.3), (x, 0.5, 0.03)], 0.022, PALE, "varnish")
    m.cushion((0.44, 0.2, 0.09), (0, 0.72, 0.6), TEAL, "cloth", 0.9, (34, 0, 0))


@make("bar")
def bar(m):
    m.box((2.9, 0.56, 1.02), (0, 0.04, 0.04), DARK, "varnish", 0.02)
    m.box((3.0, 0.7, 0.055), (0, 0, 1.06), "#3f4b48", "stone", 0.02)
    m.tube([(-1.45, -0.32, 0.18), (0, -0.32, 0.18), (1.45, -0.32, 0.18)], 0.025, BRASS)
    for i in range(6):
        m.box((0.4, 0.025, 0.7), (-1.2 + i * 0.48, -0.245, 0.22), WOOD, "varnish", 0.03)
    for i, (x, c) in enumerate(((-1.0, "#2f5a44"), (-0.86, "#7a4a22"), (-0.7, "#2f5a44"), (0.9, "#8a8a7a"))):
        m.lathe([(0, 0), (0.038, 0), (0.04, 0.17), (0.014, 0.23), (0.014, 0.3), (0, 0.3)], (x, 0.05 + 0.04 * (i % 2), 1.115), c, "glass", 14, wear=0)


@make("debris")
def debris(m):
    rnd = random.Random(9)
    for i in range(7):
        m.box((rnd.uniform(0.5, 1.0), 0.1, 0.03), (rnd.uniform(-0.15, 0.15), rnd.uniform(-0.25, 0.25), 0.02 + i * 0.035), rnd.choice((WOOD, PALE, DARK)), "wood", 0.006, (rnd.uniform(-9, 9), rnd.uniform(-10, 10), rnd.uniform(-70, 70)))
    for i in range(9):
        m.ball(rnd.uniform(0.05, 0.13), (rnd.uniform(-0.4, 0.4), rnd.uniform(-0.3, 0.3), 0.04), "#8d8672", "stone", 7, (1, rnd.uniform(0.6, 1), 0.7), (rnd.uniform(0, 90), 0, rnd.uniform(0, 90)))


@make("rug")
def rug(m):
    m.box((2.4, 1.5, 0.012), (0, 0, 0), "#5d2630", "velvet", 0.004, seg=1)
    m.box((2.2, 1.3, 0.003), (0, 0, 0.012), "#8a7040", "velvet", 0.001, seg=1)
    m.box((2.1, 1.2, 0.003), (0, 0, 0.015), "#26474a", "velvet", 0.001, seg=1)
    for i in range(3):
        m.lathe([(0, 0), (0.42 - i * 0.12, 0), (0, 0.001)], (0, 0, 0.019 + i * 0.002), ("#8a7040", "#5d2630", "#8a7040")[i], "velvet", 8 if i != 1 else 24, scale=(1.5, 1, 1))


@make("exit", ground=False, drown=0.3)
def exit_sign(m):
    m.tube([(-0.2, 0, 0.45), (-0.2, 0, 0.1)], 0.006, "#4a4a44", "iron")
    m.tube([(0.2, 0, 0.45), (0.2, 0, 0.1)], 0.006, "#4a4a44", "iron")
    m.box((0.58, 0.07, 0.24), (0, 0, -0.12), "#2b322f", "iron", 0.012)
    # An arrow, because a drowned hotel speaks every language. It points to -X's front.
    for y in (-0.037, 0.037):
        m.box((0.5, 0.004, 0.17), (0, y, -0.085), "#0f5a3c", "dim", 0.001, seg=1)
    for y in (-0.041, 0.041):
        m.box((0.2, 0.005, 0.035), (0.06, y, -0.018), "#7dffc0", "glow", 0.001, seg=1)
        for s in (-1, 1):
            m.box((0.13, 0.005, 0.034), (-0.06, y, -0.018 + s * 0.032), "#7dffc0", "glow", 0.001, (0, s * -42, 0), seg=1)


@make("keyboard", ground=False)
def keyboard(m):
    m.box((1.5, 0.05, 0.8), (0, 0, -0.35), DARK, "varnish", 0.02)
    rnd = random.Random(5)
    for r in range(4):
        for c in range(9):
            x, z = -0.62 + c * 0.155, 0.32 - r * 0.18
            m.tube([(x, -0.03, z), (x, -0.06, z), (x, -0.065, z + 0.02)], 0.005, BRASS, seg=5, smooth=1)
            if rnd.random() < 0.55:
                m.box((0.035, 0.012, 0.07), (x, -0.06, z - 0.09), rnd.choice((WINE, "#2d5a58", "#8a7040")), "leather", 0.004, (0, rnd.uniform(-9, 9), 0), seg=1)


@make("breaker", ground=False, drown=0.6)
def breaker(m):
    m.box((0.62, 0.16, 0.9), (0, 0.06, -0.45), "#3c4442", "iron", 0.02)
    m.box((0.52, 0.02, 0.78), (0, -0.03, -0.39), "#59615c", "iron", 0.015)
    m.box((0.1, 0.03, 0.34), (0.0, -0.045, -0.16), "#1a1c1c", "black", 0.01)
    for x in (-0.17, 0.17):
        for z in (0.24, 0.12, 0.0):
            m.cyl(0.03, 0.03, (x, -0.04, z), BRASS, seg=14, rot=(90, 0, 0))
    m.lathe([(0, 0), (0.05, 0), (0.045, 0.03), (0, 0.045)], (0, -0.04, -0.3), "#ff5a3a", "glow", 16, (90, 0, 0))
    for x in (-0.2, 0.2):
        m.tube([(x, 0.02, 0.42), (x, 0.02, 0.9), (x, 0.03, 1.5)], 0.02, "#2a2d2c", "black")


@make("handle", ground=False, drown=0.2)
def handle(m):
    m.tube([(0, 0, 0), (0, -0.13, 0.0)], 0.018, BRASS)
    m.ball(0.04, (0, -0.15, 0), "#a3271f", "ceramic", 14)


@make("door", drown=0.8)
def door(m):
    # Hinge at x = 0, leaf towards +X.
    m.box((1.2, 0.05, 2.2), (0.6, 0, 0.012), WOOD, "varnish", 0.008)
    for s in (-1, 1):
        for z, h in ((0.2, 0.62), (0.98, 1.05)):
            m.box((0.38, 0.02, h), (0.32, s * 0.028, z), PALE, "varnish", 0.022)
            m.box((0.38, 0.02, h), (0.88, s * 0.028, z), PALE, "varnish", 0.022)
            m.box((0.28, 0.012, h - 0.12), (0.32, s * 0.036, z + 0.06), WOOD, "varnish", 0.012)
            m.box((0.28, 0.012, h - 0.12), (0.88, s * 0.036, z + 0.06), WOOD, "varnish", 0.012)
        m.box((0.05, 0.01, 0.2), (1.11, s * 0.03, 0.96), BRASS, "brass", 0.004)
        m.tube([(1.11, s * 0.03, 1.08), (1.11, s * 0.075, 1.08), (1.02, s * 0.08, 1.075)], [0.012, 0.012, 0.009], BRASS)
        m.lathe([(0, 0), (0.05, 0), (0.05, 0.006), (0, 0.008)], (0.6, s * 0.03, 1.62), BRASS, "brass", 20, (90 * s, 0, 0))
    for z in (0.25, 1.1, 1.95):
        m.cyl(0.014, 0.1, (0, 0, z), BRASS, seg=8)


@make("frame", drown=0.8)
def frame(m):
    # Around a 1.25 m opening, walls 0.2 m thick.
    for x in (-0.665, 0.665):
        m.box((0.13, 0.27, 2.26), (x, 0, 0), WOOD, "varnish", 0.015)
        m.box((0.16, 0.3, 0.2), (x, 0, 0), DARK, "varnish", 0.015)
    m.box((1.46, 0.27, 0.13), (0, 0, 2.24), WOOD, "varnish", 0.015)
    m.box((1.58, 0.32, 0.06), (0, 0, 2.37), DARK, "varnish", 0.02)
    for s in (-1, 1):
        m.ball(0.075, (0, s * 0.14, 2.33), BRASS, "gold", 14, (1.5, 0.35, 0.8))


# --- Marine growth -----------------------------------------------------------
@make("coral", drown=0)
def coral(m):
    rnd = random.Random(3)
    def grow(p, d, r, depth, tint):
        n = p + d * rnd.uniform(0.09, 0.15)
        m.tube([p, (p + n) / 2 + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)) * 0.012, n], [r, r * 0.88, r * 0.74], tint, "coral", 7, 2, wear=0.8)
        if depth == 0:
            m.ball(r * 0.95, n, "#f2c9b0", "coral", 8)
            return
        for _ in range(2 if depth < 3 else 3):
            e = (d + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.1, 0.6))) * 0.75).normalized()
            grow(n, e, r * 0.72, depth - 1, tint)
    grow(Vector((0, 0, -0.03)), Vector((0, 0, 1)), 0.036, 3, "#c2523f")
    grow(Vector((0.17, 0.05, -0.03)), Vector((0.2, 0, 1)).normalized(), 0.025, 2, "#c98a4c")
    m.ball(0.11, (-0.16, -0.05, 0.02), "#8d4a6a", "coral", 14, (1, 1, 0.75))
    m.ball(0.075, (0.05, -0.17, 0.01), "#4f7f78", "coral", 12, (1, 1, 0.7))


@make("weed", drown=0)
def weed(m):
    rnd = random.Random(6)
    for i in range(13):
        a, r, h = rnd.uniform(0, 6.28), rnd.uniform(0, 0.16), rnd.uniform(0.3, 0.75)
        x, y, b = math.cos(a) * r, math.sin(a) * r, rnd.uniform(-1, 1)
        m.tube([(x, y, -0.02), (x + 0.03 * b, y + 0.02, h * 0.35), (x - 0.05 * b, y + 0.05, h * 0.7), (x + 0.09 * b, y + 0.12, h)], [0.012, 0.026, 0.022, 0.003], rnd.choice(("#2f5a3a", "#3f6b3a", "#5a6b2e", "#234a40")), "plant", 5, 3, flat=0.16)


@make("shells", drown=0)
def shells(m):
    rnd = random.Random(8)
    for i in range(9):
        x, y, r = rnd.uniform(-0.25, 0.25), rnd.uniform(-0.2, 0.2), rnd.uniform(0.02, 0.05)
        m.lathe([(r * 0.35, r * 0.9), (r * 0.5, r * 1.2), (r, 0.25 * r), (r * 1.05, 0)], (x, y, 0), rnd.choice(("#b7ae9b", "#c9a58d", "#8f9a93")), "stone", 10, flute=0.12)
    for a in range(5):
        t = a / 5 * math.tau
        m.tube([(0.05, 0.0, 0.02), (0.05 + math.cos(t) * 0.06, math.sin(t) * 0.06, 0.022), (0.05 + math.cos(t) * 0.12, math.sin(t) * 0.12, 0.006)], [0.024, 0.017, 0.005], "#c2603a", "coral", 8)


# --- Loot --------------------------------------------------------------------
LOOT = dict(ground=False, drown=0.25)


@make("watch", **LOOT)
def watch(m):
    m.lathe([(0, 0.012), (0.045, 0.012), (0.052, 0.02), (0.052, 0.028), (0.045, 0.036), (0, 0.04)], tint="#d9a441", surface="gold", seg=28)
    m.lathe([(0, 0.0385), (0.04, 0.0385), (0, 0.042)], tint=IVORY, surface="paper", seg=28)
    for a, n in ((20, 0.024), (130, 0.034)):
        m.box((0.004, n, 0.002), (math.sin(math.radians(a)) * n / 2, math.cos(math.radians(a)) * n / 2, 0.042), "#1c1512", "black", 0, (0, 0, -a), seg=1)
    m.ring(0.014, 0.004, (0, 0.066, 0.024), "#d9a441", "gold", 14, 6)
    pts = [(math.cos(i * 0.5) * (0.03 + i * 0.006) + 0.02, 0.08 + math.sin(i * 0.5) * 0.03 + i * 0.004, 0.012) for i in range(13)]
    m.tube(pts, 0.005, "#d9a441", "gold", 6, 2)


@make("cutlery", **LOOT)
def cutlery(m):
    m.cushion((0.24, 0.1, 0.03), (0, 0, 0), "#7a2f3a", "velvet", 0.4)
    for i, x in enumerate((-0.07, -0.02, 0.03, 0.08)):
        m.tube([(x, -0.11, 0.04), (x, 0, 0.042), (x, 0.05, 0.045)], [0.007, 0.005, 0.005], "#cfd4d2", "silver", 6, 2)
        if i % 2:
            m.ball(0.018, (x, 0.085, 0.045), "#cfd4d2", "silver", 12, (0.9, 1.6, 0.35))
        else:
            for k in (-1, 0, 1):
                m.tube([(x, 0.05, 0.045), (x + k * 0.01, 0.075, 0.046), (x + k * 0.01, 0.115, 0.05)], 0.003, "#cfd4d2", "silver", 5, 2)
    m.tube([(-0.12, -0.03, 0.045), (0, -0.032, 0.058), (0.12, -0.03, 0.045)], 0.008, "#b9954a", "cloth", 6, flat=0.4)


@make("bell", **LOOT)
def bell(m):
    m.cyl(0.085, 0.018, (0, 0, 0), DARK, "varnish", 28)
    m.lathe([(0.078, 0.022), (0.08, 0.03), (0.072, 0.06), (0.045, 0.085), (0.012, 0.094), (0, 0.094)], tint="#d9a441", surface="gold", seg=32)
    m.cyl(0.008, 0.02, (0, 0, 0.09), BRASS, seg=10)
    m.ball(0.014, (0, 0, 0.114), "#d9a441", "gold", 12, (1, 1, 0.6))


@make("perfume", **LOOT)
def perfume(m):
    m.lathe([(0, 0), (0.035, 0), (0.05, 0.03), (0.052, 0.05), (0.03, 0.085), (0.014, 0.095), (0.014, 0.105)], tint="#b06a86", surface="glass", seg=8, wear=0.8, angle=15)
    m.cyl(0.017, 0.012, (0, 0, 0.104), "#d9a441", "gold", 16)
    m.ball(0.02, (0, 0, 0.13), "#e8c4d0", "glass", 14)
    m.tube([(0.014, 0, 0.11), (0.05, 0, 0.112), (0.075, 0.01, 0.09)], 0.005, "#7a2f3a", "cloth", 6)
    m.ball(0.022, (0.085, 0.012, 0.075), "#7a2f3a", "velvet", 12)


@make("statuette", **LOOT)
def statuette(m):
    m.cyl(0.075, 0.03, (0, 0, 0), "#23272a", "stone", 24)
    # A leaping dolphin on a wave.
    m.tube([(-0.05, 0, 0.03), (-0.03, 0, 0.09), (0, 0, 0.12), (0.03, 0, 0.08), (0.05, 0, 0.03)], [0.03, 0.024, 0.02, 0.024, 0.03], "#5a8f7a", "brass", 10)
    m.tube([(-0.08, 0, 0.12), (-0.05, 0, 0.2), (0.0, 0, 0.245), (0.06, 0, 0.235), (0.1, 0, 0.2), (0.125, 0, 0.18)], [0.006, 0.024, 0.036, 0.032, 0.016, 0.007], "#79b39a", "brass", 14)
    m.tube([(0.0, 0, 0.27), (-0.02, 0, 0.305), (-0.045, 0, 0.31)], [0.012, 0.008, 0.002], "#79b39a", "brass", 8, flat=0.4)
    for s in (-1, 1):
        m.tube([(0.03, s * 0.025, 0.22), (0.02, s * 0.06, 0.2), (0, s * 0.08, 0.18)], [0.01, 0.008, 0.002], "#79b39a", "brass", 6, flat=0.4)
        m.tube([(-0.08, 0, 0.12), (-0.1, s * 0.03, 0.1), (-0.12, s * 0.05, 0.1)], [0.007, 0.01, 0.002], "#79b39a", "brass", 6, flat=0.4)


@make("alarm", **LOOT)
def alarm(m):
    m.cyl(0.075, 0.05, (0, 0.025, 0.1), "#3f8a86", "ceramic", 32, 0.01, rot=(90, 0, 0))
    m.lathe([(0, 0), (0.064, 0), (0, 0.003)], (0, -0.0255, 0.1), IVORY, "paper", 28, (90, 0, 0))
    m.ring(0.068, 0.007, (0, -0.025, 0.1), "#d9a441", "gold", 32, 8, (90, 0, 0))
    for a, n in ((-50, 0.034), (40, 0.05)):
        m.box((0.006, 0.003, n), (0, -0.03, 0.1), "#1c1512", "black", 0, (0, a, 0), seg=1)
    for s in (-1, 1):
        m.lathe([(0.034, 0), (0.032, 0.014), (0.015, 0.026), (0, 0.028)], (s * 0.045, 0, 0.165), "#d9a441", "gold", 20, (0, s * 28, 0))
        m.tube([(s * 0.045, 0, 0.045), (s * 0.065, 0, 0.0)], [0.008, 0.01], "#d9a441", "gold", 8)
    m.tube([(-0.02, 0, 0.18), (-0.02, 0, 0.215), (0.02, 0, 0.215), (0.02, 0, 0.18)], 0.004, "#d9a441", "gold", 6)


@make("camera", **LOOT)
def camera(m):
    m.box((0.2, 0.08, 0.14), (0, 0.03, 0), "#2a211d", "leather", 0.012)
    m.box((0.205, 0.085, 0.02), (0, 0.03, 0.135), "#c0c4bf", "silver", 0.006)
    for i in range(5):
        s = 1 - i * 0.09
        m.box((0.13 * s, 0.018, 0.11 * s), (0, -0.015 - i * 0.016, 0.015 + i * 0.005), "#3a1f1c", "leather", 0.004)
    m.lathe([(0.0, 0), (0.036, 0), (0.038, 0.02), (0.03, 0.03), (0.026, 0.02)], (0, -0.09, 0.07), BRASS, "gold", 24, (90, 0, 0))
    m.ball(0.026, (0, -0.105, 0.07), "#1d3140", "glass", 16, (1, 0.35, 1), wear=0)
    m.cyl(0.014, 0.015, (0.07, 0.03, 0.155), "#c0c4bf", "silver", 14)


@make("shell", **LOOT)
def shell(m):
    pts, rad = [], []
    for i in range(26):
        t = i / 25
        a = t * math.tau * 2.6
        r = 0.008 + 0.075 * t ** 1.5
        pts.append((math.cos(a) * r, math.sin(a) * r, 0.16 - t * 0.1))
        rad.append(0.006 + 0.052 * t ** 1.35)
    m.tube(pts, rad, "#e0ad4c", "gold", 14, 2)
    m.lathe([(0.03, 0), (0.05, 0.012), (0.06, 0.02)], (0.085, 0.0, 0.05), "#f3cdb0", "ceramic", 18, (70, 0, 70))
    for i in range(7):
        a = i / 7 * math.tau + 0.3
        m.lathe([(0.012, 0), (0.004, 0.03), (0, 0.04)], (math.cos(a) * 0.115, math.sin(a) * 0.115, 0.075), "#e0ad4c", "gold", 8, (0, 70, math.degrees(a)))


@make("musicbox", **LOOT)
def musicbox(m):
    m.box((0.22, 0.15, 0.085), (0, 0, 0.008), "#7a2f3a", "varnish", 0.008)
    m.box((0.23, 0.16, 0.012), (0, 0, 0), "#d9a441", "gold", 0.004)
    m.box((0.22, 0.012, 0.15), (0, 0.075, 0.09), "#7a2f3a", "varnish", 0.006, (-14, 0, 0))
    m.box((0.18, 0.004, 0.11), (0, 0.062, 0.108), "#55706e", "glass", 0.002, (-14, 0, 0), wear=0)
    m.box((0.2, 0.13, 0.006), (0, 0, 0.09), "#2d5a58", "velvet", 0.002)
    m.lathe([(0.03, 0), (0.034, 0.006), (0.012, 0.01), (0, 0.01)], (0, 0, 0.096), "#d9a441", "gold", 20)
    m.lathe([(0, 0), (0.032, 0.0), (0.03, 0.008), (0.01, 0.02), (0.008, 0.045), (0.012, 0.055), (0, 0.06)], (0, 0, 0.118), "#eadfd0", "ceramic", 20)
    m.tube([(0, 0, 0.1), (0, 0, 0.125)], 0.003, "#eadfd0", "ceramic", 6, 1)
    m.ball(0.011, (0, 0, 0.188), "#eadfd0", "ceramic", 12)
    for s in (-1, 1):
        m.tube([(0, 0, 0.17), (s * 0.018, 0, 0.19), (s * 0.006, 0, 0.215)], 0.003, "#eadfd0", "ceramic", 6)
    m.tube([(0.11, 0, 0.05), (0.13, 0, 0.05), (0.13, 0, 0.075), (0.145, 0, 0.075)], 0.004, "#d9a441", "gold", 6, 1)


@make("necklace", **LOOT)
def necklace(m):
    m.cushion((0.2, 0.17, 0.035), (0, 0, 0), "#1e2c40", "velvet", 0.5)
    for i in range(26):
        a = i / 26 * math.tau
        r = 0.0065 + 0.004 * max(0, -math.sin(a))
        m.ball(r, (math.cos(a) * 0.068, math.sin(a) * 0.055 + 0.005, 0.04), "#efe6dc", "pearl", 10)
    m.lathe([(0, 0), (0.014, 0.004), (0.009, 0.014), (0, 0.018)], (0, -0.068, 0.036), "#3fb3a0", "glass", 8, wear=0.8)
    m.ring(0.015, 0.003, (0, -0.068, 0.038), "#d9a441", "gold", 18, 6)


@make("candelabra", **LOOT)
def candelabra(m):
    m.lathe([(0, 0), (0.075, 0), (0.08, 0.012), (0.03, 0.03), (0.015, 0.06), (0.028, 0.1), (0.013, 0.14), (0.013, 0.26), (0.026, 0.28), (0, 0.29)], tint="#cfd4d2", surface="silver", seg=24)
    for s in (-1, 1):
        m.tube([(0, 0, 0.2), (s * 0.05, 0, 0.17), (s * 0.1, 0, 0.2), (s * 0.1, 0, 0.25)], 0.007, "#cfd4d2", "silver", 8)
    for x, z in ((-0.1, 0.25), (0, 0.29), (0.1, 0.25)):
        m.lathe([(0, 0), (0.026, 0.004), (0.024, 0.01), (0.012, 0.012), (0.013, 0.028), (0, 0.028)], (x, 0, z), "#cfd4d2", "silver", 16)
        m.cyl(0.0095, 0.08 if x else 0.055, (x, 0, z + 0.026), IVORY, "ceramic", 12)


@make("phonograph", **LOOT)
def phonograph(m):
    m.box((0.32, 0.32, 0.14), (0, 0, 0.01), "#5b2f1c", "varnish", 0.012)
    m.box((0.35, 0.35, 0.02), (0, 0, 0), DARK, "varnish", 0.008)
    m.cyl(0.13, 0.012, (0, 0, 0.152), "#7a2f3a", "velvet", 32)
    m.cyl(0.122, 0.006, (0, 0, 0.164), "#0f0e10", "wet", 40)
    m.cyl(0.035, 0.002, (0, 0, 0.17), "#a3622c", "paper", 20)
    m.tube([(0.05, 0.02, 0.185), (0.1, 0.1, 0.2), (0.11, 0.15, 0.26), (0.06, 0.13, 0.34), (0.0, 0.05, 0.37)], [0.012, 0.014, 0.018, 0.024, 0.032], "#d9a441", "gold", 12)
    m.lathe([(0.03, 0), (0.045, 0.06), (0.08, 0.12), (0.15, 0.17), (0.19, 0.18), (0.185, 0.186), (0.145, 0.176), (0.075, 0.126), (0.03, 0.05)], (0, 0.05, 0.37), "#d9a441", "gold", 40, (58, 0, 0),
            petals=lambda a, r, z: (r * (1 + 0.07 * abs(math.cos(a * 4)) * (r / 0.19)), z), angle=70)
    m.tube([(0.17, 0, 0.08), (0.21, 0, 0.08), (0.21, 0, 0.03), (0.235, 0, 0.03)], 0.007, BRASS, "brass", 8, 1)


@make("lootpainting", **LOOT)
def lootpainting(m):
    painting(m)
    for p in m.parts:
        for v in p["o"].data.vertices:
            v.co = Vector((v.co.x * 0.62, v.co.y * 0.8 + 0.05 + v.co.z * 0.17, (v.co.z + 0.37) * 0.62))


@make("radio", **LOOT)
def radio(m):
    m.box((0.3, 0.17, 0.2), (0, 0, 0), "#6b3a22", "varnish", 0.03, seg=4)
    m.cyl(0.075, 0.006, (-0.055, -0.083, 0.11), "#a08a5c", "cloth", 28, rot=(90, 0, 0))
    for i in range(5):
        m.box((0.006, 0.008, 0.13), (-0.105 + i * 0.025, -0.09, 0.045), "#4a2616", "varnish", 0.002, seg=1)
    m.lathe([(0, 0), (0.038, 0), (0, 0.004)], (0.085, -0.086, 0.135), "#ffcf8a", "dim", 20, (90, 0, 0))
    m.ring(0.04, 0.005, (0.085, -0.088, 0.135), BRASS, "gold", 24, 6, (90, 0, 0))
    for x in (0.062, 0.108):
        m.cyl(0.013, 0.02, (x, -0.085, 0.055), IVORY, "ceramic", 14, rot=(90, 0, 0))


@make("vase", **LOOT)
def vase(m):
    m.lathe([(0, 0), (0.045, 0), (0.05, 0.01), (0.085, 0.07), (0.095, 0.12), (0.07, 0.18), (0.032, 0.215), (0.03, 0.25), (0.048, 0.275), (0.042, 0.275), (0.024, 0.25)], tint="#dfe3da", surface="ceramic", seg=36)
    for i in range(6):
        a = i / 6 * math.tau
        for s in (-1, 1):
            m.tube([(math.cos(a) * 0.081, math.sin(a) * 0.081, 0.06), (math.cos(a + s * 0.3) * 0.0965, math.sin(a + s * 0.3) * 0.0965, 0.1), (math.cos(a) * 0.094, math.sin(a) * 0.094, 0.145)], 0.004, "#27508a", "ceramic", 5)
    m.ring(0.0325, 0.004, (0, 0, 0.215), "#d9a441", "gold", 28, 6)


@make("safe", drown=0.5)
def safe(m):
    m.box((0.62, 0.56, 0.78), (0, 0, 0.06), "#2f4a48", "iron", 0.03, seg=3)
    m.box((0.52, 0.03, 0.66), (0, -0.285, 0.12), "#3a5a56", "iron", 0.02)
    for s in (-1, 1):
        m.box((0.02, 0.006, 0.6), (s * 0.22, -0.302, 0.15), "#d9a441", "gold", 0.002, seg=1)
        m.box((0.44, 0.006, 0.02), (0, -0.302, 0.45 + s * 0.29 - 0.01), "#d9a441", "gold", 0.002, seg=1)
        for y in (-0.2, 0.2):
            m.ring(0.045, 0.02, (s * 0.24, y, 0.06), "#1a1c1c", "iron", 14, 8, (90, 0, 0))
        m.tube([(s * 0.31, -0.16, 0.5), (s * 0.37, -0.13, 0.52), (s * 0.37, 0.13, 0.52), (s * 0.31, 0.16, 0.5)], 0.016, BRASS)
    m.lathe([(0, 0), (0.07, 0), (0.075, 0.02), (0.05, 0.035), (0, 0.04)], (0.06, -0.3, 0.52), "#c0c4bf", "silver", 28, (90, 0, 0), flute=0.02)
    for i in range(4):
        a = math.radians(45 + i * 90)
        m.tube([(-0.12, -0.33, 0.44), (-0.12 + math.cos(a) * 0.075, -0.335, 0.44 + math.sin(a) * 0.075)], 0.009, "#d9a441", "gold", 8, 1)
        m.ball(0.015, (-0.12 + math.cos(a) * 0.08, -0.335, 0.44 + math.sin(a) * 0.08), "#d9a441", "gold", 10)


@make("lootclock", drown=0.3)
def lootclock(m):
    longclock(m)
    for p in m.parts:
        p["tint"] = p["tint"] * 1.25


@make("mermaid", drown=0.35)
def mermaid(m):
    m.blob([("ball", (0, 0, 0.12), 0.3, (1.1, 1, 0.5)), ("ball", (0.12, 0.05, 0.2), 0.2, (1, 1, 0.7))], "#4e5a52", "stone", 0.022, 4, 1600, 0.03, 6)
    gold = "#d8a94e"
    m.blob([("limb", (0, 0.02, 0.36), (0.03, -0.02, 0.6), 0.13, 0.1), ("limb", (0.03, -0.02, 0.6), (0.0, 0, 0.86), 0.09, 0.105), ("limb", (0, 0, 0.88), (0.01, -0.01, 1.02), 0.05, 0.036),
            ("ball", (0.015, -0.02, 1.1), 0.078, (0.9, 1, 1.18)), ("limb", (0.02, 0.05, 1.14), (0.06, 0.12, 0.72), 0.07, 0.045),
            ("limb", (-0.12, 0, 0.9), (-0.24, -0.06, 0.74), 0.038, 0.03), ("limb", (-0.24, -0.06, 0.74), (-0.22, -0.12, 0.98), 0.028, 0.02),
            ("limb", (0.12, 0, 0.9), (0.2, 0.04, 0.66), 0.038, 0.03), ("limb", (0.2, 0.04, 0.66), (0.24, 0.02, 0.42), 0.028, 0.024),
            ("limb", (0, 0.02, 0.36), (-0.18, -0.12, 0.3), 0.13, 0.1), ("limb", (-0.18, -0.12, 0.3), (-0.32, -0.02, 0.28), 0.095, 0.06), ("limb", (-0.32, -0.02, 0.28), (-0.38, 0.12, 0.42), 0.055, 0.03)],
           gold, "gold", 0.012, 6, 7000, 0.004, 9)
    for s in (-1, 1):
        m.tube([(-0.38, 0.12, 0.42), (-0.42 + s * 0.05, 0.16 + s * 0.04, 0.54), (-0.42 + s * 0.13, 0.18 + s * 0.09, 0.62)], [0.025, 0.055, 0.006], gold, "gold", 8, flat=0.25)
    m.ring(0.07, 0.012, (0.015, -0.02, 1.17), "#e8dfd0", "pearl", 24, 8, (10, 0, 0))


@make("pearl", drown=0)
def pearl(m):
    # The black pearl in its open oyster.
    for tilt, y, t in ((0, 0, "#5c6664"), (-64, 0.3, "#5c6664")):
        m.lathe([(0, 0), (0.2, 0.01), (0.42, 0.07), (0.5, 0.16), (0.47, 0.17), (0.38, 0.1), (0.18, 0.05), (0, 0.045)], (0, y, 0.02 if not tilt else 0.12), t, "stone", 40, (tilt, 0, 0),
                petals=lambda a, r, z: (r * (1 + 0.06 * math.cos(a * 9) * r * 2), z + 0.03 * math.cos(a * 9) * (r / 0.5) ** 2), angle=60)
    m.lathe([(0, 0), (0.36, 0.05), (0.44, 0.115)], (0, 0, 0.075), "#a894b8", "pearl", 40, petals=lambda a, r, z: (r * (1 + 0.05 * math.cos(a * 9) * r * 2), z))
    m.ball(0.25, (0, 0.0, 0.34), "#17131f", "pearl", 40, wear=0)


@make("key", **LOOT)
def key(m):
    m.ring(0.03, 0.007, (0, 0.05, 0.012), "#d9a441", "gold", 20, 8)
    m.tube([(0, 0.02, 0.012), (0, -0.075, 0.012)], 0.006, "#d9a441", "gold", 8, 1)
    for y in (-0.055, -0.07):
        m.box((0.028, 0.008, 0.007), (0.016, y, 0.009), "#d9a441", "gold", 0.001, seg=1)
    m.box((0.05, 0.085, 0.012), (0.045, 0.1, 0.004), "#b9332e", "leather", 0.006, (0, 0, -24))
    m.tube([(0.01, 0.075, 0.013), (0.03, 0.08, 0.012)], 0.003, IVORY, "cloth", 5, 1)


# --- The boat ----------------------------------------------------------------
@make("boat", drown=0.45, ground=False)
def boat(m):
    # Deck level is z = 0, bow towards +Y (out to sea is +z in the game, so -Y here is... the bow).
    import bmesh
    L0, L1 = 0.0, -7.6
    rows = []
    bm = bmesh.new()
    n = 15
    for i in range(n):
        t = i / (n - 1)
        y = L0 + (L1 - L0) * t
        w = 2.15 * (1 - max(0, (t - 0.62) / 0.38) ** 2.2 * 0.92) * (0.92 + 0.08 * min(1, t * 6))
        rise = 0.62 + 0.5 * max(0, t - 0.4) ** 2 * 2.6 + 0.12 * (1 - t)
        ring = [(-w - 0.1, rise), (-w - 0.14, 0.05), (-w * 0.86, -0.75), (-w * 0.35, -1.25), (0, -1.38), (w * 0.35, -1.25), (w * 0.86, -0.75), (w + 0.14, 0.05), (w + 0.1, rise)]
        rows.append([bm.verts.new((x, y - 0.35 * max(0, z) * t, z)) for x, z in ring])
    for a, b in zip(rows, rows[1:]):
        for j in range(8):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bm.faces.new(rows[0])
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
    m.add(bm, "#2f5458", "wood", angle=50)
    # Inside of the bulwark, gunwale, deck planks.
    for s in (-1, 1):
        rail = []
        for i in range(n):
            t = i / (n - 1)
            w = 2.15 * (1 - max(0, (t - 0.62) / 0.38) ** 2.2 * 0.92) * (0.92 + 0.08 * min(1, t * 6))
            rise = 0.62 + 0.5 * max(0, t - 0.4) ** 2 * 2.6 + 0.12 * (1 - t)
            rail.append((s * (w + 0.08), L0 + (L1 - L0) * t - 0.35 * rise * t, rise + 0.02))
        m.tube(rail, 0.065, "#8a5a34", "varnish", 10, 2)
    for i in range(15):
        x = -2.03 + i * 0.29
        reach = L1 + 0.35 + 2.4 * (abs(x) / 2.1) ** 3
        m.box((0.275, abs(reach), 0.05), (x, reach / 2, -0.05), ("#7a5b3c", "#6d5034", "#846445")[i % 3], "wood", 0.008, seg=1)
    # Wheelhouse at the bow end, open towards the deck.
    zc = -5.15
    for x in (-0.95, 0.95):
        for y in (zc - 0.7, zc + 0.75):
            m.box((0.09, 0.09, 2.1), (x, y, 0), "#c9bfa6", "wood", 0.012)
        m.box((0.05, 1.4, 0.85), (x, zc, 0), "#c9bfa6", "wood", 0.01)
        m.box((0.03, 1.3, 0.8), (x, zc, 1.05), "#20353a", "glass", 0.004, wear=0)
    m.box((1.9, 0.05, 0.95), (0, zc - 0.7, 0), "#c9bfa6", "wood", 0.01)
    m.box((1.8, 0.03, 0.9), (0, zc - 0.7, 1.05), "#20353a", "glass", 0.004, wear=0)
    m.box((2.3, 2.0, 0.1), (0, zc, 2.1), "#a33d2c", "wood", 0.04, seg=3)
    m.box((1.5, 0.4, 0.1), (0, zc - 0.45, 0.92), WOOD, "varnish", 0.02)
    m.ring(0.27, 0.022, (-0.35, zc - 0.18, 1.12), "#8a5a34", "varnish", 32, 8, (78, 0, 0))
    for i in range(6):
        a = i / 6 * math.tau
        m.tube([(-0.35, zc - 0.2, 1.12), (-0.35 + math.cos(a) * 0.35, zc - 0.16, 1.12 + math.sin(a) * 0.35)], 0.012, "#8a5a34", "varnish", 7, 1)
    m.lathe([(0, 0), (0.09, 0), (0.09, 0.05), (0, 0.06)], (0.2, zc - 0.42, 1.02), BRASS, "gold", 24)
    # Lantern mast and strongbox for the loot.
    m.tube([(0, zc + 0.6, 2.15), (0, zc + 0.6, 3.6)], [0.05, 0.03], "#8a5a34", "varnish", 10, 1)
    m.lathe([(0, 0), (0.1, 0), (0.1, 0.02), (0.075, 0.04), (0.085, 0.2), (0.11, 0.22), (0.05, 0.3), (0, 0.32)], (0, zc + 0.35, 2.75), BRASS, "brass", 20)
    m.lathe([(0.072, 0), (0.088, 0.08), (0.078, 0.16)], (0, zc + 0.35, 2.79), "#ffd08a", "glow", 20)
    m.tube([(0, zc + 0.6, 3.2), (0, zc + 0.35, 3.25), (0, zc + 0.35, 3.05)], 0.014, "#3a3a38", "iron", 8)
    m.box((1.5, 0.75, 0.42), (0, -2.35, 0), WOOD, "wood", 0.02)
    m.cushion((1.5, 0.75, 0.24), (0, -2.35, 0.34), "#5b2f1c", "wood", 0.3)
    for x in (-0.55, 0, 0.55):
        m.box((0.07, 0.79, 0.44), (x, -2.35, 0), "#9a7434", "brass", 0.01)
    for x, y, r in ((-1.55, -1.3, 0.24), (-1.5, -1.35, 0.17)):
        m.ring(r, 0.035, (x, y, 0.04), "#b39a6c", "cloth", 28, 8)
    for i in range(4):
        m.ring(0.27, 0.06, (1.03, zc - 0.05, 0.5), "#d9d2c0", "cloth", 32, 10, (0, 90, 0)) if i == 0 else m.ball(0.075, (1.03, zc - 0.05 + math.cos(i * math.tau / 3) * 0.27, 0.5 + math.sin(i * math.tau / 3) * 0.27), "#b8382c", "cloth", 12, (0.95, 1, 1))
    m.cyl(0.05, 0.5, (1.6, -0.6, 0), "#4a4a46", "iron", 12)
    m.cyl(0.05, 0.5, (-1.6, -0.6, 0), "#4a4a46", "iron", 12)


@make("lever", ground=False, drown=0.2)
def lever(m):
    m.box((0.3, 0.34, 0.95), (0, 0, -1.1), "#3c4442", "iron", 0.02)
    m.lathe([(0, 0), (0.17, 0), (0.17, 0.1), (0, 0.1)], (0.05, 0, -0.12), BRASS, "gold", 32, (0, -90, 0))
    m.tube([(0, 0, -0.1), (0, -0.05, 0.2)], 0.018, BRASS, "gold", 10, 1)
    m.ball(0.045, (0, -0.055, 0.23), "#a3271f", "ceramic", 16)


@make("rocks", drown=0.9)
def rocks(m):
    rnd = random.Random(12)
    m.blob([("ball", (rnd.uniform(-1.2, 1.2), rnd.uniform(-0.8, 0.8), rnd.uniform(-0.1, 0.35)), rnd.uniform(0.45, 0.95), (1, rnd.uniform(0.6, 1), rnd.uniform(0.5, 0.95))) for _ in range(9)],
           "#3a4244", "stone", 0.09, 1, 1500, 0.16, 1.7, wear=0.8)


@make("lighthouse", drown=0, ground=False)
def lighthouse(m):
    m.lathe([(3.4, -3), (3.0, 0), (2.3, 12), (2.0, 20), (2.5, 20.4), (2.5, 20.9), (1.4, 20.9), (1.4, 23), (1.8, 23.2), (0.2, 25), (0, 26)], tint="#77807f", surface="stone", seg=20)


@make("lantern", ground=False, drown=0.15)
def lantern(m):
    """Diver's lamp, held by the top ring; it shines towards -Y."""
    m.cyl(0.062, 0.17, (0, 0.1, -0.15), BRASS, "brass", 28, 0.012, rot=(90, 0, 0))
    m.lathe([(0.062, 0), (0.088, 0.03), (0.092, 0.06), (0.084, 0.062), (0.07, 0.045)], (0, -0.06, -0.15), BRASS, "brass", 32, (90, 0, 0))
    m.lathe([(0, 0), (0.07, 0.0), (0, 0.012)], (0, -0.095, -0.15), "#fff0cc", "glow", 28, (90, 0, 0))
    for i in range(4):
        a = i / 4 * math.tau + 0.78
        m.tube([(math.cos(a) * 0.09, -0.115, -0.15 + math.sin(a) * 0.09), (math.cos(a) * 0.05, -0.145, -0.15 + math.sin(a) * 0.05), (0, -0.15, -0.15)], 0.005, BRASS, "brass", 6)
    m.lathe([(0.055, 0), (0.06, 0.02), (0.03, 0.045), (0, 0.05)], (0, 0.1, -0.15), "#2b2a28", "black", 24, (-90, 0, 0))
    m.tube([(0, -0.045, -0.088), (0, -0.045, 0.0), (0, 0.085, 0.0), (0, 0.085, -0.088)], 0.013, "#3a2a20", "leather", 10, 3)


@make("flare", ground=False, drown=0)
def flare(m):
    m.cyl(0.018, 0.2, (0, 0, 0), "#b3362c", "paper", 14)
    m.cyl(0.02, 0.03, (0, 0, 0.19), "#ffb090", "glow", 14)
