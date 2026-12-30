"""python cuit.py SORTIE module nom [nom…] : cuit des modèles, un fichier chacun (SORTIE/nom.bin), avec sa version de loin (nom~)."""
import importlib, os, sys, time
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ICI, os.path.join(ICI, "..", "oubliettes")]


def un(a):
    ou, mod, nom = a; t = time.time(); from glaise import ecris; m = importlib.import_module(mod); f = m.TOUS[nom](); c = f.cuit(); f.part = 0.34; n = ecris(f"{ou}/{nom}.bin", {nom: c, nom + "~": f.cuit()}); return f"{nom}: {len(c[0])} sommets, {len(c[1])} faces, {len(c[-1])} os, {n // 1024} ko, {time.time() - t:.1f} s"


if __name__ == "__main__":
    ou, mod, noms = sys.argv[1], sys.argv[2], sys.argv[3:]; noms = noms or list(importlib.import_module(mod).TOUS)
    with ProcessPoolExecutor(int(os.environ.get("N", "2"))) as p:
        for r in p.map(un, [(ou, mod, n) for n in noms]): print(r, flush=True)
