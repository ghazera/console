"""Ce qu'il y a dans chaque pièce. Centré sur ses cases, le devant vers +z."""
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(ICI, "..", "oubliettes")]
from glaise import Forme, V, rot
import numpy as np
C, Si, PI = np.cos, np.sin, np.pi
ACIER, ACIER2, FER, BOIS, BOIS2, BLANC, CREME, BETON, OR, VERT, ROUGE, BLEU, ORANGE, NOIR = (138, 146, 152), (96, 104, 112), (62, 66, 74), (150, 100, 62), (104, 68, 44), (232, 230, 220), (214, 202, 176), (150, 148, 142), (222, 172, 70), (92, 116, 84), (178, 60, 50), (78, 108, 146), (218, 112, 48), (36, 36, 42)


def g(tris=1600, res=0.022, large=1.6): s = Forme(res, tris); s.large = large; s.k = 0.01; return s
def bl(s, x, y, z, a, b, c, t, mat="metal", r=0.02, k=0.006, gr=None, R=None): s.avec(t=t, mat=mat, k=k, g=gr); s.bloc((x, y, z), (a, b, c), r, R) if R is not None else s.bloc((x, y, z), (a, b, c), r); return s
def pieds(s, a, c, h, t=FER, r=0.022, gr=1): s.avec(t=t, mat="metal", k=0.004, g=gr); [s.tige((x * a, 0.02, z * c), (x * a, h, z * c), r) for x in (-1, 1) for z in (-1, 1)]; return s


def bureau():
    s = g(2400); bl(s, 0, 0.74, 0, 0.90, 0.035, 0.42, BOIS, "bois"); [bl(s, x * 0.62, 0.38, 0, 0.22, 0.34, 0.36, BOIS2, "bois", gr=1) for x in (-1, 1)]; s.avec(t=OR, mat="or", k=0.002, g=2); [s.boule((x * 0.62, y, 0.375), 0.022) for x in (-1, 1) for y in (0.55, 0.30)]
    s.avec(t=(70, 120, 92), mat="verre", k=0.004, g=3); s.tige((0.50, 0.98, 0), (0.70, 0.98, 0), 0.06); s.avec(t=OR, mat="or", g=3); s.tige((0.60, 0.77, 0), (0.60, 0.95, 0), 0.014); s.cone((0.60, 0.77, 0), (0.60, 0.80, 0), 0.07, 0.05); bl(s, -0.05, 0.79, 0.05, 0.16, 0.014, 0.12, BLANC, "papier", 0.005, gr=4, R=rot(0, 12)); bl(s, -0.50, 0.80, -0.05, 0.11, 0.035, 0.15, ROUGE, "cuir", 0.01, gr=4, R=rot(0, -10)); s.avec(t=NOIR, mat="cuir", g=5); s.bloc((-0.62, 0.81, 0.22), (0.10, 0.03, 0.08), 0.02); s.tige((-0.72, 0.87, 0.22), (-0.52, 0.87, 0.22), 0.025); return s
def classeur():
    s = g(900); bl(s, 0, 0.62, -0.05, 0.38, 0.62, 0.36, ACIER); [bl(s, 0, y, 0.315, 0.335, 0.125, 0.014, (156, 164, 168), gr=1) for y in (0.20, 0.50, 0.80, 1.08)]; s.avec(t=FER, k=0.002, g=2); [s.bloc((0, y, 0.34), (0.08, 0.016, 0.014), 0.006) for y in (0.20, 0.50, 0.80, 1.08)]; return s
def plante():
    s = g(1600, 0.016); s.avec(t=(184, 104, 70), mat="terre", k=0.004); s.cone((0, 0, 0), (0, 0.34, 0), 0.16, 0.22); s.avec(t=(74, 126, 74), mat="feuille", k=0.02, g=1)
    for i in range(9): a = i * 2.4; r = 0.16 + 0.10 * (i % 3); h = 1.25 - 0.10 * (i % 4); s.courbe([(0.03 * C(a), 0.30, 0.03 * Si(a)), (r * 0.7 * C(a), h * 0.8, r * 0.7 * Si(a)), (r * 2.0 * C(a), h * 0.82, r * 2.0 * Si(a))], [0.035, 0.050, 0.008], 4)
    return s
def coffre():
    s = g(1100, 0.018); bl(s, 0, 0.42, 0, 0.36, 0.40, 0.34, (72, 84, 78), r=0.03); bl(s, 0, 0.44, 0.335, 0.29, 0.31, 0.02, (92, 106, 98), gr=1); s.avec(t=OR, mat="or", k=0.002, g=2); s.tore((0.02, 0.48, 0.38), 0.085, 0.014, R=rot(90)); s.boule((0.02, 0.48, 0.38), 0.035); [s.tige((0.02, 0.48, 0.38), (0.02 + 0.085 * C(a), 0.48 + 0.085 * Si(a), 0.38), 0.010) for a in (0.5, 2.6, 4.7)]; return s
def fauteuil():
    s = g(1300); s.avec(t=(122, 62, 48), mat="cuir", k=0.05); s.bloc((0, 0.34, 0.02), (0.30, 0.12, 0.30), 0.06); s.bloc((0, 0.72, -0.26), (0.32, 0.38, 0.09), 0.07, rot(-8)); s.bloc((-0.34, 0.50, 0.0), (0.07, 0.16, 0.28), 0.06); s.bloc((0.34, 0.50, 0.0), (0.07, 0.16, 0.28), 0.06); return pieds(s, 0.28, 0.24, 0.22, BOIS2)
