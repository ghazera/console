"""Fait jouer par ElevenLabs les musiques et les bruits des derniers jeux, une fois pour toutes.

  python tools/soiree/onze.py DOSSIER [musiques|bruits|monte]      (numpy, scipy et ffmpeg)

La clé se donne dans ELEVENLABS_API_KEY ; elle n'est écrite nulle part. Ce qui est déjà dans DOSSIER n'est pas redemandé.
Écrit src/soiree/monde.bin (les mp3 bout à bout) et src/soiree/monde.json, comme sons.py.
"""
import json, os, pathlib, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np

ICI = pathlib.Path(__file__).resolve().parents[2]
SR = 32000
FIN = " Instrumental only, no vocals. Starts immediately at full energy on the first beat, perfectly steady tempo, no intro, no breakdown, no fade out, seamless loop."
# (durée demandée, force, ce qu'on veut entendre)
MUSIQUES = {
    "cavale": (64, 0.12, "Sixty seconds before the end of the world, macabre cartoon chase that gets worse and worse: ticking clock and pizzicato strings at first, then bass clarinet, snare, stabbing brass, screaming violins, detuned accordion, frantic xylophone. Starts at 120 bpm and never stops accelerating, C minor, frightening and grotesque."),
    "abri3": (60, 0.07, "Life in a concrete bunker, uneasy and quietly funny: lonely detuned upright piano, plucked double bass, dripping water rhythm, bowed saw, long silences, something humming far above. 70 bpm, D minor, macabre cartoon."),
    "calme_soir": (30, 0.075, "Sunday evening at home in an old cartoon, slightly wrong: warm vinyl lounge tune with brushed drums, clarinet and vibraphone, the record wobbles and slows down now and then, a low note underneath that should not be there. 88 bpm, F major."),
    "ptitre": (45, 0.085, "Title screen music of a forgotten 1996 survival horror game about a hotel, low bitrate console synthesizer: lonely detuned music box waltz, soft choir pad, slow harpsichord, tape hiss, sad and wrong. 76 bpm in three four, C sharp minor."),
    "pension": (60, 0.07, "Hotel lobby ambience from a 1996 game console: a ballroom foxtrot heard from three rooms away, slowed down, warped and out of tune, long reverb, low synth drone underneath, lonely. No drums."),
    "pchambres": (60, 0.065, "1990s survival horror ambience for hotel bedrooms: low bitrate synth pad breathing in and out, distant detuned piano notes, ticking clock, long silences, dread. No drums."),
    "pbains": (60, 0.065, "1990s survival horror ambience for flooded public baths: glassy bell tones, dripping, underwater choir pad, sub drone, cold and green. No drums."),
    "pferme": (60, 0.075, "1990s survival horror ambience for a floor that burnt down and is made of flesh: slow wet heartbeat, reversed voices without words, industrial scraping, distorted low organ, sick. No melody."),
    "pcombles": (60, 0.07, "1990s survival horror ambience for a hotel attic full of mannequins: broken music box, bowed saw, wooden creaks, faint fairground organ, tense low strings. No drums."),
    "veillee": (45, 0.075, "Very quiet haunted house investigation ambience: deep sub drone, bowed cymbal, distant detuned upright piano notes with long silences, faint tape hiss, a music box playing two wrong notes. No beat, cold and patient, D minor."),
    "traque": (30, 0.13, "Horror chase: pounding irregular heart-like drums, scraping cello col legno, distorted low brass swells, breathless panic, no melody, relentless. 140 bpm."),
    "agence": (32, 0.1, "Cheap estate agency hold music from the nineties: cheesy bossa nova electric piano, soft drum machine, slightly warped tape that goes out of tune, polite and unsettling. 104 bpm, F major."),
    "rituel": (32, 0.1, "Seance: single low drum beat, low male choir humming one note, glass harmonica shimmer, tension rising slowly, candles, sacred and frightening. 57 bpm, C minor."),
    "valse": (45, 0.115, "Macabre cartoon murder waltz: detuned music box, pizzicato strings, bass clarinet, creaking accordion, saw, xylophone like bones, sneaky then suddenly gleeful. 150 bpm in three four, C sharp minor, grotesque and elegant."),
    "sousbock": (32, 0.1, "Late night back room of a bar, two people trying to read each other's mind: brushed drums, walking upright bass, sly vibraphone, muted trumpet far away, finger snaps, long silences between phrases. 84 bpm, C minor, teasing and tense."),
    "sirops": (32, 0.11, "Mischievous 1960s exotica cocktail bar: marimba, bongos, glass percussion, güiro, upright bass, breathy flute, a vibraphone that asks questions. 108 bpm, D minor, playful suspense, somebody is tasting something suspicious."),
    "rayon": (32, 0.125, "Frantic comedic supermarket chase: cheesy bossa nova muzak played far too fast, electric organ, brushed drums, walking bass, clarinet, slide whistle. 150 bpm, D major."),
    "pente": (32, 0.13, "Out of control downhill chase: comedic surf rock with twangy guitar, galloping drums, honking baritone sax, cowbell. 172 bpm, E minor, breathless and silly."),
    "plage": (32, 0.12, "Lazy sunburnt beach comedy: ukulele, kazoo, bongos, marimba, steel drum, a little out of breath. 104 bpm, G major, cheerful and clumsy."),
    "glace": (32, 0.115, "Ice rink comedy waltz: celesta, sleigh bells, pizzicato strings, tuba slipping on wrong notes, theatre organ. 168 bpm in three four, C major, elegant and then clumsy."),
    "noce": (32, 0.125, "French village wedding going wrong: accordion java, clarinet, snare drum, tuba, joyful, tipsy and much too fast. 160 bpm, A minor to A major."),
    "lune": (32, 0.115, "Space age bachelor pad lounge on the moon: theremin melody, vibraphone, soft analog synth bass, slow brushed drums, floating and ridiculous. 92 bpm, F major."),
    "route": (36, 0.12, "1980s French road trip synth pop on a car radio: gated drums, slap bass, bright analog synth arpeggio, saxophone hook, sunny and slightly cheesy. 122 bpm, B minor."),
    "pompe": (32, 0.125, "Fire brigade brass band galop, slapstick silent movie: tuba, trombones with slides, piccolo, snare, cymbal crashes, hurried and heroic and stupid. 144 bpm, B flat major."),
    "ferme": (32, 0.115, "Deadpan farm music: slow plucky banjo, jew's harp, washboard, upright bass, one lonely tired trombone, bored but groovy. 88 bpm, G major."),
    "yeye": (32, 0.125, "1960s French yé-yé twist: tremolo electric guitar, combo organ, handclaps, tambourine, bouncy bass, cheeky. 152 bpm, A major."),
    "soussol": (60, 0.07, "Dark basement ambience for a horror comedy: low humming drone, distant dripping, detuned music box playing a few notes slowly, creaking pipes, bowed metal, very quiet and unsettling, sparse. No drums."),
    "torche": (45, 0.1, "Sneaking in the dark, horror comedy: tiptoeing pizzicato double bass, ticking clock percussion, bass clarinet, nervous tremolo strings, celesta, suspense that never resolves. 84 bpm, C sharp minor."),
    "couloir": (45, 0.085, "Empty hotel corridor muzak that is slightly wrong: slow easy listening strings and vibraphone from an old worn tape, wow and flutter, warped pitch, reverb, lonely and uncanny but polite. 66 bpm."),
    "esprit": (45, 0.09, "Spiritualist seance in a parlour, comedic: wheezing old harmonium, musical saw, tiny bells, slow tango bass, candlelight, mysterious and a bit pompous. 76 bpm, D minor."),
    "monstre": (36, 0.13, "Horror comedy boss fight: pounding low piano, stabbing brass, church organ, timpani, xylophone skeletons, panicked and grotesque. 138 bpm, C minor."),
    "braise": (45, 0.1, "Tense poker game in a smoky back room: ticking hi-hat, slow double bass ostinato, muted trumpet far away, brushed snare, low tremolo strings, a held breath that never lets go. 84 bpm, D minor."),
    "cuisine": (45, 0.125, "Kitchen rush hour in a French bistro: frantic gypsy jazz, manouche guitars, violin, clarinet, accordion, pots and pans percussion. 176 bpm, G minor to G major."),
    "bataille": (45, 0.13, "Small medieval battle that takes itself very seriously: marching drums, hurdy-gurdy, brass fanfare, bagpipe riff, war choir pads without words. 140 bpm, D minor."),
    "maison": (75, 0.06, "Realistic horror film ambience, an isolated house at night: very low drone, wind against the windows, distant wood creaking, cello harmonics barely audible, dread, almost silence. No melody, no rhythm, no percussion."),
    "visite": (60, 0.085, "Realistic horror film tension, somebody stands behind the door: sustained dissonant string clusters, sub bass pulse like a slow heartbeat, breathy textures, metal resonances. No melody."),
    "matin": (60, 0.07, "Cold grey morning after a terrible night: sparse detuned felt piano, tape hiss, one bowed low string, grief and suspicion, very slow, very quiet."),
    "sortie": (60, 0.06, "Realistic empty underground passage at night: fluorescent hum, ventilation, a very distant train, faint resonant tones, uneasy, minimal ambient. No melody, no percussion."),
    "boutique": (30, 0.12, "Cheap amusement park gift shop jingle after a scary ride: glockenspiel, toy piano, bright synth, handclaps, absurdly cheerful. 126 bpm, C major."),
    "suspects": (45, 0.115, "1970s French comedy cop show groove for a police identity parade: slinky wah-wah guitar, fat fingered electric bass, clavinet, dry tight drums with open hi-hat, bongos, flute stabs, a smug muted trombone, sly and deadpan. 98 bpm, E minor."),
    "large": (60, 0.12, "Playful naval adventure for a cartoon sea battle: accordion, tuba, timpani, pizzicato strings, whistled sea shanty melody, sneaky suspense in the verses, brass swells. 112 bpm, G minor, instrumental."),
    "minute": (60, 0.125, "Frantic 1950s television cartoon panic: racing xylophone, big band brass stabs, ticking clock woodblock, snare rolls, upright bass running up and down stairs, comic urgency that never lets go. 176 bpm, C minor."),
    "abri": (60, 0.1, "1950s optimistic atomic age lounge heard from a cellar after the end of the world: lap steel guitar, muted trumpet, vibraphone, brushed drums, double bass, a slightly worn record, cosy, wry and a little sad. 84 bpm, F major."),
    "desert": (45, 0.12, "Sneaking and running through a ridiculous pink wasteland: twangy baritone surf western guitar, marimba, bongos, a lonely human style whistle melody, jew's harp, comic danger. 148 bpm, E minor."),
    "bobine": (45, 0.11, "Early 1930s cartoon title music, black and white rubber hose animation: hot dance band foxtrot with muted cornet, clarinet, banjo, tuba, slide whistle, xylophone, played cheerfully but slightly warped, one bar in four turns sour and minor. Old optical soundtrack. 152 bpm."),
    "garde": (60, 0.06, "Realistic horror ambience, night watch in an abandoned 1930s cinema: very low drone, distant projector ticking, a warped dance record playing far away behind several walls, water drops, long silences, dread. No percussion, no clear melody."),
    "foire": (60, 0.07, "Horror ambience, abandoned funfair at night in fog: a broken fairground organ playing far away much too slowly, sub bass swells, wind in canvas, creaking metal, dread. No drums."),
    "berceaux": (60, 0.06, "Horror ambience, abandoned nursery at night: detuned celesta playing three notes and stopping, breathing textures, very low cello drone, wood creaking, long silences, dread. No drums."),
    "projo": (60, 0.075, "Horror ambience inside a film projector: rhythmic shutter flutter, reversed choir, grinding low brass clusters, warped 1930s record slowed to half speed, claustrophobic and huge. No drums."),
    "aube": (45, 0.095, "Dawn after the last night of horror, old 1930s dance band ballad: soft clarinet, muted trumpet, celesta, brushes, tender and relieved, played on a worn record, with one wrong note at the very end. 84 bpm."),
    "plan": (45, 0.095, "Curious architects' lounge from the 1960s: vibraphone, soft bass clarinet, brushed drums, plucked electric bass, tiny typewriter and tape measure percussion, building piece by piece, warm and clever. 96 bpm, F major."),
    "voisins": (60, 0.125, "Cartoon home invasion chaos: frantic klezmer brass band, tuba, xylophone, washboard, hammer and drill percussion, police whistle, bouncing double bass, very funny and pressing. 168 bpm, D minor."),
    "ravalement": (45, 0.125, "Paint battle funk: fat slap bass, clavinet, tight dry drums, brass stabs, wet percussive splats, cowbell, cheeky and competitive. 116 bpm, E minor."),
    "cachette": (45, 0.105, "Playful hide and seek inside an apartment: tiptoeing pizzicato strings, bassoon, finger snaps, rubber duck squeaks as percussion, clock ticking, sly and warm. 104 bpm, G minor."),
    "chezvous": (60, 0.055, "Realistic horror film ambience, your own living room at three in the morning with somebody standing in it: refrigerator hum, very low drone, a floorboard far away, bowed metal, long near silences, dread. No percussion, no melody."),
    "recre": (45, 0.115, "Primary school anthem that went wrong: toy piano, recorders slightly out of tune, glockenspiel, a cheerful marching snare, tuba, and underneath a menacing low brass chord. 112 bpm, C major sliding to C minor, proud and sinister."),
    "epreuve": (45, 0.105, "Silent deadly game tension: ticking woodblock, plucked prepared piano, bowed double bass, toy celesta playing a three note question, heartbeat bass drum far away, dry and precise. 90 bpm, E minor, never resolves."),
    "hisse": (45, 0.125, "Tug of war on a rooftop: huge taiko and floor toms, stomps, low men's humming choir without words, growling cello ostinato, metal chain percussion, epic and sweaty. 92 bpm, D minor."),
    "baldingue": (60, 0.125, "Crazy school fair merry-go-round galop: barrel organ, accordion, piccolo, tuba, snare drum, xylophone, spinning faster and faster, joyful and dizzy. 156 bpm, F major."),
    "comptine": (45, 0.115, "Playground skipping game groove: handclaps, foot stomps on concrete, jaw harp, playful bassoon riff, triangle, finger snaps, sly and bouncy. 108 bpm, A minor."),
    "crepuscule": (45, 0.095, "Two old friends playing marbles at sunset, one must lose: solo nylon guitar, melodica, soft upright piano, distant children, bittersweet and quiet, small tension underneath. 72 bpm, D major to B minor."),
    "guet": (60, 0.065, "Realistic horror ambience, a lonely security room at three in the morning: low electrical hum of old monitors, slow sub bass swell, a barely audible high tone, faint radio static, dread. No melody, no rhythm, no percussion."),
    "sourd": (60, 0.05, "Realistic horror ambience, holding your breath in a pitch black house: almost silence, very low rumble, slow muffled heartbeat far away, air moving in a long corridor. No melody, no percussion."),
    "ouest": (60, 0.105, "Original spaghetti western main theme: lone human whistle melody, galloping nylon guitar, twangy tremolo baritone electric guitar, whip cracks, church bell, jaw harp, a wordless harmonica answer, snare brushes like a train on rails. 116 bpm, D minor, epic, dusty and slightly mocking."),
    "braquage": (60, 0.12, "Original western train robbery chase: galloping banjo and acoustic guitar, train rhythm on snare and washboard, tuba, twangy electric guitar riff, harmonica stabs, castanets, trumpet mariachi bursts, funny and tense. 152 bpm, E minor."),
    "calcul": (45, 0.085, "Original western poker table tension: ticking pocket watch, slow muted nylon guitar arpeggio, low harmonica drone, jaw harp, rattlesnake shaker, distant whistle, everybody is hiding something, sly humour, sparse. 84 bpm, A minor."),
    "tl_titre": (60, 0.11, "Original prison comedy heist main theme, 1970s French crime comedy: slinky electric bass riff, muted trumpet melody, clavinet, dry drums with brushes, baritone sax answers, chain rattle and spoon percussion, sly and proud. 100 bpm, D minor."),
    "tl_jour": (60, 0.08, "Everyday life in a shabby prison, deadpan comedy underscore: walking double bass, metal cup and spoon percussion, bass clarinet, lazy jaw harp, soft tremolo guitar, patient and a bit suspicious. 92 bpm, G minor."),
    "tl_nuit": (60, 0.075, "Night sneaking in a prison, suspense comedy: tiptoe pizzicato, ticking hi-hat, low vibraphone, distant bowed saw, a muted bass note now and then, lots of space. 84 bpm, C minor."),
    "tl_fuite": (60, 0.125, "Prison escape chase finale: driving bongos and tight drums, urgent electric bass ostinato, wah-wah guitar, brass stabs, racing strings, breathless and heroic with a wink. 152 bpm, E minor."),
}
# (secondes, ce qu'on veut entendre)
BRUITS = json.loads((pathlib.Path(__file__).parent / "bruits.json").read_text())


