"""Morne-Butte : huit qui veulent sortir, huit qui n'y pensent plus, et ceux qui ont les clés."""
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(ICI, "..", "western"), os.path.join(ICI, "..", "oubliettes")]
import importlib.util
_s = importlib.util.spec_from_file_location("gens_west", os.path.join(ICI, "..", "western", "gens.py")); _w = importlib.util.module_from_spec(_s); _s.loader.exec_module(_w)
Bandit, V, rot, OR = _w.Bandit, _w.V, _w.rot, _w.OR
import numpy as np
ORANGE, ORANGE2, BLANC, NOIR, GRIS, MARINE, KAKI = (226, 112, 44), (176, 78, 34), (236, 230, 214), (38, 36, 42), (120, 122, 128), (44, 58, 92), (92, 102, 74)


def o(s, *a): return s.t0 + V(*a) * s.kt


def tenue(s, t=ORANGE, t2=ORANGE2, gros=1.0, haut=None, courtes=False, peau=(226, 172, 140), pieds=(62, 58, 62)):
    """La combinaison, le maillot blanc au col, le numéro dans le dos."""
    a = haut or t; s.tronc(a, gros=gros); s.bras_(peau if courtes else a, "peau" if courtes else "tissu", r=(0.064, 0.053, 0.050, 0.043), manche=None if courtes else (0.056, 0.064)); s.jambes(t, r=(0.096, 0.074, 0.066, 0.052)); u = s.u
    if courtes: s.avec("bras", a, "tissu", 0.01, 2); s.cone(s.ep + V(-0.01, 0.03, 0) * u, s.ep * 0.45 + s.co * 0.55, 0.078 * u * s.m, 0.082 * u * s.m, deux=True)
    s.avec("jambe", t2, "tissu", 0.008, 3); s.tore(s.ch + V(0, 0.035, 0) * u, 0.060 * u * s.m, 0.016 * u, deux=True); s.avec("jambe", pieds, "cuir", 0.02, 4); s.boule(s.ch + V(0, -0.030, 0.060) * u, V(0.058, 0.050, 0.128) * u, deux=True); s.bloc(s.ch + V(0, -0.072, 0.060) * u, V(0.056, 0.012, 0.126) * u, 0.01, t=BLANC, deux=True)
    s.avec("torse", BLANC, "tissu", 0.006, 5); s.tore(s.cou + V(0, -0.030, 0.006) * u, 0.070 * u * (0.7 + 0.3 * s.L), 0.016 * u, R=rot(12)); d = s.poitrine + V(0, 0.03, -0.128 * gros) * u; s.bloc(d, V(0.075, 0.042, 0.016) * u, 0.008); s.avec("torse", NOIR, "tissu", 0.001, 6); [s.bloc(d + V(x, 0, -0.016) * u, V(0.011, 0.026, 0.006) * u, 0.003) for x in (-0.042, 0.0, 0.042)]
    s.avec("bassin", t2, "tissu", 0.006, 3); r = 0.150 * u * (0.5 + 0.5 * s.L) * (1 + 0.42 * s.vt); s.cone(V(0, 1.00 * u + s.H, 0.03 * u * s.vt), V(0, 1.045 * u + s.H, 0.03 * u * s.vt), r, r, r=0.01); return s


def lunettes(s, t=NOIR, r=0.030, e=0.0048, z=0.108, verre=None):
    q = s.kt; s.avec("tete", t, "cuir", 0.002, 12); s.tore(o(s, 0.036, 0.010, z), r * q, e * q, R=rot(90, 6), deux=True); s.tige(o(s, -0.007, 0.012, z + 0.006), o(s, 0.007, 0.012, z + 0.006), e * q); s.tige(o(s, 0.066, 0.014, z - 0.008), o(s, 0.094, 0.010, 0), e * 0.9 * q, deux=True)
    if verre: s.avec("tete", verre, "verre", 0.002, 13); s.boule(o(s, 0.036, 0.010, z - 0.003), V(r, r, 0.006) * q, rot(0, 6), deux=True)
    return s


def casquette(s, t, t2=None, arriere=False):
    q = s.kt; w = lambda *a: o(s, 0, 0.074, -0.006) + rot(-6, 180 if arriere else 0) @ (V(*a) * q); s.avec("chapeau", t, "tissu", 0.012, 7); s.boule(w(0, 0.018, -0.006), V(0.110, 0.074, 0.114) * q); s.boule(w(0, -0.070, 0), V(0.095, 0.075, 0.100) * q, creux=True, k=0.004); s.avec("chapeau", t2 or t, "tissu", 0.008, 7); s.boule(w(0, 0.000, 0.112), V(0.080, 0.011, 0.076) * q, rot(12)); s.boule(w(0, 0.092, -0.006), 0.012 * q); return s


