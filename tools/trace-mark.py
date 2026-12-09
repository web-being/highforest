#!/usr/bin/env python3
"""trace-mark – the shop's mountain and spruces traced from its logo sheet into vector paths, for logo.html to draw at any size.

The sheet (assets/jars/src/header…highforest-logo…png, 3030 px wide, black on white, kept on this machine only) holds the
mark, a rule, the name and a motto; the mark is its first band of ink from the top, down to the rule's foot (as in tools/mark.py).
Its grey is contoured at half ink with marching squares, to a tenth of a pixel; the loops are cut at the rule's top, split at
their corners and fitted with cubic Béziers (Schneider, Graphics Gems 1990) within a tolerance. The rule becomes a rectangle, so a
page can set it under the drawing, across the sheet's width, or leave it out. Written to assets/logo/trace.js:
  full     the drawing within ¼ px at the sheet's own scale (2435 px wide), and at 1024, 512 and 256 px wide;
  reduced  the drawing as it should stand at 192, 128, 96, 64 and 48 px wide: its long strokes under a pixel (the outline,
           the ridges) thickened along their middle to a pixel, holes and specks under a pixel square dropped, narrow white
           gaps kept (they keep one spruce from the next); then traced within ¼ px;
  ridge    the mountain's top edge from foot to foot, the shaded faces of its peaks (snow lines closed, outline opened away)
           and the tips of the spruces, for logo.html to redraw the mark under 64 px.
It prints how closely the full trace covers the sheet's ink: pixels that differ, and grey levels at 1600 px wide.

  python tools/trace-mark.py

Needs numpy, scipy and Pillow."""
import glob, gzip, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.signal import find_peaks

sys.setrecursionlimit(20000)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f'{ROOT}/assets/logo/trace.js'

# ─── the band: the sheet's rows from the mark's top to under the rule, two rows of paper either side ───
ink = 1 - np.asarray(Image.open(glob.glob(f'{ROOT}/assets/jars/src/header*logo*')[0]).convert('L'), np.float32) / 255
rows = np.flatnonzero(ink.max(1) > .5)
TOP, END = rows[0], rows[np.flatnonzero(np.diff(rows) > 8)[0]] + 1
band = ink[TOP - 2:END + 2].astype(np.float64)
# Coordinates: pixel (row i, column j) of the band covers [j, j+1] × [i, i+1]; its grey was sampled at its centre.


def rise(c, i):
    """where the grey crosses half ink between sample i−1 (paper) and i (ink)"""
    return i - .5 + (.5 - c[i - 1]) / (c[i] - c[i - 1])


def fall(c, i):
    """where the grey crosses half ink between sample i (ink) and i+1 (paper)"""
    return i + .5 + (c[i] - .5) / (c[i] - c[i + 1])


# the drawing's columns, above the rule; the rule's top and foot, read where it stands alone left and right of the drawing
cols = np.flatnonzero(band[:-60].max(0) > .5)
C0, C1 = cols[0], cols[-1] + 1
side = list(range(20, C0 - 20, 10)), list(range(C1 + 20, band.shape[1] - 20, 10))
tops = [[rise(band[:, c], np.flatnonzero(band[:, c] > .5)[0]) for c in s] for s in side]
feet = [fall(band[:, c], np.flatnonzero(band[:, c] > .5)[-1]) for c in side[0] + side[1]]
# The drawing is cut and the rule starts half a pixel above the higher of its two tops (it stands 1.75 px higher right of the
# drawing than left of it): cut lower, a hairline of the rule's right part would stay with the drawing.
RULE_TOP = min(min(t) for t in tops) - .5
RULE_FOOT = float(np.median(feet))
_m = band[int((RULE_TOP + RULE_FOOT) / 2)]
_r = np.flatnonzero(_m > .5)
RULE_X = rise(_m, _r[0]), fall(_m, _r[-1])


