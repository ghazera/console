"""Ce qu'on vole, et ce qui passe au bord de la voie."""
from train import f, V, rot, Forme, OR, LAITON, BOIS, BOIS2, malle
import numpy as np
C, Si, PI = np.cos, np.sin, np.pi


def g(tris=2600, res=0.015, large=1.0): s = Forme(res, tris); s.large = large; return s


def bourse():
    s = g(3000, 0.011); s.avec(t=(216, 184, 126), mat="tissu", k=0.05); s.boule((0, 0.17, 0), (0.20, 0.17, 0.18), rug=0.012, fq=12); s.cone((0, 0.28, 0), (0.01, 0.39, 0), 0.09, 0.055); s.jupe((0.01, 0.37, 0), (0.02, 0.48, 0), 0.05, 0.10, 0.012, 6, 0.018); s.avec(t=(150, 48, 40), k=0.004, g=1); s.tore((0.01, 0.375, 0), 0.062, 0.018); s.avec(t=(60, 42, 30), mat="tissu", k=0.002, g=2); s.courbe([(0.045, 0.235, 0.165), (0, 0.255, 0.182), (-0.045, 0.215, 0.176), (0.045, 0.150, 0.182), (0, 0.105, 0.182), (-0.05, 0.135, 0.176)], [0.012] * 6, 4); s.tige((0, 0.275, 0.17), (0, 0.075, 0.176), 0.010); return s


