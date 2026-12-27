"""Fabrique toute la musique et tous les bruits de La Nuit du Flamant, sans aucun enregistrement.

  python tools/soiree/sons.py [DOSSIER_WAV]      (numpy, scipy et ffmpeg)

Écrit src/soiree/sons.bin (les mp3 bout à bout) et src/soiree/sons.json :
début, longueur, et pour les musiques les deux points de la boucle, en secondes.
"""
import json, pathlib, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 32000
ICI = pathlib.Path(__file__).resolve().parents[2]
rng = np.random.default_rng(7)
TAU = 2 * np.pi
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
temps = lambda s: np.arange(int(s * SR)) / SR


def filtre(x, bas=None, haut=None, ordre=2):
    """Garde ce qui est entre `bas` et `haut`."""
    if bas and haut:
        sos = butter(ordre, [bas, min(haut, SR * 0.49)], "bandpass", fs=SR, output="sos")
    elif bas:
        sos = butter(ordre, bas, "highpass", fs=SR, output="sos")
    else:
        sos = butter(ordre, min(haut, SR * 0.49), "lowpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def env(n, a, r, s=1.0):
    """Monte en `a` secondes, tient, s'éteint en `r`."""
    e = np.full(n, s, float)
    i, j = max(2, int(a * SR)), max(2, int(r * SR))
    e[: min(i, n)] = np.linspace(0, s, i)[: min(i, n)]
    k = min(j, n)
    e[-k:] *= np.linspace(1, 0, j)[-k:] ** 1.5
    return e


bruit = lambda n: rng.standard_normal(n)

# --- Instruments : (hauteur, durée, force) -> mono -------------------------------------------------


def corde(m, d, v, eteint=0.9965, mou=0.18, corps=1.0, attaque=0.0035):
    """Une corde pincée : un petit bruit qui tourne en rond et s'use."""
    n, p = int(d * SR), SR / hz(m) - 1
    N, f = int(p), p - int(p)
    x = np.zeros(n)
    k = min(n, N + 1)
    b = filtre(bruit(k), haut=2200 + 3800 * v)
    x[:k] = b * np.hanning(k) ** 0.3
    # Là où le doigt pince : certains harmoniques manquent.
    c = max(1, int(N * 0.19))
    x[c:] -= 0.8 * x[:-c].copy()
    boucle = np.convolve([1 - f, f], [mou, 1 - 2 * mou, mou]) * eteint
    a = np.zeros(N + 5)
    a[0] = 1
    a[N : N + 4] = -boucle
    y = lfilter([1], a, x)
    if corps:
        y = y + corps * 0.7 * filtre(y, 90, 240) + corps * 0.3 * filtre(y, 380, 620)
    y *= env(n, attaque, min(0.12, d * 0.3))
    return y / (np.abs(y).max() + 1e-9) * v


guitare = lambda m, d, v: corde(m, d, v, 0.9952, 0.2)
pizz = lambda m, d, v: corde(m, min(d, 0.5), v, 0.978, 0.24, 1.2)


def contrebasse(m, d, v):
    t = temps(d)
    y = corde(m, d, 1, 0.9955, 0.3, 0.4, 0.008)
    glisse = 1 - 0.018 * np.exp(-t * 38)
    s = np.sin(TAU * np.cumsum(hz(m) * glisse) / SR) * np.exp(-t * 1.7)
    clic = filtre(bruit(len(t)), 700, 2400) * np.exp(-t * 130) * 0.12
    return (0.75 * s + 0.4 * filtre(y, haut=900) + clic) * env(len(t), 0.006, 0.07) * v


def rhodes(m, d, v):
    """Un piano électrique : une cloche qui se cache derrière une sinusoïde."""
    t, f = temps(d), hz(m)
    doux = np.exp(-t * (0.9 + (m - 48) * 0.02))
    i = (1.1 + 1.6 * v) * np.exp(-t * 3.2) + 0.25
    y = np.sin(TAU * f * t + i * np.sin(TAU * f * t)) * doux
    y += 0.12 * v * np.sin(TAU * f * 7.02 * t) * np.exp(-t * 11)
    return y * env(len(t), 0.004, 0.18) * v


def vibra(m, d, v):
    t, f = temps(d + 1.2), hz(m)
    y = np.sin(TAU * f * t) * np.exp(-t * 1.9) + 0.22 * np.sin(TAU * f * 4 * t) * np.exp(-t * 5.5) + 0.06 * np.sin(TAU * f * 10 * t) * np.exp(-t * 17)
    return y * (1 + 0.28 * np.sin(TAU * 5.2 * t)) * env(len(t), 0.002, 0.7) * v


def souffle_(m, d, v, harm, air, vib=5.2, prof=0.006, monte=0.06):
    """Un instrument à vent : plus il souffle fort, plus il brille."""
    t, f = temps(d + 0.1), hz(m)
    e = env(len(t), monte, 0.14) * (0.86 + 0.14 * np.sin(np.pi * np.clip(t / d, 0, 1)))
    ph = TAU * np.cumsum(f * (1 + prof * np.sin(TAU * vib * t) * np.clip(t * 3 - 0.5, 0, 1) - 0.022 * np.exp(-t * 42))) / SR
    y = sum(a * e ** (1 + 0.35 * k) * np.sin((k + 1) * ph) for k, a in enumerate(harm) if f * (k + 1) < SR * 0.45)
    return (y + air * filtre(bruit(len(t)), f * 1.5, min(9000, f * 6)) * e) * v


flute = lambda m, d, v: souffle_(m, d, v, [1, 0.42, 0.16, 0.05], 0.05)
clarinette = lambda m, d, v: souffle_(m, d, v, [1, 0.06, 0.46, 0.05, 0.27, 0.04, 0.13, 0.03, 0.06], 0.012, 4.8, 0.003, 0.04)
cuivre = lambda m, d, v: souffle_(m, d, v, [1 / (k + 1) ** 0.72 for k in range(16)], 0.01, 5.4, 0.005, 0.03) * 0.5
bouchee = lambda m, d, v: filtre(cuivre(m, d, v), 700, 2900) * 1.5 + 0.12 * cuivre(m, d, v)


def nappe(m, d, v):
    t, f = temps(d), hz(m)
    y = sum(np.sin(TAU * f * h * (1 + q) * t + rng.random() * 6) / h ** 1.5 for h in range(1, 7) for q in (-0.0021, 0.0004, 0.0024))
    return filtre(y, haut=900 + f) * env(len(t), d * 0.4, d * 0.5) * v * 0.3


# --- Percussions ----------------------------------------------------------------------------------
def frappe(f0, f1, chute, d, clic=0.0):
    t = temps(d)
    y = np.sin(TAU * np.cumsum(f1 + (f0 - f1) * np.exp(-t * chute)) / SR) * np.exp(-t * 5 / d)
    return y + clic * filtre(bruit(len(t)), 1200, 5000) * np.exp(-t * 180)


grosse = lambda v=1: frappe(130, 46, 34, 0.32, 0.12) * v
def baguette(v=1):
    t = temps(0.09)
    return (np.sin(TAU * 1650 * t) * 0.6 + np.sin(TAU * 2480 * t) * 0.35 + filtre(bruit(len(t)), 1500, 6000) * 0.3) * np.exp(-t * 75) * v
def grains(v=1, d=0.07):
    n = int(d * SR)
    return filtre(bruit(n), 5200, 12500) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6 * v * 0.5
def charley(v=1, d=0.05):
    t = temps(d)
    return filtre(bruit(len(t)), 7000) * np.exp(-t * 5 / d) * v * 0.45
def balai(v=1, d=0.22):
    n = int(d * SR)
    return filtre(bruit(n), 1800, 9000) * np.sin(np.pi * np.linspace(0, 1, n) ** 0.55) * v * 0.32
def caisse(v=1):
    t = temps(0.2)
    return (filtre(bruit(len(t)), 900, 7000) * np.exp(-t * 26) * 0.6 + np.sin(TAU * 186 * t) * np.exp(-t * 30) * 0.7) * v
def doigts(v=1):
    t = temps(0.16)
    y = filtre(bruit(len(t)), 1500, 3400, 3) * np.exp(-t * 48)
    y[180:] += 0.8 * y[:-180].copy()
    return y * v
conga = lambda f, v=1: (frappe(f * 1.35, f, 60, 0.24) * 0.9 + filtre(bruit(int(0.24 * SR)), 500, 2600) * np.exp(-temps(0.24) * 95) * 0.5) * v

# --- Une bande : on y pose des sons, la fin revient au début ----------------------------------------


class Bande:
    def __init__(self, s, boucle=True):
        self.n, self.boucle = int(round(s * SR)), boucle
        self.sec, self.mouille = np.zeros((self.n, 2)), np.zeros((self.n, 2))

    def pose(self, y, t, pan=0.0, vol=1.0, salle=0.2):
        i = int(t * SR)
        a = (pan + 1) * np.pi / 4
        s = np.stack([y * np.cos(a), y * np.sin(a)], 1) * vol
        if self.boucle:
            k = (i + np.arange(len(s))) % self.n
        else:
            s = s[: max(0, self.n - i)]
            k = i + np.arange(len(s))
        np.add.at(self.sec, k, s)
        np.add.at(self.mouille, k, s * salle)

    def mixe(self, d=1.4, clair=5200, vol=1.0):
        t = temps(d)
        out = self.sec.copy()
        for c in (0, 1):
            r = filtre(bruit(len(t)), 220, clair) * np.exp(-t * 6.5 / d)
            r /= np.sqrt((r**2).sum())
            r[: int(0.012 * SR)] = 0
            w = fftconvolve(self.mouille[:, c], r)
            if self.boucle:
                for k in range(0, len(w), self.n):
                    b = w[k : k + self.n]
                    out[: len(b), c] += b
            else:
                out[:, c] += w[: self.n]
        return out * vol


def note(b, inst, t, m, d, v=0.8, pan=0.0, vol=1.0, salle=0.25):
    b.pose(inst(m, d, v), t + rng.normal(0, 0.004), pan, vol, salle)


# --- Musiques -------------------------------------------------------------------------------------
ACC = {
    "Dm9": (38, [53, 57, 60, 64]), "G13": (43, [53, 59, 64, 69]), "C9": (36, [52, 59, 62, 67]), "A7": (45, [55, 58, 61, 64]), "F7": (41, [52, 57, 60, 64]), "Fm7": (41, [51, 56, 60, 63]), "Bb9": (46, [50, 56, 60, 65]), "Em7": (40, [50, 55, 59, 62]), "C6": (36, [52, 57, 62, 67]),
}
CHANT = [
    [(1, 69, 1), (2, 72, 1), (3, 76, 3), (6, 74, 2)], [(1, 71, 1), (2, 74, 1), (3, 76, 3), (6, 74, 2)], [(0, 74, 3), (3, 71, 2), (5, 67, 3)], [(2, 70, 1), (3, 73, 1), (4, 76, 2), (6, 79, 2)],
    [(0, 77, 3), (3, 76, 2), (5, 72, 3)], [(2, 71, 2), (4, 76, 2), (6, 74, 2)], [(0, 76, 6)], [(4, 79, 1), (5, 81, 1), (6, 79, 1), (7, 76, 1)],
    [(0, 81, 3), (3, 79, 2), (5, 76, 3)], [(0, 80, 3), (3, 79, 2), (5, 75, 3)], [(0, 79, 3), (3, 76, 2), (5, 71, 3)], [(1, 73, 1), (2, 76, 1), (3, 79, 2), (5, 82, 3)],
    [(0, 81, 3), (3, 77, 2), (5, 74, 3)], [(0, 71, 2), (2, 74, 1), (3, 77, 2), (5, 81, 3)], [(0, 79, 4), (4, 76, 1), (5, 74, 1), (6, 72, 2)], [],
]


def apero():
    """Bossa du cabaret, 112 : guitare, contrebasse, vibraphone, puis la flûte."""
    q = 60 / 112 / 2
    suite = ["Dm9", "G13", "C9", "A7", "Dm9", "G13", "C6", "C6", "F7", "Fm7", "Em7", "A7", "Dm9", "G13", "C6", "A7"]
    b = Bande(32 * 8 * q)
    for mes in range(32):
        t0, nom = mes * 8 * q, suite[mes % 16]
        if nom == "Fm7":
            demi = [("Fm7", 0), ("Bb9", 4)]
        else:
            demi = [(nom, 0), (nom, 4)]
        for nom2, pos in demi:
            r, _ = ACC[nom2]
            quinte = r + 7 if r < 43 else r - 5
            note(b, contrebasse, t0 + pos * q, r if pos == 0 or nom == "Fm7" else quinte, 3 * q * 0.95, 0.85, 0, 0.62, 0.05)
            note(b, contrebasse, t0 + (pos + 3) * q, quinte if pos == 0 or nom == "Fm7" else r, q * 0.9, 0.6, 0, 0.55, 0.05)
        for pos in ([0, 3, 6] if mes % 2 == 0 else [1, 4, 7]):
            _, v = ACC[demi[1][0] if pos >= 4 else demi[0][0]]
            for i, m in enumerate(v):
                b.pose(guitare(m, q * (2.6 if pos != 7 else 1.6), 0.5 + 0.12 * rng.random()), t0 + pos * q + i * 0.007, -0.38, 0.3, 0.2)
        for k in range(16):
            b.pose(grains(0.5 + 0.5 * (k % 4 == 0) + 0.2 * (k % 4 == 2)), t0 + k * q / 2, 0.5, 0.34, 0.1)
        for pos in ([0, 3, 6] if mes % 2 == 0 else [2, 5]):
            b.pose(baguette(0.6), t0 + pos * q, 0.24, 0.3, 0.35)
        b.pose(grosse(0.8), t0, 0, 0.4, 0)
        b.pose(grosse(0.6), t0 + 4 * q, 0, 0.34, 0)
        if mes >= 16:
            for pos, f in [(3, 220), (6, 220), (7, 175)] if mes % 2 else [(2, 175), (6, 220), (7, 220)]:
                b.pose(conga(f, 0.7), t0 + pos * q, -0.5, 0.3, 0.2)
        for pos, m, d in CHANT[mes % 16]:
            if mes < 16:
                note(b, vibra, t0 + pos * q, m, d * q, 0.72, 0.22, 0.34, 0.4)
            else:
                note(b, flute, t0 + pos * q, m, d * q * 0.95, 0.7, 0.16, 0.26, 0.5)
                if d >= 3:
                    note(b, vibra, t0 + (pos + 1.5) * q, m - 3 if mes % 4 else m - 5, q, 0.4, 0.5, 0.2, 0.5)
    return b.mixe(1.3)


def suspense():
    """Sur la pointe des pieds, 126, en swing : claquements de doigts, pizzicati, clarinette."""
    q = 60 / 126
    s = lambda x: (int(x) + (0.64 if x % 1 else 0)) * q
    b = Bande(16 * 4 * q)
    marche = [[36, 43, 42, 41], [39, 38, 37, 43], [36, 43, 42, 41], [39, 41, 42, 43], [41, 48, 47, 46], [44, 43, 42, 41], [36, 43, 42, 41], [39, 38, 37, 43], [44, 43, 42, 41], [43, 42, 41, 39], [44, 43, 42, 41], [43, 47, 50, 43], [36, 43, 42, 41], [39, 38, 37, 43], [44, 44, 43, 43], [36, 48, 43, 31]]
    theme = {0: [(0, 72, 0.4), (0.5, 71, 0.4), (1, 72, 0.9), (2.5, 75, 0.4), (3, 74, 0.8)], 1: [(0.5, 72, 0.4), (1, 67, 1.4)], 2: [(0, 72, 0.4), (0.5, 71, 0.4), (1, 72, 0.9), (2.5, 78, 0.4), (3, 77, 0.8)], 3: [(0.5, 75, 0.4), (1, 72, 1.4)], 4: [(0, 77, 0.4), (0.5, 76, 0.4), (1, 77, 0.9), (2.5, 80, 0.4), (3, 79, 0.8)], 5: [(0.5, 77, 0.4), (1, 74, 1.4)], 6: [(0, 72, 0.4), (0.5, 71, 0.4), (1, 72, 0.9), (2.5, 75, 0.4), (3, 74, 0.8)], 7: [(0, 72, 0.4), (1, 67, 0.4), (2, 63, 1.2)]}
    for mes in range(16):
        t0 = mes * 4 * q
        for k, m in enumerate(marche[mes]):
            note(b, contrebasse, t0 + k * q, m, q * 0.85, 0.85, 0, 0.46, 0.05)
        for k in (1, 3):
            b.pose(doigts(0.9), t0 + k * q, 0.3, 0.5, 0.4)
        for k in range(4):
            b.pose(balai(0.5, 0.2), t0 + k * q, -0.3, 0.3, 0.1)
            b.pose(charley(0.4), t0 + s(k + 0.5), -0.3, 0.2, 0.1)
            b.pose(baguette(0.35 if k % 2 else 0.5), t0 + k * q, 0.55, 0.14, 0.2)
        if 8 <= mes < 12:
            for k in range(8):
                note(b, pizz, t0 + s(k / 2), marche[mes][k // 2] + 24 + (12 if k % 2 else 0), 0.3, 0.5 + 0.1 * (mes - 8), -0.4 + 0.1 * k, 0.46, 0.3)
        elif mes % 2:
            for k, m in ((2.5, 67), (3, 70), (3.5, 75)):
                note(b, pizz, t0 + s(k), m, 0.3, 0.6, -0.4, 0.42, 0.35)
        for k, m, d in theme.get(mes if mes < 8 else mes - 8 if mes >= 12 else -1, []):
            note(b, clarinette if mes < 8 else bouchee, t0 + s(k), m - (12 if mes < 8 else 0), d * q, 0.7, 0.2, 0.44, 0.35)
    return b.mixe(1.0)


def nuage():
    """Très tard, 72 : piano électrique, caisse molle, craquements, et l'eau autour."""
    q = 60 / 72
    s = lambda x: (int(x * 2) / 2 + (0.5 * 0.2 if int(x * 2) % 2 else 0)) * q
    b = Bande(20 * 4 * q)
    acc = [(37, [53, 56, 60, 63]), (36, [52, 58, 63, 67]), (41, [51, 56, 60, 67]), (39, [54, 58, 61, 65]), (37, [53, 56, 60, 63]), (36, [52, 58, 63, 67]), (41, [51, 55, 60, 65]), (44, [54, 58, 60, 65])]
    chants = {2: [(1, 72, 1), (2, 75, 0.5), (2.5, 77, 1.5)], 3: [(1.5, 75, 0.5), (2, 72, 2)], 6: [(0.5, 79, 0.5), (1, 77, 1), (2.5, 75, 0.5), (3, 72, 1)], 7: [(1, 70, 0.5), (1.5, 72, 2)], 10: [(1, 84, 1), (2, 82, 0.5), (2.5, 79, 1.5)], 11: [(1.5, 77, 0.5), (2, 75, 2)], 13: [(0.5, 79, 0.5), (1, 82, 0.5), (1.5, 79, 1), (3, 75, 1)], 14: [(0, 77, 2)], 15: [(2, 72, 0.5), (2.5, 75, 0.5), (3, 77, 1)], 18: [(1, 72, 1), (2, 75, 0.5), (2.5, 77, 1.5)], 19: [(1, 72, 3)]}
    for mes in range(20):
        t0, (r, v) = mes * 4 * q, acc[mes % 8]
        for i, m in enumerate(v):
            note(b, rhodes, t0 + i * 0.022, m, 2.4 * q, 0.55, -0.25 + i * 0.16, 0.34, 0.4)
            if mes % 2:
                note(b, rhodes, t0 + s(2.5) + i * 0.012, m, 1.3 * q, 0.4, -0.25 + i * 0.16, 0.3, 0.4)
        note(b, contrebasse, t0, r, 1.9 * q, 0.8, 0, 0.42, 0.02)
        note(b, contrebasse, t0 + s(2.5), r + (7 if mes % 2 else 0), 1.1 * q, 0.65, 0, 0.38, 0.02)
        if not 8 <= mes < 10:
            for k in (0, 2.5) if mes % 2 == 0 else (0, 1.5, 2.5):
                b.pose(filtre(grosse(0.9), haut=900), t0 + s(k), 0, 0.45, 0)
            for k in (1, 3):
                b.pose(filtre(caisse(0.7), haut=3400), t0 + k * q + 0.018, 0.05, 0.42, 0.3)
            for k in range(8):
                b.pose(filtre(charley(0.6 if k % 2 == 0 else 0.35, 0.06), haut=8200), t0 + s(k / 2), 0.3, 0.32, 0.05)
        for k, m, d in chants.get(mes, []):
            note(b, vibra if mes < 10 else guitare, t0 + s(k), m - (0 if mes < 10 else 12), max(0.6, d * q), 0.55, 0.35, 0.34, 0.75)
    out = b.mixe(2.2, 3600)
    # Le vieux disque : il ondule un peu, il craque, et il n'a plus d'aigus.
    n = len(out)
    t = np.arange(n)
    tours = 14
    d = t + 20 * np.sin(TAU * tours * t / n) + 5 * np.sin(TAU * tours * 7 * t / n)
    out = np.stack([np.interp(d % n, np.arange(n + 1), np.append(out[:, c], out[0, c])) for c in (0, 1)], 1)
    out = filtre(np.concatenate([out[-SR:], out]).T, haut=5200).T[SR:]
    craque = np.zeros(n)
    for i in rng.integers(0, n - 200, int(n / SR * 7)):
        craque[i : i + 60] += rng.normal() * np.exp(-np.arange(60) / 9)
    out += (filtre(craque, 800, 6000) * 0.05 + filtre(bruit(n), 300, 5000) * 0.0022)[:, None]
    return grillons(out, 0.012)


def grillons(out, vol):
    n = len(out)
    for f, pan, periode in ((3900, 0.15, 1.37), (4350, 0.85, 1.9)):
        for t0 in np.arange(0.3, n / SR - 0.6, periode):
            t = temps(0.42)
            y = np.sin(TAU * f * t) * np.maximum(0, np.sin(TAU * 24 * t)) ** 2 * env(len(t), 0.05, 0.15) * vol
            i = int((t0 + rng.random() * 0.12) * SR)
            out[i : i + len(y), 0] += y[: n - i] * (1 - pan)
            out[i : i + len(y), 1] += y[: n - i] * pan
    return out


def velours():
    """La dernière danse, 84 : piano électrique, balais, trompette bouchée."""
    q = 60 / 84
    b = Bande(16 * 4 * q)
    acc = [(39, [55, 58, 62, 65]), (36, [52, 58, 61, 67]), (41, [56, 60, 63, 67]), (46, [56, 60, 62, 67]), (43, [53, 58, 62, 65]), (36, [52, 58, 63, 67]), (41, [56, 60, 63, 67]), (46, [56, 59, 62, 67]), (44, [55, 60, 63, 67]), (44, [56, 59, 63, 66]), (43, [55, 58, 62, 65]), (36, [52, 58, 61, 67]), (41, [56, 60, 63, 67]), (46, [56, 60, 62, 67]), (39, [55, 60, 62, 65]), (46, [56, 59, 62, 67])]
    chant = {0: [(1, 70, 0.66), (1.66, 74, 0.34), (2, 77, 2)], 1: [(0.66, 76, 0.34), (1, 73, 1), (2.66, 70, 0.34), (3, 67, 1)], 2: [(0, 72, 2.4), (3, 75, 0.66), (3.66, 74, 0.34)], 3: [(0, 72, 1), (1, 70, 2.5)], 4: [(1, 74, 0.66), (1.66, 77, 0.34), (2, 82, 2)], 5: [(0.66, 79, 0.34), (1, 76, 1), (2, 75, 1.6)], 6: [(0, 72, 1.6), (2, 75, 0.66), (2.66, 77, 1.2)], 7: [(0, 74, 3)], 8: [(0, 79, 2), (2.66, 77, 0.34), (3, 75, 1)], 9: [(0, 78, 2), (2.66, 75, 0.34), (3, 71, 1)], 10: [(0, 74, 1.6), (2, 77, 1), (3, 82, 1)], 11: [(0, 79, 1), (1.66, 76, 0.34), (2, 73, 1.6)], 12: [(0, 72, 1), (1, 75, 0.66), (1.66, 77, 0.34), (2, 80, 1.6)], 13: [(0, 79, 1), (1, 74, 2)], 14: [(0, 75, 3.4)]}
    for mes in range(16):
        t0, (r, v) = mes * 4 * q, acc[mes]
        note(b, contrebasse, t0, r, 1.9 * q, 0.8, 0, 0.6, 0.05)
        note(b, contrebasse, t0 + 2 * q, r + (7 if r < 43 else -5), 1.6 * q, 0.7, 0, 0.55, 0.05)
        note(b, contrebasse, t0 + 3.66 * q, r + 2, 0.3 * q, 0.45, 0, 0.5, 0.05)
        for i, m in enumerate(v):
            note(b, rhodes, t0 + i * 0.018, m, 1.9 * q, 0.5, -0.3 + i * 0.15, 0.24, 0.35)
            note(b, rhodes, t0 + 2.66 * q + i * 0.012, m, 1.1 * q, 0.34, -0.3 + i * 0.15, 0.22, 0.35)
        for k in range(4):
            b.pose(balai(0.5, q * 0.9), t0 + k * q, 0.3, 0.3, 0.15)
            if k % 2:
                b.pose(balai(1.0, 0.1), t0 + k * q, 0.2, 0.42, 0.2)
                b.pose(charley(0.3), t0 + (k + 0.66) * q, 0.4, 0.2, 0.1)
        b.pose(grosse(0.5), t0, 0, 0.4, 0)
        for k, m, d in chant.get(mes, []):
            note(b, bouchee, t0 + k * q, m, d * q * 0.94, 0.62, 0.14, 0.36, 0.55)
    return b.mixe(1.8, 4200)


def lagune():
    """Rien ne bouge : une nappe qui respire, des gouttes, les grillons."""
    b = Bande(60)
    for i, acc in enumerate([[50, 57, 62, 66, 69], [47, 54, 62, 66, 71], [43, 55, 59, 62, 69], [45, 52, 59, 64, 69], [50, 57, 61, 66, 73], [43, 54, 59, 62, 66]]):
        for k, m in enumerate(acc):
            b.pose(nappe(m, 13.5, 0.7), i * 10, -0.6 + k * 0.3, 0.3, 0.6)
        for _ in range(3):
            b.pose(vibra(int(rng.choice(acc)) + 24, 1, 0.3), i * 10 + rng.random() * 9, rng.random() * 1.4 - 0.7, 0.16, 1.4)
    for _ in range(16):
        t = temps(0.2)
        f = 700 + rng.random() * 900
        b.pose(np.sin(TAU * np.cumsum(f * (1 + 1.6 * t / 0.2)) / SR) * np.exp(-t * 26), rng.random() * 59, rng.random() * 1.6 - 0.8, 0.07, 1.6)
    out = b.mixe(3.4, 3800)
    n = len(out)
    t = np.arange(n) / SR
    out += (filtre(bruit(n), 120, 700) * (0.5 + 0.5 * np.sin(TAU * t / 7.5)) * 0.02)[:, None]
    return grillons(out, 0.02)


# --- Bruits ---------------------------------------------------------------------------------------
def court(s, f, salle=0.9, d=0.9, clair=6000):
    b = Bande(s, False)
    f(b)
    return b.mixe(d, clair)


def verre_(f, d, v):
    t = temps(d)
    return sum(a * np.sin(TAU * f * r * t + rng.random() * 6) * np.exp(-t * k) for r, a, k in ((1, 1, 6), (2.32, 0.6, 9), (4.25, 0.35, 14), (6.63, 0.2, 20), (9.4, 0.1, 30))) * v


def glissando(f0, f1, d, courbe=1.0):
    t = temps(d)
    return np.sin(TAU * np.cumsum(f0 + (f1 - f0) * (t / d) ** courbe) / SR)


def balaye(f0, f1, d, q=0.5):
    """Un bruit dont la couleur se déplace : du vent, un tissu, une main."""
    n, out, pas = int(d * SR), None, 512
    x, out = bruit(n), np.zeros(n)
    fen = np.hanning(pas * 2)
    for i in range(0, n - pas * 2, pas):
        f = f0 * (f1 / f0) ** (i / n)
        out[i : i + pas * 2] += filtre(x[i : i + pas * 2], f * (1 - q / 2), f * (1 + q)) * fen
    return out


def s_tic(b): b.pose(baguette(1), 0, 0, 0.9, 0.3)
def s_pop(b):
    b.pose(glissando(320, 980, 0.07, 0.6) * env(int(0.07 * SR), 0.004, 0.04), 0, 0, 0.8, 0.15)
def s_glisse(b):
    y = balaye(500, 4200, 0.36)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 2, 0, 0, 1.6, 0.2)
def s_carte(b):
    b.pose(frappe(190, 90, 50, 0.16, 0.4), 0.05, 0, 0.8, 0.25)
    y = balaye(1500, 5000, 0.1)
    b.pose(y * env(len(y), 0.03, 0.05), 0, 0, 0.8, 0.1)
def s_bon(b):
    for i, m in enumerate((76, 81, 88)):
        b.pose(vibra(m, 0.3, 0.8), i * 0.085, -0.2 + i * 0.2, 0.55, 0.5)
def s_faux(b):
    for i, m in enumerate((51, 45)):
        b.pose(bouchee(m + 12, 0.2 + 0.2 * i, 0.9) + 0.5 * cuivre(m, 0.2 + 0.2 * i, 0.8), i * 0.2, 0, 0.75, 0.25)
def s_trinque(b):
    b.pose(verre_(1980, 1.3, 0.5), 0, -0.3, 0.7, 0.7)
    b.pose(verre_(2350, 1.4, 0.5), 0.012, 0.3, 0.7, 0.7)
    b.pose(verre_(2620, 0.8, 0.2), 0.13, 0, 0.5, 0.7)
    for k in range(5):
        b.pose(glissando(700, 1500, 0.05) * env(1600, 0.01, 0.03), 0.3 + rng.random() * 0.5, 0, 0.08, 0.5)
def s_glou(b):
    for i in range(4):
        y = glissando(190 + i * 14, 430 + i * 20, 0.13, 1.6)
        b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.7, i * 0.42, 0, 0.75, 0.12)
        b.pose(filtre(bruit(3000), 300, 1400) * np.hanning(3000), i * 0.42 + 0.1, 0, 0.12, 0.1)
    b.pose(verre_(2300, 0.5, 0.2), 1.75, 0.2, 0.5, 0.4)
def s_applaudit(b):
    for _ in range(420):
        t = temps(0.05)
        c = filtre(bruit(len(t)), 700 + rng.random() * 700, 2200 + rng.random() * 2400) * np.exp(-t * (90 + rng.random() * 60))
        at = rng.beta(1.3, 2.0) * 2.5
        b.pose(c, at, rng.random() * 1.8 - 0.9, 0.24 * (0.4 + rng.random() * 0.6), 0.35)
def s_hoquet(b):
    t = temps(0.16)
    f = 300 + 520 * np.clip(t / 0.05, 0, 1) - 260 * np.clip((t - 0.07) / 0.06, 0, 1)
    y = sum(np.sin(k * TAU * np.cumsum(f) / SR) / k for k in range(1, 9))
    y = filtre(y, 500, 1300) * 1.3 + filtre(y, 2000, 3300) * 0.7
    b.pose(y * env(len(t), 0.012, 0.05), 0, 0, 0.75, 0.3)
def s_casse(b):
    b.pose(filtre(bruit(9000), 2500, 12000) * np.exp(-np.arange(9000) / 900), 0, 0, 0.5, 0.4)
    for _ in range(26):
        b.pose(verre_(1800 + rng.random() * 4200, 0.4, 0.3 * rng.random()), rng.random() ** 2 * 0.55, rng.random() * 1.6 - 0.8, 0.5, 0.4)
def s_boum(b):
    b.pose(frappe(170, 32, 9, 1.3, 0.5), 0, 0, 1.3, 0.4)
    y = filtre(bruit(int(1.4 * SR)), haut=1400) * np.exp(-temps(1.4) * 4.6)
    b.pose(y, 0, 0, 0.9, 0.6)
    for _ in range(14):
        b.pose(frappe(300 + rng.random() * 500, 200, 50, 0.08, 0.3), 0.3 + rng.random() * 0.8, rng.random() * 1.6 - 0.8, 0.16, 0.4)
def s_roule(b):
    t = 0.0
    while t < 1.35:
        b.pose(caisse(0.25 + 0.6 * t / 1.35), t, 0.05, 0.42, 0.25)
        t += 0.043 + rng.random() * 0.006
def s_revele(b):
    y = filtre(bruit(int(1.3 * SR)), 4500) * np.exp(-temps(1.3) * 4)
    b.pose(y, 0, 0, 0.26, 0.4)
    b.pose(grosse(1), 0, 0, 0.7, 0.1)
    for m in (60, 67, 72, 76):
        b.pose(cuivre(m, 0.24, 0.9), 0, (m - 68) / 14, 0.4, 0.45)
def s_gagne(b):
    q = 0.14
    for k, ms, d in ((0, (67, 72, 76), 0.12), (1, (67, 72, 76), 0.12), (2, (67, 72, 76), 0.12), (3, (69, 74, 77), 0.26), (5, (71, 74, 79), 0.12), (6, (72, 76, 84), 0.75)):
        for m in ms:
            b.pose(cuivre(m, d, 0.95), k * q, (m - 74) / 20, 0.36, 0.4)
        b.pose(contrebasse(36 if k != 5 else 43, 0.3, 0.9), k * q, 0, 0.7, 0.05)
    b.pose(filtre(bruit(int(1.4 * SR)), 5000) * np.exp(-temps(1.4) * 3.4), 6 * q, 0, 0.25, 0.4)
    for i, m in enumerate((84, 88, 91, 96)):
        b.pose(vibra(m, 0.4, 0.6), (6 + i * 0.5) * q, 0.4, 0.3, 0.6)
def s_perdu(b):
    # Le trombone de tous les malheurs.
    for i, (m, d) in enumerate(((58, 0.34), (57, 0.34), (56, 0.34), (55, 1.1))):
        t = temps(d + 0.1)
        y = cuivre(m, d, 0.9)
        if i == 3:
            y = souffle_(m, d, 0.9, [1 / (k + 1) ** 0.72 for k in range(16)], 0.01, 5.6, 0.028, 0.03) * 0.5
        ouvre = 0.5 + 0.5 * np.sin(np.pi * np.clip(t[: len(y)] / d, 0, 1))
        b.pose(filtre(y, 250, 900) + filtre(y, 900, 2600) * ouvre, i * 0.4, 0, 1.0, 0.35)
def s_taffe(b):
    y = balaye(900, 2600, 1.2, 0.8)
    b.pose(y * np.linspace(0.2, 1, len(y)) * env(len(y), 0.2, 0.12), 0, 0, 0.7, 0.2)
    for _ in range(26):
        b.pose(filtre(bruit(500), 2500, 9000) * np.exp(-np.arange(500) / 60), rng.random() * 1.15, rng.random() - 0.5, 0.16 * rng.random(), 0.1)
    y = balaye(1500, 480, 2.0, 0.9)
    b.pose(y * env(len(y), 0.12, 1.5), 1.75, 0, 0.8, 0.5)
def s_secoue(b):
    for k in range(3):
        b.pose(grains(1.0, 0.1), k * 0.055, 0, 0.7, 0.15)
        b.pose(verre_(2600 + rng.random() * 1500, 0.16, 0.4), k * 0.055 + 0.02, 0, 0.4, 0.2)
def s_papier(b):
    for _ in range(46):
        n = int(rng.integers(300, 1500))
        b.pose(filtre(bruit(n), 1500, 9500) * np.hanning(n), rng.random() * 0.75, rng.random() - 0.5, 0.36 * rng.random() ** 2, 0.15)
    y = balaye(1800, 3800, 0.5)
    b.pose(y * np.hanning(len(y)), 0.2, 0, 0.7, 0.2)
def s_inspire(b):
    y = balaye(300, 1100, 4.3, 0.9)
    b.pose(y * np.linspace(0.1, 1, len(y)) ** 1.4 * env(len(y), 0.8, 0.5), 0, 0, 0.4, 0.4)
    for m in (57, 62, 66, 69):
        t = temps(4.8)
        b.pose(filtre(nappe(m, 4.8, 0.7), haut=1500) * np.linspace(0.2, 1, len(t)), 0, (m - 63) / 12, 0.3, 0.5)
def s_expire(b):
    y = balaye(1000, 260, 5.2, 0.9)
    b.pose(y * np.linspace(1, 0.1, len(y)) ** 1.6 * env(len(y), 0.5, 1.5), 0, 0, 0.42, 0.4)
    for m in (50, 57, 62, 66):
        t = temps(5.6)
        b.pose(nappe(m, 5.6, 0.7) * np.linspace(1, 0.2, len(t)), 0, (m - 58) / 12, 0.3, 0.5)
def s_verse(b):
    y = balaye(700, 2400, 1.0, 0.7)
    b.pose(y * env(len(y), 0.1, 0.3), 0, 0, 0.4, 0.2)
    for k in range(13):
        d = 0.05 + rng.random() * 0.03
        y = glissando(350 + k * 45, 620 + k * 62, d)
        b.pose(y * np.hanning(len(y)), 0.05 + k * 0.07 + rng.random() * 0.02, rng.random() * 0.4 - 0.2, 0.4, 0.2)
def s_gong(b):
    t = temps(1.6)
    y = sum(a * np.sin(TAU * f * t) * np.exp(-t * k) for f, a, k in ((523, 1, 3.4), (1046, 0.5, 5), (1310, 0.35, 6), (2090, 0.2, 9), (2790, 0.1, 14)))
    b.pose(y * env(len(t), 0.002, 0.4), 0, 0, 0.5, 0.4)
def s_craie(b):
    n = int(0.17 * SR)
    b.pose(filtre(bruit(n), 1700, 5200) * np.hanning(n) * (0.7 + 0.3 * np.sin(np.arange(n) / 60)), 0, 0, 0.8, 0.08)


# --- Vents : une petite trompette de chair -----------------------------------------------------------
def vent(points, d, serre=0.4, mou=0.05, eau=0.0, air=0.05, boite=(320, 900, 1900), hache=0.0, porte=None):
    """Deux lèvres battent. `points` : (moment 0..1, hauteur) ; `serre` : brillant ; `mou` : tremblé ;
    `eau` : gargouillis ; `hache` : coups par seconde ; `porte` : l'allure du volume."""
    n = int(d * SR)
    u = np.linspace(0, 1, n)
    f = np.interp(u, *zip(*points))
    # La hauteur hésite, lentement puis vite.
    doux = lambda q: np.interp(np.arange(n), np.linspace(0, n, max(3, int(d * q))), rng.normal(0, 1, max(3, int(d * q))))
    f = f * np.exp(mou * doux(9) + mou * 0.7 * doux(38))
    ph = np.cumsum(f) / SR
    k = np.floor(ph).astype(int)
    q = ph - k
    # Chaque battement a sa force : c'est ce qui le rend vivant.
    coups = np.clip(1 + (0.14 + eau * 0.7) * rng.normal(0, 1, k[-1] + 2), 0, 2)[k]
    ouvre = np.where(q < serre, np.sin(np.pi * q / serre) ** 2, 0) * coups
    x = np.diff(ouvre, prepend=0) * SR / 900 + 0.5 * (ouvre - ouvre.mean())
    x += air * bruit(n) * (0.25 + ouvre)
    y = 0.35 * filtre(x, 45, 260) + sum(a * filtre(x, c * 0.72, c * 1.35) for a, c in zip((1.0, 0.75, 0.4), boite))
    if eau:
        for _ in range(int(eau * 60 * d)):
            i = int(rng.random() * (n - 1400))
            b = np.hanning(1200) * np.sin(TAU * np.cumsum(np.linspace(260, 900 + rng.random() * 700, 1200)) / SR)
            y[i : i + 1200] += b * rng.random() * 0.7 * eau
    if hache:
        y = y * (0.08 + 0.92 * (np.sin(TAU * hache * d * u ** 1.12) > -0.35))
    v = np.interp(u, *zip(*(porte or ((0, 0), (0.03, 1), (0.7, 0.8), (1, 0)))))
    y = np.tanh(1.7 * y / (np.abs(y).max() + 1e-9)) * v
    return y * env(n, 0.006, 0.03)


def s_pet_trompette(b): b.pose(vent(((0, 170), (0.15, 235), (0.75, 215), (1, 150)), 0.95, 0.3, 0.02, boite=(620, 1300, 2600)), 0, 0, 0.8, 0.12)
def s_pet_tuba(b): b.pose(vent(((0, 62), (0.2, 74), (0.8, 58), (1, 44)), 1.5, 0.5, 0.03, boite=(190, 480, 1000)), 0, 0, 0.9, 0.18)
def s_pet_rafale(b): b.pose(vent(((0, 120), (0.5, 132), (1, 96)), 1.35, 0.36, 0.05, hache=11, air=0.09), 0, 0, 0.8, 0.12)
def s_pet_timide(b): b.pose(vent(((0, 330), (0.4, 420), (1, 560)), 0.5, 0.26, 0.03, air=0.12, boite=(900, 1700, 3100), porte=((0, 0), (0.2, 0.55), (0.6, 0.5), (1, 0))), 0.05, 0, 0.5, 0.1)
def s_pet_mouille(b): b.pose(vent(((0, 96), (0.3, 118), (0.7, 84), (1, 70)), 1.25, 0.42, 0.12, eau=0.75, air=0.14, boite=(280, 760, 1500)), 0, 0, 0.85, 0.12)
def s_pet_ballon(b): b.pose(vent(((0, 300), (0.35, 460), (0.6, 390), (0.85, 620), (1, 240)), 1.7, 0.24, 0.05, air=0.2, boite=(820, 1900, 3300), porte=((0, 0), (0.03, 0.8), (0.9, 0.9), (1, 0))), 0, 0, 0.6, 0.12)
def s_pet_question(b): b.pose(vent(((0, 118), (0.45, 112), (0.75, 170), (1, 265)), 0.8, 0.35, 0.03, porte=((0, 0), (0.05, 0.8), (0.8, 1), (1, 0))), 0, 0, 0.8, 0.12)
def s_pet_moteur(b):
    for i, d in enumerate((0.26, 0.3, 1.25)):
        b.pose(vent(((0, 52 + i * 8), (0.3, 88 + i * 14), (1, 66 + i * 12)), d, 0.45, 0.06, air=0.1, boite=(230, 640, 1300)), (0, 0.36, 0.76)[i], 0, 0.85, 0.12)
def s_pet_fantome(b):
    n = int(2.1 * SR)
    y = balaye(1500, 620, 2.1, 0.8) * np.sin(np.pi * np.linspace(0, 1, n) ** 0.6)
    b.pose(y, 0, 0, 0.55, 0.3)
    b.pose(vent(((0, 80), (1, 60)), 0.22, 0.4, 0.05), 1.85, 0, 0.4, 0.3)
def s_pet_cathedrale(b): b.pose(vent(((0, 70), (0.2, 96), (0.8, 82), (1, 50)), 1.3, 0.45, 0.03, boite=(240, 620, 1400)), 0, 0, 0.7, 2.6)
def s_pet_canard(b):
    for i, (t, f) in enumerate(((0, 205), (0.2, 190), (0.4, 240), (0.72, 170))):
        b.pose(vent(((0, f * 0.8), (0.3, f * 1.15), (1, f * 0.85)), 0.15 if i < 3 else 0.3, 0.2, 0.02, boite=(980, 1350, 2700)), t, 0, 0.75, 0.12)
def s_pet_bouquet(b):
    b.pose(vent(((0, 110), (0.3, 160), (1, 90)), 0.5, 0.36, 0.05), 0, -0.2, 0.7, 0.2)
    b.pose(vent(((0, 150), (1, 230)), 0.3, 0.3, 0.05), 0.55, 0.2, 0.7, 0.2)
    b.pose(vent(((0, 95), (0.2, 130), (0.6, 88), (0.85, 104), (1, 40)), 2.3, 0.46, 0.08, eau=0.3, air=0.12, boite=(230, 640, 1500)), 0.92, 0, 1.0, 0.35)
    b.pose(frappe(90, 34, 8, 0.9, 0.2), 0.92, 0, 0.5, 0.3)
def s_pet_court(b): b.pose(vent(((0, 125), (0.4, 165), (1, 105)), 0.3, 0.34, 0.04), 0, 0, 0.8, 0.1)

# --- De quoi les couvrir -------------------------------------------------------------------------
def s_tonnerre(b):
    n = int(3.6 * SR)
    t = temps(3.6)
    gronde = filtre(bruit(n), 28, 240) * np.exp(-t * 0.7) * (0.55 + 0.45 * np.abs(np.interp(np.arange(n), np.linspace(0, n, 34), rng.normal(0, 1.2, 34))))
    b.pose(gronde * env(n, 0.02, 1.0), 0, 0, 5.0, 0.3)
    b.pose(filtre(bruit(9000), 600, 7000) * np.exp(-np.arange(9000) / 1300), 0, -0.2, 0.8, 0.8)
def s_train(b):
    n = int(3.6 * SR)
    b.pose(filtre(bruit(n), 60, 420) * env(n, 0.5, 0.9), 0, 0, 1.6, 0.2)
    for k in range(13):
        for d in (0, 0.075):
            b.pose(frappe(210, 95, 40, 0.1, 0.7), 0.08 + k * 0.262 + d, -0.8 + k * 0.13, 0.75, 0.2)
    for m in (68, 71, 74, 78):
        b.pose(souffle_(m, 1.1, 0.6, [1, 0.5, 0.35, 0.2], 0.12, 5, 0.004, 0.08), 0.35, 0.1, 0.24, 0.5)
def s_marteau(b):
    for k in range(38):
        b.pose(frappe(150, 62, 60, 0.075, 1.1), k * 0.083 + rng.random() * 0.006, 0.1, 0.9, 0.12)
        b.pose(filtre(bruit(1500), 1800, 6500) * np.exp(-np.arange(1500) / 260), k * 0.083, -0.1, 0.35, 0.1)
def s_avion(b):
    n = int(3.8 * SR)
    b.pose(balaye(900, 260, 3.8, 0.9) * env(n, 1.0, 1.5), 0, 0, 2.0, 0.2)
    t = temps(3.8)
    y = sum(np.sin(TAU * np.cumsum(h * (128 - 38 / (1 + np.exp(-(t - 1.9) * 3)))) / SR) / h for h in range(1, 8))
    b.pose(y * env(n, 1.0, 1.5), 0, 0, 0.34, 0.2)
# --- Astérion et ses affaires ------------------------------------------------------------------------
def s_meuh(b):
    d = 1.7
    t = temps(d)
    u = t / d
    f = np.interp(u, (0, 0.18, 0.7, 1), (92, 128, 118, 84)) * (1 + 0.012 * np.sin(TAU * 5.5 * t))
    x = sum(np.sin(h * TAU * np.cumsum(f) / SR + rng.random()) / h ** 0.7 for h in range(1, 26))
    bouche_ = np.clip((u - 0.12) * 5, 0, 1)
    y = filtre(x, 180, 330) * 1.2 + (filtre(x, 480, 760) * 1.0 + filtre(x, 1500, 2300) * 0.3) * bouche_ + 0.03 * filtre(bruit(len(t)), 500, 3000)
    b.pose(y * env(len(t), 0.12, 0.35), 0, 0, 0.5, 0.4)
def s_sabots(b):
    for k in range(4):
        b.pose(frappe(620 if k % 2 else 520, 330, 70, 0.07, 0.5), k * 0.13, 0.2 * (-1) ** k, 0.6, 0.35)
def s_photo(b):
    b.pose(filtre(bruit(700), 1800, 9000) * np.exp(-np.arange(700) / 120), 0, 0, 0.7, 0.2)
    b.pose(filtre(bruit(1500), 900, 5000) * np.exp(-np.arange(1500) / 200), 0.09, 0, 0.6, 0.2)
    b.pose(glissando(5200, 9500, 0.7) * env(int(0.7 * SR), 0.05, 0.6), 0.12, 0, 0.03, 0.3)
def s_sonnerie(b):
    for k in range(2):
        t = temps(0.55)
        y = (np.sin(TAU * 1180 * t) + np.sin(TAU * 1490 * t) + 0.4 * np.sin(TAU * 2960 * t)) * (0.5 + 0.5 * np.sign(np.sin(TAU * 19 * t)))
        b.pose(y * env(len(t), 0.004, 0.12), k * 0.85, 0.2, 0.3, 0.4)
def s_gonfle(b):
    y = balaye(700, 1500, 0.34, 0.9)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.6, 0, 0, 0.55, 0.1)
    b.pose(glissando(420, 700, 0.3) * env(int(0.3 * SR), 0.05, 0.1), 0.02, 0, 0.08, 0.1)
