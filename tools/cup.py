#!/usr/bin/env python3
"""cup – a teaspoon of honey in warm water, as a film a page scrubs by scroll: assets/cup/NNN.webp and film.json.

The jar is bake.py's: the 130 g jar of Sunshine, open, honey to its neck and the screw thread on its glass, its lid
lying on the ground in front of it. Beside it stands a tea glass with a belly and a handle, and the cup is made as
the shop's guide makes it: half cold water, half boiling, one heaping teaspoon of honey stirred in, warm honey water.
Here the cold is poured from high out of a glass jug and the boiling from a gooseneck kettle. All in the jar's radius
(about 3.3 cm: 130 g of honey fills it to the neck), with the light and the colour of the page's other pictures
(bake.py: tone, GAIN, the room of daylight, the soft ground shadow put under in a pass of its own).

The eye is low and from the side. Each picture is 1000 wide and 1600 high: its lower square is a whole picture by
itself (a narrow screen shows that alone), the sky over it is the height the water falls through, where the jug and
the kettle are.

Nothing here is simulated (this bpy's Mantaflow cannot bake: its grids lack their methods). Each frame is a function
of its number alone, so a page that scrubs back gets the same picture as one that plays forward:
  the jug is tipped as far as stands its water at its lip, and further as it empties; its water's top is level;
  the streams fall as water thrown from a lip falls, thinning as it speeds up (the same flow through a smaller ring);
  the water rises by the volume poured; its top carries a meniscus, a crater where a stream plunges, as deep as the
  stream is fast, rings that run out from it at the speeds water's waves have, and once a pour stops the mug's own
  sloshing, dying away;
  bubbles the plunge drives down, the deeper the faster it strikes, rise at the speeds bubbles of their size rise at;
  honey is metaballs, which run together and part as honey does; stirred, it colours the water as much as a heaping
  teaspoon in 280 ml can (Beer and Lambert: a fortieth of the honey's own colour, per radius).

  python tools/cup.py                            the film into assets/cup/, film.json, and made.webp: frame 120's square, the made cup
  python tools/cup.py from N                     the film from frame N on (a render broken off goes on where it stopped)
  python tools/cup.py turn                       each rest (frames 30, 60, 90, 120) from the eye carried round the cup by each of
                                                 AROUND, into assets/cup/turn/FFF_K.webp: what a pointer turns the cup to
  python tools/cup.py look F,F,… [px] [samples] [turn]   frames F, small and quick, on the page's paper, into $CUP_OUT (or here)

Needs bake.py's Python: 3.13 with bpy 5, numpy, Pillow and scipy."""
import json, os, sys
from math import atan, atan2, cos, pi, radians, sin, sqrt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake as B                  # bpy first, as bake.py has it
import bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from scipy.interpolate import PchipInterpolator, make_interp_spline
from scipy.ndimage import gaussian_filter, maximum_filter

OUT = f'{B.ROOT}/assets/cup'
ID = 'sunshine'
SAMPLES, Q = 192, 76              # the film's frames: paths per pixel, WebP quality (76 looks as 80 does)

# ─── the mug: a tea glass with a belly, in radii of the jar: 10.7 cm tall, 7.9 cm across the belly and 7.3 at the rim,
# on a foot of solid glass. A straight-sided mug of clear glass reads as a beaker; a belly and a foot read as a cup ───
CH, CW, CF = 3.25, .095, .42      # its height; the wall, 3 mm, which a hand feels as warm; how high the solid glass under the water stands
FOOT = .9                         # the foot's radius: narrower than the belly, as a glass stands
SHAPE = PchipInterpolator(*zip(*[(.06, FOOT), (.22, FOOT), (.36, .875), (.62, .96), (1.0, 1.1), (1.5, 1.185), (1.85, 1.2),
                                  (2.35, 1.165), (2.9, 1.11), (CH, 1.1)]))   # its outside, radius by height: the foot, a waist, the belly, the wall coming in a little to the rim
outer = lambda z: SHAPE(np.clip(z, .06, CH))
inner = lambda z: outer(z) - CW
CUP = [(0, .014), (FOOT - .06, 0), *B.arc(FOOT - .06, .06, .06, -90, 0, 6), *[(float(outer(z)), z) for z in np.linspace(.08, CH - CW / 2, 60)],
       *B.arc(float(outer(CH)) - CW / 2, CH - CW / 2, CW / 2, 0, 180, 10), *[(float(inner(z)), z) for z in np.linspace(CH - CW / 2, CF + .15, 50)[1:]],
       *B.arc(float(inner(CF + .15)) - .15, CF + .15, .15, 0, -90, 8), (0, CF)]
HANDLE = [(1.07, 2.86), (1.5, 2.97), (1.9, 2.86), (2.1, 2.5), (2.1, 2.0), (1.93, 1.55), (1.58, 1.24), (1.12, 1.16)]   # its middle line, from under the rim down: an ear two fingers go through
GRIP = .14                        # the handle's thickness, as a radius
AT, JAR, LIDAT = (.8, 0), (-1.5, 2.2), (-.74, -1.0)   # where the mug, the jar and the lid stand: the jar behind and to the left, the lid lying in
# front (behind the jar a low eye would not see it; this far in front, its top hides none of the label)
MUG_TURN = radians(-22)           # the handle turned a little toward the eye; turned further, the eye looks down it into the wall, where light is caught and the joints go black
LABEL_TURN = radians(12)          # the label's words turned that much to the left, clear of the mug's edge, which stands in front of the jar's right side
MOUTH = .858 - B.WALL             # the jar's neck inside

SWEEP = 3.8                       # how far behind the mug the paper the glass sees curves up from the ground (see sweep)
FLOOR = .6                        # the ground's paleness against the paper's: lit (the back lamp most of all), and seen through the glass near the cup, it comes out as the page's paper
FLAGS, FLAG = {'flag-l': (-4.6, 1.2, 2.0), 'flag-r': (5.4, 1.0, 2.0)}, (2.6, 4.6, 1)   # the black cards and their size: as tall as the cup needs, and no taller, or the vessels' water mirrors them
LOUVRE = .5                       # how steeply from above a card is open to what looks at it (the sine of that slope): the mug's rays come in under it

# water and honey bend light as their indices say; a face between two of them bends it by their ratio
WATER, GLASS, HONEY = 1.333, 1.5, 1.49
MENISCUS, CAPILLARY = .085, .082  # water climbs clean glass about 2.8 mm, over its capillary length, 2.7 mm

def volume(z):
    """The water a level z holds, in cubic radii (the foot's round corner taken as square: it holds 0.3 ml less)."""
    zs = np.linspace(CF, z, 200)
    return float(np.trapezoid(pi * inner(zs) ** 2, zs)) if z > CF else 0

def level(v):
    lo, hi = CF, CH
    for _ in range(40): lo, hi = ((lo + hi) / 2, hi) if volume((lo + hi) / 2) < v else (lo, (lo + hi) / 2)
    return lo

FULL = level(280 / 3.3 ** 3)      # where the cup is filled to: 280 ml, half a radius under the rim
HALF = level(volume(FULL) / 2)    # half of it, cold
SPOONFUL = .2                     # a heaping teaspoon of honey: 7 ml, 10 g, in cubic radii

# ─── the eye: still all film long, low and from the side, so the cup stands tall and its rim and the water's top are thin
# ellipses. Its picture is a square, and over it as much sky again as three fifths of it, for the water's fall: the lens
# is shifted up, not the eye tipped, so the square is the picture the eye takes by itself and a narrow screen shows
# that alone ───
EYE, TIP, LOOK, HALFH = 9.5, radians(5), (.49, .4, 1.88), 2.97   # its distance, height above level, what it looks at, half the square's height there
W, H = 1000, 1600                 # the picture: the square of side W at its foot, the sky above it
AROUND = (-10, -7.5, -5, -2.5, 2.5, 5, 7.5, 10)   # the eye carried round the cup at each rest, degrees (counterclockwise from above: + to its right)

# ─── time: the story runs 144 moments (a 24th of a second each: falls and waves are reckoned in them), in four beats,
# each ending on a picture worth resting on. The film shows it in 120 frames, 30 a beat (what 9 MB holds) ───
T, N = 144, 120
BEATS = (('cold', 36), ('hot', 72), ('honey', 120), ('ready', 144))   # each beat and the moment it ends on

def clock(i):
    """The moment frame i (1 to N) shows: a beat's frames spread evenly over its moments, its last frame on its last."""
    n = N // len(BEATS); b, j = divmod(i - 1, n)
    a, z = BEATS[b - 1][1] + 1 if b else 1, BEATS[b][1]
    return a + j * (z - a) / (n - 1)

G = .516                          # gravity: 9.81 m/s² in radii per moment²
SIGMA = .00348                    # water's surface tension over its density, 7.2e-5 m³/s², in cubic radii per moment²
STEAM = 1.0                       # how thick the steam's filaments are, a radius of them
PUFF, BOIL = .45, 4               # the steam at the kettle's tip: its size as a share of the cup's, and how much thicker it is (the water there boils; in the cup it is warm)

ease = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1))
span = lambda f, a, b: ease((f - a) / (b - a))
def keyed(v): return np.asarray(v, float) / np.linalg.norm(v)

def path(f, keys):
    """A value on a smooth way through keys [(frame, value)]: Catmull-Rom, still at the ends and where a value is held."""
    ts, vs = [k[0] for k in keys], [np.asarray(k[1], float) for k in keys]
    if f <= ts[0]: return vs[0]
    if f >= ts[-1]: return vs[-1]
    i = max(j for j in range(len(ts) - 1) if ts[j] <= f)
    def tan(j):
        if j in (0, len(ts) - 1) or np.allclose(vs[j], vs[j - 1]) or np.allclose(vs[j], vs[j + 1]): return 0 * vs[j]
        return (vs[j + 1] - vs[j - 1]) / (ts[j + 1] - ts[j - 1])
    d, u = ts[i + 1] - ts[i], (f - ts[i]) / (ts[i + 1] - ts[i])
    return (2 * u**3 - 3 * u**2 + 1) * vs[i] + (u**3 - 2 * u**2 + u) * d * tan(i) + (-2 * u**3 + 3 * u**2) * vs[i + 1] + (u**3 - u**2) * d * tan(i + 1)

def wave(k, depth=1.):
    """How fast water's waves of wavenumber k turn, radians a moment: gravity and surface tension, over a depth."""
    return np.sqrt((G * k + SIGMA * k ** 3) * np.tanh(k * depth))