def casquette_garde(s, t, t2, or_=True):
    q = s.kt; w = lambda *a: o(s, 0, 0.084, -0.004) + rot(-5) @ (V(*a) * q); s.avec("chapeau", t, "tissu", 0.006, 7); s.cone(w(0, 0, 0), w(0, 0.055, 0), 0.106 * q, 0.110 * q, r=0.01); s.cone(w(0, 0.050, 0), w(0, 0.086, 0.004), 0.140 * q, 0.132 * q, r=0.018); s.avec("chapeau", t2, "cuir", 0.003, 8); s.cone(w(0, 0.000, 0), w(0, 0.026, 0), 0.109 * q, 0.110 * q); s.boule(w(0, -0.004, 0.100), V(0.078, 0.008, 0.062) * q, rot(16)); or_ and s.boule(w(0, 0.062, 0.128), V(0.022, 0.026, 0.008) * q, t=OR, mat="or", k=0.002); return s


def coiffure(s, t, v=1.0, rug=0.008, haut=0.05, front=0.018, fond=-0.030):
    q = s.kt; s.avec("tete", t, "poil", 0.02, 5); s.boule(o(s, 0, haut, fond), V(0.106, 0.100, 0.102) * q * v, rug=rug, fq=30); s.boule(o(s, 0, front, 0.120), V(0.088, 0.062, 0.062) * q, creux=True, k=0.01); return s


# --- Ceux qui veulent sortir
def comptable():
    s = Bandit(1.66, 0.82, m=0.82, tete=1.46); P, C = (236, 196, 170), (72, 158, 178); tenue(s, peau=P); s.mains(P); s.visage(P, "fin", 0.90, 0.78, (40, 60, 72), (58, 36, 30), 0.8, True, 0, 1.12, (176, 70, 70)); coiffure(s, (74, 44, 34)); q = s.kt
    s.boule(o(s, 0, 0.155, -0.050), 0.050 * q, rug=0.006, fq=40); s.avec("tete", (230, 190, 70), "bois", 0.002, 14); s.tige(o(s, -0.085, 0.190, -0.055), o(s, 0.085, 0.130, -0.045), 0.008 * q); s.boule(o(s, 0.090, 0.128, -0.045), 0.010 * q, t=(220, 90, 90)); lunettes(s, (30, 30, 38), 0.034, 0.006, 0.108, (205, 236, 240))
    s.avec("torse", C, "tissu", 0.02, 3); s.jupe(V(0, 1.37, 0), V(0, 0.90, 0), 0.115, 0.185, 0.015, 0, 0, 60, 0.88); s.boule(s.ep + V(0, 0.012, 0), V(0.072, 0.072, 0.072), deux=True, k=0.02); s.avec("bras", C, "tissu", 0.01, 3); s.tige(s.ep, s.co, 0.062, 0.056, deux=True); s.tige(s.co, s.po, 0.056, 0.050, os="avant", deux=True)
    m = s.main * V(-1, 1, 1); s.avec("mainG", (232, 226, 206), "papier", 0.004, 18); s.bloc(m + V(0.0, 0.01, 0.07), (0.018, 0.105, 0.080), 0.006, rot(0, 0, 8)); s.avec("mainG", (40, 44, 56), "cuir", 0.002, 19); s.bloc(m + V(-0.022, 0.01, 0.07), (0.008, 0.112, 0.088), 0.006, rot(0, 0, 8)); return s


def armoire():
    s = Bandit(2.04, 1.62, ventre=0.25, m=1.45, bras=1.06, jambe=0.94, tete=1.22, tris=9800); P = (206, 148, 112); tenue(s, haut=(232, 228, 216), courtes=True, peau=P, gros=1.08); s.mains(P, g=1.45); s.visage(P, "patate", 1.15, 1.55, (50, 34, 26), (40, 28, 24), 1.9, True, 0, 0.90); s.poils((150, 104, 84)); q = s.kt
    s.avec("tete", (52, 36, 30), "poil", 0.006, 5); s.boule(o(s, 0, 0.060, -0.022), V(0.092, 0.082, 0.090) * q); s.boule(o(s, 0, 0.030, 0.10), V(0.10, 0.075, 0.07) * q, creux=True, k=0.006); s.avec("bras", (52, 92, 128), "peau", 0.002, 9); p = s.ep * 0.35 + s.co * 0.65; s.tore(p, 0.082 * s.u * 1.28, 0.010, R=rot(0, 0, 22), deux=True)
    s.avec("bassin", ORANGE, "tissu", 0.012, 8); s.tige(V(0.10, 1.02, 0.20), V(0.20, 0.92, 0.18), 0.040, 0.030, deux=True); s.tige(V(0.20, 0.96, -0.12), V(0.10, 0.80, -0.20), 0.050, 0.030, deux=True); return s