# ─── marching squares: closed loops at a level, ink on the right of the way round (clockwise on screen around ink) ───
SEG = {1: [('L', 'B')], 2: [('B', 'R')], 3: [('L', 'R')], 4: [('R', 'T')], 6: [('B', 'T')], 7: [('L', 'T')], 8: [('T', 'L')],
       9: [('T', 'B')], 11: [('T', 'R')], 12: [('R', 'L')], 13: [('R', 'B')], 14: [('B', 'L')]}
SADDLE = {(5, 1): [('L', 'T'), ('R', 'B')], (5, 0): [('R', 'T'), ('L', 'B')],
          (10, 1): [('T', 'R'), ('B', 'L')], (10, 0): [('T', 'L'), ('B', 'R')]}


def contours(F, t=.5):
    F = np.pad(np.asarray(F, np.float64), 1)
    H, W = F.shape
    I = F > t
    case = I[:-1, :-1] * 8 + I[:-1, 1:] * 4 + I[1:, 1:] * 2 + I[1:, :-1] * 1
    centre = (F[:-1, :-1] + F[:-1, 1:] + F[1:, 1:] + F[1:, :-1]) / 4 > t
    NH = H * (W - 1)
    ii, jj = np.indices(case.shape)
    ids = {'T': ii * (W - 1) + jj, 'B': (ii + 1) * (W - 1) + jj, 'L': NH + ii * W + jj, 'R': NH + ii * W + jj + 1}
    src, dst = [], []
    for k, segs in SEG.items():
        m = case == k
        for s, e in segs:
            src.append(ids[s][m]); dst.append(ids[e][m])
    for (k, cen), segs in SADDLE.items():
        m = (case == k) & (centre == bool(cen))
        for s, e in segs:
            src.append(ids[s][m]); dst.append(ids[e][m])
    src, dst = np.concatenate(src), np.concatenate(dst)
    # every crossing, its place: on a horizontal edge between samples (i, j) and (i, j+1), or a vertical one
    h = src < NH
    i = np.where(h, src // (W - 1), (src - NH) // W)
    j = np.where(h, src % (W - 1), (src - NH) % W)
    a = F[i, j]
    b = np.where(h, F[i, np.minimum(j + 1, W - 1)], F[np.minimum(i + 1, H - 1), j])
    f = (t - a) / (b - a)
    X = np.where(h, j + f, j) - .5             # sample index → pixel centre (+½), minus the pad (−1)
    Y = np.where(h, i, i + f) - .5
    where = dict(zip(src.tolist(), range(len(src))))
    nxt = dst.tolist()
    loops, seen = [], np.zeros(len(src), bool)
    for k0 in range(len(src)):
        if seen[k0]:
            continue
        idx, k = [], k0
        while not seen[k]:
            seen[k] = True
            idx.append(k)
            k = where[nxt[k]]
        loops.append(np.column_stack([X[idx], Y[idx]]))
    return loops


def area(P):
    x, y = P[:, 0], P[:, 1]
    return .5 * float((x * np.roll(y, -1) - np.roll(x, -1) * y).sum())


def cross(a, b):
    return a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0]


def clip(P, Y):
    """the part of a loop above y = Y (Sutherland–Hodgman against one line)"""
    q = np.roll(P, -1, axis=0)
    pin, qin = P[:, 1] <= Y, q[:, 1] <= Y
    out = []
    for k in range(len(P)):
        if pin[k]:
            out.append(P[k])
        if pin[k] != qin[k]:
            f = (Y - P[k, 1]) / (q[k, 1] - P[k, 1])
            out.append((P[k, 0] + f * (q[k, 0] - P[k, 0]), Y))
    return np.array(out) if len(out) > 2 else None


def drawing(field, speck):
    """the field's ink loops above the rule, specks dropped, ink loops clockwise on screen"""
    out = []
    for P in contours(field):
        if abs(area(P)) < speck:
            continue
        C = P if P[:, 1].max() <= RULE_TOP else clip(P, RULE_TOP)
        if C is not None and abs(area(C)) >= speck:
            out.append(C)
    if area(max(out, key=lambda P: abs(area(P)))) < 0:
        out = [P[::-1] for P in out]
    return out


