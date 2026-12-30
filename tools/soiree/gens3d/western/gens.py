"""La bande, le marshal, les gens du train. De grosses têtes, des silhouettes qu'on reconnaît de loin.

Les visages bougent : paupières, sourire et bouche ronde sont sculptés à AILLEURS (devant, dans le vide) et ramenés en place quand il faut.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "oubliettes"))
from corps import Gens, V, rot
from glaise import Forme
import numpy as np
AILLEURS = 0.62
CUIR, CUIR2, FER, OR, NOIR, BLANC, DENT, BOUCHE = (112, 68, 40), (72, 46, 32), (120, 122, 126), (226, 172, 66), (40, 32, 34), (240, 230, 208), (246, 238, 214), (96, 26, 28)


class Bandit(Gens):
    def __init__(s, h, l=1.0, tete=1.45, tris=9500, res=0.0125, **x):
        x["jambe"] = x.get("jambe", 1.0) * 0.90; super().__init__(h, l, tete=tete * 1.27, tris=tris, res=res, **x); q, c = s.kt, s.t0 + V(0, 0.045 * s.kt, 0); s.t0 = c; s.souple = 0.018
        A = V(0, 0, AILLEURS); s.bone("chapeau", "tete", *(c + V(0, 0.085, 0) * q)); s.paire("sourcil", "tete", *(c + V(0.036, 0.048, 0.088) * q), seul=True); s.bone("cils", "tete", *(c + V(0, 0.012, 0.07) * q + A)).bone("bouche", "tete", *(c + V(0, -0.075, 0.075) * q)).bone("rire", "tete", *(c + V(0, -0.075, 0.075) * q + A)).bone("oh", "tete", *(c + V(0, -0.075, 0.075) * q + A * 1.5))
    def cuit(s, fin=0.0085, tt=7200):
        """La tête à part, bien plus fine que le reste ; les bras à part aussi, sinon une main au repos se colle à la jupe."""
        TETE = {"tete", "sourcilD", "sourcilG", "cils", "bouche", "rire", "oh", "chapeau", "natteD", "natteG"}; BRAS = {"brasD", "brasG", "avantD", "avantG", "mainD", "mainG", "arme"}; tous, res, tris = s.l, s.res, s.tris; V_, F_, S_ = [], [], []; n = 0
        for l, r, t, net in (([m for m in tous if m.os not in TETE | BRAS], res, tris - 5700, 0.004), ([m for m in tous if m.os in BRAS], 0.009, 2300, 0.003), ([m for m in tous if m.os in TETE], fin, tt, 0.0018)):
            if l: s.l, s.res, s.tris, s.net = l, r, t, net; v, f = s.maille(); V_.append(v); F_.append(f + n); n += len(v); s.res = 0.007; S_.append(s.sommets(v))
        s.l, s.res, s.tris = tous, res, tris; return (np.concatenate(V_), np.concatenate(F_), *[np.concatenate(x) for x in zip(*S_)], [list(o) for o in s.os])
    # --- Un visage de caricature
    def visage(s, t, nez="rond", joue=1.0, menton=1.0, oeil=(40, 26, 20), sourcil=(60, 40, 30), epais=1.0, rose=True, cernes=0, grand=1.0, levres=None):
        q, c = s.kt, s.t0; o = lambda *a: c + V(*a) * q; f = lambda k: tuple(int(max(0, min(255, x * k))) for x in t); A = V(0, 0, AILLEURS)
        s.avec("tete", t, "peau", 0.024, 1); s.boule(o(0, 0.035, -0.012), V(0.090, 0.100, 0.098) * q); s.boule(o(0, -0.050, 0.020), V(0.070 * joue, 0.070, 0.066) * q); s.boule(o(0, -0.108, 0.040), V(0.036 * menton, 0.030, 0.034) * q)
        s.boule(o(0.050, -0.030, 0.052), V(0.028, 0.024, 0.026) * q, deux=True, **({"t": (min(255, t[0] + 14), int(t[1] * 0.80), int(t[2] * 0.76))} if rose else {})); s.boule(o(0.092, -0.004, -0.006), V(0.012, 0.030, 0.021) * q, k=0.008, deux=True)
        if nez == "rond": s.boule(o(0, -0.026, 0.104), V(0.024, 0.021, 0.026) * q, k=0.01, t=(min(255, t[0] + 12), int(t[1] * 0.80), int(t[2] * 0.74)))
        elif nez == "patate": s.tige(o(0, 0.01, 0.088), o(0, -0.022, 0.112), 0.015 * q, 0.030 * q, k=0.01, t=(min(255, t[0] + 10), int(t[1] * 0.76), int(t[2] * 0.70)))
        elif nez == "fin": s.tige(o(0, 0.012, 0.085), o(0, -0.022, 0.114), 0.010 * q, 0.014 * q, k=0.012)
        elif nez == "crochu": s.courbe([o(0, 0.026, 0.084), o(0, 0.006, 0.128), o(0, -0.038, 0.132)], [0.012 * q, 0.019 * q, 0.011 * q], 5, k=0.01)
        elif nez == "long": s.tige(o(0, 0.015, 0.085), o(0, -0.030, 0.140), 0.011 * q, 0.020 * q, k=0.012)
        g = grand * 1.22; s.avec("tete", (250, 246, 234), "verre", 0.002, 2); s.boule(o(0.034, 0.012, 0.072), 0.0265 * q * g, deux=True); s.boule(o(0.0325, 0.010, 0.0628 + 0.0268 * g), V(0.0140, 0.0150, 0.0105) * q * g, t=oeil, deux=True); s.boule(o(0.0375, 0.017, 0.0727 + 0.0268 * g), 0.0042 * q, t=(255, 255, 255), deux=True, k=0.0005)
        if cernes: s.boule(o(0.034, -0.012, 0.074), V(0.024, 0.012, 0.016) * q, os="tete", t=f(0.72), mat="peau", g=1, k=0.006, deux=True)
        s.avec("cils", f(0.88), "peau", 0.002, 9); s.boule(o(0.034, 0.013, 0.074) + A, V(0.0295, 0.0285, 0.0275) * q * g, deux=True); s.tige(o(0.012, 0.004, 0.099) + A, o(0.056, 0.004, 0.092) + A, 0.0035 * q, t=(40, 26, 24), deux=True)
        s.avec("sourcil", sourcil, "poil", 0.004, 3); s.tige(o(0.012, 0.044, 0.094), o(0.062, 0.050, 0.074), 0.0095 * q * epais, 0.006 * q * epais, deux=True)
        l = levres or f(0.66); s.avec("bouche", l, "peau", 0.004, 4); s.courbe([o(-0.030, -0.070, 0.079), o(0, -0.077, 0.090), o(0.030, -0.070, 0.079)], [0.004 * q, 0.0065 * q, 0.004 * q], 4)
        a = lambda *p: o(*p) + A; s.avec("rire", BOUCHE, "peau", 0.003, 10); s.boule(a(0, -0.078, 0.078), V(0.042, 0.022, 0.018) * q); s.avec("rire", DENT, "os", 0.001, 11); s.bloc(a(0, -0.068, 0.090), V(0.031, 0.006, 0.007) * q, 0.002, R=rot(8)); s.courbe([a(-0.044, -0.066, 0.074), a(0, -0.098, 0.090), a(0.044, -0.066, 0.074)], [0.004 * q, 0.005 * q, 0.004 * q], 4, t=l, mat="peau")
        b = lambda *p: o(*p) + A * 1.5; s.avec("oh", BOUCHE, "peau", 0.003, 12); s.boule(b(0, -0.084, 0.080), V(0.021, 0.028, 0.016) * q); s.tore(b(0, -0.084, 0.088), 0.022 * q, 0.005 * q, R=rot(90), t=l)
        return s
    def tignasse(s, t, bas=0.0, devant=0.0, rug=0.010):
        q, c = s.kt, s.t0; o = lambda *a: c + V(*a) * q; s.avec("tete", t, "poil", 0.018, 5); s.boule(o(0, 0.046, -0.030), V(0.100, 0.096, 0.098) * q, rug=rug, fq=34); s.tige(o(0.082, 0.02, 0.012), o(0.086, -0.045 - bas * 0.3, 0.016), 0.015 * q, 0.009 * q, rug=rug * 0.5, fq=34, deux=True); s.boule(o(0, 0.012 - devant, 0.115), V(0.105, 0.070, 0.062) * q, creux=True, k=0.006)
        if bas: s.tige(o(0.045, 0, -0.07), o(0.055, -bas, -0.075), 0.05 * q, 0.034 * q, rug=rug, fq=34, deux=True)
        return s
    def moustache(s, t, large=1.0, tombe=0.02, gros=1.0, rebique=0.0):
        q, c = s.kt, s.t0; o = lambda *a: c + V(*a) * q; s.avec("tete", t, "poil", 0.006, 6); P = [o(0.004, -0.052, 0.104), o(0.034 * large, -0.056 - tombe * 0.4, 0.098), o(0.066 * large, -0.056 - tombe, 0.070)] + ([o(0.082 * large, -0.040 - tombe + rebique, 0.062)] if rebique else []); s.courbe(P, [0.013 * q * gros, 0.016 * q * gros, 0.008 * q * gros] + ([0.004 * q] if rebique else []), 5, deux=True); return s
    def poils(s, t):
        """Une barbe de trois jours : une ombre, plutôt qu'une barbe."""
        q, c = s.kt, s.t0; s.avec("tete", t, "peau", 0.01, 1); s.boule(c + V(0, -0.074, 0.026) * q, V(0.0715, 0.056, 0.0655) * q); s.boule(c + V(0, -0.110, 0.040) * q, V(0.038, 0.030, 0.0355) * q); return s
    # --- Des chapeaux
    def chapeau(s, t, ruban, bord=0.235, haut=0.13, pince=1.0, releve=0.05, pose=0.078, incline=(-6, 0, 0), mat="cuir", r=0.106, dessus=None, tordu=0.0):
        """Un feutre : la calotte pincée, le bord relevé sur les côtés."""
        q, c = s.kt, s.t0; R = rot(*incline); p = c + V(0, pose, -0.012) * q; w = lambda *a: p + R @ (V(*a) * q); s.avec("chapeau", t, mat, 0.012, 7)
        def bord_(P, R0=bord * q, e=0.0075 * q, up=releve * q, z=1.10):
            x, y, zz = P[..., 0], P[..., 1], P[..., 2] / z; r_ = np.hypot(x, zz); a = np.clip(r_ / R0, 0, 1.2); Y = up * (np.abs(x) / R0) ** 2.2 * 1.35 - 0.22 * up * (zz / R0) ** 2 + tordu * q * np.sin(np.arctan2(x, zz) * 5) * a * a; return np.maximum(np.abs(y - Y) * 0.72 - e, r_ - R0)
        from glaise import Morceau
        s.l.append(Morceau(bord_, p, R, (bord * 1.15 + releve) * q, os="chapeau", t=t, mat=mat, k=0.012, groupe=7))
        s.cone(w(0, -0.004, 0), w(0, haut, 0), r * q, r * 0.82 * q, r=0.03 * q); s.boule(w(0, haut * 0.98, 0), V(r * 0.80, 0.022, r * 0.84) * q)
        if pince: s.tige(w(0, haut * 1.14, -0.06), w(0, haut * 1.14, 0.075), 0.022 * q, 0.026 * q, creux=True, k=0.02); s.boule(w(0.112 * pince, haut * 0.92, 0.075), V(0.04, 0.05, 0.05) * q, creux=True, k=0.02, deux=False); s.boule(w(-0.112 * pince, haut * 0.92, 0.075), V(0.04, 0.05, 0.05) * q, creux=True, k=0.02)
        s.boule(w(0, -0.058, 0), V(0.092, 0.06, 0.098) * q, creux=True, k=0.004); s.cone(w(0, 0.004, 0), w(0, 0.026, 0), (r + 0.003) * q, (r - 0.001) * q, r=0.004, t=ruban, mat="tissu", k=0.003); return s
    def plume(s, t, a, b, c, l=0.05):
        s.avec("chapeau", t, "plume", 0.003, 8); P = [s.t0 + V(*x) * s.kt for x in (a, b, c)]; s.courbe(P, [0.018 * s.kt * l / 0.05, 0.024 * s.kt * l / 0.05, 0.004], 6); return s
    # --- L'arme (dans la main, le long de l'avant-bras) et son étui
    def revolver(s, t=(92, 96, 108), crosse=(120, 74, 42), k=1.35):
        d = (s.po - s.co) / np.linalg.norm(s.po - s.co); m = s.main; y = np.cross(V(1, 0, 0), d); y /= np.linalg.norm(y); y = -y if y[2] < 0 else y; w = lambda a, h: m + d * a * k + y * h * k
        s.bone("arme", "mainD", *w(0.0, 0)); s.avec("arme", crosse, "bois", 0.004, 13); s.tige(w(0.02, 0.03), w(-0.035, -0.045), 0.017 * k, 0.021 * k); s.avec("arme", t, "metal", 0.006, 13); s.tige(w(0.02, 0.045), w(0.26, 0.052), 0.015 * k, 0.014 * k); s.tige(w(0.045, 0.040), w(0.105, 0.042), 0.030 * k); s.tige(w(0.05, 0.018), w(0.115, 0.018), 0.008 * k); s.tige(w(-0.005, 0.05), w(-0.025, 0.075), 0.008 * k); s.boule(w(0.262, 0.070), 0.008 * k); s.boule(w(0.275, 0.052), 0.009 * k, creux=True, k=0.002); s.bout = w(0.29, 0.052); return s
    def etui(s, cote=1, t=CUIR):
        u = s.u; r = 0.150 * u * (0.5 + 0.5 * s.L) * (1 + 0.25 * s.vt); s.ceinture(CUIR2, 1.02, r / u); p = V(cote * (r + 0.02 * u), 0.90 * u + s.H, 0.02 * u); s.avec("bassin", t, "cuir", 0.006, 14); s.tige(p + V(0, 0.06, 0) * u, p + V(cote * 0.012, -0.10, 0.02) * u, 0.034 * u, 0.022 * u); s.avec("bassin", (120, 74, 42), "bois", 0.003, 14); s.tige(p + V(0, 0.085, 0.0) * u, p + V(0, 0.13, -0.035) * u, 0.014 * u, 0.017 * u)
        s.avec("bassin", OR, "or", 0.002, 14); [s.tige(V(r * 1.02 * np.sin(a), 1.02 * u + s.H - 0.012 * u, r * 1.02 * np.cos(a)), V(r * 1.02 * np.sin(a), 1.02 * u + s.H + 0.014 * u, r * 1.02 * np.cos(a)), 0.0075 * u) for a in np.radians([-60, -46, -32, 32, 46, 60, 150, 165, 180, 195, 210])]; return s
    def butin(s, t=(206, 178, 128)):
        """Le sac, dans le dos : il gonfle avec ce qu'on vole."""
        p = s.poitrine + V(0.02, -0.02, -0.29 * s.u); s.bone("sac", "torse", *(p + V(0, 0.10, 0.10) * s.u)); s.avec("sac", t, "tissu", 0.03, 15); s.boule(p + V(0, -0.02, 0) * s.u, V(0.16, 0.17, 0.125) * s.u, rug=0.010, fq=12); s.cone(p + V(0, 0.12, 0.03) * s.u, p + V(0.01, 0.20, 0.06) * s.u, 0.075 * s.u, 0.05 * s.u); s.tore(p + V(0, 0.145, 0.035) * s.u, 0.055 * s.u, 0.012 * s.u, t=CUIR, mat="cuir", k=0.004); s.avec("sac", (70, 52, 34), "tissu", 0.002, 15); s.courbe([p + V(x, y, -0.128 + 0.1 * (x * x + y * y)) * s.u for x, y in ((0.045, 0.045), (0, 0.068), (-0.04, 0.035), (0.035, -0.035), (0, -0.068), (-0.045, -0.045))], [0.010 * s.u] * 6, 4); s.tige(p + V(0, 0.09, -0.118) * s.u, p + V(0, -0.09, -0.118) * s.u, 0.008 * s.u); return s
    def foulard(s, t, os="torse", noeud=1):
        u = s.u; c = s.cou + V(0, 0.005, 0.012) * u; s.avec(os, t, "tissu", 0.014, 16); s.tore(c, 0.072 * u * (0.7 + 0.3 * s.L), 0.026 * u, R=rot(12)); s.cone(c + V(0, 0.0, 0.055) * u, c + V(0, -0.13, 0.105) * u, 0.055 * u, 0.012 * u); return s
    def bottes(s, t, haut=0.62, eperon=True, talon=True):
        u, q = s.u, s.m * s.u; s.avec("jambe", t, "cuir", 0.02, 0); s.cone(s.ch + V(0, -0.02, 0) * u, s.ch + (s.ge - s.ch) * haut, 0.056 * q, 0.082 * q, r=0.01, deux=True); s.tige(s.ch + V(0, -0.038, 0.01) * u, s.ch + V(0.01, -0.050, 0.165) * u, 0.050 * u, 0.034 * u, deux=True); s.bloc(s.ch + V(0.004, -0.082, 0.085) * u, V(0.044, 0.008, 0.105) * u, 0.008, k=0.004, t=NOIR, deux=True); talon and s.bloc(s.ch + V(0, -0.070, -0.030) * u, V(0.034, 0.022, 0.030) * u, 0.006, k=0.004, t=NOIR, deux=True)
        if eperon: s.tore(s.ch + V(0, -0.02, -0.085) * u, 0.022 * u, 0.007 * u, R=rot(90, 90), t=OR, mat="or", k=0.002, deux=True)
        return s


