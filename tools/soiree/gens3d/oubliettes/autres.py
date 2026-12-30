"""Ce qui rampe, vole, flotte, ou fait semblant d'être un coffre."""
from glaise import Forme, V, rot
from corps import Gens
from heros import SALE, LIN, CUIR, FER, ROUILLE, OR, NOIR
from droits import OS, OSS, SANG, tete_mort, membrane, squelette
import numpy as np


def chien(h=0.95, L=1.0, long=1.0, res=0.0135, tris=9000):
    """Un quadrupède, debout sur ses pattes. Os : corps, torse, cou, tete, machoire, epaule/patte (D, G), hanche/jarret (D, G), queue."""
    s = Forme(res, tris); u = s.u = h / 0.95; s.L = L; z = 0.34 * u * long
    s.bone("corps", "racine", 0, 0.62 * u, -0.10 * u).bone("torse", "corps", 0, 0.64 * u, 0.10 * u).bone("cou", "torse", 0, 0.70 * u, z).bone("tete", "cou", 0, 0.84 * u, z + 0.16 * u).bone("machoire", "tete", 0, 0.81 * u, z + 0.20 * u).bone("queue", "corps", 0, 0.66 * u, -z)
    s.paire("epaule", "torse", 0.11 * u * L, 0.60 * u, z * 0.75, seul=True).paire("patte", "epaule", 0.12 * u * L, 0.32 * u, z * 0.72).paire("hanche", "corps", 0.10 * u * L, 0.60 * u, -z * 0.85, seul=True).paire("jarret", "hanche", 0.115 * u * L, 0.34 * u, -z * 0.80)
    s.z = z; s.te = V(0, 0.86 * u, z + 0.20 * u); s.souple = 0.035 * u; return s


def bete_chien(s, t, mat="poil", rug=0.012, maigre=1.0, epaisP=1.0, griffe=True):
    u, z, L = s.u, s.z, s.L; s.avec("torse", t, mat, 0.05, 0); s.boule(V(0, 0.62 * u, z * 0.55), V(0.135 * L, 0.165, 0.20) * u, rug=rug, fq=26); s.boule(V(0, 0.64 * u, -0.02 * u), V(0.105 * L * maigre, 0.125 * maigre, 0.22) * u, os="corps", rug=rug, fq=26); s.boule(V(0, 0.62 * u, -z * 0.80), V(0.115 * L, 0.130, 0.14) * u, os="corps", rug=rug, fq=26)
    s.tige(V(0, 0.68 * u, z * 0.80), V(0, 0.84 * u, z + 0.14 * u), 0.105 * u * L, 0.080 * u, os="cou", rug=rug * 1.4, fq=26); p = epaisP
    s.tige(V(0.10 * L, 0.60, 0) * u + V(0, 0, z * 0.75), V(0.12 * L, 0.32, 0) * u + V(0, 0, z * 0.68), 0.070 * u * p, 0.042 * u * p, os="epaule", deux=True); s.tige(V(0.12 * L, 0.32, 0) * u + V(0, 0, z * 0.68), V(0.12 * L, 0.05, 0.02) * u + V(0, 0, z * 0.75), 0.038 * u * p, 0.030 * u * p, os="patte", deux=True, k=0.02); s.boule(V(0.12 * L, 0.035, 0.055) * u + V(0, 0, z * 0.75), V(0.046, 0.034, 0.066) * u * p, os="patte", deux=True, k=0.02)
    s.tige(V(0.09 * L, 0.60, 0) * u + V(0, 0, -z * 0.80), V(0.115 * L, 0.36, 0.10) * u + V(0, 0, -z * 0.85), 0.082 * u * p, 0.050 * u * p, os="hanche", deux=True); s.tige(V(0.115 * L, 0.36, 0.10) * u + V(0, 0, -z * 0.85), V(0.115 * L, 0.20, -0.06) * u + V(0, 0, -z * 0.85), 0.044 * u * p, 0.030 * u * p, os="jarret", deux=True, k=0.02); s.tige(V(0.115 * L, 0.20, -0.06) * u + V(0, 0, -z * 0.85), V(0.115 * L, 0.045, -0.02) * u + V(0, 0, -z * 0.85), 0.029 * u * p, 0.028 * u * p, os="jarret", deux=True, k=0.02); s.boule(V(0.115 * L, 0.035, 0.03) * u + V(0, 0, -z * 0.85), V(0.044, 0.034, 0.064) * u * p, os="jarret", deux=True, k=0.02)
    if griffe:
        for i in (-1, 0, 1): s.tige(V(0.12 * L + 0.026 * i, 0.03, 0.10) * u + V(0, 0, z * 0.75), V(0.12 * L + 0.030 * i, 0.012, 0.15) * u + V(0, 0, z * 0.75), 0.011 * u, 0.003, os="patte", deux=True, k=0.002, mat="os", t=(70, 62, 52)); s.tige(V(0.115 * L + 0.026 * i, 0.03, 0.08) * u + V(0, 0, -z * 0.85), V(0.115 * L + 0.030 * i, 0.012, 0.125) * u + V(0, 0, -z * 0.85), 0.011 * u, 0.003, os="jarret", deux=True, k=0.002, mat="os", t=(70, 62, 52))
    return s


def gueule(s, t, mat="poil", museau=1.0, large=1.0, feu=(230, 170, 60), oreille=1.0, crocs=1.0, f=0.9, rug=0.006):
    u = s.u; c = s.te; s.avec("tete", t, mat, 0.03, 0); s.boule(c, V(0.080 * large, 0.074, 0.090) * u, rug=rug, fq=34); s.tige(c + V(0, -0.005, 0.05) * u, c + V(0, -0.030, 0.05 + 0.15 * museau) * u, 0.052 * u * large, 0.034 * u * large); s.boule(c + V(0, -0.018, 0.075 + 0.16 * museau) * u, V(0.020, 0.016, 0.018) * u, t=(34, 28, 28), mat="cuir", k=0.004)
    s.tige(c + V(0.014, 0.035, 0.075) * u, c + V(0.060 * large, 0.042, 0.035) * u, 0.016 * u, deux=True, k=0.015); s.boule(c + V(0.034 * large, 0.016, 0.078) * u, 0.014 * u, creux=True, k=0.006, deux=True); s.boule(c + V(0.034 * large, 0.016, 0.070) * u, 0.0125 * u, t=feu, mat="lueur", feu=f, k=0.001, deux=True)
    s.lame(c + V(0.050 * large, 0.050, -0.02) * u, c + V(0.085 * large, 0.050 + 0.125 * oreille, -0.055) * u, 0.075 * u, 0.02 * u, 0.7, deux=True, vers_=(0.6, 0, 0.8), k=0.012)
    s.avec("machoire", t, mat, 0.012, 1); s.tige(c + V(0.030 * large, -0.060, 0.01) * u, c + V(0.012, -0.088, 0.03 + 0.14 * museau) * u, 0.022 * u, 0.018 * u, deux=True); s.tige(c + V(0, -0.075, 0.03) * u, c + V(0, -0.082, 0.02 + 0.13 * museau) * u, 0.016 * u, t=(150, 62, 60), mat="chair")
    for i in range(4): z = 0.075 + (0.125 * museau) * i / 3; q = (1.5 if i in (0, 3) else 1.0) * crocs; w = 0.036 * large * (1 - 0.18 * i); s.tige(c + V(w, -0.035, z) * u, c + V(w, -0.035 - 0.024 * q, z + 0.004) * u, 0.0085 * u, 0.0025, os="tete", g=0, mat="os", t=OS, k=0.002, deux=True); s.tige(c + V(w * 0.8, -0.078, z - 0.006) * u, c + V(w * 0.8, -0.078 + 0.022 * q, z - 0.004) * u, 0.008 * u, 0.0025, mat="os", t=OS, k=0.002, deux=True)
    return s


