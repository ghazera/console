"""Small modelling kit on top of Blender's Python module.

Models are lists of parts; every part carries a tint and a surface (roughness,
metalness, glow, grain) per vertex, so the game draws everything with one shader.
"""
import json, math, struct
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector, noise

# roughness, metalness, glow, grain (0 none, 1 wood, 2 cloth, 3 stone, 4 metal)
SURFACES = {
    "wood": (0.62, 0, 0, 1), "varnish": (0.34, 0, 0, 1), "cloth": (0.92, 0, 0, 2), "velvet": (0.98, 0, 0, 2), "leather": (0.55, 0, 0, 3),
    "brass": (0.34, 1, 0, 4), "gold": (0.24, 1, 0, 4), "silver": (0.28, 1, 0, 4), "iron": (0.66, 0.85, 0, 4), "ceramic": (0.16, 0, 0, 0),
    "glass": (0.06, 0.25, 0, 0), "stone": (0.85, 0, 0, 3), "paper": (0.9, 0, 0, 0), "glow": (0.5, 0, 1, 0), "dim": (0.5, 0, 0.45, 0), "plant": (0.7, 0, 0, 0),
    "coral": (0.8, 0, 0, 3), "wet": (0.18, 0, 0, 0), "black": (0.5, 0, 0, 0), "skin": (0.42, 0, 0, 0), "pearl": (0.08, 0.55, 0.05, 0),
}


def srgb(h):
    if not isinstance(h, str):
        return np.array(h, float)
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