def fantome():
    s = Bandit(1.86, 0.88, voute=0.35, m=0.86); T, T2 = (196, 192, 206), (92, 86, 112); P = (206, 204, 212)
    s.tronc(T2); s.bras_(T, r=(0.066, 0.058, 0.054, 0.048), manche=(0.066, 0.074)); s.mains((70, 64, 84), "cuir", 1.15); s.jambes((74, 70, 90)); s.bottes((58, 54, 70), 0.55)
    s.visage(P, "fin", 0.86, 0.8, (110, 214, 236), (150, 148, 166), 0.9, False, 1, 1.1); q, c = s.kt, s.t0; s.avec("tete", (112, 104, 140), "tissu", 0.012, 6); s.boule(c + V(0, -0.078, 0.028) * q, V(0.086, 0.062, 0.086) * q); s.cone(c + V(0, -0.10, 0.060) * q, c + V(0.01, -0.235, 0.105) * q, 0.070 * q, 0.012 * q); s.boule(c + V(0, -0.03, 0.10) * q, V(0.018, 0.014, 0.018) * q)
    s.tignasse((214, 212, 224), 0.16); s.chapeau((104, 98, 120), (54, 50, 66), 0.255, 0.115, 1.0, 0.018, incline=(5, 0, 3), tordu=0.010); s.butin((150, 146, 160))
    s.avec("torse", T, "tissu", 0.02, 3); s.jupe(V(0, 1.44, 0.03), V(0, 0.98, 0.02), 0.13, 0.215, 0.014, 5, 0.010, 40, 0.86); s.bone("cape", "bassin", 0, 1.02, -0.05); s.avec("cape", T, "tissu", 0.02, 3); s.jupe(V(0, 1.08, 0.02), V(0, 0.16, -0.05), 0.185, 0.36, 0.014, 8, 0.030, 74, 0.86, 0.22); s.tore(s.cou + V(0, -0.03, 0.0), 0.095, 0.028, R=rot(14), os="torse"); s.etui(1, (64, 58, 74)); s.revolver((150, 150, 168), (92, 86, 112)); return s


