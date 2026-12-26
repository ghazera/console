"""Clay: solids described by their distance, fused and carved softly, then turned into a mesh."""
import numpy as np
import bpy, bmesh
from kit import SURFACES, srgb


def near(p, c):
    return p - np.asarray(c, np.float32)


def egg(p, c, r):
    """A ball, or an ellipsoid when `r` has three radii."""
    d = near(p, c)
    if np.isscalar(r):
        return np.sqrt((d * d).sum(-1)) - r
    r = np.asarray(r, np.float32)
    a, b = np.sqrt(((d / r) ** 2).sum(-1)), np.sqrt(((d / (r * r)) ** 2).sum(-1))
    return a * (a - 1) / np.maximum(b, 1e-6)


def limb(p, a, b, r1, r2=None, flat=1.0):
    """A round cone between two points; `flat` presses it from front to back."""
    r2 = r1 if r2 is None else r2
    q = p * np.array([1, 1 / flat, 1], np.float32)
    a, b = np.array([a[0], a[1] / flat, a[2]], np.float32), np.array([b[0], b[1] / flat, b[2]], np.float32)
    ab, ap = b - a, q - a
    t = np.clip((ap @ ab) / float(ab @ ab), 0, 1)
    d = ap - t[..., None] * ab
    return (np.sqrt((d * d).sum(-1)) - (r1 + (r2 - r1) * t)) * min(1.0, flat)


def fuse(k, *ds):
    """Union with a soft seam `k` metres wide."""
    out = ds[0]
    for d in ds[1:]:
        h = np.maximum(k - np.abs(out - d), 0) / k
        out = np.minimum(out, d) - h * h * k * 0.25
    return out


def carve(k, d, *cuts):
    return -fuse(k, -d, *cuts)


def both(f, p):
    """The same shape on the left, and mirrored on the right."""
    return f(p), f(p * np.array([-1, 1, 1], np.float32))


def field(f, p):
    out = np.empty(len(p), np.float32)
    for i in range(0, len(p), 400_000):
        out[i:i + 400_000] = f(p[i:i + 400_000])
    return out


