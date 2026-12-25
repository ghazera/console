"""Characters. Soft bodies are fused volumes with automatic weights; hard parts follow one bone."""
import math, random
import bpy
import numpy as np
from mathutils import Vector, noise
from lib import Model, SURFACES, bake
from props import make, BRASS, DARK, IVORY, WINE, WOOD, MAKERS

SURFACES["suit"] = (0.88, 0, 0, 5)  # tinted with the diver's colour
SURFACES["visor"] = (0.07, 0.2, 0.0, 6)  # lit from inside, colour chosen by the game


def skeleton(rows):
    out = []
    for name, parent, at in rows:
        out.append((name, parent, at))
        if name.endswith("L"):
            pass
    return out


def mirrored(rows):
    """Adds the right side (x < 0) of every bone ending in L."""
    out = []
    for name, parent, at in rows:
        out.append((name, parent, at))
        if name.endswith("L"):
            out.append((name[:-1] + "R", parent[:-1] + "R" if parent and parent.endswith("L") else parent, (-at[0], at[1], at[2])))
    return out


def skin(m, part, tips):
    """Bone-heat weights. `tips` says where a bone without children ends."""
    arm = bpy.data.armatures.new("a")
    rig = bpy.data.objects.new("rig", arm)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    at = {n: Vector(p) for n, _, p in m.bones}
    kids = {}
    for n, p, _ in m.bones:
        kids.setdefault(p, []).append(n)
    for n, p, pos in m.bones:
        b = arm.edit_bones.new(n)
        b.head = pos
        main = [k for k in kids.get(n, []) if abs(at[k].x - at[n].x) < 0.2 or n[-1] in "LR"]
        b.tail = tips.get(n) or (at[main[0]] if main else Vector(pos) + Vector((0, 0, 0.12)))
        if p:
            b.parent = arm.edit_bones[p]
    bpy.ops.object.mode_set(mode="OBJECT")
    o = part
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    names = [b[0] for b in m.bones]
    w = np.zeros((len(o.data.vertices), len(names)))
    groups = {g.index: names.index(g.name) for g in o.vertex_groups if g.name in names}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in groups:
                w[v.index, groups[g.group]] = g.weight
    lost = w.sum(1) < 1e-4
    if lost.any():
        heads = np.array([p for _, _, p in m.bones])
        co = np.array([v.co for v in o.data.vertices])
        near = np.linalg.norm(co[lost][:, None] - heads[None], axis=2).argmin(1)
        w[np.where(lost)[0], near] = 1
    mat = o.matrix_world.copy()
    o.parent = None
    o.matrix_world = mat
    for mod in list(o.modifiers):
        o.modifiers.remove(mod)
    bpy.data.objects.remove(rig)
    for p in m.parts:
        if p["o"] is o:
            p["weights"] = w / np.maximum(w.sum(1, keepdims=True), 1e-6)


def both(f):
    for s, k in ((1, "L"), (-1, "R")):
        f(s, k)


DIVER = mirrored([
    ("hips", None, (0, 0, 0.94)), ("spine", "hips", (0, 0.01, 1.1)), ("chest", "spine", (0, 0.01, 1.28)), ("head", "chest", (0, 0, 1.5)),
    ("armL", "chest", (0.235, 0.01, 1.4)), ("foreL", "armL", (0.43, 0.02, 1.2)), ("handL", "foreL", (0.6, -0.02, 0.99)),
    ("legL", "hips", (0.12, 0, 0.9)), ("shinL", "legL", (0.145, -0.01, 0.5)), ("footL", "shinL", (0.155, 0.02, 0.12)),
])


def helmet(m):
    m.ring(0.175, 0.02, (0, 0, 1.525), BRASS, seg=36, bone="head")
    m.lathe([(0.165, 1.52), (0.2, 1.58), (0.216, 1.67), (0.208, 1.76), (0.17, 1.835), (0.1, 1.88), (0, 1.893)], tint="#c98f45", surface="brass", seg=40, bone="head")
    for rx, x, y, z, r in ((0, 0, -0.195, 1.69, 0.098), (66, 0.183, -0.05, 1.69, 0.07), (-66, -0.183, -0.05, 1.69, 0.07)):
        rot = (90, 0, rx)
        m.lathe([(r * 0.95, -0.03), (r * 1.18, 0), (r * 1.2, 0.02), (r * 1.08, 0.032), (r * 0.93, 0.026), (r * 0.9, 0.006)], (x, y, z), BRASS, "brass", 32, rot, bone="head")
        m.lathe([(0, 0.022), (r * 0.5, 0.019), (r * 0.94, 0.008)], (x, y, z), "#5a6a66", "visor", 28, rot, wear=0, bone="head")
        for i in range(6):
            a = i / 6 * math.tau
            c, s = math.cos(a) * r * 1.13, math.sin(a) * r * 1.13
            q = math.radians(rx)
            m.ball(0.0085, (x + c * math.cos(q) + 0.024 * math.sin(q), y + c * math.sin(q) - 0.024 * math.cos(q), z + s), BRASS, seg=8, bone="head")
    for i in (-1, 0, 1):
        m.tube([(i * 0.045, -0.222, 1.615), (i * 0.047, -0.243, 1.69), (i * 0.045, -0.222, 1.765)], 0.0055, BRASS, seg=6, bone="head")
    m.lathe([(0.05, 0), (0.055, 0.02), (0.035, 0.03), (0, 0.032)], (0, 0.0, 1.882), BRASS, "brass", 20, bone="head")
    m.tube([(-0.12, 0.14, 1.8), (-0.05, 0.24, 1.84), (0.05, 0.24, 1.84), (0.12, 0.14, 1.8)], 0.012, BRASS, bone="head")


@make("helmet", ground=False, drown=0.15)
def loose_helmet(m):
    """What is left of a lost diver; it lies on its side."""
    helmet(m)
    for p in m.parts:
        p["bone"] = None
        for v in p["o"].data.vertices:
            v.co = Vector((v.co.x, v.co.y, v.co.z - 1.5))


