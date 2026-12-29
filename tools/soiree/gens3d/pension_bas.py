"""« Pension complète » : tout ramener à ce qu'une vieille console savait afficher.
Chaque modèle est photographié de face, de dos, de côté et de dessus ; les photos, en seize couleurs, sont collées sur une forme à quelques faces.
python pension_bas.py HAUTS SORTIE [nom ...]  ->  SORTIE/nom.bas (forme, images) ; l'assemblage : pension_monte.py"""
import math, os, pickle, sys, time
import bpy, numpy as np
from PIL import Image
from mathutils.kdtree import KDTree
# Combien de faces, combien de points au mètre.
FACES = dict(armoire=70, bureau=130, lit=200, canape=150, fauteuil=140, table=90, ronde=110, chaise=90, piano=170, baignoire=130, comptoir=110, billard=140, chariot=330, landau=230, roulante=260, brancard=230, etagere=170, horloge=100, casier=70, laveuse=60, statue=300, cheval=330, cireA=460, cireB=460, cireC=460, banquet=150, porte=70, cadre=40, poupee=230, ours=200, cocon=170, buste=130, cabine=60, chaudiere=220, panier=150, berceau=130, rideau=110, cuisiniere=120, colonne=100)
FIN = dict(porte=52, armoire=52, tableau=90, glace=60, horloge=60, casier=52, poupee=110, ours=110, telephone=130, radio=110, tele=70, reveal=130, coquille=110, cloche=130, sonnette=130, sou=400, pile=300, fiole=250, pancarte=200, note=220, clef=260, bougie=110, couvert=110, reveil=150, boitemusique=130, lampe=200, chevet=64, tableauclefs=64, banquet=34, comptoir=40, billard=36, lit=40, canape=40, bureau=36, levier=130, vanne=100, applique=110, valise=80, cireA=60, cireB=60, cireC=60, chariot=60, disjoncteur=90, plafonnier=70, candelabre=130)
CROIX = {'plante', 'lustre', 'candelabre', 'perfusion', 'lampadaire', 'bougie'}; CARTE = {'ascenseur', 'tuyaux', 'neon'}
# Des proportions qui ne vont pas : os -> échelle autour du joint (largeur, hauteur, profondeur).
# La peau tire sur le jaune, le vert ou le gris.
TEINT = dict(groom=(1.1, .98, .78), chef=(1.02, .98, .84), dame=(1.06, .96, .86), petit=(1.14, .96, .72), baigneuse=(.86, 1.02, 1.0), veuf=(.98, 1.0, .92), concierge=(1.12, .95, .8), mannequin=(1.05, .98, .84), mariee=(1.05, .98, .84))
TORDU = dict(groom=dict(tete=(1.12, 1.3, 1.1)), chef=dict(tete=(1.05, 1.15, 1.05), main=(1.25, 1.35, 1.25)), dame=dict(tete=(1.12, 1.42, 1.08)), petit=dict(tete=(1.75, 1.6, 1.7), main=(1.6, 1.5, 1.6)), baigneuse=dict(tete=(1.25, 1.2, 1.25)), veuf=dict(tete=(1., 1.25, 1.)), concierge=dict(tete=(1.12, -1.12, 1.1)))
def lit(p):
    v = p['verts']; f = lambda a, b, t: np.ascontiguousarray(v[:, a:b]).view(t); lo, sp = np.array(p['lo']), np.array(p['span'])
    d = dict(P=lo + f(0, 8, '<u2')[:, :3] / 65535 * sp, N=f(8, 12, np.int8)[:, :3] / 127., U=f(12, 16, '<i2') / 32767 * 8, C=f(16, 20, np.uint8)[:, :3] / 255., F=f(20, 24, np.uint8) / 255., T=p['index'].reshape(-1, 3))
    if p['skinned']: d['B'] = v[:, 24]; d['bones'] = p['bones']
    return d
def tord(d, nom):
    k = TORDU.get(nom)
    if not k: return
    noms = [b[0] for b in d['bones']]; B = d['B']
    if 'tete' in k:
        s = np.array(k['tete']); o = np.array(d['bones'][noms.index('tete')][2:5]); m = np.isin(B, [noms.index('tete'), noms.index('machoire')]); Q = d['P'][m]
        if s[1] < 0: c = (Q[:, 1].min() + Q[:, 1].max()) / 2; Q = Q.copy(); Q[:, 1] = 2 * c - Q[:, 1]; s = np.abs(s); d['N'][m, 1] *= -1; t = m[d['T']].all(1); d['T'][t] = d['T'][t][:, ::-1]
        d['P'][m] = o + (Q - o) * s
    if 'main' in k:
        for c in 'LR': o = np.array(d['bones'][noms.index('main' + c)][2:5]); m = np.isin(B, [noms.index('main' + c), noms.index('doigts' + c)]); d['P'][m] = o + (d['P'][m] - o) * k['main']
