"""The two great ones. Fronts face -y."""
from kit import *  # noqa: F403
from actors import skin
from fauna import paint, blend, noise, np, Vector
from things import blade
from deep import grain
from beyond import ICE, DEEPICE, SNOW, frost, shard

LUXSEA, ABYSS, PEARL = "#8ff0de", "#1d3a42", "#d6d8cf"


# --- The one that passes from a sea to the other -----------------------------------------------------------
LINKS, STEP, AXIS = 13, 1.9, 1.25
LEVIATHAN = [("head", None, (0, 0, AXIS)), ("jaw", "head", (0, -0.2, 0.85)), ("lens", "head", (0, -1.75, 2.25))]
for _i in range(LINKS):
    LEVIATHAN.append((f"s{_i}", f"s{_i - 1}" if _i else "head", (0, 0.9 + _i * STEP, AXIS)))
for _n, _p, _y, _x in (("a", "s1", 3.3, 1.35), ("b", "s6", 12.8, 1.1)):
    for _s, _k in ((1, "L"), (-1, "R")):
        LEVIATHAN += [(f"v{_n}{_k}", _p, (_s * _x, _y, AXIS - 0.35)), (f"w{_n}{_k}", f"v{_n}{_k}", (_s * (_x + 1.7), _y + 0.9, AXIS - 0.5))]


def girth(y):
    """Radius of the body at y metres behind the head."""
    y = np.asarray(y, float)
    neck = 1.28 + 0.24 * np.exp(-((y - 6) / 4.2) ** 2)
    return neck * np.clip((27.6 - y) / 19, 0, 1) ** 0.72 + 0.05


def veil(m, root, tip, back, k, rays, tint, near, far):
    """A fin like a wet sail: a sheet between rays. Weighted by hand on two bones."""
    import bmesh
    bm = bmesh.new()
    A, B, C = Vector(root), Vector(tip), Vector(back)
    n, h = 14, 9
    rows = []
    for i in range(n):
        u = i / (n - 1)
        edge = A.lerp(B, u) + Vector((0, -0.35 * sin(u * pi), 0.1 * sin(u * pi)))
        end = A.lerp(C, 0.55 + 0.45 * u) + (B - A) * u * 0.62
        row = []
        for j in range(h):
            v = j / (h - 1)
            p = edge.lerp(end, v * (1 - 0.09 * (1 - abs(sin(u * rays * pi)))))
            p.z += 0.07 * sin(u * rays * pi * 2) * v
            row.append(bm.verts.new(p))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(h - 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.03)
    o = m.add(bm, tint, "wet", soft=True)
    skin(m, o, {far: B, near: A.lerp(B, 0.5)})
    paint(m, lambda c: blend("#2c5a62", "#b8e6dc", np.array([(Vector(p) - A).length for p in c]) / (B - A).length * 0.95) * grain(c, 1.8, 0.8, 0.4))
    m.tube([A, A.lerp(B, 0.5) + Vector((0, -0.35, 0.1)), B], [0.15, 0.09, 0.02], ABYSS, "wet", 10, 5, bone=near)
    m.parts.pop()
    mid = A.lerp(B, 0.5) + Vector((0, -0.35, 0.1))
    m.tube([A, A.lerp(mid, 0.5) + Vector((0, -0.1, 0.04)), mid], [0.16, 0.13, 0.095], ABYSS, "wet", 10, 3, bone=near)
    m.tube([mid, mid.lerp(B, 0.5) + Vector((0, -0.08, 0.02)), B], [0.095, 0.06, 0.015], ABYSS, "wet", 10, 3, bone=far)


