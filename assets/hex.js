// High Forest's 50 g jar, drawn live: the common 45 ml hexagonal jar under a 43 mm twist-off lug lid. It is no body of revolution, so
// unlike the round jars (assets/shot.js) it cannot be put together from traced pictures: here its glass, honey, lid and label are a mesh
// shaded as it is drawn, in the studio of tools/bake.py, seen from the same eye, through the same tone curve.
//
// Its measures, in radii of its body (the hexagon's, centre to corner: 23.8 mm). The standard jar's: 52.5 mm high with its lid (sellers
// give 51.2 to 53.3), which sets the radius; the 43 mm lug lid; glass about 2 mm thick, as such jars are blown (no photograph shows it).
// The rest is measured from the shop's photograph of the Sunshine jar (photograph 3), by a perspective fit of its corners and edges (the
// camera 17.6 radii off and 3.2 above the base, every point within 2.5 pixels): across the flats 1.73 (41.2 mm, where sellers give 42.5
// to 44.5); corners rounded to .06; the shoulder a cone 33° from level that cuts the corners at 1.434 and meets the neck at 1.565; the
// neck .795, its bead .85 from 1.71 to 1.78; the lid .917 in radius (43.6 mm across), from 1.845 to 2.207, the step on its top at .72 of
// its radius (assets/jars-all.webp, the lids seen from above); the label from .257 to 1.374, round all six faces, its ends meeting at
// the corner straight behind (no photograph shows where); the honey's floor, seen through the glass, at .19.
//
// The glass is shaded by following the line of sight in: it is bent at the face it meets, crosses the honey (which takes light by how much
// of it is crossed, Beer and Lambert, and glows with the lamps' light it scatters, as tools/bake.py's honeys do) and leaves by the face it
// reaches, bent again, or turned back by that face's own mirror, as a hexagon's corners turn it. Inside, the jar is taken for its 20 flat
// sides (six faces, a shoulder of 12, floor and neck); where the line comes to the label from within, it meets the paper's back. What it
// leaves toward is the studio: the lamps of tools/bake.py as soft rectangles, the room in the colour of the blend's ground, and the floor,
// with the jar's own shadow on it.
//
// The labels (jars/hex/) are the 130 g labels' art (jars/label/) laid as the photographs show the 50 g ones, across the two front faces:
// the lettering where photograph 3 has Sunshine's, Sunshine's molecule and light band where it has them, Grounding Rest's cells where
// assets/jars-all.webp has them. The other four faces no photograph shows: the two to the left carry on the art's first column (its plain
// colour, and Sunshine's light band), the two to the right its plain colour, so that the label reads as one sheet round the jar.
//
//   const hex = await (await import('./hex.js')).default(gl)    // on a WebGL2 context it does not own
//   hex.draw({ id, x, y, h, turn, tip, roll, a, shadow }, W, H) // as assets/shot.js has every field; W, H: the canvas in CSS pixels
//   hex.build()                                                  // its GL objects again, after the context was lost and restored
// At turn 0 the corner between the label's two front faces looks at the eye, as photograph 3 has it: the names read across it.
const { PI, sin, cos, sqrt, min, max, abs, ceil, floor, hypot, atan2 } = Math

const EYE = 7.5, TIP = .1                     // the eye, in radii from the jar's middle and radians above level, as assets/shot.js has it
export const HEX = {
  ht: 2.207,                                  // its height, with its lid
  label: [1.374, .257],                       // its label's top and bottom above the base
  rim: .917,                                  // where its lid's far edge stands, seen from above: the lid's radius
  ground: 3.6,                                // how far from its axis its shadow reaches on the ground, every way
  top: .9,                                    // how high the eye may go (radians): higher, the lid's top mirrors nothing of the studio and goes dark
}
const IDS = ['sunshine', 'soothing-berry', 'grounding-rest']
const HT = HEX.ht, MID = HT / 2, F = cos(PI / 6)                       // F: the hexagon's flats, from the axis
const ROUND = .06, HEEL = .06, WALL = .085, FLOOR = .19, LEVEL = 1.8   // the corners' round, the foot's; the glass; the honey's floor and top
const SHALLOW = .3                                                    // how much honey a line in the foot must cross before it may leave the jar (inside, below)
const SLOPE = 1.565, CUT = 1.434, NECK = 1.565                        // the shoulder: how far it draws in for its rise, where it meets the corners, the neck
const [TOP, FOOT] = HEX.label, SEAM = 4                               // the label, and where its ends meet: the corner behind
// the room each blend stands in: its ground (tokens.css, --flood-*), as linear sRGB
const ROOM = { sunshine: [0, .04716, .17524], 'soothing-berry': [.06252, .00593, .078], 'grounding-rest': [.00071, .05315, .01295] }
// each honey: what a radius of it takes from red, green and blue, and how much of each it scatters back (white). Fitted so that, at rest,
// the honey just over the label (its median, as tools/shot-check.js reads it) comes out as the 130 g jar's does on the page (assets/shot.js;
// tools/bake.py, HONEYS), within a few of 255: Sunshine (87, 39, 15) to the 130 g jar's (87, 39, 16), Soothing Berry (114, 92, 51) to
// (114, 92, 51), Grounding Rest (43, 30, 14) to (43, 30, 14). This jar is drawn another way than the round jars are traced, so the same
// numbers would not give the same honey (they gave it twice as bright)
const HONEY = { sunshine: [[1.354, 3.121, 5.474], [.473, .473, .473]], 'soothing-berry': [[2.99, 3.476, 5.021], [3.818, 3.818, 3.818]], 'grounding-rest': [[3.443, 4.289, 5.761], [.802, .802, .802]] }
const SCATTER = 1, PER = 23.8 / 31.2
const GOLD = [.8, .6, .27]                                            // the lid's tin, as tools/bake.py has it
// the lid's brushing (tools/bake.py's lid: rough .25 to .41 in streaks, its shine drawn out across them, a clear coat of .15) as this
// studio draws it: how far its roughness spreads what it mirrors, from streak to streak (radians); how far a groove tilts it across the
// brush; the sight lines taken across it; its lacquer; the streaks' relief; and how much of the studio it gives back, fitted so that its
// skirt at rest comes out as light as the 130 g lid's on the page (Oklab L .63, the round lid's .62)
const BRUSH = [.8, 1.3], SPREAD = .3, TAPS = 3, COAT = .1, BUMP = .3, SHINE = .65
// the studio of tools/bake.py about the jar's middle (x right, y up, z toward the eye; a taller jar's studio stands higher by as much,
// so these hold for any jar), in its radii: where each lamp stands, its size, its radiance (Blender's P / πA, with the bake's exposure,
// GAIN .488: a white label facing the key comes out at .92), its colour. A raised eye sees the pale card behind in its mirrors, not the
// back lamp (tools/bake.py, aim): a page tips the jar, so this jar's mirrors are always a raised eye's
const LAMPS = [
  [[-4.6, 3.813, 4.4], [3.4, 4.6], 9.93, [1, 1, 1]],                  // the key: a softbox high to the left, before the jar
  [[4.4, .813, 1.6], [.7, 5.5], 12.1, [.96, .98, 1]],                 // a strip to the right
  [[.6, .113, 6.5], [6, 2.6], 1, [1, 1, 1]],                          // a card before the jar, low
  [[1.6, 2.613, -5.2], [4, 3], 9.06, [1, .97, .92]],                  // the back lamp, through the honey: out of mirrors
  [[0, 3.213, -9], [14, 14], .78, [1, 1, 1], [0, 0, 1]],              // the pale card behind, in mirrors only, upright
]
// the shadow of the round jar's bake falls nearly straight toward the eye, as from a back lamp standing here: fitted, with how dark each
// lamp's shadow is and how fast its edge softens (shade, below), to assets/jars/bake/shadow.webp seen from above (0.03 off, rms)
const FALL = [.73, 2.613, -5.2]

