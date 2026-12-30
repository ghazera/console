"""Les six prisonniers. Chacun se reconnaît à sa seule ombre."""
from corps import Gens, V, rot
import numpy as np
SALE, LIN, CUIR, FER, ROUILLE, OR, NOIR = (150, 136, 112), (176, 160, 130), (92, 64, 42), (128, 126, 122), (128, 84, 56), (206, 168, 84), (44, 38, 38)


def chaines(s, main=True, pied=True, t=(96, 92, 88)):
    """Ce qui reste des fers : un bracelet, trois maillons."""
    u = s.u
    if main:
        s.avec("avant", t, "metal", 0.004, 6); a = s.po + V(-0.004, 0.018, 0) * u; s.cone(a - V(0, 0.022, 0) * u, a + V(0, 0.022, 0) * u, 0.050 * u, 0.050 * u)
        for i in range(3): s.tore(a + V(0.010, -0.050 - 0.040 * i, -0.045) * u, 0.017 * u, 0.0055 * u, R=rot(90, 90 * (i % 2), 0), os="avantD")
    if pied: s.avec("jambe", t, "metal", 0.004, 6); a = s.ch + V(0, 0.05, 0) * u; s.cone(a - V(0, 0.02, 0) * u, a + V(0, 0.02, 0) * u, 0.066 * u, 0.066 * u, deux=True)


def forgeron():
    s = Gens(1.88, 1.38, ventre=0.35, voute=0.25, m=1.32, tete=1.02); P = (186, 128, 98)
    s.tronc((170, 116, 88), "peau", 1.08); s.bras_(P, "peau", (0.080, 0.062, 0.062, 0.046)); s.mains(P, g=1.32); s.jambes((92, 78, 66), bottes=((64, 46, 34), "cuir", 0.62), pied=1.12)
    # Les pectoraux, l'épaule, l'avant-bras : c'est son métier.
    s.avec("torse", (176, 120, 92), "peau", 0.04, 0); s.boule(s.poitrine + V(0.085, 0.03, 0.095), V(0.10, 0.075, 0.055), deux=True); s.boule(s.ep + V(0.02, 0.0, 0), 0.098, os="bras", deux=True); s.boule((s.co * 0.7 + s.po * 0.3), V(0.066, 0.10, 0.066), os="avant", deux=True)
    s.crane(P, nez=1.5, machoire=1.45, arcade=1.35, joue=1.12); s.barbe((74, 42, 26), 0.10, 1.35); s.cheveux((66, 40, 28), front=0.075, volume=0.99, rug=0.006)
    # Le tablier, brûlé, sur une seule épaule.
    s.avec("bassin", CUIR, "cuir", 0.014, 3); s.jupe(V(0, 1.22, 0.02), V(0, 0.50, 0.06), 0.215, 0.29, 0.013, 5, 0.014, 0, 0.86, 0.06); s.boule(V(0, 0.8, -0.35), V(0.30, 0.6, 0.30), creux=True, k=0.01)
    s.avec("torse", CUIR, "cuir", 0.012, 3); s.bloc(s.poitrine + V(0, -0.035, 0.145), (0.135, 0.150, 0.014), 0.012, R=rot(-10)); s.tige(s.poitrine + V(0.10, 0.10, 0.13), s.ep * V(0.45, 1, 1) + V(0, 0.095, 0.0), 0.016); s.tige(s.poitrine + V(-0.10, 0.10, 0.13), s.ep * V(-0.45, 1, 1) + V(0, 0.095, 0.0), 0.016)
    s.ceinture((58, 40, 28), 1.03, 0.205); s.tore(s.po + V(0, 0.03, 0), 0.052, 0.014, os="avantG", t=CUIR, mat="cuir")
    # Le marteau.
    c = s.main; s.avec("mainD", (110, 78, 48), "bois", 0.004, 7); s.tige(c + V(0, 0.0, -0.26), c + V(0, 0.0, 0.52), 0.019, 0.017); s.avec("mainD", FER, "metal", 0.01, 7); s.bloc(c + V(0, 0, 0.56), (0.066, 0.135, 0.066), 0.014); s.bloc(c + V(0, 0.14, 0.56), (0.075, 0.018, 0.075), 0.008, t=(168, 164, 156)); s.bloc(c + V(0, -0.14, 0.56), (0.052, 0.03, 0.052), 0.02)
    chaines(s); return s


