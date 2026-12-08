// High Forest's cup being made, drawn live on a canvas of its own: the scene of tools/cup.py (a glass tea mug on a foot, the 130 g jar of
// Sunshine open beside it, cold water poured from a glass jug, boiling water from a gooseneck kettle, a heaping teaspoon of honey stirred
// in) as meshes shaded while they are drawn, in the studio of tools/bake.py and through the same tone curve as the jars assets/shot.js
// draws, so that it stands on the page as one of them. The canvas is clear where nothing is: the page's ground is the ground, and glass
// shows it through it as it sees it, tokens.css --color-paper as in the film unless the page says otherwise (see ground).
//
// The measures are tools/cup.py's, in radii of the jar (3.3 cm): the mug's outline and handle, the jug, the kettle and its neck, the
// teaspoon, the streams that thin as they speed up, the water's level by the volume poured, its meniscus, the craters and rings where a
// stream strikes, the mug's sloshing, the stir's hollow, the honey's heap, thread, rope and lump. The jar, its thread and its lid with the
// four lugs pressed into the lid's foot are tools/bake.py's (DENTS, LUG, DENT). Where this scene differs from the film it says so: the jar
// stands in front of the mug's right side and its lid lies to the jar's right, a little behind (on an upright stage both closer in); the
// jar comes in from the right and from above, the jug and the kettle from the left, out of the air within the frame and back into it; they
// pour from 7.8 cm over the rim, not cup.py's film's height, and face the eye more, so that they stand over the mug and not out to its
// left; the mug's handle is turned to the left, away from the jar, and the spoon left in it leans the other way; bake.py's studio stands
// about the jar, as it was baked, and so about the set; the eye is farther off (a longer lens), so that the set's near side swells less
// as it turns.
//
// Glass is shaded as assets/hex.js shades its jar, by following the line of sight in: each vessel is a body of revolution, its outside
// and its inside kept as radius by height, so the line is bent where it meets each face (or turned back by the face's own mirror),
// crosses the glass (faintly green over its way, so its foot, its lip and its edges show their thickness), the hollow and the water
// (faintly blue) or honey in it (Beer and Lambert), meets the water's moving top and its meniscus, and leaves toward the studio:
// tools/bake.py's lamps as softboxes, brightest in their middles; tools/cup.py's two black cards; the paper sweep behind, lit behind the
// set and dimmer to either side; the ground, the page's paper near the set and lit by the lamps away from it, so that a line the glass
// turns far aside meets grey (which gives clear glass its soft dark edges, as the film's floor did), with the light on it (see below). What
// stands in the mug (the spoon, the honey, a stream) is drawn first into a layer of its own, which the mug's water and glass show bent.
// Steel mirrors the studio; the lid is bake.py's brushed lacquered gold, a GGX lobe drawn out round it (see TIN); the label is the
// photographed one. Honey is clear, as it is before a lit room: amber where light crosses it, deeper where more of it lies, golden in a
// thread, and the made cup a clear gold (see TAKE). The light on the ground is traced, in the world and not from the eye, so it holds as
// the set turns: shadow lines from points on each softbox and to the room, followed through the set's own bodies (LIGHT), and photons
// sent through the mug and the jar, bent at every face, splatted where they land (PHOTON). So a shadow is soft from a softbox, dark under
// the label and the lid, coloured by what light came through (the honey's amber, the tea's gold, the water's faint blue), and the light
// the glass gathers falls as a caustic, in its colour. While anything moves each picture's light is one fixed set of samples on the scene
// as it stands (the same scene, the same light: nothing crawls); standing, it averages further sets toward the same answer, and rests. The
// canvas is multisampled. Steam rises from the hot water, faint, its curls a function of the story's place (see steamAt). Left out, as no live picture
// does them well: the bubbles a plunge drives down, the streaks of honey wound round
// by the stir (the water's gold rises from the bottom as one layer).
//
// Time is the story's own: moments, as tools/cup.py reckons falls and waves in. The page's scroll is the story (seek): the picture is a
// function of where the scroll stands, forward or back, so a scroll too quick skips nothing, and a still scroll draws nothing. What has no
// story in it moves by the clock and settles: the jar coming in when the scene is first seen, a turn a hand let go of, the eye easing, the
// light on the ground averaging. Played by the clock instead (go), a moment is a 24th of a second, the hands slower than the film's (a pour
// takes as long as a pour takes), what falls, sinks and ripples at cup.py's rates. One frame holds the whole story: the set at rest as
// large as the room holds it at every turn; what a beat brings in (the jug, the kettle, the spoon held high) may run off its top, never off
// its sides or its foot.
//
//   const brew = await (await import('./brew.js')).default(canvas, { step })   // a WebGL2 context of its own; throws where there is none, and where it would be drawn in software
//                              It resolves when the scene is ready to draw, having held no frame of the page on the way: its meshes made a
//                              slice a frame, its programs compiled apart from the page and each drawn once, its label scaled off the page
//     step(beat, playing)      beat 0 cold, 1 hot, 2 honey, 3 ready: called as a beat starts (playing true) and as the rest after it is
//                              reached (false); at rest 0, step(-1, false). Forward and back alike
//   brew.size(width, height, ratio, room)   the canvas in CSS pixels, drawn at ratio device pixels to one, at most 2 (the canvas is
//                              multisampled; 2 on a screen of 1 or 1.5 smooths it more). A screen too slow for that is given fewer pixels
//                              (see `soft`). room: {x, y, w, h}, the part of the canvas the scene keeps within at every moment and turn
//                              (the whole canvas unless given), but for its top, which the jug, the kettle and the spoon may run off; the
//                              set stands at its foot, in its middle
//   brew.seek(v)               the story where a scroll has it: v rests passed, by parts: 0 before anything, 1 cold in, 2 hot in, 3 honey
//                              stirred in, 4 the cup as left (2.5: the honey beat half done). Clamped to 0 and 4; nothing of the story
//                              plays by the clock. The jar's coming in plays by the clock once the scene is first live (a second and a
//                              half); once the story is past the cold water the jar stands, however it got there. Call it on every scroll
//   brew.go(rest, now)         or play by the clock to a rest: forward, the beats between play (several at once a little faster, none
//                              skipped); back, or with now, it settles there quickly and plays nothing in reverse
//   brew.hand(el)              a drag anywhere on el turns the whole scene: across, the set turns on a turntable before the eye and the
//                              studio, all the way round (a stage's width of drag is half a turn); up and down, with a mouse, the eye tips,
//                              from 3° under where it rests to 25° over. Let go, it runs on a little and stays where it stops. While a
//                              beat brings something in that a turn would carry out of the room across, the set turns only as far as keeps
//                              it in, and goes back where it was left after. The cursor says grab, grabbing while held. Sets el's
//                              touch-action to pan-y: across turns, up and down scrolls. A fine pointer over el leans the eye a little
//   brew.eye(turn, tip)        or the page turns the set and tips the eye itself (radians from where they rest); brew.eye(null) lets go
//   brew.ground(top, foot)     the page's ground behind the canvas, as it shows: [r, g, b] in sRGB 0 to 1 at the canvas's top and at its
//                              foot, a straight blend between (one colour for all of it; none, or never called, the paper, tokens.css
//                              --color-paper). Glass, water and gloss show it where the line of sight ends on the canvas; the ground's
//                              shadows and caustics are laid over it; the room's light takes its mean. Seen through the tea it is taken
//                              toward its grey, so that the tea keeps its gold
//   brew.live(on)              the stage is in view: only then does it draw, and only while something moves
//   brew.at                    { rest, beat, playing } as it stands; brew.drawn: the triangles and draw calls of the last picture, and
//                              where the mug stood on the canvas, [x, y, width, height] in CSS pixels
// After a lost context it builds itself again when the context is restored.
const { PI, sin, cos, atan, atan2, sqrt, exp, log, hypot, min, max, abs, ceil, floor, round, sign } = Math
const RAD = PI / 180
const clamp = (v, a, b) => min(b, max(a, v))
const ease = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t)
const span = (f, a, b) => ease((f - a) / (b - a))
const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1))
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map(v => v * k)
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = a => mul(a, 1 / (hypot(...a) || 1))
const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t)
const interp = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; if (x >= xs.at(-1)) return ys.at(-1); let a = 0, b = xs.length - 1; while (b - a > 1) { const m = (a + b) >> 1; xs[m] <= x ? a = m : b = m } return ys[a] + (ys[b] - ys[a]) * (x - xs[a]) / (xs[b] - xs[a]) }
// 3 by 3 matrices, as rows
const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)))
const mv = (A, v) => A.map(r => dot(r, v))
const tr = A => A[0].map((_, j) => A.map(r => r[j]))
const rz = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]]
const ry = a => [[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]]
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
const cols = (a, b, c) => [[a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]]
// a frame: world = R · local + T
const frame = (R, T) => ({ R, T })
const at = (f, p) => add(mv(f.R, p), f.T)

// ─── curves ───
// scipy's PchipInterpolator (Fritsch and Carlson, the weighted harmonic mean; the ends by the three-point formula, kept to the data's shape)
const pchip = pts => {
  const x = pts.map(p => p[0]), y = pts.map(p => p[1]), n = x.length
  const h = x.slice(1).map((v, i) => v - x[i]), m = h.map((d, i) => (y[i + 1] - y[i]) / d)
  const edge = (h0, h1, m0, m1) => { const d = ((2 * h0 + h1) * m0 - h0 * m1) / (h0 + h1); return sign(d) !== sign(m0) ? 0 : sign(m0) !== sign(m1) && abs(d) > abs(3 * m0) ? 3 * m0 : d }
  const d = x.map((_, k) => {
    if (k === 0) return edge(h[0], h[1], m[0], m[1])
    if (k === n - 1) return edge(h[n - 2], h[n - 3], m[n - 2], m[n - 3])
    if (m[k - 1] * m[k] <= 0) return 0
    const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1]
    return (w1 + w2) / (w1 / m[k - 1] + w2 / m[k])
  })
  return z => {
    let i = 0; while (i < n - 2 && z > x[i + 1]) i++
    const t = (z - x[i]) / h[i], t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h[i] * d[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h[i] * d[i + 1]
  }
}
const solve = (A, b) => {
  const n = b.length, M = A.map((r, i) => [...r, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (abs(M[r][c]) > abs(M[p][c])) p = r
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k] }
  }
  const x = new Array(n).fill(0)
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r] }
  return x
}
// a smooth line through points, by its length along them: the cubic spline that is not-a-knot at both ends, as scipy's make_interp_spline
// draws tools/cup.py's gooseneck (its handles are Blender's Béziers of automatic handles, near enough the same line). u: 0 to 1 of the length
const spline = pts => {
  const n = pts.length, s = [0]
  for (let i = 1; i < n; i++) s.push(s[i - 1] + hypot(...sub(pts[i], pts[i - 1])))
  const h = s.slice(1).map((v, i) => v - s[i])
  const second = pts[0].map((_, k) => {
    const y = pts.map(p => p[k]), A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0)
    A[0][0] = -h[1]; A[0][1] = h[0] + h[1]; A[0][2] = -h[0]
    for (let i = 1; i < n - 1; i++) { A[i][i - 1] = h[i - 1]; A[i][i] = 2 * (h[i - 1] + h[i]); A[i][i + 1] = h[i]; b[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]) }
    A[n - 1][n - 3] = -h[n - 2]; A[n - 1][n - 2] = h[n - 3] + h[n - 2]; A[n - 1][n - 1] = -h[n - 3]
    return solve(A, b)
  })
  return u => {
    const t = clamp(u, 0, 1) * s[n - 1]; let i = 0; while (i < n - 2 && t > s[i + 1]) i++
    const a = (s[i + 1] - t) / h[i], b = (t - s[i]) / h[i]
    return pts[0].map((_, k) => a * pts[i][k] + b * pts[i + 1][k] + ((a ** 3 - a) * second[k][i] + (b ** 3 - b) * second[k][i + 1]) * h[i] ** 2 / 6)
  }
}
// tools/bake.py's arc and fine: an arc of an outline; an outline with its upright stretch at radius r cut into short steps, for a thread or a
// press to be raised there
const arc = (cx, cy, r, a, b, n = 10, ry_ = r) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * RAD; return [cx + r * cos(t), cy + ry_ * sin(t)] })
const fine = (pts, r, step = .006) => pts.flatMap((b, i) => {
  const a = pts[i - 1]
  if (!a) return [b]
  const n = abs(a[0] - r) < 1e-6 && abs(b[0] - r) < 1e-6 ? ceil(abs(b[1] - a[1]) / step) : 1
  return Array.from({ length: n }, (_, k) => k + 1 < n ? [b[0], a[1] + (b[1] - a[1]) * (k + 1) / n] : b)
})
const dedupe = pts => pts.filter((p, i) => !i || abs(p[0] - pts[i - 1][0]) + abs(p[1] - pts[i - 1][1]) > 1e-6)

// ─── the mug (tools/cup.py): a tea glass with a belly, 10.7 cm tall, on a foot of solid glass ───
const CH = 3.25, CW = .095, CF = .42, FOOT = .9          // its height, its wall, how high the solid glass under the water stands, its foot
const SHAPE = pchip([[.06, FOOT], [.22, FOOT], [.36, .875], [.62, .96], [1, 1.1], [1.5, 1.185], [1.85, 1.2], [2.35, 1.165], [2.9, 1.11], [CH, 1.1]])
const outer = z => z < .06 ? FOOT - .06 + sqrt(max(.0036 - (.06 - z) ** 2, 0)) : SHAPE(min(z, CH))
const inner = z => outer(z) - CW
const FR = .15                                            // the round its inside turns into its floor on
const hollow = z => z < CF ? 0 : z < CF + FR ? inner(CF + FR) - FR + sqrt(max(FR * FR - (CF + FR - z) ** 2, 0)) : inner(z)
const CUP = dedupe([[0, .014], [FOOT - .06, 0], ...arc(FOOT - .06, .06, .06, -90, 0, 6), ...lin(.08, CH - CW / 2, 60).map(z => [outer(z), z]),
  ...arc(outer(CH) - CW / 2, CH - CW / 2, CW / 2, 0, 180, 10), ...lin(CH - CW / 2, CF + FR, 50).slice(1).map(z => [inner(z), z]),
  ...arc(inner(CF + FR) - FR, CF + FR, FR, 0, -90, 8), [0, CF]])
const CUP_IN = CUP.findIndex((p, i) => p[1] > CH - CW && p[1] < CUP[i - 1][1] && p[0] < outer(CH) - CW / 2)   // where its inside begins in CUP: past the rim's crown
const HANDLE = [[1.07, 2.86], [1.5, 2.97], [1.9, 2.86], [2.1, 2.5], [2.1, 2], [1.93, 1.55], [1.58, 1.24], [1.12, 1.16]], GRIP = .14   // an ear two fingers go through
// where things stand on the ground. The mug as cup.py has it; its handle turned 22° toward the eye as there, but on the left, away from the
// jar. The jar in front of the mug's right side, so that it hides little of the mug's water and the mug none of its label; its lid lying
// to the right of it and a little behind, most of it clear of the jar, its lugs toward the eye
const AT = [.8, 0], MUG_TURN = PI + 22 * RAD
const JAR = [2.65, -1.5], LIDP = [4.35, -.15], LID_TURN = .69, JAR_TURN = 10 * RAD   // the label's name toward the eye; a lug of the lid on its skirt where it shows
const WATER = 1.333, GLASS = 1.5, HONEY = 1.49
const MENISCUS = .085, CAPILLARY = .082                   // water climbs clean glass about 2.8 mm, over its capillary length, 2.7 mm
// the meniscus on a flat wall: x = l·arccosh(2l/z) − l·√(4 − z²/l²) + c (Landau and Lifshitz, Fluid Mechanics, §61), every .02 from the wall
const MEN = (() => {
  const zs = Array.from({ length: 600 }, (_, i) => MENISCUS * (1e-5 / MENISCUS) ** (i / 599))
  const x = z => CAPILLARY * (Math.acosh(2 * CAPILLARY / z) - sqrt(4 - (z / CAPILLARY) ** 2)), x0 = x(MENISCUS)
  const ds = zs.map(z => x(z) - x0)
  return Array.from({ length: 16 }, (_, i) => i * .02 > ds.at(-1) ? 0 : interp(i * .02, ds, zs))
})()
// the water a level holds (the foot's round corner taken as square, as cup.py does), and the level a volume stands at
const VZ = lin(CF, CH, 651), VV = VZ.reduce((v, z, i) => (v.push(i ? v[i - 1] + (z - VZ[i - 1]) * PI * (inner(z) ** 2 + inner(VZ[i - 1]) ** 2) / 2 : 0), v), [])
const volume = z => interp(z, VZ, VV), level = v => interp(v, VV, VZ)
const FULL = level(280 / 3.3 ** 3), HALF = level(volume(FULL) / 2), SPOONFUL = .2   // 280 ml; half of it cold; a heaping teaspoon, 7 ml

// ─── the 130 g jar (tools/bake.py), open, honey to its neck, the screw thread on its glass ───
const HT = 1.573, LID = 1.073, LABEL = [.856, .155], WALL = .07, FULLJ = 1.32
const FOOTJ = [[0, .018], [.7, .018], [.72, .005], ...arc(.785, .03, .025, -90, 0, 5), [.814, .09], [.835, .1], [.838, .114], [.86, .128], ...arc(.975, .16, .025, -90, 0, 5)]
const NECKJ = [[1, .827], ...arc(.86, .859, .14, 0, 91, 12, .09), [.858, 1.005], [.884, 1.013], [.9, 1.029]]
const RIM = .9, IN = .858 - WALL, FLOORJ = .085, DRAW = .8, MOUTH = HT - .055
const SCREW = [1.4, .19, 1.25, .038, .026]                // the thread: where it starts, how far it falls in a turn, its turns, how far it stands out, half its width
const GLASSJ = dedupe([...FOOTJ, ...NECKJ, ...arc((RIM + IN) / 2, MOUTH - (RIM - IN) / 2, (RIM - IN) / 2, 0, 180, 8), ...arc(IN - .03, FULLJ + .03, .03, 0, -90, 5), [0, FULLJ]])
const HONEYJ = [[0, FLOORJ], ...arc(1 - WALL - .09, FLOORJ + .09, .09, -90, 0, 6), [1 - WALL, DRAW], ...arc(IN, DRAW, 1 - WALL - IN, 0, 90, 10, .08), [IN, MOUTH]]
const CAPR = 1.002, ROUND = .04, SHEET = .012, FLAT = CAPR - ROUND
const CAP = [[0, HT - .012], [FLAT - .162, HT - .012], [FLAT - .112, HT], [FLAT, HT], ...arc(FLAT, HT - ROUND, ROUND, 90, 0), ...arc(FLAT, LID + ROUND, ROUND, 0, -90),
  ...arc(FLAT, LID + ROUND, ROUND - SHEET, -90, 0), ...arc(FLAT, HT - ROUND, ROUND - SHEET, 0, 90), [FLAT - .112, HT - SHEET], [FLAT - .162, HT - 2 * SHEET], [0, HT - 2 * SHEET]]
// the lid's lugs, as tools/bake.py presses them (DENTS, LUG, DENT; assets/shot.js and assets/hex.js the same): its skirt's foot pressed in at
// four places evenly round, each 20° across with ends sloping over 4°, its foot lifted .012 and pressed in .02, dying out .05 up the skirt
const DENTS = 4, LUG = .1, DENT = [20 * RAD, 4 * RAD, .012, .02, .05]
// Sunshine's honey: what a radius of it takes from red, green and blue, and how much it scatters, white. Fitted 2026-12-07 to the hero as the
// page draws it (prototypes/v6.html, the 130 g Sunshine, assets/shot.js and tools/bake.py's bake): over its label its honey's body comes out
// sRGB (82, 33, 13), the lit part of it (93, 45, 21), its thin edge (96, 44, 25), and the open jar here on the page's sky ground comes to
// within 3 Oklab units of each (on paper, lighter behind, its body and lit part 5 to 6 lighter; see the jar's draw for its mirror). Blue is
// gone within a few millimetres of it, green within about a centimetre, red over a few: so the jar's honey is a dark red-brown, a spoonful
// of it amber, a thread gold, and the cup it makes yellow
const TAKE = [1.2, 2.7, 12], BACK = .06
// thin honey: a spoonful, a thread, the honey dissolved in the cup. Red, green and blue each stand for a band of colours, and where a band's
// colours are taken unevenly a thin layer takes more of it per radius than a thick one, whose most-taken colours are gone first: so honey
// thin takes green more than TAKE (fitted to the jar's thickness) says, by eye 1.6 times, and stays gold before a blue ground
const THIN = [TAKE[0], TAKE[1] * 1.6, TAKE[2]]
// in the mug, cup.py's arithmetic: a heaping teaspoon in 280 ml, a fortieth of the honey's colour per radius; TINT times that. Honey water is
// a little turbid: it scatters (TURBID a radius, all of it dissolved) the lamps' light that has crossed some of it (TEA_DIM radii) and so
// turned gold, the more for scattering many times over (GLOW, by eye). So the cup gives its own gold back and does not only filter what is
// behind it, which on a blue ground would make it olive: on the page's sky, a pale gold (Oklab hue 85°)
const TINT = 2, TURBID = .3, TEA_DIM = 1.5, GLOW = 3
const tea = fill => add(mul(WATER_TAKE, max(1 - 40 * fill, 0)), mul(THIN, TINT * fill))   // what a radius of the cup's water takes
// what a radius of clear glass and of water takes: soda-lime glass is green-blue in its thickness (iron), water faintly blue (its red
// overtones). Both far more than true, so that over a mug's width they show as they do in a photograph, where a white room tints them;
// in the cup the honey's colour stands in for the water's, which would grey its gold
const GLASS_TAKE = [.04, .015, .024], WATER_TAKE = [.045, .014, .008]