def loup():
    s = chien(1.28, 1.05, 1.12, 0.016); P = (104, 98, 92); bete_chien(s, P, rug=0.022, maigre=0.86); gueule(s, P, museau=1.25, large=1.05, oreille=1.1, crocs=1.35, rug=0.010); u = s.u
    [s.lame(V(0.02 * np.sin(3 * i), (0.70 + 0.10 * max(0.0, z0)) * u, z0), V(0.03 * np.sin(5 * i), (0.86 + 0.16 * max(0.0, z0)) * u, z0 - 0.16), 0.11, 0.03, 0.8, os="cou" if i > 8 else "torse", mat="poil", t=(70, 64, 60), vers_=(1, 0, 0), k=0.03) for i, z0 in enumerate(np.linspace(-0.12, 0.56, 13))]
    s.courbe([V(0, 0.68, -s.z / u) * u, V(0, 0.60, -s.z / u - 0.16) * u, V(0.02, 0.44, -s.z / u - 0.28) * u, V(0.05, 0.36, -s.z / u - 0.42) * u], [0.045 * u, 0.062 * u, 0.050 * u, 0.012], 4, os=["queue"], rug=0.016, fq=28); s.avec("corps", (150, 96, 84), "peau", 0.02, 0); s.boule(V(0.11, 0.66, -0.08) * u, V(0.03, 0.06, 0.09) * u); s.boule(V(-0.12, 0.58, 0.16) * u, V(0.03, 0.05, 0.05) * u, os="torse"); return s


def dogues():
    s = chien(0.92, 1.35, 0.92, 0.0125, 8000); P = (66, 54, 48); bete_chien(s, P, "peau", 0.004, 1.0, 1.25); gueule(s, P, "peau", museau=0.62, large=1.45, oreille=0.45, crocs=1.6, feu=(214, 60, 40), rug=0.002); u = s.u; s.avec("cou", ROUILLE, "metal", 0.004, 2); a, b = V(0, 0.72, 0.36) * u, V(0, 0.755, 0.40) * u; s.cone(a, b, 0.132 * u, 0.128 * u); [s.tige((a + b) / 2 + V(0.12 * np.cos(q), 0.11 * np.sin(q) * 0.7, -0.10 * np.sin(q) * 0.7) * u, (a + b) / 2 + V(0.19 * np.cos(q), 0.17 * np.sin(q) * 0.7, -0.16 * np.sin(q) * 0.7) * u, 0.013, 0.003) for q in np.linspace(0, 5.5, 8)]
    s.courbe([V(0, 0.68, -0.30) * u, V(0, 0.76, -0.38) * u, V(0, 0.80, -0.44) * u], [0.026, 0.018, 0.008], 3, os=["queue"], t=P, mat="peau"); [s.tore(V(-0.13, 0.62 - 0.045 * i, 0.42) * u, 0.018, 0.007, R=rot(90, 90 * (i % 2), 0), os="cou") for i in range(5)]; return s


def rat():
    s = chien(0.42, 1.25, 1.05, 0.0085, 3200); P = (88, 76, 66); u = s.u; z = s.z; s.avec("torse", P, "poil", 0.04, 0); s.boule(V(0, 0.42 * u, 0.06 * u), V(0.17, 0.17, 0.25) * u, rug=0.008, fq=40); s.boule(V(0, 0.44 * u, -0.22 * u), V(0.20, 0.21, 0.24) * u, os="corps", rug=0.008, fq=40); c = V(0, 0.50 * u, 0.42 * u); s.te = c; s.boule(c, V(0.105, 0.10, 0.13) * u, os="tete"); s.tige(c, c + V(0, -0.05, 0.22) * u, 0.085 * u, 0.030 * u, os="tete"); s.boule(c + V(0.09, 0.10, -0.03) * u, V(0.065, 0.075, 0.02) * u, os="tete", t=(150, 104, 96), mat="peau", deux=True); s.boule(c + V(0.065, 0.035, 0.085) * u, 0.026 * u, os="tete", t=(230, 60, 40), mat="lueur", feu=0.9, k=0.002, deux=True); s.lame(c + V(0, -0.08, 0.20) * u, c + V(0, -0.17, 0.21) * u, 0.04 * u, 0.015, 0.0, os="tete", mat="os", t=(214, 200, 150), k=0.002, vers_=(1, 0, 0))
    for os, z0 in (("epaule", z * 0.75), ("hanche", -z * 0.85)): s.tige(V(0.12, 0.36, 0) * u + V(0, 0, z0), V(0.17, 0.05, 0.05) * u + V(0, 0, z0), 0.055 * u, 0.026 * u, os=os, deux=True); s.boule(V(0.17, 0.03, 0.10) * u + V(0, 0, z0), V(0.035, 0.025, 0.075) * u, os="patte" if os == "epaule" else "jarret", t=(160, 112, 102), mat="peau", deux=True)
    s.courbe([V(0, 0.40, -0.42) * u, V(0.05, 0.22, -0.72) * u, V(-0.05, 0.10, -1.05) * u, V(0.10, 0.08, -1.40) * u], [0.040 * u, 0.030 * u, 0.022 * u, 0.010 * u], 4, os=["queue"], t=(160, 112, 102), mat="peau"); return s


def crapaud():
    s = chien(1.15, 2.0, 0.95, 0.017, 9500); P, Q = (96, 110, 70), (168, 160, 116); u = s.u; z = s.z; s.avec("corps", P, "ecaille", 0.09, 0); s.boule(V(0, 0.50, -0.10) * u, V(0.40, 0.34, 0.42) * u, rug=0.014, fq=12); s.boule(V(0, 0.52, 0.22) * u, V(0.36, 0.28, 0.30) * u, os="torse", rug=0.010, fq=12); c = V(0, 0.66, 0.42) * u; s.te = c; s.avec("tete", P, "ecaille", 0.08, 0); s.boule(c, V(0.33, 0.17, 0.25) * u); s.boule(c + V(0.19, 0.17, 0.02) * u, 0.095 * u, deux=True, k=0.03); s.boule(c + V(0.215, 0.185, 0.050) * u, 0.075 * u, t=(236, 190, 70), mat="lueur", feu=0.55, k=0.002, deux=True); s.bloc(c + V(0.232, 0.185, 0.115) * u, V(0.040, 0.010, 0.016) * u, 0.004, t=(18, 16, 14), mat="verre", k=0.001, deux=True)
    s.avec("machoire", Q, "peau", 0.05, 1); s.boule(c + V(0, -0.20, -0.02) * u, V(0.31, 0.12, 0.25) * u); s.boule(c + V(0, -0.30, -0.02) * u, V(0.24, 0.16, 0.19) * u); s.avec("tete", (60, 40, 40), "chair", 0.01, 0); s.boule(c + V(0, -0.10, 0.10) * u, V(0.30, 0.018, 0.20) * u)
    s.avec("epaule", P, "ecaille", 0.05, 0); s.tige(V(0.28, 0.44, 0.24) * u, V(0.44, 0.26, 0.36) * u, 0.10 * u, 0.065 * u, deux=True); s.tige(V(0.44, 0.26, 0.36) * u, V(0.36, 0.06, 0.44) * u, 0.060 * u, 0.045 * u, os="patte", deux=True); [s.tige(V(0.36, 0.04, 0.44) * u, V(0.36 + 0.13 * np.sin(a), 0.025, 0.44 + 0.17 * np.cos(a)) * u, 0.030 * u, 0.034 * u, os="patte", deux=True, k=0.02) for a in (-0.7, 0.0, 0.6, 1.2)]
    s.tige(V(0.28, 0.42, -0.30) * u, V(0.52, 0.46, -0.02) * u, 0.15 * u, 0.10 * u, os="hanche", deux=True); s.tige(V(0.52, 0.46, -0.02) * u, V(0.46, 0.08, -0.26) * u, 0.085 * u, 0.055 * u, os="jarret", deux=True); [s.tige(V(0.46, 0.05, -0.26) * u, V(0.46 + 0.24 * np.sin(a), 0.025, -0.26 + 0.30 * np.cos(a)) * u, 0.036 * u, 0.034 * u, os="jarret", deux=True, k=0.02) for a in (-0.2, 0.3, 0.8)]
    r = np.random.default_rng(3); [s.boule(V(0.40 * np.sin(b) * np.sin(a) * 0.95, 0.50 + 0.34 * np.cos(b), -0.10 + 0.42 * np.sin(b) * np.cos(a)) * u, (0.024 + 0.026 * r.random()) * u, os="corps", k=0.02, t=(120, 128, 78), mat="ecaille") for a, b in zip(r.random(26) * 6.28, r.random(26) * 1.3)]
    # La clé qu'on cherche lui sort de la bouche.
    k = c + V(0.10, -0.105, 0.24) * u; s.avec("machoire", OR, "or", 0.004, 6); s.tige(k, k + V(0.05, -0.17, 0.04), 0.012); s.tore(k + V(0.062, -0.215, 0.05), 0.042, 0.012, R=rot(90, 0, 0)); return s


