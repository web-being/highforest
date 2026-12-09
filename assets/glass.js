// A High Forest jar drawn live as the thing it is: its glass and the honey in it, its label, the seal that runs from the label over the
// lid, the brushed lid with its lugs, each a surface in three dimensions, lit by tools/bake.py's studio, so that a page may tip and turn it
// as it likes and every highlight and reflection moves as it would. The call is assets/shot.js's, so that a page can take either:
//
//   const draw = await glass(canvas, kind)               // one WebGL2 context; throws where there is none, or where it would be drawn in software
//   draw.size(width, height, pixelRatio)                  // the canvas in CSS pixels
//   draw([{ id, kind, x, y, h, turn, tip, roll, a, shadow, ground }])    // as assets/shot.js has them; eye and swept are not needed here
//   draw.tips, draw.kind(260), draw.warm(260), draw.drop(130)            // as there: the 50 g jar is ./hex.js's, on this canvas
//
// What is not worked out here is taken from what tools/bake.py made of the same jar: the outlines, the glass's thickness, the lid and its
// lugs, the label and its seal (bake.py's FOOT, NECK, CAP, DENT, STRIP, TAB, SLEEVE), the studio's lamps and the room, and the shadow on the
// ground, which bake.py traced in Cycles (bake/shadow.webp, bake/shadow-<id>.webp): the ground is a plane and the light stands still
// about the jar, so that picture of the ground is the ground's, whatever the eye. The honey is each blend's, by what a radius of it takes
// from red, green and blue and how much it sends back, fitted (HONEY) so that at the eye a page rests a jar at it comes out as the baked one.
import { KINDS, IDS, EYE, TIP } from './shot.js'

const { PI, sin, cos, sqrt, min, max, abs, atan2, round, hypot, exp } = Math
const RAD = PI / 180
const clamp = (x, a, b) => min(b, max(a, x))
const ease = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t)
const interp = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; if (x >= xs.at(-1)) return ys.at(-1); let a = 0, b = xs.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (xs[m] <= x) a = m; else b = m } return ys[a] + (ys[b] - ys[a]) * (x - xs[a]) / (xs[b] - xs[a]) }
const arc = (cx, cy, r, a, b, n = 10, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * RAD; return [cx + r * cos(t), cy + ry * sin(t)] })
const dedupe = pts => pts.filter((p, i) => !i || abs(p[0] - pts[i - 1][0]) + abs(p[1] - pts[i - 1][1]) > 1e-6)
const fine = (pts, r, step) => pts.flatMap((b, i) => {
  if (!i) return [b]
  const a = pts[i - 1], n = abs(a[0] - r) < 1e-6 && abs(b[0] - r) < 1e-6 ? Math.ceil(abs(b[1] - a[1]) / step) : 1
  return Array.from({ length: n }, (_, k) => k + 1 === n ? b : [b[0], a[1] + (b[1] - a[1]) * (k + 1) / n])
})

// ─── the jars, in radii of the body, as tools/bake.py has them ───
const WALL = .07, WIDE = 1.004, STRIP = .223, TAB = .35, MARGIN = .04            // the glass; the label's cylinder; the seal's half width (radians) and its reach onto the lid
const APART = .1                                                                 // how far apart a pixel's two lines may leave the glass, or what they see differ, and the pixel be drawn with them alone
const FORM_N = 1024                                                              // the outline the glass is traced by, in rows: fine enough for the foot's small rounds
const DENTS = 4, LUG = .1, DENT = [20 * RAD, 4 * RAD, .012, .02, .05]            // the lid's lugs (bake.py, DENT)
const SHAPE = {
  130: (() => {
    const HT = 1.573, LID = 1.073, RIM = .9, IN = .858 - WALL, FLOOR = .085, DRAW = .8, CAPR = 1.002, ROUND = .04, LEVEL = 1
    return { HT, LID, LABEL: [.856, .155], LEVEL, RIM, IN, FLOOR, DRAW, CAPR, ROUND,
      FOOT: [[0, .018], [.7, .018], [.72, .005], ...arc(.785, .03, .025, -90, 0, 5), [.814, .09], [.835, .1], [.838, .114], [.86, .128], ...arc(.975, .16, .025, -90, 0, 5)],
      NECK: [[1, .827], ...arc(.86, .859, .14, 0, 91, 12, .09), [.858, 1.005], [.884, 1.013], [.9, 1.029]] }
  })(),
  ...Object.fromEntries([[260, [2.275, 1.79, [1.52, .181], 1.575]], [500, [3.4, 2.944, [2.335, 1.008], 2.7]]].map(([kind, [HT, LID, LABEL, TURN]]) => [kind, {
    HT, LID, LABEL, LEVEL: TURN + .1, RIM: .88, IN: .83 - WALL, FLOOR: .1, DRAW: TURN - .02, CAPR: .99, ROUND: .05,
    FOOT: [[0, .03], [.72, .03], [.76, .01], ...arc(.85, .15, .15, -90, 0, 10)],
    NECK: [[1, TURN], ...arc(.925, TURN, .075, 0, 90, 8), [.87, TURN + .08], [.86, TURN + .1], [.83, TURN + .11], [.83, LID - .06], [.88, LID - .05]] }]))
}
for (const s of Object.values(SHAPE)) {
  s.MOUTH = s.HT - .055
  s.HOLLOW = [[0, s.FLOOR], ...arc(1 - WALL - .09, s.FLOOR + .09, .09, -90, 0, 6), [1 - WALL, s.DRAW], ...arc(s.IN, s.DRAW, 1 - WALL - s.IN, 0, 90, 10, .08), [s.IN, s.MOUTH]]
  const FLAT = s.CAPR - s.ROUND, SHEET = .012, { HT, LID, ROUND } = s
  s.CAP = [[0, HT - .012], [FLAT - .162, HT - .012], [FLAT - .112, HT], [FLAT, HT], ...arc(FLAT, HT - ROUND, ROUND, 90, 0), ...arc(FLAT, LID + ROUND, ROUND, 0, -90),
    ...arc(FLAT, LID + ROUND, ROUND - SHEET, -90, 0), ...arc(FLAT, HT - ROUND, ROUND - SHEET, 0, 90), [FLAT - .112, HT - SHEET], [FLAT - .162, HT - 2 * SHEET], [0, HT - 2 * SHEET]]
  s.OVER = Array.from({ length: 10 }, (_, i) => [WIDE - ROUND + ROUND * cos(i * 10 * RAD), HT + .002 - ROUND + ROUND * sin(i * 10 * RAD)])   // the seal round the lid's edge
}
// The honey, each blend's in each jar: what a radius takes from red, green and blue, how much it scatters, how far the lamps' light crosses
// it first (times the way in), how much more it sends back for scattering many times over, and how much light it carries round from any
// side (see glow), and for a creamed honey the colour of its pale body (see through). tools/bake.py's (HONEYS) is made for Cycles, which follows light through many scatterings; here it is followed in once,
// so each is fitted anew against the baked jar at rest (the honey over the label, its lit part and thin edge, the honey in the foot, by
// the Oklab recipe of assets/brew.js's round 7; for the cream and the dark brown a wider mask of honey's hue), each jar by itself.
// Exported, with LIDK, so that a fitting script can set them on a page
export const HONEY = {
  130: { sunshine: [[.859, 6.89, 35.203], 2.201, 1, .471, .113], 'soothing-berry': [[.726, 2.093, 37.809], 20, 1, 1.822, .01, [.282, .193, .059]], 'grounding-rest': [[2.981, 6.856, 14.592], 1.461, 1, .888, .075] },
  260: { sunshine: [[1.558, 5.16, 25.427], 2.06, 1, .673, .188], 'soothing-berry': [[.856, 2.413, 10.529], 12.784, 1, 1.55, .048, [.225, .149, .054]], 'grounding-rest': [[3.264, 4.248, 22.286], 1.07, 1, .419, .094] },
  500: { sunshine: [[2.331, 6.818, 15.962], 2.435, 1, .662, .206], 'soothing-berry': [[3.44, 7.177, 22.132], 17.086, 1, .622, .243, [.259, .156, .044]], 'grounding-rest': [[3.483, 5.434, 14.881], 1.199, 1, .779, .077] },
}
// the room each blend's jar was baked in: the page's ground for it (tokens.css --flood-*), as light
const oklch = (l, c, h) => {
  const a = c * cos(h * RAD), b = c * sin(h * RAD), l_ = (l + .3963377774 * a + .2158037573 * b) ** 3, m_ = (l - .1055613458 * a - .0638541728 * b) ** 3, s_ = (l - .0894841775 * a - 1.2914855480 * b) ** 3
  return [4.0767416621 * l_ - 3.3077115913 * m_ + .2309699292 * s_, -1.2684380046 * l_ + 2.6097574011 * m_ - .3413193965 * s_, -.0041960863 * l_ - .7034186147 * m_ + 1.7076147010 * s_].map(v => max(v, 0))
}
const FLOOD = { sunshine: oklch(.36, .11, 252), 'soothing-berry': oklch(.30, .115, 322), 'grounding-rest': oklch(.33, .085, 152) }
const unshow = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
// the studio (tools/bake.py, build): a softbox high to the left, a strip to the right, a card low in front, a lamp behind; each aimed at the
// jar's middle, the whole of it as much higher about a taller jar as that jar's middle is. Which mirrors see each: the glass the key and the
// strip (the card is kept out of it, bake.py's light linking), the lid those and the card; none the lamp behind, which shines through the
// honey and is seen through the glass. A pale card behind stands in mirrors alone (bake.py's sky, 1.6)
const LAMPS = [[[-4.6, -4.4, 4.6], [3.4, 4.6], 1000, [1, 1, 1]], [[4.4, -1.6, 1.6], [.7, 5.5], 300, [.96, .98, 1]], [[.6, -6.5, .9], [6, 2.6], 100, [1, 1, 1]], [[1.6, 5.2, 3.4], [4, 3], 700, [1, .97, .92]]]
const GAIN = .488, SKY = 1.6
export const LIDK = [.14, .095, .8, 0, .35, .15, 140]     // the lid's brushing: its lobe along the brush and across it; its look at the room's softness; (unused); the streaks, the lacquer, the streaks' coarsest