def guichet():
    s = g(1700); bl(s, 0, 0.72, 0, 0.98, 0.035, 0.34, ACIER); bl(s, 0, 0.35, -0.02, 0.94, 0.35, 0.05, BETON, "pierre", gr=1); [bl(s, x, 1.18, 0, 0.035, 0.46, 0.30, ACIER2, gr=2) for x in (-0.96, 0.96)]; bl(s, 0, 1.62, 0, 0.98, 0.035, 0.05, ACIER2, gr=2); s.avec(t=(170, 206, 214), mat="verre", k=0.002, g=3); s.bloc((0, 1.18, 0), (0.93, 0.42, 0.012), 0.004); s.avec(t=NOIR, mat="cuir", k=0.006, g=4); s.tige((0.74, 0.96, 0.10), (0.74, 1.16, 0.10), 0.030); s.boule((0.74, 0.95, 0.13), 0.045); s.boule((0.74, 1.17, 0.13), 0.045); s.courbe([(0.74, 0.94, 0.10), (0.80, 0.80, 0.14), (0.66, 0.76, 0.16)], 0.010, 4); return s
def chaise():
    s = g(700, 0.018); bl(s, 0, 0.44, 0, 0.20, 0.022, 0.20, BLEU, "cuir", 0.02); bl(s, 0, 0.74, -0.20, 0.19, 0.11, 0.018, BLEU, "cuir", 0.02, gr=2, R=rot(-8)); pieds(s, 0.17, 0.17, 0.43, FER, 0.018); s.avec(t=FER, g=1); [s.tige((x, 0.43, -0.17), (x, 0.82, -0.21), 0.016) for x in (-0.17, 0.17)]; return s
def lit_soin():
    s = g(1700); s.avec(t=BLANC, mat="tissu", k=0.02); s.bloc((0, 0.60, 0.05), (0.34, 0.085, 0.84), 0.05); s.avec(t=(126, 178, 184), k=0.01, g=2); s.bloc((0, 0.66, 0.36), (0.36, 0.055, 0.52), 0.04); s.avec(t=BLANC, k=0.03, g=3); s.boule((0, 0.74, -0.56), (0.24, 0.085, 0.16)); pieds(s, 0.32, 0.80, 0.55, ACIER, 0.024); s.avec(t=ACIER, mat="metal", g=1); [s.courbe([(-0.33, 0.50, z), (-0.33, h, z), (0.33, h, z), (0.33, 0.50, z)], 0.022, 4) for z, h in ((-0.86, 1.05), (0.88, 0.86))]; s.tige((0.44, 0.02, -0.70), (0.44, 1.55, -0.70), 0.015); s.avec(t=(200, 226, 220), mat="verre", g=4); s.bloc((0.44, 1.40, -0.64), (0.06, 0.10, 0.03), 0.02); return s
def pharmacie():
    s = g(1700); bl(s, 0, 0.90, -0.14, 0.42, 0.90, 0.24, BLANC); s.avec(t=(70, 84, 92), mat="metal", k=0.002, creux=True) if False else None; [bl(s, 0, y, 0.09, 0.38, 0.018, 0.03, ACIER2, gr=1) for y in (0.55, 0.90, 1.25)]; T = [(200, 92, 80), (90, 150, 170), (226, 190, 90), (120, 170, 120)]
    for i, y in enumerate((0.58, 0.93, 1.28)):
        for k in range(5): s.avec(t=T[(i + k) % 4], mat="verre", k=0.002, g=2); s.tige((-0.28 + k * 0.14, y, 0.10), (-0.28 + k * 0.14, y + 0.10 + 0.03 * (k % 2), 0.10), 0.040)
    s.avec(t=ROUGE, mat="tissu", k=0.001, g=3); s.bloc((0, 1.64, 0.105), (0.10, 0.032, 0.012), 0.004); s.bloc((0, 1.64, 0.105), (0.032, 0.10, 0.012), 0.004); return s
def paravent():
    s = g(900); [(s.avec(t=(154, 196, 196), mat="tissu", k=0.01, g=i), s.bloc((x, 0.90, z), (0.30, 0.62, 0.014), 0.01, rot(0, a))) for i, (x, z, a) in enumerate(((-0.28, 0.02, 22), (0.28, 0.02, -22)))]; s.avec(t=ACIER, mat="metal", g=5); [s.tige((x, 0.0, z), (x, 1.56, z), 0.02) for x, z in ((-0.56, 0.12), (0, -0.09), (0.56, 0.12))]; return s
def chariot():
    s = g(1300, 0.018); [bl(s, 0, y, 0, 0.30, 0.018, 0.22, ACIER) for y in (0.30, 0.78)]; pieds(s, 0.28, 0.20, 0.86, ACIER2, 0.016); s.avec(t=NOIR, g=2); [s.boule((x * 0.28, 0.04, z * 0.20), 0.04) for x in (-1, 1) for z in (-1, 1)]; s.avec(t=BLANC, mat="tissu", g=3, k=0.006); s.bloc((-0.12, 0.84, 0), (0.10, 0.05, 0.13), 0.02); s.avec(t=(90, 150, 170), mat="verre", g=4); s.tige((0.12, 0.80, 0.05), (0.12, 0.96, 0.05), 0.045); s.avec(t=(200, 92, 80), g=4); s.tige((0.20, 0.80, -0.06), (0.20, 0.92, -0.06), 0.04); return s
def rayonnage(h=1.85, livres=True):
    s = g(4200, 0.020); s.avec(t=BOIS, mat="bois", k=0.006); [s.bloc((x, h / 2, 0), (0.025, h / 2, 0.22), 0.008) for x in (-0.95, 0, 0.95)]; s.bloc((0, h / 2, -0.20), (0.95, h / 2, 0.012), 0.004); [s.bloc((0, y, 0), (0.95, 0.022, 0.22), 0.006) for y in (0.06, 0.50, 0.94, 1.38, h)]
    T = [(168, 60, 50), (64, 96, 132), (84, 116, 84), (204, 168, 96), (120, 74, 110), (216, 204, 178), (62, 62, 74)]; r = np.random.default_rng(4)
    for i, y in enumerate((0.08, 0.52, 0.96, 1.40)):
        x = -0.90
        while x < 0.88:
            e = 0.030 + 0.022 * r.random(); H = 0.13 + 0.045 * r.random()
            if r.random() < 0.10 or abs(x + e) < 0.06: x += 0.07; continue
            s.avec(t=T[int(r.integers(7))], mat="cuir", k=0.002, g=2 + (i % 2)); s.bloc((x + e, y + H, 0.03), (e * 0.9, H, 0.135), 0.006, rot(0, 0, 9 if r.random() < 0.12 else 0)); x += e * 2.05
    return s