// ─── the vessels that pour (tools/cup.py) ───
const G = .516                                            // gravity: 9.81 m/s² in radii per moment²
const SIGMA = .00348                                      // water's surface tension over its density, in cubic radii per moment²
const HIGH = 5.6                                          // how high the lips stand: 7.8 cm over the rim (cup.py's 7.5 was a film's, for a picture as tall as the pour)
const JUG = [1.25, 2.9, .07, .2, .36]                     // inside radius, height, wall, the glass of its foot, how far its rim is pulled out into a spout
const JUG_HOLDS = 280 / 3.3 ** 3
const JUG_GRIP = [[-1.28, 2.44], [-1.85, 2.53], [-2.3, 2.15], [-2.35, 1.41], [-1.95, .83], [-1.285, .68]]
const KETTLE = [[0, 0], [1.75, 0], ...arc(1.75, .12, .12, -90, 0, 5), [1.9, 1.5], [1.82, 2.6], ...arc(1.32, 2.6, .5, 0, 80, 8), [1, 3.12]]
const KETTLE_LID = [[0, 3.48], [.3, 3.46], [.8, 3.32], [1.06, 3.16], [1.06, 3.08], [.98, 3.06]]
const KETTLE_KNOB = [[0, 3.86], [.16, 3.84], [.22, 3.72], [.2, 3.58], [.1, 3.47]]
const GOOSENECK = [[1.6, .55], [1.95, .62], [2.35, .9], [2.6, 1.5], [2.75, 2.3], [2.85, 3.05], [3, 3.55], [3.3, 3.85], [3.65, 3.92], [3.95, 3.78], [4.12, 3.6]]
const KETTLE_GRIP = [[-1.82, 2.55], [-2.4, 2.95], [-2.85, 2.6], [-2.95, 1.9], [-2.75, 1.25], [-1.92, .95]]
const KETTLE_TIP = 30 * RAD
const NECK = spline(GOOSENECK.map(([x, z]) => [x, 0, z]))
const NECK_TIP = NECK(1)
const tipped = (a, face) => mm(rz(face), ry(a))         // tipped by a about its y (its up toward +x, its +x down), then faced about the upright
const pinch = (phi, s) => { const [, h, , , sp] = JUG; const a = atan2(sin(phi), cos(phi)); return sp * exp(-((a / .45) ** 2)) * ease((s - h + 1.1) / 1.1) ** 1.5 }
const JUG_LIP = [JUG[0] + JUG[2] / 2 + JUG[4], 0, JUG[1]]

// ─── time: moments (cup.py's). The rests, and when each thing happens ───
const M = 24
const PRE = 36                                            // the jar and its lid come in over these moments, by the clock, when the scene is first seen
const OUT = 12                                            // at each end of a beat, moments for the frame to ease back before what comes in is seen, and in again after it has gone
const R1 = 106, R2 = 236, R3 = 403, R4 = 453
const REST = [0, R1, R2, R3, R4]
const JUG_COME = [OUT, OUT + 22], JUG_GO = [OUT + 65, OUT + 85]   // cup.py: from moment 1 to just before the pour, and from 2 after it for 8; here as long as a hand takes
const KETTLE_IN = [R1 + OUT, R1 + OUT + 22], KETTLE_OUT = [R1 + OUT + 85, R1 + OUT + 105]
const HB = R2 + OUT                                       // the moment the honey beat's own moments count from
const AWAY = .35                                          // cup.py's ways in for the jug and the kettle, this much of them: a vessel comes in from within the canvas, out of the air
const ease3 = t => 1 - (1 - clamp(t, 0, 1)) ** 3
const wrap = a => a - 2 * PI * round(a / (2 * PI))                // an angle, within half a turn either way

const flow = (p, t) => ease((t - p.on) / 2) * ease((p.off - t) / 2.5)
const fall = (p, z) => { const lz = p.lip[2], vz = p.go[2]; return (vz + sqrt(vz * vz + 2 * G * max(lz - z, 0))) / G }
const lip = (p, t) => add(p.lip, mul([sin(2 * PI * t / 11 + .7), sin(2 * PI * t / 7.3 + 2.1), 0], p.sway))
// how the jug and the kettle face: cup.py's (the spout and the neck turned 40° and 35° toward the eye, so that each body stands behind its
// lip and in the picture), or on an upright stage turned further toward the eye (62°, 60°), so that each stands above the mug and not out
// to its left. Each pour is cup.py's lip, flow and stream, spread over more moments (cold 40, hot 60: cup.py's 17 and 16 were a film's)
const arrange = upright => {
  const jugFace = (upright ? -84 : -72) * RAD, kettleFace = (upright ? -88 : -78) * RAD
  const jugWay = mul([-1.2, 1, 2.6], AWAY), kettleWay = mul([-1.6, 1, 2.8], AWAY)   // cup.py's ways in, more from above
  const jar = upright ? [1.95, -1.8] : JAR, lid = upright ? [3.6, -.4] : LIDP   // upright, closer in: the stage is narrow. The lid clear of the jar by .16 either way (5 mm of ground)
  const pours = [
    { go: [.12 * cos(jugFace), .12 * sin(jugFace), -.3], r: .2, on: OUT + 23, off: OUT + 63, sway: .03, chain: .2, sheet: .5, at: [-.05, .05] },
    { go: mul(mv(tipped(KETTLE_TIP, kettleFace), norm(sub(NECK_TIP, NECK(76 / 79)))), .3), r: .1, on: R1 + OUT + 23, off: R1 + OUT + 83, sway: .02, chain: 0, sheet: 0, at: [0, 0] },
  ]
  pours.forEach((p, i) => {
    const lv = i ? (HALF + FULL) / 2 : CF + .5 * (HALF - CF)
    p.lip = [0, 0, HIGH]; p.land = fall(p, lv)
    p.lip = [AT[0] + p.at[0] - p.go[0] * p.land, AT[1] + p.at[1] - p.go[1] * p.land, HIGH]   // over the cup by as far as the water carries on the way down
    p.xy = [p.lip[0] + p.go[0] * p.land, p.lip[1] + p.go[1] * p.land]
    p.v = hypot(p.go[0], p.go[1], p.go[2] - G * p.land)
    const ts = lin(p.on, p.off, 400), q = ts.reduce((a, t, k) => (a.push((k ? a[k - 1] : 0) + flow(p, t)), a), [])
    p.ts = ts; p.q = q.map(v => v / q.at(-1))
  })
  return { upright, jugFace, kettleFace, jugWay, kettleWay, jar, keys: spoonKeys(jar), lid, pours, pivot: upright ? [1.5, -.75, 1.55] : [1.9, -.5, 1.55] }
}
const poured = (p, f) => interp(f - p.land, p.ts, p.q)
const PLUNGE = .036, RING_AT = 2.45                       // a crater's depth for each radius a moment the water strikes at; the speed the rings were set for

// the honey beat, in moments from rest 2: cup.py's spoon and honey, the hand spread out (its 73 to 99 here 0 to 92), the honey running
// off the spoon over four times cup.py's moments, as honey runs; its fall and its sinking as cup.py has them
const BOWL = [-.025, .575], BW = .38, BD = .17, SPOON_END = 4.85, SNECK = .075, STEEL = .045
const LOW = CF + .34
const by = (c, x, y, z) => [c[0] + x, c[1] + y, z]
const keyed = v => norm(v)
const spoonKeys = jar => [   // cup.py's keys, the handle held more upright and the bowl a little lower over the mug (cup.py tips the handle out to
                             // 54° over the jar and lifts the bowl to 6 mm more): here all of it stays in the frame
  [0, by(jar, .3, -.1, 2.1), [.33, -.18, .93], [-.85, -.35, .4]],          // coming down over the jar, out of the air (cup.py from 9.4, out of its picture)
  [18, by(jar, 0, 0, FULLJ - .29), [.33, -.18, .93], [-.85, -.35, .4]],     // in the honey, held still while it scoops
  [26, by(jar, 0, 0, FULLJ - .29), [.33, -.18, .93], [-.6, -.25, .76]],
  [44, by(jar, .1, -.07, 2.8), [.36, -.2, .91], [-.5, -.15, .85]],
  [64, by(AT, -.22, .1, CH + .45), [.4, -.25, .88], [-.5, -.15, .85]],
  [68, by(AT, -.22, .1, CH + .45), [.4, -.25, .88], [-.5, -.15, .85]],
  [80, by(AT, -.18, .1, CH + .35), [.45, -.25, .86], [-.75, -.1, .65]],
  [92, by(AT, -.02, .02, LOW), [.3, -.2, .93], [-.9, -.1, .42]],
]
const SPOON = spoonKeys(JAR)
const ST = 36 / 15                                        // the stir: cup.py's 1.25 turns in 15 moments, here in 36
const STIR = [92, 92 + 15 * ST, 1.25, .39 * inner(LOW)]
const ROPE = 70, HONEY_IN = ROPE + 1.1, SINK = 1, RUN = 4  // the rope leaves the tip; reaches the water; sinks a radius a moment; how much slower the honey runs than cup.py's
const ROPE_END = ROPE + 5 * RUN - 1
const sunk = h => span(h, HONEY_IN, ROPE + 4.3 * RUN)
const melt = h => span(h, STIR[0] + 1, STIR[1] + 3)
const blend = h => span(h, STIR[0] + 1, R4 - HB - 8)     // how far the honey water has gone up from the bottom: the stir starts it, the ready beat ends it
const water = (f, [cold, hot]) => volume(HALF) * poured(cold, f) + (volume(FULL) - volume(HALF)) * poured(hot, f) + SPOONFUL * sunk(f - HB)

// the path of a held thing through keys (moment, value): cup.py's, still at its ends and where a value is held
const path = (f, keys) => {
  const ts = keys.map(k => k[0]), vs = keys.map(k => k[1])
  if (f <= ts[0]) return vs[0]
  if (f >= ts.at(-1)) return vs.at(-1)
  let i = 0; while (i < ts.length - 2 && ts[i + 1] <= f) i++
  const same = (a, b) => a.every((v, k) => abs(v - b[k]) < 1e-9)
  const tan_ = j => j === 0 || j === ts.length - 1 || same(vs[j], vs[j - 1]) || same(vs[j], vs[j + 1]) ? vs[j].map(() => 0) : vs[j].map((v, k) => (vs[j + 1][k] - vs[j - 1][k]) / (ts[j + 1] - ts[j - 1]))
  const d = ts[i + 1] - ts[i], u = (f - ts[i]) / d, a = tan_(i), b = tan_(i + 1)
  return vs[i].map((v, k) => (2 * u ** 3 - 3 * u ** 2 + 1) * v + (u ** 3 - 2 * u ** 2 + u) * d * a[k] + (-2 * u ** 3 + 3 * u ** 2) * vs[i + 1][k] + (u ** 3 - u ** 2) * d * b[k])
}

// ─── meshes: positions, normals, and four numbers more (a part's kind, or a rod's run and radius) ───
const geo = () => ({ pos: [], nor: [], aux: [], idx: [] })
// a sheet of rows of points, each row round (ring) or open: normals from the points either side, as assets/hex.js does; tag(row): the part's kind
const sheet = (g, rows, ring = true, tag) => {
  const n = rows[0].length, m = rows.length, base = g.pos.length / 3, from = g.idx.length
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const p = rows[i][j], a = rows[i][ring ? (j + 1) % n : min(j + 1, n - 1)], b = rows[i][ring ? (j + n - 1) % n : max(j - 1, 0)], c = rows[min(i + 1, m - 1)][j], d = rows[max(i - 1, 0)][j]
    const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = hypot(nx, ny, nz)
    if (l < 1e-12) { nx = ny = 0; nz = l = 1 }
    g.pos.push(p[0], p[1], p[2]); g.nor.push(nx / l, ny / l, nz / l); g.aux.push(tag ? tag(i) : 0, 0, 0, 0)
  }
  const k = (i, j) => base + i * n + (ring ? j % n : j)
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < (ring ? n : n - 1); j++) g.idx.push(k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i, j), k(i + 1, j + 1), k(i + 1, j))
  return [from, g.idx.length]
}
const ring = (r, z, a) => [r * sin(a), -r * cos(a), z]   // tools/bake.py's lathe: the outline turned about the upright, from the eye's side round to the right
const lathe = (outline, n, push = ring) => outline.map(([r, z]) => Array.from({ length: n }, (_, j) => push(r, z, 2 * PI * j / n)))
// a closed tube through centres at, of radii r (flattened by e, wide along side where given): cup.py's tube, its rings square to its run and
// half a ball at each end (none at its start where flat: where it leaves a spout). Its normals point out from the line; the fourth numbers
// are the run and the radius, for the rod's shading
const tube = (g, at_, r, k = 16, e = null, side = null, flat = false) => {
  const m = at_.length, run = at_.map((_, i) => norm(sub(at_[min(i + 1, m - 1)], at_[max(i - 1, 0)])))
  const n1 = run.map(t => norm(side ? sub(side, mul(t, dot(side, t))) : cross(t, abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]))), n2 = run.map((t, i) => cross(t, n1[i]))
  const ph = Array.from({ length: k }, (_, j) => 2 * PI * j / k)
  const rows = [], dirs = [], aux = []
  const put = (c, rr, i, d) => { rows.push(ph.map(a => add(c, mul(add(mul(n1[i], cos(a)), mul(n2[i], sin(a))), rr(a))))); dirs.push(ph.map(a => d(a))); aux.push([...run[i], r[i]]) }
  const radial = i => a => add(mul(n1[i], cos(a)), mul(n2[i], sin(a)))
  const cap = (i, sg, x) => put(add(at_[i], mul(run[i], sg * r[i] * sin(x))), () => r[i] * cos(x), i, a => add(mul(radial(i)(a), cos(x)), mul(run[i], sg * sin(x))))
  if (!flat) { cap(0, -1, PI / 3); cap(0, -1, PI / 6) }
  at_.forEach((c, i) => put(c, a => r[i] * (1 + (e ? e[i] : 0) * cos(2 * a)), i, radial(i)))
  cap(m - 1, 1, PI / 6); cap(m - 1, 1, PI / 3)
  const base = g.pos.length / 3, from = g.idx.length, n = rows.length
  rows.forEach((row, i) => row.forEach((p, j) => { g.pos.push(...p); g.nor.push(...dirs[i][j]); g.aux.push(...aux[i]) }))
  const ends = [[add(at_[0], mul(run[0], flat ? 0 : -r[0])), mul(run[0], -1), aux[0]], [add(at_[m - 1], mul(run[m - 1], r[m - 1])), run[m - 1], aux.at(-1)]]
  for (const [p, d, a] of ends) { g.pos.push(...p); g.nor.push(...d); g.aux.push(...a) }
  const q = (i, j) => base + i * k + (j % k)
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) g.idx.push(q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i + 1, j))
  for (let j = 0; j < k; j++) g.idx.push(base + n * k, q(0, j + 1), q(0, j), base + n * k + 1, q(n - 1, j), q(n - 1, j + 1))
  return [from, g.idx.length]
}
// a round bar along a line in an upright plane (x, z pairs), its ends closed: a handle (cup.py, bar)
const bar = (g, line, r) => { const s = spline(line.map(([x, z]) => [x, 0, z])), at_ = lin(0, 1, 48).map(s); return tube(g, at_, at_.map(() => r), 20) }

// the teaspoon (cup.py, spoon_mesh): a top and an underside over one outline, STEEL apart, joined round the edge; the bowl's middle at the
// origin, the handle along +x
const spoonRows = (nu = 110, nv = 16) => {
  const xs = [...lin(BOWL[0] - BOWL[1], .7, 64), ...lin(.7, SPOON_END, nu - 63).slice(1)]
  const top = xs.map(x => {
    const eb = clamp((x - BOWL[0]) / BOWL[1], -1, 1), wb = BW * sqrt(1 - eb * eb) * (1 - .12 * eb)
    let wh = SNECK + (.17 - SNECK) * ease((x - .9) / (SPOON_END - 1.1))
    wh *= sqrt(clamp(1 - max((x - (SPOON_END - .17)) / .17, 0) ** 2, 0, 1)) * (x > .3)
    const w = (wb ** 4 + wh ** 4) ** .25
    return lin(-PI / 2, PI / 2, nv).map(t => {
      const y = sin(t) * w, inside = clamp(1 - ((x - BOWL[0]) / BOWL[1]) ** 2 - (y / max(BW * (1 - .12 * eb), 1e-3)) ** 2, 0, 1)
      return [x, y, -BD * inside ** .8 + .28 * ease((x - .45) / 1.6)]
    })
  })
  return { top: top.map(row => row.slice().reverse()), under: top.map(row => row.map(p => [p[0], p[1], p[2] - STEEL])) }   // each sheet's face outward
}

// the meshes, a part at a time (a generator: prepare() takes a slice of it a frame)
function* build() {
  const g = geo(), parts = {}
  // the mug: its outside and rim (kind 0), its inside and floor (kind 1, seen only through its mouth)
  parts.mug = sheet(g, lathe(CUP, 96), true, i => +(i >= CUP_IN)); yield
  parts.handle = bar(g, HANDLE, GRIP); yield
  // the jar: its foot under the label, its shoulder and threaded neck over it, then its inside down to the honey and the honey's top (kind 1)
  const threaded = (r, z, a) => {
    const [top, pitch, turns, out, half] = SCREW
    if (abs(r - RIM) > 1e-4 || !(LID - .04 < z && z < MOUTH - .05)) return ring(r, z, a)
    let up = 0
    for (let k = 0; k <= ceil(turns); k++) { const w = a + 2 * PI * k; if (w > 2 * PI * turns) break; up = max(up, exp(-(((z - top + pitch * w / (2 * PI)) / half) ** 2)) * ease(min(w / .6, 1)) * ease(min((2 * PI * turns - w) / .6, 1))) }
    return ring(r + out * up, z, a)
  }
  const split = GLASSJ.findIndex(p => p[1] > .5)
  parts.jarFoot = sheet(g, lathe(GLASSJ.slice(0, split), 96)); yield
  const neck = fine(GLASSJ.slice(split), RIM, .01), neckIn = neck.findIndex((p, i) => i && p[1] < neck[i - 1][1] && p[0] < RIM - .05)
  parts.jarNeck = sheet(g, lathe(neck, 128, threaded), true, i => +(i >= neckIn)); yield
  parts.label = sheet(g, lathe([[1.004, LABEL[1]], [1.004, LABEL[0]]], 128)); yield
  // the lid, its lugs pressed in (tools/bake.py, press), lying on its skirt
  parts.lid = sheet(g, lathe(dedupe(fine(CAP, CAPR, .015)), 160, (r, z, a) => {
    const off = ((a - LUG + PI / DENTS) % (2 * PI / DENTS) + 2 * PI / DENTS) % (2 * PI / DENTS) - PI / DENTS
    const w = ease((DENT[0] / 2 - abs(off)) / DENT[1]) * ease(1 - (z - LID) / DENT[4]), s = r > 1e-6 ? 1 - DENT[3] * w / r : 1
    return ring(r * s, z + DENT[2] * w, a)
  })); yield
  // the teaspoon
  const { top, under } = spoonRows()
  const from = g.idx.length
  sheet(g, top, false); sheet(g, under, false)
  sheet(g, top.map((row, i) => [row[0], under[i].at(-1)]), false); sheet(g, top.map((row, i) => [under[i][0], row.at(-1)]), false)
  parts.spoon = [from, g.idx.length]; yield
  // the kettle (cup.py, kettle): its body, lid and knob turned, its neck a pipe, its handle a bar; made upright about its base's middle
  parts.kettle = sheet(g, lathe(dedupe(KETTLE), 96)); yield
  parts.kettleLid = sheet(g, lathe(KETTLE_LID, 96)); yield
  parts.knob = sheet(g, lathe(KETTLE_KNOB, 48)); yield
  const nl = lin(0, 1, 80).map(NECK), ro = lin(.18, .085, 80), k = 24
  {
    const run = nl.map((_, i) => norm(sub(nl[min(i + 1, 79)], nl[max(i - 1, 0)]))), n1 = run.map(t => norm(cross(t, [0, 1, 0]))), n2 = run.map((t, i) => cross(t, n1[i]))
    const ringAt = (i, r) => Array.from({ length: k }, (_, j) => { const a = 2 * PI * j / k; return add(nl[i], add(mul(n1[i], r * cos(a)), mul(n2[i], r * sin(a)))) })
    const f0 = g.idx.length
    sheet(g, nl.map((_, i) => ringAt(i, ro[i])).reverse())                          // its outside
    sheet(g, [...nl.map((_, i) => ringAt(i, ro[i] - .03)), ringAt(79, ro[79])])        // its inside, and the rim at its open end
    parts.neck = [f0, g.idx.length]; yield
  }
  parts.kettleGrip = bar(g, KETTLE_GRIP, .13); yield
  // the jug: a glass cylinder on a thicker foot, its rim pulled out into a spout, its inside (kind 1) seen only over its rim. The spout faces
  // +x of its own frame; the lathe starts at −y, so the pinch is measured from a quarter turn round
  {
    const [ri, h, w, base] = JUG, ro_ = ri + w
    const prof = dedupe(fine(fine([[0, .01], [ro_ - .08, 0], ...arc(ro_ - .08, .08, .08, -90, 0, 6), [ro_, h - w / 2], ...arc(ri + w / 2, h - w / 2, w / 2, 0, 180, 8),
      [ri, base + .12], ...arc(ri - .12, base + .12, .12, 0, -90, 6), [0, base]], ro_, .1), ri, .1))
    const inside = prof.findIndex((p, i) => i && p[1] < prof[i - 1][1] && abs(p[0] - ri) < 1e-6)   // the rim's inner edge
    parts.jug = sheet(g, lathe(prof, 96, (r, z, a) => ring(r + pinch(a - PI / 2, z), z, a)), true, i => +(i >= inside)); yield
  }
  parts.jugGrip = bar(g, JUG_GRIP, .13); yield
  parts.ball = sheet(g, lin(-PI / 2, PI / 2, 12).map(t => Array.from({ length: 20 }, (_, j) => { const a = 2 * PI * j / 20; return [cos(t) * cos(a), cos(t) * sin(a), sin(t)] }))); yield
  parts.quad = sheet(g, [[[-1, -1, 0], [1, -1, 0]], [[-1, 1, 0], [1, 1, 0]]], false)
  return { g, parts }
}

