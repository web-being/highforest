#!/usr/bin/env python3
"""trio – the three 130 g jars standing open, their lid, and the shadows they cast: the row of jars on the page's slide "Into Quebec honey".

The jar and the eye are bake.py's (B.build with the honey to the neck and the thread on the glass, the eye B.ABOVE); the picture is OPEN
at 480 pixels to a radius, as the page's clip of the near rim and the lid laid over a jar were measured. The rest is set here as glass
is photographed. A softbox high to the left and a little before the jar is the key. A strip either side draws a long highlight down the
neck. The room is pale low down all round (the table, the sweep) and dark above, so the honey is lit through from below and behind; black
cards either side give the glass dark edges, and one flat on the table before the jar keeps the label and the front glass from mirroring the
pale table, beside a low pale card that gives the label a soft sheen. The label is a sheet of paper, white on its back and letting a little
light through (stock); the honey is clear and deeply coloured, taking light as the shop's photographs show (fit).

The jar pictures carry no shadow. Each jar's is traced apart, in a frame as high as the jar's and twice as wide (the jar's frame its middle
half), black with the shadow in its alpha, so a page can lay all three under all three jars: the key's shadow, falling to the right and back
and softer the farther it falls, and the dark where the foot meets the ground. A darker honey lets less of the key through, so Grounding
Rest's shadow is a little denser than the other two, which are as one.

  python tools/trio.py                        <id>-open.webp, lid.webp and <id>-open-shadow.webp, into assets/jars/photo/
  python tools/trio.py look [px] [samples]    the same, small and quick, into $TRIO_OUT (or here), to judge by eye
  python tools/trio.py fit                    the honeys traced shut, as the shop photographed them, against the photographs: where HONEY comes from

Needs bake.py's Python: 3.13 with bpy 5, numpy, scipy and Pillow."""
import os, sys
from math import log
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake as B                  # bpy first, as bake.py has it
import bpy, bmesh, numpy as np
from mathutils import Vector
from PIL import Image
from scipy.ndimage import gaussian_filter

OUT = f'{B.ROOT}/assets/jars/photo'
PX, SAMPLES = 480, 1024           # pixels to a radius (the page's clip of the rim was measured at this), paths per pixel
OPEN = (1.35, 1.3)                # half the width and half the height of an open jar's picture, in the jar's radii
WIDE = (2 * OPEN[0], OPEN[1])     # the shadow's frame: as high as a jar's, twice as wide

# the studio, in radii from the jar's foot; the eye looks along +y. Each lamp: where it stands, its size, its power
KEY = (-4.2, -2.4, 5.4), (2.4, 2.4), 1100   # high to the left, a little before the jar: its shadow falls right and back, short of the next jar's
STRIPS = [((-3.9, 1.0, 1.3), (.5, 3.2), 260), ((3.9, 1.0, 1.3), (.5, 3.2), 260)]   # either side, a little behind: a long highlight down each side of the neck
FILL = (4.6, -3.6, 1.4), (3, 3), 120   # a large dim card to the right of the eye: the label's far side kept legible
SWEEP, DARK = 1.5, .06             # how bright the room is low down all round (the sweep and the table's far reaches), and above
FLOOR = .7                         # the table's paleness: neutral, so the glass carries no ground colour onto any of the page's grounds
FLAGS = [((-3.4, 2.6, 1.2), (1.2, 3.4)), ((3.4, 2.6, 1.2), (1.2, 3.4))]   # black cards either side, behind: the glass's dark edges
GOBO = (0, -2.4, .002), (6, 2.4)   # a black card flat on the table before the jar, out of the frame, just where the label and the front glass mirror the table
SHEEN = (-1.6, -2.4, .35), (1.4, .7), .9   # a low pale card before the jar to the left, seen in mirrors only: a soft sheen on the label's lit side
LABEL_GLOSS = .25                  # the label's mirror, of a Principled surface's .5: printed paper, its sheen soft
PAPER = .8                         # the label's stock, unprinted: its back
THROUGH = .2                       # how much of the light on it the label lets through, coloured by its print: thin printed paper, by eye (nothing measured)

# honey: what a radius of it takes from red, green and blue, as `fit` finds it from the shop's photographs (halfway between the two ends
# their colour allows; blue is under a hundredth of white in them, so any take over about 4 comes to the same), and how much it scatters,
# in the colour bake.py gives it. Measured so, Soothing Berry's honey is Sunshine's hue and a little lighter; the redder brown its photograph
# shows at the foot is its purple label, seen back through the thick glass there (Grounding Rest's foot is green so)
HONEY = {
    'sunshine':       (1.06, 2.12, 4.43),
    'soothing-berry': (.91, 1.99, 3.96),
    'grounding-rest': (2.53, 3.04, 4.46),
}
SCATTER = .08

