"""Fait lire les répliques de Marcel, du colonel, d'Astérion et des visiteurs, une fois pour toutes.

  node tools/soiree/textes.mjs > repliques.json
  python tools/soiree/voix.py repliques.json DOSSIER_VOIX DOSSIER_ECOUTE [NOMBRE]

Marcel et le colonel sont dits par ElevenLabs (eleven_v4), avec l'indication de jeu de intentions.py.
La clé se donne dans ELEVENLABS_API_KEY ; elle n'est écrite nulle part. Environ 0,22 crédit par lettre.
Astérion, le voisin, le livreur et la maman sont lus hors ligne : DOSSIER_VOIX contient sherpa-onnx-supertonic-3-tts (Supertone, OpenRAIL-M).
DOSSIER_ECOUTE contient sherpa-onnx-whisper-small : chaque réplique finie est réécoutée par la
machine, mot à mot, et redite jusqu'à être comprise. NOMBRE : lecteurs en parallèle (4).
Écrit les mp3 bout à bout, et où commence chacun. Ce qui est déjà dans src/soiree/voix.bin y reste ;
le reste va dans src/soiree/suite.bin et suite.json : un fichier de cent mégaoctets ne passe plus.
"""
import difflib, hashlib, json, os, pathlib, re, subprocess, sys, tempfile, time, unicodedata
from multiprocessing import Pool
import numpy as np
from intentions import intention

ICI = pathlib.Path(__file__).resolve().parents[2]
TAUX, ESSAIS, VERSION = 24000, 6, "3"
# Qui parle : la voix, la vitesse, et de combien le corps est plus gros que la voix.
HORS_LIGNE = {"mino": (9, 1.02, 0.9), "voisin": (6, 1.0, 0.94), "livreur": (5, 1.12, 1.04), "maman": (1, 1.0, 1.06),
             # Le commentateur du stade, la broyeuse de bureau, la voix des bandes-annonces.
             "comm": (8, 1.2, 1.04), "broy": (4, 0.9, 0.95), "affiche": (7, 0.88, 0.85)}
# « Flamant rose », dessinée pour Marcel ; « Harry », une voix du catalogue, pour le colonel. Les cinq autres sont inventées.
ONZE = {"marcel": "84VjG6eri3CRkEV9Bjkf", "col": "SOYHLrjzK2X1ezoPC6cr", "mamie": "CPWiUqGoikryBNk6tdXJ", "gps": "qWlC17LTDoOJA9alrR2H", "vache": "3660ZJapsiEesh3uPKn9", "nain": "c4gXAy2od1VDiKekhOBI", "fantome": "PAsaTvnbqpYPI4rPwIE5",
        # Le cinéma Rigolo : l'annonceur de 1932, et celui qui chuchote.
        "speaker": "7Gu278zktYNzrFnqF99x", "sourire": "JhezBuWqeJ7YAifxL2VT",
        # « Vice caché » : celle qui est restée, celui qui est resté, et la voix devant le fourgon. Prêtées par ceux de la route.
        "defunte": "QhLnYnbZWKCT0S50qGsN", "defunt": "F9vrTFofk0RxMX7T6t6Z", "autre": "1MvyXcoc749d8Ox0Obwe",
        # « Pension complète » : le concierge, le groom, le chef de rang, et celui qui est de trop.
        "tenancier": "HQUr9jkvOdWJIBtgdrZ4", "groom": "pZhYA75gxBE4DxAZrwG3", "rang": "M2K2zkvzV3sWPjjDS7BO", "double": "1MvyXcoc749d8Ox0Obwe",
        # La Récré : le soleil en carton.
        "soleil": "vo2941DHa6wfHVnAjn6G",
        # La dernière minute : celle qui vient pour du sel, celui qui a son casque, et celui qui était déjà dans l'armoire.
        "voisine": "5HqvuX4D0bePcwjUpWHu", "kevin": "zODtRxEH7txU3Drclrii", "pyjama": "F9vrTFofk0RxMX7T6t6Z",
        # La maison au bout de la route : la radio, et ceux qui frappent. Personne n'existe.
        "radio": "KDYDdzksiMtPBiMd8T0r", "nadia": "qslaD3vXnzHOVf5kGRKC", "moussa": "bqfOaWEOySWu1773zNTg", "armand": "M2K2zkvzV3sWPjjDS7BO", "solene": "QhLnYnbZWKCT0S50qGsN", "linh": "1MvyXcoc749d8Ox0Obwe", "yvon": "F9vrTFofk0RxMX7T6t6Z", "odette": "5joNNJStdJX4OPKDo7KM", "ferrand": "HQUr9jkvOdWJIBtgdrZ4", "ingrid": "e8H7CUrcAV0K5JFXRb5G", "bruno": "pZhYA75gxBE4DxAZrwG3",
        # « À l'envers » : ceux du village ont laissé un message sur la bande.
        "vlmamie": "CPWiUqGoikryBNk6tdXJ", "vlvache": "3660ZJapsiEesh3uPKn9", "vlgendarme": "HQUr9jkvOdWJIBtgdrZ4", "vlgamin": "FGY2WhTYpPnrIDTdsKH5", "vlcure": "M2K2zkvzV3sWPjjDS7BO", "vlboulangere": "cgSgspJ2msm6clMCkdW9",
        "vldocteur": "JBFqnCBsd6RMkjVDRZzb", "vltonton": "F9vrTFofk0RxMX7T6t6Z", "vlcoach": "IKne3meq5aSn9XLyUdCD", "vlpigeon": "N2lVS1w4EtoT3dr4eOWO", "vlmaire": "nPczCjzI2devNBz1zQrb", "vlstagiaire": "QhLnYnbZWKCT0S50qGsN"}