def cousin():
    s = Bandit(1.76, 0.96, tete=1.42); P, C = (214, 158, 118), (104, 178, 78); tenue(s, peau=P); s.mains(P, g=1.1); s.visage(P, "long", 0.96, 1.0, (62, 92, 52), (42, 28, 22), 1.2, True, 0, 1.1); coiffure(s, (44, 30, 24), 0.98); casquette(s, C, (74, 132, 58), True); s.avec("torse", C, "tissu", 0.01, 8); c = s.cou + V(0, -0.02, 0.01); s.tore(c, 0.092, 0.030, R=rot(10)); s.lame(c + V(0.05, -0.02, 0.08), c + V(0.085, -0.30, 0.135), 0.085, 0.022, 0.0); s.lame(c + V(0.05, -0.27, 0.13), c + V(0.085, -0.31, 0.136), 0.086, 0.026, 0, t=BLANC); return s


def baronne():
    s = Bandit(1.78, 0.84, m=0.80, tete=1.44, tris=10000); P, C = (242, 206, 184), (166, 104, 196); tenue(s, peau=P); s.mains(C, "tissu", 1.02); s.visage(P, "fin", 0.90, 0.74, (88, 62, 110), (70, 30, 30), 0.7, True, 0, 1.2, (196, 36, 60)); q = s.kt
    s.avec("tete", (36, 22, 24), "poil", 0.002, 12); s.tige(o(s, 0.054, 0.024, 0.084), o(s, 0.084, 0.042, 0.072), 0.0055 * q, 0.002 * q, deux=True); coiffure(s, (168, 62, 38), 1.02); s.boule(o(s, 0.060, 0.115, 0.000), V(0.066, 0.060, 0.072) * q, rug=0.006, fq=30, deux=True); s.boule(o(s, 0, 0.165, -0.02), V(0.080, 0.062, 0.076) * q, rug=0.006, fq=30)
    s.avec("chapeau", OR, "or", 0.003, 8); [s.cone(o(s, x, 0.125 - abs(x) * 0.5, 0.082 - abs(x) * 0.6), o(s, x * 1.15, 0.190 - abs(x) * 0.7, 0.088 - abs(x) * 0.6), 0.012 * q, 0.002 * q) for x in (-0.06, -0.03, 0, 0.03, 0.06)]; s.courbe([o(s, -0.085, 0.085, 0.040), o(s, 0, 0.120, 0.088), o(s, 0.085, 0.085, 0.040)], 0.010 * q, 5); s.boule(o(s, 0, 0.132, 0.096), 0.011 * q, t=(224, 60, 90), mat="verre")
    s.avec("torse", C, "plume", 0.03, 9); s.tore(s.cou + V(0, -0.05, 0.0), 0.120, 0.062, R=rot(14), rug=0.020, fq=26); s.courbe([s.cou + V(0.10, -0.08, 0.09), s.cou + V(0.14, -0.28, 0.15), s.cou + V(0.11, -0.48, 0.17)], [0.058, 0.056, 0.040], 4, rug=0.018, fq=26); s.avec("torse", BLANC, "os", 0.002, 10); [s.boule(s.cou + V(0.075 * np.sin(a), -0.085 - 0.05 * np.cos(a), 0.118), 0.011) for a in np.linspace(-1.5, 1.5, 9)]
    s.avec("mainD", NOIR, "bois", 0.002, 18); d = s.main; s.tige(d + V(0, 0.0, 0.03), d + V(0.02, 0.09, 0.19), 0.0065); s.tige(d + V(0.02, 0.09, 0.19), d + V(0.026, 0.115, 0.235), 0.007, t=BLANC); return s


def clafoutis():
    s = Bandit(1.66, 1.42, ventre=1.25, m=1.05, jambe=0.82, tete=1.44, tris=9800); P, C = (232, 176, 144), (150, 36, 46); tenue(s, peau=P, gros=1.06); s.mains(P, g=1.2); s.visage(P, "patate", 1.28, 1.35, (46, 32, 26), (30, 24, 26), 1.3, True, 1); s.moustache((30, 24, 26), 0.8, -0.006, 0.7, 0.02); q = s.kt
    s.avec("tete", (34, 28, 32), "poil", 0.012, 5); s.boule(o(s, 0, 0.056, -0.034), V(0.100, 0.084, 0.100) * q); s.boule(o(s, 0, 0.044, 0.108), V(0.100, 0.058, 0.070) * q, creux=True, k=0.008); [s.tige(o(s, x, 0.126, 0.035), o(s, x * 1.1, 0.100, -0.115), 0.010 * q, t=(66, 56, 62), k=0.004) for x in (-0.05, -0.017, 0.017, 0.05)]
    s.avec("torse", C, "tissu", 0.02, 3); H = s.H; s.jupe(V(0, 1.36 + H * 0.3, 0.0), V(0, 0.90 + H, 0.03), 0.16, 0.335, 0.018, 0, 0, 58, 0.98); s.boule(s.ep + V(0, 0.01, 0), V(0.088, 0.080, 0.088), deux=True, k=0.02); s.avec("bras", C, "tissu", 0.01, 3); s.tige(s.ep, s.co, 0.076, 0.072, deux=True); s.cone(s.co, s.po + V(0, 0.04, 0), 0.072, 0.092, os="avant", deux=True); s.avec("avant", OR, "or", 0.002, 11); s.tore(s.po + V(0, 0.045, 0), 0.090, 0.010, deux=True)
    s.bone("cape", "bassin", 0, 0.95 + H, 0); s.avec("cape", C, "tissu", 0.02, 3); s.jupe(V(0, 0.96 + H, 0.03), V(0, 0.34, 0.0), 0.33, 0.37, 0.018, 6, 0.014, 64, 0.96); s.avec("torse", OR, "or", 0.006, 8); s.tige(V(0.085, 1.26 + H * 0.3, 0.17), V(0.17, 1.02 + H, 0.315), 0.016, 0.018, deux=True); s.boule(s.cou + V(0, -0.075, 0.115), V(0.024, 0.024, 0.010)); return s