def table():
    s = g(1100); bl(s, 0, 0.73, 0, 0.88, 0.03, 0.42, BOIS, "bois", 0.02); pieds(s, 0.78, 0.34, 0.72, BOIS2, 0.035); bl(s, 0.30, 0.785, 0.05, 0.13, 0.022, 0.17, (168, 60, 50), "cuir", 0.006, gr=3, R=rot(0, 20)); bl(s, -0.25, 0.77, -0.05, 0.20, 0.010, 0.14, BLANC, "papier", 0.004, gr=4, R=rot(0, -12)); return s
def globe():
    s = g(1100, 0.014); s.avec(t=(84, 136, 168), mat="verre", k=0.004); s.boule((0, 0.95, 0), 0.22); s.avec(t=(132, 158, 92), mat="terre", k=0.02, g=0); [s.boule((0.17 * C(a) * C(b), 0.95 + 0.17 * Si(b), 0.17 * Si(a) * C(b)), 0.085) for a, b in ((0.5, 0.3), (1.9, -0.2), (3.4, 0.5), (4.9, -0.1), (2.6, 0.9))]; s.avec(t=OR, mat="or", k=0.003, g=2); s.tore((0, 0.95, 0), 0.255, 0.012, R=rot(0, 0, 66)); s.avec(t=BOIS2, mat="bois", g=3); s.tige((0, 0.05, 0), (0, 0.70, 0), 0.03); s.cone((0, 0, 0), (0, 0.06, 0), 0.20, 0.12); return s
def autel():
    s = g(2200); s.avec(t=(196, 190, 178), mat="pierre", k=0.01); s.bloc((0, 0.45, 0), (0.80, 0.42, 0.30), 0.03); s.bloc((0, 0.90, 0), (0.92, 0.05, 0.38), 0.02); s.avec(t=BLANC, mat="tissu", g=1, k=0.01); s.bloc((0, 0.94, 0.02), (0.40, 0.016, 0.39), 0.01); s.bloc((0, 0.72, 0.40), (0.40, 0.22, 0.012), 0.008); s.avec(t=OR, mat="or", g=2, k=0.004); s.tige((0, 0.60, 0.42), (0, 0.84, 0.42), 0.014); s.tige((-0.08, 0.76, 0.42), (0.08, 0.76, 0.42), 0.014)
    for x in (-0.70, 0.70): s.avec(t=OR, mat="or", g=3); s.cone((x, 0.95, 0), (x, 1.06, 0), 0.07, 0.03); s.avec(t=(244, 236, 214), mat="os", g=4); s.tige((x, 1.06, 0), (x, 1.30, 0), 0.030); s.avec(t=(255, 190, 90), mat="lueur", g=5, k=0.004); s._p; s.boule((x, 1.37, 0), (0.018, 0.045, 0.018), feu=1.0)
    return s
def banc():
    s = g(900); bl(s, 0, 0.42, 0.04, 0.95, 0.028, 0.18, BOIS, "bois"); bl(s, 0, 0.78, -0.18, 0.95, 0.16, 0.022, BOIS, "bois", gr=1, R=rot(-8)); [bl(s, x, 0.40, -0.04, 0.03, 0.40, 0.20, BOIS2, "bois", gr=2) for x in (-0.90, 0.90)]; return s
def orgue():
    s = g(2600); bl(s, 0, 0.60, -0.10, 0.90, 0.60, 0.30, BOIS2, "bois"); bl(s, 0, 0.78, 0.28, 0.70, 0.03, 0.12, BOIS, "bois", gr=1); bl(s, 0, 0.82, 0.30, 0.64, 0.014, 0.09, BLANC, "os", 0.004, gr=2); s.avec(t=NOIR, mat="os", k=0.001, g=3); [s.bloc((-0.58 + i * 0.097, 0.838, 0.265), (0.018, 0.010, 0.045), 0.003) for i in range(13)]; s.avec(t=(204, 184, 128), mat="or", k=0.003, g=4); [s.tige((-0.77 + i * 0.14, 1.18, -0.05), (-0.77 + i * 0.14, 1.75 + 0.45 * (1 - abs(i - 5.5) / 5.5), -0.05), 0.055) for i in range(12)]; return s
def cierges():
    s = g(1500, 0.014); s.avec(t=FER, mat="metal", k=0.006); s.tige((0, 0, 0), (0, 0.95, 0), 0.02); s.cone((0, 0, 0), (0, 0.04, 0), 0.20, 0.14); [s.tore((0, 0.95 - 0.14 * i, 0), 0.14 + 0.11 * i, 0.012) for i in range(2)]; r = np.random.default_rng(2)
    for i in range(12): R = 0.14 if i < 4 else 0.25; y = 0.95 if i < 4 else 0.81; a = i * (PI / 2 if i < 4 else PI / 4); h = 0.08 + 0.10 * r.random(); p = V(R * C(a), y, R * Si(a)); s.avec(t=(244, 232, 206), mat="os", k=0.003, g=1); s.tige(p, p + V(0, h, 0), 0.022); s.avec(t=(255, 186, 84), mat="lueur", g=2, k=0.002); s.boule(p + V(0, h + 0.035, 0), (0.014, 0.034, 0.014), feu=1.0)
    return s
