# Range les images de l'enquête dans le jeu : python crime2webp.py DOSSIER SORTIE
import sys, pathlib
from PIL import Image, ImageDraw
de, vers = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); tot = 0
for p in sorted([*de.glob("piece-*.png"), *de.glob("f-*.png"), *de.glob("a-*.png"), *de.glob("p-*.png"), de / "dehors.png"]):
    im = Image.open(p); L = 1200 if p.name.startswith("piece") else 1600 if p.stem == "dehors" else 560 if p.name.startswith("f-") else 300
    if im.width > L: im = im.resize((L, round(im.height * L / im.width)), Image.LANCZOS)
    if p.stem == "dehors":  # Le ciel est noir et d'un seul tenant : il devient transparent, le jeu peint le sien.
        im = im.convert("RGB"); q = im.copy()
        for x in range(0, im.width, 40):
            if sum(q.getpixel((x, 0))) < 24: ImageDraw.floodfill(q, (x, 0), (255, 0, 255), thresh=20)
        a = Image.eval(Image.merge("RGB", [q.getchannel(c) for c in "RGB"]).convert("RGB").getchannel(0), lambda v: 0)
        px, ap = q.load(), a.load()
        for y in range(im.height):
            for x in range(im.width): ap[x, y] = 0 if px[x, y] == (255, 0, 255) or (y < im.height * .7 and sum(px[x, y]) < 9) else 255
        im.putalpha(a)
    s = vers / f"crime-{p.stem}.webp"; im.save(s, quality=80 if p.name.startswith("piece") else 82, method=6); tot += s.stat().st_size
print(round(tot / 1024), "Ko")
