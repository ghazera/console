"""Ce qui se tient debout et ne devrait pas."""
from corps import Gens, V, rot
from heros import SALE, LIN, CUIR, FER, ROUILLE, OR, NOIR
import numpy as np
OS, OSS, SANG = (206, 192, 160), (168, 150, 116), (128, 34, 30)


def squelette(s, t=OS, cotes=6, crane=True, rr=1.0):
    """Des os, et rien entre."""
    u = s.u; s.avec("torse", t, "os", 0.010, 0); a, b = V(0, s.yb + 0.03, 0.0) , s.cou - V(0, 0.02, 0.02)
    n = 9; [s.boule(a + (b - a) * (i / n) + V(0, 0, -0.035 * np.sin(i / n * 3.1)) * u, V(0.030, 0.022, 0.030) * u * rr, os="bassin" if i < 2 else "torse") for i in range(n + 1)]
    for i in range(cotes):
        f = i / max(1, cotes - 1); y = s.poitrine[1] + (0.125 - 0.225 * f) * u; w = (0.115 + 0.055 * np.sin(np.pi * (0.25 + 0.6 * f))) * u * s.L; z0 = s.poitrine[2] - 0.045 * u; d = 0.035 * f * u
        P = [V(0.02 * u, y + 0.03 * u, z0 - 0.02 * u), V(w * 0.85, y + 0.012 * u, z0 - 0.015 * u), V(w, y - 0.03 * u - d * 0.4, z0 + 0.06 * u), V(w * (0.30 + 0.45 * f), y - 0.055 * u - d, z0 + 0.15 * u)]
        s.courbe(P, 0.0125 * u * rr, 3, deux=True, k=0.004)
    s.bloc(s.poitrine + V(0, -0.005, 0.108) * u, (0.017 * u, 0.080 * u, 0.008 * u), 0.006, k=0.008); s.tige(s.ep * V(0.15, 1, 1) + V(0, 0.03, 0.06) * u, s.ep + V(0, 0.02, 0), 0.013 * u * rr, deux=True); s.boule(s.ep * V(0.62, 1, 1) + V(0, -0.05, -0.085) * u, V(0.055, 0.075, 0.012) * u, deux=True)
    s.avec("bassin", t, "os", 0.02, 0); s.boule(V(0.075, s.yb + 0.03, -0.005) * V(u, 1, u), V(0.070, 0.070, 0.030) * u * rr, deux=True); s.boule(V(0, s.yb - 0.03, 0.0), V(0.05, 0.035, 0.035) * u)
    s.avec("bras", t, "os", 0.008, 0); s.boule(s.ep, 0.036 * u * rr, deux=True); s.tige(s.ep, s.co, 0.019 * u * rr, deux=True); s.boule(s.co, 0.029 * u * rr, deux=True); s.tige(s.co + V(0.012, 0, 0) * u, s.po + V(0.012, 0, 0) * u, 0.0125 * u * rr, os="avant", deux=True); s.tige(s.co - V(0.012, 0, 0) * u, s.po - V(0.010, 0, 0) * u, 0.0125 * u * rr, os="avant", deux=True)
    s.avec("cuisse", t, "os", 0.008, 0); s.boule(s.ha, 0.040 * u * rr, deux=True); s.tige(s.ha, s.ge, 0.024 * u * rr, deux=True); s.boule(s.ge, 0.037 * u * rr, deux=True); s.tige(s.ge, s.ch, 0.021 * u * rr, 0.016 * u * rr, os="jambe", deux=True); s.boule(s.ch + V(0, -0.045, 0.045) * u, V(0.036, 0.024, 0.095) * u, os="jambe", deux=True, k=0.02)
    s.mains(t, "os", 0.95)
    s.avec("torse", t, "os", 0.008, 0); [s.boule(s.cou + V(0, -0.05 + 0.045 * i, -0.012 + 0.006 * i) * u, V(0.030, 0.021, 0.030) * u) for i in range(4)]
    if crane: tete_mort(s, t)
    return s


def tete_mort(s, t=OS, feu=(214, 90, 40), f=0.9, c=None, q=None, os="tete", machoire=0.02, g=1):
    c = s.t0 if c is None else c; q = s.kt if q is None else q; s.avec(os, t, "os", 0.014, g)
    s.boule(c + V(0, 0.035, -0.015) * q, V(0.080, 0.085, 0.098) * q); s.boule(c + V(0, -0.028, 0.045) * q, V(0.052, 0.045, 0.045) * q, k=0.02); s.tige(c + V(0.020, 0.020, 0.080) * q, c + V(0.066, 0.012, 0.050) * q, 0.013 * q, deux=True); s.tige(c + V(0.050, -0.022, 0.062) * q, c + V(0.074, -0.016, 0.005) * q, 0.011 * q, deux=True)
    s.boule(c + V(0.031, -0.004, 0.084) * q, V(0.022, 0.020, 0.030) * q, creux=True, k=0.008, deux=True); s.boule(c + V(0, -0.034, 0.094) * q, V(0.010, 0.017, 0.018) * q, creux=True, k=0.005)
    if f: s.boule(c + V(0.030, -0.004, 0.058) * q, 0.0125 * q, t=feu, mat="lueur", feu=f, k=0.002, deux=True)
    m = V(0, -machoire, 0.0) * q; s.tige(c + m + V(0.060, -0.040, 0.0) * q, c + m + V(0.030, -0.092, 0.062) * q, 0.019 * q, k=0.008, deux=True); s.tige(c + V(0.062, -0.010, -0.004) * q, c + m + V(0.060, -0.040, 0.0) * q, 0.016 * q, k=0.008, deux=True); s.tige(c + m + V(-0.030, -0.092, 0.062) * q, c + m + V(0.030, -0.092, 0.062) * q, 0.020 * q, k=0.008)
    for i in range(-3, 4): s.tige(c + V(0.0105 * i, -0.060, 0.086 - 0.0016 * i * i) * q, c + V(0.0105 * i, -0.074, 0.086 - 0.0016 * i * i) * q, 0.0048 * q, k=0.002); s.tige(c + m + V(0.0105 * i, -0.080, 0.080 - 0.0016 * i * i) * q, c + m + V(0.0105 * i, -0.068, 0.082 - 0.0016 * i * i) * q, 0.0046 * q, k=0.002)
    return s


def epee(s, l=0.85, main="D", larg=0.055, t=FER, garde=0.11, mat="metal", ebreche=True):
    c = s.main * V(1 if main == "D" else -1, 1, 1); s.avec("main" + main, (70, 48, 34), "cuir", 0.003, 7); s.tige(c + V(0, 0, -0.10), c + V(0, 0, 0.09), 0.015); s.avec("main" + main, t, mat, 0.004, 7); s.boule(c + V(0, 0, -0.115), 0.024); s.bloc(c + V(0, 0, 0.10), (0.016, garde, 0.013), 0.008); s.lame(c + V(0, 0, 0.10), c + V(0, 0, 0.10 + l), larg, 0.016, 0.22, vers_=(1, 0, 0))
    if ebreche: [s.boule(c + V(0, larg * 0.52 * (1 if i % 2 else -1), 0.10 + l * (0.3 + 0.17 * i)), 0.018, creux=True, k=0.002) for i in range(4)]
    return s