def voleur():
    s = Gens(1.70, 0.86, voute=0.62, m=0.86, tete=0.98, jambe=1.02); P = (190, 154, 126); V1, V2 = (78, 92, 74), (52, 62, 54)
    s.tronc(V2); s.bras_(V2, manche=(0.052, 0.046)); s.mains(P, g=1.05); s.jambes((66, 60, 54), r=(0.076, 0.058, 0.052, 0.040), bottes=((48, 38, 32), "cuir", 0.9), pied=1.02)
    s.crane(P, nez=1.9, machoire=0.75, joue=0.82, arcade=0.9); s.capuche(V1, pointe=0.20, ouvert=1.02)
    # Un foulard sur la bouche.
    s.avec("tete", (132, 52, 44), "tissu", 0.012, 1); s.boule(s.t0 + V(0, -0.068, 0.040), V(0.066, 0.045, 0.066)); s.cone(s.t0 + V(0, -0.09, 0.045), s.t0 + V(0, -0.20, 0.075), 0.060, 0.012, os="torse")
    s.tunique(V1, 0.62, 0.23, 6, 0.02, dechire=0.16, haut=1.12); s.ceinture((54, 40, 30), 1.03, 0.150)
    # Des poches, une corde, des clés qui ne sont pas à lui.
    s.avec("bassin", (86, 62, 42), "cuir", 0.006, 0); s.bloc(V(0.125, 0.98, 0.07), (0.038, 0.046, 0.026), 0.014, R=rot(0, 40, 0)); s.bloc(V(-0.12, 0.985, 0.08), (0.032, 0.036, 0.024), 0.012, R=rot(0, -40, 0)); s.tore(V(-0.15, 0.93, -0.02), 0.026, 0.004, R=rot(90, 0, 20), mat="or", t=OR); [s.lame(V(-0.15 + 0.008 * i, 0.905, -0.02 + 0.012 * i), V(-0.155 + 0.012 * i, 0.835, -0.02 + 0.018 * i), 0.014, 0.006, mat="or", t=OR) for i in range(3)]
    s.cape(V1, 0.52, 0.30, 7, 0.03, 0.25)
    for d, w in (("D", 1), ("G", -1)): c = s.main * V(w, 1, 1); s.avec("main" + d, (60, 44, 34), "cuir", 0.003, 7); s.tige(c + V(0, 0, -0.05), c + V(0, 0, 0.05), 0.013); s.avec("main" + d, (176, 174, 168), "metal", 0.002, 7); s.bloc(c + V(0, 0, 0.055), (0.032, 0.007, 0.007), 0.004); s.lame(c + V(0, 0, 0.06), c + V(0, 0.012, 0.31), 0.040, 0.010, 0.55, vers_=(1, 0, 0))
    chaines(s, main=False); return s


