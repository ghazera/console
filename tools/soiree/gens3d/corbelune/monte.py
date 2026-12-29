"""Des images calculées à celles du jeu. python monte.py RENDUS(r) INVITES(g) OBJETS(o) SORTIE [manoir|pions|objets|gestes|fonds|cartes ...]"""
import json, os, sys
import numpy as np
from PIL import Image
R, G, O, S = sys.argv[1:5]; quoi = sys.argv[5:] or ['manoir', 'pions', 'objets', 'gestes', 'fonds', 'cartes']; os.makedirs(S, exist_ok=True)
SIX = ['capitaine', 'cantatrice', 'horloger', 'docteure', 'dompteuse', 'taxidermiste']; ARMES = ['cordon', 'coupepapier', 'tisonnier', 'buste', 'pistolet', 'fiole']
lin = lambda f: (np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255) ** 2.2
def planche(l, cols, w, h, f, q=84):
    im = Image.new('RGBA', (cols * w, -(-len(l) // cols) * h))
    for i, p in enumerate(l): a = Image.open(p).convert('RGBA'); im.paste(a.resize((w, h), Image.LANCZOS) if a.size != (w, h) else a, (i % cols * w, i // cols * h))
    im.save(f'{S}/{f}.webp', quality=q, method=6, alpha_quality=90); print(f, im.size, os.path.getsize(f'{S}/{f}.webp') // 1024, 'Ko', flush=True)
def melange(): return np.clip(1 - np.exp(-(lin(f'{R}/grand-bougies.png') * 2.8 + lin(f'{R}/grand-nuit.png') * 1.7) * 1.25), 0, 1) ** (1 / 2.2)
if 'manoir' in quoi:
    for n in ('bougies', 'nuit'): Image.open(f'{R}/grand-{n}.png').convert('RGB').save(f'{S}/{n}.webp', quality=90, method=6)
    # Le relief : douze bits, dans le rouge et le vert.
    d = np.asarray(Image.open(f'{R}/grand-fond.png')).astype(np.uint32); h, w = d.shape; j = (np.arange(1152) + .5) * h / 1152; i = (np.arange(2048) + .5) * w / 2048; d = d[j.astype(int)][:, i.astype(int)] >> 4
    Image.fromarray(np.dstack([d >> 4, (d & 15) << 4, d * 0]).astype('uint8')).save(f'{S}/relief.webp', lossless=True, quality=100, method=6)
    Image.fromarray((melange() * 255).astype('uint8')).resize((1920, 1080), Image.LANCZOS).save(f'{S}/carte.webp', quality=80, method=6)
if 'pions' in quoi:
    for k, n in enumerate(SIX): planche([f'{G}/p-{n}/{i:03d}.png' for i in range(64)], 16, 116, 154, f'pion-{k}', 88)
if 'objets' in quoi:
    im = Image.new('RGBA', (7 * 200, 3 * 200 + 128))
    for v in (0, 1): [im.paste(Image.open(f'{O}/porte-{v}-{i}.png').resize((200, 200), Image.LANCZOS), (i * 200, v * 200)) for i in range(7)]
    [im.paste(Image.open(f'{O}/trappe-{i}.png'), (i * 200, 400)) for i in range(7)]; [im.paste(Image.open(f'{O}/petite-{n}.png'), (i * 128, 600)) for i, n in enumerate(ARMES)]
    im.save(f'{S}/objets.webp', quality=88, method=6, alpha_quality=92)
    for k, n in enumerate(ARMES): planche([f'{O}/arme-{n}-{i:02d}.png' for i in range(12)], 4, 320, 320, f'arme-{k}')
if 'gestes' in quoi:
    for k, n in enumerate(SIX):
        if not os.path.exists(f'{G}/g-{n}/coupable-11.png') or os.path.exists(f'{S}/coupable-{k}.webp') and os.path.getmtime(f'{S}/coupable-{k}.webp') > os.path.getmtime(f'{G}/g-{n}/coupable-11.png'): continue
        for g, m in (('attente', 8), ('suppose', 10), ('accuse', 12), ('surprise', 8), ('coupable', 12)): planche([f'{G}/g-{n}/{g}-{i:02d}.png' for i in range(m)], 4, 480, 600, f'{g}-{k}', 80)
if 'fonds' in quoi: [Image.open(f'{O}/fond-{i}.png').convert('RGB').save(f'{S}/fond-{i}.webp', quality=78, method=6) for i in range(9)]
if 'cartes' in quoi:
    m = Image.fromarray((melange() * 255).astype('uint8')); P = json.load(open(f'{R}/plan.json'))['plan']; k = m.width / 45.; c = .5 ** .5; e = np.radians(46)
    for i, l in enumerate('CMBOFDSVK'):
        q = [(x, y) for y in range(16) for x in range(26) if P[y][x] == l]; x, y = (min(a for a, _ in q) + max(a for a, _ in q) + 1) / 2 - 12.4, (min(b for _, b in q) + max(b for _, b in q) + 1) / 2 - 7.4
        u, v = m.width / 2 + (x - y) * c * k, m.height / 2 + (x + y) * c * np.sin(e) * k - .5 * k; w = max(max(a for a, _ in q) - min(a for a, _ in q), 4) * k * 1.12 + 40; h = w * .72; u = min(max(u, w / 2), m.width - w / 2); v = min(max(v, h / 2), m.height - h / 2)
        m.crop((int(u - w / 2), int(v - h / 2), int(u + w / 2), int(v + h / 2))).resize((500, 360), Image.LANCZOS).save(f'{S}/lieu-{i}.webp', quality=82, method=6)
    for k, n in enumerate(SIX): os.path.exists(f'{G}/t-{n}.png') and Image.open(f'{G}/t-{n}.png').save(f'{S}/tete-{k}.webp', quality=86, method=6)
print(sum(os.path.getsize(f'{S}/{f}') for f in os.listdir(S)) // 1024, 'Ko en tout')