def sergent():
    s = squelette(Gens(1.85, 1.05, voute=0.18)); s.avec("tete", ROUILLE, "metal", 0.006, 2); c = s.t0; s.boule(c + V(0, 0.055, -0.015), V(0.100, 0.085, 0.116)); s.boule(c + V(0, 0.0, 0.03), V(0.088, 0.075, 0.13), creux=True, k=0.004); s.cone(c + V(0, 0.040, -0.015), c + V(0, 0.056, -0.015), 0.150, 0.118, r=0.005)
    s.epaulieres(ROUILLE, r=0.084); s.avec("torse", (112, 60, 48), "tissu", 0.01, 3); s.jupe(s.cou + V(0, -0.06, 0), V(0, 0.98, 0.0), 0.10, 0.185, 0.012, 5, 0.012, 60, 0.85, 0.35); s.tunique((112, 60, 48), 0.62, 0.20, 6, 0.02, dechire=0.4); s.ceinture(CUIR, 1.03, 0.14)
    epee(s, 0.78); g = s.main * V(-1, 1, 1); s.avec("mainG", (108, 80, 54), "planches", 0.006, 7); s.cone(g + V(-0.03, 0.03, 0.0), g + V(-0.075, 0.03, 0.0), 0.30, 0.27, r=0.012); s.avec("mainG", ROUILLE, "metal", 0.004, 7); s.boule(g + V(-0.075, 0.03, 0), V(0.05, 0.085, 0.085)); s.tore(g + V(-0.045, 0.03, 0), 0.295, 0.014, R=rot(0, 0, 90)); return s


def servant():
    s = squelette(Gens(1.62, 0.9, voute=0.55, m=0.9), OSS, cotes=5); s.tunique((78, 66, 70), 0.66, 0.19, 6, 0.02, dechire=0.45); s.avec("torse", (78, 66, 70), "tissu", 0.01, 3); s.jupe(s.cou + V(0, -0.05, 0), V(0, 0.98, 0.02), 0.09, 0.165, 0.012, 5, 0.012, 40, 0.85, 0.25)
    s.avec("torse", (190, 178, 150), "tissu", 0.004, 4); s.tore(s.cou + V(0, 0.0, 0.0), 0.075, 0.024, rug=0.01, fq=40); c = s.main * V(-1, 1, 1); s.avec("mainG", OR, "or", 0.003, 7); s.cone(c + V(-0.02, 0.05, 0.06), c + V(-0.02, 0.066, 0.06), 0.15, 0.165, r=0.006); s.cone(c + V(-0.02, 0.07, 0.05), c + V(-0.02, 0.16, 0.05), 0.022, 0.045); d = s.main; s.avec("mainD", FER, "metal", 0.003, 7); s.tige(d + V(0, 0, -0.05), d + V(0, 0, 0.07), 0.012); s.lame(d + V(0, 0, 0.06), d + V(0, 0.01, 0.30), 0.05, 0.012, 0.5, vers_=(1, 0, 0)); return s


def goule():
    s = Gens(1.72, 0.92, voute=1.0, bras=1.28, m=0.82, tete=1.1, jambe=0.92); P = (142, 138, 116); s.tronc(P, "peau", 0.86); s.bras_(P, "peau", (0.052, 0.044, 0.044, 0.032)); s.mains(P, g=1.35, griffes=0.07, poing=False); s.jambes(P, "peau", (0.078, 0.056, 0.050, 0.036), pied=1.2)
    s.avec("torse", P, "peau", 0.012, 0); [s.courbe([s.poitrine + V(0.02, 0.05 - 0.05 * i, -0.13), s.poitrine + V(0.13, 0.03 - 0.05 * i, -0.02), s.poitrine + V(0.06, -0.01 - 0.05 * i, 0.12)], 0.012, 3, deux=True) for i in range(4)]; [s.boule(s.taille * (1 - t) + s.cou * t + V(0, 0.02, -0.125 - 0.03 * np.sin(t * 3)), 0.030) for t in np.linspace(0, 0.92, 7)]
    c = s.t0; s.avec("tete", P, "peau", 0.022, 1); s.boule(c + V(0, 0.03, -0.02), V(0.085, 0.088, 0.105)); s.boule(c + V(0, -0.045, 0.05), V(0.062, 0.058, 0.070)); s.tige(c + V(0.012, 0.018, 0.090), c + V(0.060, 0.030, 0.070), 0.016, deux=True); s.boule(c + V(0.032, -0.002, 0.090), 0.020, creux=True, k=0.012, deux=True); s.boule(c + V(0.032, -0.002, 0.074), 0.013, t=(226, 196, 90), mat="lueur", feu=0.8, k=0.002, deux=True); s.boule(c + V(0, -0.028, 0.115), V(0.012, 0.016, 0.02), creux=True, k=0.006)
    s.boule(c + V(0, -0.070, 0.105), V(0.046, 0.034, 0.05), creux=True, k=0.01, t=SANG); [s.tige(c + V(0.012 * i, -0.040, 0.112 - 0.002 * i * i), c + V(0.012 * i, -0.068, 0.110 - 0.002 * i * i), 0.006, 0.0025, mat="os", t=OS, k=0.001) for i in range(-3, 4)]; [s.tige(c + V(0.012 * i, -0.104, 0.098 - 0.002 * i * i), c + V(0.012 * i, -0.080, 0.104 - 0.002 * i * i), 0.006, 0.0025, mat="os", t=OS, k=0.001) for i in range(-3, 4)]
    s.lame(c + V(0.075, -0.01, -0.01), c + V(0.155, 0.075, -0.06), 0.055, 0.012, 0.8, deux=True, vers_=(0.3, 0, 1)); s.avec("tete", (70, 60, 48), "poil", 0.006, 8); [s.tige(c + V(0.07 * np.sin(a), 0.09, -0.05 - 0.05 * np.cos(a)), c + V(0.10 * np.sin(a), -0.10 - 0.05 * np.sin(3 * a), -0.09 - 0.06 * np.cos(a)), 0.009, 0.004) for a in np.linspace(-1.4, 1.4, 9)]
    s.tunique((92, 74, 58), 0.60, 0.17, 5, 0.02, dechire=0.6, haut=1.0); return s


