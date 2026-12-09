#!/usr/bin/env python3
# Prepares the three 130 g jar photographs from highforest.ca for the home page's second prototype (prototypes/v2.html, in the
# repository's history), where a jar
# turns on its axis. A jar is a body of revolution: lid, glass and honey look the same from every
# side, so only the label has to move. For each photograph this writes
#   assets/jars/turn/<id>.webp        the jar cut out of its white ground, as photographed
#   assets/jars/turn/<id>-label.webp  the label taken off the glass and laid flat, with the studio
#                                     shading divided out
# and, for all three, assets/jars/turn/jars.js: where the label sits on each cut-out and how the
# light falls across it, so the page can wrap the flat label back on at any angle.
#
# Two things on a strip are not the photograph's own pixels. The High Forest mark runs into the jar's
# left edge, where the photograph squeezes it into a few pixels; it is set again from the site's
# header logo, matched to the part the photograph shows well. And the far side of a label is on no
# photograph: past what can be seen, the strip is the label's own plain colour.
#
# Also writes assets/mark.webp, the picture half of that logo as an alpha mask, for the page's masthead.
#
# The 260 g and 500 g jars are other glasses with other labels (the name left, a badge right), and the shop
# shows each in a photograph several times as large. Given a size, this lays those three labels flat and
# writes them straight to assets/jars/label/<grams>/<id>.webp, for tools/bake.py and assets/shot.js, the whole
# way round with the panel on the back (tools/labels.py, whole): at that size the photograph is the label art
# as it is, its mark too, but for the photograph's grain and the screen the label was printed with, taken out
# as from the 130 g labels (tools/labels.py, clean), and its dull colour, aligned to the 130 g label's of the
# same blend (tools/labels.py, align, so labels.py runs first). Their labels are printed with a slow change of
# colour across, which a light fitted to one label would take for its own and divide out: the light is what the
# three photographs of a size agree on, column by column.
#
# Needs numpy, scipy and Pillow, and cwebp. Sources are fetched once into assets/jars/src/.
# usage: python3 tools/jars.py [260|500] [--debug <dir>]   (--debug writes every fit as an overlay to check by eye)
import json, subprocess, sys, tempfile, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.optimize import least_squares
from scipy.signal import correlate
from labels import align, clean, whole

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'assets/jars/src', ROOT / 'assets/jars/turn'
CDN = 'https://assets.zyrosite.com/AE0aqKqr8MfK0R1n/'
JARS = {
    'sunshine': 'sunshine-130g-2-1VhjAhAd1IvY44f3.jpg',
    'soothing-berry': 'soothing-berry-130g-CjKVjL8jCBXntb0l.jpg',
    'grounding-rest': 'grounding-rest-130g-cXqdyNWocye6OR9l.jpg',
}
STORE = 'https://cdn.zyrosite.com/cdn-ecommerce/store_01JH3QHPANPABXHDVPQ9V3THT9/assets/'
BIG = {                           # the larger jars: the picture the shop shows for each size of each blend
    '260': {'sunshine': '60d9a778-49cd-4ed6-b919-62e98a63bb68.jpg', 'soothing-berry': 'bd4f17a1-f320-4a25-b433-6ea12445383c.jpg', 'grounding-rest': 'ca097aed-ab8b-449e-bf6c-fb055d14984c.jpg'},
    '500': {'sunshine': '9bc4b02d-78b6-454c-bfb1-858faf59a86a.jpg', 'soothing-berry': 'f1378c75-003c-4806-bfc4-02746cb7fcaa.jpg', 'grounding-rest': 'e59e33fb-0e33-4549-9946-71d623e19a3a.jpg'},
}
LOGO = 'header2023-09-25_final_highforest-logo_01-copy-AE0aWKg3eeIKO4GQ.png'
KIND = next((a for a in sys.argv[1:] if a in BIG), None)
ART_W = 3072 if KIND else 2048    # label strip, pixels across
SPAN = np.radians(100)            # the strip runs from -SPAN to +SPAN round the jar; the photograph shows ±90°
FADE = np.radians([68, 80])       # where the photographed label gives way to its plain colour
LUT = 64                          # samples of the shading across the label
BASE = 0.165                      # glass under the label, as a part of the label's height
debug = Path(sys.argv[sys.argv.index('--debug') + 1]) if '--debug' in sys.argv else None


