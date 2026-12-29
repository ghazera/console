"""« Pension complète » : le personnel, et les clients qui sont restés.
CORPS=dossier-des-données python pension_corps.py CACHE [nom ...]"""
import math, os, pickle, sys, time
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import vice_corps as V, lib, bmesh  # noqa: E402
B, MAIGRE = V.B, V.MAIGRE; LONGS = {'armslegs/l-hand-fingers-length-incr': 1.8, 'armslegs/r-hand-fingers-length-incr': 1.8}; OUVERTS = {'eye-left-opened-up': 1, 'eye-right-opened-up': 1}
V.E.update(
    # Le Groom : il court, il sourit, il ne s'arrête pas.
    groom=B(genre=1, age=.35, muscle=.35, poids=.12, traits={**MAIGRE, 'mouth/mouth-scale-horiz-incr': 1.}, expr={'mouth-corner-puller': 1., 'mouth-part-later': 1., 'mouth-retraction': 1., 'mouth-open': .7, **OUVERTS}, teint='#b7a58f', levres='#3a1a1a', cheveux='#14100e', long=.14, meches=300, habit=B(tour='blouson', bas=-1.1, col='#7a1722', sale=.35), col=('#c39a3c', .24), pantalon='#17171d', dents='#e2d8bc', dents_n=22, dents_h=1.4, blanc='#ece8dc', iris='#1a1512', pupille=.12, taille=1.1, bouche_sale=.9, noirs=.6),
    # Le Chef de rang : très grand, en habit. Une serviette sur le visage.
    chef=B(genre=1, age=.6, muscle=.4, poids=.05, traits={**MAIGRE, **LONGS}, expr={'mouth-open': 1.}, teint='#a3957f', levres='#4b3a36', coiffure='aucun', cheveux='#14100e', habit=B(tour='chemise', col='#17161a', bas=-1.5, sale=.2), plastron='#cfc8b6', col=('#cfc8b6', .2), pantalon='#141317', taille=1.3, noirs=1.6, veines=1.),
    # Celle du fauteuil. Elle n'aime pas qu'on la regarde.
    dame=B(genre=0, age=.85, muscle=.25, poids=.2, traits={**MAIGRE, 'chin/chin-height-incr': 1., 'head/head-oval': 1.}, expr={'mouth-open': 1., **OUVERTS}, teint='#b3a892', levres='#4a2a2c', cheveux='#5a5550', coiffure='aucun', habit=B(tour='robe', bas=-7.6, col='#33243c', ampleur=.2, sale=.3), col=('#a59c88', .3), voile='#1f1a24', blanc='#eeeade', iris='#0a0808', pupille=.4, taille=1.05, pleure=1.7, noirs=1., bouche_sale=1.1),
    # Le Petit Monsieur : il monte sur le dos des gens.
    petit=B(genre=1, age=.8, muscle=.3, poids=.3, traits={**MAIGRE, 'nose/nose-hump-incr': .7, 'mouth/mouth-scale-horiz-incr': 1.}, expr={'mouth-corner-puller': 1., 'mouth-part-later': .8, 'mouth-retraction': .8, **OUVERTS}, teint='#b0987e', levres='#4a1f1f', cheveux='#8a857c', long=.12, couronne=1, meches=200, habit=B(tour='chemise', col='#1c1a1f', bas=-1.5, sale=.2), plastron='#bdb49f', col=('#bdb49f', .14), pantalon='#17161a', dents='#c9b988', dents_n=18, dents_h=1.3, blanc='#efe9d6', iris='#6a5a1a', pupille=.1, taille=1., noirs=.8),
    # La Baigneuse : costume de bain d'avant-guerre, bonnet, lunettes noires.
    baigneuse=B(genre=0, age=.45, muscle=.4, poids=.72, traits={'cheek/*-cheek-volume-incr': .6}, expr={'mouth-open': .9}, teint='#8f9c97', levres='#2c3a42', mouille=.6, coiffure='aucun', cheveux='#0b0b0c', habit=B(tour='robe', bas=-3.6, col='#20323c', ampleur=.06, sale=.5, mouille=1, raies='#7f8a84'), collant='#1a262c', col=('#7f8a84', .06), blanc='#e2e4dc', iris='#b8c4c0', taille=1.04, veines=1.4, noirs=1.2),
    # Le Veuf : il marche derrière ceux qui se lâchent la main.
    veuf=B(genre=1, age=.7, muscle=.35, poids=.12, traits={**MAIGRE}, expr={'mouth-depression': 1., 'mouth-open': .5, 'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1}, teint='#a79c8d', levres='#3f2f2d', coiffure='aucun', cheveux='#111', sans_yeux=1, habit=B(tour='manteau', bas=-6.6, col='#1a1a20', ampleur=.12, sale=.3), col=('#c9c2b2', .26), pantalon='#141418', chapeau='#121115', taille=1.16, pleure=1.7, noirs=1.),
    # Des mannequins : plus de visage du tout.
    mannequin=B(genre=.75, age=.25, muscle=.5, poids=.3, traits={}, teint='#c4ac8c', levres='#c4ac8c', cernes=0., lisse=1, coiffure='aucun', cheveux='#111', habit=B(tour='chemise', col='#77705f', bas=-1.3, sale=.4), plastron='#a9a08a', pantalon='#4a4238', taille=1.05, veines=.2, noirs=0.),
    mariee=B(genre=.1, age=.25, muscle=.4, poids=.25, traits={}, teint='#c4ac8c', levres='#c4ac8c', cernes=0., lisse=1, coiffure='aucun', cheveux='#111', habit=B(tour='robe', bas=-7.6, col='#a8a08c', ampleur=.24, sale=.5), voile='#b5ad98', taille=1., veines=.2, noirs=0.),
    # La réceptionniste. Sa tête n'est pas dans le bon sens.
    concierge=B(genre=0, age=.55, muscle=.3, poids=.35, traits={'eyes/*-eye-bag-incr': .8}, expr={'mouth-corner-puller': .9, **OUVERTS}, teint='#b9a690', levres='#7a1f28', cheveux='#1a1210', coiffure='court', long=.3, meches=320, habit=B(tour='blouson', bas=-1.2, col='#5a1a26', sale=.1), col=('#cfc8b6', .16), pantalon='#1c1a20', blanc='#efeadd', iris='#2a3a3a', pupille=.16, taille=1., noirs=.4),
    # Vous.
    voyageur=B(genre=.5, age=.25, muscle=.45, poids=.35, traits={}, teint='#c9a88c', levres='#a86a5a', cernes=0., cheveux='#2a1c14', long=.2, meches=200, habit=B(tour='blouson', bas=-1.2, col='#b8b8b8', sale=.1), col=('#8a8a8a', .16), pantalon='#39424f', taille=1., veines=0., noirs=0.),
)
def os_de(m, n): return next(p for k, _, p in m.bones if k == n)
def plus(m, nom):
    """Ce que l'habilleuse ne sait pas faire."""
    x, y, z = os_de(m, 'tete')
    if nom == 'groom':
        m.lathe([(0, 0), (.088, 0), (.092, .01), (.086, .062), (0, .068)], (0, y + .005, z + .185), '#7a1722', 'velvet', 22, bone='tete', scale=(1, 1.12, 1)); m.ring(.09, .007, (0, y + .005, z + .195), '#c39a3c', 'gold', 24, 6, bone='tete', scale=(1, 1.12, 1)) if False else m.lathe([(.093, 0), (.097, .008), (.093, .016)], (0, y + .005, z + .188), '#c39a3c', 'gold', 22, bone='tete', scale=(1, 1.12, 1))
        tx, ty, tz = os_de(m, 'torse')
        for s in (-1, 1): [m.ball(.012, (s * (.05 + .012 * k), ty - .165 + .004 * k, tz + .02 + .06 * k), '#c39a3c', 'gold', 8, bone='torse') for k in range(5)]
    if nom == 'chef':
        # La serviette : posée sur le crâne, elle tombe jusqu'à la poitrine ; dessous, la bouche est ouverte.
        def plis(a, r, h): f = max(0., -math.sin(a)); b = max(0., 1 - h / .32); return r * (1 + .1 * b * math.sin(a * 9) + .05 * b * math.sin(a * 17 + 1)) * (1 + .16 * f * b), h - .05 * f * b * math.sin(a * 5)
        o = m.lathe([(0, .335), (.05, .33), (.09, .3), (.112, .24), (.12, .16), (.125, .06), (.135, -.05), (.15, -.15), (.16, -.2)], (0, y - .018, z - .085), '#d8d0bd', 'cloth', 40, petals=plis, bone='tete', scale=(1, 1.15, 1)); m.cushion((.075, .03, .095), (0, y - .158, z - .01), '#2a0c0a', 'wet', .9, bone='tete'); m.cushion((.05, .02, .16), (.012, y - .172, z - .15), '#4a1a14', 'cloth', .9, bone='tete')
    if nom == 'petit':
        m.lathe([(.1, .0), (.146, .004), (.158, .02), (.15, .014), (.108, .012), (.106, .05), (.092, .1), (.05, .128), (0, .134)], (0, y + .012, z + .152), '#1d1a20', 'velvet', 26, bone='tete', scale=(1, 1.14, 1)); m.lathe([(.108, 0), (.11, .012), (.107, .024)], (0, y + .012, z + .168), '#5a1a22', 'velvet', 22, bone='tete', scale=(1, 1.14, 1))
        tx, ty, tz = os_de(m, 'cou'); [m.cushion((.05, .03, .04), (s * .03, ty - .1, tz + .0), '#7a1722', 'velvet', .6, bone='torse') for s in (-1, 1)]
    if nom == 'baigneuse':
        m.ball(.107, (0, y + .015, z + .115), '#7f2a2c', 'leather', 22, (1., 1.12, .98), bone='tete'); [m.cyl(.034, .016, (s * .036, y - .108, z + .075), '#0a0a0c', 'black', 14, rot=(90, 0, 0), bone='tete') for s in (-1, 1)]; m.tube([(-.095, y - .02, z + .08), (-.07, y - .09, z + .075), (.07, y - .09, z + .075), (.095, y - .02, z + .08)], .008, '#17120f', 'black', 6, 3, bone='tete')
    if nom == 'veuf':
        hx, hy, hz = os_de(m, 'mainR'); m.tube([(hx, hy, hz - .06), (hx, hy - .06, hz - .26)], .01, '#4a5a34', 'cloth', 6, 2, bone='mainR'); [m.ball(.028, (hx + .03 * math.cos(a), hy - .07 + .03 * math.sin(a), hz - .3), '#5a2a30', 'cloth', 8, bone='mainR') for a in (0, 1.5, 3, 4.4)]
if __name__ == '__main__':
    cache = os.path.abspath(sys.argv[1]); os.makedirs(cache, exist_ok=True)
    for nom in sys.argv[2:]:
        t = time.time(); m = V.corps(nom, cache); plus(m, nom); out = lib.finish(m, 16); pickle.dump(out, open(os.path.join(cache, nom + '.part'), 'wb')); print(f"{nom:12} {len(out['verts']):6} sommets {len(out['index']) // 3:6} triangles {time.time() - t:5.1f} s", flush=True)