def chevalier():
    s = Gens(2.05, 1.18, voute=0.1, m=1.1); A = (92, 94, 100); s.tronc(A, "metal", 1.05); s.bras_((60, 58, 60), "metal"); s.mains(A, "metal", 1.25); s.jambes(A, "metal"); s.plastron(A, gros=1.12); s.epaulieres(A, r=0.115, lames=3); s.brassards(A, r=0.066); s.greves(A, r=0.074)
    c = s.t0; q = s.kt; s.avec("tete", A, "metal", 0.012, 2); s.boule(c + V(0, 0.02, -0.005), V(0.105, 0.135, 0.125) * 1.05); s.cone(c + V(0, -0.15, 0.01), c + V(0, -0.02, 0.01), 0.075, 0.108); s.tige(c + V(0, 0.02, 0.10), c + V(0, -0.09, 0.155), 0.045, 0.022, k=0.05); s.bloc(c + V(0, 0.028, 0.115), (0.082, 0.0085, 0.05), 0.003, creux=True, k=0.002); s.boule(c + V(0.034, 0.028, 0.075), 0.014, feu=1.0, t=(220, 60, 36), mat="lueur", k=0.001, deux=True); [s.bloc(c + V(0.026 * i, -0.05, 0.145), (0.005, 0.03, 0.05), 0.002, creux=True, k=0.001) for i in (-1, 0, 1)]
    s.courbe([c + V(0.09, 0.09, 0), c + V(0.20, 0.15, -0.02), c + V(0.25, 0.27, 0.0), c + V(0.21, 0.38, 0.05)], [0.034, 0.030, 0.020, 0.006], 4, mat="os", t=(120, 104, 84), deux=True)
    s.tunique((94, 34, 34), 0.40, 0.25, 7, 0.02, dechire=0.3, haut=1.10, ouvert=40); s.cape((94, 34, 34), 0.10, 0.42, 9, 0.035, 0.22); s.ceinture(CUIR, 1.04, 0.165); epee(s, 1.18, larg=0.10, garde=0.17, t=(120, 122, 126)); return s


def contrefort():
    s = Gens(2.5, 1.55, voute=0.5, bras=1.18, m=1.5, res=0.019, tete=1.0, jambe=0.82); P, L = (138, 134, 126), (94, 90, 84); u = s.u; r = np.random.default_rng(4)
    def tas(c, h, os, n, deux=True, t=P):
        for i in range(n): o = V(*(r.random(3) - 0.5)) * h * 1.1; g = 0.78 + 0.36 * r.random(); s.bloc(c + o, h * (0.66 + 0.34 * r.random(3)), 0.03, R=rot(*(r.random(3) * 40 - 20)), os=os, t=tuple(int(x * g) for x in t), mat="pierre", k=0.004, rug=0.008, fq=16, deux=deux)
    s.avec("torse", P, "pierre", 0.01, 0); tas(s.poitrine + V(0.14, 0.03, 0) * u, V(0.17, 0.17, 0.16) * u, "torse", 4); tas(s.taille, V(0.15, 0.13, 0.13) * u, "torse", 3, False); tas(V(0, s.yb, 0), V(0.18, 0.10, 0.13) * u, "bassin", 3, False); tas(s.ep + V(0.03, 0.02, 0), V(0.13, 0.12, 0.12) * u, "bras", 2); tas((s.ep + s.co) / 2, V(0.08, 0.14, 0.08) * u, "bras", 2); tas((s.co + s.po) / 2, V(0.10, 0.16, 0.10) * u, "avant", 3); tas(s.po + V(0, -0.07, 0.02), V(0.11, 0.10, 0.11) * u, "main", 2); tas((s.ha + s.ge) / 2, V(0.10, 0.17, 0.10) * u, "cuisse", 2); tas((s.ge + s.ch) / 2, V(0.10, 0.17, 0.10) * u, "jambe", 2); tas(s.ch + V(0, -0.03, 0.05) * u, V(0.12, 0.06, 0.16) * u, "jambe", 1)
    s.avec("tete", P, "pierre", 0.02, 1); c = s.t0; s.bloc(c, (0.105, 0.13, 0.115), 0.03, rug=0.008); s.bloc(c + V(0, 0.045, 0.115), (0.10, 0.026, 0.03), 0.012); s.bloc(c + V(0, -0.02, 0.12), (0.024, 0.05, 0.028), 0.01); s.bloc(c + V(0.05, 0.0, 0.12), (0.026, 0.018, 0.03), 0.006, creux=True, k=0.004, deux=True); s.boule(c + V(0.05, 0.0, 0.095), 0.016, feu=0.9, t=(230, 150, 60), mat="lueur", k=0.001, deux=True); s.bloc(c + V(0, -0.085, 0.12), (0.055, 0.008, 0.03), 0.003, creux=True, k=0.003)
    s.avec("torse", (86, 104, 62), "feuille", 0.01, 5); [s.courbe([V(x, 2.05, 0.12), V(x * 1.2, 1.8, 0.26), V(x * 0.7, 1.5, 0.24), V(x * 1.1, 1.25, 0.22)], [0.024, 0.018, 0.012, 0.008], 3, rug=0.012, fq=30) for x in (-0.25, 0.12)]; return s


def gargouille():
    s = Gens(1.62, 1.1, voute=0.95, bras=1.15, m=1.12, res=0.0145, tete=1.15, jambe=0.86); P = (128, 126, 118); s.tronc(P, "pierre", 0.95); s.bras_(P, "pierre"); s.mains(P, "pierre", 1.35, griffes=0.05, poing=False); s.jambes(P, "pierre", pied=1.2); c = s.t0
    s.avec("tete", P, "pierre", 0.024, 1); s.boule(c + V(0, 0.02, -0.01), V(0.088, 0.085, 0.100)); s.boule(c + V(0, -0.02, 0.10), V(0.055, 0.045, 0.085)); s.boule(c + V(0, -0.055, 0.135), V(0.040, 0.022, 0.065), creux=True, k=0.008); s.boule(c + V(0, -0.085, 0.085), V(0.045, 0.020, 0.075)); s.tige(c + V(0.010, 0.030, 0.10), c + V(0.070, 0.055, 0.055), 0.020, 0.014, deux=True); s.boule(c + V(0.038, 0.012, 0.092), 0.016, creux=True, k=0.008, deux=True); s.boule(c + V(0.036, 0.012, 0.078), 0.011, feu=0.9, t=(120, 220, 190), mat="lueur", k=0.001, deux=True)
    [s.tige(c + V(0.030, -0.045 + 0.0 * i, 0.12 + 0.025 * i), c + V(0.028, -0.072, 0.125 + 0.025 * i), 0.007, 0.003, k=0.002, deux=True) for i in range(3)]; s.courbe([c + V(0.05, 0.075, -0.01), c + V(0.10, 0.17, -0.06), c + V(0.09, 0.26, -0.15)], [0.026, 0.020, 0.005], 4, deux=True); s.lame(c + V(0.080, 0.0, -0.02), c + V(0.19, 0.06, -0.06), 0.07, 0.016, 0.8, deux=True, vers_=(0, 0.2, 1))
    s.paire("aile", "torse", 0.09, float(s.ep[1]) + 0.02, float(s.ep[2]) - 0.12, seul=True); s.paire("plume", "aile", 0.48, float(s.ep[1]) + 0.46, float(s.ep[2]) - 0.26); a, b = V(0.09, s.ep[1] + 0.02, s.ep[2] - 0.12), V(0.48, s.ep[1] + 0.46, s.ep[2] - 0.26); s.avec("aile", P, "pierre", 0.02, 0); s.tige(a, b, 0.036, 0.026, deux=True); s.avec("plume"); bouts = [V(1.05, b[1] - 0.05, b[2] - 0.10), V(0.95, b[1] - 0.45, b[2] - 0.06), V(0.62, b[1] - 0.72, b[2]), V(0.30, b[1] - 0.78, b[2] + 0.08)]
    [s.tige(b, q, 0.021, 0.008, deux=True) for q in bouts]
    for q, r in zip(bouts[:-1], bouts[1:]): membrane(s, b, q, r, "plume")
    s.courbe([V(0, 0.95, -0.10), V(0.02, 0.60, -0.38), V(0.05, 0.30, -0.62), V(0.12, 0.34, -0.86)], [0.045, 0.034, 0.024, 0.010], 4, os=["bassin"], k=0.02); return s