MODELE = "eleven_v4"
# Au-delà, on s'arrête : personne ne veut d'une surprise sur la facture.
PLAFOND = 25000
# Ce que la voix lit mal, écrit comme il faut l'entendre.
SONS = {r"DJ\b": "didjé", r"selfie": "selfi", r"burgers": "beurgueurs", r"vu\(e\)": "vu", r"O\.N\.U\.": "ONU", r"\bMeuh\b": "Meuuuh", r"\bJonathan\b": "Jaune attend"}
tts = asr = None
# « fantome_table » : c'est Marcel qui parle d'un fantôme.
qui = lambda nom: nom.split("_")[0] if not nom.startswith("fantome_table") and nom.split("_")[0] in (*[v for v in ONZE if v != "marcel"], *HORS_LIGNE) else "marcel"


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


def onze(nom, texte, essai):
    """La même réplique, jouée. Rend le son et ce qu'il a coûté."""
    corps = {"text": f"{intention(nom)} {texte}".strip(), "model_id": MODELE, "language_code": "fr", "seed": 7 + 11 * essai}
    cle = os.environ.get("ELEVENLABS_API_KEY")
    for attente in (2, 6, 15, 40, 0):
        with tempfile.TemporaryDirectory() as d:
            f = pathlib.Path(d) / "son"
            r = subprocess.run(["curl", "-sS", "-m", "90", "-K", "-", "-D", "-", "-o", str(f), "-H", "Content-Type: application/json", "-d", json.dumps(corps), f"https://api.elevenlabs.io/v1/text-to-speech/{ONZE[qui(nom)]}?output_format=pcm_24000"], input=f'header = "xi-api-key: {cle}"' if cle else "", capture_output=True, text=True)
            codes, prix = re.findall(r"^HTTP/\S+ (\d+)", r.stdout, re.M), re.search(r"^character-cost: (\d+)", r.stdout, re.M | re.I)
            if codes and codes[-1] == "200":
                x = np.frombuffer(f.read_bytes(), "<i2").astype(np.float32) / 32768
                return serre(bords(x, 24000), 24000, 0.75), 24000, int(prix.group(1)) if prix else 0
            quoi = f.read_text(errors="replace")[:300] if f.exists() else r.stderr[:300]
        if codes and codes[-1] in ("400", "401", "403", "404", "422"):
            break
        time.sleep(attente)
    raise RuntimeError(f"{nom} : {codes[-1:]} {quoi}")


mots = lambda t: re.sub(r"[^a-z0-9 ]+", " ", "".join(c for c in unicodedata.normalize("NFD", t.lower().replace("œ", "oe")) if not unicodedata.combining(c))).split()


NOMBRES = set("deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt trente quarante cinquante soixante cent cents mille heures milliards millions".split())