// ─── the scene's outlines, for the glass: each vessel's outside and inside radius by height, and their slopes ───
const ROWS = 128
const FORM = [
  { top: CH, flo: CF, out: outer, in: hollow },                                                                 // the mug
  { top: JUG[1], flo: JUG[3], out: z => JUG[0] + JUG[2], in: z => z < JUG[3] ? 0 : z < JUG[3] + .12 ? JUG[0] - .12 + sqrt(max(.0144 - (JUG[3] + .12 - z) ** 2, 0)) : JUG[0] },   // the jug
  { top: MOUTH, flo: FLOORJ, out: (() => { const o = dedupe([...FOOTJ.slice(3), ...NECKJ, [RIM, MOUTH]]); return z => interp(z, o.map(p => p[1]), o.map(p => p[0])) })(),
    in: (() => { const o = HONEYJ.slice(1); return z => z < FLOORJ ? 0 : interp(z, o.map(p => p[1]), o.map(p => p[0])) })() },   // the jar: its glass, and the hollow its honey fills
  { top: 3.12, flo: 0, out: (() => { const o = dedupe(KETTLE).slice(1); return z => interp(z, o.map(p => p[1]), o.map(p => p[0])) })(), in: () => 0 },   // the kettle's body
]
const forms = () => {
  const d = new Float32Array(ROWS * FORM.length * 4)
  FORM.forEach((f, r) => { for (let i = 0; i < ROWS; i++) {
    const z = f.top * i / (ROWS - 1), e = f.top / (ROWS - 1) / 2, s = (fn, z) => (fn(min(z + e, f.top)) - fn(max(z - e, 0))) / (min(z + e, f.top) - max(z - e, 0))
    d.set([f.out(z), f.in(z), s(f.out, z), z > f.flo + e ? s(f.in, z) : 0], (r * ROWS + i) * 4)
  } })
  return d
}

// ─── the studio (tools/bake.py, build): where each lamp stands about the jar, its size, its power and colour, aimed at the 130 g jar's
// middle, so that the jar here is lit as the hero's was baked (tools/cup.py stood the jar near the studio's middle too); the cup's
// glass sees the key, the strip and the card in its mirrors, not the back lamp, which shines through the honey (tools/cup.py, build) ───
const LAMPS = [
  [[-4.6, -4.4, 4.6], [3.4, 4.6], 1000, [1, 1, 1]],     // the key: a softbox high to the left, before the set
  [[4.4, -1.6, 1.6], [.7, 5.5], 300, [.96, .98, 1]],    // a strip to the right
  [[.6, -6.5, .9], [6, 2.6], 100, [1, 1, 1]],           // a card before the set, low
  [[1.6, 5.2, 3.4], [4, 3], 700, [1, .97, .92]],        // the back lamp
]
const GAIN = .488                                        // the exposure (tools/bake.py): radiance is P / (πA) times this, as assets/hex.js has it
// the two black cards either side (tools/cup.py, FLAGS, FLAG): 2.6 by 4.6, facing the mug's middle, black to a line about level and open to
// one that looks down from high (LOUVRE)
const FLAGS = [[-4.6, 1.2, 2], [5.4, 1, 2]], FLAG = [3.6, 4.6], LOUVRE = .5
const SWEEP = AT[1] + 3.8 + 1.5                          // the paper behind, curving up from the ground 3.8 behind the mug (cup.py, sweep)
const STUDIO = [JAR[0], JAR[1], 0]                       // where bake.py's middle stands here: the jar's foot
const studio = () => {
  const u = { lc: [], ln: [], li: [], ll: [], lx: [], ly: [], fc: [], fn: [], fx: [], fy: [] }
  for (let [c, [w, h], P, col] of LAMPS) {
    c = add(c, STUDIO)
    const n = norm(sub(add(STUDIO, [0, 0, HT / 2]), c)), zl = mul(n, -1), yl = norm(sub([0, 0, 1], mul(zl, zl[2]))), xl = cross(yl, zl), L = P / (PI * w * h) * GAIN
    u.lc.push(...c); u.ln.push(...n); u.lx.push(...xl, w / 2); u.ly.push(...yl, h / 2); u.ll.push(...mul(col, L)); u.li.push(...mul(col, L * w * h))
  }
  // the ground's brightness at the set's middle, lamped() there: what the ground elsewhere is measured against
  const Y = [.2126, .7152, .0722], mid = [(AT[0] + JAR[0]) / 2, (AT[1] + JAR[1]) / 2, 0]
  u.floor0 = LAMPS.reduce((e, _, i) => { const c = u.lc.slice(3 * i, 3 * i + 3), n = u.ln.slice(3 * i, 3 * i + 3), l = sub(c, mid), d2 = dot(l, l), lh = mul(l, 1 / sqrt(d2)); return e + dot(u.li.slice(3 * i, 3 * i + 3), Y) * max(-dot(lh, n), 0) * max(lh[2], 0) / d2 }, 0) / PI + dot(PAPER, Y) * .9 * GAIN
  for (const c of FLAGS) {
    const n = norm(sub([AT[0], AT[1], 1.5], c)), yl = norm(sub([0, 0, 1], mul(n, n[2]))), xl = cross(yl, n)
    u.fc.push(...c); u.fn.push(...n); u.fx.push(...xl, FLAG[0] / 2); u.fy.push(...yl, FLAG[1] / 2)
  }
  return u
}
// the page's paper, tokens.css --color-paper, oklch(97.4% .006 165), as linear sRGB (Björn Ottosson's matrices, as tools/bake.py, oklch)
const oklch = (l, c, h) => {
  const a = c * cos(h * RAD), b = c * sin(h * RAD), l_ = (l + .3963377774 * a + .2158037573 * b) ** 3, m_ = (l - .1055613458 * a - .0638541728 * b) ** 3, s_ = (l - .0894841775 * a - 1.2914855480 * b) ** 3
  return [4.0767416621 * l_ - 3.3077115913 * m_ + .2309699292 * s_, -1.2684380046 * l_ + 2.6097574011 * m_ - .3413193965 * s_, -.0041960863 * l_ - .7034186147 * m_ + 1.7076147010 * s_].map(v => max(v, 0))
}
const PAPER = oklch(.974, .006, 165)
const untone = c => c <= .8 ? c : .8 - .2 * log(1 - (min(c, .999) - .8) / .2)   // the tone curve undone (tools/cup.py, sweep)
const show = c => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055   // a linear value as sRGB codes it, and back
const unshow = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
// the studio beyond the lit sweep and ground, against them: what clear water finds where it turns a line of sight far aside (see ahead); for
// the jug's water, a body of it rather than a thread, lighter and over a wider turn, so that its grey comes as soft and as small as the film's
// (frames 8, 11, 14), by eye
const BEYOND = .3, JUG_BEYOND = [.55, 30 * RAD, 60 * RAD], STREAM_TURN = [25 * RAD, 40 * RAD]
const ROOMK = .9 * GAIN * dot(PAPER, [.2126, .7152, .0722]) / dot(PAPER.map(untone), [.2126, .7152, .0722])   // the room's light against the ground's (tools/cup.py: the world the paper at .9)