def lits():
    s = g(2400); pieds(s, 0.40, 0.88, 1.60, FER, 0.030, 0)
    for i, (y, t) in enumerate(((0.42, (96, 106, 92)), (1.28, (118, 96, 84)))): bl(s, 0, y, 0, 0.42, 0.030, 0.90, FER, gr=0); s.avec(t=CREME, mat="tissu", k=0.02, g=1 + i); s.bloc((0, y + 0.10, 0), (0.37, 0.065, 0.86), 0.04); s.avec(t=t, k=0.01, g=3 + i); s.bloc((0, y + 0.135, 0.24), (0.395, 0.055, 0.60), 0.04, rot(0, 0, 1)); s.avec(t=BLANC, k=0.03, g=5 + i); s.boule((0.02, y + 0.20, -0.66), (0.25, 0.075, 0.15))
    s.avec(t=FER, mat="metal", g=0); [s.tige((0.42, y, 0.60), (0.42, y, 0.86), 0.016) for y in (0.70, 0.96, 1.20)]; return s
def lavabo():
    s = g(1100, 0.016); s.avec(t=ACIER, mat="metal", k=0.01); s.bloc((0, 0.74, -0.28), (0.22, 0.09, 0.18), 0.04); s.boule((0, 0.84, -0.26), (0.17, 0.10, 0.13), creux=True, k=0.01); s.tige((0, 0.05, -0.34), (0, 0.66, -0.34), 0.035); s.courbe([(0, 0.84, -0.42), (0, 0.98, -0.42), (0, 0.98, -0.32)], 0.014, 4); return s
def radio():
    s = g(1100, 0.014); bl(s, 0, 0.35, 0, 0.34, 0.35, 0.28, BOIS2, "bois"); bl(s, 0, 0.86, 0, 0.28, 0.16, 0.13, (176, 92, 56), "bois", 0.05, gr=1); s.avec(t=CREME, mat="tissu", g=2, k=0.002); s.boule((-0.11, 0.86, 0.13), (0.11, 0.11, 0.02)); s.avec(t=OR, mat="or", g=3); s.boule((0.14, 0.92, 0.13), (0.035, 0.035, 0.02)); s.boule((0.14, 0.80, 0.13), (0.035, 0.035, 0.02)); s.tige((0.22, 1.0, 0), (0.34, 1.40, 0), 0.008); return s
def babyfoot():
    s = g(2200, 0.018); bl(s, 0, 0.78, 0, 0.80, 0.14, 0.40, BOIS2, "bois", 0.03); s.avec(t=(78, 134, 84), mat="tissu", g=1, k=0.004); s.bloc((0, 0.90, 0), (0.72, 0.03, 0.33), 0.01); pieds(s, 0.68, 0.30, 0.66, BOIS2, 0.045, 2)
    for i, x in enumerate((-0.52, -0.18, 0.18, 0.52)): s.avec(t=ACIER, mat="metal", g=3, k=0.002); s.tige((x, 0.99, -0.55), (x, 0.99, 0.55), 0.012); s.avec(t=ROUGE if i % 2 else BLEU, mat="bois", g=4); [s.bloc((x, 0.965, z), (0.022, 0.055, 0.030), 0.01) for z in (-0.2, 0, 0.2)]; s.avec(t=NOIR, g=5); s.tige((x, 0.99, 0.55), (x, 0.99, 0.64), 0.024)
    return s
def poubelle():
    s = g(800, 0.018); s.avec(t=(94, 110, 100), mat="metal", k=0.006); s.cone((0, 0.02, 0), (0, 0.66, 0), 0.19, 0.24); s.cone((0, 0.66, 0), (0, 0.74, 0), 0.26, 0.10, R=None) if False else s.cone((0, 0.66, 0), (0, 0.73, 0), 0.265, 0.18); s.tore((0, 0.42, 0), 0.225, 0.014); s.tige((-0.06, 0.78, 0), (0.06, 0.78, 0), 0.018); return s
def panier():
    s = g(1700, 0.022); s.avec(t=ACIER2, mat="metal", k=0.02); s.tige((0, 0, -0.30), (0, 2.6, -0.30), 0.055); s.tige((0, 2.45, -0.30), (0, 2.75, 0.06), 0.035); bl(s, 0, 2.85, 0.08, 0.52, 0.34, 0.025, BLANC, "bois", 0.02, gr=1); s.avec(t=ROUGE, mat="metal", g=2, k=0.002); [s.bloc((x, 2.80, 0.108), (0.012, 0.13, 0.008), 0.003) for x in (-0.16, 0.16)]; s.bloc((0, 2.93, 0.108), (0.17, 0.012, 0.008), 0.003); s.tore((0, 2.62, 0.34), 0.20, 0.018); s.avec(t=BLANC, mat="tissu", g=3); [s.tige((0.20 * C(a), 2.61, 0.34 + 0.20 * Si(a)), (0.12 * C(a + 0.3), 2.28, 0.34 + 0.12 * Si(a + 0.3)), 0.012) for a in np.arange(9) * PI * 2 / 9]; return s
def gradin():
    s = g(1100, 0.03); [bl(s, 0, 0.20 + i * 0.22, 0.28 - i * 0.28, 1.92, 0.030, 0.14, BOIS, "bois", 0.01, gr=i) for i in range(3)]; s.avec(t=FER, mat="metal", k=0.01, g=5); [(s.tige((x, 0, 0.36), (x, 0.60, -0.36), 0.03), s.tige((x, 0, -0.34), (x, 0.60, -0.34), 0.03)) for x in (-1.75, -0.6, 0.6, 1.75)]; return s
def table_pierre():
    s = g(1100); s.avec(t=BETON, mat="pierre", k=0.02); s.bloc((0, 0.70, 0), (0.70, 0.055, 0.34), 0.03); s.cone((-0.40, 0, 0), (-0.40, 0.66, 0), 0.14, 0.10); s.cone((0.40, 0, 0), (0.40, 0.66, 0), 0.14, 0.10); [s.bloc((0, 0.38, z), (0.66, 0.04, 0.085), 0.02, g=1) for z in (-0.42, 0.42)]; [s.cone((x, 0, z), (x, 0.36, z), 0.08, 0.07, g=1) for x in (-0.45, 0.45) for z in (-0.42, 0.42)]; s.avec(t=(60, 60, 66), mat="pierre", g=2, k=0.001); [s.bloc((-0.14 + 0.08 * i, 0.757, -0.14 + 0.08 * k), (0.036, 0.004, 0.036), 0.002) for i in range(5) for k in range(5) if (i + k) % 2]; return s