def s_trappe(b):
    b.pose(caisse(0.9), 0, 0, 0.6, 0.3)
    y = glissando(900, 130, 0.75, 0.8)
    b.pose(y * env(len(y), 0.02, 0.2), 0.08, 0, 0.35, 0.5)
    b.pose(frappe(120, 45, 20, 0.4, 0.3), 0.88, 0, 0.9, 0.3)


def danse():
    """La danse du Minotaure, 124 : disco, et c'est lui qui fait la basse."""
    q = 60 / 124 / 2
    b = Bande(8 * 8 * q)
    basse = [(33, 45), (33, 45), (29, 41), (31, 43), (33, 45), (33, 45), (38, 50), (28, 40)]
    accords = [[57, 60, 64, 67], [57, 60, 64, 67], [57, 60, 65, 69], [59, 62, 67, 71], [57, 60, 64, 67], [57, 60, 64, 67], [57, 62, 65, 69], [56, 59, 64, 68]]
    air = [[(0, 76, 1), (1, 76, 1), (3, 74, 1), (4, 72, 1), (6, 69, 2)], [(2, 72, 1), (3, 74, 1), (4, 76, 2), (6, 72, 1)], [(0, 77, 1), (1, 77, 1), (3, 76, 1), (4, 74, 1), (6, 72, 2)], [(1, 71, 1), (2, 74, 1), (4, 79, 3)], [(0, 81, 1), (1, 81, 1), (3, 79, 1), (4, 76, 1), (6, 72, 2)], [(2, 72, 1), (3, 74, 1), (4, 76, 2), (6, 81, 1)], [(0, 77, 1), (2, 81, 1), (4, 77, 1), (5, 76, 1), (6, 74, 2)], [(0, 76, 1), (2, 80, 1), (4, 83, 3)]]
    for mes in range(8):
        t0 = mes * 8 * q
        for k in range(8):
            t = t0 + k * q
            f = hz(basse[mes][k % 2] + 12)
            b.pose(vent(((0, f), (0.8, f), (1, f * 0.94)), q * 0.8, 0.42, 0.008, air=0.04, boite=(260, 620, 1500)), t, 0, 0.42, 0.05)
            if k % 2 == 0:
                b.pose(grosse(1.0), t, 0, 0.85, 0.02)
            else:
                b.pose(charley(1.0, 0.13), t, 0.25, 0.55, 0.08)
                for i, m in enumerate(accords[mes]):
                    b.pose(guitare(m + 12, 0.09, 0.7), t + i * 0.002, -0.45, 0.24, 0.15)
            if k % 4 == 2:
                b.pose(doigts(1.0), t, 0.05, 0.75, 0.4)
                b.pose(caisse(0.7), t, 0, 0.4, 0.2)
            b.pose(charley(0.4), t + q / 2, 0.3, 0.3, 0.05)
        for pos, m, d in air[mes]:
            note(b, cuivre, t0 + pos * q, m, d * q * 0.85, 0.8, 0.15, 0.5, 0.35)
            note(b, cuivre, t0 + pos * q, m - 12, d * q * 0.85, 0.6, -0.15, 0.34, 0.35)
    return b.mixe(1.0)


