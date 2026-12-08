#!/usr/bin/env python3
# Re-inks the three jar labels for the 3D jar (assets/shot.js, tools/bake.py). tools/jars.py lays each label flat from
# its photograph: true to the print, and as soft as the photograph. A label is flat inks with hard edges,
# so the softness is the camera's alone and can be taken back out without drawing anything new:
#   the inks are found as the colours of the label's flat areas;
#   every pixel is read as a mix of the two inks that explain it best, and the mix is made steep:
#     an edge stays where the photograph has it and becomes a pixel wide;
#   an ink's colour is its own colour near by in the photograph, smoothed, so a slow change across the
#     label is kept and the grain of the photograph is not.
# Nothing is redrawn: a letter keeps the shape the photograph gives it, corners a little rounder.
#
# The photograph shows the label as far as ±SPAN degrees from its middle; the label goes the whole way round,
# and so does what this writes (whole, which tools/jars.py uses for the larger jars too): past the photograph
# the label is its plain colour, and on the back it carries the shop's Nutrition Facts panel (NUTRITION), drawn
# from the shop's own SVG, where and as large as the photographs of the larger jars show the printed one.
# Writes assets/jars/label/<id>.webp, ROUND pixels the whole way round. Needs numpy, scipy and Pillow.
# usage: python3 tools/labels.py [--debug <dir>]   (--debug writes the inks found and a close crop, before and after)
import sys, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'assets/jars/turn', ROOT / 'assets/jars/label'
JARS = 'sunshine', 'soothing-berry', 'grounding-rest'
W = 3072                          # the label worked at, pixels across SPAN either side
ROUND = 2764                      # the label written, pixels the whole way round: twice what a page draws its front at on a 2x screen, and a
                                  # texture every phone takes (some stop at 4096); at twice this, the hero jar differed by 1.0 to 1.6 % RMSE
UP = 2                            # worked at this many times the flat label's size
INKS = 16                         # inks looked for; those found alike are one
ALIKE = 0.05                      # two inks nearer than this (Oklab) are one
BODY = 3, 0.08                    # an ink has body: of its pixels, this part lies this many pixels inside it. A colour seen only where two inks meet has none
NEAR = 5                          # an ink is expected within this many pixels of its body
FAR = 0.02                        # what an ink costs where it is not expected: enough to keep a third ink out of an edge between two
STEEP = 0.14                      # half the width of the mix, 0 to 1, over which one ink gives way to the other
SPAN, FADE = 100, (62, 72)        # jars.py: the photograph's label runs ±SPAN degrees; past FADE on the right it has gone to its plain colour

# The panel, as the shop's photographs of the 260 g and 500 g Sunshine and Grounding Rest jars show it (assets/jars/src): its box runs from
# TOP of the label's height under the label's top edge to BOTTOM over its foot (the four agree within a percent), and its right edge stands
# GAP degrees short of the leftmost print (4.6 to 5.3 in the four). It is as wide as the SVG's box is for that height: no photograph shows
# its far edge. The leftmost print (LEAD, degrees from the label's middle, read off each label) is the name on a larger label; a 130 g label
# has the mark there, and no photograph shows one from behind, so its panel stands by the same rule
NUTRITION = 'https://assets.zyrosite.com/AE0aqKqr8MfK0R1n/nutrition_7g-90ZGE991PcBdg5rp.svg'   # on https://highforest.ca/shop-wellness-honey
TOP, BOTTOM, GAP = .045, .0335, 4.9
HIGH = {'130': .701, '260': 1.339, '500': 1.327}       # the label's height, in radii of the jar (tools/bake.py, LABEL)
LEAD = {
    '130': {'sunshine': -92.1, 'soothing-berry': -90.9, 'grounding-rest': -93.7},
    '260': {'sunshine': -61.1, 'soothing-berry': -53.0, 'grounding-rest': -57.65},
    '500': {'sunshine': -59.1, 'soothing-berry': -50.4, 'grounding-rest': -51.8},
}
# A larger label (tools/jars.py) is the photograph's own print, duller than the 130 g label's inks: its colours are aligned to the 130 g
# label of its blend (align) by three it shares with it, read where each label's name's first line is: from and to (degrees from the art's
# middle) and the rows it takes (of the label's height), read off each art. A colour far from all three by STAY (Oklab) moves half as far
NAME = {
    '130': {'sunshine': (-38, -12, .13, .32), 'soothing-berry': (-37, -12, .08, .27), 'grounding-rest': (-40, -15, .14, .33)},
    '260': {'sunshine': (-59, -35, .11, .22), 'soothing-berry': (-51, -27, .11, .23), 'grounding-rest': (-55, -31, .13, .23)},
    '500': {'sunshine': (-57, -33, .10, .22), 'soothing-berry': (-48, -24, .10, .22), 'grounding-rest': (-50, -26, .10, .24)},
}
STAY = .15
debug = Path(sys.argv[sys.argv.index('--debug') + 1]) if '--debug' in sys.argv else None