def fetch(name, cdn=CDN):
    SRC.mkdir(parents=True, exist_ok=True)
    to = SRC / name
    if not to.exists():
        req = urllib.request.Request(cdn + name, headers={'User-Agent': 'Mozilla/5.0'})
        to.write_bytes(urllib.request.urlopen(req).read())
    return to


def photo(name, cdn=CDN): return np.asarray(Image.open(fetch(name, cdn)).convert('RGB'), dtype=np.float32) / 255


def lum(P): return P @ np.array([.2126, .7152, .0722], dtype=np.float32)


def hue_sat(P):
    mx, mn = P.max(-1), P.min(-1)
    d = np.maximum(mx - mn, 1e-6)
    r, g, b = P[..., 0], P[..., 1], P[..., 2]
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, (mx - mn) / np.maximum(mx, 1e-6)


def largest(mask):
    lab, n = ndi.label(mask)
    return lab == np.argmax(ndi.sum(mask, lab, np.arange(1, n + 1))) + 1


def silhouette(P):
    """Half-width of the jar on every row, about one axis. A jar is symmetric, so where white print or
    a highlight bites into one edge the other edge still tells the width."""
    H, W, _ = P.shape
    L, chroma = lum(P), P.max(2) - P.min(2)
    solid = ndi.binary_fill_holes(largest((chroma > 0.10) | (L < 0.45)))     # jar for certain: coloured or dark
    ys = np.nonzero(solid.any(1))[0]
    y0, y1 = ys.min(), ys.max()
    # the cast shadow lies beside and under the base, grey and warm from the honey; above it anything that
    # is not white is jar, beside it only what is dark as glass or coloured as a label
    anything = (L < 0.93) | (chroma > 0.05)
    lab, _ = ndi.label(anything)
    anything = lab == np.bincount(lab[solid]).argmax()                       # the part of it that holds the jar
    shadow_from = y0 + int((y1 - y0) * 0.80)
    m = np.where((np.arange(H) < shadow_from)[:, None], anything, solid & ((L < 0.30) | (chroma > 0.30)))
    m[:y0] = m[y1 + 1:] = False
    rows = np.arange(y0, y1 + 1)
    xl = np.array([np.nonzero(m[y])[0].min() if m[y].any() else W for y in rows], dtype=float)
    xr = np.array([np.nonzero(m[y])[0].max() if m[y].any() else 0 for y in rows], dtype=float)
    wide = (xr - xl) > 0.97 * (xr - xl).max()
    cx = float(np.median((xl + xr)[wide] / 2))
    r = np.maximum(np.maximum(cx - xl, xr - cx), 0)
    r = ndi.gaussian_filter1d(ndi.median_filter(r, size=9, mode='nearest'), 1.2, mode='nearest')
    return y0, cx, r


def edge(g, e, th):
    """Row of the label's top ('t') or bottom ('b') edge at angle th round the jar."""
    return g['y' + e] + g['a' + e] * np.sin(th) - g['k' + e] * (1 - np.cos(th))


