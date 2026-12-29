#!/usr/bin/env python3
"""La Nuit du Flamant : relie l'écran du mur et les téléphones, jusqu'à douze.

Ne garde rien et ne lit rien : chaque message passe d'un écran à l'autre, puis est oublié.
Python seul, sans rien à installer.   python3 soiree-relais.py [PORT] [DOSSIER_À_SERVIR]

Le mur ouvre  /soiree/ws?salle=XXXX&cle=YYYY       et envoie  « a|texte », « b|texte » ou « *|texte »
Un téléphone  /soiree/ws?salle=XXXX&jeton=ZZZZ     et envoie  « texte », que le mur reçoit « a|texte »
ou bien       /soiree/ws?code=ABCD&jeton=ZZZZ      avec les quatre lettres que le mur affiche, reçues « !|#ABCD » quand il demande « #|ABCD » (celles d'avant, ou rien)
Le relais dit au mur « !|+a » et « !|-a », et « !|? » quand le mur demande « ?| » ; aux téléphones « !+ » et « !- » (le mur est là, ou plus).
"""
import asyncio, base64, hashlib, hmac, mimetypes, pathlib, re, secrets, struct, sys, time
from urllib.parse import parse_qs, unquote, urlsplit

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8791
DOSSIER = pathlib.Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else None
SALLES, TELEPHONES, LONG, OUBLI = 60, 12, 60_000, 3 * 3600
NOM = re.compile(r"^[A-Za-z0-9]{8,40}$")
# Ni I, ni O, ni Q, ni U : rien qui se confonde, et peu de mots qui se lisent.
ALPHABET, RATES = "ABCDEFGHJKLMNPRSTVWXYZ", 90
CODE = re.compile(f"^[{ALPHABET}]{{4}}$")
salles, rates = {}, []


class Salle:
    def __init__(self, cle):
        self.cle, self.mur, self.tels, self.lettres, self.vue, self.code = cle, None, {}, {}, time.monotonic(), None