@make("diver", bones=DIVER, ground=False, drown=0.12)
def diver(m):
    def folds(p, n):
        # Rolls of heavy canvas around the joints.
        x = abs(p.x)
        roll = 0
        if p.z < 0.86:
            roll = math.sin(p.z * 62 + math.sin(math.atan2(p.y, x - 0.14)) * 1.6) * 0.007 * (0.5 + 0.5 * noise.noise(p * 5))
        elif x > 0.27:
            roll = math.sin((x - p.z) * 58) * 0.006 * (0.6 + 0.4 * noise.noise(p * 6))
        elif p.z < 1.15:
            roll = math.sin(p.z * 55 + p.x * 5) * 0.006
        return p + n * roll

    suit = m.blob([
        ("limb", (0, 0.01, 0.95), (0, 0.01, 1.3), 0.185, 0.2, 0.8), ("limb", (-0.14, 0.01, 1.36), (0.14, 0.01, 1.36), 0.115, 0.115), ("ball", (0, 0.0, 0.93), 0.19, (1, 0.85, 0.75)),
        *[q for s in (1, -1) for q in (
            ("limb", (s * 0.2, 0.01, 1.39), (s * 0.43, 0.02, 1.2), 0.095, 0.082), ("limb", (s * 0.43, 0.02, 1.2), (s * 0.57, -0.01, 1.025), 0.085, 0.075),
            ("limb", (s * 0.1, 0, 0.9), (s * 0.145, -0.01, 0.52), 0.118, 0.098), ("limb", (s * 0.145, -0.01, 0.52), (s * 0.155, 0.015, 0.2), 0.1, 0.092))],
    ], "#d8d2c4", "suit", 0.013, 5, 7000, 0.012, 4.5, sculpt=folds)
    skin(m, suit, {"handL": (0.68, -0.03, 0.9), "handR": (-0.68, -0.03, 0.9), "footL": (0.16, -0.12, 0.04), "footR": (-0.16, -0.12, 0.04), "head": (0, 0, 1.75)})

    # Breastplate, collar and helmet.
    m.lathe([(0.0, 1.3), (0.26, 1.31), (0.285, 1.335), (0.27, 1.39), (0.21, 1.455), (0.17, 1.48), (0.168, 1.53)], tint=BRASS, surface="brass", seg=36, scale=(1, 0.82, 1), bone="chest")
    for i in range(12):
        a = i / 12 * math.tau + 0.26
        m.cyl(0.014, 0.022, (math.cos(a) * 0.268, math.sin(a) * 0.22, 1.355), BRASS, seg=8, bevel=0.004, bone="chest")
    helmet(m)
    # Air: twin bottles and the corrugated hose.
    for s in (-1, 1):
        m.lathe([(0, 1.0), (0.05, 1.01), (0.078, 1.05), (0.078, 1.36), (0.05, 1.415), (0.02, 1.43), (0.02, 1.46), (0, 1.46)], (s * 0.085, 0.27, 0), "#6f7d74", "iron", 20, bone="chest")
        m.ring(0.081, 0.009, (s * 0.085, 0.27, 1.1), DARK, "leather", 24, 6, bone="chest")
        m.ring(0.081, 0.009, (s * 0.085, 0.27, 1.32), DARK, "leather", 24, 6, bone="chest")
    pts = [(0.085, 0.27, 1.46), (0.1, 0.3, 1.54), (0.13, 0.27, 1.62), (0.12, 0.19, 1.66)]
    m.tube(pts, 0.021, "#2a2724", "black", 10, 6, bone="chest")
    # Belt with lead weights, knife.
    m.ring(0.2, 0.022, (0, 0.005, 1.0), DARK, "leather", 36, 6, bone="hips")
    for i in range(6):
        a = math.radians(-150 + i * 60 + 30)
        m.box((0.075, 0.045, 0.075), (math.cos(a) * 0.205, math.sin(a) * 0.19, 0.965), "#6d7270", "iron", 0.01, (0, 0, math.degrees(a) + 90), bone="hips")
    m.box((0.035, 0.02, 0.2), (0.215, -0.06, 0.78), DARK, "leather", 0.006, (0, -8, 60), bone="legL")
    m.cyl(0.014, 0.09, (0.2, -0.065, 0.965), "#7a4a2a", "varnish", 10, bone="legL")

    def side(s, k):
        m.ring(0.079, 0.016, (s * 0.565, -0.008, 1.03), BRASS, seg=22, rot=(0, s * -39 + 180, 0), bone="hand" + k)
        m.blob([("limb", (s * 0.58, -0.012, 1.015), (s * 0.635, -0.025, 0.93), 0.05, 0.052), *[("limb", (s * (0.625 + i * 0.006), -0.058 + i * 0.026, 0.92), (s * (0.665 + i * 0.002), -0.066 + i * 0.027, 0.845), 0.018, 0.014) for i in range(4)],
                ("limb", (s * 0.6, -0.06, 0.96), (s * 0.615, -0.1, 0.895), 0.02, 0.015)], "#5a3c28", "leather", 0.008, 3, 1100, bone="hand" + k)
        m.ring(0.105, 0.017, (s * 0.155, 0.012, 0.225), DARK, "leather", 24, 6, bone="foot" + k)
        m.blob([("limb", (s * 0.155, 0.02, 0.2), (s * 0.155, 0.02, 0.09), 0.088, 0.085), ("limb", (s * 0.155, 0.01, 0.085), (s * 0.16, -0.14, 0.07), 0.085, 0.072)], "#4d3626", "leather", 0.014, 3, 900, bone="foot" + k)
        m.box((0.175, 0.3, 0.04), (s * 0.157, -0.05, 0.0), "#7b8280", "iron", 0.016, bone="foot" + k)
        m.ball(0.079, (s * 0.16, -0.145, 0.07), BRASS, "brass", 16, (1, 1.0, 0.86), bone="foot" + k)
        m.cushion((0.13, 0.05, 0.14), (s * 0.145, -0.1, 0.45), "#6b4a30", "leather", 0.6, bone="shin" + k)
    both(side)