# --- La bombe, le buffet, les gorgées ------------------------------------------------------------------
def s_gorgee(b):
    y = glissando(210, 520, 0.13, 1.7)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.7, 0, 0, 0.85, 0.12)
    y = glissando(170, 300, 0.07, 1.2)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))), 0.15, 0, 0.45, 0.12)
    b.pose(filtre(bruit(3000), 300, 1400) * np.hanning(3000), 0.08, 0, 0.12, 0.1)
def s_bouffee(b):
    y = balaye(800, 2400, 0.42, 0.8)
    b.pose(y * np.linspace(0.2, 1, len(y)) * env(len(y), 0.1, 0.05), 0, 0, 0.6, 0.15)
    for _ in range(9):
        b.pose(filtre(bruit(500), 2500, 9000) * np.exp(-np.arange(500) / 60), rng.random() * 0.4, rng.random() - 0.5, 0.18 * rng.random(), 0.1)
    y = balaye(1500, 520, 0.62, 0.9)
    b.pose(y * env(len(y), 0.05, 0.45), 0.46, 0, 0.7, 0.4)
def s_double(b):
    for i, m in enumerate((72, 76, 79, 84, 88)):
        b.pose(cuivre(m, 0.1 if i < 4 else 0.5, 0.9), i * 0.075, -0.3 + i * 0.15, 0.4, 0.4)
        b.pose(vibra(m + 12, 0.2, 0.7), i * 0.075, 0.3 - i * 0.15, 0.3, 0.5)
    b.pose(filtre(bruit(int(0.9 * SR)), 5000) * np.exp(-temps(0.9) * 5), 0.3, 0, 0.3, 0.4)
