"""Hair, beards, and what is worn on a head. Everything counts from the joint of the head.

A lock is a flat leaf that grows from the skull: it follows its own direction first, then its
weight, and never enters the head. A style is only where locks start and where they want to go."""
from kit import *  # noqa: F403
import bpy, bmesh
import numpy as np
import clay
from clay import carve, egg, fuse, limb, mottle, near, step
from mathutils import Vector

Z = -1.56
C, R = np.array([0, 0.018, 1.704]), np.array([0.0835, 0.1025, 0.0955])
DOWN = np.array([0, 0, -1.0])


def unit(v):
    v = np.asarray(v, float)
    return v / max(np.linalg.norm(v), 1e-9)


def spot(a, b, off=0.0):
    """On the skull: `a` turns from the face (0) to the left ear and the nape, `b` falls from the top."""
    d = np.array([sin(b) * sin(a), -sin(b) * cos(a), cos(b)])
    return C + d * (R + off)


def outward(p):
    return unit((np.asarray(p) - C) / (R * R))


class Locks:
    def __init__(self, seed=1):
        self.v, self.f, self.uv, self.tone = [], [], [], []
        self.r, self.full = rnd(seed), 3.2  # the larger, the later a lock gets thin

    def add(self, path, wide, thick, face=None, k=6, tone=None):
        """A leaf along `path`; `wide` and `thick` are functions of 0..1, or numbers at its widest."""
        path = np.asarray(path, float)
        n, first, run, tone = len(path), len(self.v), 0.0, tone or self.r.uniform(0.78, 1.12)
        shift = self.r.uniform(0, 7)
        full = self.full
        taper = lambda t: min(1, 0.12 + t * 5) * (1 - t ** full) ** 0.75
        W, T = (f if callable(f) else (lambda t, f=f: f * taper(t)) for f in (wide, thick))
        for i in range(n):
            t = i / (n - 1)
            d = unit(path[min(i + 1, n - 1)] - path[max(i - 1, 0)])
            if i:
                run += float(np.linalg.norm(path[i] - path[i - 1]))
            up = outward(path[i]) if face is None else (face(path[i]) if callable(face) else np.asarray(face, float))
            up = unit(up - d * (up @ d))
            side = np.cross(d, up)
            for j in range(k):
                a = j / k * tau
                h = sin(a)
                self.v.append(path[i] + side * cos(a) * W(t) + up * h * T(t) * (1 if h > 0 else 0.35))
                self.uv.append((shift + abs(((j / k) * 2 + 0.5) % 2 - 1) * W(t) * 2.4, run + shift))
                self.tone.append(tone * (0.72 + 0.28 * min(1, t * 2.5)) * (1 + 0.12 * t))
        for i in range(n - 1):
            for j in range(k):
                a, b = first + i * k + j, first + i * k + (j + 1) % k
                self.f.append((a, b, b + k, a + k))
        self.f += [tuple(first + j for j in range(k))[::-1], tuple(first + (n - 1) * k + j for j in range(k))]

    def grow(self, a, b, long, way, weight=0.3, wide=0.011, thick=0.005, off=(0.006, 0.012), n=8, wave=0.0, turns=3.0, curl=0.0, **k):
        """`way` gives where the lock wants to go at its root; `weight` how soon it falls."""
        p = spot(a, b, off[0])
        d = unit(way(p) if callable(way) else way)
        path, ds, phase = [p], long / (n - 1), self.r.uniform(0, 1.5)
        for i in range(1, n):
            t = i / (n - 1)
            d = unit(d * (1 - weight * t ** 0.7) + DOWN * weight * t ** 0.7)
            if curl and t > 0.55:
                d = unit(d - outward(p) * curl * (t - 0.55))
            p = p + d * ds
            p = keep_out(p, off[0] + (off[1] - off[0]) * min(1, t * 1.6))
            q = p.copy()
            if wave:
                side = unit(np.cross(d, outward(p)))
                q = q + side * wave * t ** 0.6 * sin(t * turns * tau * 0.5 + phase) + outward(p) * wave * 0.55 * t * cos(t * turns * tau * 0.5 + phase)
            path.append(q)
        self.add(path, wide, thick, **k)
        return path

    def done(self, m, tint="#ffffff", surface="hair", bone=None):
        me = bpy.data.meshes.new(m.name)
        me.from_pydata([(x, y, z + Z) for x, y, z in self.v], [], self.f)
        me.update()
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        me.shade_smooth()
        o = bpy.data.objects.new(m.name, me)
        bpy.context.collection.objects.link(o)
        m.parts.append(dict(o=o, tint=srgb(tint), surface=SURFACES[surface], wear=0.0, bone=bone, name=surface, uvs=np.array(self.uv), paint=np.repeat(np.array(self.tone)[:, None], 3, 1) * srgb(tint)))
        return o


def keep_out(p, off):
    """Out of the skull, the neck and the shoulders."""
    q = (p - C) / (R + off)
    l = float(np.linalg.norm(q))
    if l < 1 and p[2] > 1.62:
        p = C + (p - C) / max(l, 1e-6)
    elif p[2] <= 1.62:
        k = np.array([p[0] / (0.072 + off), (p[1] - 0.02) / (0.078 + off)])
        l = float(np.linalg.norm(k))
        if l < 1:
            p = np.array([p[0] / max(l, 1e-3), 0.02 + (p[1] - 0.02) / max(l, 1e-3), p[2]])
    if p[2] < 1.475:
        p = np.array([p[0], p[1] if p[1] < 0 else max(p[1], 0.075), p[2]])
    return p


def hairline(y):
    return np.interp(y, (-0.11, -0.075, -0.058, -0.042, -0.026, -0.014, -0.004, 0.006, 0.03, 0.045, 0.07, 0.13), (1.7495, 1.7455, 1.737, 1.72, 1.697, 1.676, 1.672, 1.692, 1.69, 1.64, 1.612, 1.602))


def cap(m, off=0.0045, tone="#a6a6a6", low=0.0, sides=True):
    """What is under the locks: no skin shows between them."""
    def f(p):
        p = p + np.array([0, 0, -Z], np.float32)
        line = hairline(p[:, 1]) + low + 0.0012 * np.sin(p[:, 0] * 420 + p[:, 1] * 300)
        if not sides:
            line = np.maximum(line, 1.757 - np.maximum(p[:, 1] - 0.03, 0) * 0.1)
        d = np.maximum(egg(p, C, R + off), (line - p[:, 2]) * 0.8)
        return d
    clay.model(m, f, (-0.1, -0.1, 0.02), (0.1, 0.14, 0.26), 0.005, 1300, tone, "hair", wear=0)