def bessel(n, x):
    """J_n(x) = 1/π ∫₀^π cos(nτ − x sin τ) dτ (Watson, A Treatise on the Theory of Bessel Functions, §2.2)."""
    t = np.linspace(0, pi, 41)
    return np.trapezoid(np.cos(n * t - np.multiply.outer(x, np.sin(t))), t, axis=-1) / pi

# ─── the vessels: a glass jug of cold water, then a gooseneck kettle of boiling water, each coming in over the cup,
# pouring from high and going. Their lips stand at HIGH, as high as keeps a lip and some of its vessel in the picture ───
HIGH = 7.5
JUG = (1.25, 2.9, .07, .2, .36)   # the jug: inside radius, height, wall, the glass of its foot, how far its rim is pulled out into a spout.
                                  # A small one, 9.6 cm tall: a taller one, tipped with its lip at HIGH, hangs its foot into the square
JUG_HOLDS = 280 / 3.3 ** 3        # the water in it at first, in cubic radii: 280 ml, of which it pours half
JUG_FACE = radians(-40)           # its spout turned toward the eye, as the kettle's neck is, so its body stands behind and in the picture
JUG_GRIP = [(-1.28, 2.44), (-1.85, 2.53), (-2.3, 2.15), (-2.35, 1.41), (-1.95, .83), (-1.285, .68)]   # its handle's middle line
# the kettle, made upright about its base's middle, its neck pouring along +x: the body's outline, its lid and knob, the
# neck's middle line from inside the body out to its tip, the handle's
KETTLE = [(0, 0), (1.75, 0), *B.arc(1.75, .12, .12, -90, 0, 5), (1.9, 1.5), (1.82, 2.6), *B.arc(1.32, 2.6, .5, 0, 80, 8), (1.0, 3.12)]
KETTLE_LID = [(0, 3.48), (.3, 3.46), (.8, 3.32), (1.06, 3.16), (1.06, 3.08), (.98, 3.06)]
KETTLE_KNOB = [(0, 3.86), (.16, 3.84), (.22, 3.72), (.2, 3.58), (.1, 3.47)]
GOOSENECK = np.array([(1.6, .55), (1.95, .62), (2.35, .9), (2.6, 1.5), (2.75, 2.3), (2.85, 3.05), (3.0, 3.55), (3.3, 3.85), (3.65, 3.92), (3.95, 3.78), (4.12, 3.6)])
KETTLE_GRIP = [(-1.82, 2.55), (-2.4, 2.95), (-2.85, 2.6), (-2.95, 1.9), (-2.75, 1.25), (-1.92, .95)]
KETTLE_FACE, KETTLE_TIP = radians(-35), radians(30)   # the neck turned toward the eye, so the body stands behind and in the picture; tipped forward to pour
KETTLE_IN, KETTLE_OUT = (37, 43), (63, 69)            # the moments it comes in over, and goes over

def neck_line(n=80):
    """The kettle's neck as a smooth line through GOOSENECK."""
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(GOOSENECK, axis=0), axis=1))])
    xz = make_interp_spline(s, GOOSENECK, k=3)(np.linspace(0, s[-1], n))
    return np.stack([xz[:, 0], 0 * xz[:, 0], xz[:, 1]], -1)

def tipped(a, face=0):
    """A frame turned into the world's: tipped by a about its y (its up toward +x, its +x down), then faced about the upright."""
    return np.array([[cos(face), -sin(face), 0], [sin(face), cos(face), 0], [0, 0, 1]]) @ np.array([[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]])

NECK_TIP = neck_line()[-1]
# lip and its velocity (radii, radii a moment), the stream's radius there, the moments it runs between, how far it shakes,
# and where on the water it strikes, from the cup's axis. The lips are set below, over the cup by as far as the water
# carries on its way down
POURS = [
    dict(name='cold', go=(.12 * cos(JUG_FACE), .12 * sin(JUG_FACE), -.3), r=.2, on=4, off=21, sway=.03, chain=.2, at=(-.05, .05)),
    dict(name='hot', go=tuple(tipped(KETTLE_TIP, KETTLE_FACE) @ keyed(NECK_TIP - neck_line()[-4]) * .3), r=.1, on=44, off=60, sway=.02, chain=0, at=(0, 0)),
]
PLUNGE, RING_AT = .036, 2.45      # the crater's depth for each radius a moment the water strikes at, and the speed the rings' heights were set for:
                                  # both from the first film's cold pour, set by eye, which struck at 2.45 with a crater .09 deep

def flow(p, t):
    """How much of its full flow a lip lets go at moment t: rising as the jug tips, falling as it is set back."""
    return ease((t - p['on']) / 2) * ease((p['off'] - t) / 2.5)

def fall(p, z):
    """How long water from p's lip takes to fall to height z."""
    lz, vz = p['lip'][2], p['go'][2]
    return (vz + sqrt(vz * vz + 2 * G * max(lz - z, 0))) / G

def lip(p, t):
    """Where water leaves the lip at moment t: a held jug sways a little."""
    s = p['sway']
    return np.array(p['lip']) + s * np.array([sin(2 * pi * t / 11 + .7), sin(2 * pi * t / 7.3 + 2.1), 0])

def poured(p, f):
    """The part of pour p in the cup by moment f: what left the lip a fall's time ago."""
    ts = np.linspace(p['on'], p['off'], 400)
    q = np.cumsum([flow(p, t) for t in ts])
    return float(np.interp(f - p['land'], ts, q / q[-1], left=0, right=1))

# the honey: when it goes into the water, and into the water itself
ROPE, HONEY_IN, SINK = 92.5, 93.6, 1.   # the rope leaves the spoon's tip; reaches the water; goes down through it, radii a moment
def sunk(f):
    """How much of the spoonful is in the water at moment f."""
    return float(span(f, HONEY_IN, 96.8))

def melt(f):
    """How much of the honey in the water has gone into it: the stir does it."""
    return float(span(f, STIR[0] + 1, STIR[1] + 3))

def water(f):
    """The water in the cup at moment f, in cubic radii: the two pours, and the honey once it is in."""
    half = volume(HALF)
    return half * poured(POURS[0], f) + (volume(FULL) - half) * poured(POURS[1], f) + SPOONFUL * sunk(f)

for p, lv in zip(POURS, (CF + .5 * (HALF - CF), (HALF + FULL) / 2)):
    p['lip'] = (0, 0, HIGH)
    p['land'] = fall(p, lv)
    p['lip'] = (*(np.array(AT) + p['at'] - np.array(p['go'][:2]) * p['land']), HIGH)   # over the cup by as far as the water carries on the way down
    p['xy'] = (np.array(p['lip']) + np.array(p['go']) * p['land'])[:2]     # where it strikes, on the whole
    p['v'] = float(np.linalg.norm(np.array(p['go']) - [0, 0, G * p['land']]))   # how fast it strikes

LEVELS = np.arange(0, T + 2, .25)
LEVEL = np.array([level(water(f)) for f in LEVELS])
lvl = lambda f: np.interp(f, LEVELS, LEVEL)

def stream(p, f, lv, k=24, m=90):
    """Pour p at moment f as a tube: rings of the water still in the air, from the lip (or the last that left it) down
    into the crater. Each ring is a parcel of water that left the lip at its own time: its place is where a thrown body
    is after that long, its radius the lip's flow then, narrowed as it speeds up."""
    th = fall(p, lv)
    a, b = max(f - p['off'], 0), min(f - p['on'], th + .06)     # the bottom a little into the crater
    if b <= a + .05: return None
    go = np.array(p['go'])
    tau = np.linspace(a, b, m)
    t = f - tau
    at = np.array([lip(p, x) for x in t]) + np.outer(tau, go) - np.outer(G * tau * tau / 2, [0, 0, 1])
    vel = go - np.outer(G * tau, [0, 0, 1])
    sp = np.linalg.norm(vel, axis=1)
    r = p['r'] * np.sqrt(np.maximum([flow(p, x) for x in t], .1)) * np.sqrt(np.linalg.norm(go) / sp)
    r *= 1 + .05 * np.minimum(tau / 2, 1) * np.sin(2 * pi * t / .55)          # the ripples a falling stream grows
    e = p['chain'] * np.cos(2 * pi * tau / 1.1) * np.exp(-tau / 2.5)       # a jug's lip throws a flat stream that turns about itself
    return tube(at, r, k, e)

def tube(at, r, k=16, e=None):
    """A closed tube through the centres `at`, of radii r (and flattened across by e, if given): rings square to its
    run, and half a ball at each end, so the head of a stream is round and the tail of a thread a drop."""
    run = np.gradient(at, axis=0); run /= np.linalg.norm(run, axis=1)[:, None]
    n1 = np.cross(run, np.where(np.abs(run[:, 1:2]) < .9, [[0, 1, 0]], [[1, 0, 0]])); n1 /= np.linalg.norm(n1, axis=1)[:, None]
    n2 = np.cross(run, n1)
    ph = 2 * pi * np.arange(k) / k
    round_ = lambda c, rr, a, b: c[:, None] + rr[..., None] * (np.cos(ph)[None, :, None] * a[:, None] + np.sin(ph)[None, :, None] * b[:, None])
    rr = r[:, None] * (1 + (0 if e is None else e[:, None]) * np.cos(2 * ph)[None])
    cap = lambda i, sg, x: round_(at[i:i + 1] + sg * r[i] * sin(x) * run[i:i + 1], np.full((1, k), r[i] * cos(x)), n1[i:i + 1], n2[i:i + 1])
    rings = np.concatenate([cap(0, -1, pi / 3), cap(0, -1, pi / 6), round_(at, rr, n1, n2), cap(len(at) - 1, 1, pi / 6), cap(len(at) - 1, 1, pi / 3)])
    n = len(rings)
    verts = np.concatenate([rings.reshape(-1, 3), [at[0] - r[0] * run[0], at[-1] + r[-1] * run[-1]]])
    faces = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]
    faces += [(n * k, (j + 1) % k, j) for j in range(k)] + [(n * k + 1, (n - 1) * k + j, (n - 1) * k + (j + 1) % k) for j in range(k)]
    return verts, faces

def pinch(phi, s):
    """How far the jug's rim is pulled out at angle phi from the spout's middle and height s: the spout."""
    ri, h, w, base, sp = JUG
    return sp * np.exp(-(np.angle(np.exp(1j * phi)) / .45) ** 2) * ease((s - h + 1.1) / 1.1) ** 1.5

