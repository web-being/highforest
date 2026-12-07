#!/usr/bin/env python3
"""bake – a High Forest jar traced by light, in passes a page puts together (assets/shot.js).

The jar is the one assets/jar.js draws: the same outline, measured from the shop's photographs, the same
eye (7.5 radii off, a tenth of a radian above level) and the same labels. Here Blender's Cycles follows
the light through glass 0.07 of a radius thick and through the honey, off a brushed gold lid and a glossy
label, in a studio of three lamps. The honey's colours and the lid's are set by eye against the same
photographs (assets/jars/src): nothing here is measured but the outline.

A jar is a body of revolution, so turning it changes one thing only: what the label shows. A page
therefore needs no more than this to show the jar at any turn:

  assets/jars/bake/<id>.webp   the jar with its label unprinted (black): glass, honey, lid, the label's own gloss
  assets/jars/bake/light.webp  the light that falls on the label: a white label, less the black one
  assets/jars/bake/shadow.webp the shadow it casts on the ground
  assets/jars/photo/<id>.webp  the whole jar, label and shadow and all, traced in one piece: the still

and the page adds  body + light × the label's ink at (angle − turn, height).  The first three hold light
as it is, at half strength (twice white fits in them); the still has the tone curve of shot.js applied.

A jar tipped toward the eye shows its lid's top, and that is no turn: the light has to be followed again.
So the body and the light are traced from two eyes more, higher up (TIPS), into bake/<id>-<n>.webp and
bake/light-<n>.webp; between two eyes the page moves each picture over the jar's own shape and fades one
into the other.

The 260 g and 500 g jars are other glasses: upright walls, a square shoulder, a lid as wide as the body. Their
outlines are measured from the shop's photographs of each size, the camera's place worked out from how the
label's edges rise toward the jar's sides (it stood 18 radii off and 2.5 up, for all six). A size given first
bakes that jar instead, into folders of its name: bake/<grams>/, with labels from label/<grams>/ (tools/jars.py).
Each has its seal, a strip of the label's paper from the label over the lid, which is stuck on by hand in a
different place on every jar: it is left off.

  python tools/bake.py [260|500]       all of it (for a larger jar: the passes and the shadow; the stills are of the 130 g jar)
  python tools/bake.py tips            the pictures from the higher eyes only
  python tools/bake.py above [id]      one jar seen from above with no ground under it, into assets/jars/photo/<id>-above.webp: a still for a ring on the page
  python tools/bake.py look [id] [px]  one jar on its ground, small and quick, into the folder given by $BAKE_OUT (or this one), to judge by eye
  python tools/bake.py proof           the three of them so, into tools/proof/: what the page's sum must come to (tools/shot-check.js);
                                       and the first from eyes between two of the baked ones (TIP_PROOFS), which the page has to make up

Needs Python 3.13 with bpy 5 (pip install bpy), numpy and Pillow."""
import atexit, os, re, shutil, sys, tempfile, warnings
from math import atan, atan2, ceil, cos, exp, hypot, pi, radians, sin
import bpy, numpy as np          # bpy first: it brings bmesh and mathutils with it
import bmesh
from mathutils import Vector
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND = sys.argv.pop(1) if sys.argv[1:] and sys.argv[1] in ('260', '500') else '130'    # the jar, by the grams it holds
DIR = '' if KIND == '130' else KIND + '/'                                               # a larger jar's files are in a folder of its own
IDS = {'sunshine': 'sunshine', 'soothing-berry': 'berry', 'grounding-rest': 'rest'}   # a jar, and its name among the tokens

def arc(cx, cy, r, a, b, n=10, ry=None):
    return [(cx + r * cos(radians(a + (b - a) * i / n)), cy + (ry or r) * sin(radians(a + (b - a) * i / n))) for i in range(n + 1)]

