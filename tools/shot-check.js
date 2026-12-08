// Holds assets/shot.js to the picture it stands in for. A page shows a jar as a sum of passes
//   its body, the label unprinted  +  the light on the label  ×  the label's ink at (angle − turn, height)
//   and over that the label's seal: the light on it × the label's top margin, and its own gloss
// and  python tools/bake.py [260|500] proof  has Cycles trace the same jar in one piece, its label and seal on and its lid's lugs
// pressed in, before its own ground (tools/proof/<id>.webp for the 130 g jar, tools/proof/<kind>/<id>.webp for a larger one, every
// pixel as it came out). Here, for each kind of round jar (KINDS in assets/shot.js), the sum is drawn at the proof's size and turn,
// laid over the proof's ground, and held against it:
//   the label sits where Cycles put it: moved by a pixel any way it fits worse;
//   the label, and the whole picture, differ from the proof by no more than a few of 255 on average;
//   the seal, well inside its edges, from the label's top edge to short of the lid's (where it bends over), differs by no more than SEAL:
//     drawn without its seal, or with it .3 of a radian out of place, every jar stands 44 to 97 from its proof there (standing or tipped);
//   and turned to BACK (tools/bake.py), where the Nutrition Facts panel faces the eye, the label still sits where Cycles put it and differs
//     by no more than LABEL: with no panel on the labels, or the panel 10 degrees out of place, every label stands 22 to 67 from its proof.
//   Measured when the proofs were made (2026-12-07, Chromium on SwiftShader), for sunshine, soothing-berry and grounding-rest: the label,
//   the whole picture, the seal, the label turned to its back:
//     130 g   2.00, 3.99, 3.06    1.79, 2.65, 2.24    0.87, 2.46, 2.20    2.29, 4.58, 3.71
//     260 g   1.43, 3.68, 2.60    1.99, 3.03, 2.46    1.12, 1.73, 1.19    2.36, 5.10, 4.48
//     500 g   1.48, 3.31, 2.60    1.90, 2.57, 2.15    0.74, 1.16, 0.92    2.07, 4.30, 3.87
//   The limits, set on 2026-12-06 and 2026-12-07 at about half as high again as the worst then, still hold (the back's worst is under
//   LABEL). The first jar shows the sum's own error. The other two also carry one known shortcut: the light on every label is the one
//   traced in the first jar's blue room, which leaves their labels up to 5 of 255 too blue, more on the panel's white;
//   and the check itself sees a label out of place: a jar turned a hundredth of a radian fits better moved (by two pixels, at the
//   proofs' size).
// The lugs are not held here: each lifts the skirt's foot by about 3 pixels at the proofs' size, in a band that is dark either way.
// A jar tipped toward the eye is held to more proofs, traced from eyes the bake's pictures were not taken at
// (BETWEEN below; tools/bake.py, TIP_PROOFS): each halfway between two of the bake's, where both are moved
// farthest over the jar's shape and faded half and half. At each it sits where Cycles put it, and differs by no
// more than TIPPED on average, and its seal (over the lid's top too, once the eye is above it) by no more than SEAL_TIPPED; a jar tipped
// two hundredths further fits better moved. Measured 2026-12-07 over the jar and its edge, then over the whole picture, then its seal,
// then how far the same jar untipped is from that proof:
//   130 g   at 0.16    4.30, 2.72, 0.85, 30      at 0.32    4.26, 2.93, 1.06, 54
//   260 g   at 0.16    5.26, 3.91, 1.82, 24      at 0.32    4.47, 3.49, 2.38, 45
//   500 g   at 0.16    5.99, 5.16, 1.26, 18      at 0.32    6.16, 4.87, 3.12, 36
// Every eye stands in one studio (tools/bake.py, aim), so halfway between two the glass shows one light; what is left is the shape: the
// taller the jar, the further a step between two eyes moves its lid, so the 500 g jar is the worst.
// One setup for every size, and one look (Oklab, ×100, the median of the pixels read):
//   every round jar has the 130 g jar's eyes and rest (KINDS eyes and rest: tools/bake.py, TIPS), the rest the first of the higher eyes,
//   so at rest one eye's pictures stand alone;
//   at rest, a blend's label ground (its top margin, at the front) is within GROUND of the 130 g jar's: 1.0, 3.8, 1.2 at 260 g and 1.5,
//   4.7, 2.4 at 500 g (before the labels were aligned, tools/labels.py align, 4.3 to 9.2);
//   at rest, a blend's honey just over the label is within SIZES of the 130 g jar's, the 50 g jar's too: 1.9, 2.7, 2.0 at 260 g, 2.1,
//   2.4, 2.3 at 500 g, and 0.5, 0.0, 0.0 at 50 g (./hex.js's HONEY is fitted to this very reading); and in each jar the three blends'
//   honeys are at least HONEY apart (10.2 to 25.1). SIZES is HONEY: a size's honey is nearer its own blend's than two blends may come;
//   tipped from TIP to past its last eye, at nine tilts, a jar's honey and the middle of its label step by no more than TILT from one
//   tilt to the next and drift by no more than DRIFT in all (each kind's Sunshine jar): steps at most 0.4 and 0.4 at 130 g, 0.7 and
//   0.7 at 260 g, 1.3 and 0.7 at 500 g; drifts 0.4 and 0.7, 1.1 and 1.5, 1.7 and 1.6 (the honey's, then the label's).
//   Each fails when broken (2026-12-07): the 500 g jar's eyes at .25 and .4; the larger labels as they were before aligned (grounds 7.3
//   to 9.1 off); the honeys as they were (sizes 8.0 to 34.3 off, blends 0.4 to 5.8 apart); the 50 g jar's honeys as they were (8.3 to
//   14.7 off); the 130 g jar's lowest eye as traced before, in another studio (a step of 12.9, a drift of 17.7).
// A Playwright function, not a module: hand it a page of a browser that has WebGL2, with the repo served at
// localhost:4173 (python3 -m http.server 4173). It returns the list of failures; an empty list is a pass.
//   const failures = await (eval(readFileSync('tools/shot-check.js', 'utf8')))(page)
async (page) => {
  const base = 'http://localhost:4173', failures = [], LABEL = 5.7, WHOLE = 3.4, TIPPED = 9.9, SEAL = 4, SEAL_TIPPED = 5.5, SEALS = 10000, GROUND = 7, HONEY = 8, SIZES = HONEY, TILT = 2, DRIFT = 2.5
  // a file just changed is asked for again, not taken from the browser's memory of it (the server sets no term on that memory). Chromium only;
  // let go of at the end, or the next check on this page would run without that memory too (the atlas's check counts on pictures it has already seen)
  const net = await page.context().newCDPSession(page).then(async s => { await s.send('Network.enable'); await s.send('Network.setCacheDisabled', { cacheDisabled: true }); return s }).catch(() => null)
  const leave = () => net?.detach().catch(() => {})
  await page.goto(base + '/assets/shot.js')            // any address of the site will do: a module is asked for from its own origin
  const got = await page.evaluate(async base => {
    const { default: jars, IDS, KINDS, TIP } = await import(base + '/assets/shot.js')
    const EYE = 7.5, FACE = .42, BACK = 1.75, REACH = 3                     // the eye, as in shot.js; the proofs' turns, the front and the panel's (tools/bake.py, FACE and BACK); how far a better fit is looked for, pixels
    const WIDE = 1.004, STRIP = .223, TAB = .35                             // the label's cylinder; the seal's half width round it, and how far it reaches onto the lid's top (tools/bake.py)
    const BETWEEN = [.16, .32]                                              // tools/bake.py, TIP_PROOFS: the eyes every kind's tipped proofs were traced from
    const load = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })
    const pen = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })
    const read = (im, w, h) => { const p = pen(w, h); p.drawImage(im, 0, 0, w, h); return p.getImageData(0, 0, w, h).data }
    const cv = document.createElement('canvas'), draw = await jars(cv), out = { stood: {}, tipped: [], rest: {}, eyes: {}, tilts: {} }
    // a colour of the page's picture as Oklab (Björn Ottosson, 2020): the median of some pixels' sRGB
    const oklab = (a, at) => {
      const m = [0, 1, 2].map(c => at.map(i => a[i * 4 + c]).sort((p, q) => p - q)[at.length >> 1] / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      const l = [[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]].map(r => Math.cbrt(r[0] * m[0] + r[1] * m[1] + r[2] * m[2]))
      return [[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]].map(r => r[0] * l[0] + r[1] * l[1] + r[2] * l[2])
    }
    for (const kind of Object.keys(KINDS).filter(k => KINDS[k].eyes)) {     // the round jars, which the bake traced (the 50 g jar is drawn live by ./hex.js)
    const dir = kind == 130 ? '' : kind + '/', { ht: HT, label: [TOP], seal: MIDS, eyes: [[, , LEVEL], [, , UP]] } = KINDS[kind]   // how far the level proofs reach above and below the jar's middle, and the tipped ones
    await draw.kind(kind)
    const light = await load(`${base}/assets/jars/bake/${dir}light.webp`)
    // the page's sum for jar `id`, at the size of a proof that reaches `up` radii above and below the jar's middle, on the proof's own ground
    const added = (id, want, w, h, up, turn, tip) => {
      const p = pen(w, h)
      p.fillStyle = `rgb(${want[0]} ${want[1]} ${want[2]})`; p.fillRect(0, 0, w, h)       // the ground: the proof's own corner
      draw.size(w, h, 1); draw([{ id, kind, x: w / 2, y: h / 2, h: h / 2 / up * HT * EYE / (EYE - 1), turn, tip }])
      p.drawImage(cv, 0, 0)
      return p.getImageData(0, 0, w, h).data
    }
    // what pixel (x, y) of a picture that reaches `up` radii above and below the jar's middle, from an eye `tip` above level, looks at: where its
    // sight line meets the label's cylinder (an angle round from the front, a height from the jar's middle), and where it crosses the lid's level
    const sight = (x, y, w, h, up, tip) => {
      const k = h / 2 / up, e = [EYE * Math.sin(tip), EYE * Math.cos(tip)], q = (h / 2 - y - .5) / k, d = [(x + .5 - w / 2) / k, q * Math.cos(tip) - e[0], -q * Math.sin(tip) - e[1]]
      const A = d[0] ** 2 + d[2] ** 2, B = e[1] * d[2], D = B * B - A * (e[1] ** 2 - WIDE ** 2), t = (-B - Math.sqrt(Math.max(D, 0))) / A, l = (HT / 2 - e[0]) / Math.min(d[1], -1e-6)
      return { side: D >= 0, ang: Math.atan2(d[0] * t, e[1] + d[2] * t), y: e[0] + d[1] * t, lid: [d[0] * l, e[1] + d[2] * l] }
    }
    // the seal of jar `id` turned to `turn`, well inside its edges: up the side from the label's top edge to short of the lid's edge, and over the
    // top once the eye is above it
    const sealed = (id, w, h, up, tip, turn) => {
      const mid = MIDS[IDS.indexOf(id)] + turn, s = [Math.sin(mid), Math.cos(mid)], off = a => Math.abs(((a - mid) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI), at = []
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const { side, ang, y: high, lid: [lx, lz] } = sight(x, y, w, h, up, tip), along = lx * s[0] + lz * s[1]
        if (side && high > TOP - HT / 2 + .03 && high < HT / 2 - .06 && off(ang) < .7 * STRIP ||        // short of the lid's edge, which it bends round
          EYE * Math.sin(tip) > HT / 2 + .1 && along > WIDE - TAB + .04 && along < WIDE - .08 && Math.abs(lx * s[1] - lz * s[0]) < .7 * WIDE * Math.sin(STRIP)) at.push(y * w + x)
      }
      return at
    }
    out.eyes[kind] = { tips: KINDS[kind].eyes.map(e => e[0]), rest: KINDS[kind].rest }
    for (const id of IDS) {
      const proof = await load(`${base}/tools/proof/${dir}${id}.webp`), w = proof.width, h = proof.height
      const want = read(proof, w, h), lit = read(light, w, h)
      const sum = turn => added(id, want, w, h, LEVEL, turn)
      // the label, well inside its edge: where the light on it is strong, and still is REACH + 2 pixels each way, from its top edge down
      // (the light goes on up, over all the seal could cover)
      const far = REACH + 2, on = (x, y) => lit[(y * w + x) * 4 + 1] > 60, label = []
      for (let y = far; y < h - far; y++) for (let x = far; x < w - far; x++) if (on(x, y) && on(x - far, y) && on(x + far, y) && on(x, y - far) && on(x, y + far) && sight(x, y, w, h, LEVEL, TIP).y <= TOP - HT / 2) label.push(y * w + x)
      // how far two pictures are apart over some pixels, the first moved by (dx, dy): the mean difference of a channel, of 255
      const apart = (a, b, at, dx = 0, dy = 0) => { let s = 0; for (const i of at) { const j = (i + dy * w + dx) * 4; s += Math.abs(a[j] - b[i * 4]) + Math.abs(a[j + 1] - b[i * 4 + 1]) + Math.abs(a[j + 2] - b[i * 4 + 2]) } return s / at.length / 3 }
      const best = (a, b = want) => { let fit = [Infinity]; for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) { const d = apart(a, b, label, dx, dy); if (d < fit[0]) fit = [d, dx, dy] } return fit.slice(1).join() }
      const a = sum(FACE), all = Array.from({ length: w * h }, (_, i) => i), seal = sealed(id, w, h, LEVEL, TIP, FACE)
      // and turned to show the panel on its back
      const back = read(await load(`${base}/tools/proof/${dir}${id}-back.webp`), w, h), b = added(id, back, w, h, LEVEL, BACK)
      out.stood[`${kind} g ${id}`] = { size: `${w}×${h}`, pixels: label.length, moved: best(a), label: apart(a, want, label), whole: apart(a, want, all), turned: best(sum(FACE + .01)),
        sealed: seal.length, seal: apart(a, want, seal), back: apart(b, back, label), backMoved: best(b, back) }
      // and at the eye a page rests every jar at, turned as the proofs are: the label's ground (its top margin, a twentieth of its height,
      // at the jar's front) and the honey over the label (from .03 to .12 radii over its top edge, at the front, clear of the seal)
      const r = added(id, want, w, h, LEVEL, FACE, KINDS[kind].rest), ground = [], honey = [], mid = MIDS[IDS.indexOf(id)] + FACE
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const { side, ang, y: high } = sight(x, y, w, h, LEVEL, KINDS[kind].rest), over = high - (TOP - HT / 2)
        if (!side || Math.abs(ang) > .45) continue
        if (over < -.015 * (TOP - KINDS[kind].label[1]) && over > -.06 * (TOP - KINDS[kind].label[1])) ground.push(y * w + x)
        if (over > .03 && over < .12 && Math.abs(((ang - mid) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) > STRIP + .1) honey.push(y * w + x)
      }
      out.rest[`${kind} ${id}`] = { ground: oklab(r, ground), honey: oklab(r, honey), pixels: [ground.length, honey.length] }
    }
    await draw.tips
    for (const [n, AT] of BETWEEN.entries()) {
      const id = IDS[0]
      const proof = await load(`${base}/tools/proof/${dir}${id}-tipped-${n + 1}.webp`), w = proof.width, h = proof.height, want = read(proof, w, h)
      const jar = []                                                                      // the jar and a little about it: every pixel that is not the proof's ground, and its neighbours REACH + 2 off
      const off = (x, y) => Math.abs(want[(y * w + x) * 4] - want[0]) + Math.abs(want[(y * w + x) * 4 + 1] - want[1]) + Math.abs(want[(y * w + x) * 4 + 2] - want[2]) > 24
      for (let y = REACH + 2; y < h - REACH - 2; y += 2) for (let x = REACH + 2; x < w - REACH - 2; x += 2) if (off(x, y) || off(x - REACH - 2, y) || off(x + REACH + 2, y) || off(x, y - REACH - 2) || off(x, y + REACH + 2)) jar.push(y * w + x)
      const apart = (a, at, dx = 0, dy = 0) => { let s = 0; for (const i of at) { const j = (i + dy * w + dx) * 4; s += Math.abs(a[j] - want[i * 4]) + Math.abs(a[j + 1] - want[i * 4 + 1]) + Math.abs(a[j + 2] - want[i * 4 + 2]) } return s / at.length / 3 }
      const best = a => { let fit = [Infinity]; for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) { const d = apart(a, jar, dx, dy); if (d < fit[0]) fit = [d, dx, dy] } return fit.slice(1).join() }
      const a = added(id, want, w, h, UP, FACE, AT), seal = sealed(id, w, h, UP, AT, FACE)
      out.tipped.push({ at: `${kind} g, ${AT}`, size: `${w}×${h}`, pixels: jar.length, moved: best(a), whole: apart(a, Array.from({ length: w * h }, (_, i) => i)), jar: apart(a, jar), further: best(added(id, want, w, h, UP, FACE, AT + .02)), flat: apart(added(id, want, w, h, UP, FACE), jar),
        sealed: seal.length, seal: apart(a, seal) })
    }
    // one look at every tilt: the jar from its lowest eye to its highest (TIP to its last eye and REACH past), at nine tilts, at the proofs'
    // turn: the honey over its label (as at rest) and the label's middle (from three to seven tenths of its height, a quarter radian either
    // side of the front), each as Oklab at each tilt
    {
      const id = IDS[0], w = 518, h = Math.round(2 * LEVEL * 240), top = KINDS[kind].eyes.at(-1)[0] + .06, mid = MIDS[0] + FACE, LH = TOP - KINDS[kind].label[1]
      out.tilts[kind] = Array.from({ length: 9 }, (_, i) => TIP + (top - TIP) * i / 8).map(tip => {
        const r = added(id, [119, 119, 119], w, h, LEVEL, FACE, tip), honey = [], label = []
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const { side, ang, y: high } = sight(x, y, w, h, LEVEL, tip), over = high - (TOP - HT / 2), off = ((ang - mid) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI
          if (!side) continue
          if (over > .03 && over < .12 && off > .35 && off < .65) honey.push(y * w + x)
          if (over < -.3 * LH && over > -.7 * LH && Math.abs(ang) < .25) label.push(y * w + x)
        }
        return { tip, honey: oklab(r, honey), label: oklab(r, label) }
      })
    }
    if (kind != 130) draw.drop(kind)
    }
    // the 50 g jar (./hex.js draws it live): its honey just over its label at rest, at the front, as the round jars' is read
    await draw.kind(50)
    for (const id of IDS) {
      const K = KINDS[50], w = 518, h = 640, s = 120, top = 1.374                         // its label's top: ./hex.js, HEX.label
      const p = pen(w, h); p.fillStyle = 'rgb(119 119 119)'; p.fillRect(0, 0, w, h)
      draw.size(w, h, 1); draw([{ id, kind: 50, x: w / 2, y: h / 2, h: s * K.ht * EYE / (EYE - 1), turn: K.face, tip: K.rest }]); p.drawImage(cv, 0, 0)
      const r = p.getImageData(0, 0, w, h).data, e = [0, EYE * Math.sin(K.rest), EYE * Math.cos(K.rest)], up = [0, Math.cos(K.rest), -Math.sin(K.rest)], honey = []
      for (let a = -.25; a <= .25; a += .025) for (let z = top + .03; z <= top + .12; z += .005) {
        const q = [Math.sin(a), z - K.ht / 2, Math.cos(a)], k = EYE * EYE / (e[1] * (e[1] - q[1]) + e[2] * (e[2] - q[2])), at = q.map((v, j) => e[j] + (v - e[j]) * k)
        honey.push(Math.round(h / 2 - (at[1] * up[1] + at[2] * up[2]) * s) * w + Math.round(w / 2 + at[0] * s))
      }
      out.rest[`50 ${id}`] = { honey: oklab(r, honey), pixels: [honey.length, honey.length] }
    }
    return out
  }, base).catch(e => ({ error: String(e) }))
  await leave()
  if (got.error) return [`the jars could not be drawn and compared: ${got.error}`]
  const { tipped, stood, rest, eyes, tilts } = got
  if (process.env.SHOT_SAY) console.log(JSON.stringify(tipped), JSON.stringify(stood), JSON.stringify(rest), JSON.stringify(eyes), JSON.stringify(tilts))
  // one setup for every kind: the same eyes, the same eye at rest (tools/bake.py, TIPS)
  const [first, ...more] = Object.entries(eyes)
  for (const [kind, e] of more) if (JSON.stringify(e) !== JSON.stringify(first[1])) failures.push(`the ${kind} g jar's eyes ${JSON.stringify(e)} are not the ${first[0]} g jar's ${JSON.stringify(first[1])}`)
  // a blend's label in one colour at every size, and its honey told from the other blends' at a glance (Oklab, ×100)
  const apartLab = (p, q) => 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
  for (const [k, c] of Object.entries(rest)) if (Math.min(...c.pixels) < 200) failures.push(`${k} at rest: only ${c.pixels} pixels of the label's ground and of the honey are read`)
  for (const id of ['sunshine', 'soothing-berry', 'grounding-rest']) for (const kind of Object.keys(eyes).slice(1)) {
    const d = apartLab(rest[`${kind} ${id}`].ground, rest[`${first[0]} ${id}`].ground)
    if (d > GROUND) failures.push(`${kind} g ${id} at rest: the label's ground is ${d.toFixed(1)} from the ${first[0]} g jar's (the limit is ${GROUND})`)
  }
  // one honey at every size, the 50 g jar's too: as the 130 g jar's, a larger jar no more than a little deeper
  for (const id of ['sunshine', 'soothing-berry', 'grounding-rest']) for (const kind of ['50', ...Object.keys(eyes).slice(1)]) {
    const d = apartLab(rest[`${kind} ${id}`].honey, rest[`${first[0]} ${id}`].honey)
    if (d > SIZES) failures.push(`${kind} g ${id} at rest: its honey is ${d.toFixed(1)} from the ${first[0]} g jar's (the limit is ${SIZES})`)
  }
  // one look at every tilt: no step from one tilt to the next, and no drift from the lowest to the highest, over what TILT and DRIFT allow
  for (const [kind, t] of Object.entries(tilts)) for (const part of ['honey', 'label']) {
    const steps = t.slice(1).map((v, i) => apartLab(v[part], t[i][part])), drift = apartLab(t.at(-1)[part], t[0][part])
    if (Math.max(...steps) > TILT) failures.push(`${kind} g tipped from ${t[0].tip} to ${t.at(-1).tip.toFixed(2)}: its ${part} changes by ${Math.max(...steps).toFixed(1)} from one ninth of the way to the next (the limit is ${TILT})`)
    if (drift > DRIFT) failures.push(`${kind} g tipped from ${t[0].tip} to ${t.at(-1).tip.toFixed(2)}: its ${part} drifts by ${drift.toFixed(1)} (the limit is ${DRIFT})`)
  }
  for (const kind of Object.keys(eyes)) for (const [p, q] of [['sunshine', 'soothing-berry'], ['sunshine', 'grounding-rest'], ['soothing-berry', 'grounding-rest']]) {
    const d = apartLab(rest[`${kind} ${p}`].honey, rest[`${kind} ${q}`].honey)
    if (d < HONEY) failures.push(`${kind} g at rest: the ${p} and ${q} honeys are only ${d.toFixed(1)} apart (they must be ${HONEY})`)
  }
  for (const t of tipped) {
    if (t.pixels < 20000) failures.push(`the jar tipped ${t.at}: only ${t.pixels} of its pixels are compared (${t.size})`)
    if (t.moved !== '0,0') failures.push(`the jar tipped ${t.at} fits its proof better moved by ${t.moved} pixels`)
    if (t.jar > TIPPED) failures.push(`the jar tipped ${t.at} is ${t.jar.toFixed(2)} of 255 from its proof on average (the limit is ${TIPPED})`)
    if (t.further === '0,0') failures.push(`a jar tipped two hundredths of a radian further than ${t.at} was not seen to be out of place`)
    if (t.sealed < SEALS) failures.push(`the jar tipped ${t.at}: only ${t.sealed} pixels of its seal are compared (${t.size})`)
    if (t.seal > SEAL_TIPPED) failures.push(`the jar tipped ${t.at}: its seal is ${t.seal.toFixed(2)} of 255 from the proof's on average (the limit is ${SEAL_TIPPED})`)
  }
  for (const [id, g] of Object.entries(stood)) {
    if (g.pixels < 20000) failures.push(`${id}: only ${g.pixels} pixels of the label are compared (${g.size})`)
    if (g.moved !== '0,0') failures.push(`${id}: the label fits the proof better moved by ${g.moved} pixels`)
    if (g.label > LABEL) failures.push(`${id}: the label is ${g.label.toFixed(2)} of 255 from the proof on average (the limit is ${LABEL})`)
    if (g.whole > WHOLE) failures.push(`${id}: the picture is ${g.whole.toFixed(2)} of 255 from the proof on average (the limit is ${WHOLE})`)
    if (g.turned === '0,0') failures.push(`${id}: a jar turned a hundredth of a radian was not seen to be out of place`)
    if (g.sealed < SEALS) failures.push(`${id}: only ${g.sealed} pixels of the seal are compared (${g.size})`)
    if (g.seal > SEAL) failures.push(`${id}: the seal is ${g.seal.toFixed(2)} of 255 from the proof's on average (the limit is ${SEAL})`)
    if (g.backMoved !== '0,0') failures.push(`${id}, turned to its back: the label fits the proof better moved by ${g.backMoved} pixels`)
    if (g.back > LABEL) failures.push(`${id}, turned to its back: the label is ${g.back.toFixed(2)} of 255 from the proof on average (the limit is ${LABEL})`)
  }
  return failures
}