// ─── the shaders ───
const f = v => (+v).toFixed(5)
const COMMON = `#version 300 es
precision highp float;
precision highp int;
const float PI = 3.14159265, CH = ${f(CH)}, CF = ${f(CF)}, SCATTER = ${f(BACK)};
const vec3 GT = vec3(${f(GLASS_TAKE[0])}, ${f(GLASS_TAKE[1])}, ${f(GLASS_TAKE[2])}), TAKE = vec3(${f(TAKE[0])}, ${f(TAKE[1])}, ${f(TAKE[2])}), THIN = vec3(${f(THIN[0])}, ${f(THIN[1])}, ${f(THIN[2])});
const int ROWS = ${ROWS};
uniform vec3 eye, room;             // room: the dim air's light, the page's ground at .9 of the studio's exposure
uniform vec3 pageTop, pageFoot;     // the page's ground as it shows, sRGB, at the canvas's top and at its foot (a straight blend between)
uniform vec3 lightTop, lightFoot;   // and what light makes them so before the tone curve (see unshow): blended for what glass shows, near enough
uniform vec4 seenY, seenW;          // the eye's arithmetic onto the canvas, whatever a pass draws into: its rows for height and depth
uniform vec3 lc[4], ln[4], li[4], ll[4];
uniform vec4 lx[4], ly[4];
uniform vec3 fc[2], fn[2];
uniform vec4 fx[2], fy[2];
uniform vec4 casts[3], kinds[3];    // what stands on the ground: where, its foot's radius; how dark its contact, how glassy
uniform float floor0;               // how bright the ground is at the set's middle (see lamped)
uniform highp sampler2D form;       // the vessels' outlines: the mug, the jug, the jar, the kettle, a row each
uniform sampler2D floorT; uniform vec4 floorBox;   // the light on the ground (LIGHT) and what the glass gathers there (PHOTON), smoothed (SMOOTH), over floorBox.xy to .xy + .z
uniform vec4 mug;                   // the mug's axis, its water's level, its turn
uniform int clip, layer, loops;      // loops: 1; the big loops are bounded by it so that no compiler unrolls them (a far smaller program, built far sooner)
uniform float alpha, cards, paper;    // cards: 1 where the black cards are in the mirrors (the glass, the water, the steel), 0 for the lid;
                                     // paper: how bright the sweep and the ground are in them, 1 but for the lid (see the lid's draw)
out vec4 o;
// a vessel's outside and inside radius at height z, and their slopes
vec4 rim(int r, float z, float h) {
  float u = clamp(z / h, 0., 1.) * float(ROWS - 1); int i = min(int(u), ROWS - 2);
  return mix(texelFetch(form, ivec2(i, r), 0), texelFetch(form, ivec2(i + 1, r), 0), u - float(i));
}
bool inMug(vec3 q) { return q.z > CF && q.z < CH && length(q.xy - mug.xy) < rim(0, q.z, CH).y; }
// what stands in the mug is drawn twice: on the page, less what is under its water (seen only through it), and into the layer the mug's
// glass and water show bent, less what is not in it
void clipping(vec3 q) {
  if ((clip & 1) != 0 && q.z < mug.z && inMug(q)) discard;
  if ((clip & 2) != 0 && !inMug(q)) discard;
}
float fres(float ci, float eta) {   // how much a face mirrors, unpolarized: ci the cosine at it, eta the index here over there's
  float s = eta * eta * (1. - ci * ci);
  if (s >= 1.) return 1.;
  float ct = sqrt(1. - s), a = (eta * ci - ct) / (eta * ci + ct), b = (ci - eta * ct) / (ci + eta * ct);
  return .5 * (a * a + b * b);
}
// The page's ground as it shows at a height of the canvas (0 its top, 1 its foot); what light makes it so before the tone curve (the sRGB
// coding undone, then the curve's roll-off); and what of it lies behind a point of the world, where the eye sees that point on the canvas:
// what glass shows through it and gloss mirrors, so that the mug's inside is the page's ground where it stands and not a patch of paper
vec3 pageAt(float y) { return mix(pageTop, pageFoot, clamp(y, 0., 1.)); }
vec3 unshow(vec3 c) { vec3 l = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); return mix(l, .8 - .2 * log(1. - (min(l, vec3(.999)) - .8) / .2), step(.8, l)); }
float heightOf(vec3 x) { vec4 q = vec4(x, 1.); return clamp(.5 - .5 * dot(seenY, q) / max(dot(seenW, q), 1e-4), 0., 1.); }
vec3 groundAt(vec3 x) { return mix(lightTop, lightFoot, heightOf(x)); }
// the light on the ground at g, against what the open floor has there: the set's shadows, soft from the softboxes, coloured by what they
// came through (water, tea, honey, glass) and dark under what stops light, with the room's light shut out about where things stand
vec3 litBy(vec2 g) {
  vec2 u = (g - floorBox.xy) / floorBox.z;
  if (any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.)))) return vec3(1.);
  return mix(vec3(1.), texture(floorT, u).rgb, smoothstep(0., .08, min(min(u.x, u.y), min(1. - u.x, 1. - u.y))));
}
// and where each thing stands a dark line, finer than the light pass's grain: casts[i].xy its foot's middle, .z its foot's radius
float contact(vec2 g) {
  float s = 1.;
  for (int i = 0; i < 3; i++) { vec4 t = casts[i], k = kinds[i]; if (k.x <= 0.) continue; float rho = length(g - t.xy) - t.z; s *= 1. - k.x * (.5 - .3 * k.y) * exp(-max(rho, 0.) / .025) * smoothstep(-.04, 0., rho); }
  return s;
}
vec4 lamp(int i, vec3 o, vec3 d, float rough) {
  float dn = dot(d, ln[i]);
  if (dn >= 0.) return vec4(0., 0., 0., 1e9);
  float t = dot(lc[i] - o, ln[i]) / dn;
  vec3 h = o + d * t - lc[i];
  vec2 hf = vec2(lx[i].w, ly[i].w), uv = vec2(dot(h, lx[i].xyz), dot(h, ly[i].xyz)) / hf, s = (.05 + rough * t) / hf;
  vec2 w = smoothstep(1. + s, 1. - s, abs(uv));
  float hot = 1.3 - .3 * min(dot(uv, uv), 2.);                                       // a softbox's cloth is brightest in its middle
  return t > 0. ? vec4(ll[i] * w.x * w.y * hot, t) : vec4(0., 0., 0., 1e9);
}
// the light a lamp gives a surface at q facing m: its light over the square of the way
vec3 shine(int i, vec3 q, vec3 m) {
  vec3 l = lc[i] - q; float d2 = dot(l, l); l *= inversesqrt(d2);
  return li[i] * max(dot(-l, ln[i]), 0.) * max(dot(m, l), 0.) / d2;
}
// how bright a floor of paper is at g, lit by the lamps and the room, against the set's middle: what makes the ground far off, which a line
// grazing the glass goes on to see, grey (tools/cup.py's floor in Cycles is lit so), while near the set it is the page's paper
float lamped(vec2 g) {
  float e = 0.;
  for (int i = 0; i < 4; i++) { vec3 l = lc[i] - vec3(g, 0.); float d2 = dot(l, l); l *= inversesqrt(d2); e += dot(li[i], vec3(.2126, .7152, .0722)) * max(dot(-l, ln[i]), 0.) * max(l.z, 0.) / d2; }
  return e / PI + dot(room, vec3(.2126, .7152, .0722));
}
// what a line from o goes on to see: the ground (paper, the set's shadows on it), the sweep of paper behind, the black cards, the lamps, the dim room.
// seeLamps false: what water lets through (a stream, the jug's water), whose fanning would spread a softbox over its whole width: there
// the lamps are left to its outer face's mirror, a narrow line down it, as a photograph of poured water shows them
bool seeLamps = true;
float unlit = 1.;                    // how bright what is not a lamp shows: 1, but in the jar's mirror (see VESSEL)
// how much of the light ahead a line of sight v finds when clear water has turned it to e: all of it near its own way, where the lit sweep
// and the ground lie; turned aside further than between near and far (the cosines of those turns) it finds the studio beyond them (BEYOND).
// So clear water on a pale ground shows as a photograph shows it, dark where it bends the light far: the line down each edge of a stream,
// the jug's water where the glass and the water's top turn it (the film's grey there)
float ahead(vec3 e, vec3 v, float near, float far) { return smoothstep(far, near, dot(e, v)); }
vec3 env(vec3 o, vec3 d, float rough) {
  float far = 1e9; vec3 c, lit;
  float tg = d.z < -1e-5 ? -o.z / d.z : 1e9, ts = d.y > 1e-5 ? (${f(SWEEP)} - o.y) / d.y : 1e9;   // the ground, or the paper behind first
  if (!(ts < tg && o.z + d.z * ts < 40.) && tg > 1e8) c = groundAt(o + d * 20.) * ${f(ROOMK)};   // the room: the page's ground where the line goes, dimmer
  if (ts < tg && o.z + d.z * ts < 40.) { lit = mix(room, groundAt(o + d * ts), paper); c = lit * mix(1., .3, smoothstep(2.5, 12., abs(o.x + d.x * ts - ${f((AT[0] + JAR[0]) / 2)}))); far = ts; }   // lit behind the set, dimmer to either side
  else if (tg < 1e9) { far = tg; vec2 g = o.xy + d.xy * far; lit = mix(room, groundAt(vec3(g, 0.)), paper); c = lit * mix(vec3(1.), litBy(g) * contact(g), paper) * mix(min(lamped(g) / floor0, 1.1), 1., .8 * smoothstep(.1, .5, rough)); }   // a rough mirror sees the fall-off blurred away
  if (cards > .5) for (int i = 0; i < 2; i++) {
    float dn = dot(d, fn[i]);
    if (abs(dn) < 1e-5) continue;
    float t = dot(fc[i] - o, fn[i]) / dn;
    vec3 h = o + d * t - fc[i];
    if (t <= 0. || t >= far) continue;
    vec2 e = vec2(abs(dot(h, fx[i].xyz)) - fx[i].w, abs(dot(h, fy[i].xyz)) - fy[i].w);
    float k = .015 + rough * t, black = smoothstep(k, -k, e.x) * smoothstep(k, -k, e.y) * smoothstep(-${f(LOUVRE)} - .08, -${f(LOUVRE)} + .08, d.z);
    c *= 1. - black;
    if (black > .5) far = t;
  }
  c *= unlit;
  if (seeLamps) for (int i = 0; i < 3; i++) { vec4 l = lamp(i, o, d, rough); if (l.w < far || rough > .2 && d.z < 0.) c += l.rgb; }   // a rough mirror sees a lamp over the floor's edge (assets/hex.js)
  return c;
}
// what honey (or honey water) along a line scatters toward the eye: the lamps' light, turned mostly onward (Henyey and Greenstein, g .5)
vec3 light(vec3 x, vec3 d) {
  vec3 s = vec3(0.);
  for (int i = 0; i < 4; i++) { vec3 l = lc[i] - x; float d2 = dot(l, l); l *= inversesqrt(d2); s += li[i] * max(dot(-l, ln[i]), 0.) / d2 * .75 / (4. * PI * pow(1.25 - dot(l, d), 1.5)); }
  return s;
}
vec3 tone(vec3 c) {
  c = min(c, .8) + .2 * (1. - exp(-max(c - .8, 0.) / .2));                           // highlights roll off into white, as assets/shot.js
  return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
}
// onto the page through the tone curve; into the layer as light is, halved (it holds twice white)
void put(vec3 c) { o = layer == 1 ? vec4(c * .5, 1.) * alpha : vec4(tone(c), 1.) * alpha; }
`
const VERT = `#version 300 es
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 nm;
layout(location = 2) in vec4 ax;
uniform mat4 vp, model;
uniform mat3 nmat;
uniform int rod;
out vec3 p, n, l;
out vec4 x;
void main() {
  vec4 w = model * vec4(at, 1.);
  p = w.xyz; n = nmat * nm; l = at; x = rod == 1 ? vec4(mat3(model) * ax.xyz, ax.w) : ax;
  gl_Position = vp * w;
}`
const IN_ = `
in vec3 p, n, l;
in vec4 x;
`
// the vessels' glass, and the water or honey in them: the line of sight followed in, as the outline of each says
const VESSEL = COMMON + IN_ + `
uniform mat3 inv; uniform vec3 org;  // the vessel's frame: a point's place in it is inv · (point − org)
uniform int row, sees, waves;        // waves: 0 a level top (the jar's honey); 1 the mug's moving top; 2 a level top with its meniscus (the jug's)
uniform float top, flo, ior, low, dim;   // its mouth, its hollow's floor, its liquid's index, how fast the liquid's colour thins upward, how much honey the lamps' light crosses to reach it
uniform vec4 liq;                    // the liquid: where dot(liq.xyz, q) < liq.w in the vessel's frame
uniform vec3 take, sct, backc;       // what a radius of the liquid takes and scatters, at its floor; the label's back, seen from within
uniform float steep;                 // how far toward its grey the ground is taken that is seen through tea (see brew's draw of the mug)
uniform float glow;                  // how many times over the liquid scatters the lamps' light (see GLOW)
uniform int clear;                   // 1: what this vessel lets through is clear water's: no lamp (see seeLamps), the studio's dark turned aside (see ahead)
uniform vec2 band;                   // the label's foot and top (none: 0, 0)
uniform mat4 vp; uniform sampler2D seen; uniform vec4 box; uniform vec2 boxk;   // the layer of what stands in the mug, and where it lies on the page
uniform vec4 src[3]; uniform vec3 live, wav; uniform vec4 sl; uniform vec3 kk; uniform vec4 men[4];   // the water's top (see rise)
uniform vec4 bub[3];                 // the mug's bubbles: their middles and radii (none: radius 0)
vec3 W(vec3 q) { return q * inv; }
vec3 envL(vec3 q, vec3 d, float r) { return env(W(q) + org, W(d), r); }
bool steeped = false;                // this line has crossed the tea
vec3 look;                           // the line of sight, in the world
vec3 through_(vec3 q, vec3 d) { seeLamps = clear == 0; vec3 e = envL(q, d, .02) * (clear == 1 ? mix(${f(JUG_BEYOND[0])}, 1., ahead(W(d), look, ${f(cos(JUG_BEYOND[1]))}, ${f(cos(JUG_BEYOND[2]))})) : 1.); seeLamps = true; return steeped ? mix(e, vec3(dot(e, vec3(.2126, .7152, .0722))), steep) : e; }
vec4 R(float z) { return rim(row, z, top); }
vec3 radial(vec3 q, int k) { vec4 s = R(q.z); return normalize(vec3(q.xy / max(length(q.xy), 1e-5), -(k == 0 ? s.z : s.w))); }
// where a line from o along d meets the surface of radius by height, the outside's (k 0) or the inside's (k 1): the nearer crossing going in
// or the farther going out. The radius is taken where the line was last found to cross, four times over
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
float J0(float x) { float t = x * x / 4., s = 1., a = 1.; for (int k = 1; k < 8; k++) { a *= -t / float(k * k); s += a; } return s; }
float J1(float x) { float t = x * x / 4., s = 1., a = 1.; for (int k = 1; k < 8; k++) { a *= -t / float(k * (k + 1)); s += a; } return s * x / 2.; }
float menisc(float d) { float u = clamp(d / .02, 0., 15.); int i = min(int(u), 14); return mix(men[i / 4][i % 4], men[(i + 1) / 4][(i + 1) % 4], u - float(i)); }
// how far the water's top stands above its level at q (cup.py, surface and top): the craters where streams strike, the meniscus up the wall
// (its shape, which lines of sight meet), and the rings that run out at the speeds water's waves have, the mug's sloshing (its slowest
// modes, J0 and J1) and the stir's hollow, all held by the wall (which only tilt the top where a line meets it)
float crater(vec2 q) {
  float z = 0.;
  for (int i = 0; i < 3; i++) { vec4 s = src[i]; if (s.w <= 0.) continue; float rho = length(q - s.xy), w = .12 + .5 * s.z; z += s.z * s.w * (-exp(-pow(rho / w, 2.)) + .35 * exp(-pow((rho - 2.2 * w) / (.8 * w), 2.))); }
  return z;
}
float hold(float rc) { float h = clamp((kk.z - rc) / .12, 0., 1.); return h * h * (3. - 2. * h); }
float shape(vec2 q) { float rc = length(q); return waves == 0 ? 0. : waves == 2 ? menisc(kk.z - rc) : crater(q) * hold(rc) + menisc(kk.z - rc); }
float rise(vec2 q) {
  if (waves == 2) return shape(q);
  float z = crater(q), rc = length(q);
  for (int i = 0; i < 3; i++) { float rho = length(q - src[i].xy); if (live[i] > 0.) z += live[i] * (.012 * sin(6.5 * rho - wav.x + .3) + .008 * sin(10. * rho - wav.y + 1.9) + .005 * sin(15. * rho - wav.z + 4.1)) * exp(-rho / 1.2); }
  if (sl.x > 0.) z += sl.x * (.6 * J0(kk.x * rc) * sl.y + J1(kk.y * rc) * cos(atan(q.y, q.x) - .6) * sl.z);
  z += sl.w * .05 * (pow(rc / kk.z, 2.) - .5);
  return z * hold(rc) + menisc(kk.z - rc);
}
vec3 surf(vec3 q) {
  if (waves == 0) return liq.xyz;
  float e = .006;
  vec2 g = vec2(rise(q.xy + vec2(e, 0.)) - rise(q.xy - vec2(e, 0.)), rise(q.xy + vec2(0., e)) - rise(q.xy - vec2(0., e))) / (2. * e);
  return normalize(liq.xyz - vec3(g, 0.));                                       // across dot(liq.xyz, q) − liq.w − rise: the jug's level is tipped in its frame
}
// how far above (or below, under 0) the liquid's top a point is: for the mug's water its moving top, for the jug's its level and meniscus, for the honey a level plane
float above(vec3 q) { return dot(liq.xyz, q) - liq.w - shape(q.xy); }
// where a line from o first crosses the liquid's top short of t1: in 24 steps closer together near both ends, where the meniscus bends
// up the wall, and the step it crosses in halved six times
float crossing(vec3 o, vec3 d, float t1) {
  float pa = dot(liq.xyz, o) - liq.w, pb = dot(liq.xyz, o + d * t1) - liq.w;
  if (waves == 0) return (pa < 0.) != (pb < 0.) ? pa / (pa - pb) * t1 : 1e9;         // a level plane: where it is crossed
  if (min(pa, pb) > .3 || max(pa, pb) < -.3) return 1e9;                         // nowhere near the moving top: its waves stand less than .3
  float a = 0., fa = above(o);
  for (int i = 1; i <= 24 * loops; i++) {
    float b = t1 * (1. - cos(PI * float(i) / 24.)) * .5, fb = above(o + d * b);
    if ((fa < 0.) != (fb < 0.)) {
      for (int k = 0; k < 6 * loops; k++) { float m = (a + b) * .5, fm = above(o + d * m); if ((fm < 0.) == (fa < 0.)) { a = m; fa = fm; } else b = m; }
      return b;
    }
    a = b; fa = fb;
  }
  return 1e9;
}
// the liquid's colour between two heights, as a share of its strength at the floor (it thins upward over low)
float dens(float a, float b) { float ea = exp(-(a - flo) / low), eb = exp(-(b - flo) / low); return abs(b - a) < 1e-3 ? (ea + eb) * .5 : (ea - eb) * low / (b - a); }
vec4 inside(vec3 q) { vec4 c = vp * vec4(W(q) + org, 1.); vec2 uv = (c.xy / c.w - box.xy) / (box.zw - box.xy); return all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.))) ? texture(seen, uv * boxk) : vec4(0.); }
// what is seen along a line from o going d in the vessel's frame, in its glass (m 0) or its hollow (m 1)
vec3 trace(vec3 o, vec3 d, int m) {
  vec3 c = vec3(0.), w = vec3(1.);
  int looked = 0;
  for (int b = 0; b < 9 * loops; b++) {
    vec3 q, N; float eta; int next;
    if (m == 0) {
      // in the glass: into the hollow through its wall or its floor, out of the glass, out under the foot or over the rim
      float th = meet(o, d, 1, false); vec3 qh = o + d * th;
      if (th < 1e-4 || qh.z < flo || qh.z > top) th = 1e9;
      float tf = 1e9;
      if (d.z > 0. && o.z < flo) { float t = (flo - o.z) / d.z; vec2 g = o.xy + d.xy * t; float r = R(flo + .002).y; if (dot(g, g) < r * r) tf = t; }
      float tx = meet(o, d, 0, true); if (tx < 1e-4) tx = 1e9;
      float tb = d.z < 0. ? -o.z / d.z : 1e9, tt = d.z > 0. ? (top - o.z) / d.z : 1e9;
      float t = min(min(th, tf), min(tx, min(tb, tt)));
      if (t > 1e8) break;
      q = o + d * t;
      w *= exp(-GT * t);                                                  // the glass's own green over the way through it
      if (t == tb || t == tt) return c + w * through_(q, d);
      if (t == tx) {
        if (q.z > band.x && q.z < band.y) return c + w * backc;         // the label's back, from within
        N = -radial(q, 0); eta = ${f(GLASS)}; next = 2;
      } else {
        N = t == th ? radial(q, 1) : vec3(0., 0., -1.);
        eta = ${f(GLASS)} / (dot(liq.xyz, q) < liq.w ? ior : 1.); next = 1;
      }
    } else {
      // in the hollow: out through its wall or its floor, across the liquid's top, or out of its mouth
      bool wet = above(o) < 0.;
      float tw = meet(o, d, 1, true); if (tw < 1e-4) tw = 1e9;
      float tf = d.z < 0. ? (flo - o.z) / d.z : 1e9;
      float tm = !wet && d.z > 0. ? (top - o.z) / d.z : 1e9;
      float ts = liq.w > flo + 1e-3 ? crossing(o, d, min(min(tw, tf), min(tm, 2. * top))) : 1e9;
      float t = min(min(tw, tf), min(ts, tm));
      if (t > 1e8) break;
      q = o + d * t;
      if (wet) {                                                          // what the liquid takes and scatters on the way, and what it sends on
        vec3 x = W((o + q) * .5) + org, T = exp(-(take + sct) * dens(o.z, q.z) * t);
        c += w * (1. - T) * sct / max(take + sct, vec3(1e-5)) * light(x, W(d)) * exp(-take * dim) * glow;
        w *= T; steeped = steep > 0.;
        // a bubble on the way: air in water, a mirror all round past the critical angle (48.6°), clear through its middle
        if (waves == 1) for (int i = 0; i < 3; i++) {
          vec4 s = bub[i]; vec3 oc = o - s.xyz; float B = dot(oc, d), D = B * B - dot(oc, oc) + s.w * s.w;
          if (s.w <= 0. || D < 0.) continue;
          float tb = -B - sqrt(D); if (tb < 0. || tb > t) continue;
          vec3 nb = normalize(oc + d * tb); float Fb = fres(-dot(d, nb), ior);
          c += w * Fb * envL(o + d * tb, reflect(d, nb), .02); w *= 1. - Fb;
        }
      }
      if (sees == 1 && looked < 2) { vec4 s = inside((o + q) * .5); c += w * s.rgb * 2.; w *= 1. - s.a; looked++; }
      if (t == tm) return c + w * through_(q, d);
      if (t == ts) {
        vec3 s = surf(q); N = wet ? -s : s; eta = wet ? ior : 1. / ior; next = 1;
        if (dot(N, d) > 0.) N = -N;
      } else {
        N = t == tw ? -radial(q, 1) : vec3(0., 0., 1.);
        eta = (wet ? ior : 1.) / ${f(GLASS)}; next = 0;
      }
    }
    // across the face at q, N toward where the line comes from: some of it mirrored, the rest bent through, or all turned back
    float ci = -dot(d, N), F = fres(ci, eta);
    if (F >= 1.) { d = reflect(d, N); o = q + d * 1e-3; continue; }
    if (b < 5 && m == 1) c += w * F * envL(q, reflect(d, N), .02);              // what a face mirrors back into the hollow; in the glass it stays in the glass
    w *= 1. - F;
    vec3 e = refract(d, N, eta);
    if (next == 2) return c + w * through_(q, e);
    d = e; o = q + d * 1e-3; m = next;
  }
  return c + w * through_(o, d);
}
void main() {
  vec3 dw = normalize(p - eye), N = normalize(n), o_ = inv * (eye - org), d = inv * dw, c;
  look = dw;
  if (x.x > .5) {                                                          // the inside, seen only over the rim: from where the line comes in
    float t = (top - o_.z) / d.z; vec3 q = o_ + d * t; float r = R(top).y;
    if (d.z < 0. && dot(q.xy, q.xy) < r * r) c = trace(q + d * 1e-3, d, 1);
    else { vec3 nl = inv * N; c = trace(l - nl * 1e-3, refract(d, nl, 1. / ${f(GLASS)}), 0); }
  } else {
    if (dot(N, dw) > 0.) N = -N;
    float F = fres(-dot(dw, N), 1. / ${f(GLASS)});
    vec3 nl = inv * N;
    unlit = row == 2 ? ${f(BEYOND)} : 1.;                                     // the jar mirrors the studio as the hero's bake has it: dark but
    c = F * env(p, reflect(dw, N), .02); unlit = 1.;                          // for its lamps, so that no lit ground greys its honey
    c += (1. - F) * trace(l - nl * 2e-3, refract(d, nl, 1. / ${f(GLASS)}), 0);
  }
  put(c);
}`
// a glass handle, or a falling stream of water: a rod, crossed as the cylinder it is where the line meets it. The glass shows what each line
// leaving it goes on to see. Water (clear 1) is drawn over what is already on the page, and lets it through as far as the lines that leave
// it keep near their own way; a line turned further aside, as a cylinder of water turns those that meet it near its edge (up to 83°), finds
// the studio's dark (see ahead): so a stream shows by the dark line down each edge, the ground through its middle and the lamps' line in its
// mirror (see seeLamps)
const ROD = COMMON + IN_ + `
uniform float ior; uniform vec3 tk; uniform int clear;   // its index; what a radius of it takes; 1: water
void main() {
  clipping(p);
  if (clear == 1 && !gl_FrontFacing) discard;                                   // water over what is behind it: its near face only
  vec3 v = normalize(p - eye), N = normalize(n), a = normalize(x.xyz);
  if (dot(N, v) > 0.) N = -N;
  float r = x.w, F = fres(-dot(v, N), 1. / ior), T = 0., y = heightOf(p);
  vec3 c = F * env(p, reflect(v, N), .02), w = vec3(1. - F), ctr = p - N * r, o_ = p, d = refract(v, N, 1. / ior), G = mix(lightTop, lightFoot, y);
  for (int k = 0; k < 4; k++) {
    vec3 oc = o_ - ctr, dp = d - a * dot(d, a), op = oc - a * dot(oc, a);
    float A = max(dot(dp, dp), 1e-6), B = dot(op, dp), C = dot(op, op) - r * r, t = (-B + sqrt(max(B * B - A * C, 0.))) / A;
    vec3 q = o_ + d * t, m = q - ctr; m = normalize(m - a * dot(m, a));
    w *= exp(-tk * t);
    float Fo = fres(dot(d, m), ior);
    if (Fo < 1.) {
      vec3 e = refract(d, -m, ior);
      if (clear == 1) { float k = ahead(e, v, ${f(cos(STREAM_TURN[0]))}, ${f(cos(STREAM_TURN[1]))}), tw = dot(w * (1. - Fo), vec3(1. / 3.)); T += tw * k; c += tw * (1. - k) * ${f(BEYOND)} * G; }
      else c += w * (1. - Fo) * env(q, e, .02);
    }
    w *= Fo; d = reflect(d, m); o_ = q; ctr = o_ - m * r;
  }
  if (clear == 0) { put(c + w * env(o_, d, .02)); return; }
  if (layer == 1) { o = vec4(c * .5, 1. - T) * alpha; return; }               // into the layer as light is, what is behind it to come
  vec3 D = tone(c + T * G);                                                   // as it shows on the page's ground, and over anything else by
  o = vec4(max(D - T * pageAt(y), 0.), 1. - T) * alpha;                       // as much more or less as that shows than the ground
}`
// steel, which mirrors the studio (f0 its colour, rough how much it blurs it), or black plastic (a dielectric's mirror and a black body)
const METAL = COMMON + IN_ + `
uniform vec3 f0, base; uniform float rough;
void main() {
  clipping(p);
  vec3 v = normalize(p - eye), N = normalize(n);
  if (dot(N, v) > 0.) N = -N;
  float ci = max(-dot(v, N), 0.);
  vec3 F = f0 + (1. - f0) * pow(1. - ci, 5.), e = vec3(0.);
  for (int i = 0; i < 4; i++) e += shine(i, p, N);
  put(F * env(p, reflect(v, N), rough) + base * (e / PI + room));
}`
// the lid: lacquered tin brushed round, as tools/bake.py makes it: metallic gold (GOLD), half anisotropic (a microfacet lobe, GGX, wider
// along the brushing than across: aspect √(1 − .9 · .5), Blender's), its tangent round the lid's axis on its top and its skirt alike, and a
// lacquer over it (weight .15, roughness .2). bake.py's streaks (a fine bump, a noise in its roughness, .25 to .41) are finer than a lid
// this size on a page shows: here its roughness is their middle, even, and brushing shows only as the satin sheen it stretches round. The
// studio is taken over the lobe in twelve fixed, soft directions
const TIN = COMMON + IN_ + `
uniform mat3 nmat;
void main() {
  vec3 v = normalize(p - eye), N = normalize(n);
  if (dot(N, v) > 0.) N = -N;
  vec3 T = normalize(nmat * vec3(-l.y, l.x, 0.)), B = normalize(cross(N, T));
  T = normalize(T - N * dot(T, N)); B = cross(N, T);
  float rough = .36, a = rough * rough, at = a / .742, ab = a * .742;               // bake.py's .25 to .41, evened out: at a lid's size on a page brushing shows only as a stretched satin sheen
  vec3 gold = vec3(.8, .6, .27), sum = vec3(0.); float wsum = 0.;
  for (int k = 0; k < 12; k++) {                                                   // one fixed set for every pixel: the lobe, not grain
    float u1 = (float(k) + .5) / 12., u2 = fract(float(k) * .618034), t = sqrt(u1 / (1. - u1));
    vec3 h = normalize(at * t * cos(6.2832 * u2) * T + ab * t * sin(6.2832 * u2) * B + N), r = reflect(v, h);
    float nl = dot(N, r); if (nl <= 0.) continue;
    float vh = max(-dot(v, h), 0.); vec3 F = gold + (1. - gold) * pow(1. - vh, 5.);
    sum += F * env(p, r, .32); wsum += 1.;                                         // each look soft, so twelve make one even lobe
  }
  vec3 c = sum / max(wsum, 1.);
  float fc = .04 + .96 * pow(1. - max(-dot(N, v), 0.), 5.);
  c = c * (1. - .15 * fc) + .15 * fc * env(p, reflect(v, normalize(n * sign(-dot(n, v)))), .06);   // the lacquer
  put(c);
}`
// the label: the photographed one, the whole way round, its middle toward the jar's own front; a matte sheet with a soft sheen
const PAPER_ = COMMON + IN_ + `
uniform sampler2D art;
void main() {
  vec3 v = normalize(p - eye), N = normalize(n), e = vec3(0.);
  for (int i = 0; i < 4; i++) e += shine(i, p, N);
  vec2 uv = vec2(atan(l.x, -l.y) / (2. * PI) + .5, (${f(LABEL[0])} - l.z) / ${f(LABEL[0] - LABEL[1])});
  vec3 c = texture(art, uv).rgb;
  float fr = .02 + .98 * pow(1. - max(-dot(N, v), 0.), 5.);
  put(c * (e / PI + room) + fr * .6 * env(p, reflect(v, N), .5));
}`
// honey off the jar: clear and amber, taking light by how much of it the line crosses and glowing with what it scatters
const HONEY_ = COMMON + IN_ + `
uniform float hr;
void main() {
  clipping(p);
  vec3 v = normalize(p - eye), N = normalize(n);
  if (dot(N, v) > 0.) N = -N;
  float ci = max(-dot(v, N), 0.), r = x.w > 0. ? x.w : hr, F = fres(ci, 1. / ${f(HONEY)});
  vec3 k = THIN + SCATTER, T = exp(-k * (2. * r * max(ci, .2) + .02));
  put(F * env(p, reflect(v, N), .02) + (1. - F) * (env(p, refract(v, N, 1. / ${f(HONEY)}), .1) * T + SCATTER / k * light(p, v) * exp(-THIN * r) * (1. - T)));
}`
// the ground: the page's ground made as light or as dark, and as coloured, as the light pass found it: darkened where the canvas covers
// the page, lightened (added to it) where light gathered
const DARK = COMMON + IN_ + `
void main() {
  float y = heightOf(p);
  vec3 page = pageAt(y), want = tone(mix(lightTop, lightFoot, y) * litBy(p.xy) * contact(p.xy));   // the page as it shows here
  float a = clamp(1. - min(min(want.r / page.r, want.g / page.g), want.b / page.b), 0., 1.);
  o = vec4(max(want - (1. - a) * page, 0.), a) * alpha;
}`
// The light pass: for each place on the ground (a texel of a square about the set), shadow lines to a point on each softbox, chosen afresh
// each picture, and one to the room, about the up as a matte floor takes it; each line's way through the set followed in its things' own
// frames (the mug's glass and the water or tea in it, the jar's glass and its honey, the label, the lid, the spoon, the jug and its
// water, the kettle), what it lets through kept in colour. What the ground gets over what the open floor gets is what the ground and the
// glass show; picture by picture it is averaged, while the story stands still, into a soft shadow without grain. The lines go straight
// through glass (light bent by it, its caustics, falls about as much light where it is bent to as it takes from where it would have gone)
const LIGHT = COMMON + `
uniform sampler2D prior; uniform float keep, seed;
uniform mat3 mugI, jarI, lidI, spoonI, jugI, ketI; uniform vec3 mugO, jarO, lidO, spoonO, jugO, ketO;
uniform vec4 mugLiq, jugLiq; uniform vec3 mugTake; uniform int spoonOn, jugOn, ketOn;
// a line's way through a body of revolution in its own frame (outline row, height, the hollow's floor, widest radius), clipped to its
// bounding cylinder and walked in 20 steps: what its glass and the liquid in its hollow under the plane liq let through
vec3 lathe(int row, float top, float flo, float rmax, mat3 I, vec3 O, vec4 liq, vec3 take, vec3 o, vec3 d, float tm) {
  vec3 q = I * (o - O), v = I * d;
  float A = dot(v.xy, v.xy), B = dot(q.xy, v.xy), C = dot(q.xy, q.xy) - rmax * rmax, D = B * B - A * C, t0 = 0., t1 = tm;
  if (A > 1e-8) { if (D <= 0.) return vec3(1.); t0 = max(t0, (-B - sqrt(D)) / A); t1 = min(t1, (-B + sqrt(D)) / A); } else if (C > 0.) return vec3(1.);
  if (abs(v.z) > 1e-6) { float za = -q.z / v.z, zb = (top - q.z) / v.z; t0 = max(t0, min(za, zb)); t1 = min(t1, max(za, zb)); } else if (q.z < 0. || q.z > top) return vec3(1.);
  if (t1 <= t0) return vec3(1.);
  float dt = (t1 - t0) / 20., glass = 0.; vec3 wet = vec3(0.);
  for (int i = 0; i < 20 * loops; i++) {
    vec3 x = q + v * (t0 + (float(i) + .5) * dt); vec4 s = rim(row, x.z, top); float rr = length(x.xy);
    if (rr < s.x) { if (rr < s.y && x.z > flo) { if (dot(liq.xyz, x) < liq.w) wet += take * dt; } else glass += dt; }
  }
  return glass + dot(wet, vec3(1.)) > 0. ? exp(-GT * glass - wet) * .86 : vec3(1.);   // .86: what its faces mirror away
}
// whether a line passes through an upright cylinder (radius, from z0 to z1) in a frame
bool cyl(mat3 I, vec3 O, float r, float z0, float z1, vec3 o, vec3 d, float tm) {
  vec3 q = I * (o - O), v = I * d;
  float A = dot(v.xy, v.xy), B = dot(q.xy, v.xy), C = dot(q.xy, q.xy) - r * r, D = B * B - A * C;
  if (A < 1e-8 || D <= 0.) return false;
  float t0 = max((-B - sqrt(D)) / A, 0.), t1 = min((-B + sqrt(D)) / A, tm);
  if (t1 <= t0) return false;
  float za = q.z + v.z * t0, zb = q.z + v.z * t1;
  return max(za, zb) > z0 && min(za, zb) < z1;
}
// whether it comes within r of a segment from a to b
bool rod(vec3 a, vec3 b, float r, vec3 o, vec3 d, float tm) {
  vec3 u = b - a, w = o - a; float uu = dot(u, u), ud = dot(u, d), uw = dot(u, w), dw = dot(d, w), den = uu - ud * ud;
  float t = den > 1e-6 ? clamp((ud * uw - uu * dw) / den, 0., tm) : 0., s = clamp((uw + ud * t) / uu, 0., 1.);
  return length(o + d * t - a - u * s) < r;
}
vec3 through(vec3 o, vec3 d, float tm) {
  vec3 T = lathe(0, CH, CF, 1.25, mugI, mugO, mugLiq, mugTake, o, d, tm), M = T.r < .99 ? T * .5 : vec3(1.);   // half of what the mug lets through goes on as it was; the rest is bent (PHOTON)
  T = M;
  vec3 hq = mugI * (o - mugO), hv = mugI * d;                                    // the handle, a glass rod: four lengths of it
  if (rod(vec3(1.07, 0., 2.86), vec3(1.9, 0., 2.86), .14, hq, hv, tm) || rod(vec3(1.9, 0., 2.86), vec3(2.1, 0., 2.), .14, hq, hv, tm)
   || rod(vec3(2.1, 0., 2.), vec3(1.58, 0., 1.24), .14, hq, hv, tm) || rod(vec3(1.58, 0., 1.24), vec3(1.12, 0., 1.16), .14, hq, hv, tm)) T *= vec3(.62, .66, .64);
  if (lathe(2, ${f(MOUTH)}, ${f(FLOORJ)}, 1.02, jarI, jarO, vec4(0., 0., 1., ${f(FULLJ)}), TAKE + SCATTER, o, d, tm).r < .99) return vec3(0.);   // and the jar's honey too
  if (cyl(jarI, jarO, 1.004, ${f(LABEL[1])}, ${f(LABEL[0])}, o, d, tm)) T *= vec3(.03, .04, .07);                 // the label: paper, a little light through it, blue
  if (cyl(lidI, lidO, ${f(CAPR)}, ${f(LID)}, ${f(HT)}, o, d, tm)) return vec3(0.);
  if (spoonOn == 1) { vec3 sq = spoonI * (o - spoonO), sv = spoonI * d; if (rod(vec3(${f(BOWL[0] - BOWL[1] * .6)}, 0., -.05), vec3(${f(BOWL[0] + BOWL[1] * .6)}, 0., -.05), ${f(BW * .8)}, sq, sv, tm) || rod(vec3(.5, 0., .05), vec3(${f(SPOON_END)}, 0., .28), .07, sq, sv, tm)) return vec3(0.); }
  if (jugOn == 1) T *= lathe(1, ${f(JUG[1])}, ${f(JUG[3])}, ${f(JUG[0] + JUG[2] + JUG[4])}, jugI, jugO, jugLiq, vec3(${f(WATER_TAKE[0])}, ${f(WATER_TAKE[1])}, ${f(WATER_TAKE[2])}), o, d, tm);
  if (ketOn == 1 && lathe(3, 3.12, 0., 1.95, ketI, ketO, vec4(0., 0., 1., -1.), vec3(0.), o, d, tm).r < .99) return vec3(0.);
  return T;
}
void main() {
  vec2 u = gl_FragCoord.xy / vec2(textureSize(prior, 0)); vec3 g = vec3(floorBox.xy + u * floorBox.z, .003), E = vec3(0.), E0 = vec3(0.);
  vec2 q = gl_FragCoord.xy + seed * vec2(5.588238, 3.11), j = fract(vec2(52.9829189 * fract(dot(q, vec2(.06711056, .00583715))), 52.9829189 * fract(dot(q + 17., vec2(.00583715, .06711056)))));   // this texel's place in the set (Jimenez's interleaved gradient noise: neighbours share the softbox out evenly), the same for a seed
  for (int i = 0; i < 4; i++) for (int k = 0; k < 4; k++) {                    // each softbox in four quarters, a point in each
    vec2 h = (vec2(float(k & 1), float(k >> 1)) + fract(j + vec2(.37, .61) * float(i))) * .5;
    vec3 l = lc[i] + (h.x * 2. - 1.) * lx[i].xyz * lx[i].w + (h.y * 2. - 1.) * ly[i].xyz * ly[i].w - g;
    float d2 = dot(l, l), dl = sqrt(d2); l /= dl;
    vec3 e = li[i] * max(dot(-l, ln[i]), 0.) * max(l.z, 0.) / d2 * .25;
    E0 += e; if (dot(e, e) > 0.) E += e * through(g, l, dl);
  }
  vec3 sky = vec3(0.);
  for (int k = 0; k < 2; k++) { float a = 2. * PI * fract(j.x + float(k) * .5), c = sqrt(fract(j.y + float(k) * .618)), sn = sqrt(1. - c * c); sky += .5 * through(g, vec3(cos(a) * sn, sin(a) * sn, c), 12.); }
  vec3 L = E / PI + room * sky, L0 = E0 / PI + room;
  o = mix(texture(prior, u), vec4(L / max(L0, vec3(1e-5)), 1.), keep);
}`

