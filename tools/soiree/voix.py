"""Fait lire les répliques de Marcel et d'Astérion, hors ligne, une fois pour toutes.

  node tools/soiree/textes.mjs > repliques.json
  python tools/soiree/voix.py repliques.json DOSSIER_VOIX DOSSIER_ECOUTE [NOMBRE]

DOSSIER_VOIX contient sherpa-onnx-supertonic-3-tts (Supertone, modèle OpenRAIL-M).
DOSSIER_ECOUTE contient sherpa-onnx-whisper-small : chaque réplique finie est réécoutée par la
machine, mot à mot, et redite jusqu'à être comprise. NOMBRE : lecteurs en parallèle (4).
Écrit src/soiree/voix.bin (les mp3 bout à bout) et src/soiree/voix.json (où commence chacun).
"""
import difflib, hashlib, json, pathlib, re, subprocess, sys, unicodedata
from multiprocessing import Pool
import numpy as np

ICI = pathlib.Path(__file__).resolve().parents[2]
TAUX, ESSAIS, VERSION = 24000, 6, "3"
# Qui parle : la voix, la vitesse, et de combien le corps est plus gros que la voix.
QUI = {"marcel": (5, 1.0, 1.0), "mino": (9, 1.02, 0.9)}
# Ce que la voix lit mal, écrit comme il faut l'entendre.
SONS = {r"DJ\b": "didjé", r"selfie": "selfi", r"burgers": "beurgueurs", r"vu\(e\)": "vu", r"O\.N\.U\.": "ONU", r"\bMeuh\b": "Meuuuh", r"\bJonathan\b": "Jaune attend"}
tts = asr = None


def prepare(voix, ecoute):
    global tts, asr
    import sherpa_onnx as s

    d = next(pathlib.Path(voix).rglob("vector_estimator.int8.onnx")).parent
    m = s.OfflineTtsSupertonicModelConfig(*[str(d / x) for x in ("duration_predictor.int8.onnx", "text_encoder.int8.onnx", "vector_estimator.int8.onnx", "vocoder.int8.onnx", "tts.json", "unicode_indexer.bin", "voice.bin")])
    tts = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m, num_threads=1)))
    e = str(next(pathlib.Path(ecoute).rglob("small-encoder.int8.onnx")).parent) + "/small-"
    asr = s.OfflineRecognizer.from_whisper(encoder=e + "encoder.int8.onnx", decoder=e + "decoder.int8.onnx", tokens=e + "tokens.txt", language="fr", num_threads=1)


def bords(x, taux, seuil=0.012):
    """Enlève le vide autour, sans mordre sur la voix, et adoucit les deux bouts."""
    fort = np.flatnonzero(np.abs(x) > seuil * max(0.2, np.abs(x).max()))
    if len(fort):
        x = x[max(0, fort[0] - int(0.03 * taux)) : fort[-1] + int(0.14 * taux)].copy()
    a, b = int(0.008 * taux), min(len(x), int(0.06 * taux))
    x[:a] *= np.linspace(0, 1, a)[: len(x)]
    x[-b:] *= np.linspace(1, 0, b)
    return x