def label_edges(P, y0, cx, r, lid=.4, hues=False):
    """The label is a band round a cylinder seen from a little above: its top and bottom edges are arcs,
    y(θ) = y_c + a sin θ − k (1 − cos θ), with sin θ = (x − cx) / R; a is the slant of a label put on
    slightly askew. Fits both arcs to the photograph. The label is looked for under the lid and the neck,
    which reach `lid` of the way down the jar; it is what has the label's one hue or, where a label's colour
    changes across it (`hues`), whatever has colour and is not honey's amber or the lid's gold."""
    rows = np.arange(y0, y0 + len(r))
    body = rows[int(len(r) * lid)]                           # below the lid
    h, s = hue_sat(P)
    val = P.max(-1)
    mid = (slice(body, rows[-1] + 1), slice(int(cx - r.max() * .6), int(cx + r.max() * .6)))
    vivid = (s[mid] > 0.55) & (val[mid] > 0.3)
    hist = np.bincount((h[mid][vivid] / 10).astype(int) % 36, minlength=36).astype(float)
    hist[1:6] = 0                                           # amber honey is not the label
    base_hue = float(np.argmax(hist) * 10 + 5)
    near = (np.abs((h - base_hue + 180) % 360 - 180) < 28) & (s > 0.35)
    near[:body] = False
    ground = near & (val > 0.6 * np.median(val[mid][near[mid]]))    # dark honey may share the hue, not the light
    if hues: ground = (s > 0.18) & (val > 0.25) & (h > 70) & (h < 345) & (np.arange(P.shape[0])[:, None] >= body)
    ground = largest(ndi.binary_opening(ground, iterations=2))
    cols = np.arange(int(cx - r.max() * .93), int(cx + r.max() * .93))
    top = np.array([np.nonzero(ground[:, x])[0].min() if ground[:, x].any() else -1 for x in cols], dtype=float)
    bot = np.array([np.nonzero(ground[:, x])[0].max() if ground[:, x].any() else -1 for x in cols], dtype=float)
    R = float(np.median(r[int(np.median(top[top > 0])) - y0:int(np.median(bot[bot > 0])) - y0]))
    sn = (cols - cx) / R
    c1 = 1 - np.sqrt(np.clip(1 - sn ** 2, 0, 1))

    def arc(y):
        ok = y > 0                                          # print that reaches the edge pulls a column off the arc:
        A = np.stack([np.ones(ok.sum()), sn[ok], -c1[ok]], 1)   # a soft loss lets the arc ignore it
        fit = least_squares(lambda p: A @ p - y[ok], [np.median(y[ok]), 0, 0], loss='cauchy', f_scale=1.0).x
        return *map(float, fit), float(np.percentile(np.abs(A @ fit - y[ok]), 75))
    (yt, at, kt, et), (yb, ab, kb, eb) = arc(top), arc(bot)
    return dict(R=R, yt=yt, at=at, kt=kt, yb=yb, ab=ab, kb=kb, hue=base_hue, err=(et, eb)), ground


def cut(P, y0, cx, r, g):
    """The jar as RGBA: opaque inside the silhouette, a soft edge one pixel in, so no white ground
    comes along; an edge pixel takes the colour of the jar just inside it. Under the jar the photograph
    blurs glass into shadow, so the base is drawn instead: the label's lower edge carried down by BASE
    of the label's height, which is where the glass ends on the jar whose shadow is lightest."""
    H, W, _ = P.shape
    x = np.arange(W)
    th = np.arcsin(np.clip((x - cx) / g['R'], -1, 1))
    floor = edge(g, 'b', th) + BASE * (edge(g, 'b', th) - edge(g, 't', th))
    inside = np.zeros((H, W), bool)
    for i, ri in enumerate(r): inside[y0 + i] = np.abs(x - cx) <= ri
    d = ndi.distance_transform_edt(inside)
    a = np.clip((d - 1.0) / 1.5, 0, 1)
    a = np.minimum(a, np.clip((floor[None, :] - np.arange(H)[:, None]) / 5.0, 0, 1))
    _, (iy, ix) = ndi.distance_transform_edt(d < 3.0, return_indices=True)
    C = np.where((a < 1)[..., None], P[iy, ix], P)
    return np.dstack([C, a]).astype(np.float32), int(np.ceil(floor.max()))