JUG_LIP = np.array([JUG[0] + JUG[2] / 2 + JUG[4], 0, JUG[1]])   # where the water leaves it, in its own frame: the spout's rim

def jug_at(f):
    """The jug at moment f: where its lip is, how far it is tipped (about its y, the spout going down), and the water in
    it; or None while it is out of the picture. While it pours it is tipped as far as stands the water at its lip
    (in a tipped cylinder the water's middle stands as high as the volume over the floor says), and it tips further as
    it empties; before and after, it is held back from that, so that none runs."""
    p = POURS[0]
    ri, h, w, base, sp = JUG
    go = span(f, p['off'] + 2, p['off'] + 10)
    if go >= 1: return None
    left = JUG_HOLDS - volume(HALF) * poured(p, f + p['land'])     # what has not yet left its lip
    at_lip = atan((h - base - left / (pi * ri * ri)) / JUG_LIP[0])
    pours = span(f, p['on'] - 3, p['on'] + .5) * (1 - span(f, p['off'] - .5, p['off'] + 4))
    tip = (at_lip - radians(14) * (1 - pours)) * (1 - go)
    come = span(f, 1, p['on'] - .5)
    return lip(p, f) + np.array([-2.0, 1.6, 2.6]) * (1 - come + go), float(tip), left

def jug_water(pose, n=96):
    """The water's top in the jug, in its own frame: the level plane cut by its inside, as a fan about its middle; and the
    plane's height in the world (below it the jug's inside is wetted). In the jug's frame the plane rises toward the
    spout by tan(tip) for each radius it goes."""
    L, a, left = pose
    ri, h, w, base, sp = JUG
    mid = base + left / (pi * ri * ri)
    phi = 2 * pi * np.arange(n) / n
    s = np.clip(mid + ri * np.cos(phi) * np.tan(a), base + .01, h - .02)
    r = ri - .002 + pinch(phi, s)
    pts = np.concatenate([[(0, 0, mid)], np.stack([r * np.cos(phi), r * np.sin(phi), s], -1)])
    faces = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]
    return pts, faces, float(L[2] + (tipped(a, JUG_FACE) @ (np.array([0, 0, mid]) - JUG_LIP))[2])

def kettle_at(f):
    """The kettle at moment f: where its neck's tip is and how far it is tipped; or None out of the picture. It comes in
    from over the cup's left, back the way its neck points, tipping as it comes, and goes the same way."""
    p = POURS[1]
    away = 1 - span(f, *KETTLE_IN) + span(f, *KETTLE_OUT)
    if away >= 1: return None
    return lip(p, f) + np.array([-3.0, 1.6, 2.8]) * away, KETTLE_TIP * (1 - .7 * away)

def local(xy):
    """A point on the ground as the mug sees it: from its axis, turned with it."""
    x, y = xy[0] - AT[0], xy[1] - AT[1]
    c, s = cos(-MUG_TURN), sin(-MUG_TURN)
    return np.array([c * x - s * y, s * x + c * y])

def plunge(p, f):
    """How hard pour p's stream strikes the water at moment f (0 to 1), and how lively the water is for it, after."""
    start, end = p['on'] + p['land'], p['off'] + p['land']
    return flow(p, f - p['land']), float(ease((f - start) / 4)) * np.exp(-max(f - end, 0) / 9)

# ─── the spoon: a long teaspoon (18 cm, a latte spoon's, for a tall glass) with a teaspoon's bowl ───
BOWL, BW, BD, SPOON_END, NECK, STEEL = (-.025, .575), .38, .17, 4.85, .075, .045   # the bowl's middle and half length; half width; depth; the handle's end; the neck's half width; the steel's thickness

# where the bowl's middle is, the way the handle runs, the way the bowl faces: by moment
HOLD = lambda P, d, u: (np.array(P, float), keyed(d), keyed(u))
by = lambda c, x, y, z: (c[0] + x, c[1] + y, z)   # a place over the jar or the mug, from its axis
LOW = CF + .34                    # how high the bowl goes round in the stir: over the honey on the bottom
SPOON = [
    (73, HOLD(by(JAR, .6, -.2, 9.4), (.45, -.3, .84), (-.85, -.35, .4))),       # coming down from over the picture
    (78, HOLD(by(JAR, 0, 0, B.FULL - .29), (.45, -.3, .84), (-.85, -.35, .4))),  # in the honey, held still while it scoops
    (80, HOLD(by(JAR, 0, 0, B.FULL - .29), (.62, -.3, .72), (-.6, -.25, .76))),
    (86, HOLD(by(JAR, .1, -.07, 2.8), (.76, -.3, .58), (-.5, -.15, .85))),
    (91, HOLD(by(AT, -.22, .1, CH + .6), (.76, -.3, .58), (-.5, -.15, .85))),
    (92, HOLD(by(AT, -.22, .1, CH + .6), (.76, -.3, .58), (-.5, -.15, .85))),
    (96, HOLD(by(AT, -.18, .1, CH + .45), (.6, -.25, .76), (-.75, -.1, .65))),
    (99, HOLD(by(AT, -.02, .02, LOW), (.3, -.2, .93), (-.9, -.1, .42))),
]
STIR = (99, 114, 1.25, .39 * float(inner(LOW)))   # the stir: from, to, turns, how far from the axis the bowl goes round

def stirred(f):
    """Where the stir has the bowl at moment f, as an angle about the mug's axis: slowing a little, and ending where
    the spoon will rest, so that let go it only tips over onto the rim."""
    a, b, turns, ra = STIR
    P = REST[0]
    return atan2(P[1] - AT[1], P[0] - AT[0]) + 2 * pi * turns * (np.clip((f - a) / (b - a), 0, 1) ** .9 - 1)

def spoon_at(f):
    """The spoon's pose at moment f: bowl, handle, face; or None while it is out of the picture."""
    if f < SPOON[0][0]: return None
    a, b, turns, ra = STIR
    if f <= SPOON[-1][0]:
        P = path(f, [(t, v[0]) for t, v in SPOON]); d = path(f, [(t, v[1]) for t, v in SPOON]); u = path(f, [(t, v[2]) for t, v in SPOON])
    else:
        phi = stirred(f)
        go, tilt = ease((f - a) / 2), ease((f - a) / 6)              # out to the wall quickly; the handle comes round slowly
        ring = np.array([AT[0] + ra * cos(phi), AT[1] + ra * sin(phi), LOW])
        # the hand holds the handle's top over the middle, out of the picture, leaning a little the way the spoon will
        # fall when let go; the bowl going round the wall tips it inward
        hand = np.array([*(.15 * REST[1][:2]), 1]) - .2 * np.array([cos(phi), sin(phi), 0])
        held = (SPOON[-1][1][0] * (1 - go) + ring * go, keyed(SPOON[-1][1][1] * (1 - tilt) + keyed(hand) * tilt), SPOON[-1][1][2])
        # let go, it tips over; its face turns flat only late, as the rim takes the handle (and the black card's glint,
        # which that turn sweeps past in under a moment, falls between frames)
        let, flat = span(f, b - 1, b + 6), span(f, b, b + 6)
        P, d = (held[i] * (1 - let) + REST[i] * let for i in range(2))
        u = held[2] * (1 - flat) + REST[2] * flat
    d = keyed(d); u = keyed(u - np.dot(u, d) * d)
    return clear((P, d, u))

def spoon_matrix(pose):
    P, d, u = pose
    return Matrix([[d[0], np.cross(u, d)[0], u[0], P[0]], [d[1], np.cross(u, d)[1], u[1], P[1]], [d[2], np.cross(u, d)[2], u[2], P[2]], [0, 0, 0, 1]])

def spoon_mesh(nu=150, nv=22):
    """A teaspoon lying with its bowl up, the bowl's middle at the origin, the handle along +x: a top and an underside
    over the same outline, STEEL apart, joined round the edge."""
    x = np.concatenate([np.linspace(-BOWL[1] + BOWL[0], .7, 90), np.linspace(.7, SPOON_END, nu - 89)[1:]])   # close together in the bowl
    eb = np.clip((x - BOWL[0]) / BOWL[1], -1, 1)
    wb = BW * np.sqrt(1 - eb ** 2) * (1 - .12 * eb)                       # an egg: fuller toward the tip
    wh = NECK + (.17 - NECK) * ease((x - .9) / (SPOON_END - 1.1))
    wh = wh * np.sqrt(np.clip(1 - ((x - (SPOON_END - .17)) / .17).clip(0) ** 2, 0, 1)) * (x > .3)
    w = (wb ** 4 + wh ** 4) ** .25
    v = np.sin(np.linspace(-pi / 2, pi / 2, nv))
    X, V = np.meshgrid(x, v, indexing='ij'); Y = V * w[:, None]
    inside = np.clip(1 - ((X - BOWL[0]) / BOWL[1]) ** 2 - (Y / np.maximum(BW * (1 - .12 * eb[:, None]), 1e-3)) ** 2, 0, 1)
    Z = -BD * inside ** .8 + .28 * ease((X - .45) / 1.6)
    top = np.stack([X, Y, Z], -1); under = top - [0, 0, STEEL]
    pts = np.concatenate([top.reshape(-1, 3), under.reshape(-1, 3)])
    i = lambda a, b, s=0: s * nu * nv + a * nv + b
    faces = [(i(a, b), i(a, b + 1), i(a + 1, b + 1), i(a + 1, b)) for a in range(nu - 1) for b in range(nv - 1)]
    faces += [(i(a, b, 1), i(a + 1, b, 1), i(a + 1, b + 1, 1), i(a, b + 1, 1)) for a in range(nu - 1) for b in range(nv - 1)]
    for b, sg in ((0, 1), (nv - 1, -1)):          # the edge, either side
        faces += [(i(a, b), i(a + 1, b), i(a + 1, b, 1), i(a, b, 1))[::sg] for a in range(nu - 1)]
    return pts, faces

