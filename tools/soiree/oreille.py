#!/usr/bin/env python3
"""Ce que l'homme murmure dans le téléphone (« Allô ? ») : ses répliques, sorties de suite.bin pour que le
téléphone n'aille chercher que les siennes. À relancer après voix.py : python3 tools/soiree/oreille.py"""
import json
from pathlib import Path

ici = Path(__file__).resolve().parents[2] / "src/soiree"
son, table, tout = (ici / "suite.bin").read_bytes(), json.loads((ici / "suite.json").read_text()), {}
morceaux, place = [], 0
for nom, (de, long) in table.items():
    if nom.startswith("nain_allo_"):
        tout[nom], place = [place, long], place + long
        morceaux.append(son[de : de + long])
(ici / "allo.bin").write_bytes(b"".join(morceaux))
(ici / "allo.json").write_text(json.dumps(tout, separators=(",", ":")) + "\n")
print(f"{len(tout)} répliques, {place / 1024:.0f} Ko")