def bricole():
    s = Bandit(1.64, 0.92, m=0.90, tete=1.46); P, C = (198, 136, 98), (232, 184, 58); tenue(s, haut=(72, 108, 140), peau=P); s.mains((156, 110, 66), "cuir", 1.2); s.visage(P, "rond", 1.0, 0.9, (46, 32, 22), (34, 22, 20), 1.1, True, 0, 1.15); coiffure(s, (36, 24, 24), 1.06, 0.016); q = s.kt; s.boule(o(s, 0.085, -0.01, -0.07), V(0.055, 0.07, 0.055) * q, rug=0.012, fq=30, deux=True)
    s.avec("chapeau", C, "tissu", 0.008, 7); s.tore(o(s, 0, 0.066, 0.002), 0.102 * q, 0.020 * q, R=rot(-10)); s.avec("chapeau", (60, 60, 68), "metal", 0.004, 8); s.cone(o(s, 0.038, 0.078, 0.090), o(s, 0.041, 0.086, 0.126), 0.030 * q, 0.034 * q, deux=True); s.boule(o(s, 0.041, 0.086, 0.126), V(0.028, 0.028, 0.008) * q, t=(150, 214, 226), mat="verre", deux=True)
    s.avec("torse", ORANGE, "tissu", 0.015, 8); s.bloc(s.poitrine + V(0, -0.07, 0.118), (0.085, 0.095, 0.014), 0.02, rot(-8)); s.tige(s.poitrine + V(0.072, 0.0, 0.110), s.ep * V(0.55, 1, 1) + V(0, 0.065, 0), 0.016, deux=True); s.ceinture((104, 66, 40), 1.02, 0.166); s.avec("bassin", GRIS, "metal", 0.003, 14); s.tige(V(0.155, 0.98, 0.03), V(0.16, 0.80, 0.05), 0.014); s.boule(V(0.155, 1.0, 0.03), V(0.03, 0.022, 0.014)); s.avec("bassin", (186, 54, 44), "bois", 0.003, 14); s.tige(V(-0.155, 1.0, 0.03), V(-0.155, 0.92, 0.04), 0.018); s.avec("bassin", GRIS, "metal", 0.002, 14); s.tige(V(-0.155, 0.92, 0.04), V(-0.155, 0.78, 0.05), 0.009); return s


def pepe():
    s = Bandit(1.60, 0.80, voute=0.75, m=0.78, tete=1.50); P, G = (226, 184, 158), (226, 224, 216); tenue(s, (214, 208, 190), (70, 70, 78), peau=P); s.mains(P); u = s.u
    s.avec("torse", (70, 70, 78), "tissu", 0.006, 2); [s.tore(s.taille * (1 - k) + s.poitrine * k + V(0, 0.02, 0), 0.142 - 0.02 * abs(k - 0.9), 0.017, R=rot(10)) for k in (-0.1, 0.35, 0.8, 1.25)]; s.avec("jambe", (70, 70, 78), "tissu", 0.004, 3); s.tore(s.ge * 0.45 + s.ch * 0.55, 0.066, 0.015, deux=True); s.avec("cuisse", (70, 70, 78), "tissu", 0.004, 3); s.tore(s.ge * 0.65 + s.ha * 0.35, 0.084, 0.015, deux=True)
    s.visage(P, "crochu", 0.86, 0.8, (92, 120, 132), (236, 234, 228), 2.0, True, 1, 0.95); q = s.kt; s.avec("tete", G, "poil", 0.016, 6); s.tige(o(s, 0.055, -0.050, 0.030), o(s, 0.018, -0.120, 0.070), 0.030 * q, 0.036 * q, rug=0.008, fq=36, deux=True); s.courbe([o(s, 0, -0.10, 0.070), o(s, 0.006, -0.22, 0.110), o(s, -0.008, -0.36, 0.120)], [0.050 * q, 0.042 * q, 0.008 * q], 5, rug=0.008, fq=36); s.tige(o(s, 0.006, -0.054, 0.106), o(s, 0.058, -0.078, 0.082), 0.016 * q, 0.010 * q, deux=True); s.boule(o(s, 0.088, 0.020, -0.030), V(0.040, 0.050, 0.055) * q, rug=0.010, fq=36, deux=True)
    s.avec("chapeau", (214, 208, 190), "tissu", 0.006, 7); w = lambda *a: o(s, 0, 0.088, -0.010) + V(*a) * q; s.cone(w(0, -0.01, 0), w(0, 0.075, 0), 0.104 * q, 0.096 * q, r=0.014); s.avec("chapeau", (70, 70, 78), "tissu", 0.002, 8); s.cone(w(0, 0.012, 0), w(0, 0.034, 0), 0.106 * q, 0.103 * q)
    m = s.main; s.avec("mainD", (128, 84, 50), "bois", 0.004, 18); s.tige(m + V(0.0, 0.02, 0.03), V(m[0] + 0.02, 0.02, m[2] + 0.10), 0.017, 0.014); s.courbe([m + V(0, 0.02, 0.03), m + V(-0.005, 0.10, 0.01), m + V(-0.005, 0.10, -0.07)], 0.018, 4); return s