# ─── Bézier fitting (Schneider 1990), each loop split first at its corners ───
def unit(v):
    n = math.hypot(*v)
    return v / n if n > 1e-12 else v


def corners(P, reach, angle=50):
    """indices where the outline turns by more than angle degrees, measured reach px either side; one per reach"""
    n = len(P)
    seg = np.hypot(*np.diff(np.vstack([P, P[:1]]), axis=0).T)
    s = np.concatenate([[0], np.cumsum(seg)])
    L = s[-1]
    if L < 4 * reach:
        return []
    S = np.concatenate([s[:-1] - L, s[:-1], s[:-1] + L])
    Q = np.vstack([P, P, P])
    k = np.arange(n) + n
    f = np.searchsorted(S, S[k] + reach)
    b = np.searchsorted(S, S[k] - reach) - 1
    v1, v2 = Q[k] - Q[b], Q[f] - Q[k]
    turn = np.degrees(np.abs(np.arctan2(cross(v1, v2), (v1 * v2).sum(1))))
    m = max(1, int(round(reach / max(L / n, 1e-9))))
    peak = (turn >= angle) & (turn >= ndi.maximum_filter1d(turn, 2 * m + 1, mode='wrap'))
    out = []
    for i in np.flatnonzero(peak):
        if not out or s[i] - s[out[-1]] > reach:
            out.append(int(i))
    if len(out) > 1 and L - s[out[-1]] + s[out[0]] <= reach:
        out.pop()
    return out


def bez(b, u):
    m = 1 - u
    return (m ** 3)[:, None] * b[0] + (3 * m * m * u)[:, None] * b[1] + (3 * m * u * u)[:, None] * b[2] + (u ** 3)[:, None] * b[3]


def chord(P):
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    return d / d[-1] if d[-1] > 0 else np.linspace(0, 1, len(P))


def generate(P, u, t1, t2):
    m = 1 - u
    A1, A2 = (3 * m * m * u)[:, None] * t1, (3 * m * u * u)[:, None] * t2
    c00, c01, c11 = (A1 * A1).sum(), (A1 * A2).sum(), (A2 * A2).sum()
    tmp = P - ((m ** 3 + 3 * m * m * u)[:, None] * P[0] + (3 * m * u * u + u ** 3)[:, None] * P[-1])
    x0, x1 = (A1 * tmp).sum(), (A2 * tmp).sum()
    det = c00 * c11 - c01 * c01
    seg = math.hypot(*(P[-1] - P[0]))
    a1 = a2 = seg / 3
    if abs(det) > 1e-12:
        a1, a2 = (x0 * c11 - x1 * c01) / det, (c00 * x1 - c01 * x0) / det
    if not (1e-6 * seg < a1 < 3 * seg and 1e-6 * seg < a2 < 3 * seg):    # a handle longer than the chord thrice swings out
        a1 = a2 = seg / 3
    return np.array([P[0], P[0] + t1 * a1, P[-1] + t2 * a2, P[-1]])


def newton(P, b, u):
    q = bez(b, u)
    d1 = 3 * np.diff(b, axis=0)
    d2 = 2 * np.diff(d1, axis=0)
    m = 1 - u
    q1 = (m * m)[:, None] * d1[0] + (2 * m * u)[:, None] * d1[1] + (u * u)[:, None] * d1[2]
    q2 = m[:, None] * d2[0] + u[:, None] * d2[1]
    num = ((q - P) * q1).sum(1)
    den = (q1 * q1).sum(1) + ((q - P) * q2).sum(1)
    safe = np.abs(den) > 1e-12
    return np.clip(np.where(safe, u - num / np.where(safe, den, 1), u), 0, 1)


def miss(P, b, u):
    """squared distance of each point from the curve at its parameter, and the worst of the curve between two points from
    their chord, with where to split for it"""
    e2 = ((bez(b, u) - P) ** 2).sum(1)
    between = ((bez(b, (u[1:] + u[:-1]) / 2) - (P[1:] + P[:-1]) / 2) ** 2).sum(1)
    k = int(np.argmax(between))
    return e2, between[k], min(max(k + 1, 1), len(P) - 2)