def tireur():
    s = Bandit(1.78, 1.04); P, C1, C2 = (206, 148, 108), (206, 92, 46), (238, 178, 92)
    s.tronc((226, 208, 170)); s.bras_((226, 208, 170), r=(0.064, 0.054, 0.05, 0.042)); s.mains(P, g=1.2); s.jambes((98, 82, 74)); s.bottes((104, 58, 34), 0.66); s.visage(P, "long", 1.0, 1.25, sourcil=(66, 38, 24), epais=1.25); s.poils((158, 112, 88)); s.moustache((78, 44, 26), 1.05, 0.034, 0.95); s.tignasse((74, 42, 26), 0.05)
    s.chapeau((132, 82, 48), (70, 32, 26), 0.25, 0.135, 1.0, 0.075, incline=(-3, 0, -5)); q, c = s.kt, s.t0; s.avec("tete", (150, 100, 58), "bois", 0.002, 12); s.tige(c + V(-0.028, -0.080, 0.092) * q, c + V(-0.050, -0.090, 0.165) * q, 0.0085 * q, 0.0075 * q); s.boule(c + V(-0.051, -0.0905, 0.168) * q, 0.0085 * q, t=(250, 120, 40), mat="lueur", feu=0.8)
    s.butin()
    # Le poncho : deux pans, un galon.
    s.bone("cape", "torse", 0, 1.42, 0); s.avec("cape", C1, "tissu", 0.02, 3); s.jupe(V(0, 1.50, 0.01), V(0, 0.92, 0.01), 0.10, 0.345, 0.015, 6, 0.018, 0, 0.92); s.avec(t=C2, k=0.004); s.jupe(V(0, 1.075, 0.01), V(0, 1.030, 0.01), 0.294, 0.312, 0.020, 6, 0.018, 0, 0.92); s.avec(t=(120, 40, 34)); s.jupe(V(0, 1.005, 0.01), V(0, 0.985, 0.01), 0.320, 0.327, 0.020, 6, 0.018, 0, 0.92); s.foulard((120, 40, 34)); s.etui(1); s.revolver(); return s


def dame():
    s = Bandit(1.72, 0.80, m=0.80, tete=1.42); P, R1, R2, N = (234, 190, 162), (156, 32, 66), (108, 20, 48), (44, 26, 34)
    s.tronc(R1, gros=0.94); s.bras_(R1, r=(0.062, 0.046, 0.044, 0.034)); s.mains((60, 34, 46), "cuir", 1.05); s.visage(P, "fin", 0.92, 0.75, (52, 88, 72), (52, 26, 24), 0.75, True, 0, 1.18, (182, 40, 54)); q, c = s.kt, s.t0
    s.avec("tete", (36, 22, 24), "poil", 0.002, 12); s.tige(c + V(0.054, 0.022, 0.082) * q, c + V(0.076, 0.036, 0.074) * q, 0.004 * q, 0.002 * q, deux=True); s.boule(c + V(0.050, -0.066, 0.076) * q, 0.0045 * q, mat="peau")
    s.avec("tete", (86, 34, 24), "poil", 0.02, 5); s.boule(c + V(0, 0.050, -0.032) * q, V(0.108, 0.100, 0.102) * q, rug=0.008, fq=30); s.boule(c + V(0, 0.018, 0.120) * q, V(0.088, 0.062, 0.062) * q, creux=True, k=0.01); s.boule(c + V(0, 0.02, -0.145) * q, V(0.062, 0.066, 0.052) * q, rug=0.010, fq=30); [s.courbe([c + V(x * 0.088, 0.03, 0.03) * q, c + V(x * 0.104, -0.03, 0.035) * q, c + V(x * 0.090, -0.075, 0.030) * q, c + V(x * 0.104, -0.115, 0.034) * q], [0.017 * q, 0.017 * q, 0.014 * q, 0.005 * q], 5, k=0.006) for x in (-1, 1)]; s.boule(c + V(0.098, -0.046, -0.005) * q, 0.009 * q, t=OR, mat="or", deux=True)
    s.chapeau((120, 22, 52), (230, 196, 120), 0.215, 0.085, 0, 0.05, 0.092, (-14, 0, 9), "tissu", 0.086); s.plume((244, 232, 214), (0.06, 0.13, -0.02), (0.13, 0.26, -0.09), (0.05, 0.31, -0.24), 0.07); s.plume((222, 120, 140), (0.05, 0.13, -0.04), (0.06, 0.24, -0.14), (-0.04, 0.24, -0.26), 0.055)
    # Le col montant, le camée, la robe à étages et sa tournure.
    s.avec("torse", (244, 230, 206), "tissu", 0.006, 6); s.cone(s.cou + V(0, -0.045, 0.004), s.cou + V(0, 0.035, 0.008), 0.066, 0.056); s.jupe(s.cou + V(0, -0.03, 0.045), s.cou + V(0, -0.17, 0.085), 0.030, 0.062, 0.012, 7, 0.010); s.boule(s.cou + V(0, -0.030, 0.070), 0.016, t=OR, mat="or")
    s.avec("torse", R2, "tissu", 0.02, 3); s.boule(s.ep + V(0.004, 0.012, 0), V(0.078, 0.078, 0.078), os="bras", deux=True, t=R1, k=0.01); s.jupe(V(0, 1.18, 0.0), V(0, 1.00, 0.0), 0.135, 0.185, 0.013, 0, 0, 0, 0.85, t=R2)
    s.bone("cape", "bassin", 0, 1.02, 0); s.avec("cape", R1, "tissu", 0.02, 3); s.jupe(V(0, 1.06, 0.0), V(0, 0.42, 0.01), 0.155, 0.36, 0.015, 9, 0.022, 0, 0.94); s.avec(t=R2, k=0.01); s.jupe(V(0, 0.52, 0.01), V(0, 0.03, 0.01), 0.335, 0.435, 0.015, 11, 0.024, 0, 0.94); s.avec(t=(232, 200, 130), k=0.004); s.jupe(V(0, 0.44, 0.01), V(0, 0.405, 0.01), 0.366, 0.372, 0.019, 9, 0.022, 0, 0.94); s.avec(t=R1, k=0.03); s.boule(V(0, 1.0, -0.20), V(0.15, 0.13, 0.13), rug=0.012, fq=12)
    s.jambes((60, 30, 40)); s.bottes((44, 26, 34), 0.5, False); s.butin((228, 190, 176)); s.ceinture((230, 196, 120), 1.05, 0.138); s.revolver((206, 180, 120), (240, 228, 210), 1.15); return s