def rows(L, bs, count, make, jitter=0.12, lo=-pi, hi=pi):
    """Locks in circles, from the lowest to the highest: the upper ones cover the others."""
    for i, b in enumerate(bs):
        n = max(3, int(count * sin(b) + 0.5))
        for j in range(n):
            a = lo + (j + 0.5 + 0.5 * (i % 2)) / n * (hi - lo) + L.r.uniform(-jitter, jitter)
            a = (a + pi) % tau - pi
            make(i, a, b + L.r.uniform(-0.05, 0.05))


def bare(a, b):
    """Where nothing grows: the face, and the ears."""
    p = spot(a, b)
    return p[2] < hairline(p[1]) + 0.004


def tangent(p, to):
    o = outward(p)
    to = np.asarray(to, float)
    return unit(to - o * (to @ o))


def comb(L, target, bs, count, long=None, **k):
    """All hair pulled back to one place."""
    target = np.asarray(target, float)

    def make(i, a, b):
        if bare(a, b):
            return
        p = spot(a, b, 0.002)
        path = [p]
        reach = np.linalg.norm(target - p)
        for s in range(1, 8):
            t = s / 7
            q = p + (target - p) * t
            q = keep_out(q, 0.003 + min(1, t * 5) * (0.0035 + 0.0035 * (i / max(1, len(bs) - 1)) + 0.003 * sin(t * pi)))
            path.append(q)
        if reach > 0.03:
            L.add(path, lambda t: 0.0132 * min(1, 0.1 + t * 6) * (1 - 0.6 * t), lambda t: 0.0042 * min(1, 0.3 + t * 5), **k)
    rows(L, bs, count, make)


ALL = (2.05, 1.8, 1.55, 1.3, 1.05, 0.8, 0.55, 0.3, 0.08)


@make("hair-1", ground=False)
def messy(m):
    """Short, and every lock for itself."""
    cap(m)
    L = Locks(3)

    def lock(i, a, b):
        if bare(a, b):
            return
        way = lambda p: outward(p) * L.r.uniform(0.12, 0.5) + tangent(p, (L.r.uniform(-0.9, 0.6), -0.7 if abs(a) < 1.3 else 0.35, 0.35 - b * 0.6))
        L.grow(a, b, L.r.uniform(0.05, 0.078) * (0.7 if b > 1.4 else 1), way, 0.34, L.r.uniform(0.008, 0.0115), 0.0048, (0.003, 0.0105), 7)
    rows(L, (2.05, 1.86, 1.67, 1.48, 1.29, 1.1, 0.91, 0.72, 0.53, 0.34, 0.15), 29, lock)
    for i in range(12):
        t = (i / 11 - 0.5) * 2
        L.grow(t * 0.85, 0.72 - 0.1 * abs(t), L.r.uniform(0.055, 0.075), lambda p: tangent(p, (-0.55, -0.8, -0.2)) + outward(p) * 0.35, 0.36, 0.0095, 0.0048, (0.004, 0.014), 8)
    L.done(m)


@make("hair-2", ground=False)
def swept(m):
    """Parted on the left, thrown to the right."""
    cap(m)
    L = Locks(5)

    def lock(i, a, b):
        if bare(a, b) or b < 0.7:
            return
        L.grow(a, b, L.r.uniform(0.035, 0.05), lambda p: tangent(p, (0, 0.45, -1)) + outward(p) * 0.05, 0.4, 0.0115, 0.0042, (0.005, 0.008), 6)
    rows(L, (2.0, 1.75, 1.5, 1.25), 24, lock)
    # From the parting: long locks to the right, short ones to the left.
    for i in range(17):
        t = i / 16
        root = np.array([0.036 - 0.01 * t, -0.072 + t * 0.135, 1.79])
        for s, long, lift in ((-1, 0.135 - 0.035 * t, 0.5), (1, 0.062, 0.12)):
            for w in range(2):
                p = C + (root + [L.r.uniform(-0.006, 0.006), L.r.uniform(-0.004, 0.004), 0] - C) / np.linalg.norm((root - C) / R)
                d, path = unit([s, (-0.55 + 1.1 * t) if s < 0 else (-0.2 + t), lift - 0.25 * w]), [p]
                for k in range(1, 9):
                    u = k / 8
                    d = unit(d * (1 - 0.34 * u) + np.array([0.0, 0.05, -1]) * 0.34 * u)
                    p = keep_out(p + d * long / 8, 0.007 + (0.017 - 0.006 * w) * sin(min(1, u * 1.5) * pi / 2) * (1 if s < 0 else 0.4))
                    path.append(p)
                L.add(path, 0.0135, 0.0062)
    L.done(m)


def curtain(m, seed, low, wave=0.0, turns=3, fringe=True, curl=0.0, wide=0.0185, count=23, face=0.7, top=0.5, brow=0.113):
    """Sheets that fall to `low`, one over the other, close to the neck; none starts nearer the nose than `face`."""
    cap(m)
    L = Locks(seed)
    L.full = 7

    def lock(i, a, b):
        if abs(a) < face and b > top or bare(a, b) and abs(a) < 1.45:
            return
        p = spot(a, b, 0.003)
        d, out, path = unit(tangent(p, (0.35 * np.sign(p[0] or 1), 0.12, -1)) + outward(p) * 0.1), 0.0065 + 0.0042 * (1.9 - b), []
        stop, phase = low + L.r.uniform(-0.012, 0.016), a * 3
        while p[2] > stop and len(path) < 26:
            path.append(p.copy())
            d = unit(d * 0.72 + DOWN * 0.28 + (np.array([-p[0], -(p[1] - 0.03), 0]) * 2.2 if p[2] < 1.67 else 0))
            p = keep_out(p + d * 0.021, 0.003 + (out - 0.003) * min(1, len(path) / 3))
            if p[2] < 1.67:
                q = np.array([p[0], p[1] - 0.02, 0])
                p = p + unit(q) * max(0, 0.074 + out - np.linalg.norm(q)) * 0.6
        if curl:
            path += [path[-1] + np.array([-p[0] * 0.11, -(p[1] - 0.02) * 0.11, -0.009]), path[-1] + np.array([-p[0] * 0.27, -(p[1] - 0.02) * 0.27, -0.012])]
        n = len(path)
        if wave:
            for k in range(n):
                q = path[k]
                side = unit([-(q[1] - 0.02), q[0], 0])
                u = max(0, (1.72 - q[2]) / 0.2)
                path[k] = q + side * wave * min(1, u) * sin(q[2] * turns * 30 + phase) + unit([q[0], q[1] - 0.02, 0]) * wave * 0.5 * min(1, u) * cos(q[2] * turns * 30 + phase)
        if n > 3:
            L.add(path, wide * L.r.uniform(0.8, 1.1), 0.0043, k=5)
    rows(L, (1.85, 1.62, 1.4, 1.18, 0.96, 0.74, 0.5, 0.26, 0.06), count, lock, 0.07)
    if fringe:
        n = round(26 * face)
        for i in range(n):
            t = (i / (n - 1) - 0.5) * 2
            L.grow(t * 1.02 * face, 0.32 + 0.12 * abs(t), brow - 0.014 * abs(t) + L.r.uniform(-0.005, 0.004), lambda p: tangent(p, (t * 0.35, -1, 0.1)), 0.42, 0.0135, 0.0045, (0.004, 0.0125), 10, 0, 1, 0.8)
    return L


