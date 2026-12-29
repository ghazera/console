"""« Pension complète » : tout dans src/soiree/pension/ : pension.bin (les formes), pension.webp (les images, 128 x 128, empilées).
python pension_monte.py BAS MURS.png"""
import glob, json, os, pickle, struct, sys
import numpy as np
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(ICI, '..', '..', '..', 'src', 'soiree', 'pension'); os.makedirs(out, exist_ok=True); T = 128
murs = np.asarray(Image.open(sys.argv[2]).convert('RGBA')); N0 = len(murs) // T; m = {os.path.basename(p)[:-4]: pickle.load(open(p, 'rb')) for p in sorted(glob.glob(sys.argv[1] + '/*.bas'))}
# Ranger les photos par étagères, les plus hautes d'abord ; deux pareilles n'en font qu'une.
l = sorted(((im.shape[0], im.shape[1], n, i) for n, r in m.items() for i, im in enumerate(r['ims'])), reverse=True); pages, ou = [], {}
for h, w, n, i in l:
    for q, et in enumerate(pages):
        for e in et:
            if e['h'] >= h and e['h'] - h < 18 and e['x'] + w <= T: ou[n, i] = (q, e['x'], e['y']); e['x'] += w; break
        else:
            y = sum(e['h'] for e in et)
            if y + h > T: continue
            et.append(dict(y=y, h=h, x=w)); ou[n, i] = (q, 0, y); break
        break
    else: pages.append([dict(y=0, h=h, x=w)]); ou[n, i] = (len(pages) - 1, 0, 0)
A = np.zeros((len(pages) * T, T, 4), np.uint8)
for (n, i), (q, x, y) in ou.items(): im, al = m[n]['ims'][i], m[n]['als'][i]; h, w = al.shape; A[q * T + y:q * T + y + h, x:x + w, :3] = im; A[q * T + y:q * T + y + h, x:x + w, 3] = al * 255
Image.fromarray(np.concatenate([murs, A])).save(os.path.join(out, 'pension.webp'), lossless=True, quality=100, method=6, exact=True)
tete, bloc = [], b''
for n, r in m.items():
    k = len(r['P']) * 3; P, N, U, I = r['P'].reshape(-1, 3), r['N'].reshape(-1, 3), r['U'].reshape(-1, 2), np.repeat(r['I'], 3); o = np.array([ou[n, i] for i in range(len(r['ims']))])[I]; v = np.zeros((k, 16), np.uint8)
    v[:, :6] = np.round(P * 1000).astype('<i2').view(np.uint8).reshape(k, 6); v[:, 6] = r['B'].reshape(-1) if 'B' in r else 0; v[:, 8:11] = np.round(np.clip(N, -1, 1) * 127).astype(np.int8).view(np.uint8).reshape(k, 3); v[:, 11] = N0 + o[:, 0]; v[:, 12:16] = np.round(np.clip(U + o[:, 1:], 0, T) * 256).clip(0, 65535).astype('<u2').view(np.uint8).reshape(k, 4)
    e = dict(n=n, at=len(bloc) // 16, k=k, lo=P.min(0).round(3).tolist(), hi=P.max(0).round(3).tolist()); 'bones' in r and e.update(os=[[a, b, *c] for a, b, *c in r['bones']]); r['carte'] and e.update(carte=1); tete.append(e); bloc += v.tobytes()
h = json.dumps(dict(murs=N0, pages=N0 + len(pages), m=tete), separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 16)
open(os.path.join(out, 'pension.bin'), 'wb').write(struct.pack('<I', len(h)) + h + bloc); print(len(m), 'modèles', len(bloc) // 48, 'faces', len(pages), 'pages', *(f"{f} {os.path.getsize(os.path.join(out, f)) // 1024} Ko" for f in ('pension.bin', 'pension.webp')))