def meteo():
    s = Bandit(1.74, 0.86, m=0.82, tete=1.44); P, C = (230, 180, 146), (62, 118, 204); tenue(s, peau=P); s.mains(P); s.visage(P, "fin", 0.94, 0.80, (52, 96, 150), (150, 104, 44), 0.8, True, 0, 1.18, (224, 84, 96)); q = s.kt; B = (238, 196, 96)
    coiffure(s, B, 1.08, 0.004, 0.056); s.boule(o(s, 0.045, 0.120, 0.045), V(0.075, 0.050, 0.060) * q, k=0.02); [s.courbe([o(s, x * 0.095, 0.03, 0.00), o(s, x * 0.120, -0.07, 0.00), o(s, x * 0.105, -0.13, 0.02), o(s, x * 0.145, -0.165, 0.01)], [0.045 * q, 0.046 * q, 0.036 * q, 0.008 * q], 5) for x in (-1, 1)]; s.boule(o(s, 0, -0.06, -0.075), V(0.10, 0.10, 0.05) * q)
    s.avec("torse", C, "tissu", 0.02, 3); s.jupe(V(0, 1.42, 0), V(0, 0.92, 0), 0.118, 0.190, 0.016, 0, 0, 50, 0.88); s.boule(s.ep + V(0.008, 0.016, 0), V(0.080, 0.070, 0.078), deux=True, k=0.02); s.avec("bras", C, "tissu", 0.01, 3); s.tige(s.ep, s.co, 0.062, 0.056, deux=True); s.tige(s.co, s.po, 0.056, 0.050, os="avant", deux=True); s.avec("torse", (250, 214, 84), "or", 0.004, 8); p = V(0.085, 1.33, 0.145); s.boule(p, V(0.026, 0.026, 0.008)); [s.tige(p, p + V(np.cos(a), np.sin(a), 0) * 0.042, 0.006) for a in np.arange(8) * np.pi / 4]
    m = s.main; d = V(-0.02, 0.16, 0.09); s.avec("mainD", NOIR, "cuir", 0.004, 18); s.tige(m + V(0, -0.02, 0.02), m + d, 0.016, 0.020); s.avec("mainD", GRIS, "metal", 0.004, 19); s.boule(m + d * 1.18, 0.038); return s


# --- Ceux qui restent
def _detenu(h, l, P, extra, ventre=0.2, tris=5200, haut=None, courtes=False, **v):
    s = Bandit(h, l, ventre=ventre, tete=1.42, tris=tris + 3000, res=0.014); tenue(s, peau=P, haut=haut, courtes=courtes); s.mains(P, g=1.1); s.visage(P, **v); extra(s); return s
def sieste():
    def x(s): coiffure(s, (120, 82, 50), 1.04, 0.016); q = s.kt; s.avec("chapeau", (92, 128, 176), "tissu", 0.01, 7); s.courbe([o(s, 0, 0.10, -0.02), o(s, 0.03, 0.20, -0.06), o(s, 0.14, 0.20, -0.08)], [0.096 * q, 0.060 * q, 0.022 * q], 5); s.boule(o(s, 0.155, 0.19, -0.08), 0.030 * q, t=BLANC, rug=0.006, fq=40); s.tore(o(s, 0, 0.082, -0.006), 0.100 * q, 0.022 * q, R=rot(-6), t=BLANC)
    return _detenu(1.80, 1.0, (224, 170, 138), x, nez="long", cernes=1)
def tarif():
    def x(s): coiffure(s, (40, 34, 36), 0.98); s.moustache((40, 34, 36), 0.9, 0.0, 0.7, 0.03); s.chapeau((92, 74, 56), (200, 160, 60), 0.170, 0.085, 1.0, 0.02); s.avec("torse", (110, 88, 60), "tissu", 0.02, 3); s.jupe(V(0, 1.44, 0), V(0, 0.60, 0.0), 0.13, 0.25, 0.017, 0, 0, 46, 0.9); s.avec("torse", OR, "or", 0.002, 9); [s.boule(V(0.135, y, 0.155), V(0.026, 0.026, 0.008), rot(0, 30), deux=True) for y in (1.25, 1.10, 0.95)]
    return _detenu(1.70, 0.92, (210, 156, 118), x, nez="crochu", joue=0.9)
