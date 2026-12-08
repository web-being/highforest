// A High Forest jar as a studio lamp sees it, for a page to stand, turn and tip as it likes: the 130 g jar, and the 260 g and 500 g ones when asked for.
// The light is not worked out here. tools/bake.py traces it (Blender's Cycles: glass with thickness, honey
// that takes the light's colour, a brushed lid) and leaves four kinds of picture in jars/bake/. A jar is a
// body of revolution, so turning it changes only what turns with it (its label, the label's strip over the lid,
// the lid's lugs), and a page can put any turn together from them:
//
//   the jar  =  its body, the label unprinted  +  the light on the label  ×  the label's ink at (angle − turn, height)
//
// The label is the photographed one (jars/label/, tools/labels.py), the whole way round, the shop's Nutrition Facts
// on its back. From its top edge a strip of its paper, the seal, runs up the glass, round the lid's edge and onto its
// top: it turns with the label, so it is drawn here, the label's own paper carried on up: the print of the label's top
// margin in its column, on the light the bake traced over all the places it could lie, and its gloss there, which the
// bake traced too (for the label the body holds it). Where each sight line meets the label is worked out from the eye:
// 7.5 radii off, and a tenth of a radian above level unless the page says otherwise.
// The lid is a twist cap, the foot of its skirt pressed in at four places round (its lugs, as the shop's photographs show
// them): where one stands, the picture of the skirt's foot is moved up as far as the lug lifts it, and what is under
// the foot shows. The bake traces the body without them (tools/bake.py, DENT).
//
// Tipped toward the eye the jar shows its lid's top, and that is new light, so the bake stood at two eyes
// more, higher up. For an eye between two of them each one's pictures are moved over the jar's own shape
// (where a sight line from the new eye meets the lid's top or the jar's side, that spot is looked up as the
// baked eye saw it) and one is faded into the other. The shape is taken for a cylinder as wide as the label
// under a flat lid: right for the label, the lid and the glass beside the label, and off by a few pixels at
// the shoulder between them, where the glass draws in. The lid's edge is rounded, so from behind its top is
// seen as far as the jar's `rim` and no farther: a sight line that comes in over the lid past that has missed the jar.
// From the first eye itself nothing is moved. That eye stands just under the lid's top and never saw it: the
// top is always taken from the eye above.
//
// The larger jars are other glasses with other labels, baked the same way from their own measures (KINDS) into
// folders of their name, from the 130 g jar's eyes and in its studio: side by side at one eye the three are one photograph.
// Their pictures are fetched when the page first asks for them.
//
// The 50 g jar is hexagonal, no body of revolution, and cannot be put together from pictures: ./hex.js draws it live, on this canvas,
// from the same eye and in the same light. It is fetched when the page first asks for that jar, and is never the jar that comes first.
//
//   const draw = await jars(canvas, kind)                 // one WebGL2 context; throws where there is none. kind: the jar whose pictures come first, 130 unless given
//   draw.size(width, height, pixelRatio)                  // the canvas in CSS pixels
//   draw([{ id, kind, x, y, h, turn, tip, eye, swept, roll, a, shadow, ground }])
//     id      'sunshine' | 'soothing-berry' | 'grounding-rest'
//     kind    50 | 130 | 260 | 500, the grams it holds: 130 unless given. One whose pictures have not come is not drawn
//     x, y, h centre and height on the canvas, CSS pixels (the height it has from the first eye)
//     turn    about its own axis (radians); swept, how far it turns while the picture is taken: the label blurs by it
//     tip     how high the eye stands above level (radians): TIP to .06 past the kind's last eye
//     eye     the tip its pictures are taken at: the tip itself unless given. Given, the jar is tipped as `tip` says while its pictures
//             stay those of `eye`, so a jar that nods about where it stands is one picture bent, not two run together
//     roll    clockwise on the page (radians)
//     a       opacity; shadow, the strength of its shadow on the ground (both 0..1)
//     ground  the colour of the page under the jar, [r, g, b] 0..255: given, the shadow is the honey's, the ground as the jar leaves it, warm
//             where the light through the honey falls and dark at the foot (bake/<kind>/shadow-<id>.webp, which come with the higher eyes);
//             left out, a grey shadow that darkens whatever lies under it
//   draw.tips                                             // a promise: the higher eyes' pictures have come. Until then a jar is not tipped
//   draw.kind(260)                                        // a promise: all of that kind's pictures have come (for 50: ./hex.js has), and it can be drawn
//   draw.warm(260)                                        // its pictures fetched and read ahead (for 50: ./hex.js), no texture made: draw.kind then does not wait
//   draw.drop(130)                                        // lets a kind's textures go, while another is on the page. draw.kind brings it back
const { PI, round, min, max } = Math