def unwrap(P, cx, g, ground, light=None):
    """The label laid flat, angle across and height down, and the shading the studio light put on it
    (`light`, if it is known from elsewhere: 1 where the label is darkest).
    Returns the strip faded to plain colour where the photograph gives out, the strip before that fade,
    the label's plain colour and its white, and the shading from the left edge of the jar to the right."""
    Hl = g['yb'] - g['yt']
    art_h = int(round(Hl))
    th = (np.arange(ART_W) + .5) / ART_W * 2 * SPAN - SPAN
    TH, V = np.meshgrid(th, (np.arange(art_h) + .5) / art_h)
    seen = np.abs(TH) < np.pi / 2
    THc = np.clip(TH, -np.pi / 2, np.pi / 2)
    X = cx + g['R'] * np.sin(THc)
    Y = edge(g, 't', THc) * (1 - V) + edge(g, 'b', THc) * V
    A = np.stack([ndi.map_coordinates(P[..., c], [Y, X], order=1, mode='nearest') for c in range(3)], -1)
    # the label's plain ground: pixels of its own colour, away from print and from the label's edges
    B = (ndi.map_coordinates(ground.astype(np.float32), [Y, X], order=1) > 0.9) & (V > 0.04) & (V < 0.96) & seen
    c0 = np.median(A[B & (np.abs(TH) < np.radians(40))], 0)
    tint = lambda C: C / np.maximum(C.sum(-1, keepdims=True), 1e-4)
    off = np.abs(tint(A) - tint(c0)).sum(-1)
    B = ndi.binary_erosion(B & (off < max(0.07, 1.5 * np.median(off[B]))), iterations=3)
    La = lum(A)
    # light across the label: the brightness of that ground column by column, as one smooth curve
    col = np.array([np.median(La[:, i][B[:, i]]) if B[:, i].sum() > art_h * .15 else np.nan for i in range(ART_W)])
    ok = ~np.isnan(col) & (np.abs(th) < np.radians(82))
    unit = lambda t: np.polynomial.chebyshev.chebvander(t / (np.pi / 2), 5)
    fit = least_squares(lambda p: unit(th[ok]) @ p - col[ok], np.r_[np.median(col[ok]), np.zeros(5)], loss='soft_l1', f_scale=0.01).x
    prof = unit(np.clip(th, th[ok].min(), th[ok].max())) @ fit      # past the last ground seen, hold the value
    shade = prof / prof.min() if light is None else light   # 1 where the label is darkest, so taking the light off never clips a colour
    raw = A / shade[None, :, None]
    base = np.median(raw[B & (np.abs(TH) < np.radians(60))], 0)
    # a larger label has its table of contents at its left end, a blur in the photograph, and each jar was turned a little differently
    # before the lens: the label gives way just short of the table, the nearest column that is mostly paper or its grey
    sat = (raw.max(-1) - raw.min(-1)) / np.maximum(raw.max(-1), 1e-4)
    table = th[(((sat < .25) & (raw.max(-1) > .3)).mean(0) > .5) & (th < -np.radians(35))] if KIND else th[:0]
    left = -table.max() - np.radians([3, 1]) if table.size else FADE
    t = np.where(TH < 0, np.clip((-TH - left[0]) / (left[1] - left[0]), 0, 1), np.clip((TH - FADE[0]) / (FADE[1] - FADE[0]), 0, 1))
    t = (t * t * (3 - 2 * t))[..., None]
    plain = base
    # the print's ground is not one colour from top to bottom, nor the same beside the name as in the label's middle. What stands in the
    # table's place starts as the ground is there, row by row, and comes to the plain colour by the strip's end
    near = B & (TH > -left[0]) & (TH < -left[0] + np.radians(8)) if table.size else B[:0]
    n = near.sum(1)
    if (n > 8).sum() > 1:
        ok = n > 8
        rows = (raw * near[..., None]).sum(1)[ok] / n[ok, None]
        rows = np.stack([np.interp(np.arange(art_h), np.nonzero(ok)[0], rows[:, c]) for c in range(3)], -1)
        rows = ndi.gaussian_filter1d(rows, art_h * .04, 0, mode='nearest')[:, None]
        u = np.clip((-TH - left[1]) / (SPAN - left[1]), 0, 1)[..., None]
        plain = np.where(TH[..., None] < 0, rows + (base - rows) * u * u * (3 - 2 * u), base)
    flat = raw * (1 - t) + plain * t
    white = np.median(raw[(raw.min(-1) > 0.8 * raw.min(-1).max()) & (np.abs(TH) < np.radians(40))], 0)
    lut = np.interp(np.linspace(-np.pi / 2, np.pi / 2, LUT), th, shade)
    return flat, raw, base, white, lut, (col / prof.min(), shade), prof, np.degrees(left)