def curl(corps, ou, f):
    cle = os.environ.get("ELEVENLABS_API_KEY")
    for attente in (4, 12, 30, 0):
        r = subprocess.run(["curl", "-sS", "-m", "170", "-K", "-", "-o", str(f), "-w", "%{http_code}", "-H", "Content-Type: application/json", "-d", json.dumps(corps), f"https://api.elevenlabs.io/v1/{ou}?output_format=mp3_44100_128"], input=f'header = "xi-api-key: {cle}"\n' if cle else "", capture_output=True, text=True)
        if r.stdout.strip().endswith("200"):
            return True
        print(f.name, r.stdout, f.read_text(errors="replace")[:200] if f.exists() else r.stderr[:200], flush=True)
        f.unlink(missing_ok=True)
        time.sleep(attente)
    return False


def lit(f):
    p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-f", "s16le", "-ar", str(SR), "-ac", "2", "-"], stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(p, "<i2").reshape(-1, 2).astype(np.float64) / 32768


def boucle(x):
    """Les deux instants qui se ressemblent le plus : on y passe de l'un à l'autre sans que cela s'entende."""
    n, saut = 2048, 320
    m = x.mean(1)
    T = np.lib.stride_tricks.sliding_window_view(m, n)[::saut]
    S = np.log1p(40 * np.abs(np.fft.rfft(T * np.hanning(n), axis=1)))
    bandes = np.unique(np.geomspace(3, 640, 42).astype(int))
    S = np.add.reduceat(S, bandes, axis=1)
    S = S - S.mean(0)
    S /= np.linalg.norm(S, axis=1, keepdims=True) + 1e-9
    w, r = int(1.6 * SR / saut), SR / saut
    fin_ = len(S) - w - int(0.6 * r)
    mieux = (-9, 0, 0)
    for a in range(int(1.0 * r), int(6 * r), 2):
        # Assez long pour qu'on ne la reconnaisse pas trop vite.
        l = np.arange(a + int(max(14 * r, 0.62 * len(S))), fin_)
        if not len(l):
            continue
        k = np.arange(0, w, 4)
        c = np.zeros(len(l))
        for q in k:
            c += S[l + q] @ S[a + q]
        i = int(c.argmax())
        if c[i] / len(k) > mieux[0]:
            mieux = (c[i] / len(k), a * saut, int(l[i]) * saut)
    note, a, b = mieux
    # Au dixième de milliseconde : les ondes doivent se superposer.
    u = m[a : a + 6400]
    d = max(range(-400, 401, 1), key=lambda d: float(np.dot(u, m[b + d : b + d + 6400])))
    b += d
    F = 3200
    y = x[a:b].copy()
    f = np.linspace(0, 1, F)[:, None]
    # La fin de la boucle glisse vers ce qui précédait son début.
    y[-F:] = x[b - F : b] * np.cos(f * np.pi / 2) + x[a - F : a] * np.sin(f * np.pi / 2)
    return y, note