def tricot():
    def x(s): s.barbe((96, 50, 30), 0.12, 1.25); q = s.kt; s.avec("tete", (96, 50, 30), "poil", 0.01, 5); s.boule(o(s, 0, 0.055, -0.03), V(0.094, 0.082, 0.092) * q); s.boule(o(s, 0, 0.03, 0.10), V(0.10, 0.075, 0.07) * q, creux=True, k=0.006); s.avec("torse", (142, 110, 190), "tissu", 0.03, 3); s.boule(s.poitrine, V(0.235, 0.20, 0.165), rug=0.006, fq=40); s.boule(s.taille + V(0, 0, 0.05), V(0.225, 0.19, 0.20), rug=0.006, fq=40); s.avec("torse", BLANC, "tissu", 0.004, 4); [s.tige(V(0.16 * np.sin(a), 1.17 + 0.03 * (-1) ** i, 0.06 + 0.185 * np.cos(a)), V(0.16 * np.sin(a + 0.35), 1.17 - 0.03 * (-1) ** i, 0.06 + 0.185 * np.cos(a + 0.35)), 0.012) for i, a in enumerate(np.arange(-1.05, 1.0, 0.35))]; m = s.main; s.avec("mainD", (220, 90, 110), "tissu", 0.004, 18); s.boule(m + V(0, -0.03, 0.09), 0.062, rug=0.006, fq=50); s.avec("mainD", GRIS, "metal", 0.002, 19); s.tige(m + V(-0.03, -0.08, 0.04), m + V(0.05, 0.10, 0.15), 0.006)
    return _detenu(1.92, 1.42, (230, 176, 150), x, ventre=0.7, nez="patate", menton=1.3, epais=1.5)
def soupe():
    def x(s): coiffure(s, (150, 146, 140), 0.98); s.moustache((150, 146, 140), 1.2, 0.03, 1.2); q = s.kt; w = lambda *a: o(s, 0, 0.085, -0.008) + V(*a) * q; s.avec("chapeau", BLANC, "tissu", 0.012, 7); s.cone(w(0, 0, 0), w(0, 0.09, 0), 0.102 * q, 0.102 * q, r=0.01); [s.boule(w(0.06 * np.sin(a), 0.135, 0.06 * np.cos(a)), 0.070 * q) for a in np.arange(5) * 1.257]; s.avec("torse", BLANC, "tissu", 0.015, 3); s.bloc(s.taille + V(0, 0.02, 0.215), (0.14, 0.20, 0.014), 0.02, rot(-6)); s.avec("bassin", BLANC, "tissu", 0.01, 3); s.jupe(V(0, 1.0, 0.04), V(0, 0.52, 0.06), 0.235, 0.26, 0.014, 5, 0.01, 0, 0.9); m = s.main; s.avec("mainD", GRIS, "metal", 0.004, 18); s.tige(m + V(0, -0.06, 0.0), m + V(0, 0.16, 0.16), 0.010); s.boule(m + V(0, 0.18, 0.18), V(0.05, 0.04, 0.05)); s.boule(m + V(0, 0.205, 0.18), V(0.04, 0.03, 0.04), creux=True, k=0.002)
    return _detenu(1.72, 1.22, (236, 176, 150), x, ventre=0.9, nez="rond", joue=1.2)
def opera():
    def x(s): coiffure(s, (60, 26, 30), 1.06); q = s.kt; [s.boule(o(s, z * 0.085, 0.10, -0.02), 0.062 * q, rug=0.006, fq=30) for z in (-1, 1)]; s.boule(o(s, 0, 0.165, -0.02), 0.060 * q, rug=0.006, fq=30); s.avec("torse", (200, 74, 112), "tissu", 0.02, 3); s.jupe(V(0, 1.40, 0), V(0, 0.80, 0.0), 0.13, 0.27, 0.017, 7, 0.014, 0, 0.9); s.avec("torse", OR, "or", 0.003, 8); s.tore(s.cou + V(0, -0.055, 0.02), 0.098, 0.018, R=rot(18)); s.avec("tete", OR, "or", 0.002, 12); s.boule(o(s, 0.100, -0.055, 0), 0.016 * q, deux=True)
    return _detenu(1.68, 1.25, (240, 196, 172), x, ventre=0.8, nez="fin", levres=(200, 34, 60), sourcil=(60, 26, 30), grand=1.15)