def corbeau():
    s = Bandit(1.98, 0.86, voute=0.75, m=0.80, bras=1.08, jambe=1.06, tete=1.36); P, T, T2, N = (214, 200, 178), (38, 88, 98), (26, 54, 64), (34, 34, 42)
    s.tronc((70, 62, 66)); s.bras_(T2, r=(0.062, 0.052, 0.05, 0.044), manche=(0.054, 0.066)); s.mains((226, 216, 196), "cuir", 1.1); s.jambes(N, r=(0.078, 0.058, 0.052, 0.042)); s.bottes((28, 26, 32), 0.45, False); s.visage(P, "crochu", 0.78, 0.9, (30, 24, 26), (40, 38, 44), 1.15, False, 1, 0.95); s.tignasse((36, 36, 44), 0.20, 0.004, 0.008); q, c = s.kt, s.t0
    s.avec("tete", (36, 36, 44), "poil", 0.006, 6); s.tige(c + V(0, -0.11, 0.075) * q, c + V(0, -0.175, 0.085) * q, 0.016 * q, 0.004 * q)
    # Un tuyau de poêle, froissé, une plume.
    s.avec("chapeau", N, "tissu", 0.010, 7); w = lambda *a: c + V(0, 0.082, -0.012) * q + rot(-7, 0, 4) @ (V(*a) * q); s.cone(w(0, -0.010, 0), w(0, 0.010, 0), 0.168 * q, 0.176 * q, r=0.006); s.cone(w(0, 0, 0), w(0.006, 0.13, 0), 0.102 * q, 0.096 * q, r=0.01); s.cone(w(0.004, 0.12, 0), w(-0.012, 0.27, -0.006), 0.094 * q, 0.110 * q, r=0.012); s.boule(w(0, -0.05, 0), V(0.09, 0.055, 0.096) * q, creux=True, k=0.004); s.cone(w(0, 0.008, 0), w(0, 0.046, 0), 0.106 * q, 0.103 * q, t=(94, 176, 182), mat="tissu", k=0.003); s.plume((24, 26, 34), (0.10, 0.12, 0.0), (0.17, 0.27, -0.05), (0.15, 0.42, -0.12), 0.055)
    # Le manteau, taillé en ailes.
    s.avec("torse", T, "tissu", 0.02, 3); z = float(s.ep[2]); s.jupe(V(0, 1.58, z - 0.02), V(0, 1.06, 0.06), 0.13, 0.20, 0.015, 5, 0.010, 46, 0.86); s.boule(s.ep + V(-0.02, 0.03, -0.01), V(0.085, 0.050, 0.085), deux=True, k=0.03); s.cone(s.cou + V(0, -0.06, -0.02), s.cou + V(0, 0.05, -0.035), 0.09, 0.125, k=0.02); s.boule(s.cou + V(0, 0.06, 0.10), V(0.10, 0.14, 0.10), creux=True, k=0.01); s.bone("cape", "torse", 0, 1.52, z - 0.06); s.avec("cape", T2, "plume", 0.014, 5); s.jupe(V(0, 1.58, z - 0.03), V(0, 0.34, -0.12), 0.14, 0.40, 0.015, 7, 0.030, 172, 0.84, 0.20)
    s.avec("bassin", T, "tissu", 0.02, 3); s.jupe(V(0, 1.12, 0.03), V(0, 0.60, 0), 0.165, 0.25, 0.014, 6, 0.014, 60, 0.86); s.butin((120, 116, 108)); s.foulard((150, 40, 44)); s.etui(1, (50, 40, 40)); s.revolver((84, 90, 102), (54, 44, 46), 1.5); return s


def cogneur():
    s = Bandit(1.98, 1.62, ventre=0.55, m=1.42, bras=1.12, jambe=0.86, tete=1.24, tris=10500, res=0.0135); P, V1, V2 = (216, 146, 110), (104, 134, 52), (70, 88, 40)
    s.tronc((222, 206, 172), gros=1.08); s.bras_(P, "peau", (0.090, 0.066, 0.072, 0.054)); s.mains(P, g=1.75); s.jambes((84, 72, 62), r=(0.092, 0.070, 0.062, 0.052)); s.bottes((78, 48, 32), 0.55, False); s.visage(P, "patate", 1.25, 1.7, sourcil=(120, 56, 28), epais=1.7, grand=0.9); s.moustache((168, 78, 34), 1.35, 0.01, 1.45, 0.035); s.avec("tete", (168, 78, 34), "poil", 0.02, 5); s.tige(s.t0 + V(0.086, 0.02, 0.0) * s.kt, s.t0 + V(0.088, -0.055, 0.020) * s.kt, 0.022 * s.kt, 0.013 * s.kt, rug=0.006, fq=34, deux=True)
    s.avec("bras", (170, 48, 40), "tissu", 0.02, 0); s.cone(s.ep + V(-0.03, 0.03, 0), s.ep * 0.62 + s.co * 0.38, 0.125, 0.112, deux=True); s.avec("avant", (92, 58, 38), "cuir", 0.006, 9); s.cone(s.co * 0.32 + s.po * 0.68, s.po, 0.088, 0.080, deux=True)
    # Le gilet, les bretelles, le melon trop petit.
    s.avec("torse", V1, "tissu", 0.03, 3); s.boule(s.poitrine + V(0, -0.02, 0.0), V(0.325, 0.235, 0.185)); s.boule(s.taille + V(0, 0, 0.040), V(0.305, 0.20, 0.215)); s.tige(V(0, 1.62, 0.26), V(0, 1.05, 0.33), 0.085, 0.040, creux=True, k=0.03); [s.boule(V(0.075, y, z), 0.016, t=OR, mat="or", k=0.002) for y, z in ((1.30, 0.225), (1.20, 0.245), (1.10, 0.25))]; s.courbe([V(0.06, 1.17, 0.25), V(0.13, 1.10, 0.26), V(0.20, 1.16, 0.225)], [0.007] * 3, 5, t=OR, mat="or", k=0.002)
    q, c = s.kt, s.t0; w = lambda *a: c + V(0.01, 0.090, -0.006) * q + rot(-5, 0, -10) @ (V(*a) * q); s.avec("chapeau", (62, 46, 40), "tissu", 0.008, 7); s.boule(w(0, 0.012, 0), V(0.092, 0.085, 0.096) * q); s.boule(w(0, -0.055, 0), V(0.12, 0.065, 0.12) * q, creux=True, k=0.006); s.cone(w(0, -0.004, 0), w(0, 0.010, 0), 0.128 * q, 0.136 * q, r=0.006); s.cone(w(0, 0.008, 0), w(0, 0.030, 0), 0.0945 * q, 0.094 * q, t=V1, k=0.003); s.butin((190, 160, 110)); s.foulard((206, 60, 44)); s.etui(1); s.revolver(k=1.35); return s


