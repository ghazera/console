"""Builds src/originals/mortes-eaux/assets/models.bin.

    python tools/mortes-eaux/build.py OUT [name ...]

Needs Blender's Python module (pip install bpy) and numpy. Without names, everything
is built by four processes. Parts are cached next to OUT with a .part suffix.
"""
import glob, os, pickle, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def work(names, cache):
    import lib, props, places, actors, residents  # noqa: F401
    for name in names:
        t = time.time()
        lib.reset()
        f, opt = props.MAKERS[name]
        m = lib.Model(name, **opt)
        f(m)
        out = lib.finish(m, 40)
        with open(os.path.join(cache, name + ".part"), "wb") as fh:
            pickle.dump(out, fh)
        print(f"{name:14} {len(out['verts']):6} sommets {len(out['index']) // 3:6} triangles {time.time() - t:5.1f} s", flush=True)


if __name__ == "__main__":
    out, names = os.path.abspath(sys.argv[1]), sys.argv[2:]
    cache = os.path.join(os.environ.get("MODEL_CACHE") or os.path.dirname(out), "parts")
    os.makedirs(cache, exist_ok=True)
    if names and names[0] == "--worker":
        work(names[1:], cache)
        sys.exit()
    import lib, props, places, actors, residents  # noqa: F401
    todo = names or list(props.MAKERS)
    slow = ["diver", "listener", "bellboy", "eel", "bride", "watcher", "arms", "mask", "crab", "merchant", "face", "boat", "mermaid", "statue", "fist", "palm"]
    todo.sort(key=lambda n: slow.index(n) if n in slow else 99)
    jobs = [subprocess.Popen([sys.executable, __file__, out, "--worker", *todo[i::4]]) for i in range(min(4, len(todo)))]
    if any(j.wait() for j in jobs):
        sys.exit("échec")
    models = [pickle.load(open(os.path.join(cache, n + ".part"), "rb")) for n in props.MAKERS if os.path.exists(os.path.join(cache, n + ".part"))]
    print(lib.save(models, out), "octets,", sum(len(m["verts"]) for m in models), "sommets")