LISTENER = mirrored([
    ("hips", None, (0, 0, 1.3)), ("spine", "hips", (0, 0, 1.52)), ("chest", "spine", (0, 0.02, 1.82)), ("neck", "chest", (0, 0.03, 2.16)), ("horn", "neck", (0, -0.04, 2.42)),
    ("armL", "chest", (0.22, 0.02, 2.06)), ("foreL", "armL", (0.44, 0.05, 1.56)), ("handL", "foreL", (0.56, -0.02, 1.02)),
    ("legL", "hips", (0.12, 0, 1.26)), ("shinL", "legL", (0.14, -0.02, 0.7)), ("footL", "shinL", (0.145, 0.02, 0.12)),
])


@make("listener", bones=LISTENER, ground=False, drown=0.5)
def listener(m):
    def coat_shape(p, n):
        # Vertical folds that deepen towards a torn hem.
        a = math.atan2(p.y, p.x)
        low = max(0, 1.35 - p.z)
        if abs(p.x) < 0.42 and p.z < 1.35:
            p = p + Vector((n.x, n.y, 0)) * (math.sin(a * 11 + p.z * 1.5) * 0.034 * min(1, low * 1.6))
            if p.z < 0.66:
                # The hem hangs open: the round end of the volume becomes a dark hollow.
                h = math.hypot(p.x, p.y / 0.85)
                if h > 0.2:
                    k = 0.335 / h
                    p.x, p.y = p.x * k, p.y * k
                    p.z = 0.66 - (0.66 - p.z) * 0.55 + noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, 1))) * 0.13 + math.sin(a * 17) * 0.04
                else:
                    p.z = 0.78
        return p + n * noise.noise(p * 9) * 0.008

    coat = m.blob([
        ("limb", (0, 0.01, 1.28), (0, 0.02, 1.8), 0.17, 0.2, 0.8), ("limb", (-0.19, 0.03, 2.05), (0.19, 0.03, 2.05), 0.1, 0.1), ("limb", (0, 0.03, 1.8), (0, 0.05, 2.08), 0.2, 0.15, 0.8),
        ("limb", (0, 0, 1.3), (0, 0.0, 0.62), 0.19, 0.32, 0.85),
        *[q for s in (1, -1) for q in (("limb", (s * 0.22, 0.02, 2.06), (s * 0.44, 0.05, 1.56), 0.092, 0.07), ("limb", (s * 0.44, 0.05, 1.56), (s * 0.55, -0.01, 1.1), 0.07, 0.085))],
    ], "#2c2f36", "cloth", 0.017, 4, 8000, 0.01, 5, (1, 1, 0.5), sculpt=coat_shape)
    skin(m, coat, {"handL": (0.6, -0.08, 0.7), "handR": (-0.6, -0.08, 0.7), "footL": (0.15, -0.14, 0.04), "footR": (-0.15, -0.14, 0.04), "neck": (0, 0.0, 2.35), "horn": (0, -0.3, 2.5)})
    # Collar, lapels, buttons.
    m.lathe([(0.12, 2.06), (0.15, 2.13), (0.17, 2.24), (0.158, 2.24), (0.13, 2.13)], (0, 0.03, 0), "#23262c", "cloth", 32, petals=lambda a, r, z: (r * (1 + (0.35 if z > 2.2 else 0.1) * max(0, math.sin(a))), z - 0.09 * max(0, -math.sin(a)) ** 2), bone="chest")
    for s in (-1, 1):
        m.tube([(s * 0.05, -0.12, 2.1), (s * 0.1, -0.165, 1.95), (s * 0.04, -0.185, 1.66)], [0.02, 0.055, 0.012], "#1f2228", "cloth", 8, 4, flat=0.3, bone="chest")
        for i in range(3):
            m.ball(0.016, (s * 0.07, -0.19 + i * 0.004, 1.62 - i * 0.12), BRASS, "gold", 10, (1, 0.5, 1), bone="spine")
    # Neck pipe and the horn it has for a head.
    m.tube([(0, 0.04, 2.02), (0, 0.055, 2.18), (0, 0.05, 2.32), (0, 0.0, 2.41), (0, -0.07, 2.43)], [0.05, 0.036, 0.034, 0.04, 0.05], BRASS, "brass", 16, 4, bone="neck")
    for z in (2.17, 2.25):
        m.ring(0.041, 0.01, (0, 0.055, z), BRASS, "gold", 20, 6, bone="neck")
    petals = lambda a, r, z: (r * (1 + 0.085 * abs(math.cos(a * 4)) ** 0.6 * max(0, (r - 0.12) / 0.3)), z - 0.05 * (abs(math.cos(a * 4)) ** 0.6) * max(0, (r - 0.2) / 0.2) ** 2)
    outer = [(0.045, 0), (0.06, 0.1), (0.085, 0.2), (0.13, 0.31), (0.2, 0.41), (0.29, 0.475), (0.385, 0.5), (0.4, 0.495)]
    inner = [(0.4, 0.495), (0.385, 0.507), (0.29, 0.485), (0.198, 0.42), (0.126, 0.32), (0.08, 0.21), (0.05, 0.1), (0, 0.06)]
    m.lathe(outer, (0, -0.05, 2.43), "#c08a3a", "brass", 48, (80, 0, 0), petals=petals, angle=70, wear=0.7, bone="horn")
    m.lathe(inner[:4], (0, -0.05, 2.43), "#4a0f17", "velvet", 48, (80, 0, 0), petals=petals, angle=70, wear=0.2, bone="horn")
    m.lathe(inner[3:], (0, -0.05, 2.43), "#0b0304", "velvet", 40, (80, 0, 0), petals=petals, angle=70, wear=0, bone="horn")

    def mouth(a, r, z):
        t = math.radians(80)
        x, y = math.cos(a) * r, math.sin(a) * r
        return (x, -0.05 + y * math.cos(t) - z * math.sin(t), 2.43 + y * math.sin(t) + z * math.cos(t))

    # A rolled brass lip, ribs that run down the throat, and crowns of gramophone needles for teeth.
    lip = [mouth(i / 64 * math.tau, *petals(i / 64 * math.tau, 0.396, 0.501)) for i in range(65)]
    m.tube(lip, 0.0115, "#c08a3a", "brass", 8, 1, bone="horn")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        m.tube([mouth(a, q - 0.003, zz + 0.004) for q, zz in (petals(a, r, z) for r, z in inner[1:6])], [0.007, 0.007, 0.006, 0.005, 0.003], "#8f6528", "gold", 6, 3, bone="horn")
    teeth = random.Random(11)
    for n, r0, z0, r1, z1, w in ((22, 0.212, 0.424, 0.115, 0.462, 0.0075), (17, 0.142, 0.335, 0.062, 0.385, 0.0065), (11, 0.09, 0.225, 0.028, 0.285, 0.005)):
        for i in range(n):
            a = (i + teeth.uniform(-0.18, 0.18)) / n * math.tau
            k = teeth.uniform(0.72, 1.12)
            tip = (a + teeth.uniform(-0.06, 0.06), r0 + (r1 - r0) * k, z0 + (z1 - z0) * k)
            mid = (a, r0 + (r1 - r0) * 0.45 * k, z0 + (z1 - z0) * 0.25 * k)
            m.tube([mouth(a, r0, z0), mouth(*mid), mouth(*tip)], [w, w * 0.8, 0.0006], "#c9c6bb", "iron", 6, 2, bone="horn")
    m.ring(0.056, 0.012, (0, -0.09, 2.437), BRASS, "gold", 20, 6, (80, 0, 0), bone="horn")
    for i in range(8):
        a = i / 8 * math.tau
        pts = []
        for r, z in outer[1:-1]:
            q, zz = petals(a, r, z)
            v = Vector((math.cos(a) * (q + 0.004), math.sin(a) * (q + 0.004), zz))
            t = math.radians(80)
            pts.append((v.x, -0.05 + v.y * math.cos(t) - v.z * math.sin(t), 2.43 + v.y * math.sin(t) + v.z * math.cos(t)))
        m.tube(pts, 0.006, "#d9a94e", "gold", 6, 2, bone="horn")
    # Barnacles on the shoulders and hanging weed.
    rnd = random.Random(7)
    for i in range(26):
        s = rnd.choice((-1, 1))
        x, y = s * rnd.uniform(0.08, 0.27), rnd.uniform(-0.05, 0.1)
        r = rnd.uniform(0.012, 0.03)
        m.lathe([(r * 0.4, r * 1.1), (r * 0.6, r * 1.3), (r, 0.2 * r), (r, -r)], (x, y, 2.135 - abs(x) * 0.16 - abs(y - 0.03) * 0.2), rnd.choice(("#b7ae9b", "#98a29a", "#c2a28a")), "stone", 9, flute=0.12, bone="chest")
    for i in range(9):
        s = rnd.choice((-1, 1))
        x = s * rnd.uniform(0.1, 0.27)
        y = rnd.choice((-0.09, 0.13))
        n = rnd.uniform(0.25, 0.6)
        m.tube([(x, y, 2.1), (x * 1.08, y * 1.45, 2.02), (x * 1.06, y * 1.5, 2.02 - n * 0.6), (x * 1.02, y * 1.45, 2.02 - n)], [0.012, 0.024, 0.018, 0.003], rnd.choice(("#2f5a3a", "#3f5f34", "#22443a")), "wet", 6, 3, flat=0.2, bone="chest")

    def side(s, k):
        # Long pale hands.
        w = Vector((s * 0.56, -0.02, 1.02))
        fingers = [("limb", w + Vector((0, 0, 0.09)), w + Vector((s * 0.005, -0.01, -0.03)), 0.028, 0.034)]
        for i in range(4):
            b = w + Vector((s * 0.004, -0.045 + i * 0.024, -0.05))
            k1 = b + Vector((s * 0.022, -0.012 + i * 0.006, -0.105 - (i in (1, 2)) * 0.015))
            fingers += [("limb", b, k1, 0.0125, 0.0115), ("limb", k1, k1 + Vector((-s * 0.01, -0.006, -0.1 - (i in (1, 2)) * 0.02)), 0.0115, 0.0095), ("limb", k1 + Vector((-s * 0.01, -0.006, -0.1 - (i in (1, 2)) * 0.02)), k1 + Vector((-s * 0.045, -0.01, -0.175)), 0.0095, 0.004)]
        fingers += [("limb", w + Vector((-s * 0.01, -0.04, -0.01)), w + Vector((-s * 0.035, -0.085, -0.08)), 0.014, 0.011), ("limb", w + Vector((-s * 0.035, -0.085, -0.08)), w + Vector((-s * 0.05, -0.09, -0.16)), 0.011, 0.005)]
        m.blob(fingers, "#9fa598", "skin", 0.0065, 2, 3000, 0.002, 30, bone="hand" + k)
        m.ring(0.078, 0.013, (s * 0.553, -0.012, 1.1), "#1c1e23", "cloth", 24, 6, (0, s * -12, 0), bone="fore" + k)
        legs = m.blob([("limb", (s * 0.11, 0, 1.24), (s * 0.14, -0.02, 0.7), 0.085, 0.062), ("limb", (s * 0.14, -0.02, 0.7), (s * 0.145, 0.02, 0.14), 0.062, 0.05)], "#1d2025", "cloth", 0.014, 4, 1200, 0.008, 8)
        skin(m, legs, {"handL": (0.6, -0.08, 0.7), "handR": (-0.6, -0.08, 0.7), "footL": (0.15, -0.14, 0.04), "footR": (-0.15, -0.14, 0.04)})
        m.blob([("limb", (s * 0.145, 0.05, 0.06), (s * 0.15, -0.14, 0.045), 0.06, 0.05), ("limb", (s * 0.145, 0.02, 0.15), (s * 0.145, 0.03, 0.07), 0.055, 0.06)], "#15130f", "wet", 0.012, 3, 700, bone="foot" + k)
    both(side)