def voltige():
    s = Bandit(1.60, 0.80, m=0.86, tete=1.52, jambe=1.03); P, J1, J2, T = (188, 126, 88), (232, 164, 44), (150, 84, 40), (52, 116, 122)
    s.tronc((244, 226, 186), gros=0.95); s.bras_((244, 226, 186), r=(0.060, 0.048, 0.044, 0.036)); s.mains(P, g=1.1); s.jambes(T, r=(0.082, 0.062, 0.056, 0.042)); s.bottes((140, 78, 40), 0.70, False, False); s.visage(P, "rond", 1.0, 0.85, (54, 34, 24), (40, 26, 26), 0.9, True, 0, 1.2, (176, 66, 58)); s.tignasse((42, 28, 32), 0.0, 0.004); q, c = s.kt, s.t0; [s.boule(c + V(x, y, 0.098) * q, 0.0035 * q, os="tete", t=(140, 84, 56), mat="peau", g=1, k=0.002) for x, y in ((0.044, -0.022), (0.056, -0.030), (-0.044, -0.022), (-0.056, -0.030))]
    # Deux nattes qui volent, un bandeau, un foulard trop long.
    s.paire("natte", "tete", *(c + V(0.085, -0.02, -0.03) * q), seul=True); s.avec("natte", (42, 28, 32), "poil", 0.006, 9); [s.boule(c + V(0.092 + 0.010 * np.sin(i * 1.2), -0.03 - 0.034 * i, -0.028 + 0.004 * i) * q, V(0.024 - 0.0012 * i, 0.023, 0.023 - 0.0012 * i) * q, deux=True) for i in range(6)]; s.tore(c + V(0.092, -0.222, -0.008) * q, 0.013 * q, 0.007 * q, t=(214, 62, 48), mat="tissu", deux=True); s.boule(c + V(0.092, -0.248, -0.006) * q, V(0.015, 0.026, 0.015) * q, deux=True)
    s.avec("tete", (214, 62, 48), "tissu", 0.004, 6); s.cone(c + V(0, 0.062, -0.016) * q, c + V(0, 0.088, -0.022) * q, 0.106 * q, 0.103 * q, r=0.004)
    s.chapeau((188, 128, 62), (214, 62, 48), 0.195, 0.095, 0.8, 0.07, 0.100, (-20, 0, 6), r=0.090)
    s.avec("torse", J1, "cuir", 0.02, 3); s.jupe(V(0, 1.30, 0.0), V(0, 0.99, 0.0), 0.128, 0.170, 0.015, 0, 0, 58, 0.86); s.boule(s.ep, V(0.074, 0.070, 0.074), os="bras", deux=True, k=0.012); s.avec("bras", J1, "cuir", 0.01, 3); s.cone(s.ep, s.co * 0.75 + s.ep * 0.25, 0.070, 0.062, deux=True); s.avec("torse", J2, "tissu", 0.004, 3); [s.tige(V(0.150, 1.02 + 0.045 * i, 0.075), V(0.168, 0.985 + 0.045 * i, 0.055), 0.006, deux=True) for i in range(5)]; s.foulard((214, 62, 48)); s.bone("cape", "torse", 0, float(s.cou[1]) - 0.01, float(s.cou[2]) - 0.07); a = s.cou + V(0.02, -0.01, -0.07); s.avec("cape", (214, 62, 48), "tissu", 0.012, 17); s.lame(a, a + V(0.10, -0.34, -0.16), 0.10, 0.018, 0.2, vers_=(0.2, 0.3, 1)); s.lame(a, a + V(-0.06, -0.28, -0.18), 0.09, 0.018, 0.2, vers_=(-0.2, 0.3, 1)); s.butin((214, 190, 140)); s.etui(1, J2); s.revolver(k=1.1); return s


def docteur():
    s = Bandit(1.76, 0.98, ventre=0.25); P, B1, B2 = (228, 182, 152), (62, 98, 168), (42, 62, 116)
    s.tronc((240, 232, 214)); s.bras_(B1, r=(0.066, 0.054, 0.052, 0.046)); s.mains((244, 240, 228), "tissu", 1.15); s.jambes((108, 100, 104)); s.bottes((60, 42, 38), 0.35, False); s.visage(P, "rond", 1.08, 1.0, sourcil=(196, 190, 184), epais=1.2, grand=1.05); s.tignasse((204, 198, 190), 0.03, 0.012); s.moustache((214, 208, 200), 0.95, -0.004, 0.9, 0.022); q, c = s.kt, s.t0; s.avec("tete", (214, 208, 200), "poil", 0.006, 6); s.tige(c + V(0, -0.108, 0.070) * q, c + V(0, -0.180, 0.084) * q, 0.022 * q, 0.004 * q)
    s.avec("tete", OR, "or", 0.002, 12); s.tore(c + V(0.035, 0.010, 0.107) * q, 0.031 * q, 0.0042 * q, R=rot(90, 6), deux=True); s.tige(c + V(-0.006, 0.012, 0.113) * q, c + V(0.006, 0.012, 0.113) * q, 0.004 * q); s.tige(c + V(0.066, 0.014, 0.100) * q, c + V(0.094, 0.010, 0.0) * q, 0.0035 * q, deux=True)
    w = lambda *a: c + V(0, 0.086, -0.010) * q + rot(-6, 0, -5) @ (V(*a) * q); s.avec("chapeau", B2, "tissu", 0.008, 7); s.cone(w(0, -0.006, 0), w(0, 0.010, 0), 0.150 * q, 0.160 * q, r=0.006); s.cone(w(0, 0, 0), w(0, 0.17, 0), 0.100 * q, 0.112 * q, r=0.010); s.boule(w(0, -0.05, 0), V(0.09, 0.055, 0.096) * q, creux=True, k=0.004); s.cone(w(0, 0.008, 0), w(0, 0.042, 0), 0.104 * q, 0.105 * q, t=(214, 60, 52), k=0.003)
    s.avec("torse", B1, "tissu", 0.02, 3); s.jupe(V(0, 1.45, 0.01), V(0, 1.00, 0.02), 0.13, 0.215, 0.015, 0, 0, 52, 0.88); s.bone("cape", "bassin", 0, 1.02, 0); s.avec("cape", B1, "tissu", 0.02, 3); s.jupe(V(0, 1.05, 0.01), V(0, 0.52, -0.02), 0.20, 0.285, 0.015, 6, 0.016, 80, 0.88); s.avec("torse", (214, 60, 52), "tissu", 0.02, 6); s.boule(s.taille + V(0, 0.05, 0.022), V(0.150, 0.165, 0.128)); [s.boule(s.taille + V(0, y, 0.150), 0.010, t=OR, mat="or", k=0.002) for y in (-0.02, 0.05, 0.12)]; s.avec("torse", NOIR, "tissu", 0.004, 7); n = s.cou + V(0, -0.045, 0.085); s.boule(n, 0.016); s.cone(n, n + V(0.062, 0.006, -0.008), 0.008, 0.030, deux=True)
    s.butin((222, 206, 176)); s.etui(1); m = s.main * V(-1, 1, 1); s.revolver(); s.avec("mainG", (96, 54, 36), "cuir", 0.012, 18); p = m + V(-0.02, -0.17, 0.02); s.bloc(p, (0.065, 0.085, 0.13), 0.04); s.tore(p + V(0, 0.10, 0), 0.05, 0.011, R=rot(0, 0, 90)); s.avec("mainG", BLANC, "os", 0.002, 18); s.bloc(p + V(-0.068, 0.0, 0), (0.006, 0.040, 0.013), 0.002); s.bloc(p + V(-0.068, 0.0, 0), (0.006, 0.013, 0.040), 0.002); return s