# ─── the outline, in radii of the body (assets/jar.js) ───
SPAN = radians(100)               # the label art runs this far either side of its middle
EYE, TIP, FACE = 7.5, .1, .42     # the eye's distance and height (radians above level); the turn the stills are taken at
WALL = .07                        # the glass's thickness
if KIND == '130':
    HT, LID = 1.573, 1.073            # the jar's height; where the lid ends above the base
    LABEL = (.856, .155)              # the label's top and bottom
    LEVEL = 1.0                       # how high the honey stands
    FULL = 1.32                       # how high it stands in a jar shown open: in the neck, where a jar is filled to. The lid hides the neck, so no photograph says; shut, the jar is traced as it was
    FOOT = [(0, .018), (.7, .018), (.72, .005), *arc(.785, .03, .025, -90, 0, 5), (.814, .09), (.835, .1), (.838, .114), (.86, .128), *arc(.975, .16, .025, -90, 0, 5)]
    NECK = [(1, .827), *arc(.86, .859, .14, 0, 91, 12, .09), (.858, 1.005), (.884, 1.013), (.9, 1.029)]
    RIM, IN = .9, .858 - WALL         # the neck's top outside, and the neck inside
    FLOOR, DRAW = .085, .8            # the hollow's floor; where it draws in to the neck
    CAPR, ROUND = 1.002, .04          # the lid: how far out it stands, and the round its top and its foot are turned over on (the photographs show no bead at the foot)
    HW, HH = 1.08, 1.0                # the picture of the jar reaches this far from its middle, in radii at its axis
    TIPS, TW, TH, TPX = (.26, .42), 1.12, 1.3, 440   # the higher eyes; how far their pictures reach (a jar seen from above stands taller in its frame); their pixels to a radius
    TIP_PROOFS = (.18, .34)           # eyes halfway between two the bake stands at: the first is near where a page rests the jar
    SW, SH = 2.7, 1.6                 # the picture of its shadow reaches this far
    PX = 606                          # pixels to a radius: the jar comes out 1100 high
else:
    # height, the lid's foot, the label, where the wall turns into the shoulder; then the eyes and the pictures, as above. A taller jar's
    # higher eyes stand as far over its lid as the 130 g jar's do over its own, and the tallest has one eye more, so that no two of its eyes
    # are farther apart than the 130 g jar's; a page draws it narrower, so it needs fewer pixels to a radius
    HT, LID, LABEL, TURN, HH, TIPS, TW, TH, TIP_PROOFS, SW, SH, PX, TPX = {
        '260': (2.275, 1.79, (1.52, .181), 1.575, 1.42, (.32, .48), 1.12, 1.54, (.21, .4), 3.05, 1.96, 480, 400),
        '500': (3.4, 2.944, (2.335, 1.008), 2.7, 2.08, (.25, .4, .56), 1.18, 2.06, (.175, .325, .48), 3.6, 2.52, 400, 340),
    }[KIND]
    LEVEL = FULL = TURN + .1          # these are filled to the neck
    FOOT = [(0, .03), (.72, .03), (.76, .01), *arc(.85, .15, .15, -90, 0, 10)]
    NECK = [(1, TURN), *arc(.925, TURN, .075, 0, 90, 8), (.87, TURN + .08), (.86, TURN + .1), (.83, TURN + .11), (.83, LID - .06), (.88, LID - .05)]
    RIM, IN = .88, .83 - WALL
    FLOOR, DRAW = .1, TURN - .02
    CAPR, ROUND = .99, .05
    HW = 1.08
MOUTH = HT - .055                 # the rim of the glass, under the lid
ABOVE = .34                       # the eye of the stills taken from above
SCREW = (1.4, .19, 1.25, .038, .026)   # the neck's thread, which the lid hides: where it starts, how far it falls in a turn, its turns, how far it stands out, half its width. No photograph shows it: a twist lid's glass, by eye
SKY = 1.6                         # how bright the card is that the lid's top mirrors: a white thing in the key's light is about 2
STILL, DROP = (1.25, 1.03), .13   # a still reaches this far, from a middle this far below the jar's: a strip of ground shows under it
GAIN = .488                       # the exposure: a white label in the key's light comes out just under white (.92)