def buisson():
    s = g(1400, 0.028); s.avec(t=(88, 116, 70), mat="feuille", k=0.06); r = np.random.default_rng(7); [s.boule((0.26 * C(a) * r.random(), 0.22 + 0.24 * r.random(), 0.26 * Si(a) * r.random()), 0.18 + 0.08 * r.random(), rug=0.03, fq=12) for a in np.arange(8) * 0.8]; return s
def haut_parleur():
    s = g(1000, 0.02); s.avec(t=BOIS2, mat="bois", k=0.01); s.tige((0, 0, 0), (0, 3.0, 0), 0.055, 0.045); s.avec(t=ACIER, mat="metal", g=1, k=0.01); [s.cone(V(x * 0.06, 2.85, 0.02), V(x * 0.38, 2.90, 0.10), 0.05, 0.19) for x in (-1, 1)]; [s.cone(V(x * 0.26, 2.88, 0.07), V(x * 0.42, 2.905, 0.11), 0.10, 0.18, creux=True, k=0.004) for x in (-1, 1)]; return s
def table_longue():
    s = g(1900, 0.024); bl(s, 0, 0.72, 0, 1.42, 0.030, 0.30, ACIER); [bl(s, 0, 0.42, z, 1.36, 0.025, 0.10, BLEU, "cuir", gr=1) for z in (-0.46, 0.46)]; s.avec(t=FER, mat="metal", k=0.01, g=2); [(s.tige((x, 0.02, -0.46), (x, 0.40, -0.46), 0.022), s.tige((x, 0.02, 0.46), (x, 0.40, 0.46), 0.022), s.tige((x, 0.25, -0.46), (x, 0.25, 0.46), 0.022), s.tige((x, 0.25, 0), (x, 0.70, 0), 0.03)) for x in (-1.0, 1.0)]
    for x, z in ((-0.95, 0.10), (-0.2, -0.10), (0.6, 0.10)): bl(s, x, 0.765, z, 0.15, 0.012, 0.11, (196, 150, 88), "bois", 0.01, gr=3); s.avec(t=BLANC, mat="verre", g=4, k=0.002); s.cone((x - 0.04, 0.775, z), (x - 0.04, 0.82, z), 0.045, 0.070); s.avec(t=(190, 120, 60), mat="terre", g=5); s.boule((x - 0.04, 0.815, z), (0.058, 0.012, 0.058))
    return s
def comptoir():
    s = g(1900, 0.024); bl(s, 0, 0.45, 0, 1.46, 0.45, 0.34, ACIER); bl(s, 0, 0.93, -0.02, 1.48, 0.030, 0.40, (176, 184, 188), gr=1); [bl(s, x, 0.975, 0, 0.30, 0.03, 0.24, c, "terre", 0.03, gr=2) for x, c in ((-0.95, (196, 140, 62)), (-0.25, (152, 168, 84)), (0.45, (186, 92, 62)))]; bl(s, 0, 0.60, -0.43, 1.44, 0.025, 0.09, ACIER2, gr=3); return s
def marmite():
    s = g(1300, 0.018); bl(s, 0, 0.36, 0, 0.42, 0.36, 0.36, FER, r=0.03); s.avec(t=ACIER, mat="metal", k=0.006, g=1); s.cone((0, 0.74, 0), (0, 1.14, 0), 0.28, 0.29, r=0.02); s.tore((0, 1.14, 0), 0.285, 0.020); s.tige((-0.36, 1.02, 0), (-0.28, 1.02, 0), 0.025); s.tige((0.28, 1.02, 0), (0.36, 1.02, 0), 0.025); s.avec(t=(178, 112, 54), mat="terre", g=2); s.boule((0, 1.12, 0), (0.26, 0.03, 0.26)); s.avec(t=OR, mat="or", g=3); s.tige((0.10, 1.12, 0.05), (0.26, 1.50, 0.14), 0.014); return s
def lave_linge():
    s = g(1100, 0.018); bl(s, 0, 0.50, 0, 0.44, 0.49, 0.40, BLANC, r=0.03); s.avec(t=ACIER, mat="metal", k=0.004, g=1); s.tore((0, 0.46, 0.41), 0.235, 0.032, R=rot(90)); s.avec(t=(92, 132, 150), mat="verre", g=2); s.boule((0, 0.46, 0.39), (0.215, 0.215, 0.045)); bl(s, 0, 0.88, 0.40, 0.40, 0.065, 0.014, (176, 186, 190), gr=3); s.avec(t=ROUGE, mat="lueur", g=4, k=0.001); s.boule((0.28, 0.88, 0.42), 0.022, feu=0.7); s.avec(t=FER, mat="metal", g=4); s.boule((-0.24, 0.88, 0.42), 0.042); return s
def panier_linge():
    s = g(1400, 0.018); s.avec(t=(176, 132, 84), mat="bois", k=0.01); s.cone((0, 0.10, 0), (0, 0.56, 0), 0.30, 0.37, r=0.03); [s.tore((0, y, 0), 0.31 + 0.13 * (y - 0.1), 0.014) for y in (0.18, 0.30, 0.42)]; s.tore((0, 0.57, 0), 0.37, 0.028); T = [BLANC, ORANGE, (126, 178, 184)]; [(s.avec(t=T[i % 3], mat="tissu", k=0.04, g=1 + i % 3), s.boule((0.16 * C(i * 2.1), 0.60 + 0.05 * (i % 2), 0.16 * Si(i * 2.1)), (0.18, 0.11, 0.16), rug=0.02, fq=14)) for i in range(5)]; return s