def membrane(s, a, b, c, os, ep=0.011, creux=0.12, **x):
    """Un voile tendu entre trois points."""
    a, b, c = V(*a), V(*b), V(*c); n = np.cross(b - a, c - a); A = np.linalg.norm(n); n /= A; o = (a + b + c) / 3; e = max(ep, s.res * 0.85); m = (b + c) / 2; ray = float(max(np.linalg.norm(q - o) for q in (a, b, c)))
    def f(p):
        h = np.abs(p @ n) - e; d = h
        for u, v, w in ((a, b, c), (b, c, a), (c, a, b)):
            t = np.cross(n, v - u); t /= np.linalg.norm(t); t = -t if (w - u) @ t > 0 else t; q = (p - (u - o)) @ t
            if u is b: k = np.linalg.norm(p - (m - o) - t * creux * 0.2, axis=-1); q = np.maximum(q, creux * 1.5 - k)
            d = np.maximum(d, q)
        return d * 0.9
    x.setdefault("deux", True); return s._p(f, o, None, ray, {**x, "os": os})


def aveugle():
    s = Gens(1.70, 0.86, voute=1.0, m=0.80, tete=1.08); P = (168, 160, 136); C1, C2 = (70, 82, 88), (52, 58, 66); s.tronc(C1); s.bras_(C1, manche=(0.060, 0.110)); s.mains(P, g=1.25, griffes=0.05, poing=False); s.jambes(C2); s.crane(P, nez=2.3, machoire=0.8, joue=0.78, age=1)
    c = s.t0; s.avec("tete", (150, 128, 100), "tissu", 0.006, 6); s.cone(c + V(0, -0.014, 0.0), c + V(0, 0.022, 0.004), 0.098, 0.099, r=0.008); s.avec("tete", SANG, "tissu", 0.01, 6); [s.boule(c + V(0.034, 0.004, 0.096), V(0.016, 0.013, 0.008), deux=True), s.tige(c + V(0.034, -0.01, 0.094), c + V(0.040, -0.075, 0.080), 0.0045, 0.003, deux=True)]
    s.avec("tete", (176, 172, 160), "poil", 0.012, 8); [s.courbe([c + V(0.05 * np.sin(a), 0.10, -0.02 - 0.05 * np.cos(a)), c + V(0.115 * np.sin(a), 0.02, -0.03 - 0.07 * np.cos(a)), c + V(0.14 * np.sin(a), -0.20, -0.03 - 0.10 * np.cos(a)), c + V(0.17 * np.sin(a), -0.40 - 0.06 * np.sin(5 * a), 0.0 - 0.10 * np.cos(a))], [0.028, 0.024, 0.017, 0.005], 3, rug=0.006, fq=30, os=["tete", "tete", "torse"]) for a in np.linspace(-1.75, 1.75, 11)]
    s.tunique(C1, 0.06, 0.32, 9, 0.03, dechire=0.16, haut=1.12); s.avec("torse", C2, "tissu", 0.02, 3); s.jupe(s.cou + V(0, 0.0, -0.01), s.poitrine + V(0, -0.22, 0), 0.08, 0.27, 0.014, 7, 0.02, 0, 0.8, 0.3); s.ceinture(CUIR, 1.02, 0.145)
    # Une ceinture de petits crânes, et un bâton où pendent des yeux qui, eux, voient.
    [tete_mort(s, OSS, f=0, c=V(0.15 * np.sin(a), 0.95, 0.15 * np.cos(a)), q=0.42, os="bassin", g=6) for a in (-0.7, 0.0, 0.7)]; d = s.main; s.avec("mainD", (86, 70, 54), "bois", 0.010, 7); s.courbe([d + V(0, -0.72, 0), d + V(0.02, 0, 0), d + V(-0.02, 0.45, 0.0), d + V(0.03, 0.80, 0.02), d + V(0.13, 0.90, 0.04), d + V(0.16, 0.80, 0.05)], [0.020, 0.021, 0.022, 0.026, 0.018, 0.008], 4); s.courbe([d + V(0.0, 0.70, 0.01), d + V(-0.10, 0.84, 0.02), d + V(-0.13, 0.76, 0.03)], [0.018, 0.012, 0.006], 3)
    for x, y in ((0.16, 0.70), (-0.13, 0.67), (0.06, 0.62)): s.tige(d + V(x, y + 0.10, 0.05), d + V(x, y, 0.05), 0.0045); s.boule(d + V(x, y - 0.03, 0.05), 0.034, t=(214, 206, 186), mat="verre", k=0.002); s.boule(d + V(x, y - 0.03, 0.077), 0.0135, t=(140, 214, 170), mat="lueur", feu=0.9, k=0.001)
    return s