// ─── meshes ───
const geo = () => ({ pos: [], nor: [], aux: [], idx: [] })
// a sheet of rows of points, each row round or open; each point's normal from the points about it, and a row drawn to one point (a lathe's
// axis) takes the mean of the next row's, so that it turns the way the sheet does
const sheet = (g, rows, closed = true, aux) => {
  const n = rows[0].length, m = rows.length, base = g.pos.length / 3, from = g.idx.length, nor = []
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const p = rows[i][j], a = rows[i][closed ? (j + 1) % n : min(j + 1, n - 1)], b = rows[i][closed ? (j + n - 1) % n : max(j - 1, 0)], c = rows[min(i + 1, m - 1)][j], d = rows[max(i - 1, 0)][j]
    const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = hypot(nx, ny, nz)
    nor.push(l < 1e-12 ? null : [nx / l, ny / l, nz / l])
  }
  for (let i = 0; i < m; i++) if (nor[i * n] === null) {
    const k = i + 1 < m && nor[(i + 1) * n] ? i + 1 : i - 1, sum = [0, 1, 2].map(c => Array.from({ length: n }, (_, j) => nor[k * n + j]?.[c] || 0).reduce((a, v) => a + v, 0)), l = hypot(...sum) || 1
    for (let j = 0; j < n; j++) nor[i * n + j] = sum.map(v => v / l)
  }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const p = rows[i][j]
    g.pos.push(p[0], p[1], p[2]); g.nor.push(...(nor[i * n + j] || [0, 0, 1])); g.aux.push(...(aux ? aux(i, j, p) : [0, 0, 0, 0]))
  }
  const k = (i, j) => base + i * n + (closed ? j % n : j)
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < (closed ? n : n - 1); j++) g.idx.push(k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i, j), k(i + 1, j + 1), k(i + 1, j))
  return [from, g.idx.length]
}
// an outline's corners sharper than 40° kept sharp (bake.py, lathe: smooth, sharp from 40°): the point twice, so that each face beside it
// takes its own slope there and does not spread the corner's over its length
const corners = pts => pts.flatMap((p, i) => {
  if (!i || i == pts.length - 1) return [p]
  const a = atan2(p[1] - pts[i - 1][1], p[0] - pts[i - 1][0]), b = atan2(pts[i + 1][1] - p[1], pts[i + 1][0] - p[0]), t = abs(b - a) % (2 * PI)
  return min(t, 2 * PI - t) > 40 * RAD ? [p, p] : [p]
})
// an outline's slope (its radius's rise, dr/dz) at a height, as bake.py shades its lathe: smooth, the faces' normals at each point averaged
// and drawn across each face from one end to the other, unless the faces meet sharper than 40°, where each keeps its own. The outline
// itself stays as it is, faces and all; only the light it bends and mirrors goes round its rounds smoothly, without a step at each face
const shaded = pts => {
  const up = pts.filter((p, i) => !i || p[1] > pts[i - 1][1] + 1e-9), face = up.slice(1).map((p, i) => { const dr = p[0] - up[i][0], dz = p[1] - up[i][1], l = hypot(dr, dz); return [dz / l, -dr / l] })
  const end = (f, j) => { const a = face[f], b = face[j]; if (!b || a[0] * b[0] + a[1] * b[1] < cos(40 * RAD)) return a; const l = hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l] }
  const zs = up.map(p => p[1])
  return z => {
    let f = 0; while (f < face.length - 1 && zs[f + 1] < z) f++
    const t = min(1, max(0, (z - zs[f]) / (zs[f + 1] - zs[f]))), a = end(f, f - 1), b = end(f, f + 1), n = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    return -n[1] / max(n[0], 1e-4)
  }
}
const ring = (r, z, a) => [r * sin(a), -r * cos(a), z]          // bake.py's lathe: round from the front (−y) toward +x
const lathe = (outline, n, push = ring) => outline.map(([r, z]) => Array.from({ length: n }, (_, j) => push(r, z, 2 * PI * j / n)))
// a jar's parts in its own frame, the label's middle to the front: the glass up into the lid, the label, the lid pressed in at its lugs,
// and each blend's seal, one strip of the label's paper up from its top edge, round the lid's edge and onto its top (bake.py, sealing)
function shapes(kind) {
  const s = SHAPE[kind], g = geo(), parts = {}
  parts.glass = sheet(g, lathe(corners(dedupe([...s.FOOT, ...s.NECK, [s.RIM, s.LID + .03]])), 128))
  parts.label = sheet(g, lathe([[WIDE, s.LABEL[1]], [WIDE, s.LABEL[0]]], 192))
  const top = s.CAP[1][0], outside = s.CAP.slice(0, s.CAP.findIndex((p, i) => i > 3 && abs(p[1] - s.LID) < 1e-9) + 1)   // the lid's outside (no eye sees under it), its flat top in rings
  parts.lid = sheet(g, lathe(dedupe(fine([...Array.from({ length: 16 }, (_, i) => [top * i / 16, s.CAP[0][1]]), ...outside.slice(1)], s.CAPR, .015)), 192, (r, z, a) => {
    const off = ((a - LUG + PI / DENTS) % (2 * PI / DENTS) + 2 * PI / DENTS) % (2 * PI / DENTS) - PI / DENTS
    const w = ease((DENT[0] / 2 - abs(off)) / DENT[1]) * ease(1 - (z - s.LID) / DENT[4]), k = r > 1e-6 ? 1 - DENT[3] * w / r : 1
    return ring(r * k, z + DENT[2] * w, a)
  }))
  KINDS[kind].seal.forEach((mid, i) => {
    const xs = Array.from({ length: 25 }, (_, j) => (j / 12 - 1) * WIDE * sin(STRIP)), turn = ([x, y, z]) => [x * cos(mid) - y * sin(mid), x * sin(mid) + y * cos(mid), z]
    const rows = [[WIDE, s.LABEL[0]], [WIDE, (s.LABEL[0] + s.OVER[0][1]) / 2], ...s.OVER].map(([r, z]) => xs.map(x => [x, -sqrt(r * r - x * x), z])).concat([xs.map(x => [x, TAB - WIDE, s.HT + .002])])
    parts['seal-' + IDS[i]] = sheet(g, rows.map(row => row.map(turn)), false, (_, __, p) => [(atan2(p[0], -p[1])) / (2 * PI) + .5, 0, 0, 0])
  })
  // the outline the glass is traced by inside: its outside and the hollow's radius by height, and their slopes (a row of a texture)
  const out = dedupe([...s.FOOT.slice(3), ...s.NECK, [s.RIM, s.MOUTH]]), hol = s.HOLLOW.slice(1), N = FORM_N, row = new Float32Array(N * 4)
  // the foot (bake.py, FOOT: the 130 g jar's small ring, the larger jars' round): traced inside as the glass straight down from over it, whose
  // small rounds would break a grazing line into a dashed line of glints, and which no line from over the ground sees much of
  const toe = kind == 130 ? .09 : .15, fo = z => interp(max(z, toe), out.map(p => p[1]), out.map(p => p[0])), fi = z => z < s.FLOOR ? 0 : interp(z, hol.map(p => p[1]), hol.map(p => p[0]))
  const so = shaded(out), si = shaded(hol)
  for (let i = 0; i < N; i++) {
    const z = s.MOUTH * i / (N - 1)
    row.set([fo(z), fi(z), z < toe ? 0 : so(z), z > s.FLOOR ? si(z) : 0], i * 4)
  }
  return { g, parts, row, N }
}