def silence():
    def x(s): s.chapeau((108, 138, 134), (60, 76, 78), 0.190, 0.10, 0.6, 0.0, incline=(8, 0, 0)); coiffure(s, (30, 30, 34), 1.0, 0.004); s.tige(o(s, 0.085, 0, -0.02), o(s, 0.092, -0.14, 0.02), 0.030 * s.kt, 0.016 * s.kt, deux=True); s.avec("torse", (108, 138, 134), "tissu", 0.015, 8); s.tore(s.cou + V(0, 0.01, 0.01), 0.095, 0.045, R=rot(10)); s.cone(s.cou + V(0, 0.0, 0.0), s.cou + V(0, 0.09, 0.02), 0.11, 0.105)
    return _detenu(1.86, 0.82, (206, 176, 156), x, ventre=0, nez="long", sourcil=(30, 30, 34))
def pigeon():
    def x(s):
        casquette(s, (138, 160, 180), (96, 112, 132)); coiffure(s, (190, 186, 178), 0.95); p = s.ep + V(0.03, 0.09, 0); s.avec("torse", (150, 156, 172), "plume", 0.02, 18); s.boule(p + V(0, 0.055, 0), V(0.045, 0.050, 0.080), rot(-16)); s.boule(p + V(0, 0.125, 0.055), 0.032, t=(96, 130, 124)); s.tige(p + V(0, 0.122, 0.08), p + V(0, 0.115, 0.108), 0.008, 0.002, t=(226, 160, 70)); s.lame(p + V(0, 0.045, -0.05), p + V(0, 0.02, -0.16), 0.055, 0.02, 0.1); s.boule(p + V(0.024, 0.133, 0.066), 0.006, t=NOIR, k=0.001); s.boule(p + V(-0.024, 0.133, 0.066), 0.006, t=NOIR, k=0.001)
    return _detenu(1.66, 0.94, (222, 168, 140), x, nez="crochu", cernes=1, sourcil=(190, 186, 178))
def jumeau():
    def x(s): s.tignasse((178, 96, 52), 0.0, 0.0, 0.014); s.poils((196, 130, 98)); q = s.kt; s.avec("tete", (240, 222, 190), "tissu", 0.002, 13); s.bloc(o(s, 0.060, -0.035, 0.080), V(0.026, 0.009, 0.006) * q, 0.003, rot(0, 38, 20)); s.bloc(o(s, 0.060, -0.035, 0.080), V(0.009, 0.026, 0.006) * q, 0.003, rot(0, 38, 20))
    return _detenu(1.78, 1.18, (226, 172, 144), x, haut=(232, 228, 216), courtes=True, nez="patate", menton=1.3, sourcil=(150, 78, 42), epais=1.4)


# --- Ceux qui ont les clés
def garde():
    s = Bandit(1.82, 1.14, ventre=0.35, m=1.05, tete=1.38, tris=8600, res=0.014); P, B, B2 = (222, 168, 138), (70, 92, 128), (34, 42, 62); s.tronc(B, gros=1.02); s.bras_(B, r=(0.066, 0.055, 0.052, 0.046), manche=(0.055, 0.062)); s.mains(P, g=1.1); s.jambes(B2); s.bottes((30, 28, 34), 0.5, False); s.visage(P, "rond", 1.05, 1.1, sourcil=(70, 48, 36), epais=1.4); s.moustache((70, 48, 36), 0.85, 0.02, 1.0); coiffure(s, (70, 48, 36), 0.95); casquette_garde(s, B2, (22, 22, 28))
    s.ceinture((24, 22, 26), 1.02, 0.172); s.avec("torse", OR, "or", 0.003, 8); s.boule(V(0.095, 1.33, 0.155), V(0.028, 0.032, 0.008)); s.avec("torse", B2, "tissu", 0.004, 9); s.tige(s.cou + V(0, -0.05, 0.092), s.taille + V(0, 0.10, 0.150), 0.014, 0.022); s.avec("bassin", GRIS, "metal", 0.002, 14); s.tore(V(-0.185, 0.96, 0.05), 0.035, 0.006, R=rot(0, 0, 90)); [s.tige(V(-0.19, 0.93, 0.05 + z), V(-0.195, 0.84, 0.05 + 2 * z), 0.008) for z in (-0.02, 0.0, 0.02)]
    m = s.main; s.avec("mainD", (36, 36, 42), "metal", 0.003, 18); s.tige(m + V(0, 0.01, -0.02), m + V(0, 0.05, 0.14), 0.017); s.cone(m + V(0, 0.05, 0.14), m + V(0, 0.062, 0.19), 0.020, 0.034); s.boule(m + V(0, 0.064, 0.195), V(0.028, 0.028, 0.008), t=(255, 244, 190), mat="lueur", feu=0.9); return s