def s_bip(b):
    t = temps(0.085)
    y = np.sign(np.sin(TAU * 1960 * t)) * 0.25 + np.sin(TAU * 1960 * t) * 0.7
    b.pose(y * env(len(t), 0.002, 0.012), 0, 0, 0.6, 0.22)
def s_biiip(b):
    t = temps(0.9)
    y = np.sign(np.sin(TAU * 1960 * t)) * 0.25 + np.sin(TAU * 1960 * t) * 0.7
    b.pose(y * env(len(t), 0.002, 0.01), 0, 0, 0.6, 0.25)
def s_coupe(b):
    for at in (0, 0.055):
        b.pose(filtre(bruit(1200), 2600, 11000) * np.exp(-np.arange(1200) / 130), at, 0, 0.9, 0.2)
        b.pose(verre_(3900, 0.12, 0.5), at, 0.1, 0.5, 0.2)
    b.pose(glissando(900, 240, 0.12) * env(int(0.12 * SR), 0.002, 0.08), 0.07, 0, 0.25, 0.2)
def s_alarme(b):
    for k in range(2):
        t = temps(0.28)
        y = sum(np.sin(h * TAU * np.cumsum(620 - 230 * t / 0.28) / SR) / h for h in range(1, 9))
        b.pose(filtre(y, 300, 3800) * env(len(t), 0.004, 0.03), k * 0.34, 0, 0.55, 0.3)
def s_kaboum(b):
    b.pose(frappe(210, 24, 6, 2.4, 0.8), 0, 0, 1.6, 0.4)
    b.pose(filtre(bruit(int(3.2 * SR)), haut=900) * np.exp(-temps(3.2) * 1.9), 0, 0, 1.7, 0.7)
    b.pose(filtre(bruit(int(0.5 * SR)), 900, 9000) * np.exp(-temps(0.5) * 13), 0, 0, 1.0, 0.8)
    for _ in range(34):
        at = 0.35 + rng.random() ** 1.5 * 2.4
        b.pose(frappe(260 + rng.random() * 700, 170, 60, 0.09, 0.5), at, rng.random() * 1.8 - 0.9, 0.3 * (1 - at / 3.2), 0.5)
    # Un oiseau qui siffle, une oreille qui chante.
    t = temps(2.4)
    b.pose(np.sin(TAU * 3150 * t) * env(len(t), 0.5, 1.6), 0.7, 0, 0.035, 0.1)
    b.pose(verre_(1500, 0.9, 0.5), 2.55, 0.4, 0.3, 0.5)
def s_desarme(b):
    t = temps(1.15)
    f = 760 * np.exp(-t * 2.9) + 40
    y = sum(np.sin(h * TAU * np.cumsum(f) / SR) / h for h in range(1, 10))
    b.pose(filtre(y, haut=2600) * env(len(t), 0.004, 0.5), 0, 0, 0.42, 0.3)
    b.pose(baguette(0.8), 1.25, 0, 0.6, 0.4)
def s_cloque(b):
    # Une soupape, et ce qui en sort.
    y = balaye(5200, 1400, 0.7, 0.9)
    b.pose(y * env(len(y), 0.01, 0.5), 0, 0, 0.8, 0.25)
    b.pose(vent(((0, 210), (0.5, 260), (1, 170)), 0.55, 0.3, 0.04, air=0.2), 0.02, 0, 0.45, 0.15)
def s_piece(b):
    for i, m in enumerate((88, 95)):
        b.pose(vibra(m, 0.12, 0.7), i * 0.06, 0.1, 0.5, 0.25)
def s_pose(b):
    b.pose(frappe(260, 85, 40, 0.2, 0.7), 0, 0, 0.9, 0.2)
    b.pose(glissando(260, 620, 0.12, 0.7) * env(int(0.12 * SR), 0.004, 0.06), 0.06, 0, 0.4, 0.2)
def s_tape(b):
    b.pose(filtre(bruit(2600), 700, 5200) * np.exp(-np.arange(2600) / 330), 0, 0, 1.0, 0.15)
    b.pose(frappe(240, 70, 60, 0.12, 0.6), 0, 0, 0.8, 0.1)
def s_crache(b):
    b.pose(glissando(900, 260, 0.075, 0.6) * env(int(0.075 * SR), 0.002, 0.03), 0, 0, 0.7, 0.1)
    b.pose(filtre(bruit(900), 1200, 5000) * np.exp(-np.arange(900) / 170), 0, 0, 0.4, 0.1)
def s_spray(b):
    y = balaye(3600, 5200, 0.45, 0.9)
    b.pose(y * env(len(y), 0.02, 0.3), 0, 0, 0.8, 0.2)
def s_croque(b):
    for k in range(5):
        b.pose(filtre(bruit(1500), 900, 6500) * np.exp(-np.arange(1500) / (150 + 90 * rng.random())), k * 0.105 + rng.random() * 0.02, 0, 0.8, 0.1)
        b.pose(frappe(330, 160, 50, 0.06, 0.4), k * 0.105, 0, 0.4, 0.1)
def s_vague(b):
    for k, (m, d) in enumerate(((60, 0.16), (60, 0.16), (67, 0.7))):
        for h in (0, 4, 7):
            b.pose(cuivre(m + h - 12, d, 0.9), k * 0.2, (h - 4) / 9, 0.4, 0.45)
        b.pose(caisse(0.8), k * 0.2, 0, 0.45, 0.2)
def s_flac(b):
    b.pose(filtre(bruit(3200), 300, 2600) * np.exp(-np.arange(3200) / 420), 0, 0, 0.9, 0.15)
    b.pose(glissando(420, 130, 0.12) * env(int(0.12 * SR), 0.002, 0.06), 0, 0, 0.5, 0.1)

def s_sifflet(b):
    # Une bille dans un sifflet : deux notes qui se battent.
    for at, d in ((0, 0.13), (0.2, 0.55)):
        t = temps(d)
        y = (np.sin(TAU * 2350 * t) + 0.8 * np.sin(TAU * 2480 * t)) * (0.6 + 0.4 * np.sin(TAU * 38 * t)) + 0.12 * filtre(bruit(len(t)), 1800, 5200)
        b.pose(y * env(len(t), 0.008, 0.05), at, 0, 0.5, 0.35)
def s_toux(b):
    # Deux petites, une grosse, et ce qui restait au fond.
    for at, d, f, v in ((0, 0.16, 300, 0.7), (0.24, 0.17, 280, 0.8), (0.56, 0.32, 240, 1.0)):
        n = int(d * SR)
        t = np.arange(n) / SR
        voix = sum(np.sin(h * TAU * np.cumsum(f * (1 - 0.35 * t / d)) / SR + rng.random() * 6) / h for h in range(1, 12))
        y = filtre(bruit(n) * 1.5 + voix * 0.7, 380, 3000) * np.exp(-t * (9 if d < 0.3 else 6)) * (0.8 + 0.2 * np.sign(np.sin(TAU * 62 * t)))
        b.pose(y * env(n, 0.006, 0.04), at, 0, v, 0.18)
    y = balaye(1300, 420, 0.7, 0.9)
    b.pose(y * env(len(y), 0.1, 0.5), 0.95, 0.1, 0.35, 0.35)
def s_ronfle(b):
    t = temps(1.15)
    y = np.sign(np.sin(TAU * np.cumsum(46 + 16 * t) / SR)) * 0.5 + filtre(bruit(len(t)), 120, 900)
    b.pose(filtre(y, 90, 800) * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 0.8, 0, 0, 0.7, 0.2)
    y = balaye(900, 1900, 0.85, 0.7)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))), 1.35, 0, 0.3, 0.2)