def couleurs(d, t, w, peau, ton=(1, 1, 1)):
    """La couleur de chaque point pris sur les faces : la peau, les yeux, les mèches, le grain."""
    T = d['T'][t]; mix = lambda a: (a[T] * w[..., None]).sum(1); C = mix(d['C']); U = mix(d['U']); k = np.round(d['F'][T[:, 0], 3] * 8).astype(int); F = d['F'][T[:, 0]]; al = np.ones(len(t))
    if peau is not None and (k == 5).any(): m = k == 5; h, l = peau.shape[:2]; C[m] *= peau[np.clip(((1 - U[m, 1]) * h).astype(int) % h, 0, h - 1), np.clip((U[m, 0] * l).astype(int) % l, 0, l - 1)] * ton
    m = k == 6
    if m.any(): q = np.hypot(U[m, 0], U[m, 1]); ir, pu = F[m, 2] ** .5, F[m, 1]; c = C[m]; c = np.where((q < .5)[:, None] & (ir > .01)[:, None], ir[:, None] * np.ones(3), c); c = np.where((q < np.maximum(pu, .12))[:, None] & (ir > .01)[:, None], .02, c); C[m] = c
    m = k == 7
    if m.any(): x = U[m, 0] % 1; al[m] = np.abs(x - .5) < .5 * (1 - U[m, 1] * .5); C[m] *= (.7 + .6 * (np.sin(np.floor(U[m, 0] * 9) * 91.7) * .5 + .5))[:, None]
    m = (k > 0) & (k < 5); g = np.sin(U[:, 0] * 61 + 7 * np.sin(U[:, 1] * 13)) * np.sin(U[:, 1] * (9 if 1 else 1) + U[:, 0] * 3); C[m] *= (1 + .1 * g[m])[:, None]
    return C, al, F[:, 2]