class Lien:
    """Un WebSocket, réduit à ce qu'il faut : du texte dans les deux sens."""

    def __init__(self, r, w):
        self.r, self.w, self.vivant, self.vu = r, w, True, time.monotonic()
        # Un écran trop bavard attend son tour.
        self.jetons, self.quand = 240.0, time.monotonic()

    def trame(self, code, b):
        n = len(b)
        tete = bytes([0x80 | code]) + (bytes([n]) if n < 126 else struct.pack("!BH", 126, n) if n < 65536 else struct.pack("!BQ", 127, n))
        if self.vivant and not self.w.is_closing():
            # Celui qui ne lit plus ne remplit pas la mémoire.
            if self.w.transport.get_write_buffer_size() > 1_000_000:
                return self.finir()
            self.w.write(tete + b)

    def dire(self, texte):
        self.trame(1, texte.encode())

    def finir(self, code=1000):
        if self.vivant:
            self.trame(8, struct.pack("!H", code))
            self.vivant = False
            self.w.close()

    async def lire(self):
        tout = b""
        while self.vivant:
            a, b = await self.r.readexactly(2)
            code, n = a & 15, b & 127
            if n == 126:
                n = struct.unpack("!H", await self.r.readexactly(2))[0]
            elif n == 127:
                n = struct.unpack("!Q", await self.r.readexactly(8))[0]
            if not b & 128 or n + len(tout) > LONG:
                return self.finir(1009)
            masque = await self.r.readexactly(4)
            corps = await self.r.readexactly(n)
            corps = (int.from_bytes(corps, "big") ^ int.from_bytes((masque * (n // 4 + 1))[:n], "big")).to_bytes(n, "big")
            self.vu = time.monotonic()
            if code == 8:
                return self.finir()
            if code == 9:
                self.trame(10, corps)
            if code in (0, 1, 2):
                tout += corps
                if a & 128:
                    self.jetons = min(240.0, self.jetons + (self.vu - self.quand) * 120)
                    self.quand = self.vu
                    if self.jetons < 1:
                        await asyncio.sleep(0.05)
                    self.jetons -= 1
                    texte, tout = tout.decode("utf-8", "replace"), b""
                    return texte
        return None


async def tenir(lien):
    while lien.vivant:
        await asyncio.sleep(15)
        if time.monotonic() - lien.vu > 50:
            lien.finir()
        else:
            lien.trame(9, b"")


def code_de(s, voulu):
    """Quatre lettres pour cette salle : celles d'avant si personne ne les a prises."""
    pris = {x.code for x in salles.values() if x is not s}
    if not s.code:
        s.code = voulu if CODE.match(voulu) and voulu not in pris else None
    while not s.code or s.code in pris:
        s.code = "".join(secrets.choice(ALPHABET) for _ in range(4))
    return s.code


async def salle_du(code):
    """Le nom de la salle qui porte ce code. Qui cherche au hasard attend, puis n'est plus écouté."""
    t = time.monotonic()
    rates[:] = [x for x in rates if t - x < 60]
    nom = next((n for n, s in salles.items() if s.code and s.code == code), "") if len(rates) < RATES else ""
    if not nom:
        rates.append(t)
        await asyncio.sleep(0.7)
    return nom


async def mur(lien, nom, cle):
    s = salles.get(nom)
    if s and not hmac.compare_digest(s.cle, cle):
        return lien.finir(4403)
    if not s:
        if len(salles) >= SALLES:
            # Tout est pris : la salle vide depuis le plus longtemps laisse sa place.
            vides = [n for n, x in salles.items() if not x.mur and not x.tels]
            if not vides:
                return lien.finir(4429)
            del salles[min(vides, key=lambda n: salles[n].vue)]
        s = salles[nom] = Salle(cle)
    if s.mur:
        s.mur.finir(4409)
    s.mur = lien
    for l, t in s.tels.items():
        lien.dire(f"!|+{l}")
        t.dire("!+")
    while (m := await lien.lire()) is not None:
        s.vue = time.monotonic()
        a, _, texte = m.partition("|")
        if a == "?":
            lien.dire("!|?")
        if a == "#":
            lien.dire(f"!|#{code_de(s, texte)}")
        for l, t in list(s.tels.items()):
            if a in (l, "*"):
                t.dire(texte)


async def telephone(lien, nom, jeton):
    s = salles.get(nom)
    if not s:
        return lien.finir(4404)
    # Le même téléphone retrouve sa place après un verrouillage.
    l = s.lettres.get(jeton)
    if not l:
        libres = [x for x in "abcdefghijkl"[:TELEPHONES] if x not in s.lettres.values()]
        if not libres:
            partis = [j for j, x in s.lettres.items() if x not in s.tels]
            if not partis:
                return lien.finir(4429)
            libres = [s.lettres.pop(partis[0])]
        l = s.lettres[jeton] = libres[0]
    if l in s.tels:
        s.tels[l].finir(4409)
    s.tels[l] = lien
    lien.dire("!+" if s.mur and s.mur.vivant else "!-")
    if s.mur:
        s.mur.dire(f"!|+{l}")
    try:
        while (m := await lien.lire()) is not None:
            if s.mur:
                s.mur.dire(f"{l}|{m}")
    finally:
        if s.tels.get(l) is lien:
            del s.tels[l]
            if s.mur:
                s.mur.dire(f"!|-{l}")


async def fichier(w, chemin):
    f = None
    if DOSSIER:
        p = unquote(chemin).removeprefix("/soiree").lstrip("/") or "index.html"
        f = (DOSSIER / p).resolve()
        if not f.is_file():
            f = (DOSSIER / f"{p}.html").resolve()
    if not f or not f.is_relative_to(DOSSIER) or not f.is_file():
        w.write(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
    else:
        b = f.read_bytes()
        w.write(f"HTTP/1.1 200 OK\r\nContent-Type: {mimetypes.guess_type(f.name)[0] or 'application/octet-stream'}\r\nContent-Length: {len(b)}\r\nConnection: close\r\n\r\n".encode() + b)
    await w.drain()


async def venir(r, w):
    garde = None
    try:
        lignes = (await asyncio.wait_for(r.readuntil(b"\r\n\r\n"), 10)).decode("latin-1").split("\r\n")
        methode, cible, *_ = lignes[0].split(" ")
        tetes = {k.strip().lower(): v.strip() for k, _, v in (x.partition(":") for x in lignes[1:] if x)}
        url = urlsplit(cible)
        if tetes.get("upgrade", "").lower() != "websocket":
            return await fichier(w, url.path) if methode == "GET" else None
        # Une page d'un autre site ne peut pas parler à la salle.
        origine = tetes.get("origin", "")
        if methode != "GET" or "sec-websocket-key" not in tetes or (origine and urlsplit(origine).netloc != tetes.get("host", "")):
            w.write(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
            return
        accord = base64.b64encode(hashlib.sha1((tetes["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()).decode()
        w.write(f"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {accord}\r\n\r\n".encode())
        q = {k: v[0] for k, v in parse_qs(url.query).items()}
        lien = Lien(r, w)
        garde = asyncio.create_task(tenir(lien))
        nom, cle, jeton = q.get("salle", ""), q.get("cle", ""), q.get("jeton", "")
        if "code" in q and NOM.match(jeton):
            nom, cle = await salle_du(q["code"].upper()), ""
            if not nom:
                return lien.finir(4404)
        if not NOM.match(nom) or not NOM.match(cle or jeton):
            return lien.finir(4400)
        await (mur(lien, nom, cle) if cle else telephone(lien, nom, jeton))
        s = salles.get(nom)
        if s and s.mur is lien:
            s.mur = None
            for t in s.tels.values():
                t.dire("!-")
    except (asyncio.IncompleteReadError, asyncio.TimeoutError, asyncio.LimitOverrunError, ConnectionError, ValueError):
        # Un écran qui s'éteint, ou une demande mal écrite : rien à faire.
        for s in salles.values():
            if s.mur and s.mur.w is w:
                s.mur = None
                for t in s.tels.values():
                    t.dire("!-")
    finally:
        if garde:
            garde.cancel()
        w.close()


async def oublier():
    while True:
        await asyncio.sleep(60)
        for nom, s in list(salles.items()):
            if not s.mur and not s.tels and time.monotonic() - s.vue > (OUBLI if s.lettres else 300):
                del salles[nom]


async def main():
    serveur = await asyncio.start_server(venir, "127.0.0.1", PORT, limit=65536)
    menage = asyncio.create_task(oublier())
    print(f"La Nuit du Flamant écoute sur 127.0.0.1:{PORT}", flush=True)
    async with serveur:
        await serveur.serve_forever()
    menage.cancel()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