BELLBOY = mirrored([
    ("hips", None, (0, 0, 0.78)), ("spine", "hips", (0, 0, 0.9)), ("chest", "spine", (0, 0, 1.03)), ("head", "chest", (0, 0, 1.2)),
    ("armL", "chest", (0.15, 0, 1.12)), ("foreL", "armL", (0.265, 0.01, 0.93)), ("handL", "foreL", (0.355, -0.02, 0.755)),
    ("legL", "hips", (0.078, 0, 0.74)), ("shinL", "legL", (0.085, -0.005, 0.42)), ("footL", "shinL", (0.088, 0.01, 0.08)),
])


@make("bellboy", bones=BELLBOY, ground=False, drown=0.22)
def bellboy(m):
    red, gold, white = "#8c1f2b", "#d9a441", "#ece4d6"
    jacket = m.blob([("limb", (0, 0, 0.8), (0, 0, 1.0), 0.112, 0.125, 0.78), ("limb", (0, 0, 1.0), (0, 0, 1.12), 0.128, 0.1, 0.78), ("limb", (-0.1, 0, 1.115), (0.1, 0, 1.115), 0.062, 0.062),
                     *[q for s in (1, -1) for q in (("limb", (s * 0.14, 0, 1.115), (s * 0.255, 0.01, 0.945), 0.058, 0.046),)]], red, "velvet", 0.0095, 4, 5000, 0.004, 9)
    tips = {"handL": (0.4, -0.04, 0.66), "handR": (-0.4, -0.04, 0.66), "footL": (0.09, -0.1, 0.03), "footR": (-0.09, -0.1, 0.03), "head": (0, 0, 1.5)}
    skin(m, jacket, tips)
    m.lathe([(0.05, 1.15), (0.062, 1.165), (0.058, 1.2), (0.05, 1.2)], tint=red, surface="velvet", seg=28, bone="chest")
    m.ring(0.058, 0.005, (0, 0, 1.2), gold, "gold", 28, 6, bone="chest")
    m.ring(0.0985, 0.007, (0, 0, 0.79), gold, "gold", 32, 6, bone="hips")
    for s in (-1, 1):
        for i in range(6):
            z = 1.12 - i * 0.05
            m.ball(0.0105, (s * (0.05 - i * 0.004), -0.094 - 0.008 * math.sin(i * 0.7), z), gold, "gold", 10, (1, 0.6, 1), bone="chest" if i < 3 else "spine")
        m.cushion((0.1, 0.085, 0.018), (s * 0.135, 0, 1.165), gold, "gold", 0.8, (0, s * 26, 0), bone="chest")
        for i in range(5):
            m.tube([(s * 0.185, -0.035 + i * 0.0175, 1.155), (s * 0.2, -0.037 + i * 0.0185, 1.12)], 0.005, gold, "gold", 5, 1, bone="arm" + ("L" if s > 0 else "R"))
    # Head: glazed porcelain, a painted smile, and a piece missing.
    def face(p, n):
        q = p - Vector((0, 0, 1.36))
        d = 0
        for s in (-1, 1):  # eye sockets and cheeks
            d -= 0.02 * math.exp(-((q.x - s * 0.053) ** 2 + (q.z - 0.012) ** 2) / 0.00075) * (p.y < 0)
            d += 0.01 * math.exp(-((q.x - s * 0.07) ** 2 + (q.z + 0.048) ** 2) / 0.0013) * (p.y < 0)
        d += 0.02 * math.exp(-(q.x ** 2 / 0.00022 + (q.z + 0.02) ** 2 / 0.0006)) * (p.y < 0)  # nose
        return p + n * d
    head = m.blob([("ball", (0, 0, 1.375), 0.142, (0.98, 0.95, 1.0)), ("ball", (0, -0.018, 1.312), 0.108, (1, 0.98, 0.95)), ("limb", (0, 0, 1.17), (0, 0, 1.25), 0.043, 0.045)], white, "ceramic", 0.0062, 5, 6500, bone="head", sculpt=face, wear=0.1)
    # Paint directly on the skin: blush, lips, lids.
    mesh = head.data
    co = np.array([v.co for v in mesh.vertices])
    front = co[:, 1] < -0.03
    paint = np.repeat(m.parts[-1]["tint"][None], len(co), 0)
    def dab(cx, cz, rx, rz, tint, power=1.0, k=2):
        w = np.exp(-(((co[:, 0] - cx) / rx) ** k + ((co[:, 2] - cz) / rz) ** k)) * front * power
        paint[:] = paint * (1 - w[:, None]) + np.array(tint) * w[:, None]
    for s in (-1, 1):
        dab(s * 0.075, 1.308, 0.03, 0.024, (0.72, 0.16, 0.14), 0.75)
        dab(s * 0.053, 1.373, 0.03, 0.024, (0.05, 0.04, 0.05), 0.85, 4)
    m.parts[-1]["paint"] = paint
    for s in (-1, 1):
        m.ball(0.0215, (s * 0.053, -0.112, 1.373), "#050506", "wet", 16, bone="head", wear=0)
        m.ball(0.0035, (s * 0.053 + 0.006, -0.1325, 1.381), "#fff6e6", "glow", 8, bone="head")
        m.tube([(s * 0.026, -0.137, 1.418), (s * 0.055, -0.13, 1.436), (s * 0.088, -0.107, 1.42)], [0.002, 0.005, 0.0015], "#1c1210", "ceramic", 6, 3, bone="head", wear=0)
    # The smile is a groove full of dark, with teeth painted inside.
    arc = [(x, -0.1215 - 0.012 * (1 - (x / 0.068) ** 2), 1.268 + 0.34 * x * x / 0.068 * 1.6) for x in (-0.068, -0.045, -0.022, 0, 0.022, 0.045, 0.068)]
    m.tube(arc, [0.002, 0.009, 0.0125, 0.0135, 0.0125, 0.009, 0.002], "#2a0508", "wet", 8, 3, bone="head", wear=0)
    for i in range(9):
        x = -0.044 + i * 0.011
        m.box((0.0092, 0.004, 0.0125), (x, -0.1475 + 0.016 * (x / 0.068) ** 2, 1.2645 + 0.34 * x * x / 0.068 * 1.6), white, "ceramic", 0.0015, seg=1, bone="head", wear=0)
    for x in (-0.03, 0.03):
        m.tube([(x, -0.119, 1.25), (x * 1.05, -0.107, 1.215)], 0.0014, "#1a0d0b", "black", 5, 1, bone="head", wear=0)
    # Cracks running from a hole in the temple.
    def on(ax, az):
        d = Vector((math.sin(ax) * math.cos(az), -math.cos(ax) * math.cos(az), math.sin(az)))
        hit, at, _, _ = head.ray_cast(Vector((0, 0, 1.36)) + d * 0.4, -d)
        return at + d * 0.0006 if hit else Vector((0, 0, 1.36)) + d * 0.14
    rnd = random.Random(3)
    c = (0.95, 0.42)
    hole = [on(c[0] + math.cos(t) * 0.17 * (1 + 0.3 * math.sin(t * 5)), c[1] + math.sin(t) * 0.15 * (1 + 0.3 * math.cos(t * 4))) for t in (i / 14 * math.tau for i in range(14))]
    import bmesh
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in hole]
    mid = bm.verts.new(sum(hole, Vector()) / 14 - (sum(hole, Vector()) / 14 - Vector((0, 0, 1.36))) * 0.02 + (sum(hole, Vector()) / 14 - Vector((0, 0, 1.36))).normalized() * 0.0075)
    back = [bm.verts.new(p) for p in hole] + [bm.verts.new(mid.co)]
    for i in range(14):
        bm.faces.new((vs[i], vs[(i + 1) % 14], mid))
        bm.faces.new((back[(i + 1) % 14], back[i], back[14]))
    m.add(bm, "#040304", "black", bone="head", wear=0, soft=True, raw=True)
    for i in range(8):
        a, x, z = i / 8 * math.tau + rnd.uniform(-0.2, 0.2), *c
        x += math.cos(a) * 0.15
        z += math.sin(a) * 0.14
        pts = [on(x, z)]
        for _ in range(rnd.randint(3, 6)):
            a += rnd.uniform(-0.7, 0.7)
            x += math.cos(a) * 0.12
            z += math.sin(a) * 0.1
            pts.append(on(x, z))
        m.tube(pts, [0.0022 * (1 - j / len(pts)) + 0.0006 for j in range(len(pts))], "#0c0807", "black", 4, 1, bone="head", wear=0)
    # Pillbox hat.
    hat = dict(rot=(-7, -9, 0), bone="head")
    m.cyl(0.1, 0.07, (0.012, 0.0, 1.488), red, "velvet", 36, 0.008, r2=0.094, **hat)
    m.ring(0.1005, 0.006, (0.012, 0.0, 1.494), gold, "gold", 40, 6, **hat)
    m.ring(0.096, 0.005, (0.012, 0.0, 1.556), gold, "gold", 40, 6, **hat)
    m.ball(0.012, (0.024, 0.008, 1.562), gold, "gold", 12, bone="head")
    m.tube([(-0.1, -0.03, 1.49), (-0.142, -0.045, 1.38), (-0.1, -0.075, 1.24), (0, -0.095, 1.198), (0.1, -0.075, 1.24), (0.142, -0.045, 1.38), (0.112, -0.03, 1.49)], 0.0035, "#1b1310", "leather", 6, 4, bone="head")

    def side(s, k):
        m.ball(0.044, (s * 0.265, 0.01, 0.93), white, "ceramic", 16, bone="fore" + k)
        m.lathe([(0.034, 0), (0.043, 0.02), (0.045, 0.11), (0.05, 0.17), (0.036, 0.172)], (s * 0.345, -0.017, 0.775), red, "velvet", 20, (0, s * -27, 0), bone="fore" + k)
        m.ring(0.0445, 0.006, (s * 0.339, -0.016, 0.79), gold, "gold", 24, 6, (0, s * -27, 0), bone="fore" + k)
        w = Vector((s * 0.355, -0.02, 0.755))
        g = [("limb", w, w + Vector((s * 0.012, -0.006, -0.045)), 0.026, 0.03)]
        for i in range(4):
            b = w + Vector((s * 0.016, -0.034 + i * 0.019, -0.062))
            g += [("limb", b, b + Vector((s * 0.012, -0.012, -0.05)), 0.0095, 0.0075)]
        g += [("limb", w + Vector((0, -0.03, -0.03)), w + Vector((-s * 0.006, -0.055, -0.07)), 0.0105, 0.008)]
        m.blob(g, white, "ceramic", 0.0058, 2, 1300, bone="hand" + k)
        m.lathe([(0.05, 0), (0.055, 0.02), (0.072, 0.31), (0.066, 0.33)], (s * 0.082, 0, 0.43), "#201a1c", "cloth", 24, bone="leg" + k)
        m.ball(0.052, (s * 0.085, -0.005, 0.42), white, "ceramic", 16, bone="shin" + k)
        m.lathe([(0.05, 0), (0.046, 0.04), (0.047, 0.26), (0.054, 0.31), (0.046, 0.325)], (s * 0.087, 0.002, 0.085), "#201a1c", "cloth", 24, bone="shin" + k)
        for b, z0, z1, r in (("leg", 0.45, 0.74, 0.064), ("shin", 0.1, 0.39, 0.049)):
            m.tube([(s * (0.083 + r), 0, z0), (s * (0.083 + r + (0.012 if b == "leg" else 0.004)), 0, z1)], 0.005, gold, "gold", 5, 1, bone=b + k)
        m.blob([("limb", (s * 0.088, 0.025, 0.045), (s * 0.095, -0.085, 0.034), 0.044, 0.037), ("limb", (s * 0.088, 0.01, 0.1), (s * 0.088, 0.015, 0.05), 0.04, 0.043)], "#0c0a0b", "wet", 0.0095, 3, 700, bone="foot" + k)
    both(side)
    m.ball(0.1, (0, 0, 0.775), "#201a1c", "cloth", 20, (1.12, 0.82, 0.75), bone="hips")
    # The service bell he never lets go of.
    b = Vector((0.385, -0.05, 0.665))
    m.cyl(0.05, 0.01, b + Vector((0, 0, -0.012)), DARK, "varnish", 24, 0.003, bone="handL")
    m.lathe([(0.044, 0), (0.045, 0.006), (0.036, 0.028), (0.01, 0.042), (0, 0.042)], b, gold, "gold", 24, bone="handL")
    m.ball(0.007, b + Vector((0, 0, 0.049)), gold, "gold", 8, bone="handL")