@make("hair-3", ground=False)
def bob(m):
    curtain(m, 7, 1.6, curl=1, face=1.18, top=0.1, brow=0.14).done(m)


@make("hair-4", ground=False)
def long(m):
    L = curtain(m, 9, 1.43, fringe=False)
    drapes(L, 1.5, 0.0)
    L.done(m)


def drapes(L, low, wave):
    """Two sides that open on the face, from a parting in the middle."""
    for s in (-1, 1):
        for i in range(3 if wave else 0, 8):
            t = i / 7
            path = [spot(s * 0.1, 0.5 - 0.62 * t, 0.002) if t < 0.8 else spot(s * 2.9, 0.62 * t - 0.5, 0.002)]
            for a, b in ((0.42, 0.62), (0.78, 0.86), (1.05, 1.1), (1.25, 1.34)):
                path.append(spot(s * (a + 0.55 * t), b - 0.18 * t, 0.0165 - 0.004 * t))
            z = path[-1]
            while z[2] > low + 0.012 * sin(i * 2.4):
                z = keep_out(z + np.array([-s * 0.0022 if z[2] < 1.66 else s * 0.001, 0.003, -0.026]), 0.0155)
                path.append(z)
            path = [np.array(p) + ([s * wave * sin(p[2] * 78 + t * 2), wave * 0.6 * cos(p[2] * 78), 0] if k > 3 else [0, 0, 0]) for k, p in enumerate(path)]
            L.add(path, 0.0165, 0.0046, k=5)


def smooth(path, k=3):
    p = [np.asarray(q, float) for q in path]
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for s in range(k):
            t = s / k
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-1]]


@make("hair-5", ground=False)
def waves(m):
    L = curtain(m, 11, 1.45, wave=0.0085, turns=2.6, fringe=False, wide=0.0165, count=22)
    drapes(L, 1.52, 0.009)
    L.done(m)


def strands_from(L, at, low, spread, n, wave=0.0, turns=4, out=(0, 1, 0.1), wide=0.013):
    """A bunch of hair that starts from a tie."""
    at = np.asarray(at, float)
    for i in range(n):
        a = i / n * tau
        off = np.array([cos(a), 0, sin(a)]) * spread * (0.35 if i % 3 == 0 else 1)
        p, d, path = at + off * 0.4, unit(np.asarray(out, float) + off * 7), []
        long = (at[2] - low) * L.r.uniform(0.92, 1.12) + 0.05
        for k in range(12):
            t = k / 11
            path.append(p + np.array([wave * sin(t * turns * pi + a), 0, 0]) * t)
            d = unit(d * (1 - 0.42 * t ** 0.6) + DOWN * 0.42 * t ** 0.6)
            p = p + d * long / 11
            p = keep_out(p, 0.02 + 0.01 * sin(a))
        L.add(path, wide, wide * 0.42, face=lambda q, o=off: unit(o + np.array([0, 0.012, 0])))


@make("hair-6", ground=False)
def tail(m):
    cap(m)
    L = Locks(13)
    knot = (0, 0.128, 1.762)
    comb(L, knot, (2.0, 1.75, 1.5, 1.25, 1.0, 0.75, 0.5), 27)
    strands_from(L, (0, 0.134, 1.765), 1.5, 0.018, 13, 0.006)
    for s in (-1, 1):
        L.grow(s * 0.66, 1.0, 0.1, lambda p: tangent(p, (s * 0.7, -0.35, -0.8)) + outward(p) * 0.2, 0.5, 0.0055, 0.003, (0.008, 0.015), 9, 0.003)
    L.done(m)
    m.ring(0.0185, 0.0068, (0, 0.131, 1.764 + Z), "#ffffff", "trim", 20, 8, (68, 0, 0))


@make("hair-7", ground=False)
def bun(m):
    cap(m)
    L = Locks(15)
    comb(L, (0, 0.085, 1.79), (2.0, 1.75, 1.5, 1.25, 1.0, 0.75, 0.5), 27)
    top = np.array([0, 0.098, 1.824])
    axis = unit([0, 0.5, 1])
    u = np.array([1.0, 0, 0])
    v = np.cross(axis, u)
    for i in range(15):
        a0, tilt = i / 15 * tau, 0.5 + 0.35 * sin(i * 2.1)
        path = []
        for k in range(9):
            t = k / 8
            a = a0 + t * 2.2
            r = 0.04 * sin(0.32 + t * 1.9 * 0.9)
            path.append(top + (u * cos(a) + v * sin(a)) * r + axis * (0.034 * cos(0.35 + t * 2.4) * (0.7 + 0.3 * tilt)))
        L.add(path, lambda t: 0.0125 * (1 - 0.35 * t), 0.0068, face=lambda q: unit(q - top))
    for s, a, long in ((-1, 0.55, 0.125), (1, 0.62, 0.11), (-1, 1.32, 0.075), (1, 1.28, 0.08)):
        L.grow(s * a, 0.92, long, lambda p: tangent(p, (s * 0.8, -0.4, -0.7)) + outward(p) * 0.25, 0.5, 0.006, 0.0032, (0.008, 0.016), 10, 0.0035)
    L.done(m)
    clay.model(m, lambda p: egg(p, top + [0, 0, Z], (0.036, 0.036, 0.031)), (-0.05, 0.04, 0.2), (0.05, 0.16, 0.32), 0.006, 300, "#8d8d8d", "hair", wear=0)
    m.ring(0.0265, 0.0065, (0, 0.086, 1.796 + Z), "#ffffff", "trim", 22, 8, (-26, 0, 0))