// ─── the shape ───
const smooth = t => (t = min(1, max(0, t))) * t * (3 - 2 * t)
const lerp = (pts, h) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < h) i++; const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * min(1, max(0, (h - a[0]) / (b[0] - a[0]))) }
// above the faces the jar is round: the shoulder's cone, then the neck and its bead, as far as under the lid (height, radius)
const ROUNDED = [[CUT - .04, 1 + .04 * SLOPE], [NECK - .02, .795 + .02 * SLOPE], [NECK + .01, .795], [1.70, .795], [1.712, .835], [1.725, .85], [1.765, .85],
  [1.78, .83], [1.79, .862], [1.95, .862]]
const around = h => h < CUT - .04 ? 9 : lerp(ROUNDED, h)
// how far the side stands from the axis at `a` radians from a corner, `d` in from the faces (the foot's round)
const side = (a, d) => {
  const f = F - d, r = max(ROUND - d, 0), c = (f - r) / F, s = abs(a), face = f / cos(PI / 6 - s)
  const tx = c + r * F, ty = r / 2                                     // where the corner's round meets the face
  if (s >= atan2(ty, tx)) return face
  const dc = c * cos(s)
  return dc + sqrt(dc * dc - c * c + r * r)
}
const heel = h => h < HEEL ? HEEL - sqrt(HEEL * HEEL - (HEEL - h) ** 2) : 0
const reach = (phi, h) => { const a = ((phi / (PI / 3) % 1) + 1.5) % 1 - .5; return min(side(a * PI / 3, heel(h)), around(h)) }
// the polar angles the glass is cut at: dense over each corner's round
const ANGLES = (() => {
  const off = [0, .6, 1.2, 1.8, 2.6, 4, 7, 11, 16, 22, 30].map(d => d * PI / 180), out = []
  for (let k = 0; k < 6; k++) for (const o of [...off.slice(1).reverse().map(o => -o), ...off.slice(0, -1)]) out.push(k * PI / 3 + o)
  return [...new Set(out.map(a => +(((a % (2 * PI)) + 2 * PI) % (2 * PI)).toFixed(7)))].sort((a, b) => a - b)
})()
const arc = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI / 180; return [cx + r * cos(t), cy + r * sin(t)] })
// an outline with no stretch longer than .03, and a point a hair from each end of a long one: a normal is taken from the points either side
const fine = pts => pts.flatMap((p, i) => {
  const q = pts[i - 1], l = q ? hypot(p[0] - q[0], p[1] - q[1]) : 0, n = ceil(l / .03)
  return n < 2 ? [p] : [...[.003 / l, ...Array.from({ length: n - 1 }, (_, k) => (k + 1) / n), 1 - .003 / l].map(t => [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]), p]
})
// the outline of the lid, from inside its rolled foot round to the middle of its top (radius, height): its skirt, the step, the slight dome
const LID = [...fine([[.885, 1.875], ...arc(.897, 1.857, .016, 180, 360, 8), ...arc(.897, 1.87, .024, 270, 360, 4).slice(1).map(([r, h]) => [r, max(h, 1.857)]),
  [.917, 1.9], [.917, HT - .07], ...arc(.847, HT - .07, .07, 0, 90, 10).slice(1), [.72, HT]]), [.68, HT - .002], [.668, HT - .009], [.655, HT - .012],
  [.6, HT - .011], [.4, HT - .007], [.2, HT - .005], [0, HT - .004]]
