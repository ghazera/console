# Les gens et les lieux de l’horreur

Ces scripts fabriquent les images de `src/soiree/images` : visages, bustes, passants, l’homme du sous-sol, perrons, entrée, hôtel, bains, cave. Personne de réel : tout part du maillage, des cibles et des peaux de MakeHuman et de MPFB, publiés en CC0 (domaine public).

Il faut Python avec `bpy` (Blender), `numpy` et `Pillow`, et deux dossiers à côté des scripts, rapportés de leurs dépôts officiels :

- `mh/` : [makehuman](https://github.com/makehumancommunity/makehuman), pour `makehuman/data`
- `mpfb/` : [mpfb2](https://github.com/makehumancommunity/mpfb2), pour `src/mpfb/data`

`base.py` lit le maillage, `corps.py` habille un corps à partir de curseurs, `gens.py` décrit chaque personne, `tout.py` et `debout.py` tirent les portraits et les silhouettes, `perron.py`, `entree.py`, `decor.py`, `hotel.py`, `motifs.py` et `sous.py` les lieux, `veille.py` la maison vue par ses caméras de surveillance (chaque pièce, rangée ou dérangée), et `bande.py` l’homme aux yeux bandés. Les `*2webp.py` rangent le résultat dans `src/soiree/images`.

## Le manoir de l’enquête, en dessin animé

Les pièces, les gens, les restes et les cachettes de « On a tué quelqu’un » sortent des mêmes scripts, rendus en aplats : couleurs plates, deux tons d’ombre, un trait d’encre autour de chaque forme. Tout est inventé : personne de réel, aucun personnage existant.

- `tapisseries.py` peint les papiers peints ; `pieces.py` monte les pièces, coupées comme une maison de poupée
- `suspects.py` et `restes.py` font les gens et ce qu’il en reste ; `fouilles.py` les endroits à fouiller, les armes et la façade
- `bd.py NOM,… LARGEUR` rend n’importe lequel d’entre eux au trait (il lui faut aussi `scipy`)
- `crime2webp.py DOSSIER ../../../src/soiree/images` range le tout dans le jeu