def nutrition():
    """The shop's Nutrition Facts panel, as its SVG has it: its elements, and its printed box (the border's outer edge)."""
    path = ROOT / 'assets/jars/src' / NUTRITION.rsplit('/', 1)[1]
    if not path.exists(): path.write_bytes(urllib.request.urlopen(urllib.request.Request(NUTRITION, headers={'User-Agent': 'Mozilla/5.0'})).read())
    svg = [e for e in ET.parse(path).getroot().iter()]
    for e in svg: e.tag = e.tag.rsplit('}', 1)[-1]
    box = next(e for e in svg if e.tag == 'rect' and e.get('stroke'))
    t = float(box.get('stroke-width')) / 2
    x, y = float(box.get('x')), float(box.get('y'))
    return svg, box, (x - t, y - t, x + float(box.get('width')) + t, y + float(box.get('height')) + t)


def panel(w, h):
    """The panel, its box w by h pixels (RGB, 0 to 1): the SVG's rules, words and figures as they are, drawn square and large, then brought to the label's pixels."""
    svg, box, (x0, y0, x1, y1) = nutrition()
    s = 4 * max(w / (x1 - x0), h / (y1 - y0))
    im = Image.new('L', (round((x1 - x0) * s), round((y1 - y0) * s)), 255)
    pen = ImageDraw.Draw(im)
    at = lambda e, dx=0, dy=0: ((float(e.get('x')) + dx - x0) * s, (float(e.get('y')) + dy - y0) * s)
    for e in svg:
        if e.tag == 'rect' and e is not box and e.get('fill') == '#000000':
            pen.rectangle([at(e), at(e, float(e.get('width')), float(e.get('height')))], fill=0)
        elif e.tag == 'text':
            face = ImageFont.truetype('Helvetica.ttc', round(float(e.get('font-size')) * s), index=int(e.get('font-weight') == 'bold'))
            pen.text(at(e), e.text.strip(), font=face, fill=0, anchor='ls')
    pen.rectangle([0, 0, im.width - 1, im.height - 1], outline=0, width=round(float(box.get('stroke-width')) * s))
    return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32)[..., None].repeat(3, -1) / 255


def whole(art, kind, id):
    """Label `id` of the jar of `kind` grams the whole way round, from its art over ±SPAN degrees (RGB, 0 to 1): the art in the middle,
    past it the label's plain colour as at the art's own end, and the panel on the back; ROUND pixels across."""
    h, w, _ = art.shape
    n = round(w * 180 / SPAN)
    out = np.repeat(art[:, -1:], n, 1)
    out[:, (n - w) // 2:(n - w) // 2 + w] = art
    x0, y0, x1, y1 = nutrition()[2]
    right = LEAD[kind][id] - GAP
    left = right - np.degrees((1 - TOP - BOTTOM) * HIGH[kind] * (x1 - x0) / (y1 - y0))
    at = lambda a: round((a + 180) / 360 * n)
    top, foot = round(TOP * h), round((1 - BOTTOM) * h)
    out[top:foot, at(left):at(right)] = panel(at(right) - at(left), foot - top)
    small = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)).resize((ROUND, round(ROUND * h / n)), Image.LANCZOS)
    return np.asarray(small, np.float32) / 255


def oklab(rgb):                   # sRGB 0..1 to Oklab (Björn Ottosson, 2020): where two colours are told apart
    c = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    l = np.cbrt(c @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]], dtype=np.float32))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.7936177850, -2.4285922050, .7827717662], [-.0040720468, .4505937099, -.8086757660]], dtype=np.float32)