def mp3(x, debit):
    p = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", str(x.shape[1]), "-i", "-", "-b:a", debit, "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], input=p, stdout=subprocess.PIPE, check=True).stdout


def bords(x, d):
    """Commence quand le bruit commence, finit sans être coupé net."""
    fort = np.flatnonzero(np.abs(x).max(1) > 0.02 * np.abs(x).max())
    x = x[max(0, fort[0] - 160) : min(len(x), fort[-1] + 1600)][: int(d * SR)].copy()
    x[-1600:] *= np.linspace(1, 0, min(1600, len(x)))[:, None][-1600:]
    return x


def monte(dossier):
    table, tout = {}, bytearray()

    def garde(nom, x, debit, *b):
        m = mp3(x, debit)
        table[nom] = [len(tout), len(m), *b]
        tout.extend(m)

    for nom, (d, _) in BRUITS.items():
        x = bords(lit(dossier / f"{nom}.mp3"), d)
        garde(nom, x * (0.86 / np.abs(x).max()), "64k")
    for nom, (_, force, _) in MUSIQUES.items():
        x, note = boucle(lit(dossier / f"{nom}.mp3"))
        x = x - x.mean(0)
        x *= force / np.sqrt((x**2).mean())
        x = np.tanh(x / 0.95) * 0.95
        s, m = len(x) / SR, SR // 2
        garde(nom, np.concatenate([x[-m:], x, x[:m]]), "96k", 0.3, round(0.3 + s, 6))
        print(nom, round(s, 1), "s, couture", round(note, 2), flush=True)
    (ICI / "src/soiree/monde.bin").write_bytes(tout)
    (ICI / "src/soiree/monde.json").write_text(json.dumps(table, separators=(",", ":")) + "\n")
    print(len(table), "sons,", round(len(tout) / 1e6, 2), "Mo")