def fit(P, t1, t2, err):
    if len(P) < 3:
        d = math.hypot(*(P[-1] - P[0])) / 3
        return [np.array([P[0], P[0] + t1 * d, P[-1] + t2 * d, P[-1]])]
    u = chord(P)
    b = generate(P, u, t1, t2)
    e2, mid, at = miss(P, b, u)
    if max(e2.max(), mid) <= err * err:
        return [b]
    if e2.max() <= 16 * err * err:
        for _ in range(6):
            u = newton(P, b, u)
            b = generate(P, u, t1, t2)
            e2, mid, at = miss(P, b, u)
            if max(e2.max(), mid) <= err * err:
                return [b]
    i = int(np.argmax(e2[1:-1])) + 1 if e2.max() >= mid else at
    tc = unit(P[i - 1] - P[i + 1])
    return fit(P[:i + 1], t1, tc, err) + fit(P[i:], -tc, t2, err)


def ahead(R, reach):
    """unit tangent at R[0] toward the run, read reach px along it (or a third of the run)"""
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(R, axis=0).T))])
    j = int(np.searchsorted(d, min(reach, d[-1] / 3)))
    return unit(R[max(1, min(j, len(R) - 1))] - R[0])


def fit_loop(P, err, reach):
    cs = corners(P, reach)
    if not cs:                                    # smooth all round: start anywhere, one tangent across the seam
        Q = np.vstack([P, P[:1]])
        t = unit(ahead(P, reach) - ahead(P[::-1], reach))
        return fit(Q, t, -t, err)
    out = []
    Q = np.vstack([P[cs[0]:], P[:cs[0] + 1]])
    marks = [c - cs[0] for c in cs] + [len(P)]
    for a, b in zip(marks, marks[1:]):
        R = Q[a:b + 1]
        if len(R) >= 2 and math.hypot(*(R[-1] - R[0])) + len(R) > 2:
            out += fit(R, ahead(R, reach), ahead(R[::-1], reach), err)
    return out


# ─── writing a path: relative, a line where a curve is straight, numbers on a grid of q ───
def num(v, q):
    s = f'{round(v / q) * q:.{max(0, -int(math.floor(math.log10(q) + 1e-9)))}f}'
    if '.' in s:
        s = s.rstrip('0').rstrip('.')
    if s in ('-0', ''):
        s = '0'
    return s.replace('0.', '.', 1) if s.startswith(('0.', '-0.')) else s


def sep(prev, t):
    """what must stand between two numbers: nothing before a minus, nor before a point when the last number has one"""
    return '' if not prev or t[0] == '-' or (t[0] == '.' and '.' in prev) else ' '


def join(vals, q, prev=''):
    out = ''
    for v in vals:
        t = num(v, q)
        out += sep(prev, t) + t
        prev = t
    return out


def path(loops, q, err):
    d = []
    snap = lambda p: np.round(np.asarray(p) / q) * q
    for L in loops:
        cur = snap(L[0][0])
        d.append('M' + join(cur, q))
        last, prev = '', num(cur[1], q)
        for b in L:
            p1, p2, p3 = snap(b[1]), snap(b[2]), snap(b[3])
            ch = p3 - cur
            n = math.hypot(*ch)
            if n == 0 and not (p1 - cur).any() and not (p2 - cur).any():
                continue
            straight = n > 0 and all(abs(cross(ch, p - cur)) / n <= err / 4 and -err <= (ch * (p - cur)).sum() / n <= n + err
                                     for p in (p1, p2))
            cmd, v = ('l', ch) if straight else ('c', np.concatenate([p1 - cur, p2 - cur, ch]))
            s = join(v, q, prev if cmd == last else '')
            d.append(s if cmd == last else cmd + s)
            last, cur, prev = cmd, p3, num(v[-1], q)
        d.append('z')
    return ''.join(d)


# ─── checking: an even–odd fill sampled at pixel centres ───
def flatten(loops, n=12):
    u = np.linspace(0, 1, n + 1)[1:]
    return [np.vstack([L[0][:1]] + [bez(b, u) for b in L]) for L in loops]