// a twist-off lid's lugs: its rolled foot pressed in at four places evenly round, where the lid takes the thread. As tools/bake.py has the
// round jars' (DENTS, LUG, DENT, read off the shop's photographs of their lids), in millimetres: each 10.5 long and its ends sloping over 2,
// its foot lifted .37 and pressed in .62, the press dying out 1.56 up the skirt; one stands .1 radian off the label's middle. The
// photograph of this jar does not show how many it has: four, as such lids have
const LUGS = 4, LUG = .1, DENT = [.241, .092, .0157, .026, .066]
const dent = (phi, h) => {
  const off = abs(((phi - LUG) / (2 * PI / LUGS) % 1 + 1.5) % 1 - .5) * 2 * PI / LUGS
  return smooth((DENT[0] - off) / DENT[1]) * smooth(1 - (h - 1.845) / DENT[4])
}

// a surface from rows of points: positions and normals, and its triangles (rows round, each closed)
const sheet = (rows, pos, nor) => {
  const n = rows[0].length, base = pos.length / 3
  rows.forEach((row, i) => row.forEach((p, j) => {
    const at = (ii, jj) => rows[min(max(ii, 0), rows.length - 1)][(jj + n) % n]
    const du = at(i, j + 1).map((v, k) => v - at(i, j - 1)[k]), dv = at(i + 1, j).map((v, k) => v - at(i - 1, j)[k])
    let c = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], l = hypot(...c)
    if (l < 1e-9) { c = [0, 1, 0]; l = 1 }
    pos.push(...p); nor.push(...c.map(v => v / l))
  }))
  return (i, j) => base + i * n + (j % n)
}
const quads = (at, i0, i1, js, idx) => { for (let i = i0; i < i1; i++) for (const j of js) idx.push(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i + 1, j)) }
const mesh = () => {
  const pos = [], nor = [], glass = [], paper = [], cap = []
  // the glass: up the foot's round, the faces (the label over them, round the jar), the shoulder, the neck
  const hs = [...Array.from({ length: 7 }, (_, i) => HEEL * (1 - cos(i / 6 * PI / 2))), FOOT, TOP, ...Array.from({ length: 15 }, (_, i) => CUT - .04 + i * (NECK + .02 - CUT + .04) / 14),
    ...Array.from({ length: 26 }, (_, i) => NECK + .03 + i * (1.8 - NECK - .03) / 25), 1.95].sort((a, b) => a - b)
  const at = sheet(hs.map(h => ANGLES.map(phi => { const r = reach(phi, h); return [r * sin(phi), h - MID, r * cos(phi)] })), pos, nor)
  const all = ANGLES.map((_, j) => j)
  const f = hs.indexOf(FOOT), t = hs.indexOf(TOP)
  quads(at, 0, f, all, glass); quads(at, t, hs.length - 1, all, glass); quads(at, f, t, all, paper)
  // the lid, turned
  const N = 192, lid = sheet(LID.map(([r, h]) => Array.from({ length: N }, (_, j) => { const phi = 2 * PI * j / N, w = dent(phi, h), d = r - DENT[3] * w; return [d * sin(phi), h + DENT[2] * w - MID, d * cos(phi)] })), pos, nor)
  quads(lid, 0, LID.length - 1, Array.from({ length: N }, (_, j) => j), cap)
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), parts: [glass, paper, cap] }
}