def brigadier():
    s = Bandit(1.90, 1.48, ventre=1.0, m=1.18, jambe=0.90, tete=1.38, tris=9600); P, B, B2 = (236, 150, 124), (54, 66, 88), (28, 32, 46); s.tronc(B, gros=1.06); s.bras_(B, r=(0.076, 0.062, 0.060, 0.052), manche=(0.062, 0.070)); s.mains((34, 32, 38), "cuir", 1.3); s.jambes(B2); s.bottes((26, 24, 30), 0.62, False); s.visage(P, "patate", 1.3, 1.7, (60, 74, 92), (72, 40, 30), 2.2, True, 1, 0.92); s.moustache((72, 40, 30), 1.35, 0.045, 1.9); coiffure(s, (72, 40, 30), 0.93); casquette_garde(s, B2, (20, 20, 26))
    s.ceinture((20, 18, 22), 1.0, 0.196); s.avec("bras", OR, "or", 0.004, 10); s.bloc(s.ep + V(-0.01, 0.075, 0), (0.070, 0.012, 0.045), 0.01, deux=True); s.avec("torse", OR, "or", 0.003, 8); [s.boule(V(0.060, y, 0.250 - 0.10 * abs(y - 1.1)), 0.014, deux=True) for y in (1.34, 1.24, 1.14, 1.04)]; [s.bloc(V(0.13 + 0.034 * i, 1.36, 0.20 - 0.02 * i), (0.013, 0.022, 0.006), 0.003, t=t) for i, t in enumerate(((196, 52, 48), (70, 130, 190), (226, 190, 80)))]
    m = s.main; s.avec("mainD", (40, 36, 40), "cuir", 0.003, 18); s.tige(m + V(0, -0.08, -0.05), m + V(0, 0.12, 0.34), 0.019, 0.022); return s
def directeur():
    s = Bandit(1.78, 0.90, ventre=0.2, m=0.88, tete=1.46, tris=8600); P, B = (238, 202, 178), (150, 142, 122); s.tronc(BLANC); s.bras_(B, r=(0.062, 0.052, 0.050, 0.045)); s.mains(P); s.jambes((108, 102, 92)); s.bottes((84, 58, 42), 0.2, False); s.visage(P, "long", 0.92, 0.85, (76, 98, 86), (168, 160, 152), 0.9, True, 1, 1.12); q = s.kt; s.avec("tete", (172, 164, 156), "poil", 0.014, 5); s.boule(o(s, 0.082, 0.015, -0.025), V(0.036, 0.055, 0.070) * q, rug=0.008, fq=34, deux=True); [s.courbe([o(s, -0.08, 0.07, 0.02 - i * 0.025), o(s, 0, 0.150, 0.02 - i * 0.03), o(s, 0.085, 0.08, 0.02 - i * 0.025)], 0.007 * q, 5) for i in range(4)]; lunettes(s, (150, 112, 60), 0.029, 0.004)
    s.avec("torse", B, "tissu", 0.02, 3); s.jupe(V(0, 1.45, 0), V(0, 0.86, 0), 0.125, 0.215, 0.017, 0, 0, 48, 0.88); s.avec("torse", (196, 92, 92), "tissu", 0.004, 7); n = s.cou + V(0, -0.045, 0.088); s.boule(n, 0.016); s.cone(n, n + V(0.066, 0.006, -0.010), 0.008, 0.032, deux=True); m = s.main * V(-1, 1, 1); s.avec("mainG", BLANC, "verre", 0.003, 18); s.cone(m + V(0, -0.02, 0.06), m + V(0, 0.065, 0.06), 0.036, 0.040); s.tore(m + V(-0.045, 0.022, 0.06), 0.022, 0.007, R=rot(90)); return s
def docteur():
    s = Bandit(1.70, 0.90, m=0.84, tete=1.44, tris=8600); P = (154, 104, 78); s.tronc((126, 190, 190)); s.bras_(BLANC, r=(0.062, 0.052, 0.050, 0.046)); s.mains((150, 208, 214), "tissu", 1.05); s.jambes((126, 190, 190)); s.bottes(BLANC, 0.15, False); s.visage(P, "rond", 0.95, 0.85, (36, 24, 20), (30, 22, 22), 1.0, True, 0, 1.15, (150, 60, 64)); coiffure(s, (34, 26, 28), 1.04, 0.012); s.boule(o(s, 0, 0.06, -0.150), 0.070 * s.kt, rug=0.014, fq=30); s.avec("torse", BLANC, "tissu", 0.02, 3); s.jupe(V(0, 1.44, 0), V(0, 0.62, 0), 0.122, 0.245, 0.017, 4, 0.008, 40, 0.88); s.avec("torse", (54, 58, 70), "cuir", 0.003, 8); s.courbe([s.cou + V(0.07, 0.0, 0.0), s.cou + V(0.065, -0.14, 0.13), s.cou + V(0, -0.25, 0.155), s.cou + V(-0.065, -0.14, 0.13), s.cou + V(-0.07, 0, 0)], 0.010, 5); s.boule(s.cou + V(0, -0.27, 0.16), V(0.020, 0.020, 0.010), t=GRIS, mat="metal"); return s


TOUS = {f.__name__: f for f in (comptable, armoire, cousin, baronne, clafoutis, bricole, pepe, meteo, sieste, tarif, tricot, soupe, opera, silence, pigeon, jumeau, garde, brigadier, directeur, docteur)}