// ─── the shaders ───
const f = v => (+v).toFixed(5)
// ─── the shadow on the ground: one rule for every jar ───
// The 130 g jar's shadow (bake.py traced it: bake/shadow.webp, as its first eye, TIP, saw the floor) is every jar's: laid about the jar's
// own foot where it stands on the floor, and drawn out from it as far as the jar is taller. The floor `sd` radii outside the foot of a
// jar `ht` radii high is as dark as the 130 g jar's floor is (130's ht / ht) × sd outside its foot, the same way round: a jar twice as
// high throws a shadow twice as long, as soft, as dark, and no more, and the foot keeps its own outline, round or six-sided (./hex.js
// takes this from here). Under the foot (sd below 0) the foot's outline is laid on the 130 g jar's. g: the floor's point, the studio's x
// and depth toward the eye, in the jar's radii from its axis
const C130 = KINDS[130]
// where a jar's outline meets the floor: its outermost point as low as its lowest (bake.py, FOOT); the 130 g jar's stands on a ring
const stands = s => { const low = min(...s.FOOT.map(p => p[1])); return max(...s.FOOT.filter(p => p[1] <= low + .006).map(p => p[0])) }
const FOOT130 = stands(SHAPE[130])
export const CAST = `
float cast_(sampler2D pic, vec2 g, float sd, float ht) {
  float r = max(length(g), 1e-4);
  vec2 h = g / r * (sd < 0. ? r / max(r - sd, 1e-3) * ${f(FOOT130)} : ${f(FOOT130)} + sd * ${f(C130.ht)} / ht);
  vec3 q = vec3(h.x, ${f(-C130.ht / 2)}, h.y), e = vec3(0., ${f(EYE * sin(TIP))}, ${f(EYE * cos(TIP))}), s = e + (q - e) * (${f(EYE * EYE)} / dot(e, e - q));
  vec2 uv = vec2(s.x, dot(s, vec3(0., ${f(cos(TIP))}, ${f(-sin(TIP))}))) / vec2(${f(2 * C130.shade[0])}, ${f(-2 * C130.shade[1])}) + .5;
  vec2 edge = smoothstep(0., .16, uv) * smoothstep(0., .16, 1. - uv);
  return all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.))) ? max(0., texture(pic, uv).r - .012) / .988 * edge.x * edge.y : 0.;
}`
// how far about a jar's middle, on the picture, its shadow may fall (in its radii, across and up and down): the 130 g jar's (KINDS, ground),
// drawn out from the foot as its shadow is
export const beyond = ht => (C130.ground[0] - FOOT130) * ht / C130.ht          // how far past its foot a jar ht radii high may darken the floor
const reach = (s, ht) => [stands(s) + beyond(ht), ht / 2 + (C130.ground[1] - C130.ht / 2) * ht / C130.ht]