def armure():
    s = Gens(1.98, 1.1, m=1.05); A, Z = (150, 146, 136), (18, 16, 18); s.avec("torse", Z, "tissu", 0.05, 0); s.boule(s.poitrine, V(0.13, 0.16, 0.09)); s.boule(s.taille, V(0.09, 0.15, 0.07)); s.bras_(Z, r=(0.036, 0.032, 0.030, 0.026)); s.mains(A, "metal", 1.2); s.jambes(Z, r=(0.05, 0.04, 0.036, 0.03)); s.plastron(A, gros=1.08); s.epaulieres(A, r=0.100, lames=3); s.brassards(A, r=0.060); s.greves(A, r=0.070)
    s.avec("bassin", A, "metal", 0.004, 4); [s.cone(V(0, 1.08 - 0.055 * i, 0) * s.u, V(0, 1.02 - 0.055 * i, 0) * s.u, 0.155 + 0.018 * i, 0.172 + 0.018 * i, r=0.006) for i in range(4)]
    # Le heaume est ouvert : on voit que c'est vrai.
    c = s.t0 + V(0, 0.03, 0); s.avec("tete", A, "metal", 0.01, 2); s.boule(c, V(0.112, 0.145, 0.130)); s.boule(c + V(0, -0.01, 0.02), V(0.098, 0.128, 0.118), creux=True, k=0.004); s.bloc(c + V(0, -0.015, 0.13), (0.072, 0.088, 0.06), 0.03, creux=True, k=0.008); s.tige(c + V(0, 0.09, 0.125), c + V(0, -0.02, 0.145), 0.011, 0.009); s.lame(c + V(0, 0.085, 0.10), c + V(0, 0.170, 0.215), 0.185, 0.03, 0.45, vers_=(1, 0, 0)); s.avec("tete", (150, 46, 40), "plume", 0.02, 6); s.courbe([c + V(0, 0.13, 0.02), c + V(0, 0.24, -0.06), c + V(0, 0.22, -0.20), c + V(0, 0.06, -0.30)], [0.018, 0.036, 0.034, 0.012], 4, rug=0.016, fq=34)
    d = s.main; s.avec("mainD", (96, 72, 50), "bois", 0.004, 7); s.tige(d + V(0, -0.90, 0), d + V(0, 1.02, 0), 0.018); s.avec("mainD", A, "metal", 0.004, 7); s.lame(d + V(0, 0.98, 0), d + V(0, 1.34, 0), 0.055, 0.02, 0.7, vers_=(1, 0, 0)); s.lame(d + V(0, 0.88, 0.02), d + V(0, 0.90, 0.24), 0.26, 0.018, 0.25, vers_=(1, 0, 0)); s.tige(d + V(0, 0.90, 0), d + V(0, 0.86, -0.16), 0.024, 0.005); return s


def dechu():
    s = Gens(1.88, 0.95, voute=0.45, m=0.9); N, R = (58, 50, 52), (120, 34, 34); P = (150, 140, 124); s.tronc(N); s.bras_(N, manche=(0.062, 0.135)); s.mains(P, g=1.15, poing=False, griffes=0.03); s.jambes(N); tete_mort(s, P, (200, 40, 40), 1.0, machoire=0.035); s.capuche(N, pointe=0.14, ouvert=0.98); s.tunique(N, 0.05, 0.34, 9, 0.03, dechire=0.12, haut=1.16); s.ceinture(R, 1.05, 0.155, boucle=R)
    s.avec("torse", R, "tissu", 0.006, 5); s.bloc(V(0.055, 0.88, 0.19), (0.035, 0.42, 0.010), 0.006, R=rot(-9), deux=True); s.avec("torse", OR, "or", 0.003, 6); d = s.poitrine + V(0, -0.06, 0.165); s.bloc(d, (0.010, 0.075, 0.010), 0.004); s.bloc(d + V(0, -0.040, 0), (0.042, 0.010, 0.010), 0.004)                                                # à l'envers
    e = s.main; s.avec("mainD", (110, 90, 60), "or", 0.004, 7); [s.tore(e + V(0.0, -0.06 - 0.042 * i, 0.02), 0.018, 0.006, R=rot(90, 90 * (i % 2), 0)) for i in range(9)]; s.boule(e + V(0, -0.50, 0.02), V(0.070, 0.055, 0.070)); s.cone(e + V(0, -0.47, 0.02), e + V(0, -0.40, 0.02), 0.06, 0.022); s.avec("mainD", (240, 110, 50), "lueur", 0.004, 7); s.cone(e + V(0, -0.495, 0.02), e + V(0, -0.485, 0.02), 0.073, 0.073, feu=1.0)
    c = s.t0; s.avec("tete", OSS, "os", 0.004, 6); [s.tige(c + V(0.12 * np.sin(a), 0.12, -0.02 + 0.10 * np.cos(a)), c + V(0.19 * np.sin(a), 0.25 + 0.03 * np.cos(2 * a), -0.04 + 0.14 * np.cos(a)), 0.017, 0.007) for a in np.linspace(-2.5, 2.5, 8)]; return s


def tourmenteur():
    s = Gens(2.02, 1.3, ventre=0.8, voute=0.35, m=1.22, tete=0.95); P = (176, 136, 112); s.tronc(P, "peau", 1.08); s.bras_(P, "peau", (0.074, 0.060, 0.060, 0.044)); s.mains((62, 44, 34), "cuir", 1.3); s.jambes((54, 48, 46), bottes=((50, 38, 30), "cuir", 0.7), pied=1.1); s.avec("avant", (62, 44, 34), "cuir", 0.006, 4); s.cone(s.co * 0.5 + s.po * 0.5, s.po, 0.075, 0.062, deux=True)
    # Une cagoule cousue, un tablier qui a servi.
    c = s.t0; s.avec("tete", (74, 56, 44), "cuir", 0.02, 1); s.boule(c + V(0, 0.015, 0), V(0.092, 0.125, 0.105)); s.cone(c + V(0, -0.06, 0), c + V(0, -0.17, 0.0), 0.085, 0.14, r=0.02, os="torse"); s.boule(c + V(0.036, 0.005, 0.098), 0.017, creux=True, k=0.004, deux=True); s.boule(c + V(0.035, 0.005, 0.080), 0.0115, t=(220, 200, 150), mat="lueur", feu=0.5, k=0.001, deux=True); s.bloc(c + V(0, -0.062, 0.10), (0.036, 0.004, 0.02), 0.002, creux=True, k=0.002); [s.tige(c + V(0.012 * i, -0.074, 0.094), c + V(0.012 * i, -0.050, 0.098), 0.0035, k=0.001, t=(190, 176, 140)) for i in range(-3, 4)]; s.tige(c + V(0, 0.14, 0.02), c + V(0, 0.02, 0.105), 0.006, k=0.004, t=(190, 176, 140))
    A = (108, 72, 58); s.avec("bassin", A, "cuir", 0.014, 3); s.jupe(V(0, 1.24, 0.02), V(0, 0.42, 0.06), 0.25, 0.32, 0.014, 5, 0.014, 0, 0.88, 0.05); s.boule(V(0, 0.8, -0.40), V(0.36, 0.7, 0.32), creux=True, k=0.01); s.avec("torse", A, "cuir", 0.012, 3); s.bloc(s.poitrine + V(0, -0.05, 0.165), (0.15, 0.17, 0.015), 0.012, R=rot(-12)); s.avec("bassin", SANG, "cuir", 0.02, 3); [s.boule(V(x, y, 0.30), V(0.05, 0.09, 0.05)) for x, y in ((0.08, 0.9), (-0.10, 0.72), (0.02, 0.6))]; s.ceinture(CUIR, 1.06, 0.190)
    # Les pinces dans une main, le crochet dans l'autre.
    d = s.main; s.avec("mainD", FER, "metal", 0.004, 7); s.courbe([d + V(0, 0.02, -0.14), d + V(0, 0.01, 0.10), d + V(0, 0.06, 0.24), d + V(0, 0.015, 0.36)], [0.013, 0.014, 0.014, 0.008], 4); s.courbe([d + V(0, -0.02, -0.14), d + V(0, -0.01, 0.10), d + V(0, -0.06, 0.24), d + V(0, -0.015, 0.36)], [0.013, 0.014, 0.014, 0.008], 4); s.boule(d + V(0, 0, 0.10), 0.022); g = s.main * V(-1, 1, 1); s.avec("mainG", FER, "metal", 0.004, 7); [s.tore(g + V(0, -0.055 - 0.044 * i, 0.02), 0.019, 0.0065, R=rot(90, 90 * (i % 2), 0)) for i in range(7)]; s.courbe([g + V(0, -0.37, 0.02), g + V(0, -0.50, 0.02), g + V(0, -0.58, 0.09), g + V(0, -0.50, 0.17), g + V(0, -0.42, 0.15)], [0.013, 0.014, 0.014, 0.011, 0.003], 4); return s