def erudit():
    s = Gens(1.80, 0.84, voute=0.42, m=0.80, tete=1.04); P = (198, 172, 148); B1, B2 = (74, 86, 116), (54, 62, 86)
    s.tronc(B1); s.bras_(B1, manche=(0.055, 0.088)); s.mains(P, g=0.95, poing=False); s.jambes(B2, bottes=((56, 44, 38), "cuir", 0.3), pied=0.95)
    s.crane(P, nez=1.5, machoire=0.85, joue=0.84, age=1); s.barbe((188, 182, 170), 0.20, 0.95); s.avec("tete", (188, 182, 170), "poil", 0.012, 1); [s.tige(s.t0 + V(0.074, 0.03 - 0.02 * i, -0.03), s.t0 + V(0.098, -0.02 - 0.03 * i, -0.045), 0.024, 0.014, rug=0.008, fq=40, deux=True) for i in range(3)]
    s.tige(s.t0 + V(0.016, 0.030, 0.088), s.t0 + V(0.062, 0.036, 0.070), 0.009, 0.006, deux=True)
    # La robe, le bonnet, les bésicles.
    s.tunique(B1, 0.10, 0.30, 9, 0.026, haut=1.16, ra=0.150, dechire=0.03); s.ceinture((150, 118, 66), 1.06, 0.150); s.avec("torse", (150, 118, 66), "tissu", 0.008, 4); s.tige(s.ep * V(0.45, 1, 1) + V(0, 0.07, 0.03), V(0.055, 0.98, 0.17), 0.021, 0.023, deux=True)
    c = s.t0; s.avec("tete", B2, "tissu", 0.02, 2); s.boule(c + V(0, 0.075, -0.025), V(0.105, 0.045, 0.110)); s.boule(c + V(0.02, 0.105, -0.05), V(0.085, 0.050, 0.085)); s.avec("tete", OR, "or", 0.002, 6); s.tore(c + V(0.031, -0.002, 0.108), 0.0215, 0.0035, R=rot(90, 8, 0), deux=True); s.tige(c + V(-0.010, 0.0, 0.110), c + V(0.010, 0.0, 0.110), 0.003)
    # Le grand livre, sur le bras ; la plume, dans l'autre main.
    h = s.main * V(-1, 1, 1); s.avec("mainG", (112, 44, 38), "cuir", 0.003, 7); s.bloc(h + V(0.05, 0.03, 0.09), (0.105, 0.022, 0.145), 0.006, R=rot(8, 0, -14)); s.bloc(h + V(0.052, 0.058, 0.09), (0.096, 0.012, 0.136), 0.003, R=rot(8, 0, -14), mat="papier", t=(206, 190, 154)); s.bloc(h + V(0.054, 0.076, 0.09), (0.105, 0.008, 0.145), 0.004, R=rot(8, 0, -14))
    d = s.main; s.avec("mainD", (222, 214, 196), "plume", 0.004, 7); s.lame(d + V(-0.01, 0.02, 0.05), d + V(0.02, 0.30, 0.02), 0.05, 0.010, 0.6, vers_=(0, 0, 1)); s.tige(d + V(-0.012, -0.05, 0.06), d + V(-0.01, 0.05, 0.05), 0.004, 0.006, t=(60, 50, 40)); chaines(s, pied=False); return s


def chasseur():
    s = Gens(1.84, 1.02, voute=0.12, m=1.0, tete=0.98, jambe=1.04); P = (176, 132, 102); K1, K2 = (104, 88, 58), (74, 62, 44)
    s.tronc((116, 104, 74)); s.bras_((132, 116, 84), manche=(0.054, 0.044)); s.mains(P, g=1.05); s.jambes((82, 72, 54), bottes=((74, 52, 36), "cuir", 1.0), pied=1.05)
    s.crane(P, nez=1.2, machoire=1.1, arcade=1.15); s.barbe((92, 68, 44), 0.022, 1.0, rug=0.006); s.cheveux((92, 68, 44), nuque=0.14, front=0.06)
    # Le chapeau à large bord, la plume, la fourrure sur les épaules.
    c = s.t0; s.avec("tete", K2, "cuir", 0.02, 2); s.cone(c + V(0, 0.066, -0.015), c + V(0, 0.086, -0.022), 0.205, 0.185, r=0.008); s.cone(c + V(0, 0.07, -0.02), c + V(0.01, 0.20, -0.05), 0.100, 0.062, r=0.03); s.avec("tete", (168, 60, 44), "plume", 0.004, 6); s.lame(c + V(0.088, 0.105, -0.05), c + V(0.17, 0.27, -0.20), 0.045, 0.010, 0.6, vers_=(1, 0, 0.4))
    s.tunique(K1, 0.60, 0.24, 6, 0.016, "cuir", haut=1.14, ouvert=16); s.ceinture((62, 44, 30), 1.05, 0.160); s.avec("torse", (124, 104, 78), "poil", 0.03, 4); s.tige(s.ep * V(1.0, 1, 1) + V(0.0, 0.03, -0.01), s.cou + V(0.02, -0.03, 0.06), 0.072, 0.050, rug=0.026, fq=30, deux=True); s.tige(s.ep + V(0, 0.02, -0.05), s.cou + V(0, -0.03, -0.08), 0.070, rug=0.026, fq=30, deux=True)
    # Le carquois dans le dos, l'arc en main, sans corde : il l'a gardée pour autre chose.
    s.avec("torse", (84, 58, 38), "cuir", 0.006, 6); s.cone(V(-0.10, 0.98, -0.17), V(0.12, 1.42, -0.20), 0.045, 0.055); s.tige(s.ep * V(0.8, 1, 1) + V(0, 0.08, 0.02), V(-0.12, 1.08, 0.13), 0.014)
    for i in range(5): a = V(0.10 + 0.02 * np.cos(i * 1.3), 1.40, -0.20 + 0.022 * np.sin(i * 1.3)); s.tige(a, a + V(0.05, 0.12, -0.005), 0.0045, t=(140, 110, 70), mat="bois"); s.lame(a + V(0.045, 0.085, -0.005), a + V(0.075, 0.165, -0.008), 0.032, 0.010, 0.3, t=(200, 190, 166), mat="plume", vers_=(0, 0, 1))
    g = s.main * V(-1, 1, 1); s.avec("mainG", (112, 76, 44), "bois", 0.006, 7); s.courbe([g + V(-0.02, -0.56, 0.02), g + V(0, -0.42, 0.10), g + V(0, -0.16, 0.055), g, g + V(0, 0.16, 0.055), g + V(0, 0.42, 0.10), g + V(-0.02, 0.56, 0.02)], [0.008, 0.014, 0.018, 0.020, 0.018, 0.014, 0.008], 4); s.tige(g + V(0, -0.06, 0.01), g + V(0, 0.06, 0.01), 0.025, mat="cuir", t=CUIR)
    s.avec("mainD", (140, 110, 70), "bois", 0.002, 7); d = s.main; s.tige(d + V(0, 0, -0.22), d + V(0, 0, 0.44), 0.0055); s.lame(d + V(0, 0, 0.42), d + V(0, 0, 0.52), 0.034, 0.010, 0.8, mat="metal", t=FER, vers_=(1, 0, 0)); chaines(s, main=False); return s


