"""Ceux qui ne se battent pas : le colporteur, et le vieux qui creuse."""
from glaise import V, rot
from corps import Gens
from heros import CUIR, FER, OR, chaines
import numpy as np


def colporteur():
    s = Gens(1.70, 1.02, ventre=0.5, voute=0.62, m=0.95, tete=1.12); P = (186, 146, 116); A, B = (112, 60, 48), (72, 60, 50); T = (128, 100, 58)
    s.tronc(A, gros=1.08); s.bras_(A, manche=(0.062, 0.088)); s.mains(P, poing=False); s.jambes(B, bottes=((62, 46, 36), "cuir", 0.45))
    s.crane(P, nez=2.1, machoire=1.2, joue=1.15, age=1); s.barbe((150, 138, 118), 0.10, 0.9); s.tunique(A, 0.34, 0.30, 9, 0.03, haut=1.12, ra=0.165, dechire=0.05); s.ceinture(CUIR, 1.02, 0.175)
    # Un chapeau trop large, et tout le reste sur le dos.
    c = s.t0; s.avec("tete", (58, 50, 46), "tissu", 0.02, 2); s.cone(c + V(0, 0.055, 0.0), c + V(0, 0.075, 0.0), 0.235, 0.215, r=0.01, rug=0.008, fq=12); s.cone(c + V(0, 0.06, -0.01), c + V(0.03, 0.27, -0.07), 0.100, 0.030, r=0.02); s.avec("tete", (176, 60, 44), "plume", 0.004, 3); s.lame(c + V(0.09, 0.09, 0.02), c + V(0.17, 0.30, -0.10), 0.05, 0.012, 0.6, vers_=(0, 0, 1))
    o = V(0, 1.16, -0.32); s.avec("torse", T, "tissu", 0.03, 4); s.boule(o, V(0.27, 0.32, 0.20), rug=0.012, fq=10); s.boule(o + V(0.0, 0.34, 0.0), V(0.20, 0.14, 0.16), rug=0.012, fq=10); s.tige(o + V(-0.36, 0.50, 0.02), o + V(0.36, 0.50, 0.02), 0.075, t=(86, 92, 78), k=0.004); [s.tore(o + V(x, 0.50, 0.02), 0.078, 0.012, R=rot(0, 0, 90), t=CUIR, mat="cuir", k=0.002) for x in (-0.2, 0.2)]; s.tige(V(0.14, 1.36, 0.10), V(0.17, 1.02, 0.02), 0.026, t=CUIR, mat="cuir", deux=True, k=0.004)
    s.avec("torse", FER, "metal", 0.004, 6); s.boule(o + V(0.29, -0.06, 0.04), V(0.095, 0.10, 0.085)); s.tore(o + V(0.29, 0.03, 0.04), 0.085, 0.012); s.tige(o + V(0.29, 0.06, 0.04), o + V(0.27, 0.22, 0.04), 0.007); s.lame(o + V(-0.30, 0.24, 0.02), o + V(-0.33, -0.26, 0.05), 0.055, 0.016, 0.4); s.tige(o + V(-0.12, 0.6, -0.05), o + V(-0.20, 0.92, -0.08), 0.014, t=(112, 78, 48), mat="bois"); s.boule(o + V(-0.21, 0.96, -0.08), 0.05, t=(196, 190, 172), mat="os")
    # La lanterne dans une main ; l'autre est tendue, déjà.
    m = s.main * V(-1, 1, 1); s.avec("mainG", FER, "metal", 0.003, 7); s.tore(m + V(0, -0.05, 0.05), 0.045, 0.006, R=rot(90)); s.cone(m + V(0, -0.14, 0.05), m + V(0, -0.09, 0.05), 0.065, 0.016); s.cone(m + V(0, -0.30, 0.05), m + V(0, -0.28, 0.05), 0.062, 0.062); [s.tige(m + V(0.056 * np.cos(a), -0.29, 0.05 + 0.056 * np.sin(a)), m + V(0.056 * np.cos(a), -0.13, 0.05 + 0.056 * np.sin(a)), 0.006) for a in (0.4, 1.97, 3.54, 5.11)]; s.boule(m + V(0, -0.21, 0.05), V(0.030, 0.050, 0.030), t=(255, 196, 104), mat="lueur", feu=1.0)
    s.avec("bassin", OR, "or", 0.004, 6); [s.boule(V(-0.17 + 0.02 * i, 0.94 - 0.03 * (i % 2), 0.13 + 0.01 * i), 0.018) for i in range(3)]; s.boule(V(0.17, 0.93, 0.13), V(0.055, 0.07, 0.045), t=CUIR, mat="cuir"); return s


def vieux():
    s = Gens(1.62, 0.78, voute=0.72, m=0.68, tete=1.08); P = (188, 160, 138); T = (132, 122, 104)
    s.tronc(T, gros=0.86); s.bras_(P, mat="peau"); s.mains(P, g=1.05, poing=False); s.jambes(P, mat="peau", pied=0.95); s.crane(P, nez=1.5, machoire=0.8, joue=0.72, age=1); s.barbe((214, 208, 196), 0.46, 1.0); s.cheveux((206, 200, 188), nuque=0.24, volume=1.04, rug=0.018)
    s.tunique(T, 0.30, 0.25, 8, 0.035, haut=1.10, ra=0.135, dechire=0.14); s.avec("bassin", (150, 128, 92), "tissu", 0.006, 0); s.tore(V(0, 1.0, 0.01), 0.150, 0.014); chaines(s)
    m = s.main; s.avec("mainD", (168, 164, 152), "metal", 0.003, 7); s.tige(m + V(0, 0.05, 0.02), m + V(0, -0.02, 0.10), 0.009); s.boule(m + V(0, -0.045, 0.135), V(0.026, 0.010, 0.036), R=rot(-40)); return s


TOUS = {"colporteur": colporteur, "vieux": vieux}
