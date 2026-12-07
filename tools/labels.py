#!/usr/bin/env python3
# Re-inks the three jar labels for the 3D jar (assets/jar.js). tools/jars.py lays each label flat from
# its photograph: true to the print, and as soft as the photograph. A label is flat inks with hard edges,
# so the softness is the camera's alone and can be taken back out without drawing anything new:
#   the inks are found as the colours of the label's flat areas;
#   every pixel is read as a mix of the two inks that explain it best, and the mix is made steep:
#     an edge stays where the photograph has it and becomes a pixel wide;
#   an ink's colour is its own colour near by in the photograph, smoothed, so a slow change across the
#     label is kept and the grain of the photograph is not.
# Nothing is redrawn: a letter keeps the shape the photograph gives it, corners a little rounder.
# Writes assets/jars/label/<id>.webp, W pixels across. Needs numpy, scipy and Pillow.
# usage: python3 tools/labels.py [--debug <dir>]   (--debug writes the inks found and a close crop, before and after)
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'assets/jars/turn', ROOT / 'assets/jars/label'
JARS = 'sunshine', 'soothing-berry', 'grounding-rest'
W = 3072                          # the label written, pixels across
UP = 2                            # worked at this many times the flat label's size
INKS = 16                         # inks looked for; those found alike are one
ALIKE = 0.05                      # two inks nearer than this (Oklab) are one
BODY = 3, 0.08                    # an ink has body: of its pixels, this part lies this many pixels inside it. A colour seen only where two inks meet has none
NEAR = 5                          # an ink is expected within this many pixels of its body
FAR = 0.02                        # what an ink costs where it is not expected: enough to keep a third ink out of an edge between two
STEEP = 0.14                      # half the width of the mix, 0 to 1, over which one ink gives way to the other
SPAN, FADE = 100, (62, 72)        # jars.py: the label runs ±SPAN degrees; past FADE on the right it has gone to its plain colour
debug = Path(sys.argv[sys.argv.index('--debug') + 1]) if '--debug' in sys.argv else None


def oklab(rgb):                   # sRGB 0..1 to Oklab (Björn Ottosson, 2020): where two colours are told apart
    c = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]], dtype=np.float32))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.7936177850, -2.4285922050, .7827717662], [-.0040720468, .4505937099, -.8086757660]], dtype=np.float32)


def inks(rgb):                    # the label's inks, and each pixel's own
    rng = np.random.default_rng(1)
    lab = oklab(rgb)
    px = lab.reshape(-1, 3)[rng.choice(lab.shape[0] * lab.shape[1], 150_000, replace=False)]
    c = [px[rng.integers(len(px))]]
    for _ in range(INKS - 1):     # k-means++: each next start is far from those there are
        d = np.min([((px - k) ** 2).sum(1) for k in c], 0)
        c.append(px[rng.choice(len(px), p=d / d.sum())])
    c = np.array(c)
    for _ in range(40):
        of = np.argmin(((px[:, None] - c[None]) ** 2).sum(2), 1)
        c = np.array([px[of == i].mean(0) if (of == i).any() else c[i] for i in range(len(c))])
    nearest = lambda c: np.argmin(((lab[:, :, None] - c[None, None]) ** 2).sum(3), 2)
    of = nearest(c)
    n = np.bincount(of.ravel(), minlength=len(c))
    keep = []
    for i in np.argsort(-n):      # the fullest first; one with no body, or like one kept, is not an ink
        body = ndi.minimum_filter(of == i, 2 * BODY[0] + 1).sum() / max(n[i], 1)
        if body > BODY[1] and all(np.linalg.norm(c[i] - c[j]) > ALIKE for j in keep): keep.append(i)
    return nearest(c[keep]), len(keep)


