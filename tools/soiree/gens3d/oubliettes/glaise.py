"""De la glaise : des formes simples qu'on fond les unes dans les autres, puis une peau par-dessus.

Un modèle est une liste de morceaux (boules, os, blocs, lames, jupes, courbes). Chacun a son os, sa couleur, sa matière,
et `k`, la largeur sur laquelle il se fond dans ce qui est déjà là. On échantillonne le tout, on tend une peau (marching cubes),
on l'allège, puis on calcule pour chaque sommet la normale, le creux (ombre propre), l'arête, la couleur et le poids des os.
Repère : x à droite, y en haut, z vers l'avant ; en mètres.
"""
import json, struct
import numpy as np

MAT = {"peau": 1, "tissu": 2, "cuir": 3, "metal": 4, "os": 5, "bois": 6, "pierre": 7, "poil": 8, "ecaille": 9, "chair": 10, "plume": 11, "feuille": 12, "lueur": 13, "eau": 14, "terre": 15, "blocs": 16, "dalles": 17, "planches": 18, "papier": 19, "verre": 20, "or": 21, "brique": 22}
V = lambda *a: np.array(a, np.float32)


def rot(x=0.0, y=0.0, z=0.0):
    """Degrés ; z d'abord, puis x, puis y."""
    x, y, z = np.radians([x, y, z]); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return (np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])).astype(np.float32)


def vers(a, b):
    """La rotation qui porte y sur a→b."""
    d = np.asarray(b, np.float32) - np.asarray(a, np.float32); d = d / max(1e-6, np.linalg.norm(d)); u = V(0, 0, 1) if abs(d[2]) < 0.95 else V(1, 0, 0)
    x = np.cross(d, u); x /= np.linalg.norm(x); z = np.cross(x, d); return np.stack([x, d, z], 1).astype(np.float32)


# --- Un bruit doux, le même partout -------------------------------------------------------------------------------
_g = np.random.default_rng(11).random((32, 32, 32)).astype(np.float32)


def bruit(p):
    i = np.floor(p).astype(np.int32); f = p - i; f = f * f * (3 - 2 * f); i &= 31; j = (i + 1) & 31
    a, b, c = f[..., 0], f[..., 1], f[..., 2]; X, Y, Z, x, y, z = i[..., 0], i[..., 1], i[..., 2], j[..., 0], j[..., 1], j[..., 2]
    h = lambda q, r: (_g[X, q, r] * (1 - a) + _g[x, q, r] * a)
    return ((h(Y, Z) * (1 - b) + h(y, Z) * b) * (1 - c) + (h(Y, z) * (1 - b) + h(y, z) * b) * c) * 2 - 1


# --- Les distances -------------------------------------------------------------------------------------------------
_n = lambda q: np.sqrt((q * q).sum(-1))


def d_boule(p, r):
    r = np.asarray(r, np.float32)
    if r.ndim == 0: return _n(p) - r
    a = _n(p / r); b = _n(p / (r * r)); return a * (a - 1) / np.maximum(b, 1e-6)


def d_os(p, h, ra, rb):
    q = np.stack([np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2), p[..., 1]], -1); b = np.clip((ra - rb) / h, -0.999, 0.999); a = np.sqrt(1 - b * b); k = q[..., 0] * -b + q[..., 1] * a
    return np.where(k < 0, np.hypot(q[..., 0], q[..., 1]) - ra, np.where(k > a * h, np.hypot(q[..., 0], q[..., 1] - h) - rb, q[..., 0] * a + q[..., 1] * b - ra))


def d_bloc(p, h, r):
    q = np.abs(p) - (np.asarray(h, np.float32) - r); return _n(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r


def d_cone(p, h, ra, rb, r=0.0):
    """Un cône tronqué, posé en 0, haut de h."""
    x, y = np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2), p[..., 1] - h / 2; H = h / 2 - r; ra, rb = ra - r, rb - r
    k1x, k1y, k2x, k2y = rb, H, rb - ra, 2 * H; cax = x - np.minimum(x, np.where(y < 0, ra, rb)); cay = np.abs(y) - H
    t = np.clip(((k1x - x) * k2x + (k1y - y) * k2y) / max(1e-9, k2x * k2x + k2y * k2y), 0, 1); cbx = x - k1x + k2x * t; cby = y - k1y + k2y * t
    s = np.where((cbx < 0) & (cay < 0), -1.0, 1.0); return s * np.sqrt(np.minimum(cax * cax + cay * cay, cbx * cbx + cby * cby)) - r