def note(attendu, entendu):
    a, b = mots(attendu), mots(entendu)
    if re.search(r"\d", entendu):
        # La machine écrit 1971 : les nombres ne comptent plus, d'un côté comme de l'autre.
        a, b = [x for x in a if x not in NOMBRES], [x for x in b if x not in NOMBRES and not re.search(r"\d", x)]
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
    ici, cout, mieux = HORS_LIGNE.get(qui(nom)), 0, (-1.0, b"", "")
    for essai in range(ESSAIS if ici else 5 if len(texte) < 40 else 3):
        if ici:
            mp3 = finit(*lire(texte, *ici[:2], essai), ici[2])
        else:
            x, taux, prix = onze(nom, texte, essai)
            cout += prix
            mp3 = finit(x, taux, 1)
        entendu = entend(mp3)
        n = note(texte, entendu)
        # Trop long ou trop court pour ce qu'il y a à dire : il a ajouté quelque chose, ou il en a mangé.
        d = len(mp3) / 6000 / max(6, len(re.sub(r"\W", "", texte)))
        if not 0.035 < d < 0.2 and len(texte) > 16:
            n = min(n, 0.8)
        if n > mieux[0]:
            mieux = (n, mp3, entendu)
        if n >= (0.94 if ici and essai < 3 else 0.9 if ici else 0.88):
            break
    f.write_bytes(mieux[1])
    f.with_suffix(".json").write_text(json.dumps([round(mieux[0], 3), mieux[2]], ensure_ascii=False))
    return nom, cout


def essaie(tache):
    try:
        return (*fait(tache), "")
    except RuntimeError as e:
        if "quota_exceeded" not in str(e):
            raise
        return tache[0], 0, str(e)


def ou(garde, nom, texte):
    """Une réplique déjà dite de la même façon n'est pas redite."""
    if qui(nom) in HORS_LIGNE:
        cle = qui(nom) + texte + VERSION
    else:
        cle = "|".join((MODELE, ONZE[qui(nom)], intention(nom), texte))
    return garde / f"{hashlib.sha1(cle.encode()).hexdigest()[:18]}.mp3"


if __name__ == "__main__":
    lignes = json.load(open(sys.argv[1], encoding="utf-8"))
    garde = pathlib.Path(sys.argv[2]) / "faites"
    garde.mkdir(exist_ok=True)
    fichiers = {nom: ou(garde, nom, texte) for nom, texte in lignes.items()}
    reste = {f: (nom, lignes[nom], f) for nom, f in fichiers.items() if not f.with_suffix(".json").exists()}
    print(len(lignes), "répliques,", len(reste), "à dire", flush=True)
    if reste:
        with Pool(int(sys.argv[4]) if len(sys.argv) > 4 else 4, prepare, (sys.argv[2], sys.argv[3])) as p:
            total = 0
            for k, (nom, cout, erreur) in enumerate(p.imap_unordered(essaie, reste.values())):
                total += cout
                if erreur:
                    # Plus de crédits : les voix hors ligne continuent, celle-ci se lit dans sa bulle en attendant.
                    print("Plus de crédits pour", nom, flush=True)
                if k % 20 == 0:
                    print(k, "/", len(reste), "-", total, "crédits", flush=True)
                if total > PLAFOND:
                    p.terminate()
                    sys.exit(f"Arrêt : {total} crédits.")
            print(total, "crédits", flush=True)
    ici = ICI / "src/soiree"
    avant, dedans = json.loads((ici / "voix.json").read_text()), (ici / "voix.bin").read_bytes()
    table, tout, notes, muettes = {}, bytearray(), [], []
    for nom, f in fichiers.items():
        if not f.with_suffix(".json").exists():
            muettes.append(nom)
            continue
        b = f.read_bytes()
        n, entendu = json.loads(f.with_suffix(".json").read_text())
        notes.append((n, nom, lignes[nom], entendu))
        if nom in avant and dedans[avant[nom][0] : sum(avant[nom])] == b:
            continue
        table[nom] = [len(tout), len(b)]
        tout += b
    (ici / "suite.bin").write_bytes(tout)
    (ici / "suite.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
    print(len(table), "répliques nouvelles,", round(len(tout) / 1e6, 1), "Mo,", round(len(tout) / 6000), "s ; compréhension moyenne", round(float(np.mean([n[0] for n in notes])), 3))
    if muettes:
        print(len(muettes), "sans voix :", " ".join(muettes))
    for n, nom, dit, entendu in sorted(notes):
        if n < 0.88:
            print(f"{n:.2f} {nom} : {dit}\n     entendu : {entendu}")