// ─── the shaders ───
const f = v => v.toFixed(5)
const COMMON = `#version 300 es
precision highp float;
const float PI = 3.14159265, HT = ${f(HT)}, Y0 = ${f(-MID)}, F = ${f(F)}, WALL = ${f(WALL)}, FLOOR = ${f(FLOOR - MID)}, LEVEL = ${f(LEVEL - MID)},
  NECK = ${f(NECK - MID)}, SLOPE = ${f(SLOPE)}, CONE = ${f(1 + SLOPE * (CUT - MID))}, TOP = ${f(TOP - MID)}, FOOT = ${f(FOOT - MID)}, SEAM = ${f(SEAM)},
  SHALLOW = ${f(SHALLOW)};
uniform vec3 eye, room, take, hue;           // hue: how much of each colour a radius of the honey scatters
uniform vec3 lc[5], ln[5], li[5], ll[5];      // the lamps in the jar's own turn: where, which way they shine, their light (radiance by area), radiance
uniform vec4 lx[5], ly[5];                    // their sides: which way, and half their size
uniform vec3 fall;                            // where the back lamp's shadow is cast from (see shade)
// ─ the jar's shadow on the ground at g (its own turn), how dark: fitted to the round jar's traced one (assets/jars/bake/shadow.webp), as the
// footprint swept away from a lamp, its edge softening as it goes, and a dark close about the foot ─
float hexd(vec2 p, float f) {                 // how far p is outside the hexagon with flats at f, its corners rounded as the glass's
  const vec3 k = vec3(-.866025404, .5, .577350269);
  p = abs(p.yx); p -= 2. * min(dot(k.xy, p), 0.) * k.xy;
  float r = ${f(ROUND)}; p -= vec2(clamp(p.x, -k.z * (f - r), k.z * (f - r)), f - r);
  return length(p) * sign(p.y) - r;
}
float swept(vec2 g, vec3 c, float w, float soft) {
  float hl = c.y - Y0;
  vec2 to = -c.xz, D = hl > HT + .05 ? to * HT / (hl - HT) : normalize(to) * 8.;
  vec2 across = vec2(-D.y, D.x) / length(D);
  float a = mod(atan(across.x, across.y) + PI / 6., PI / 3.) - PI / 6., r = cos(a) - ${f(.155 * ROUND)};     // the jar's half width, seen along the shadow
  float t = clamp(dot(g, D) / dot(D, D), 0., 1.), d = length(g - t * D) - r, e = .005 + t * length(D) * soft;
  return w * smoothstep(e, -e, d);
}
float shade(vec2 g) {
  float s = (1. - swept(g, lc[0], .051, .639)) * (1. - swept(g, lc[1], .043, .639)) * (1. - swept(g, fall, .586, .618));
  float d = max(hexd(g, F), 0.);
  s *= 1. - .155 * exp(-pow(d / .117, 1.35));
  return mix(.96, 1. - s, smoothstep(0., .02, d));
}
`
// the jar, in its own turn, to the picture: the eye's own arithmetic (assets/shot.js), its depth for the buffer
const VERT = `#version 300 es
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 nm;
uniform vec3 eye, fwd, rgt, up, mx, my;
out vec3 p, n;
void main() {
  p = at; n = nm;
  vec3 v = at - eye, w = vec3(dot(v, rgt), dot(v, up), dot(v, fwd));
  gl_Position = vec4(dot(w, mx), dot(w, my), w.z * ${f((2 * EYE + 2) / 14)} - ${f(2 * (EYE + 8) * (EYE - 6) / 14)}, w.z);
}`
const STUDIO = `
// a lamp seen along d from o by a surface that spreads what it mirrors over rough (radians): its rectangle, its edges blurred by the
// spread, and where the spread is wider than the lamp, its light spread as thin (each way: the blurred edge's area over the lamp's)
vec4 lamp(int i, vec3 o, vec3 d, float rough) {
  float dn = dot(d, ln[i]);
  if (dn >= 0.) return vec4(0., 0., 0., 1e9);
  float t = dot(lc[i] - o, ln[i]) / dn;
  vec3 h = o + d * t - lc[i];
  vec2 half_ = vec2(lx[i].w, ly[i].w), uv = vec2(dot(h, lx[i].xyz), dot(h, ly[i].xyz)) / half_, s = (.05 + rough * t) / half_;
  vec2 a = (1. + s) / (2. * s), keep = mix(vec2(1.), 1. / (2. * s * a * a * a * (1. - a / 2.)), step(1., s));
  vec2 w = smoothstep(1. + s, 1. - s, abs(uv)) * keep;
  return t > 0. ? vec4(ll[i] * w.x * w.y, t) : vec4(0., 0., 0., 1e9);
}
// the light a lamp gives a surface at q facing m: its light over the square of the way
vec3 shine(int i, vec3 q, vec3 m) {
  vec3 l = lc[i] - q; float d2 = dot(l, l); l *= inversesqrt(d2);
  return li[i] * max(dot(-l, ln[i]), 0.) * max(dot(m, l), 0.) / d2;
}
// what a line from o goes on to see: the floor (the blend's ground, lit, with the jar's shadow on it), the lamps, the dim room. A rough
// surface sees a lamp over the floor's edge, as the wide spread of its reflection reaches above it
vec3 env(vec3 o, vec3 d, float rough, bool mirror) {
  vec3 c = .44 * room;
  float tf = d.y < 0. ? (Y0 - o.y) / d.y : 1e9;
  if (tf < 40.) { vec2 g = (o + d * tf).xz; vec3 e = vec3(0.); for (int i = 0; i < 4; i++) e += shine(i, vec3(g.x, Y0, g.y), vec3(0., 1., 0.)); c = room * (e / PI + .05) * (1. - shade(g)); }
  for (int i = 0; i < 5; i++) {
    if (mirror ? i == 3 : i == 4) continue;
    vec4 l = lamp(i, o, d, rough);
    if (l.w < tf || rough > .2) c += l.rgb;
  }
  return c;
}`
// the label: where on it a point of the jar's side is (across the faces from the left corner of the front-left face, radii, SEAM - 6 to
// SEAM; down it)
const PLACE = `
vec2 onLabel(vec3 q) {
  float phi = atan(q.x, q.z), k = floor(phi / (PI / 3.)), a = (k + .5) * PI / 3.;
  float u = 1. + k + .5 + q.x * cos(a) - q.z * sin(a);
  return vec2(mod(u - SEAM, 6.) + SEAM - 6., (TOP - q.y) / (TOP - FOOT));
}
bool paper(vec3 q) { float v = (TOP - q.y) / (TOP - FOOT); return v >= 0. && v <= 1.; }
uniform sampler2D art;
// the label's print at l, as blurred as lod asks: the art across the two front faces; to their left its first column carried on, to their
// right its plain colour (one texel as it is: a coarser level of the art would bring in what is printed beside it)
vec3 ink(vec2 l, float lod) {
  if (l.x < 0.) return textureLod(art, vec2(0., l.y), 0.).rgb;
  if (l.x > 2.) return textureLod(art, vec2(1., .5), 0.).rgb;
  return lod > 0. ? textureLod(art, l / vec2(2., 1.), lod).rgb : texture(art, l / vec2(2., 1.)).rgb;
}`
const OUT = `
vec4 tone(vec3 c) {
  c = min(c, .8) + .2 * (1. - exp(-max(c - .8, 0.) / .2));                           // highlights roll off into white, as assets/shot.js
  return vec4(mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.);
}`
// the glass: what it mirrors, and what is seen through it, the honey and the far side
const GLASS = COMMON + STUDIO + PLACE + OUT + `
in vec3 p, n;
out vec4 o;
// the jar's flat sides, or inset by WALL its honey's: where a line from o enters and leaves them, and the side it leaves by
vec2 through(vec3 o, vec3 d, float inset, float lo, float hi, out vec3 m) {
  float t0 = -1e9, t1 = 1e9;
  m = vec3(0., 1., 0.);
  for (int i = 0; i < 20; i++) {
    vec3 s; float k;
    if (i < 6) { float a = (float(i) + .5) * PI / 3.; s = vec3(sin(a), 0., cos(a)); k = F - inset; }
    else if (i < 18) { float a = float(i - 6) * PI / 6.; s = vec3(sin(a), SLOPE, cos(a)) / sqrt(1. + SLOPE * SLOPE); k = CONE / sqrt(1. + SLOPE * SLOPE) - inset; }
    else if (i == 18) { s = vec3(0., -1., 0.); k = -lo; }
    else { s = vec3(0., 1., 0.); k = hi; }
    float dn = dot(s, d), h = k - dot(s, o);
    if (abs(dn) < 1e-6) { if (h < 0.) return vec2(1., 0.); continue; }
    float t = h / dn;
    if (dn > 0.) { if (t < t1) { t1 = t; m = s; } } else t0 = max(t0, t);
  }
  return vec2(t0, t1);
}
float fresnel(float c) { return .04 + .96 * pow(1. - clamp(c, 0., 1.), 5.); }
// what the honey scatters toward the eye along len of the line of sight from x, after before of honey: each lamp's light, reaching x
// through the honey between (the glass does not bar it, as in tools/bake.py; the label lets by what its paper does, as there), turned
// mostly onward (Henyey and Greenstein, g .5)
vec3 glow(vec3 x, vec3 d, float before, float len) {
  vec3 s = vec3(0.), m;
  for (int i = 0; i < 4; i++) {
    vec3 l = lc[i] - x; float d2 = dot(l, l); l *= inversesqrt(d2);
    float far = through(x, l, WALL, FLOOR, LEVEL, m).y;
    vec3 q = x + l * far, by = m.y == 0. && paper(q) ? .2 * ink(onLabel(q), 4.) : vec3(1.);
    s += li[i] * max(dot(-l, ln[i]), 0.) / d2 * .75 / (4. * PI * pow(1.25 - dot(l, d), 1.5)) * exp(-take * max(far, 0.)) * by;
  }
  return hue * s * exp(-take * before) * (1. - exp(-take * len)) / take;
}
// the label from within: its paper's back, lit through by what falls on its face
vec3 back(vec3 q, vec3 m) {
  vec3 e = vec3(0.); for (int i = 0; i < 4; i++) e += shine(i, q, m);
  return .2 * ink(onLabel(q), 4.) * e / PI + .02;
}
vec3 inside(vec3 o, vec3 d) {
  float path = 0.; vec3 got = vec3(0.), lit = vec3(0.);
  for (int b = 0; b < 6; b++) {
    vec3 m, mh;
    vec2 s = through(o, d, 0., Y0, NECK, m), h = through(o, d, WALL, FLOOR, min(LEVEL, NECK), mh);
    float a = max(h.x, 0.), len = max(0., min(h.y, s.y) - a);
    if (len > 0.) lit += glow(o + d * (a + len / 4.), d, path, len / 2.) + glow(o + d * (a + len * .75), d, path + len / 2., len / 2.);   // each half lit as its middle is
    path += len;
    vec3 q = o + d * s.y;
    if (m.y > .9) { got = env(q, d, .3, false); path += .6; break; }                 // up into the neck, under the lid
    // a line that has crossed hardly any honey yet, under the label's top, runs in the glass: in the thick foot, along the wall, or
    // across the honey's bottom edge. It is turned back by every side till it has crossed some, as the foot's slant faces mirror the
    // honey over them: no line runs the glass to a lamp or to the label's back unshaded (in the photographs the foot is the honey's
    // colour, and dark under it)
    bool clear = path < SHALLOW && q.y < TOP;
    if (paper(q) && m.y == 0. && !clear) { got = back(q, m); break; }
    vec3 e = refract(d, -m, 1.5);
    if (dot(e, e) < .01 || clear && m.y > -.5) { d = reflect(d, m); o = q; continue; }   // turned back by the side's own mirror
    got = env(q, e, q.y < FOOT ? .3 : .02, false) * (1. - fresnel(dot(e, m))); break;   // the moulded foot's glass is not clear enough to show a lamp's edge
  }
  return got * exp(-take * path) + lit;
}
// the neck: a ring of glass round the honey, upright
vec3 neck(vec3 o, vec3 d) {
  float r = length(o.xz), A = dot(d.xz, d.xz), B = dot(o.xz, d.xz), t = (-B + sqrt(max(B * B - A * (dot(o.xz, o.xz) - r * r), 0.))) / max(A, 1e-6);
  float hi = B * B - A * (dot(o.xz, o.xz) - pow(${f(.795 - WALL)}, 2.)), path = o.y < LEVEL && hi > 0. ? 2. * sqrt(hi) / A : 0.;
  vec3 q = o + d * t, m = vec3(q.x, 0., q.z) / r, e = refract(d, -m, 1.5);
  if (dot(e, e) < .01) e = reflect(d, m);
  return env(q, e, .03, false) * exp(-take * path) + (path > 0. ? glow(o - d * B / A, d, 0., path) : vec3(0.));
}
void main() {
  vec3 v = normalize(eye - p), nn = normalize(n);
  if (dot(nn, v) < 0.) nn = normalize(nn - v * dot(nn, v) * 1.01);
  float fr = fresnel(dot(nn, v));
  vec3 d = refract(-v, nn, 1. / 1.5), c = fr * env(p, reflect(-v, nn), .02, true);
  float heel = smoothstep(Y0 + ${f(HEEL + .02)}, Y0 + ${f(HEEL - .02)}, p.y);          // the foot's round sends what enters it down into the jar's own shadow
  c += (1. - fr) * (1. - heel) * (p.y > NECK ? neck(p, d) : inside(p + d * 1e-4, d));
  float lid = smoothstep(.12, 0., ${f(1.845 - MID)} - p.y);                       // the lid's shade on the glass under it
  o = tone(c * (1. - .7 * lid));
}`
// the label's paper: its print, lit as a matte sheet, and a soft sheen
const PAPER = COMMON + STUDIO + PLACE + OUT + `
in vec3 p, n;
out vec4 o;
void main() {
  vec3 v = normalize(eye - p), nn = normalize(n), e = vec3(0.);
  for (int i = 0; i < 4; i++) e += shine(i, p, nn);
  vec3 c = ink(onLabel(p), 0.);
  float fr = .02 + .98 * pow(1. - max(dot(nn, v), 0.), 5.);
  o = tone(c * (e / PI + .44 * room) + fr * .6 * env(p, reflect(-v, nn), .5, true));
}`
// the lid: lacquered tin brushed round, as tools/bake.py has the round jars' lid: gold metal, its roughness in streaks that run round it
// (BRUSH), its shine drawn out across the brushing (each streak a groove that tilts the surface across it, SPREAD), and a thin clear coat.
// The studio is gathered over that spread, TAPS sight lines across the brush, each softened by the roughness
const TIN = COMMON + STUDIO + OUT + `
in vec3 p, n;
out vec4 o;
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) { vec2 i = floor(q), f = fract(q); f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
void main() {
  vec3 v = normalize(eye - p), nn = normalize(n);
  vec3 t = normalize(vec3(p.z, 0., -p.x) + vec3(1e-6, 0., 0.)), b = normalize(cross(nn, t));      // along the brush, round the lid; across it
  // the brushing's streaks, three finenesses of them (streaks to a radius), each let go where it would be finer than a pixel
  float along = length(p.xz) + p.y, phi = atan(p.x, p.z), px = fwidth(along), grain = .5;
  for (int k = 0; k < 3; k++) { float fq = 60. * pow(2.7, float(k)); grain += .45 * (noise(vec2(along * fq, phi * (1. + float(k)))) - .5) * clamp(1. / (px * fq * 2.) - .5, 0., 1.); }
  float rough = ${f(BRUSH[0])} + ${f(BRUSH[1] - BRUSH[0])} * grain;
  nn = normalize(nn + b * ${f(BUMP)} * (grain - .5));                                // each streak tilts the surface a little across the brush
  vec3 gold = vec3(${GOLD.map(f)}), c = vec3(0.);
  for (int k = 0; k < ${TAPS}; k++) {
    vec3 m = normalize(nn + b * ${f(SPREAD)} * ((float(k) + .5) / ${TAPS}. * 2. - 1.)), r = reflect(-v, m);
    float cv = max(dot(m, v), 0.);
    c += (gold + (1. - gold) * pow(1. - cv, 5.)) * env(p, r, rough, true);
  }
  c *= ${f(SHINE)} / ${TAPS}.;
  vec3 r = reflect(-v, nn);
  c += ${f(COAT)} * (.04 + .96 * pow(1. - max(dot(nn, v), 0.), 5.)) * env(p, r, .06, true);   // its lacquer
  o = tone(c);
}`
// the jar's picture in its buffer, whose corner is at jar.xy on the page and which is jar.zw large: how much of it covers a pixel of the page
const SEEN = `
uniform sampler2D img; uniform ivec4 jar;
vec4 seen() { ivec2 q = ivec2(gl_FragCoord.xy) - jar.xy; return all(greaterThanEqual(q, ivec2(0))) && all(lessThan(q, jar.zw)) ? texelFetch(img, q, 0) : vec4(0.); }`
// the shadow, laid straight onto the page, as far as the jar will not cover it: jar and shadow fade as one
const DARK = COMMON + SEEN + `
in vec3 p, n;
uniform float alpha;
out vec4 o;
void main() {
  float far = smoothstep(${f(HEX.ground)}, ${f(HEX.ground * .62)}, length(p.xz));                // let go before its quad ends, as the bake's picture does
  o = vec4(0., 0., 0., shade(p.xz) * far * alpha * (1. - seen().a));
}`
// the jar's picture, taken from its buffer pixel for pixel and laid onto the page
const LAY = `#version 300 es
precision highp float;
${SEEN}
uniform float alpha; out vec4 o;
void main() { o = seen() * alpha; }`
const QUAD = `#version 300 es
layout(location = 0) in vec3 at;
uniform vec4 box;
void main() { gl_Position = vec4(box.xy + (at.xy * .5 + .5) * box.zw, 0., 1.); }`