// Photons: light from points on the softboxes, sent at the mug and at the jar, followed through each (bent at every face, the rest
// of it mirrored away, all of it mirrored where it cannot leave; taken by the glass, the water or tea, the honey; stopped by the label) to
// the ground, and splatted there as the light it brings, against what the open floor has there. Traced in the vertex shader, a photon a
// point: the bright ring a glass of water throws, gold through tea, amber through honey, falls where the light is bent to
const PHOTON_V = `#version 300 es
precision highp float; precision highp int;
const float PI = 3.14159265, CH = ${f(CH)}, CF = ${f(CF)};
const int ROWS = ${ROWS};
const vec3 GT = vec3(${f(GLASS_TAKE[0])}, ${f(GLASS_TAKE[1])}, ${f(GLASS_TAKE[2])});
uniform highp sampler2D form;
uniform vec3 lc[4], ln[4], ll[4], room; uniform vec4 lx[4], ly[4], floorBox;
uniform mat3 mugI, jarI; uniform vec3 mugO, jarO; uniform vec4 mugLiq; uniform vec3 mugTake, honeyTake;
uniform float seed, spot, share; uniform int count, loops;
out vec3 pc;
vec4 rim(int r, float z, float h) { float u = clamp(z / h, 0., 1.) * float(ROWS - 1); int i = min(int(u), ROWS - 2); return mix(texelFetch(form, ivec2(i, r), 0), texelFetch(form, ivec2(i + 1, r), 0), u - float(i)); }
float fres(float ci, float eta) { float s = eta * eta * (1. - ci * ci); if (s >= 1.) return 1.; float ct = sqrt(1. - s), a = (eta * ci - ct) / (eta * ci + ct), b = (ci - eta * ct) / (ci + eta * ct); return .5 * (a * a + b * b); }
float hash(float n) { n = fract((n + seed * 7.13) * .1031); n *= n + 33.33; n *= n + n; return fract(n); }   // arithmetic (Hoskins), as the steam's
int ROW; float TOP;
vec3 radial(vec3 q, int k) { vec4 s = rim(ROW, q.z, TOP); return normalize(vec3(q.xy / max(length(q.xy), 1e-5), -(k == 0 ? s.z : s.w))); }
float meet(vec3 o, vec3 d, int k, bool out_) {
  float A = dot(d.xy, d.xy), B = dot(o.xy, d.xy), C = dot(o.xy, o.xy), z = o.z, t = -1.;
  if (A < 1e-8) return -1.;
  for (int i = 0; i < 4; i++) { vec4 s = rim(ROW, z, TOP); float r = k == 0 ? s.x : s.y, D = B * B - A * (C - r * r); if (D < 0.) return -1.; t = (out_ ? -B + sqrt(D) : -B - sqrt(D)) / A; z = clamp(o.z + t * d.z, 0., TOP); }
  return t;
}
// a photon's way through a vessel in its own frame, from where it meets the outside: false if it is lost (stopped, or not reaching the
// ground); on the way out o, d are where it leaves and which way, w what is left of it
bool travel(float flo, vec4 liq, vec3 take, float ior, vec2 band, inout vec3 o, inout vec3 d, inout vec3 w) {
  float t = meet(o, d, 0, false);
  if (t < 0.) return false;
  o += d * t; if (o.z < 0. || o.z > TOP || (o.z > band.x && o.z < band.y)) return false;
  vec3 N = radial(o, 0); float ci = -dot(d, N); if (ci <= 0.) return false;
  w *= 1. - fres(ci, 1. / 1.5); d = refract(d, N, 1. / 1.5); o += d * 1e-3;
  int m = 0;
  for (int b = 0; b < 10 * loops; b++) {
    vec3 q; float eta, tt; int next;
    if (m == 0) {
      float th = meet(o, d, 1, false); vec3 qh = o + d * th; if (th < 1e-4 || qh.z < flo || qh.z > TOP) th = 1e9;
      float tf = 1e9; if (d.z > 0. && o.z < flo) { float s = (flo - o.z) / d.z; vec2 g = o.xy + d.xy * s; float rr = rim(ROW, flo + .002, TOP).y; if (dot(g, g) < rr * rr) tf = s; }
      float tx = meet(o, d, 0, true); if (tx < 1e-4) tx = 1e9;
      float tb = d.z < 0. ? -o.z / d.z : 1e9, tp = d.z > 0. ? (TOP - o.z) / d.z : 1e9;
      tt = min(min(th, tf), min(tx, min(tb, tp))); if (tt > 1e8) return false;
      q = o + d * tt; w *= exp(-GT * tt);
      if (tt == tb) { o = q; return true; }                                   // through the foot onto the ground under it
      if (tt == tp) return false;
      if (tt == tx) { if (q.z > band.x && q.z < band.y) return false; N = -radial(q, 0); eta = 1.5; next = 2; }
      else { N = tt == th ? radial(q, 1) : vec3(0., 0., -1.); eta = 1.5 / (dot(liq.xyz, q) < liq.w ? ior : 1.); next = 1; }
    } else {
      bool wet = dot(liq.xyz, o) < liq.w;
      float tw = meet(o, d, 1, true); if (tw < 1e-4) tw = 1e9;
      float tf = d.z < 0. ? (flo - o.z) / d.z : 1e9, tm = !wet && d.z > 0. ? (TOP - o.z) / d.z : 1e9;
      float dn = dot(liq.xyz, d), ts = abs(dn) > 1e-6 ? (liq.w - dot(liq.xyz, o)) / dn : 1e9; if (ts < 1e-4) ts = 1e9;
      tt = min(min(tw, tf), min(ts, tm)); if (tt > 1e8) return false;
      q = o + d * tt; if (wet) w *= exp(-take * tt);
      if (tt == tm) return false;                                             // out of the mouth, upward: it does not reach the ground near
      if (tt == ts) { N = wet ? -liq.xyz : liq.xyz; eta = wet ? ior : 1. / ior; next = 1; }
      else { N = tt == tw ? -radial(q, 1) : vec3(0., 0., 1.); eta = (wet ? ior : 1.) / 1.5; next = 0; }
    }
    float c = -dot(d, N), F = fres(c, eta);
    if (F >= 1.) { d = reflect(d, N); o = q + d * 1e-3; continue; }
    w *= 1. - F; vec3 e = refract(d, N, eta);
    if (next == 2) { o = q; d = e; return true; }
    d = e; o = q + d * 1e-3; m = next;
  }
  return false;
}
void main() {
  int id = gl_VertexID, n = count / 8, lamp = (id / n) % 4; bool jar = id >= count / 2; float k = float(id);
  vec2 h = vec2(hash(k * .7 + 1.), hash(k * 1.3 + 2.)), v = vec2(hash(k * 1.9 + 3.), hash(k * 2.3 + 4.));
  vec3 x = lc[lamp] + (h.x * 2. - 1.) * lx[lamp].xyz * lx[lamp].w + (h.y * 2. - 1.) * ly[lamp].xyz * ly[lamp].w;
  vec3 c = jar ? jarO : mugO; float wide = jar ? 1.03 : 1.26, high = jar ? ${f(MOUTH)} : CH;
  vec3 toward = normalize(vec3(c.xy - x.xy, 0.)), across = vec3(-toward.y, toward.x, 0.);
  vec3 y = c + across * (v.x * 2. - 1.) * wide + vec3(0., 0., v.y * high), d = y - x; float d2 = dot(d, d); d /= sqrt(d2);
  vec3 w = ll[lamp] * max(dot(d, ln[lamp]), 0.) * abs(dot(d, toward)) / d2 * (4. * lx[lamp].w * ly[lamp].w) * (2. * wide * high) / float(n) * share;
  mat3 I = jar ? jarI : mugI; vec3 O = jar ? jarO : mugO, o = I * (x - O), dd = I * d;
  ROW = jar ? 2 : 0; TOP = high;
  gl_PointSize = spot; gl_Position = vec4(2., 2., 0., 1.); pc = vec3(0.);
  if (!travel(jar ? ${f(FLOORJ)} : CF, jar ? vec4(0., 0., 1., ${f(FULLJ)}) : mugLiq, jar ? honeyTake : mugTake, jar ? ${f(HONEY)} : ${f(WATER)}, jar ? vec2(${f(LABEL[1])}, ${f(LABEL[0])}) : vec2(-1.), o, dd, w)) return;
  vec3 wo = transpose(I) * o + O, wd = transpose(I) * dd;
  if (wo.z > 1e-3) { if (wd.z >= -1e-4) return; wo += wd * (-wo.z / wd.z); }
  vec2 u = (wo.xy - floorBox.xy) / floorBox.z;
  if (any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.)))) return;
  // against the open floor's light there, its lamps taken at their middles (smooth enough for a measure)
  float e0 = 0.; for (int i = 0; i < 4; i++) { vec3 l = lc[i] - vec3(wo.xy, 0.); float q2 = dot(l, l); l *= inversesqrt(q2); e0 += dot(ll[i], vec3(.2126, .7152, .0722)) * 4. * lx[i].w * ly[i].w * max(dot(-l, ln[i]), 0.) * max(l.z, 0.) / q2; }
  gl_Position = vec4(u * 2. - 1., 0., 1.);
  pc = w / PI / (e0 / PI + dot(room, vec3(.2126, .7152, .0722)));
}`
const PHOTON_F = `#version 300 es
precision highp float;
in vec3 pc; uniform float spread, cap; out vec4 o;
void main() { vec2 q = gl_PointCoord * 2. - 1.; o = vec4(min(pc * spread, vec3(cap)) * exp(-2. * dot(q, q)), 1.); }   // no one photon a spark`
// the two, the light pass's and the photons', added and smoothed over five texels by five (1 4 6 4 1 each way): what grain a set leaves is
// gone before the ground or the glass shows it
const SMOOTH = COMMON + `
uniform sampler2D lightT, gatherT;
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy), n = textureSize(lightT, 0) - 1; vec3 sum = vec3(0.);
  const float w[5] = float[5](1., 4., 6., 4., 1.);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { ivec2 q = clamp(c + ivec2(x, y), ivec2(0), n); sum += w[x + 2] * w[y + 2] * (texelFetch(lightT, q, 0).rgb + texelFetch(gatherT, q, 0).rgb); }
  o = vec4(sum / 256., 1.);
}`
// Steam off the hot water: a wisp over the mug's mouth, faint and pale, curling and thinning as it rises; most while the kettle pours and
// just after, less once the honey is stirred in, a trace at the end (see steamAt). On a sheet that faces the eye, drawn after everything
// else; its curls a function of the story's place (rising as the story goes on, standing when it stands), lit on the key's side and a
// pale grey on the other, so that it reads against pale paper
const STEAM = COMMON + IN_ + `
uniform float rise, amount;
float h21(vec2 q) { vec3 p3 = fract(q.xyx * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }   // arithmetic (Hoskins): a sine of a large number is slow on some GPUs
float vn(vec2 q) { vec2 i = floor(q), f = fract(q); f *= f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
float fbm(vec2 q) { float s = 0., w = .5; for (int i = 0; i < 4; i++) { s += w * vn(q); q = q * 2.03 + vec2(1.7, 9.2); w *= .5; } return s; }
void main() {
  float hgt = l.y * .5 + .5, wide = .22 + .5 * hgt;                      // from the mouth (0) up (1); it spreads as it rises
  vec2 q = vec2(l.x * 2., hgt * 3. - rise);
  q += vec2(fbm(q * 1.2 + 3.1), fbm(q * 1.2 + 7.7)) * .9 - .45;           // its curls
  float d = smoothstep(.47, .74, fbm(q * 2.2 + vec2(0., -.4 * rise)));
  float a = amount * .55 * d * smoothstep(0., .1, hgt) * (1. - smoothstep(.2, .88, hgt)) * (1. - smoothstep(wide * .5, wide, abs(l.x)));
  vec3 c = mix(vec3(.72, .76, .8), vec3(1.), smoothstep(-.7, .7, .3 * (d - .5) - l.x));
  o = vec4(c * a, a) * alpha;
}`
const picture = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })

