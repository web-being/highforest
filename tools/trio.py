#!/usr/bin/env python3
"""trio – the three 130 g jars standing open, their lid, and the shadows they cast: the row of jars on the page's slide "Into Quebec honey".

The jars are the page's others, seen as the page's others are: bake.py's jar (B.build, with the honey to the neck and the thread on the
glass), its label as it prints it (B.ink), its lid with the lugs pressed in, in its studio and in the room of its blend's colour that the
page's own jars stand in (B.stand), from its eye from above (B.ABOVE); the lid alone, which closes any of them, in the room of daylight
its stills stand in. Its honey is made to look as the page's shut jars show theirs (B.SAME; HONEYS, fit): an open jar takes the light in
at its top as well, so bake.py's numbers would make it lighter. The picture is OPEN at 480 pixels to a radius, as the page's clip of the
near rim and the lid laid over a jar were measured.

The lid's pictures are one view of it turning as it is screwed on (clockwise from above), a twelfth of a quarter turn each: its four lugs
make a quarter turn come round to where it began. Each is in lid.webp's frame, so a page can show them in turn in its place.

The jar pictures carry no shadow. Each jar's is traced apart, in a frame as high as the jar's and twice as wide (the jar's frame its middle
half), so a page can lay all three under all three jars: the key's shadow, falling to the right and back and softer the farther it falls,
and the dark where the foot meets the ground, both coloured by the honey as it casts its shadow (bake.py, cast: what of the light the
ground keeps, red, green and blue, as the shut jars' is). It is made for the one ground the jars stand on (FIELD): the colour and opacity
which, laid over that ground with ordinary alpha, turn it into the shadowed ground. A page lays it as it lays any picture, with no blend;
on another ground it would be a little off.

  python tools/trio.py                        <id>-open.webp, lid.webp (and lid-1 to lid-11.webp: the lid turned on, a quarter turn in TWIST),
                                              <id>-open-shadow.webp, into assets/jars/photo/
  python tools/trio.py look [px] [samples]    the same, small and quick, into $TRIO_OUT (or here), to judge by eye
  python tools/trio.py fit [rounds]           each blend's honey fitted (prints HONEYS)

Needs bake.py's Python: 3.13 with bpy 5, numpy, scipy and Pillow."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake as B                  # bpy first, as bake.py has it
import bpy, numpy as np
from scipy.ndimage import gaussian_filter, zoom

OUT = f'{B.ROOT}/assets/jars/photo'
PX, SAMPLES = 480, 1024           # pixels to a radius (the page's clip of the rim was measured at this), paths per pixel
OPEN = (1.35, 1.3)                # half the width and half the height of an open jar's picture, in the jar's radii
WIDE = (2 * OPEN[0], OPEN[1])     # the shadow's frame: as high as a jar's, twice as wide

# honey: bake.py's for the 130 g jar comes out lighter in an open jar, which takes the light in at its top as well (Sunshine (130, 51, 22)
# just over the label, against (90, 43, 19) in the shut jar). So each blend's own here, as `fit` makes it (python tools/trio.py fit,
# 2026-12-07), to come to what the page's shut jars show (B.SAME), as bake.py makes a larger jar's: one honey on the page. It leaves them
# at Sunshine (90, 43, 18), Soothing Berry (124, 96, 51), Grounding Rest (47, 33, 14)
HONEYS = {
    'sunshine':       ((1.18, 3.986, 28.439), 1.33, (1, 1, 1)),
    'soothing-berry': ((3.632, 7.55, 28.274), 13.166, (1, 1, 1)),
    'grounding-rest': ((2.654, 4.679, 16.925), .92, (1, 1, 1)),
}
TWIST = 12                        # pictures of the lid in a quarter turn
# the ground the jars stand on, which their shadows are made for: the field's last step on the page (prototypes/v6.html, `honey.ground`),
# this token of tokens.css, oklch(85% .125 84), sRGB (244, 199, 103) on 2026-12-07. Run this again if the token moves
FIELD = 'field-honey'
# the shadow: how dark the key's shadow is printed, and the contact's; how far from the jar the contact reaches; the faint reach let go;
# the trace's grain let go, of 1
CAST, CONTACT, REACH, KNEE, GRAIN = .45, .9, .3, .01, .025

def build():
    return B.aim(B.build(B.FULL, True), B.ABOVE)    # honey to the neck, the thread on the glass, the eye from above

lit = lambda a: np.concatenate([B.tone(a[..., :3] * B.GAIN), a[..., 3:]], -1)

def jar(k, id, px, samples):
    """Jar `id` open, alone on a clear ground."""
    B.stand(k, id, B.token(f'flood-{B.IDS[id]}')); B.pour(k, id, HONEYS[id]); B.ink(k, id); B.seen(k); k['jar'][2].hide_render = True
    return B.straight(lit(B.shoot(k, 'open-' + id, OPEN, px, samples)))

def cap(k, px, samples):
    """The lid alone, where it sits on a shut jar, in the same frame: laid over a jar's picture, it closes it."""
    glass, hon, lid, paper = k['jar']
    B.stand(k, next(iter(B.IDS)), B.token('color-paper')); B.seen(k)
    for ob in (glass, hon, paper): ob.hide_render = True
    lid.hide_render = False
    a = B.straight(lit(B.shoot(k, 'lid', OPEN, px, samples)))
    for ob in (glass, hon, paper): ob.hide_render = False
    return a