const picture = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })

export default async function hex(gl) {
  const arts = await Promise.all(IDS.map(id => picture(new URL(`./jars/hex/${id}.webp`, import.meta.url))))
  const shape = mesh()
  let progs, vao, quad, flat, floor_, tex, fbo, rbo, rgb, res, size = [0, 0]

  const program = (vs, fs) => {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s))
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name) }
    return { p, u }
  }
  // what of the context's state is touched here, kept to be given back as it was
  const STATE = ['CURRENT_PROGRAM', 'VERTEX_ARRAY_BINDING', 'ARRAY_BUFFER_BINDING', 'DRAW_FRAMEBUFFER_BINDING', 'READ_FRAMEBUFFER_BINDING', 'RENDERBUFFER_BINDING',
    'ACTIVE_TEXTURE', 'BLEND_SRC_RGB', 'BLEND_DST_RGB', 'BLEND_SRC_ALPHA', 'BLEND_DST_ALPHA', 'BLEND_EQUATION_RGB', 'BLEND_EQUATION_ALPHA', 'DEPTH_FUNC',
    'DEPTH_WRITEMASK', 'CULL_FACE_MODE', 'FRONT_FACE', 'VIEWPORT', 'SCISSOR_BOX', 'COLOR_CLEAR_VALUE', 'DEPTH_CLEAR_VALUE', 'COLOR_WRITEMASK']
  const FLAGS = ['BLEND', 'DEPTH_TEST', 'CULL_FACE', 'SCISSOR_TEST', 'STENCIL_TEST', 'SAMPLE_ALPHA_TO_COVERAGE', 'RASTERIZER_DISCARD']
  const UNPACK = ['UNPACK_FLIP_Y_WEBGL', 'UNPACK_PREMULTIPLY_ALPHA_WEBGL', 'UNPACK_COLORSPACE_CONVERSION_WEBGL', 'UNPACK_ALIGNMENT', 'UNPACK_ROW_LENGTH',
    'UNPACK_SKIP_ROWS', 'UNPACK_SKIP_PIXELS', 'PIXEL_UNPACK_BUFFER_BINDING']
  const keep = (units = 1) => ({
    v: STATE.map(k => gl.getParameter(gl[k])), on: FLAGS.map(k => gl.isEnabled(gl[k])),
    t: Array.from({ length: units }, (_, i) => (gl.activeTexture(gl.TEXTURE0 + i), [gl.getParameter(gl.TEXTURE_BINDING_2D), gl.getParameter(gl.SAMPLER_BINDING)])),
  })
  const give = ({ v, on, t }) => {
    const [prog, va, ab, dfb, rfb, rb, active, ...rest] = v, [sr, dr, sa, da, er, ea, df, dm, cm, ff, vp, sb, cc, dc, wm] = rest
    t.forEach(([tx, sm], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.bindSampler(i, sm) })
    gl.useProgram(prog); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, ab)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dfb); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rfb); gl.bindRenderbuffer(gl.RENDERBUFFER, rb)
    gl.activeTexture(active); gl.blendFuncSeparate(sr, dr, sa, da); gl.blendEquationSeparate(er, ea); gl.depthFunc(df); gl.depthMask(dm)
    gl.cullFace(cm); gl.frontFace(ff); gl.viewport(...vp); gl.scissor(...sb); gl.clearColor(...cc); gl.clearDepth(dc); gl.colorMask(...wm)
    FLAGS.forEach((k, i) => on[i] ? gl.enable(gl[k]) : gl.disable(gl[k]))
  }

  const build = () => {
    const was = keep(), pack = UNPACK.map(k => gl.getParameter(gl[k]))
    progs = { glass: program(VERT, GLASS), paper: program(VERT, PAPER), tin: program(VERT, TIN), dark: program(VERT, DARK), lay: program(QUAD, LAY) }
    vao = gl.createVertexArray(); gl.bindVertexArray(vao)
    const buf = (data, loc, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); return b }
    buf(shape.pos, 0); buf(shape.nor, 1)
    const idx = shape.parts.flat(); let at = 0
    shape.ranges = shape.parts.map(p => [at, at += p.length])
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
    quad = gl.createVertexArray(); gl.bindVertexArray(quad)
    buf(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 0)
    flat = gl.createVertexArray(); gl.bindVertexArray(flat)                  // the ground under the jar, set anew each time: its corners turn with the eye
    floor_ = buf(new Float32Array(12), 0, gl.DYNAMIC_DRAW)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null)
    gl.activeTexture(gl.TEXTURE0)
    tex = Object.fromEntries(IDS.map((id, i) => {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, arts[i])
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      return [id, t]
    }))
    UNPACK.forEach((k, i) => k === 'PIXEL_UNPACK_BUFFER_BINDING' ? gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, pack[i]) : gl.pixelStorei(gl[k], pack[i]))
    fbo = gl.createFramebuffer(); res = gl.createFramebuffer(); rbo = rgb = null; size = [0, 0]      // what a lost context had is gone
    give(was)
  }
  // the buffers the jar is drawn into: as large as it needs, grown and never shrunk; four samples to a pixel, then one
  const room = (w, h) => {
    if (w <= size[0] && h <= size[1]) return
    const most = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
    size = [min(most, ceil(max(w, size[0]) / 128) * 128), min(most, ceil(max(h, size[1]) / 128) * 128)]
    for (const r of [rbo, rgb]) r && gl.deleteRenderbuffer(r)
    res && gl.deleteTexture(res.tex)
    const samples = min(4, gl.getParameter(gl.MAX_SAMPLES))
    rbo = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rbo); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, ...size)
    rgb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rgb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, ...size)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rgb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rbo)
    res.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, res.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, ...size)
    gl.bindFramebuffer(gl.FRAMEBUFFER, res); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, res.tex, 0)
  }
  build()

  const rot = (t, [x, y, z]) => [x * cos(t) - z * sin(t), y, x * sin(t) + z * cos(t)]       // from the page's frame into the jar's own, turned by t: what faced the eye is at -t
  const norm = v => { const l = hypot(...v); return v.map(c => c / l) }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  // the lamps, turned with the eye into the jar's own frame
  const lamps = turn => {
    const out = { lc: [], ln: [], lx: [], ly: [], li: [], ll: [] }
    for (const [c, [w, h], L, col, facing] of LAMPS) {
      const n = facing || norm(c.map(v => -v)), x = norm(cross([0, 1, 0], n).map(v => -v)), y = cross(n, x)
      out.lc.push(...rot(turn, c)); out.ln.push(...rot(turn, n)); out.lx.push(...rot(turn, x), w / 2); out.ly.push(...rot(turn, y), h / 2)
      out.li.push(...col.map(v => v * L * w * h)); out.ll.push(...col.map(v => v * L))
    }
    return out
  }
  const draw = ({ id, x, y, h, turn = 0, tip = TIP, roll = 0, a = 1, shadow = 0 }, W, H) => {
    if (gl.isContextLost() || !(a > 0) || !(h > 0) || !tex[id]) return
    tip = min(max(tip, 0), HEX.top)
    const dw = gl.drawingBufferWidth, dh = gl.drawingBufferHeight, k = dw / W, s = h / HT * (EYE - 1) / EYE
    const e = [0, EYE * sin(tip), EYE * cos(tip)], up = [0, cos(tip), -sin(tip)], fwd = e.map(v => -v / EYE)
    const eye = rot(turn, e), cam = { eye, fwd: rot(turn, fwd), rgt: rot(turn, [1, 0, 0]), up: rot(turn, up) }
    // where a point of the jar lands on the page, device pixels from its top left
    const dev = p => {
      const v = p.map((c, i) => c - eye[i]), dz = v.reduce((t, c, i) => t + c * cam.fwd[i], 0)
      const qx = v.reduce((t, c, i) => t + c * cam.rgt[i], 0) * EYE / dz, qy = v.reduce((t, c, i) => t + c * cam.up[i], 0) * EYE / dz
      return [k * (x + s * (cos(roll) * qx + sin(roll) * qy)), k * (y + s * (sin(roll) * qx - cos(roll) * qy))]
    }
    // clip coordinates for a buffer whose top left is (ox, oy) on the page and that is bw by bh, from (along the eye's right, its up, its depth)
    const clip = (ox, oy, bw, bh) => ({
      mx: [2 * k * s * EYE * cos(roll) / bw, 2 * k * s * EYE * sin(roll) / bw, 2 * (k * x - ox) / bw - 1],
      my: [-2 * k * s * EYE * sin(roll) / bh, 2 * k * s * EYE * cos(roll) / bh, 1 - 2 * (k * y - oy) / bh],
    })
    const ends = [-MID, MID].flatMap(yy => Array.from({ length: 24 }, (_, i) => [sin(i * PI / 12), yy, cos(i * PI / 12)])).map(dev)
    const [x0, y0] = [0, 1].map(i => max(0, floor(min(...ends.map(p => p[i])) - 2))), [x1, y1] = [0, 1].map(i => min([dw, dh][i], ceil(max(...ends.map(p => p[i])) + 2)))
    const bw = x1 - x0, bh = y1 - y0
    const was = keep(1), L = lamps(turn)
    const use = (prog, extra) => {
      gl.useProgram(prog.p)
      for (const [n, v] of Object.entries({ ...cam, ...L, room: ROOM[id], take: HONEY[id][0].map(t => t * PER), hue: HONEY[id][1].map(c => c * SCATTER * PER), fall: rot(turn, FALL), ...extra })) {
        const u = prog.u[n]
        if (!u) continue
        if (n === 'img' || n === 'art') gl.uniform1i(u, v)
        else if (typeof v === 'number') gl.uniform1f(u, v)
        else if (n === 'lx' || n === 'ly') gl.uniform4fv(u, v)
        else if (n === 'jar') gl.uniform4i(u, ...v)
        else gl.uniform3fv(u, v)
      }
    }
    for (const k of FLAGS) gl.disable(gl[k])
    gl.colorMask(true, true, true, true); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.blendEquation(gl.FUNC_ADD)
    gl.activeTexture(gl.TEXTURE0)
    if (bw > 0 && bh > 0) {
      room(bw, bh)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, bw, bh); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, bw, bh)
      gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW)
      gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, tex[id]); gl.bindSampler(0, null)
      const m = clip(x0, y0, bw, bh)
      for (const [part, prog] of [[2, progs.tin], [0, progs.glass], [1, progs.paper]]) {
        use(prog, { ...m, art: 0 })
        const [from, to] = shape.ranges[part]
        gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_SHORT, from * 2)
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, res)
      gl.blitFramebuffer(0, 0, bw, bh, 0, 0, bw, bh, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE)
    }
    // onto the page: the shadow where the jar will not stand, then the jar, both faded by a
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, was.v[3]); gl.viewport(0, 0, dw, dh)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindTexture(gl.TEXTURE_2D, res.tex || tex[id])
    const jar = { jar: [x0, dh - y1, max(bw, 0), max(bh, 0)], img: 0 }
    if (shadow > 0) {
      const g = HEX.ground
      gl.bindVertexArray(flat); gl.bindBuffer(gl.ARRAY_BUFFER, floor_)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([[-g, -g], [g, -g], [-g, g], [g, g]].flatMap(([gx, gz]) => rot(turn, [gx, -MID, gz]))))
      use(progs.dark, { ...clip(0, 0, dw, dh), ...jar, alpha: shadow * a })
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    if (bw > 0 && bh > 0) {
      gl.bindVertexArray(quad)
      use(progs.lay, { ...jar, alpha: a })
      gl.uniform4f(progs.lay.u.box, 2 * x0 / dw - 1, 1 - 2 * y1 / dh, 2 * bw / dw, 2 * bh / dh)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    give(was)
  }
  return { draw, build }
}