# ─── materials ───
def glass(name, ior, shade=None):
    """Clear glass of index `ior` (a ratio, where it parts two media). To a ray looking for a lamp it is open,
    as bake.py's glass is; `shade` makes it the dimmer the more slant the ray meets it, as light is bent away at a
    glass's edge: a mug's shadow is pale with darker sides."""
    m, new, link, out = B.material(name)
    mix = new('MixShader')
    link(new('LightPath').outputs['Is Shadow Ray'], mix.inputs[0])
    g = new('BsdfGlass', IOR=ior, Roughness=0)
    link(g.outputs[0], mix.inputs[1])
    clear = new('BsdfTransparent')
    if shade:
        edge, ramp = new('LayerWeight', Blend=.5), new('MapRange', **{'From Min': 0, 'From Max': 1, 'To Min': shade[0], 'To Max': shade[1]})
        link(edge.outputs['Facing'], ramp.inputs['Value'])
        col = new('CombineColor'); [link(ramp.outputs[0], col.inputs[i]) for i in range(3)]
        link(col.outputs[0], clear.inputs['Color'])
    link(clear.outputs[0], mix.inputs[2])
    link(mix.outputs[0], out.inputs['Surface'])
    return m, g

def wetted(m, g, ior):
    """A vessel's inside, the mug's or the jug's: glass against air above the water line, against water below it (the
    line is set each frame)."""
    nt = m.node_tree
    at, z, below, pick = (nt.nodes.new('ShaderNode' + t) for t in ('NewGeometry', 'SeparateXYZ', 'Math', 'Mix'))
    below.operation = 'LESS_THAN'
    pick.data_type = 'FLOAT'; pick.inputs['A'].default_value, pick.inputs['B'].default_value = GLASS, GLASS / ior
    nt.links.new(at.outputs['Position'], z.inputs[0]); nt.links.new(z.outputs['Z'], below.inputs[0])
    nt.links.new(below.outputs[0], pick.inputs['Factor']); nt.links.new(pick.outputs['Result'], g.inputs['IOR'])
    return below.inputs[1]

def honeyed(k):
    """Honey off the jar: clear as glass, and coloured within as the jar's honey is. Against air its index is honey's;
    in the cup's water, honey's over water's; inside the jar's own honey, none (honey in honey has no face)."""
    m, g = glass('drop', HONEY)
    nt = m.node_tree
    new, link = lambda t, **kw: [n := nt.nodes.new('ShaderNode' + t), [setattr(n.inputs[a], 'default_value', v) for a, v in kw.items()]][0], nt.links.new
    jar = {n.type: n for n in k['honey'].node_tree.nodes}             # the jar's honey, as bake.stand set it
    ab, sc = jar['VOLUME_ABSORPTION'].inputs, jar['VOLUME_SCATTER'].inputs
    both = new('AddShader')
    link(new('VolumeAbsorption', Color=ab['Color'].default_value[:], Density=ab['Density'].default_value).outputs[0], both.inputs[0])
    link(new('VolumeScatter', Color=sc['Color'].default_value[:], Density=sc['Density'].default_value, Anisotropy=sc['Anisotropy'].default_value).outputs[0], both.inputs[1])
    link(both.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Volume'])
    at, xyz = new('NewGeometry'), new('SeparateXYZ'); link(at.outputs['Position'], xyz.inputs[0])
    flat = new('CombineXYZ'); link(xyz.outputs['X'], flat.inputs['X']); link(xyz.outputs['Y'], flat.inputs['Y'])
    def within(c, r):             # 1 below a height (a socket, returned) and nearer the axis at c than r
        d = new('VectorMath'); d.operation = 'DISTANCE'; link(flat.outputs[0], d.inputs[0]); d.inputs[1].default_value = (*c, 0)
        near, low, both_ = new('Math'), new('Math'), new('Math'); near.operation, low.operation, both_.operation = 'LESS_THAN', 'LESS_THAN', 'MULTIPLY'
        near.inputs[1].default_value = r
        link(d.outputs['Value'], near.inputs[0]); link(xyz.outputs['Z'], low.inputs[0])
        link(near.outputs[0], both_.inputs[0]); link(low.outputs[0], both_.inputs[1])
        return both_.outputs[0], low.inputs[1]
    wet, k['honey_wet'] = within(AT, float(inner(np.linspace(CF, CH, 100)).max()))
    jarred, top_ = within(JAR, MOUTH); top_.default_value = B.FULL + .002
    a, b = new('Mix'), new('Mix'); a.data_type = b.data_type = 'FLOAT'
    a.inputs['A'].default_value, a.inputs['B'].default_value = HONEY, HONEY / WATER
    link(wet, a.inputs['Factor']); link(a.outputs['Result'], b.inputs['A']); b.inputs['B'].default_value = 1.0
    link(jarred, b.inputs['Factor']); link(b.outputs['Result'], g.inputs['IOR'])
    return m

def steel():
    m, new, link, out = B.material('steel')
    link(new('BsdfPrincipled', Metallic=1, Roughness=.12, **{'Base Color': (.78, .77, .75, 1)}).outputs[0], out.inputs['Surface'])
    return m

def maths(new, link):
    """Math nodes for a material, as a function: m_(op, a, b), each of a and b a socket or a number."""
    def m_(op, *args):
        n = new('Math'); n.operation = op
        for i, x in enumerate(args): link(x, n.inputs[i]) if hasattr(x, 'node') else setattr(n.inputs[i], 'default_value', x)
        return n.outputs[0]
    return m_

def tint(k):
    """Water with honey in it, as a volume only: the honey's own colour, as thin as it is spread. While it is being
    stirred it is not yet even: streaks wound about the axis, the more toward the bottom, where the honey lay."""
    m, new, link, out = B.material('tint')
    take, back, hue = B.HONEYS[ID]
    most = max(take)
    ab = new('VolumeAbsorption', Color=B.rgba([1 - t / most for t in take]))
    sc = new('VolumeScatter', Color=B.rgba(hue), Anisotropy=.5)
    both = new('AddShader'); link(ab.outputs[0], both.inputs[0]); link(sc.outputs[0], both.inputs[1]); link(both.outputs[0], out.inputs['Volume'])
    co, xyz = new('TexCoord'), new('SeparateXYZ'); link(co.outputs['Object'], xyz.inputs[0])
    m_ = maths(new, link)
    r = m_('SQRT', m_('ADD', m_('MULTIPLY', xyz.outputs['X'], xyz.outputs['X']), m_('MULTIPLY', xyz.outputs['Y'], xyz.outputs['Y'])))
    turn = new('VectorRotate'); turn.rotation_type = 'Z_AXIS'
    link(co.outputs['Object'], turn.inputs['Vector'])
    wind = new('Value'); link(m_('MULTIPLY', m_('SUBTRACT', 1.2, r), wind.outputs[0]), turn.inputs['Angle'])
    place = new('Mapping'); place.inputs['Scale'].default_value = (1.6, 1.6, .9); link(turn.outputs[0], place.inputs['Vector'])
    noise = new('TexNoise', Scale=1.6, Detail=4, Roughness=.55); noise.noise_dimensions = '4D'
    link(place.outputs[0], noise.inputs['Vector'])
    when = new('Value'); link(when.outputs[0], noise.inputs['W'])
    streak = new('MapRange', **{'From Min': .42, 'From Max': .62}); link(noise.outputs['Factor'], streak.inputs['Value'])
    even = new('Value')
    mixed = new('Mix'); mixed.data_type = 'FLOAT'; link(even.outputs[0], mixed.inputs['Factor']); link(streak.outputs[0], mixed.inputs['A']); mixed.inputs['B'].default_value = 1
    low = new('Value')            # how far up from the bottom the honey has gone, in radii
    rise = m_('EXPONENT', m_('DIVIDE', m_('SUBTRACT', CF, xyz.outputs['Z']), low.outputs[0]))
    fill = new('Value')           # the honey's share of the water
    dens = m_('MULTIPLY', m_('MULTIPLY', mixed.outputs['Result'], rise), fill.outputs[0])
    # the rope of honey going down leaves a thread of honey water behind it, from where it went in down to its end
    tx, ty, tz, tw = new('Value'), new('Value'), new('Value'), new('Value')
    d2 = m_('ADD', m_('POWER', m_('SUBTRACT', xyz.outputs['X'], tx.outputs[0]), 2), m_('POWER', m_('SUBTRACT', xyz.outputs['Y'], ty.outputs[0]), 2))
    trail = m_('MULTIPLY', m_('MULTIPLY', m_('EXPONENT', m_('MULTIPLY', d2, -45)), m_('GREATER_THAN', xyz.outputs['Z'], tz.outputs[0])), tw.outputs[0])
    total = m_('ADD', dens, trail)
    link(m_('MULTIPLY', total, most), ab.inputs['Density']); link(m_('MULTIPLY', total, back), sc.inputs['Density'])
    k['tint_set'] = {n: v.outputs[0] for n, v in dict(wind=wind, when=when, even=even, low=low, fill=fill, tx=tx, ty=ty, tz=tz, tw=tw).items()}   # each frame sets these
    return m

def vapour(k, key='steam_set'):
    """Steam over warm water: thin filaments of a twisted noise, here and there, rising and gone within a few
    centimetres, as little as 45 °C gives."""
    m, new, link, out = B.material(key)
    m_ = maths(new, link)
    vol = new('VolumePrincipled', Color=(1, 1, 1, 1), Anisotropy=.45)
    link(vol.outputs[0], out.inputs['Volume'])
    co, xyz = new('TexCoord'), new('SeparateXYZ'); link(co.outputs['Object'], xyz.inputs[0])
    up = new('Mapping'); up.inputs['Scale'].default_value = (1.4, 1.4, .8); link(co.outputs['Object'], up.inputs['Vector'])
    when = new('Value')
    def noise(at, scale, detail):
        n = new('TexNoise', Scale=scale, Detail=detail, Roughness=.5); n.noise_dimensions = '4D'
        link(at, n.inputs['Vector']); link(when.outputs[0], n.inputs['W'])
        return n
    bend = new('VectorMath'); bend.operation = 'MULTIPLY_ADD'      # the air's eddies twist it
    link(noise(up.outputs[0], 1.0, 2).outputs['Color'], bend.inputs[0]); bend.inputs[1].default_value = (.8, .8, .8); link(up.outputs[0], bend.inputs[2])
    thin = m_('POWER', m_('MAXIMUM', m_('SUBTRACT', 1, m_('MULTIPLY', m_('ABSOLUTE', m_('SUBTRACT', noise(bend.outputs[0], 2.6, 2).outputs['Factor'], .5)), 22)), 0), 2)
    patch = new('MapRange', **{'From Min': .48, 'From Max': .62}); link(noise(up.outputs[0], .7, 1).outputs['Factor'], patch.inputs['Value'])
    r = m_('SQRT', m_('ADD', m_('MULTIPLY', xyz.outputs['X'], xyz.outputs['X']), m_('MULTIPLY', xyz.outputs['Y'], xyz.outputs['Y'])))
    base = new('Value')           # the water's top
    hz = m_('SUBTRACT', xyz.outputs['Z'], base.outputs[0])
    side = new('MapRange', **{'From Min': 1, 'From Max': .4}); link(m_('DIVIDE', r, m_('ADD', .7, m_('MULTIPLY', hz, .2))), side.inputs['Value'])
    rise_ = new('MapRange', **{'From Min': 0, 'From Max': .25}); link(hz, rise_.inputs['Value'])
    gone = new('MapRange', **{'From Min': 2.1, 'From Max': .5}); link(hz, gone.inputs['Value'])
    for n in (patch, side, rise_, gone): n.interpolation_type = 'SMOOTHSTEP'
    much = new('Value')
    dens = m_('MULTIPLY', m_('MULTIPLY', m_('MULTIPLY', thin, patch.outputs[0]), m_('MULTIPLY', side.outputs[0], m_('MULTIPLY', rise_.outputs[0], gone.outputs[0]))), much.outputs[0])
    link(dens, vol.inputs['Density'])
    k[key] = dict(when=when.outputs[0], base=base.outputs[0], much=much.outputs[0], lift=up.inputs['Location'])
    return m

# ─── the set ───
def mesh(name, verts, faces, mat, smooth=True, old=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in np.asarray(verts, float)], [], [tuple(f) for f in faces])
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
    me.materials.append(mat)
    if old:                       # a new shape for an object that has one: the old mesh goes
        prev = old.data; old.data = me; bpy.data.meshes.remove(prev); return old
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

