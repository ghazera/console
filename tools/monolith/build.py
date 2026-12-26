"""Builds src/originals/monolith/assets/models.bin.

    python tools/monolith/build.py OUT [name ...]

Needs Blender's Python module (pip install bpy) and numpy. Without names, everything is
built by four processes; "@places" builds one file. Parts are cached in MODEL_CACHE, or next to OUT.
"""
import os, pickle, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def load():
    import kit
    for module in ("places", "home", "things", "people", "barber", "fauna", "relics", "deep", "keepers", "works", "lower", "beyond", "salvage", "shoals", "giants"):
        if os.path.exists(os.path.join(HERE, module + ".py")):
            __import__(module)
    return kit


def work(names, cache):
    kit = load()
    import flora
    from kit import lib
    for name in names:
        t = time.time()
        if name in flora.PLANTS:
            out = flora.build(name)
        else:
            lib.reset()
            kit.coarse(1)
            f, opt = kit.MAKERS[name]
            m = lib.Model(name, **opt)
            f(m)
            out = lib.finish(m, 32)
        with open(os.path.join(cache, name + ".part"), "wb") as fh:
            pickle.dump(out, fh)
        print(f"{name:16} {len(out['verts']):6} sommets {len(out['index']) // 3:6} triangles {time.time() - t:5.1f} s", flush=True)


if __name__ == "__main__":
    out, names = os.path.abspath(sys.argv[1]), sys.argv[2:]
    cache = os.path.join(os.environ.get("MODEL_CACHE") or os.path.dirname(out), "parts")
    os.makedirs(cache, exist_ok=True)
    if names and names[0] == "--worker":
        work(names[1:], cache)
        sys.exit()
    import flora
    kit = load()
    every = [*flora.PLANTS, *kit.MAKERS]
    MODULE = {n: f.__module__ for n, (f, _) in kit.MAKERS.items()} | {n: "flora" for n in flora.PLANTS}
    todo = [n for n in every if any(n == k or k == "@" + MODULE.get(n, "") or (k.endswith("*") and n.startswith(k[:-1])) for k in names)] if names else every
    jobs = [subprocess.Popen([sys.executable, os.path.abspath(__file__), out, "--worker", *todo[i::4]]) for i in range(min(4, len(todo)))]
    if any(j.wait() for j in jobs):
        sys.exit("échec")
    models = [pickle.load(open(os.path.join(cache, n + ".part"), "rb")) for n in every if os.path.exists(os.path.join(cache, n + ".part"))]
    print(kit.lib.save(models, out), "octets,", len(models), "modèles,", sum(len(m["verts"]) for m in models), "sommets")