class Model:
    def __init__(self, name, drown=1.0, ground=True, bones=None):
        self.name, self.drown, self.ground = name, drown, ground
        self.parts = []
        self.bones = bones  # [(name, parent, (x, y, z))]

    # --- adding parts ---------------------------------------------------------
    def add(self, bm, tint, surface, angle=38, wear=0.5, bone=None, soft=False, raw=False):
        mesh = bpy.data.meshes.new(self.name)
        if not raw:
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        o = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(o)
        mesh.shade_smooth()
        if not soft:
            mesh.set_sharp_from_angle(angle=math.radians(angle))
            m = o.modifiers.new("n", "WEIGHTED_NORMAL")
            m.keep_sharp = True
            m.weight = 60
        self.parts.append(dict(o=o, tint=srgb(tint), surface=SURFACES[surface], wear=wear, bone=bone, name=surface))
        return o

    def box(self, size, at=(0, 0, 0), tint="#ffffff", surface="wood", bevel=0.012, rot=None, taper=1.0, seg=2, **k):
        """`at` is the centre of the bottom face."""
        w, d, h = size
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            s = taper if v.co.z > 0 else 1
            v.co = Vector((v.co.x * w * s, v.co.y * d * s, (v.co.z + 0.5) * h))
        cut(bm, 0.45)
        b = min(bevel, min(w, d, h) * 0.45)
        if b > 0:
            edges = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle() > 0.5]
            bmesh.ops.bevel(bm, geom=edges, offset=b, segments=seg, profile=0.6, affect="EDGES")
        place(bm, at, rot)
        return self.add(bm, tint, surface, **k)

    def lathe(self, profile, at=(0, 0, 0), tint="#ffffff", surface="brass", seg=24, rot=None, scale=(1, 1, 1), flute=0, petals=None, angle=40, **k):
        """Turns a list of (radius, height) around the vertical axis."""
        bm = bmesh.new()
        rings = []
        if seg >= 16:
            profile = rounded(profile)
        for r, z in profile:
            if r < 1e-4:
                rings.append([bm.verts.new((0, 0, z))])
                continue
            ring = []
            for i in range(seg):
                a = i / seg * math.tau
                q = r * (1 + flute * math.cos(a * seg / 2))
                zz = z
                if petals:
                    q, zz = petals(a, r, z)
                ring.append(bm.verts.new((math.cos(a) * q * scale[0], math.sin(a) * q * scale[1], zz * scale[2])))
            rings.append(ring)
        for a, b in zip(rings, rings[1:]):
            for i in range(seg):
                j = (i + 1) % seg
                if len(a) == 1 and len(b) == 1:
                    break
                if len(a) == 1:
                    bm.faces.new((a[0], b[i], b[j]))
                elif len(b) == 1:
                    bm.faces.new((a[i], a[j], b[0]))
                else:
                    bm.faces.new((a[i], a[j], b[j], b[i]))
        place(bm, at, rot)
        return self.add(bm, tint, surface, angle=angle, **k)

    def cyl(self, r, h, at=(0, 0, 0), tint="#ffffff", surface="brass", seg=20, bevel=0.006, r2=None, **k):
        r2 = r if r2 is None else r2
        b = min(bevel, h * 0.45, max(r, r2) * 0.45)
        return self.lathe([(0, 0), (r - b, 0), (r, b), (r2, h - b), (r2 - b, h), (0, h)], at, tint, surface, seg, **k)

    def ball(self, r, at=(0, 0, 0), tint="#ffffff", surface="brass", seg=20, scale=(1, 1, 1), rot=None, **k):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg // 2 + 2), radius=r)
        for v in bm.verts:
            v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
        place(bm, at, rot)
        return self.add(bm, tint, surface, soft=True, **k)

    def ring(self, R, r, at=(0, 0, 0), tint="#ffffff", surface="brass", seg=28, tube=8, rot=None, **k):
        bm = bmesh.new()
        rows = [[bm.verts.new((math.cos(a) * (R + r * math.cos(b)), math.sin(a) * (R + r * math.cos(b)), r * math.sin(b)))
                 for b in (j / tube * math.tau for j in range(tube))] for a in (i / seg * math.tau for i in range(seg))]
        for i in range(seg):
            for j in range(tube):
                bm.faces.new((rows[i][j], rows[(i + 1) % seg][j], rows[(i + 1) % seg][(j + 1) % tube], rows[i][(j + 1) % tube]))
        place(bm, at, rot)
        return self.add(bm, tint, surface, soft=True, **k)

    def tube(self, points, radius, tint="#ffffff", surface="brass", seg=8, smooth=3, caps=True, flat=1.0, **k):
        """A round tube through points; `radius` is a number or one per point."""
        pts = [Vector(p) for p in points]
        rad = list(radius) if hasattr(radius, "__len__") else [radius] * len(pts)
        path, rr = [], []
        for i in range(len(pts) - 1):
            p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
            for s in range(smooth):
                t = s / smooth
                path.append(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
                rr.append(rad[i] * (1 - t) + rad[i + 1] * t)
        path.append(pts[-1])
        rr.append(rad[-1])
        bm = bmesh.new()
        rings, side = [], None
        for i, p in enumerate(path):
            d = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized()
            if side is None:
                side = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized()
            side = (side - d * side.dot(d)).normalized()
            up = d.cross(side)
            rings.append([bm.verts.new(p + side * math.cos(a) * rr[i] + up * math.sin(a) * rr[i] * flat) for a in (j / seg * math.tau for j in range(seg))])
        for a, b in zip(rings, rings[1:]):
            for j in range(seg):
                bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
        if caps:
            bm.faces.new(rings[0])
            bm.faces.new(rings[-1])
        return self.add(bm, tint, surface, soft=k.pop("soft", True), **k)

    def cushion(self, size, at, tint, surface="cloth", puff=0.35, rot=None, rough=0.0, **k):
        """A soft slab: a subdivided box pulled towards a rounder shape."""
        w, d, h = size
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True)
        for v in bm.verts:
            c = v.co * 2
            n = Vector((c.x * math.sqrt(1 - c.y ** 2 * puff / 2 - c.z ** 2 * puff / 2), c.y * math.sqrt(1 - c.x ** 2 * puff / 2 - c.z ** 2 * puff / 2), c.z * math.sqrt(1 - (c.x ** 2 + c.y ** 2) * puff / 2)))
            v.co = Vector((n.x * w / 2, n.y * d / 2, (n.z + 1) * h / 2))
            if rough:
                v.co += Vector((0, 0, rough * noise.noise(v.co * 5 + Vector(at) * 3)))
        place(bm, at, rot)
        return self.add(bm, tint, surface, soft=True, **k)

    def blob(self, pieces, tint, surface, voxel=0.02, smooth=6, faces=6000, fold=0.0, freq=6, stretch=(1, 1, 1), bone=None, sculpt=None, wear=0.2):
        """Fuses simple volumes into one organic mesh (voxel remesh + smoothing)."""
        bm = bmesh.new()
        for kind, *a in pieces:
            part = bmesh.new()
            if kind == "ball":
                at, r, sc = (a + [(1, 1, 1)])[:3]
                bmesh.ops.create_uvsphere(part, u_segments=20, v_segments=12, radius=r)
                for v in part.verts:
                    v.co = Vector((v.co.x * sc[0], v.co.y * sc[1], v.co.z * sc[2])) + Vector(at)
            else:  # limb between two points with two radii
                p, q, r1, r2, sc = (a + [1.0])[:5]
                p, q = Vector(p), Vector(q)
                bmesh.ops.create_cone(part, cap_ends=True, segments=18, radius1=r1, radius2=r2, depth=(q - p).length)
                for v in part.verts:
                    v.co.y *= sc
                rot = Vector((0, 0, 1)).rotation_difference((q - p).normalized()).to_matrix().to_4x4()
                bmesh.ops.transform(part, matrix=Matrix.Translation((p + q) / 2) @ rot, verts=part.verts)
                for at, r in ((p, r1), (q, r2)):
                    end = bmesh.new()
                    bmesh.ops.create_uvsphere(end, u_segments=16, v_segments=10, radius=r)
                    for v in end.verts:
                        v.co = Vector((v.co.x, v.co.y * sc, v.co.z)) + at
                    tmp = bpy.data.meshes.new("t")
                    end.to_mesh(tmp)
                    end.free()
                    part.from_mesh(tmp)
                    bpy.data.meshes.remove(tmp)
            tmp = bpy.data.meshes.new("t")
            part.to_mesh(tmp)
            part.free()
            bm.from_mesh(tmp)
            bpy.data.meshes.remove(tmp)
        o = self.add(bm, tint, surface, soft=True, bone=bone, wear=wear)
        m = o.modifiers.new("r", "REMESH")
        m.mode, m.voxel_size = "VOXEL", voxel
        m = o.modifiers.new("s", "SMOOTH")
        m.factor, m.iterations = 0.5, smooth
        bake(o)
        if fold or sculpt:
            me = o.data
            normals = [v.normal.copy() for v in me.vertices]
            for v, n in zip(me.vertices, normals):
                p = Vector((v.co.x * stretch[0], v.co.y * stretch[1], v.co.z * stretch[2])) * freq
                if fold:
                    f = noise.multi_fractal(p, 0.9, 2.1, 3) if False else noise.noise(p) + 0.5 * noise.noise(p * 2.3)
                    v.co += n * f * fold
                if sculpt:
                    v.co = Vector(sculpt(v.co, n))
        if len(o.data.polygons) > faces:
            m = o.modifiers.new("d", "DECIMATE")
            m.ratio = faces / (len(o.data.polygons) * 2)
            bake(o)
        o.data.shade_smooth()
        return o