def s_oeuf(b):
    for k in range(7):
        at = 0.12 * k + rng.random() * 0.05
        b.pose(filtre(bruit(700), 1500, 8000) * np.exp(-np.arange(700) / (40 + 25 * rng.random())), at, rng.random() - 0.5, 0.5 + 0.07 * k, 0.15)
    b.pose(filtre(bruit(2600), 900, 7000) * np.exp(-np.arange(2600) / 330), 0.98, 0, 1.0, 0.25)
    b.pose(glissando(500, 1500, 0.11, 0.8) * env(int(0.11 * SR), 0.004, 0.05), 1.05, 0, 0.5, 0.2)
def s_piou(b):
    for at, a, z, d in ((0, 2100, 3300, 0.09), (0.13, 2500, 1900, 0.12)):
        y = glissando(a, z, d, 0.7)
        b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.6, at, 0, 0.6, 0.2)


# --- La fête foraine et le colonel --------------------------------------------------------------------
def s_bond(b):
    y = glissando(240, 780, 0.19, 0.7)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.5, 0, 0, 0.45, 0.12)
    b.pose(filtre(bruit(1800), 500, 3000) * np.exp(-np.arange(1800) / 260), 0, 0, 0.35, 0.1)
def s_plouf(b):
    n = int(0.7 * SR)
    b.pose(filtre(bruit(n), 250, 3800) * np.exp(-np.arange(n) / (0.12 * SR)), 0, 0, 0.8, 0.25)
    b.pose(frappe(170, 60, 22, 0.35, 0.2), 0, 0, 0.7, 0.1)
    for k in range(9):
        f = 380 + 900 * rng.random()
        y = glissando(f, f * 1.7, 0.07, 0.8)
        b.pose(y * env(len(y), 0.006, 0.04), 0.14 + 0.07 * k + 0.03 * rng.random(), rng.random() - 0.5, 0.2, 0.2)
def s_coule(b):
    for k in range(12):
        f = 620 - 32 * k + 90 * rng.random()
        y = glissando(f, f * 1.5, 0.08, 0.8)
        b.pose(y * env(len(y), 0.01, 0.04), 0.09 * k, rng.random() - 0.5, 0.3 - 0.015 * k, 0.25)
    y = glissando(330, 85, 1.0, 0.7)
    b.pose(y * env(len(y), 0.05, 0.4), 0, 0, 0.32, 0.2)
def s_tire(b):
    # Du caoutchouc qui grince, puis qui lâche.
    t = temps(0.2)
    f = np.interp(t / 0.2, (0, 0.7, 1), (300, 640, 760)) * (1 + 0.05 * np.sign(np.sin(TAU * 61 * t)))
    y = np.sin(TAU * np.cumsum(f) / SR) + 0.4 * np.sin(2 * TAU * np.cumsum(f) / SR)
    b.pose(filtre(y, 260, 2600) * env(len(t), 0.02, 0.04), 0, 0, 0.4, 0.06)
    t = temps(0.24)
    y = np.sin(TAU * np.cumsum(210 + 120 * np.sin(TAU * 24 * t) * np.exp(-t * 12)) / SR) * np.exp(-t * 13)
    b.pose(y, 0.2, 0, 0.6, 0.1)
def s_gresille(b):
    n = int(0.6 * SR)
    b.pose(filtre(bruit(n), 3200, 9500) * (0.35 + 0.3 * filtre(np.abs(bruit(n)), haut=30)) * env(n, 0.08, 0.25), 0, 0, 0.3, 0.05)
    for _ in range(16):
        k = int(60 + 160 * rng.random())
        b.pose(filtre(bruit(k * 6), 1400, 8000) * np.exp(-np.arange(k * 6) / k), 0.5 * rng.random(), rng.random() - 0.5, 0.25 + 0.4 * rng.random(), 0.05)
def s_flambe(b):
    n = int(1.0 * SR)
    t = np.linspace(0, 1, n)
    y = filtre(bruit(n), 90, 1300) + 0.5 * filtre(bruit(n), 1300, 5000) * np.exp(-t * 5)
    b.pose(y * np.clip(t * 14, 0, 1) * np.exp(-t * 3.6) * (1 + 0.35 * np.sin(TAU * 17 * t + 2 * np.sin(TAU * 5 * t))), 0, 0, 0.95, 0.15)
    b.pose(frappe(95, 38, 9, 0.6, 0.1), 0.02, 0, 0.8, 0.1)
def s_levier(b):
    for k in range(7):
        b.pose(frappe(900 + 60 * k, 480, 90, 0.05, 0.6), 0.045 * k, 0, 0.35 + 0.03 * k, 0.1)
    b.pose(frappe(150, 62, 26, 0.3, 0.5), 0.36, 0, 0.95, 0.15)
    for k in range(4):
        t = temps(0.3)
        b.pose(np.sin(TAU * (2100 + 830 * k) * t) * np.exp(-t * 16), 0.37 + 0.02 * k, 0.1 * k, 0.12, 0.2)
def s_cran(b):
    # Le petit cuir qui claque contre un clou.
    b.pose(frappe(1500, 760, 160, 0.035, 0.7), 0, 0, 0.6, 0.05)
    b.pose(frappe(420, 260, 120, 0.05, 0.2), 0.002, 0, 0.5, 0.05)
def s_rouleau(b):
    b.pose(frappe(230, 92, 40, 0.18, 0.6), 0, 0, 0.9, 0.12)
    for h, m in enumerate((76, 83)):
        note(b, vibra, 0.02 + 0.05 * h, m, 0.35, 0.7, 0.1, 0.4, 0.3)
def s_jackpot(b):
    for tour in range(3):
        for k, m in enumerate((72, 76, 79, 84, 88)):
            note(b, vibra, 0.075 * (k + 5 * tour), m + (0, 2, 4)[tour], 0.3, 0.75, -0.4 + 0.2 * k, 0.4, 0.3)
    for h in (0, 4, 7, 12):
        b.pose(cuivre(64 + h, 1.4, 0.9), 1.16, (h - 6) / 14, 0.34, 0.45)
    b.pose(caisse(0.9), 1.16, 0, 0.5, 0.3)
    for _ in range(46):
        t = temps(0.22)
        f = 2600 + 2600 * rng.random()
        b.pose((np.sin(TAU * f * t) + 0.6 * np.sin(TAU * f * 1.47 * t)) * np.exp(-t * 24), 0.9 + 2.2 * rng.random() ** 1.3, rng.random() * 1.6 - 0.8, 0.13, 0.25)
def s_clairon(b):
    # Tout ce qu'il sait jouer.
    for at, m, d in ((0, 67, 0.12), (0.15, 67, 0.12), (0.3, 72, 0.2), (0.53, 67, 0.12), (0.68, 72, 0.12), (0.83, 76, 0.62)):
        b.pose(cuivre(m, d, 0.95), at, 0.05, 0.6, 0.35)
        b.pose(cuivre(m - 12, d, 0.6), at, -0.2, 0.25, 0.35)
def s_gronde(b):
    # Une roue de bois qui prend de la vitesse.
    n = int(1.1 * SR)
    t = np.linspace(0, 1, n)
    b.pose(filtre(bruit(n), 70, 520) * np.sin(np.pi * t) ** 0.8, 0, 0, 0.8, 0.15)
    b.pose(balaye(500, 1700, 1.0, 0.8) * 0.8, 0, 0, 0.3, 0.2)


def fete():
    """La fête foraine, 132 : xylophone, flûte et cuivres qui rebondissent, et des mains qui claquent."""
    q = 60 / 132 / 2
    b = Bande(16 * 8 * q)
    acc = [(43, (59, 62, 67)), (43, (59, 62, 67)), (40, (59, 64, 67)), (40, (59, 64, 67)), (36, (60, 64, 67)), (36, (60, 63, 67)), (38, (60, 62, 66)), (38, (60, 62, 66)), (43, (59, 62, 67)), (47, (59, 62, 67)), (36, (60, 64, 67)), (37, (58, 64, 67)), (38, (59, 62, 67)), (40, (59, 62, 68)), (45, (60, 64, 67)), (38, (60, 62, 66))]
    air = [[(0, 79, 1), (1.5, 79, .5), (2, 83, 1), (3, 86, 1), (5, 83, 1), (6, 81, 1), (7, 79, 1)], [(1, 74, 1), (2, 79, 1), (4, 81, 1), (5, 83, 2)], [(0, 88, 1), (1.5, 88, .5), (2, 86, 1), (3, 83, 1), (5, 79, 1), (6, 83, 1)], [(0, 81, 1), (1, 79, 1), (3, 76, 1), (4, 79, 3)], [(0, 76, 1), (1, 79, 1), (2, 84, 1), (3, 88, 1), (5, 86, 1), (6, 84, 1)], [(0, 87, 1), (1, 84, 1), (3, 79, 1), (4, 75, 2)], [(0, 78, 1), (1, 81, 1), (2, 84, 1), (3, 86, 1), (4, 90, 1), (5, 86, 1), (6, 84, 1), (7, 81, 1)], [(0, 79, 1), (2, 74, 1), (3, 76, 1), (4, 78, 1), (6, 81, 1)]]
    for mes in range(16):
        t0, (r, v), haut = mes * 8 * q, acc[mes], mes >= 8
        for k, m in ((0, r), (3, r + 7), (4, r), (6, r + 7), (7, r + 12)):
            note(b, contrebasse, t0 + k * q, m, q * 0.9, 0.85, 0, 0.6, 0.04)
        for k in range(8):
            b.pose(grains(0.8 if k % 2 else 0.5), t0 + k * q, 0.45, 0.4, 0.1)
            b.pose(charley(0.3, 0.04), t0 + (k + 0.5) * q, -0.4, 0.22, 0.08)
        for k in (0, 3, 4) if mes % 2 else (0, 4, 5.5):
            b.pose(grosse(0.95), t0 + k * q, 0, 0.62, 0.02)
        for k in (2, 6):
            b.pose(doigts(1.0), t0 + k * q, 0.1, 0.6, 0.35)
            b.pose(caisse(0.6), t0 + k * q, 0, 0.34, 0.15)
        for k in (1, 3, 5, 7):
            for i, m in enumerate(v):
                b.pose(guitare(m + 12, 0.1, 0.65), t0 + k * q + i * 0.002, -0.45, 0.22, 0.12)
        for pos, m, d in air[mes % 8]:
            y = vibra(m, 0.1, 0.95)[: int(0.32 * SR)]
            b.pose(y * np.exp(-temps(len(y) / SR)[: len(y)] * 10), t0 + pos * q, 0.25, 0.62, 0.22)
            if haut:
                note(b, flute, t0 + pos * q, m, d * q * 0.8, 0.65, 0.35, 0.32, 0.3)
        if haut:
            for k in (1.5, 3.5) if mes % 2 else (0, 1.5, 5):
                for i, m in enumerate(v):
                    note(b, cuivre, t0 + k * q, m + 12, q * 0.42, 0.75, -0.3 + 0.2 * i, 0.22, 0.25)
        if mes % 8 == 7:
            for k in range(8):
                b.pose(conga(180 + 22 * k, 0.8), t0 + (4 + k / 2) * q, -0.3 + 0.08 * k, 0.4, 0.2)
    return b.mixe(0.9)


# --- L'un contre l'autre --------------------------------------------------------------------------
def siffle(m, d, v=1.0, monte=0.05):
    """Une bouche en cul de poule, au coucher du soleil."""
    t = temps(d + 0.12)
    f = hz(m) * (1 + 0.011 * np.sin(TAU * 5.6 * t) * np.clip(t * 4 - 0.6, 0, 1) - 0.05 * np.exp(-t * 26))
    ph = TAU * np.cumsum(f) / SR
    return (np.sin(ph) + 0.05 * np.sin(2 * ph) + 0.09 * filtre(bruit(len(t)), hz(m) * 0.9, hz(m) * 1.4)) * env(len(t), monte, 0.14) * v
def guimbarde(m, d, v=1.0, ouvre=1.0):
    t = temps(d)
    y = sum(np.sin(TAU * hz(m) * h * t) / h ** 0.35 for h in range(1, 24))
    b = 700 + 1500 * ouvre * np.exp(-t * 5)
    ph = TAU * np.cumsum(b) / SR
    return filtre(y * (0.55 + 0.45 * np.sin(ph * 0.02)), 260, 2600) * np.exp(-t * 7) * v * 0.12
def cloche_(m, d, v=1.0):
    t, f = temps(d), hz(m)
    return sum(a * np.sin(TAU * f * h * t) * np.exp(-t * k) for h, a, k in ((0.5, 0.5, 0.9), (1, 1, 1.3), (1.19, 0.6, 1.9), (1.5, 0.4, 2.4), (2, 0.6, 3), (2.74, 0.3, 4.4), (4.1, 0.16, 8))) * env(len(t), 0.002, 0.4) * v * 0.5
def s_sifflote(b):
    # Quatre notes, et le vent répond.
    for at, m, d in ((0, 86, 0.13), (0.15, 81, 0.13), (0.3, 86, 0.13), (0.45, 81, 0.13), (0.62, 77, 0.95)):
        b.pose(siffle(m, d), at, -0.15, 0.5, 0.7)
    b.pose(cuivre(53, 0.9, 0.7), 1.6, 0.2, 0.4, 0.6)
    b.pose(balaye(500, 900, 1.6, 0.4) * env(int(1.6 * SR), 0.6, 0.8), 0.7, 0.3, 0.12, 0.5)
def s_cloche(b):
    b.pose(cloche_(67, 2.2), 0, 0, 0.9, 0.5)
    b.pose(frappe(900, 420, 90, 0.05, 0.6), 0, 0, 0.4, 0.1)
def s_claque(b):
    b.pose(filtre(bruit(3400), 900, 7500) * np.exp(-np.arange(3400) / 210), 0, 0, 1.0, 0.35)
    b.pose(filtre(bruit(3400), 300, 1500) * np.exp(-np.arange(3400) / 420), 0.002, 0, 0.8, 0.25)
    b.pose(frappe(420, 120, 70, 0.09, 0.4), 0, 0, 0.6, 0.1)
def s_fouet(b):
    y = balaye(500, 3400, 0.2, 0.7)
    b.pose(y * np.sin(np.pi * np.linspace(0, 1, len(y)) ** 1.7) ** 1.4, 0, 0, 0.9, 0.15)
def s_ressort(b):
    t = temps(0.75)
    y = np.sin(TAU * np.cumsum(150 + 120 * np.exp(-t * 3) + (70 * np.exp(-t * 3.2)) * np.sin(TAU * 13 * t)) / SR)
    b.pose((y + 0.4 * np.sign(y) * np.exp(-t * 8)) * np.exp(-t * 5.5), 0, 0, 0.7, 0.2)
def s_meche(b):
    n = int(2.2 * SR)
    y = filtre(bruit(n), 3000, 9500) * (0.35 + 0.65 * (rng.random(n) > 0.995).astype(float).cumsum() % 2) * 0.4
    b.pose(y * env(n, 0.05, 1.4), 0, 0, 0.6, 0.1)
def s_retour(b):
    # Une balle de raquette, et une petite gamme qui remonte.
    b.pose(filtre(bruit(1800), 700, 4800) * np.exp(-np.arange(1800) / 160), 0, 0, 0.9, 0.2)
    b.pose(frappe(700, 310, 60, 0.1, 0.5), 0, 0, 0.9, 0.2)
    for k, m in enumerate((76, 81, 88)):
        b.pose(vibra(m, 0.05, 0.8), 0.03 + k * 0.05, (k - 1) * 0.4, 0.45, 0.35)