def srgb(lab):                    # Oklab back to sRGB 0..1
    l = (lab @ np.linalg.inv(np.array([[.2104542553, 1.9779984951, .0259040371], [.7936177850, -2.4285922050, .7827717662], [-.0040720468, .4505937099, -.8086757660]]))) ** 3
    c = np.clip(l @ np.linalg.inv(np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]])), 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def anchors(art, span, kind, id):
    """Four colours of a label (Oklab), over `span` degrees either side of its middle: its ground (its top margin across the front, where
    the seal takes its colour), the name's ink (the third of the name's box farthest from that ground), its white (the lightest hundredth
    of its front) and black."""
    h, w, _ = art.shape
    box = lambda d0, d1, r0, r1: oklab(art[round(r0 * h):round(r1 * h), round((d0 / span + 1) / 2 * w):round((d1 / span + 1) / 2 * w)].reshape(-1, 3))
    d0, d1, r0, r1 = NAME[kind][id]
    ground, name, front = np.median(box(-60, 60, .02, .08), 0), box(d0, d1, r0, r1), box(-60, 60, .02, .98)
    far = ((name - ground) ** 2).sum(-1)
    return np.array([ground, np.median(name[far >= np.percentile(far, 70)], 0), front[front[:, 0] >= np.percentile(front[:, 0], 99)].mean(0), [0, 0, 0]])


def align(art, kind, id):
    """A larger label's art (RGB 0 to 1, ±SPAN degrees) in the 130 g label's colours: its ground, its name's ink and its white moved to
    theirs, black kept, and every other colour with them, the more the nearer it is to them (Shepard's weights, in Oklab)."""
    ref = np.asarray(Image.open(OUT / f'{id}.webp').convert('RGB'), np.float32) / 255
    to, of = anchors(ref, 180, '130', id), anchors(art, SPAN, kind, id)
    lab = oklab(art.reshape(-1, 3))
    w = 1 / (((lab[:, None] - of[None]) ** 2).sum(-1) + 1e-4)
    return srgb(lab + w @ (to - of) / (w.sum(1, keepdims=True) + STAY ** -2)).reshape(art.shape).astype(np.float32)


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


def reink(rgb):
    """A label as photographed (RGB, 0 to 1) in its own inks, UP times as large: (the art, how many inks, the label they were read from with
    its grain let go, which ink each of its pixels is)."""
    calm = np.dstack([ndi.gaussian_filter(ndi.median_filter(rgb[..., k], 3), .7) for k in range(3)])   # without the grain
    of, n = inks(calm)

    big = Image.fromarray((rgb * 255 + .5).astype(np.uint8))
    big = big.resize((big.width * UP, big.height * UP), Image.LANCZOS)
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
    return art, n, calm, of


def clean(rgb):
    """A photographed label in its own inks at its own size: the grain of the photograph and the screen it was printed with, which shimmer
    when the jar moves by less than a pixel, let go; its edges as sharp as before."""
    art = reink(rgb)[0]
    return np.asarray(Image.fromarray((art * 255 + .5).astype(np.uint8)).resize((rgb.shape[1], rgb.shape[0]), Image.LANCZOS), np.float32) / 255


def ink(id):
    im = Image.open(SRC / f'{id}-label.webp').convert('RGB')
    art, n, calm, of = reink(np.asarray(im, dtype=np.float32) / 255)

    # the far side is on no photograph: past FADE on the right, and at the very ends, the label is its plain colour
    plain = art[:, -UP * 8:].reshape(-1, 3).mean(0)
    deg = (np.arange(art.shape[1]) / (art.shape[1] - 1) - .5) * 2 * SPAN
    z = np.clip((deg - FADE[0]) / (FADE[1] - FADE[0]), 0, 1) + np.clip((-deg - SPAN + 3) / 3, 0, 1)
    z = (z * z * (3 - 2 * z))[None, :, None]
    art = np.clip(art * (1 - z) + plain * z, 0, 1)

    OUT.mkdir(parents=True, exist_ok=True)
    done = Image.fromarray((art * 255 + .5).astype(np.uint8)).resize((W, round(W * art.shape[0] / art.shape[1])), Image.LANCZOS)
    full = whole(np.asarray(done, np.float32) / 255, '130', id)
    Image.fromarray((full * 255 + .5).astype(np.uint8)).save(OUT / f'{id}.webp', quality=90, method=6)     # as tools/jars.py writes the larger labels
    print(f'{id}.webp  {full.shape[1]}×{full.shape[0]}  {n} inks  {(OUT / f"{id}.webp").stat().st_size // 1024} KB')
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


if __name__ == '__main__':
    for id in JARS: ink(id)