SPINE = 13
EEL = [("jaw", "b0", (0, 0.02, -0.03))]
EEL = [("b0", None, (0, 0, 0)), ("jaw", "b0", (0, -0.02, -0.03))] + [(f"b{i}", f"b{i-1}", (0, 0.3 * i, 0)) for i in range(1, SPINE + 1)]


@make("eel", bones=EEL, ground=False, drown=0)
def eel(m):
    n = 60
    def girth(t):
        return 0.155 * min(1, 0.72 + t * 3) * (1 - max(0, t - 0.25) / 0.75) ** 0.75 + 0.006
    pts = [(0, 0.05 + 3.85 * i / n, 0) for i in range(n + 1)]
    body = m.tube(pts, [girth(i / n) for i in range(n + 1)], "#2c3a2c", "wet", 18, 1, wear=0)
    names = [b[0] for b in EEL]
    def ride(part):
        me = part["o"].data
        w = np.zeros((len(me.vertices), len(names)))
        for v in me.vertices:
            t = max(0, min(SPINE - 1e-3, v.co.y / 0.3 - 0.0))
            i = int(t)
            w[v.index, names.index(f"b{i}")] += 1 - (t - i)
            w[v.index, names.index(f"b{i+1}")] += t - i
        part["weights"] = w
    me = body.data
    co = np.array([v.co for v in me.vertices])
    # Mottled back, pale belly.
    base = np.repeat(m.parts[-1]["tint"][None], len(co), 0)
    spots = np.array([noise.noise(Vector((c[0] * 9, c[1] * 5, c[2] * 9))) for c in co])
    base = base * (1 + np.clip(spots * 2.2, -0.7, 1.4))[:, None]
    belly = np.clip(-co[:, 2] / 0.12, 0, 1)[:, None]
    m.parts[-1]["paint"] = base * (1 - belly * 0.8) + np.array((0.32, 0.3, 0.2)) * belly * 0.8
    ride(m.parts[-1])
    # Fins: long ribbons above and below.
    import bmesh
    for s, a, tall in ((1, 0.16, 0.17), (-1, 0.42, 0.11)):
        bm = bmesh.new()
        rows = []
        for i in range(int(n * a), n + 1):
            t = i / n
            y, g = 0.05 + 3.85 * t, girth(t) * 0.9
            h = tall * math.sin(min(1, (t - a) * 5) * math.pi / 2) * (1 - 0.35 * t) * (1 + 0.14 * math.sin(i * 1.7))
            rows.append([bm.verts.new((0.008, y, s * g)), bm.verts.new((0, y + 0.05, s * (g + h))), bm.verts.new((-0.008, y, s * g))])
        for p, q in zip(rows, rows[1:]):
            bm.faces.new((p[0], q[0], q[1], p[1]))
            bm.faces.new((p[1], q[1], q[2], p[2]))
        m.add(bm, "#49684f", "wet", soft=True, wear=0)
        ride(m.parts[-1])
    # Lights along the flanks.
    for i in range(16):
        t = 0.1 + i * 0.053
        g = girth(t)
        for s in (-1, 1):
            m.ball(0.014 * (1 - t * 0.6), (s * g * 0.97, 0.05 + 3.85 * t, 0.02), "#58ffe0", "glow", 8, (0.5, 1.7, 1))
            ride(m.parts[-1])
    # Head.
    m.blob([("limb", (0, 0.14, 0.01), (0, -0.12, 0.03), 0.135, 0.12), ("limb", (0, -0.12, 0.035), (0, -0.37, 0.02), 0.115, 0.055), ("ball", (0.07, -0.15, 0.09), 0.045), ("ball", (-0.07, -0.15, 0.09), 0.045)],
           "#33432f", "wet", 0.012, 4, 2600, 0.01, 9, bone="b0")
    m.blob([("limb", (0, 0.08, -0.08), (0, -0.14, -0.085), 0.095, 0.085, 1), ("limb", (0, -0.14, -0.085), (0, -0.35, -0.06), 0.08, 0.04)], "#4a4f38", "wet", 0.012, 4, 1600, 0.008, 9, bone="jaw")
    m.blob([("limb", (0, -0.02, -0.035), (0, -0.3, -0.02), 0.06, 0.03)], "#4a0f18", "wet", 0.012, 2, 500, bone="jaw", wear=0)
    for s in (-1, 1):
        m.ball(0.03, (s * 0.098, -0.165, 0.098), "#d8fff2", "glow", 14, bone="b0")
        m.ball(0.011, (s * 0.124, -0.175, 0.1), "#020403", "wet", 8, bone="b0", wear=0)
        for i in range(8):
            t = i / 7
            x, y = s * (0.088 - 0.05 * t), -0.12 - 0.24 * t
            l = 0.05 + 0.03 * math.sin(i * 2.1) + (0.03 if i in (5, 6) else 0)
            m.lathe([(0.008, 0), (0.005, -l * 0.5), (0, -l)], (x, y, -0.012), "#d8d2b0", "ceramic", 7, (12, 0, 0), bone="b0", wear=0)
            m.lathe([(0.008, 0), (0.005, l * 0.45), (0, l * 0.85)], (x * 0.9, y - 0.012, -0.055), "#d8d2b0", "ceramic", 7, (-12, 0, 0), bone="jaw", wear=0)
        m.tube([(s * 0.03, -0.38, 0.03), (s * 0.06, -0.47, 0.07), (s * 0.05, -0.54, 0.05)], [0.012, 0.007, 0.004], "#49684f", "wet", 6, bone="b0")
        m.ball(0.013, (s * 0.05, -0.548, 0.048), "#58ffe0", "glow", 8, bone="b0")