def s_etoiles(b):
    for k in range(9):
        b.pose(vibra(84 + (0, 4, 7, 11)[k % 4] + (k // 4) * 5, 0.05, 0.5), k * 0.09, np.sin(k * 1.9) * 0.7, 0.3, 0.5)


def duel():
    """Midi, une rue vide, 104 : guimbarde, sifflet, contretemps, et une trompette qui se prend pour un film."""
    q = 60 / 104 / 2
    b = Bande(16 * 8 * q)
    acc = [(38, (57, 62, 65)), (38, (57, 62, 65)), (34, (58, 62, 65)), (36, (55, 60, 64)), (38, (57, 62, 65)), (43, (58, 62, 67)), (34, (58, 62, 65)), (33, (57, 61, 64))]
    air = [[(0, 74, 1), (1, 69, .5), (1.5, 74, .5), (2, 77, 4)], [(0, 76, 1), (1, 74, 1), (2, 69, 4)], [(0, 74, 1), (1, 70, .5), (1.5, 74, .5), (2, 77, 3), (6, 79, 1)], [(0, 79, 1), (1, 77, 1), (2, 76, 4)], [(0, 81, 1), (1, 77, .5), (1.5, 81, .5), (2, 86, 4)], [(0, 84, 1), (1, 82, 1), (2, 79, 3), (6, 81, 1)], [(0, 82, 1.5), (2, 81, 1), (3, 77, 1), (4, 74, 2)], [(0, 76, 2), (3, 73, 1), (4, 69, 3)]]
    for mes in range(16):
        t0, (r, v) = mes * 8 * q, acc[mes % 8]
        # Le cheval : tagada, tagada.
        for k in (0, 1.5, 2, 4, 5.5, 6):
            b.pose(conga(150 if k in (0, 4) else 210, 0.8 if k in (0, 4) else 0.45), t0 + k * q, -0.3, 0.42, 0.15)
        for k, m, d in ((0, r, 1.4), (3, r + 7, .8), (4, r, 1.4), (7, r + (5 if mes % 2 else 7), .8)):
            b.pose(filtre(contrebasse(m, d * q, 0.95), haut=1100), t0 + k * q, 0, 0.75, 0.04)
        for k in range(8):
            b.pose(guimbarde(38, 0.3, 0.9 if k % 4 == 0 else 0.55, 1.0 if k % 2 else 0.3), t0 + k * q, 0.35, 0.5, 0.12)
        for k in (2, 6):
            for i, m in enumerate(v):
                b.pose(guitare(m, 0.3, 0.85), t0 + k * q + i * 0.012, -0.45, 0.3, 0.3)
            b.pose(caisse(0.5), t0 + k * q, 0.15, 0.26, 0.4)
        if mes % 4 == 0:
            b.pose(cloche_(50, 3.2), t0, 0.1, 0.42, 0.6)
        for pos, m, d in air[mes % 8]:
            if mes < 8:
                b.pose(siffle(m + 12, d * q * 0.92), t0 + pos * q, -0.1, 0.3, 0.75)
            else:
                note(b, cuivre, t0 + pos * q, m, d * q * 0.9, 0.85, 0.15, 0.42, 0.5)
                b.pose(siffle(m + 12, d * q * 0.92), t0 + pos * q, -0.3, 0.13, 0.75)
        if mes % 8 == 7:
            for k in range(9):
                b.pose(baguette(0.3 + 0.06 * k), t0 + (5 + k / 3) * q, 0.4, 0.4, 0.3)
    return b.mixe(1.5)


def marche():
    """La fanfare du colonel, 92 : une marche au pas, mais tout le monde s'est arrêté sur les contretemps."""
    q = 60 / 92 / 2
    b = Bande(16 * 8 * q)
    acc = [(33, (57, 60, 64)), (33, (57, 60, 64)), (38, (57, 62, 65)), (33, (57, 60, 64)), (29, (57, 60, 65)), (31, (55, 59, 62)), (28, (56, 59, 64)), (28, (56, 59, 62))]
    air = [[(0, 69, 1), (1.5, 69, .5), (2, 69, 1), (3, 72, 1), (4, 76, 3)], [(0, 74, 1), (1, 72, 1), (2, 71, 1), (4, 69, 2)], [(0, 74, 1), (1.5, 74, .5), (2, 74, 1), (3, 77, 1), (4, 81, 3)], [(0, 79, 1), (1, 77, 1), (2, 76, 3)], [(0, 77, 1), (1.5, 77, .5), (2, 76, 1), (3, 74, 1), (4, 72, 2), (6, 74, 1)], [(0, 74, 1), (1.5, 74, .5), (2, 72, 1), (3, 71, 1), (4, 79, 3)], [(0, 76, 1), (1, 74, 1), (2, 71, 1), (3, 68, 1), (4, 71, 1), (5, 74, 1), (6, 76, 1)], [(0, 76, 2), (4, 64, 1), (6, 68, 1)]]
    for mes in range(16):
        t0, (r, v) = mes * 8 * q, acc[mes % 8]
        # La basse prend son temps : elle a oublié le premier temps.
        for k, m, d in ((1, r + 12, 1), (2, r + 12, 1), (3.5, r + 19, .5), (4, r + 12, 1.6), (6, r + 15 if mes % 8 in (0, 1, 3) else r + 16, 1), (7, r + 7, 1)):
            b.pose(filtre(contrebasse(m, d * q, 0.95), haut=900), t0 + k * q, 0, 0.85, 0.02)
        # Orgue et guitare, à contretemps.
        for k in (1, 3, 5, 7):
            for i, m in enumerate(v):
                b.pose(guitare(m + 12, 0.11, 0.8), t0 + k * q + i * 0.002, -0.4, 0.3, 0.25)
                note(b, bouchee, t0 + k * q, m, q * 0.35, 0.5, 0.35, 0.16, 0.2)
        # Une seule grosse caisse, sur le trois ; et la caisse claire du régiment.
        b.pose(grosse(1.0), t0 + 4 * q, 0, 0.8, 0.03)
        b.pose(baguette(0.9), t0 + 4 * q, 0.1, 0.4, 0.4)
        for k in (0, 0.5, 1, 2, 3, 3.5, 4, 5, 6, 6.5, 7, 7.5):
            b.pose(caisse(0.5 if k % 2 == 0 else 0.28), t0 + k * q, 0.25, 0.22, 0.12)
        for k in range(8):
            b.pose(charley(0.45 if k % 2 else 0.25, 0.05), t0 + (k + 0.16 * (k % 2)) * q, 0.45, 0.28, 0.08)
        for pos, m, d in air[mes % 8]:
            if mes < 8:
                note(b, cuivre, t0 + pos * q, m, d * q * 0.8, 0.8, 0.1, 0.42, 0.35)
                note(b, cuivre, t0 + pos * q, m - 12, d * q * 0.8, 0.6, -0.15, 0.26, 0.35)
            else:
                note(b, flute, t0 + pos * q, m + 12, d * q * 0.8, 0.7, 0.3, 0.34, 0.4)
                note(b, clarinette, t0 + pos * q, m, d * q * 0.85, 0.7, -0.2, 0.36, 0.35)
        if mes % 4 == 3:
            for k in range(6):
                b.pose(caisse(0.35 + 0.08 * k), t0 + (6 + k / 3) * q, 0.2, 0.34, 0.2)
    return b.mixe(1.3)


def bombe():
    """Un cœur, une horloge, et quelque chose qui monte : 128, sans jamais se poser."""
    q = 60 / 128 / 2
    b = Bande(16 * 8 * q)
    basse = [36, 36, 36, 39, 36, 36, 34, 35, 36, 36, 36, 39, 41, 40, 39, 35]
    for mes in range(16):
        t0, r, fort = mes * 8 * q, basse[mes], mes >= 8
        for k in range(8):
            t = t0 + k * q
            note(b, pizz, t, r + 12 + (12 if k in (3, 6) else 0), 0.25, 0.72 if k % 4 == 0 else 0.5, -0.12, 0.62, 0.12)
            b.pose(baguette(0.95 if k % 2 == 0 else 0.5), t, 0.5 if k % 2 else -0.5, 0.24, 0.35)
            if fort:
                b.pose(charley(0.5, 0.04), t + q / 2, 0.35, 0.3, 0.1)
        # Le cœur : deux coups, un vide.
        for k in (0, 1.2, 4, 5.2):
            b.pose(frappe(96, 40, 22, 0.42, 0.05) * (1 if k % 4 == 0 else 0.7), t0 + k * q, 0, 0.85, 0.12)
        note(b, contrebasse, t0, r, 3.5 * q, 0.8, 0, 0.5, 0.05)
        for i, m in enumerate((r + 24, r + 27, r + 30)):
            b.pose(nappe(m, 8 * q, 0.5 + 0.03 * mes), t0, (i - 1) * 0.5, 0.42, 0.4)
        if mes % 4 == 3:
            for k in range(8):
                note(b, vibra, t0 + k * q, 72 + k + (3 if fort else 0), 0.1, 0.4 + 0.05 * k, 0.45 - 0.1 * k, 0.24, 0.5)
        if fort and mes % 2 == 0:
            for k in (2.5, 3, 6.5):
                note(b, bouchee, t0 + k * q, r + 30, q * 0.45, 0.75, 0.25, 0.42, 0.35)
                note(b, bouchee, t0 + k * q, r + 36, q * 0.45, 0.7, -0.25, 0.42, 0.35)
        if mes % 8 == 7:
            for k in range(16):
                b.pose(caisse(0.2 + 0.035 * k), t0 + (4 + k / 4) * q, 0.1, 0.36, 0.2)
    return b.mixe(1.2)


def buffet():
    """Une marche de pique-nique, 138 : tuba, xylophone, clarinette, et beaucoup trop de sérieux."""
    q = 60 / 138 / 2
    b = Bande(16 * 8 * q)
    acc = [(41, (57, 60, 65)), (41, (57, 60, 65)), (36, (55, 58, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (43, (55, 58, 62)), (36, (55, 58, 64)), (41, (57, 60, 65)), (46, (58, 62, 65)), (46, (58, 61, 65)), (41, (57, 60, 65)), (38, (57, 60, 66)), (43, (58, 62, 67)), (36, (58, 60, 64)), (41, (57, 60, 65)), (36, (55, 58, 64))]
    air = [[(0, 72, 1), (1, 77, 1), (2, 81, 1), (3, 77, 1), (4, 84, 2), (6, 81, 1)], [(0, 82, 1), (1, 81, 1), (2, 79, 1), (3, 77, 1), (4, 81, 2)], [(0, 79, 1), (1, 76, 1), (2, 79, 1), (3, 82, 1), (4, 88, 2), (6, 84, 1)], [(0, 86, 1), (1, 84, 1), (2, 82, 1), (3, 79, 1), (4, 81, 2)], [(0, 81, 1), (1, 86, 1), (2, 85, 1), (3, 86, 1), (4, 89, 2), (6, 86, 1)], [(0, 82, 1), (1, 86, 1), (2, 85, 1), (3, 86, 1), (4, 91, 2)], [(0, 88, 1), (1, 86, 1), (2, 84, 1), (3, 82, 1), (4, 79, 1), (5, 76, 1), (6, 74, 1), (7, 76, 1)], [(0, 77, 2), (2, 72, 1), (4, 77, 2)]]
    for mes in range(16):
        t0, (r, v) = mes * 8 * q, acc[mes]
        for k in (0, 4):
            m = r if k == 0 else r - 5 if r > 40 else r + 7
            b.pose(souffle_(m, 1.5 * q, 0.95, [1, 0.62, 0.4, 0.22, 0.12, 0.06], 0.02, 5, 0.003, 0.02), t0 + k * q, 0, 0.62, 0.12)
            b.pose(grosse(0.9), t0 + k * q, 0, 0.6, 0.05)
        for k in (2, 6):
            for i, m in enumerate(v):
                note(b, bouchee, t0 + k * q, m, 0.8 * q, 0.6, -0.35 + i * 0.1, 0.3, 0.2)
            b.pose(caisse(0.7), t0 + k * q, 0.1, 0.42, 0.15)
        for k in range(8):
            b.pose(charley(0.5 if k % 2 else 0.3, 0.05), t0 + k * q, 0.4, 0.34, 0.1)
        if mes % 4 == 3:
            for k in range(6):
                b.pose(caisse(0.3 + 0.06 * k), t0 + (6 + k / 3) * q, 0.1, 0.3, 0.15)
        for pos, m, d in air[mes % 8]:
            if mes < 8:
                y = vibra(m, 0.1, 0.9)[: int(0.35 * SR)]
                b.pose(y * np.exp(-temps(len(y) / SR)[: len(y)] * 9), t0 + pos * q, 0.25, 0.62, 0.25)
            else:
                note(b, clarinette, t0 + pos * q, m - 12, d * q * 0.8, 0.75, -0.2, 0.5, 0.25)
                note(b, flute, t0 + pos * q, m, d * q * 0.7, 0.6, 0.25, 0.32, 0.3)
    return b.mixe(0.9)


# --- L'arrière-salle, et ce qui s'y casse -----------------------------------------------------------------
def s_cartouche(b):
    # Du laiton qui glisse, puis qui trouve sa place.
    y = balaye(1400, 3600, 0.1, 0.6)
    b.pose(y * env(len(y), 0.02, 0.03), 0, 0, 0.4, 0.15)
    b.pose(frappe(520, 210, 60, 0.12, 0.9), 0.08, 0, 0.9, 0.25)
    b.pose(verre_(2100, 0.2, 0.35), 0.082, 0.1, 0.25, 0.3)
def s_culasse(b):
    b.pose(frappe(300, 90, 50, 0.16, 1.0), 0, -0.1, 0.8, 0.3)
    b.pose(frappe(210, 62, 34, 0.3, 1.0), 0.13, 0.05, 1.1, 0.4)
    b.pose(verre_(1500, 0.35, 0.4), 0.135, 0, 0.22, 0.4)
def s_chien(b):
    for at, f in ((0, 900), (0.07, 640)):
        b.pose(frappe(f, f * 0.4, 90, 0.07, 1.3), at, 0, 0.9, 0.35)
    b.pose(verre_(2700, 0.12, 0.3), 0.072, 0, 0.2, 0.35)
def s_coeur(b):
    for at, v in ((0, 1.0), (0.17, 0.72)):
        b.pose(filtre(frappe(92, 38, 26, 0.24), haut=300), at, 0, v * 1.3, 0.1)
def s_tromblon(b):
    # Un canon, et la trompette qu'il a été dans une autre vie.
    b.pose(frappe(240, 34, 12, 0.9, 1.2), 0, 0, 1.5, 0.5)
    b.pose(filtre(bruit(int(0.7 * SR)), 200, 5200) * np.exp(-temps(0.7) * 9), 0, 0, 1.3, 0.7)
    for m in (46, 53):
        n = int(0.42 * SR)
        t = np.arange(n) / SR
        y = sum(np.sin(h * TAU * np.cumsum(hz(m) * (1 + 0.5 * np.exp(-t * 14)) * (1 - 0.1 * t)) / SR) / h ** 0.8 for h in range(1, 12))
        b.pose(y * env(n, 0.01, 0.3), 0.01, 0.15, 0.16, 0.6)
def s_splatch(b):
    n = int(0.5 * SR)
    b.pose(filtre(bruit(n), 180, 2400) * np.exp(-temps(0.5) * 11), 0, 0, 1.2, 0.2)
    b.pose(frappe(190, 60, 30, 0.2, 0.6), 0, 0, 0.9, 0.1)
    for k in range(11):
        f = 300 + 600 * rng.random()
        y = glissando(f, f * (0.45 + 0.3 * rng.random()), 0.09, 0.7)
        b.pose((y * 0.6 + filtre(bruit(len(y)), 300, 2200) * 0.5) * env(len(y), 0.005, 0.05), 0.05 + 0.055 * k + 0.03 * rng.random(), rng.random() - 0.5, 0.4 * (1 - k / 14), 0.2)
def s_dent(b):
    y = glissando(420, 260, 0.08, 0.8)
    b.pose(y * env(len(y), 0.004, 0.04), 0, 0, 0.5, 0.15)
    b.pose(frappe(700, 300, 70, 0.09, 1.0), 0.05, 0, 0.8, 0.25)
def s_machoire(b):
    b.pose(frappe(420, 80, 30, 0.22, 1.6), 0, 0, 1.3, 0.35)
    for k in range(4):
        b.pose(frappe(900 - 90 * k, 380, 80, 0.06, 1.2), 0.008 * k, -0.4 + 0.27 * k, 0.6, 0.3)
    b.pose(filtre(bruit(5200), 150, 900) * np.exp(-np.arange(5200) / 1500), 0.03, 0, 0.6, 0.3)
def s_grogne(b):
    t = temps(1.3)
    f = 58 + 10 * np.sin(TAU * 0.9 * t)
    y = sum(np.sin(h * TAU * np.cumsum(f) / SR + rng.random() * 6) / h ** 0.7 for h in range(1, 18)) * (0.55 + 0.45 * np.sign(np.sin(TAU * 27 * t)))
    b.pose(filtre(y + bruit(len(t)) * 0.8, 70, 900) * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 0.7, 0, 0, 0.9, 0.3)
def s_goutte(b):
    y = glissando(700, 1500, 0.06, 0.6)
    b.pose(y * env(len(y), 0.003, 0.03), 0, 0, 0.7, 0.4)
def s_deborde(b):
    n = int(0.9 * SR)
    b.pose(filtre(bruit(n), 400, 5200) * env(n, 0.02, 0.6), 0, 0, 0.9, 0.3)
    for k in range(14):
        f = 420 + 800 * rng.random()
        y = glissando(f, f * 1.6, 0.06, 0.8)
        b.pose(y * env(len(y), 0.005, 0.03), 0.05 * k + 0.02 * rng.random(), rng.random() - 0.5, 0.3, 0.25)
def s_balle(b):
    b.pose(frappe(1250, 820, 60, 0.07, 0.5), 0, 0, 1.0, 0.2)
def s_dedans(b):
    b.pose(frappe(900, 620, 60, 0.08, 0.5), 0, 0, 0.6, 0.2)
    b.pose(frappe(520, 300, 40, 0.1, 0.4), 0.07, 0, 0.7, 0.2)
    y = glissando(360, 900, 0.1, 0.6)
    b.pose(y * env(len(y), 0.004, 0.05), 0.13, 0, 0.6, 0.35)
def s_adjuge(b):
    for at in (0, 0.2):
        b.pose(frappe(520, 170, 50, 0.16, 1.2), at, 0, 1.0, 0.45)
def s_clochette(b):
    for at in (0, 0.16):
        b.pose(cloche_(96, 0.8, 0.8) if at else cloche_(96, 0.5, 0.6), at, 0.1, 0.6, 0.35)


def salle():
    """L'arrière-salle, 88 : une contrebasse qui rôde, des balais, une guitare qui tremble, et la goutte d'un robinet."""
    q = 60 / 88
    s = lambda x: (int(x) + (0.62 if x % 1 else 0)) * q
    b = Bande(16 * 4 * q)
    basse = [[38, 38, 41, 39], [38, 45, 44, 43], [38, 38, 41, 39], [36, 37, 38, 44], [43, 43, 46, 44], [43, 50, 49, 48], [38, 38, 41, 39], [45, 44, 43, 40]]
    accords = [(53, 57, 64), (53, 57, 62), (53, 57, 64), (52, 58, 61), (55, 58, 65), (55, 58, 62), (53, 57, 64), (55, 61, 65)]
    chant = {4: [(0.5, 74, 1), (2, 77, .5), (2.5, 76, 1.4)], 5: [(1, 73, .5), (1.5, 74, 2)], 6: [(0.5, 69, 1), (2, 72, .5), (2.5, 70, 1.4)], 7: [(1, 69, 2.6)],
             12: [(0.5, 81, 1), (2, 79, .5), (2.5, 77, 1.4)], 13: [(1, 76, .5), (1.5, 74, 2)], 14: [(0, 77, 1), (1.5, 76, .5), (2, 73, 1.8)], 15: [(0.5, 74, 3)]}
    for mes in range(16):
        t0 = mes * 4 * q
        for k, m in enumerate(basse[mes % 8]):
            note(b, contrebasse, t0 + k * q, m, q * 0.9, 0.9 if k % 2 == 0 else 0.7, 0, 0.62, 0.08)
        note(b, contrebasse, t0 + s(3.5), basse[(mes + 1) % 8][0] + 1, q * 0.3, 0.5, 0, 0.5, 0.05)
        for k in range(4):
            b.pose(balai(0.6 if k % 2 else 0.4, 0.3), t0 + k * q, -0.3, 0.4, 0.2)
            b.pose(charley(0.3), t0 + s(k + 0.5), 0.35, 0.22, 0.15)
        b.pose(filtre(grosse(0.8), haut=600), t0, 0, 0.4, 0.05)
        # La guitare, dans un ampli fatigué.
        for i, m in enumerate(accords[mes % 8]):
            y = guitare(m, 3.2 * q, 0.7)
            y = y * (0.62 + 0.38 * np.sin(TAU * 5.5 * np.arange(len(y)) / SR))
            b.pose(filtre(y, haut=2600), t0 + (s(0.5) if mes % 2 else 0) + i * 0.03, -0.45, 0.42, 0.7)
        if mes >= 8:
            for k in (1.5, 3):
                note(b, vibra, t0 + s(k), accords[mes % 8][2] + 12, q, 0.35, 0.5, 0.24, 0.8)
        for k, m, d in chant.get(mes, []):
            note(b, bouchee if mes < 8 else siffle, t0 + s(k), m - (0 if mes < 8 else -12), d * q, 0.6, 0.2, 0.36 if mes < 8 else 0.12, 0.8)
        if mes % 2 == 1:
            y = glissando(900, 1700, 0.05, 0.6)
            b.pose(y * env(len(y), 0.003, 0.03), t0 + s(2.5) + 0.05, 0.7, 0.12, 1.4)
    return b.mixe(1.9, 4200)


# --- Les tables de la cave, et le village en papier ------------------------------------------------------
def voix_(f, d, formants, souffle=0.12, saw=0.75):
    """Une gorge : une dent de scie, et trois bouches qui s'ouvrent."""
    t = temps(d)
    f = np.interp(np.linspace(0, 1, len(t)), np.linspace(0, 1, len(f)), f)
    ph = np.cumsum(f) / SR
    x = saw * (2 * (ph % 1) - 1) + souffle * bruit(len(t))
    return sum(a * filtre(x, c - l, c + l) for c, l, a in formants)
def s_atterrit(b):
    b.pose(balaye(1900, 500, 0.16, 0.5) * np.linspace(0.2, 1, int(0.16 * SR)), 0, 0, 0.3, 0.1)
    b.pose(frappe(210, 74, 45, 0.18, 0.5), 0.15, 0, 0.9, 0.12)
    b.pose(filtre(bruit(1500), 1200, 5200) * np.exp(-np.arange(1500) / 190), 0.15, 0, 0.4, 0.1)
def s_grince(b):
    t = temps(0.9)
    f = 210 + 90 * np.sin(TAU * 0.9 * t) + 40 * np.sin(TAU * 3.1 * t)
    x = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.4 + 0.6 * (np.sin(TAU * 27 * t) > 0.1))
    b.pose(filtre(x, 500, 2600) * env(len(t), 0.05, 0.3), 0, 0, 0.6, 0.3)
def s_tremble(b):
    n = int(1.9 * SR)
    t = temps(1.9)
    monte = np.linspace(0.25, 1, len(t))
    b.pose(filtre(bruit(n), 35, 170) * (0.6 + 0.4 * np.sin(TAU * 14 * t)) * monte * 3, 0, 0, 1.0, 0.1)
    for k in range(34):
        u = k / 34
        b.pose(filtre(bruit(420), 1500, 6000) * np.exp(-np.arange(420) / 70), 1.8 * u + 0.02 * rng.random(), rng.random() - 0.5, 0.12 + 0.35 * u, 0.12)
def s_craque(b):
    for k in range(9):
        at = 0.045 * k * rng.random() + 0.012 * k
        b.pose(filtre(bruit(1100), 900 + 700 * rng.random(), 7500) * np.exp(-np.arange(1100) / (60 + 120 * rng.random())), at, rng.random() - 0.5, 0.95 - 0.06 * k, 0.18)
    b.pose(frappe(420, 130, 60, 0.12, 0.5), 0, 0, 0.6, 0.15)
def s_floc(b):
    y = glissando(520, 95, 0.2, 0.75)
    b.pose(y * env(len(y), 0.004, 0.1), 0, 0, 0.9, 0.2)
    b.pose(filtre(bruit(5200), 150, 1300) * np.exp(-np.arange(5200) / 1100), 0.03, 0, 0.9, 0.15)
    for k in range(6):
        f = 210 + 260 * rng.random()
        y = glissando(f, f * 1.9, 0.1, 0.8)
        b.pose(y * env(len(y), 0.01, 0.05), 0.2 + 0.09 * k, rng.random() - 0.5, 0.3 - 0.03 * k, 0.2)
def s_grille_pain(b):
    for k in range(2):
        b.pose(filtre(bruit(700), 2000, 8000) * np.exp(-np.arange(700) / 80), 0.05 * k, 0, 0.7, 0.1)
    y = glissando(300, 900, 0.16, 0.7)
    b.pose(y * env(len(y), 0.003, 0.09), 0.05, 0, 0.5, 0.15)
    b.pose(cloche_(88, 0.9), 0.1, 0.1, 0.5, 0.35)
def s_coquille(b):
    b.pose(filtre(bruit(900), 1800, 8500) * np.exp(-np.arange(900) / 70), 0, 0, 1.0, 0.15)
    b.pose(frappe(900, 420, 60, 0.07, 0.8), 0.012, 0, 0.8, 0.2)
    b.pose(filtre(bruit(700), 2500, 9000) * np.exp(-np.arange(700) / 60), 0.09, 0.1, 0.5, 0.15)
def s_slurp(b):
    d = 0.62
    t = temps(d)
    x = filtre(bruit(len(t)), 500, 5200) * (0.35 + 0.65 * np.abs(np.sin(TAU * (9 + 22 * t) * t))) * np.linspace(0.3, 1, len(t))
    b.pose(x * env(len(t), 0.03, 0.05), 0, 0, 0.8, 0.12)
    y = glissando(260, 1250, 0.5, 0.6)
    b.pose(y * np.linspace(0, 1, len(y)) ** 2 * env(len(y), 0.05, 0.05), 0.1, 0, 0.35, 0.1)
    b.pose(frappe(520, 190, 70, 0.13, 0.2), 0.66, 0, 0.8, 0.2)
def rot_(b, d, f0, force=1.0, salle=0.25):
    n = 14
    f = f0 * (1 + 0.16 * np.sin(np.linspace(0, 9, n)) + 0.1 * rng.standard_normal(n)) * np.linspace(1.15, 0.8, n)
    t = temps(d)
    a = voix_(f, d, ((420, 160, 1.0), (980, 220, 0.75), (2300, 400, 0.18)), 0.35)
    o = voix_(f, d, ((330, 130, 1.1), (720, 170, 0.8), (2200, 300, 0.1)), 0.35)
    m = 0.5 + 0.5 * np.sin(np.linspace(-1.5, 4.4, len(t)))
    x = (a * m + o * (1 - m)) * (0.55 + 0.45 * np.sin(TAU * np.cumsum(24 + 12 * np.sin(TAU * 1.3 * t)) / SR))
    b.pose(np.tanh(x / (np.abs(x).max() + 1e-9) * 2.4) * env(len(t), 0.03, d * 0.35), 0, 0, force, salle)
def s_rot(b):
    rot_(b, 1.1, 92)
def s_rot_petit(b):
    rot_(b, 0.42, 150)
def s_rot_geant(b):
    rot_(b, 3.4, 66, 1.1, 0.55)
    n = int(3.2 * SR)
    b.pose(filtre(bruit(n), 30, 130) * env(n, 0.3, 1.5) * 2.2, 0, 0, 0.8, 0.2)
def s_chante(b):
    d = 0.42
    t = temps(d)
    f = 523.25 * (1 + 0.012 * np.sin(TAU * 6 * t) * np.linspace(0, 1, len(t))) * (1 - 0.06 * np.exp(-t * 40))
    x = voix_(f, d, ((780, 160, 1.0), (1500, 260, 0.6), (3100, 400, 0.3)), 0.04)
    b.pose(x / np.abs(x).max() * env(len(t), 0.012, 0.13), 0, 0, 0.8, 0.3)
    b.pose(np.sin(TAU * 523.25 * t) * env(len(t), 0.008, 0.2), 0, 0, 0.35, 0.3)
def s_couac(b):
    d = 0.85
    for f0, p in ((523, -0.4), (554, 0.3), (740, 0.5), (415, -0.2)):
        f = np.linspace(f0, f0 * 0.62, 12) * (1 + 0.03 * rng.standard_normal(12))
        x = voix_(f, d, ((700, 170, 1.0), (1300, 260, 0.6), (2800, 400, 0.3)), 0.1)
        b.pose(x / np.abs(x).max() * env(len(x), 0.01, 0.35), 0.02 * rng.random(), p, 0.4, 0.25)
def s_clou(b):
    t = temps(0.16)
    b.pose((np.sin(TAU * 1318.5 * t) + 0.45 * np.sin(TAU * 1318.5 * 3.93 * t) * np.exp(-t * 60)) * np.exp(-t * 34), 0, 0, 0.7, 0.18)
    b.pose(filtre(bruit(300), 3000, 9000) * np.exp(-np.arange(300) / 40), 0, 0, 0.3, 0.05)
def s_bing(b):
    b.pose(cloche_(84, 0.8), 0, 0, 0.7, 0.25)
    b.pose(cloche_(91, 0.6), 0.03, 0, 0.45, 0.25)
    b.pose(frappe(330, 110, 50, 0.13, 0.7), 0, 0, 0.8, 0.1)
def s_hanche(b):
    b.pose(frappe(150, 48, 30, 0.35, 0.6), 0, 0, 1.0, 0.2)
    for k in range(12):
        b.pose(filtre(bruit(500), 1800, 8000) * np.exp(-np.arange(500) / 60), 0.03 + 0.035 * k + 0.01 * rng.random(), rng.random() - 0.5, 0.35 - 0.022 * k, 0.15)
def s_gobelet(b):
    for k in range(13):
        b.pose(frappe(900 + 700 * rng.random(), 420, 80, 0.05, 1.0), 0.055 * k + 0.02 * rng.random(), rng.random() - 0.5, 0.3 + 0.25 * rng.random(), 0.12)
    b.pose(frappe(230, 80, 40, 0.25, 0.9), 0.86, 0, 1.0, 0.25)
    b.pose(filtre(bruit(1800), 400, 3600) * np.exp(-np.arange(1800) / 260), 0.86, 0, 0.6, 0.15)
def s_grue(b):
    t = temps(0.7)
    x = np.sign(np.sin(TAU * np.cumsum(70 + 26 * np.minimum(1, t * 5)) / SR)) * 0.5 + 0.4 * bruit(len(t))
    b.pose(filtre(x, 120, 1400) * env(len(t), 0.05, 0.12), 0, 0, 0.5, 0.15)
    b.pose(frappe(1100, 500, 70, 0.07, 1.0), 0.68, 0, 0.6, 0.2)
def s_lourd(b):
    b.pose(frappe(140, 42, 24, 0.5, 0.5), 0, 0, 1.1, 0.25)
    b.pose(filtre(bruit(5000), 200, 1900) * np.exp(-np.arange(5000) / 700), 0, 0, 0.6, 0.2)
    for k in range(5):
        b.pose(filtre(bruit(500), 1500, 7000) * np.exp(-np.arange(500) / 60), 0.08 + 0.05 * k, rng.random() - 0.5, 0.2, 0.15)
def s_ecroule(b):
    for k in range(26):
        at = 1.9 * (k / 26) ** 1.25 + 0.03 * rng.random()
        v = 1 - 0.55 * k / 26
        if k % 3 == 0:
            b.pose(frappe(150 + 90 * rng.random(), 45, 26, 0.4, 0.7), at, rng.random() - 0.5, v, 0.3)
        elif k % 3 == 1:
            b.pose(verre_(700 + 1500 * rng.random(), 0.35, 1), at, rng.random() * 1.4 - 0.7, 0.4 * v, 0.3)
        b.pose(filtre(bruit(2600), 500 + 900 * rng.random(), 6500) * np.exp(-np.arange(2600) / 330), at, rng.random() - 0.5, 0.6 * v, 0.25)
    b.pose(cloche_(79, 1.2), 2.35, 0.3, 0.35, 0.4)
def s_machine(b):
    for k in range(9):
        b.pose(filtre(bruit(600), 1600, 7500) * np.exp(-np.arange(600) / 55), 0.075 * k + 0.02 * rng.random(), -0.4 + 0.09 * k, 0.75, 0.12)
        b.pose(frappe(700, 300, 80, 0.04, 0.6), 0.075 * k, 0, 0.35, 0.1)
    b.pose(cloche_(91, 0.8), 0.74, 0.4, 0.55, 0.35)
def s_rires(b):
    """Une salle qui rit : beaucoup de petites gorges, pas ensemble."""
    for p in range(17):
        f0, at, v = 130 + 210 * rng.random(), 0.35 * rng.random(), 0.4 + 0.6 * rng.random()
        pas, ou = 0.13 + 0.07 * rng.random(), rng.random() * 1.6 - 0.8
        for k in range(int(5 + 8 * rng.random())):
            d = pas * 0.62
            x = voix_(np.linspace(f0 * 1.12, f0 * 0.92, 4) * (1 - 0.02 * k), d, ((720 + 200 * rng.random(), 170, 1.0), (1250, 240, 0.6), (2700, 400, 0.25)), 0.5)
            b.pose(x / (np.abs(x).max() + 1e-9) * env(len(x), 0.012, d * 0.5), at + k * pas, ou, 0.2 * v * (1 - k * 0.055), 0.35)
def s_ciseaux(b):
    for k in range(2):
        n = int(0.13 * SR)
        b.pose(filtre(bruit(n), 2600, 10000) * np.linspace(0.2, 1, n) ** 1.5, 0.2 * k, 0, 0.6, 0.1)
        b.pose(filtre(bruit(300), 4000, 11000) * np.exp(-np.arange(300) / 40), 0.2 * k + 0.13, 0, 0.9, 0.12)
def s_poc(b):
    """Un personnage en papier qui fait un pas."""
    b.pose(filtre(bruit(1300), 500, 3800) * np.exp(-np.arange(1300) / 150), 0, 0, 0.8, 0.08)
    b.pose(frappe(320, 160, 70, 0.07, 0.3), 0, 0, 0.6, 0.08)


def s_badum(b):
    """Le tambour qui dit qu'il fallait rire."""
    for k, (at, f) in enumerate(((0, 190), (0.17, 150))):
        b.pose(frappe(f, f * 0.62, 26, 0.2, 0.5), at, -0.2 + 0.2 * k, 0.9, 0.15)
        b.pose(filtre(bruit(1500), 900, 6000) * np.exp(-np.arange(1500) / 200), at, 0, 0.35, 0.12)
    n = int(1.1 * SR)
    b.pose(filtre(bruit(n), 4200, 15000) * np.exp(-np.arange(n) / (0.26 * SR)), 0.42, 0.25, 0.75, 0.25)
    b.pose(frappe(95, 45, 22, 0.25, 0.4), 0.42, 0, 0.9, 0.12)
def bla_(b, formants, f0, d=0.15):
    x = voix_(np.array([f0 * 0.94, f0 * 1.08, f0 * 0.9]), d, formants, 0.1)
    b.pose(filtre(bruit(260), 1500, 5000) * np.exp(-np.arange(260) / 60), 0, 0, 0.25, 0.05)
    b.pose(x / (np.abs(x).max() + 1e-9) * env(len(x), 0.012, 0.06), 0.006, 0, 0.8, 0.1)
def s_bla_a(b):
    bla_(b, ((760, 150, 1.0), (1300, 200, 0.7), (2600, 400, 0.25)), 150)
def s_bla_o(b):
    bla_(b, ((420, 120, 1.0), (820, 160, 0.7), (2400, 400, 0.15)), 142)
def s_bla_i(b):
    bla_(b, ((310, 90, 1.0), (2200, 260, 0.7), (3000, 400, 0.4)), 165)
def s_bla_e(b):
    bla_(b, ((520, 130, 1.0), (1700, 230, 0.7), (2550, 400, 0.3)), 155)
def s_oh(b):
    """Une salle qui n'en revient pas."""
    for p in range(15):
        f0, d = 120 + 190 * rng.random(), 1.0 + 0.5 * rng.random()
        x = voix_(f0 * np.array([0.9, 1.12, 1.05, 0.8]), d, ((430, 120, 1.0), (850, 170, 0.6), (2400, 400, 0.12)), 0.3)
        b.pose(x / (np.abs(x).max() + 1e-9) * env(len(x), 0.12, 0.5), 0.16 * rng.random(), rng.random() * 1.6 - 0.8, 0.2, 0.4)
def s_hou(b):
    for p in range(15):
        f0, d = 105 + 120 * rng.random(), 1.3 + 0.5 * rng.random()
        x = voix_(f0 * np.array([1, 1.02, 0.94, 0.78]), d, ((330, 100, 1.0), (700, 150, 0.5), (2300, 400, 0.08)), 0.35)
        b.pose(x / (np.abs(x).max() + 1e-9) * env(len(x), 0.1, 0.5), 0.2 * rng.random(), rng.random() * 1.6 - 0.8, 0.22, 0.4)
def s_vitre(b):
    b.pose(filtre(bruit(1800), 2500, 12000) * np.exp(-np.arange(1800) / 160), 0, 0, 1.0, 0.2)
    for k in range(11):
        b.pose(verre_(1800 + 3600 * rng.random(), 0.22, 1), 0.02 + 0.55 * rng.random(), rng.random() * 1.6 - 0.8, 0.28, 0.3)


def village():
    """Saint-Glinglin, 112 : une guimbarde, une basse qui boite, une guitare trop contente, et quelqu'un qui siffle."""
    q = 60 / 112
    b = Bande(16 * 4 * q)
    acc = [(43, (55, 59, 62)), (43, (55, 59, 62)), (36, (55, 60, 64)), (43, (55, 59, 62)), (43, (55, 59, 62)), (45, (57, 61, 64)), (38, (54, 57, 62)), (38, (54, 60, 62))]
    air = {8: [(0, 79, .5), (.5, 81, .5), (1, 83, 1), (2, 83, .5), (2.5, 81, .5), (3, 79, 1)], 9: [(0, 76, .5), (.5, 74, 1.5), (2.5, 74, .5), (3, 76, .5), (3.5, 78, .5)], 10: [(0, 79, 1), (1, 79, .5), (1.5, 81, .5), (2, 84, 2)], 11: [(0, 83, 1), (1, 79, 3)],
           12: [(0, 79, .5), (.5, 81, .5), (1, 83, 1), (2, 83, .5), (2.5, 81, .5), (3, 79, 1)], 13: [(0, 81, .5), (.5, 85, 1.5), (2.5, 81, 1)], 14: [(0, 78, .5), (.5, 81, .5), (1, 86, 1), (2, 84, .5), (2.5, 81, .5), (3, 78, 1)], 15: [(0, 79, 1), (1.5, 74, .5), (2, 79, 1.6)]}
    for mes in range(16):
        t0, (r, v) = mes * 4 * q, acc[mes % 8]
        if mes == 15:
            r, v = 43, (55, 59, 62)
        for k, m in ((0, r), (1, r), (2, r + (7 if r < 42 else -5)), (3, r + 2 if mes % 2 else r)):
            note(b, contrebasse, t0 + k * q + (0.02 if k == 1 else 0), m, q * 0.7, 0.85 if k % 2 == 0 else 0.55, 0, 0.6, 0.05)
        for k in range(8):
            for i, m in enumerate(v if k % 2 else (v[k // 2 % 3],)):
                b.pose(corde(m + 12, 0.28, 0.7, 0.985, 0.16), t0 + k * q / 2 + i * 0.008, -0.35, 0.3, 0.12)
            b.pose(balai(0.6 if k % 4 == 2 else 0.3, 0.1), t0 + k * q / 2, 0.3, 0.32, 0.1)
        for k in (1, 3):
            b.pose(doigts(0.7), t0 + k * q, 0.2, 0.42, 0.2)
        if mes % 2 == 0:
            for k in (0, 1.5, 2):
                b.pose(guimbarde(43 if r != 36 else 48, 0.35, 0.7), t0 + k * q, 0.4, 0.22, 0.2)
        for pos, m, d in air.get(mes, []):
            note(b, siffle, t0 + pos * q, m, d * q * 0.95, 0.7, 0.15, 0.24, 0.45)
        if mes in (3, 11):
            b.pose(frappe(420, 160, 30, 0.3, 0.2), t0 + 3.5 * q, 0.5, 0.35, 0.3)
    return b.mixe(1.2, 7000)


BRUITS = dict(tic=0.3, pop=0.25, glisse=0.6, carte=0.5, bon=1.6, faux=1.0, trinque=2.0, glou=2.6, applaudit=3.2, hoquet=0.5, casse=1.4, boum=2.2, roule=1.8, revele=1.8, gagne=2.8, perdu=2.8, taffe=4.2, secoue=0.4, papier=1.2, inspire=5.2, expire=6.2, verse=1.4, gong=2.0, craie=0.3,
              pet_trompette=1.3, pet_tuba=1.9, pet_rafale=1.7, pet_timide=0.8, pet_mouille=1.6, pet_ballon=2.0, pet_question=1.1, pet_moteur=2.4, pet_fantome=2.6, pet_cathedrale=3.4, pet_canard=1.4, pet_bouquet=3.8, pet_court=0.5,
              tonnerre=4.0, train=4.0, marteau=3.5, avion=4.0, meuh=2.2, sabots=0.9, photo=1.0, sonnerie=2.0, gonfle=0.5, trappe=1.6,
              gorgee=0.6, bouffee=1.4, double=1.6, bip=0.2, biiip=1.1, coupe=0.5, alarme=0.9, kaboum=4.2, desarme=1.6, cloque=0.9, piece=0.6, pose=0.5, tape=0.4, crache=0.25, spray=0.6, croque=0.8, vague=1.6, flac=0.35,
              sifflet=0.9, toux=1.9, ronfle=2.4, oeuf=1.5, piou=0.4,
              bond=0.35, plouf=1.0, coule=1.3, tire=0.5, gresille=0.65, flambe=1.2, levier=0.9, cran=0.12, rouleau=0.6, jackpot=3.4, clairon=1.7, gronde=1.2,
              sifflote=3.0, cloche=2.4, claque=0.45, fouet=0.35, ressort=0.9, meche=2.3, retour=0.9, etoiles=1.8,
              cartouche=0.4, culasse=0.7, chien=0.35, coeur=0.5, tromblon=1.6, splatch=0.95, dent=0.3, machoire=0.7, grogne=1.4, goutte=0.25, deborde=1.1, balle=0.15, dedans=0.4, adjuge=0.6, clochette=1.2,
              atterrit=0.5, grince=1.0, tremble=2.1, craque=0.8, floc=0.95, grille_pain=1.1, coquille=0.35, slurp=0.95, rot=1.3, rot_petit=0.6, rot_geant=4.0, chante=0.6, couac=1.0, clou=0.25, bing=0.9, hanche=0.7, gobelet=1.3,
              grue=0.85, lourd=0.8, ecroule=3.4, machine=1.5, rires=2.8, ciseaux=0.5, poc=0.18,
              badum=1.6, bla_a=0.18, bla_o=0.18, bla_i=0.18, bla_e=0.18, oh=1.9, hou=2.1, vitre=0.9)
MUSIQUES = dict(apero=apero, suspense=suspense, nuage=nuage, velours=velours, lagune=lagune, danse=danse, bombe=bombe, buffet=buffet, fete=fete, marche=marche, duel=duel, salle=salle, village=village)


def fin(x, rms=None, crete=0.89):
    """Une même force pour toutes, sans jamais saturer."""
    x = x - x.mean(0)
    if rms:
        x = x * (rms / np.sqrt((x**2).mean()))
        x = np.tanh(x / 0.95) * 0.95 if np.abs(x).max() > crete else x
        return x * min(1, crete / np.abs(x).max())
    return x * (crete / np.abs(x).max())


def mp3(x, debit):
    p = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", str(x.shape[1]), "-i", "-", "-b:a", debit, "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], input=p, stdout=subprocess.PIPE, check=True).stdout


def main():
    ecoute = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
    table, tout = {}, b""

    def garde(nom, x, debit, *boucle):
        nonlocal tout
        if ecoute:
            ecoute.mkdir(parents=True, exist_ok=True)
            np.save(ecoute / f"{nom}.npy", x.astype(np.float32))
        b = mp3(x, debit)
        table[nom] = [len(tout), len(b), *boucle]
        tout += b

    for nom, d in BRUITS.items():
        x = fin(court(d, globals()[f"s_{nom}"]))
        # Pas de fin coupée net.
        x[-1600:] *= np.linspace(1, 0, 1600)[:, None]
        garde(nom, x, "64k")
    for nom, f in MUSIQUES.items():
        x = fin(f(), {"lagune": 0.07, "nuage": 0.115, "danse": 0.135}.get(nom, 0.125))
        s = len(x) / SR
        # Un peu de la fin avant, un peu du début après : la boucle passe au milieu, sans couture.
        m = SR // 2
        garde(nom, np.concatenate([x[-m:], x, x[:m]]), "96k", 0.3, round(0.3 + s, 6))
        print(nom, round(s, 1), "s", flush=True)
    (ICI / "src/soiree/sons.bin").write_bytes(tout)
    (ICI / "src/soiree/sons.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
    print(len(table), "sons,", round(len(tout) / 1e6, 2), "Mo")


if __name__ == "__main__":
    main()