def moine():
    s = Gens(1.78, 1.18, ventre=0.95, voute=0.18, m=1.12, tete=1.06, jambe=0.94); P = (200, 156, 128); M1, M2 = (112, 78, 52), (84, 58, 40)
    s.tronc(M1, gros=1.12); s.bras_(M1, manche=(0.070, 0.100)); s.mains(P, g=1.12); s.jambes(M2, bottes=((96, 68, 44), "cuir", 0.0), pied=1.05)
    s.crane(P, nez=1.25, machoire=1.25, joue=1.32, arcade=0.95); s.boule(s.t0 + V(0, -0.104, 0.030), V(0.066, 0.032, 0.060), t=P, mat="peau", os="tete", g=1, k=0.02)
    # La tonsure : une couronne, et le reste brille.
    s.avec("tete", (104, 70, 42), "poil", 0.012, 1); [s.boule(s.t0 + V(0.084 * np.sin(a), 0.018, -0.020 - 0.092 * np.cos(a)), V(0.026, 0.030, 0.026), rug=0.010, fq=44) for a in np.linspace(-2.1, 2.1, 13)]
    s.tunique(M1, 0.11, 0.33, 10, 0.026, haut=1.14, ra=0.178); s.avec("bassin", (206, 188, 148), "tissu", 0.006, 0); s.tore(V(0, 1.02, 0.012), 0.240, 0.016); [s.tige(V(0.07 + 0.03 * i, 1.0, 0.235), V(0.075 + 0.035 * i, 0.62 + 0.06 * i, 0.285), 0.011, 0.012) for i in range(2)]; [s.boule(V(0.074 + 0.034 * i, 0.72 + 0.06 * i, 0.275), 0.020) for i in range(2)]
    c = s.cou; s.avec("torse", M2, "tissu", 0.03, 2); s.tige(c + V(-0.11, -0.02, 0.05), c + V(0.11, -0.02, 0.05), 0.055); s.tige(c + V(0.12, -0.01, 0.03), c + V(0.08, 0.02, -0.12), 0.06, 0.07, deux=True); s.boule(c + V(0, -0.03, -0.15), V(0.13, 0.12, 0.08))
    # Le chapelet, et la croix en bois ; un bâton ferré, au cas où la prière tarderait.
    s.avec("torse", (72, 44, 28), "bois", 0.002, 6); [s.boule(s.poitrine + V(0.105 * np.sin(a) * 0.9, 0.06 - 0.17 * (0.5 - 0.5 * np.cos(a)), 0.158 + 0.02 * np.cos(a * 0.5)), 0.0125) for a in np.linspace(-2.7, 2.7, 17)]; d = s.poitrine + V(0, -0.155, 0.180); s.bloc(d, (0.011, 0.055, 0.009), 0.004); s.bloc(d + V(0, 0.018, 0), (0.034, 0.011, 0.009), 0.004)
    e = s.main; s.avec("mainD", (122, 88, 56), "bois", 0.006, 7); s.courbe([e + V(0, -0.98, 0), e + V(0.01, -0.3, 0.01), e + V(-0.01, 0.3, 0), e + V(0, 0.86, 0)], [0.018, 0.021, 0.021, 0.026], 5); s.avec("mainD", FER, "metal", 0.006, 7); s.cone(e + V(0, 0.80, 0), e + V(0, 0.95, 0), 0.036, 0.040); s.cone(e + V(0, -0.99, 0), e + V(0, -0.90, 0), 0.024, 0.026); [s.tore(e + V(0, 0.81 + 0.055 * i, 0), 0.040, 0.007) for i in range(3)]; return s