def bar(k, name, line, grip, mat):
    """A round bar of radius grip along `line` (x, z pairs in an upright plane), its ends closed: a handle."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = grip, 8, True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(line) - 1)
    for p, (x, z) in zip(sp.bezier_points, line): p.co, p.handle_left_type, p.handle_right_type = (x, 0, z), 'AUTO', 'AUTO'
    tube = bpy.data.objects.new('tube', cu); k['s'].collection.objects.link(tube)
    ob = bpy.data.objects.new(name, bpy.data.meshes.new_from_object(tube.evaluated_get(bpy.context.evaluated_depsgraph_get())))
    bpy.data.objects.remove(tube); k['s'].collection.objects.link(ob)
    ob.data.materials.clear(); ob.data.materials.append(mat)
    return ob

def glassware(k, name, profile, line, grip, wall, mat, inside, shape=None):
    """A vessel of glass: one body, lathed, its handle joined on, its inside (nearer the axis than `wall` says, above the
    foot) a material of its own. `shape` moves its points first, as a spout pulls a rim out."""
    ob = B.lathe(name, profile, mat)
    ob.data.materials.append(inside)
    for p in ob.data.polygons:
        c = p.center
        p.material_index = int(Vector((c.x, c.y)).length < wall(c.z) and c.z > .1)
    if shape:
        co = np.array([v.co[:] for v in ob.data.vertices]); ob.data.vertices.foreach_set('co', shape(co).ravel()); ob.data.update()
    grip = bar(k, name + '-grip', line, grip, mat)
    join = ob.modifiers.new('grip', 'BOOLEAN'); join.operation, join.solver, join.object = 'UNION', 'EXACT', grip
    join.material_mode = 'TRANSFER'
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    ob.modifiers.clear(); ob.data = me
    bpy.data.objects.remove(grip)
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=radians(40))
    return ob

def mug(k):
    """The mug: one body of glass, its inside wetted below the water's line."""
    out, _ = glass('mug', GLASS, shade=(.5, 0))
    inside, g = glass('mug-in', GLASS)
    k['wet'] = wetted(inside, g, WATER)
    ob = glassware(k, 'mug', CUP, HANDLE, GRIP, lambda z: outer(z) - CW / 2, out, inside)
    ob.location, ob.rotation_euler.z = (*AT, 0), MUG_TURN
    return ob

def jug(k):
    """The jug of cold water: a glass cylinder on a foot of thicker glass, its rim pulled out into a spout, a handle
    opposite; wetted inside below its water's top, which is a mesh of its own (posed each frame)."""
    ri, h, w, base, sp = JUG
    ro = ri + w
    prof = [(0, .01), (ro - .08, 0), *B.arc(ro - .08, .08, .08, -90, 0, 6), (ro, h - w / 2), *B.arc(ri + w / 2, h - w / 2, w / 2, 0, 180, 8),
            (ri, base + .12), *B.arc(ri - .12, base + .12, .12, 0, -90, 6), (0, base)]
    prof = B.fine(B.fine(prof, ro, .05), ri, .05)            # rings close enough to bend the spout out of
    def spout(co):
        phi, rr = np.arctan2(co[:, 1], co[:, 0]), np.hypot(co[:, 0], co[:, 1])
        return co * np.where(rr > 1e-6, (rr + pinch(phi, co[:, 2])) / np.maximum(rr, 1e-6), 1)[:, None] * [1, 1, 0] + co * [0, 0, 1]
    out, _ = glass('jug', GLASS, shade=(.5, 0))
    inside, g = glass('jug-in', GLASS)
    k['jug_wet'] = wetted(inside, g, WATER)
    k['jug'] = glassware(k, 'jug', prof, JUG_GRIP, .13, lambda z: ri + w / 2, out, inside, spout)
    k['jug_water'] = mesh('jug-water', np.zeros((3, 3)), [(0, 1, 2)], glass('jug-water', WATER)[0])

def kettle(k):
    """The kettle: brushed steel, a lid with a black knob, the long neck its water leaves by, a black handle; all made
    upright about its base's middle, the neck pouring along +x, and carried by one empty."""
    brushed, new, link, out = B.material('brushed')
    link(new('BsdfPrincipled', Metallic=1, Roughness=.24, **{'Base Color': (.74, .73, .71, 1)}).outputs[0], out.inputs['Surface'])
    black, new, link, out = B.material('black')
    link(new('BsdfPrincipled', Roughness=.35, **{'Base Color': (.015, .015, .015, 1)}).outputs[0], out.inputs['Surface'])
    rig = bpy.data.objects.new('kettle', None); k['s'].collection.objects.link(rig)
    parts = [B.lathe('kettle-body', KETTLE, brushed), B.lathe('kettle-lid', KETTLE_LID, brushed), B.lathe('kettle-knob', KETTLE_KNOB, black),
             mesh('kettle-neck', *pipe(neck_line(), np.linspace(.18, .085, 80)), brushed), bar(k, 'kettle-grip', KETTLE_GRIP, .13, black)]
    for ob in parts: ob.parent = rig
    k['kettle'] = rig

def meniscus(d):
    """How far water stands above its level at distance d from a wall it wets: the meniscus on a flat wall,
    x = l·arccosh(2l/z) − l·√(4 − z²/l²) + c with l the capillary length (Landau & Lifshitz, Fluid Mechanics, §61),
    c set so that it meets the wall at MENISCUS."""
    z = np.geomspace(MENISCUS, 1e-5, 600)
    x = lambda z: CAPILLARY * (np.arccosh(2 * CAPILLARY / z) - np.sqrt(4 - (z / CAPILLARY) ** 2))
    return np.interp(d, x(z) - x(MENISCUS), z, right=0)

RINGS, TURNS = 80, 256            # the water's top: rings out to the wall, and as many turns as the mug has, so its edge lies on the wall's own faces
SPAN = 1 - (1 - np.linspace(0, 1, RINGS + 1)[1:]) ** 2.2    # each ring's part of the way out: close together at the wall, where the meniscus bends

def disc(name, mat):
    """The water's top: a point at the middle and RINGS rings about it. Where its points stand is set each frame."""
    n = TURNS
    faces = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)]
    faces += [(1 + i * n + j, 1 + (i + 1) * n + j, 1 + (i + 1) * n + (j + 1) % n, 1 + i * n + (j + 1) % n) for i in range(RINGS - 1) for j in range(n)]
    ob = mesh(name, np.zeros((1 + RINGS * n, 3)), faces, mat)
    ob.location, ob.rotation_euler.z = (*AT, 0), MUG_TURN
    return ob

def top(k, lv, rise=lambda x, y: 0):
    """The water's top at level lv: flat but for the meniscus at the wall and whatever `rise` lifts or sinks it by
    (in the mug's own frame), which comes to nothing at the wall."""
    wall = lv + MENISCUS
    rw = inner(wall)
    r = np.concatenate([[0], np.repeat(SPAN * rw, TURNS)])
    th = np.concatenate([[0], np.tile(2 * pi * np.arange(TURNS) / TURNS, RINGS)])
    x, y = r * np.sin(th), -r * np.cos(th)       # the lathe's own turn, so the edge lies on the wall's faces
    hold = np.clip((rw - r) / .12, 0, 1)         # the wall holds the water's edge where the meniscus has it
    z = lv + meniscus(rw - r) + rise(x, y) * hold * hold * (3 - 2 * hold)
    k['water'].data.vertices.foreach_set('co', np.stack([x, y, z], -1).ravel().astype(np.float32))
    k['water'].data.update()
    k['wet'].default_value = wall

def body(k, lv):
    """The water as a volume, a hair inside its faces: what a dissolved honey colours (bake.py's honey is made so)."""
    if k.get('body'):
        ob = k.pop('body'); me = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    e = .004
    pts = [(0, CF + e), *B.arc(float(inner(CF + .15)) - .15, CF + .15, .15 - e, -90, 0, 8), *[(float(inner(z)) - e, z) for z in np.linspace(CF + .15, lv - e, 40)[1:]], (0, lv - e)]
    k['body'] = B.lathe('body', pts, k['tint'], n=96)
    k['body'].location, k['body'].rotation_euler.z = (*AT, 0), MUG_TURN