def ink(id):
    im = Image.open(SRC / f'{id}-label.webp').convert('RGB')
    rgb = np.asarray(im, dtype=np.float32) / 255
    calm = np.dstack([ndi.gaussian_filter(ndi.median_filter(rgb[..., k], 3), .7) for k in range(3)])   # without the grain
    of, n = inks(calm)

    big = im.resize((im.width * UP, im.height * UP), Image.LANCZOS)
    P = np.asarray(big, dtype=np.float32) / 255
    grow = lambda a, order: ndi.zoom(a, (UP, UP) + (1,) * (a.ndim - 2), order=order)[:big.height, :big.width]
    field, near = [], []
    for i in range(n):            # each ink's own colour across the label, and where it is expected
        mine = of == i
        core = ndi.minimum_filter(mine, 5)
        if not core.any(): core = mine
        w = ndi.gaussian_filter(core.astype(np.float32), 24)
        f = np.dstack([ndi.gaussian_filter(calm[..., k] * core, 24) for k in range(3)])
        f = (f + 1e-4 * calm[core].mean(0)) / (w[..., None] + 1e-4)
        field.append(grow(f, 1)); near.append(grow(ndi.maximum_filter(core, 2 * NEAR + 1), 0))

    # every pixel as a mix of the two inks that explain it best (a camera mixes colours along a straight line), the mix made steep
    best = np.full(P.shape[:2], np.inf, dtype=np.float32)
    art = np.zeros_like(P)
    for i in range(n):
        for j in range(i, n):
            a, b = field[i], field[j]
            ab = b - a
            t = np.clip(((P - a) * ab).sum(2) / np.maximum((ab * ab).sum(2), 1e-9), 0, 1) if j > i else np.zeros(P.shape[:2], dtype=np.float32)
            cost = ((P - a - t[..., None] * ab) ** 2).sum(2) + FAR * (~near[i]) + FAR * (~near[j])
            won = cost < best
            best[won] = cost[won]
            m = np.clip((t - .5 + STEEP) / (2 * STEEP), 0, 1)
            m = (m * m * (3 - 2 * m))[..., None]
            art[won] = (a * (1 - m) + b * m)[won]

    # the far side is on no photograph: past FADE on the right, and at the very ends, the label is its plain colour
    plain = art[:, -UP * 8:].reshape(-1, 3).mean(0)
    deg = (np.arange(art.shape[1]) / (art.shape[1] - 1) - .5) * 2 * SPAN
    z = np.clip((deg - FADE[0]) / (FADE[1] - FADE[0]), 0, 1) + np.clip((-deg - SPAN + 3) / 3, 0, 1)
    z = (z * z * (3 - 2 * z))[None, :, None]
    art = np.clip(art * (1 - z) + plain * z, 0, 1)

    OUT.mkdir(parents=True, exist_ok=True)
    done = Image.fromarray((art * 255 + .5).astype(np.uint8)).resize((W, round(W * big.height / big.width)), Image.LANCZOS)
    done.save(OUT / f'{id}.webp', quality=92, method=6)
    print(f'{id}.webp  {done.width}×{done.height}  {n} inks  {(OUT / f"{id}.webp").stat().st_size // 1024} KB')
    if debug:
        debug.mkdir(parents=True, exist_ok=True)
        sw = Image.new('RGB', (60 * n, 60))
        for i in range(n): sw.paste(tuple(int(v * 255 + .5) for v in calm[of == i].mean(0)), (60 * i, 0, 60 * i + 60, 60))
        sw.save(debug / f'{id}-inks.png')
        box = (int(.27 * im.width), int(.05 * im.height), int(.62 * im.width), int(.62 * im.height))
        a = im.crop(box).resize(((box[2] - box[0]) * 2, (box[3] - box[1]) * 2), Image.LANCZOS)
        b = done.crop(tuple(round(v * W / im.width) for v in box)).resize(a.size, Image.LANCZOS)
        both = Image.new('RGB', (a.width, a.height * 2)); both.paste(a, (0, 0)); both.paste(b, (0, a.height))
        both.save(debug / f'{id}-close.jpg', quality=92)


for id in JARS: ink(id)