VUES = dict(face=((1, 0, 0), (0, 1, 0), (0, 0, 1)), dos=((-1, 0, 0), (0, 1, 0), (0, 0, -1)), cote=((0, 0, -1), (0, 1, 0), (1, 0, 0)), dessus=((1, 0, 0), (0, 0, -1), (0, 1, 0)))
def photo(d, vue, dens, peau, tri=None, ss=4, jour=.62):
    """Une photographie sans perspective : des points semés sur les faces, le plus proche gagne."""
    R, H, A = map(np.array, VUES[vue]); T = d['T'] if tri is None else d['T'][tri]; idx = np.arange(len(d['T'])) if tri is None else np.where(tri)[0]; P = d['P'][T]; n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(n, axis=1) / 2; nn = n / np.maximum(1e-9, 2 * ar)[:, None]
    lo = np.array([(P @ R).min(), (P @ H).min()]); hi = np.array([(P @ R).max(), (P @ H).max()]); W, Ht = [max(1, int(math.ceil((b - a) * dens))) for a, b in zip(lo, hi)]; s = dens * ss
    proj = np.abs(nn @ A); nb = np.ceil(ar * (proj + .12) * s * s * 3 + 1).astype(int); t = np.repeat(np.arange(len(T)), nb); ro = np.random.default_rng(3); u, v = ro.random(len(t)), ro.random(len(t)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; w = np.stack([1 - u - v, u, v], 1); Q = (P[t] * w[..., None]).sum(1)
    x = np.clip(((Q @ R - lo[0]) * s).astype(int), 0, W * ss - 1); y = np.clip(((hi[1] - Q @ H) * s).astype(int), 0, Ht * ss - 1); z = Q @ A; C, al, gl = couleurs(d, idx[t], w, peau, d.get('ton', (1, 1, 1))); N = (d['N'][T[t]] * w[..., None]).sum(1); N /= np.maximum(1e-6, np.linalg.norm(N, axis=1))[:, None]; L = np.array([-.35, .62, .7]); L = L / np.linalg.norm(L) if vue != 'dos' else np.array([.35, .62, -.7]); li = jour + (1.18 - jour) * np.clip(N @ L, 0, 1); C = C * np.where(gl > .3, 1.15, li)[:, None]
    k = al > .5; o = np.argsort(z[k], kind='stable'); im = np.zeros((Ht * ss, W * ss, 4)); X, Y = x[k][o], y[k][o]; im[Y, X, :3] = np.clip(C[k][o], 0, 1); im[Y, X, 3] = 1
    for _ in range(3):  # Les trous d'épingle.
        v_ = im[..., 3] == 0; b = np.pad(im, ((1, 1), (1, 1), (0, 0))); so = sum(b[1 + i:im.shape[0] + 1 + i, 1 + j:im.shape[1] + 1 + j] for i, j in ((0, 1), (0, -1), (1, 0), (-1, 0))); q = v_ & (so[..., 3] >= 3); im[q] = so[q] / so[q][:, 3:]
    im = im.reshape(Ht, ss, W, ss, 4); a = im[..., 3].sum((1, 3)); c = (im[..., :3] * im[..., 3:]).sum((1, 3)) / np.maximum(1, a)[..., None]; return dict(im=c, al=a / ss ** 2, lo=lo, hi=hi, dens=dens)
def bouche(im, al):
    """Là où il n'y a rien, la couleur d'à côté."""
    im, ok = im.copy(), al > .34
    for _ in range(40):
        if ok.all(): break
        s = np.zeros_like(im); n = np.zeros(ok.shape)
        for i, j in ((0, 1), (0, -1), (1, 0), (-1, 0)): r = np.roll(im * ok[..., None], (i, j), (0, 1)); k = np.roll(ok, (i, j), (0, 1)).astype(float); (k[0] if i == 1 else k[-1] if i == -1 else k[:, 0] if j == 1 else k[:, -1])[...] = 0; s += r * k[..., None]; n += k
        q = ~ok & (n > 0); im[q] = s[q] / n[q][:, None]; ok |= q
    return im
def pauvre(l, n=16, vif=1.12):
    """Seize couleurs, pour toutes les photos d'un même modèle."""
    L = [np.clip((x - .5) * vif + .5, 0, 1) for x in l]; m = np.concatenate([x.reshape(-1, 3) for x in L]); g = Image.fromarray((m.reshape(1, -1, 3) * 255).astype(np.uint8)).quantize(n, method=Image.Quantize.MEDIANCUT, kmeans=3); r = []
    for x in L: r.append(np.asarray(Image.fromarray((x * 255).astype(np.uint8)).quantize(palette=g, dither=Image.Dither.FLOYDSTEINBERG).convert('RGB')))
    return r
def soude(P, T):
    k = np.round(P / .0006).astype(np.int64); _, a, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); T = inv.reshape(-1)[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; return P[a], T
def ilots(n, T):
    l = np.arange(n)
    while True:
        m = l[T].min(1); q = l.copy(); np.minimum.at(q, T.ravel(), np.repeat(m, 3)); q = q[q]
        if (q == l).all(): return l
        l = q
def rabote(P, T, but, voxel=0., lisse=0):
    """Une forme, en `but` triangles."""
    u = np.unique(T); mp = np.zeros(len(P), int); mp[u] = np.arange(len(u)); me = bpy.data.meshes.new('b'); me.from_pydata([tuple(p) for p in P[u]], [], [tuple(map(int, t)) for t in mp[T]]); me.update(); o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o); n = len(T) * (T.shape[1] - 2)
    if voxel: r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.adaptivity = 0; dg = bpy.context.evaluated_depsgraph_get(); dg.update(); n = sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons)
    if lisse: s = o.modifiers.new('s', 'SMOOTH'); s.iterations = lisse; s.factor = .5
    if n > but: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = but / n; d.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); m = o.evaluated_get(dg).to_mesh(); m.calc_loop_triangles(); V = np.array([v.co[:] for v in m.vertices]).reshape(-1, 3); F = np.array([t.vertices[:] for t in m.loop_triangles], int).reshape(-1, 3); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return V, F