def plait(L, path, wide):
    """Three strands, each passing over the next."""
    path = smooth(path, 5)
    n = len(path)
    for s in range(3):
        own = []
        for i, p in enumerate(path):
            t = i / (n - 1)
            a = t * n * 0.42 + s * tau / 3
            d = unit(path[min(i + 1, n - 1)] - path[max(0, i - 1)])
            side = unit(np.cross(d, [0, 1, 0.01]))
            back = np.cross(side, d)
            w = wide * (1 - 0.42 * t)
            own.append(p + side * sin(a) * w * 0.62 + back * sin(2 * a) * w * 0.4)
        L.add(own, lambda t: wide * 0.62 * (1 - 0.42 * t), lambda t: wide * 0.5 * (1 - 0.42 * t), face=(0, 1, 0.2), tone=0.9 + s * 0.08)


@make("hair-8", ground=False)
def braid(m):
    cap(m)
    L = Locks(17)
    comb(L, (0, 0.122, 1.652), (2.0, 1.75, 1.5, 1.25, 1.0, 0.75, 0.5, 0.25), 26)
    plait(L, [(0, 0.118, 1.665), (0.004, 0.137, 1.62), (0.018, 0.12, 1.56), (0.05, 0.085, 1.505), (0.085, 0.02, 1.483), (0.097, -0.06, 1.44), (0.096, -0.108, 1.37), (0.09, -0.122, 1.3)], 0.021)
    for s in (-1, 1):
        L.grow(s * 0.55, 0.95, 0.12, lambda p: tangent(p, (s * 0.8, -0.35, -0.7)) + outward(p) * 0.2, 0.5, 0.0058, 0.0032, (0.008, 0.015), 9, 0.003)
    L.done(m)
    m.ring(0.0105, 0.005, (0.09, -0.121, 1.312 + Z), "#ffffff", "trim", 16, 7, (12, 0, 0))
    L = Locks(18)
    for i in range(5):
        a = i / 5 * tau
        L.add([(0.09 + cos(a) * 0.004, -0.122 + sin(a) * 0.004, 1.308), (0.09 + cos(a) * 0.011, -0.124 + sin(a) * 0.009, 1.285), (0.089 + cos(a) * 0.007, -0.124 + sin(a) * 0.006, 1.258)], 0.0065, 0.004, face=(cos(a), sin(a), 0))
    L.done(m)


@make("hair-9", ground=False)
def bunches(m):
    cap(m)
    L = Locks(19)
    for s in (-1, 1):
        knot = np.array([s * 0.098, 0.04, 1.735])

        def make_one(i, a, b, s=s, knot=knot):
            if bare(a, b) or spot(a, b)[0] * s < -0.003:
                return
            p = spot(a, b, 0.006)
            path = [keep_out(p + (knot - p) * t, 0.0075 + 0.003 * sin(t * pi)) for t in (k / 7 for k in range(8))]
            if np.linalg.norm(knot - p) > 0.025:
                L.add(path, lambda t: 0.0125 * min(1, 0.1 + t * 6) * (1 - 0.55 * t), lambda t: 0.0042 * min(1, 0.3 + t * 5))
        rows(L, (1.95, 1.7, 1.45, 1.2, 0.95, 0.7, 0.45, 0.2), 27, make_one)
        strands_from(L, knot + [s * 0.008, 0.002, 0.002], 1.53, 0.017, 11, 0.007, 4, (s * 1.0, 0.1, 0.25))
    for i in range(9):
        t = (i / 8 - 0.5) * 2
        L.grow(t * 0.5, 0.36, 0.1, lambda p: tangent(p, (t * 0.3, -1, 0.1)), 0.42, 0.0115, 0.0045, (0.007, 0.012), 8, 0, 1, 0.8)
    L.done(m)
    for s in (-1, 1):
        m.ring(0.0155, 0.0062, (s * 0.101, 0.041, 1.736 + Z), "#ffffff", "trim", 18, 8, (0, s * 78, 0))


@make("hair-10", ground=False)
def curls(m):
    """Coils, one next to the other."""
    cap(m, 0.0125, "#b5b5b5")
    L = Locks(21)

    def coil(i, a, b):
        if bare(a, b) and not (abs(a) > 1.2 and b < 1.75) and i >= 0:
            return
        p, o = spot(a, b, 0.004), outward(spot(a, b))
        o = unit(o + np.array([0, 0.05, 0.18]) + [L.r.uniform(-0.22, 0.22) for _ in range(3)])
        u = unit(np.cross(o, [0.3, 0.2, 1]))
        v = np.cross(o, u)
        long, r, turn, start = L.r.uniform(0.036, 0.052) * (0.72 if b > 1.5 else 1), L.r.uniform(0.0085, 0.0115), 2.1, L.r.uniform(0, tau)
        path = []
        for k in range(12):
            t = k / 11
            e = start + t * turn * tau
            path.append(p + o * long * t + (u * cos(e) + v * sin(e)) * r * (0.75 + 0.45 * sin(t * pi)))
        L.add(path, lambda t: 0.0072 * (1 - 0.35 * t), lambda t: 0.0062 * (1 - 0.35 * t), face=lambda q, p=p, o=o: unit(q - p - o * ((q - p) @ o)), k=4)
    rows(L, (1.98, 1.79, 1.6, 1.41, 1.22, 1.03, 0.84, 0.65, 0.46, 0.27, 0.08), 23, coil)
    for i in range(13):
        t = (i / 12 - 0.5) * 2
        coil(-1, t * 1.02, 1.0 - 0.02 * abs(t))
    L.done(m)


@make("hair-11", ground=False)
def crest(m):
    L = Locks(23)
    for i in range(23):
        t = i / 22
        b = -1.02 + t * 2.75
        a, bb = (0, -b) if b < 0 else (pi, b)
        for s in (-1, 0, 1):
            p = spot(a, bb, 0.0)
            p = C + unit((p - C) / R + [s * 0.13, 0, 0]) * R
            up = outward(p) + np.array([s * 0.08, 0.55, 0.15])
            h = (0.075 if s == 0 else 0.055) * (0.72 + 0.4 * sin(min(1, t * 1.3) * pi)) * L.r.uniform(0.88, 1.1)
            q = [p + unit(up) * h * k / 6 + np.array([0, 0.018, -0.006]) * (k / 6) ** 2 for k in range(7)]
            L.add(q, 0.0115, 0.0062, face=(0.3 * s, -1, 0.2))
    L.done(m)