def tisseuse():
    s = Forme(0.0155, 11000); s.souple = 0.03; s.bone("corps", "racine", 0, 0.92, 0).bone("abdomen", "corps", 0, 0.98, -0.16).bone("torse", "corps", 0, 1.02, 0.10).bone("tete", "torse", 0, 1.42, 0.24).bone("machoire", "tete", 0, 1.36, 0.28); N, P = (52, 44, 48), (166, 152, 140)
    s.avec("corps", N, "ecaille", 0.04, 0); s.boule(V(0, 0.92, 0.02), V(0.19, 0.14, 0.22)); s.avec("abdomen", N, "poil", 0.04, 0); s.boule(V(0, 1.12, -0.58), V(0.38, 0.36, 0.46), rug=0.014, fq=26); s.boule(V(0, 1.44, -0.56), V(0.07, 0.03, 0.10), t=SANG, mat="lueur", feu=0.35, k=0.01); s.boule(V(0, 1.40, -0.76), V(0.10, 0.04, 0.08), t=SANG, mat="lueur", feu=0.35, k=0.01); s.cone(V(0, 1.02, -0.98), V(0, 0.98, -1.10), 0.07, 0.02)
    # Un buste qui a été une dame.
    s.avec("torse", P, "peau", 0.05, 0); s.tige(V(0, 0.95, 0.08), V(0, 1.22, 0.17), 0.10, 0.115); s.boule(V(0, 1.27, 0.18), V(0.155, 0.13, 0.10)); s.tige(V(0, 1.32, 0.19), V(0, 1.46, 0.24), 0.042); c = V(0, 1.54, 0.26); s.t0, s.kt = c, 0.95; s.avec("tete", P, "peau", 0.02, 1); s.boule(c + V(0, 0.02, -0.01), V(0.075, 0.09, 0.09)); s.boule(c + V(0, -0.05, 0.03), V(0.05, 0.055, 0.05))
    [s.boule(c + V(x, y, z), r, t=(230, 60, 44), mat="lueur", feu=0.95, k=0.002, deux=True) for x, y, z, r in ((0.026, 0.0, 0.074, 0.014), (0.050, 0.016, 0.060, 0.010), (0.018, 0.034, 0.078, 0.009), (0.040, 0.046, 0.064, 0.008))]; s.avec("machoire", N, "ecaille", 0.01, 2); s.courbe([c + V(0.028, -0.055, 0.06), c + V(0.062, -0.08, 0.10), c + V(0.030, -0.13, 0.115)], [0.018, 0.014, 0.004], 4, deux=True)
    s.avec("tete", (40, 34, 36), "poil", 0.02, 8); s.boule(c + V(0, 0.045, -0.035), V(0.085, 0.085, 0.09), rug=0.008, fq=34); [s.courbe([c + V(0.055 * x, 0.02, -0.05), c + V(0.10 * x, -0.14, -0.06), c + V(0.12 * x, -0.32, -0.02)], [0.035, 0.028, 0.008], 3, rug=0.008, fq=34, os=["tete", "torse"]) for x in (-1, -0.4, 0.4, 1)]
    s.paire("bras", "torse", 0.15, 1.32, 0.18, seul=True).paire("avant", "bras", 0.30, 1.14, 0.30); s.avec("bras", P, "peau", 0.03, 0); s.tige(V(0.15, 1.32, 0.18), V(0.30, 1.14, 0.30), 0.036, 0.028, deux=True); s.tige(V(0.30, 1.14, 0.30), V(0.24, 1.16, 0.54), 0.027, 0.020, os="avant", deux=True); [s.tige(V(0.24, 1.16, 0.54), V(0.24 + 0.03 * i, 1.13, 0.70), 0.011, 0.003, os="avant", deux=True, k=0.008) for i in (-1, 0, 1)]
    for i, (a, l) in enumerate(((0.55, 1.0), (1.15, 0.95), (1.85, 0.98), (2.55, 1.15))):
        d = V(np.sin(a), 0, np.cos(a)); h, g, p = V(0.13, 0.92, 0.02) * V(1, 1, 1) + d * 0.08, V(0.10, 1.52 - 0.05 * i, 0.0) + d * 0.52 * l, V(0.10, 0.02, 0.0) + d * 1.16 * l; m = g * 0.35 + p * 0.65 + d * 0.10
        s.paire(f"cuisse{i}", "corps", *h, seul=True).paire(f"jambe{i}", f"cuisse{i}", *g); s.avec(f"cuisse{i}", N, "ecaille", 0.02, 0); s.tige(h, g, 0.045, 0.034, deux=True, rug=0.004, fq=40); s.boule(g, 0.040, deux=True); s.courbe([g, m, p], [0.033, 0.024, 0.006], 4, os=[f"jambe{i}"], deux=True)
    return s


