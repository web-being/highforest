// Holds assets/shot.js to the picture it stands in for. A page shows a jar as a sum of passes
//   its body, the label unprinted  +  the light on the label  ×  the label's ink at (angle − turn, height)
// and  python tools/bake.py [260|500] proof  has Cycles trace the same jar in one piece, its label on, before
// its own ground (tools/proof/<id>.webp for the 130 g jar, tools/proof/<kind>/<id>.webp for a larger one, every
// pixel as it came out). Here, for each kind of jar (KINDS in assets/shot.js), the sum is drawn at the proof's
// size and turn, laid over the proof's ground, and held against it:
//   the label sits where Cycles put it: moved by a pixel any way it fits worse;
//   the label, and the whole picture, differ from the proof by no more than a few of 255 on average.
//     Measured when the proofs were made (2026-12-06, Chromium on SwiftShader), for sunshine, soothing-berry
//     and grounding-rest, the label and then the whole picture:
//       130 g   1.87, 3.82, 2.97   and   1.63, 2.25, 1.96
//       260 g   0.96, 3.00, 2.19   and   1.37, 2.32, 1.99
//       500 g   1.04, 2.70, 2.22   and   1.35, 1.85, 1.76
//     The limits stand about half as high again as the worst. The first jar shows the sum's own error. The
//     other two also carry one known shortcut: the light on every label is the one traced in the first jar's
//     blue room, which leaves their labels up to 5 of 255 too blue;
//   and the check itself sees a label out of place: a jar turned a hundredth of a radian fits better moved
//     (by two pixels, at the proofs' size).
// A jar tipped toward the eye is held to more proofs, traced from eyes the bake's pictures were not taken at
// (BETWEEN below; tools/bake.py, TIP_PROOFS): each halfway between two of the bake's, where both are moved
// farthest over the jar's shape and faded half and half. At each it sits where Cycles put it, and differs by no
// more than TIPPED on average; a jar tipped two hundredths further fits better moved. Measured 2026-12-06 over
// the jar and its edge, then over the whole picture, then how far the same jar untipped is from that proof:
//   130 g   at 0.18    6.57, 4.20, 39      at 0.34    3.97, 2.71, 58
//   260 g   at 0.21    8.14, 6.26, 28      at 0.4     3.94, 3.14, 44
//   500 g   at 0.175   8.22, 7.19, 20      at 0.325   7.11, 5.57, 36      at 0.48   5.42, 4.26, 47
// The lowest is the worst in each because the two eyes it lies between do not stand in the same studio: the
// level eye has the back lamp in its mirrors, a raised eye a pale card (tools/bake.py, aim), and halfway the
// glass under the lid shows half of each. The taller the jar, the further a step between two eyes moves its
// lid: with three eyes the 500 g jar stood 12.2 from Cycles halfway up its first step, so it has a fourth.
// A Playwright function, not a module: hand it a page of a browser that has WebGL2, with the repo served at
// localhost:4173 (python3 -m http.server 4173). It returns the list of failures; an empty list is a pass.
//   const failures = await (eval(readFileSync('tools/shot-check.js', 'utf8')))(page)
async (page) => {
  const base = 'http://localhost:4173', failures = [], LABEL = 5.7, WHOLE = 3.4, TIPPED = 9.9
  // a file just changed is asked for again, not taken from the browser's memory of it (the server sets no term on that memory). Chromium only;
  // let go of at the end, or the next check on this page would run without that memory too (the atlas's check counts on pictures it has already seen)
  const net = await page.context().newCDPSession(page).then(async s => { await s.send('Network.enable'); await s.send('Network.setCacheDisabled', { cacheDisabled: true }); return s }).catch(() => null)
  const leave = () => net?.detach().catch(() => {})
  await page.goto(base + '/assets/shot.js')            // any address of the site will do: a module is asked for from its own origin
  const got = await page.evaluate(async base => {
    const { default: jars, IDS, KINDS } = await import(base + '/assets/shot.js')
    const EYE = 7.5, FACE = .42, REACH = 3                                  // the eye, as in shot.js; the turn of the proofs; how far a better fit is looked for, pixels
    const BETWEEN = { 130: [.18, .34], 260: [.21, .4], 500: [.175, .325, .48] }    // tools/bake.py, TIP_PROOFS: the eyes the tipped proofs were traced from
    const load = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })
    const pen = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })
    const read = (im, w, h) => { const p = pen(w, h); p.drawImage(im, 0, 0, w, h); return p.getImageData(0, 0, w, h).data }
    const cv = document.createElement('canvas'), draw = await jars(cv), out = { stood: {}, tipped: [] }
    for (const kind of Object.keys(KINDS)) {
    const dir = kind == 130 ? '' : kind + '/', { ht: HT, eyes: [[, , LEVEL], [, , UP]] } = KINDS[kind]   // how far the level proofs reach above and below the jar's middle, and the tipped ones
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
    for (const id of IDS) {
      const proof = await load(`${base}/tools/proof/${dir}${id}.webp`), w = proof.width, h = proof.height
      const want = read(proof, w, h), lit = read(light, w, h)
      const sum = turn => added(id, want, w, h, LEVEL, turn)
      // the label, well inside its edge: where the light on it is strong, and still is REACH + 2 pixels each way
      const far = REACH + 2, on = (x, y) => lit[(y * w + x) * 4 + 1] > 60, label = []
      for (let y = far; y < h - far; y++) for (let x = far; x < w - far; x++) if (on(x, y) && on(x - far, y) && on(x + far, y) && on(x, y - far) && on(x, y + far)) label.push(y * w + x)
      // how far two pictures are apart over some pixels, the first moved by (dx, dy): the mean difference of a channel, of 255
      const apart = (a, b, at, dx = 0, dy = 0) => { let s = 0; for (const i of at) { const j = (i + dy * w + dx) * 4; s += Math.abs(a[j] - b[i * 4]) + Math.abs(a[j + 1] - b[i * 4 + 1]) + Math.abs(a[j + 2] - b[i * 4 + 2]) } return s / at.length / 3 }
      const best = a => { let fit = [Infinity]; for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) { const d = apart(a, want, label, dx, dy); if (d < fit[0]) fit = [d, dx, dy] } return fit.slice(1).join() }
      const a = sum(FACE), all = Array.from({ length: w * h }, (_, i) => i)
      out.stood[`${kind} g ${id}`] = { size: `${w}×${h}`, pixels: label.length, moved: best(a), label: apart(a, want, label), whole: apart(a, want, all), turned: best(sum(FACE + .01)) }
    }
    await draw.tips
    for (const [n, AT] of BETWEEN[kind].entries()) {
      const id = IDS[0]
      const proof = await load(`${base}/tools/proof/${dir}${id}-tipped-${n + 1}.webp`), w = proof.width, h = proof.height, want = read(proof, w, h)
      const jar = []                                                                      // the jar and a little about it: every pixel that is not the proof's ground, and its neighbours REACH + 2 off
      const off = (x, y) => Math.abs(want[(y * w + x) * 4] - want[0]) + Math.abs(want[(y * w + x) * 4 + 1] - want[1]) + Math.abs(want[(y * w + x) * 4 + 2] - want[2]) > 24
      for (let y = REACH + 2; y < h - REACH - 2; y += 2) for (let x = REACH + 2; x < w - REACH - 2; x += 2) if (off(x, y) || off(x - REACH - 2, y) || off(x + REACH + 2, y) || off(x, y - REACH - 2) || off(x, y + REACH + 2)) jar.push(y * w + x)
      const apart = (a, at, dx = 0, dy = 0) => { let s = 0; for (const i of at) { const j = (i + dy * w + dx) * 4; s += Math.abs(a[j] - want[i * 4]) + Math.abs(a[j + 1] - want[i * 4 + 1]) + Math.abs(a[j + 2] - want[i * 4 + 2]) } return s / at.length / 3 }
      const best = a => { let fit = [Infinity]; for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) { const d = apart(a, jar, dx, dy); if (d < fit[0]) fit = [d, dx, dy] } return fit.slice(1).join() }
      const a = added(id, want, w, h, UP, FACE, AT)
      out.tipped.push({ at: `${kind} g, ${AT}`, size: `${w}×${h}`, pixels: jar.length, moved: best(a), whole: apart(a, Array.from({ length: w * h }, (_, i) => i)), jar: apart(a, jar), further: best(added(id, want, w, h, UP, FACE, AT + .02)), flat: apart(added(id, want, w, h, UP, FACE), jar) })
    }
    if (kind != 130) draw.drop(kind)
    }
    return out
  }, base).catch(e => ({ error: String(e) }))
  await leave()
  if (got.error) return [`the jars could not be drawn and compared: ${got.error}`]
  const { tipped, stood } = got
  if (process.env.SHOT_SAY) console.log(JSON.stringify(tipped), JSON.stringify(stood))
  for (const t of tipped) {
    if (t.pixels < 20000) failures.push(`the jar tipped ${t.at}: only ${t.pixels} of its pixels are compared (${t.size})`)
    if (t.moved !== '0,0') failures.push(`the jar tipped ${t.at} fits its proof better moved by ${t.moved} pixels`)
    if (t.jar > TIPPED) failures.push(`the jar tipped ${t.at} is ${t.jar.toFixed(2)} of 255 from its proof on average (the limit is ${TIPPED})`)
    if (t.further === '0,0') failures.push(`a jar tipped two hundredths of a radian further than ${t.at} was not seen to be out of place`)
  }
  for (const [id, g] of Object.entries(stood)) {
    if (g.pixels < 20000) failures.push(`${id}: only ${g.pixels} pixels of the label are compared (${g.size})`)
    if (g.moved !== '0,0') failures.push(`${id}: the label fits the proof better moved by ${g.moved} pixels`)
    if (g.label > LABEL) failures.push(`${id}: the label is ${g.label.toFixed(2)} of 255 from the proof on average (the limit is ${LABEL})`)
    if (g.whole > WHOLE) failures.push(`${id}: the picture is ${g.whole.toFixed(2)} of 255 from the proof on average (the limit is ${WHOLE})`)
    if (g.turned === '0,0') failures.push(`${id}: a jar turned a hundredth of a radian was not seen to be out of place`)
  }
  return failures
}