def gradient(f, p, e=0.0006):
    g = np.stack([field(f, p + np.array(d, np.float32) * e) - field(f, p - np.array(d, np.float32) * e) for d in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def net(f, lo, hi, step):
    """Surface nets: one point per cell that the surface crosses, one square per edge."""
    lo, hi = np.array(lo, np.float32), np.array(hi, np.float32)
    n = np.ceil((hi - lo) / step).astype(int) + 1
    axes = [lo[i] + np.arange(n[i], dtype=np.float32) * step for i in range(3)]
    v = np.empty(n, np.float32)
    for i in range(0, n[0], 24):
        g = np.stack(np.meshgrid(axes[0][i:i + 24], axes[1], axes[2], indexing="ij"), -1)
        v[i:i + 24] = f(g.reshape(-1, 3)).reshape(g.shape[:3])
    inside = v < 0
    c = [slice(None, -1), slice(1, None)]
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    count = sum(inside[c[i], c[j], c[k]].astype(np.int8) for i, j, k in corners)
    live = np.argwhere((count > 0) & (count < 8))
    index = np.full(n - 1, -1)
    index[tuple(live.T)] = np.arange(len(live))
    total, hits = np.zeros((len(live), 3), np.float32), np.zeros(len(live), np.float32)
    for a in corners:
        for ax in range(3):
            if a[ax]:
                continue
            b = tuple(1 if i == ax else a[i] for i in range(3))
            va, vb = v[tuple((live + a).T)], v[tuple((live + b).T)]
            cross = (va < 0) != (vb < 0)
            t = np.where(cross, va / np.where(cross, va - vb, 1), 0)
            at = np.array(a, np.float32) + np.zeros((len(live), 3), np.float32)
            at[:, ax] += t
            total += at * cross[:, None]
            hits += cross
    points = lo + (live + total / hits[:, None]) * step
    faces = []
    for ax in range(3):
        u, w = (ax + 1) % 3, (ax + 2) % 3
        a = [slice(None)] * 3
        b = [slice(None)] * 3
        a[ax], b[ax] = c
        change = np.argwhere(inside[tuple(a)] != inside[tuple(b)])
        change = change[(change[:, u] > 0) & (change[:, w] > 0) & (change[:, u] < n[u] - 1) & (change[:, w] < n[w] - 1)]
        q = []
        for du, dw in ((-1, -1), (0, -1), (0, 0), (-1, 0)):
            e = change.copy()
            e[:, u] += du
            e[:, w] += dw
            q.append(index[tuple(e.T)])
        q = np.stack(q, 1)
        flip = ~inside[tuple(change.T)]
        q[flip] = q[flip][:, ::-1]
        faces.append(q)
    return points, np.concatenate(faces)


def model(m, f, lo, hi, step, faces, tint, surface, bone=None, wear=0.15, sculpt=None, weights=None, keep=None):
    """Adds the solid `f` to a model. Normals come from the distance itself, so few triangles still look round."""
    p, q = net(f, lo, hi, step)
    for _ in range(2):
        p = p - gradient(f, p) * np.clip(field(f, p), -step, step)[:, None]
    me = bpy.data.meshes.new(m.name)
    me.from_pydata(p.tolist(), [], q.tolist())
    me.update()
    o = bpy.data.objects.new(m.name, me)
    bpy.context.collection.objects.link(o)
    if keep is not None:
        g = o.vertex_groups.new(name="keep")
        for i, w in enumerate(np.clip(keep(p), 0, 1)):
            g.add([i], float(w), "REPLACE")
    if len(q) * 2 > faces:
        d = o.modifiers.new("d", "DECIMATE")
        d.ratio = faces / (len(q) * 2)
        if keep is not None:
            d.vertex_group, d.vertex_group_factor, d.invert_vertex_group = "keep", 1.0, False
        from kit import lib
        lib.bake(o)
    me = o.data
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    n = gradient(f, co)
    if sculpt is not None:
        # Folds and dents bend the light too.
        e = 0.0015
        t = np.cross(n, np.where(np.abs(n[:, 2:3]) < 0.9, [[0, 0, 1]], [[1, 0, 0]]))
        t /= np.linalg.norm(t, axis=1, keepdims=True)
        b = np.cross(n, t)
        h, hu, hv = sculpt(co, n), sculpt(co + t.astype(np.float32) * e, n), sculpt(co + b.astype(np.float32) * e, n)
        co = co + n * h[:, None]
        n = n - t * ((hu - h) / e)[:, None] - b * ((hv - h) / e)[:, None]
        n /= np.linalg.norm(n, axis=1, keepdims=True)
        me.vertices.foreach_set("co", co.astype(np.float32).ravel())
    me.shade_smooth()
    me.normals_split_custom_set_from_vertices(n.tolist())
    me.update()
    part = dict(o=o, tint=srgb(tint), surface=SURFACES[surface], wear=wear, bone=bone, name=surface)
    if weights is not None:
        names = [b[0] for b in m.bones]
        w = np.zeros((len(co), len(names)))
        for name, v in weights(co).items():
            w[:, names.index(name)] = v
        part["weights"] = w / np.maximum(w.sum(1, keepdims=True), 1e-6)
    m.parts.append(part)
    return o


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mottle(p, freq=1.0, seed=0):
    """Smooth noise between -1 and 1."""
    q = p * freq
    i = np.floor(q).astype(np.int64)
    f = q - i
    f = f * f * (3 - 2 * f)
    out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                n = (i[:, 0] + a) * 73856093 ^ (i[:, 1] + b) * 19349663 ^ (i[:, 2] + c) * 83492791 ^ seed * 2654435761
                n = (n ^ (n >> 13)) * 1274126177
                v = ((n ^ (n >> 16)) & 0xFFFF) / 32767.5 - 1
                out = out + v * (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
    return out


def cloth(m, f, nu, nv, thick, tint, surface, closed=False, bone=None, wear=0.4, weights=None):
    """A sheet given by `f(u, v)`, two arrays from 0 to 1, with its other side and its edges."""
    u, v = np.meshgrid(np.arange(nu) / (nu if closed else nu - 1), np.linspace(0, 1, nv), indexing="ij")
    p = f(u.ravel(), v.ravel()).reshape(nu, nv, 3)
    e = 1e-3
    a, b = (f((u.ravel() + e), v.ravel()) - f((u.ravel() - e), v.ravel())), (f(u.ravel(), np.minimum(v.ravel() + e, 1)) - f(u.ravel(), np.maximum(v.ravel() - e, 0)))
    n = np.cross(a, b)
    n = (n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)).reshape(nu, nv, 3)
    # Outwards: away from the middle of the body.
    if ((p[..., :2] - np.array([0, 0.014])) * n[..., :2]).sum() < 0:
        n = -n
    co, no = np.concatenate([(p + n * thick * 0.5).reshape(-1, 3), (p - n * thick * 0.5).reshape(-1, 3)]), np.concatenate([n.reshape(-1, 3), -n.reshape(-1, 3)])
    at = lambda i, j, s: (i % nu) * nv + j + s * nu * nv
    faces, last = [], nu if closed else nu - 1
    for i in range(last):
        for j in range(nv - 1):
            faces += [(at(i, j, 0), at(i + 1, j, 0), at(i + 1, j + 1, 0), at(i, j + 1, 0)), (at(i, j + 1, 1), at(i + 1, j + 1, 1), at(i + 1, j, 1), at(i, j, 1))]
        for j in (0, nv - 1):
            faces.append((at(i, j, 0), at(i, j, 1), at(i + 1, j, 1), at(i + 1, j, 0)))
    if not closed:
        for i in (0, nu - 1):
            for j in range(nv - 1):
                faces.append((at(i, j, 0), at(i, j + 1, 0), at(i, j + 1, 1), at(i, j, 1)))
    me = bpy.data.meshes.new(m.name)
    me.from_pydata(co.tolist(), [], faces)
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    me.normals_split_custom_set_from_vertices(no.tolist())
    o = bpy.data.objects.new(m.name, me)
    bpy.context.collection.objects.link(o)
    part = dict(o=o, tint=srgb(tint), surface=SURFACES[surface], wear=wear, bone=bone, name=surface)
    if weights is not None:
        names = [b[0] for b in m.bones]
        w = np.zeros((len(co), len(names)))
        for name, k in weights(co).items():
            w[:, names.index(name)] = k
        part["weights"] = w / np.maximum(w.sum(1, keepdims=True), 1e-6)
    m.parts.append(part)
    return o
