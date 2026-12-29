"""« La dernière minute » : tout dans src/soiree/minute/minute.bin. Un en-tête, des sommets de vingt-quatre octets, des triangles.
python minute_monte.py CACHE [dossier]"""
import glob, json, os, pickle, struct, sys
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(ICI, '..', '..', '..', 'src', 'soiree', sys.argv[2] if len(sys.argv) > 2 else 'minute'); os.makedirs(out, exist_ok=True)
tete, som, tri, base = [], [], [], 0
for f in sorted(glob.glob(sys.argv[1] + '/*.part')):
    n = os.path.basename(f)[:-5]; d = pickle.load(open(f, 'rb')); o = np.argsort(np.repeat(d['M'][::3], 3), kind='stable'); d = {k: (v[o] if isinstance(v, np.ndarray) and len(v) == len(o) else v) for k, v in d.items()}; k = len(o); P, N = d['P'][:, [0, 2, 1]] * [1, 1, -1], d['N'][:, [0, 2, 1]] * [1, 1, -1]
    # Le tour de main : une nuance de plus sur les creux, jamais la même deux fois.
    v = np.zeros((k, 24), np.uint8); v[:, :6] = np.ascontiguousarray(np.round(P * 1000).clip(-32000, 32000).astype('<i2')).view(np.uint8).reshape(k, 6); v[:, 7] = (np.asarray(d['I'], int) * 37 + 11) % 251 + 2; v[:, 8:11] = np.ascontiguousarray(np.round(np.clip(N, -1, 1) * 127).astype(np.int8)).view(np.uint8).reshape(k, 3); v[:, 11] = np.where(d['F'], 127, 0); v[:, 12:15] = np.round(np.clip(d['C'], 0, 1) * 255); v[:, 15] = np.round(np.clip(d['A'], 0, 1) ** .8 * 255)
    if 'bones' in d: v[:, 20], v[:, 21], v[:, 22] = d['OA'], d['OB'], np.round(d['OW'] * 255)
    u, i = np.unique(v, axis=0, return_inverse=True); i = i.reshape(-1); od = np.full(len(u), -1); pr = np.sort(np.unique(i, return_index=True)[1]); od[i[pr]] = np.arange(len(u)); w = np.empty_like(u); w[od] = u; i = od[i]; assert len(u) < 65536, n; M = d['M']; dt = sum(map(len, tri)); mor = []
    for j in range(int(M.max()) + 1): s = np.where(M == j)[0]; mor.append([dt + int(s[0]), len(s)] if len(s) else [dt, 0])
    e = dict(n=n, b=base, v=len(u), m=mor, lo=P.min(0).round(3).tolist(), hi=P.max(0).round(3).tolist())
    if d['mobiles']: e['c'] = [[s, *np.round([x, z, -y], 3).tolist()] for s, (x, y, z) in d['mobiles']]
    if 'bones' in d: e['os'] = [[a, b, round(x, 4), round(z, 4), round(-y, 4)] for a, b, x, y, z in d['bones']]
    tete.append(e); som.append(w); tri.append(i.astype('<u2')); base += len(u)
h = json.dumps(dict(sommets=base, coins=sum(map(len, tri)), m=tete), separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 24)
open(os.path.join(out, os.path.basename(out) + '.bin'), 'wb').write(struct.pack('<I', len(h)) + h + np.concatenate(som).tobytes() + np.concatenate(tri).tobytes()); print(len(tete), 'modèles', base, 'sommets', sum(map(len, tri)) // 3, 'faces', os.path.getsize(os.path.join(out, os.path.basename(out) + '.bin')) // 1024, 'Ko')