# glass and honey as one clear body (honey bends light as glass does, 1.49 to 1.52): up the outside, over the rim,
# down the inside as far as the honey, and across its surface
GLASS = lambda level: [*FOOT, *NECK, *arc((RIM + IN) / 2, MOUTH - (RIM - IN) / 2, (RIM - IN) / 2, 0, 180, 8), *arc(IN - .03, level + .03, .03, 0, -90, 5), (0, level)]
# the honey itself, which takes the light's colour away: the hollow of the glass, a hair inside the clear body
HONEY = lambda level: [(0, FLOOR), *arc(1 - WALL - .09, FLOOR + .09, .09, -90, 0, 6), (1 - WALL, DRAW), *arc(IN, DRAW, 1 - WALL - IN, 0, 90, 10, .08), (IN, level - .004), (0, level - .004)]
SHEET = .012                      # the lid's tin
FLAT = CAPR - ROUND               # its top is flat this far out; its top and its foot are both turned over on the same round
CAP = [(0, HT - .012), (FLAT - .162, HT - .012), (FLAT - .112, HT), (FLAT, HT), *arc(FLAT, HT - ROUND, ROUND, 90, 0), *arc(FLAT, LID + ROUND, ROUND, 0, -90),
       *arc(FLAT, LID + ROUND, ROUND - SHEET, -90, 0), *arc(FLAT, HT - ROUND, ROUND - SHEET, 0, 90), (FLAT - .112, HT - SHEET), (FLAT - .162, HT - 2 * SHEET), (0, HT - 2 * SHEET)]
BAND = [(1.0008, LABEL[1]), (1.004, LABEL[1]), (1.004, LABEL[0]), (1.0008, LABEL[0])]

# honey: what a radius of it takes from red, green and blue; how much light it scatters back, and in what colour
HONEYS = {
    'sunshine':       ((.9, 2.5, 7.5), .35, (1, .6, .2)),
    'soothing-berry': ((1, 2.9, 8), .32, (1, .52, .18)),
    'grounding-rest': ((2.8, 5, 9.5), .25, (1, .5, .2)),
}
GOLD = (.8, .6, .27)

# ─── colours ───
def oklch(l, c, h):
    """An OKLCH colour as linear sRGB. Björn Ottosson, A perceptual color space for image processing (2020):
    https://bottosson.github.io/posts/oklab/#converting-from-linear-srgb-to-oklab (the inverse matrices given there)."""
    a, b = c * cos(radians(h)), c * sin(radians(h))
    l_, m_, s_ = (l + .3963377774 * a + .2158037573 * b) ** 3, (l - .1055613458 * a - .0638541728 * b) ** 3, (l - .0894841775 * a - 1.2914855480 * b) ** 3
    return (4.0767416621 * l_ - 3.3077115913 * m_ + .2309699292 * s_, -1.2684380046 * l_ + 2.6097574011 * m_ - .3413193965 * s_, -.0041960863 * l_ - .7034186147 * m_ + 1.7076147010 * s_)

def token(name):
    m = re.search(rf'--{name}:\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)', open(f'{ROOT}/tokens.css').read())
    return tuple(max(v, 0) for v in oklch(float(m[1]) / 100, float(m[2]), float(m[3])))

encode = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)   # IEC 61966-2-1, the sRGB transfer
decode = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
tone = lambda c: np.where(c <= .8, c, .8 + .2 * (1 - np.exp(-(np.maximum(c, .8) - .8) / .2)))            # highlights roll off into white, as in shot.js

# ─── the scene ───
def lathe(name, pts, mat, closed=False, n=256):
    pts = [p for i, p in enumerate(pts) if not i or abs(p[0] - pts[i - 1][0]) + abs(p[1] - pts[i - 1][1]) > 1e-6]
    bm = bmesh.new()
    rings = [[bm.verts.new((r * sin(2 * pi * j / n), -r * cos(2 * pi * j / n), z)) for j in range(n)] if r > 1e-9 else [bm.verts.new((0, 0, z))] * n for r, z in pts]
    for i in range(len(pts) if closed else len(pts) - 1):
        a, b = rings[i], rings[(i + 1) % len(pts)]
        for j in range(n):
            vs = list(dict.fromkeys([a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]]))    # at the axis a ring is one point
            if len(vs) > 2: bm.faces.new(vs)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    far = max(me.polygons, key=lambda p: p.center.x)             # the face farthest out looks outward, or all of them are inside out
    if far.normal.x < 0: me.flip_normals()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=radians(40))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