@make("jelly", ground=False, drown=0)
def jelly(m):
    m.lathe([(0, 0.2), (0.09, 0.19), (0.18, 0.14), (0.235, 0.06), (0.25, -0.02), (0.23, -0.045), (0.2, -0.02), (0.14, 0.05), (0, 0.09)], tint="#79d8ff", surface="dim", seg=40, angle=180,
            petals=lambda a, r, z: (r * (1 + 0.05 * math.cos(a * 8) * (r / 0.25)), z + 0.012 * math.cos(a * 8) * (r > 0.2)))
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        m.ring(0.045, 0.014, (math.cos(a) * 0.075, math.sin(a) * 0.075, 0.085), "#ff9fd8", "dim", 16, 6)
    rnd = random.Random(4)
    for i in range(5):
        a = i / 5 * math.tau
        x, y = math.cos(a) * 0.05, math.sin(a) * 0.05
        m.tube([(x, y, 0.06), (x * 1.5, y * 1.5, -0.12), (x * 1.1, y * 1.3, -0.3), (x * 1.7, y * 1.6, -0.5), (x, y, -0.68)], [0.02, 0.034, 0.028, 0.02, 0.003], "#ffc6e6", "dim", 6, 4, flat=0.35)
    for i in range(18):
        a = i / 18 * math.tau
        x, y, l = math.cos(a) * 0.23, math.sin(a) * 0.23, rnd.uniform(0.45, 1.0)
        m.tube([(x, y, -0.03), (x * 1.06, y * 1.06, -l * 0.35), (x * 0.92, y * 0.95, -l * 0.7), (x * 1.02, y, -l)], [0.005, 0.0035, 0.003, 0.001], "#a8ecff", "dim", 4, 4)