const VERT = `#version 300 es
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 nm;
layout(location = 2) in vec4 ax;
uniform mat4 vp; uniform vec2 turn;            // the eye's arithmetic onto the canvas; the jar's turn, its cosine and sine
out vec3 p, n, l; out vec4 x;
void main() {
  p = vec3(turn.x * at.x - turn.y * at.y, turn.y * at.x + turn.x * at.y, at.z); n = vec3(turn.x * nm.x - turn.y * nm.y, turn.y * nm.x + turn.x * nm.y, nm.z);
  l = at; x = ax;
  gl_Position = vp * vec4(p, 1.);
}`
const COMMON = `#version 300 es
precision highp float;
precision highp int;
const float PI = 3.14159265;
in vec3 p, n, l; in vec4 x;
uniform vec3 eye;                    // in the studio: the jar's foot at the middle of the floor, z up
uniform vec3 lc[4], ln[4], li[4], ll[4]; uniform vec4 lx[4], ly[4];   // the lamps: key, strip, card, back
uniform vec3 room, floorc;           // the room's light (bake.py: the world at .9), the floor's colour
uniform float ht, alpha;
uniform sampler2D shade; uniform float foot;   // the 130 g jar's shadow on the floor, as bake.py traced it (bake/shadow.webp): every jar's, by CAST; where this jar's foot meets the floor
out vec4 o;
${CAST}
// how much of the light the floor at g (the studio's x and y) has that the jar's shadow takes
float shadowAt(vec2 g) { return cast_(shade, vec2(g.x, -g.y), length(g) - foot, ht); }
float fres(float ci, float eta) {
  float s = eta * eta * (1. - ci * ci);
  if (s >= 1.) return 1.;
  float ct = sqrt(1. - s), a = (eta * ci - ct) / (eta * ci + ct), b = (ci - eta * ct) / (ci + eta * ct);
  return .5 * (a * a + b * b);
}
// a softbox seen along d from o, its cloth brightest in its middle, the softer the rougher the mirror
vec4 lamp(int i, vec3 o, vec3 d, float rough) {
  float dn = dot(d, ln[i]);
  if (dn >= 0.) return vec4(0., 0., 0., 1e9);
  float t = dot(lc[i] - o, ln[i]) / dn;
  vec3 h = o + d * t - lc[i];
  vec2 hf = vec2(lx[i].w, ly[i].w), uv = vec2(dot(h, lx[i].xyz), dot(h, ly[i].xyz)) / hf, s = (.01 + rough * t) / hf;   // a crisp edge in a smooth mirror
  vec2 w = smoothstep(1. + s, 1. - s, abs(uv)) / (1. + s);                         // blurred over a wider square, as much light in all
  return t > 0. ? vec4(ll[i] * w.x * w.y * (1.3 - .3 * min(dot(uv, uv), 2.)), t) : vec4(0., 0., 0., 1e9);
}
vec3 shine(int i, vec3 q, vec3 m) { vec3 v = lc[i] - q; float d2 = dot(v, v); v *= inversesqrt(d2); return li[i] * max(dot(-v, ln[i]), 0.) * max(dot(m, v), 0.) / d2; }
// what a line from o goes on to see: the floor (the room's colour, lit by the lamps), the room, and the lamps and the pale card behind as
// they stand in the mirror that asks (sees: 1 the key and the strip, 2 the card, 4 the lamp behind, 8 the pale card)
vec3 env(vec3 o, vec3 d, float rough, int sees) {
  vec3 c = room; float far = 1e9;
  if (d.z < -1e-4 && max(abs(o.x - d.x * o.z / d.z), abs(o.y - d.y * o.z / d.z)) < 60.) {   // the floor: bake.py's, 120 radii square; past it the room
    far = -o.z / d.z; vec3 g = o + d * far, e = vec3(0.);
    for (int i = 0; i < 4; i++) e += shine(i, g, vec3(0., 0., 1.));
    c = floorc * (e / PI + room) * (1. - shadowAt(g.xy));
  }
  if ((sees & 8) != 0 && d.y > 1e-4) {
    float t = (${f(9)} - o.y) / d.y; vec3 h = o + d * t; float k = .02 + rough * t;
    if (t < far) c = mix(c, vec3(${f(SKY * GAIN)}), smoothstep(7. + k, 7. - k, abs(h.x)) * smoothstep(7. + k, 7. - k, abs(h.z - 4. - (ht - ${f(1.573)}) / 2.)));
  }
  for (int i = 0; i < 4; i++) {
    if ((i < 2 && (sees & 1) == 0) || (i == 2 && (sees & 2) == 0) || (i == 3 && (sees & 4) == 0)) continue;
    vec4 l = lamp(i, o, d, rough); if (l.w < far) c += l.rgb;
  }
  return c;
}
// the honey's glow: the lamps' light where the line runs, turned mostly onward (Henyey and Greenstein, g .5, as bake.py's honey)
vec3 light(vec3 q, vec3 d) {
  vec3 s = vec3(0.);
  for (int i = 0; i < 4; i++) { vec3 v = lc[i] - q; float d2 = dot(v, v); v *= inversesqrt(d2); s += li[i] * max(dot(-v, ln[i]), 0.) / d2 * .75 / (4. * PI * pow(1.25 - dot(v, d), 1.5)); }
  return s;
}
vec3 tone(vec3 c) {
  c = min(c, .8) + .2 * (1. - exp(-max(c - .8, 0.) / .2));
  return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
}
void put(vec3 c) { o = vec4(tone(c), 1.) * alpha; }
// the paper's gloss: rough (.38) paper whitens toward its edge far less than a mirror does (Lagarde's Schlick for roughness), and what it
// mirrors its colour does not also send back
float sheen_(vec3 v, vec3 N) { float c = max(-dot(N, v), .02); return (.04 + (.62 - .04) * pow(1. - c, 5.)) * 2. / (1. + sqrt(1. + .0207 * (1. - c * c) / (c * c))); }   // and less of it at a slant, its roughness hiding itself (Smith, GGX, .38² = .144)
`
// the glass and the honey in it, as tools/bake.py made them: one clear body (glass and honey bend light alike, 1.5) inside the jar's outside, up
// to the honey's top, and the neck's glass round the air over it; in that body the honey, the hollow's shape (form's second number), takes
// light and scatters it. A line of sight is followed in, through the honey a step at a time, and out: through the side, the foot, or up
// through the honey's top into the neck and the lid's dark underside; where it would leave through the label it meets the label's back
const GLASS = COMMON + `
uniform highp sampler2D form; uniform float top, bot, flo, level, bandLo, bandHi, lidAt, lidR, dim, many, spread;
uniform vec3 fill;                   // the lamps' light about the jar's middle, from every side alike (see glow)
uniform vec3 take, sct;
uniform vec3 cream;                  // a creamed honey (Soothing Berry): a pale body that light does not cross, of this colour, lit where it lies under the glass (none: 0)
uniform int loops, lines;            // lines: how many to a pixel at first (1 or 2, see main)
vec4 R(float z) { float u = clamp(z / top, 0., 1.) * ${FORM_N - 1}.; int i = min(int(u), ${FORM_N - 2}); return mix(texelFetch(form, ivec2(i, 0), 0), texelFetch(form, ivec2(i + 1, 0), 0), u - float(i)); }
vec3 radial(vec3 q, int k) { vec4 s = R(q.z); return normalize(vec3(q.xy / max(length(q.xy), 1e-5), -(k == 0 ? s.z : s.w))); }
float meet(vec3 o, vec3 d, int k, bool out_) {
  float A = dot(d.xy, d.xy), B = dot(o.xy, d.xy), C = dot(o.xy, o.xy), z = o.z, t = -1.;
  if (A < 1e-8) return -1.;
  for (int i = 0; i < 4; i++) {
    float r = k == 0 ? R(z).x : R(z).y, D = B * B - A * (C - r * r);
    if (D < 0.) return -1.;
    t = (out_ ? -B + sqrt(D) : -B - sqrt(D)) / A;
    z = clamp(o.z + t * d.z, 0., top);
  }
  return t;
}
// what honey at q sends along d: each lamp's light that comes in through the glass and not through the label or under the lid, less what
// the honey took of it on its way in, turned toward d as the honey turns it (Henyey and Greenstein, g .5, as bake.py's); and the light it
// scatters many times over, the more the more it scatters than takes (many), and so carries round behind the label too (spread)
vec3 glow(vec3 q, vec3 d) {
  vec3 s = vec3(0.);
  for (int i = 0; i < 4; i++) {
    vec3 v = lc[i] - q; float d2 = dot(v, v); v *= inversesqrt(d2);
    float A = dot(v.xy, v.xy), B = dot(q.xy, v.xy), C = dot(q.xy, q.xy) - 1., t = A > 1e-6 ? (-B + sqrt(max(B * B - A * C, 0.))) / A : 1e3, z = q.z + v.z * t;
    if ((z > bandLo && z < bandHi) || z > lidAt) continue;                            // the label and the lid let no light in
    s += li[i] * max(dot(-v, ln[i]), 0.) / d2 * .75 / (4. * PI * pow(1.25 - dot(v, d), 1.5)) * exp(-take * max(t - ${f(WALL)}, 0.) * dim);   // the glass's wall is clear
  }
  vec3 a = sct / max(take + sct, vec3(1e-5));
  float far = min(.5, 1. / (take.g + sct.g));                                     // how far light from any side gets in: half a radius, or in a thick honey as far as it scatters
  // what scatters once, and what a deep honey sends back after scattering many times: its diffuse reflectance at that albedo, (1 − √(1 − a)) /
  // (1 + √(1 − a)) (a half-space that scatters evenly), so a creamed honey, which scatters far more than it takes, comes back pale and not
  // in the colour of its first scattering alone
  vec3 k = sqrt(1. - a), rd = (1. - k) / (1. + k);
  return (s + spread * fill * exp(-take * dim * far)) * (a + many * rd);          // and, scattered on through the whole of it, light from any side (spread)
}
vec3 lamplit(vec3 q) {
  // its face lit by the lamps that reach it through the glass, where each lamp's line leaves the jar's own outline, past the label and the
  // lid, and the room. What the label and the lid stop they stop softly, over a tenth of a radius, as light spreads in the cream before it
  // comes out again; and of it a little comes down within the cream to its foot under the label (.015, by eye: the bake's foot a dark brown)
  vec3 n = normalize(vec3(q.xy, max(q.z - level + .3, 0.) * 2.)), e = vec3(0.), stopped = vec3(0.);
  for (int i = 0; i < 4; i++) {
    vec3 v = lc[i] - q; float d2 = dot(v, v); v *= inversesqrt(d2);
    float t = meet(q, v, 0, true), z = t > 0. ? q.z + v.z * t : 1e3;
    vec3 l = li[i] * max(dot(-v, ln[i]), 0.) / d2;
    float wz = .1, s = clamp(smoothstep(bandLo - wz, bandLo + wz, z) * (1. - smoothstep(bandHi - wz, bandHi + wz, z)) + smoothstep(lidAt - wz, lidAt + wz, z), 0., 1.);
    stopped += l * s; e += l * (1. - s) * max(dot(n, v), 0.);
  }
  return (e + stopped * .015 * (1. - smoothstep(bandLo - .1, bandLo + .05, q.z))) / PI + room;
}
bool honeyAt(vec3 q) { return q.z > flo && q.z < level - .004 && dot(q.xy, q.xy) < R(q.z).y * R(q.z).y; }
// the honey over a stretch of a line: what it takes, and what it sends on, in eight steps
void through(vec3 o, vec3 d, float t, inout vec3 c, inout vec3 w) {
  // each step's light looked for where it is mostly scattered: half way in, or, in a honey so thick it scatters within a step, as deep as
  // it scatters (a creamed honey sends its light back from just under its face, as paint does)
  float dt = t / 8., deep = min(dt * .5, .5 / max(max(take.g, take.r) + sct.g, 1e-3));
  for (int k = 0; k < 8 * loops; k++) {
    vec3 q = o + d * (dt * float(k) + deep);
    if (!honeyAt(q)) continue;
    if (cream.r > 0.) { c += w * cream * lamplit(q); w = vec3(0.); return; }          // a creamed honey shows its face and nothing behind it
    vec3 T = exp(-(take + sct) * dt);
    c += w * (1. - T) * glow(q, d); w *= T;
  }
}
// a line leaving the glass under the lid that goes up into it meets its dark inside, the gold of its skirt and its underside
bool underLid(vec3 q, vec3 d) {
  float A = dot(d.xy, d.xy), B = dot(q.xy, d.xy), C = dot(q.xy, q.xy) - lidR * lidR;
  if (C < 0. && q.z >= lidAt) return A < 1e-8 ? d.z > 0. : q.z + d.z * (-B + sqrt(B * B - A * C)) / A > lidAt;   // from within its skirt: unless it goes out under the skirt's edge
  if (d.z <= 0. || q.z >= lidAt) return false;
  vec2 g = q.xy + d.xy * (lidAt - q.z) / d.z; return dot(g, g) < lidR * lidR;
}
const vec3 INSIDE = vec3(.8, .6, .27) * .18;                                     // its gold mirroring the jar and the floor under it, by eye against the bake
// how soft a lamp's edge is to a line (the glass's own polish, or as wide as one pixel's lines spread where that is wider), and which way
// the last line followed left the glass (the label's back: none, -z three times over), to tell where a pixel's lines part ways
float soft_ = .02; vec3 last_ = vec3(0.);
vec3 out_(vec3 q, vec3 d) { last_ = d; return underLid(q, d) ? INSIDE : env(q, d, soft_, 5); }   // what the glass lets through sees the lamp behind, not the pale card
// a line leaving the foot's ledge upward meets the jar again, under the body's round over it: how far (none: -1)
float again(vec3 o, vec3 e) {
  float a = 0., b = -1.;
  for (int i = 1; i <= 12; i++) { float t = .03 * float(i); vec3 s = o + e * t; float r = R(s.z).x; if (dot(s.xy, s.xy) < r * r) { b = t; break; } a = t; }
  if (b < 0.) return -1.;
  for (int i = 0; i < 6; i++) { float m = (a + b) * .5; vec3 s = o + e * m; float r = R(s.z).x; if (dot(s.xy, s.xy) < r * r) b = m; else a = m; }
  return b;
}
vec3 trace(vec3 o, vec3 d) {
  vec3 c = vec3(0.), w = vec3(1.); last_ = d;
  bool air = false;
  for (int b = 0; b < 8 * loops; b++) {
    vec3 N; float t, eta; int at = 0;
    if (!air) {
      float tx = meet(o, d, 0, true); if (tx < 1e-4) tx = 1e9;                         // out through the side
      float tb = d.z < 0. ? (bot - o.z) / d.z : 1e9;                                  // out through the foot
      float tl = 1e9, tn = 1e9, tt = d.z > 0. ? (top - o.z) / d.z : 1e9;               // up into the neck's air; from the neck's glass into it; up into the lid
      if (d.z > 0. && o.z < level) { float s = (level - o.z) / d.z; vec3 q = o + d * s; if (length(q.xy) < R(level).y) tl = s; }
      if (o.z > level - 1e-3) { float s = meet(o, d, 1, false); if (s > 1e-4 && o.z + d.z * s > level) tn = s; }
      t = min(min(tx, tb), min(min(tl, tn), tt));
      if (t > 1e8) break;
      through(o, d, t, c, w);
      if (w.r + w.g + w.b < 1e-4) { last_ = vec3(0., 0., 3.); return c; }
      vec3 q = o + d * t;
      if (t == tt) { d.z = -d.z; o = q + d * 1e-3; w *= vec3(.8, .6, .27); continue; }   // the lid's underside, its gold a mirror down into the honey
      if (t == tx && q.z > bandLo && q.z < bandHi) { last_ = vec3(0., 0., -3.); return c; }   // the label's back: no light reaches it through the honey
      N = t == tx ? -radial(q, 0) : t == tb ? vec3(0., 0., 1.) : t == tl ? vec3(0., 0., -1.) : radial(q, 1);
      eta = 1.5; at = t == tx || t == tb ? 2 : 1;
      o = q;
    } else {
      float tw = meet(o, d, 1, true); if (tw < 1e-4) tw = 1e9;                         // into the neck's glass
      float tl = d.z < 0. ? (level - o.z) / d.z : 1e9, tt = d.z > 0. ? (top - o.z) / d.z : 1e9;
      t = min(tw, min(tl, tt));
      if (t > 1e8) break;
      vec3 q = o + d * t;
      if (t == tt) { d.z = -d.z; o = q + d * 1e-3; w *= vec3(.8, .6, .27); continue; }
      N = t == tw ? -radial(q, 1) : vec3(0., 0., 1.);
      eta = 1. / 1.5; at = 3;
      o = q;
    }
    // across a face: all of it turned back past the critical angle; else on through it. What a face inside mirrors goes on into the jar's
    // own glass and honey, as what passes does, so it is not taken off; what the outside mirrors back in at the last is
    float ci = -dot(d, N), F = fres(ci, eta);
    if (F >= 1.) { d = reflect(d, N); o += d * 1e-3; continue; }
    vec3 e = refract(d, N, eta);
    if (at == 2) {
      float ta = e.z > 0. && o.z < bandLo ? again(o, e) : -1.;
      vec3 s = o + e * max(ta, 0.), M = radial(s, 0);
      if (ta < 0. || s.z > bandLo || dot(e, M) > -.01) return c + w * (1. - F) * out_(o, e);
      w *= (1. - F) * (1. - fres(-dot(e, M), 1. / 1.5)); d = refract(e, M, 1. / 1.5); o = s + d * 1e-3; air = false; continue;   // in again, through the glass and honey over the ledge
    }
    d = e; o += d * 1e-3; air = at == 1;
  }
  last_ = vec3(3., 0., 0.); return c + w * INSIDE;     // a line still caught in the glass after eight faces: as dark as the lid's inside, not the lamp it last pointed to
}
// what one line sees that meets the glass at q going v, the face there N: what the glass mirrors, and what it lets in
vec3 look(vec3 q, vec3 v, vec3 N) {
  float F = fres(-dot(v, N), 1. / 1.5);
  vec3 r = reflect(v, N);
  return F * (underLid(q, r) ? INSIDE : env(q, r, soft_, 9)) + (1. - F) * trace(q - N * 2e-3, refract(v, N, 1. / 1.5));
}
void main() {
  // the face's slope: over the label from the outline itself, as the mesh's normals blend across the neck's ring on its one long face up into
  // the lid; under it from the mesh, whose many short faces round the foot's small curves smoothly and keep its corners, as bake.py's shading does
  vec3 v = normalize(p - eye), N = p.z > bandLo ? radial(p, 0) : normalize(n);
  if (dot(N, v) > 0.) N = -N;
  // Every lamp's edge is as soft as the pixel's mirrored lines spread, and no harder. On a screen of fine pixels (two or more to a page's
  // pixel) one line for each; on a coarser one, two, at the ends of one diagonal, and where they part ways inside (the foot's small round,
  // the neck's bead, the label's edge and the honey's top seen through the glass) or see much apart, two more at the ends of the other,
  // every lamp's edge there as soft as they spread: one line meets those small things at a point, where the pixel covers a span, and
  // leaves a stair or a dashed glint as large as the pixel
  vec3 Nx = dFdx(N), Ny = dFdy(N), vx = dFdx(v), vy = dFdy(v), px = dFdx(p), py = dFdy(p), r = reflect(v, N);
  float fan = length(dFdx(r)) + length(dFdy(r));
  if (lines == 1) { soft_ = max(.02, fan); put(look(p, v, N)); return; }
  soft_ = max(.02, fan * .5);
  vec3 a = look(p - (px + py) * .25, normalize(v - (vx + vy) * .25), normalize(N - (Nx + Ny) * .25)), la = last_;
  vec3 b = look(p + (px + py) * .25, normalize(v + (vx + vy) * .25), normalize(N + (Nx + Ny) * .25)), c = (a + b) * .5;
  float apart = length(last_ - la);
  if (apart > ${f(APART)} || length(tone(a) - tone(b)) > ${f(APART)}) {
    soft_ = max(soft_, min(apart, 1.) * .5);
    c = c * .5 + (look(p + (px - py) * .25, normalize(v + (vx - vy) * .25), normalize(N + (Nx - Ny) * .25))
                + look(p - (px - py) * .25, normalize(v - (vx - vy) * .25), normalize(N - (Nx - Ny) * .25))) * .25;
  }
  put(c);
}`
// the label: the photographed one the whole way round, its middle to the jar's front; paper, matte with a soft gloss (bake.py: .38 rough)
const PAPER = COMMON + `
uniform sampler2D art; uniform vec2 band;
vec3 lit(vec3 N) { vec3 e = vec3(0.); for (int i = 0; i < 4; i++) e += shine(i, p, N); return e / PI + room; }
vec3 gloss(vec3 v, vec3 N) { return sheen_(v, N) * env(p, reflect(v, N), .45, 11); }
void main() {
  vec3 v = normalize(p - eye), N = normalize(n);
  vec2 uv = vec2(atan(l.x, -l.y) / (2. * PI) + .5, (band.y - l.z) / (band.y - band.x));
  float w = fract(uv.x + .5);                                                     // where the art's ends meet the round goes on unbroken: the
  vec2 dx = dFdx(uv), dy = dFdy(uv), dw = vec2(dFdx(w), dFdy(w));                // gradient taken from whichever of the two is smooth there
  if (abs(dw.x) + abs(dw.y) < abs(dx.x) + abs(dy.x)) { dx.x = dw.x; dy.x = dw.y; }
  put(textureGrad(art, uv, dx, dy).rgb * lit(N) * (1. - sheen_(v, N)) + gloss(v, N));
}`
// the seal: the same paper, printed in each column as the label's top margin there
const SEAL = COMMON + `
uniform sampler2D art; uniform vec2 band;
void main() {
  vec3 v = normalize(p - eye), N = normalize(n);
  if (dot(N, v) > 0.) N = -N;
  vec3 e = vec3(0.); for (int i = 0; i < 4; i++) e += shine(i, p, N);
  vec3 c = textureLod(art, vec2(x.x, ${f(MARGIN)}), 3.).rgb;
  float fr = sheen_(v, N);                                                        // as the label's paper (see gloss)
  put(c * (e / PI + room) * (1. - fr) + fr * env(p, reflect(v, N), .45, 11));
}`
// the lid: lacquered tin, brushed round, as the owner settled it in assets/brew.js (a satin lobe stretched along the brush, even)
const TIN = COMMON + `
uniform vec4 brush;                  // the brushed tin: its lobe's width along the brush and across it (bake.py: roughness .36, anisotropy .5, and its grooves' bump); how soft its look at the room
uniform float grain, coat, fine;      // fine: the streaks' coarsest, in streaks a radius;           // how much the brushing's streaks, round the lid, lighten and darken it (bake.py: its roughness .25 to .41 by streaks); the lacquer
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float noise1(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }
// the streaks: noise along the lid's outline (its height on the skirt, its radius on the top), the same all the way round; octaves finer
// than a pixel left out, so that it does not shimmer
float streaks(float s) {
  float w = fwidth(s), v = 0., a = .5, t = 0.;
  for (int k = 0; k < 4; k++) { float f = fine * pow(2.3, float(k)); float keep = 1. - smoothstep(.25, .5, w * f); v += a * keep * (noise1(s * f + float(k) * 17.) - .5); t += a; a *= .6; }
  return v / t;
}
void main() {
  vec3 v = normalize(p - eye), N = normalize(n);
  if (dot(N, v) > 0.) N = -N;
  vec3 T = normalize(vec3(-p.y, p.x, 0.) + vec3(1e-5, 0., 0.)), B;
  T = normalize(T - N * dot(T, N)); B = cross(N, T);
  // the lamps by the lobe of the brushed tin (anisotropic GGX: along the brush, across it, each widened by how wide the lamp looks from
  // here), and the room, the floor and the pale card in one soft look: even, as a lid this size on a page shows its brushing
  vec3 gold = vec3(.8, .6, .27), sum = vec3(0.);
  float nv = max(-dot(N, v), .05);
  for (int i = 0; i < 3; i++) for (int k = 0; k < 9; k++) {                       // each softbox as nine points across its cloth
    vec2 at = (vec2(float(k % 3), float(k / 3)) - 1.) * .667;
    vec3 q = lc[i] + lx[i].xyz * (at.x * lx[i].w) + ly[i].xyz * (at.y * ly[i].w) - p; float d2 = dot(q, q); vec3 l = q * inversesqrt(d2), h = normalize(l - v);
    float nl = dot(N, l); if (nl <= 0.) continue;
    float ax = brush.x, ay = brush.y;
    float ht = dot(h, T), hb = dot(h, B), hn = dot(h, N), kk = ht * ht / (ax * ax) + hb * hb / (ay * ay) + hn * hn;
    float D = 1. / (PI * ax * ay * kk * kk), vh = max(dot(l, h), 0.);
    vec3 F = gold + (1. - gold) * pow(1. - vh, 5.);
    float ac = .04, kc = 1. + hn * hn * (ac * ac - 1.), Dc = ac * ac / (PI * kc * kc), Fc = coat * (.04 + .96 * pow(1. - vh, 5.));   // and the lacquer over it (bake.py: .15, .2 rough)
    sum += (F * D * (1. - Fc) + Fc * Dc) / (4. * max(nl, .05) * nv) * li[i] / 9. * max(dot(-l, ln[i]), 0.) / d2 * nl;
  }
  vec3 r = reflect(v, N), Fr = gold + (max(vec3(1. - sqrt(brush.x)), gold) - gold) * pow(1. - nv, 5.);   // a rough face whitens less toward its edge (Lagarde's Schlick for roughness)
  sum += Fr * env(p, r, brush.z, 8);
  float wsum = 1.;
  vec3 c = sum / max(wsum, 1.) * (1. + grain * streaks(length(l.xy) + l.z) * mix(.15, 1., step(l.z, ht - .03)));   // fainter on the top, which mirrors the even card
  float fc = .04 + .96 * pow(1. - max(-dot(N, v), 0.), 5.);
  put(c * (1. - coat * fc) + coat * fc * env(p, reflect(v, N), .2, 11));            // the lacquer (bake.py: .15, .2 rough)
}`
// the shadow on the ground, as tools/bake.py traced it, laid where the eye sees the ground (assets/shot.js's own arithmetic)
const QUAD = `#version 300 es
layout(location = 0) in vec3 at;
uniform vec4 place; uniform vec2 half_, view;
out vec2 q;
void main() {
  q = at.xy * half_;
  vec2 p = q * vec2(1., -1.) * place.z, px = place.xy + vec2(p.x * cos(place.w) - p.y * sin(place.w), p.x * sin(place.w) + p.y * cos(place.w));
  gl_Position = vec4((px / view * 2. - 1.) * vec2(1., -1.), 0., 1.);
}`
const DARK = `#version 300 es
precision highp float;
in vec2 q; uniform sampler2D shade, kept; uniform float tip, alpha, low, ht, foot; uniform vec2 own; uniform vec3 paint; out vec4 o;   // own: how far this jar's honey's shadow picture reaches
const float EYE = ${f(EYE)};
${CAST}
vec3 eyeAt(float t) { return vec3(0., EYE * sin(t), EYE * cos(t)); }
vec3 upAt(float t) { return vec3(0., cos(t), -sin(t)); }
vec2 seen(vec3 p, float t) { vec3 e = eyeAt(t), s = e + (p - e) * (EYE * EYE / dot(e, e - p)); return vec2(s.x, dot(s, upAt(t))); }
float within(vec2 uv) { return step(0., min(min(uv.x, uv.y), 1. - max(uv.x, uv.y))); }
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main() {
  vec3 e = eyeAt(tip), d = vec3(q.x, 0., 0.) + q.y * upAt(tip) - e, at = e + d * ((-low - e.y) / min(d.y, -1e-6));
  if (paint.r < 0.) { o = vec4(0., 0., 0., cast_(shade, at.xz, length(at.xz) - foot, ht) * step(d.y, 0.) * alpha); return; }
  // the honey's own shadow, coloured, on a ground of the page's colour: its jar's own picture (bake.py, one for each honey and size)
  vec2 uv = seen(at, ${f(TIP)}) / (own * vec2(2., -2.)) + .5, edge = smoothstep(0., .16, uv) * smoothstep(0., .16, 1. - uv);
  float k = edge.x * edge.y * within(uv) * step(d.y, 0.) * alpha;
  vec3 t = 2. * texture(kept, uv).rgb;
  t = 1. + sign(t - 1.) * max(abs(t - 1.) - .025, 0.);
  vec3 g = srgb(paint), s = srgb(paint * mix(vec3(1.), t, k));
  vec3 lose = 1. - s / max(g, 1e-4), gain = (s - g) / max(1. - g, 1e-4);
  float w = clamp(max(max(max(lose.r, lose.g), lose.b), max(max(gain.r, gain.g), gain.b)), 0., 1.);
  o = vec4(max(s - g * (1. - w), 0.), w);
}`