def cast(k, id, px, samples):
    """The shadow the key alone casts on the ground, with honey `id` in the jar (a thin way through it lets some light by): the
    floor catching it, the room dark, the other lamps out. Only the key's is kept: one light, one shadow, as the eye expects."""
    B.pour(k, id, HONEYS[id]); k['jar'][2].hide_render = True
    B.seen(k, jar=False, floor=True)
    others = [ob for ob in k['s'].objects if ob.type == 'LIGHT' and ob.name != 'key']
    room = k['s'].world.node_tree.nodes['Background'].inputs['Strength']
    for ob in others: ob.hide_render = True
    was, room.default_value = room.default_value, 0
    a = B.shoot(k, 'cast', WIDE, px, samples)[..., 3]
    for ob in others: ob.hide_render = False
    room.default_value = was
    B.seen(k)
    return a

def contact(k, px, samples):
    """Where the jar meets the ground: how much of the ground's sky the jar takes within REACH of it. The room's light all round
    would darken the ground a little far out as well (from 2.7 radii off, the jar still hides some 3 % of an even sky): a halo
    about the jar, which is what made the old shadow a smudge. Only what lies close counts here, so the dark keeps to the foot."""
    m, new, link, out = B.material('reach')
    near = new('AmbientOcclusion', Distance=REACH); near.samples = 32
    glow = new('Emission')
    link(near.outputs['AO'], glow.inputs['Strength']); link(glow.outputs[0], out.inputs['Surface'])
    floor = k['floor'].data.materials
    was, floor[0] = floor[0], m
    k['jar'][2].hide_render = True
    B.seen(k, jar=False); k['floor'].visible_camera = True
    a = 1 - B.shoot(k, 'contact', WIDE, px, samples, denoise=False)[..., 0]      # the ground glows 1 where nothing is near
    floor[0] = was
    B.seen(k)
    return a

def shade(key, near, px):
    """The key's shadow and the contact, each as dark as it is printed, laid one over the other; the trace's grain smoothed away (a
    300th of a radius is no edge an eye can see), the faintest reach let go (KNEE), and nothing left at the frame's edge."""
    a = 1 - (1 - CAST * key) * (1 - CONTACT * near)
    a = gaussian_filter(a, px / 300)
    a = np.where(a < 2 * KNEE, a * a / (4 * KNEE), a - KNEE)
    return B.fade(np.clip(a, 0, 1), .1)

def laid(kept, dark, ground):
    """A shadow as a picture laid over `ground` (linear sRGB) with ordinary alpha, as a page composites it (in sRGB): the colour and
    opacity that turn the ground into the ground times what the honey's shadow keeps of it, red, green and blue (as light), and that
    darkened as the key's shadow and the contact were printed before, black at their strength (dark) over the page's colours. In a white
    room the honey's own shadow is faint (it would darken this ground by 1 in Oklab lightness, ×100, where the key's darkens it by 13), so
    it gives the colour and the printed shadow the weight. Where the honey gathers light the ground is left as it is (a picture laid over
    can only darken); the trace's grain is let go (GRAIN), and the shadow before the frame's edge. The opacity is the least that reaches
    all three, as assets/shot.js lays the shut jars' honey shadow."""
    keep = 1 - B.fade(np.maximum(1 - kept - GRAIN, 0), .1)
    g, t = B.encode(np.array(ground)), B.encode(np.array(ground) * keep) * (1 - dark[..., None])
    a = np.clip((1 - t / g).max(-1), 0, 1)
    return B.decode(np.clip((t - g * (1 - a[..., None])) / np.maximum(a[..., None], 1e-4), 0, 1)), a