# --- First person -------------------------------------------------------------
@make("fist", ground=False, drown=0.1)
def fist(m):
    """Right forearm; the hand closes round a bar along Y through the origin."""
    m.blob([("limb", (0.02, 0.1, -0.02), (0.1, 0.42, -0.12), 0.06, 0.085), ("limb", (0.1, 0.42, -0.12), (0.17, 0.75, -0.24), 0.085, 0.1)], "#d8d2c4", "suit", 0.012, 4, 2600, 0.012, 8, sculpt=lambda p, n: p + n * math.sin(p.y * 62) * 0.005)
    m.ring(0.062, 0.013, (0.024, 0.115, -0.024), BRASS, seg=26, rot=(76, 0, -14))
    g = [("limb", (0.016, 0.085, -0.01), (0.012, 0.0, 0.016), 0.046, 0.042), ("limb", (0.012, 0.03, 0.02), (0.01, -0.045, 0.014), 0.034, 0.028)]
    for i in range(4):
        y = 0.045 - i * 0.03
        r = 0.0155 - (i == 3) * 0.002
        g += [("limb", (-0.004, y, 0.036), (-0.036, y - 0.003, 0.014), r, r), ("limb", (-0.036, y - 0.003, 0.014), (-0.026, y - 0.004, -0.024), r, r * 0.95), ("limb", (-0.026, y - 0.004, -0.024), (0.006, y - 0.004, -0.024), r * 0.95, r * 0.85)]
    g += [("limb", (0.034, -0.01, 0.012), (0.026, -0.062, 0.012), 0.019, 0.016), ("limb", (0.026, -0.062, 0.012), (-0.008, -0.078, 0.008), 0.016, 0.013)]
    m.blob(g, "#5a3c28", "leather", 0.0062, 2, 3000, 0.0015, 40)