def cuisinier():
    s = Gens(1.95, 1.35, ventre=1.55, voute=0.2, m=1.2, tete=1.08, jambe=0.86); P = (196, 158, 132); B = (190, 180, 158); s.tronc(B, gros=1.12); s.bras_(B, r=(0.074, 0.060, 0.056, 0.044)); s.mains(P, g=1.3); s.jambes((84, 78, 76), bottes=((60, 48, 40), "cuir", 0.3), pied=1.1); s.crane(P, nez=1.9, machoire=1.35, joue=1.45, arcade=1.1); s.boule(s.t0 + V(0, -0.11, 0.03), V(0.078, 0.040, 0.066), t=P, mat="peau", os="tete", g=1, k=0.02)
    c = s.t0; s.avec("tete", (60, 44, 36), "poil", 0.006, 1); s.courbe([c + V(0, -0.050, 0.112), c + V(0.05, -0.062, 0.100), c + V(0.085, -0.035, 0.085), c + V(0.10, -0.01, 0.085)], [0.010, 0.011, 0.007, 0.002], 3, deux=True); s.avec("tete", (206, 198, 176), "tissu", 0.02, 2); s.cone(c + V(0, 0.062, -0.01), c + V(0, 0.13, -0.015), 0.096, 0.100, r=0.01); [s.boule(c + V(0.065 * np.sin(a), 0.20, -0.02 + 0.065 * np.cos(a)), V(0.070, 0.085, 0.070)) for a in np.linspace(0, 5.2, 6)]
    A = (204, 194, 170); s.avec("bassin", A, "tissu", 0.012, 3); s.jupe(V(0, 1.20, 0.04), V(0, 0.42, 0.08), 0.29, 0.34, 0.014, 6, 0.016, 0, 0.95, 0.03); s.boule(V(0, 0.8, -0.44), V(0.38, 0.7, 0.34), creux=True, k=0.01); s.avec("bassin", SANG, "tissu", 0.03, 3); [s.boule(V(x, y, 0.38), V(r, r * 1.5, 0.05)) for x, y, r in ((0.10, 1.0, 0.06), (-0.06, 0.82, 0.08), (0.13, 0.62, 0.05), (-0.15, 1.08, 0.04))]; s.ceinture(CUIR, 1.10, 0.200)
    d = s.main; s.avec("mainD", (90, 64, 44), "bois", 0.004, 7); s.tige(d + V(0, 0, -0.08), d + V(0, 0, 0.13), 0.019); s.avec("mainD", (168, 166, 158), "metal", 0.004, 7); s.bloc(d + V(0, -0.055, 0.32), (0.010, 0.105, 0.19), 0.004); s.boule(d + V(0, 0.015, 0.47), 0.018, creux=True, k=0.002); s.avec("mainD", SANG, "metal", 0.02, 7); s.boule(d + V(0, -0.15, 0.38), V(0.014, 0.03, 0.10)); g = s.main * V(-1, 1, 1); s.avec("mainG", (70, 68, 66), "metal", 0.004, 7); s.tige(g + V(0, 0, -0.06), g + V(0, 0, 0.24), 0.014); s.cone(g + V(0, 0.0, 0.40), g + V(0, 0.055, 0.40), 0.145, 0.165, r=0.006); s.cone(g + V(0, 0.025, 0.40), g + V(0, 0.08, 0.40), 0.135, 0.155, creux=True, k=0.002); return s


def pantin():
    s = Gens(1.70, 0.92, voute=0.12, m=0.8, tete=1.2); B, D = (188, 150, 102), (136, 98, 62); u = s.u; s.avec("torse", B, "bois", 0.004, 0); s.boule(s.poitrine, V(0.135, 0.165, 0.095)); s.boule(s.taille + V(0, -0.02, 0), V(0.095, 0.085, 0.080), t=D); s.boule(V(0, s.yb, 0), V(0.125, 0.085, 0.095), os="bassin")
    for a, b, os, r in ((s.ep, s.co, "bras", 0.042), (s.co, s.po, "avant", 0.037), (s.ha, s.ge, "cuisse", 0.052), (s.ge, s.ch, "jambe", 0.045)): d = b - a; s.boule(a, r * 0.95, os=os, deux=True, t=D); s.cone(a + d * 0.10, a + d * 0.90, r * 0.72, r * 1.0 if os in ("avant", "jambe") else r * 0.85, r=0.012, os=os, deux=True)
    s.mains(B, "bois", 1.2, poing=False); s.boule(s.ch + V(0, -0.035, 0.05), V(0.046, 0.042, 0.105), os="jambe", deux=True, t=D); c = s.t0; s.avec("tete", (206, 178, 136), "bois", 0.012, 1); s.boule(c + V(0, 0.02, 0), V(0.092, 0.118, 0.095)); s.tige(c + V(0, -0.005, 0.085), c + V(0, -0.005, 0.165), 0.013, 0.010, k=0.004); [s.boule(c + V(0.036, 0.025, 0.090), 0.021, mat="verre", t=(226, 220, 204), k=0.002, deux=True), s.boule(c + V(0.036, 0.025, 0.106), 0.0105, mat="lueur", feu=0.25, t=(150, 36, 30), k=0.001, deux=True)]
    # La mâchoire, à part : elle claque.
    s.bone("machoire", "tete", 0, float(c[1]) - 0.035, float(c[2]) + 0.02); s.bloc(c + V(0, -0.07, 0.07), (0.055, 0.004, 0.05), 0.002, creux=True, k=0.001); s.bloc(c + V(0.030, -0.095, 0.082), (0.0035, 0.03, 0.03), 0.001, creux=True, k=0.001, deux=True); s.bloc(c + V(0, -0.100, 0.068), (0.026, 0.026, 0.026), 0.008, os="machoire", t=D, g=6); s.boule(c + V(0.052, -0.030, 0.076), V(0.016, 0.016, 0.008), t=(170, 60, 48), deux=True)
    R = (134, 42, 46); s.avec("tete", R, "tissu", 0.01, 2); [s.courbe([c + V(0.045 * x, 0.11, -0.01), c + V(0.15 * x, 0.20, -0.02), c + V(0.24 * x, 0.12, 0.0)], [0.048, 0.034, 0.012], 4) for x in (-1, 1)]; s.cone(c + V(0, 0.075, -0.005), c + V(0, 0.10, -0.005), 0.098, 0.090, r=0.01); s.avec("tete", OR, "or", 0.002, 6); s.boule(c + V(0.25, 0.10, 0.0), 0.020, deux=True)
    s.avec("torse", R, "tissu", 0.006, 3); [s.lame(s.cou + V(0.05 * np.sin(a), -0.03, 0.05 * np.cos(a)), s.cou + V(0.20 * np.sin(a), -0.14, 0.17 * np.cos(a)), 0.10, 0.012, 0.8, vers_=(np.sin(a), 1.2, np.cos(a))) for a in np.linspace(0, 5.5, 8)]; s.tunique(R, 0.66, 0.19, 8, 0.022, haut=1.02, dechire=0.1)
    # Les fils : on ne voit pas jusqu'où.
    s.avec("mainD", (190, 182, 160), "tissu", 0.001, 9); s.tige(s.main + V(0, 0.03, 0), s.main + V(0.02, 1.7, 0), 0.0085, os="mainD"); s.tige(s.main * V(-1, 1, 1) + V(0, 0.03, 0), s.main * V(-1, 1, 1) + V(-0.02, 1.7, 0), 0.0085, os="mainG"); s.tige(c + V(0, 0.12, 0), c + V(0, 0.9, 0), 0.0085, os="tete"); s.tige(s.ge, s.ge + V(0.06, 1.9, 0.05), 0.0085, os="cuisseD"); s.res = 0.0125; return s