def moule(P, T, vox):
    """Un plâtre : la forme entière, pleine, sans un trou, même quand le manteau est ouvert."""
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; P = P[np.unique(T)]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; n = np.minimum(400, np.ceil(ar / (vox * vox) * 5).astype(int) + 1); i = np.repeat(np.arange(len(T)), n); g = np.random.default_rng(3); u, v = g.random((2, len(i))); s = u + v > 1; u[s], v[s] = 1 - u[s], 1 - v[s]
    q = np.concatenate([P, a[i] + (b - a)[i] * u[:, None] + (c - a)[i] * v[:, None]]); lo = P.min(0) - vox * 4; d = np.ceil((P.max(0) + vox * 4 - lo) / vox).astype(int); G = np.zeros(d, bool); k = ((q - lo) / vox).astype(int); G[k[:, 0], k[:, 1], k[:, 2]] = True
    def gros(M, axes=(0, 1, 2)):
        R = M.copy()
        for x in axes: R |= np.roll(M, 1, x) | np.roll(M, -1, x)
        return R
    D = gros(gros(G), (0, 2))
    def vide(M, axes):
        O = np.zeros_like(M); O[0] = O[-1] = True; O[:, :, 0] = O[:, :, -1] = True
        if 1 in axes: O[:, 0] = O[:, -1] = True
        O &= ~M
        while True:
            N = gros(O, axes) & ~M
            if N.sum() == O.sum(): return O
            O = N
    S = ~vide(D, (0, 2)) | ~vide(D, (0, 1, 2)); S = ~gros(gros(~S), (0, 2)) | G
    faces, X = [], np.argwhere(S)
    for x, s, quad in ((0, 1, ((1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1))), (0, -1, ((0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0))), (1, 1, ((0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0))), (1, -1, ((0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1))), (2, 1, ((0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1))), (2, -1, ((0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)))):
        w = X.copy(); w[:, x] += s; bord = X[~S[w[:, 0], w[:, 1], w[:, 2]]]; faces.append(bord[:, None] + np.array(quad)[None])
    f = np.concatenate(faces); k = f.reshape(-1, 3) @ np.array([1, d[0] + 1, (d[0] + 1) * (d[1] + 1)]); _, a, inv = np.unique(k, return_index=True, return_inverse=True); return f.reshape(-1, 3)[a] * vox + lo, inv.reshape(-1, 4)
def habille(V, F, ph, dessus=True, biais=1.):
    """Quelle photo pour quelle face : celle qui la regarde le mieux."""
    a = V[F]; n = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); n /= np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]; s = {'face': n[:, 2] * biais, 'dos': -n[:, 2] * biais, 'cote': np.abs(n[:, 0]), 'dessus': np.abs(n[:, 1]) if dessus else np.full(len(n), -9.)}; noms = [k for k in s if k in ph]; q = np.argmax(np.stack([s[k] for k in noms]), 0); uv = np.zeros((len(F), 3, 2)); im = np.zeros(len(F), int)
    if 'dos' not in ph: q = np.where((-n[:, 2] * biais > np.max([s[k] for k in noms], 0)), noms.index('face'), q)
    for i, k in enumerate(noms): R, H, _ = map(np.array, VUES[k]); m = q == i; p = ph[k]; h, l = p['im'].shape[:2]; uv[m, :, 0] = np.clip((a[m] @ R - p['lo'][0]) * p['dens'], .02, l - .02); uv[m, :, 1] = np.clip((p['hi'][1] - a[m] @ H) * p['dens'], .02, h - .02); im[m] = i
    return dict(P=a, N=np.repeat(n[:, None], 3, 1), U=uv, I=im, noms=noms)
def objet(nom, d):
    c = nom.startswith('cire'); sp = np.ptp(d['P'], axis=0); dens = min(FIN.get(nom, 48), 126 / max(sp)); plat = nom in CROIX or nom in CARTE
    ph = {k: photo(d, k, dens, None) for k in (('face',) if nom in CARTE else ('face', 'cote') if nom in CROIX else ('face', 'cote', 'dessus'))}
    if plat:
        lo, hi = d['P'].min(0), d['P'].max(0); m = (lo + hi) / 2; V = [(lo[0], lo[1], m[2]), (hi[0], lo[1], m[2]), (hi[0], hi[1], m[2]), (lo[0], hi[1], m[2])]; F = [(0, 1, 2), (0, 2, 3), (2, 1, 0), (3, 2, 0)]
        if nom in CROIX: V += [(m[0], lo[1], lo[2]), (m[0], lo[1], hi[2]), (m[0], hi[1], hi[2]), (m[0], hi[1], lo[2])]; F += [(4, 5, 6), (4, 6, 7), (6, 5, 4), (7, 6, 4)]
        r = habille(np.array(V), np.array(F), ph, False)
    else:
        P, T = soude(d['P'], d['T']); l = ilots(len(P), T); lt = l[T[:, 0]]; ids = np.unique(lt); inf = []; g = max(sp)
        for i in ids: t = T[lt == i]; q = P[np.unique(t)]; e = np.ptp(q, axis=0); a = np.linalg.norm(np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]), axis=1).sum() / 2; inf.append((max(e), a, t, sorted(e)[1]))
        inf = [x for x in inf if x[0] > (.055 if g > .5 else .1) * g ** .5 * (1 if g > .5 else g ** .5) and x[1] > .0006 * g * g and x[3] > .012 * g ** .5] or inf; tot = FACES.get(nom, 120); A = sum(x[1] ** .6 for x in inf); VV, FF, n = [], [], 0
        for _, a, t, _ in inf: V, F = rabote(P, t, max(12, int(tot * a ** .6 / A))); VV.append(V); FF.append(F + n); n += len(V)
        r = habille(np.concatenate(VV), np.concatenate(FF), ph)
    r['carte'] = plat; im = [ph[k] for k in r['noms']]; r['ims'] = pauvre([bouche(x['im'], x['al']) for x in im], 24 if c else 16); r['als'] = [x['al'] > .4 if plat else np.ones_like(x['al'], bool) for x in im]; return r