def logo_mark():
    """The High Forest mark as the site's header shows it, ink = 1, cropped to its ink."""
    M = 1 - lum(photo(LOGO))
    ys, xs = np.nonzero(M > 0.5)
    return M[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def restore_mark(flat, raw, base, white, g, mark):
    """Finds the mark on the strip by its right part, which the photograph shows well, then sets it
    whole in the label's own white."""
    art_h = flat.shape[0]
    px_rad = ART_W / (2 * SPAN)                              # strip pixels per radian across; down, one per photo pixel
    wide = px_rad / g['R']
    d = white - base
    W = np.clip(((raw - base) @ d) / (d @ d), 0, 1)          # how white the label is: 0 its ground, 1 its white
    x_seen = int((np.radians(-77) + SPAN) * px_rad)          # left of this the photograph is too squeezed to trust
    win = W[:, x_seen:int((np.radians(-38) + SPAN) * px_rad)]
    one = np.ones
    best = (-1,)
    for sc in np.linspace(0.14, 0.24, 81):                   # scale of the mark against the 3030-pixel original
        size = (int(round(mark.shape[1] * sc * wide)), int(round(mark.shape[0] * sc)))
        Tm = np.asarray(Image.fromarray((mark * 255).astype(np.uint8)).resize(size, Image.LANCZOS), dtype=np.float32) / 255
        cutx = size[0] * 40 // 100
        part = Tm[:, cutx:]
        if part.shape[0] >= art_h or part.shape[1] >= win.shape[1]: continue
        t0 = part - part.mean()
        num = correlate(win, t0, mode='valid', method='fft')
        mean = correlate(win, one(t0.shape), mode='valid', method='fft') / t0.size
        var = correlate(win ** 2, one(t0.shape), mode='valid', method='fft') - t0.size * mean ** 2
        ncc = num / np.sqrt(np.maximum(var, 1e-6) * (t0 ** 2).sum())
        iy, ix = np.unravel_index(np.argmax(ncc), ncc.shape)
        if ncc[iy, ix] > best[0]: best = (float(ncc[iy, ix]), sc, iy, x_seen + ix - cutx, Tm)
    score, sc, ty, tx, Tm = best
    Tm = ndi.gaussian_filter(Tm, 0.8)                        # as soft as the print around it
    m = np.zeros(flat.shape[:2], np.float32)
    box = np.zeros(flat.shape[:2], bool)
    ys, xs = slice(max(ty, 0), min(ty + Tm.shape[0], art_h)), slice(max(tx, 0), min(tx + Tm.shape[1], ART_W))
    m[ys, xs] = Tm[ys.start - ty:ys.stop - ty, xs.start - tx:xs.stop - tx]
    box[ys, xs] = True
    z = np.clip(1 - ndi.distance_transform_edt(~box) / 24, 0, 1)             # the patch feathers into the photograph
    z = (z * z * (3 - 2 * z))[..., None]
    out = flat * (1 - z) + (base + m[..., None] * d) * z
    return out, dict(score=round(score, 3), scale=round(float(sc), 4), left=round(float(np.degrees(tx / px_rad - SPAN)), 1))


def webp(px, to, q, alpha_q=None):
    with tempfile.NamedTemporaryFile(suffix='.png') as f:
        Image.fromarray((np.clip(px, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA' if px.shape[2] == 4 else 'RGB').save(f.name)
        args = ['cwebp', '-quiet', '-q', str(q), '-m', '6', '-sharp_yuv']
        if alpha_q: args += ['-alpha_q', str(alpha_q), '-exact']
        subprocess.run(args + [f.name, '-o', str(to)], check=True)


OUT.mkdir(parents=True, exist_ok=True)
if debug: debug.mkdir(parents=True, exist_ok=True)

if KIND:                          # a larger jar: its three labels laid flat, and no more
    to = ROOT / 'assets/jars/label' / KIND
    to.mkdir(parents=True, exist_ok=True)
    seen = {}
    for jid, name in BIG[KIND].items():
        P = photo(name, STORE)
        y0, cx, r = silhouette(P)
        g, ground = label_edges(P, y0, cx, r, 0.3, True)
        seen[jid] = P, cx, g, ground, unwrap(P, cx, g, ground)[-2]
    light = np.median([prof / np.median(prof) for *_, prof in seen.values()], 0)       # the studio's light across a label: what the three agree on
    for jid, (P, cx, g, ground, _) in seen.items():
        art, *_, left = unwrap(P, cx, g, ground, light / light.min())   # the mark stands well inside what the photograph shows: nothing is set again
        webp(whole(align(clean(art), KIND, jid), KIND, jid), to / f'{jid}.webp', 90)    # in its own inks, and the 130 g label's colours
        print(KIND, jid, f'{art.shape[1]}x{art.shape[0]}', '· R', round(g['R'], 1), '· edge fit, px', [round(float(e), 2) for e in g['err']], '· rise, radii', round(g['kt'] / g['R'], 3), round(g['kb'] / g['R'], 3), '· gives way on the left at', left.round(1))
        if debug:
            V = P * .6 + .4 * ground[..., None] * np.array([1, 0, 1], np.float32)
            th = np.linspace(-np.pi / 2, np.pi / 2, 1600)
            for e in 'tb':
                for d in (-1, 0, 1): V[np.round(edge(g, e, th)).astype(int) + d, np.round(cx + g['R'] * np.sin(th)).astype(int)] = [1, 1, 0]
            x0, x1 = int(cx - 1.2 * g['R']), int(cx + 1.2 * g['R'])
            Image.fromarray((np.clip(V[:, x0:x1], 0, 1) * 255).astype(np.uint8)).resize(((x1 - x0) // 3, P.shape[0] // 3)).save(debug / f'{KIND}-{jid}-fit.jpg', quality=80)
            Image.fromarray((np.clip(art, 0, 1) * 255).astype(np.uint8)).save(debug / f'{KIND}-{jid}-label.jpg', quality=85)
    raise SystemExit

mark = logo_mark()

# the masthead's mark: the picture above the rule, white, ink as alpha
rule = np.nonzero((mark > 0.5).mean(1) > 0.9)[0].min()
pic = np.asarray(Image.fromarray((mark[:rule] * 255).astype(np.uint8)).resize((640, round(640 * rule / mark.shape[1])), Image.LANCZOS), dtype=np.float32) / 255
webp(np.dstack([np.ones(pic.shape + (3,), np.float32), pic]), ROOT / 'assets/mark.webp', 90, 90)

data = {}
for jid, name in JARS.items():
    P = photo(name)
    y0, cx, r = silhouette(P)
    g, ground = label_edges(P, y0, cx, r)
    rgba, y1 = cut(P, y0, cx, r, g)
    flat, raw, base, white, lut, curves, *_ = unwrap(P, cx, g, ground)
    art, found = restore_mark(flat, raw, base, white, g, mark)
    x0, x1 = int(np.floor(cx - r.max())) - 2, int(np.ceil(cx + r.max())) + 3      # crop to the jar, two pixels of air round it
    ya, yz = y0 - 2, min(y0 + len(r), y1) + 2
    crop = rgba[ya:yz, x0:x1]
    h, w = crop.shape[:2]
    webp(crop, OUT / f'{jid}.webp', 86, 95)
    webp(art, OUT / f'{jid}-label.webp', 88)
    n = lambda v: round(float(v), 2)
    data[jid] = dict(
        w=w, h=h, cx=n(cx - x0), R=n(g['R']), span=n(np.degrees(SPAN)),
        yt=n(g['yt'] - ya), at=n(g['at']), kt=n(g['kt']), yb=n(g['yb'] - ya), ab=n(g['ab']), kb=n(g['kb']),
        shade=[round(float(s), 3) for s in lut],
    )
    print(jid, f'{w}x{h}', 'label hue', g['hue'], '· edge fit, px', [n(e) for e in g['err']], '· mark', found)
    if debug:
        V = P.copy()
        th = np.linspace(-np.pi / 2, np.pi / 2, 1200)
        for e in 'tb':
            V[np.round(edge(g, e, th)).astype(int), np.round(cx + g['R'] * np.sin(th)).astype(int)] = [1, 0, 1]
        for i, ri in enumerate(r):
            for x in (int(round(cx - ri)), int(round(cx + ri))):
                if 0 <= x < P.shape[1]: V[y0 + i, x] = [0, 1, 0]
        save = lambda px, tag: Image.fromarray((np.clip(px, 0, 1) * 255).astype(np.uint8)).save(debug / f'{jid}-{tag}.png')
        save(V, 'fit')
        save(art, 'label')
        plot = np.ones((300, ART_W, 3), np.float32)
        for curve, ink in zip(curves, ([.6, .6, .6], [1, 0, 0])):
            for x in np.nonzero(~np.isnan(curve))[0]: plot[int(np.clip(299 - (curve[x] - .8) * 500, 0, 299)), x] = ink
        save(plot, 'shade')
        for bg, tag in (((0.06, 0.1, 0.085), 'on-dark'), ((0.96, 0.97, 0.965), 'on-light')):
            save(crop[..., :3] * crop[..., 3:] + np.array(bg) * (1 - crop[..., 3:]), tag)

(OUT / 'jars.js').write_text(
    '// Written by tools/jars.py. Per jar, in pixels of its cut-out: size (w, h), axis (cx) and label radius (R);\n'
    '// the label\'s top and bottom edges at the axis (yt, yb), their slant (at, ab) and how far each rises toward\n'
    '// the sides (kt, kb); the half-turn the label strip covers either side of the front (span, degrees); and\n'
    '// the light across the label from the jar\'s left edge to its right (shade, 1 = darkest).\n'
    'export default ' + json.dumps(data, indent=1).replace('\n  ', ' ').replace('\n }', ' }') + '\n')