// ─── the story at a moment: where everything is, from the moment alone ───
let shapes = null, REST_POSE = null                       // made by prepare(), a slice at a time
const spoonPts = (() => { const { top, under } = spoonRows(); return Float64Array.from([...top.flat(), ...under.flat()].filter((_, i) => i % 4 === 0).flat()) })()   // enough of the spoon to find where it touches (cup.py, TOUCH)
const spoonFrame = ([P, d, u]) => frame(cols(d, cross(u, d), u), P)
// the spoon's points where a pose puts them, as x, y, z one after another
const touches = pose => {
  const { R, T } = spoonFrame(pose), out = new Float64Array(spoonPts.length)
  for (let i = 0; i < out.length; i += 3) {
    const x = spoonPts[i], y = spoonPts[i + 1], z = spoonPts[i + 2]
    out[i] = R[0][0] * x + R[0][1] * y + R[0][2] * z + T[0]; out[i + 1] = R[1][0] * x + R[1][1] * y + R[1][2] * z + T[1]; out[i + 2] = R[2][0] * x + R[2][1] * y + R[2][2] * z + T[2]
  }
  return out
}
// a spoon in the mug lies on its floor and against its wall, never through them (cup.py, clear)
const clear = ([P, d, u]) => {
  if (hypot(P[0] - AT[0], P[1] - AT[1]) > inner(CH) - .1 || P[2] > CH + 1.5) return [P, d, u]
  for (let n = 0; n < 8; n++) {
    const w = touches([P, d, u])
    let low = 1e9, push = -1, px = 0, py = 0, pr = 1
    for (let i = 0; i < w.length; i += 3) {
      const x = w[i] - AT[0], y = w[i + 1] - AT[1], z = w[i + 2], r = hypot(x, y)
      if (!(z < CH && r < outer(clamp(z, 0, CH)) + .1)) continue
      low = min(low, z)
      const over = r - inner(z) + .012
      if (over > push) { push = over; px = x; py = y; pr = r }
    }
    if (low === 1e9) break
    const lift = max(CF + .012 - low, 0)
    push = max(push, 0)
    if (lift < 1e-4 && push < 1e-4) break
    P = [P[0] - push * px / max(pr, 1e-6), P[1] - push * py / max(pr, 1e-6), P[2] + lift]
  }
  return [P, d, u]
}
// the spoon let go, as a spoon left in a cup lies (cup.py, lean): its handle's underside on the rim's crown on the far side, its lowest point
// on the floor, tipped over until the bowl meets the wall in front. Here it leans to the right, the mug's handle being on the left
function* restPose() {
  const way = norm([.7, .72]), face = [-.5, -.35, .8]
  const crown = [AT[0] + (outer(CH) - CW / 2) * way[0], AT[1] + (outer(CH) - CW / 2) * way[1], CH + .02], under = .28 - STEEL
  const pose = th => {
    const d = norm([way[0] * sin(th), way[1] * sin(th), cos(th)]), u = norm(sub(face, mul(d, dot(face, d))))
    const w = touches([[0, 0, 0], d, u]); let low = 1e9
    for (let i = 2; i < w.length; i += 3) low = min(low, w[i])
    const x = (crown[2] - under * u[2] - (CF + .012 - low)) / d[2]
    return [sub(sub(crown, mul(d, x)), mul(u, under)), d, u]
  }
  const wall = q => { const w = touches(q); let m = -1e9; for (let i = 0; i < w.length; i += 3) if (w[i + 2] < CH - .2) m = max(m, hypot(w[i] - AT[0], w[i + 1] - AT[1]) - inner(w[i + 2])); return m }
  let lo = 8 * RAD, hi = 55 * RAD
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; wall(pose(m)) < -.015 ? lo = m : hi = m; if (i % 4 === 3) yield }
  return pose(lo)
}
const stirred = h => { const [a, b, turns] = STIR, P = REST_POSE[0]; return atan2(P[1] - AT[1], P[0] - AT[0]) + 2 * PI * turns * (clamp((h - a) / (b - a), 0, 1) ** .9 - 1) }
// the spoon's pose at moment h of the honey beat (cup.py, spoon_at): bowl, handle, face
const spoonAt = (h, keys = SPOON) => {
  if (h < keys[0][0]) return null
  const [a, b, , ra] = STIR
  let P, d, u
  if (h <= keys.at(-1)[0]) [P, d, u] = [1, 2, 3].map(k => path(h, keys.map(s => [s[0], s[k]])))
  else {
    const phi = stirred(h), go = ease((h - a) / (2 * ST)), tilt = ease((h - a) / (6 * ST))
    const last = keys.at(-1), round_ = [AT[0] + ra * cos(phi), AT[1] + ra * sin(phi), LOW]
    const hand = sub([.15 * REST_POSE[1][0], .15 * REST_POSE[1][1], 1], [.2 * cos(phi), .2 * sin(phi), 0])
    const held = [mix(last[1], round_, go), keyed(mix(last[2], keyed(hand), tilt)), last[3]]
    const let_ = span(h, b - ST, b + 6 * ST), flat = span(h, b, b + 6 * ST)
    P = mix(held[0], REST_POSE[0], let_); d = mix(held[1], REST_POSE[1], let_); u = mix(held[2], REST_POSE[2], flat)
  }
  d = keyed(d); u = keyed(sub(u, mul(d, dot(u, d))))
  return clear([P, d, u])
}
const ENTRY = (() => { const fr = spoonFrame(spoonAt(80)); return at(fr, [BOWL[0] - BOWL[1] + .02, 0, -.06]).slice(0, 2) })()   // where the honey goes in (cup.py, honey_entry)
const thread = (a, b, ra, rb, n = 16) => [lin(0, 1, n).map(t => mix(a, b, t)), lin(0, 1, n).map(t => ra + (rb - ra) * t)]
// the honey off the jar at moment h of the honey beat (cup.py, honey): the heap on the bowl, the thread back to the jar, the rope off the tip,
// the lump in the water and what the stir leaves of it. Balls and ellipsoids [frame, semi-axes], threads [centres, radii]
const honeyAt = (h, pose, lv, at_ = JAR) => {
  const balls = [], threads = []
  if (!pose || h < 28) return { balls, threads }
  const fr = spoonFrame(pose), on = (x, y, z) => at(fr, [x, y, z])
  const tip = on(BOWL[0] - BOWL[1] + .06, 0, -.08), left = 1 - sunk(h), slide = span(h, 66, 80)
  const ball = (c, r) => balls.push([frame(I3, c), [r, r, r]]), flat = (c, r, z) => balls.push([frame(I3, c), [r, r, r * z]])
  if (h < ROPE_END && left > .04) {
    const g = left ** (1 / 3)
    balls.push([frame(fr.R, on(BOWL[0] - .04 - .28 * slide, 0, -.05 * slide)), [.47 * g, .31 * g, .24 * g]])
    ball(on(BOWL[0] - .33 - .14 * slide, 0, -.05), .19 * g)
  }
  const jar = [at_[0] + .08, at_[1] - .05, FULLJ]
  if (30 <= h && h < 50) {                                // the thread back to the jar, stretching thin, then let go
    const cut = 44
    if (h < cut) {
      const L = hypot(...sub(tip, jar)), r = clamp(.1 * sqrt(.3 / max(L, .3)), .016, .1)
      threads.push(thread(tip, jar, r * 1.3, r)); flat(add(jar, [0, 0, .02]), .11, .5)
    } else {
      const dt = h - cut, mid = add(tip, mul(sub(jar, tip), .4)), low = sub(mid, [0, 0, G * dt * dt / 2])
      if (low[2] > FULLJ + .03) threads.push(thread(low, jar, .016, .016))
      const up = max(1 - dt / 6, 0)
      if (up > .05) threads.push(thread(tip, add(tip, mul(sub(mid, tip), up)), .03, .016))
      flat(add(jar, [0, 0, .02]), .11 * max(1 - dt / 2.5 / RUN, .2), .5)
    }
  }
  if (44 <= h && h < 74) ball(sub(tip, [0, 0, .04 + .03 * span(h, 46, 74)]), .07 * span(h, 44, 50))
  const tau = h - ROPE
  let heap
  if (tau >= 0 && h < ROPE_END) {                       // the rope: off the tip, down through the air, on through the water to the bottom
    const tw = (-.3 + sqrt(.09 + 2 * G * max(tip[2] - lv, 0))) / G
    const end = tau < tw ? tip[2] - .3 * tau - G * tau * tau / 2 : max(lv - SINK * (tau - tw), CF + .05)
    const thin = 1 - span(h, ROPE + 3.1 * RUN, ROPE + 4.8 * RUN)
    if (thin > .05) {
      const zs = lin(tip[2], end, max(round((tip[2] - end) / .05), 2))
      threads.push([zs.map(z => [tip[0], tip[1], z]), zs.map(z => (.09 - .035 * min((tip[2] - z) / max(tip[2] - lv, 1e-3), 1)) * thin + .012)])
    }
    const down = tw + (lv - CF - .05) / SINK
    heap = span(tau, down, max(down + 1.5, ROPE_END - ROPE))
  } else heap = h >= ROPE_END ? 1 : 0
  const gone = melt(h), v = heap * (1 - gone)
  if (v > .02) {                                        // on the bottom it spreads into a low heap, and the stir draws it round
    const a = (v * SPOONFUL / (4 / 3 * PI * .45)) ** (1 / 3)
    if (gone > 0) {
      const phi = stirred(h)
      for (let n = 0; n < 4; n++) { const q = phi - .4 - .5 * n, rr = .25 + .1 * n; flat([AT[0] + rr * cos(q), AT[1] + rr * sin(q), CF + .3 * a], a * (1 - .2 * n) * (1 - .3 * gone), .45) }
    } else flat([ENTRY[0], ENTRY[1], CF + .3 * a], a, .45)
  }
  return { balls, threads }
}
// a pour's stream at moment f: rings of the water still in the air, each a parcel that left the lip at its own time (cup.py, stream). Over
// a spout (sheet) the water leaves as a sheet as wide as the spout and thin, which draws itself round into the stream as it speeds up,
// over about the first moment of its fall (as the film's frames 8 to 19 show it); while it pours, its start is flat: the water going over
// the lip
const streamAt = (p, f, lv, k = 14, m = 36) => {
  const th = fall(p, lv), a = max(f - p.off, 0), b = min(f - p.on, th + .06)
  if (b <= a + .05) return null
  const tau = lin(a, b, m), t = tau.map(x => f - x)
  const at_ = tau.map((x, i) => add(add(lip(p, t[i]), mul(p.go, x)), [0, 0, -G * x * x / 2]))
  const sp0 = hypot(...p.go), r = tau.map((x, i) => p.r * sqrt(max(flow(p, t[i]), .1)) * sqrt(sp0 / hypot(p.go[0], p.go[1], p.go[2] - G * x)) * (1 + .05 * min(x / 2, 1) * sin(2 * PI * t[i] / .55)))
  const e = tau.map(x => p.chain * cos(2 * PI * x / 1.1) * exp(-x / 2.5) + p.sheet * exp(-x / .5)), side = p.sheet ? norm([-p.go[1], p.go[0], 0]) : null
  return [at_, r, k, e, side, !!p.sheet && a === 0]
}
const streamHit = (p, f, lv) => { const th = fall(p, lv); if (!(p.on <= f - th && f - th <= p.off)) return null; return add(lip(p, f - th), mul(p.go, th)).slice(0, 2) }
const plunge = (p, f) => [flow(p, f - p.land), ease((f - p.on - p.land) / 4) * exp(-max(f - p.off - p.land, 0) / 9)]
const wave = (k, depth) => sqrt((G * k + SIGMA * k ** 3) * Math.tanh(k * depth))
// the jug at moment f: where its lip is, how far it is tipped, the water left in it (cup.py, jug_at), and how much of it is there
const jugAt = (f, p, way) => {
  const [ri, h, , base] = JUG
  const go = span(f, ...JUG_GO)
  if (go >= 1 || f < JUG_COME[0]) return null
  const left = JUG_HOLDS - volume(HALF) * poured(p, f + p.land)
  const atLip = atan((h - base - left / (PI * ri * ri)) / JUG_LIP[0])
  const pours = span(f, p.on - 3, p.on + .5) * (1 - span(f, p.off - .5, p.off + 4))
  const tip = (atLip - 14 * RAD * (1 - pours)) * (1 - go), away = 1 - span(f, ...JUG_COME) + go
  return { L: add(lip(p, f), mul(way, away)), tip, left, a: 1 - span(away, .4, .95) }
}
const kettleAt = (f, p, way) => {
  const away = 1 - span(f, ...KETTLE_IN) + span(f, ...KETTLE_OUT)
  if (away >= 1 || f < KETTLE_IN[0]) return null
  return { L: add(lip(p, f), mul(way, away)), tip: KETTLE_TIP * (1 - .7 * away), a: 1 - span(away, .4, .95) }
}
// the jar and its lid come in from the right and from above, through the air, and are set down: the lid first, behind, then the jar, which
// leans as it is carried and stands up as it lands. E: the moment of that, −PRE to 0 (played by the clock, apart from the story)
const placed = (f, from, to, base, way, lean) => {
  const t = span(f, from, to), k = 1 - ease3(t)
  return { T: [base[0] + way[0] * k, base[1] + way[1] * k, way[2] * k * k], lean: lean * k, a: span(t, 0, .45), t }
}
// th: how far the set is turned on its turntable, about the upright through PIVOT (a hand's drag): the mug, the jar, the lid, the spoon and
// the honey go round; the jug, the kettle and their streams are the hands' and keep to the eye, going where the mug goes
const SWING = .6                                          // how far the hands swing the jug and the kettle about their lips as the set turns the way that brings the mug
                                                          // toward them (the other way it takes the mug away), so that they stay in the frame
const turntable = th => { const R = rz(th), c = [PIVOT[0], PIVOT[1], 0]; return { R, p: P => add(mv(R, sub(P, c)), c), f: fr => frame(mm(R, fr.R), add(mv(R, sub(fr.T, c)), c)) } }
const scene = (S, A, E = 0, th = 0) => {
  const h = S - HB, P = A.pours, lv = level(water(S, P)), st = { S, lv }
  const lid = placed(E, -PRE, -14, A.lid, [.2, .3, 1.5], 0), jar = placed(E, -28, 0, A.jar, [.9, .15, 1.5], 12 * RAD)
  st.lid = { fr: frame(rz(LID_TURN), [lid.T[0], lid.T[1], lid.T[2] - LID]), a: lid.a, land: lid.t }
  st.jar = { fr: frame(mm(ry(jar.lean), rz(JAR_TURN)), jar.T), a: jar.a, land: jar.t }
  st.mug = frame(rz(MUG_TURN), [AT[0], AT[1], 0])
  const jg = jugAt(S, P[0], A.jugWay)
  if (jg) {
    const R = tipped(jg.tip, A.jugFace), T = sub(jg.L, mv(R, JUG_LIP)), [ri, , , base] = JUG
    const nW = tr(R)[2], mid = base + jg.left / (PI * ri * ri)                                     // the water's top in the jug, level in the world (cup.py, jug_water)
    st.jug = { fr: frame(R, T), a: jg.a, liq: [...nW, dot(nW, [0, 0, mid])], lip: jg.L, tip: JUG_LIP }
  }
  const kt = kettleAt(S, P[1], A.kettleWay)
  if (kt) { const R = tipped(kt.tip, A.kettleFace); st.kettle = { fr: frame(R, sub(kt.L, mv(R, NECK_TIP))), a: kt.a, lip: kt.L, tip: NECK_TIP } }
  st.streams = P.map(p => streamAt(p, S, lv)).filter(Boolean)
  const pose = h >= 0 ? spoonAt(h, A.keys) : null
  if (pose) st.spoon = { fr: spoonFrame(pose), a: span(h, 0, 10) }
  st.honey = honeyAt(h, pose, lv, A.jar)
  // the water's top: the craters and rings where the streams strike and the honey goes in, the mug's sloshing, the stir's hollow; each
  // place in the mug's own frame, as its shading reads them
  const src = [], live = [], own = (x, y) => mv(tr(mm(rz(th), st.mug.R)), [x - AT[0], y - AT[1], 0]).slice(0, 2)
  let slosh = 0
  P.forEach((p, i) => {
    const [now, alive] = plunge(p, S), hit = streamHit(p, S, lv), strong = p.v / RING_AT
    if (hit) { src.push([...own(...hit), PLUNGE * p.v, now]); live.push(alive * strong) }
    else { src.push([...own(...p.xy), 0, 0]); live.push(alive * strong) }
    slosh += alive * (i ? .02 : .035)
  })
  src.push([...own(...ENTRY), 0, 0]); live.push(HONEY_IN - 1 < h && h < 96 ? .5 * exp(-max(h - HONEY_IN, 0) / 4) * (h > HONEY_IN) : 0)
  const a = inner(lv + MENISCUS), depth = max(lv - CF, .05), stir = span(h, STIR[0], STIR[0] + 2) * (1 - span(h, STIR[1] - 1, STIR[1] + 3))
  const k0 = 3.832 / a, k1 = 1.841 / a
  // the bubbles a landing stream drives under where it strikes, each rising from below its plunge and gone at the top: the film has a cloud
  // of them (frames 11, 14, 45); three are kept, a millimetre or two across, rising about as fast as such bubbles do (.25 m/s: .3 a moment)
  const bub = [0, 1, 2].map(() => [0, 0, 0, 0]), by = P.find(p => streamHit(p, S, lv))
  if (by) {
    const [x, y] = own(...streamHit(by, S, lv)), [now, alive] = plunge(by, S), d0 = min(.55, .7 * (lv - CF))
    bub.forEach((b, k) => {
      const L = 1.4 + .3 * k, u = S / L + .37 * k, ph = u - floor(u), q = 2.4 * k + 1.7 * floor(u), rho = (.06 + .1 * (q * .61 - floor(q * .61))) * (.5 + ph)
      const r = (.018 + .008 * k) * min(2 * alive * now, 1) * (1 - span(ph, .85, 1))
      b.splice(0, 4, x + rho * cos(q), y + rho * sin(q), lv - d0 * (1 - ph) - 1.5 * r, r)
    })
  }
  st.waves = { src, live, wav: [6.5, 10, 15].map(k => wave(k, depth) * S), sl: [slosh, cos(wave(k0, depth) * S), cos(wave(k1, depth) * S + 1), stir], kk: [k0, k1, a], bub }
  // the honey in the water: as much as a heaping teaspoon in what the cup holds colours it (Beer and Lambert), at first a layer on the
  // bottom, stirred up through all of it (cup.py, pose: the tint)
  const gone = melt(h), low = .35 + 40 * blend(h) ** 3, deep = max(lv - CF, 1e-3)
  st.fill = h > 0 ? SPOONFUL * sunk(h) * gone / max(water(S, P), 1e-6) * deep / (low * (1 - exp(-deep / low))) : 0
  st.low = low
  if (th) {
    const { p, f } = turntable(th), shift = sub(p([AT[0], AT[1], 0]), [AT[0], AT[1], 0])
    const move = v => { const R = mm(rz(-SWING * max(th, 0)), v.fr.R); return frame(R, sub(add(v.lip, shift), mv(R, v.tip))) }   // its lip where the mug has gone, swung about it
    st.mug = f(st.mug); st.jar.fr = f(st.jar.fr); st.lid.fr = f(st.lid.fr)
    if (st.spoon) st.spoon.fr = f(st.spoon.fr)
    st.honey = { balls: st.honey.balls.map(([fr, k]) => [f(fr), k]), threads: st.honey.threads.map(([c, k]) => [c.map(p), k]) }
    if (st.jug) st.jug.fr = move(st.jug)
    if (st.kettle) st.kettle.fr = move(st.kettle)
    st.streams = st.streams.map(([c, ...k]) => [c.map(q => add(q, shift)), ...k])
  }
  return st
}
// how much steam stands over the mug at story moment S: none before the boiling water, rising as the kettle pours to all of it at rest 2,
// less through the honey beat (.45 at rest 3), a trace at the end (.2)
const steamAt = S => span(S, R1 + OUT + 23, R1 + OUT + 73) * mix(1, .45, span(S, R2, R3)) * mix(1, .45, span(S, R3, R4))
// the rests' own pictures, and a quiet way between two: what moves is let go of, what stays is eased
const settle = (a, b, k) => {
  const st = { ...b, lv: mix(a.lv, b.lv, k), fill: mix(a.fill, b.fill, k), low: mix(a.low, b.low, k) }
  const r = inner(st.lv + MENISCUS)
  st.waves = { ...a.waves, bub: a.waves.bub.map(b => [b[0], b[1], b[2], b[3] * (1 - k)]), live: a.waves.live.map(v => v * (1 - k)), src: a.waves.src.map(s => [s[0], s[1], s[2], s[3] * (1 - k)]), sl: [a.waves.sl[0] * (1 - k), a.waves.sl[1], a.waves.sl[2], a.waves.sl[3] * (1 - k)], kk: [3.832 / r, 1.841 / r, r] }
  const fade = (x, w) => x && { ...x, a: x.a * w }
  st.jug = fade(a.jug, 1 - k); st.kettle = fade(a.kettle, 1 - k)
  st.streams = a.streams; st.streamA = (a.streamA ?? 1) * (1 - k)                // a settle begun from another carries its fades on
  st.honey = a.honey; st.honeyA = (a.honeyA ?? 1) * (1 - k)
  const was = a.spoons || (a.spoon ? [a.spoon] : []), same = was.length === 1 && b.spoon && was[0].fr.T.every((v, i) => abs(v - b.spoon.fr.T[i]) < 1e-6)
  st.spoons = same ? [b.spoon] : [...was.map(x => fade(x, 1 - k)), fade(b.spoon, k)].filter(Boolean)
  return st
}

// ─── the eye ───
let PIVOT = [1.9, -.5, 1.55]; const DIST = 14, TIP = 5 * RAD   // what it looks at (the set's middle: each arrangement's own, see arrange), how far off (farther than cup.py's 9.5: a longer lens, so
                                                           // that the set's near side swells less as it turns), how high (cup.py's TIP)
const PITCH = [-3 * RAD, 25 * RAD]                           // how far a hand may tip the eye, down or up from TIP; round, the set turns all the way
const LEAN = [6 * RAD, 3 * RAD]                              // how far a fine pointer leans it
const NEAR = 1, FARZ = 40
const eyeAt = (yaw, pitch) => { const p = TIP + pitch; return add(PIVOT, mul([sin(yaw) * cos(p), -cos(yaw) * cos(p), sin(p)], DIST)) }
const view = (yaw, pitch) => {
  const e = eyeAt(yaw, pitch), fw = norm(sub(PIVOT, e)), rt = norm(cross(fw, [0, 0, 1])), up = cross(rt, fw)
  return { e, fw, rt, up }
}

// what each phase must keep whole, as points: the set at rest (the mug's handle wherever a hand may turn it, and from rest 3 on the
// spoon in it, the same; and how far the shadows reach), the jar and its lid coming in, and each beat's own things moment by moment while
// they are seen. The page fits a frame to each phase (see frameRoom), and a hand may turn the eye as far as keeps the phase it is in whole
const ARR = [false, true].map(arrange)
const reach = A => A.reach                               // made by prepare(), for each arrangement
function* reaching(A) {
  const some = (pts, part, every, fr) => { const [a, b] = shapes.parts[part], idx = shapes.g.idx; for (let i = a; i < b; i += every * 3) { const v = idx[i]; pts.push(at(fr, shapes.g.pos.slice(v * 3, v * 3 + 3))) } }
  const around = (pts, c, r) => { for (let i = 0; i < 24; i++) pts.push([c[0] + r * cos(PI * i / 12), c[1] + r * sin(PI * i / 12), 0]) }
  const flat = pts => Float64Array.from(pts.flat())                               // x, y, z one after another
  const set = [], spoon = [], rest = scene(R4, A)
  some(set, 'mug', 97, rest.mug); some(set, 'handle', 11, rest.mug); some(spoon, 'spoon', 53, rest.spoon.fr)
  for (let h = STIR[0]; h <= STIR[1]; h += 3) { yield; some(spoon, 'spoon', 53, spoonFrame(spoonAt(h, A.keys))) }   // the stir, seen as close as the rests: where the frame has height to spare it costs nothing
  some(set, 'jarNeck', 151, rest.jar.fr); some(set, 'label', 37, rest.jar.fr); some(set, 'lid', 211, rest.lid.fr)
  around(set, AT, outer(1.85) + .25); around(set, A.jar, 1.25); around(set, A.lid, CAPR + .15)   // past that what is left of a shadow is too faint to see cut
  const intro = []
  for (let E = -PRE; E <= 0; E += 2) { yield; const st = scene(0, A, E); st.jar.a > .02 && (some(intro, 'jarNeck', 151, st.jar.fr), some(intro, 'label', 37, st.jar.fr)); st.lid.a > .02 && some(intro, 'lid', 211, st.lid.fr) }
  const beats = []
  for (const b of [0, 1, 2, 3]) {
    const out = []
    for (let S = REST[b] + 1; S < REST[b + 1]; S += 3) {
      yield; const st = scene(S, A), pts = [], jug = [], ket = []
      if (st.jug?.a > .02) { some(jug, 'jug', 47, st.jug.fr); some(jug, 'jugGrip', 11, st.jug.fr) }
      if (st.kettle?.a > .02) { some(ket, 'kettle', 41, st.kettle.fr); some(ket, 'kettleLid', 41, st.kettle.fr); some(ket, 'neck', 61, st.kettle.fr); some(ket, 'kettleGrip', 11, st.kettle.fr) }
      if (st.spoon?.a > .02) some(pts, 'spoon', 53, st.spoon.fr)
      const hands = [[st.jug?.lip, jug], [st.kettle?.lip, ket]].filter(([, h]) => h.length).map(([l, h]) => [l, flat(h)])   // the hands' things, each with its lip
      if (pts.length || hands.length) out.push([S, [flat(pts), hands]])
    }
    beats.push(out)
  }
  return { rest: flat([...set, ...spoon]), intro: flat(intro), beats }
}