# the shadow: how dark the key's shadow is printed, and the contact's; how far from the jar the contact reaches; the faint reach let go
CAST, CONTACT, REACH, KNEE = .45, .9, .3, .01

def room(k, axis, ends, light):
    """The room, white, as bright as `light` (from, to) where the direction a ray leaves in runs along `axis` from ends[0] to ends[1]."""
    nt = k['s'].world.node_tree
    nt.nodes.clear()
    node = lambda kind, **v: [n := nt.nodes.new('ShaderNode' + kind), [setattr(n.inputs[i], 'default_value', x) for i, x in v.items()]][0]
    way, xyz, out = node('TexCoord'), node('SeparateXYZ'), node('OutputWorld')
    nt.links.new(way.outputs['Generated'], xyz.inputs[0])            # in a world, the direction a ray leaves in
    ramp = node('MapRange', **{'From Min': ends[0], 'From Max': ends[1], 'To Min': light[0], 'To Max': light[1]})
    ramp.interpolation_type = 'SMOOTHSTEP'
    nt.links.new(xyz.outputs[axis], ramp.inputs['Value'])
    bg = node('Background', Color=(1, 1, 1, 1))
    nt.links.new(ramp.outputs[0], bg.inputs['Strength']); nt.links.new(bg.outputs[0], out.inputs[0])
    k['sweep'] = ramp

def board(k, name, at, size, to, light=0):
    """A card, black or as bright as `light`, seen in the glass's mirrors and through it, nowhere else."""
    m, new, link, out = B.material(name)
    link((new('Emission', Strength=light) if light else new('BsdfDiffuse', Color=(0, 0, 0, 1))).outputs[0], out.inputs['Surface'])
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    ob = bpy.data.objects.new(name, me); k['s'].collection.objects.link(ob)
    ob.location, ob.scale = at, (*size, 1)
    ob.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('Z', 'Y').to_euler()
    ob.visible_camera = ob.visible_diffuse = ob.visible_shadow = ob.visible_volume_scatter = False
    return ob

def card(k):
    """The pale card behind, seen in mirrors only, dims toward its top, so the near honey shows its colour and the far a shine."""
    nt = k['card'].data.materials[0].node_tree
    at, up, ramp = (nt.nodes.new('ShaderNode' + t) for t in ('TexCoord', 'SeparateXYZ', 'MapRange'))
    ramp.interpolation_type = 'SMOOTHSTEP'
    for name, v in {'From Min': .45, 'From Max': -.75, 'To Min': .04 * B.SKY, 'To Max': .7 * B.SKY}.items(): ramp.inputs[name].default_value = v
    nt.links.new(at.outputs['Object'], up.inputs[0]); nt.links.new(up.outputs['Y'], ramp.inputs['Value'])
    nt.links.new(ramp.outputs[0], next(n for n in nt.nodes if n.type == 'EMISSION').inputs['Strength'])

