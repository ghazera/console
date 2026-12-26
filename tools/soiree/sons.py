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


BRUITS = dict(tic=0.3, pop=0.25, glisse=0.6, carte=0.5, bon=1.6, faux=1.0, trinque=2.0, glou=2.6, applaudit=3.2, hoquet=0.5, casse=1.4, boum=2.2, roule=1.8, revele=1.8, gagne=2.8, perdu=2.8, taffe=4.2, secoue=0.4, papier=1.2, inspire=5.2, expire=6.2, verse=1.4, gong=2.0, craie=0.3)
MUSIQUES = dict(apero=apero, suspense=suspense, nuage=nuage, velours=velours, lagune=lagune)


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
        x = fin(f(), {"lagune": 0.07, "nuage": 0.115}.get(nom, 0.125))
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
