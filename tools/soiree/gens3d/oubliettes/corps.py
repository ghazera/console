"""Le mannequin commun : un squelette debout, et de quoi l'habiller."""
from glaise import Forme, V, rot
import numpy as np


class Gens(Forme):
    """h : taille ; l : carrure ; ventre ; voute : penché en avant ; bras, jambe : longueurs relatives ; m : grosseur des membres."""
    def __init__(s, h=1.8, l=1.0, ventre=0.0, voute=0.0, bras=1.0, jambe=1.0, m=1.0, res=0.0135, tris=9500, tete=1.0):
        super().__init__(res, tris); u = s.u = h / 1.8; s.L, s.m, s.v, s.vt = l, m, voute, ventre; j = jambe
        yb, z = 0.93 * u * j, voute * 0.30 * u; H = yb - 0.93 * u; s.yb = yb; s.H = H
        s.ep = V(0.185 * u * l, 1.43 * u + H - voute * 0.12 * u, z * 0.72); s.co = s.ep + V(0.115 * u * (0.6 + 0.4 * l), -0.27 * u * bras, -0.03 * u); s.po = s.co + V(0.05 * u, -0.25 * u * bras, 0.05 * u)
        s.ha = V(0.095 * u * (0.5 + 0.5 * l), yb - 0.02 * u, 0); s.ge = V(0.115 * u * (0.5 + 0.5 * l), yb * 0.52, 0.03 * u); s.ch = V(0.12 * u * (0.5 + 0.5 * l), 0.085 * u, 0)
        s.cou = V(0, 1.52 * u + H - voute * 0.16 * u, z * 0.95); s.t0 = V(0, 1.665 * u + H - voute * 0.20 * u, z * 1.12 + 0.015 * u); s.kt = tete * u
        s.bone("bassin", "racine", 0, yb, 0).bone("torse", "bassin", 0, 1.13 * u + H, z * 0.35).bone("tete", "torse", *s.cou)
        s.paire("bras", "torse", *s.ep, seul=True).paire("avant", "bras", *s.co).paire("main", "avant", *s.po).paire("cuisse", "bassin", *s.ha, seul=True).paire("jambe", "cuisse", *s.ge)
        s.poitrine = V(0, 1.30 * u + H - voute * 0.06 * u, z * 0.6); s.taille = V(0, 1.08 * u + H, z * 0.25)

    # --- La chair
    def tronc(s, t, mat="tissu", gros=1.0, k=0.05):
        u, L = s.u, s.L; s.avec("torse", t, mat, k, 0)
        s.boule(s.poitrine, (0.175 * u * L * gros, 0.19 * u, 0.125 * u * gros)); s.boule(s.taille + V(0, 0, 0.05 * u * s.vt), (0.145 * u * L * gros * (1 + 0.25 * s.vt), 0.17 * u, (0.11 + 0.10 * s.vt) * u * gros)); s.boule(s.ep * V(0.55, 1, 1) + V(0, 0.015 * u, 0), (0.12 * u * L, 0.07 * u, 0.08 * u), deux=True)
        s.boule(V(0, s.yb, 0), (0.145 * u * (0.5 + 0.5 * L) * gros, 0.115 * u, 0.115 * u * gros), os="bassin"); s.tige(s.cou - V(0, 0.07 * u, 0.02 * u), s.cou + V(0, 0.07 * u, 0.01 * u), 0.058 * u * (0.7 + 0.3 * L), 0.05 * u); return s
    def bras_(s, t, mat="tissu", r=(0.062, 0.05, 0.044, 0.034), k=0.03, manche=None):
        q = s.m * s.u; s.avec("bras", t, mat, k, 0); s.tige(s.ep, s.co, r[0] * q, r[1] * q, deux=True); s.tige(s.co, s.po, r[2] * q, r[3] * q, os="avant", deux=True)
        if manche: s.cone(s.co - V(0, 0.02, 0), s.po + V(0, 0.02 * s.u, 0), manche[0] * q, manche[1] * q, os="avant", deux=True)
        return s
    def mains(s, t, mat="peau", g=1.0, griffes=0.0, poing=True):
        q = s.u * g; d = (s.po - s.co) / np.linalg.norm(s.po - s.co); c = s.po + d * 0.055 * q; s.avec("main", t, mat, 0.012, 0); s.boule(c, (0.030 * q, 0.047 * q, 0.042 * q), deux=True); s.tige(c + V(-0.008 * q, 0.015 * q, 0.035 * q), c + V(-0.03 * q, -0.03 * q, 0.055 * q), 0.014 * q, 0.012 * q, deux=True)
        for i in range(4):
            z = (i - 1.5) * 0.021 * q; a = c + d * 0.035 * q + V(0.004, 0, z)
            if poing: b = a + d * 0.030 * q; e = b + V(-0.034 * q, 0.012 * q, 0); s.tige(a, b, 0.0135 * q, deux=True); s.tige(b, e, 0.013 * q, 0.012 * q, deux=True)
            else:
                b = a + d * 0.045 * q + V(0, 0, z * 0.5); e = b + d * 0.035 * q + V(-0.018 * q, 0, 0.004 * q); s.tige(a, b, 0.0125 * q, deux=True); s.tige(b, e, 0.012 * q, 0.010 * q, deux=True)
                if griffes: s.tige(e, e + d * griffes * q + V(-0.02 * q, 0, 0.01), 0.009 * q, 0.002, mat="os", t=(70, 62, 50), deux=True)
        s.main = c; return s
    def jambes(s, t, mat="tissu", r=(0.088, 0.066, 0.058, 0.044), k=0.04, bottes=None, pied=1.0):
        q = s.m * s.u; s.avec("cuisse", t, mat, k, 0); s.tige(s.ha, s.ge, r[0] * q, r[1] * q, deux=True); s.tige(s.ge, s.ch, r[2] * q, r[3] * q, os="jambe", deux=True); s.boule(s.ge * 0.55 + s.ch * 0.45 + V(0, 0.05, -0.02 * s.u), (0.055 * q, 0.10 * q, 0.058 * q), os="jambe", deux=True)
        c, w, p = bottes or (t, mat, 0); u = s.u * pied; s.avec("jambe", c, w, 0.03)
        if p: s.cone(s.ch + V(0, 0.0, 0), s.ch + (s.ge - s.ch) * p, 0.056 * q, 0.072 * q, r=0.01, deux=True, k=0.012); s.tore(s.ch + (s.ge - s.ch) * p, 0.068 * q, 0.012 * q, deux=True, k=0.01)
        s.boule(s.ch + V(0, -0.035 * u, 0.055 * u), (0.048 * u, 0.05 * u, 0.115 * u), deux=True); s.bloc(s.ch + V(0, -0.075 * s.u, 0.05 * u), (0.05 * u, 0.011 * u, 0.125 * u), 0.01, deux=True, k=0.006, t=tuple(int(x * 0.5) for x in c)); return s
    # --- Une tête : os d'abord, et tout ce qui dépasse
    def crane(s, t=(196, 158, 128), mat="peau", nez=1.0, machoire=1.0, arcade=1.0, joue=1.0, yeux=(24, 18, 16), age=0.0, oreilles=1.0, bouche=True, feu=0.0):
        q, c = s.kt, s.t0; s.avec("tete", t, mat, 0.022, 1)
        s.boule(c + V(0, 0.028, -0.012) * q, V(0.078, 0.092, 0.095) * q); s.boule(c + V(0, -0.045, 0.030) * q, V(0.058 * joue, 0.062, 0.058) * q); s.boule(c + V(0, -0.088, 0.042) * q, V(0.040 * machoire, 0.030, 0.040) * q)
        s.tige(c + V(0.030, -0.080, 0.045) * q, c + V(0.062 * machoire, -0.040, -0.005) * q, 0.017 * q, 0.02 * q, deux=True)
        s.tige(c + V(0.012, 0.022, 0.086) * q, c + V(0.055, 0.020, 0.068) * q, 0.015 * q * arcade, 0.013 * q, k=0.018, deux=True)                                                       # l'arcade
        s.boule(c + V(0.032, 0.000, 0.088) * q, 0.0185 * q, creux=True, k=0.016, deux=True); s.boule(c + V(0.031, 0.000, 0.072) * q, 0.0155 * q, t=yeux if feu else (205, 200, 188), k=0.002, mat="lueur" if feu else "verre", feu=feu, deux=True)
        if not feu: s.boule(c + V(0.030, -0.001, 0.0825) * q, 0.0075 * q, t=yeux, k=0.001, mat="verre", deux=True)
        s.tige(c + V(0, 0.012, 0.086) * q, c + V(0, -0.030, 0.092 + 0.022 * nez) * q, 0.011 * q, (0.013 + 0.005 * nez) * q, k=0.012); s.boule(c + V(0.012, -0.034, 0.088 + 0.008 * nez) * q, 0.010 * q, k=0.008, deux=True)
        s.boule(c + V(0.048, -0.022, 0.058) * q, V(0.022, 0.018, 0.020) * q, k=0.02, deux=True)
        if bouche: s.tige(c + V(-0.024, -0.064, 0.090) * q, c + V(0.024, -0.064, 0.090) * q, 0.0055 * q, creux=True, k=0.007); s.tige(c + V(-0.018, -0.071, 0.081) * q, c + V(0.018, -0.071, 0.081) * q, 0.007 * q, k=0.007, t=tuple(int(x * 0.86) for x in t))
        if oreilles: s.boule(c + V(0.080, -0.006, -0.008) * q, V(0.010, 0.028, 0.018) * q * oreilles, k=0.008, deux=True)
        if age:
            for y in (0.045, 0.060): s.tige(c + V(-0.03, y, 0.083) * q, c + V(0.03, y, 0.083) * q, 0.0035 * q, creux=True, k=0.006)
            s.tige(c + V(0.024, -0.038, 0.095) * q, c + V(0.040, -0.066, 0.075) * q, 0.004 * q, creux=True, k=0.007, deux=True)
        return s
    def cheveux(s, t, mat="poil", nuque=0.0, volume=1.0, rug=0.012, front=0.045):
        q, c = s.kt, s.t0; s.avec("tete", t, mat, 0.015, 8); s.boule(c + V(0, 0.048, -0.022) * q, V(0.086, 0.085, 0.100) * q * volume, rug=rug, fq=38); s.boule(c + V(0, front - 0.035, 0.120) * q, V(0.075, 0.055, 0.055) * q, creux=True, k=0.006)
        # Le visage est repris par-dessus : on ne creuse que les cheveux.
        if nuque: s.tige(c + V(0.05, 0.0, -0.05) * q, c + V(0.06, -nuque, -0.055) * q, 0.045 * q, 0.03 * q, rug=rug, fq=38, deux=True)
        return s
    def barbe(s, t, long=0.06, large=1.0, mat="poil", rug=0.010):
        q, c = s.kt, s.t0; s.avec("tete", t, mat, 0.016, 1); s.tige(c + V(0.058, -0.030, 0.020) * q, c + V(0.022 * large, -0.098, 0.060) * q, 0.022 * q, 0.030 * q, rug=rug, fq=42, deux=True); s.tige(c + V(0, -0.100, 0.066) * q, c + V(0, -0.100 - long, 0.070 + long * 0.15) * q, 0.036 * q * large, 0.012 * q, rug=rug, fq=42); s.tige(c + V(0.004, -0.046, 0.100) * q, c + V(0.034, -0.066, 0.082) * q, 0.0105 * q, 0.007 * q, rug=rug * 0.5, fq=42, deux=True); return s
    def capuche(s, t, mat="tissu", fond=0.0, pointe=0.10, ouvert=1.0, k=0.02):
        q, c = s.kt, s.t0; s.avec("tete", t, mat, k, 2); s.boule(c + V(0, 0.022, -0.020) * q, V(0.118, 0.140, 0.135) * q); s.tige(c + V(0, 0.10, -0.06) * q, c + V(0, 0.10 + pointe * 0.5, -0.10 - pointe) * q, 0.075 * q, 0.012 * q, k=0.05); s.boule(c + V(0, -0.010, 0.105) * q, V(0.074 * ouvert, 0.112 * ouvert, 0.110) * q, creux=True, k=0.02); s.boule(c + V(0, -0.005, 0.0) * q, V(0.092, 0.112, 0.105) * q, creux=True, k=0.004)
        s.cone(c + V(0, -0.075, -0.010) * q, c + V(0, -0.195, -0.015) * q, 0.105 * q, 0.200 * q, r=0.02, os="torse", k=0.05); return s
    # --- Des vêtements
    def tunique(s, t, bas=0.55, ampleur=0.26, plis=7, amp=0.018, mat="tissu", dechire=0.0, ouvert=0.0, haut=1.13, os="bassin", ra=0.148, g=3):
        u = s.u; s.avec(os, t, mat, 0.012, g); s.jupe(V(0, haut * u + s.H, 0.01), V(0, bas * u, 0.0), ra * u * (0.5 + 0.5 * s.L) * (1 + 0.3 * s.vt), ampleur * u, 0.011, plis, amp * u, ouvert, 0.82, dechire); return s
    def ceinture(s, t=(70, 48, 32), y=1.05, r=0.155, boucle=(190, 160, 90), g=0):
        u = s.u; r = r * u * (0.5 + 0.5 * s.L) * (1 + 0.25 * s.vt); s.avec("bassin", t, "cuir", 0.006, g); s.tore((0, 0, 0), r, 0.018 * u, R=np.diag([1, 1, 0.80]).astype(np.float32)) if False else s.cone(V(0, y * u + s.H - 0.022 * u, 0.02 * u * s.vt), V(0, y * u + s.H + 0.022 * u, 0.02 * u * s.vt), r, r, r=0.006)
        s.bloc(V(0, y * u + s.H, r * 1.0 + 0.012 * u + 0.02 * u * s.vt), (0.028 * u, 0.024 * u, 0.008 * u), 0.004, t=boucle, mat="or", k=0.002); return s
    def epaulieres(s, t, mat="metal", r=0.085, g=4, rivets=True, lames=2):
        u = s.u; s.avec("bras", t, mat, 0.008, g)
        for i in range(lames): c = s.ep + V(0.022 + 0.018 * i, 0.012 - 0.045 * i, 0) * u; s.boule(c, V(r, r * 0.72, r * 0.98) * u, deux=True); s.boule(c + V(-0.012, -0.035, 0) * u, V(r * 0.98, r * 0.70, r * 0.96) * u, creux=True, k=0.002, deux=True)
        return s
    def plastron(s, t, mat="metal", g=4, arete=1.0, gros=1.0):
        u, L = s.u, s.L; s.avec("torse", t, mat, 0.03, g); s.boule(s.poitrine + V(0, 0, 0.012 * u), V(0.192 * L, 0.205, 0.150) * u * gros); s.boule(s.taille + V(0, 0.03 * u, 0.01 * u), V(0.150 * L, 0.13, 0.128) * u * gros); arete and s.tige(s.poitrine + V(0, 0.12, 0.120) * u, s.taille + V(0, 0, 0.115) * u, 0.018 * u, 0.012 * u, k=0.02)
        s.boule(s.cou + V(0, 0.02, 0) * u, V(0.085, 0.07, 0.08) * u, creux=True, k=0.01); s.tore(s.cou + V(0, -0.035, 0) * u, 0.092 * u, 0.014 * u, k=0.008); return s
    def brassards(s, t, mat="metal", g=4, r=0.05):
        u = s.u; a = s.co * 0.75 + s.po * 0.25; s.avec("avant", t, mat, 0.006, g); s.cone(a, s.po, r * 1.12 * u, r * 0.92 * u, deux=True); s.boule(s.co + V(0.01, 0, -0.012) * u, 0.052 * u, deux=True, k=0.02); return s
    def greves(s, t, mat="metal", g=4, r=0.064):
        u = s.u; s.avec("jambe", t, mat, 0.008, g); s.cone(s.ch + V(0, 0.01, 0.004) * u, s.ge - V(0, 0.05, -0.006) * u, r * 0.85 * u, r * 1.1 * u, deux=True); s.boule(s.ge + V(0, 0, 0.022) * u, V(0.062, 0.062, 0.055) * u, deux=True, k=0.015); s.boule(s.ch + V(0, -0.03, 0.055) * u, V(0.056, 0.052, 0.122) * u, deux=True, k=0.01); s.avec("cuisse", t, mat, 0.01, g); s.cone(s.ge + V(0, 0.07, 0) * u, s.ha - V(0, 0.09, 0) * u, 0.078 * u, 0.098 * u, deux=True); return s
    def cape(s, t, bas=0.12, ampleur=0.36, plis=8, amp=0.03, dechire=0.0, g=5, os="cape", col=0.0):
        u = s.u
        if os == "cape" and "cape" not in s.nom: s.bone("cape", "torse", 0, float(s.ep[1]), float(s.ep[2]) - 0.08 * u)
        a = V(0, float(s.ep[1]) + 0.075 * u, float(s.ep[2]) - 0.01 * u); s.avec(os, t, "tissu", 0.01, g); s.jupe(a, V(0, bas * u, -0.10 * u), 0.095 * u * s.L, ampleur * u, 0.013, plis, amp * u, 170, 0.80, dechire); return s