def mimique():
    s = Forme(0.0145, 9500); B, M = (118, 80, 48), (120, 112, 98); s.bone("corps", "racine", 0, 0.25, 0).bone("couvercle", "corps", 0, 0.58, -0.30)
    for i in range(4): s.bone(f"langue{i}", f"langue{i - 1}" if i else "corps", 0.02 * i, 0.55 - 0.03 * i, 0.10 + 0.17 * i)
    s.avec("corps", B, "planches", 0.006, 0); s.bloc(V(0, 0.32, 0), (0.50, 0.25, 0.32), 0.02); s.bloc(V(0, 0.42, 0), (0.45, 0.24, 0.27), 0.02, creux=True); s.avec("corps", M, "metal", 0.004, 2); [s.bloc(V(x, 0.32, 0), (0.035, 0.262, 0.332), 0.008) for x in (-0.36, 0.36)]; s.bloc(V(0, 0.55, 0), (0.512, 0.022, 0.332), 0.008); s.bloc(V(0, 0.55, 0), (0.45, 0.10, 0.27), 0.008, creux=True); [s.boule(V(x, y, 0.335), 0.014) for x in (-0.36, 0.36) for y in (0.14, 0.27, 0.40)]
    # Le couvercle, déjà entrouvert ; dessous, ce n'est pas du velours.
    R = rot(-38); o = V(0, 0.58, -0.30); w = lambda *a: o + R @ V(*a); s.avec("couvercle", B, "planches", 0.006, 3); s._p(lambda p: np.maximum(np.maximum(np.hypot(p[..., 1], p[..., 2]) - 0.33, -p[..., 1]), np.abs(p[..., 0]) - 0.50), w(0, 0.0, 0.31), R, 0.62, {}); s._p(lambda p: np.maximum(np.hypot(p[..., 1], p[..., 2]) - 0.28, np.abs(p[..., 0]) - 0.45), w(0, -0.01, 0.31), R, 0.56, {"creux": True}); s.avec("couvercle", M, "metal", 0.004, 4)
    for x in (-0.36, 0.36): s._p(lambda p: np.maximum(np.maximum(np.abs(np.hypot(p[..., 1], p[..., 2]) - 0.335) - 0.014, -p[..., 1]), np.abs(p[..., 0]) - 0.035), w(x, 0, 0.31), R, 0.40, {})
    s.bloc(w(0, 0.02, 0.645), (0.06, 0.07, 0.018), 0.01, R=R); s.avec("couvercle", (150, 58, 60), "chair", 0.03, 5); s.boule(w(0, 0.12, 0.28), V(0.42, 0.12, 0.26), R); s.avec("corps", (130, 44, 48), "chair", 0.03, 5); s.boule(V(0, 0.36, 0.0), V(0.44, 0.14, 0.27))
    r = np.random.default_rng(5)
    for i in range(12): x = -0.44 + 0.08 * i; h = 0.09 + 0.07 * r.random(); s.cone(V(x, 0.53, 0.27), V(x + 0.01, 0.53 + h, 0.29), 0.028, 0.004, os="corps", mat="os", t=OS, g=6, k=0.002); h = 0.09 + 0.08 * r.random(); s.cone(w(x + 0.03, 0.02, 0.60), w(x + 0.03, -h, 0.60), 0.028, 0.004, os="couvercle", mat="os", t=OS, g=7, k=0.002)
    for i in range(5): z = -0.20 + 0.1 * i; [s.cone(V(x, 0.53, z), V(x * 0.97, 0.62, z), 0.024, 0.004, os="corps", mat="os", t=OS, g=6, k=0.002) for x in (-0.45, 0.45)]
    s.avec("langue0", (190, 74, 80), "chair", 0.03, 8); s.courbe([V(0, 0.46, 0.0), V(0.02, 0.58, 0.20), V(0.04, 0.55, 0.42), V(0.10, 0.36, 0.58), V(0.20, 0.24, 0.80)], [0.10, 0.10, 0.09, 0.075, 0.030], 4, os=["langue0", "langue1", "langue2", "langue3"]); [s.boule(w(x, 0.06, 0.52), 0.045, os="couvercle", t=(240, 200, 80), mat="lueur", feu=0.9, g=9, k=0.002) for x in (-0.17, 0.17)]; [s.bloc(w(x, 0.06, 0.562), (0.008, 0.034, 0.010), 0.003, R=R, os="couvercle", t=(16, 12, 10), mat="verre", g=9, k=0.001) for x in (-0.17, 0.17)]
    # Des pattes, pour les jours où ça ne vient pas à lui.
    for n, z in (("epaule", 0.22), ("hanche", -0.22)): s.paire(n, "corps", 0.44, 0.14, z, seul=True); s.courbe([V(0.44, 0.14, z), V(0.62, 0.20, z * 1.4), V(0.64, 0.02, z * 1.8)], [0.05, 0.036, 0.012], 4, os=[n], deux=True, t=(150, 100, 90), mat="chair", g=0, k=0.02)
    return s


def egout():
    s = Forme(0.021, 12000); s.large = 1.6; s.souple = 0.06; V1, V2 = (92, 104, 72), (124, 118, 84); s.bone("corps", "racine", 0, 0.3, 0).bone("torse", "corps", 0, 1.0, 0.02).bone("tete", "torse", 0, 1.60, 0.12).bone("machoire", "tete", 0, 1.40, 0.24); s.avec("corps", V1, "chair", 0.12, 0); r = np.random.default_rng(8)
    s.boule(V(0, 0.22, 0), V(1.0, 0.24, 0.80), rug=0.03, fq=5); s.boule(V(0, 0.60, 0), V(0.72, 0.50, 0.58), rug=0.03, fq=6); s.boule(V(0.05, 1.05, 0.02), V(0.58, 0.48, 0.48), os="torse", rug=0.03, fq=6); s.boule(V(0, 1.55, 0.08), V(0.42, 0.40, 0.38), os="tete", rug=0.02, fq=7)
    [s.boule(V(0.75 * np.sin(a) * w, y, 0.60 * np.cos(a) * w), 0.10 + 0.10 * r.random(), k=0.08, t=V2, os="torse" if y > 0.8 else "corps") for a, y, w in zip(r.random(16) * 6.28, r.random(16) * 1.3 + 0.1, r.random(16) * 0.3 + 0.75)]
    s.boule(V(0, 1.40, 0.42), V(0.30, 0.19, 0.24), creux=True, k=0.03); s.avec("machoire", (150, 66, 60), "chair", 0.03, 1); s.boule(V(0, 1.22, 0.32), V(0.28, 0.06, 0.18)); [s.cone(V(0.05 * i, 1.24, 0.46 - 0.010 * i * i), V(0.05 * i, 1.34 + 0.04 * (i % 2), 0.47 - 0.010 * i * i), 0.022, 0.004, mat="os", t=OS, k=0.004) for i in range(-4, 5)]; [s.cone(V(0.055 * i, 1.585, 0.41 - 0.008 * i * i), V(0.055 * i, 1.47 - 0.03 * (i % 2), 0.43 - 0.008 * i * i), 0.022, 0.004, os="tete", g=0, mat="os", t=OS, k=0.004) for i in range(-4, 5)]
    [s.boule(V(x, y, z), q, os="tete", t=(226, 220, 160), mat="lueur", feu=0.8, g=2, k=0.002) for x, y, z in ((0.16, 1.70, 0.36), (-0.12, 1.76, 0.35), (-0.24, 1.62, 0.32), (0.04, 1.86, 0.27), (0.27, 1.58, 0.30)) for q in (0.05 if x > 0 else 0.036,)]
    # Ce qu'on a jeté : un bras, une roue, un crâne, une casserole.
    tete_mort(s, OSS, f=0, c=V(-0.46, 0.95, 0.36), q=1.1, os="torse", g=3); s.avec("corps", (100, 74, 48), "bois", 0.01, 4); W = rot(70, 20, 0); s.tore(V(0.48, 0.55, 0.42), 0.24, 0.035, R=W); [s.tige(V(0.48, 0.55, 0.42), V(0.48, 0.55, 0.42) + W @ V(0.24 * np.cos(a), 0, 0.24 * np.sin(a)), 0.018) for a in np.linspace(0, 5.3, 6)]
    for d in ("D", "G"):
        x = 1 if d == "D" else -1; P = [V(0.50 * x, 1.10, 0.10), V(0.86 * x, 0.98, 0.26), V(0.98 * x, 0.66, 0.52), V(0.84 * x, 0.46, 0.80)]; s.bone("bras" + d, "torse", *P[0]).bone("avant" + d, "bras" + d, *P[1]).bone("main" + d, "avant" + d, *P[2]); s.avec("bras" + d, V1, "chair", 0.06, 0); s.courbe(P, [0.17, 0.13, 0.11, 0.09], 4, os=["bras" + d, "avant" + d, "main" + d], rug=0.012, fq=10); [s.courbe([P[3], P[3] + V(0.10 * np.sin(a), 0.03, 0.12), P[3] + V(0.16 * np.sin(a), -0.10, 0.22)], [0.045, 0.034, 0.008], 3, os=["main" + d], k=0.03) for a in (-0.9, 0, 0.9)]
    return s