def alchimiste():
    s = Gens(1.74, 0.94, voute=0.36, m=0.92, tete=1.02); P = (188, 160, 142); A1, A2 = (98, 72, 116), (66, 50, 82)
    s.tronc(A2); s.bras_(A2, manche=(0.052, 0.050)); s.mains((64, 48, 40), "cuir", 1.16); s.jambes((62, 54, 58), bottes=((58, 44, 38), "cuir", 0.75))
    s.crane(P, nez=1.35, machoire=0.9, joue=0.95); s.cheveux((206, 200, 190), nuque=0.05, front=0.075, volume=1.10, rug=0.030)
    # De grosses lunettes, remontées sur le front ; un manteau plein de fioles.
    c = s.t0; s.avec("tete", (112, 84, 46), "or", 0.004, 6); s.tore(c + V(0.036, 0.052, 0.090), 0.030, 0.011, R=rot(76, 12, 0), deux=True); s.tige(c + V(0.066, 0.052, 0.078), c + V(0.090, 0.040, 0.0), 0.012, t=CUIR, mat="cuir", deux=True); s.avec("tete", (120, 210, 150), "lueur", 0.002, 6); s.boule(c + V(0.036, 0.052, 0.088), V(0.026, 0.024, 0.012), feu=0.55, deux=True)
    s.tunique(A1, 0.36, 0.28, 7, 0.022, haut=1.16, ouvert=34, dechire=0.05); s.ceinture((78, 54, 36), 1.04, 0.158); s.avec("torse", (90, 62, 42), "cuir", 0.006, 4); s.tige(s.ep * V(0.7, 1, 1) + V(0, 0.08, 0.03), V(-0.12, 1.08, 0.13), 0.022); s.avec("torse", A1, "tissu", 0.02, 4); s.tige(s.cou + V(0.02, 0.01, 0.07), s.ep * V(0.7, 1, 1) + V(0, 0.07, 0), 0.040, 0.048, deux=True)
    for i, t in enumerate([(190, 60, 52), (110, 200, 140), (214, 176, 78), (92, 140, 210)]): a = V(0.105 - 0.062 * i, 1.355 - 0.072 * i, 0.128 + 0.012 * min(i, 2)); s.avec("torse", t, "lueur", 0.002, 6); s.boule(a, V(0.017, 0.028, 0.017), feu=0.35); s.tige(a + V(0, 0.028, 0), a + V(0, 0.046, 0), 0.007, t=(120, 90, 56), mat="bois")
    # Dans une main la grande fiole, qui éclaire ; dans l'autre, le pilon.
    g = s.main * V(-1, 1, 1) + V(0, 0, 0.05); s.avec("mainG", (118, 214, 156), "lueur", 0.012, 7); s.boule(g + V(0, 0.02, 0.05), 0.066, feu=0.85); s.cone(g + V(0, 0.07, 0.05), g + V(0, 0.15, 0.05), 0.022, 0.018, mat="verre", t=(170, 190, 176)); s.tige(g + V(0, 0.15, 0.05), g + V(0, 0.175, 0.05), 0.017, t=(120, 90, 56), mat="bois")
    d = s.main; s.avec("mainD", (150, 146, 138), "pierre", 0.006, 7); s.tige(d + V(0, 0, -0.08), d + V(0, 0, 0.16), 0.016, 0.020); s.boule(d + V(0, 0, 0.18), V(0.034, 0.034, 0.045)); chaines(s, main=False); return s


TOUS = {"forgeron": forgeron, "voleur": voleur, "erudit": erudit, "chasseur": chasseur, "moine": moine, "alchimiste": alchimiste}