def etendoir():
    s = g(1700, 0.022); s.avec(t=ACIER, mat="metal", k=0.01); [(s.tige((-0.9, 0, z), (-0.9, 1.5, z * 0.3), 0.02), s.tige((0.9, 0, z), (0.9, 1.5, z * 0.3), 0.02)) for z in (-0.3, 0.3)]; s.tige((-0.95, 1.5, 0), (0.95, 1.5, 0), 0.014)
    for x, t, w, h in ((-0.55, BLANC, 0.28, 0.48), (0.10, ORANGE, 0.20, 0.36), (0.60, (150, 176, 190), 0.20, 0.44)): s.avec(t=t, mat="tissu", k=0.01, g=1); s.bloc((x, 1.48 - h, 0), (w, h, 0.022), 0.012, rug=0.012, fq=9)
    return s
def chaudiere():
    s = g(3200, 0.026); s.avec(t=(122, 70, 52), mat="metal", k=0.02); s.tige((0, 0.55, 0), (0, 1.55, 0), 0.60); s.avec(t=(92, 52, 42), g=1, k=0.004); [s.tore((0, y, 0), 0.60, 0.030) for y in (0.62, 1.05, 1.48)]; bl(s, 0, 0.66, 0.58, 0.22, 0.20, 0.05, FER, gr=2); s.avec(t=(255, 150, 60), mat="lueur", g=3, k=0.001); [s.bloc((x, 0.66, 0.635), (0.020, 0.12, 0.008), 0.004, feu=1.0) for x in (-0.12, -0.04, 0.04, 0.12)]; s.avec(t=ACIER2, mat="metal", g=4, k=0.02); s.tige((0, 2.0, 0), (0, 2.9, 0), 0.13); s.courbe([(0.45, 1.5, 0), (0.85, 1.6, 0), (0.85, 0.6, 0), (0.85, 0.05, 0)], 0.07, 4); s.courbe([(-0.45, 1.3, 0.1), (-0.82, 1.3, 0.1), (-0.82, 2.6, 0.1)], 0.06, 4); s.avec(t=BLANC, mat="verre", g=5); s.boule((0, 1.28, 0.60), (0.10, 0.10, 0.02)); s.avec(t=ROUGE, mat="metal", g=6, k=0.002); s.tige((0, 1.28, 0.625), (0.05, 1.34, 0.625), 0.010); s.tore((-0.82, 1.9, 0.18), 0.10, 0.020, R=rot(90)); return s