if __name__ == "__main__":
    d, quoi = pathlib.Path(sys.argv[1]), sys.argv[2:] or ["musiques", "bruits", "monte"]
    d.mkdir(exist_ok=True)
    taches = []
    if "bruits" in quoi:
        taches += [({"text": t, "duration_seconds": max(0.5, s), "prompt_influence": 0.5}, "sound-generation", d / f"{n}.mp3") for n, (s, t) in BRUITS.items()]
    if "musiques" in quoi:
        taches += [({"prompt": t + ("" if n in ("soussol", "maison", "visite", "matin", "sortie", "guet", "sourd", "bobine", "garde", "foire", "berceaux", "projo", "aube", "chezvous", "veillee", "traque", "agence", "rituel", "ptitre", "pension", "pchambres", "pbains", "pferme", "pcombles", "cavale", "abri3", "calme_soir") else FIN), "music_length_ms": s * 1000, "force_instrumental": True}, "music", d / f"{n}.mp3") for n, (s, _, t) in MUSIQUES.items()]
    taches = [t for t in taches if not t[2].exists()]
    with ThreadPoolExecutor(2) as e:
        for t, ok in zip(taches, e.map(lambda t: curl(*t), taches)):
            print(t[2].stem, "fait" if ok else "RATÉ", flush=True)
    if "monte" in quoi:
        monte(d)