def marshal():
    s = Bandit(1.88, 1.42, ventre=0.95, m=1.15, jambe=0.90, tete=1.42, tris=10500); P, B1, B2, W = (232, 164, 134), (52, 66, 112), (34, 42, 76), (238, 228, 208)
    s.tronc((196, 170, 122), gros=1.05); s.bras_(B1, r=(0.074, 0.060, 0.058, 0.050), manche=(0.060, 0.070)); s.mains(P, g=1.3); s.jambes((126, 106, 84)); s.bottes((62, 40, 32), 0.70); s.visage(P, "patate", 1.22, 1.4, sourcil=W, epais=1.8); s.moustache(W, 1.45, 0.040, 1.75); s.tignasse(W, 0.02, 0.01); s.chapeau((236, 218, 180), (120, 74, 42), 0.275, 0.150, 1.0, 0.085, incline=(-5, 0, 0))
    s.avec("torse", B1, "tissu", 0.02, 3); s.jupe(V(0, 1.44, 0.01), V(0, 0.98, 0.05), 0.18, 0.345, 0.016, 0, 0, 44, 0.96); s.bone("cape", "bassin", 0, 1.0, 0); s.avec("cape", B1, "tissu", 0.02, 3); s.jupe(V(0, 1.04, 0.05), V(0, 0.30, 0.0), 0.335, 0.42, 0.016, 7, 0.020, 72, 0.92); s.avec("torse", B2, "tissu", 0.008, 6); s.tige(V(0.075, 1.42, 0.175), V(0.13, 1.18, 0.29), 0.024, 0.030, deux=True)
    e = V(0.150, 1.27, 0.262); R = rot(-24, 26); s.avec("torse", OR, "or", 0.004, 8); s.boule(e, V(0.040, 0.040, 0.016), R); [s.cone(e, e + R @ (V(np.sin(a), np.cos(a), 0) * 0.075), 0.030, 0.004) for a in np.linspace(0, 2 * np.pi, 5, endpoint=False)]; s.foulard((186, 44, 40)); s.etui(1); s.revolver(k=1.5); return s


def marcel():
    """Marcel, chef de train. La casquette n'est pas à lui."""
    s = Forme(0.0115, 10500); R, R2, C = (242, 132, 146), (212, 96, 116), (44, 62, 108); s.souple = 0.028; s.kt = 1.0
    s.bone("bassin", "racine", 0, 0.92, 0).bone("torse", "bassin", 0, 1.02, 0.02).bone("cou0", "torse", 0, 1.18, 0.16).bone("cou1", "cou0", 0, 1.34, 0.22).bone("cou2", "cou1", 0, 1.54, 0.14).bone("tete", "cou2", 0, 1.74, 0.16).bone("machoire", "tete", 0, 1.735, 0.24).bone("queue", "bassin", 0, 1.02, -0.22).bone("chapeau", "tete", 0, 1.85, 0.16); s.paire("bras", "torse", 0.17, 1.14, 0.02, seul=True).paire("avant", "bras", 0.31, 0.96, -0.02).paire("cuisse", "bassin", 0.07, 0.86, 0, seul=True).paire("jambe", "cuisse", 0.075, 0.46, -0.03)
    s.avec("torse", R, "plume", 0.05, 0); s.boule(V(0, 1.04, 0.0), V(0.175, 0.185, 0.235), rot(-14), rug=0.008, fq=22); s.boule(V(0, 0.94, -0.10), V(0.15, 0.13, 0.17), os="bassin", rug=0.008, fq=22); s.courbe([V(0, 1.10, 0.14), V(0, 1.26, 0.245), V(0, 1.44, 0.205), V(0, 1.60, 0.115), V(0, 1.73, 0.145)], [0.088, 0.056, 0.047, 0.044, 0.050], 5, os=["cou0", "cou0", "cou1", "cou2"], k=0.03); c = V(0, 1.765, 0.175); s.avec("tete", R, "plume", 0.02, 1); s.boule(c, V(0.078, 0.080, 0.098)); s.lame(V(0, 1.0, -0.20), V(0, 1.06, -0.42), 0.17, 0.03, 0.4, os="queue", t=R2)
    s.avec("tete", (238, 222, 198), "os", 0.012, 1); s.courbe([c + V(0, -0.012, 0.06), c + V(0, -0.012, 0.135), c + V(0, -0.055, 0.185)], [0.044, 0.038, 0.028], 4); s.courbe([c + V(0, -0.055, 0.185), c + V(0, -0.115, 0.190), c + V(0, -0.140, 0.180)], [0.029, 0.019, 0.005], 4, t=(34, 28, 32)); s.avec("machoire", (220, 200, 176), "os", 0.008, 2); s.courbe([c + V(0, -0.045, 0.055), c + V(0, -0.062, 0.125), c + V(0, -0.105, 0.160)], [0.024, 0.020, 0.006], 4)
    s.avec("tete", (250, 246, 234), "verre", 0.002, 3); s.boule(c + V(0.046, 0.022, 0.034), 0.032, deux=True); s.boule(c + V(0.066, 0.022, 0.052), 0.0145, t=(18, 14, 18), deux=True); s.avec("tete", R2, "plume", 0.003, 3); s.boule(c + V(0.047, 0.033, 0.032), V(0.034, 0.024, 0.034), deux=True)
    s.avec("cuisse", R, "plume", 0.03, 0); s.tige(V(0.07, 0.88, 0), V(0.075, 0.72, 0.0), 0.075, 0.032, deux=True); s.avec("cuisse", (230, 118, 126), "ecaille", 0.01, 0); s.tige(V(0.075, 0.72, 0), V(0.075, 0.46, -0.03), 0.021, 0.019, deux=True); s.boule(V(0.075, 0.46, -0.03), 0.030, os="jambe", deux=True); s.tige(V(0.075, 0.46, -0.03), V(0.075, 0.03, 0.0), 0.019, 0.017, os="jambe", deux=True); [s.tige(V(0.075, 0.022, 0.0), V(0.075 + x, 0.012, 0.12), 0.016, 0.009, os="jambe", deux=True) for x in (-0.045, 0, 0.045)]
    s.avec("bras", C, "tissu", 0.02, 4); s.tige(V(0.17, 1.14, 0.02), V(0.31, 0.96, -0.02), 0.066, 0.056, deux=True); s.avec("avant", R, "plume", 0.02, 4); s.tige(V(0.31, 0.96, -0.02), V(0.40, 1.00, 0.20), 0.042, 0.028, deux=True); [s.lame(V(0.30 + 0.02 * i, 0.98, -0.02 + 0.055 * i), V(0.31 + 0.02 * i, 0.78 + 0.02 * i, -0.08 + 0.05 * i), 0.075, 0.018, 0.5, os="avant", deux=True, vers_=(1, 0, 0.2), t=R2 if i % 2 else R) for i in range(5)]
    # La veste à boutons, la casquette, le nœud papillon, la montre.
    s.avec("torse", C, "tissu", 0.02, 5); s.jupe(V(0, 1.235, 0.09), V(0, 0.90, -0.03), 0.10, 0.235, 0.014, 0, 0, 34, 1.12); s.tore(V(0, 1.225, 0.10), 0.090, 0.022, R=rot(24)); [s.boule(V(0.05, y, z), 0.015, t=OR, mat="or", k=0.002, deux=True) for y, z in ((1.14, 0.265), (1.05, 0.285), (0.96, 0.268))]; n = V(0, 1.215, 0.250); s.avec("cou0", (186, 38, 44), "tissu", 0.004, 6); s.boule(n, 0.022); [s.cone(n + V(0.012 * x, 0, 0), n + V(0.085 * x, 0.004, -0.012), 0.010, 0.040) for x in (-1, 1)]
    w = lambda *a: c + V(0, 0.062, -0.004) + rot(-8, 0, 7) @ V(*a); s.avec("chapeau", C, "tissu", 0.008, 7); s.cone(w(0, 0, 0), w(0, 0.055, 0), 0.080, 0.088, r=0.01); s.cone(w(0, 0.050, 0), w(0, 0.082, -0.004), 0.108, 0.098, r=0.014); s.boule(w(0, -0.055, 0), V(0.075, 0.06, 0.09), creux=True, k=0.004); s.avec(t=(28, 24, 32), mat="cuir", k=0.004); s.boule(w(0, 0.004, 0.090), V(0.070, 0.010, 0.056), rot(14)); s.avec(t=OR, mat="or", k=0.003); s.cone(w(0, 0.012, 0), w(0, 0.026, 0), 0.0845, 0.0855); s.boule(w(0, 0.046, 0.090), V(0.020, 0.020, 0.010)); return s