const WIDE = 1.004                            // the label's cylinder, in radii of the jar's body
const STRIP = .223, TAB = .35                 // the seal: half its width, as an angle round the jar; how far it reaches onto the lid's top, radii (tools/bake.py)
const DENTS = 4, LUG = .1                     // the lid's lugs: how many, evenly round, and where the first stands from the label's middle, radians
const DENT = [20 * PI / 180, 4 * PI / 180, .012, .05]   // each one's width and its ends', radians; how far it lifts the skirt's foot, and how far up that dies out, radii (tools/bake.py)
export const EYE = 7.5                        // the eye, in radii from the jar's middle
export const TIP = .1                         // and in radians above level, where the first bake stood
// a jar by the grams it holds, in radii, as tools/bake.py has it: its height; its label's top and bottom above the base; where its lid's far
// edge stands, seen from a little above (the top is flat as far as .04 short of that, then rounds off); the eyes the bake stood at and how
// far each one's pictures reach from the jar's middle; how far its shadow's picture reaches, and how far the shadow is drawn; where each
// blend's seal has its middle on the label, radians from the art's middle (IDS' order); where its lid's skirt ends, above the base.
// And for a page that stands it: its height in the hand, centimetres (the outline at the radius its weight of honey gives it; the 50 g
// jar's as its makers list it, ./hex.js): jars that stand beside each other are drawn by it, each as tall as it is, and so as wide; the turn that shows its name, and how high the eye stands over it at rest: the top of its lid
// in sight, and at an eye the bake stood at, or its pictures would be two eyes' run together. The 50 g jar has no pictures: its height
// in its own radii, and how high the eye may go over it (./hex.js, HEX)
export const KINDS = {
  50: { ht: 2.207, top: .9, cm: 5.25, face: 0, rest: .22 },
  130: { ht: 1.573, label: [.856, .155], rim: .966, eyes: [[TIP, 1.08, 1], [.22, 1.12, 1.3], [.42, 1.12, 1.3]], shade: [2.7, 1.6], ground: [3, 2.6], seal: [-.494, -.475, -.54], lid: 1.073, cm: 4.9, face: .42, rest: .22 },
  260: { ht: 2.275, label: [1.52, .181], rim: .945, eyes: [[TIP, 1.08, 1.42], [.22, 1.12, 1.54], [.42, 1.12, 1.54]], shade: [3.05, 1.96], ground: [3.35, 2.75], seal: [-.895, -.753, -.835], lid: 1.79, cm: 8, face: .18, rest: .22 },
  500: { ht: 3.4, label: [2.335, 1.008], rim: .945, eyes: [[TIP, 1.08, 2.08], [.22, 1.18, 2.06], [.42, 1.18, 2.06]], shade: [3.6, 2.52], ground: [3.9, 2.85], seal: [-.86, -.709, -.733], lid: 2.944, cm: 12.4, face: .18, rest: .22 },
}
const REACH = .06                             // how far past the last eye its pictures are moved
const TAPS = 8                                // looks at the label while it turns
export const IDS = ['sunshine', 'soothing-berry', 'grounding-rest']

const VERT = `#version 300 es
layout(location = 0) in vec2 at;
uniform vec4 place;               // centre on the canvas, pixels to a radius, roll
uniform vec2 half_, view;
out vec2 q;
void main() {
  q = at * half_;
  vec2 p = q * vec2(1., -1.) * place.z, px = place.xy + vec2(p.x * cos(place.w) - p.y * sin(place.w), p.x * sin(place.w) + p.y * cos(place.w));
  gl_Position = vec4((px / view * 2. - 1.) * vec2(1., -1.), 0., 1.);
}`