def raster(polys, W, H):
    E = np.vstack([np.hstack([P, np.roll(P, -1, axis=0)]) for P in polys])
    y0, y1 = np.minimum(E[:, 1], E[:, 3]), np.maximum(E[:, 1], E[:, 3])
    r0, r1 = np.ceil(y0 - .5).astype(np.int64), np.ceil(y1 - .5).astype(np.int64)
    cnt = np.maximum(r1 - r0, 0)
    idx = np.repeat(np.arange(len(E)), cnt)
    row = np.repeat(r0, cnt) + (np.arange(cnt.sum()) - np.repeat(np.cumsum(cnt) - cnt, cnt))
    e = E[idx]
    x = e[:, 0] + (row + .5 - e[:, 1]) * (e[:, 2] - e[:, 0]) / (e[:, 3] - e[:, 1])
    o = np.lexsort((x, row))
    row, x = row[o], x[o]
    assert (row[0::2] == row[1::2]).all()
    diff = np.zeros((H, W + 1), np.int32)
    a = row[0::2]
    xa = np.clip(np.ceil(x[0::2] - .5).astype(np.int64), 0, W)
    xb = np.clip(np.ceil(x[1::2] - .5).astype(np.int64), 0, W)
    ok = (a >= 0) & (a < H)
    np.add.at(diff, (a[ok], xa[ok]), 1)
    np.add.at(diff, (a[ok], xb[ok]), -1)
    return np.cumsum(diff, axis=1)[:, :W] > 0


def rect(x0, x1, y0, y1):
    return np.array([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], float)


def check(loops):
    """how closely the full trace, with the rule across the sheet, covers the band's ink"""
    H, W = band.shape
    polys = flatten(loops)
    rule = rect(*RULE_X, RULE_TOP, RULE_FOOT)
    A = raster(polys, W, H) | raster([rule], W, H)
    B = band > .5
    inter, union, xor = (A & B).sum(), (A | B).sum(), (A ^ B).sum()
    far = np.maximum(ndi.distance_transform_edt(B), ndi.distance_transform_edt(~B))[A ^ B]
    print(f'check at the sheet\'s scale: ink {B.sum()} px, IoU {inter / union:.5f}, {xor} px differ = {xor / B.sum() * 100:.3f}% of the ink; '
          f'of those, 99.9% lie within {np.percentile(far, 99.9):.1f} px of the sheet\'s own edge, the farthest {far.max():.1f} px')
    k, Wt = 4, 1600                                      # as the footer sets it: both averaged onto a 1600 px wide grid
    s = Wt * k / W
    Hs = int(H * s) // k * k
    T = raster([P * s for P in polys], Wt * k, Hs) | raster([rule * s], Wt * k, Hs)
    t = np.asarray(Image.fromarray((T * 255).astype(np.uint8)).resize((Wt, Hs // k), Image.BOX), np.int16)
    o = np.asarray(Image.fromarray((np.clip(band, 0, 1) * 255).round().astype(np.uint8)).resize((Wt, Hs // k), Image.BOX,
                                                                                               box=(0, 0, W, Hs / s)), np.int16)
    g = np.abs(t - o)
    print(f'check at {Wt} px wide: grey differs by {g.mean():.2f} of 255 on average; 99.9% of pixels within {np.percentile(g, 99.9):.0f}, '
          f'{(g > 32).mean() * 100:.2f}% by more than 32')
    return {'iou': round(float(inter / union), 5), 'differ': round(float(xor / B.sum()), 5), 'far': round(float(far.max()), 1),
            'grey': round(float(g.mean()), 2)}


# ─── the drawing as it should stand at a smaller width ───
def reduce(B, s, floor=1.0):
    """B: ink at the sheet's scale; s: sheet px to the target's pixel. Strokes thinner than the floor for three floors' length
    or more (the outline, the ridges; not a branch's tapering tip) thickened along their middle to it; white holes and black
    specks smaller than a floor square dropped. White gaps are not closed: between the spruces a gap under a pixel still
    draws as a lighter seam, and that seam is what keeps one tree from the next."""
    r = floor * s / 2
    dt = ndi.distance_transform_edt(B)
    middle = B & (dt >= ndi.maximum_filter(dt, 3) - .5)
    lab, n = ndi.label(middle & (dt < r), structure=np.ones((3, 3)))
    if n:
        sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        thin = np.isin(lab, [k + 1 for k in range(n) if sz[k] >= 3 * floor * s])
        B = B | (ndi.distance_transform_edt(~thin) <= r)
    small = (floor * s) ** 2
    for ink in (False, True):
        lab, n = ndi.label(B == ink, structure=np.ones((3, 3)) if ink else None)
        if n > 1:
            sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
            edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]).tolist()))
            drop = [k + 1 for k in range(n) if sz[k] < small and (ink or k + 1 not in edge)]
            B = np.where(np.isin(lab, drop), not ink, B)
    return ndi.gaussian_filter(B.astype(np.float64), .7)


