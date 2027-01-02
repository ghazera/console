"""python cuit.py SORTIE module nom [nom…] : comme ../western/cuit.py, pour la prison."""
import importlib, os, sys, time
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ICI, os.path.join(ICI, "..", "oubliettes")]


def un(a):
    ou, mod, nom = a; t = time.time(); from glaise import ecris; m = importlib.import_module(mod); f = m.TOUS[nom](); f.part = 0.52 if mod == "meubles" else getattr(f, "part", 1); pnj = mod == "gens" and nom not in ("comptable", "armoire", "cousin", "baronne", "clafoutis", "bricole", "pepe", "meteo", "brigadier"); c = f.cuit(**({"fin": 0.0105, "tt": 4600} if pnj else {})) ; f.part = 0.2 if mod == "meubles" else 0.34
    n = ecris(f"{ou}/{nom}.bin", {nom: c, nom + "~": f.cuit()} if mod != "objets" else {nom: c}); return f"{nom}: {len(c[1])} faces, {n // 1024} ko, {time.time() - t:.1f} s"


if __name__ == "__main__":
    ou, mod, noms = sys.argv[1], sys.argv[2], sys.argv[3:]; noms = noms or list(importlib.import_module(mod).TOUS)
    with ProcessPoolExecutor(int(os.environ.get("N", "3"))) as p:
        for r in p.map(un, [(ou, mod, n) for n in noms]): print(r, flush=True)