// an eye `t` above level, the way up in its picture, and where it sees a point: on the plane through the jar's middle that faces it, in radii
const SIGHT = `
const float EYE = ${EYE.toFixed(1)};
vec3 eyeAt(float t) { return vec3(0., EYE * sin(t), EYE * cos(t)); }
vec3 upAt(float t) { return vec3(0., cos(t), -sin(t)); }
vec2 seen(vec3 p, float t) { vec3 e = eyeAt(t), s = e + (p - e) * (EYE * EYE / dot(e, e - p)); return vec2(s.x, dot(s, upAt(t))); }
float within(vec2 uv) { return step(0., min(min(uv.x, uv.y), 1. - max(uv.x, uv.y))); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 q;                         // where the sight line crosses the plane through the jar's middle, in radii
uniform sampler2D body, body2, light, light2, art, sheen, sheen2;
uniform vec2 eyes;                 // the two baked eyes the pictures are from
uniform vec4 reach;                // how far each one's pictures reach
uniform vec4 form;                 // of the jar: half its height; its label's top above its middle, and the label's height; its lid's far edge
uniform float tip, fade, turn, swept, alpha, seal, foot;   // seal: where the seal's middle stands on the label; foot: the lid's skirt's foot above the jar's middle
out vec4 o;
const float PI = 3.141592653589793, TAU = 2. * PI, WIDE = ${WIDE.toFixed(3)}, STRIP = ${STRIP.toFixed(3)}, TAB = ${TAB.toFixed(3)}, MARGIN = .04, DENTS = ${DENTS}., LUG = ${LUG};
const vec4 DENT = vec4(${DENT.map(v => v.toFixed(4))});
${SIGHT}

void main() {
  vec3 e = eyeAt(tip), d = vec3(q.x, 0., 0.) + q.y * upAt(tip) - e;
  // the sight line meets the jar's side, a cylinder as wide as the label
  float A = dot(d.xz, d.xz), B = dot(e.xz, d.xz), D = B * B - A * (dot(e.xz, e.xz) - WIDE * WIDE);
  vec3 side = e + d * ((-B - sqrt(max(D, 0.))) / A);
  float ang = atan(side.x, side.z), v = (form.y - side.y) / form.z;
  vec2 dx = vec2(dFdx(ang) / TAU, dFdx(v)), dy = vec2(dFdy(ang) / TAU, dFdy(v));
  // or, before that, the lid's level: its top, as far as the edge on the near side and as far as its far edge behind, and past that nothing.
  // A line that passes the jar by is taken where it crosses the plane through the axis
  vec3 lid = e + d * ((form.x - e.y) / min(d.y, -1e-6));
  float r = length(lid.xz), rim = mix(WIDE, form.w, smoothstep(0., -1., lid.z / max(r, 1e-4)));
  bool top = e.y > form.x && D >= 0. && side.y > form.x, wall = D >= 0. && abs(side.y) <= form.x;
  float past = !top ? 0. : d.y < 0. && r < rim + 1. ? smoothstep(-1., 1., (r - rim) / max(fwidth(r), 1e-5)) : 1.;   // a radius past the rim is past: near the eye's level a pixel spans no end of lid, and a line would show there
  vec3 p = top ? lid : wall ? side : e + d;
  // a lug lifts the skirt's foot, and the skirt over it less the higher up: its picture is moved so, and under the lifted foot shows
  // what shows under the foot (the glass below is not moved)
  float off = mod(ang - turn - LUG + PI / DENTS, TAU / DENTS) - PI / DENTS;
  if (wall && !top && side.y > foot) p.y -= DENT.z * smoothstep(0., 1., (DENT.x / 2. - abs(off)) / DENT.y) * smoothstep(0., 1., 1. - (side.y - foot) / DENT.w);

  vec2 u1 = seen(p, eyes.x) / (reach.xy * vec2(2., -2.)) + .5, u2 = seen(p, eyes.y) / (reach.zw * vec2(2., -2.)) + .5;
  vec4 b1 = texture(body, u1) * vec2(1., within(u1)).xxxy, b2 = texture(body2, u2) * vec2(1., within(u2)).xxxy;
  vec3 l1 = texture(light, u1).rgb * within(u1), l2 = texture(light2, u2).rgb * within(u2), ink = vec3(0.);
  float w = top && EYE * sin(eyes.x) < form.x ? 1. : fade;                            // an eye under the lid's top never saw it
  // the label's ink from its top edge down (and the honey under it, which its light shows through); above it the seal: up the side within
  // STRIP of its middle, then across the lid's top as wide as it was and as far as TAB in from the edge. Each a pixel soft at its edges.
  // The seal is the label's paper: the print of its top margin (MARGIN down, a few rows over) in the column it comes up from
  float cover = 0., on = clamp(.5 + v / max(fwidth(v), 1e-6), 0., 1.), fa = fwidth(ang), fl = max(length(fwidth(lid.xz)), 1e-6), col = top ? atan(lid.x, lid.z) : ang;
  vec3 sheet = vec3(0.);
  if ((wall || top) && dot(l1 + l2, vec3(1.)) > 0.) {
    for (int i = 0; i < ${TAPS}; i++) {
      float t = turn - max(swept, fa) * (float(i) / ${TAPS - 1}. - .5), a = mod(col - t + PI, TAU) - PI;   // over a pixel at least: a jar that sways by less than one does not shimmer
      vec2 s = vec2(sin(seal + t), cos(seal + t));
      float c = top ? clamp(.5 + (dot(lid.xz, s) - WIDE + TAB) / fl, 0., 1.) * clamp(.5 + (WIDE * sin(STRIP) - abs(lid.x * s.y - lid.z * s.x)) / fl, 0., 1.)
                    : (1. - on) * clamp(.5 + (STRIP - abs(mod(a - seal + PI, TAU) - PI)) / fa, 0., 1.);
      if (!top) ink += on * textureGrad(art, vec2(a / TAU + .5, v), dx, dy).rgb;
      cover += c; sheet += c * textureLod(art, vec2(a / TAU + .5, MARGIN), 4.).rgb;
    }
    ink /= ${TAPS}.; cover *= (1. - past) / ${TAPS}.; sheet *= (1. - past) / ${TAPS}.;
  }
  // on it the light traced where it lies, and over that its own gloss
  vec3 gloss = cover > 0. ? mix(texture(sheen, u1).rgb * within(u1), texture(sheen2, u2).rgb * within(u2), w) : vec3(0.);
  float a = mix(mix(b1.a, b2.a, w) * (1. - past), 1., cover);
  vec3 c = (mix((b1.rgb + l1 * ink) * b1.a, (b2.rgb + l2 * ink) * b2.a, w) * (1. - cover) + mix(l1, l2, w) * sheet + gloss * cover) * 2. / max(a, 1e-4);   // the passes hold half strength
  c = min(c, .8) + .2 * (1. - exp(-max(c - .8, 0.) / .2));                           // highlights roll off into white
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  o = vec4(c * a, a) * alpha;
}`

