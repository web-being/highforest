#!/usr/bin/env python3
"""bake – a High Forest jar traced by light, in passes a page puts together (assets/shot.js).

The jar is the one assets/jar.js draws: the same outline, measured from the shop's photographs, the same
eye (7.5 radii off, a tenth of a radian above level) and the same labels. Here Blender's Cycles follows
the light through glass 0.07 of a radius thick and through the honey, off a brushed gold lid and a glossy
label, in a studio of three lamps. The lid's colours are set by eye against the same photographs
(assets/jars/src); each blend's honey is fitted to the look the shop's photographs give it (fit).

A jar is a body of revolution, so turning it changes only what turns with it: what the label shows (and
the label's seal and the lid's lugs, below). A page therefore needs no more than this to show the jar at any turn:

  assets/jars/bake/<id>.webp   the jar with its label unprinted (black): glass, honey, lid, the label's own gloss
  assets/jars/bake/light.webp  the light that falls on the label and on its seal: a white label, less the black one
  assets/jars/bake/sheen.webp  the seal's own gloss, which for the label the body holds: the black seal alone
  assets/jars/bake/shadow.webp the shadow it casts on the ground: how dark
  assets/jars/bake/shadow-<id>.webp  and how much of the light the ground keeps there, red, green and blue, halved (a caustic keeps more than all)
  assets/jars/photo/<id>.webp  the whole jar, label and shadow and all, traced in one piece: the still

and the page adds  body + light × the label's ink at (angle − turn, height).  The first four hold light
as it is, at half strength (twice white fits in them); the still has the tone curve of shot.js applied.

The label goes the whole way round, the shop's Nutrition Facts on its back (tools/labels.py), and from its top edge
a strip of its paper, the seal, runs up the glass, round the lid's edge and onto its top: in the shop's photographs
always at the same place against the name (SEAL). The seal turns with the label, so it is no part of the body: the
page draws it as ink on light, as it does the label, and adds its gloss (sheen.webp). For those the label's paper is
laid over all the seal could cover, a sleeve on the label's cylinder from its top edge round the lid's edge and on
across the top (SLEEVE), and taken white less black with the label, and black alone. The eye alone sees the sleeve: it hides the glass and honey behind it, so the light
there is the paper's own, and it takes no light from anything else. The lid is a twist cap, its skirt's foot pressed in
at a few places round (its lugs, DENTS): they turn with the jar as well, so the body is traced without them, and the
page lifts the picture of the skirt's foot where each one stands, as far as the lug lifts it. Every other picture of
this jar, here and in tools/trio.py and tools/cup.py, has them.

A jar tipped toward the eye shows its lid's top, and that is no turn: the light has to be followed again.
So the body, the light and the sheen are traced from two eyes more, higher up (TIPS), into bake/<id>-<n>.webp,
bake/light-<n>.webp and bake/sheen-<n>.webp; between two eyes the page moves each picture over the jar's own
shape and fades one into the other.

The 260 g and 500 g jars are other glasses: upright walls, a square shoulder, a lid as wide as the body. Their
outlines are measured from the shop's photographs of each size, the camera's place worked out from how the
label's edges rise toward the jar's sides (it stood 18 radii off and 2.5 up, for all six). A size given first
bakes that jar instead, into folders of its name: bake/<grams>/, with labels from label/<grams>/ (tools/jars.py).

  python tools/bake.py [260|500]       all of it (for a larger jar: the passes and the shadow; the stills are of the 130 g jar)
  python tools/bake.py tips            the pictures from the higher eyes only
  python tools/bake.py stills          the stills only
  python tools/bake.py above [id]      one jar seen from above with no ground under it, into assets/jars/photo/<id>-above.webp: a still for a ring on the page
  python tools/bake.py look [id] [px]  one jar on its ground, small and quick, into the folder given by $BAKE_OUT (or this one), to judge by eye
  python tools/bake.py [260|500] fit   the honeys fitted to the look of the shop's photographs (LOOK), in that size of jar
  python tools/bake.py proof           the three of them so, into tools/proof/: what the page's sum must come to (tools/shot-check.js);
                                       the three turned to BACK, the panel on their backs to the eye;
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
EYE, TIP, FACE = 7.5, .1, .42     # the eye's distance and height (radians above level); the turn the stills are taken at
BACK = 1.75                       # a turn that brings every label's panel round to the eye
WIDE = 1.004                      # the label's outer face; its seal lies on a cylinder as wide, and on the lid's top
STRIP, TAB = .223, .35            # the seal: half its width, as an angle round the jar; how far it reaches onto the lid's top, radii
# Where each label's seal has its middle, radians from the art's middle: in the shop's photographs of the 260 g and 500 g Sunshine and
# Grounding Rest jars (assets/jars/src) the strip runs from 3.0 degrees short of where the name's first letter begins to 22.6 past it
# (the four within 2.5), so on each label here 9.8 degrees past that letter, read off its art. One place for all
SEAL = {'130': (-.494, -.475, -.540), '260': (-.895, -.753, -.835), '500': (-.860, -.709, -.733)}
MARGIN = .04                      # the seal is the label's paper carried on up: in each column, the print of the label's top margin this far down it
# The lid's lugs: its skirt's foot pressed in at DENTS places evenly round. The shop's photographs show one across the face of each lid and
# never two, where with five a second would stand in plain view in two of them (the 130 g Soothing Berry and Grounding Rest); in the four
# that show one it stands from 19 degrees one side of the label's middle to 27 the other, and LUG is their mean. Each is DENT[0] across,
# its ends sloping over DENT[1] (radians); its foot is lifted DENT[2] and pressed in DENT[3], the press dying out DENT[4] up the skirt (radii).
# All read off those photographs (the four, and two of the lid alone, 2026-12-07) but how far in, which none shows face on: that is by eye
DENTS, LUG, DENT = 4, .1, (radians(20), radians(4), .012, .02, .05)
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
    TW, TH, TPX = 1.12, 1.3, 440      # how far the higher eyes' pictures reach (a jar seen from above stands taller in its frame); their pixels to a radius
    SW, SH = 2.7, 1.6                 # the picture of its shadow reaches this far
    PX = 606                          # pixels to a radius: the jar comes out 1100 high
else:
    # height, the lid's foot, the label, where the wall turns into the shoulder; then the pictures, as above (a page draws a taller jar
    # narrower, so it needs fewer pixels to a radius)
    HT, LID, LABEL, TURN, HH, TW, TH, SW, SH, PX, TPX = {
        '260': (2.275, 1.79, (1.52, .181), 1.575, 1.42, 1.12, 1.54, 3.05, 1.96, 480, 400),
        '500': (3.4, 2.944, (2.335, 1.008), 2.7, 2.08, 1.18, 2.06, 3.6, 2.52, 400, 340),
    }[KIND]
    LEVEL = FULL = TURN + .1          # these are filled to the neck
    FOOT = [(0, .03), (.72, .03), (.76, .01), *arc(.85, .15, .15, -90, 0, 10)]
    NECK = [(1, TURN), *arc(.925, TURN, .075, 0, 90, 8), (.87, TURN + .08), (.86, TURN + .1), (.83, TURN + .11), (.83, LID - .06), (.88, LID - .05)]
    RIM, IN = .88, .83 - WALL
    FLOOR, DRAW = .1, TURN - .02
    CAPR, ROUND = .99, .05
    HW = 1.08
# Every jar is seen from the 130 g jar's eyes, in the same studio about its middle: side by side at one eye they are one photograph of
# three jars. From those eyes a taller jar shows less of its lid's top, as a camera there would see it
TIPS = (.22, .42)                 # the higher eyes: the first where a page rests every jar (assets/shot.js, KINDS rest), so that at rest one eye's pictures stand alone
TIP_PROOFS = (.16, .32)           # eyes halfway between two the bake stands at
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
BAND = [(1.0008, LABEL[1]), (WIDE, LABEL[1]), (WIDE, LABEL[0]), (1.0008, LABEL[0])]
# the seal goes over the lid's edge on the edge's own round, as paper stuck on it does; SLEEVE is all it could cover: up from the label, round
# the edge and on across the top, a hair over the lid
OVER = [(WIDE - ROUND + ROUND * cos(radians(a)), HT + .002 - ROUND + ROUND * sin(radians(a))) for a in range(0, 91, 10)]
SLEEVE = [(WIDE, LABEL[0]), *OVER, (WIDE - TAB, HT + .002)]

# The look of each blend's honey as the owner photographed the jars (2026-12-07, the three 500 g jars side by side on white; not in the repo):
# the median sRGB of the honey just over the label, where the page shows it, for Sunshine (a clear orange amber) and Soothing Berry (paler,
# yellower, creamed); for Grounding Rest, very dark brown, of the honey under the label, as over it the glass mirrors the room. The shop's
# own photographs show other batches: the 130 g jars darker (Sunshine (68, 29, 3)), the 500 g ones lighter and redder
LOOK = {'sunshine': (90, 43, 13), 'soothing-berry': (136, 113, 55), 'grounding-rest': (47, 33, 19)}
MURK = 20                         # the most a radius of honey may scatter back: past this it reads as paint
# what the 130 g jar's honey comes to, as `fit` leaves it there: a larger jar's is made to come to the same (through its own glass), so that
# the page shows one honey
SAME = {'sunshine': (90, 43, 20), 'soothing-berry': (124, 96, 55), 'grounding-rest': (47, 33, 14)}
# honey: what a radius of it takes from red, green and blue; how much light it scatters back, and in what colour. Each blend's own, as
# `fit` makes it (python tools/bake.py [260|500] fit, 2026-12-07), the same at rest and from the highest eye: in the 130 g jar its honey
# just over the label comes out at Sunshine (90, 43, 19) and Grounding Rest (46, 32, 15), the photograph's (LOOK) within a few of 255,
# and Soothing Berry (118, 96, 55),
# as light and as yellow as this studio lets it come (it scatters all MURK allows); in the larger jars at the same (SAME). Not physical:
# in a dark room a honey shows its colour only by what it sends back, so these scatter more than clear honey does, and a honey that
# scatters is lighter the more of it there is, so each size has its own numbers for one look
HONEYS = {
    '130': {
        'sunshine':       ((.659, 4.739, 30), 2.201, (1, 1, 1)),
        'soothing-berry': ((3.552, 7.54, 30), 20, (1, 1, 1)),
        'grounding-rest': ((2.254, 4.909, 17.26), 1.461, (1, 1, 1)),
    },
    '260': {
        'sunshine':       ((1.048, 5.579, 24.67), 2.06, (1, 1, 1)),
        'soothing-berry': ((2.786, 6.558, 24.26), 12.784, (1, 1, 1)),
        'grounding-rest': ((2.471, 4.663, 22.16), 1.07, (1, 1, 1)),
    },
    '500': {
        'sunshine':       ((1.572, 5.521, 22.27), 2.435, (1, 1, 1)),
        'soothing-berry': ((2.903, 6.816, 25.23), 17.086, (1, 1, 1)),
        'grounding-rest': ((2.787, 4.512, 18.58), 1.199, (1, 1, 1)),
    },
}[KIND]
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
    strip, new, link, out = material('seal')       # the same paper, printed as the label's top margin (ink)
    link(new('BsdfPrincipled', Roughness=.38).outputs[0], out.inputs['Surface'])
    margin = new('TexImage'); margin.extension = 'REPEAT'

    ground, new, link, out = material('ground')
    link(new('BsdfPrincipled', Roughness=.7).outputs[0], out.inputs['Surface'])

    jar = [lathe('glass', fine(GLASS(level), RIM) if threaded else GLASS(level), glass), lathe('honey', HONEY(level), honey), lathe('lid', fine(CAP, CAPR, .01), gold, n=1024), lathe('label', BAND, paper, closed=True)]
    # the lid's lugs are a shape it takes (press, seen), pressed in unless asked otherwise, so that every picture of this jar has them: its
    # skirt in short steps and fine round, for a press that stays at the foot
    jar[2].shape_key_add(name='plain'); jar[2].shape_key_add(name='lugs').value = 1
    press(jar[2], FACE)
    if threaded: screw(jar[0])
    me = jar[3].data
    uv = me.uv_layers.new(name='round')
    for p in me.polygons:      # the label unrolled: once round the jar from the back, its foot at the bottom
        at = [me.vertices[me.loops[l].vertex_index].co for l in p.loop_indices]
        angs = [atan2(v.x, -v.y) for v in at]
        seam = max(angs) - min(angs) > pi
        for l, v, a in zip(p.loop_indices, at, angs): uv.data[l].uv = ((a + 2 * pi * (seam and a < 0)) / (2 * pi) + .5, (v.z - LABEL[1]) / (LABEL[0] - LABEL[1]))

    seal, sleeve = sealing(strip), lathe('sleeve', SLEEVE, strip)
    seal.hide_render = sleeve.hide_render = True                 # shown only where they are asked for (seen, passes)
    # the sleeve is for the eye alone: it shades nothing and stops no light, so the honey glows under the label as it does without it
    sleeve.visible_diffuse = sleeve.visible_glossy = sleeve.visible_transmission = sleeve.visible_volume_scatter = sleeve.visible_shadow = False

    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60)
    me = bpy.data.meshes.new('floor'); bm.to_mesh(me); bm.free(); me.materials.append(ground)
    floor = bpy.data.objects.new('floor', me)
    s.collection.objects.link(floor)

    # the studio: a softbox high to the left, a strip to the right, a lamp behind to shine through the honey, a card in front
    lamp('key', (-4.6, -4.4, 4.6), (3.4, 4.6), 1000)
    lamp('strip', (4.4, -1.6, 1.6), (.7, 5.5), 300, (.96, .98, 1))
    back = lamp('back', (1.6, 5.2, 3.4), (4, 3), 700, (1, .97, .92))
    front = lamp('card', (.6, -6.5, .9), (6, 2.6), 100)
    # a pale card behind, for mirrors only: what the lid's top shows an eye that looks down on it
    sky, new, link, out = material('sky')
    link(new('Emission', Strength=float(os.environ.get('BAKE_SKY', SKY))).outputs[0], out.inputs['Surface'])
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=7)
    me = bpy.data.meshes.new('sky'); bm.to_mesh(me); bm.free(); me.materials.append(sky)
    card = bpy.data.objects.new('sky', me)
    card.location, card.rotation_euler = (0, 9, 4 + RISE), (radians(90), 0, 0)
    card.visible_camera = card.visible_diffuse = card.visible_transmission = card.visible_volume_scatter = card.visible_shadow = False
    # From above, the lid's flat top is a mirror, and what it showed was the back lamp, burnt out to white: that lamp is kept out of every
    # mirror (it still shines through the honey) and the card stands there in its place, for every eye
    back.visible_glossy = False
    s.collection.objects.link(card)
    s.world = bpy.data.worlds.new('room')
    with warnings.catch_warnings(): warnings.simplefilter('ignore'); s.world.use_nodes = True

    # the card in front lights the jar but is not seen in its glass: there it lay over the honey of the tall jar as a grey veil, 54 of 255
    lit = bpy.data.collections.new('lit by the card')
    for ob in s.collection.objects:
        if ob.type == 'MESH' and ob is not jar[0]: lit.objects.link(ob)
    front.light_linking.receiver_collection = lit

    eye = bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
    eye.data.sensor_fit = 'VERTICAL'
    s.collection.objects.link(eye); s.camera = eye
    tmp = tempfile.mkdtemp()
    atexit.register(shutil.rmtree, tmp, True)
    return aim(dict(s=s, jar=jar, floor=floor, honey=honey, sheet=sheet, art=art, paper=paper, strip=strip, margin=margin, seal=seal, sleeve=sleeve, ground=ground, eye=eye, back=back, card=card, tmp=tmp))

def sealing(mat, n=24):
    """The seal at the front: up from the label's top edge on the label's cylinder, round the lid's edge (OVER), then straight on across
    the top as far as TAB in from the lid's edge. Paper keeps its width, so it is as wide across everywhere as where it leaves the label."""
    xs = np.linspace(-1, 1, n + 1) * WIDE * sin(STRIP)
    rows = [[(x, -(r * r - x * x) ** .5, z) for x in xs] for r, z in [(WIDE, LABEL[0]), *OVER]] + [[(x, TAB - WIDE, HT + .002) for x in xs]]
    bm = bmesh.new()
    vs = [[bm.verts.new(p) for p in row] for row in rows]
    for a, b in zip(vs, vs[1:]):
        for i in range(n): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i])).smooth = True
    me = bpy.data.meshes.new('seal'); bm.to_mesh(me); bm.free(); me.materials.append(mat); me.uv_layers.new(name='round')
    ob = bpy.data.objects.new('seal', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

def press(lid, turn):
    """The lid's lugs, pressed in where they stand with the label turned to `turn`: a shape it takes (seen). The lid itself never turns,
    so that the grain of its brushing stays where the body's pictures have it."""
    key = lid.data.shape_keys.key_blocks
    co = np.empty(len(key['plain'].data) * 3, np.float32)
    key['plain'].data.foreach_get('co', co)
    x, y, z = co.reshape(-1, 3).T
    off = (np.arctan2(x, -y) - turn - LUG + pi / DENTS) % (2 * pi / DENTS) - pi / DENTS          # from the nearest lug's middle
    ease = lambda t: t * t * (3 - 2 * t)
    w = ease(np.clip((DENT[0] / 2 - np.abs(off)) / DENT[1], 0, 1)) * ease(np.clip(1 - (z - LID) / DENT[4], 0, 1))
    s = 1 - DENT[3] * w / np.maximum(np.hypot(x, y), 1e-6)
    key['lugs'].data.foreach_set('co', np.stack([x * s, y * s, z + DENT[2] * w], 1).ravel())

def aim(k, tip=TIP):
    """The eye `tip` radians above level, as far off as ever, looking at the jar's middle. The studio is the same at every eye, so that a
    page moving from one eye's pictures to the next sees one jar in one light (build: the back lamp in no mirror, the pale card in them)."""
    k['eye'].location = (0, -EYE * cos(tip), HT / 2 + EYE * sin(tip))
    k['eye'].rotation_euler = (Vector((0, 0, HT / 2)) - k['eye'].location).to_track_quat('-Z', 'Y').to_euler()
    return k

def pour(k, id, honey=None):
    """Honey `id` in the jar, as HONEYS has it, or as `honey` (what a radius takes, how much it scatters back, in what colour)."""
    take, back, hue = honey or HONEYS[id]
    n = k['honey'].node_tree.nodes
    ab, sc = n['Volume Absorption'], n['Volume Scatter']
    most = max(take)
    ab.inputs['Color'].default_value, ab.inputs['Density'].default_value = rgba([1 - t / most for t in take]), most
    sc.inputs['Color'].default_value, sc.inputs['Density'].default_value = rgba(hue), back

def stand(k, id, room):
    """Jar `id`, its honey poured, in a room of the colour `room` (linear sRGB): its floor, and the dim air about it."""
    pour(k, id)
    k['ground'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgba(room)
    bg = k['s'].world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value, bg.inputs['Strength'].default_value = rgba(room), .9

def ink(k, what, turn=FACE):
    """The label's print and its seal's: 'black', 'white', or a jar's id for its own art, turned to `turn`. The seal is the label's paper
    carried on up: in each column, the print of the label's top margin there (MARGIN)."""
    sheets = [(k['sheet'].inputs['Base Color'], k['paper'].node_tree.links, k['art']),
              (k['strip'].node_tree.nodes['Principled BSDF'].inputs['Base Color'], k['strip'].node_tree.links, k['margin'])]
    for base, links, _ in sheets:
        for l in list(base.links): links.remove(l)
        base.default_value = rgba([what == 'white'] * 3)
    if what in ('black', 'white'): return
    art = np.asarray(Image.open(f'{ROOT}/assets/jars/label/{DIR}{what}.webp').convert('RGB'))
    mid = SEAL[KIND][list(IDS).index(what)]
    k['seal'].rotation_euler = (0, 0, turn + mid)
    me = k['seal'].data
    for l in me.loops:      # each column of the seal where the label's art has it: the label's own round, as build gives it
        v = me.vertices[l.vertex_index].co
        me.uv_layers['round'].data[l.index].uv = ((atan2(v.x, -v.y) + turn + mid) / (2 * pi) + .5, 1 - MARGIN)
    press(k['jar'][2], turn)
    sheet = Image.fromarray(np.roll(art, round(art.shape[1] * turn / (2 * pi)), 1))      # the art goes the whole way round: its middle to `turn`
    path = f"{k['tmp']}/{what}.png"; sheet.save(path)
    k['art'].image = k['margin'].image = bpy.data.images.load(path)
    for base, links, node in sheets: links.new(node.outputs['Color'], base)

def reach(tip):
    """How far the jar reaches from its middle, across and up, for an eye `tip` above level: on the plane through its middle that faces the eye (assets/shot.js draws on that plane)."""
    e, up = np.array([0, EYE * sin(tip), EYE * cos(tip)]), np.array([0, cos(tip), -sin(tip)])
    a = np.linspace(0, 2 * pi, 181)
    far = [0, 0]
    for r, z in [*FOOT, *NECK, *CAP, *BAND, *SLEEVE]:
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

def seen(k, jar=True, floor=False, seal=False, lugs=True):
    """What the eye sees: the jar or not, its floor or not; the label's seal on it or not, and its lid's lugs pressed in or not. The passes
    leave both to the page; every other picture of this jar has its lugs, those tools/trio.py and tools/cup.py trace too."""
    for ob in k['jar']: ob.visible_camera = jar
    k['seal'].hide_render = not (jar and seal)
    k['jar'][2].data.shape_keys.key_blocks['lugs'].value = float(lugs)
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

def whole(k, id, px, samples, half=(HW, HH), turn=FACE):
    """The jar with its label and seal on, traced in one piece and set before its own ground, as it stands on the page."""
    room = token(f'flood-{IDS[id]}')
    stand(k, id, room); ink(k, id, turn); seen(k, seal=True)
    a = shoot(k, 'whole', half, px, samples)
    return tone(a[..., :3] * float(os.environ.get('BAKE_GAIN', GAIN))) + np.array(room) * (1 - a[..., 3:])

def look(id='sunshine', px=260, samples=160):
    save(f"{os.path.abspath(os.environ.get('BAKE_OUT', '.'))}/look-{id}.png", whole(build(), id, int(px), int(samples)), q=None)

def proof(px=240, samples=512):
    """What assets/shot.js must come to when it puts the passes together: tools/shot-check.js holds it to these."""
    k = build()
    for id in IDS: save(f'{ROOT}/tools/proof/{DIR}{id}.webp', whole(k, id, px, samples), q=None)
    for id in IDS: save(f'{ROOT}/tools/proof/{DIR}{id}-back.webp', whole(k, id, px, samples, turn=BACK), q=None)
    first = next(iter(IDS))
    for n, tip in enumerate(TIP_PROOFS, 1): save(f'{ROOT}/tools/proof/{DIR}{first}-tipped-{n}.webp', whole(aim(k, tip), first, px, samples, (TW, TH)), q=None)

def passes(k, half, px, samples, tip=TIP):
    """From where the eye stands: each jar's body with its label unprinted, the light that falls on the label, and the seal's sheen."""
    assert all(r + .01 < h for r, h in zip(reach(tip), half)), f'from {tip} the jar reaches {reach(tip)}: its picture, {half}, does not hold it'
    bodies = {}
    for id, name in IDS.items():
        stand(k, id, token(f'flood-{name}')); ink(k, 'black'); seen(k, lugs=False)
        bodies[id] = shoot(k, id, half, px, samples)
    # the light on the label and on the sleeve: white less black, taken before any smoothing so that all else cancels to the last ray
    first = next(iter(IDS))
    stand(k, first, token(f'flood-{IDS[first]}'))
    k['sleeve'].hide_render = False
    ink(k, 'black'); dark = shoot(k, 'dark', half, px, samples, denoise=False)
    # the seal's sheen, which the body holds for the label: the black sleeve alone before the eye, all else seen only in its gloss
    for ob in k['jar']: ob.visible_camera = False
    sheen = shoot(k, 'sheen', half, px, samples, denoise=False)[..., :3]
    for ob in k['jar']: ob.visible_camera = True
    ink(k, 'white'); white = shoot(k, 'white', half, px, samples, denoise=False)
    k['sleeve'].hide_render = True
    return bodies, np.maximum(white[..., :3] - dark[..., :3], 0), sheen

def keep(bodies, light, sheen, tag=''):
    for id, a in bodies.items():
        rgb, al = straight(a)
        # at quality 88 the 130 g jar's first pictures, what a visitor waits for, weigh no more than they did before each blend had its own
        # honey, which is clearer and shows more; at 90 they weighed 3 % more
        save(f'{ROOT}/assets/jars/bake/{DIR}{id}{tag}.webp', rgb * GAIN / 2, al, q=88)
    save(f'{ROOT}/assets/jars/bake/{DIR}light{tag}.webp', light * GAIN / 2)
    save(f'{ROOT}/assets/jars/bake/{DIR}sheen{tag}.webp', sheen * GAIN / 2)

def tips(samples=1536, k=None):
    k = k or build()
    for n, tip in enumerate(TIPS, 1): keep(*passes(aim(k, tip), (TW, TH), TPX, int(samples), tip), f'-{n}')
    aim(k)

def bake(samples=1536):
    k = build()
    bodies, light, sheen = passes(k, (HW, HH), PX, samples)
    print(f'a white label in the key\'s light comes out at {np.percentile(light[light.sum(-1) > .05], 97) * GAIN:.3f}')
    keep(bodies, light, sheen)
    tips(samples, k)
    seen(k, jar=False, floor=True)
    shade = fade(shoot(k, 'shadow', (SW, SH), PX // 4, samples // 4)[..., 3], .35)
    save(f'{ROOT}/assets/jars/bake/{DIR}shadow.webp', decode(np.repeat(shade[..., None], 3, -1)), q=80)     # its numbers as they are: how dark, not a colour
    for id in IDS: save(f'{ROOT}/assets/jars/bake/{DIR}shadow-{id}.webp', np.clip((1 + fade(cast(k, id, samples // 2) - 1, .35)) / 2, 0, 1), q=85)
    if not DIR: stills(samples, k)

def cast(k, id, samples, half=None, px=None, honey=None):
    """What the ground keeps under jar `id` of the light that falls on it, red, green and blue (more than all of it where the honey and the
    glass gather light into a caustic): the ground lit with the jar on it over the ground lit without it, a white ground in a white room,
    so that a page can lay it on a ground of any colour. In the frame of shadow.webp, or `half` at `px`, from where the eye stands."""
    half, px = half or (SW, SH), px or PX // 4
    ground, room = k['ground'].node_tree.nodes['Principled BSDF'].inputs['Base Color'], k['s'].world.node_tree.nodes['Background'].inputs['Color']
    pour(k, id, honey); ground.default_value = room.default_value = rgba((1, 1, 1))
    seen(k, jar=False); k['floor'].visible_camera = True
    lit = shoot(k, 'cast', half, px, samples)[..., :3]
    was = [ob.hide_render for ob in k['jar']]
    for ob in k['jar']: ob.hide_render = True
    bare = shoot(k, 'bare', half, px, samples)[..., :3]
    for ob, w in zip(k['jar'], was): ob.hide_render = w
    seen(k)
    return np.where(bare.sum(-1, keepdims=True) > 1e-3, lit / np.maximum(bare, 1e-4), 1)     # past the ground's far edge, over the horizon, nothing is taken

def stills(samples=1536, k=None):
    """Each 130 g jar whole, in a room of daylight, on its shadow."""
    assert not DIR, 'the stills are of the 130 g jar'
    k, day = k or build(), token('color-paper')
    for id in IDS:
        stand(k, id, day); ink(k, id); seen(k, seal=True)
        a = shoot(k, 'still-' + id, STILL, 480, int(samples), drop=DROP)
        seen(k, jar=False, floor=True)
        sh = fade(shoot(k, 'still-shadow', STILL, 480, int(samples) // 4, drop=DROP)[..., 3:], .14)
        a = over(np.concatenate([tone(a[..., :3] * GAIN), a[..., 3:]], -1), np.concatenate([np.zeros_like(a[..., :3]), sh], -1))
        rgb, al = straight(a)
        save(f'{ROOT}/assets/jars/photo/{id}.webp', rgb, al)

def fit(rounds=10, px=100, samples=64):
    """Each blend's honey made to look as the owner photographed it (LOOK) in the 130 g jar, and in a larger jar as it then looks in the
    130 g jar (SAME), in this studio, on its own ground, and the same from the eye a page rests a jar at and from the highest it raises it
    to: the honey just over the label (from .03 to .12 radii over its top edge, the jar's front). Physical truth is let go where it must be:
    in a dark room a honey shows its colour only by the light it sends back, so it scatters as much as that takes (white light, at most
    MURK), and takes from red, green and blue what gives the hue; a honey that scatters too much glows where the key's light falls into it
    from above, which the highest eye sees; and a honey that scatters looks lighter the more of it there is, so each size has its own.
    Each round corrects the hue by what a radius takes (Beer and Lambert, through about a radius) and the lightness by how much it scatters,
    by what the two eyes are off by between them. Prints this size's HONEYS."""
    k, Y = build(), np.array([.2126, .7152, .0722])
    def patch(tip):
        aim(k, tip)
        e, up = np.array([0, EYE * sin(tip), EYE * cos(tip)]), np.array([0, cos(tip), -sin(tip)])
        row = lambda z: round((TH - (e + (np.array([0, z - HT / 2, 1]) - e) * (EYE * EYE / ((e - np.array([0, z - HT / 2, 1])) @ e))) @ up) * int(px))
        a = shoot(k, 'fit', (TW, TH), int(px), int(samples))[row(LABEL[0] + .12):row(LABEL[0] + .03), round((TW - .4) * int(px)):round((TW + .4) * int(px))]
        return np.maximum(np.median(tone(a[..., :3].reshape(-1, 3) * GAIN), 0), 1e-5)
    for id, name in IDS.items():
        take, back = np.array(HONEYS[id][0], float), HONEYS[id][1]
        stand(k, id, token(f'flood-{name}')); ink(k, 'black'); seen(k, lugs=False)
        want = [decode(np.array(LOOK[id]) / 255)] * 2
        if KIND != '130':     # the 130 g jar's honey seen through this jar's own glass, which mirrors the room: what the glass gives with the honey black
            HONEYS[id] = ((30, 30, 30), 0, (1, 1, 1)); pour(k, id)
            want = [decode(np.array(SAME[id]) / 255) + patch(tip) for tip in TIPS]
        want = [np.maximum(w, .002) for w in want]
        for n in range(int(rounds) + 1):
            HONEYS[id] = (tuple(take), back, (1, 1, 1)); pour(k, id)
            got = [patch(tip) for tip in TIPS]
            print(f'{KIND} g {id} round {n}: drawn ' + ', '.join(f'at {tip} {np.round(encode(g) * 255).astype(int)}' for tip, g in zip(TIPS, got)) +
                  f', wanted {np.round(encode(want[0]) * 255).astype(int)}; taking {np.round(take, 2)}, scattering {back:.3f}', flush=True)
            if n == int(rounds): break
            back = float(np.clip(back * np.exp(np.mean([np.log(w @ Y / (g @ Y)) for w, g in zip(want, got)])) ** .8, .01, MURK))
            take = np.clip(take + np.mean([np.log(g / (g @ Y) / (w / (w @ Y))) for w, g in zip(want, got)], 0), .02, 30)
    print(f"    '{KIND}': {{\n" + ''.join(f"        '{id}': {(tuple(np.round(t, 3).tolist()), round(b, 3), h)},\n" for id, (t, b, h) in HONEYS.items()) + '    },')

def above(id='sunshine', samples=1536):
    """One jar from above, in a room of daylight, cut close and with no ground under it."""
    k = aim(build(), ABOVE)
    stand(k, id, token('color-paper')); ink(k, id); seen(k, seal=True)
    a = shoot(k, 'above', (TW, TH), 480, int(samples))
    ys, xs = np.nonzero(a[..., 3] > .004)
    a = a[max(ys.min() - 2, 0):ys.max() + 3, max(xs.min() - 2, 0):xs.max() + 3]
    save(f'{ROOT}/assets/jars/photo/{id}-above.webp', *straight(np.concatenate([tone(a[..., :3] * GAIN), a[..., 3:]], -1)))

if __name__ == '__main__':
    dict(look=look, proof=proof, tips=tips, stills=stills, above=above, fit=fit).get(sys.argv[1] if sys.argv[1:] else '', bake)(*sys.argv[2:])