def bijou():
    s = g(2200, 0.009); s.avec(t=(226, 40, 74), mat="verre", k=0.001); n = 8
    def d(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; a = np.arctan2(z, x); q = np.round(a / (2 * PI / n)) * (2 * PI / n); r = x * C(q) + z * Si(q); return np.maximum(np.maximum((r * 0.80 - y * 0.60) - 0.030, (r * 0.62 + y * 0.785) - 0.185), y - 0.115) * 0.95
    from glaise import Morceau
    s.l.append(Morceau(d, V(0, 0.24, 0), rot(12, 0, -10), 0.30, os="racine", t=(226, 40, 74), mat="verre", k=0.001)); s.avec(t=(255, 190, 200), g=1); s.bloc((-0.055, 0.352, 0.03), (0.05, 0.006, 0.04), 0.004, R=rot(12, 0, -10)); return s


def mallette():
    s = g(4000, 0.013); s.avec(t=(74, 46, 36), mat="cuir", k=0.006); s.bloc((0, 0.24, 0), (0.36, 0.22, 0.13), 0.05); s.avec(t=LAITON, mat="or", k=0.003, g=1); [s.boule((x * 0.33, 0.24 + y * 0.19, z * 0.10), (0.055, 0.055, 0.05)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; [s.bloc((x, 0.36, 0.135), (0.035, 0.045, 0.014), 0.01) for x in (-0.18, 0.18)]; s.avec(t=(110, 66, 44), mat="cuir", g=2); s.tore((0, 0.46, 0), 0.085, 0.020, R=rot(90)); s.avec(t=OR, mat="or", g=3); s.bloc((0, 0.22, 0.135), (0.085, 0.055, 0.012), 0.01); return s


def cactus():
    s = g(4200, 0.030, 2.5); s.k = 0.06; T = (86, 148, 86)
    def cote(a, b, r, rb=None): s.avec(t=T, mat="feuille", k=0.08); s.tige(a, b, r, rb)
    cote((0, 0, 0), (0, 2.9, 0), 0.30, 0.25); s.courbe([(0, 1.25, 0), (0.62, 1.30, 0.05), (0.74, 1.75, 0.05), (0.72, 2.35, 0.05)], [0.17, 0.18, 0.18, 0.15], 5); s.courbe([(0, 0.95, 0), (-0.52, 0.98, -0.05), (-0.64, 1.35, -0.05), (-0.62, 1.75, -0.05)], [0.15, 0.16, 0.16, 0.13], 5); s.avec(t=(70, 124, 74), k=0.02); [s.tige((0.29 * C(a), 0.1, 0.29 * Si(a)), (0.25 * C(a), 2.8, 0.25 * Si(a)), 0.030) for a in np.arange(9) * 2 * PI / 9]; [s.tige((0.73 + 0.16 * C(a), 1.6, 0.05 + 0.16 * Si(a)), (0.72 + 0.14 * C(a), 2.3, 0.05 + 0.14 * Si(a)), 0.022) for a in np.arange(6) * PI / 3]; s.avec(t=(240, 110, 130), k=0.004); [s.boule(c, 0.075) for c in ((0.05, 3.15, 0.05), (0.72, 2.52, 0.10), (-0.60, 1.90, 0.02))]; return s


def figuier():
    s = g(3600, 0.022, 1.5); r = np.random.default_rng(3); s.avec(t=(104, 158, 92), mat="feuille", k=0.02); P = [((0, 0.32, 0), 0.30, 0), ((-0.30, 0.72, 0.05), 0.25, 24), ((0.26, 0.78, -0.04), 0.27, -18), ((-0.46, 1.12, 0.04), 0.19, 30), ((-0.08, 1.12, 0.06), 0.20, -8), ((0.48, 1.16, 0), 0.20, -26), ((0.62, 0.62, 0.05), 0.19, -58), ((-0.62, 0.55, 0.0), 0.19, 62)]; [s.boule(c, (q * 0.82, q, 0.075), rot(r.uniform(-14, 14), r.uniform(-30, 30), a)) for c, q, a in P]; s.avec(t=(214, 62, 90), k=0.004); [s.boule((x, y, 0.03), 0.052) for x, y in ((-0.56, 1.32), (-0.40, 1.33), (0.56, 1.36), (-0.05, 1.33), (0.78, 0.74))]; return s


def rocher():
    s = g(2400, 0.040, 2.0); s.avec(t=(196, 116, 78), mat="pierre", k=0.10); s.bloc((0, 0.35, 0), (0.85, 0.50, 0.55), 0.16, rot(4, 20, 6), rug=0.09, fq=2.2); s.bloc((0.55, 0.22, 0.25), (0.45, 0.34, 0.38), 0.12, rot(0, -20, -8), rug=0.07, fq=3); s.bloc((-0.15, 0.85, -0.05), (0.48, 0.30, 0.36), 0.12, rot(0, 34, 4), rug=0.07, fq=3, t=(214, 134, 90)); return s


def buisson():
    s = g(3600, 0.017, 1.0); r = np.random.default_rng(8); s.avec(t=(190, 146, 88), mat="feuille", k=0.004)
    for _ in range(34):
        n = r.normal(size=3); n /= np.linalg.norm(n); u = np.cross(n, r.normal(size=3)); u /= np.linalg.norm(u); w = np.cross(n, u); q = 0.34 * r.uniform(0.72, 1.05); a0 = r.uniform(0, 6); s.courbe([V(0, 0.37, 0) + (u * C(a) + w * Si(a)) * q + n * 0.06 for a in a0 + np.linspace(0, 3.4, 5)], [0.014] * 5, 3)
    return s


def crane():
    s = g(3000, 0.013); s.avec(t=(240, 228, 200), mat="os", k=0.04); s.boule((0, 0.24, 0), (0.15, 0.13, 0.14)); s.tige((0, 0.20, 0.08), (0, 0.10, 0.34), 0.105, 0.070); s.courbe([(0.12, 0.30, -0.02), (0.34, 0.34, 0), (0.48, 0.52, 0.02)], [0.055, 0.042, 0.010], 6, deux=True); s.avec(t=(70, 44, 36), k=0.01); s.boule((0.085, 0.23, 0.11), 0.045, creux=True, deux=True); s.boule((0.028, 0.115, 0.40), (0.02, 0.03, 0.04), creux=True, deux=True); return s


def sapin():
    s = g(4200, 0.035, 2.5); s.avec(t=(104, 70, 48), mat="bois"); s.tige((0, 0, 0), (0, 1.2, 0), 0.16, 0.12); [(s.avec(t=(54, 98 - 4 * i, 78), mat="feuille", k=0.03, g=i + 1), s.jupe((0, 1.55 + 0.80 * i + 0.75, 0), (0, 0.75 + 0.80 * i, 0), 0.06, 1.05 - 0.20 * i, 0.05, 9, 0.10), s.cone((0, 0.95 + 0.8 * i, 0), (0, 2.25 + 0.8 * i, 0), 0.85 - 0.19 * i, 0.05)) for i in range(4)]; return s


def poteau():
    s = g(1500, 0.032, 2.0); s.avec(t=(128, 86, 58), mat="bois", k=0.02); s.tige((0, 0, 0), (0, 6.2, 0), 0.11, 0.085); s.bloc((0, 5.75, 0), (0.06, 0.07, 0.85), 0.02); s.bloc((0, 5.30, 0), (0.06, 0.07, 0.62), 0.02); s.avec(t=(210, 226, 224), mat="verre", k=0.004, g=1); [s.cone((0, y, z), (0, y + 0.17, z), 0.065, 0.045) for y, z in ((5.82, 0.75), (5.82, -0.75), (5.37, 0.52), (5.37, -0.52))]; return s


def chateau():
    """Le château d'eau : quatre pieds, une cuve, un bras."""
    s = g(6000, 0.05, 3.0); [s.tige((a * 1.0, 0, b * 1.0), (a * 0.72, 3.2, b * 0.72), 0.10, t=(120, 78, 52), mat="bois") for a in (-1, 1) for b in (-1, 1)]; [s.tige((-0.95 * a, 0.5, 0.95), (0.78 * a, 2.8, 0.78), 0.05, t=(120, 78, 52), mat="bois") for a in (-1, 1)]; s.avec(t=(176, 112, 66), mat="planches", k=0.02, g=1); s.cone((0, 3.2, 0), (0, 5.2, 0), 1.30, 1.24); s.avec(t=(92, 88, 94), mat="metal", g=2, k=0.004); [s.tore((0, y, 0), 1.31 - 0.02 * i, 0.05) for i, y in enumerate((3.5, 4.2, 4.9))]; s.avec(t=(150, 62, 50), mat="planches", g=3); s.cone((0, 5.2, 0), (0, 6.2, 0), 1.45, 0.10); s.avec(t=(92, 88, 94), mat="metal", g=4); s.courbe([(0, 3.5, 1.25), (0, 3.6, 1.9), (0, 3.0, 2.4)], [0.13, 0.12, 0.10], 5); return s


def _maison(t, bord, enseigne, l=1.9, h=2.6, porte=0.0):
    s = g(7000, 0.05, 3.0); s.avec(t=t, mat="planches", k=0.004); s.bloc((0, h * 0.5 + 0.2, -1.5), (l, h * 0.5 + 0.2, 1.4), 0.03); s.bloc((0, h + 1.05, -0.12), (l + 0.06, 1.0, 0.09), 0.03); s.avec(t=bord, mat="bois", g=1); s.bloc((0, h + 2.08, -0.10), (l + 0.18, 0.09, 0.17), 0.03); s.bloc((0, h + 0.05, 0.62), (l + 0.10, 0.06, 0.80), 0.02, R=rot(8), t=tuple(int(x * 0.8) for x in bord)); [s.tige((a * l * 0.94, 0, 1.30), (a * l * 0.94, h - 0.04, 1.30), 0.075) for a in (-1, -0.36, 0.36, 1)]; s.bloc((0, 0.10, 0.6), (l + 0.10, 0.10, 0.85), 0.02, t=(150, 104, 66), mat="planches"); [s.boule((x, h + 2.2, -0.10), 0.13) for x in (-l, l)]
    s.avec(t=enseigne, mat="bois", g=2); s.bloc((0, h + 1.12, 0.0), (l * 0.80, 0.42, 0.05), 0.03); s.avec(t=(60, 40, 40), mat="bois", g=3); s.bloc((porte, 1.15, -0.08), (0.42, 0.95, 0.06), 0.02); s.avec(t=(255, 214, 130), mat="lueur", g=4); [s.bloc((x, 1.45, -0.09), (0.36, 0.42, 0.05), 0.02, feu=0.35) for x in (porte - 1.15, porte + 1.15)]; s.avec(t=bord, mat="bois", g=5); [(s.bloc((x, 1.45, -0.05), (0.03, 0.44, 0.05), 0.01), s.bloc((x, 1.45, -0.05), (0.38, 0.03, 0.05), 0.01), s.bloc((x, 0.98, 0.0), (0.46, 0.05, 0.09), 0.02)) for x in (porte - 1.15, porte + 1.15)]; return s


def saloon(): return _maison((198, 92, 62), (244, 226, 188), (62, 104, 112), 2.3, 2.9)
def banque(): return _maison((222, 190, 132), (120, 66, 44), (150, 40, 44), 1.9, 2.6, 0.2)
def epicerie(): return _maison((112, 146, 128), (240, 224, 190), (206, 150, 60), 2.0, 2.4, -0.2)


TOUS = {h.__name__: h for h in (bourse, bijou, mallette, cactus, figuier, rocher, buisson, crane, sapin, poteau, chateau, saloon, banque, epicerie)}
