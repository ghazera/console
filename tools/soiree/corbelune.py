"""Les voix, les bruits et les musiques du manoir de Corbelune, une fois pour toutes.

  python tools/soiree/corbelune.py DOSSIER [voix ASR] [sons] [monte]      (numpy, scipy, ffmpeg ; sherpa_onnx pour se relire)

Les répliques sont dans src/soiree/corbelune/paroles.json : qui, comment, quoi. Ce qui est déjà dans DOSSIER n'est pas redemandé.
Écrit src/soiree/corbelune/corbelune.bin (les mp3 bout à bout) et corbelune.json : début, longueur, puis les deux bords de la boucle pour une musique.
"""
import hashlib, json, os, pathlib, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import onze, voix

ICI = pathlib.Path(__file__).resolve().parents[2] / "src/soiree/corbelune"
PAROLES = json.loads((ICI / "paroles.json").read_text())
# Les six invités ; Marcel raconte, et ses répliques sont dans mots-enquete.ts, avec les autres. L'horloger et la docteure sont prêtés par une autre maison.
QUI = json.loads((pathlib.Path(__file__).parent / "corbelune-voix.json").read_text())
FIN = " Instrumental only, no vocals. Starts immediately, perfectly steady tempo, no intro, no fade out, seamless loop."
MUSIQUES = {
    "salon": (60, 0.08, "Waiting in the hall of an old Victorian manor on a stormy night: slow macabre waltz for harpsichord, pizzicato strings, celesta and bassoon, polite and unsettling, long reverb. 92 bpm in three four, C minor." + FIN),
    "enquete": (90, 0.075, "Elegant mystery score for a murder investigation in a Victorian manor by candlelight: tiptoeing pizzicato cellos, bass clarinet, harp, vibraphone, muted celesta, a grandfather clock ticking on the beat, sly and patient, sparse. 84 bpm, D minor." + FIN),
    "soupcon": (45, 0.1, "Victorian murder mystery, the suspects are gathered and somebody is about to be accused: low tremolo strings, slow heartbeat timpani, harpsichord stabs, rising bass clarinet, unbearable suspense, no resolution. 66 bpm, C sharp minor." + FIN),
}
BRUITS = {
    "des": (1.6, "Two bone dice shaken in a leather cup then thrown on a polished wooden table, rolling and stopping, close, realistic"),
    "pas": (0.5, "One single leather shoe footstep on an old marble floor in a large hall, soft, close"),
    "pas2": (0.5, "One single heel footstep on an old wooden parquet, soft, slight creak"),
    "porte": (1.3, "Old heavy wooden manor door opens slowly with a creak, interior, realistic, soft"),
    "trappe": (1.7, "Heavy secret trapdoor of oak and iron opens in a stone floor, creak and low thud, echo below"),
    "carte": (0.5, "Single playing card flipped over on a felt table, crisp and close"),
    "glisse": (0.7, "Thick paper card slides secretly across a wooden table, soft whoosh"),
    "plume": (0.9, "Quill pen scribbling two quick words on old paper, close"),
    "enveloppe": (2.2, "Wax seal cracks, then an old thick paper envelope is opened slowly, close microphone, dramatic silence"),
    "tonnerre": (3.5, "Distant thunder rolling behind thick stone walls, muffled, low, no rain"),
    "comtoise": (3.0, "One single deep strike of an old grandfather clock, long resonance in a large hall"),
    "minuit": (6.0, "Old grandfather clock strikes four slow deep bells in a dark hall, resonance"),
    "stupeur": (2.2, "Orchestral sting for a murder mystery accusation: sharp strings and low brass hit, then tremolo dying away"),
    "soupcon_bruit": (1.4, "Short sly pizzicato and bass clarinet stinger, suspicious glance, elegant"),
    "juste": (4.0, "Mystery solved: dark triumphant orchestral chord with church organ and tubular bells, noble, resolved"),
    "faux": (2.4, "Wrong answer in an old manor: detuned low piano chord, dull thud, a cello sliding down"),
    "valide": (0.5, "Small brass desk bell touched once, very soft, warm"),
    "souffle": (1.0, "Ghostly quick whoosh, somebody vanishes in candle smoke, soft"),
    "corbeau": (1.2, "Single raven croak indoors, close, dry"),
    "verre": (0.8, "Two small crystal glasses clink once, warm room"),
    "tic": (0.5, "Single tick of an old pendulum clock, close, dry"),
    "tour": (1.0, "Harp and celesta tiny ascending motif of three notes, mysterious, elegant"),
    "maison": (22, "Interior of an old manor at night: soft fireplace crackling, distant wind moaning in the chimney, a pendulum clock far away, no rain, no music, calm loopable ambience"),
}