@make("leviathan", bones=LEVIATHAN, ground=False)
def leviathan(m):
    """Thirty metres of patience, with a lighthouse on its brow."""
    import bmesh
    coarse(1.5)
    n, SEG = 92, 44
    bm = bmesh.new()
    rows = []
    for i in range(n):
        y = -0.6 + 28.0 * (i / (n - 1)) ** 1.02
        q = float(girth(y))
        ring = []
        for j in range(SEG):
            a = j / SEG * tau
            low = max(0, -cos(a))
            pleat = 1 + 0.035 * low ** 0.6 * cos(a * 22) * max(0, 1 - y / 15) if low > 0.1 else 1
            crest = 0.1 * max(0, cos(a)) ** 12
            ring.append(bm.verts.new((sin(a) * q * 1.04 * pleat, y, AXIS + cos(a) * q * 0.94 * pleat + crest * q)))
        rows.append(ring)
    for a, b in zip(rows, rows[1:]):
        for j in range(SEG):
            k = (j + 1) % SEG
            bm.faces.new((a[j], b[j], b[k], a[k]))
    bm.faces.new(rows[-1])
    bm.faces.new(rows[0][::-1])
    o = m.add(bm, ABYSS, "wet", soft=True)
    skin(m, o, {f"s{LINKS - 1}": (0, 27.6, AXIS), "head": (0, -1, AXIS)})

    def hide(c):
        q = girth(c[:, 1])
        up = (c[:, 2] - AXIS) / q
        col = blend("#c9d3c8", ABYSS, (up + 0.62) / 0.62)
        old = np.array([noise.noise(Vector((p[0] * 0.7, p[1] * 0.5, p[2] * 0.7))) + 0.5 * noise.noise(Vector(p) * 2.3) for p in c])
        col = np.where((old > 0.3)[:, None], blend("#6f9a96", "#3f6a6a", up), col)
        groove = np.where((up < -0.25) & (c[:, 1] < 13), 0.82 + 0.18 * np.cos(np.arctan2(c[:, 0], c[:, 2] - AXIS) * 22), 1)
        return col * grain(c, 1.3, 0.72, 0.5) * groove[:, None]
    paint(m, hide)
    # The skull: long, low, arched over what it filters.
    m.blob([("ball", (0, -0.5, 1.45), 1.35, (1.0, 1.1, 0.86)), ("ball", (0, -1.7, 1.62), 1.05, (1.06, 1.35, 0.68)), ("limb", (0, -1.8, 1.5), (0, -4.0, 1.12), 0.86, 0.36, 0.7), ("ball", (0, -1.5, 2.05), 0.7, (0.95, 1.1, 0.7))], ABYSS, "wet", 0.1, 5, 3600, bone="head")
    paint(m, lambda c: blend("#5f8a88", ABYSS, (c[:, 2] - 0.7) / 0.9) * grain(c, 1.6, 0.7, 0.5))
    m.blob([("limb", (0, -0.2, 0.72), (0, -3.7, 0.5), 1.0, 0.42, 0.62), ("ball", (0, -1.4, 0.48), 1.12, (1.08, 1.5, 0.56)), ("ball", (0, 0.2, 0.7), 1.05, (1.05, 0.9, 0.8))], "#c9d3c8", "wet", 0.1, 5, 3000, bone="jaw",
           sculpt=lambda p, k: p + k * 0.045 * cos(p.x * 21) * min(1, max(0, (p.y + 3.6) / 1.2)) * (1 if p.z < 0.55 and p.y < 0.4 else 0))
    paint(m, lambda c: blend("#dfe5da", "#54807f", (c[:, 2] - 0.1) / 0.75) * grain(c, 1.6, 0.75, 0.45) * (0.86 + 0.14 * np.cos(c[:, 0] * 21))[:, None])
    # What it filters with: not horn. Cables.
    for s in (-1, 1):
        for i in range(17):
            t = i / 16
            x, y = s * (0.92 - 0.6 * t ** 1.5), -0.85 - 3.0 * t
            z = 1.26 - 0.12 * t
            l = 0.62 - 0.3 * t
            m.tube([(x, y, z + 0.1), (x * 1.01, y - 0.02, z - l * 0.5), (x * 0.94, y + 0.05 * sin(i * 2.1), z - l)], [0.05, 0.04, 0.008], ("#2a2c2c", "#8a4a2a", "#3a4a48", "#b07a3a")[(i * 7) % 4], ("rubber", "brass")[i % 3 == 0], 6, 3, bone="head")
        m.tube([(s * 1.02, -0.7, 1.2), (s * 0.86, -2.1, 1.14), (s * 0.46, -3.5, 1.02), (s * 0.02, -4.2, 1.0)], [0.13, 0.12, 0.1, 0.09], "#38575a", "wet", 9, 5, bone="head")
        m.tube([(s * 1.06, -0.6, 0.86), (s * 0.98, -2.0, 0.76), (s * 0.55, -3.4, 0.7), (s * 0.02, -3.98, 0.68)], [0.12, 0.12, 0.1, 0.09], "#4a6c6c", "wet", 9, 5, bone="jaw")
        # The small eyes, far back; they look tired.
        m.ball(0.17, (s * 1.12, -0.95, 1.5), "#0c1416", "varnish", 18, bone="head")
        m.ball(0.075, (s * 1.24, -1.0, 1.52), "#e9cf8a", "glow", 12, (0.5, 1, 1), bone="head")
        m.ring(0.18, 0.05, (s * 1.12, -0.95, 1.5), "#38575a", "wet", 22, 8, (0, 90, s * -8), bone="head")
        m.tube([(s * 0.96, -1.35, 1.78), (s * 1.16, -1.0, 1.82), (s * 1.14, -0.6, 1.66)], [0.05, 0.1, 0.04], "#2c4c50", "wet", 8, 4, bone="head")
        # Feelers.
        m.tube([(s * 0.34, -3.7, 0.66), (s * 0.7, -4.5, 0.5), (s * 0.8, -5.2, 0.1), (s * 0.55, -5.6, -0.3)], [0.08, 0.055, 0.035, 0.01], "#38575a", "wet", 8, 5, bone="jaw")
        m.ball(0.075, (s * 0.55, -5.62, -0.32), LUXSEA, "glow", 10, bone="jaw")
    # The brow: a first-order lens, in the brass it was delivered in.
    x, y, z = 0, -1.75, 2.42
    m.lathe([(0.86, -0.1), (0.78, 0.02), (0.68, 0.16), (0.62, 0.17), (0.62, 0.0), (0.8, -0.16)], (x, y, z), "#8c6a3a", "brass", 44, (-14, 0, 0), bone="lens")
    m.lathe([(0, 0.52), (0.18, 0.5), (0.2, 0.44), (0.32, 0.41), (0.34, 0.34), (0.45, 0.3), (0.47, 0.22), (0.57, 0.17), (0.6, 0.02), (0, 0.0)], (x, y, z), "#8fd8cc", "ice", 44, (-14, 0, 0), bone="lens")
    paint(m, lambda c: blend("#3f9a98", "#e2fff4", (c[:, 2] - 2.4) / 0.5))
    m.ball(0.2, (x, y - 0.02, z + 0.36), "#eafff6", "glow", 20, (1, 1, 0.9), bone="lens")
    for i in range(10):
        a = i / 10 * tau
        m.ball(0.045, (x + cos(a) * 0.79, y + sin(a) * 0.77, z - 0.01 - sin(a) * -0.19 * -1), "#c79a56", "brass", 7, bone="lens")
    for s in (-1, 1):
        m.tube([(s * 0.8, -1.6, 2.36), (s * 1.0, -1.0, 2.2), (s * 0.9, -0.2, 2.28), (s * 0.5, 0.5, 2.5)], [0.05, 0.06, 0.055, 0.02], "#3a3230", "rubber", 8, 5, bone="head")
    # Mother of pearl over the spine, plate over plate.
    r = rnd(23)
    for i in range(34):
        y = 0.2 + i * 0.74
        q = float(girth(y))
        b = "head" if y < 0.6 else f"s{min(LINKS - 1, max(0, int((y - 0.9) / STEP)))}"
        w = 0.42 * q / 1.4
        for j in (-1, 0, 1):
            if j and i % 2:
                continue
            a = j * 0.52
            cx, cz = sin(a) * q * 1.04, AXIS + cos(a) * q * 0.96 + (0.1 * q if j == 0 else 0)
            m.lathe([(0, 0.13 * w * 2), (w * 0.5, 0.12 * w * 2), (w * 0.92, 0.03), (w, -0.04), (w * 0.7, -0.06)], (cx, y, cz), PEARL, "ice", 9, (13, math.degrees(a), r.uniform(-8, 8)), scale=(0.9, 1.35, 1), bone=b)
            paint(m, lambda c, i=i: blend(("#8f7ab0", "#4f9a8c", "#c0a878", "#6a86b8")[i % 4], ("#cfe6da", "#e2cfe0", "#b8d8d0", "#e6dcc4")[i % 4], 0.45 + 0.9 * np.array([noise.noise(Vector(p) * 3.1) for p in c])) * grain(c, 4, 0.75, 0.5))
        if i % 3 == 0 and 2 < y < 22:
            h = (0.95 - abs(y - 7) * 0.035) * 0.8
            blade(m, [(y - 0.3, AXIS + q * 1.0), (y + 0.35, AXIS + q * 1.0 + h), (y + 0.62, AXIS + q * 1.0 + h * 0.86), (y + 0.42, AXIS + q * 0.98)], 0.07, tint="#4f7f80", surface="wet", bone=b)
    for i in range(24):
        y = 1.5 + i * 0.95
        q = float(girth(y))
        b = f"s{min(LINKS - 1, max(0, int((y - 0.9) / STEP)))}"
        for s in (-1, 1):
            m.ball(0.075 - 0.0015 * i, (s * q * 1.03, y, AXIS + 0.1 * q), LUXSEA, "glow", 9, (0.45, 1, 1), bone=b)
    # Others came before. Their irons are still in it.
    for (y, a, l) in ((4.6, 0.62, 1.7), (8.3, -0.75, 1.3), (11.9, 0.45, 1.5)):
        q = float(girth(y))
        b = f"s{int((y - 0.9) / STEP)}"
        p = Vector((sin(a) * q * 0.95, y, AXIS + cos(a) * q * 0.9))
        d = Vector((sin(a), 0.5, cos(a))).normalized()
        m.tube([p, p + d * l], [0.045, 0.045], "#6b4a34", "iron", 8, 1, bone=b)
        m.ring(0.09, 0.02, p + d * l, "#6b4a34", "iron", 14, 5, (90, 0, 0), bone=b)
        m.tube([p + d * l, p + d * l * 0.7 + Vector((0.3 * (1 if a > 0 else -1), 0.7, -0.3)), Vector((sin(a) * q * 1.1, y + 2.0, AXIS + 0.5))], [0.03, 0.03, 0.02], ROPE, "cloth", 6, 6, bone=b)
    for i in range(60):
        y, a = r.uniform(0.3, 17), r.uniform(-2.4, 2.4)
        q = float(girth(y))
        b = "head" if y < 0.7 else f"s{min(LINKS - 1, max(0, int((y - 0.9) / STEP)))}"
        k = r.uniform(0.05, 0.13)
        m.lathe([(k, 0), (k * 0.85, k * 0.7), (k * 0.45, k), (k * 0.3, k * 0.7), (0, k * 0.3)], (sin(a) * q * 1.03, y, AXIS + cos(a) * q * 0.93), "#d9d2c2", "shell", 7, (0, math.degrees(a), 0), bone=b)
    # Veils.
    for s, k in ((1, "L"), (-1, "R")):
        veil(m, (s * 1.15, 3.1, AXIS - 0.35), (s * 4.7, 5.6, AXIS - 0.8), (s * 1.5, 7.0, AXIS - 0.6), k, 5, "#5f9a96", "va" + k, "wa" + k)
        veil(m, (s * 0.95, 12.6, AXIS - 0.3), (s * 3.4, 14.8, AXIS - 0.6), (s * 1.1, 15.6, AXIS - 0.45), k, 4, "#5f9a96", "vb" + k, "wb" + k)
        blade_ = [(0.0, 0.0), (2.6, 1.9), (2.1, 2.2), (0.9, 1.7), (0.0, 1.5)]
        import bmesh as _b
        bm = _b.new()
        top = [bm.verts.new((s * px, 25.6 + py, AXIS + 0.05 * px)) for px, py in blade_]
        bm.faces.new(top if s > 0 else top[::-1])
        _b.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
        _b.ops.solidify(bm, geom=bm.faces[:], thickness=0.06)
        m.add(bm, "#5f9a96", "wet", soft=True, bone=f"s{LINKS - 1}")
        paint(m, lambda c: blend("#2c5a62", "#b8e6dc", np.abs(c[:, 0]) / 2.6) * grain(c, 1.8, 0.8, 0.4))