@make("hair-12", ground=False)
def undercut(m):
    """Long on top, thrown aside; nothing on the sides."""
    cap(m, 0.0045, sides=False)
    L = Locks(25)
    for i in range(16):
        t = i / 15
        for w in range(3):
            x = 0.046 - w * 0.03
            root = np.array([x, -0.062 + t * 0.125, 1.8])
            p = C + (root - C) / np.linalg.norm((root - C) / R)
            d, path = unit([-1, -0.75 + 1.1 * t, 0.75 - 0.2 * w]), [p]
            long = (0.135 - 0.02 * w - 0.03 * t) * L.r.uniform(0.92, 1.08)
            for k in range(1, 10):
                u = k / 9
                d = unit(d * (1 - 0.36 * u) + np.array([-0.05, 0, -1]) * 0.36 * u)
                p = keep_out(p + d * long / 9, 0.007 + (0.026 - 0.006 * w) * sin(min(1, u * 1.4) * pi / 2))
                path.append(p)
            L.add(path, 0.0135, 0.0065)
    L.done(m)


@make("hair-13", ground=False)
def dreads(m):
    cap(m)
    L = Locks(27)

    def rope(i, a, b):
        if bare(a, b) or abs(a) < 0.45 and b > 0.75:
            return
        low = 1.5 - 0.05 * (abs(a) > 1.9)
        long = max(0.06, spot(a, b)[2] - low + 0.03) * L.r.uniform(0.85, 1.12)
        way = lambda p: tangent(p, (0.55 * np.sign(p[0] or 1), 0.55, -0.6)) + outward(p) * 0.3
        L.grow(a, b, long, way, 0.6, lambda t: 0.0068 * (1 + 0.13 * sin(t * 40 + a * 9)) * (1 - 0.3 * t), lambda t: 0.0068 * (1 + 0.13 * sin(t * 40 + a * 9)) * (1 - 0.3 * t), (0.007, 0.013 + 0.008 * (1.9 - b)), 15, 0.004, 2, k=6)
    rows(L, (1.75, 1.5, 1.25, 1.0, 0.75, 0.5, 0.25), 19, rope)
    L.done(m)
    r = rnd(4)
    for i in range(7):
        a = 1.4 + i * 0.55
        m.ring(0.0078, 0.0024, (sin(a) * 0.108, 0.03 - cos(a) * 0.1, 1.585 + Z + r.uniform(-0.03, 0.03)), "#d8b070", "metal", 14, 6)


@make("hair-14", ground=False)
def slick(m):
    """Combed back, and it stays there."""
    cap(m)
    L = Locks(29)

    def lock(i, a, b):
        if bare(a, b):
            return
        L.grow(a, b, 0.085 if b < 1.2 else 0.06, lambda p: tangent(p, (0, 1, 0.1 if b < 0.9 and abs(a) < 1.5 else -0.3)) + outward(p) * (0.16 if abs(a) < 1.0 and b > 0.5 else 0.0), 0.2, 0.0115, 0.004, (0.003, 0.0075 + (0.0065 if abs(a) < 1 else 0)), 9)
    rows(L, (2.0, 1.76, 1.52, 1.28, 1.04, 0.8, 0.56, 0.32), 27, lock)
    L.done(m)


# --- Beards ------------------------------------------------------------------------------
def on_skin(p, off=0.001):
    """The nearest place on the face itself."""
    from people import face as skull
    p = np.array(p, np.float32)[None]
    for _ in range(5):
        p = p - clay.gradient(skull, p) * (clay.field(skull, p) - off)[:, None]
    return p[0].astype(float)


def chin_line(t):
    """Along the jaw: -1 and 1 are under the ears, 0 is the chin."""
    s, t = (1 if t >= 0 else -1), abs(t)
    p = smooth([(0, -0.094, 1.5525), (0.026, -0.084, 1.555), (0.05, -0.056, 1.572), (0.072, -0.02, 1.596), (0.079, -0.006, 1.632)], 6)
    k = t * (len(p) - 1)
    i = min(len(p) - 2, int(k))
    q = p[i] + (p[i + 1] - p[i]) * (k - i)
    return on_skin((q[0] * s, q[1], q[2]))


def moustache(L, long=0.031, droop=0.35, wide=0.0062):
    for s in (-1, 1):
        for i in range(7):
            t = i / 6
            p = np.array([s * (0.0015 + 0.0195 * t), -0.0985 + 0.0095 * t * t, 1.6045 - 0.0035 * t])
            d, path = unit([s * (0.75 + 0.35 * t), 0.18 + 0.4 * t, -droop - 0.12 * t]), []
            for k in range(6):
                path.append(p + np.array([0, -0.0035 * sin(k / 5 * pi), 0]))
                p = p + d * long * (1 - 0.45 * t) / 5
                d = unit(d + [0, 0.05, -0.07])
            L.add(path, wide, 0.0042, face=(s * 0.35, -1, 0.15))