def rounded(profile):
    """Adds points along the gentle bends of a profile and keeps its sharp corners."""
    p = [Vector((*a, 0)) for a in profile]
    def bend(i):
        if i <= 0 or i >= len(p) - 1:
            return math.pi
        a, b = p[i] - p[i - 1], p[i + 1] - p[i]
        return a.angle(b, math.pi) if a.length > 1e-6 and b.length > 1e-6 else math.pi
    out = []
    for i in range(len(p) - 1):
        out.append((p[i].x, p[i].y))
        a, b = bend(i), bend(i + 1)
        l = (p[i + 1] - p[i]).length
        if min(a, b) > 0.95 or max(a if a < 0.95 else 0, b if b < 0.95 else 0) < 0.12:
            continue
        ta = (p[i + 1] - p[i - 1]).normalized() * l if a < 0.95 else p[i + 1] - p[i]
        tb = (p[i + 2] - p[i]).normalized() * l if b < 0.95 else p[i + 1] - p[i]
        for t in (1 / 3, 2 / 3):
            q = p[i] * (2 * t ** 3 - 3 * t * t + 1) + ta * (t ** 3 - 2 * t * t + t) + p[i + 1] * (3 * t * t - 2 * t ** 3) + tb * (t ** 3 - t * t)
            out.append((max(q.x, 0.0002), q.y))
    out.append((p[-1].x, p[-1].y))
    return out