def shadows(k, px, samples, out, q):
    """Each jar's shadow, with its lid off (the cast traced at half the pixels: it has no fine edge)."""
    near, ground = contact(k, px, samples), B.token(FIELD)
    k['jar'][2].hide_render = True
    for id in B.IDS:
        dark = shade(cast(k, id, px, samples), near, px)
        kept = zoom(B.cast(k, id, samples * 2, WIDE, px // 2, HONEYS[id]), (2, 2, 1), order=1)[:near.shape[0], :near.shape[1]]
        B.save(f'{out}/{id}-open-shadow.webp', *laid(kept, dark, ground), q=q)

def trio(px=PX, samples=SAMPLES, out=OUT, q=90):
    """The jars, the lid, and each jar's shadow (traced with a quarter of the paths: a shadow has no fine edge for grain to hide in)."""
    px, samples = int(px), int(samples)
    k = build()
    for id in B.IDS: B.save(f'{out}/{id}-open.webp', *jar(k, id, px, samples), q=q)
    lid = k['jar'][2]
    for n in range(TWIST):
        lid.rotation_euler.z = -n * np.pi / 2 / TWIST              # clockwise from above, the way a lid is screwed on: its brushing and its lugs with it
        B.save(f'{out}/lid{f"-{n}" if n else ""}.webp', *cap(k, px, samples), q=q)
    lid.rotation_euler.z = 0
    shadows(k, px, max(samples // 4, 16), out, q)

def fit(rounds=10, px=100, samples=64):
    """Each blend's honey made to come out in the open jar as the page's shut jars show it (B.SAME), the way bake.py's fit makes a larger
    jar's: the honey just over the label (from .03 to .12 radii over its top edge, a quarter radian either side of the front), from this
    eye. Each round corrects the hue by what a radius takes and the lightness by how much it scatters. Prints HONEYS."""
    k, Y, px = build(), np.array([.2126, .7152, .0722]), int(px)
    e, up = np.array([0, B.EYE * np.sin(B.ABOVE), B.EYE * np.cos(B.ABOVE)]), np.array([0, np.cos(B.ABOVE), -np.sin(B.ABOVE)])
    on = lambda q: (round((OPEN[1] - q @ up) * px), round((OPEN[0] + q[0]) * px))
    at = np.array([on(e + (p - e) * (B.EYE * B.EYE / ((e - p) @ e))) for p in (np.array([np.sin(a), y - B.HT / 2, np.cos(a)])
                   for a in np.linspace(-.25, .25, 21) for y in np.linspace(B.LABEL[0] + .03, B.LABEL[0] + .12, 7))])
    patch = lambda: np.maximum(np.median(B.tone(B.shoot(k, 'fit', OPEN, px, int(samples))[at[:, 0], at[:, 1], :3] * B.GAIN), 0), 1e-5)
    for id, name in B.IDS.items():
        B.stand(k, id, B.token(f'flood-{name}')); B.ink(k, 'black'); B.seen(k, lugs=False); k['jar'][2].hide_render = True
        take, back = np.array(HONEYS[id][0], float), HONEYS[id][1]
        want = np.maximum(B.decode(np.array(B.SAME[id]) / 255), .002)
        for n in range(int(rounds) + 1):
            B.pour(k, id, (tuple(take), back, (1, 1, 1))); got = patch()
            print(f'open {id} round {n}: drawn {np.round(B.encode(got) * 255).astype(int)}, wanted {np.round(B.encode(want) * 255).astype(int)}; '
                  f'taking {np.round(take, 2)}, scattering {back:.3f}', flush=True)
            if n == int(rounds): break
            back = float(np.clip(back * (want @ Y / (got @ Y)) ** .8, .01, B.MURK))
            take = np.clip(take + np.log(got / (got @ Y) / (want / (want @ Y))), .02, 30)
        HONEYS[id] = (tuple(np.round(take, 3).tolist()), round(back, 3), (1, 1, 1))
    print('HONEYS = {\n' + ''.join(f"    '{id}': {h},\n" for id, h in HONEYS.items()) + '}')

def look(px=120, samples=64):
    trio(px, samples, os.path.abspath(os.environ.get('TRIO_OUT', '.')), None)

if __name__ == '__main__':
    dict(look=look, fit=fit).get(sys.argv[1] if sys.argv[1:] else '', trio)(*sys.argv[2:])