def bolet():
    s = Forme(0.0155, 9000); P, C = (190, 170, 138), (150, 48, 40); s.bone("corps", "racine", 0, 0.2, 0).bone("torse", "corps", 0, 0.62, 0).bone("tete", "torse", 0, 0.98, 0); s.avec("corps", P, "chair", 0.06, 0); s.boule(V(0, 0.28, 0), V(0.32, 0.28, 0.30), rug=0.012, fq=12); s.tige(V(0, 0.35, 0), V(0, 0.95, 0.02), 0.22, 0.17, os="torse", rug=0.010, fq=12); s.avec("tete", C, "ecaille", 0.02, 1)
    s.boule(V(0, 1.02, 0), V(0.62, 0.36, 0.60)); s.bloc(V(0, 0.72, 0), (0.9, 0.24, 0.9), 0.02, creux=True, k=0.03); s.cone(V(0, 0.955, 0), V(0, 0.985, 0), 0.52, 0.58, t=(196, 170, 120), mat="feuille"); r = np.random.default_rng(2); [s.boule(V(0.60 * np.sin(b) * np.sin(a), 1.02 + 0.355 * np.cos(b), 0.58 * np.sin(b) * np.cos(a)), V(1, 0.5, 1) * (0.035 + 0.045 * r.random()), t=(222, 208, 176), k=0.008) for a, b in zip(r.random(22) * 6.28, r.random(22) ** 0.6 * 1.35)]
    s.avec("torse", P, "chair", 0.02, 0); s.tige(V(0.05, 0.80, 0.19), V(0.13, 0.77, 0.15), 0.03, deux=True); s.boule(V(0.085, 0.73, 0.185), 0.038, creux=True, k=0.01, deux=True); s.boule(V(0.085, 0.73, 0.165), 0.028, t=(230, 200, 90), mat="lueur", feu=0.8, k=0.002, deux=True); s.boule(V(0, 0.55, 0.23), V(0.13, 0.055, 0.07), creux=True, k=0.02); [s.cone(V(0.034 * i, 0.60, 0.215), V(0.034 * i, 0.555, 0.22), 0.012, 0.003, mat="os", t=OS, k=0.002) for i in range(-3, 4)]
    for d, x in (("D", 1), ("G", -1)): s.bone("bras" + d, "torse", 0.20 * x, 0.62, 0.02).bone("avant" + d, "bras" + d, 0.42 * x, 0.46, 0.14); s.courbe([V(0.20 * x, 0.62, 0.02), V(0.42 * x, 0.46, 0.14), V(0.44 * x, 0.30, 0.34)], [0.06, 0.045, 0.040], 4, os=["bras" + d, "avant" + d]); [s.tige(V(0.44 * x, 0.30, 0.34), V((0.44 + 0.06 * i) * x, 0.23, 0.44), 0.022, 0.014, os="avant" + d) for i in (-1, 0, 1)]
    for a, h in ((0.8, 0.30), (2.6, 0.24), (4.2, 0.36), (5.4, 0.20)): o = V(0.42 * np.sin(a), 0, 0.36 * np.cos(a)); s.tige(o, o + V(0.02, h, 0), 0.045, 0.032, os="corps"); s.boule(o + V(0.02, h, 0), V(0.12, 0.07, 0.12) * (h / 0.3), os="corps", t=C, mat="ecaille")
    return s


def chauve():
    s = Forme(0.0085, 3600); P, A = (74, 60, 58), (52, 42, 44); s.bone("corps", "racine", 0, 0, 0).bone("tete", "corps", 0, 0.06, 0.07); s.paire("aile", "corps", 0.05, 0.03, 0, seul=True).paire("bout", "aile", 0.24, 0.12, -0.02); s.avec("corps", P, "poil", 0.03, 0); s.boule(V(0, -0.01, 0), V(0.055, 0.075, 0.055), rug=0.008, fq=50); s.boule(V(0, 0.085, 0.045), 0.048, os="tete"); s.boule(V(0, 0.075, 0.085), 0.022, os="tete", k=0.01); s.lame(V(0.022, 0.115, 0.04), V(0.050, 0.205, 0.03), 0.05, 0.014, 0.7, os="tete", deux=True, vers_=(1, 0, 0.3)); s.boule(V(0.019, 0.094, 0.082), 0.0095, os="tete", t=(230, 70, 44), mat="lueur", feu=1.0, k=0.001, deux=True); [s.tige(V(0.010, 0.066, 0.100), V(0.010, 0.040, 0.102), 0.006, 0.002, os="tete", mat="os", t=OS, k=0.001, deux=True)]
    a, b, e = V(0.05, 0.03, 0), V(0.24, 0.12, -0.02), [V(0.52, 0.06, -0.02), V(0.42, -0.10, -0.01), V(0.26, -0.14, 0.0), V(0.05, -0.07, 0)]; s.avec("aile", A, "cuir", 0.006, 0); s.tige(a, b, 0.012, 0.010, deux=True); [s.tige(b, q, 0.009, 0.006, os="bout", deux=True) for q in e[:3]]; [membrane(s, b, q, r, o, ep=0.006, creux=0.05) for q, r, o in ((e[0], e[1], "bout"), (e[1], e[2], "bout"), (e[2], e[3], "aile"))]; membrane(s, a, b, e[3], "aile", ep=0.006, creux=0.0); return s


def grimoire():
    s = Forme(0.0095, 3600); C = (108, 44, 40); s.bone("corps", "racine", 0, 0, 0); s.paire("aile", "corps", 0.012, 0, 0, seul=True); s.bone("tete", "corps", 0, 0.02, 0.05); s.avec("corps", C, "cuir", 0.006, 0); s.tige(V(0, -0.17, -0.02), V(0, 0.17, -0.02), 0.026); s.avec("aile", C, "cuir", 0.003, 0); s.bloc(V(0.135, 0, 0.02), (0.13, 0.185, 0.012), 0.006, R=rot(0, -18, 0), deux=True); s.avec("aile", (212, 196, 158), "papier", 0.003, 1); s.bloc(V(0.125, 0, 0.048), (0.115, 0.170, 0.016), 0.004, R=rot(0, -14, 0), deux=True); s.avec("aile", OR, "or", 0.002, 2); [s.bloc(V(0.245, y, 0.058), (0.028, 0.028, 0.017), 0.006, R=rot(0, -18, 0), deux=True) for y in (-0.165, 0.165)]
    for i in range(6): y = -0.13 + 0.052 * i; s.cone(V(0.215, y, 0.075), V(0.170, y, 0.135), 0.014, 0.002, os="aile", mat="os", t=OS, g=1, k=0.002, deux=True)
    s.avec("tete", (170, 60, 64), "chair", 0.01, 3); s.courbe([V(0, -0.02, 0.04), V(0, -0.05, 0.12), V(0, -0.14, 0.17), V(0, -0.22, 0.14)], [0.026, 0.028, 0.022, 0.006], 4); s.boule(V(0.075, 0.085, 0.066), 0.026, os="aile", t=(236, 196, 90), mat="lueur", feu=0.9, g=1, k=0.002, deux=True); s.bloc(V(0.078, 0.085, 0.091), (0.005, 0.020, 0.005), 0.002, os="aile", t=(20, 14, 12), mat="verre", g=1, k=0.001, deux=True); return s