# ─── what the redraw is built on: the mountain's top edge, its outline's width, the spruces' tips and their slope ───
def ridge_and_trees():
    D = band[:int(RULE_TOP)] > .5
    H = D.shape[0]
    xs = np.arange(C0, C1)
    first = D[:, xs].argmax(0)
    yt = np.array([rise(band[:, c], i) for c, i in zip(xs, first)])
    peak = int(np.argmin(yt))
    jump = np.flatnonzero(np.abs(np.diff(yt)) > 40)
    left = max([k + 1 for k in jump if k < peak] or [0])
    right = min([k for k in jump if k >= peak] or [len(yt) - 1])
    ridge = np.column_stack([xs[left:right + 1] + .5, yt[left:right + 1]])
    dt = ndi.distance_transform_edt(D)
    stroke = float(np.median([2 * dt[int(y):int(y) + 40, int(x)].max() for x, y in ridge[::5]]))
    lab, n = ndi.label(~D)
    sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
    open_ = np.isin(lab, [k + 1 for k in range(n) if sz[k] > 20000])
    low = np.array([np.flatnonzero(open_[:, c]).max() + 1 for c in xs], float)
    tips, _ = find_peaks(-low, prominence=70, distance=60)
    trees = [(float(xs[k] + .5), float(low[k])) for k in tips]
    slopes = []
    for k in tips:
        h = RULE_TOP - low[k]
        for frac in (.15, .25, .35):
            lvl = low[k] + frac * h
            a = b = k
            while a > 0 and low[a - 1] <= lvl:
                a -= 1
            while b < len(low) - 1 and low[b + 1] <= lvl:
                b += 1
            slopes.append((b - a + 1) / 2 / (frac * h))
    # the shaded faces of the peaks: his snow lines closed, his outline opened away, above the forest's crown; each as a polygon
    edt = ndi.distance_transform_edt
    solid = edt(~(edt(edt(edt(~D) <= 10) > 10) > 20)) <= 20
    solid &= np.arange(H)[:, None] < np.interp(np.arange(D.shape[1]), xs, low - 20)[None, :]
    shades = [P[::-1] if area(P) < 0 else P for P in contours(solid.astype(float)) if abs(area(P)) > 2000]
    return ridge, stroke, trees, float(np.median(slopes)), shades


def rdp(P, eps):
    if len(P) < 3:
        return P
    a, ab = P[0], P[-1] - P[0]
    n = math.hypot(*ab)
    d = np.abs(cross(ab, P - a)) / n if n > 0 else np.hypot(*(P - a).T)
    i = int(np.argmax(d))
    if d[i] <= eps:
        return np.array([P[0], P[-1]])
    return np.vstack([rdp(P[:i + 1], eps)[:-1], rdp(P[i:], eps)])