def _voyageur(h, l, P, haut, bas, tete, ventre=0.0, **v):
    s = Bandit(h, l, ventre=ventre, tris=6500, res=0.014); s.tronc(haut); s.bras_(haut); s.mains(P, g=1.1); s.jambes(bas); s.bottes((60, 44, 38), 0.3, False); s.visage(P, **v); tete(s); return s


def voyageur():
    def t(s):
        s.tignasse((90, 62, 42), 0.0, 0.0); s.moustache((90, 62, 42), 0.8, 0.0, 0.8); q, c = s.kt, s.t0; w = lambda *a: c + V(0, 0.090, -0.006) * q + V(*a) * q; s.avec("chapeau", (166, 126, 82), "tissu", 0.008, 7); s.cone(w(0, 0, 0), w(0, 0.075, 0), 0.096 * q, 0.090 * q, r=0.02); s.cone(w(0, -0.006, 0), w(0, 0.008, 0), 0.145 * q, 0.150 * q, r=0.005); s.cone(w(0, 0.008, 0), w(0, 0.030, 0), 0.098 * q, 0.096 * q, t=(52, 60, 74), k=0.002); s.avec("torse", (70, 82, 92), "tissu", 0.02, 3); s.jupe(V(0, 1.38, 0), V(0, 0.90, 0.02), 0.13, 0.22, 0.014, 0, 0, 44, 0.90); s.foulard((206, 170, 80))
    return _voyageur(1.68, 1.05, (226, 172, 140), (232, 220, 196), (92, 80, 72), t, 0.4, nez="rond")


def voyageuse():
    def t(s):
        q, c = s.kt, s.t0; s.avec("tete", (196, 196, 200), "poil", 0.02, 5); s.boule(c + V(0, 0.050, -0.030) * q, V(0.104, 0.098, 0.10) * q, rug=0.008, fq=30); s.boule(c + V(0, 0.018, 0.118) * q, V(0.088, 0.062, 0.062) * q, creux=True, k=0.01); s.boule(c + V(0, 0.150, -0.04) * q, 0.046 * q, rug=0.008, fq=30); s.avec("torse", (92, 112, 82), "tissu", 0.02, 3); s.jupe(V(0, 1.36, 0), V(0, 0.94, 0), 0.12, 0.24, 0.014, 6, 0.014, 0, 0.9); s.bone("cape", "bassin", 0, 0.98, 0); s.avec("cape", (120, 78, 92), "tissu", 0.02, 3); s.jupe(V(0, 1.0, 0), V(0, 0.03, 0), 0.16, 0.38, 0.015, 9, 0.022, 0, 0.92); s.avec("tete", OR, "or", 0.002, 12); s.tore(c + V(0.035, 0.006, 0.107) * q, 0.027 * q, 0.004 * q, R=rot(90, 6), deux=True)
    return _voyageur(1.56, 0.95, (232, 188, 164), (120, 78, 92), (70, 50, 60), t, 0.3, nez="fin", levres=(170, 70, 70))


def mecano():
    def t(s):
        s.moustache((60, 44, 36), 1.1, 0.03, 1.3); q, c = s.kt, s.t0; w = lambda *a: c + V(0, 0.078, -0.006) * q + rot(-6) @ (V(*a) * q); s.avec("chapeau", (86, 112, 148), "tissu", 0.012, 7); s.cone(w(0, 0, 0), w(0, 0.055, 0), 0.102 * q, 0.106 * q, r=0.01); s.boule(w(0, 0.06, -0.006), V(0.118, 0.040, 0.118) * q); s.boule(w(0, 0.006, 0.105) , V(0.075, 0.012, 0.055) * q, t=(56, 74, 104)); s.avec("torse", (86, 112, 148), "tissu", 0.02, 3); s.bloc(s.poitrine + V(0, -0.08, 0.128), (0.10, 0.12, 0.016), 0.02, R=rot(-6)); s.boule(s.taille + V(0, -0.02, 0.03), V(0.185, 0.16, 0.165)); s.tige(s.poitrine + V(0.085, 0.03, 0.12), s.ep * V(0.5, 1, 1) + V(0, 0.07, 0), 0.018, deux=True); s.foulard((190, 50, 44))
    return _voyageur(1.70, 1.2, (206, 146, 116), (206, 190, 160), (86, 112, 148), t, 0.5, nez="patate", menton=1.3, epais=1.4)


def cheval(t=(150, 88, 52), cr=(52, 34, 30), selle=True):
    s = Forme(0.017, 9500); s.souple = 0.05; H = 1.42; s.bone("torse", "racine", 0, H, 0).bone("cou", "torse", 0, H + 0.12, 0.52).bone("tete", "cou", 0, H + 0.66, 0.86).bone("machoire", "tete", 0, H + 0.58, 0.98).bone("queue", "torse", 0, H + 0.10, -0.66); s.paire("epaule", "torse", 0.15, H - 0.12, 0.46, seul=True).paire("patte", "epaule", 0.15, 0.66, 0.48).paire("hanche", "torse", 0.16, H - 0.06, -0.50, seul=True).paire("jarret", "hanche", 0.16, 0.66, -0.56)
    s.avec("torse", t, "poil", 0.09, 0); s.boule(V(0, H, 0.30), V(0.25, 0.30, 0.36)); s.boule(V(0, H + 0.02, -0.38), V(0.26, 0.30, 0.36)); s.boule(V(0, H - 0.04, -0.02), V(0.255, 0.27, 0.44)); s.tige(V(0, H + 0.10, 0.48), V(0, H + 0.60, 0.80), 0.20, 0.115, os="cou"); c = V(0, H + 0.62, 0.88); s.avec("tete", t, "poil", 0.05, 0); s.boule(c, V(0.105, 0.125, 0.135)); s.tige(c + V(0, -0.02, 0.06), c + V(0, -0.24, 0.30), 0.092, 0.070); s.tige(c + V(0, -0.14, 0.06), c + V(0, -0.29, 0.24), 0.055, 0.045, os="machoire", k=0.02); s.boule(c + V(0, -0.25, 0.325), V(0.070, 0.055, 0.055), t=(92, 62, 52)); s.boule(c + V(0.036, -0.235, 0.372), 0.014, creux=True, k=0.01, deux=True); s.cone(c + V(0.060, 0.10, -0.04), c + V(0.080, 0.235, -0.03), 0.036, 0.008, k=0.02, deux=True); s.avec("tete", (250, 246, 234), "verre", 0.002, 2); s.boule(c + V(0.088, 0.025, 0.055), 0.036, deux=True); s.boule(c + V(0.112, 0.022, 0.066), 0.018, t=(30, 20, 18), deux=True); s.avec("tete", tuple(int(x * 0.8) for x in t), "poil", 0.003, 2); s.boule(c + V(0.089, 0.040, 0.052), V(0.038, 0.026, 0.038), deux=True); s.boule(c + V(0, 0.02, 0.13), V(0.03, 0.10, 0.03), rot(-40), t=(240, 226, 200), g=0, k=0.02)
    s.avec("epaule", t, "poil", 0.05, 0); s.tige(V(0.15, H - 0.10, 0.44), V(0.15, 0.68, 0.48), 0.115, 0.058, deux=True); s.tige(V(0.15, 0.68, 0.48), V(0.15, 0.10, 0.46), 0.052, 0.040, os="patte", deux=True, t=tuple(int(x * 0.62) for x in t)); s.cone(V(0.15, 0.115, 0.46), V(0.15, 0.0, 0.48), 0.052, 0.078, os="patte", deux=True, t=cr, k=0.01); s.avec("hanche", t); s.tige(V(0.15, H - 0.04, -0.46), V(0.16, 0.70, -0.52), 0.155, 0.066, deux=True); s.tige(V(0.16, 0.70, -0.56), V(0.16, 0.10, -0.50), 0.056, 0.042, os="jarret", deux=True, t=tuple(int(x * 0.62) for x in t)); s.cone(V(0.16, 0.115, -0.50), V(0.16, 0.0, -0.48), 0.052, 0.078, os="jarret", deux=True, t=cr, k=0.01)
    s.avec("cou", cr, "poil", 0.03, 3); s.courbe([V(0, H + 0.80, 0.86), V(0, H + 0.68, 0.70), V(0, H + 0.42, 0.52), V(0, H + 0.20, 0.36)], [0.05, 0.062, 0.062, 0.05], 5, rug=0.02, fq=16); s.avec("queue", cr, "poil", 0.03, 4); s.courbe([V(0, H + 0.12, -0.70), V(0, H - 0.06, -0.88), V(0, H - 0.50, -0.92), V(0, H - 0.86, -0.86)], [0.05, 0.075, 0.070, 0.015], 5, rug=0.02, fq=14)
    if selle: s.avec("torse", (104, 58, 36), "cuir", 0.03, 5); s.boule(V(0, H + 0.24, -0.02), V(0.23, 0.085, 0.27)); s.boule(V(0, H + 0.33, -0.24), V(0.17, 0.09, 0.05)); s.tige(V(0, H + 0.28, 0.22), V(0, H + 0.42, 0.24), 0.04, 0.05); s.avec("torse", (190, 56, 46), "tissu", 0.02, 6); s.jupe(V(0, H + 0.05, -0.38), V(0, H + 0.05, 0.30), 0.275, 0.275, 0.016, 0, 0); s.boule(V(0, H - 0.40, 0), V(0.34, 0.42, 0.6), creux=True, k=0.01)
    return s