def follet():
    s = Forme(0.0085, 2600); s.bone("corps", "racine", 0, 0, 0).bone("tete", "corps", 0, 0, 0); s.kt = 0.95; tete_mort(s, (196, 214, 196), (190, 255, 220), 1.0, c=V(0, 0, 0), q=0.95, os="tete", machoire=0.03, g=0); s.avec("corps", (120, 236, 190), "lueur", 0.03, 1); [s.courbe([V(0.05 * np.sin(a), 0.04, -0.03 + 0.05 * np.cos(a)), V(0.075 * np.sin(a), 0.14, -0.05 + 0.05 * np.cos(a)), V(0.03 * np.sin(a + 1), 0.25 + 0.04 * np.sin(3 * a), -0.07)], [0.034, 0.026, 0.004], 4, feu=0.85) for a in np.linspace(0, 5, 6)]; return s


def charognard():
    s = Forme(0.0155, 9500); N, P = (58, 50, 50), (176, 118, 104); s.souple = 0.03; s.bone("corps", "racine", 0, 0.78, 0).bone("cou", "corps", 0, 1.00, 0.16).bone("tete", "cou", 0, 1.22, 0.36).bone("machoire", "tete", 0, 1.19, 0.42).bone("queue", "corps", 0, 0.72, -0.24); s.paire("aile", "corps", 0.15, 0.98, 0.02, seul=True).paire("bout", "aile", 0.58, 1.22, -0.06).paire("cuisse", "corps", 0.10, 0.62, 0.0, seul=True)
    s.avec("corps", N, "plume", 0.06, 0); s.boule(V(0, 0.80, 0), V(0.20, 0.26, 0.24), rug=0.012, fq=20); s.boule(V(0, 0.98, 0.10), V(0.17, 0.12, 0.14), t=(196, 184, 160), rug=0.024, fq=26); s.courbe([V(0, 1.0, 0.14), V(0, 1.14, 0.22), V(0, 1.18, 0.32), V(0, 1.24, 0.38)], [0.060, 0.046, 0.042, 0.046], 4, os=["cou"], t=P, mat="peau"); c = V(0, 1.25, 0.42); s.avec("tete", P, "peau", 0.02, 0); s.boule(c, V(0.062, 0.060, 0.080)); s.avec("tete", (196, 172, 110), "os", 0.012, 0); s.courbe([c + V(0, 0.005, 0.05), c + V(0, 0.0, 0.16), c + V(0, -0.045, 0.235), c + V(0, -0.095, 0.235)], [0.042, 0.034, 0.020, 0.003], 4); s.tige(c + V(0, -0.045, 0.04), c + V(0, -0.050, 0.17), 0.022, 0.010, os="machoire", g=1); s.boule(c + V(0.046, 0.018, 0.030), 0.015, t=(236, 200, 70), mat="lueur", feu=0.9, k=0.002, deux=True); s.tige(c + V(0.02, 0.045, 0.05), c + V(0.055, 0.035, -0.01), 0.012, t=P, mat="peau", deux=True)
    a, b = V(0.15, 0.98, 0.02), V(0.58, 1.22, -0.06); s.avec("aile", N, "plume", 0.02, 0); s.tige(a, b, 0.055, 0.040, deux=True); s.tige(b, V(0.92, 1.12, -0.08), 0.036, 0.016, os="bout", deux=True)
    for i in range(10): t = i / 9; o = a + (V(0.92, 1.12, -0.08) - a) * t + V(0, 0.12 * np.sin(np.pi * t), 0); s.lame(o, o + V(0.05 + 0.34 * t ** 2, -0.42 - 0.20 * np.sin(1.8 * t), -0.04), 0.115, 0.024, 0.4, os="bout" if t > 0.5 else "aile", deux=True, vers_=(1, 0, 0.1) if False else (0.0, 0.2, 1), t=(46, 40, 42) if i % 2 else N, k=0.004)
    [s.lame(V(0.02 * i, 0.74, -0.18), V(0.09 * i, 0.46, -0.52), 0.10, 0.024, 0.35, os="queue", vers_=(0, 1, 0.5), k=0.006) for i in (-2, -1, 0, 1, 2)]; s.avec("cuisse", N, "plume", 0.03, 0); s.tige(V(0.10, 0.66, 0.02), V(0.12, 0.42, 0.04), 0.085, 0.045, deux=True, rug=0.008, fq=30); s.avec("cuisse", (150, 124, 84), "ecaille", 0.01, 0); s.tige(V(0.12, 0.42, 0.04), V(0.12, 0.10, 0.02), 0.026, 0.022, deux=True); [s.courbe([V(0.12, 0.10, 0.02), V(0.12 + 0.05 * i, 0.06, 0.10 if i < 2 else -0.06), V(0.12 + 0.08 * i, 0.0, 0.17)], [0.022, 0.018, 0.003], 3, deux=True) for i in (-1, 0, 1)]; return s


def chaine(s, P, noms="anneau"):
    for i, p in enumerate(P): s.bone(f"{noms}{i}", f"{noms}{i - 1}" if i else "racine", *p)
    return [f"{noms}{i}" for i in range(len(P))]


def ossuaire():
    s = Forme(0.0185, 13500); s.souple = 0.03; s.large = 1.2; P = [V(0.0, 0.14, -1.25), V(0.55, 0.14, -0.95), V(0.62, 0.16, -0.35), V(0.10, 0.20, -0.15), V(-0.35, 0.34, -0.35), V(-0.22, 0.85, -0.42), V(0.02, 1.38, -0.28), V(0.05, 1.78, 0.02), V(0.0, 1.88, 0.34)]; O = chaine(s, P); s.bone("tete", O[-1], 0, 1.90, 0.46).bone("machoire", "tete", 0, 1.80, 0.50); L = np.linspace(0, len(P) - 1, 40); Q = [np.array([np.interp(x, range(len(P)), [p[j] for p in P]) for j in range(3)], np.float32) for x in L]; s.avec(O[0], OS, "os", 0.014, 0)
    for i, (x, q) in enumerate(zip(L, Q)):
        d = Q[min(i + 1, 39)] - Q[max(i - 1, 0)]; d /= np.linalg.norm(d); g = 0.045 + 0.050 * np.sin(np.pi * min(1, x / 7.5) ** 0.8); o = O[min(len(O) - 1, int(round(x)))]; s.tige(q - d * 0.030, q + d * 0.030, g * 1.05, g * 0.85, os=o); n = np.cross(d, V(0, 0, 1) if abs(d[2]) < 0.8 else V(0, 1, 0)); n /= np.linalg.norm(n); m = np.cross(n, d); m = m if m[1] > 0 or x > 5 else -m; haut = m if x < 4.5 else -np.cross(n, d) * np.sign(np.cross(n, d)[2] or 1); s.tige(q, q + haut * g * 2.3 - d * 0.04, g * 0.45, 0.008, os=o)
        if i % 2 == 0 and 6 < i < 36: [s.courbe([q, q + n * w * g * 2.6 - haut * g * 0.4, q + n * w * g * 2.4 - haut * g * 3.0 + d * 0.03], [0.022, 0.019, 0.004], 3, os=[o]) for w in (-1, 1)]
    # Des crânes pris dans la colonne : les anciens gardiens.
    [tete_mort(s, OSS, (120, 214, 200), 0.7, c=V(*c), q=1.0, os=o, g=3 + i) for i, (c, o) in enumerate((((-0.30, 0.72, -0.24), O[5]), ((0.12, 1.25, -0.10), O[6]), ((0.62, 0.32, -0.55), O[2])))]
    c = V(0, 1.95, 0.62); tete_mort(s, OS, (120, 226, 206), 1.0, c=c, q=2.5, os="tete", machoire=0.045, g=1); s.avec("tete", OS, "os", 0.02, 1); [s.courbe([c + V(0.16 * x, 0.16, -0.05), c + V(0.36 * x, 0.30, -0.16), c + V(0.42 * x, 0.52, -0.10)], [0.050, 0.036, 0.006], 4) for x in (-1, 1)]; [s.courbe([c + V(0.10 * x, 0.22, -0.10), c + V(0.16 * x, 0.40, -0.26), c + V(0.14 * x, 0.52, -0.36)], [0.040, 0.026, 0.005], 3) for x in (-1, 1)]; return s