def fine(pts, r, step=.006):
    """An outline with its upright stretch at radius r cut into short steps: a thread can be raised there."""
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        n = ceil(abs(b[1] - a[1]) / step) if abs(a[0] - r) < 1e-6 and abs(b[0] - r) < 1e-6 else 1
        out += [(b[0], a[1] + (b[1] - a[1]) * i / n) for i in range(1, n)] + [b]
    return out

def screw(glass, r=RIM):
    """The thread on the neck's glass: one ridge that winds down the outside, let into the glass at both its ends."""
    top, pitch, turns, out, half = SCREW
    ease = lambda t: t * t * (3 - 2 * t)
    for v in glass.data.vertices:
        if abs(hypot(v.co.x, v.co.y) - r) > 1e-4 or not LID - .04 < v.co.z < MOUTH - .05: continue           # the neck's outer wall
        a = atan2(v.co.x, -v.co.y) % (2 * pi)
        ways = [a + 2 * pi * n for n in range(ceil(turns) + 1) if a + 2 * pi * n <= 2 * pi * turns]           # how far round the thread has come where it passes this side of the neck
        up = max((exp(-((v.co.z - top + pitch * w / (2 * pi)) / half) ** 2) * ease(min(w / .6, 1)) * ease(min((2 * pi * turns - w) / .6, 1)) for w in ways), default=0)
        v.co.x *= 1 + out * up / r; v.co.y *= 1 + out * up / r
    glass.data.update()

def material(name):
    m = bpy.data.materials.new(name)
    with warnings.catch_warnings(): warnings.simplefilter('ignore'); m.use_nodes = True
    m.node_tree.nodes.clear()
    new = lambda kind, **inputs: [n := m.node_tree.nodes.new('ShaderNode' + kind), [setattr(n.inputs[k], 'default_value', v) for k, v in inputs.items()]][0]
    return m, new, m.node_tree.links.new, new('OutputMaterial')

rgba = lambda c: (*c, 1)

RISE = (HT - 1.573) / 2            # the studio was set up about the 130 g jar: about a taller one it stands this much higher, to be about its middle too

def lamp(name, at, size, power, colour=(1, 1, 1), to=(0, 0, HT / 2)):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape, l.size, l.size_y, l.energy, l.color = 'RECTANGLE', size[0], size[1], power, colour
    ob = bpy.data.objects.new(name, l)
    ob.location = at = (at[0], at[1], at[2] + RISE)
    ob.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    ob.visible_camera = False
    bpy.context.scene.collection.objects.link(ob)
    return ob