def corps(nom, d, peau):
    d['ton'] = np.array(TEINT.get(nom, (1, 1, 1))); tord(d, nom); noms = [b[0] for b in d['bones']]; B = d['B']; groupe = np.zeros(len(noms), int); groupe[[noms.index('tete'), noms.index('machoire')]] = 1; [groupe.__setitem__(noms.index(k + c), 2 + i) for i, c in enumerate('LR') for k in ('main', 'doigts')]; g = groupe[B][d['T']]; gt = np.where((g == 1).sum(1) >= 2, 1, np.where((g == 2).sum(1) >= 2, 2, np.where((g == 3).sum(1) >= 2, 3, 0))); H = np.ptp(d['P'][:, 1]); out = []; ims, als = [], []
    for k, but, vox, dens, li in ((0, 520, .014, min(66, 126 / (H * .92)), 5), (1, 230, .0075, 200, 4), (2, 84, .0045, 130, 2), (3, 84, .0045, 130, 2)):
        tri = gt == k
        if not tri.any(): continue
        if k == 1 and nom == 'voyageur': continue
        sp = np.ptp(d['P'][d['T'][tri]].reshape(-1, 3), axis=0); dens = min(dens, 126 / max(sp)); ph = {v: photo(d, v, dens, peau, tri, jour=.56 if k == 1 else .6) for v in (('face', 'dos', 'cote') if k < 2 else ('face', 'dos', 'cote'))}
        P, T = soude(d['P'], d['T'][tri]); V, F = moule(P, T, vox * (1.25 if H > 2.2 else 1)); V, F = rabote(V, F, but, vox * (1.25 if H > 2.2 else 1), li); r = habille(V, F, ph, False, 1.35 if k < 2 else 1.); u = np.unique(d['T'][tri]); kd = KDTree(len(u)); [kd.insert(d['P'][i], j) for j, i in enumerate(u)]; kd.balance(); r['B'] = np.array([[int(B[u[kd.find(p)[1]]]) for p in q] for q in r['P']]); r['I'] = r['I'] + len(ims); im = [ph[v] for v in r['noms']]; ims += pauvre([bouche(x['im'], x['al']) for x in im], 48 if k == 1 else 20, 1.2 if k == 1 else 1.12); als += [np.ones_like(x['al'], bool) for x in im]; out.append(r)
    return dict(P=np.concatenate([r['P'] for r in out]), N=np.concatenate([r['N'] for r in out]), U=np.concatenate([r['U'] for r in out]), I=np.concatenate([r['I'] for r in out]), B=np.concatenate([r['B'] for r in out]), ims=ims, als=als, bones=d['bones'], carte=False)
if __name__ == '__main__':
    hauts, sortie = sys.argv[1], sys.argv[2]; os.makedirs(sortie, exist_ok=True); [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
    for nom in sys.argv[3:]:
        t = time.time(); p = pickle.load(open(os.path.join(hauts, nom + '.part'), 'rb')); d = lit(p); f = os.path.join(hauts, nom + '.png'); peau = np.asarray(Image.open(f).convert('RGB')) / 255. if os.path.exists(f) else None; r = corps(nom, d, peau) if p['skinned'] else objet(nom, d); pickle.dump(r, open(os.path.join(sortie, nom + '.bas'), 'wb')); print(f"{nom:12} {len(r['P']):5} faces  {' '.join(f'{i.shape[1]}x{i.shape[0]}' for i in r['ims'])}  {time.time() - t:4.1f} s", flush=True)
