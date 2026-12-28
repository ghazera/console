# Les gens et les lieux de l’horreur

Ces scripts fabriquent les images de `src/soiree/images` : visages, bustes, passants, l’homme du sous-sol, perrons, entrée, hôtel, bains, cave. Personne de réel : tout part du maillage, des cibles et des peaux de MakeHuman et de MPFB, publiés en CC0 (domaine public).

Il faut Python avec `bpy` (Blender), `numpy` et `Pillow`, et deux dossiers à côté des scripts, rapportés de leurs dépôts officiels :

- `mh/` : [makehuman](https://github.com/makehumancommunity/makehuman), pour `makehuman/data`
- `mpfb/` : [mpfb2](https://github.com/makehumancommunity/mpfb2), pour `src/mpfb/data`

`base.py` lit le maillage, `corps.py` habille un corps à partir de curseurs, `gens.py` décrit chaque personne, `tout.py` et `debout.py` tirent les portraits et les silhouettes, `perron.py`, `entree.py`, `decor.py`, `hotel.py`, `motifs.py` et `sous.py` les lieux, `veille.py` la maison vue par ses caméras de surveillance (chaque pièce, rangée ou dérangée), et `bande.py` l’homme aux yeux bandés. Les `*2webp.py` rangent le résultat dans `src/soiree/images`.