def build(level=LEVEL, threaded=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'METAL' if sys.platform == 'darwin' else 'OPTIX'
        prefs.get_devices()
        for d in prefs.devices: d.use = d.type != 'CPU'
        s.cycles.device = 'GPU'
    except Exception: s.cycles.device = 'CPU'
    c = s.cycles
    c.use_adaptive_sampling, c.seed = False, 7            # the same paths in every pass, so that one pass can be taken from another
    c.max_bounces = c.transmission_bounces = c.transparent_max_bounces = 24
    c.glossy_bounces, c.diffuse_bounces, c.volume_bounces = 8, 4, 8
    c.sample_clamp_indirect = 12
    c.film_transparent_glass = False
    s.render.film_transparent = True
    s.render.image_settings.file_format, s.render.image_settings.color_mode, s.render.image_settings.color_depth = 'OPEN_EXR', 'RGBA', '32'

    # glass: clear, and no bar to a lamp looked for from inside (Cycles would have the honey lit by chance alone)
    glass, new, link, out = material('glass')
    mix = new('MixShader')
    link(new('LightPath').outputs['Is Shadow Ray'], mix.inputs[0])
    link(new('BsdfGlass', IOR=1.5, Roughness=0).outputs[0], mix.inputs[1]); link(new('BsdfTransparent').outputs[0], mix.inputs[2])
    link(mix.outputs[0], out.inputs['Surface'])

    honey, new, link, out = material('honey')
    both = new('AddShader')
    link(new('VolumeAbsorption').outputs[0], both.inputs[0]); link(new('VolumeScatter', Anisotropy=.5).outputs[0], both.inputs[1])
    link(both.outputs[0], out.inputs['Volume'])

    # the lid: lacquered tin, brushed round. Its grain is a fine bump that runs with the brush
    gold, new, link, out = material('gold')
    skin = new('BsdfPrincipled', Metallic=1, Roughness=.36, Anisotropic=.5, **{'Base Color': rgba(GOLD), 'Coat Weight': .15, 'Coat Roughness': .2})
    run = new('Tangent'); run.direction_type, run.axis = 'RADIAL', 'Z'
    link(run.outputs[0], skin.inputs['Tangent'])
    where = new('TexCoord')
    def streaks(scale, across, **noise):          # noise drawn out round the lid, as a brush leaves it
        place = new('Mapping'); place.inputs['Scale'].default_value = (across, across, scale)
        link(where.outputs['Object'], place.inputs['Vector'])
        n = new('TexNoise', **noise)
        link(place.outputs[0], n.inputs['Vector'])
        return n.outputs['Factor']
    bump = new('Bump', Strength=.05, Distance=.003)
    link(streaks(40, 1, Scale=4, Detail=5, Roughness=.65), bump.inputs['Height']); link(bump.outputs[0], skin.inputs['Normal'])
    sheen = new('Math'); sheen.operation = 'MULTIPLY_ADD'
    sheen.inputs[1].default_value, sheen.inputs[2].default_value = .16, .25        # here duller, there brighter: .25 to .41
    link(streaks(25, .3, Scale=5, Detail=3, Roughness=.6), sheen.inputs[0]); link(sheen.outputs[0], skin.inputs['Roughness'])
    link(skin.outputs[0], out.inputs['Surface'])

    paper, new, link, out = material('paper')
    sheet = new('BsdfPrincipled', Roughness=.38)
    art = new('TexImage'); art.extension = 'REPEAT'
    link(sheet.outputs[0], out.inputs['Surface'])

    ground, new, link, out = material('ground')
    link(new('BsdfPrincipled', Roughness=.7).outputs[0], out.inputs['Surface'])

    jar = [lathe('glass', fine(GLASS(level), RIM) if threaded else GLASS(level), glass), lathe('honey', HONEY(level), honey), lathe('lid', CAP, gold), lathe('label', BAND, paper, closed=True)]
    if threaded: screw(jar[0])
    me = jar[3].data
    uv = me.uv_layers.new(name='round')
    for p in me.polygons:      # the label unrolled: once round the jar from the back, its foot at the bottom
        at = [me.vertices[me.loops[l].vertex_index].co for l in p.loop_indices]
        angs = [atan2(v.x, -v.y) for v in at]
        seam = max(angs) - min(angs) > pi
        for l, v, a in zip(p.loop_indices, at, angs): uv.data[l].uv = ((a + 2 * pi * (seam and a < 0)) / (2 * pi) + .5, (v.z - LABEL[1]) / (LABEL[0] - LABEL[1]))

    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60)
    me = bpy.data.meshes.new('floor'); bm.to_mesh(me); bm.free(); me.materials.append(ground)
    floor = bpy.data.objects.new('floor', me)
    s.collection.objects.link(floor)

    # the studio: a softbox high to the left, a strip to the right, a lamp behind to shine through the honey, a card in front
    lamp('key', (-4.6, -4.4, 4.6), (3.4, 4.6), 1000)
    lamp('strip', (4.4, -1.6, 1.6), (.7, 5.5), 300, (.96, .98, 1))
    back = lamp('back', (1.6, 5.2, 3.4), (4, 3), 700, (1, .97, .92))
    lamp('card', (.6, -6.5, .9), (6, 2.6), 100)
    # a pale card behind, for mirrors only: what the lid's top shows an eye that looks down on it (see aim)
    sky, new, link, out = material('sky')
    link(new('Emission', Strength=float(os.environ.get('BAKE_SKY', SKY))).outputs[0], out.inputs['Surface'])
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=7)
    me = bpy.data.meshes.new('sky'); bm.to_mesh(me); bm.free(); me.materials.append(sky)
    card = bpy.data.objects.new('sky', me)
    card.location, card.rotation_euler = (0, 9, 4 + RISE), (radians(90), 0, 0)
    card.visible_camera = card.visible_diffuse = card.visible_transmission = card.visible_volume_scatter = card.visible_shadow = False
    s.collection.objects.link(card)
    s.world = bpy.data.worlds.new('room')
    with warnings.catch_warnings(): warnings.simplefilter('ignore'); s.world.use_nodes = True

    eye = bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
    eye.data.sensor_fit = 'VERTICAL'
    s.collection.objects.link(eye); s.camera = eye
    tmp = tempfile.mkdtemp()
    atexit.register(shutil.rmtree, tmp, True)
    return aim(dict(s=s, jar=jar, floor=floor, honey=honey, sheet=sheet, art=art, paper=paper, ground=ground, eye=eye, back=back, card=card, tmp=tmp))