def tableau():
    s = g(1300, 0.018); bl(s, 0, 1.05, -0.34, 0.36, 0.55, 0.10, (112, 124, 118), r=0.02); [bl(s, -0.20 + 0.10 * (i % 5), 1.30 - 0.26 * (i // 5), -0.23, 0.030, 0.075, 0.014, NOIR, "cuir", 0.006, gr=1) for i in range(10)]; s.avec(t=(250, 200, 60), mat="lueur", g=2, k=0.001); [s.boule((0.27, 1.38 - 0.16 * i, -0.23), 0.022, t=((110, 220, 120) if i % 2 else (250, 120, 60)), feu=0.9) for i in range(4)]; s.avec(t=(236, 196, 60), mat="metal", g=3); s.bloc((0, 0.72, -0.235), (0.11, 0.09, 0.008), 0.004); s.avec(t=FER, mat="metal", g=4, k=0.01); [s.tige((x, 1.6, -0.36), (x, 2.5, -0.40), 0.03) for x in (-0.18, 0, 0.18)]; return s
def tuyaux():
    s = g(2000, 0.022); s.avec(t=(150, 104, 74), mat="metal", k=0.02); [s.courbe([(-0.34 + 0.16 * i, 0, -0.9), (-0.34 + 0.16 * i, 0.6 + 0.35 * i, -0.9), (-0.34 + 0.16 * i, 0.6 + 0.35 * i, 0.9), (-0.34 + 0.16 * i, 2.2, 0.9)], 0.055, 4, t=((150, 104, 74), (104, 128, 120), (128, 132, 138))[i]) for i in range(3)]; s.avec(t=ROUGE, mat="metal", g=2, k=0.003); s.tore((-0.16, 1.12, 0.0), 0.15, 0.024); [s.tige((-0.16 - 0.15 * C(a), 1.12, -0.15 * Si(a)), (-0.16 + 0.15 * C(a), 1.12, 0.15 * Si(a)), 0.014) for a in (0, PI / 2)]; s.tige((-0.16, 0.95, 0), (-0.16, 1.14, 0), 0.02); return s
def caisse():
    s = g(1100, 0.02); bl(s, 0, 0.36, 0, 0.38, 0.34, 0.38, BOIS, "bois", 0.01); s.avec(t=BOIS2, mat="bois", k=0.003, g=1); [s.bloc((x * 0.36, 0.36, z * 0.39), (0.05, 0.35, 0.02), 0.006) for x in (-1, 1) for z in (-1, 1)]; [s.bloc((0, y, z * 0.39), (0.40, 0.05, 0.02), 0.006) for y in (0.07, 0.65) for z in (-1, 1)]; [s.bloc((x * 0.39, y, 0), (0.02, 0.05, 0.40), 0.006) for y in (0.07, 0.65) for x in (-1, 1)]; s.bloc((0, 0.70, 0), (0.05, 0.02, 0.40), 0.006); return s
def muscu():
    s = g(1900, 0.02); bl(s, 0, 0.46, 0.15, 0.17, 0.055, 0.62, (150, 44, 44), "cuir", 0.04); pieds(s, 0.13, 0.62, 0.42, FER, 0.03); s.avec(t=FER, mat="metal", k=0.01, g=2); [s.tige((x, 0, -0.60), (x, 1.10, -0.60), 0.035) for x in (-0.36, 0.36)]; s.avec(t=ACIER, mat="metal", g=3, k=0.003); s.tige((-0.85, 1.12, -0.56), (0.85, 1.12, -0.56), 0.018); s.avec(t=NOIR, mat="metal", g=4); [(s.tige((x * 0.56, 1.12, -0.56), (x * 0.66, 1.12, -0.56), 0.21), s.tige((x * 0.69, 1.12, -0.56), (x * 0.76, 1.12, -0.56), 0.15)) for x in (-1, 1)]; return s
def halteres():
    s = g(1900, 0.02); s.avec(t=FER, mat="metal", k=0.01); [s.tige((x, 0, z), (x, 0.9, z * 0.4), 0.03) for x in (-0.85, 0.85) for z in (-0.25, 0.25)]; [s.tige((-0.85, y, 0.05), (0.85, y, 0.05), 0.03) for y in (0.42, 0.80)]
    for y in (0.50, 0.88):
        for i in range(4): x = -0.62 + i * 0.41; r = 0.07 + 0.012 * i; s.avec(t=(NOIR, BLEU, ROUGE, VERT)[i], mat="metal", k=0.003, g=1); s.tige((x, y, -0.13), (x, y, -0.05), r); s.tige((x, y, 0.13), (x, y, 0.21), r); s.avec(t=ACIER, g=2); s.tige((x, y, -0.06), (x, y, 0.14), 0.016)
    return s
def sac_frappe():
    s = g(1200, 0.02); s.avec(t=(140, 52, 44), mat="cuir", k=0.01); s.tige((0, 0.80, 0), (0, 1.55, 0), 0.19); s.avec(t=NOIR, g=1); s.tore((0, 1.45, 0), 0.19, 0.02); s.avec(t=ACIER2, mat="metal", g=2); s.tige((0, 1.72, 0), (0, 2.45, 0), 0.016); s.courbe([(0, 2.45, 0), (0.36, 2.45, -0.25), (0.40, 0.02, -0.30)], 0.04, 5); s.bloc((0.30, 0.03, -0.22), (0.22, 0.03, 0.18), 0.02); return s
def casiers():
    s = g(1200, 0.02); [(bl(s, x, 0.92, -0.10, 0.215, 0.90, 0.28, c, gr=i), bl(s, x, 0.92, 0.185, 0.185, 0.84, 0.012, tuple(min(255, int(v * 1.12)) for v in c), gr=i + 2)) for i, (x, c) in enumerate(((-0.22, (84, 112, 122)), (0.22, (84, 112, 122))))]; s.avec(t=NOIR, mat="metal", k=0.001, g=5); [s.bloc((x, 1.50 + 0.06 * k, 0.20), (0.09, 0.010, 0.006), 0.003) for x in (-0.22, 0.22) for k in range(3)]; return s
def etabli():
    s = g(2400, 0.02); bl(s, 0, 0.82, 0, 0.96, 0.055, 0.42, BOIS, "bois", 0.015); pieds(s, 0.86, 0.34, 0.80, BOIS2, 0.055); bl(s, 0, 0.30, 0, 0.88, 0.025, 0.34, BOIS2, "bois", gr=1); s.avec(t=(64, 108, 136), mat="metal", g=2, k=0.006); s.bloc((-0.70, 0.95, 0.30), (0.10, 0.075, 0.07), 0.015); s.bloc((-0.70, 0.95, 0.44), (0.10, 0.075, 0.035), 0.01); s.tige((-0.70, 0.95, 0.44), (-0.70, 0.95, 0.56), 0.014); s.avec(t=ROUGE, mat="metal", g=3); s.bloc((0.45, 0.94, -0.12), (0.20, 0.065, 0.11), 0.02); s.tore((0.45, 1.02, -0.12), 0.06, 0.010, R=rot(90)); s.avec(t=BOIS2, mat="bois", g=4); s.tige((0.05, 0.895, 0.10), (0.28, 0.895, 0.20), 0.017); s.avec(t=ACIER, mat="metal", g=5); s.bloc((0.29, 0.905, 0.205), (0.025, 0.028, 0.06), 0.006, rot(0, -66)); [s.boule((-0.25 + 0.05 * i, 0.885, -0.2 + 0.05 * (i % 2)), 0.014) for i in range(5)]; return s
def scie():
    s = g(1700, 0.02); bl(s, 0, 0.45, 0, 0.70, 0.45, 0.36, (88, 122, 96), r=0.03); bl(s, 0, 0.93, 0, 0.92, 0.030, 0.42, ACIER, gr=1); s.avec(t=(206, 212, 216), mat="metal", k=0.001, g=2)
    from glaise import Morceau
    s.l.append(Morceau(lambda p: np.maximum(np.hypot(p[..., 0], p[..., 1]) - 0.23 - 0.02 * np.sign(np.sin(np.arctan2(p[..., 1], p[..., 0]) * 16)) * 0.5, np.abs(p[..., 2]) - 0.012), V(0, 0.98, 0), None, 0.3, os="racine", t=(206, 212, 216), mat="metal", k=0.001, groupe=2)); s.avec(t=(226, 190, 60), mat="metal", g=3); s.bloc((-0.30, 1.02, 0.02), (0.10, 0.07, 0.05), 0.02); bl(s, 0.55, 0.985, 0.12, 0.30, 0.022, 0.11, (206, 164, 108), "bois", 0.004, gr=4); return s
def etagere():
    s = g(2200, 0.022); s.avec(t=ACIER2, mat="metal", k=0.006); [s.tige((x, 0, z), (x, 1.75, z), 0.022) for x in (-0.92, 0.92) for z in (-0.2, 0.2)]; [s.bloc((0, y, 0), (0.95, 0.018, 0.23), 0.006) for y in (0.22, 0.72, 1.22, 1.72)]; r = np.random.default_rng(9)
    for y in (0.24, 0.74, 1.24):
        for i in range(4): w, h = 0.13 + 0.05 * r.random(), 0.11 + 0.07 * r.random(); s.avec(t=[BOIS, ROUGE, (200, 168, 110), BLEU, VERT][int(r.integers(5))], mat="bois", k=0.003, g=1 + i % 2); s.bloc((-0.68 + 0.45 * i, y + h, 0), (w, h, 0.15), 0.015)
    return s
# --- Dehors
def mirador():
    s = g(5200, 0.045, 3.0); s.avec(t=BETON, mat="pierre", k=0.03); s.bloc((0, 1.9, 0), (0.85, 1.9, 0.85), 0.05); s.avec(t=(128, 124, 118), g=1); s.bloc((0, 3.9, 0), (1.25, 0.12, 1.25), 0.04); s.avec(t=ACIER2, mat="metal", g=2, k=0.01); [s.tige((x, 4.0, z), (x, 5.9, z), 0.07) for x in (-1.1, 1.1) for z in (-1.1, 1.1)]; [s.bloc((0, 4.5, z), (1.15, 0.42, 0.05), 0.02) for z in (-1.12, 1.12)]; [s.bloc((x, 4.5, 0), (0.05, 0.42, 1.15), 0.02) for x in (-1.12, 1.12)]; s.avec(t=(96, 62, 50), mat="bois", g=3, k=0.02); s.cone((0, 5.9, 0), (0, 6.9, 0), 1.85, 0.15, r=0.03); s.avec(t=FER, mat="metal", g=4); s.tige((0, 6.9, 0), (0, 7.7, 0), 0.04); [s.tige((x, 0.2, 0.90), (x, 3.9, 0.98), 0.03) for x in (-0.2, 0.2)]; [s.tige((-0.2, y, 0.93), (0.2, y, 0.93), 0.025) for y in np.arange(0.4, 3.9, 0.35)]; return s
def projecteur():
    s = g(1200, 0.022); s.avec(t=FER, mat="metal", k=0.01); s.tige((0, 0, 0), (0, 0.35, 0), 0.05); s.cone((0, 0.45, -0.25), (0, 0.45, 0.22), 0.20, 0.30, r=0.03); s.avec(t=(255, 246, 210), mat="lueur", g=1, k=0.002); s.boule((0, 0.45, 0.23), (0.27, 0.27, 0.05), feu=1.0); return s
def camion():
    s = g(5200, 0.035, 2.6); s.avec(t=(214, 208, 192), mat="metal", k=0.02); s.bloc((-0.55, 1.35, 0), (1.55, 0.92, 0.85), 0.08); s.avec(t=(92, 138, 148), g=1); s.bloc((1.65, 0.95, 0), (0.60, 0.55, 0.80), 0.12); s.bloc((1.50, 1.55, 0), (0.42, 0.38, 0.74), 0.14); s.avec(t=(170, 206, 214), mat="verre", g=2, k=0.003); s.bloc((1.90, 1.58, 0), (0.05, 0.25, 0.62), 0.03, rot(0, 0, -14)); s.bloc((1.52, 1.60, 0), (0.24, 0.20, 0.76), 0.03); s.avec(t=(92, 138, 148), mat="tissu", g=3); s.bloc((-0.55, 1.45, 0.86), (1.1, 0.16, 0.012), 0.005); s.avec(t=NOIR, mat="cuir", g=4, k=0.006); [s.tige((x, 0.36, z * 0.62), (x, 0.36, z * 0.86), 0.34) for x in (-1.45, 1.45) for z in (-1, 1)]; s.avec(t=ACIER, mat="metal", g=5); [s.tige((x, 0.36, z * 0.84), (x, 0.36, z * 0.89), 0.16) for x in (-1.45, 1.45) for z in (-1, 1)]; s.avec(t=(255, 240, 190), mat="lueur", g=6); [s.boule((2.26, 0.90, z), (0.03, 0.10, 0.10), feu=0.8) for z in (-0.55, 0.55)]; return s
def ballon():
    s = g(6000, 0.06, 4.0); r = np.random.default_rng(5); s.avec(t=BLANC, mat="tissu", k=0.10); s.boule((0, 5.4, 0), (1.9, 2.1, 1.9)); s.cone((0, 3.0, 0), (0, 4.4, 0), 0.55, 1.55, r=0.05); T = [(206, 120, 70), (126, 160, 176), (196, 92, 86), (222, 196, 120), (120, 146, 108)]
    for i in range(16): a, b = r.random() * 6.28, r.random() * 2.2 - 0.9; n = V(C(a) * C(b), Si(b), Si(a) * C(b)); s.boule(V(0, 5.4, 0) + n * V(1.72, 1.92, 1.72), 0.40 + 0.2 * r.random(), t=T[i % 5], k=0.02)
    s.avec(t=(150, 104, 62), mat="bois", g=1, k=0.02); s.cone((0, 0.10, 0), (0, 1.05, 0), 0.70, 0.82, r=0.05); s.cone((0, 0.35, 0), (0, 1.3, 0), 0.60, 0.74, creux=True, k=0.01); s.avec(t=BOIS2, g=2); s.tore((0, 1.06, 0), 0.80, 0.06); [s.tige((0.78 * C(a), 1.05, 0.78 * Si(a)), (0.60 * C(a), 3.1, 0.60 * Si(a)), 0.025) for a in np.arange(6) * PI / 3]; s.avec(t=(255, 170, 70), mat="lueur", g=3); s.boule((0, 2.35, 0), (0.16, 0.34, 0.16), feu=1.0); return s
def lampadaire():
    s = g(900, 0.022); s.avec(t=FER, mat="metal", k=0.02); s.tige((0, 0, 0), (0, 3.3, 0), 0.06, 0.045); s.courbe([(0, 3.3, 0), (0, 3.55, 0.15), (0, 3.5, 0.55)], 0.04, 4); s.cone((0, 3.52, 0.55), (0, 3.38, 0.55), 0.08, 0.20); s.avec(t=(255, 226, 150), mat="lueur", g=1); s.boule((0, 3.36, 0.55), (0.14, 0.04, 0.14), feu=1.0); return s


NOMS = "bureau classeur plante coffre fauteuil guichet chaise lit_soin pharmacie paravent chariot rayonnage table globe autel banc orgue cierges lits lavabo radio babyfoot poubelle panier gradin table_pierre buisson haut_parleur table_longue comptoir marmite lave_linge panier_linge etendoir chaudiere tableau tuyaux caisse muscu halteres sac_frappe casiers etabli scie etagere mirador projecteur camion ballon lampadaire".split()
TOUS = {n: globals()[n] for n in NOMS}