def d_tore(p, R, r):
    return np.hypot(np.hypot(p[..., 0], p[..., 2]) - R, p[..., 1]) - r


class Morceau:
    """f : distance dans son repère ; c : centre ; m : rotation ; b : rayon au-delà duquel il ne compte pas."""
    def __init__(s, f, c, m, b, os="", t=(150, 140, 125), mat="tissu", k=0.02, creux=False, rug=0.0, fq=14.0, groupe=0, feu=0.0):
        s.f, s.c, s.m, s.b, s.os, s.t, s.mat, s.k, s.creux, s.rug, s.fq, s.groupe, s.feu = f, np.asarray(c, np.float32), m, b, os, t, mat, k, creux, rug, fq, groupe, feu
    def d(s, p):
        q = (p - s.c) @ s.m if s.m is not None else p - s.c; d = s.f(q)
        if s.rug: d = d + s.rug * bruit(p * s.fq + 7.3)
        return d
    def reflet(s, os):
        o = Morceau.__new__(Morceau); o.__dict__.update(s.__dict__); f, c, m = s.f, s.c * V(-1, 1, 1), s.m; o.c = c; g = m
        # Le miroir se fait dans le repère du monde.
        def h(p, f=f, m=m, c0=s.c, c1=c): q = p * V(-1, 1, 1); return f(q @ m if m is not None else q)
        o.f, o.m, o.os = h, None, os; return o