const picture = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => im.decode().then(() => ok(im), () => ok(im)); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })
const breath = () => new Promise(ok => requestAnimationFrame(() => ok()))
const bitmap = im => createImageBitmap(im, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }).catch(() => im)   // decoded off the page's thread

export default async function glass(cv, first = 130) {
  // drawn in software one picture takes seconds: there the jar is not drawn, and the page keeps assets/shot.js. That is asked of a canvas
  // of its own, let go at once, so that the page's canvas, if this does not start, is still free to be what assets/shot.js asks of it
  {
    const probe = document.createElement('canvas').getContext('webgl2')
    if (!probe) throw Error('No WebGL2 here.')
    const maker = probe.getExtension('WEBGL_debug_renderer_info'), drawnBy = probe.getParameter(maker ? maker.UNMASKED_RENDERER_WEBGL : probe.RENDERER)
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    if (/swiftshader|llvmpipe|software|basic render/i.test(drawnBy)) throw Error(`No graphics hardware here (${drawnBy}): the jar is not drawn in software.`)
  }
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false })
  if (!gl) throw Error('No WebGL2 here.')
  // the 50 g jar first (a reader who chose it comes back to it): ./hex.js draws it, and the round jars come when first asked for
  const round_ = first == 50 ? null : first
  const at = name => new URL(`./jars/${name}.webp`, import.meta.url)
  // a kind: its meshes, its labels, its shadows (the grey one, the 130 g jar's for every jar: see CAST; and each honey's, its own)
  const fetched = async kind => {
    const dir = kind == 130 ? '' : kind + '/'
    const [arts, cast, casts] = await Promise.all([Promise.all(IDS.map(id => picture(at(`label/${dir}${id}`)).then(bitmap))), picture(at('bake/shadow')).then(bitmap),
      Promise.all(IDS.map(id => picture(at(`bake/${dir}shadow-${id}`)).then(bitmap))).catch(() => null)])
    await breath()
    return { kind, ...KINDS[kind], shape: SHAPE[kind], mesh: shapes(kind), arts, cast, casts }
  }
  const sets = round_ ? { [round_]: { ...await fetched(round_), on: true } } : {}

  let parallel = null, progs, quad, tex
  const begin = (vs, fs) => {
    const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s })
    gl.bindAttribLocation(p, 0, 'at'); gl.linkProgram(p)
    return { p, sh }
  }
  const program = ({ p, sh }) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(sh.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name, type } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = { loc: gl.getUniformLocation(p, name), type } }
    return { p, u }
  }
  const set = (prog, vals) => {
    for (const k in vals) {
      const e = prog.u[k], v = vals[k]
      if (!e) continue
      const { loc, type } = e
      if (type === gl.FLOAT) gl.uniform1fv(loc, typeof v === 'number' ? [v] : v)
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v)
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, v)
      else if (type === gl.FLOAT_VEC4) gl.uniform4fv(loc, v)
      else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, v)
      else gl.uniform1i(loc, v)
    }
  }
  tex = (im, as = gl.SRGB8_ALPHA8, mip = true) => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, as, gl.RGBA, gl.UNSIGNED_BYTE, im)
    if (mip) gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp && mip) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    return t
  }
  // a kind as GL objects: its meshes in one buffer, its outline, its labels and shadows
  const dress = k => {
    const { g } = k.mesh, v = gl.createVertexArray(); gl.bindVertexArray(v)
    k.buffers = [[g.pos, 3], [g.nor, 3], [g.aux, 4]].map(([data, size], loc) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b })
    k.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, k.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.idx), gl.STATIC_DRAW)
    k.vao = v; gl.bindVertexArray(null)
    k.form = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, k.form)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, k.mesh.N, 1, 0, gl.RGBA, gl.FLOAT, k.mesh.row)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    k.art = Object.fromEntries(IDS.map((id, i) => [id, tex(k.arts[i])]))
    k.dark = tex(k.cast, gl.RGBA8, false)
    k.kept = k.casts ? Object.fromEntries(IDS.map((id, i) => [id, tex(k.casts[i], gl.SRGB8_ALPHA8, false)])) : null   // its file holds the numbers sRGB-coded (bake.py, save)
    for (const t of [k.dark, ...Object.values(k.kept || {})]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE) }
  }
  let hex
  const make = async () => {
    parallel = gl.getExtension('KHR_parallel_shader_compile')
    const begun = Object.entries({ glass: [VERT, GLASS], paper: [VERT, PAPER], seal: [VERT, SEAL], tin: [VERT, TIN], dark: [QUAD, DARK] }).map(([k, [vs, fs]]) => [k, begin(vs, fs)])
    if (parallel) while (!begun.every(([, q]) => gl.isContextLost() || gl.getProgramParameter(q.p, parallel.COMPLETION_STATUS_KHR))) await breath()
    const made = {}
    for (const [k, q] of begun) { made[k] = program(q); if (!parallel) await breath() }
    quad = gl.createVertexArray(); gl.bindVertexArray(quad)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null)
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    for (const k of Object.values(sets)) if (k.on) { dress(k); await breath() }
    hex?.build?.()
    progs = made
  }
  await make()
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); progs = null })
  cv.addEventListener('webglcontextrestored', () => make())

  // the studio's lamps as the shaders take them, about a jar of height ht
  const studio = ht => {
    const u = { lc: [], ln: [], li: [], ll: [], lx: [], ly: [] }, rise = (ht - 1.573) / 2
    u.fill = [0, 0, 0]
    for (const [[x, y, z], [w, h], P, col] of LAMPS) {
      const c = [x, y, z + rise], to = [0, 0, ht / 2], d = to.map((v, i) => v - c[i]), dl = hypot(...d), n = d.map(v => v / dl)
      const zl = n.map(v => -v), yl0 = [-zl[0] * zl[2], -zl[1] * zl[2], 1 - zl[2] * zl[2]], yn = hypot(...yl0), yl = yl0.map(v => v / yn), xl = [yl[1] * zl[2] - yl[2] * zl[1], yl[2] * zl[0] - yl[0] * zl[2], yl[0] * zl[1] - yl[1] * zl[0]]
      const L = P / (PI * w * h) * GAIN
      u.lc.push(...c); u.ln.push(...n); u.lx.push(...xl, w / 2); u.ly.push(...yl, h / 2); u.ll.push(...col.map(v => v * L)); u.li.push(...col.map(v => v * L * w * h))
      u.fill = u.fill.map((v, i) => v + col[i] * L * w * h / (dl * dl) / (4 * PI))       // its light at the jar's middle, spread over every way
    }
    return u
  }
  // the eye's arithmetic: a jar of height ht, its middle at (x, y) on the canvas and s pixels to a radius there, seen from EYE radii off and tip
  // above level, rolled on the page: where a point of the studio falls on the canvas (assets/shot.js's sight, as a matrix), and its depth
  const camera = (x, y, s, tip, roll, ht) => {
    const e = [0, -EYE * cos(tip), ht / 2 + EYE * sin(tip)], fw = [0, cos(tip), -sin(tip)], up = [0, sin(tip), cos(tip)]
    const c = cos(roll), sn = sin(roll), k = s * EYE, near = EYE - 4, farz = EYE + 4, A = (farz + near) / (farz - near), Bz = -2 * farz * near / (farz - near)
    // clip from camera space (X right, Y up, Z ahead): see the header's derivation in shot.js (seen, place)
    const P = [[2 * k * c / W, 2 * k * sn / W, 2 * x / W - 1, 0], [-2 * k * sn / H, 2 * k * c / H, 1 - 2 * y / H, 0], [0, 0, A, Bz], [0, 0, 1, 0]]
    const V = [[1, 0, 0, -e[0]], [up[0], up[1], up[2], -(up[0] * e[0] + up[1] * e[1] + up[2] * e[2])], [fw[0], fw[1], fw[2], -(fw[0] * e[0] + fw[1] * e[1] + fw[2] * e[2])], [0, 0, 0, 1]]
    const M = P.map(r => [0, 1, 2, 3].map(j => r.reduce((a, v, i) => a + v * V[i][j], 0)))
    return { vp: [0, 1, 2, 3].flatMap(j => M.map(r => r[j])), eye: e }        // column-major
  }

  let W = 1, H = 1, ask = 2, soft = 1, late = 0, swift = 0, last = 0, shown = []
  const fill = () => { const r = max(ask * soft, .5); cv.width = round(W * r); cv.height = round(H * r) }
  const bind = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (u) gl.uniform1i(u.loc, i) }   // a program may not use it
  const draw = list => {
    if (gl.isContextLost() || !progs) return
    // a screen that cannot keep twenty pictures a second at the ratio asked for is given a softer picture, as assets/brew.js does: a picture
    // is late when the frame after it comes more than 50 ms after it was asked for (how often the page asks is the page's own affair). One
    // that has kept forty a second for sixty pictures in a row is given a sharper one again, a step at a time (a step's pixels, 1.78 times
    // as many, take under 45 ms where 25 were enough: it does not fall back). Either way the picture is drawn again at once at its new
    // size: a canvas made larger or smaller is cleared, and the page may ask for no other
    const t = performance.now()
    shown = list
    if (!last) {
      last = t
      requestAnimationFrame(f => {
        const gap = f - last, was = soft
        last = 0; late = gap > 50 ? late + 1 : 0; swift = gap < 25 ? swift + 1 : 0
        if (late > 5 && ask * soft > .5) soft *= .75
        else if (swift > 60 && soft < 1) soft = min(1, soft / .75)
        if (soft != was) { late = swift = 0; fill(); draw(shown) }
      })
    }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    for (const body of [false, true]) for (const { id, kind = 130, x, y, h, turn = 0, tip = TIP, roll = 0, a = 1, shadow = 0, ground } of list) {
      if (kind == 50) { if (body && hex) { hex.draw({ id, x, y, h, turn, tip, roll, a, shadow }, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA) } continue }
      const k = sets[kind]
      if (!k?.vao || !(a > 0) || !(h > 0)) continue
      const sh = k.shape, s = h / k.ht * (EYE - 1) / EYE, ti = clamp(tip, .02, 1.2)
      if (!body) {
        if (!(shadow > 0)) continue
        const u = progs.dark.u
        gl.disable(gl.DEPTH_TEST); gl.useProgram(progs.dark.p); gl.bindVertexArray(quad)
        set(progs.dark, { place: [x, y, s, roll], half_: reach(sh, k.ht), view: [W, H], tip: ti, alpha: shadow * a, low: k.ht / 2, ht: k.ht, foot: stands(sh), own: k.shade })
        bind(u.shade, 0, k.dark)
        const honey = ground && k.kept?.[id]
        set(progs.dark, { paint: honey ? ground.map(v => unshow(v / 255)) : [-1, -1, -1] })
        if (honey) bind(u.kept, 1, k.kept[id])
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        continue
      }
      // each jar on its own: its parts hide each other, and it lies over what is drawn already as one thing, as opaque as `a`
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS)
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK)
      const cam = camera(x, y, s, ti, roll, k.ht), lamps = studio(k.ht), flood = FLOOD[id], [tk, back, dim, many, spread = 0, cream = [0, 0, 0]] = HONEY[kind][id]
      const common = { vp: cam.vp, eye: cam.eye, turn: [cos(turn), sin(turn)], ...lamps, room: flood.map(v => v * .9 * GAIN), floorc: flood, ht: k.ht, foot: stands(k.shape), alpha: a }
      gl.bindVertexArray(k.vao)
      const part = (prog, name, vals = {}, cull = true) => {
        const [i0, i1] = k.mesh.parts[name]
        gl.useProgram(prog.p); set(prog, { ...common, ...vals })
        if (cull) gl.enable(gl.CULL_FACE); else gl.disable(gl.CULL_FACE)
        gl.drawElements(gl.TRIANGLES, i1 - i0, gl.UNSIGNED_INT, i0 * 4)
      }
      for (const pr of [progs.paper, progs.seal, progs.tin, progs.glass]) { gl.useProgram(pr.p); bind(pr.u.shade, 2, k.dark) }
      gl.useProgram(progs.paper.p); bind(progs.paper.u.art, 0, k.art[id])
      part(progs.paper, 'label', { band: [sh.LABEL[1], sh.LABEL[0]] })
      gl.useProgram(progs.seal.p); bind(progs.seal.u.art, 0, k.art[id])
      part(progs.seal, 'seal-' + id, {}, false)
      part(progs.tin, 'lid', { brush: LIDK.slice(0, 4), grain: LIDK[4], coat: LIDK[5], fine: LIDK[6] }, false)
      gl.useProgram(progs.glass.p); bind(progs.glass.u.form, 1, k.form)
      part(progs.glass, 'glass', { top: sh.MOUTH, bot: sh.FOOT[0][1], flo: sh.FLOOR, level: sh.LEVEL, bandLo: sh.LABEL[1], bandHi: sh.LABEL[0], lidAt: sh.LID, lidR: sh.CAPR, dim, many, spread, cream, take: tk, sct: [back, back, back], loops: 1, lines: ask < 1.5 ? 2 : 1 })
      gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST)
    }
    gl.bindVertexArray(null)
  }
  draw.size = (w, h, ratio = devicePixelRatio) => { W = w; H = h; ask = clamp(ratio, 1, 3); fill() }
  draw.tips = Promise.resolve()                                    // nothing waits on another eye: every eye is drawn
  const ready = round_ ? { [round_]: Promise.resolve(sets[round_]) } : {}
  const got = kind => ready[kind] ||= fetched(kind).then(k => sets[kind] = k).catch(e => { delete ready[kind]; throw e })
  draw.kind = kind => kind == 50 ? (ready[50] ||= import('./hex.js').then(m => m.default(gl)).then(h => { hex = h }, e => { delete ready[50]; throw e }))
    : got(kind).then(k => { if (k.on) return; k.on = true; gl.isContextLost() || dress(k) })
  draw.warm = kind => (kind == 50 ? import('./hex.js') : got(kind)).then(() => {}, () => {})
  if (!round_) await draw.kind(50)
  draw.drop = kind => {
    const k = sets[kind]
    if (!k?.on || !k.vao) return
    for (const t of [k.form, k.dark, ...Object.values(k.art), ...Object.values(k.kept || {})]) gl.deleteTexture(t)
    for (const b of [...k.buffers, k.ib]) gl.deleteBuffer(b)
    gl.deleteVertexArray(k.vao); k.vao = null; k.on = false
  }
  return draw
}
