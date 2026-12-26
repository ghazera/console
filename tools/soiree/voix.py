"""Fait lire les répliques de Marcel, hors ligne, une fois pour toutes.

  node tools/soiree/textes.mjs > repliques.json
  python -I tools/soiree/voix.py repliques.json DOSSIER_VOIX [DOSSIER_ECOUTE]

DOSSIER_VOIX contient vits-piper-fr_FR-upmc-medium (voix « Pierre », UPMC, CC BY-SA 4.0).
DOSSIER_ECOUTE, facultatif, contient sherpa-onnx-whisper-small : chaque réplique est alors
réécoutée par la machine, et relue autrement si elle n'est pas comprise.
Écrit src/soiree/voix.bin (les mp3 bout à bout) et src/soiree/voix.json (où commence chacun).
"""
import difflib, hashlib, json, pathlib, re, subprocess, sys, unicodedata
import numpy as np
from piper import PiperVoice, SynthesisConfig

ICI = pathlib.Path(__file__).resolve().parents[2]
lignes = json.load(open(sys.argv[1], encoding="utf-8"))
voix = pathlib.Path(sys.argv[2])
modele = next(voix.rglob("fr_FR-upmc-medium.onnx"))
garde = voix / "marcel"
garde.mkdir(exist_ok=True)
piper = PiperVoice.load(str(modele))
TAUX = piper.config.sample_rate
# Ce que la voix lit mal, écrit comme il faut l'entendre.
SONS = {"DJ": "dit-djé", "Kévin": "Kévinne", "selfie": "selfi", "sushis": "souchi", "burgers": "beurgueurs", "Nintendo": "Nintèndo", "tagada": "tagadah", "vu(e)": "vu", "Tagada": "Tagadah"}
oreille = None
if len(sys.argv) > 3:
    import sherpa_onnx

    d = str(next(pathlib.Path(sys.argv[3]).rglob("small-encoder.int8.onnx")).parent) + "/small-"
    oreille = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d + "encoder.int8.onnx", decoder=d + "decoder.int8.onnx", tokens=d + "tokens.txt", language="fr", num_threads=4)


def lire(texte, essai):
    """Une réplique, avec ses silences : trois points font attendre."""
    for a, b in SONS.items():
        texte = re.sub(rf"\b{a}\b", b, texte)
    morceaux = []
    for i, bout in enumerate(re.split(r"\s*\.\.\.\s*", texte)):
        if i:
            morceaux.append(np.zeros(int(TAUX * 0.62), np.float32))
        if not re.search(r"\w", bout):
            continue
        # Un peu plus de vie que d'habitude, un peu moins à chaque nouvel essai.
        reglage = SynthesisConfig(speaker_id=1, length_scale=(0.98, 1.05, 1.12, 1.02)[essai % 4], noise_scale=(0.8, 0.66, 0.5, 0.4)[essai % 4], noise_w_scale=(1.0, 0.8, 0.6, 0.5)[essai % 4])
        for c in piper.synthesize(bout, reglage):
            morceaux.append(c.audio_float_array)
            morceaux.append(np.zeros(int(TAUX * 0.13), np.float32))
    return np.concatenate(morceaux)


def simple(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in t if not unicodedata.combining(c))).strip()


def comprise(son, texte):
    if not oreille:
        return 1.0, ""
    s = oreille.create_stream()
    s.accept_waveform(TAUX, son)
    oreille.decode_stream(s)
    return difflib.SequenceMatcher(None, simple(texte).replace(" ", ""), simple(s.result.text).replace(" ", "")).ratio(), s.result.text


# Une voix d'animateur : plus près du micro, un peu plus haute, un peu nasale.
FILTRE = "silenceremove=start_periods=1:start_threshold=-46dB,rubberband=pitch=1.06:formant=preserved,highpass=f=95,equalizer=f=1500:t=q:w=1.1:g=3,equalizer=f=3200:t=q:w=1.2:g=3.5,acompressor=threshold=-22dB:ratio=3.5:attack=6:release=120:makeup=4,alimiter=limit=0.9"
rate = []
for n, (nom, texte) in enumerate(lignes.items()):
    f = garde / f"{hashlib.sha1((nom + texte + FILTRE).encode()).hexdigest()[:16]}.mp3"
    lignes[nom] = f
    if f.exists():
        continue
    meilleur = (-1.0, None, "")
    for essai in range(4):
        son = lire(texte, essai)
        note, entendu = comprise(son, texte)
        if note > meilleur[0]:
            meilleur = (note, son, entendu)
        if note > 0.86:
            break
    note, son, entendu = meilleur
    if note < 0.8:
        rate.append(f"{note:.2f} {nom} : {texte}\n      entendu : {entendu}")
    brut = (np.clip(son, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(TAUX), "-ac", "1", "-i", "-", "-af", FILTRE, "-ar", "24000", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", str(f)], input=brut, check=True)
    if n % 40 == 0:
        print(n, "/", len(lignes), flush=True)
table, tout = {}, b""
for nom, f in lignes.items():
    b = f.read_bytes()
    table[nom] = [len(tout), len(b)]
    tout += b
(ICI / "src/soiree/voix.bin").write_bytes(tout)
(ICI / "src/soiree/voix.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
print(len(table), "répliques,", round(len(tout) / 1e6, 1), "Mo")
print("Mal comprises :\n" + "\n".join(rate) if rate else "Toutes comprises.")