class Forme:
    def __init__(s, res=0.014, tris=9000, os=(), tri_min=0):
        s.l, s.res, s.tris, s.os = [], res, tris, [("racine", -1, 0, 0, 0)]; s.nom = {"racine": 0}; s.ici = "racine"; s.teinte = (150, 140, 125); s.mat = "tissu"; s.k = 0.02; s.g = 0
        for o in os: s.bone(*o)
    # --- Les os
    def bone(s, nom, pere, x, y, z): s.nom[nom] = len(s.os); s.os.append((nom, s.nom[pere], x, y, z)); return s
    def paire(s, nom, pere, x, y, z, seul=False): s.bone(nom + "D", pere if seul or pere + "D" not in s.nom else pere + "D", x, y, z); s.bone(nom + "G", pere if seul or pere + "G" not in s.nom else pere + "G", -x, y, z); return s
    # --- Ce qu'on tient en main pour la suite
    def avec(s, os=None, t=None, mat=None, k=None, g=None):
        if os is not None: s.ici = os
        if t is not None: s.teinte = t
        if mat is not None: s.mat = mat
        if k is not None: s.k = k
        if g is not None: s.g = g
        return s
    def _p(s, f, c, m, b, x):
        o = dict(os=s.ici, t=s.teinte, mat=s.mat, k=s.k, groupe=s.g); deux = x.pop("deux", False); g = x.pop("g", None); o.update(x)
        if g is not None: o["groupe"] = g
        if deux:
            base = o["os"]; o["os"] = base + "D" if base + "D" in s.nom else base
        elif o["os"] not in s.nom: o["os"] += "D"
        m1 = Morceau(f, c, m, b, **o); s.l.append(m1)
        if deux: s.l.append(m1.reflet(base + "G" if base + "G" in s.nom else base))
        return s
    # --- Les formes
    def boule(s, c, r, R=None, **x): return s._p(lambda p: d_boule(p, r), c, R, float(np.max(r)), x)
    def tige(s, a, b, ra, rb=None, **x): rb = ra if rb is None else rb; a, b = V(*a), V(*b); h = float(np.linalg.norm(b - a)); return s._p(lambda p: d_os(p, h, ra, rb), a, vers(a, b), h + max(ra, rb), x)
    def bloc(s, c, h, r=0.01, R=None, **x): return s._p(lambda p: d_bloc(p, h, r), c, R, float(np.linalg.norm(h)), x)
    def cone(s, a, b, ra, rb, r=0.005, **x): a, b = V(*a), V(*b); h = float(np.linalg.norm(b - a)); return s._p(lambda p: d_cone(p, h, ra, rb, r), a, vers(a, b), h + max(ra, rb), x)
    def tore(s, c, R0, r, R=None, **x): return s._p(lambda p: d_tore(p, R0, r), c, R, R0 + r, x)
    def lame(s, a, b, l, e, pointe=0.0, **x):
        """Plate, large de l, épaisse de e, qui finit en pointe (part de la longueur)."""
        a, b = V(*a), V(*b); h = float(np.linalg.norm(b - a)); w = x.pop("vers_", None); M = vers(a, b); e = max(e, s.res * 1.5)
        if w is not None: z = V(*w); y = M[:, 1]; xx = np.cross(y, z); xx /= np.linalg.norm(xx); M = np.stack([xx, y, np.cross(xx, y)], 1).astype(np.float32)
        def f(p):
            u = np.clip(p[..., 1] / h, 0, 1); L = l * np.where(u > 1 - pointe, np.sqrt(np.clip((1 - u) / max(pointe, 1e-6), 0.0004, 1)), 1.0) if pointe else l
            q = np.stack([np.abs(p[..., 0]) - L / 2, np.abs(p[..., 1] - h / 2) - h / 2, np.abs(p[..., 2]) - e / 2 * (1 - 0.45 * np.clip(np.abs(p[..., 0]) / (l / 2), 0, 1))], -1); return (_n(np.maximum(q, 0)) + np.minimum(q.max(-1), 0)) * 0.8
        return s._p(f, a, M, h + l, x)
    def jupe(s, a, b, ra, rb, ep=0.012, plis=0, amp=0.0, ouvert=0.0, aplati=1.0, dechire=0.0, **x):
        """Une étoffe tendue de a à b : creuse, plissée ; ouverte devant sur `ouvert` degrés ; en lambeaux dans le bas."""
        a, b = V(*a), V(*b); h = float(np.linalg.norm(b - a)); M = vers(a, b); ep = max(ep, s.res * 0.95)
        if True: z = V(0, 0, 1); y = M[:, 1]; xx = np.cross(y, z); xx /= max(1e-6, np.linalg.norm(xx)); M = np.stack([xx, y, np.cross(xx, y)], 1).astype(np.float32)
        def f(p):
            px, pz = p[..., 0], p[..., 2] / aplati; r = np.hypot(px, pz); an = np.arctan2(px, pz); u = np.clip(p[..., 1] / h, 0, 1); R = ra + (rb - ra) * u ** 0.8
            if plis: R = R + amp * u * np.sin(an * plis + 1.7 * np.sin(an * 2 + 1)) + amp * 0.5 * u * np.sin(an * (plis * 2 + 1))
            d = np.abs(r - R) * 0.8 - ep; bas = h - (dechire * h * (0.5 + 0.5 * np.sin(an * 11 + 2 * np.sin(an * 5))) if dechire else 0.0)
            d = np.maximum(d, np.maximum(-p[..., 1], p[..., 1] - bas))
            if ouvert: d = np.maximum(d, (np.radians(ouvert) / 2 - np.abs(an)) * r)
            return d
        return s._p(f, a, M, h + max(ra, rb) + amp, x)
    def courbe(s, pts, rs, n=5, os=None, **x):
        """Une corne, une queue, une tentacule : des os le long d'une ligne douce ; `os` : un par point, si on veut la plier."""
        P = np.array(pts, np.float32); rs = np.interp(np.linspace(0, len(P) - 1, (len(P) - 1) * n + 1), np.linspace(0, len(P) - 1, len(np.atleast_1d(rs))), np.atleast_1d(rs)) if np.ndim(rs) else np.full((len(P) - 1) * n + 1, rs)
        Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); C = []
        for i in range(len(P) - 1):
            a, b, c, d = Q[i:i + 4]
            for u in np.linspace(0, 1, n, endpoint=False): C.append(0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
        C.append(P[-1])
        for i in range(len(C) - 1): y = dict(x); (y.update(os=os[min(len(os) - 1, i // n)]) if os else None); s.tige(C[i], C[i + 1], float(rs[i]), float(rs[i + 1]), **y)
        return s
    # --- La peau
    def champ(s, p, qui=None):
        """La distance à l'ensemble ; les groupes se touchent sans se fondre."""
        D = {}
        for m in s.l:
            r = m.b + m.k + m.rug + 0.06; dd = p - m.c; loin = (np.abs(dd).max(-1) > r); g = D.setdefault(m.groupe, np.full(p.shape[:-1], 1.0, np.float32)); i = ~loin
            if not i.any(): continue
            d = m.d(p[i]).astype(np.float32); o = g[i]
            if m.creux: k = m.k; h = np.clip(0.5 - 0.5 * (o + d) / max(k, 1e-5), 0, 1); g[i] = o * (1 - h) - d * h + k * h * (1 - h)
            else: k = m.k; h = np.clip(0.5 + 0.5 * (o - d) / max(k, 1e-5), 0, 1); g[i] = o * (1 - h) + d * h - k * h * (1 - h)
        return np.minimum.reduce(list(D.values()))
    def grille(s, lo, hi, res, pas=96):
        n = np.maximum(2, np.ceil((hi - lo) / res).astype(int) + 1); ax = [lo[i] + res * np.arange(n[i], dtype=np.float32) for i in range(3)]; F = np.ones(n, np.float32)
        for x in range(0, n[0], pas):
            for y in range(0, n[1], pas):
                for z in range(0, n[2], pas):
                    sl = (slice(x, x + pas), slice(y, y + pas), slice(z, z + pas)); a = [ax[0][sl[0]], ax[1][sl[1]], ax[2][sl[2]]]; c = V(*[(q[0] + q[-1]) / 2 for q in a]); e = np.linalg.norm([(q[-1] - q[0]) / 2 for q in a])
                    # Rien par ici : inutile de compter.
                    pres = [m for m in s.l if np.linalg.norm(np.maximum(np.abs(m.c - c) - 0, 0)) < e + m.b * 1.8 + m.k + 0.1]
                    if not pres: continue
                    P = np.stack(np.meshgrid(*a, indexing="ij"), -1); t = s.l; s.l = pres; F[sl] = s.champ(P); s.l = t
        return F
    def maille(s):
        from skimage.measure import marching_cubes
        import fast_simplification as fs
        lo = np.min([m.c - m.b * 1.05 for m in s.l if not m.creux], 0) - 0.05; hi = np.max([m.c + m.b * 1.05 for m in s.l if not m.creux], 0) + 0.05
        if getattr(s, "boite", None): lo = np.maximum(lo, s.boite[0]); hi = np.minimum(hi, s.boite[1])
        # Une première passe grossière, pour ne pas compter le vide.
        g = max(s.res * 3.2, 0.03); F = s.grille(lo, hi, g); I = np.argwhere(F < g * 1.8)
        if len(I): lo2 = lo + (I.min(0) - 2) * g; hi2 = lo + (I.max(0) + 2) * g; lo, hi = np.maximum(lo, lo2), np.minimum(hi, hi2)
        F = s.grille(lo, hi, s.res); F = np.pad(F, 1, constant_values=1.0); v, f, _, _ = marching_cubes(F, 0.0, spacing=(s.res,) * 3); v = v.astype(np.float32) + lo - s.res; f = f.astype(np.int32)
        n = int(s.tris * getattr(s, "part", 1.0))
        if len(f) > n: v, f = fs.simplify(v, f, target_count=n, agg=4)
        # Les miettes, trop petites pour être quelque chose.
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        _, q = connected_components(coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), shape=(len(v),) * 2), directed=False); c = np.bincount(q[f[:, 0]], minlength=q.max() + 1); f = f[c[q[f[:, 0]]] >= 14]
        # Les faces sans surface et les sommets perdus s'en vont.
        a = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); f = f[a > 1e-9]; u, i = np.unique(f, return_inverse=True); v = v[u].astype(np.float32); f = i.reshape(-1, 3)
        return v, f
    def sommets(s, v):
        e = s.res * 0.7; N = np.stack([s.champ(v + V(*d)) - s.champ(v - V(*d)) for d in ((e, 0, 0), (0, e, 0), (0, 0, e))], -1); N /= np.maximum(1e-6, np.linalg.norm(N, axis=1, keepdims=True))
        D = np.stack([np.where(m.creux, 9.0, np.abs(m.d(v))) for m in s.l], 1); G = np.array([m.groupe for m in s.l]); i = D.argmin(1)
        # Deux morceaux se partagent le bord : la couleur du plus proche, un peu de l'autre.
        T = np.array([m.t for m in s.l], np.float32); w = np.exp(-(D - D.min(1, keepdims=True)) / getattr(s, "net", 0.006)); w /= w.sum(1, keepdims=True); teinte = w @ T; mat = np.array([MAT[m.mat] for m in s.l])[i]; feu = np.array([m.feu for m in s.l])[i]
        ao = np.ones(len(v), np.float32); esc = getattr(s, "large", 1.0)
        for h, q in ((0.015, 0.30), (0.04, 0.26), (0.09, 0.22), (0.18, 0.18), (0.32, 0.12)): ao -= q * np.clip((h * esc - s.champ(v + N * h * esc)) / (h * esc), 0, 1)
        h = 0.02 * esc; c = (s.champ(v + N * h) + s.champ(v - N * h)) / h; arete = np.clip(0.5 + c * 1.1, 0, 1)
        # Les os : une boule d'influence autour de chaque morceau, dans son groupe et ailleurs.
        ids = np.array([s.nom[m.os] for m in s.l]); nb = len(s.os); W = np.zeros((len(v), nb), np.float32); ex = np.exp(-(D - D.min(1, keepdims=True)) / getattr(s, "souple", 0.022)); ex[G[None, :].repeat(len(v), 0) != G[i][:, None]] *= 0.02
        for b in range(nb): W[:, b] = ex[:, ids == b].max(1) if (ids == b).any() else 0
        o = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o, 1) if nb > 3 else np.pad(np.take_along_axis(W, o, 1), ((0, 0), (0, 4 - o.shape[1]))); o = o if nb > 3 else np.pad(o, ((0, 0), (0, 4 - o.shape[1]))); w4[w4 < 0.04 * w4[:, :1]] = 0; w4 /= w4.sum(1, keepdims=True)
        return N, np.clip(teinte, 0, 255), mat, feu, np.clip(ao, 0, 1), arete, o, w4
    def cuit(s):
        v, f = s.maille(); return (v, f, *s.sommets(v), [list(o) for o in s.os])


def ecris(chemin, modeles):
    """Un seul fichier : l'entête en JSON, puis les tableaux. modeles : {nom: Forme cuite}."""
    tete, corps = [], b""
    for nom, (v, f, N, T, mat, feu, ao, ar, o, w, os) in modeles.items():
        lo, sp = v.min(0), np.maximum(1e-4, v.max(0) - v.min(0)); n = len(v)
        # Les sommets dans l'ordre où les faces les demandent : les petites puces préfèrent.
        ordre = {}; [ordre.setdefault(int(i), len(ordre)) for i in f.reshape(-1)]; P = np.array(sorted(ordre, key=ordre.get)); f = np.vectorize(ordre.get)(f); g = lambda a: a[P]
        A = np.zeros(n, [("p", "<u2", 3), ("m", "u1"), ("e", "u1"), ("n", "i1", 3), ("ao", "u1"), ("t", "u1", 3), ("ar", "u1"), ("o", "u1", 4), ("w", "u1", 4)])
        A["p"] = np.round((g(v) - lo) / sp * 65535); A["m"] = g(mat); A["e"] = np.round(np.clip(g(feu), 0, 1) * 255); A["n"] = np.round(g(N) * 127); A["ao"] = np.round(g(ao) * 255); A["t"] = np.round(g(T)); A["ar"] = np.round(g(ar) * 255); A["o"] = g(o); w8 = np.round(g(w) * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); A["w"] = w8
        ix = f.astype("<u2" if n < 65536 else "<u4").tobytes(); b = A.tobytes() + ix; b += b"\0" * (-len(b) % 4)
        tete.append({"nom": nom, "at": len(corps), "n": n, "k": int(f.size), "lo": [round(float(x), 5) for x in lo], "sp": [round(float(x), 5) for x in sp], **({"g": 1} if n >= 65536 else {}), "os": [[q[0], q[1], *[round(float(z), 4) for z in q[2:]]] for q in os]}); corps += b
    h = json.dumps(tete, separators=(",", ":")).encode(); h += b" " * (-(len(h)) % 4); open(chemin, "wb").write(struct.pack("<I", len(h)) + h + corps); return len(h) + len(corps) + 4