def sphere():
    """A small ball, its faces turned inward: in water a bubble is air, and light leaves the water into it."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=7, radius=1)
    v = np.array([x.co[:] for x in bm.verts]); f = [[x.index for x in p.verts][::-1] for p in bm.faces]
    bm.free()
    return v, f

def pipe(line, ro, wall=.03):
    """A steel pipe along `line` (its points, from where it starts to its open end), of outer radii ro, hollow and with a
    rim at the open end: a kettle's neck."""
    line, ro = line[::-1], np.asarray(ro)[::-1]                # made from the open end back
    ri = ro - wall
    tng = np.gradient(line, axis=0); tng /= np.linalg.norm(tng, axis=1)[:, None]
    n1 = np.cross(tng, [0, 1, 0]); n1 /= np.linalg.norm(n1, axis=1)[:, None]; n2 = np.cross(tng, n1)
    k, ph = 32, 2 * pi * np.arange(32) / 32
    ring = lambda r: line[:, None] + r[:, None, None] * (np.cos(ph)[None, :, None] * n1[:, None] + np.sin(ph)[None, :, None] * n2[:, None])
    vo, vi = ring(ro).reshape(-1, 3), ring(ri).reshape(-1, 3)
    m = len(line)
    faces = [(a * k + j, a * k + (j + 1) % k, (a + 1) * k + (j + 1) % k, (a + 1) * k + j)[::-1] for a in range(m - 1) for j in range(k)]
    faces += [(m * k + a * k + j, m * k + a * k + (j + 1) % k, m * k + (a + 1) * k + (j + 1) % k, m * k + (a + 1) * k + j) for a in range(m - 1) for j in range(k)]
    faces += [(j, (j + 1) % k, m * k + (j + 1) % k, m * k + j)[::-1] for j in range(k)]     # the rim at the open end
    return np.concatenate([vo, vi]), faces

def flags(k):
    """Two black cards either side, as glass is shot on white: seen in its mirrors and through it, nowhere else.
    Without them a clear mug before a room all of one paleness has no edges. Each is louvred, as a studio's grid is:
    black to what looks at it from about level, as the mug does, and open to what looks down on it from high, as the
    jug's water does from under its top, where it showed as a black wedge."""
    dark, new, link, out = B.material('flag')
    from_, high, mix = new('NewGeometry'), new('SeparateXYZ'), new('MixShader')
    link(from_.outputs['Incoming'], high.inputs[0])
    m_ = maths(new, link)
    link(m_('GREATER_THAN', high.outputs['Z'], LOUVRE), mix.inputs[0])
    link(new('BsdfDiffuse', Color=(0, 0, 0, 1)).outputs[0], mix.inputs[1]); link(new('BsdfTransparent').outputs[0], mix.inputs[2])
    link(mix.outputs[0], out.inputs['Surface'])
    for name, at in FLAGS.items():
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(dark)
        ob = bpy.data.objects.new(name, me); k['s'].collection.objects.link(ob)
        ob.location, ob.scale = at, FLAG
        ob.rotation_euler = (Vector((*AT, 1.5)) - Vector(at)).to_track_quat('Z', 'Y').to_euler()
        ob.visible_camera = ob.visible_diffuse = ob.visible_shadow = ob.visible_volume_scatter = False

def sweep(k):
    """A low eye looks through the glass at the ground far behind, where no lamp reaches, and the water came out grey. As
    glass is shot on a sweep of paper, the glass here sees one: the ground curving up into a wall SWEEP behind the mug,
    as bright as makes it come out as the page's paper (the tone curve undone, over the exposure). Only what is seen
    through glass and in its mirrors meets it: it lights nothing, shades nothing, and the eye does not see it."""
    paper = np.array(B.token('color-paper'))
    lit = np.where(paper <= .8, paper, .8 - .2 * np.log(1 - (np.minimum(paper, .999) - .8) / .2)) / B.GAIN   # B.tone undone
    m, new, link, out = B.material('sweep')
    link(new('Emission', Color=B.rgba(lit), Strength=1).outputs[0], out.inputs['Surface'])
    y0, r = AT[1] + SWEEP, 3
    prof = [(y0, .002), *[(y0 + r * sin(a), .002 + r * (1 - cos(a))) for a in np.linspace(0, pi / 2, 16)[1:]], (y0 + r, 40)]
    verts = [(x, y, z) for x in (-60, 60) for y, z in prof]
    n = len(prof)
    ob = mesh('sweep', verts, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], m, smooth=False)
    ob.visible_camera = ob.visible_diffuse = ob.visible_shadow = ob.visible_volume_scatter = False

def eye_at(turn=0):
    """Where the eye stands, carried `turn` degrees round the upright through LOOK (counterclockwise seen from above)."""
    a = radians(turn)
    return (LOOK[0] + EYE * cos(TIP) * sin(a), LOOK[1] - EYE * cos(TIP) * cos(a), LOOK[2] + EYE * sin(TIP))

def aim(k, turn=0):
    """The eye at `turn`, looking at LOOK, its lens shifted up by the sky over the square (in heights of the picture)."""
    e = k['eye']
    e.location = eye_at(turn)
    e.rotation_euler = (Vector(LOOK) - Vector(e.location)).to_track_quat('-Z', 'Y').to_euler()
    e.data.angle = 2 * atan(HALFH * H / W / EYE)
    e.data.shift_y = (H - W) / 2 / H
    k['turn'] = turn

