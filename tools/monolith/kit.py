"""What every model of the Monolith shares: the kit of the other game, new surfaces, a palette."""
import math, os, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "..", "mortes-eaux"))
import lib  # noqa: E402
from lib import Model, SURFACES, srgb  # noqa: E402,F401

SURFACES.update({
    "suit": (0.9, 0, 0, 5), "flesh": (0.52, 0, 0, 6), "fur": (0.96, 0, 0, 2), "shell": (0.3, 0.15, 0, 3), "paint": (0.5, 0.25, 0, 4), "steel": (0.42, 0.9, 0, 4),
    "concrete": (0.9, 0, 0, 3), "bark": (0.9, 0, 0, 1), "horn": (0.45, 0, 0, 1), "rubber": (0.75, 0, 0, 0), "ember": (0.6, 0, 0.75, 0), "crystal": (0.08, 0.1, 0.35, 0), "bone": (0.6, 0, 0, 3), "ice": (0.12, 0.04, 0.07, 0),
})
MAKERS = {}
_cut, _coarse = lib.cut, [1.0]
lib.cut = lambda bm, longest: _cut(bm, longest * _coarse[0])


def coarse(k):
    """Big things need fewer points between their corners."""
    _coarse[0] = k




def make(name, **opt):
    def deco(f):
        MAKERS[name] = (f, {"drown": 0, **opt})
        return f
    return deco


# Retro-futurist and tired: bone white, safety orange, teal, and what rust does to them.
CREAM, ORANGE, TEAL, NAVY, STEEL, RUST, CONCRETE = "#d8cfb4", "#d9702c", "#3f7f7c", "#2f3b48", "#7d8486", "#7a4526", "#a7a294"
WOOD, DARKWOOD, PALE, ROPE, LEATHER, BRASS, DARK, HIDE, STONE = "#9c7549", "#5f432b", "#c9a878", "#b59a6a", "#6d4a2f", "#c08a45", "#24262a", "#8e6a48", "#8b877c"
AMBER, CYAN, RED, GREEN = "#ffb648", "#7df0e0", "#ff5136", "#9df07a"
tau, sin, cos, pi = math.tau, math.sin, math.cos, math.pi


def sides(f):
    for s, k in ((1, "L"), (-1, "R")):
        f(s, k)


def rnd(seed):
    return random.Random(seed)


def ring_of(n, r, start=0.0):
    for i in range(n):
        a = i / n * tau + start
        yield i, a, cos(a) * r, sin(a) * r


def lash(m, at, r=0.05, turns=4, tint=ROPE, axis=None, thick=0.011, bone=None):
    """Rope wound around something."""
    x, y, z = at
    for i in range(turns):
        m.ring(r, thick, (x, y, z + (i - turns / 2) * thick * 1.9), tint, "cloth", 12, 5, axis or (4 * (i % 2), 5, 0), bone=bone)