def dit(nom, dossier):
    qui, comment, texte = PAROLES[nom]
    f = dossier / f"v-{hashlib.sha1('|'.join((voix.MODELE, QUI[qui], comment, texte)).encode()).hexdigest()[:16]}.mp3"
    if f.exists():
        return f, 0, 1.0, ""
    voix.ONZE = {qui: QUI[qui]}
    voix.qui, voix.intention = (lambda _: qui), (lambda _: f"[{comment}]")
    cout, mieux = 0, (-1.0, b"", "")
    for essai in range(4 if len(texte) < 40 else 3):
        x, taux, prix = voix.onze(nom, texte, essai)
        cout += prix
        m = voix.finit(x, taux, 1)
        entendu = voix.entend(m)
        n = voix.note(texte, entendu)
        if n > mieux[0]:
            mieux = (n, m, entendu)
        if n >= 0.88:
            break
    f.write_bytes(mieux[1])
    return f, cout, mieux[0], mieux[2]


if __name__ == "__main__":
    d, quoi = pathlib.Path(sys.argv[1]), sys.argv[2:]
    d.mkdir(exist_ok=True)
    if "sons" in quoi:
        t = [({"text": s, "duration_seconds": max(0.5, n), "prompt_influence": 0.5}, "sound-generation", d / f"{k}.mp3") for k, (n, s) in BRUITS.items()]
        t += [({"prompt": s, "music_length_ms": n * 1000}, "music", d / f"m-{k}.mp3") for k, (n, _, s) in MUSIQUES.items()]
        t = [x for x in t if not x[2].exists()]
        with ThreadPoolExecutor(3) as e:
            for x, ok in zip(t, e.map(lambda x: onze.curl(*x), t)):
                print(x[2].stem, "fait" if ok else "RATÉ", flush=True)
    if "voix" in quoi:
        voix.prepare(*quoi[quoi.index("voix") + 1 :][:2])
        total = 0
        for nom in PAROLES:
            f, cout, n, entendu = dit(nom, d)
            total += cout
            if cout:
                print(nom, cout, round(n, 2), "" if n >= 0.88 else entendu, flush=True)
        print("voix : tout y est,", total, "crédits", flush=True)
    if "monte" in quoi:
        table, tout = {}, bytearray()

        def garde(nom, m, *b):
            table[nom] = [len(tout), len(m), *b]
            tout.extend(m)

        for nom in PAROLES:
            garde(f"v_{nom}", dit(nom, d)[0].read_bytes())
        for nom, (n, _) in BRUITS.items():
            x = onze.bords(onze.lit(d / f"{nom}.mp3"), n)
            garde(nom, onze.mp3(x.mean(1, keepdims=True) * (0.86 / np.abs(x.mean(1)).max()), "56k"))
        for nom, (_, force, _) in MUSIQUES.items():
            x, note = onze.boucle(onze.lit(d / f"m-{nom}.mp3"))
            x = x - x.mean(0)
            x = np.tanh(x * force / np.sqrt((x**2).mean()) / 0.95) * 0.95
            s, m = len(x) / onze.SR, onze.SR // 2
            garde(f"m_{nom}", onze.mp3(np.concatenate([x[-m:], x, x[:m]]), "96k"), 0.3, round(0.3 + s, 6))
            print(nom, round(s, 1), "s, couture", round(note, 2), flush=True)
        (ICI / "corbelune.bin").write_bytes(tout)
        (ICI / "corbelune.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
        print(len(table), "sons,", round(len(tout) / 1e6, 2), "Mo")