# --- The one that walks towards what is warm ------------------------------------------------------------------
COLOSSE = [("hips", None, (0, 0, 3.05)), ("spine", "hips", (0, 0, 3.6)), ("chest", "spine", (0, 0, 4.35)), ("head", "chest", (0, -0.95, 6.3)), ("jaw", "head", (0, -1.2, 6.25)), ("heart", "chest", (0, -0.72, 5.25)), ("fan", "chest", (0, 1.42, 5.35))]
for _s, _k in ((1, "L"), (-1, "R")):
    COLOSSE += [("door" + _k, "chest", (_s * 1.12, -1.0, 5.2)), ("arm" + _k, "chest", (_s * 1.95, -0.05, 6.05)), ("fore" + _k, "arm" + _k, (_s * 2.25, 0.05, 4.05)), ("hand" + _k, "fore" + _k, (_s * 2.3, -0.1, 1.95)),
                ("leg" + _k, "hips", (_s * 0.82, 0, 2.9)), ("shin" + _k, "leg" + _k, (_s * 0.9, -0.12, 1.62)), ("foot" + _k, "shin" + _k, (_s * 0.92, 0.05, 0.42))]


def chunk(m, at, size, rot=(0, 0, 0), bone=None, seed=1, n=20, box=0.55, deep="#2f6488", pale="#a9d3e6", snow=True, cut=0.022):
    """A block broken off a glacier: a hull with its edges worn, white on what looks up."""
    import bmesh
    r = rnd(seed)
    bm = bmesh.new()
    for i in range(n):
        t = 1 - 2 * (i + 0.5) / n
        a = i * 2.39996 + r.uniform(-0.25, 0.25)
        q = math.sqrt(max(0, 1 - t * t))
        v = Vector((cos(a) * q, sin(a) * q, t))
        big = max(abs(v.x), abs(v.y), abs(v.z))
        v = v * (1 - box) + v / big * box
        v *= r.uniform(0.9, 1.06)
        bm.verts.new((v.x * size[0] / 2, v.y * size[1] / 2, v.z * size[2] / 2))
    res = bmesh.ops.convex_hull(bm, input=bm.verts[:])
    bmesh.ops.delete(bm, geom=[g for g in res["geom_interior"] if isinstance(g, bmesh.types.BMVert)], context="VERTS")
    bmesh.ops.dissolve_limit(bm, angle_limit=0.42, verts=bm.verts[:], edges=bm.edges[:])
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=cut * min(size), segments=1, affect="EDGES", clamp_overlap=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    M = lib.Matrix.Translation(Vector(at)) @ (lib.Matrix.Rotation(math.radians(rot[2]), 4, "Z") @ lib.Matrix.Rotation(math.radians(rot[1]), 4, "Y") @ lib.Matrix.Rotation(math.radians(rot[0]), 4, "X"))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts[:])
    bm.normal_update()
    o = m.add(bm, pale, "ice", angle=11, bone=bone)
    nz = np.array([v.normal.z for v in o.data.vertices])
    zz = np.array([v.co.z for v in o.data.vertices])

    def dye(c):
        up = np.clip((zz - at[2]) / max(size) + 0.5, 0, 1)
        col = blend(deep, pale, up * 0.62 + 0.3 * nz + 0.1) * grain(c, 1.1, 0.72, 0.6)
        return np.where((nz > 0.8)[:, None] & snow, srgb("#eaf2f7"), col)
    paint(m, dye)