def aim(k, tip=TIP):
    """The eye `tip` radians above level, as far off as ever, looking at the jar's middle. From above, the lid's
    flat top is a mirror, and what it showed was the back lamp, burnt out to white: for a raised eye that lamp
    is kept out of mirrors (it still shines through the honey) and a pale card stands there in its place. The
    first eye is level with the lid's top and sees none of it; for that eye the studio is as it always was."""
    k['back'].visible_glossy, k['card'].hide_render = tip == TIP, tip == TIP
    k['eye'].location = (0, -EYE * cos(tip), HT / 2 + EYE * sin(tip))
    k['eye'].rotation_euler = (Vector((0, 0, HT / 2)) - k['eye'].location).to_track_quat('-Z', 'Y').to_euler()
    return k

def stand(k, id, room):
    """Jar `id` in a room of the colour `room` (linear sRGB): its floor, and the dim air about it."""
    take, back, hue = HONEYS[id]
    n = k['honey'].node_tree.nodes
    ab, sc = n['Volume Absorption'], n['Volume Scatter']
    most = max(take)
    ab.inputs['Color'].default_value, ab.inputs['Density'].default_value = rgba([1 - t / most for t in take]), most
    sc.inputs['Color'].default_value, sc.inputs['Density'].default_value = rgba(hue), back
    k['ground'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgba(room)
    bg = k['s'].world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value, bg.inputs['Strength'].default_value = rgba(room), .9

def ink(k, what):
    """The label's print: 'black', 'white', or a jar's id for its own art, turned to FACE."""
    base, links = k['sheet'].inputs['Base Color'], k['paper'].node_tree.links
    for l in list(base.links): links.remove(l)
    if what in ('black', 'white'): base.default_value = rgba([what == 'white'] * 3); return
    art = Image.open(f'{ROOT}/assets/jars/label/{DIR}{what}.webp').convert('RGB')
    w, h = art.size
    plain = art.getpixel((w - 2, h // 2))                       # past the art the label is its plain colour, as at the art's own end
    full = round(w * pi / SPAN)                                 # the whole way round, at the art's own scale
    sheet = Image.new('RGB', (full, h), plain)
    edge = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / (.05 / (2 * SPAN) * w), 0, 1)
    fade = Image.fromarray(np.tile((edge * edge * (3 - 2 * edge) * 255).astype(np.uint8), (h, 1)))
    sheet.paste(art, (round(full * (.5 + FACE / (2 * pi)) - w / 2), 0), fade)
    path = f"{k['tmp']}/{what}.png"; sheet.save(path)
    k['art'].image = bpy.data.images.load(path)
    links.new(k['art'].outputs['Color'], base)

def reach(tip):
    """How far the jar reaches from its middle, across and up, for an eye `tip` above level: on the plane through its middle that faces the eye (assets/shot.js draws on that plane)."""
    e, up = np.array([0, EYE * sin(tip), EYE * cos(tip)]), np.array([0, cos(tip), -sin(tip)])
    a = np.linspace(0, 2 * pi, 181)
    far = [0, 0]
    for r, z in [*FOOT, *NECK, *CAP, *BAND]:
        p = np.stack([r * np.sin(a), np.full_like(a, z - HT / 2), r * np.cos(a)], 1)
        s = e + (p - e) * (EYE * EYE / ((e - p) @ e))[:, None]
        far = [max(far[0], np.abs(s[:, 0]).max()), max(far[1], np.abs(s @ up).max())]
    return far

def shoot(k, name, half, px, samples, denoise=True, drop=0):
    """The picture that reaches `half` (radii, across and up) from a point `drop` below the jar's middle, at px pixels to a radius: light as it is, alpha last."""
    s = k['s']
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round(2 * half[0] * px), round(2 * half[1] * px), 100
    k['eye'].data.angle = 2 * atan(half[1] / EYE)
    k['eye'].data.shift_y = -drop / (2 * half[1])                # in heights of the picture; the eye stays where it is, so nothing but the frame moves
    s.cycles.samples, s.cycles.use_denoising = samples, denoise
    s.render.filepath = f"{k['tmp']}/{name}.exr"
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(s.render.filepath)
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32)
    im.pixels.foreach_get(a)
    bpy.data.images.remove(im)
    return a.reshape(s.render.resolution_y, s.render.resolution_x, 4)[::-1]

def seen(k, jar=True, floor=False):
    for ob in k['jar']: ob.visible_camera = jar
    k['floor'].visible_camera = k['floor'].is_shadow_catcher = floor

def straight(a):
    """Colour not yet multiplied by its alpha; where there is next to none, the colour of the nearest pixel that has some."""
    rgb, al = a[..., :3] / np.maximum(a[..., 3:], 1e-4), a[..., 3]
    ok = al > .5
    for _ in range(6):      # bleed outward, so that a picture scaled down draws no dark rim
        pad = np.pad(np.where(ok[..., None], rgb, 0), ((1, 1), (1, 1), (0, 0))), np.pad(ok, 1).astype(np.float32)
        tot = sum(pad[0][1 + dy:pad[0].shape[0] - 1 + dy, 1 + dx:pad[0].shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        cnt = sum(pad[1][1 + dy:pad[1].shape[0] - 1 + dy, 1 + dx:pad[1].shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        new = ~ok & (cnt > 0)
        rgb = np.where(new[..., None], tot / np.maximum(cnt, 1)[..., None], rgb)
        ok = ok | new
    return np.where(ok[..., None], rgb, 0), al

def save(path, rgb, al=None, q=90):
    """A picture of light as a file: its quality q, or with no q every pixel as it is."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    px = [np.clip(encode(np.clip(rgb, 0, 1)), 0, 1)] + ([al[..., None]] if al is not None else [])
    Image.fromarray((np.concatenate(px, -1) * 255 + .5).astype(np.uint8)).save(path, **(dict(quality=q) if q else dict(lossless=True)), method=6, exact=True)
    print(f'  {os.path.relpath(path, ROOT)}  {os.path.getsize(path) / 1024:.0f} KB')

def over(top, under):   # both multiplied by their alpha
    return top + under * (1 - top[..., 3:])

def fade(a, edge):
    """A shadow let go of before its picture ends: from `edge` of the way in (of half the picture, each way) to nothing at the frame, where a lamp behind would carry it on."""
    ramp = lambda n: (lambda t: t * t * (3 - 2 * t))(np.clip((n / 2 - abs(np.arange(n) + .5 - n / 2)) / (edge * n / 2), 0, 1))
    return a * ramp(a.shape[0]).reshape(-1, *[1] * (a.ndim - 1)) * ramp(a.shape[1]).reshape(1, -1, *[1] * (a.ndim - 2))

def whole(k, id, px, samples, half=(HW, HH)):
    """The jar with its label on, traced in one piece and set before its own ground, as it stands on the page."""
    room = token(f'flood-{IDS[id]}')
    stand(k, id, room); ink(k, id); seen(k)
    a = shoot(k, 'whole', half, px, samples)
    return tone(a[..., :3] * float(os.environ.get('BAKE_GAIN', GAIN))) + np.array(room) * (1 - a[..., 3:])

def look(id='sunshine', px=260, samples=160):
    save(f"{os.path.abspath(os.environ.get('BAKE_OUT', '.'))}/look-{id}.png", whole(build(), id, int(px), int(samples)), q=None)

def proof(px=240, samples=512):
    """What assets/shot.js must come to when it puts the passes together: tools/shot-check.js holds it to these."""
    k = build()
    for id in IDS: save(f'{ROOT}/tools/proof/{DIR}{id}.webp', whole(k, id, px, samples), q=None)
    first = next(iter(IDS))
    for n, tip in enumerate(TIP_PROOFS, 1): save(f'{ROOT}/tools/proof/{DIR}{first}-tipped-{n}.webp', whole(aim(k, tip), first, px, samples, (TW, TH)), q=None)

def passes(k, half, px, samples, tip=TIP):
    """From where the eye stands: each jar's body with its label unprinted, and the light that falls on the label."""
    assert all(r + .01 < h for r, h in zip(reach(tip), half)), f'from {tip} the jar reaches {reach(tip)}: its picture, {half}, does not hold it'
    bodies = {}
    for id, name in IDS.items():
        stand(k, id, token(f'flood-{name}')); ink(k, 'black'); seen(k)
        bodies[id] = shoot(k, id, half, px, samples)
    # the light on the label: white less black, taken before any smoothing so that all else cancels to the last ray
    first = next(iter(IDS))
    stand(k, first, token(f'flood-{IDS[first]}'))
    ink(k, 'black'); dark = shoot(k, 'dark', half, px, samples, denoise=False)
    ink(k, 'white'); white = shoot(k, 'white', half, px, samples, denoise=False)
    return bodies, np.maximum(white[..., :3] - dark[..., :3], 0)

def keep(bodies, light, tag=''):
    for id, a in bodies.items():
        rgb, al = straight(a)
        save(f'{ROOT}/assets/jars/bake/{DIR}{id}{tag}.webp', rgb * GAIN / 2, al)
    save(f'{ROOT}/assets/jars/bake/{DIR}light{tag}.webp', light * GAIN / 2)

def tips(samples=1536, k=None):
    k = k or build()
    for n, tip in enumerate(TIPS, 1): keep(*passes(aim(k, tip), (TW, TH), TPX, int(samples), tip), f'-{n}')
    aim(k)

def bake(samples=1536):
    k = build()
    day = token('color-paper')
    bodies, light = passes(k, (HW, HH), PX, samples)
    print(f'a white label in the key\'s light comes out at {np.percentile(light[light.sum(-1) > .05], 97) * GAIN:.3f}')
    keep(bodies, light)
    tips(samples, k)
    seen(k, jar=False, floor=True)
    shade = fade(shoot(k, 'shadow', (SW, SH), PX // 4, samples // 4)[..., 3], .35)
    save(f'{ROOT}/assets/jars/bake/{DIR}shadow.webp', decode(np.repeat(shade[..., None], 3, -1)), q=80)     # its numbers as they are: how dark, not a colour
    if DIR: return
    # the stills: each jar whole, in a room of daylight, on its shadow
    for id in IDS:
        stand(k, id, day); ink(k, id); seen(k)
        a = shoot(k, 'still-' + id, STILL, 480, samples, drop=DROP)
        seen(k, jar=False, floor=True)
        sh = fade(shoot(k, 'still-shadow', STILL, 480, samples // 4, drop=DROP)[..., 3:], .14)
        seen(k)
        a = over(np.concatenate([tone(a[..., :3] * GAIN), a[..., 3:]], -1), np.concatenate([np.zeros_like(a[..., :3]), sh], -1))
        rgb, al = straight(a)
        save(f'{ROOT}/assets/jars/photo/{id}.webp', rgb, al)

def above(id='sunshine', samples=1536):
    """One jar from above, in a room of daylight, cut close and with no ground under it."""
    k = aim(build(), ABOVE)
    stand(k, id, token('color-paper')); ink(k, id); seen(k)
    a = shoot(k, 'above', (TW, TH), 480, int(samples))
    ys, xs = np.nonzero(a[..., 3] > .004)
    a = a[max(ys.min() - 2, 0):ys.max() + 3, max(xs.min() - 2, 0):xs.max() + 3]
    save(f'{ROOT}/assets/jars/photo/{id}-above.webp', *straight(np.concatenate([tone(a[..., :3] * GAIN), a[..., 3:]], -1)))

if __name__ == '__main__':
    dict(look=look, proof=proof, tips=tips, above=above).get(sys.argv[1] if sys.argv[1:] else '', bake)(*sys.argv[2:])