const DARK = `#version 300 es
precision highp float;
in vec2 q; uniform sampler2D shade, kept; uniform float tip, alpha, low; uniform vec2 far; uniform vec3 paint; out vec4 o;   // low: the ground under the jar's middle; far: how far the shadow's picture reaches; paint: the ground's colour, linear, or below 0 for none
${SIGHT}
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main() {
  // where the sight line meets the ground, as the bake's eye saw that spot
  vec3 e = eyeAt(tip), d = vec3(q.x, 0., 0.) + q.y * upAt(tip) - e;
  vec2 uv = seen(e + d * ((-low - e.y) / min(d.y, -1e-6)), ${TIP.toFixed(4)}) / (far * vec2(2., -2.)) + .5;
  // the picture's last hundredth is the bake's grain, all over the ground, and at its border a shadow may still be a few hundredths
  // strong: on a light page the one would lie there as a faint box and the other end in a line. The shadow is let go toward the border
  vec2 edge = smoothstep(0., .16, uv) * smoothstep(0., .16, 1. - uv);
  float k = edge.x * edge.y * within(uv) * step(d.y, 0.) * alpha;
  if (paint.r < 0.) { o = vec4(0., 0., 0., max(0., texture(shade, uv).r - .012) / .988 * k); return; }
  // the honey's shadow on a ground of the colour paint: that ground times what it keeps of the light, channel by channel. Over the page
  // the canvas can only lay a colour with some opacity, so it lays exactly what turns that ground into the shadowed one, as opaque as
  // that needs and no more: elsewhere what lies on the page shows through
  vec3 t = 2. * texture(kept, uv).rgb;
  t = 1. + sign(t - 1.) * max(abs(t - 1.) - .025, 0.);                                 // the trace's grain, a few hundredths either way, is no shadow
  vec3 g = srgb(paint), s = srgb(paint * mix(vec3(1.), t, k));
  vec3 lose = 1. - s / max(g, 1e-4), gain = (s - g) / max(1. - g, 1e-4);
  float w = clamp(max(max(max(lose.r, lose.g), lose.b), max(max(gain.r, gain.g), gain.b)), 0., 1.);
  o = vec4(max(s - g * (1. - w), 0.), w);
}`

const picture = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => im.decode().then(() => ok(im), () => ok(im)); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })
const smooth = t => (t = min(1, max(0, t))) * t * (3 - 2 * t)