def beard(m, seed, long, reach=1.0, layers=4, chin=1.0, wide=0.0085):
    from people import face as skull

    def f(p):
        # The jaw itself, a little larger, thinner towards its edges.
        q = p + np.array([0, 0, -Z], np.float32)
        x = np.abs(q[:, 0])
        top = np.where(x < 0.029, 1.5765, 1.5765 + (x - 0.029) * 1.3) - (0 if reach > 0.8 else np.maximum(x - 0.02, 0) * 3)
        depth = np.minimum(top - q[:, 2], 0.012 - q[:, 1])
        return np.maximum(skull(q) - 0.0036 * step(-0.004, 0.012, depth) + 0.0012, np.maximum(1.536 - q[:, 2] - x * 0.4, -depth - 0.004))
    clay.model(m, f, (-0.09, -0.125, -0.06), (0.09, 0.03, 0.14), 0.0036, 2400, "#a8a8a8", "beard", wear=0)
    L = Locks(seed)
    for i in range(layers):
        n = int(27 * reach) - i
        for j in range(n):
            t = ((j + 0.5 * (i % 2)) / (n - 1) - 0.5) * 2 * reach
            p = on_skin(chin_line(np.clip(t, -1, 1) * 0.94) + np.array([0, 0, 0.003 + i * (0.0072 if abs(t) < 0.35 else 0.0056)]))
            o = unit([p[0] * 1.2, p[1] - 0.01 if p[1] < 0 else 0, 0.02])
            p = p + o * 0.0015
            l = (0.016 + (long - 0.016) * max(0, 1 - 1.15 * abs(t))) * (1 - 0.1 * i) * L.r.uniform(0.86, 1.12) * (chin if abs(t) < 0.3 else 1)
            d, path = unit(o * 0.55 + DOWN + [-p[0] * 2.5, 0, 0]), []
            for k in range(6):
                path.append(p.copy())
                p = p + d * l / 5
                d = unit(d + DOWN * 0.22 + np.array([-p[0] * 2.2, 0, 0]))
            L.add(path, wide, 0.0048, face=o)
    # Up the cheeks to the hair.
    for s in (-1, 1) if reach > 0.8 else ():
        for i in range(12):
            t = 0.5 + (i % 6) / 5 * 0.42
            p = on_skin(chin_line(s * t) + np.array([0, -0.001, 0.0195 + 0.0075 * (i // 6)]))
            o = unit([p[0], min(0, p[1]) * 0.7, 0])
            q = p + o * 0.001
            L.add([q + o * 0.0028 * sin(k / 5 * pi) + np.array([-s * 0.0006, -0.0015, -0.0052]) * k * 0.75 for k in range(6)], 0.0078, 0.003, face=o)
    return L


@make("beard-2", ground=False)
def only_moustache(m):
    L = Locks(31)
    moustache(L, 0.037, 0.2, 0.0068)
    L.done(m, surface="beard")


@make("beard-3", ground=False)
def goatee(m):
    L = beard(m, 33, 0.034, 0.34, 4)
    moustache(L, 0.027, 0.55, 0.0052)
    L.done(m, surface="beard")


@make("beard-4", ground=False)
def short_beard(m):
    L = beard(m, 35, 0.024, 1.0, 5)
    moustache(L, 0.029, 0.5)
    L.done(m, surface="beard")


@make("beard-5", ground=False)
def long_beard(m):
    L = beard(m, 37, 0.085, 1.0, 5, 1.45, 0.0105)
    moustache(L, 0.045, 0.45, 0.0075)
    L.done(m, surface="beard")


# --- What sits on a head -------------------------------------------------------------------
def hood_of(p, off):
    return egg(p + np.array([0, 0, -Z], np.float32), C, R + off)


@make("hat-1", ground=False)
def beanie(m):
    """Knitted, with its edge turned up."""
    q = lambda p: p + np.array([0, 0, -Z], np.float32)
    lean = lambda p: q(p)[:, 2] - 0.16 * q(p)[:, 1]
    wool = lambda p: np.maximum(fuse(0.03, egg(q(p), C + [0, 0.006, 0.004], R + 0.013), egg(q(p), (0, 0.045, 1.79), (0.05, 0.055, 0.04)), egg(q(p), (0, -0.031, 1.718), (0.077, 0.071, 0.071))), 1.722 - lean(p))
    edge = lambda p: fuse(0.004, np.maximum(np.abs(egg(q(p), C + [0, 0.003, 0], R + 0.0145)) - 0.0045, np.abs(lean(p) - 1.732) - 0.0155))
    rib = lambda p, n: 0.0013 * np.sin(np.arctan2(p[:, 0], p[:, 1] - 0.02) * 62)
    clay.model(m, wool, (-0.12, -0.12, 0.1), (0.12, 0.16, 0.31), 0.0045, 3200, "#ffffff", "hat", wear=0.3, sculpt=rib)
    clay.model(m, edge, (-0.12, -0.13, 0.1), (0.12, 0.16, 0.26), 0.004, 3000, "#ffffff", "hat", wear=0.4, sculpt=rib)
    m.box((0.026, 0.004, 0.018), (0, -0.106, 1.707 + Z), "#ffffff", "trim", 0.003, (-10, 0, 0))


@make("hat-2", ground=False)
def peaked(m):
    """A cap with a peak, and a number nobody remembers."""
    q = lambda p: p + np.array([0, 0, -Z], np.float32)
    crown = lambda p: np.maximum(egg(q(p), C + [0, 0.002, 0.002], R + [0.0115, 0.0115, 0.016]), 1.736 - q(p)[:, 2] + 0.1 * q(p)[:, 1])
    seams = lambda p, n: -0.0011 * np.exp(-(np.abs(np.sin(np.arctan2(p[:, 0], p[:, 1] - 0.02) * 3)) / 0.05) ** 2)
    clay.model(m, crown, (-0.12, -0.12, 0.12), (0.12, 0.15, 0.3), 0.0045, 2600, "#ffffff", "hat", wear=0.4, sculpt=seams)
    def peak(p):
        a = q(p)
        disc = np.sqrt((a[:, 0] / 0.94) ** 2 + (a[:, 1] + 0.062) ** 2) - 0.088
        sheet = np.abs(a[:, 2] - 1.7365 + 1.9 * a[:, 0] ** 2 + np.maximum(-0.08 - a[:, 1], 0) * 0.2) - 0.0026
        return fuse(0.002, np.maximum(np.maximum(disc, sheet), a[:, 1] + 0.055))
    clay.model(m, peak, (-0.11, -0.17, 0.14), (0.11, -0.03, 0.2), 0.0028, 1500, "#ffffff", "trim", wear=0.4)
    m.lathe([(0, 0.006), (0.006, 0.005), (0.0075, 0)], (0, 0.018, 1.814 + Z), "#ffffff", "trim", 14)
    m.box((0.044, 0.004, 0.026), (0, -0.1085, 1.752 + Z), "#ffffff", "trim", 0.003, (-14, 0, 0))


@make("hat-3", ground=False)
def band(m):
    """A strip of cloth, knotted at the back."""
    q = lambda p: p + np.array([0, 0, -Z], np.float32)
    strip = lambda p: np.maximum(np.abs(egg(q(p), C + [0, 0.004, 0], R + 0.0178)) - 0.0028, np.abs(q(p)[:, 2] - 0.2 * q(p)[:, 1] * -1 - 1.728) - 0.0135)
    clay.model(m, strip, (-0.12, -0.13, 0.1), (0.12, 0.15, 0.23), 0.0036, 2600, "#ffffff", "hat", wear=0.4, sculpt=lambda p, n: 0.0011 * np.sin(p[:, 2] * 640 + np.sin(p[:, 0] * 40) * 2))
    m.ball(0.0135, (0, 0.138, 1.7 + Z), "#ffffff", "hat", 14, (1.1, 0.8, 0.9))
    for s, long in ((-1, 0.115), (1, 0.09)):
        m.tube([(s * 0.004, 0.139, 1.698 + Z), (s * 0.02, 0.152, 1.67 + Z), (s * 0.026, 0.146, 1.64 + Z), (s * 0.03, 0.137, 1.7 - long + Z)], [0.007, 0.012, 0.013, 0.011], "#ffffff", "hat", 8, 4, flat=0.25)


@make("hat-4", ground=False)
def brimmed(m):
    """Wide, felted, and older than its owner."""
    q = lambda p: p + np.array([0, 0, -Z], np.float32)
    def felt(p):
        a = q(p)
        crown = np.maximum(egg(a, C + [0, 0.002, 0.012], R + [0.011, 0.012, 0.028]), 1.742 - a[:, 2])
        crown = carve(0.025, crown, limb(a, (0, -0.07, 1.852), (0, 0.075, 1.846), 0.018, 0.016))
        r = np.sqrt((a[:, 0] / 0.92) ** 2 + (a[:, 1] - 0.018) ** 2)
        lift = 1.746 + 0.32 * np.maximum(np.abs(a[:, 0]) - 0.1, 0) - 0.12 * np.maximum(-a[:, 1] - 0.08, 0) + 0.003 * np.sin(np.arctan2(a[:, 0], a[:, 1]) * 3)
        brim = np.maximum(np.maximum(np.abs(a[:, 2] - lift) - 0.0028, r - 0.176), 0.07 - r)
        return fuse(0.012, crown, brim)
    clay.model(m, felt, (-0.19, -0.2, 0.14), (0.19, 0.22, 0.32), 0.0046, 5200, "#ffffff", "hat", wear=0.6, sculpt=lambda p, n: 0.0007 * mottle(p, 60))
    m.lathe([(0.0945, 0.0), (0.0975, 0.002), (0.0975, 0.02), (0.0945, 0.022)], (0, 0.02, 1.7515 + Z), "#ffffff", "trim", 40, scale=(1, 1.2, 1))
    m.tube([(0.094, 0.0, 1.765 + Z), (0.108, 0.02, 1.8 + Z), (0.112, 0.05, 1.84 + Z)], [0.0015, 0.0085, 0.001], "#e8e2d2", "cloth", 7, 5, flat=0.2)


@make("hat-5", ground=False)
def headset(m):
    """Two shells and an arch: they still catch something, some nights."""
    arc = [(sin(a) * 0.1085, 0.012, 1.7 + cos(a) * 0.1265 + Z) for a in (-1.62 + i / 12 * 3.24 for i in range(13))]
    m.tube(arc, 0.0085, "#ffffff", "hat", 10, 2, flat=0.42)
    m.tube([(x * 0.985, y, (z - Z - 1.7) * 0.985 + 1.7 + Z) for x, y, z in arc[3:-3]], 0.0105, "#2c2b2e", "rubber", 10, 2, flat=0.5)
    for s in (-1, 1):
        m.lathe([(0, 0.022), (0.021, 0.021), (0.03, 0.013), (0.032, 0.004), (0.03, 0)], (s * 0.092, 0.006, 1.652 + Z), "#ffffff", "hat", 26, (0, s * 90, 0))
        m.lathe([(0.018, 0.012), (0.033, 0.01), (0.035, 0.003), (0.032, -0.006), (0.02, -0.007)], (s * 0.088, 0.006, 1.652 + Z), "#2c2b2e", "rubber", 24, (0, s * 90, 0))
        m.lathe([(0, 0.003), (0.009, 0.002), (0.01, 0)], (s * 0.113, 0.006, 1.652 + Z), "#ffffff", "trim", 18, (0, s * 90, 0))
    m.tube([(0.1, -0.012, 1.638 + Z), (0.088, -0.062, 1.6 + Z), (0.055, -0.103, 1.583 + Z)], 0.0026, "#2c2b2e", "rubber", 6, 5)
    m.ball(0.0075, (0.051, -0.107, 1.582 + Z), "#2c2b2e", "rubber", 12, (1.3, 1, 1))


@make("hat-6", ground=False)
def flowers(m):
    """A crown of white flowers. They all have five petals."""
    r = rnd(41)
    n = 17
    twist = lambda i, k: C + [0, 0.002, 0] + np.array([sin(i) * (R[0] + 0.02), -cos(i) * (R[1] + 0.018), 0.038 - 0.02 * -cos(i) * -1 + 0.003 * sin(i * 9 + k)])
    for k in (0, 2.1):
        m.tube([tuple(twist(i / 26 * tau, k) + [0, 0, Z]) for i in range(27)], 0.0035, "#5f7a3a", "cloth", 6, 1, caps=False)
    for i in range(n):
        a = i / n * tau + r.uniform(-0.08, 0.08)
        p = twist(a, 0)
        o = unit(outward(p) + [0, 0, 0.35])
        u = unit(np.cross(o, [0.2, 0.1, 1]))
        v = np.cross(o, u)
        big = r.uniform(0.75, 1.15) if i % 3 else 1.35
        bm = bmesh.new()
        for j in range(5):
            e = j / 5 * tau + r.uniform(-0.1, 0.1)
            d, w = u * cos(e) + v * sin(e), -u * sin(e) + v * cos(e)
            pts = [p + o * 0.004, p + d * 0.0062 * big + w * 0.0055 * big + o * 0.0065, p + d * 0.0125 * big + w * 0.0042 * big + o * 0.0062, p + d * 0.0148 * big + o * 0.0048, p + d * 0.0125 * big - w * 0.0042 * big + o * 0.0062, p + d * 0.0062 * big - w * 0.0055 * big + o * 0.0065]
            top = [bm.verts.new(tuple(q + [0, 0, Z])) for q in pts]
            low = [bm.verts.new(tuple(q - o * 0.0012 + [0, 0, Z])) for q in pts]
            bm.faces.new(top)
            bm.faces.new(low[::-1])
            for x in range(6):
                bm.faces.new((top[x], low[x], low[(x + 1) % 6], top[(x + 1) % 6]))
        m.add(bm, "#ffffff", "trim", soft=True, wear=0)
        m.ball(0.0034 * big, tuple(p + o * 0.0062 + [0, 0, Z]), "#e0a83a", "cloth", 8)
        if i % 2:
            q = p + v * 0.012
            m.tube([tuple(q + [0, 0, Z]), tuple(q + o * 0.006 + u * 0.012 + [0, 0, Z]), tuple(q + o * 0.004 + u * 0.026 + [0, 0, Z])], [0.001, 0.0062, 0.0008], "#6c8a42", "cloth", 6, 4, flat=0.25)


# --- Glasses and rings -----------------------------------------------------------------------
SURFACES["lens"] = (0.06, 0.0, 0, 0)


def arms(m, tint, surface, z=1.6665, x=0.0605, y=-0.083):
    for s in (-1, 1):
        m.tube([(s * x, y, z + Z), (s * 0.079, -0.045, z + 0.001 + Z), (s * 0.0855, 0.0, z + Z), (s * 0.0865, 0.017, z - 0.008 + Z)], 0.0016, tint, surface, 6, 4)


def rims(m, shape, tint, surface, thick=0.0018, y=-0.1005, tilt=9):
    for s in (-1, 1):
        pts = [(s * 0.034 + px, py, 1.6605 + pz + Z) for px, py, pz in ((x * cos(math.radians(tilt)), y + s * x * sin(math.radians(tilt)) * s * s + abs(x) * 0 + (s * x) * 0.16, z) for x, z in shape(s))]
        m.tube(pts + pts[:1], thick, tint, surface, 7, 2, caps=False)
    m.tube([(-0.0135, y - 0.0025, 1.665 + Z), (0, y - 0.0065, 1.668 + Z), (0.0135, y - 0.0025, 1.665 + Z)], thick, tint, surface, 7, 4)


@make("glasses-1", ground=False)
def round_ones(m):
    rims(m, lambda s: [(cos(a) * 0.0205, sin(a) * 0.0195) for a in (i / 22 * tau for i in range(22))], "#d8b070", "metal")
    arms(m, "#d8b070", "metal", x=0.0545, y=-0.0965)


@make("glasses-2", ground=False)
def square_ones(m):
    rims(m, lambda s: [(0.0225 * np.sign(cos(a)) * abs(cos(a)) ** 0.38, 0.0165 * np.sign(sin(a)) * abs(sin(a)) ** 0.38 + (0.002 if sin(a) > 0 else 0)) for a in (i / 28 * tau + 0.05 for i in range(28))], "#26221f", "rubber", 0.0027)
    arms(m, "#26221f", "rubber", x=0.0565, y=-0.0965)


def goggles(m, z, y, pitch):
    place = lambda p: tuple(np.array([p[0], y + p[1] * cos(pitch) - p[2] * sin(pitch), z + p[1] * sin(pitch) + p[2] * cos(pitch)]))
    for s in (-1, 1):
        for prof, tint, surf in (([(0.0165, 0.013), (0.0215, 0.0125), (0.0225, 0.004), (0.0235, -0.008), (0.021, -0.012)], "#d8b070", "metal"), ([(0, 0.0098), (0.012, 0.0095), (0.0172, 0.008)], "#ffffff", "lens"), ([(0.0212, -0.009), (0.0262, -0.011), (0.0275, -0.018), (0.022, -0.02)], "#2c2b2e", "rubber")):
            m.lathe(prof, place((s * 0.0315, 0, 0)), {"lens": "#1c2a2c"}.get(surf, tint), surf, 26, (90 + math.degrees(pitch) - 0, 0, s * 9))
        for k in range(8):
            a = k / 8 * tau
            m.cyl(0.0014, 0.0016, place((s * 0.0315 + cos(a) * 0.0195, -0.0128, sin(a) * 0.0195)), "#8f8a80", "metal", 6, 0.0003, rot=(90 + math.degrees(pitch), 0, 0))
    m.tube([place((-0.012, -0.002, 0.003)), place((0, -0.005, 0.004)), place((0.012, -0.002, 0.003))], 0.0032, "#d8b070", "metal", 8, 3)


def strap(m, tilt, z, off=0.012, front=-0.089):
    pts = []
    for i in range(29):
        a = 0.85 + i / 28 * (tau - 1.7)
        pts.append((sin(a) * (R[0] + off), C[1] - cos(a) * (R[1] + off), z + Z + tilt * -cos(a) * -1))
    side = lambda s: (s * 0.0555, front, pts[0][2])
    m.tube([side(1), *pts, side(-1)], 0.0026, "#ffffff", "gloves", 8, 1, flat=3.2)


@make("glasses-3", ground=False)
def welder(m):
    goggles(m, 1.661 + Z, -0.0965, 0)
    strap(m, -0.012, 1.675, 0.015)


@make("glasses-4", ground=False)
def raised(m):
    goggles(m, 1.7365 + Z, -0.101, -0.52)
    strap(m, -0.006, 1.732, 0.017, -0.092)


@make("glasses-5", ground=False)
def patch(m):
    q = lambda p: p + np.array([0, 0, -Z], np.float32)
    f = lambda p: np.maximum(np.abs(egg(q(p), (-0.034, -0.068, 1.66), 0.0265)) - 0.0012, np.maximum(np.sqrt(((q(p)[:, 0] + 0.0345) / 0.0225) ** 2 + ((q(p)[:, 2] - 1.6605) / 0.0195) ** 2) * 0.02 - 0.02, q(p)[:, 1] + 0.074))
    clay.model(m, f, (-0.07, -0.11, 0.07), (0.0, -0.05, 0.13), 0.0014, 1300, "#2a2522", "gloves", wear=0.5)
    pts = [(-0.022, -0.0985, 1.676 + Z), (0.0, -0.0995, 1.697 + Z), (0.035, -0.0905, 1.7235 + Z), (0.068, -0.05, 1.735 + Z), (0.0905, 0.015, 1.725 + Z), (0.075, 0.09, 1.7 + Z), (0, 0.128, 1.672 + Z), (-0.07, 0.092, 1.66 + Z), (-0.0905, 0.02, 1.676 + Z), (-0.079, -0.034, 1.668 + Z), (-0.054, -0.0785, 1.665 + Z)]
    m.tube(pts, 0.0028, "#2a2522", "gloves", 6, 4, flat=0.5)


@make("rings-1", ground=False)
def studs(m):
    for s in (-1, 1):
        for z, y, r in ((1.6275, -0.0085, 0.0034), (1.672, 0.024, 0.0024)):
            m.ball(r, (s * 0.0905, y, z + Z), "#d8b070", "metal", 12)


@make("rings-2", ground=False)
def hoops(m):
    for s in (-1, 1):
        m.ring(0.0135, 0.0014, (s * 0.0915, -0.007, 1.6125 + Z), "#d8b070", "metal", 26, 7, (82, 0, 90))
        m.ring(0.0048, 0.0011, (s * 0.0935, 0.026, 1.669 + Z), "#d8b070", "metal", 16, 6, (80, 0, 70))


@make("rings-3", ground=False)
def drops(m):
    for s in (-1, 1):
        m.ring(0.0035, 0.0009, (s * 0.0905, -0.0075, 1.6225 + Z), "#d8b070", "metal", 14, 6, (82, 0, 90))
        m.tube([(s * 0.0915, -0.0075, 1.619 + Z), (s * 0.0915, -0.0075, 1.604 + Z)], 0.0007, "#d8b070", "metal", 5, 1)
        m.lathe([(0, 0.0), (0.0052, 0.007), (0.0045, 0.013), (0.0012, 0.018), (0, 0.0185)], (s * 0.0915, -0.0075, 1.586 + Z), "#ffffff", "trim", 12)