// What the module would otherwise do at once (its meshes, the spoon's rest, what each arrangement's frame must hold), done by prepare() a
// slice at a time: each generator is run for a few milliseconds a frame, so that the page that asks for the scene never stands still
const breath = () => new Promise(ok => requestAnimationFrame(() => ok()))
const slices = async (gen, budget = 6) => { let t = performance.now(), r; while (!(r = gen.next()).done) if (performance.now() - t > budget) { await breath(); t = performance.now() } return r.value }
let prepared = null
const prepare = () => prepared ||= (async () => {
  shapes = await slices(build()); REST_POSE = await slices(restPose())
  for (const A of ARR) A.reach = await slices(reaching(A))
})()

// ─── the drawing ───
export default async function brew(cv, { step = () => {} } = {}) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false })
  if (!gl) throw Error('No WebGL2 here.')
  // Drawn without graphics hardware (a browser's software renderer) one picture of this scene takes seconds, and the page stands still
  // for each: there the scene is not made, and the caller keeps what it shows without it
  const maker = gl.getExtension('WEBGL_debug_renderer_info'), drawnBy = gl.getParameter(maker ? maker.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  if (/swiftshader|llvmpipe|software|basic render/i.test(drawnBy)) throw Error(`No graphics hardware here (${drawnBy}): the cup is not drawn in software.`)
  // what can run while the page goes on: the module's slices, the label fetched, decoded and scaled off the main thread (2048 across its whole
  // way round is as much as a jar this size on a page needs: the photographed art is 5530)
  const scaled = picture(new URL('./jars/label/sunshine.webp', import.meta.url)).then(im => {
    const w = min(im.width, 2048), h = round(im.height * w / im.width)
    return createImageBitmap(im, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }).catch(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); return c })
  })
  await prepare()
  const art = await scaled
  const LIT = studio()
  let progs, vao, dynVao, tex, layerT, layerD, layerF, layerSize = [0, 0], floorT, floorF, floorI = 0, floorKey = '', floorN = 0, gatherT, gatherF, shownT, shownF, points
  let FLOOR_BOX = [PIVOT[0] - 4.8, PIVOT[1] - 4.8, 9.6]; const FLOOR = 256, STILLN = 24   // the light pass's texels, the square of ground they cover; pictures it averages, the story standing
  const PHOTONS = 24576, SPOT = 7                                                         // photons a picture; the texels a photon is splatted over, across

  // a program begun: compiled and linked as the browser can, apart from the page, and asked nothing until it is done (KHR_parallel_shader_compile;
  // without it the asking waits for each, a frame apart)
  let parallel = null                                                              // asked for again with each context (see make)
  const begin = (vs, fs) => {
    const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x); return x })
    gl.bindAttribLocation(p, 0, 'at'); gl.linkProgram(p)
    return { p, sh }
  }
  const program = ({ p, sh }) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(sh.map(x => gl.getShaderInfoLog(x)).join('\n') + gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(p, i), loc = gl.getUniformLocation(p, name)
      u[name.replace('[0]', '')] = { loc, type }
    }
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
      else if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, v)
      else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, v)
      else gl.uniform1i(loc, v)
    }
  }
  // GL objects, from nothing: at the start, and again after a lost context is restored
  const make = async () => {
    parallel = gl.getExtension('KHR_parallel_shader_compile')
    const begun = [...Object.entries({ vessel: VESSEL, rod: ROD, steel: METAL, tin: TIN, paper: PAPER_, honey: HONEY_, dark: DARK, light: LIGHT, smooth: SMOOTH, steam: STEAM, blank: COMMON + 'void main() { o = vec4(0.); }' }).map(([k, fs]) => [k, begin(VERT, fs)]), ['photon', begin(PHOTON_V, PHOTON_F)]]
    if (parallel) while (!begun.every(([, q]) => gl.isContextLost() || gl.getProgramParameter(q.p, parallel.COMPLETION_STATUS_KHR))) await breath()
    progs = {}
    for (const [k, q] of begun) { progs[k] = program(q); if (!parallel) await breath() }
    points = gl.createVertexArray()
    const buffers = (g, use) => {
      const v = gl.createVertexArray(); gl.bindVertexArray(v)
      const bufs = [[g.pos, 3], [g.nor, 3], [g.aux, 4]].map(([data, size], loc) => {
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), use)
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b
      })
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.idx), use)
      return { v, bufs, ib }
    }
    await breath(); vao = buffers(shapes.g, gl.STATIC_DRAW)
    dynVao = buffers(geo(), gl.DYNAMIC_DRAW); await breath()
    gl.bindVertexArray(null)
    const texture = (unit, filter) => {
      const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return x
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    tex = { form: texture(0, gl.NEAREST) }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ROWS, FORM.length, 0, gl.RGBA, gl.FLOAT, forms())
    // the label, scaled already (see scaled)
    tex.art = texture(1, gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, art)
    gl.generateMipmap(gl.TEXTURE_2D)
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    layerT = layerD = null; layerF = gl.createFramebuffer(); layerSize = [0, 0]
    // the light pass's two textures (one read, one written, in turn), open floor to begin with; half floats where they can be drawn to
    const half = !!gl.getExtension('EXT_color_buffer_float')
    floorT = [0, 1].map(() => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, half ? gl.RGBA16F : gl.RGBA8, FLOOR, FLOOR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t })
    floorF = floorT.map(t => { const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); return fb })
    // the caustics' texture: light the glass gathers, added to the ground's, nothing to begin with
    gatherT = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, gatherT); gl.texStorage2D(gl.TEXTURE_2D, 1, half ? gl.RGBA16F : gl.RGBA8, FLOOR, FLOOR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gatherF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, gatherF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gatherT, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    // and what the ground and the glass read: the two, smoothed; open floor to begin with
    shownT = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, shownT); gl.texStorage2D(gl.TEXTURE_2D, 1, half ? gl.RGBA16F : gl.RGBA8, FLOOR, FLOOR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    shownF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shownF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shownT, 0); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); floorI = 0; floorKey = ''; floorN = 0
  }
  // the layer of what stands in the mug: as large as the mug's hollow on the page, grown and never shrunk
  const room_ = (w, h) => {
    if (w <= layerSize[0] && h <= layerSize[1]) return
    layerSize = [max(w, layerSize[0]), max(h, layerSize[1])].map(v => ceil(v / 64) * 64)
    layerT && gl.deleteTexture(layerT); layerD && gl.deleteRenderbuffer(layerD)
    gl.activeTexture(gl.TEXTURE2)
    layerT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, layerT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.SRGB8_ALPHA8, ...layerSize)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    layerD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, layerD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, ...layerSize)
    gl.bindFramebuffer(gl.FRAMEBUFFER, layerF)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, layerT, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, layerD)
  }
  await make()

  // ─── the page's frames: for each phase, where the eye's axis lands on the page (a) and how many pixels a unit of its sight is (F); and
  // how far a hand may turn the eye in each. At a rest the set fills the room. A beat that brings something in eases the frame back, as far
  // as keeps that whole, before it is seen, and in again after it has gone; so the set at rest is as large as the room allows ───
  let W = 1, H = 1, A = ARR[0], fits = null, fitting = 0, only = null   // only: while warming, the one program let draw
  const fine = matchMedia('(pointer: fine)')
  // each point as an eye sees it: across and down, over its depth
  const sight = (v, pts, each) => {
    const [ex, ey, ez] = v.e, [fx, fy, fz] = v.fw, [rx, ry_, rz_] = v.rt, [ux, uy, uz] = v.up
    for (let i = 0; i < pts.length; i += 3) {
      const dx = pts[i] - ex, dy = pts[i + 1] - ey, dz = pts[i + 2] - ez, z = dx * fx + dy * fy + dz * fz
      if (each((dx * rx + dy * ry_ + dz * rz_) / z, -(dx * ux + dy * uy + dz * uz) / z) === false) return false
    }
    return true
  }
  // One frame for the whole story, as large as holds the set at rest however a hand turns it (all the way round, the eye tipped as far as
  // PITCH, and a fine pointer's lean past that), its middle across at the room's, its foot on the room's floor. What a beat brings in
  // stands in that frame and may run off its top (the page lets the canvas run to the window's top), never off its sides or its foot
  const frameRoom = room => {
    const r = room || { x: 0, y: 0, w: W, h: H }, m = max(8, .025 * min(r.w, r.h))
    A = ARR[+(r.h > r.w * 1.1)]; PIVOT = A.pivot; FLOOR_BOX = [PIVOT[0] - 4.8, PIVOT[1] - 4.8, 9.6]; floorKey = ''
    const R = reach(A), tips = [PITCH[0] - LEAN[1], (PITCH[0] + PITCH[1]) / 2, PITCH[1] + LEAN[1]], turns = lin(0, 2 * PI, 37).slice(0, 36)
    const c = [PIVOT[0], PIVOT[1]], at_ = th => { const C = cos(th), S_ = sin(th); return pts => { const o = new Float64Array(pts.length); for (let i = 0; i < pts.length; i += 3) { const x = pts[i] - c[0], y = pts[i + 1] - c[1]; o[i] = c[0] + C * x - S_ * y; o[i + 1] = c[1] + S_ * x + C * y; o[i + 2] = pts[i + 2] } return o } }
    // the hands' things as the turned scene has them: each lip gone where the mug has gone, the thing swung about it (see SWING)
    const by = th => { const C = cos(th), S_ = sin(th), dx = AT[0] - c[0], dy = AT[1] - c[1], sx = C * dx - S_ * dy - dx, sy = S_ * dx + C * dy - dy, k = cos(-SWING * max(th, 0)), q = sin(-SWING * max(th, 0))
      return ([lip, pts]) => { const o = new Float64Array(pts.length); for (let i = 0; i < pts.length; i += 3) { const x = pts[i] - lip[0], y = pts[i + 1] - lip[1]; o[i] = lip[0] + sx + k * x - q * y; o[i + 1] = lip[1] + sy + q * x + k * y; o[i + 2] = pts[i + 2] } return o } }
    const b = [1e9, -1e9, 1e9, -1e9]
    for (const th of turns) { const pts = at_(th)(R.rest); for (const t of tips) sight(view(0, t), pts, (x, y) => { b[0] = min(b[0], x); b[1] = max(b[1], x); b[2] = min(b[2], y); b[3] = max(b[3], y) }) }
    const [lx, hx, ly, hy] = [r.x + m, r.x + r.w - m, r.y + m, r.y + r.h - m]
    const F = min((hx - lx) / (b[1] - b[0]), (hy - ly) / (b[3] - b[2])), rest = { F, a: [(lx + hx) / 2 - F * (b[0] + b[1]) / 2, hy - F * b[3]] }
    const within = pts => tips.every(t => sight(view(0, t), pts, (x, y) => { x = rest.a[0] + F * x; y = rest.a[1] + F * y; return x >= lx - .5 && x <= hx + .5 && y <= hy + .5 }))
    // each beat: as far round each way as the set may be turned while its things stay in across and at the foot (all the way, as it is made);
    // worked out a few turns a frame after the frame is fitted, the set held unturned in a beat until then
    fits = { rest, ranges: R.beats.map(() => [0, 0]) }
    const job = ++fitting
    ;(async () => {
      for (const [b, ms] of R.beats.entries()) {
        let range = [-PI, PI]
        if (ms.length) {
          const set = Float64Array.from(ms.flatMap(([, p]) => [...p[0]])), hands = ms.flatMap(([, p]) => p[1])
          const ok = th => within(at_(th)(set)) && hands.every(h => within(by(th)(h)))
          let hi = 0, lo = 0, n = 0
          while (hi < PI && ok(hi + 5 * RAD)) { hi += 5 * RAD; if (++n % 3 === 0) { await breath(); if (job !== fitting) return } }
          while (lo > -PI && ok(lo - 5 * RAD)) { lo -= 5 * RAD; if (++n % 3 === 0) { await breath(); if (job !== fitting) return } }
          range = hi >= PI && lo <= -PI ? [-PI, PI] : [lo, hi]
        }
        if (job !== fitting) return
        fits.ranges[b] = range; aim(); kick()
      }
    })()
  }
  const frameAt = () => fits.rest
  const rangeAt = S => { const b = REST.findLastIndex(r => S > r + 1e-6); return b >= 0 && b < 4 && S < REST[b + 1] - 1e-6 ? fits.ranges[b] : [-PI, PI] }
  // the eye's arithmetic for a page W by H in frame f: a point's clip coordinates (the eye's axis lands at f.a, f.F pixels to a unit at a unit's depth)
  const camera = (v, f) => {
    const { F, a } = f, A = (FARZ + NEAR) / (FARZ - NEAR), B = -2 * FARZ * NEAR / (FARZ - NEAR)
    const r0 = add(mul(v.rt, 2 * F / W), mul(v.fw, 2 * a[0] / W - 1)), r1 = add(mul(v.up, 2 * F / H), mul(v.fw, 1 - 2 * a[1] / H)), r2 = mul(v.fw, A), r3 = v.fw
    const rows = [[...r0, -dot(r0, v.e)], [...r1, -dot(r1, v.e)], [...r2, -dot(r2, v.e) + B], [...r3, -dot(r3, v.e)]]
    return rows
  }
  const glm = rows => new Float32Array([0, 1, 2, 3].flatMap(c => rows.map(r => r[c])))
  const project = (rows, P) => { const c = rows.map(r => r[0] * P[0] + r[1] * P[1] + r[2] * P[2] + r[3]); return [c[0] / c[3], c[1] / c[3]] }
  const m4 = ({ R, T }, s = [1, 1, 1]) => new Float32Array([R[0][0] * s[0], R[1][0] * s[0], R[2][0] * s[0], 0, R[0][1] * s[1], R[1][1] * s[1], R[2][1] * s[1], 0, R[0][2] * s[2], R[1][2] * s[2], R[2][2] * s[2], 0, T[0], T[1], T[2], 1])
  const m3 = (R, s = [1, 1, 1]) => new Float32Array([R[0][0] / s[0], R[1][0] / s[0], R[2][0] / s[0], R[0][1] / s[1], R[1][1] / s[1], R[2][1] / s[1], R[0][2] / s[2], R[1][2] / s[2], R[2][2] / s[2]])
  const inv3 = R => new Float32Array([R[0][0], R[0][1], R[0][2], R[1][0], R[1][1], R[1][2], R[2][0], R[2][1], R[2][2]])   // the transpose, as a GL matrix: inverse of a turn

  // ─── the light pass (LIGHT, PHOTON, SMOOTH): while the story or the turn moves, each picture's light is the same fixed set of samples on the
  // scene as it stands, and nothing else: the same scene, the same light, no grain that crawls. Standing, each picture adds a further set
  // to the average, toward the one answer the first set was already near, and after STILLN of them it rests: a still page costs nothing ───
  const ID4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  const lightPass = (st, common) => {
    if (only && !only.has(progs.light)) return
    const key = [st.S, st.lv, st.fill, ...st.jar.fr.T, ...st.lid.fr.T, ...st.mug.T, st.mug.R[0][0], ...(st.jug?.fr.T || []), ...(st.kettle?.fr.T || []), ...(st.spoon?.fr.T || [])].map(v => v.toFixed(4)).join()
    const moved = key !== floorKey
    if (moved) { floorKey = key; floorN = 1 } else if (floorN >= STILLN) return
    else floorN++
    const keep = 1 / floorN, set_ = floorN - 1                                      // set 0 alone while it moves; standing, each picture one set more, averaged
    const own = (fr, on = 1) => fr ? { I: inv3(fr.R), O: fr.T, on } : { I: inv3(I3), O: [0, 0, -99], on: 0 }
    const mug = own(st.mug), jar = own(st.jar.fr), lid = own(st.lid.fr), spoon = own(st.spoon?.a > .5 && st.spoon.fr), jug = own(st.jug?.a > .3 && st.jug.fr), ket = own(st.kettle?.a > .3 && st.kettle.fr)
    gl.bindFramebuffer(gl.FRAMEBUFFER, floorF[1 - floorI]); gl.viewport(0, 0, FLOOR, FLOOR)
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE)
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, floorT[floorI]); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, floorT[floorI])
    gl.bindVertexArray(vao.v); gl.useProgram(progs.light.p)
    set(progs.light, { ...common, vp: ID4, model: ID4, prior: 4, keep, seed: set_ * 1.618,
      mugI: mug.I, mugO: mug.O, jarI: jar.I, jarO: jar.O, lidI: lid.I, lidO: lid.O, spoonI: spoon.I, spoonO: spoon.O, spoonOn: spoon.on, jugI: jug.I, jugO: jug.O, jugOn: jug.on, ketI: ket.I, ketO: ket.O, ketOn: ket.on,
      mugLiq: [0, 0, 1, max(st.lv, CF + 1e-3)], mugTake: tea(st.fill), jugLiq: st.jug?.liq || [0, 0, 1, -1] })
    const [a, b] = shapes.parts.quad; gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4)
    floorI = 1 - floorI
    // the caustics: what was there kept as the light pass keeps it, the new photons added at the share it takes
    gl.bindFramebuffer(gl.FRAMEBUFFER, gatherF); gl.enable(gl.BLEND)
    gl.blendFunc(gl.ZERO, gl.CONSTANT_ALPHA); gl.blendColor(0, 0, 0, 1 - keep)
    gl.useProgram(progs.blank.p); set(progs.blank, { vp: ID4, model: ID4 }); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4)
    gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(points); gl.useProgram(progs.photon.p)
    set(progs.photon, { ...common, form: 0, seed: set_ * .7731 + .5, spot: SPOT, share: 1, count: PHOTONS, spread: keep / ((FLOOR_BOX[2] / FLOOR) ** 2 * .358 * SPOT * SPOT), cap: keep * 2.5,
      mugI: mug.I, mugO: mug.O, jarI: jar.I, jarO: jar.O, mugLiq: [0, 0, 1, max(st.lv, CF + 1e-3)], mugTake: tea(st.fill), honeyTake: add(TAKE, [BACK, BACK, BACK]) })
    gl.drawArrays(gl.POINTS, 0, PHOTONS)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.BLEND); gl.bindVertexArray(vao.v)
    // the two added and smoothed, into what the ground and the glass read
    gl.bindFramebuffer(gl.FRAMEBUFFER, shownF); gl.useProgram(progs.smooth.p)
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, floorT[floorI]); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, gatherT)
    set(progs.smooth, { vp: ID4, model: ID4, lightT: 4, gatherT: 5 }); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4)
    gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }
  const resting = () => floorN < STILLN

  // ─── a picture ───
  // the page's ground: the paper (tokens.css --color-paper) until the page says otherwise (see ground); the room's light its mean, at .9
  const lit_ = c => c.map(v => untone(unshow(v)))                                 // what light makes a shown colour, before the tone curve
  let backdrop = { pageTop: PAPER.map(show), pageFoot: PAPER.map(show), lightTop: PAPER.map(untone), lightFoot: PAPER.map(untone), room: PAPER.map(v => .9 * GAIN * v) }
  const hollowPts = [0, 1, 2, 3].flatMap(i => Array.from({ length: 16 }, (_, j) => { const a = 2 * PI * j / 16, z = CF + (CH - CF) * i / 3, r = inner(z) + .02; return [r * cos(a), r * sin(a), z] }))   // about the mug's foot
  const drawn = { tris: 0, calls: 0 }
  const draw = (st, fr) => {
    if (gl.isContextLost()) return
    const v = view(0, eyeNow[1]), rows = lastRows = camera(v, fr), vp = glm(rows), dw = gl.drawingBufferWidth, dh = gl.drawingBufferHeight
    drawn.tris = drawn.calls = 0
    const MT = st.mug.T, casts = [[MT[0], MT[1], FOOT - .02, 0], [...st.jar.fr.T.slice(0, 2), .78, 0], [...st.lid.fr.T.slice(0, 2), CAPR - .01, 0]]   // where each meets the ground: the mug's foot, the jar's, the lid's skirt
    // how dark each shadow is, of the round jar's fitted one: the glass mug's a little over half, by eye against the film's (a glass lets
    // most light through); the jar's and the lid's whole once they are down
    const kinds = [[.55, 1, 0, 0], [st.jar.a * ease(st.jar.land * 1.4 - .4), 0, 0, 0], [st.lid.a * ease(st.lid.land * 1.4 - .4), 0, 0, 0]]
    const common = { eye: v.e, vp, seenY: rows[1], seenW: rows[3], ...LIT, ...backdrop, casts: casts.flat(), kinds: kinds.flat(), form: 0, art: 1, seen: 2,
      mug: [MT[0], MT[1], st.lv, 0], floorT: 3, floorBox: [...FLOOR_BOX, 0], loops: 1, steep: 0, glow: 1, clear: 0, clip: 0, layer: 0, alpha: 1, cards: 1, paper: 1, rod: 0, nmat: m3(I3), model: m4(frame(I3, [0, 0, 0])) }
    const draws = (prog, part, vals) => {
      if (only && !only.has(prog)) return
      const [a, b] = shapes.parts[part]
      gl.useProgram(prog.p); set(prog, { ...common, ...vals }); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4)
      drawn.tris += (b - a) / 3; drawn.calls++
    }
    const placedU = (fr, s) => ({ model: m4(fr, s), nmat: m3(fr.R, s) })
    // what is drawn each moment in the buffers that change: the streams and the honey's threads
    const tubes = geo(), streamParts = [], threadParts = []
    for (const s of st.streams) streamParts.push(tube(tubes, ...s))
    for (const [c, r] of st.honey.threads) threadParts.push(tube(tubes, c, r, 10))
    if (tubes.idx.length) {
      gl.bindVertexArray(dynVao.v)
      ;[tubes.pos, tubes.nor, tubes.aux].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, dynVao.bufs[i]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW) })
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dynVao.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(tubes.idx), gl.DYNAMIC_DRAW)
    }
    const dynDraw = (prog, [a, b], vals) => { if (only && !only.has(prog)) return; gl.bindVertexArray(dynVao.v); gl.useProgram(prog.p); set(prog, { ...common, ...vals }); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4); drawn.tris += (b - a) / 3; drawn.calls++; gl.bindVertexArray(vao.v) }
    const spoons = st.spoons || (st.spoon ? [st.spoon] : [])
    const honeyU = { alpha: st.honeyA ?? 1 }
    // the things that may stand in the mug: the spoon, the honey, the streams
    const things = (clip, lay) => {
      gl.bindVertexArray(vao.v); gl.disable(gl.CULL_FACE)
      for (const s of spoons) draws(progs.steel, 'spoon', { ...placedU(s.fr), f0: [.78, .77, .75], base: [0, 0, 0], rough: .12, clip, layer: lay, alpha: s.a })
      for (const [fr, s] of st.honey.balls) draws(progs.honey, 'ball', { ...placedU(fr, s), ...honeyU, hr: (s[0] + s[1] + s[2]) / 3, clip, layer: lay })
      threadParts.forEach(r => dynDraw(progs.honey, r, { ...honeyU, rod: 1, clip, layer: lay }))
      if (lay) streams(clip, lay)
      gl.enable(gl.CULL_FACE)
    }
    // the streams, over what is behind them (see ROD): on the page after all else, but in the layer with what stands in the mug
    const streams = (clip, lay) => streamParts.forEach(r => dynDraw(progs.rod, r, { ior: WATER, tk: WATER_TAKE, clear: 1, rod: 1, clip: clip | (lay ? 1 : 0), layer: lay, alpha: st.streamA ?? 1 }))
    gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true); gl.depthMask(true)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.form)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.art)
    lightPass(st, common)
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, shownT)
    // what stands in the mug, into its layer
    const any = spoons.length || st.honey.balls.length || threadParts.length || streamParts.length
    let box = [0, 0, 1, 1], boxk = [1, 1], sees = 0
    if (any) {
      const ps = hollowPts.map(P => project(rows, add(P, MT))), bx0 = min(...ps.map(p => p[0])), bx1 = max(...ps.map(p => p[0])), by0 = min(...ps.map(p => p[1])), by1 = max(...ps.map(p => p[1]))
      const px = [floor((bx0 + 1) / 2 * dw) - 2, ceil((bx1 + 1) / 2 * dw) + 2, floor((by0 + 1) / 2 * dh) - 2, ceil((by1 + 1) / 2 * dh) + 2].map((v, i) => clamp(v, 0, i < 2 ? dw : dh))
      const bw = px[1] - px[0], bh = px[3] - px[2]
      if (bw > 0 && bh > 0) {
        room_(bw, bh)
        box = [px[0] / dw * 2 - 1, px[2] / dh * 2 - 1, px[1] / dw * 2 - 1, px[3] / dh * 2 - 1]; boxk = [bw / layerSize[0], bh / layerSize[1]]
        // the eye's arithmetic, with the box stretched to the layer's whole
        const sx = 2 / (box[2] - box[0]), sy = 2 / (box[3] - box[1]), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2
        const lr = [rows[0].map((v, i) => sx * (v - cx * rows[3][i])), rows[1].map((v, i) => sy * (v - cy * rows[3][i])), rows[2], rows[3]]
        gl.bindFramebuffer(gl.FRAMEBUFFER, layerF); gl.viewport(0, 0, bw, bh)
        gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK)
        const was = common.vp; common.vp = glm(lr)
        things(2, 1)
        common.vp = was; sees = 1
      }
    }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, sees ? layerT : null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, dw, dh)
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.bindVertexArray(vao.v)
    // the shadows on the ground
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE)
    draws(progs.dark, 'quad', { model: m4(frame(I3, [FLOOR_BOX[0] + FLOOR_BOX[2] / 2, FLOOR_BOX[1] + FLOOR_BOX[2] / 2, 0]), [FLOOR_BOX[2] / 2, FLOOR_BOX[2] / 2, 1]) })
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE)
    // the lid and the jar
    const jarU = fr => ({ ...placedU(fr), inv: inv3(fr.R), org: fr.T })
    // the lid lying behind the jar mirrors the bright sweep where the film's, before it, mirrored the jar and the room: without the black
    // cards (the right one would lie along its skirt as a hard black band) and with the paper half as bright, it comes out the gold of the
    // film's lid (frame 120: its top 185, 169, 129), by eye
    if (st.lid.a > 0) { gl.disable(gl.CULL_FACE); draws(progs.tin, 'lid', { ...placedU(st.lid.fr), alpha: st.lid.a, cards: 0, paper: .45 }); gl.enable(gl.CULL_FACE) }
    if (st.jar.a > 0) {
      draws(progs.paper, 'label', { ...placedU(st.jar.fr), alpha: st.jar.a })
      const vessel = { ...jarU(st.jar.fr), row: 2, top: MOUTH, flo: FLOORJ, ior: HONEY, low: 1e4, dim: 1, liq: [0, 0, 1, FULLJ], take: TAKE, sct: [BACK, BACK, BACK], backc: [.02, .035, .08], band: LABEL.slice().reverse(), sees: 0, waves: 0, alpha: st.jar.a }
      draws(progs.vessel, 'jarFoot', vessel); draws(progs.vessel, 'jarNeck', vessel)
    }
    // the spoon and the honey, less what is under the water
    things(1, 0)
    // the mug, its water, and what stands in it, seen through them
    // seen through the tea, the page's ground is taken toward its grey as the honey dissolves, so that the tea keeps its gold on a blue ground
    // (a gold liquid before blue comes out olive; on paper, grey already, it changes nothing)
    draws(progs.vessel, 'mug', { ...jarU(st.mug), steep: .7 * min(40 * st.fill, 1), row: 0, top: CH, flo: CF, ior: WATER, low: st.low, dim: TEA_DIM, glow: GLOW, liq: [0, 0, 1, max(st.lv, CF + 1e-3)], take: tea(st.fill), sct: [1, 1, 1].map(() => TURBID * min(40 * st.fill, 1)),
      backc: [0, 0, 0], band: [0, 0], sees, box, boxk, waves: 1, src: st.waves.src.flat(), bub: st.waves.bub.flat(), live: st.waves.live, wav: st.waves.wav, sl: st.waves.sl, kk: st.waves.kk, men: MEN })
    draws(progs.rod, 'handle', { ...placedU(st.mug), ior: GLASS, tk: GLASS_TAKE, clear: 0, rod: 1 })
    // the jug and the kettle, which come and go
    if (st.kettle?.a > 0) {
      gl.disable(gl.CULL_FACE)
      const k = { ...placedU(st.kettle.fr), alpha: st.kettle.a }, brushed = { f0: [.74, .73, .71], base: [0, 0, 0], rough: .24 }, black = { f0: [.04, .04, .04], base: [.015, .015, .015], rough: .35 }
      draws(progs.steel, 'kettle', { ...k, ...brushed }); draws(progs.steel, 'kettleLid', { ...k, ...brushed }); draws(progs.steel, 'neck', { ...k, ...brushed })
      draws(progs.steel, 'knob', { ...k, ...black }); draws(progs.steel, 'kettleGrip', { ...k, ...black })
      gl.enable(gl.CULL_FACE)
    }
    if (st.jug?.a > 0) {
      const [ri, h, , base] = JUG
      draws(progs.vessel, 'jug', { ...jarU(st.jug.fr), row: 1, top: h, flo: base, ior: WATER, low: 1e4, dim: 0, liq: st.jug.liq, take: WATER_TAKE, sct: [0, 0, 0], clear: 1, backc: [0, 0, 0], band: [0, 0], sees: 0, waves: 2, kk: [0, 0, ri], men: MEN, alpha: st.jug.a })
      draws(progs.rod, 'jugGrip', { ...placedU(st.jug.fr), ior: GLASS, tk: GLASS_TAKE, clear: 0, rod: 1, alpha: st.jug.a })
    }
    streams(1, 0)
    // the steam, on a sheet facing the eye over the mug's mouth
    const steam = steamAt(st.S)
    if (steam > .005) {
      gl.depthMask(false); gl.disable(gl.CULL_FACE)
      draws(progs.steam, 'quad', { model: m4(frame(cols(v.rt, [0, 0, 1], cross(v.rt, [0, 0, 1])), [MT[0], MT[1], CH + 1.6]), [1.3, 1.6, 1]), nmat: m3(I3), rise: st.S * .02, amount: steam })
      gl.depthMask(true); gl.enable(gl.CULL_FACE)
    }
    gl.bindVertexArray(null)
  }

  // ─── the story and the clock ───
  // S: the story's moment, where seek puts it (or go plays it to). E: the jar's coming in, played by the clock once, when the scene is first
  // seen. target: the rest go asked for; back: a quiet settle under way, from the picture as it stood to a rest's. orbit: where a hand has
  // turned the eye round the set and tipped it (it stays there), spin how fast it still turns after it was let go
  let S = 0, E = -PRE, target = null, back = null, isLive = false, raf = 0, last = 0, dirty = true
  let eyeNow = [0, 0], eyeTo = [0, 0], lean = [0, 0], held = null, page = null, lastSt = null, lastRows = null, lastFr = null
  let orbit = [0, 0], spin = [0, 0]
  const restOf = s => REST.findLastIndex(r => s >= r - 1e-9)                       // the last rest passed
  const emit = (b, playing) => { try { step(b, playing) } catch (e) { console.error(e) } }
  const shown = () => back ? settle(back.from, scene(REST[back.to], A, E, eyeNow[0]), ease(back.k)) : scene(S, A, E, eyeNow[0])
  const framed = () => frameAt()
  const moving = () => !!back || (target !== null && S < REST[target] - 1e-9)
  const spinning = () => !held && (abs(spin[0]) > .01 || abs(spin[1]) > .01)
  let told = -9
  const go = (rest, now = false) => {
    rest = clamp(round(rest), 0, 4)
    if (now || REST[rest] < S - 1e-9) {                                            // back, or at once: settle there, playing nothing in reverse
      back = { from: shown(), to: rest, k: 0 }; S = REST[rest]; target = rest
    } else if (rest !== target) {
      target = rest
      if (back) {}                                                                // the settle under way ends first, then the beats play
      else if (S >= REST[rest] - 1e-9) emit(rest - 1, false)
      else emit(restOf(S), true)
    }
    told = -9; dirty = true; kick()
  }
  // the story where a scroll has it: v rests passed, by parts (0 before anything, 4 the cup as it is left). Nothing of the story plays by
  // the clock: the picture is the story's at that moment, forward or back, and step() hears of each beat entered and each rest reached
  const seek = v => {
    v = clamp(+v || 0, 0, 4)
    const i = min(floor(v), 3), u = v - i, on = u < 1e-4 ? i - 1 : u > 1 - 1e-4 ? i : i + .5   // a rest reached (the beat before it), or a beat under way (and a half)
    S = REST[i] + (REST[i + 1] - REST[i]) * u; back = null; target = null
    if (S > R1) E = 0                                                              // past the cold water the jar stands: a page opened there finds it so
    if (on !== told) emit(floor(on), on % 1 !== 0)
    told = on; dirty = true; kick()
  }
  const SETTLE = .4, FAST = 1.6                                                    // seconds a quiet settle takes; how much faster several beats asked for at once play
  const advance = dt => {
    if (back) {
      back.k = min(1, back.k + dt / SETTLE)
      if (back.k < 1) return
      back = null
      if (S >= REST[target] - 1e-9) emit(target - 1, false)
      else emit(restOf(S), true)
      return
    }
    // rest by rest, each at its own pace: where a frame falls makes no difference to where the story is
    while (dt > 0 && target !== null && S < REST[target] - 1e-9) {
      const before = restOf(S), next = REST[min(before + 1, 4)], rate = REST[target] > next + 1e-9 ? FAST : 1, need = (next - S) / (M * rate)
      if (dt < need) { S += dt * M * rate; return }
      S = next; dt -= need
      if (S >= REST[target] - 1e-9) emit(target - 1, false)
      else emit(before + 1, true)
    }
  }
  const easing = () => abs(eyeNow[0] - eyeTo[0]) > 1e-4 || abs(eyeNow[1] - eyeTo[1]) > 1e-4
  // the eye goes where the hand (or the page) put it, leaned by a fine pointer, as far round as the phase the story is in allows
  const aim = () => {
    const [lo, hi] = fits ? rangeAt(back ? REST[back.to] : S) : [0, 0], want = page || orbit
    eyeTo = [clamp(wrap(want[0] + lean[0] * LEAN[0]), lo, hi), clamp(want[1] + lean[1] * LEAN[1], PITCH[0], PITCH[1])]
  }
  // A screen that cannot keep twenty pictures a second at the ratio asked for is given a softer picture and not a halting one: each
  // time six pictures running have come late the canvas is made a quarter smaller each way, down to half a device pixel to one, and it
  // is not made larger again
  let ask = 2, soft = 1, late = 0
  const fill = () => { const r = max(clamp(ask, 1, 2) * soft, .5); cv.width = round(W * r); cv.height = round(H * r) }
  const RUN_ON = .45                                                               // seconds over which a turn let go runs down
  const tick = t => {
    raf = 0
    const dt = last ? min((t - last) / 1000, .25) : 0                              // a frame dropped is time gone by, as long as it is under a quarter second
    late = last && t - last > 50 ? late + 1 : 0
    if (late > 5 && clamp(ask, 1, 2) * soft > .5) { soft *= .75; late = 0; fill() }
    last = t
    advance(dt)
    if (E < 0) E = S > R1 ? 0 : min(0, E + dt * M)
    if (!held && (spin[0] || spin[1])) {                                         // a turn let go runs on and stops, and stays where it stops
      orbit = [wrap(orbit[0] + spin[0] * RUN_ON * (1 - exp(-dt / RUN_ON))), clamp(orbit[1] + spin[1] * RUN_ON * (1 - exp(-dt / RUN_ON)), PITCH[0], PITCH[1])]
      spin = spin.map(v => abs(v * exp(-dt / RUN_ON)) <= .01 ? 0 : v * exp(-dt / RUN_ON))
    }
    aim()
    const k = 1 - exp(-dt * (held || spinning() ? 18 : 8))
    eyeNow = eyeNow.map((v, i) => { const d = i ? eyeTo[i] - v : wrap(eyeTo[i] - v); return abs(d) < 1e-4 ? eyeTo[i] : i ? v + d * k : wrap(v + d * k) })   // round, the short way
    draw(lastSt = shown(), lastFr = framed())
    dirty = false
    if (isLive && (moving() || easing() || E < 0 || spinning() || resting())) raf = requestAnimationFrame(tick)
    else last = 0
  }
  const kick = () => { if (isLive && !raf && (dirty || moving() || easing() || E < 0 || spinning() || resting())) raf = requestAnimationFrame(tick) }

  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; last = 0 })
  cv.addEventListener('webglcontextrestored', () => make().then(() => { dirty = true; kick() }))

  const size = (w, h, r = 2, room) => {
    W = w; H = h; ask = r
    fill(); frameRoom(room); dirty = true; kick()
  }
  // ─── the hand ───
  // where the mug stands on the canvas, for a page that asks (drawn)
  const ringsOf = (fr, prof) => prof.flatMap(([r, z]) => Array.from({ length: 16 }, (_, j) => at(fr, ring(r, z, 2 * PI * j / 16))))
  const MUG_RINGS = [[FOOT, 0], [outer(.62), .62], [outer(1.85), 1.85], [outer(CH), CH]]
  const onPage = P => { const [x, y] = project(lastRows, P); return [(x + 1) / 2 * W, (1 - y) / 2 * H] }
  // A drag anywhere on el turns the whole scene: across, the eye goes round the set (a stage's width of drag is half a turn), and with a
  // mouse up and down it tips; let go, it runs on a little and stays where it stops. The cursor says grab, and grabbing while it is held.
  // Touch: across turns, up and down scrolls the page (touch-action pan-y). A fine pointer over el leans the eye toward it
  const hand = el => {
    el.style.touchAction = 'pan-y'; el.style.cursor = 'grab'
    el.addEventListener('pointerdown', e => {
      if (e.button) return
      held = { id: e.pointerId, x: e.clientX, y: e.clientY, mouse: e.pointerType === 'mouse', from: [...orbit], track: [[e.timeStamp, ...orbit]] }
      spin = [0, 0]; page = null; el.style.cursor = 'grabbing'
      el.setPointerCapture?.(e.pointerId)
    })
    el.addEventListener('pointermove', e => {
      const b = el.getBoundingClientRect()
      if (held && e.pointerId === held.id) {
        orbit = [wrap(held.from[0] + (e.clientX - held.x) / b.width * PI), held.mouse ? clamp(held.from[1] + (e.clientY - held.y) / b.height * (PITCH[1] - PITCH[0]) * 2, PITCH[0], PITCH[1]) : held.from[1]]
        held.track.push([e.timeStamp, ...orbit]); held.track = held.track.filter(([t]) => e.timeStamp - t < 90)
      } else if (fine.matches && e.pointerType === 'mouse') lean = [clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1), clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1)]
      aim(); kick()
    })
    const up = e => {
      if (!held || e.pointerId !== held.id) return
      const [t0, y0, p0] = held.track[0], [t1, y1, p1] = held.track.at(-1), dt = max((t1 - t0) / 1000, .016)
      if (e.type === 'pointerup' && held.track.length > 1) spin = [clamp(wrap(y1 - y0) / dt, -4, 4), clamp((p1 - p0) / dt, -2, 2)]
      held = null; el.style.cursor = 'grab'
      aim(); kick()
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !held) { lean = [0, 0]; aim(); kick() } })
  }
  // every program drawn once as the scene draws it, in each target and blend it draws with (a browser may finish a program only at its
  // first use, and that use would hold the page): a program a frame, alone, through three moments that use all of them; then the canvas
  // and the light pass are cleared for the page's first picture
  W = cv.clientWidth || 300; H = cv.clientHeight || 150; fill(); frameRoom()
  const warmth = [R1 + OUT + 45, HB + 75, R4].map(s => scene(s, A, 0))           // the kettle pouring, the honey off the spoon, the cup as left
  for (const prog of Object.values(progs)) { only = new Set([prog]); for (const st of warmth) { if (gl.isContextLost()) break; floorKey = ''; draw(lastSt = st, lastFr = frameAt()) } await breath() }
  only = null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); floorKey = ''; floorN = 0; dirty = true

  return {
    size, go, seek, hand,
    // the page's ground behind the canvas, as it shows (sRGB, 0 to 1): top at the canvas's top, foot at its foot, a straight blend between;
    // one colour for all of it; none, the paper
    ground: (top, foot = top) => {
      if (!top) top = foot = PAPER.map(show)
      backdrop = { pageTop: top, pageFoot: foot, lightTop: lit_(top), lightFoot: lit_(foot), room: top.map((v, i) => .9 * GAIN * (unshow(v) + unshow(foot[i])) / 2) }
      floorKey = ''; dirty = true; kick()
    },
    eye: (yaw, pitch) => { page = yaw == null ? null : [wrap(yaw), clamp(pitch || 0, PITCH[0], PITCH[1])]; aim(); kick() },
    live: on => { isLive = !!on; if (!isLive) { cancelAnimationFrame(raf); raf = 0; last = 0 } else { if (S > R1) E = 0; dirty = true; kick() } },
    get at() {
      if (back) return { rest: null, beat: null, playing: false }
      const r = REST.findIndex(x => abs(S - x) < 1e-6)
      return r >= 0 && !moving() ? { rest: r, beat: null, playing: false } : { rest: null, beat: min(restOf(S), 3), playing: true }
    },
    get drawn() {                                                                 // and where the mug stood on the canvas, CSS pixels: x, y, width, height
      const ps = lastRows ? ringsOf(lastSt.mug, MUG_RINGS).map(onPage) : [[0, 0]], xs = ps.map(p => p[0]), ys = ps.map(p => p[1])
      return { ...drawn, mug: [min(...xs), min(...ys), max(...xs) - min(...xs), max(...ys) - min(...ys)].map(round) }
    },
  }
}
