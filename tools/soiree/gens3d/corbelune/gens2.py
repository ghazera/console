# python gens2.py SORTIE essai QUI... | plateau QUI... | grand QUI... : les invités, image par image, sur fond vide.
import sys, time; sys.path.insert(0, '.')
from invites import *
sortie, quoi, qui = sys.argv[1], sys.argv[2], sys.argv[3:]; t0 = time.time(); os.makedirs(sortie, exist_ok=True)
def scene(plateau):
    s = vide(); ciel('#5a6488', .55); s.cycles.max_bounces = 4
    if plateau: lampe((2.2, -2.4, 3.4), 190, '#ffd2a0', .5, nom='x'); lampe((-2.6, 1.8, 3.2), 150, '#8fb0ff', .5, nom='x'); lampe((-2.4, -2.6, 1.8), 45, '#ffb070', .8, nom='x')
    else: lampe((1.7, -2.6, 2.6), 170, '#ffd8a8', .55, nom='x'); lampe((-2.0, 1.5, 2.6), 170, '#7fa4ff', .3, nom='x'); lampe((1.9, 1.4, 1.6), 60, '#ff9a50', .3, nom='x'); lampe((-2.2, -2.2, 1.2), 42, '#ff9a60', .9, nom='x')
    return s
def vue(P, zoom=1.):
    c = bpy.data.cameras.new('c'); c.lens = 100; o = bpy.data.objects.new('c', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o; h = 1.03 if zoom == 1 else P['z']; o.location = (0, -4.5 / zoom, h + .32); o.rotation_euler = (Vector((0, 0, h - (0 if zoom == 1 else .06))) - o.location).to_track_quat('-Z', 'Y').to_euler(); return o
def fais(n): f = dict(SIX)[n]; c, P = f(); P['nom'] = n; return c, P
if quoi == 'essai':
    geste, u, tourne, zoom = (sys.argv[3].split(',') + ['.6', '20', '1'])[:4]
    for n in sys.argv[4:]: scene(False); c, P = fais(n); GESTES[geste](c, P, float(u)); c.r('racine', 0, 0, float(tourne)); vue(P, float(zoom)); rend(f'{sortie}/e-{n}.png', 400, 500, 20, True); print(n, time.time() - t0, flush=True)
def camera_plateau(px, w, h, z=.72):
    """La même vue que le plateau, à `px` points par case ; le sol sous le personnage reste au même endroit de l'image."""
    o = oeil(max(w, h) / px, 0, 0, z, 20); return o
AXES = [0, 90, 180, 270]  # bas, droite, haut, gauche du plan
def planche(sous, noms, w, h, cols=16):
    """Toutes les images d'un personnage sur une seule feuille."""
    from PIL import Image
    return
if quoi == 'plateau':
    for n in qui:
        scene(True); c, P = fais(n); camera_plateau(90, 144, 192); d = f'{sortie}/p-{n}'; os.makedirs(d, exist_ok=True); k = 0
        for g, nb, dirs in (('marche', 8, AXES), ('attente', 6, AXES), ('suppose', 8, [45])):
            for a in dirs:
                for i in range(nb): GESTES[g](c, P, i / nb if g != 'suppose' else (i + 1) / nb); c.r('racine', 0, 0, a); rend(f'{d}/{k:03d}.png', 144, 192, 14, True); k += 1
        print(n, k, time.time() - t0, flush=True)
if quoi == 'grand':
    geste, qui = qui[0], qui[1:]; NB = dict(attente=8, suppose=10, accuse=12, surprise=8, coupable=12)
    for n in qui:
        scene(False); c, P = fais(n); c.r('racine', 0, 0, 20); o = bpy.data.cameras.new('c'); o.lens = 100; q = bpy.data.objects.new('c', o); s = bpy.context.scene; s.collection.objects.link(q); s.camera = q; q.location = (.1, -5.2, 1.25); q.rotation_euler = (Vector((.1, 0, 1.2)) - q.location).to_track_quat('-Z', 'Y').to_euler(); d = f'{sortie}/g-{n}'; os.makedirs(d, exist_ok=True)
        for g in geste.split(','):
            for i in range(NB[g]): GESTES[g](c, P, i / NB[g] if g == 'attente' else (i + 1) / NB[g]); c.r('racine', 0, 0, 20); rend(f'{d}/{g}-{i:02d}.png', 480, 600, 22, True)
        print(n, time.time() - t0, flush=True)
if quoi == 'portrait':
    for n in qui:
        scene(False); c, P = fais(n); GESTES['attente'](c, P, .2); c.r('racine', 0, 0, 14); o = bpy.data.cameras.new('c'); o.lens = 100; q = bpy.data.objects.new('c', o); s = bpy.context.scene; s.collection.objects.link(q); s.camera = q; h = P['z']; q.location = (0, -2.05, h + .06); q.rotation_euler = (Vector((0, 0, h - .03)) - q.location).to_track_quat('-Z', 'Y').to_euler(); rend(f'{sortie}/t-{n}.png', 320, 320, 40, True); print(n, time.time() - t0, flush=True)