@make("palm", ground=False, drown=0.1)
def palm(m):
    """Left forearm, open hand; loot rests just above the origin."""
    m.blob([("limb", (-0.02, 0.13, -0.05), (-0.1, 0.42, -0.14), 0.058, 0.085), ("limb", (-0.1, 0.42, -0.14), (-0.17, 0.75, -0.24), 0.085, 0.1)], "#d8d2c4", "suit", 0.012, 4, 2600, 0.012, 8, sculpt=lambda p, n: p + n * math.sin(p.y * 62) * 0.005)
    m.ring(0.06, 0.013, (-0.022, 0.13, -0.052), BRASS, seg=26, rot=(76, 0, 14))
    g = [("limb", (-0.015, 0.11, -0.05), (0, 0.02, -0.035), 0.044, 0.045), ("limb", (-0.03, 0.03, -0.032), (0.03, 0.03, -0.034), 0.026, 0.026)]
    for i in range(4):
        x = -0.042 + i * 0.027
        l = 0.05 + 0.012 * (i in (1, 2))
        g += [("limb", (x, -0.002, -0.03), (x * 1.12, -l, -0.026), 0.0155, 0.0145), ("limb", (x * 1.12, -l, -0.026), (x * 1.15, -l - 0.034, -0.002), 0.0145, 0.012)]
    g += [("limb", (0.04, 0.05, -0.03), (0.07, 0.015, -0.012), 0.019, 0.016), ("limb", (0.07, 0.015, -0.012), (0.072, -0.02, 0.012), 0.016, 0.013)]
    m.blob(g, "#5a3c28", "leather", 0.0062, 2, 3000, 0.0015, 40)