def cut(bm, longest):
    for _ in range(4):
        edges = [e for e in bm.edges if e.calc_length() > longest]
        if not edges:
            break
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=1, use_grid_fill=True)


def place(bm, at, rot):
    m = Matrix.Translation(Vector(at))
    if rot:
        rx, ry, rz = (math.radians(a) for a in rot)
        m = m @ Matrix.Rotation(rz, 4, "Z") @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X")
    bmesh.ops.transform(bm, matrix=m, verts=bm.verts)


def bake(o):
    deps = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    o.modifiers.clear()
    o.data = mesh


def curvature(co, no, edges):
    a, b = edges[:, 0], edges[:, 1]
    d = co[a] - co[b]
    n = np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
    d = d / n
    c, k = np.zeros(len(co)), np.zeros(len(co))
    np.add.at(c, a, (d * no[a]).sum(1))
    np.add.at(c, b, -(d * no[b]).sum(1))
    np.add.at(k, a, 1)
    np.add.at(k, b, 1)
    return c / np.maximum(k, 1)


def finish(model, samples=48):
    """Joins the parts, computes contact shadows and returns arrays for the game."""
    parts = model.parts
    for p in parts:
        bake(p["o"])
    offsets, start = [], 0
    for p in parts:
        offsets.append(start)
        start += len(p["o"].data.vertices)
    ao = occlusion(model, samples)
    rows, bones = [], [b[0] for b in model.bones] if model.bones else []
    for p, first in zip(parts, offsets):
        me = p["o"].data
        me.calc_loop_triangles()
        nv = len(me.vertices)
        co, vn = np.empty(nv * 3), np.empty(nv * 3)
        me.vertices.foreach_get("co", co)
        me.vertices.foreach_get("normal", vn)
        co, vn = co.reshape(-1, 3), vn.reshape(-1, 3)
        ed = np.empty(len(me.edges) * 2, int)
        me.edges.foreach_get("vertices", ed)
        curve = curvature(co, vn, ed.reshape(-1, 2))
        tris = np.empty(len(me.loop_triangles) * 3, int)
        me.loop_triangles.foreach_get("loops", tris)
        lv = np.empty(len(me.loops), int)
        me.loops.foreach_get("vertex_index", lv)
        cn = np.empty(len(me.loops) * 3)
        me.corner_normals.foreach_get("vector", cn)
        cn = cn.reshape(-1, 3)
        fi = np.repeat(np.empty(0, int), 1)
        poly = np.empty(len(me.loop_triangles), int)
        me.loop_triangles.foreach_get("polygon_index", poly)
        fn = np.empty(len(me.polygons) * 3)
        me.polygons.foreach_get("normal", fn)
        fn = fn.reshape(-1, 3)[np.repeat(poly, 3)]
        v = lv[tris]
        pos, nor = co[v], cn[tris]
        # Box projection in metres: every surface shares the same grain scale.
        ax = np.abs(fn).argmax(1)
        uv = np.where(ax[:, None] == 0, pos[:, [1, 2]], np.where(ax[:, None] == 1, pos[:, [0, 2]], pos[:, [0, 1]]))
        if "uvs" in p:  # a grain that follows the shape, given point by point
            uv = p["uvs"][v]
        if p.get("unfolded"):  # a real unwrap, with its seams
            uv = np.empty(len(me.loops) * 2)
            me.uv_layers.active.data.foreach_get("uv", uv)
            uv = uv.reshape(-1, 2)[tris]
        shade = ao[first:first + nv]
        tint = p["paint"].copy() if "paint" in p and len(p["paint"]) == nv else np.repeat(p["tint"][None], nv, 0)
        grime = np.array([noise.noise(Vector(c) * 2.3) * 0.5 + noise.noise(Vector(c) * 7.1) * 0.3 for c in co])
        metal = p["surface"][1] > 0.5
        glow = p["surface"][2] > 0.3
        if not glow:
            worn = np.clip(curve * 3.2, -0.6, 1) * p["wear"]
            tint = tint * (1 + np.where(worn > 0, worn * (0.9 if metal else 0.55), worn * 0.8))[:, None]
            tint = tint * (1 + grime * 0.28)[:, None]
            tint = tint * (0.24 + 0.76 * shade ** 1.25)[:, None]
        rough = np.full(nv, p["surface"][0])
        if model.drown and not glow and p["name"] not in ("glass", "pearl"):
            # What the sea leaves behind: silt low down, algae on flat tops.
            low = np.clip(1 - co[:, 2] / 0.55, 0, 1) if model.ground else np.zeros(nv)
            slime = np.clip((low * 0.85 + np.clip(vn[:, 2], 0, 1) * 0.16 + grime * 0.9 - 0.42) * 1.7, 0, 0.72) * model.drown
            silt = srgb("#39423a") * (0.55 + 0.45 * shade[:, None])
            tint = tint * (1 - slime[:, None]) + silt * slime[:, None]
            rough = rough * (1 - slime) + 0.8 * slime
            if metal:
                rust = np.clip((grime + 0.12) * 1.8, 0, 0.75)[:, None] * (0.8 if p["name"] == "iron" else 0.4) * model.drown
                tint = tint * (1 - rust) + srgb("#6e3c22" if p["name"] == "iron" else "#3f6e5e") * rust * shade[:, None]
                rough = np.clip(rough + rust[:, 0] * 0.35, 0, 1)
        fx = np.stack([rough, np.full(nv, p["surface"][1]), np.full(nv, p["surface"][2]), np.full(nv, p["surface"][3] / 8)], 1)
        cols = [pos[:, [0, 2, 1]] * [1, 1, -1], nor[:, [0, 2, 1]] * [1, 1, -1], uv, np.clip(tint, 0, 1)[v] ** (1 / 2.2), fx[v]]
        if bones:
            w = np.zeros((nv, len(bones)))
            if p["bone"]:
                w[:, bones.index(p["bone"])] = 1
            elif p.get("groups"):  # weights that went through the modifiers
                names = [bones.index(g.name) for g in p["o"].vertex_groups]
                for i, vert in enumerate(me.vertices):
                    for g in vert.groups:
                        w[i, names[g.group]] = g.weight
            else:
                w = p["weights"]
            if w.shape[1] < 4:
                w = np.pad(w, ((0, 0), (0, 4 - w.shape[1])))
            top = np.argsort(-w, 1)[:, :4]
            ws = np.take_along_axis(w, top, 1)
            ws = ws / np.maximum(ws.sum(1, keepdims=True), 1e-6)
            cols += [top[v], ws[v]]
        rows.append(np.concatenate(cols, 1))
    data = np.concatenate(rows)
    out = pack(data, bool(bones))
    out["name"] = model.name
    if bones:
        out["bones"] = [[n, bones.index(p) if p else -1, round(x, 4), round(z, 4), round(-y, 4)] for n, p, (x, y, z) in model.bones]
    return out