def serre(x, taux, long=0.55, seuil=0.02):
    """Aucun blanc plus long qu'une respiration : ceux que l'on veut sont écrits."""
    n = int(0.02 * taux)
    e = np.abs(x[: len(x) // n * n]).reshape(-1, n).max(1) < seuil * max(0.2, np.abs(x).max())
    garde, suite = np.ones(len(x), bool), 0
    for i, calme in enumerate(e):
        suite = suite + 1 if calme else 0
        if suite * n > long * taux:
            garde[i * n : (i + 1) * n] = False
    return x[garde]


def lire(texte, sid, vitesse, essai):
    """Une réplique, avec ses silences : trois points font attendre."""
    import sherpa_onnx as s

    for a, b in SONS.items():
        texte = re.sub(a, b, texte)
    morceaux, taux = [], 44100
    for i, bout in enumerate(re.split(r"\s*\.\.\.\s*", texte)):
        if i:
            morceaux.append(np.zeros(int(taux * 0.55), np.float32))
        if not re.search(r"\w", bout):
            continue
        g = s.GenerationConfig()
        g.sid, g.speed, g.num_steps, g.extra = sid, vitesse * (1, 1, 0.95, 1.04, 0.92, 1, 0.9)[essai % 7], (8, 8, 10, 8, 12, 16, 10)[essai % 7], {"lang": "fr"}
        a = tts.generate(bout, g)
        taux = a.sample_rate
        morceaux.append(serre(bords(np.array(a.samples, np.float32), taux), taux))
    return np.concatenate(morceaux), taux


mots = lambda t: re.sub(r"[^a-z0-9 ]+", " ", "".join(c for c in unicodedata.normalize("NFD", t.lower().replace("œ", "oe")) if not unicodedata.combining(c))).split()


def note(attendu, entendu):
    a, b = mots(attendu), mots(entendu)
    m = difflib.SequenceMatcher(None, a, b, False).ratio()
    a, b = "".join(a), "".join(b)
    # Les mêmes lettres, coupées autrement, sonnent pareil.
    n = max(m, difflib.SequenceMatcher(None, a, b, False).ratio() - 0.03)
    return n if bouts(a, b) else min(n, 0.7)


def bouts(a, b, n=9):
    """Le premier et le dernier mot comptent plus que les autres : ce sont eux que l'on avale."""
    if len(a) < 2 * n or re.search(r"\d", b):
        return True
    pres = lambda x, y: sum(k.size for k in difflib.SequenceMatcher(None, x, y, False).get_matching_blocks()) / n
    return pres(a[:n], b[: n + 5]) >= 0.5 and pres(a[-n:], b[-n - 5 :]) >= 0.5


def ffmpeg(entree, *args):
    return subprocess.run(["ffmpeg", "-loglevel", "error", *args, "-"], input=entree, stdout=subprocess.PIPE, check=True).stdout


def finit(x, taux, corps):
    """Près du micro, toujours aussi fort, jamais écrasé."""
    f = "highpass=f=75,equalizer=f=230:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140,aresample=24000"
    if corps != 1:
        f = f"asetrate={int(taux * corps)},aresample={taux},atempo={1.02 / corps:.4f},equalizer=f=140:t=q:w=1:g=4," + f
    y = np.frombuffer(ffmpeg((np.clip(x * 0.7 / max(1e-6, np.abs(x).max()), -1, 1) * 32767).astype("<i2").tobytes(), "-f", "s16le", "-ar", str(taux), "-ac", "1", "-i", "-", "-af", f, "-f", "s16le"), "<i2").astype(np.float32) / 32768
    voix = np.abs(y) > 0.02
    y = y * (0.15 / max(1e-4, np.sqrt((y[voix] ** 2).mean()) if voix.any() else 1))
    # Les crêtes sont arrondies, pas coupées.
    haut = 0.7
    y = np.where(np.abs(y) > haut, np.sign(y) * (haut + 0.2 * np.tanh((np.abs(y) - haut) / 0.2)), y)
    return ffmpeg((y * 32767).astype("<i2").tobytes(), "-f", "s16le", "-ar", str(TAUX), "-ac", "1", "-i", "-", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3")


def entend(mp3):
    x = np.frombuffer(ffmpeg(mp3, "-f", "mp3", "-i", "-", "-f", "s16le", "-ar", "16000"), "<i2").astype(np.float32) / 32768
    s = asr.create_stream()
    s.set_option("max_tokens_per_second", "20")
    s.accept_waveform(16000, x)
    asr.decode_stream(s)
    return s.result.text


def fait(tache):
    nom, texte, f = tache
    sid, vitesse, corps = QUI["mino" if nom.startswith("mino_") else "marcel"]
    mieux = (-1.0, b"", "")
    for essai in range(ESSAIS):
        mp3 = finit(*lire(texte, sid, vitesse, essai), corps)
        entendu = entend(mp3)
        n = note(texte, entendu)
        if n > mieux[0]:
            mieux = (n, mp3, entendu)
        if n >= (0.94 if essai < 3 else 0.9):
            break
    f.write_bytes(mieux[1])
    f.with_suffix(".json").write_text(json.dumps([round(mieux[0], 3), mieux[2]], ensure_ascii=False))
    return nom


if __name__ == "__main__":
    lignes = json.load(open(sys.argv[1], encoding="utf-8"))
    garde = pathlib.Path(sys.argv[2]) / "faites"
    garde.mkdir(exist_ok=True)
    fichiers = {nom: garde / f"{hashlib.sha1((nom.split('.')[0].startswith('mino_') * 'mino' + texte + VERSION).encode()).hexdigest()[:18]}.mp3" for nom, texte in lignes.items()}
    reste = {f: (nom, lignes[nom], f) for nom, f in fichiers.items() if not f.with_suffix(".json").exists()}
    print(len(lignes), "répliques,", len(reste), "à dire", flush=True)
    if reste:
        with Pool(int(sys.argv[4]) if len(sys.argv) > 4 else 4, prepare, (sys.argv[2], sys.argv[3])) as p:
            for k, nom in enumerate(p.imap_unordered(fait, reste.values())):
                if k % 20 == 0:
                    print(k, "/", len(reste), flush=True)
    table, tout, notes = {}, b"", []
    for nom, f in fichiers.items():
        b = f.read_bytes()
        n, entendu = json.loads(f.with_suffix(".json").read_text())
        notes.append((n, nom, lignes[nom], entendu))
        table[nom] = [len(tout), len(b)]
        tout += b
    (ICI / "src/soiree/voix.bin").write_bytes(tout)
    (ICI / "src/soiree/voix.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
    print(len(table), "répliques,", round(len(tout) / 1e6, 1), "Mo,", round(len(tout) / 6000), "s ; compréhension moyenne", round(float(np.mean([n[0] for n in notes])), 3))
    for n, nom, dit, entendu in sorted(notes):
        if n < 0.9:
            print(f"{n:.2f} {nom} : {dit}\n     entendu : {entendu}")