def cheval2(): return cheval((214, 198, 170), (120, 92, 70))
def cheval3(): return cheval((70, 56, 58), (30, 24, 28))


def garde():
    """Payé à la journée. Ça se voit."""
    s = Bandit(1.80, 1.20, ventre=0.55, m=1.10, jambe=0.95, tete=1.45, tris=9000); P, B1, B2, M = (222, 158, 124), (58, 92, 84), (38, 62, 58), (96, 58, 34)
    s.tronc(B1, gros=1.02); s.bras_(B1, r=(0.066, 0.054, 0.052, 0.046), manche=(0.054, 0.062)); s.mains(P, g=1.2); s.jambes((196, 178, 142)); s.bottes((44, 32, 30), 0.66); s.visage(P, "rond", 1.05, 1.0, sourcil=M, epais=1.6); s.moustache(M, 1.05, 0.055, 1.25); s.tignasse(M, 0.01, 0.0)
    q, c = s.kt, s.t0; w = lambda *a: c + V(0, 0.088, -0.004) * q + V(*a) * q; s.avec("chapeau", B2, "tissu", 0.006, 7); s.cone(w(0, 0, 0), w(0, 0.092, 0.020), 0.106 * q, 0.086 * q, r=0.012); s.cone(w(0, 0.002, 0), w(0, 0.026, 0.002), 0.109 * q, 0.108 * q, t=(206, 158, 62), k=0.002); s.boule(w(0, -0.006, 0.098), V(0.074, 0.007, 0.060) * q, rot(18), t=(28, 22, 26), k=0.002); s.boule(w(0, 0.055, 0.098), V(0.020, 0.022, 0.008) * q, t=OR, k=0.002)
    s.avec("torse", OR, "or", 0.003, 8); [s.boule(V(0.055, y, 0.205 - 0.03 * abs(y - 1.2)), 0.013, deux=True) for y in (1.34, 1.24, 1.14)]; s.avec("torse", (122, 74, 42), "cuir", 0.006, 9); s.tige(V(-0.17, 1.46, 0.10), V(0.16, 1.02, 0.225), 0.018, 0.018); s.etui(1); s.revolver(k=1.4); return s


def rival():
    """Une autre bande. Mêmes horaires."""
    s = Bandit(1.82, 1.08, ventre=0.15, m=1.10, jambe=1.0, tete=1.40, tris=8000); P, N, R = (196, 140, 106), (58, 46, 50), (170, 44, 38)
    s.tronc((150, 118, 82)); s.bras_((150, 118, 82), r=(0.060, 0.050, 0.047, 0.042), manche=(0.050, 0.058)); s.mains(P, g=1.2); s.jambes((74, 66, 78)); s.bottes((56, 38, 30), 0.66); s.visage(P, "long", 0.9, 0.9, sourcil=(26, 20, 22), epais=2.0); s.tignasse((26, 20, 22), 0.03, 0.0); s.chapeau(N, R, 0.265, 0.135, 1.0, 0.03, incline=(-2, 0, 0))
    s.avec("torse", N, "cuir", 0.02, 3); s.jupe(V(0, 1.42, 0), V(0, 0.98, 0.02), 0.150, 0.225, 0.016, 0, 0, 50, 0.94); q, c = s.kt, s.t0; s.avec("tete", R, "tissu", 0.006, 6); s.boule(c + V(0, -0.052, 0.040) * q, V(0.098, 0.060, 0.078) * q, k=0.006); s.cone(c + V(0, -0.085, 0.060) * q, c + V(0, -0.185, 0.085) * q, 0.075 * q, 0.008 * q); s.foulard(R); s.etui(1); s.revolver(k=1.4); return s


def vautour():
    s = Forme(0.012, 6000); s.souple = 0.03; N = (58, 46, 48); s.bone("torse", "racine", 0, 0.52, 0).bone("cou", "torse", 0, 0.70, 0.14).bone("tete", "cou", 0, 0.86, 0.26); s.paire("aile", "torse", 0.13, 0.62, 0.02, seul=True).paire("bout", "aile", 0.60, 0.62, 0.0)
    s.avec("torse", N, "plume", 0.05, 0); s.boule(V(0, 0.52, 0), V(0.16, 0.20, 0.20), rot(-20), rug=0.012, fq=20); s.lame(V(0, 0.45, -0.12), V(0, 0.30, -0.42), 0.22, 0.04, 0.2); s.tore(V(0, 0.68, 0.12), 0.085, 0.05, R=rot(30), t=(226, 214, 190), rug=0.012, fq=30); s.avec("cou", (214, 130, 116), "peau", 0.02, 1); s.courbe([V(0, 0.68, 0.12), V(0, 0.80, 0.21), V(0, 0.86, 0.25)], [0.045, 0.034, 0.036], 4); s.boule(V(0, 0.875, 0.27), V(0.05, 0.052, 0.062), os="tete"); s.courbe([V(0, 0.87, 0.31), V(0, 0.865, 0.385), V(0, 0.815, 0.40)], [0.027, 0.022, 0.004], 4, os=["tete"] * 2, t=(226, 178, 88), mat="os", k=0.006); s.boule(V(0.035, 0.89, 0.30), 0.017, os="tete", t=(250, 240, 200), mat="verre", k=0.002, deux=True); s.boule(V(0.043, 0.89, 0.312), 0.008, os="tete", t=(20, 14, 14), mat="verre", k=0.001, deux=True)
    s.avec("aile", N, "plume", 0.02, 3); s.lame(V(0.10, 0.62, 0.0), V(0.62, 0.64, 0.0), 0.34, 0.035, 0, deux=True, vers_=(0, 1, 0)); [s.lame(V(0.56, 0.63, 0.11 - 0.075 * i), V(1.08 - 0.05 * i, 0.64, 0.12 - 0.13 * i), 0.085, 0.024, 0.3, os="bout", deux=True, vers_=(0, 1, 0)) for i in range(5)]; s.avec("torse", (200, 140, 90), "ecaille", 0.01, 0); s.tige(V(0.06, 0.38, 0), V(0.07, 0.03, 0.02), 0.024, 0.017, deux=True); [s.tige(V(0.07, 0.02, 0.02), V(0.07 + x, 0.012, 0.11), 0.014, 0.007, deux=True) for x in (-0.04, 0, 0.04)]; return s


TOUS = {f.__name__: f for f in (fantome, tireur, dame, corbeau, cogneur, voltige, docteur, marshal, marcel, voyageur, voyageuse, mecano, cheval, cheval2, cheval3, vautour, garde, rival)}