export default async function jars(cv, first = 130) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false })   // flat quads: no depth; ./hex.js keeps its own
  if (!gl) throw Error('No WebGL2 here.')
  if (first == 50) throw Error('The 50 g jar has no pictures to come first by: ask for it with draw.kind(50).')
  const at = name => new URL(`./jars/${name}.webp`, import.meta.url)
  // an eye's pictures of a kind: each jar's body, the light on the label and the seal, the seal's gloss. The first eye's files carry no number,
  // the 130 g jar's no folder
  const taken = (dir, n) => Promise.all([Promise.all(IDS.map(id => picture(at(`bake/${dir}${id}${n ? '-' + n : ''}`)))), ...['light', 'sheen'].map(p => picture(at(`bake/${dir}${p}${n ? '-' + n : ''}`)))])
  // a kind as far as its first eye, enough to draw it standing; and the higher eyes' pictures after it
  const fetched = async kind => {
    const dir = kind == 130 ? '' : kind + '/', k = KINDS[kind]
    const [shot, arts, cast] = await Promise.all([taken(dir, 0), Promise.all(IDS.map(id => picture(at(`label/${dir}${id}`)))), picture(at(`bake/${dir}shadow`))])
    return { ...k, dir, shots: [shot], arts, cast, seen: [], frame: [0, 1].map(i => max(...k.eyes.map(e => e[i + 1]))) }     // frame: how far the jar is drawn from its middle
  }
  const higher = k => {
    // each honey's shadow comes with them, and if it does not come the shadow is the grey one
    Promise.all(IDS.map(id => picture(at(`bake/${k.dir}shadow-${id}`)))).then(casts => { k.casts = casts; k.on && !gl.isContextLost() && honeyed(k) }, () => {})
    return Promise.all(k.eyes.slice(1).map((_, n) => taken(k.dir, n + 1))).then(more => more.forEach((shot, n) => { k.shots[n + 1] = shot; k.on && !gl.isContextLost() && eye(k, shot, n + 1) }))
  }
  const honeyed = k => k.cast2 = Object.fromEntries(IDS.map((id, i) => [id, tex(k.casts[i])]))
  const sets = { [first]: { ...await fetched(first), on: true } }     // on: the kind has its textures, or will when the context is back

  const program = (vs, fs) => {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s))
    }
    gl.linkProgram(p)
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name) }
    return { p, u }
  }
  let jar, dark, tex
  // what one eye saw of a kind, as textures
  const eye = (k, [bodies, glow, gloss], n) => k.seen[n] = { tip: k.eyes[n][0], reach: k.eyes[n].slice(1), body: Object.fromEntries(IDS.map((id, i) => [id, tex(bodies[i])])), light: tex(glow), sheen: tex(gloss) }
  // a kind's pictures as textures: its labels and where their seals stand, its eyes, its shadow
  const dress = k => {
    k.kit = Object.fromEntries(IDS.map((id, i) => [id, { art: tex(k.arts[i]), seal: k.seal[i] }]))
    k.seen = []; k.shots.forEach((shot, n) => eye(k, shot, n))
    k.dark = tex(k.cast, gl.RGBA8)
    if (k.casts) honeyed(k)
  }
  let hex                                    // the 50 g jar's painter, once it has been asked for
  const build = () => {
    jar = program(VERT, FRAG); dark = program(VERT, DARK)
    gl.bindVertexArray(gl.createVertexArray())
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const most = gl.getParameter(gl.MAX_TEXTURE_SIZE), sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    // a picture as a texture: its colours as light (the bake keeps them apart from their alpha), or its numbers as they are
    tex = (im, as = gl.SRGB8_ALPHA8) => {
      if (im.width > most) { const c = document.createElement('canvas'); c.width = most; c.height = round(im.height * most / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im = c }
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, as, gl.RGBA, gl.UNSIGNED_BYTE, im)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, min(16, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      return t
    }
    Object.values(sets).forEach(k => k.on && dress(k))
    hex?.build()
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }
  build()
  cv.addEventListener('webglcontextlost', e => e.preventDefault())
  cv.addEventListener('webglcontextrestored', build)

  let W = 1, H = 1
  const bind = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i) }
  const draw = list => {
    if (gl.isContextLost()) return
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    // the shadows first, then the jars: a jar's shadow lies under its neighbours (the 50 g jar lays its own as it is drawn)
    for (const body of [false, true]) for (const { id, kind = 130, x, y, h, turn = 0, tip = TIP, eye = tip, swept = 0, roll = 0, a = 1, shadow = 0, ground } of list) {
      if (kind == 50) { body && hex?.draw({ id, x, y, h, turn, tip, roll, a, shadow }, W, H); continue }
      const k = sets[kind], eyes = k?.seen
      if (!(a > 0) || !(h > 0) || !eyes?.length) continue
      const s = h / k.ht * (EYE - 1) / EYE    // pixels to a radius at the axis: the jar is h high on the page
      // the two eyes its pictures' tip lies between, and how far it has gone over to the second: near either eye its pictures stand alone
      const [t, v] = [tip, eye].map(v => min(max(v, TIP - REACH), eyes.length > 1 ? eyes.at(-1).tip + REACH : TIP)), i = max(0, eyes.findLastIndex(e => e.tip <= v)), lo = eyes[i], hi = eyes[i + 1] || lo
      const fade = hi === lo ? 0 : smooth(((v - lo.tip) / (hi.tip - lo.tip) - .3) / .4)
      if (!body) {
        if (!(shadow > 0)) continue
        gl.useProgram(dark.p)
        gl.uniform4f(dark.u.place, x, y, s, roll); gl.uniform2f(dark.u.half_, ...k.ground); gl.uniform2f(dark.u.view, W, H); gl.uniform1f(dark.u.tip, t); gl.uniform1f(dark.u.alpha, shadow * a)
        gl.uniform1f(dark.u.low, k.ht / 2); gl.uniform2f(dark.u.far, ...k.shade)
        bind(dark.u.shade, 0, k.dark)
        const honey = ground && k.cast2?.[id]                   // the honey's shadow, once it has come, on the ground given
        gl.uniform3fv(dark.u.paint, honey ? ground.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) : [-1, -1, -1])
        if (honey) bind(dark.u.kept, 5, honey)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        continue
      }
      const j = k.kit[id], u = jar.u
      gl.useProgram(jar.p)
      gl.uniform4f(u.place, x, y, s, roll); gl.uniform2f(u.half_, ...k.frame); gl.uniform2f(u.view, W, H)
      gl.uniform4f(u.form, k.ht / 2, k.label[0] - k.ht / 2, k.label[0] - k.label[1], k.rim)
      gl.uniform2f(u.eyes, lo.tip, hi.tip); gl.uniform4f(u.reach, ...lo.reach, ...hi.reach); gl.uniform1f(u.tip, t); gl.uniform1f(u.fade, fade)
      gl.uniform1f(u.seal, j.seal); gl.uniform1f(u.foot, k.lid - k.ht / 2); gl.uniform1f(u.turn, turn); gl.uniform1f(u.swept, swept); gl.uniform1f(u.alpha, a)
      bind(u.body, 0, lo.body[id]); bind(u.light, 1, lo.light); bind(u.art, 2, j.art); bind(u.body2, 3, hi.body[id]); bind(u.light2, 4, hi.light); bind(u.sheen, 5, lo.sheen); bind(u.sheen2, 6, hi.sheen)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
  }
  draw.size = (w, h, ratio = devicePixelRatio) => { W = w; H = h; cv.width = round(w * ratio); cv.height = round(h * ratio) }
  // the higher eyes' pictures follow, so that the first jar is not kept waiting for them
  draw.tips = higher(sets[first])
  draw.tips.catch(() => {})                  // without them the jar stands as the first eye saw it
  // another kind comes whole, and is asked for again if a picture of it did not come
  const ready = { [first]: Promise.resolve(sets[first]) }
  const got = kind => ready[kind] ||= fetched(kind).then(k => higher(k).then(() => sets[kind] = k)).catch(e => { delete ready[kind]; throw e })
  draw.kind = kind => kind == 50 ? (ready[50] ||= import('./hex.js').then(m => m.default(gl)).then(h => { hex = h }, e => { delete ready[50]; throw e }))
    : got(kind).then(k => { if (k.on) return; k.on = true; gl.isContextLost() || dress(k) })
  // a kind's pictures fetched and read ahead of its being asked for, so that the asking waits on neither; no texture is made of them
  draw.warm = kind => (kind == 50 ? import('./hex.js') : got(kind)).then(() => {}, () => {})
  draw.drop = kind => {
    const k = sets[kind]
    if (!k?.on) return
    for (const t of [k.dark, ...Object.values(k.cast2 || {}), ...Object.values(k.kit).map(j => j.art), ...k.seen.flatMap(e => [e.light, e.sheen, ...Object.values(e.body)])]) gl.deleteTexture(t)
    k.on = false; k.seen = []; k.cast2 = null
  }
  return draw
}