def main():
    loops = drawing(band, 30)
    pts = np.vstack(loops)
    ox, oy = pts[:, 0].min(), pts[:, 1].min()
    W = pts[:, 0].max() - ox
    shift = lambda L: [P - (ox, oy) for P in L]
    print(f'band: sheet rows {TOP}–{END}; drawing {W:.1f} × {RULE_TOP - oy:.1f} px; rule {RULE_TOP:.2f}–{RULE_FOOT:.2f} '
          f'(its top {np.mean(tops[0]):.2f} left of the drawing, {np.mean(tops[1]):.2f} right), x {RULE_X[0]:.1f}–{RULE_X[1]:.1f}')
    data = {'w': round(W, 1), 'h': round(RULE_FOOT - oy, 1),
            'rule': {'top': round(RULE_TOP - oy, 1), 'sheet': [round(RULE_X[0] - ox, 1), round(RULE_X[1] - ox, 1)]},
            'full': [], 'reduced': []}

    for width, q in ((round(W), .1), (1024, .1), (512, .5), (256, 1)):
        s = W / width
        err = .25 * s
        fitted = [fit_loop(P, err, max(3, 1.5 * s)) for P in shift(loops)]
        d = path(fitted, q, err)
        data['full'].append({'w': width, 'd': d})
        print(f'full    {width:5d} px  within {err:5.2f} sheet px  {sum(len(L) for L in fitted):6d} curves  {len(d) / 1024:6.1f} KB, {len(gzip.compress(d.encode())) / 1024:5.1f} KB gzipped')
        if width == round(W):
            data['check'] = check([[b + (ox, oy) for b in L] for L in fitted])

    B = band > .5
    for width in (192, 128, 96, 64, 48):
        s = W / width
        err = .25 * s
        fitted = [fit_loop(P, err, max(3, 1.5 * s)) for P in shift(drawing(reduce(B, s), (s / 2) ** 2))]
        d = path(fitted, 1, err)
        data['reduced'].append({'w': width, 'd': d})
        print(f'reduced {width:5d} px  within {err:5.2f} sheet px  {sum(len(L) for L in fitted):6d} curves  {len(d) / 1024:6.1f} KB, {len(gzip.compress(d.encode())) / 1024:5.1f} KB gzipped')

    ridge, stroke, trees, slope, shades = ridge_and_trees()
    data['stroke'] = round(stroke, 1)
    data['ridge'] = [[round(x - ox, 1), round(y - oy, 1)] for x, y in rdp(ridge, .75)]
    data['trees'] = [[round(x - ox, 1), round(y - oy, 1)] for x, y in trees]
    data['slope'] = round(slope, 3)
    data['shade'] = [[[round(x - ox), round(y - oy)] for x, y in rdp(np.vstack([P, P[:1]]), 2)[:-1]] for P in shades]
    print(f'ridge: {len(ridge)} columns, {len(data["ridge"])} points within ¾ px; outline {stroke:.1f} px wide; '
          f'{len(trees)} spruces, half-width {slope:.3f} of the height under the tip; '
          f'{len(shades)} shaded faces, {sum(len(P) for P in data["shade"])} points within 2 px')
    print('tips', data['trees'])

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as f:
        f.write("// The shop's mark, the mountain over the spruces, traced from its logo sheet by tools/trace-mark.py: do not edit by hand.\n"
                "// Units: the sheet's pixels (3030 across), from the drawing's left and top. w, h: the box down to the rule's foot.\n"
                "// full: the drawing within a quarter pixel at width w; reduced: as it should stand at width w (paths fill nonzero).\n"
                "// rule: its top, and its ends on the sheet. ridge: the mountain's top edge, foot to foot. trees: the spruces' tips.\n"
                "// slope: a spruce's half-width per unit of height under its tip. stroke: the outline's width. shade: the peaks' shaded faces.\n"
                "// check: the full trace against the sheet: IoU, share of the ink's pixels that differ, the farthest of them from his edge\n"
                "// (px), and the mean grey difference of 255 at 1600 px wide.\n"
                'export default ' + json.dumps(data, separators=(',', ':')) + '\n')
    print(f'{os.path.relpath(OUT, ROOT)}  {os.path.getsize(OUT) / 1024:.0f} KB')


if __name__ == '__main__':
    main()