def studio(k):
    """bake's lamps put out, these put in."""
    for ob in k['s'].objects:
        if ob.type == 'LIGHT': ob.hide_render = True
    k['key'] = B.lamp('trio-key', *KEY)
    k['strips'] = [B.lamp(f'trio-strip-{i}', *s) for i, s in enumerate(STRIPS)]
    k['fill'] = B.lamp('trio-fill', *FILL)
    k['flags'] = [board(k, f'trio-flag-{i}', at, size, (0, 0, at[2])) for i, (at, size) in enumerate(FLAGS)]
    k['flags'].append(board(k, 'trio-gobo', GOBO[0], GOBO[1], (0, GOBO[0][1], 1)))
    k['flags'].append(board(k, 'trio-sheen', SHEEN[0], SHEEN[1], (0, 0, .5), SHEEN[2]))
    room(k, 'Z', (.5, .15), (DARK, SWEEP))          # pale low down all round, dark above
    card(k)
    k['ground'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = B.rgba([FLOOR] * 3)
    k['sheet'].inputs['Specular IOR Level'].default_value = LABEL_GLOSS
    stock(k)

def stock(k):
    """The label as a sheet of paper: printed on its outer face, the paper's own white on its back, and letting a little light through,
    coloured by the print. bake.py's label is a band of two faces, both printed and opaque: from inside, through the honey, it showed
    the print's colour under the honey's (mud), and no light came into the jar through it. Here its inner face is let go (the band is one
    sheet) and its outer face, seen from inside, is the paper's back."""
    nt = k['paper'].node_tree
    node = lambda kind, **v: [n := nt.nodes.new('ShaderNode' + kind), [setattr(n.inputs[i], 'default_value', x) for i, x in v.items()]][0]
    link = nt.links.new
    colour = lambda put, name: next(s for s in put if s.name == name and s.type == 'RGBA' and s.enabled)
    at, flat, far, outer = node('NewGeometry'), node('VectorMath'), node('VectorMath'), node('Math')
    flat.operation, flat.inputs[1].default_value, far.operation = 'MULTIPLY', (1, 1, 0), 'LENGTH'
    outer.operation, outer.inputs[1].default_value = 'GREATER_THAN', (B.BAND[0][0] + B.BAND[1][0]) / 2       # the outer face of the band
    link(at.outputs['Position'], flat.inputs[0]); link(flat.outputs[0], far.inputs[0]); link(far.outputs['Value'], outer.inputs[0])
    back = node('Mix'); back.data_type = 'RGBA'                       # the print from outside, the paper from inside
    colour(back.inputs, 'B').default_value = B.rgba([PAPER] * 3)
    link(at.outputs['Backfacing'], back.inputs['Factor'])
    through = node('Mix'); through.data_type, through.blend_type = 'RGBA', 'MULTIPLY'
    through.inputs['Factor'].default_value = 1
    colour(through.inputs, 'B').default_value = B.rgba([THROUGH] * 3)
    glow, both, gone, sheet = node('BsdfTranslucent'), node('AddShader'), node('BsdfTransparent'), node('MixShader')
    link(colour(through.outputs, 'Result'), glow.inputs['Color'])
    link(k['sheet'].outputs[0], both.inputs[0]); link(glow.outputs[0], both.inputs[1])
    link(outer.outputs[0], sheet.inputs[0]); link(gone.outputs[0], sheet.inputs[1]); link(both.outputs[0], sheet.inputs[2])
    link(sheet.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Surface'])
    k['print'] = colour(back.inputs, 'A'), colour(through.inputs, 'A'), colour(back.outputs, 'Result')

def label(k, id):
    """Label `id` as B.ink prints it, on the sheet stock() made."""
    B.ink(k, id)
    face, through, seen = k['print']
    links = k['paper'].node_tree.links
    links.new(k['art'].outputs['Color'], face); links.new(k['art'].outputs['Color'], through); links.new(seen, k['sheet'].inputs['Base Color'])

def honey(k, id):
    """Honey `id`: clear, taking light by HONEY, scattering a little of what it keeps."""
    n = k['honey'].node_tree.nodes
    take, most = HONEY[id], max(HONEY[id])
    n['Volume Absorption'].inputs['Color'].default_value, n['Volume Absorption'].inputs['Density'].default_value = B.rgba([1 - t / most for t in take]), most
    n['Volume Scatter'].inputs['Color'].default_value, n['Volume Scatter'].inputs['Density'].default_value = B.rgba(B.HONEYS[id][2]), SCATTER

def build():
    k = B.aim(B.build(B.FULL, True), B.ABOVE)       # honey to the neck, the thread on the glass, the eye from above (the pale card for mirrors in place)
    studio(k)
    return k

lit = lambda a: np.concatenate([B.tone(a[..., :3] * B.GAIN), a[..., 3:]], -1)

def jar(k, id, px, samples):
    """Jar `id` open, alone on a clear ground."""
    honey(k, id); label(k, id); B.seen(k); k['jar'][2].hide_render = True
    return B.straight(lit(B.shoot(k, 'open-' + id, OPEN, px, samples)))

def cap(k, px, samples):
    """The lid alone, where it sits on a shut jar, in the same frame: laid over a jar's picture, it closes it."""
    glass, hon, lid, paper = k['jar']
    B.seen(k)
    for ob in (glass, hon, paper): ob.hide_render = True
    lid.hide_render = False
    a = B.straight(lit(B.shoot(k, 'lid', OPEN, px, samples)))
    for ob in (glass, hon, paper): ob.hide_render = False
    return a

def cast(k, id, px, samples):
    """The shadow the key alone casts on the ground, with honey `id` in the jar (a thin way through it lets some light by): the
    floor catching it, the room dark, the other lamps out. Only the key's is kept: one light, one shadow, as the eye expects."""
    honey(k, id); k['jar'][2].hide_render = True
    B.seen(k, jar=False, floor=True)
    for ob in (*k['strips'], k['fill']): ob.hide_render = True
    k['sweep'].inputs['To Min'].default_value = k['sweep'].inputs['To Max'].default_value = 0
    a = B.shoot(k, 'cast', WIDE, px, samples)[..., 3]
    for ob in (*k['strips'], k['fill']): ob.hide_render = False
    k['sweep'].inputs['To Min'].default_value, k['sweep'].inputs['To Max'].default_value = DARK, SWEEP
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

SHOP = {'sunshine': 'sunshine-130g-2-1VhjAhAd1IvY44f3.jpg', 'soothing-berry': 'soothing-berry-130g-CjKVjL8jCBXntb0l.jpg', 'grounding-rest': 'grounding-rest-130g-cXqdyNWocye6OR9l.jpg'}
SHOULDER = (.87, .93)              # the honey measured: on the jar's front, between these heights, just over the label, where the glass is clear

def band(rgb):
    """The honey on the shoulder of a jar pictured level on white (linear sRGB, white about it): its median colour across the middle
    two fifths of the jar. From inside the label (two thirds down the jar) up to where the middle turns to honey, dark and red over green
    over blue, is the label's top; a radius there is half the jar's width, larger by EYE / (EYE - 1): the front is a radius nearer the eye."""
    h, w = rgb.shape[:2]
    jar = rgb.sum(-1) < 2.4
    rows = np.flatnonzero(jar.sum(1) > .2 * w)
    mid = np.median(rgb[:, int(.4 * w):int(.6 * w)], 1)
    honeyed = (mid[:, 0] >= mid[:, 1]) & (mid[:, 1] >= .9 * mid[:, 2]) & (mid.sum(-1) < .45)
    y = rows[0] + int(.65 * (rows[-1] - rows[0]))
    across = np.flatnonzero(jar[y])
    per = (across[-1] - across[0]) / 2 * B.EYE / (B.EYE - 1)
    while not honeyed[y - 6:y].all(): y -= 1
    l, r = across[0] + .3 * (across[-1] - across[0]), across[0] + .7 * (across[-1] - across[0])
    y0, y1 = y - per * (SHOULDER[1] - B.LABEL[0]), y - per * (SHOULDER[0] - B.LABEL[0])
    return np.median(rgb[round(y0):round(y1), round(l):round(r)].reshape(-1, 3), 0), (y, round(y0), round(y1), round(l), round(r))

def fit(rounds=5, px=150, samples=128):
    """What a radius of each honey takes, from the colour of its shoulder in the shop's photograph (band), between the two ends that
    colour allows. Seen against the photograph's white, straight through the 1.86 radii of honey there: Beer and Lambert at once. Seen
    against the inside of the jar, which is all the shoulder shows when the jar is traced as the shop photographed it (shut, level, the eye
    bake.py measured from those photographs, in a tent of white light that makes white come out white, dark only where the camera looks
    in, as the photographs' glass mirrors no white there): corrected by Beer and Lambert, round by round, until the traced shoulder is the
    photograph's. The first is the darkest the honey can be, the second the clearest; the photographs (dense and dark all over) cannot
    tell between them. HONEY is halfway, in what a radius takes, and reads as they do. Prints all three."""
    k = B.build()
    for ob in k['s'].objects:
        if ob.type == 'LIGHT': ob.hide_render = True
    k['card'].hide_render = True
    room(k, 'Y', (-.6, -.3), (0, 1 / B.GAIN))
    k['ground'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = B.rgba([.9] * 3)
    stock(k)
    for id, f in SHOP.items():
        shop = band(B.decode(np.asarray(Image.open(f'{B.ROOT}/assets/jars/src/{f}').convert('RGB')) / 255))[0]
        dark = -np.log(shop) / 1.86
        HONEY[id] = tuple(dark)
        for n in range(int(rounds) + 1):
            honey(k, id); label(k, id); B.seen(k)
            a = B.shoot(k, 'fit', (B.HW, B.HH), int(px), int(samples))
            ours = band(a[..., :3] * B.GAIN + (1 - a[..., 3:]))[0]
            print(f'{id} round {n}: traced {np.round(ours, 4)}, photographed {np.round(shop, 4)}, taking {np.round(HONEY[id], 2)}')
            if n < int(rounds): HONEY[id] = tuple(max(t + log(max(o, 1e-5) / max(p, 1e-5)) / 1.86, .05) for t, o, p in zip(HONEY[id], ours, shop))
        print(f'{id}: against white {np.round(dark, 2)}, against the jar {np.round(HONEY[id], 2)}, halfway {np.round((dark + HONEY[id]) / 2, 2)}')

def trio(px=PX, samples=SAMPLES, out=OUT, q=90):
    """The jars, the lid, and each jar's shadow (traced with a quarter of the paths: a shadow has no fine edge for grain to hide in)."""
    px, samples = int(px), int(samples)
    k = build()
    for id in B.IDS: B.save(f'{out}/{id}-open.webp', *jar(k, id, px, samples), q=q)
    B.save(f'{out}/lid.webp', *cap(k, px, samples), q=q)
    few = max(samples // 4, 16)
    near = contact(k, px, few)
    for id in B.IDS: B.save(f'{out}/{id}-open-shadow.webp', np.zeros((*near.shape, 3)), shade(cast(k, id, px, few), near, px), q=q)

def look(px=120, samples=64):
    trio(px, samples, os.path.abspath(os.environ.get('TRIO_OUT', '.')), None)

if __name__ == '__main__':
    dict(look=look, fit=fit).get(sys.argv[1] if sys.argv[1:] else '', trio)(*sys.argv[2:])
