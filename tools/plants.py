#!/usr/bin/env python3
# The plants of the home page (index.html; made first for its second and third prototypes): one object for each terpene (PLANTS),
# and parts and loose pieces of the same plants, honey and a cup (BITS), all in one style, each set at
# one scale. They are generated pictures, not photographs of anything in the honey.
# For each name in PLANTS and BITS this
#   makes assets/plants/src/<id>.webp (lossless) where there is none: asks the image tool of the Codex CLI
#     (`codex`, signed in with a ChatGPT account) for the plant in STYLE on a transparent ground
#   writes assets/plants/<id>.webp, and a small copy assets/plants/s/<id>.webp for where a plant is shown small (a page fetches the
#     small ones first): the object cut to its own bounds, specks at the frame's edge
#     dropped, and room left around a heavy object, so that all read as one size when each is
#     fitted into the same square
# To restyle the set, change STYLE and delete assets/plants/src/. To redo one, delete its src/<id>.webp.
# Needs Pillow, and codex only when a picture is missing.
# usage: python3 tools/plants.py [--sheet <out.jpg>]   (--sheet lays the set on the blend grounds to check by eye)
import shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/plants'
SRC = OUT / 'src'
MODEL = 'gpt-6-astra'             # named, since a Codex default may be a model a ChatGPT sign-in cannot use
SIDE = 640                        # the longer side of a picture, in pixels
SMALL = 320                       # and of its small copy (assets/plants/s/): a plant that floats on a page is drawn no larger than 133 CSS pixels
LEAN = 0.8                        # the heaviest object is drawn no smaller than this part of the lightest
GROUNDS = (0, 62, 122), (69, 18, 82), (8, 60, 30)   # near the three blend grounds of tokens.css, for the sheet

PLANTS = {
    'limonene': 'a whole fresh lemon on a short stem with two glossy dark-green leaves',
    'alpha-pinene': 'a short sprig of Scots pine (Pinus sylvestris) with long paired blue-green needles and one small brown woody pine cone',
    'beta-pinene': 'the tip of a silver fir branch (Abies alba): flat, short, dark-green needles in two neat rows along the twig, a few turned to show their pale silvery undersides; no cone',
    'myrcene': 'one whole ripe mango with yellow-orange skin and a red blush, on a short stem with one long dark-green mango leaf',
    'phellandrene': 'one flowering head of fennel (Foeniculum vulgare): a flat umbel of tiny yellow flowers on its ribbed green stalk, with one feathery thread-like fennel frond',
    'terpinolene': 'one whole nutmeg seed, brown and finely wrinkled, partly wrapped in its bright red lacy mace',
    'linalool': 'a small loose bunch of five lavender flower spikes (Lavandula angustifolia) with violet-blue flowers on short grey-green stems, fanned out',
    'geraniol': 'one fully open pink cabbage rose (Rosa centifolia) with densely packed petals, on a short green stem with two rose leaves',
    'citronellol': 'the top of a lemon balm sprig (Melissa officinalis): four pairs of fresh bright-green, crinkled, tooth-edged leaves on a square stem',
    'caryophyllene': 'three whole dried cloves (the spice, Syzygium aromaticum), dark red-brown, each a stalk with a four-pointed crown and a round bud, grouped loosely together at different angles',
    'humulene': 'a single fresh green hop cone (Humulus lupulus) on a short stem with one small hop leaf',
}
BITS = {
    'lemon-half': 'half a lemon, cut across, its juicy cut face turned toward the camera',
    'lemon-peel': 'one long curl of fresh lemon peel: a spiral twist of yellow zest with its white inner side showing',
    'pine-cone': 'one open brown Scots pine cone',
    'pine-needles': 'a small loose cluster of five long green pine needles joined at their base',
    'rose-petal': 'one loose pink rose petal, softly curved and cupped',
    'rosebud': 'one pink rosebud, half open, on a very short green stem',
    'lavender-spike': 'one single lavender flower spike with violet-blue buds on a short grey-green stem',
    'mango-half': 'one mango cheek cut from the fruit, its golden-orange flesh scored in a diamond grid and pushed outward',
    'hop-pair': 'two small fresh green hop cones hanging from one short stem',
    'clove-one': 'one whole dried clove, dark red-brown: a stalk with a four-pointed crown and a round bud',
    'nutmeg-half': 'half a nutmeg seed, cut lengthwise, showing its pale brown marbled inside',
    'mace': 'one blade of dried mace, orange-red, lacy and curled',
    'rosemary-sprig': 'one short sprig of fresh rosemary (Salvia rosmarinus): a woody stem thick with narrow dark-green needle-like leaves, pale underneath',
    'geranium': 'one small cluster of rose geranium flowers (Pelargonium graveolens), pale pink with darker veins, with one deeply lobed, soft green leaf on a short stem',
    'verbena': 'the top of a lemon verbena sprig (Aloysia citrodora): long, narrow, pointed bright-green leaves in whorls of three on a slender stem',
    'honey-splash': 'a crown-shaped splash of thick golden honey, as if a drop had just fallen into it: a ring of glossy amber honey rising in soft rounded peaks, with a few drops in the air above; translucent warm amber-gold, glowing as if lit from behind',
    'honeycomb': 'a broken chunk of natural honeycomb, golden wax cells filled with glistening honey, a little honey running from one corner',
    'honey-dipper': 'a wooden honey dipper at an angle, its grooved head coated in golden honey, a short thick thread of honey running off its tip',
    'teaspoon': 'a stainless steel teaspoon heaped with thick amber honey, one slow drop about to fall from it',
    'cup': 'a clear glass tea cup with a handle, filled with pale golden warm honey water, a faint wisp of steam above it',
}
STYLE = ('photorealistic studio photographs, shot like a premium food advertisement; the same soft diffused key light from the '
         'upper left with a gentle rim light on the right; the same natural saturated colour grade; crisp focus over the whole '
         'subject; fine surface detail; dry surfaces with no water droplets; the subject floats, tilted slightly as if caught in mid-air')