def vouivre():
    s = Forme(0.0165, 13000); s.souple = 0.035; s.large = 1.2; T, C = (84, 108, 96), (186, 172, 126); P = [V(0.35, 0.05, -1.40), V(-0.25, 0.10, -1.15), V(-0.42, 0.14, -0.70), V(0.10, 0.17, -0.45), V(0.42, 0.20, -0.10), V(0.12, 0.40, 0.10), V(-0.04, 0.85, 0.0), V(0.0, 1.28, 0.02), V(0.0, 1.55, 0.18)]; O = chaine(s, P); s.bone("tete", O[-1], 0, 1.62, 0.28).bone("machoire", "tete", 0, 1.57, 0.32); R = [0.015, 0.045, 0.085, 0.115, 0.130, 0.135, 0.120, 0.085, 0.075]; s.avec(O[0], T, "ecaille", 0.03, 0); s.courbe(P, R, 6, os=O); L = np.linspace(4.6, 7.8, 12); [s.tige(V(*[np.interp(x, range(9), [p[j] for p in P]) for j in range(3)]) + V(0, 0, np.interp(x, range(9), R) * 0.75), V(*[np.interp(x + 0.2, range(9), [p[j] for p in P]) for j in range(3)]) + V(0, 0, np.interp(x, range(9), R) * 0.72), 0.052, 0.046, t=C, os=O[int(round(x))], k=0.008) for x in L]
    c = V(0, 1.66, 0.36); s.avec("tete", T, "ecaille", 0.03, 0); s.boule(c, V(0.090, 0.075, 0.115)); s.tige(c + V(0, -0.005, 0.06), c + V(0, -0.020, 0.24), 0.062, 0.040); s.tige(c + V(0.022, 0.050, 0.09), c + V(0.085, 0.066, 0.0), 0.022, 0.018, deux=True); s.boule(c + V(0.060, 0.022, 0.075), 0.018, t=(250, 210, 80), mat="lueur", feu=1.0, k=0.002, deux=True); s.boule(c + V(0, 0.095, 0.06), 0.034, t=(214, 44, 56), mat="lueur", feu=0.9, k=0.006)                # l'escarboucle, au front
    s.avec("machoire", C, "ecaille", 0.02, 1); s.tige(c + V(0, -0.075, 0.02), c + V(0, -0.095, 0.22), 0.045, 0.028); [s.tige(c + V(0.032 * x, -0.045, 0.20 + dz), c + V(0.032 * x, -0.045 - l, 0.20 + dz), 0.012, 0.003, os="tete", g=0, mat="os", t=OS, k=0.002) for x in (-1, 1) for dz, l in ((0.02, 0.075), (-0.06, 0.03), (-0.10, 0.03))]; s.avec("machoire", (170, 50, 60), "chair", 0.004, 2); s.tige(c + V(0, -0.068, 0.12), c + V(0, -0.085, 0.36), 0.013, 0.010); s.tige(c + V(0, -0.085, 0.36), c + V(0.028, -0.105, 0.44), 0.009, 0.003, deux=True)
    s.avec("tete", T, "ecaille", 0.02, 0); [s.courbe([c + V(0.05 * x, 0.06, -0.05), c + V(0.11 * x, 0.15, -0.17), c + V(0.10 * x, 0.18, -0.30)], [0.030, 0.020, 0.004], 4) for x in (-1, 1)]; [s.lame(c + V(0.075 * x, -0.02, -0.04), c + V(0.21 * x, 0.03, -0.12), 0.13, 0.02, 0.6, vers_=(0, 0.6, 1), t=(150, 70, 66)) for x in (-1, 1)]
    s.paire("aile", O[7], 0.08, 1.20, -0.06, seul=True).paire("bout", "aile", 0.55, 1.68, -0.18); a, b = V(0.08, 1.20, -0.06), V(0.55, 1.68, -0.18); e = [V(1.18, 1.62, -0.16), V(1.10, 1.12, -0.10), V(0.78, 0.82, -0.06), V(0.20, 0.86, -0.05)]; s.avec("aile", T, "ecaille", 0.02, 0); s.tige(a, b, 0.045, 0.030, deux=True); [s.tige(b, q, 0.024, 0.009, os="bout", deux=True) for q in e[:3]]; s.avec("aile", (120, 74, 66), "cuir", 0.012, 0); [membrane(s, b, q, r, o, ep=0.010, creux=0.12) for q, r, o in ((e[0], e[1], "bout"), (e[1], e[2], "bout"), (e[2], e[3], "aile"))]; membrane(s, a, b, e[3], "aile", ep=0.010, creux=0.0); return s


def ver():
    s = Forme(0.018, 11000); s.souple = 0.05; s.large = 1.3; P = [V(0, -0.25, -0.35), V(0, 0.35, -0.42), V(0.05, 0.90, -0.30), V(0.02, 1.32, 0.0), V(0, 1.38, 0.42), V(0, 1.18, 0.80)]; O = chaine(s, P); s.bone("tete", O[-1], 0, 1.10, 0.95); C = (188, 146, 128); s.avec(O[0], C, "chair", 0.05, 0); s.courbe(P, [0.36, 0.34, 0.31, 0.29, 0.27, 0.25], 6, os=O); L = np.linspace(0.2, 4.9, 17)
    for x in L: q = V(*[np.interp(x, range(6), [p[j] for p in P]) for j in range(3)]); d = V(*[np.interp(min(5, x + 0.2), range(6), [p[j] for p in P]) for j in range(3)]) - q; d /= np.linalg.norm(d); r = np.interp(x, range(6), [0.36, 0.34, 0.31, 0.29, 0.27, 0.25]); s.cone(q - d * 0.035, q + d * 0.035, r * 1.09, r * 1.09, r=0.03, os=O[int(round(x))], t=(164, 118, 106), k=0.03)
    d = V(0, -0.22, 0.42); d /= np.linalg.norm(d); c = V(0, 1.14, 0.90); n = V(1, 0, 0); m = np.cross(d, n); s.avec("tete", (170, 78, 74), "chair", 0.03, 0); s.cone(c - d * 0.10, c + d * 0.10, 0.27, 0.32, r=0.04); s.cone(c - d * 0.06, c + d * 0.16, 0.13, 0.27, creux=True, k=0.02); s.boule(c - d * 0.06, 0.10, creux=True, k=0.02)
    # Trois cercles de dents, qui ne tournent pas dans le même sens.
    for k, (r, l, z) in enumerate(((0.275, 0.13, 0.10), (0.215, 0.10, 0.04), (0.150, 0.075, -0.02))): [s.cone(c + d * z + (n * np.cos(a) + m * np.sin(a)) * r, c + d * (z + 0.05) + (n * np.cos(a) + m * np.sin(a)) * (r - l), 0.026 - 0.004 * k, 0.003, mat="os", t=OS, k=0.003) for a in np.linspace(0, 2 * np.pi, 15 - 3 * k)[:-1] + 0.2 * k]
    [s.boule(c - d * 0.06 + (n * np.cos(a) + m * np.sin(a)) * 0.30, 0.028, t=(30, 22, 24), mat="verre", k=0.004) for a in np.linspace(0, 5.6, 8)]; [s.tige(c + d * 0.02 + (n * np.cos(a) + m * np.sin(a)) * 0.30, c + d * 0.20 + (n * np.cos(a) + m * np.sin(a)) * 0.42, 0.022, 0.006, k=0.02) for a in np.linspace(0.4, 6.0, 8)]; return s