@make("colosse", bones=COLOSSE, ground=False)
def colosse(m):
    """It kept the cold in. Then the cold kept it."""
    coarse(1.3)
    at = {n: Vector(p) for n, _, p in COLOSSE}
    r = rnd(41)
    # What it was: a frame, a drum, pipes.
    m.box((1.5, 1.0, 0.6), (0, 0, 2.7), "#4a565d", "iron", 0.1, bone="hips")
    m.tube([(0, 0.05, 3.2), (0, 0.08, 4.4)], 0.42, "#23292c", "rubber", 20, 4, bone="spine")
    for i in range(4):
        m.ring(0.46, 0.05, (0, 0.06, 3.35 + i * 0.27), "#5d666b", "steel", 28, 7, bone="spine")
    m.lathe([(0, 0), (0.95, 0.02), (1.22, 0.25), (1.25, 1.5), (1.05, 1.85), (0, 1.95)], (0, 0.18, 4.3), "#dfe3df", "paint", 38, scale=(1.12, 0.95, 1), bone="chest")
    paint(m, lambda c: blend("#7d8a8c", "#e4ebea", (c[:, 2] - 4.2) / 1.9) * grain(c, 1.5, 0.75, 0.5))
    for z in (4.6, 5.9):
        m.ring(1.27, 0.06, (0, 0.18, z), ORANGE, "paint", 44, 7, bone="chest")
    # The chamber in its front: the core turns there.
    m.lathe([(1.0, 0.0), (1.02, 0.16), (0.84, 0.2), (0.8, 0.06), (0.74, -0.35), (0, -0.4)], (0, -0.95, 5.25), "#38444a", "iron", 40, (90, 0, 0), bone="chest")
    for i in range(12):
        a = i / 12 * tau
        m.ball(0.05, (cos(a) * 0.93, -1.14, 5.25 + sin(a) * 0.93), BRASS, "brass", 8, bone="chest")
    shard(m, (0, -0.95, 5.25), 0.52, 0.26, "#dff6ff", seg=6, surface="glow", bone="heart")
    m.lathe([(0, 0.0), (0.18, -0.2), (0.26, -0.004)], (0, -0.95, 5.25), "#bfeaff", "glow", 6, angle=10, scale=(1, 1, 1), bone="heart")
    for i in range(3):
        m.ring(0.46 + 0.05 * i, 0.028, (0, -0.95, 5.28), STEEL if i % 2 else BRASS, "steel" if i % 2 else "brass", 40, 6, (58 + i * 38, i * 55, 0), bone="heart")
    for i in range(6):
        a = i / 6 * tau
        m.tube([(cos(a) * 0.72, -0.8, 5.25 + sin(a) * 0.72), (cos(a) * 0.5, -0.72, 5.25 + sin(a) * 0.5)], [0.05, 0.03], "#8fdcf4", "dim", 7, 1, bone="chest")
    # The two leaves of ice that shut it.
    for s, k in ((1, "L"), (-1, "R")):
        chunk(m, (s * 0.58, -1.3, 5.62), (1.12, 0.5, 1.05), (8, s * 14, s * 10), "door" + k, 50 + s, 20, 0.6, snow=False)
        chunk(m, (s * 0.6, -1.28, 4.78), (1.1, 0.46, 0.95), (-10, s * -12, s * 12), "door" + k, 60 + s, 18, 0.6, snow=False)
        chunk(m, (s * 0.22, -1.42, 5.2), (0.5, 0.36, 1.25), (0, s * 7, 0), "door" + k, 70 + s, 14, 0.45, snow=False)
    # The mantle.
    chunk(m, (0, 0.55, 6.25), (2.9, 1.9, 1.15), (-8, 0, 0), "chest", 3, 26, 0.6)
    chunk(m, (0.55, 1.15, 5.2), (1.6, 1.0, 1.9), (6, 10, 8), "chest", 4, 22, 0.55)
    chunk(m, (-0.7, 1.12, 5.0), (1.5, 1.05, 2.0), (4, -12, -10), "chest", 5, 22, 0.55)
    for s, k in ((1, "L"), (-1, "R")):
        chunk(m, (s * 1.32, 0.1, 5.0), (0.85, 1.7, 1.6), (0, s * 9, 0), "chest", 7 + s, 20, 0.6)
        chunk(m, (s * 0.62, 0.02, 3.0), (1.15, 1.5, 1.0), (0, s * -8, s * 8), "hips", 11 + s, 20, 0.6)
    chunk(m, (0, -0.52, 2.72), (0.95, 0.55, 1.15), (-6, 0, 4), "hips", 15, 18, 0.55, snow=False)
    chunk(m, (0, 0.62, 2.95), (1.2, 0.6, 1.0), (5, 0, -6), "hips", 16, 18, 0.55, snow=False)
    # Spines of ice off the back, and the stack in the middle of them.
    for i in range(15):
        a = (i - 7) / 7
        h = 1.9 - 1.0 * abs(a) + r.uniform(-0.25, 0.35)
        if abs(i - 7) < 2:
            continue
        shard(m, (a * 1.75, 0.85 + 0.3 * (i % 2) - 0.25 * abs(a), 6.35 - 0.35 * abs(a) - 0.25 * (i % 3)), h, 0.2 + 0.08 * (i % 2), ("#bfe0ee", "#8fc2dc", "#e4f4fa")[i % 3], (-26 - 9 * (i % 3), a * 42), 5 + i % 2, "ice", bone="chest")
        paint(m, lambda c, z=6.2, h=h: blend(DEEPICE, "#eef8fc", (c[:, 2] - z) / h))
    m.tube([(0, 1.35, 5.9), (0, 1.55, 6.9), (0, 1.62, 7.5)], [0.34, 0.32, 0.36], "#4a565d", "iron", 20, 3, bone="chest")
    m.ring(0.37, 0.05, (0, 1.62, 7.5), ORANGE, "paint", 28, 7, bone="chest")
    m.lathe([(0.62, 0), (0.66, 0.1), (0.6, 0.12), (0.56, 0.02)], (0, 1.42, 5.35), "#5d666b", "steel", 36, (-90, 0, 0), bone="chest")
    for i in range(6):
        a = i / 6 * 360
        m.box((0.2, 0.05, 0.54), (0, 1.56, 5.35), "#8d9698", "steel", 0.02, (0, a, 24), bone="fan")
    # Head: small and low, a visor of ice and the lamp behind it.
    m.lathe([(0, 0.72), (0.3, 0.7), (0.46, 0.5), (0.5, 0.1), (0.42, 0.0), (0, 0.0)], (0, -1.0, 6.2), "#4a565d", "iron", 28, bone="head")
    m.box((0.62, 0.1, 0.12), (0, -1.46, 6.45), "#dff6ff", "glow", 0.02, bone="head")
    chunk(m, (0, -1.0, 6.88), (1.05, 1.15, 0.5), (-10, 0, 0), "head", 20, 20, 0.55)
    chunk(m, (0, -1.46, 6.68), (0.95, 0.36, 0.26), (-18, 0, 0), "head", 21, 16, 0.6, snow=False)
    for s in (-1, 1):
        chunk(m, (s * 0.5, -1.05, 6.45), (0.3, 0.85, 0.75), (0, s * 8, 0), "head", 23 + s, 16, 0.55, snow=False)
        for i in range(3):
            shard(m, (s * (0.2 + 0.17 * i), -0.95 + 0.14 * i, 6.98 - 0.09 * i), 0.62 - 0.13 * i, 0.1, "#cfeaf6", (-12 - 6 * i, s * (12 + 13 * i)), 5, "ice", bone="head")
    chunk(m, (0, -1.32, 6.12), (0.72, 0.5, 0.36), (8, 0, 0), "jaw", 26, 16, 0.55, snow=False)
    for i in range(9):
        x = (i - 4) * 0.082
        h = 0.62 - 0.1 * abs(i - 4) + r.uniform(-0.06, 0.1)
        m.lathe([(0.05, 0), (0.032, -h * 0.5), (0, -h)], (x, -1.44 + 0.02 * abs(i - 4), 6.02), "#dff2fa", "ice", 6, bone="jaw")
    for s, k in ((1, "L"), (-1, "R")):
        a, b, c = at["arm" + k], at["fore" + k], at["hand" + k]
        m.ball(0.42, a, "#4a565d", "iron", 22, bone="arm" + k)
        m.tube([a, b], [0.27, 0.23], "#6d787e", "steel", 14, 2, bone="arm" + k)
        m.tube([a + Vector((s * 0.05, 0.3, -0.2)), a.lerp(b, 0.6) + Vector((0, 0.38, 0)), b + Vector((0, 0.26, 0.1))], 0.07, "#23292c", "rubber", 8, 4, bone="arm" + k)
        chunk(m, a + Vector((s * 0.22, 0.02, 0.28)), (1.5, 1.6, 1.15), (0, s * 16, 0), "arm" + k, 30 + s, 24, 0.55)
        chunk(m, a.lerp(b, 0.55) + Vector((s * 0.12, -0.02, 0)), (0.95, 1.0, 1.35), (0, s * -5, 0), "arm" + k, 32 + s, 20, 0.55)
        for i in range(5):
            shard(m, a + Vector((s * (0.2 + 0.2 * i), 0.35 - 0.16 * i, 0.7 - 0.1 * i)), 1.15 - 0.15 * i, 0.17, ("#cfeaf6", "#9fcfe4")[i % 2], (-14 + 7 * i, s * (14 + 13 * i)), 5, "ice", bone="arm" + k)
        m.ball(0.34, b, ORANGE, "paint", 20, bone="fore" + k)
        m.tube([b, c], [0.24, 0.2], "#6d787e", "steel", 14, 2, bone="fore" + k)
        chunk(m, b.lerp(c, 0.52) + Vector((s * 0.06, -0.05, 0)), (1.35, 1.4, 1.75), (3, s * 4, 0), "fore" + k, 34 + s, 26, 0.58)
        for i in range(4):
            shard(m, b.lerp(c, 0.25 + 0.17 * i) + Vector((s * 0.5, 0.2, 0)), 0.85 - 0.12 * i, 0.13, "#cfeaf6", (-20, s * (62 - 6 * i)), 5, "ice", bone="fore" + k)
        chunk(m, c + Vector((0, -0.05, -0.38)), (1.45, 1.5, 1.1), (0, 0, s * 9), "hand" + k, 36 + s, 26, 0.66, deep="#3f6f92", snow=False)
        for i in range(4):
            chunk(m, c + Vector(((i - 1.5) * 0.35, -0.62, -0.66)), (0.38, 0.6, 0.72), (16, 0, (i - 1.5) * -6), "hand" + k, 80 + i + 5 * s, 14, 0.6, snow=False)
        m.ring(0.36, 0.07, c + Vector((0, 0, 0.16)), BRASS, "brass", 28, 7, bone="hand" + k)
        p, q, f = at["leg" + k], at["shin" + k], at["foot" + k]
        m.tube([p, q], [0.3, 0.26], "#6d787e", "steel", 14, 2, bone="leg" + k)
        chunk(m, p.lerp(q, 0.45) + Vector((s * 0.06, -0.04, 0)), (1.15, 1.25, 1.3), (0, s * 4, 0), "leg" + k, 40 + s, 22, 0.58)
        m.cyl(0.33, 0.7, (q.x - 0.35, q.y, q.z), "#4a565d", "iron", 20, 0.04, rot=(0, 90, 0), bone="shin" + k)
        chunk(m, q.lerp(f, 0.52) + Vector((0, -0.02, 0)), (1.2, 1.3, 1.25), (0, s * -4, 0), "shin" + k, 42 + s, 22, 0.6)
        chunk(m, q + Vector((0, -0.46, 0.05)), (0.62, 0.36, 0.7), (8, 0, 0), "shin" + k, 44 + s, 16, 0.55, snow=False)
        chunk(m, (f.x, f.y - 0.22, 0.26), (1.35, 1.95, 0.56), (0, 0, s * 5), "foot" + k, 46 + s, 22, 0.7, snow=False)
        # Icicles under the arms.
        for i in range(7):
            h = r.uniform(0.25, 0.7)
            m.lathe([(0.055, 0), (0.03, -h * 0.5), (0, -h)], b.lerp(c, 0.1) + Vector((s * r.uniform(-0.4, 0.5), r.uniform(-0.45, 0.45), 0.12)), "#dff2fa", "ice", 6, bone="fore" + k)
    for i in range(14):
        h = r.uniform(0.3, 0.85)
        a = r.uniform(-1.3, 1.3)
        m.lathe([(0.065, 0), (0.035, -h * 0.5), (0, -h)], (sin(a) * 1.1, -cos(a) * 0.85, 4.42), "#dff2fa", "ice", 6, bone="chest")
    frost(m, (0, 0.55, 6.86), (2.6, 1.5), 16, r, bone="chest")