ASK = '''Use your built-in image generation tool. Make the images listed below, one tool call each. Every image: square, a genuinely transparent background (real alpha), one single subject centred with clear margins on all sides, filling about 80% of the frame, no text, no border, no ground, no cast shadow, no extra props. After each image is generated, copy the PNG from where the tool saved it into the current directory under the exact file name given. Do not create any other files and do not edit anything else.

The images are one set and must match each other: {style}.

{list}
'''


def make(ids):   # the pictures asked for together, in one sitting of the image tool; what it does make is kept
    ask = ASK.format(style=STYLE, list='\n'.join(f'{i}. {id}.png: {ALL[id]}.' for i, id in enumerate(ids, 1)))
    with tempfile.TemporaryDirectory() as dir:   # a folder of its own: the tool may write only there
        run = subprocess.run(['codex', 'exec', '-m', MODEL, '--skip-git-repo-check', '-s', 'workspace-write', '-C', dir],
                             input=ask, text=True, capture_output=True)
        for id in ids:
            if (Path(dir) / f'{id}.png').exists(): Image.open(Path(dir) / f'{id}.png').convert('RGBA').save(SRC / f'{id}.webp', lossless=True, quality=100, method=4, exact=True)      # kept without loss, a third lighter than the PNG the tool writes
    return (run.stdout + run.stderr)[-1500:]


def cut(id):
    im = Image.open(SRC / f'{id}.webp').convert('RGBA')
    solid = im.getchannel('A').point(lambda a: 255 * (a >= 128))
    (w, h), own = im.size, solid.getbbox()
    if not own: sys.exit(f'src/{id}.webp is empty; delete it to have it made again')
    if all(solid.getpixel(p) for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))): sys.exit(f'src/{id}.webp has no transparent ground; delete it to have it made again')
    if not (own[0] and own[1] and own[2] < w and own[3] < h): print(f'src/{id}.webp: the object runs off its frame')
    near = solid.filter(ImageFilter.MaxFilter(25))                # the object and its soft edge; what lies farther out is a speck
    im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size), near))
    box = near.getbbox()
    return im.crop(box), (solid.histogram()[255] ** .5) / max(box[2] - box[0], box[3] - box[1])   # its weight: how much of its square it fills


ALL = PLANTS | BITS
SRC.mkdir(parents=True, exist_ok=True)
lack = [id for id in ALL if not (SRC / f'{id}.webp').exists()]
if lack:
    if not shutil.which('codex'): sys.exit('No picture for ' + ', '.join(lack) + ' and no `codex` to make one. Install the Codex CLI and sign in.')
    with ThreadPoolExecutor(4) as pool: said = list(pool.map(make, [lack[i:i + 5] for i in range(0, len(lack), 5)]))
    lack = [id for id in lack if not (SRC / f'{id}.webp').exists()]
    if lack: sys.exit('codex made no ' + ', '.join(lack) + ':\n' + '\n'.join(said))
done = {}
for group in PLANTS, BITS:                                          # each set is scaled among its own
    cuts = {id: cut(id) for id in group}
    light = min(m for _, m in cuts.values())
    for id, (im, m) in cuts.items():
        part = max(LEAN, (light / m) ** .5)                       # a slender sprig fills its square; a round fruit is held back
        k = SIDE / max(im.size)
        page = Image.new('RGBA', (round(im.width * k), round(im.height * k)))
        obj = im.resize((round(page.width * part), round(page.height * part)), Image.LANCZOS)
        page.paste(obj, ((page.width - obj.width) // 2, (page.height - obj.height) // 2))
        page.save(OUT / f'{id}.webp', quality=82, method=6, exact=True)
        (OUT / 's').mkdir(exist_ok=True)
        page.resize((page.width * SMALL // SIDE, page.height * SMALL // SIDE), Image.LANCZOS).save(OUT / 's' / f'{id}.webp', quality=80, method=6, exact=True)
        done[id] = page
        print(f'{id}.webp  {page.width}×{page.height}  drawn at {part:.2f}')

if '--sheet' in sys.argv:
    cell = SIDE // 2
    sheet = Image.new('RGB', (cell * len(done), cell * len(GROUNDS)))
    for y, ground in enumerate(GROUNDS):
        for x, page in enumerate(done.values()):
            tile = Image.new('RGB', (cell, cell), ground)
            small = page.resize((page.width * cell // SIDE, page.height * cell // SIDE), Image.LANCZOS)
            tile.paste(small, ((cell - small.width) // 2, (cell - small.height) // 2), small)
            sheet.paste(tile, (x * cell, y * cell))
    sheet.save(sys.argv[sys.argv.index('--sheet') + 1], quality=88)