def racine():
    s = Gens(2.45, 1.0, voute=0.5, bras=1.25, m=0.9, res=0.0175, jambe=1.0); B, D, F = (112, 84, 58), (78, 58, 42), (88, 112, 60); r = np.random.default_rng(9); u = s.u
    def noue(a, b, r0, r1, os, n=3, deux=True):
        a, b = V(*a), V(*b)
        for i in range(n): w = 2.1 * i; p = [a + (b - a) * t + V(np.cos(w + 5 * t), 0.3 * np.sin(w), np.sin(w + 5 * t)) * (r0 * 0.75 * (1 - t) + r1 * 0.75 * t) for t in np.linspace(0, 1, 4)]; s.courbe(p, [r0 * 0.62, r1 * 0.62], 3, os=[os], deux=deux, t=B if i % 2 else D, mat="bois", k=0.02)
    s.avec("torse", B, "bois", 0.02, 0); noue(V(0, s.yb, 0), s.taille + V(0, 0.05, 0), 0.10 * u, 0.09 * u, "bassin", 4, False); noue(s.taille, s.cou, 0.11 * u, 0.06 * u, "torse", 5, False); noue(s.cou * V(1, 1, 1) + V(0.03, -0.10, 0), s.ep, 0.06, 0.05, "torse"); noue(s.ep, s.co, 0.052 * u, 0.042 * u, "bras"); noue(s.co, s.po, 0.046 * u, 0.034 * u, "avant"); noue(s.ha, s.ge, 0.075 * u, 0.055 * u, "cuisse"); noue(s.ge, s.ch + V(0, -0.06, 0), 0.062 * u, 0.055 * u, "jambe")
    for i in range(4): a = -0.5 + 0.45 * i; s.courbe([s.po, s.po + V(0.05 * np.sin(a), -0.12, 0.10 * np.cos(a)), s.po + V(0.10 * np.sin(a), -0.30 - 0.03 * i, 0.12 * np.cos(a))], [0.020, 0.014, 0.004], 3, os=["main"], deux=True); w = 1.55 * i; s.courbe([s.ch + V(0, -0.02, 0), s.ch + V(0.13 * np.sin(w), -0.08, 0.13 * np.cos(w)), s.ch + V(0.28 * np.sin(w), -0.105, 0.28 * np.cos(w))], [0.045, 0.026, 0.006], 3, os=["jambe"], deux=True)
    c = s.t0; s.avec("tete", B, "bois", 0.02, 1); s.boule(c + V(0, 0.0, 0), V(0.105, 0.150, 0.110), rug=0.012); s.boule(c + V(0.042, 0.020, 0.105), V(0.024, 0.032, 0.03), creux=True, k=0.008, deux=True); s.boule(c + V(0.042, 0.020, 0.078), 0.017, t=(236, 180, 80), mat="lueur", feu=1.0, k=0.001, deux=True); s.boule(c + V(0, -0.085, 0.11), V(0.05, 0.030, 0.04), creux=True, k=0.006, rug=0.01, fq=40)
    [s.courbe([c + V(0.05 * x, 0.11, 0), c + V(0.16 * x, 0.30, -0.03), c + V(0.13 * x, 0.48, 0.02), c + V(0.24 * x, 0.62, -0.02)], [0.036, 0.024, 0.015, 0.004], 3) for x in (-1, 1)]; [s.courbe([c + V(0.15 * x, 0.30, -0.03), c + V(0.30 * x, 0.36, 0.04), c + V(0.38 * x, 0.50, 0.02)], [0.020, 0.012, 0.003], 3) for x in (-1, 1)]
    s.avec("torse", F, "feuille", 0.01, 5); [s.lame(p, p + V(*(r.random(3) - V(0.5, 0.2, 0.3))) * 0.34, 0.085, 0.012, 0.7, vers_=tuple(r.random(3) - 0.5)) for p in [s.ep * V(x, 1, 1) + V(0, 0.05, 0) + V(*(r.random(3) - 0.5)) * 0.18 for x in (-1, 1, -0.4, 0.4, -1, 1, 0.8, -0.8)]]; [s.lame(c + V(0.17 * x, 0.34 + 0.08 * i, 0), c + V(0.17 * x + 0.10 * np.cos(i), 0.42 + 0.10 * i, 0.10 * np.sin(2 * i)), 0.06, 0.012, 0.7, os="tete") for x in (-1, 1) for i in range(3)]; return s


