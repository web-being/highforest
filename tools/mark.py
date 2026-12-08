#!/usr/bin/env python3
"""mark – the shop's mountain and spruces, cut from its logo sheet as a mask a page can ink in any colour.

The sheet (assets/jars/src/header…highforest-logo…png, 3030 px wide, black on white) holds the mark, a rule,
the name and a motto. The mark is its first band of ink from the top, down to the rule; here it becomes
assets/mark-wide.webp: white, its ink in the alpha, 1600 px wide, for a footer to set across the page at 7% (at 2400 px it weighed 144 KB, fetched with the first screen)
(mask-image). assets/mark.webp is the same drawing at 640 px.

  python tools/mark.py

Needs numpy and Pillow."""
import glob, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ink = 1 - np.asarray(Image.open(glob.glob(f'{ROOT}/assets/jars/src/header*logo*')[0]).convert('L'), np.float32) / 255
rows = np.flatnonzero(ink.max(1) > .5)
end = rows[np.flatnonzero(np.diff(rows) > 8)[0]] + 1                  # the first gap in the ink: under the rule
band = ink[rows[0]:end]
rule = np.flatnonzero((band > .5).mean(1) > .9)                       # the rule runs the whole width: the mark ends above it
band = band[:rule[0] - 4] if len(rule) else band                 # and a few rows higher: the rule's own soft edge
cols = np.flatnonzero(band.max(0) > .5)
band = np.clip((band[:, cols[0]:cols[-1] + 1] - .08) / .84, 0, 1)     # the sheet is a JPEG: its paper is not quite white, its ink not quite black
h, w = band.shape
im = Image.fromarray((np.dstack([np.ones((h, w, 3)), band]) * 255 + .5).astype(np.uint8)).resize((1600, round(h * 1600 / w)), Image.LANCZOS)
im.save(f'{ROOT}/assets/mark-wide.webp', quality=90, alpha_quality=90, method=6, exact=False)
print(f'assets/mark-wide.webp  {im.size[0]}×{im.size[1]}  {os.path.getsize(f"{ROOT}/assets/mark-wide.webp") / 1024:.0f} KB')