def build():
    k = B.build(B.FULL, threaded=True)         # open, the neck shows the thread the lid screws onto
    glass_, honey, lid, label = k['jar']
    B.stand(k, ID, B.token('color-paper')); B.ink(k, ID)
    k['ground'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = B.rgba(np.array(B.token('color-paper')) * FLOOR)
    flags(k)
    B.aim(k, B.TIP)                            # a low eye: the studio as bake.py has it for its first eye, which stands as low
    k['back'].visible_glossy = k['back'].visible_transmission = False   # but the glass sees the sweep behind it, not the lamp there as a block of white
    sweep(k)
    face = atan2(eye_at()[0] - JAR[0], JAR[1] - eye_at()[1]) - LABEL_TURN   # the label's middle turned to the eye, and a little away from the mug
    for ob in (glass_, honey, label): ob.location, ob.rotation_euler.z = (*JAR, 0), face
    lid.location = (*LIDAT, -B.LID)            # top up, its skirt on the ground
    k['mug'] = mug(k)
    k['still'] = [k['mug'], *k['jar']]
    k['water'] = disc('water', glass('water', WATER)[0])
    k['tint'] = tint(k)
    k['stream_mat'] = glass('stream', WATER)[0]
    k['bubble_mat'] = glass('bubble', WATER)[0]
    k['ball'] = sphere()
    k['steel'] = steel()
    k['spoon'] = mesh('spoon', *spoon_mesh(), k['steel'])
    bm = bmesh.new(); bm.from_mesh(k['spoon'].data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(k['spoon'].data); bm.free()
    jug(k); kettle(k)
    mb = bpy.data.metaballs.new('drop'); mb.resolution, mb.render_resolution, mb.threshold = .04, .014, .6
    mb.materials.append(honeyed(k))
    k['drop'] = bpy.data.objects.new('drop', mb); k['s'].collection.objects.link(k['drop'])
    st = B.lathe('steam', [(0, 0), (1.6, 0), (1.6, 5.6), (0, 5.6)], vapour(k), n=48)
    st.visible_shadow = False
    k['steam'] = st
    puff = B.lathe('puff', [(0, 0), (1.6, 0), (1.6, 5.6), (0, 5.6)], vapour(k, 'puff_set'), n=48)   # the boiling water's steam at the kettle's tip: the cup's, made PUFF its size
    puff.visible_shadow, puff.scale = False, (PUFF,) * 3
    k['puff'] = puff
    aim(k)
    k['s'].cycles.volume_step_rate = 1
    return k

# ─── a moment ───
def surface(f, lv):
    """What lifts or sinks the water's top at moment f, beside the meniscus: the pours' craters and rings, the mug's
    sloshing after them, the stir's hollow, the rings where honey and spoon go in."""
    a = inner(lv)
    srcs, slosh = [], 0
    for i, p in enumerate(POURS):
        now, live = plunge(p, f)
        hit = stream_hit(p, f, lv)
        strong = p['v'] / RING_AT                      # a stream that strikes faster digs a deeper crater and throws higher rings
        if hit is not None: srcs.append((local(hit), now, PLUNGE * p['v'], live * strong))
        elif live > 0: srcs.append((local(p['xy']), 0, 0, live * strong))
        slosh += live * (.035 if i == 0 else .02)
    if HONEY_IN - 1 < f < 100:
        srcs.append((local(honey_entry()), 0, .0, .5 * np.exp(-max(f - HONEY_IN, 0) / 4) * (f > HONEY_IN)))
    a_, b_, turns, ra = STIR
    stir = float(span(f, a_, a_ + 2) * (1 - span(f, b_ - 1, b_ + 3)))
    def rise(x, y):
        z = 0 * x
        rc = np.hypot(x, y)
        for c, now, depth, live in srcs:            # live: how lively the water is there, and how high its rings
            rho = np.hypot(x - c[0], y - c[1])
            w = .12 + .5 * depth
            z += depth * now * (-np.exp(-(rho / w) ** 2) + .35 * np.exp(-((rho - 2.2 * w) / (.8 * w)) ** 2))
            for kk, amp, ph in ((6.5, .012, .3), (10, .008, 1.9), (15, .005, 4.1)):
                z += live * amp * np.sin(kk * rho - wave(kk, lv - CF) * f + ph) * np.exp(-rho / 1.2)
        th = np.arctan2(y, x)
        k0, k1 = 3.832 / a, 1.841 / a                  # the mug's slowest sloshing, still and swung (zeros of J0′ and J1′)
        z += slosh * (.6 * bessel(0, k0 * rc) * cos(wave(k0, lv - CF) * f) + bessel(1, k1 * rc) * np.cos(th - .6) * cos(wave(k1, lv - CF) * f + 1))
        z += stir * .05 * ((rc / a) ** 2 - .5)         # the stir's hollow: water turning as one body stands as a paraboloid
        return z
    return rise

def stream_hit(p, f, lv):
    """Where pour p's stream meets the water at moment f, if it does."""
    th = fall(p, lv)
    if not (p['on'] <= f - th <= p['off']): return None
    at = lip(p, f - th) + np.array(p['go']) * th
    return at[:2]

def honey_entry():
    pose = spoon_at(96)
    tip = np.array(spoon_matrix(pose) @ Vector((BOWL[0] - BOWL[1] + .02, 0, -.06)))
    return tip[:2]

def bubbles(f, lv):
    """The bubbles pour p's plunge drove down, alive at moment f: born where the stream strikes, as deep as it drives
    them, then rising at the speed of their size (from .2 mm, slow, to 1.2 mm, quick); some rest at the top a while."""
    out = []
    for i, p in enumerate(POURS):
        rng = np.random.default_rng(11 + i)
        n = 420 if i == 0 else 260
        on, off = p['on'] + p['land'], p['off'] + p['land']
        born = rng.uniform(on, off, n)
        keep = rng.uniform(0, 1, n) < np.array([flow(p, b - p['land']) for b in born])
        size = .006 * np.exp(rng.uniform(0, np.log(6), n))
        deep = rng.uniform(.1, 1, n) ** .7 * min(.38 * p['v'], .97)    # a faster stream drives them deeper, a share of the depth
        spread = rng.normal(0, 1, (n, 2))
        rate = .05 + 3 * size
        rest = rng.uniform(0, 1, n) ** 2 * 10
        roll = rng.uniform(0, 2 * pi, n)
        for j in np.nonzero(keep & (born <= f))[0]:
            hit = stream_hit(p, born[j], lvl(born[j]))
            if hit is None: continue
            c = local(hit)
            lb = lvl(born[j])
            z0 = max(lb - deep[j] * (lb - CF), CF + size[j] + .03)
            xy = c + spread[j] * (.06 + .3 * (lb - z0))
            age = f - born[j]
            z = z0 + rate[j] * age
            top_at = lv - size[j] * 1.2 - .01
            if z > top_at:
                if (z - top_at) / rate[j] > rest[j]: continue
                z = top_at
            sway = .25 * size[j] * np.array([sin(age * 2.1 + roll[j]), cos(age * 1.7 + roll[j])])
            xy = xy + sway
            rmax = inner(z) - size[j] - .02
            rr = np.hypot(*xy)
            if rr > rmax: xy = xy * rmax / rr
            out.append((xy[0], xy[1], z, size[j]))
    return np.array(out).reshape(-1, 4)

TOUCH = spoon_mesh()[0][::3]      # enough of the spoon's points to find where it touches

def world(pose):
    M = np.array(spoon_matrix(pose))
    return TOUCH @ M[:3, :3].T + M[:3, 3]

def clear(pose):
    """A spoon in the mug lies on its floor and against its wall, never through them: it is pushed up and in by as
    much as it went into the glass."""
    P, d, u = pose
    P = np.array(P, float)
    if np.hypot(P[0] - AT[0], P[1] - AT[1]) > inner(CH) - .1 or P[2] > CH + 1.5: return P, d, u   # not in the mug's mouth
    for _ in range(8):
        w = world((P, d, u))
        x, y, z = w[:, 0] - AT[0], w[:, 1] - AT[1], w[:, 2]
        r = np.hypot(x, y)
        near = (r < outer(np.clip(z, 0, CH)) + .1) & (z < CH)
        if not near.any(): break
        lift = max(CF + .012 - z[near].min(), 0)
        over = np.where(near, r - inner(z) + .012, -1)
        i = over.argmax(); push = max(over[i], 0)
        if lift < 1e-4 and push < 1e-4: break
        P = P + [0, 0, lift] - push * np.array([x[i], y[i], 0]) / max(r[i], 1e-6)
    return P, d, u

def lean():
    """The spoon let go, as a spoon left in a cup lies: its handle's underside on the rim's crown on the far side, its
    lowest point on the floor, tipped over until the bowl meets the wall in front. Three touches, nothing through glass."""
    way = keyed([-.7, .72, 0])[:2]
    crown = np.array([*(np.array(AT) + (outer(CH) - CW / 2) * way), CH + .02])   # a hair over: the flat handle's edges overhang the round
    under = .28 - STEEL                               # the handle's underside, above the bowl's rim in the spoon's own frame
    def at(th):
        d = keyed([*(way * sin(th)), cos(th)]); u = keyed(np.array([.5, -.35, .8]) - np.dot([.5, -.35, .8], d) * d)
        low = world((np.zeros(3), d, u))[:, 2].min()
        x = (crown[2] - under * u[2] - (CF + .012 - low)) / d[2]         # how far along the handle it lies on the rim
        return crown - x * d - under * u, d, u
    def wall(pose):
        w = world(pose)
        r, z = np.hypot(w[:, 0] - AT[0], w[:, 1] - AT[1]), w[:, 2]
        return (r - inner(z))[z < CH - .2].max()
    lo, hi = radians(8), radians(55)
    for _ in range(40): lo, hi = ((lo + hi) / 2, hi) if wall(at((lo + hi) / 2)) < -.015 else (lo, (lo + hi) / 2)
    return at(lo)

REST = lean()

MB = 1 / .575                     # a metaball's face stands at .575 of its radius (stiffness 2, threshold .6): radii below are the faces'

def honey(f, pose, lv):
    """The honey off the jar at moment f: the heap on the bowl, the thread back to the jar, the rope off the tip, the lump
    in the water and what the stir leaves of it. Metaballs where it is thick, as (kind, centre, size, way); threads as
    tubes, (centres, radii)."""
    balls, threads = [], []
    if pose is None or f < 80.5: return balls, threads
    M = spoon_matrix(pose)
    on = lambda x, y, z: np.array(M @ Vector((x, y, z)))
    tip = on(BOWL[0] - BOWL[1] + .06, 0, -.08)
    left = 1 - sunk(f)                                # what is still on the spoon
    slide = float(span(f, 92, 96))                    # tipped, the heap slides to the tip
    if f < 97.5 and left > .04:
        g = left ** (1 / 3)
        balls.append(('ell', on(BOWL[0] - .04 - .28 * slide, 0, .0 - .05 * slide), (.47 * g, .31 * g, .24 * g), M))
        balls.append(('ball', on(BOWL[0] - .33 - .14 * slide, 0, -.05), .19 * g, None))
    jar = np.array([JAR[0] + .08, JAR[1] - .05, B.FULL])
    if 81 <= f < 87.5:                                # the thread back to the jar, stretching thin, then let go
        cut = 85.6
        if f < cut:
            L = np.linalg.norm(tip - jar)
            r = float(np.clip(.1 * sqrt(.3 / max(L, .3)), .016, .1))
            threads.append(thread(tip, jar, r * 1.3, r))
            balls.append(('flat', jar + [0, 0, .02], .11, .5))          # where it lands, it folds on itself
        else:
            dt = f - cut
            mid = tip + (jar - tip) * .4
            low = mid - [0, 0, G * dt * dt / 2]                         # the lower part falls back
            if low[2] > B.FULL + .03: threads.append(thread(low, jar, .016, .016))
            up = max(1 - dt / 1.2, 0)                                   # the upper part draws back to the tip
            if up > .05: threads.append(thread(tip, tip + (mid - tip) * up, .03, .016))
            balls.append(('flat', jar + [0, 0, .02], .11 * max(1 - dt / 2.5, .2), .5))
    if 85.6 <= f < 93:                                # and gathers there as a drop
        balls.append(('ball', tip - [0, 0, .04 + .03 * span(f, 86, 93)], .07 * span(f, 85.6, 87.5), None))
    entry = np.array([*honey_entry(), lv])
    tau = f - ROPE
    if 0 <= tau and f < 97.5:                        # the rope: off the tip, down through the air, on through the water to the bottom
        tw = (-.3 + sqrt(.09 + 2 * G * max(tip[2] - lv, 0))) / G          # when its end meets the water
        end_z = tip[2] - .3 * tau - G * tau * tau / 2 if tau < tw else max(lv - SINK * (tau - tw), CF + .05)
        thin = 1 - float(span(f, 95.6, 97.3))
        if thin > .05:
            for z in np.linspace(tip[2], end_z, max(int((tip[2] - end_z) / .028), 2)):
                fell = min((tip[2] - z) / max(tip[2] - lv, 1e-3), 1)          # it narrows as it speeds up, falling
                balls.append(('ball', np.array([tip[0], tip[1], z]), (.09 - .035 * fell) * thin + .012, None))
        down = tw + (lv - CF - .05) / SINK                                # when it reaches the bottom
        heap = float(span(tau, down, max(down + 1.5, 97.5 - ROPE)))       # and what has piled there since
    else: heap = 1.0 * (f >= 97.5)
    gone = melt(f)
    v = heap * (1 - gone)
    if v > .02:                                       # on the bottom it spreads into a low heap, and the stir draws it round
        a = (v * SPOONFUL / (4 / 3 * pi * .45)) ** (1 / 3)
        if gone > 0:
            phi = stirred(f)
            for n in range(4):
                q, rr = phi - .4 - .5 * n, .25 + .1 * n
                balls.append(('flat', np.array([AT[0] + rr * cos(q), AT[1] + rr * sin(q), CF + .3 * a]), a * (1 - .2 * n) * (1 - .3 * gone), .45))
        else: balls.append(('flat', np.array([entry[0], entry[1], CF + .3 * a]), a, .45))
    return balls, threads

def thread(a, b, ra, rb, n=24):
    """A thread of honey from a to b, its radius from ra to rb."""
    t = np.linspace(0, 1, n)
    return a + np.outer(t, b - a), ra + (rb - ra) * t

def pose(k, f):
    """Everything as it is at moment f, from f alone."""
    lv = float(lvl(f))
    sp = spoon_at(f)
    top(k, lv, surface(f, lv)); body(k, lv)
    # the streams
    for p in POURS:
        name = 'stream-' + p['name']
        got = stream(p, f, lv)
        if got: k[name] = mesh(name, got[0], got[1], k['stream_mat'], old=k.get(name))
        if k.get(name): k[name].hide_render = not got
    # the bubbles
    bb = bubbles(f, lv)
    v, fc = k['ball']
    verts = (bb[:, None, :3] + bb[:, None, 3:] * v[None]).reshape(-1, 3) if len(bb) else np.zeros((0, 3))
    faces = [[i * len(v) + j for j in q] for i in range(len(bb)) for q in fc]
    k['bubbles'] = mesh('bubbles', verts, faces, k['bubble_mat'], old=k.get('bubbles'))
    k['bubbles'].location, k['bubbles'].rotation_euler.z = (*AT, 0), MUG_TURN
    k['bubbles'].hide_render = not len(bb)
    # the jug and its water, and the kettle with the steam at its tip, each turned about its lip
    jp = jug_at(f)
    for ob in (k['jug'], k['jug_water']): ob.hide_render = jp is None
    if jp is not None:
        L, a, left = jp
        M = Matrix.Translation(Vector(L)) @ Matrix(tipped(a, JUG_FACE).tolist()).to_4x4() @ Matrix.Translation(Vector(-JUG_LIP))
        pts, faces, k['jug_wet'].default_value = jug_water(jp)
        k['jug_water'] = mesh('jug-water', pts, faces, k['jug_water'].data.materials[0], old=k['jug_water'])
        k['jug'].matrix_world = k['jug_water'].matrix_world = M
    kp = kettle_at(f)
    for ob in (k['kettle'], *k['kettle'].children, k['puff']): ob.hide_render = kp is None
    if kp is not None:
        L, a = kp
        k['kettle'].matrix_world = Matrix.Translation(Vector(L)) @ Matrix(tipped(a, KETTLE_FACE).tolist()).to_4x4() @ Matrix.Translation(Vector(-NECK_TIP))
        k['puff'].location = L - np.array([0, 0, .12 * PUFF])
        ps = k['puff_set']
        ps['much'].default_value = STEAM * BOIL * float(span(f, KETTLE_IN[0] + 2, KETTLE_IN[1]))
        ps['base'].default_value, ps['when'].default_value, ps['lift'].default_value = 0, f * .035 + 3, (0, 0, -f * .055)
    # the spoon
    k['spoon'].hide_render = sp is None
    if sp is not None: k['spoon'].matrix_world = spoon_matrix(sp)
    # the honey
    balls, threads = honey(f, sp, lv)
    mb = k['drop'].data
    mb.elements.clear()
    for kind, c, size, way in balls:
        e = mb.elements.new(type='BALL' if kind == 'ball' else 'ELLIPSOID')
        e.co, e.stiffness = tuple(float(x) for x in c), 2
        if kind == 'ball': e.radius = float(size) * MB
        elif kind == 'flat': e.radius, e.size_x, e.size_y, e.size_z = float(size) * MB, 1, 1, float(way)
        else: e.radius, (e.size_x, e.size_y, e.size_z), e.rotation = MB, (float(x) for x in size), way.to_quaternion()
    k['honey_wet'].default_value = lv + .01
    k['drop'].hide_render = not len(mb.elements)
    if threads:
        parts = [tube(at, r, 12) for at, r in threads]
        off = np.cumsum([0] + [len(v) for v, _ in parts])
        k['thread'] = mesh('thread', np.concatenate([v for v, _ in parts]), [tuple(i + o for i in q) for (v, fc), o in zip(parts, off) for q in fc], k['drop'].data.materials[0], old=k.get('thread'))
    if k.get('thread'): k['thread'].hide_render = not threads
    # the honey in the water
    t = k['tint_set']
    gone = melt(f)
    low = .35 + 40 * gone ** 3                     # how high the honey water stands over the bottom: at first a layer, stirred through all of it
    deep = max(lv - CF, 1e-3)
    t['low'].default_value = low
    t['fill'].default_value = SPOONFUL * sunk(f) * gone / max(water(f), 1e-6) * deep / (low * (1 - np.exp(-deep / low)))
    a, b, turns, _ = STIR
    t['even'].default_value = float(span(f, a + 5, b + 19))
    t['wind'].default_value = 1.25 * turns * float(span(f, a + 1, b + 1)) + .6     # the stir winds the streaks round as it turns
    t['when'].default_value = f * .02
    ex, ey = local(honey_entry())
    t['tx'].default_value, t['ty'].default_value = float(ex), float(ey)
    t['tz'].default_value = float(max(lv - SINK * max(f - HONEY_IN, 0), CF))    # the rope's way down
    t['tw'].default_value = .8 * SPOONFUL * sunk(f) / max(water(f), 1e-6) * (1 - gone) * (f > HONEY_IN)
    k['body'].hide_render = bool(t['fill'].default_value + t['tw'].default_value <= 0)
    # the steam, once boiling water is in
    st = k['steam_set']
    hot = float(span(f, POURS[1]['on'] + POURS[1]['land'] + 2, POURS[1]['on'] + POURS[1]['land'] + 14))
    st['much'].default_value = STEAM * hot
    st['base'].default_value = lv
    st['when'].default_value = f * .035
    st['lift'].default_value = (0, 0, -f * .055)
    k['steam'].location = (*AT, 0)
    k['steam'].hide_render = bool(hot <= 0)

def things(k):
    return [ob for ob in k['s'].objects if ob.type in ('MESH', 'META') and ob.name not in ('floor', 'sky', 'sweep') and not ob.name.startswith('flag')]

def seen(k, main=True):
    """The main pass: all but the ground before the eye. The shadow pass: only the ground, catching what the rest casts."""
    for ob in things(k): ob.visible_camera = main
    k['floor'].visible_camera = k['floor'].is_shadow_catcher = not main

def shade(k, px, samples, still):
    """The ground's shadow from the set that stands still (the mug, the jar, its lid), or from all that moves. The first
    is traced once and cleanly, so it neither flickers nor costs a trace a frame; the two are put together as light
    through two veils is: what each lets through, multiplied."""
    seen(k, False)
    for ob in things(k): ob.visible_shadow = ob.name not in ('steam', 'puff') and (ob in k['still']) == still
    a = shoot(k, px, samples, 'shadow')[..., 3]
    for ob in things(k): ob.visible_shadow = ob.name not in ('steam', 'puff')
    seen(k)
    return a

KNEE = 16 / 255
def knee(a):
    """The shadow's faintest reach let go: under 2·KNEE it eases to nothing, over it, it is the shadow less KNEE. The page
    cannot show a ground 3 % darker, and that reach, over most of the picture, held half of each frame's bytes."""
    return np.where(a < 2 * KNEE, a * a / (4 * KNEE), a - KNEE)

def soft(a, px):
    """The shadow blurred by a four-hundredth of the picture: the trace's grain goes, which no eye misses at a shadow's
    soft edge, and with it near a tenth of each frame's bytes."""
    return gaussian_filter(a, px / 400)

def veil(a, px):
    """The steam's cover, as traced, is grain: the denoiser smooths colour, not cover. Away from the edges of solid
    things, a thin veil's cover and colour (multiplied by it, as traced) are smoothed together, as a longer trace would
    have them; that grain was also a third of a steaming frame's bytes."""
    solid = maximum_filter(a[..., 3] > .5, int(px / 140) | 1)
    return np.where(solid[..., None], a, np.dstack([gaussian_filter(a[..., c], 1.5 * px / 1000) for c in range(4)]))

def shoot(k, px, samples, name='f'):
    """The picture px wide (and as high as W to H makes it): light as it is, alpha last."""
    s, h = k['s'], px * H // W
    s.render.resolution_x, s.render.resolution_y = px, h
    s.cycles.samples, s.cycles.use_denoising = samples, True
    s.render.filepath = f"{k['tmp']}/{name}.exr"
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(s.render.filepath)
    a = np.empty(px * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(h, px, 4)[::-1]

def frame(k, t, px, samples):
    """The picture at moment t: the scene posed, traced, and put on its shadow as bake.py puts a jar's still on its. The ground
    ends at the horizon, inside the square, so the shadow is let go of toward the square's edges as it was when the
    picture was the square alone."""
    pose(k, t)
    if k.get('still_at') != (px, k['turn']): k['still_shadow'], k['still_at'] = shade(k, px, 512, True), (px, k['turn'])
    seen(k); a = veil(shoot(k, px, samples), px)
    sh = knee(soft(1 - (1 - k['still_shadow']) * (1 - shade(k, px, max(samples // 3, 16), False)), px))[..., None]
    sh[-px:] = B.fade(sh[-px:], .14)
    return straight(B.over(np.concatenate([B.tone(a[..., :3] * B.GAIN), a[..., 3:]], -1), np.concatenate([np.zeros_like(a[..., :3]), sh], -1)), a)

def straight(c, a):
    """bake.straight keeps a pixel's own colour only where it is more than half covered, as at a jar's edge, and lends
    the rest its neighbours'; steam is never half thick, and came out black. Here a pixel keeps its own colour wherever
    the picture covers it at all; where only the shadow does, it is black, as a shadow is."""
    rgb, al = B.straight(c)
    return np.where(a[..., 3:] > 1 / 255, c[..., :3] / np.maximum(c[..., 3:], 1e-4), rgb), al

def look(frames='1', px=400, samples=64, turn=0):
    k = build()
    aim(k, float(turn))
    out = os.path.abspath(os.environ.get('CUP_OUT', '.'))
    paper = np.array(B.token('color-paper'))
    for i in (int(f) for f in frames.split(',')):     # on the page's paper, as a visitor sees it
        rgb, al = frame(k, clock(i), int(px), int(samples))
        B.save(f"{out}/look-{i:03}{f'_{turn}' if float(turn) else ''}.png", rgb * al[..., None] + paper * (1 - al[..., None]), q=None)

RESTS = [n * N // len(BEATS) for n in range(1, len(BEATS) + 1)]   # the frames the page rests on: each beat's last

def film(start=1):
    k = build()
    os.makedirs(OUT, exist_ok=True)
    beat = N // len(BEATS)
    json.dump(dict(frames=N, size=[W, H], square=W, beats=[{'name': b, 'from': n * beat + 1, 'to': (n + 1) * beat} for n, (b, _) in enumerate(BEATS)],
                   turn=dict(frames=RESTS, angles=list(AROUND))), open(f'{OUT}/film.json', 'w'), indent=1)
    for i in range(int(start), N + 1):
        rgb, al = frame(k, clock(i), W, SAMPLES)
        B.save(f'{OUT}/{i:03}.webp', rgb, al, q=Q)
        if i == N: B.save(f'{OUT}/made.webp', rgb[-W:], al[-W:], q=Q)   # the made cup, its square alone: the still a page shows where the film does not play

def turns():
    """Each rest seen from the eye carried round it (AROUND): turn/FFF_K.webp, K counting the angles in their order. The
    film's own frame is the one at no turn; these are traced as it is, so that one differs from it by the turn alone."""
    k = build()
    for n, a in enumerate(AROUND):                 # each eye once, so the still set's shadow is traced once for it
        aim(k, a)
        for i in RESTS: B.save(f'{OUT}/turn/{i:03}_{n}.webp', *frame(k, clock(i), W, SAMPLES), q=Q)

if __name__ == '__main__':
    a = sys.argv[1:]
    {'look': lambda: look(*a[1:]), 'from': lambda: film(a[1]), 'turn': turns}.get(a[0] if a else '', film)()