def ange():
    s = Gens(2.3, 1.0, m=0.98, res=0.0165, tete=0.95); P = (150, 154, 160); s.tronc(P, "pierre"); s.bras_(P, "pierre"); s.mains(P, "pierre", 1.1, poing=False); s.jambes(P, "pierre"); s.crane(P, "pierre", nez=0.8, machoire=0.85, arcade=0.8, yeux=(255, 246, 214), feu=0.9, oreilles=0); s.cheveux(P, "pierre", nuque=0.14, front=0.075, volume=1.06, rug=0.012)
    s.avec("tete", SANG, "eau", 0.004, 6); s.tige(s.t0 + V(0.032, -0.012, 0.086), s.t0 + V(0.036, -0.085, 0.078), 0.007, 0.004, deux=True); s.tunique(P, 0.02, 0.30, 12, 0.032, "pierre", haut=1.18, ra=0.135); s.avec("torse", P, "pierre", 0.02, 3); s.jupe(s.cou + V(0, -0.02, 0), s.taille + V(0, -0.04, 0), 0.10, 0.20, 0.013, 9, 0.014, 0, 0.8)
    s.paire("aile", "torse", 0.09, float(s.ep[1]), float(s.ep[2]) - 0.13, seul=True); s.paire("plume", "aile", 0.55, float(s.ep[1]) + 0.55, float(s.ep[2]) - 0.26); a, b = V(0.09, s.ep[1], s.ep[2] - 0.13), V(0.55, s.ep[1] + 0.55, s.ep[2] - 0.26); s.avec("aile", P, "pierre", 0.02, 0); s.courbe([a, a * 0.5 + b * 0.5 + V(0.03, 0.06, 0), b], [0.055, 0.048, 0.040], 4, deux=True)
    for i in range(9): t = i / 8; o = a + (b - a) * (0.15 + 0.85 * t); s.lame(o, o + V(0.04 + 0.42 * t, -0.62 - 0.55 * np.sin(1.3 * t + 0.4), -0.05 - 0.02 * i), 0.115, 0.02, 0.45, os="plume" if t > 0.5 else "aile", mat="plume", deux=True, vers_=(0.2, 0, 1), k=0.006)
    for i in range(6): t = i / 5; o = a + (b - a) * (0.2 + 0.8 * t) + V(0, 0, 0.03); s.lame(o, o + V(0.06 + 0.20 * t, -0.34 - 0.10 * t, 0.0), 0.10, 0.02, 0.5, os="plume" if t > 0.5 else "aile", mat="plume", deux=True, vers_=(0.2, 0, 1), k=0.006)
    c = s.t0; s.avec("tete", OR, "or", 0.003, 6); s.tore(c + V(0, 0.20, -0.05), 0.125, 0.0145, R=rot(18)); [s.tige(c + V(0.12 * np.sin(q), 0.20 + 0.036 * np.cos(q), -0.05 + 0.12 * np.cos(q)), c + V(0.17 * np.sin(q), 0.20 + 0.05 * np.cos(q), -0.05 + 0.17 * np.cos(q)), 0.012, 0.004) for q in np.linspace(0, 5.9, 12)]; epee(s, 1.05, larg=0.06, t=(190, 186, 170), ebreche=False, garde=0.14); return s


def geolier():
    s = Gens(1.92, 1.24, ventre=0.7, voute=0.55, m=1.12, tete=1.0); P = (158, 148, 124); V1 = (86, 82, 70); s.tronc(V1, "cuir", 1.05); s.bras_((104, 94, 78), manche=(0.060, 0.056)); s.mains(P, g=1.3); s.jambes((64, 58, 54), bottes=((52, 42, 34), "cuir", 0.95), pied=1.15); s.crane(P, nez=1.0, machoire=1.45, joue=1.1, arcade=1.5, age=1)
    # Une cage de fer autour de la tête : on ne sait pas de quel côté est la porte.
    c = s.t0; s.avec("tete", (70, 68, 68), "metal", 0.003, 6); [s.courbe([c + V(0.13 * np.sin(a), -0.13, 0.01 + 0.13 * np.cos(a)), c + V(0.14 * np.sin(a), 0.03, 0.01 + 0.14 * np.cos(a)), c + V(0.085 * np.sin(a), 0.14, 0.01 + 0.085 * np.cos(a)), c + V(0, 0.17, 0.01)], 0.0085, 4) for a in np.linspace(0, 2 * np.pi, 9)[:-1]]; [s.tore(c + V(0, y, 0.01), q, 0.0095) for y, q in ((-0.13, 0.13), (0.03, 0.14))]; s.tore(c + V(0, 0.20, 0.01), 0.022, 0.007, R=rot(90))
    s.tunique(V1, 0.56, 0.27, 5, 0.014, "cuir", haut=1.12, ouvert=30); s.ceinture(CUIR, 1.05, 0.170); s.epaulieres((92, 78, 66), r=0.092); o = V(-0.235, 0.98, 0.09); s.avec("bassin", OR, "or", 0.002, 6); s.tore(o, 0.075, 0.007, R=rot(0, 0, 80)); [(s.tige(o + V(-0.01, -0.07, 0.05 - 0.025 * i), o + V(-0.02, -0.20 - 0.02 * (i % 2), 0.07 - 0.035 * i), 0.006), s.bloc(o + V(-0.02, -0.20 - 0.02 * (i % 2), 0.085 - 0.035 * i), (0.005, 0.018, 0.016), 0.002)) for i in range(5)]
    d = s.main; s.avec("mainD", (84, 60, 42), "bois", 0.006, 7); s.tige(d + V(0, 0, -0.12), d + V(0, 0, 0.42), 0.020, 0.034); s.avec("mainD", FER, "metal", 0.003, 7); [s.cone(d + V(0, 0, 0.26 + 0.075 * i), d + V(0, 0, 0.28 + 0.075 * i), 0.038 + 0.003 * i, 0.038 + 0.003 * i, r=0.004) for i in range(3)]; [s.tige(d + V(0.03 * np.cos(a), 0.03 * np.sin(a), 0.36), d + V(0.075 * np.cos(a), 0.075 * np.sin(a), 0.37), 0.010, 0.003) for a in np.linspace(0, 5.3, 6)]; g = s.main * V(-1, 1, 1); s.avec("mainG", (66, 62, 58), "metal", 0.003, 7); s.tore(g + V(0, -0.045, 0.02), 0.04, 0.006, R=rot(90)); s.cone(g + V(0, -0.24, 0.02), g + V(0, -0.225, 0.02), 0.07, 0.07); s.cone(g + V(0, -0.10, 0.02), g + V(0, -0.075, 0.02), 0.070, 0.02); [s.tige(g + V(0.062 * np.sin(a), -0.23, 0.02 + 0.062 * np.cos(a)), g + V(0.062 * np.sin(a), -0.09, 0.02 + 0.062 * np.cos(a)), 0.006) for a in np.linspace(0, 5.3, 6)]; s.boule(g + V(0, -0.17, 0.02), V(0.026, 0.038, 0.026), t=(255, 176, 80), mat="lueur", feu=1.0); return s


TOUS = {"sergent": sergent, "servant": servant, "goule": goule, "chevalier": chevalier, "contrefort": contrefort, "gargouille": gargouille, "aveugle": aveugle, "armure": armure, "dechu": dechu, "tourmenteur": tourmenteur, "cuisinier": cuisinier, "pantin": pantin, "racine": racine, "ange": ange, "geolier": geolier}
