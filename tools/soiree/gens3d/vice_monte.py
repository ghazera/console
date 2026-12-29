"""« Vice caché » : tout dans src/soiree/vice/ : maison.bin, gens.bin, peaux, murs et sols. python vice_monte.py CACHE"""
import glob, os, pickle, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(ICI, '..', '..', 'mortes-eaux'))
import lib  # noqa: E402
from PIL import Image  # noqa: E402
cache, src = os.path.abspath(sys.argv[1]), os.path.join(ICI, '..', '..', '..', 'src'); out = os.path.join(src, 'soiree', 'vice'); os.makedirs(out, exist_ok=True)
m = [pickle.load(open(p, 'rb')) for p in sorted(glob.glob(cache + '/*.part'))]; gens = [x for x in m if x['skinned']]; maison = [x for x in m if not x['skinned']]
for nom, l in (('maison', maison), ('gens', gens)): print(nom, len(l), lib.save(l, os.path.join(out, nom + '.bin')), 'octets', sum(len(x['index']) // 3 for x in l), 'triangles')
# Une bande par sorte : la couleur, puis le relief. Même ordre que COUCHES dans vice3d.ts.
A = os.path.join(src, 'originals', 'mortes-eaux', 'assets'); C = ['wall-a', 'wall-b', 'wall-c', 'carpet', 'parquet', 'tiles', 'plaster', 'wood', 'planks', 'lino', 'ward', 'stone']; T = 512
def bande(noms, sortie, q):
    im = Image.new('RGB', (T, T * len(noms)))
    for i, n in enumerate(noms): im.paste(Image.open(os.path.join(A, n + '.webp')).convert('RGB').resize((T, T), Image.LANCZOS), (0, T * i))
    im.save(os.path.join(out, sortie), quality=q, method=6); print(sortie, os.path.getsize(os.path.join(out, sortie)))
bande(C, 'murs.webp', 74); bande(['wall'] and [('wall' if n.startswith('wall') else n) + '-relief' for n in C if n not in ('wall-b', 'wall-c')], 'reliefs.webp', 72)
g = Image.open(os.path.join(A, 'grain.webp')).convert('L').resize((T, T), Image.LANCZOS); h = T // 2; Image.merge('RGB', [g.crop((0, 0, h, h)), g.crop((h, 0, T, h)), g.crop((0, h, h, T))]).save(os.path.join(out, 'grain.webp'), quality=80)
for p in sorted(glob.glob(cache + '/*.png')): im = Image.open(p).convert('RGB'); q = os.path.join(out, os.path.basename(p)[:-4] + '.webp'); im.save(q, quality=78, method=6); print(os.path.basename(q), os.path.getsize(q))