def occlusion(model, samples):
    """Ambient occlusion per vertex, baked by Cycles."""
    bpy.ops.object.select_all(action="DESELECT")
    copies = []
    for p in model.parts:
        c = p["o"].copy()
        c.data = p["o"].data.copy()
        bpy.context.collection.objects.link(c)
        c.select_set(True)
        copies.append(c)
    bpy.context.view_layer.objects.active = copies[0]
    if len(copies) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    n = len(o.data.vertices)
    for a in list(o.data.color_attributes):
        o.data.color_attributes.remove(a)
    a = o.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT")
    o.data.color_attributes.active_color = a
    o.data.color_attributes.render_color_index = 0
    mat = bpy.data.materials.get("bake") or bpy.data.materials.new("bake")
    o.data.materials.clear()
    o.data.materials.append(mat)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.device = "CPU"
    if not scene.world:
        scene.world = bpy.data.worlds.new("w")
    scene.world.light_settings.distance = 0.7
    scene.render.bake.target = "VERTEX_COLORS"
    floor = None
    if model.ground:
        bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -0.002))
        floor = bpy.context.object
        o.select_set(True)
        floor.select_set(False)
        bpy.context.view_layer.objects.active = o
    for p in model.parts:
        p["o"].hide_render = True
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
    vals = np.empty(n * 4, np.float32)
    o.data.color_attributes["ao"].data.foreach_get("color", vals)
    bpy.data.objects.remove(o)
    if floor:
        bpy.data.objects.remove(floor)
    return np.clip(vals.reshape(-1, 4)[:, 0], 0, 1).astype(float)