def fantome(h, C, dech=0.5, bras=1.2, res=0.0145):
    """Pas de jambes : un drap qui s'effiloche, sur une chaîne d'os."""
    s = Gens(h, 0.86, voute=0.45, bras=bras, m=0.8, res=res, tris=9500, tete=1.05); u = s.u; s.bone("voile0", "bassin", 0, 0.62 * u, -0.05).bone("voile1", "voile0", 0, 0.32 * u, -0.10); s.tronc(C, gros=0.95); s.avec("voile0", C, "tissu", 0.03, 0); s.jupe(V(0, 1.06 * u, 0), V(0, 0.55 * u, -0.06), 0.13 * u, 0.25 * u, 0.014, 8, 0.024, 0, 0.85, 0.0, os="bassin"); s.jupe(V(0, 0.58 * u, -0.05), V(0.02, 0.02 * u, -0.16), 0.24 * u, 0.34 * u, 0.014, 8, 0.036, 0, 0.85, dech, os="voile0"); return s


def spectre():
    C = (150, 164, 168); s = fantome(2.05, C, 0.75, 1.35); s.bras_(C, manche=(0.058, 0.125)); s.mains((176, 186, 184), "os", 1.35, griffes=0.05, poing=False); tete_mort(s, (186, 194, 190), (150, 230, 240), 1.0, machoire=0.06); s.capuche(C, pointe=0.16, ouvert=1.05); s.avec("torse", (110, 124, 130), "tissu", 0.02, 3); s.jupe(s.cou + V(0, -0.02, 0), s.taille + V(0, -0.02, -0.02), 0.11, 0.26, 0.014, 7, 0.02, 0, 0.8, 0.45); s.avec("avant", FER, "metal", 0.003, 6); [s.tore(s.po + V(0, -0.02 - 0.05 * i, 0), 0.024, 0.0085, R=rot(90, 90 * (i % 2), 0)) for i in range(8)]; return s


def pleureuse():
    C, N = (184, 180, 172), (58, 54, 60); s = fantome(1.92, C, 0.35, 1.1); s.bras_(C, manche=(0.054, 0.11)); P = (190, 186, 178); s.mains(P, g=1.15, griffes=0.03, poing=False); s.crane(P, nez=0.7, machoire=0.75, joue=0.72, arcade=0.8, feu=0.0, yeux=(12, 10, 12), oreilles=0, bouche=False); c = s.t0; s.boule(c + V(0, -0.075, 0.085), V(0.026, 0.040, 0.035), creux=True, k=0.008, os="tete", g=1); s.avec("tete", (22, 18, 22), "eau", 0.004, 6); s.boule(c + V(0.032, -0.002, 0.086), V(0.019, 0.016, 0.010), deux=True); [s.tige(c + V(0.032 + dx, -0.012, 0.094), c + V(0.036 + dx, -0.10, 0.074), 0.0075, 0.004, deux=True) for dx in (-0.008, 0.010)]
    s.avec("tete", N, "poil", 0.012, 8); [s.courbe([c + V(0.05 * np.sin(a), 0.10, -0.01 - 0.04 * np.cos(a)), c + V(0.105 * np.sin(a), 0.01, 0.0 - 0.07 * np.cos(a)), c + V(0.125 * np.sin(a), -0.24, 0.02 - 0.10 * np.cos(a)), c + V(0.15 * np.sin(a), -0.56 - 0.08 * np.sin(5 * a), 0.02 - 0.11 * np.cos(a))], [0.032, 0.030, 0.022, 0.006], 3, rug=0.006, fq=30, os=["tete", "tete", "torse"]) for a in np.linspace(-2.0, 2.0, 11)]
    s.avec("tete", (206, 204, 196), "tissu", 0.006, 5); s.jupe(c + V(0, 0.12, -0.02), c + V(0, -0.72, -0.10), 0.075, 0.34, 0.013, 9, 0.024, 175, 0.85, 0.3); [s.boule(c + V(0.09 * np.sin(a), 0.095, -0.02 + 0.095 * np.cos(a)), 0.020, t=(140, 50, 54), mat="feuille", g=6) for a in np.linspace(-1.9, 1.9, 9)]; return s


def veilleur():
    s = Forme(0.0165, 11500); s.souple = 0.04; s.large = 1.3; c = V(0, 1.45, 0); s.bone("corps", "racine", 0, 1.45, 0).bone("oeil", "corps", 0, 1.45, 0.0).bone("paupiere", "corps", 0, 1.45, 0.0); s.avec("corps", (142, 96, 88), "chair", 0.05, 0); s.boule(c, 0.42, rug=0.012, fq=9); s.boule(c + V(0, 0, 0.34), V(0.27, 0.23, 0.22), creux=True, k=0.04); s.avec("oeil", (222, 214, 190), "verre", 0.004, 1); s.boule(c + V(0, 0, 0.07), 0.315); s.boule(c + V(0, 0, 0.245), V(0.152, 0.152, 0.150), t=(214, 150, 48), mat="lueur", feu=0.75); s.boule(c + V(0, 0, 0.310), V(0.062, 0.092, 0.095), t=(10, 8, 10), mat="verre"); [s.courbe([c + rot(0, 0, a) @ V(0.31, 0, 0.09), c + rot(0, 0, a) @ V(0.255, 0.03, 0.225), c + rot(0, 0, a) @ V(0.19, 0.0, 0.305)], [0.012, 0.008, 0.003], 3, t=(170, 40, 40), mat="chair") for a in np.linspace(0, 330, 11)]
    s.avec("corps", (120, 74, 70), "chair", 0.03, 0); s.tore(c + V(0, 0, 0.27), 0.265, 0.050, R=rot(90)); r = np.random.default_rng(6)
    for i in range(9): a = 2 * np.pi * i / 9 + 0.2; n = V(np.cos(a), np.sin(a), -0.35); n /= np.linalg.norm(n); p = [c + n * 0.36, c + n * 0.62 + V(0, 0.02, 0.05), c + n * 0.82 + V(0, 0.08 * np.sin(3 * i), 0.16)]; s.bone(f"tige{i}", "corps", *p[0]).bone(f"bout{i}", f"tige{i}", *p[1]); s.courbe(p, [0.052, 0.034, 0.030], 4, os=[f"tige{i}", f"bout{i}"], t=(142, 96, 88), mat="chair"); s.boule(p[2], 0.064, os=f"bout{i}", t=(222, 214, 190), mat="verre", k=0.012); s.boule(p[2] + V(0, 0, 0.040), 0.034, os=f"bout{i}", t=(214, 150, 48), mat="lueur", feu=0.7, k=0.002); s.boule(p[2] + V(0, 0, 0.066), 0.014, os=f"bout{i}", t=(10, 8, 10), mat="verre", k=0.001)
    for i in range(5): x = -0.24 + 0.12 * i; s.bone(f"nerf{i}", "corps", x, 1.12, -0.06).bone(f"fil{i}", f"nerf{i}", x * 1.3, 0.74, -0.10); s.courbe([V(x, 1.12, -0.06), V(x * 1.3, 0.74, -0.10), V(x * 1.1 + 0.05 * np.sin(i * 2), 0.36 + 0.06 * (i % 2), -0.05)], [0.050, 0.030, 0.006], 5, os=[f"nerf{i}", f"fil{i}"], t=(150, 60, 58), mat="chair")
    return s


TOUS = {"loup": loup, "dogues": dogues, "rats": rat, "crapaud": crapaud, "tisseuse": tisseuse, "mimique": mimique, "egout": egout, "bolet": bolet, "chauves": chauve, "grimoires": grimoire, "follet": follet, "charognard": charognard, "ossuaire": ossuaire, "vouivre": vouivre, "ver": ver, "spectre": spectre, "pleureuse": pleureuse, "veilleur": veilleur}