def pack(data, skinned):
    lo, hi = data[:, :3].min(0), data[:, :3].max(0)
    span = np.maximum(hi - lo, 1e-5)
    q = [np.round((data[:, :3] - lo) / span * 65535).astype(np.uint16), np.round(np.clip(data[:, 3:6], -1, 1) * 127).astype(np.int8),
         np.round(np.clip(data[:, 6:8] / 8, -1, 1) * 32767).astype(np.int16), np.round(data[:, 8:11] * 255).astype(np.uint8), np.round(np.clip(data[:, 11:15], 0, 1) * 255).astype(np.uint8)]
    if skinned:
        w = np.round(data[:, 19:23] * 255).astype(int)
        w[:, 0] += 255 - w.sum(1)
        q += [data[:, 15:19].astype(np.uint8), w.astype(np.uint8)]
    n = len(data)
    pad = lambda a, t: np.concatenate([a, np.zeros((n, 4 - a.shape[1] % 4 if a.shape[1] % 4 else 0), t)], 1)
    parts = [pad(q[0], np.uint16), pad(q[1], np.int8), q[2], pad(q[3], np.uint8), q[4]] + q[5:]
    raw = np.concatenate([p.astype(p.dtype.newbyteorder("<")).view(np.uint8).reshape(n, -1) for p in parts], 1)
    uniq, index = np.unique(raw, axis=0, return_inverse=True)
    index = index.reshape(-1)
    # Keep triangles in order of first use: friendlier to the vertex cache.
    order = np.full(len(uniq), -1)
    first = np.unique(index, return_index=True)[1]
    order[index[np.sort(first)]] = np.arange(len(uniq))
    verts = np.empty_like(uniq)
    verts[order] = uniq
    return dict(verts=verts, index=order[index], lo=lo.round(5).tolist(), span=span.round(5).tolist(), skinned=skinned)


def save(models, path):
    """One file: JSON header, then vertex and index blocks."""
    head, blob = [], b""
    for m in models:
        n, k = len(m["verts"]), len(m["index"])
        wide = n > 65535
        v = b"".join(col.tobytes() for col in streams(m))
        i = m["index"].astype("<u4" if wide else "<u2").tobytes()
        i += b"\0" * (-len(i) % 4)
        entry = dict(name=m["name"], at=len(blob), n=n, k=k, lo=m["lo"], span=m["span"])
        if wide:
            entry["wide"] = 1
        if m.get("bones"):
            entry["bones"] = m["bones"]
        head.append(entry)
        blob += v + i
    h = json.dumps(head, separators=(",", ":")).encode()
    h += b" " * (-len(h) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<I", len(h)) + h + blob)
    return len(h) + len(blob)


def streams(m):
    v = m["verts"]
    # position u16x4, normal i8x4, uv i16x2, colour u8x4, surface u8x4, (bones u8x4, weights u8x4)
    for a, b in ((0, 8), (8, 12), (12, 16), (16, 20), (20, 24)) + (((24, 28), (28, 32)) if m["skinned"] else ()):
        yield np.ascontiguousarray(v[:, a:b])


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
