// Checks of the home page (index.html) that only a browser can make. The page grew from its fifth prototype, so this began as
// that page's check (prototypes/v5.html and tools/v5-check.js, in the repository's history) and goes on from it. It holds: a jar that shows its lid's
// top, turns in the hand and changes size; a tip of each blend's terpenes beside its seal, and one at each jar that carries a terpene;
// the wood that opens round the jar after the last blend; a field of plants that comes up over it, rises under its sentence by the
// clock, is dived into at a lemon that is in sight and goes from kind to kind, then, by the clock, falls into open jars that lids close
// and are turned down on; an index that leads; words that stand with their step; the cup made before the eye, a rest of the scroll for
// each thing done; and the parts of highforest.ca the page carries: the other ways to take the honey; what is in each jar, with the shop's
// photographs and its nutrition panel; the shops that carry it, and the shop's own map of them; a letter that the reader's own mail
// program sends; the French site from the bar; Fahrenheit beside Celsius.
// A Playwright function, not a module: hand it a page of a browser that has WebGL2 (without it the page stays a document and there is
// no stage to check), with the repo served at localhost:4173 (python3 -m http.server 4173). It returns the list of failures; an empty
// list is a pass. Best a headless browser: a window on the desk is scrolled by the hand on the trackpad too, and the check can only say
// that it was.
//   const failures = await (eval(readFileSync('tools/home-check.js', 'utf8')))(page)
async page => {
  const url = 'http://localhost:4173/', failures = [], said = []
  const check = (ok, what) => { if (!ok) failures.push(what) }
  // a browser new to the site asks its root for an icon; this server has none to give, and that is no word of the page's
  const heard = m => m.type() === 'error' && !m.location().url.endsWith('/favicon.ico') && said.push(m.text()), thrown = e => said.push(String(e))
  page.on('console', heard); page.on('pageerror', thrown)
  // GSAP holds its clock back when a frame has taken long (over half a second, it counts a thirtieth): a tween then takes far longer
  // than its time on a runner that draws in software, and every wait here that counts in seconds is passed before the page has moved.
  // The check turns that off, so that what the page plays takes the time it says on any machine
  await page.addInitScript(() => { let g; Object.defineProperty(self, 'gsap', { configurable: true, get: () => g, set: v => { g = v; v?.ticker?.lagSmoothing(0) } }) })
  const fetched = [], noted = r => fetched.push(r.url())      // every file the page asks for, for what must not be asked for early
  page.on('request', noted)
  // the shops' map takes its tiles from OpenStreetMap's servers: the check answers in their place with one empty picture, so nothing is asked of the network
  const TILES = /^https:\/\/tile\.openstreetmap\.org\//, tile = r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') })
  await page.route(TILES, tile)
  // a file just changed is asked for again, not taken from the browser's memory of it (the server sets no term on that memory). Chromium only;
  // let go of at the end, or the next check on this page would run without that memory too (the atlas's check counts on pictures it has already seen)
  const net = await page.context().newCDPSession(page).then(async s => { await s.send('Network.enable'); await s.send('Network.setCacheDisabled', { cacheDisabled: true }); return s }).catch(() => null)
  const leave = async list => { await net?.detach().catch(() => {}); return list }
  // the window is sized on an empty page: this one reloads itself when it stops fitting a stage, which would break off the visit
  // and every turn of the wheel on it is counted: those the check did not send are a hand's
  let sent = 0, stray = 0
  const tally = async () => { stray += Math.max(0, await page.evaluate(() => self.wheels ?? 0).catch(() => 0) - sent); sent = 0 }
  const fresh = async (w = 1440, h = 900) => {
    await tally()
    await page.goto('about:blank'); await page.setViewportSize({ width: w, height: h })
    await page.goto(url, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600); await page.mouse.move(w / 2, h / 2)
    await page.evaluate(() => { self.wheels = 0; addEventListener('wheel', () => wheels++, { capture: true, passive: true }) })
  }
  // the page has come to rest: three times at the same place, 0.6 s apart. A scroll let go stands a moment before it is carried on:
  // ScrollTrigger calls it ended 0.2 to 0.45 s after its last move, carries it on 0.05 s later, and the first frames of that are less
  // than a pixel (WebKit, measured 2026-12-06: 245 to 430 ms from the wheel to the first pixel; Chrome itself, which glides a wheel's
  // scroll, measured 2026-12-07: still at the place the wheel left it 0.4 s on, and 0.7 s on after a click: twice 0.7 s apart read
  // that as at rest)
  // A page that never rests is a fault to name, not a check to hang on: after 28 s it is said where the page was still going
  const still = async () => {
    let was = -1, y, n = 0, calm = 0
    for (; calm < 2 && n < 47; n++) { y = await page.evaluate(() => scrollY); calm = y === was ? calm + 1 : 0; was = y; calm < 2 && await page.waitForTimeout(600) }
    check(calm === 2, `the page did not come to rest in 28 s: still moving at ${Math.round(y)} of a window ${JSON.stringify(page.viewportSize())}`)
  }
  const wheel = async by => { sent++; await page.mouse.wheel(0, by); await still() }
  // a scroll that has gone more than half way to the next rest is carried on to it: this one goes 56% of a window
  const flick = (dir = 1) => wheel(dir * Math.round(page.viewportSize().height * .56))
  const to = async y => { await page.evaluate(y => scrollTo(0, y), y); await still() }
  // the scroll held at a place where the page would not rest, for what is to be seen on the way
  const hold = async y => { await page.evaluate(y => { clearInterval(self.held); self.held = setInterval(() => scrollTo(0, y + (Math.random() < .5)), 30) }, y); await page.waitForTimeout(900) }
  const free = () => page.evaluate(() => clearInterval(self.held))
  const size = async (w, h) => { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(900); await still() }
  const top = sel => page.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), sel)
  const at = () => page.evaluate(() => {
    const on = sel => [...document.querySelectorAll(sel)].findIndex(el => el.hasAttribute('data-on'))
    return { y: Math.round(scrollY), slide: on('.slide'), step: on('.step'), mark: on('.index li'), does: on('.steps li'), live: document.documentElement.classList.contains('live') }
  })

  await fresh()
  if (!(await at()).live) { page.off('console', heard); page.off('pageerror', thrown); return leave(['the page did not go live in this browser (no WebGL2?): its stages are not checked']) }
  const fine = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)      // a browser without a window may say it has no such pointer: a centimetre is then taken for more of its pixels, and the cup is not to turn

  // 1. The blends. The scroll does not change the blend (it did, and three windows of blends stood between a reader and the rest of the
  //    page): it goes on to the wood. A scroll that has gone more than half way there is carried on, one that has not returns (any
  //    flick once went on). The other blends are to the side: the round keys step, and the one that leads nowhere says so; a wheel
  //    turned sideways steps, and the arrow keys; only the blend at rest can be reached (the words of the other two once took the Tab
  //    key). The honey comes from the right: while it passes, the next blend shows on the right of it, its words too, and the words of
  //    the blend that goes are cut by the same edge (they once stood on over the next blend's ground and went half a second later);
  //    once the honey has gone by, the next blend's words stand whole at once. The wood opens round the jar of the blend that is on
  //    the stage: what is true of the honey stands about the jar in its ring, and the slide's bar has gone; a scroll back returns to
  //    that blend, whole.
  // a blend asked for has come: no ground is cut by the honey's edge any longer
  const shifted = async () => { await page.waitForTimeout(350); await page.waitForFunction(() => [...document.querySelectorAll('.slide .back')].every(b => !b.style.clipPath.startsWith('polygon')), null, { timeout: 10000 }).catch(() => {}); await page.waitForTimeout(350) }
  // the next blend asked for and watched frame by frame: first, the moment the honey's edge is in the stage; then the first moment it has gone by
  const wipe = await page.evaluate(() => new Promise(done => {
    const [a, b] = document.querySelectorAll('.slide'), t0 = performance.now(), got = {}
    const pts = el => { const r = el.getBoundingClientRect(); return [...el.style.clipPath.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(m => [+m[1] + r.left, +m[2] + r.top]) }
    const look = () => {
      const cut = b.querySelector('.back').style.clipPath
      if (!got.wet && cut.startsWith('polygon')) {
        // all that stands before the jar on the first slide, its words too, is kept to the left of the edge that cuts the second blend's
        // ground, and all of the second's to the right of it, to half a pixel (the page places a cut by whole pixels, and its words may stand at a part of one), where each stands in the window
        const edge = pts(b.querySelector('.back')).slice(1, -1), out = edge.length < 8 ? [`the second blend's ground is cut by ${edge.length} points`] : []
        if (!out.length) for (const [s, far, name] of [[a, 0, 'first'], [b, innerWidth, 'second']]) for (const el of s.querySelectorAll('.copy, .spec')) {
          const p = pts(el), off = p.length === edge.length + 2 ? Math.max(...edge.map(([x, y], i) => Math.hypot(p[i + 1][0] - x, p[i + 1][1] - y)), Math.abs(p[0][0] - far), Math.abs(p.at(-1)[0] - far)) : Infinity
          if (getComputedStyle(el).visibility !== 'visible' || off > .5) out.push(`the ${name} blend's .${el.className.split(' ')[0]} is ${getComputedStyle(el).visibility}, ${off === Infinity ? 'not cut by the edge' : `cut ${off.toFixed(1)}px off it`}`)
        }
        got.wet = cut.slice(0, 28); got.edged = out.join('; ')
      }
      if (got.wet && !cut.startsWith('polygon')) {
        got.quick = [...document.querySelectorAll('.slide')].map(s => {
          const els = [...s.querySelectorAll('.copy, .spec')], seen = els.filter(el => getComputedStyle(el).visibility === 'visible')
          return !seen.length ? 'gone' : seen.length === els.length && els.every(el => getComputedStyle(el).clipPath === 'none' && [el, ...el.children].every(c => +getComputedStyle(c).opacity === 1)) ? 'whole' : 'there in part'
        }).join()
        return done(got)
      }
      performance.now() - t0 > 6000 ? done(got) : requestAnimationFrame(look)
    }
    document.querySelectorAll('.bar .turn button')[1].click(); look()
  }))
  check(wipe.wet?.startsWith('polygon(1440px 0px'), `the blends: while the honey passes, the next blend is cut to ${wipe.wet || 'nothing'}, not to the right of the edge`)
  check(wipe.wet && !wipe.edged, `the blends, while the honey passes: ${wipe.edged}`)
  check(wipe.quick === 'gone,whole,gone', `the blends, the moment the honey has gone by: the words of the three are ${wipe.quick} (the second's should be whole, the others' gone)`)
  await shifted()
  let now = await at()
  check(now.slide === 1 && now.y === 0, `the blends: the key for the next leads to slide ${now.slide + 1}, with the page at ${now.y}`)
  const reach = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => [...s.querySelectorAll('.copy, .spec')].every(el => !el.inert)).join())
  check(reach === 'false,true,false', `the blends, at rest on the second: the blends whose words can be reached are ${reach}`)
  await page.locator('.bar .turn button').last().click(); await shifted()
  const end = await page.evaluate(() => [...document.querySelectorAll('.bar .turn button')].map(b => b.ariaDisabled).join())
  check((await at()).slide === 2 && end === 'false,true', `the blends: the key for the next leads to slide ${(await at()).slide + 1}, and the keys say ${end} to leading nowhere`)
  await page.locator('.bar .turn button').first().click(); await shifted()
  check((await at()).slide === 1, `the blends: the key for the one before leads from the third to slide ${(await at()).slide + 1}`)
  // sideways the honey's edge goes with the hand (it ran its whole way once it was asked for): a wheel turned a third of the stage's width
  // to the right leaves the edge standing in the stage at once, and let go there the stage settles back on the blend it had; turned
  // more than the stage's width, on the next. The arrow keys step
  const side = async dx => { sent++; await page.mouse.wheel(dx, 0); await shifted(); await page.waitForTimeout(500) }
  sent++; await page.mouse.wheel(480, 0)
  const carried6 = await page.evaluate(() => new Promise(done => requestAnimationFrame(() => done(document.querySelectorAll('.slide .back')[2].style.clipPath.slice(0, 7)))))
  await shifted()
  check(carried6 === 'polygon' && (await at()).slide === 1, `the blends, a wheel turned 480px to the right: the third blend's ground is cut by "${carried6}" at once (the honey's edge is in the stage), and let go the stage settles on slide ${(await at()).slide + 1} (the second, which it had)`)
  // let go with the edge past the stage's middle, the stage goes on to the next blend (it went back: the edge ran ahead of the change, and
  // stood past the middle when the change was a third done); and the same on the way back
  await side(900); const past6 = (await at()).slide
  await side(-900)
  check(past6 === 2 && (await at()).slide === 1, `the blends, a wheel turned 900px to the right (the edge past the middle) and let go: slide ${past6 + 1} (3 is due); then 900px back: slide ${(await at()).slide + 1} (2)`)
  await side(-1500)
  const wheeled = [(await at()).slide]
  await side(1500); wheeled.push((await at()).slide)
  await page.keyboard.press('ArrowRight'); await shifted(); await page.waitForTimeout(500); wheeled.push((await at()).slide)
  await page.keyboard.press('ArrowLeft'); await shifted(); wheeled.push((await at()).slide)
  check(wheeled.join() === '0,1,2,1' && (await at()).y === 0, `the blends, a wheel turned more than the stage's width left and then right, and the arrow keys right and left: slides ${wheeled.map(n => n + 1).join(', ')} (1, 2, 3, 2 are due), the page at ${(await at()).y}`)
  // at the stage's sides, where nothing else is to be pressed, a fine pointer is an arrow to the blend that way, and a click there goes
  // to it; at the last blend there is no arrow to the right
  const sideOf = async x => { await page.mouse.move(x, 300, { steps: 3 }); return page.evaluate(() => { const st = document.querySelector('.blends .stage'); return (st.dataset.side ?? '') + ' ' + getComputedStyle(st).cursor.slice(0, 3) }) }
  const right6 = await sideOf(1400)
  await page.mouse.click(1400, 300); await shifted()
  const end6 = await sideOf(1410), far6 = (await at()).slide
  await sideOf(40); await page.mouse.click(40, 300); await shifted(); await page.mouse.move(720, 450)
  check(right6 === '1 url' && far6 === 2 && end6.startsWith(' ') && (await at()).slide === 1, `the blends' sides: at the right of the second blend the stage says "${right6}" (1 url: an arrow), a click there leads to slide ${far6 + 1} (3), where the right side says "${end6}" (nothing); a click at the left leads back to slide ${(await at()).slide + 1} (2)`)
  await wheel(400)
  now = await at()
  check(now.slide === 1 && now.y === 0, `the blends: a scroll of 400px, short of half way to the wood, rests on slide ${now.slide + 1} at ${now.y}`)
  const wood = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => {
    const q = s => document.querySelector(s), i = q('.intro'), c = getComputedStyle(i), cv = q('.jars'), a = cv.getBoundingClientRect(), o = q('.orbit').getBoundingClientRect()
    const pen = document.createElement('canvas').getContext('2d'); pen.canvas.width = pen.canvas.height = 1
    pen.drawImage(cv, (o.left - a.left + o.width / 2) / a.width * cv.width, (o.top - a.top + o.height / 2) / a.height * cv.height, 1, 1, 0, 0, 1, 1)
    done({ y: Math.round(scrollY), open: c.visibility === 'visible' && c.clipPath === 'none' && !i.inert, bar: getComputedStyle(q('.bar')).visibility, front: getComputedStyle(document.querySelectorAll('.slide .front')[1]).visibility,
      facts: [...i.querySelectorAll('h2, .facts li')].filter(el => el.checkVisibility({ checkOpacity: true }) && getComputedStyle(el).opacity > .9).length, jar: pen.getImageData(0, 0, 1, 1).data[3] })
  })))
  await flick(); await page.waitForTimeout(1600)       // the words about the jar rise when the wood has opened
  let trees = await wood()
  check(trees.y === 900 && trees.open && trees.bar === 'hidden' && trees.facts === 6 && trees.jar > 250 && (await at()).slide === -1, `a scroll past half way from the blends rests at ${trees.y}: the wood is ${trees.open ? 'open' : 'not open'}, the bar ${trees.bar}, ${trees.facts} of 6 lines about the jar are there, the middle of its ring has an alpha of ${trees.jar} of 255, and slide ${(await at()).slide + 1} can be reached (none should)`)
  // in its ring the jar is still in the hand (the field of plants, which lies over this stage as it comes up, once took the pointer from it)
  const hand = await page.evaluate(() => { const g = document.querySelector('.grab').getBoundingClientRect(), o = document.querySelector('.orbit').getBoundingClientRect(), x = g.left + g.width / 2, y = g.top + g.height / 2; return { takes: document.elementFromPoint(x, y)?.className, off: Math.round(Math.hypot(x - o.left - o.width / 2, y - o.top - o.height / 2)) } })
  check(hand.takes === 'grab' && hand.off < 60, `the jar in its ring: a hand at its middle takes ".${hand.takes}", and what takes the hand stands ${hand.off}px from the ring's middle`)
  // back at the first blend the wood is shut at once. What is in it leaves by transitions of its own, a fifth of a second long: with
  // no circle round it the wood once stood whole over the blend for that long, at every return to the top
  const flash = page.evaluate(() => new Promise(done => { const i = document.querySelector('.intro'), w = i.querySelector('.wood'); let bad = 0, n = 0, shut = false; const f = () => { if (i.style.clipPath) shut = true; else if (shut && getComputedStyle(w).visibility === 'visible') bad++; ++n < 200 ? requestAnimationFrame(f) : done(bad) }; f() }))
  await flick(-1); await page.waitForTimeout(400)
  check(!(await flash), `a scroll back from the wood: for ${await flash} of 200 frames the wood's picture was in sight with no circle round it after the circle had begun to shut (it should never be)`)
  trees = await wood()
  check(trees.y === 0 && (await at()).slide === 1 && !trees.open && trees.bar === 'visible' && trees.front === 'visible', `a scroll back from the wood rests at ${trees.y} on slide ${(await at()).slide + 1} (the second, which was on the stage): the wood is ${trees.open ? 'open' : 'shut'}, the bar ${trees.bar}, what stands before the jar ${trees.front}`)
  await page.locator('.bar .turn button').first().click(); await shifted()
  await to(0)
  // the jar is drawn: the middle of its place on the canvas is not empty
  const drawn = await page.evaluate(() => new Promise(done => requestAnimationFrame(() => {
    const cv = document.querySelector('.jars'), pen = document.createElement('canvas').getContext('2d'), a = cv.getBoundingClientRect(), b = document.querySelector('.spot').getBoundingClientRect()
    pen.canvas.width = pen.canvas.height = 1
    pen.drawImage(cv, (b.left - a.left + b.width / 2) / a.width * cv.width, (b.top - a.top + b.height / 2) / a.height * cv.height, 1, 1, 0, 0, 1, 1)
    done(pen.getImageData(0, 0, 1, 1).data[3])
  })))
  check(drawn > 250, `the jar: the middle of its place on the canvas has an alpha of ${drawn} of 255`)
  // the jar's size. The jar shown first is the one that stands on this stage nearest its own size, of those that at their own size are no
  // higher than half the stage (the tall jar once opened on a laptop and filled it: it is a large screen's). The page takes the three for
  // 4.9, 8 and 12.4 cm high (their outlines in tools/bake.py at the radius their weight of honey gives them) and a screen with a fine
  // pointer for a desk's, about 43 of its pixels to a centimetre (one without, and not a phone's, for a tablet's: about 52). Here the
  // three are measured as the canvas shows them, and of those that may be first the one whose height on the page is nearest its own, as a
  // ratio, must be the one the page opened with. A key brings another jar: taller or shorter, on the same
  // ground, and the weight, the price and the cups it makes follow (the shop's: 130 g CA$15, 260 g CA$22, 500 g CA$35; 15, 30 and 60 cups
  // at a heaping teaspoon each, as the page's own table of jars has it). On a narrow stage the keys stand with the price; on a wide one,
  // under the jar. The first jar is left standing: the checks of the lid and the label that follow are of its measures
  await fresh(); await page.waitForTimeout(1500)       // the higher eyes' pictures come after the first
  const column = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const cv = document.querySelector('.jars'), a = cv.getBoundingClientRect(), g = document.querySelector('.grab').getBoundingClientRect(), k = cv.height / a.height
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); pen.canvas.width = 1; pen.canvas.height = cv.height
    pen.drawImage(cv, Math.round((g.left + g.width / 2 - a.left) * k), 0, 1, cv.height, 0, 0, 1, cv.height)
    const d = pen.getImageData(0, 0, 1, cv.height).data, rows = []
    for (let y = 0; y < cv.height; y++) if (d[y * 4 + 3] > 250) rows.push(y)
    done({ top: Math.round(rows[0] / k), foot: Math.round(rows.at(-1) / k) })
  }))))
  const told = () => page.evaluate(() => `${document.querySelector('[data-sold]').textContent.replace(/\u00a0/g, ' ')}; ${document.querySelector('[data-makes]').textContent}; pressed ${[...document.querySelectorAll('.pick')].map(g => [...g.children].filter(b => b.ariaPressed === 'true').map(b => b.dataset.kind).join('+')).join()}`)
  // a key pressed: the page says the jar's weight once that jar's pictures have come (a jar already there asks the network for nothing: waiting for the network to fall still then waited for ever)
  const pick = async (g, where = '.bar') => { await page.locator(`${where} .pick button[data-kind="${g}"]`).click(); await page.waitForFunction(g => document.querySelector('[data-sold]').textContent.startsWith(g + '\u00a0'), g, { timeout: 20000 }); const v = page.viewportSize(); await page.mouse.move(v.width / 2, v.height / 2); await page.waitForTimeout(1500); let c = await column(); for (let i = 0; i < 24 && !(c.foot > c.top); i++) { await page.waitForTimeout(500); c = await column() } return c }      // drawn: where a browser draws in software the six-sided jar's first picture takes seconds   // the pointer tips the jar its way: it goes back to the middle before the jar is measured
  const keys = () => page.evaluate(() => ['.bar', '.act'].map(w => [...document.querySelectorAll(`${w} .pick button`)].filter(b => b.checkVisibility({ visibilityProperty: true })).length).join())
  check(await keys() === '4,0', `the keys for the jar's size at 1440: ${await keys()} can be seen under the jar and beside the price`)
  await page.mouse.move(720, 450); await page.waitForTimeout(1200)
  const first = await told(), small = await pick(130)
  check(await told() === '130 g, CA$15; ~15 cups; pressed 130,130,130,130', `the 130 g jar asked for: the page says "${await told()}"`)
  const more = await pick(260)
  check(await told() === '260 g, CA$22; ~30 cups; pressed 260,260,260,260', `the 260 g jar asked for: the page says "${await told()}"`)
  const big = await pick(500)
  check(await told() === '500 g, CA$35; ~60 cups; pressed 500,500,500,500', `the 500 g jar asked for: the page says "${await told()}"`)
  // each stands with its middle at the same height of the stage (they once stood on one ground, and the small ones sat low in it)
  const centre = j => (j.top + j.foot) / 2
  check(more.top < small.top - 10 && big.top < more.top - 10 && Math.max(Math.abs(centre(more) - centre(small)), Math.abs(centre(big) - centre(small))) < 16, `the three jars: their tops stand at ${small.top}, ${more.top}, ${big.top} down the stage (each should be higher), their feet at ${small.foot}, ${more.foot}, ${big.foot} (their middles at one height: ${[small, more, big].map(centre).join(', ')})`)
  const real = { 130: 4.9, 260: 8, 500: 12.4 }, cm = fine ? 43 : 52
  const due = (h, w) => Object.keys(real).filter(g => real[g] * cm <= h / 2 && (g !== '500' || h > w)).at(-1) ?? '130'      // the 500 g jar opens only a stage higher than wide
  const stood = high => Object.keys(real).map(g => `${high[g].foot - high[g].top}px high for ${real[g]} cm`).join(', ')
  const high = { 130: small, 260: more, 500: big }, nearest = due(900, 1440)
  // the jars stand in their true sizes beside each other: as high, one to another, as they are in the hand (each was once nearly as high as
  // the others, and the tall ones looked thin). What is measured is what the eye sees, lid's top and all, which differs a little by the
  // eye's height over each: a tenth is allowed
  const ratio = (a, b) => (a.foot - a.top) / (b.foot - b.top), true6 = [[more, 260], [big, 500]].map(([j, g]) => ratio(j, small) / (real[g] / real[130]))
  check(true6.every(v => v > .9 && v < 1.1), `the jars' sizes beside each other: the 260 g and 500 g jars stand ${ratio(more, small).toFixed(2)} and ${ratio(big, small).toFixed(2)} times as high as the 130 g jar; in the hand they are ${(real[260] / real[130]).toFixed(2)} and ${(real[500] / real[130]).toFixed(2)} times`)
  check(nearest !== '500' && first.startsWith(`${nearest} g, `) && first.endsWith(`pressed ${Array(4).fill(nearest).join()}`), `the jar shown first at 1440×900: the page opened saying "${first}"; the three stand ${stood(high)}, and at ${cm}px a centimetre the ${nearest} g jar is the largest of those no higher than half the stage at their own size (the 500 g jar, ${Math.round(real[500] * cm)}px at its own size, is not one of them, and opens no wide stage)`)
  // The 50 g jar is six-sided, and is drawn live (assets/hex.js), not put together from pictures: what draws it is asked for when its key
  // is first pressed and not before. It stands on the same ground, a little taller than the 130 g jar (5.25 cm to 4.9: the heights
  // assets/shot.js keeps) and no taller than a quarter more. It is sold only as one of three (highforest.ca/bundle-of-3-fr, read
  // 2026-12-07: three for CA$20), so the page says that, and while it stands each blend's way to the shop leads to the trio
  const hexes = () => fetched.filter(u => u.endsWith('/assets/hex.js')).length, leads = () => page.evaluate(() => [...document.querySelectorAll('.slide .act a.btn')].map(a => a.href.split('/').pop()).join())
  const unasked = hexes(), least = await pick(50)
  check(await told() === '50 g, CA$20 for the trio; ~6 cups; pressed 50,50,50,50', `the 50 g jar asked for: the page says "${await told()}"`)
  const rise = (least.foot - least.top) / (small.foot - small.top)
  check(hexes() >= 1 && hexes() - unasked <= 1 && rise > 1 && rise < 1.25 && Math.abs(centre(least) - centre(small)) < 16, `the 50 g jar: what draws it had been asked for ${unasked} times before its key was pressed (a desk's page reads the other sizes ahead once it is idle) and ${hexes()} after (at most one more); it stands from ${least.top} to ${least.foot} down the stage, ${rise.toFixed(2)} times as high as the 130 g jar (${small.top} to ${small.foot})`)
  check(await leads() === 'bundle-of-3-fr,bundle-of-3-fr,bundle-of-3-fr', `with the 50 g jar standing, the blends' ways to the shop lead to ${await leads()}`)
  const back = await pick(130)
  check(await leads() === 'sunshine-tea,soothing-berry-fr,grounding-rest-fr', `with the 130 g jar standing again, the blends' ways to the shop lead to ${await leads()}`)
  check(await told() === '130 g, CA$15; ~15 cups; pressed 130,130,130,130' && Math.abs(back.top - small.top) < 3, `the first jar asked for again: the page says "${await told()}", its top stands at ${back.top} (it stood at ${small.top})`)
  // the jar stands a little under the eye: above where a jar seen level ends (0.8 of a radius over its middle) there is lid, the top of it,
  // as far as 0.89 with the pointer level with the jar (measured 0.887; a pointer under the jar tips it a little further). It is looked for between the two.
  // A radius is 0.551 of the jar's height on the page (assets/shot.js), and the box that takes the hand is as wide as that height
  const look = (dx, dy, n = 0) => page.evaluate(([dx, dy, n]) => new Promise(done => requestAnimationFrame(() => {
    const cv = document.querySelector('.jars'), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), a = cv.getBoundingClientRect(), g = document.querySelector('.grab').getBoundingClientRect()
    const k = cv.width / a.width, r = g.width * .551, x = g.left + g.width / 2 - a.left + dx * r, y = g.top + g.height / 2 - a.top + dy * r
    pen.canvas.width = 2 * n + 1; pen.canvas.height = 1
    pen.drawImage(cv, (x - n * r * .05) * k, y * k, (2 * n + 1) * r * .05 * k, 1, 0, 0, 2 * n + 1, 1)
    done([...pen.getImageData(0, 0, 2 * n + 1, 1).data])
  })), [dx, dy, n])
  const lid = (await look(0, -.84))[3]
  check(lid > 200, `the jar at rest: 0.84 of a radius over its middle, where the top of its lid should show, the canvas has an alpha of ${lid} of 255`)
  // a hand takes the jar and draws it half round: as far as half its girth, for the glass under the hand goes as far as the hand, and let
  // go slowly, so the jar does not run on. Where the label's print was read its back then stands, with nothing printed on it. The reds
  // of a row tell the two apart: on the print they lie far apart (blue ground, yellow letters: 171 of 255, measured 2026-12-07), on
  // the back only as far as the light on it changes (30). Left alone the jar sways a little, and the print stays under the spot.
  // (This once held how far the row differed after a short turn, against the sway: both came to 5 to 17, and it failed when it pleased.)
  const print = row => { const red = row.filter((_, i) => i % 4 === 0); return Math.max(...red) - Math.min(...red) }
  const front = print(await look(0, .25, 12)), box = await page.locator('.grab').boundingBox(), level = box.y + box.height / 2, from = box.x + 16, half = Math.PI * box.width / 2
  await page.mouse.move(from, level); await page.mouse.down(); await page.mouse.move(from + half - 2, level, { steps: 24 }); await page.waitForTimeout(250); await page.mouse.move(from + half, level); await page.waitForTimeout(250); await page.mouse.up(); await page.waitForTimeout(600)
  const rear = print(await look(0, .25, 12))
  check(front > 100 && rear < 60, `the jar taken and drawn half round (${Math.round(half)}px): the reds of a row of its label lie ${rear} of 255 apart, where its plain back should stand (on its print, before: ${front})`)
  check((await at()).y === 0, `the jar turned by hand: the page stands at ${(await at()).y}, not where it was`)
  // a blend's count of terpenes opens a tip of them: the terpenes the atlas gives the blend, each a way to its page
  const sheets = await page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), out = []
    for (const key of ['sunshine', 'berry', 'rest']) {
      const want = terpenes.filter(t => t.blends.includes(key)).map(t => t.id).join(), rows = [...document.querySelectorAll(`#in-${key} .rows a`)]
      if (rows.map(a => a.getAttribute('href').split('/').at(-2)).join() !== want) out.push(`the tip of ${key} does not list ${want}`)
      for (const a of rows) if (!(await fetch(a.href)).ok) out.push(`no page at ${a.getAttribute('href')}`)
      const n = document.querySelector(`[popovertarget="in-${key}"]`).closest('.slide').querySelector('.seal b').textContent
      if (+n !== rows.length) out.push(`the seal of ${key} says ${n}, its tip has ${rows.length}`)
    }
    return out.join('; ')
  })
  check(!sheets, `the tips of terpenes: ${sheets}`)
  // The tip lies beside what opened it, 14px off, on a dark ground, inside the window and under the bar, and the page behind it is as it
  // was (it was once a white sheet in the middle of a dimmed page). Escape takes it away and leaves the seal with the keyboard; its own
  // key takes it away, and the seal pressed again, and a page that moves
  const open = () => page.evaluate(() => [...document.querySelectorAll('.tip')].filter(el => el.matches(':popover-open')).map(el => el.id).join())
  const laid = (tip, by) => page.evaluate(([tip, by]) => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
    const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const t = document.querySelector(tip), r = t.getBoundingClientRect(), s = document.querySelector(by).getBoundingClientRect(), bar = document.querySelector('.mast').getBoundingClientRect().bottom
    return { side: t.dataset.side, gap: Math.round(Math.max(s.left - r.right, r.left - s.right, s.top - r.bottom, r.top - s.bottom)), inside: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.top >= bar - 1 && r.bottom <= innerHeight,
      ground: +lum(rgb(getComputedStyle(t).backgroundColor)).toFixed(3), veil: rgb(getComputedStyle(t, '::backdrop').backgroundColor)[3] }
  }, [tip, by])
  const beside = t => ['left', 'right', 'over', 'under'].includes(t.side) && t.gap >= 8 && t.gap <= 24 && t.inside && t.ground < .1 && !t.veil
  const lies = t => `it lies ${t.side === 'on' ? 'on' : `${t.side}, ${t.gap}px from`} what opened it, ${t.inside ? 'inside' : 'not inside'} the window under the bar; its ground has a luminance of ${t.ground} (dark is under 0.1), and the page behind it is veiled by ${t.veil} of 255`
  const seal = page.locator('.slide.sun .seal'), has = el => el.evaluate(el => el === document.activeElement), press = async () => { await seal.click(); await page.waitForTimeout(500) }
  await seal.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  check(await open() === 'in-sunshine', `the seal of the first blend, pressed: the tips open are "${await open()}"`)
  let tip = await laid('#in-sunshine', '.slide.sun .seal')
  check(beside(tip), `the tip of the first blend's terpenes: ${lies(tip)}`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  check(await open() === '' && await has(seal), `Escape with a tip open: the tips open are "${await open()}", and the seal ${await has(seal) ? 'has' : 'has not'} the keyboard`)
  await press(); await page.locator('#in-sunshine .shut').click(); await page.waitForTimeout(400)
  check(await open() === '', `a tip's own key, pressed: the tips open are "${await open()}"`)
  await press(); await press()
  check(await open() === '', `a seal pressed with its tip open: the tips open are "${await open()}"`)
  // a page that settles by a few pixels, or the last word of a scroll that ended before the press, is not a page that has moved (a key
  // pressed straight after it was scrolled to once lost its tip at once): 5px keep the tip, a scroll on to the next slide takes it
  await press(); await page.evaluate(() => scrollBy(0, 5)); await page.waitForTimeout(400)
  check(await open() === 'in-sunshine', `a tip open and the page moved 5px: the tips open are "${await open()}"`)
  await flick()
  check(await open() === '' && (await at()).y === 900, `a scroll with a tip open: the tips open are "${await open()}", the page rests at ${(await at()).y} (in the wood, at 900)`)
  // On a wide stage the words of every blend begin at one height, so the page's first line stands still over them as the blends pass
  // (it moved up and down with each blend's own middle, and was asked to stand): the height at which the tallest of the three, with
  // that line, has the stage's middle. The two figures, the reviews' score and the shops, stand at the stage's foot over the keys. A
  // stage too low for all of it lets go of the blends' notes, all three alike, and of the figures after: the words are never set over
  // the figures or the keys, nor the first line under the bar.
  for (const [w, h] of [[1440, 900], [1100, 700]]) {
    await fresh(w, h)
    const stood = []
    for (const n of [0, 1, 2]) {
      if (n) { await page.locator('.bar .turn button').last().click(); await shifted() }
      stood.push(await page.evaluate(n => { const c = document.querySelectorAll('.slide .copy')[n], r = e => e.getBoundingClientRect(), h2 = r(c.querySelector('h2')), h1 = r(document.querySelector('.blends h1')), bar = r(document.querySelector('.bar')), proof = c.querySelector('.proof'), shown = !!proof.offsetParent, act = r(c.querySelector('.act'))
        return { line: Math.round(h1.top), head: Math.round(h2.top), off: Math.round((h1.top + act.bottom) / 2 - innerHeight / 2), first: Math.round(h2.top - h1.bottom), top: Math.round(h1.top - r(document.querySelector('.mast')).bottom), shown, room: shown ? Math.round(r(proof).top - act.bottom) : 99, foot: Math.round(bar.top - (shown ? r(proof) : act).bottom), notes: !!c.querySelector('.chips').offsetParent } }, n))
    }
    const still = new Set(stood.map(m => m.line)).size === 1 && new Set(stood.map(m => m.head)).size === 1 && new Set(stood.map(m => `${m.shown}${m.notes}`)).size === 1, tallest = Math.max(...stood.map(m => m.off))
    check(still && stood.every(m => m.first >= 4 && m.first <= 40 && m.top >= 0 && m.room >= 12 && m.foot >= 8 && (m.shown ? m.foot <= 60 : !m.notes)) && (h < 900 || Math.abs(tallest) <= 14 && stood[0].shown && stood[0].notes), `the blends' words at ${w}×${h}: the page's first line stands at ${stood.map(m => m.line).join(', ')}px and the headings begin at ${stood.map(m => m.head).join(', ')}px (one height each, for the three); the middle of the tallest with the first line is ${tallest}px from the stage's (within 14 at 1440×900, where all of it has room); the line ends ${stood.map(m => m.first).join(', ')}px over the heading and begins ${stood.map(m => m.top).join(', ')}px under the bar; the two figures are ${stood[0].shown ? `shown, ${stood.map(m => m.room).join(', ')}px under the button and ${stood.map(m => m.foot).join(', ')}px over the keys` : `let go of (the notes ${stood[0].notes ? 'are still shown: they go first' : 'too'})`}`)
  }
  // A pass that has ended stays ended: the jar, read from its canvas at every frame through a pass and after it, shows no frame unlike
  // both its neighbours while they are like each other. (The jar's angle was counted from the blend it had left, and sprang back a whole
  // turn the moment a pass ended: where the jar is drawn from its pictures, the picture of that frame was taken as of a jar swept
  // through the turn, its label smeared round. Where the jar is a model drawn live, nothing is smeared, and nothing showed.)
  await fresh(1440, 900)
  for (const d of [1, 1, -1, -1]) {
    const flash = await page.evaluate(d => new Promise(done => {
      const cv = document.querySelector('.jars'), pen = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }).getContext('2d', { willReadFrequently: true }), seen = [], t0 = performance.now()
      const far = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length }
      const look = () => {
        pen.clearRect(0, 0, 64, 64); pen.drawImage(cv, cv.width * .38, cv.height * .22, cv.width * .24, cv.height * .56, 0, 0, 64, 64); seen.push([performance.now() - t0, pen.getImageData(0, 0, 64, 64).data])
        if (performance.now() - t0 < 2200) return requestAnimationFrame(look)
        const out = []
        for (let i = 1; i < seen.length - 1; i++) { const a = far(seen[i][1], seen[i - 1][1]), b = far(seen[i][1], seen[i + 1][1]), c = far(seen[i - 1][1], seen[i + 1][1]); if (Math.min(a, b) > 4 && Math.min(a, b) > 3 * c + 2) out.push(`${Math.round(seen[i][0])} ms: ${a.toFixed(1)} and ${b.toFixed(1)} from its neighbours, they ${c.toFixed(1)} from each other`) }
        done({ frames: seen.length, out })
      }
      document.querySelectorAll('.bar .turn button')[d > 0 ? 1 : 0].click(); requestAnimationFrame(look)
    }), d)
    check(flash.frames > 5 && !flash.out.length, `a blend passed ${d > 0 ? 'on' : 'back'}: of ${flash.frames} frames of the jar, ${flash.out.length} flash (${flash.out.join('; ') || 'none'})`)
    await page.waitForTimeout(400)
  }
  // a wide stage, however large, opens with the 260 g jar (the 500 g jar once opened a large one, and was too much to open with); a
  // stage higher than wide that has the room opens with the 500 g jar (with a fine pointer; without, a centimetre is more pixels)
  await fresh(1920, 1200); await page.waitForTimeout(1500)
  const wideFirst = await told()
  check(wideFirst.startsWith(`${due(1200, 1920)} g, `) && due(1200, 1920) === '260', `the jar shown first at 1920×1200: the page opened saying "${wideFirst}" (the ${due(1200, 1920)} g jar is due)`)
  await fresh(1080, 1920); await page.waitForTimeout(1500)
  const upright = await told()
  check(upright.startsWith(`${due(1920, 1080)} g, `) && (!fine || due(1920, 1080) === '500'), `the jar shown first at 1080×1920: the page opened saying "${upright}" (the ${due(1920, 1080)} g jar is due)`)

  // 2. The field of plants. It comes up over the wood, the nearer plants faster, and under its sentence it rises by the clock: the plants
  //    pass under the words, what leaves over the top comes in again from under, and every part of the stage holds plants (one part of
  //    twelve may be bare for a moment). The eleven that are a terpene's own lead to the eleven pages of the atlas, each of which is
  //    there; those in sight are large enough for a finger (one going round is out of sight for a few seconds: watched for a
  //    minute at five sizes of window, 2026-12-07, never more than four of the eleven at once; six would be a fault). A flick dives to the first kind, at a lemon that was in sight when the dive began; a second goes to the next, one back
  //    returns.
  //    Under each terpene stand the jars that carry it: the same jars the atlas gives it (atlas/data.mjs), each naming that jar's page in
  //    the shop. A jar pressed does not go there: it opens a tip that says which blend it is, and the way to the shop is from the tip.
  //    A kind's words stand with its plants, well before they come to rest, and nothing brings them in. The list at the side leads.
  //    After the last kind the jars come up open in the row, and as they come the clock takes the plants down into them from
  //    over the stage: none stands lower than the jars' feet, and early on many are still in the upper half. Each lid then comes down,
  //    sits a little high on its thread, and is turned down the rest of the way. A scroll that goes back takes nothing out of the jars again.
  await fresh()
  const F = await top('.field')
  // The scroll passes the field by: under the wood, its sentence, the jars. The kinds one by one are to its side (they were six windows
  // of the scroll's way, and the page was long)
  // (the sentence a window in; then a stretch of 1.6 windows in which the kinds go into the jars as the scroll goes, where the scroll is
  // left where the hand leaves it; the jars at its end)
  const JARS = F + 900 + 1440
  check(await top('.cup') - F === 3240, `the field is ${await top('.cup') - F}px long at 900 a window: 3.6 windows are 3240`)
  await to(F + 900); await page.waitForTimeout(600)
  const field = () => page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), st = document.querySelector('.field .stage'), s = st.getBoundingClientRect(), out = []
    const seen = [...st.querySelectorAll('.step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden').map(el => el.getBoundingClientRect())
    const [cols, rows] = s.width > s.height ? [4, 3] : [3, 4], cells = Array(cols * rows).fill(0)
    for (const r of seen) { const cx = (r.left + r.width / 2 - s.left) / s.width, cy = (r.top + r.height / 2 - s.top) / s.height; if (cx >= 0 && cx < 1 && cy >= 0 && cy < 1) cells[Math.floor(cy * rows) * cols + Math.floor(cx * cols)]++ }
    const bare = cells.filter(n => !n).length
    if (bare > 1) out.push(`of ${cols * rows} parts of the stage ${bare} hold no plant (${cells.join(' ')})`)
    const links = [...st.querySelectorAll('a.bit')], id = a => a.getAttribute('href').split('/').at(-2)
    if (links.map(id).sort().join() !== terpenes.map(t => t.id).sort().join()) out.push(`the plants that are links lead to ${links.map(id).join()}`)
    const away = []
    for (const a of links) {
      const r = a.getBoundingClientRect()
      if (getComputedStyle(a).visibility === 'hidden' || r.right < s.left + 20 || r.left > s.right - 20 || r.bottom < s.top + 20 || r.top > s.bottom - 20) away.push(id(a))
      else if (r.width < 44 || r.height < 44) out.push(`${id(a)} is ${Math.round(r.width)}×${Math.round(r.height)} to the finger`)
      if (!(await fetch(a.href)).ok) out.push(`no page at ${a.getAttribute('href')}`)
    }
    if (away.length > 5) out.push(`${away.length} of the ${links.length} plants that are links are out of sight at once (${away.join()})`)
    return out.join('; ')
  })
  let whole = await field()
  const stands = await page.evaluate(() => { const st = document.querySelector('.field .stage'); return { paper: +st.style.getPropertyValue('--in'), words: +getComputedStyle(st.querySelector('.say')).opacity, hand: st.style.pointerEvents, veil: getComputedStyle(st, '::after').content } })
  check(!whole && (await at()).step === -1, `the field, come up: ${whole || 'a step is named before the scroll has dived'}`)
  // The sentence that says what terpenes are stands in the wood, under the jar in its ring (it stood over the jar), and leads to the
  // atlas; the field's heading says the same first sentence
  const sentence = await page.evaluate(() => { const text = el => el.textContent.replace(/\s+/g, ' ').trim(), lede = document.querySelector('.intro .lede'), head = document.querySelector('.say h2'); return { lede: text(lede), atlas: lede.querySelector('a')?.getAttribute('href'), head: text(head) } })
  check(sentence.lede === 'Terpenes are what make a lemon smell of lemon and a fir smell of fir. Blended into Quebec honey, they turn one spoon into a cupful of scent. The terpene atlas names each one.' && sentence.atlas === 'botanical-terpenes/' && sentence.lede.startsWith(sentence.head), `the sentence in the wood reads "${sentence.lede}" and leads to ${sentence.atlas}; the field's heading reads "${sentence.head}"`)
  check(stands.paper === 1 && stands.words === 1 && stands.hand === '', `the field, come up: its ground stands at ${stands.paper}, its sentence at ${stands.words}, and a hand reaches ${stands.hand === 'none' ? 'through it' : 'it'}`)
  check(stands.veil === 'none', `the field, come up: over its plants lies ${stands.veil} (nothing should: a ground was once faded in behind the list of names, and the plants are to be seen there)`)
  // where each plant of the first kind stands, for those in sight: how near it is, and how far down the window
  const height = () => page.evaluate(() => [...document.querySelectorAll('.field .step:first-of-type .bit')].map(el => { const r = el.getBoundingClientRect(); return [+el.style.getPropertyValue('--z'), getComputedStyle(el).visibility === 'hidden' ? null : r.top + r.height / 2] }))
  // the field rises by the clock: at rest under its sentence, its plants stand higher a second and a half later, by 0.02 of the stage a
  // second (the page's RISE: 27px here; a browser that draws few frames a second rises less, the page counting a tenth of a second
  // to a frame at the most). One that has gone round in between is left out
  const before = await height()
  await page.waitForTimeout(1500)
  const there = await height(), rose = before.map(([, y], i) => y === null || there[i][1] === null ? null : y - there[i][1]).filter(d => d !== null && Math.abs(d) < 450).sort((a, b) => a - b)
  check(rose.length > 2 && rose[0] > 4 && rose.at(-1) < 70, `the field at rest under its sentence, a second and a half on: its first kind's plants have risen ${rose.map(Math.round).join(', ')}px (about 27 at full pace)`)
  await hold(F + 675)
  const under = await page.evaluate(() => { const st = document.querySelector('.field .stage'); return { paper: +st.style.getPropertyValue('--in'), hand: st.style.pointerEvents } })
  const coming = (await height()).map(([z, y], i) => [z, y === null || there[i][1] === null ? null : y - there[i][1]]).filter(([, d]) => d !== null && d > -250 && d < 700).sort((a, b) => a[0] - b[0])      // one that has gone round in between is left out
  check(coming.length > 2 && coming.every(([, d]) => d > 20) && coming.at(-1)[1] > coming[0][1] + 40, `the field a quarter of a window before it has come up: its first kind's plants stand ${coming.map(([z, d]) => Math.round(d)).join(', ')}px lower (farthest first), which should be lower, and the nearest lowest`)
  check(under.hand === 'none', `the field on its way up: a hand reaches ${under.hand === 'none' ? 'through it' : 'it, not what is under it'}`)
  // the dive is made at a lemon that is in sight as it begins. The other kinds go by as a picture that grows about one point, and that
  // point is the lemon: held at two places early in the dive, the other kinds' plants are fitted as the first place's grown s times and
  // moved by t (least squares), and one plant of the first kind must have gone the same way, within half a pixel, from a place well inside
  // the stage. A plant's place is read as the page sets it, to a tenth of a pixel from the middle of the stage: where it is seen it also
  // drifts a few pixels by the clock, each plant in its own time, which is not the dive's doing (held against that, the lemon stood up to
  // 3px off the others' way, and the check failed one run in several). A browser gives back "+ -12.3px" as "- 12.3px"
  // The key under the sentence is pressed and the dive watched frame by frame; the two moments are taken where the first kind's plants,
  // which grow as the eye nears them, have a sixteenth and a third of their growing behind them (the other kinds are gone before it has half)
  //     The page's clock is slowed twentyfold while this is measured, and (above) not held back after a long frame: the dive takes
  //     0.9 s, which a runner that draws in software passes in five frames, the other kinds gone before the second look. (It failed
  //     there with no plants to compare; slowed only sevenfold, the runner's long frames held the tween back until the measure gave up.)
  await free(); await to(F + 900); await page.waitForTimeout(400)
  const [dive1, dive2] = await page.evaluate(() => new Promise(done => {
    gsap.globalTimeline.timeScale(.05)
    const spots = () => [...document.querySelectorAll('.field .step:not(:last-of-type)')].map(st => [...st.querySelectorAll('.bit')].map(el => { const at = [...el.style.translate.matchAll(/-50% ([+-]) (-?[\d.]+)px/g)].map(m => (m[1] === '-' ? -1 : 1) * m[2]); return getComputedStyle(el).visibility === 'hidden' || at.length !== 2 ? null : at }))
    const lemon = [...document.querySelectorAll('.field .step:first-of-type .bit')], small = Math.min(...lemon.map(el => +el.style.scale || 1)), near = () => (Math.max(...lemon.map(el => +el.style.scale || 0)) - small) / (1 - small), got = [], t0 = performance.now()
    const look = () => { if (near() > (got.length ? .3 : .06)) got.push(spots()); got.length === 2 || performance.now() - t0 > 45000 ? (gsap.globalTimeline.timeScale(1), done(got.length === 2 ? got : [spots(), spots()])) : requestAnimationFrame(look) }
    document.querySelector('.explore').click(); look()
  }))
  const pairs = dive1.slice(1).flatMap((kind, k) => kind.map((a, j) => [a, dive2[k + 1][j]])).filter(([a, b]) => a && b), mean = i => [0, 1].map(d => pairs.reduce((sum, q) => sum + q[i][d], 0) / pairs.length), m1 = mean(0), m2 = mean(1)
  const grown = pairs.reduce((sum, [a, b]) => sum + (a[0] - m1[0]) * (b[0] - m2[0]) + (a[1] - m1[1]) * (b[1] - m2[1]), 0) / pairs.reduce((sum, [a]) => sum + (a[0] - m1[0]) ** 2 + (a[1] - m1[1]) ** 2, 0)
  const led = dive1[0].map((a, j) => [a, dive2[0][j]]).filter(([a, b]) => a && b).map(([a, b]) => [Math.hypot(b[0] - (m2[0] + grown * (a[0] - m1[0])), b[1] - (m2[1] + grown * (a[1] - m1[1]))), a]).sort((a, b) => a[0] - b[0])[0]
  check(pairs.length > 8 && grown > 1.05 && led && led[0] < .5 && Math.abs(led[1][0]) < 1440 * .45 && Math.abs(led[1][1]) < 900 * .45, `the dive: ${pairs.length} plants of the other kinds grow ${grown.toFixed(2)} times about a point; the lemon nearest to going that way is ${led ? led[0].toFixed(2) : '?'}px off it, and stood ${led ? led[1].map(Math.round).join(', ') : '?'} from the middle of the stage as the dive began`)
  // a kind asked for has come: the step whose words stand has not changed for half a second
  const toured = async () => { let was, n = 0; do { was = (await at()).step; await page.waitForTimeout(600); n++ } while ((await at()).step !== was && n < 12); await page.waitForTimeout(900) }
  await toured()
  now = await at()
  check(now.step === 0 && now.mark === 0 && now.y === F + 1800 && await top('.cup') - F === 3240 + 900 + 5 * 540, `the key at the foot of the field: step ${now.step + 1} is named, the list at the side marks ${now.mark + 1}, the page stands ${now.y - F}px into the field (1800: the first kind, a window on from the sentence), and the field is ${await top('.cup') - F}px long (the kinds are unfolded into it: a window to the first and 540px to each of the next five)`)
  // the scroll goes through all of them: two scrolls on, two kinds on; one back, one back
  const through = []
  await flick(); through.push((await at()).step); await flick(); through.push((await at()).step); await flick(-1); through.push((await at()).step)
  await page.locator('.index button').first().click(); await toured()
  check(through.join() === '1,2,1' && (await at()).step === 0, `the kinds, by the scroll: two scrolls on and one back rest on steps ${through.map(n => n + 1).join(', ')} (2, 3, 2 are due); the list's first name leads back to step ${(await at()).step + 1}`)
  // from kind to kind, sideways: the round keys, a wheel turned sideways, the arrow keys; the key back from the first kind, and Escape, return to the whole field
  const steps6 = []
  await page.locator('.tour button').last().click(); await toured(); steps6.push((await at()).step)
  await page.locator('.tour button').first().click(); await toured(); steps6.push((await at()).step)
  sent++; await page.mouse.wheel(120, 0); await toured(); steps6.push((await at()).step)
  await page.keyboard.press('ArrowLeft'); await toured(); steps6.push((await at()).step)
  await page.locator('.tour button').first().click(); await toured(); steps6.push((await at()).step)
  await page.locator('.index button').nth(1).click(); await toured(); steps6.push(`${(await at()).step}/${(await at()).mark}`)
  await page.keyboard.press('Escape'); await toured(); steps6.push((await at()).step)
  check(steps6.join() === '1,0,1,0,-1,1/1,-1' && (await at()).y === F + 900 && await page.locator('.index button').count() === 6, `the kinds, sideways (the key on, the key back, a wheel turned right, the left arrow, the key back, the second name of the list, Escape): steps ${steps6.join(', ')} (1, 0, 1, 0, -1, 1/1, -1 are due, counted from 0, -1 the whole field), the page ${(await at()).y - F}px into the field; the list has ${await page.locator('.index button').count()} names (the six kinds)`)
  // under the sentence the foot of the stage counts none of six and shows the two round keys, the one back not to be pressed: it leads
  // nowhere, and the one on leads to the first kind (the terpenes lie to the side, and nothing said so)
  const full6 = await page.evaluate(() => { const ims = [...document.querySelectorAll('.field .step:not(:last-of-type) img')].filter(i => i.src.includes('/assets/plants/')); return `${ims.filter(i => !i.src.includes('/plants/s/')).length} of ${ims.length}` })
  check(/^(\d+) of \1$/.test(full6), `the field's plants once the terpenes are unfolded: ${full6} are the full pictures (a kind that has the stage shows them large)`)
  const foot6 = await page.evaluate(() => { const t = document.querySelector('.field .tally'), [b, o] = document.querySelectorAll('.tour button'); return [t.checkVisibility({ visibilityProperty: true }) && t.textContent.replace(/\s+/g, ' ').trim(), getComputedStyle(b).visibility, b.ariaDisabled, o.ariaDisabled, document.querySelectorAll('.field .tally .ticks li[data-on]').length].join() })
  await page.locator('.tour button').first().click({ force: true }); await page.waitForTimeout(900)
  const nowhere6 = (await at()).y - F
  await page.locator('.tour button').last().click(); await toured()
  const counted6 = await page.evaluate(() => document.querySelector('.field .tally').textContent.replace(/\s+/g, ' ').trim() + ' ' + [...document.querySelectorAll('.field .tally .ticks li')].findIndex(l => l.hasAttribute('data-on')))
  check(foot6 === '00 / 06,visible,true,false,0' && nowhere6 === 900 && (await at()).step === 0 && counted6 === '01 / 06 0', `the field's foot under the sentence: count, key back, its disabled word, the key on's, ticks lit stand as ${foot6} (00 / 06,visible,true,false,0); the key back pressed, the page stands ${nowhere6}px into the field (900: nowhere to go); the key on leads to step ${(await at()).step + 1} (1), where the count reads "${counted6}" (01 / 06 0)`)
  await page.keyboard.press('Escape'); await toured()
  // the key at the foot of the field pressed as the scroll stops, and held a third of a second (a hand that was scrolling a moment ago):
  // the page goes to the first kind. (A scroll's end is not said while a key is down; kept back, it was heard as the kinds were
  // unfolded and folded them away again, and the page went on to the jars)
  const key6 = await page.locator('.field .explore').boundingBox()
  await page.mouse.move(key6.x + key6.width / 2, key6.y + key6.height / 2)
  await page.evaluate(y => new Promise(done => { scrollTo(0, y - 1); requestAnimationFrame(() => requestAnimationFrame(() => { scrollTo(0, y); requestAnimationFrame(() => requestAnimationFrame(done)) })) }), F + 900)
  await page.mouse.down(); await page.waitForTimeout(350); await page.mouse.up(); await toured()
  check((await at()).step === 0 && (await at()).y === F + 1800, `the key at the foot of the field, pressed as the scroll stops and held: step ${(await at()).step + 1} is named (1) and the page stands ${(await at()).y - F}px into the field (1800: the first kind; further on are the jars)`)
  await page.keyboard.press('Escape'); await toured()
  // a plant of the whole field leads to its kind, and there it opens its dossier
  await page.evaluate(() => { const st = document.querySelector('.field .stage').getBoundingClientRect(); [...document.querySelectorAll('.field .step:nth-of-type(4) a.bit')].find(a => { const r = a.getBoundingClientRect(); return getComputedStyle(a).visibility !== 'hidden' && r.left > st.left + 40 && r.right < st.right - 40 && r.top > st.top + 80 && r.bottom < st.bottom - 40 })?.click() })
  await toured()
  check((await at()).step === 3, `a plant of the fourth kind pressed in the whole field: step ${(await at()).step + 1} is named`)
  await page.locator('.index button').first().click(); await toured()
  const carried = await page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), shop = { sunshine: 'sunshine-tea', berry: 'soothing-berry-fr', rest: 'grounding-rest-fr' }, out = []
    const id = a => a.getAttribute('href').split('/').at(-2)
    const rows = Object.fromEntries([...document.querySelectorAll('.carry li:not(.key)')].map(li => [id(li.querySelector('.terp')), [...li.querySelectorAll('a.pot')].map(a => a.href.split('/').pop()).join()]))
    for (const t of terpenes) { const want = t.blends.map(b => shop[b]).join(); if (rows[t.id] !== want) out.push(`${t.id} is given ${rows[t.id] ?? 'no row'}, the atlas says ${want}`) }
    return out.join('; ')
  })
  check(!carried, `the terpenes and their jars: ${carried}`)
  // a jar beside a terpene's name does not lead out of the page at a press (it once did): it opens a tip that says which blend the jar
  // is, that the terpene is one of so many in it, as the blend's own tip counts them, and that the amounts are not published (the shop
  // gives none); the way to the shop is from there and has the keyboard. Escape gives the keyboard back to the jar; the jar pressed
  // again takes the tip away, and so does a page that moves
  const pot = page.locator('.step[data-on] a.pot').first(), here = page.url()
  await pot.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  const says = await page.evaluate(() => {
    const t = document.querySelector('#in-jar'), p = document.querySelector('.step[data-on] a.pot'), text = el => el.textContent.replace(/\s+/g, ' ').trim()
    const key = { 'sunshine-tea': 'sunshine', 'soothing-berry-fr': 'berry', 'grounding-rest-fr': 'rest' }[new URL(p.href).pathname.split('/').pop()], blend = text(p.querySelector('span'))
    return { said: text(t), due: `${text(p.closest('li').querySelector('.terp'))} is in ${blend} One of the ${document.querySelectorAll(`#in-${key} .rows a`).length} terpenes in this blend, added as a flavouring. The amounts are not published. Shop ${blend}`, way: t.querySelector('a.btn').href === p.href, held: document.activeElement === t.querySelector('a.btn') }
  })
  check(await open() === 'in-jar' && page.url() === here && says.said === says.due && says.way && says.held, `a terpene's jar, pressed: the tips open are "${await open()}" and the page is at ${page.url() === here ? 'its place' : page.url()}; the tip says "${says.said}" (it should say "${says.due}"), its key ${says.way ? 'leads' : 'does not lead'} where the jar did and ${says.held ? 'has' : 'has not'} the keyboard`)
  tip = await laid('#in-jar', '.step[data-on] a.pot')
  check(beside(tip), `the tip of a terpene's jar: ${lies(tip)}`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  check(await open() === '' && await has(pot), `Escape with a jar's tip open: the tips open are "${await open()}", and the jar ${await has(pot) ? 'has' : 'has not'} the keyboard`)
  await pot.click(); await page.waitForTimeout(500)
  const once = await open()
  await pot.click(); await page.waitForTimeout(500)
  check(once === 'in-jar' && await open() === '', `a terpene's jar pressed, and pressed again: the tips open are "${once}", then "${await open()}"`)
  await pot.click(); await page.waitForTimeout(500); await flick()
  check(await open() === '' && (await at()).step === 1, `a scroll with a jar's tip open: the tips open are "${await open()}", the page rests on step ${(await at()).step + 1} (the next kind)`)
  await to(F + 900); await page.waitForTimeout(600)
  check((await at()).step === -1 && (await at()).mark === -1, `back under the sentence: step ${(await at()).step + 1} is named and the list marks ${(await at()).mark + 1} (none: the whole field)`)
  // a kind's words stand whole with its step, and nothing brings them in
  const words = () => page.evaluate(() => { const c = document.querySelector('.step[data-on] .copy'); return c ? [[...document.querySelectorAll('.step')].indexOf(c.parentElement), ...[c, ...c.querySelectorAll('h3, .carry li')].map(el => `${+(+getComputedStyle(el).opacity).toFixed(2)} ${getComputedStyle(el).translate} ${getComputedStyle(el).transform}`)] : [-1] })
  await page.locator('.index button').nth(1).click(); await toured()
  const soon = await words()
  check(soon[0] === 1 && soon.slice(1).every(w => w === '1 none none'), `the second kind asked for: the words of step ${soon[0] + 1} stand, as ${[...new Set(soon.slice(1))].join(' | ')}`)
  await page.keyboard.press('Escape'); await toured()
  const falling = () => page.evaluate(() => {
    const st = document.querySelector('.field .stage'), s = st.getBoundingClientRect(), trio = st.querySelector('.trio'), figs = [...trio.querySelectorAll('figure')].map(el => el.getBoundingClientRect())
    const ys = [...st.querySelectorAll('.step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden').map(el => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2 - s.top) / s.height })
    return { falls: [...st.querySelectorAll('.step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden' && +el.style.scale < .9).length, lids: [...st.querySelectorAll('.trio .lid')].map(el => +(+getComputedStyle(el).opacity).toFixed(2)).join(), jars: figs.every(r => r.top > s.top && r.bottom < s.bottom && r.left >= s.left && r.right <= s.right), feet: Math.max(...figs.map(r => (r.bottom - s.top) / s.height)), flying: ys.length, lowest: Math.max(...ys), high: ys.filter(y => y < .5).length }
  })
  // The pour, on a page whose terpenes have not been asked for: the scroll goes from the sentence into the jars, which come up slowly,
  // and the field's plants go into them with it, all the way of the jars' coming: every plant sets out as the jars begin to come and
  // is on its way until it goes in, kind after kind, the last as the jars come to stand. (They went kind by kind, and those whose turn
  // had not come stood in the ground while the jars came up over them; before that they went by the clock.) 6% of the way nothing is
  // named and the field is whole. A third of the way most plants are on their way, drawn smaller than in the field, none lies under a
  // jar's rim where the jar would stand over it, no lid has come, and a second and a half on every plant is where it was: the scroll
  // moves them, and nothing else. Half way fewer are left in sight, terpenes are named, and the jars stand whole on the stage
  const pour6 = fetched.length
  await fresh(); await to(F + 900); await page.waitForTimeout(500)
  const named = () => page.evaluate(() => [...document.querySelectorAll('.jarful a')].filter(a => +getComputedStyle(a).opacity > .95 && a.checkVisibility({ checkOpacity: true, visibilityProperty: true })).length)
  await hold(F + 900 + 86); await page.waitForTimeout(400)
  let fall = await falling()
  const sown6 = fall.flying
  // a page whose terpenes have not been unfolded shows its plants from their small pictures (assets/plants/s): the full ones, 1.9 MB of
  // them, are for a kind that has the stage
  const sized6 = await page.evaluate(() => { const ims = [...document.querySelectorAll('.field .step:not(:last-of-type) img')].filter(i => i.src.includes('/assets/plants/')); return `${ims.filter(i => i.src.includes('/plants/s/')).length} of ${ims.length}` })
  check(/^(\d+) of \1$/.test(sized6) && fetched.slice(pour6).every(u => !/\/assets\/plants\/[a-z0-9-]+\.webp$/.test(u)), `the field's plants on a page not unfolded: ${sized6} are the small pictures, and ${fetched.slice(pour6).filter(u => /\/assets\/plants\/[a-z0-9-]+\.webp$/.test(u)).length} full ones have been asked for (none should)`)
  check(fall.lids === '0,0,0' && await named() === 0 && sown6 > 20, `the pour 6% of its way: the lids stand at ${fall.lids}, ${await named()} terpenes are named under the jars (none should be yet), ${sown6} plants of the field are in sight (none should have left it)`)
  const placed = () => page.evaluate(() => [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].map(el => getComputedStyle(el).visibility === 'hidden' ? '' : el.style.translate).join('|'))
  const going7 = () => page.evaluate(() => [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden' && +el.style.scale < .385).length)
  await page.evaluate(y => { clearInterval(self.held); scrollTo(0, y) }, F + 900 + 475); await page.waitForTimeout(1500)
  fall = await falling()
  const third6 = await going7(), some = await named(), was6 = await placed()
  // a plant that is still in sight is over its jar's mouth or beside the jars, not under a rim with a jar standing over it
  const under7 = await page.evaluate(() => { const jars = [...document.querySelectorAll('.field .trio:not(.fore) figure')].map(f => f.getBoundingClientRect())
    return [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].filter(el => { if (getComputedStyle(el).visibility === 'hidden' || +getComputedStyle(el).opacity < .5) return false; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return jars.some(j => x > j.left + j.width * .2 && x < j.right - j.width * .2 && y > j.top + j.height * .45 && y < j.bottom) }).length })
  await page.waitForTimeout(1500)
  check(fall.lids === '0,0,0' && third6 > 20 && !under7 && some < 22 && await placed() === was6 && (await at()).y === F + 900 + 475, `the pour a third of its way: ${third6} plants are on their way into the jars (drawn smaller than in the field; most of them should be), ${under7} stand under a jar's rim within its picture (none should: a jar does not come up over a plant), the lids at ${fall.lids}, ${some} of 22 terpenes named; a second and a half on the plants ${await placed() === was6 ? 'are where they were' : 'have moved (only the scroll should move them)'}, and the page stands ${(await at()).y - F - 900}px into the pour (475, where it was left)`)
  await page.evaluate(y => scrollTo(0, y), F + 900 + 720); await page.waitForTimeout(1500)
  fall = await falling()
  check(fall.lids === '0,0,0' && fall.jars && fall.flying < sown6 && await named() > 2 && (await at()).y === F + 900 + 720, `the pour half way: the jars are ${fall.jars ? 'all' : 'not all'} on the stage, their lids at ${fall.lids}; ${fall.flying} of the field's ${sown6} plants are left in sight (fewer: the first kinds are in), ${await named()} of 22 terpenes are named (the first kinds'), and the page stands ${(await at()).y - F - 900}px into the pour (720, where it was left)`)
  // the lids, watched frame by frame while the scroll goes the rest of the way in three seconds. Each comes down from well above its
  // jar, is seen whole a little over its place before it is turned (the page's SEAT: 0.034 of the picture's height), goes down the rest
  // of the way only as it turns, and ends on its place, turned, with nothing left to move it
  await page.evaluate(y => { gsap.to(window, { scrollTo: y, duration: 3, ease: 'none' }) }, JARS)
  const closing = await page.evaluate(() => new Promise(done => {
    const els = [...document.querySelectorAll('.field .trio .lid')], pic = els[0].closest('figure').getBoundingClientRect().height, rows = [], t0 = performance.now()
    const look = () => {
      rows.push(els.map(el => { const c = getComputedStyle(el); return [+c.opacity, c.transform === 'none' ? 0 : new DOMMatrix(c.transform).f / pic, +el.style.getPropertyValue('--turn')] }))
      rows.at(-1).every(([o, y, t]) => o === 1 && y === 0 && t === 1) || performance.now() - t0 > 8000 ? done(rows) : requestAnimationFrame(look)
    }
    look()
  }))
  const SEAT = .034, lidded = [0, 1, 2].map(i => {
    const own = closing.map(r => r[i]), turning = own.filter(([, , t]) => t > 0 && t < 1), sat = own.findLast(([o, , t]) => o > 0 && t === 0), end = own.at(-1)
    return own.some(([o, y]) => o > 0 && y < -3 * SEAT) && sat && sat[0] === 1 && sat[1] > -1.6 * SEAT && sat[1] < -.85 * SEAT && turning.length && turning.every(([o, y]) => o === 1 && y > -1.02 * SEAT && y <= 0) && end.join() === '1,0,1'
      ? '' : `lid ${i + 1} sat at ${sat ? sat[1].toFixed(3) : '?'} of its picture's height (opacity ${sat?.[0]}), was seen turning ${turning.length} times between ${turning.length ? Math.min(...turning.map(r => r[1])).toFixed(3) : '?'} and ${turning.length ? Math.max(...turning.map(r => r[1])).toFixed(3) : '?'}, and ended as ${end.join(' ')}`
  }).filter(Boolean)
  check(!lidded.length, `the lids, watched for ${closing.length} frames: ${lidded.join('; ')} (each should sit about -${SEAT}, turn from there to 0, and end as 1 0 1)`)
  await still(); await page.waitForTimeout(500)
  const shut = await page.evaluate(() => ({ lids: [...document.querySelectorAll('.trio .lid')].map(el => `${+(+getComputedStyle(el).opacity).toFixed(2)} ${getComputedStyle(el).transform}`).join(), left: [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden').length, list: getComputedStyle(document.querySelector('.field .index')).visibility, note: +getComputedStyle(document.querySelector('.field .note')).opacity }))
  check((await at()).step === 6 && (await at()).y === JARS && shut.lids === '1 none,1 none,1 none' && !shut.left && await named() === 22, `the field at its end, ${(await at()).y - F}px in: step ${(await at()).step + 1} is named, the lids stand as ${shut.lids}, ${shut.left} plants are left in sight, ${await named()} of 22 terpenes are named under the jars`)
  check(shut.list === 'hidden' && shut.note === 0, `at the jars the list of the terpenes' names is ${shut.list} and the line over them stands at ${shut.note} (both are for the terpenes one by one, and should be gone)`)
  // a page that comes to the closed jars at one bound (a way from the bar, a quick scroll) has no plant left floating over them: the
  // ones it had not yet sent off once stayed where they floated, over jars with their lids on
  await page.evaluate(y => scrollTo(0, y), F + 900); await page.waitForTimeout(1200)
  await page.evaluate(y => scrollTo(0, y), JARS); await page.waitForTimeout(2500)
  const bound7 = await page.evaluate(() => [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden').length)
  check(!bound7, `the closed jars come to at one bound from the sentence: ${bound7} plants are still in sight two and a half seconds on (none should be)`)
  // a scroll that goes back undoes what the scroll did: held on the way back, 40% of the way in, the lids are off again, the kinds
  // whose turn is past that are in the field again, the others stay in their jars, and only their terpenes are named. Back under the
  // sentence the field stands whole. A scroll let go within a fifth of a window of the pour's end is carried to it
  await hold(F + 900 + 648); await page.waitForTimeout(900)
  fall = await falling()
  check(fall.lids === '0,0,0' && fall.flying > 0 && fall.flying < sown6 && await named() > 2 && await named() < 22, `the field on its way back from the closed jars, 45% of the way in: the lids stand at ${fall.lids} (off again), ${fall.flying} of ${sown6} plants are in sight (those whose turn comes later are in the field again), ${await named()} of 22 terpenes are named`)
  await free(); await to(F + 900); await page.waitForTimeout(600)
  const undone = await page.evaluate(() => ({ lids: [...document.querySelectorAll('.field .trio .lid')].map(el => +(+getComputedStyle(el).opacity).toFixed(2)).join(), field: [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity === 1).length }))
  check((await at()).step === -1 && undone.lids === '0,0,0' && undone.field > 12, `the field, back under its sentence: step ${(await at()).step + 1} is named (none), the lids stand at ${undone.lids}, and ${undone.field} plants of the field stand whole`)
  await to(JARS - 150)
  check((await at()).y === JARS, `a scroll let go 150px short of the pour's end rests ${(await at()).y - F}px into the field (the jars, at ${JARS - F})`)
  // with the terpenes unfolded the jars are after the last of them, and the scroll goes on to them from there
  await to(F + 900); await page.locator('.index button').last().click(); await toured()
  const sixth = await at()
  // where each kind's plants stand: the mean place of those in sight, in parts of the stage from its middle, and their largest size
  const laid7 = () => page.evaluate(() => { const st = document.querySelector('.field .stage').getBoundingClientRect()
    return [...document.querySelectorAll('.field .step:not(:last-of-type)')].map(step => { const bs = [...step.querySelectorAll('.bit')].filter(b => { if (getComputedStyle(b).visibility === 'hidden') return false; const r = b.getBoundingClientRect(); return r.bottom > st.top + 8 && r.top < st.bottom - 8 && r.right > st.left + 8 && r.left < st.right - 8 }), mid = k => bs.reduce((n, b) => { const r = b.getBoundingClientRect(); return n + (k ? r.top + r.height / 2 - st.top - st.height / 2 : r.left + r.width / 2 - st.left - st.width / 2) / (k ? st.height : st.width) }, 0) / (bs.length || 1)
      return { n: bs.length, x: +mid(0).toFixed(2), y: +mid(1).toFixed(2), k: Math.max(0, ...bs.map(b => +b.style.scale)) } }) })
  // between two kinds the one gives way upward to the next: half way from the fifth to the sixth both are in sight, the sixth under the
  // fifth and not beside it (they stood side by side, and passed sideways)
  await hold(sixth.y - 270); await page.waitForTimeout(500)
  const between7 = (await laid7()).slice(4)
  check(between7.every(k => k.n > 0) && between7[1].y - between7[0].y > .4 && Math.abs(between7[1].x - between7[0].x) < .3, `half way from the fifth kind to the sixth: ${between7[0].n} and ${between7[1].n} of their plants are in sight, the sixth's ${(between7[1].y - between7[0].y).toFixed(2)} of the stage's height under the fifth's and ${(between7[1].x - between7[0].x).toFixed(2)} of its width beside them (under, not beside)`)
  // leaving the last kind for the jars its plants go up out of the stage, growing small as they go, while the other kinds are already
  // coming down (the pour begins as the jars come into sight); further
  // on the kinds come down into the jars out of the air, the last kind's own plants among them later (its plants stood on, as large as their kind's
  // stage, while the jars came up under them; then the whole field came back and stood)
  await to(sixth.y); await page.waitForTimeout(600)
  const rest7 = (await laid7())[5]
  await hold(sixth.y + 100); await page.waitForTimeout(600)
  const left7 = await laid7()
  await hold(sixth.y + 300); await page.waitForTimeout(600)
  const rain7 = await laid7()
  await hold(sixth.y + 560); await page.waitForTimeout(600)
  const named7 = await named()
  await free()
  check(left7[5].n > 0 && left7[5].k < .95 && left7[5].y < rest7.y - .1 && rain7.slice(0, 5).reduce((n, k) => n + k.n, 0) > 0 && named7 > 0, `leaving the last kind: 7% of the way to the jars its plants are drawn at ${left7[5].k.toFixed(2)} of their size (1 at rest) and stand ${(rest7.y - left7[5].y).toFixed(2)} of the stage higher; 21% of the way ${rain7.slice(0, 5).reduce((n, k) => n + k.n, 0)} plants of the other kinds are in sight on their way down out of the air (some should be), and 39% of the way ${named7} terpenes are named (some)`)
  await to(sixth.y + 1440)
  check(sixth.step === 5 && sixth.y === F + 1800 + 5 * 540 && (await at()).step === 6, `the list's last name leads to step ${sixth.step + 1}, ${sixth.y - F}px into the field (the sixth kind, at ${1800 + 5 * 540}); the pour's length on from there, step ${(await at()).step + 1} is named (the jars)`)

  // 3. A window resized keeps its place: the same rest of the scroll, a wide window or a phone's
  //    (the scroll was kept in pixels while the stages changed height: step 2 became step 4). The page
  //    scrolls itself back to its place, and ScrollTrigger must know of that at once: it holds the place it
  //    last heard of until the scroll is reported, and when a window was turned it could carry the page on
  //    from there first (in WebKit two visits of three ended a step or three too far). Whether it does is a
  //    matter of a few milliseconds, so what it holds is asked for as well.
  await fresh(); await flick(); await size(1100, 700)
  now = await at()
  check(now.slide === -1 && now.y === 700, `a window made smaller in the wood: it rests at ${now.y} (700), with slide ${now.slide + 1} to be reached (none)`)
  await to(await top('.field') + Math.round(2.6 * 700))
  await page.evaluate(() => { self.behind = 0; ScrollTrigger.addEventListener('refresh', () => queueMicrotask(() => behind = Math.max(behind, Math.abs(ScrollTrigger.getAll()[0].scroll() - scrollY)))) })
  for (const [w, h] of [[1440, 900], [390, 844], [1100, 700]]) { await size(w, h); check((await at()).step === 6 && Math.abs((await at()).y - await top('.field') - 2.6 * h) <= 1, `a window resized to ${w}×${h} at the jars: it rests on step ${(await at()).step + 1}, ${(await at()).y - await top('.field')}px into the field`) }
  const behind = await page.evaluate(() => Math.round(behind))
  check(behind < 2, `a window resized: the page scrolled itself back to its place and left ScrollTrigger ${behind}px behind`)

  // 4. The cup, made before the eye: assets/brew.js draws the mug, the jar, the jug, the kettle, the spoon, the water and the honey live
  //    (it was a film of 120 traced pictures, a frame for each place of the scroll, cut at its sides and turned by blending pictures).
  //    What draws it is asked for as the cup comes near and not before, and none of the film's pictures is asked for. Reached, the
  //    scene stands in the stage, the picture of the made cup has given way to it, and the first thing to do is named. A scroll on asks
  //    for the next rest: the scene goes there by its own clock and the step it is doing is named, during it and after; after the fourth
  //    the cup stands made. A scroll back names the step before. Nothing of the scene reaches the stage's right edge or its foot, at a
  //    rest or while something is poured (the film's jug and kettle were cut by its frame). A hand that takes the stage and draws it
  //    sideways turns the scene, and let go it comes back.
  const since6 = fetched.length      // what this visit asks for: earlier visits went as far as the jars, where the cup is near
  await fresh()
  const brewed = () => fetched.slice(since6).filter(u => u.endsWith('/assets/brew.js')).length, filmed = () => fetched.slice(since6).filter(u => /\/assets\/cup\/(turn\/)?\d/.test(u)).length
  const idle = brewed()
  const reached = async () => { await to(await top('.cup')); await page.waitForFunction(() => document.querySelector('.brew.rolls'), null, { timeout: 40000 }).catch(() => {}); await page.waitForTimeout(3000); await poured() }
  // what is being done is done: the stage says so (data-making). A pour takes as long as it takes, and longer on a screen that draws slowly
  const poured = () => page.waitForFunction(() => !document.querySelector('.cup .stage').hasAttribute('data-making'), null, { timeout: 90000 }).then(() => page.waitForTimeout(600), () => {})
  // the stage as it is seen, from a photograph of the window read on the page: `ink`, how much of the scene's room (right of the steps
  // on a wide stage, over them on a narrow one) is not the stage's ground (a gradient from its top to its foot, read at the right edge); `edge`, how many pixels along the stage's right edge and its
  // foot are not; `look`, the room's lightness in 24 by 14 parts, to tell one picture from another
  const seen = async () => page.evaluate(async b64 => {
    const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), pen = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }).getContext('2d', { willReadFrequently: true })
    pen.drawImage(im, 0, 0)
    const k = im.width / innerWidth, list = document.querySelector('.cup .steps').getBoundingClientRect(), head = document.querySelector('.cup header').getBoundingClientRect(), bar = document.querySelector('.mast').getBoundingClientRect().bottom, wide = list.right < innerWidth * .6
    const room = wide ? [list.right + 24, bar + 4, innerWidth - 2, innerHeight - 2] : [2, head.bottom + 4, innerWidth - 2, Math.max(list.top - 4, head.bottom + 60)], [x0, y0, x1, y1] = room.map(v => Math.round(v * k))
    const d = pen.getImageData(0, 0, im.width, im.height).data, px = (x, y) => { const i = 4 * (y * im.width + x); return [d[i], d[i + 1], d[i + 2]] }, top = px(x1 - 3, y0 + 3), foot = px(x1 - 3, y1 - 3), off = (c, y) => Math.max(...c.map((v, i) => Math.abs(v - top[i] - (foot[i] - top[i]) * (y - y0 - 3) / (y1 - y0 - 6)))) > 14
    let ink = 0, edge = 0
    for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) ink += off(px(x, y), y)
    for (let y = y0; y < y1; y++) edge += off(px(x1, y), y)
    for (let x = x0; x < x1; x++) edge += off(px(x, y1), y1)
    const look = []
    for (let r = 0; r < 14; r++) for (let c = 0; c < 24; c++) { let sum = 0, n = 0; for (let y = y0 + Math.floor((y1 - y0) * r / 14); y < y0 + (y1 - y0) * (r + 1) / 14; y += 3) for (let x = x0 + Math.floor((x1 - x0) * c / 24); x < x0 + (x1 - x0) * (c + 1) / 24; x += 3) { sum += px(x, y)[1]; n++ } look.push(Math.round(sum / n)) }
    return { ink: +(ink / ((y1 - y0) * (x1 - x0) / 4)).toFixed(4), edge, look, shown: getComputedStyle(document.querySelector('.brew')).visibility }
  }, (await page.screenshot({ type: 'png', timeout: 90000 })).toString('base64'))
  const apart = (a, b) => a.look.reduce((n, v, i) => n + (Math.abs(v - b.look[i]) > 6), 0)      // in how many of its parts two pictures differ
  await reached()
  let scene = await seen()
  // The scene is not made without graphics hardware (a browser's software renderer takes seconds over one picture of it, and the page
  // stood still for each): there the picture of the made cup stays and the scroll names the steps. The check holds the page to
  // whichever it shows; run it with the machine's graphics (GPU=1 in the runner) to check the scene itself
  const drawn6 = scene.shown === 'hidden'
  check(!idle && brewed() === 1 && !filmed(), `the cup's scene: what draws it had been asked for ${idle} times at the top of the page and ${brewed()} with the cup reached; ${filmed()} of the film's pictures have been asked for (none should be)`)
  check((await at()).does === 0 && scene.ink > .01 && (!drawn6 || !scene.edge), `the cup, reached: step ${(await at()).does + 1} is named; ${(scene.ink * 100).toFixed(1)}% of the scene's room is drawn on (the mug and the jar stand there, or the picture of the made cup), ${scene.edge} pixels of the scene lie on the stage's right edge or its foot, and the picture of the made cup is ${scene.shown}`)
  // a step that waits its turn stands back and can still be read (they once stood at 1.9:1). WCAG 2.2, 1.4.3: 4.5:1 for words of this size
  const waits = await page.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
    const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const paper = rgb(getComputedStyle(document.body).backgroundColor)
    return Math.min(...[...document.querySelectorAll('.steps li:not([data-on])')].map(li => { const o = +getComputedStyle(li).opacity, a = lum(rgb(getComputedStyle(li).color).map((v, i) => v * o + paper[i] * (1 - o))), b = lum(paper); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }))
  })
  check(waits >= 4.5, `the cup: a step that waits its turn stands at ${waits.toFixed(2)}:1 on the page`)
  const rest0 = scene, C = await top('.cup')
  if (drawn6) {
  // The scroll makes the cup (it asked for a rest, and the scene played the way there by its own clock: a quick scroll passed the
  // making by). Half way to the first rest the water is half poured and stays so: the scroll is not carried on, the stage says that
  // something is being done, and the picture is neither the first rest's nor the next one's. Let go within a fifth of a window of a
  // rest, the scroll is carried to it. At each rest its step is named, nothing is being done, and nothing lies on the stage's edge
  const making = () => page.evaluate(() => document.querySelector('.cup .stage').hasAttribute('data-making'))
  await to(C + 450); await page.waitForTimeout(1500)
  const half6 = await seen(), mid6 = [await making(), (await at()).does, (await at()).y - C].join()
  await to(C + 780); await page.waitForTimeout(900)
  scene = await seen()
  check(mid6 === 'true,0,450' && !half6.edge && apart(half6, rest0) > 2 && (await at()).y === C + 900 && !(await making()) && apart(scene, half6) > 2, `the cup, the scroll left half way to its first rest: being made, step, place stand as ${mid6} (true,0,450), ${half6.edge} pixels of the scene lie on the stage's edge, and the picture differs from the first rest's in ${apart(half6, rest0)} of 336 parts; let go 120px short of the rest the scroll rests ${(await at()).y - C}px in (900), something is ${await making() ? 'still' : 'no longer'} being done, and the picture differs from the half-way one in ${apart(scene, half6)} parts`)
  for (const n of [1, 2, 3, 4]) {
    await to(C + n * 900); await page.waitForTimeout(1200)
    scene = await seen()
    check((await at()).does === n - 1 && (await at()).y === C + n * 900 && !(await making()) && !scene.edge && apart(scene, rest0) > 2, `the cup at rest ${n + 1} of 5: step ${(await at()).does + 1} is named (${n} is due), ${(await at()).y - C}px in, something is ${await making() ? 'still' : 'no longer'} being done, ${scene.edge} pixels of the scene lie on the stage's edge, and the picture differs from the first rest's in ${apart(scene, rest0)} of 336 parts`)
  }
  const made = scene
  // the scene is drawn at two device pixels to one, and on a screen too slow for that at fewer, never under half of one (assets/brew.js, `soft`)
  const sharp = await page.evaluate(() => document.querySelector('.brewing').width / document.querySelector('.cup .stage').clientWidth)
  check(sharp >= .5 && sharp <= 2, `the made cup: its canvas holds ${sharp.toFixed(2)} pixels to one of the stage's (0.5 to 2)`)
  // back at the place half way to the first rest the picture is the one that stood there on the way down: the cup is as far made as
  // the scroll has gone, whichever way it came
  await to(C + 450); await page.waitForTimeout(1500)
  const again6 = await seen()
  check(apart(again6, half6) < 3 && (await at()).y === C + 450 && (await at()).does === 0, `the scroll back at half way to the cup's first rest: the picture differs from the one that stood there on the way down in ${apart(again6, half6)} of 336 parts (it should be the same), step ${(await at()).does + 1} is named (1), ${(await at()).y - C}px in`)
  await to(C + 3600); await page.waitForTimeout(1200)
  // a hand takes the cup and draws it a seventh of the window sideways: the cup turns (its handle goes round), the page does not move;
  // let go, it stays turned
  const hold6 = { x: 880, y: 600 }
  await page.mouse.move(hold6.x, hold6.y); await page.mouse.down(); await page.mouse.move(hold6.x + 200, hold6.y, { steps: 12 }); await page.waitForTimeout(900)
  const turned = await seen()
  await page.mouse.up(); await page.mouse.move(720, 30); await page.waitForTimeout(2600)
  const let6 = await seen()
  check(apart(turned, made) > 3 && apart(let6, made) > 3 && (await at()).y === C + 3600, `the made cup taken by a hand and drawn 200px sideways: the picture differs from the rest's in ${apart(turned, made)} of 336 parts while it is held (the cup should have turned), and in ${apart(let6, made)} two and a half seconds after it is let go (it should stay turned); the page stands ${(await at()).y - C}px into the cup`)
  } else for (const n of [1, 2, 3, 4]) {      // no scene: at each rest the picture of the made cup stands and the rest's step is named
    await to(C + n * 900); await page.waitForTimeout(600)
    const still6 = await page.evaluate(() => { const im = document.querySelector('.brew img'); return im.checkVisibility({ visibilityProperty: true }) && im.complete && im.naturalWidth > 0 })
    check((await at()).does === n - 1 && (await at()).y === C + n * 900 && still6, `the cup without its scene, at rest ${n + 1} of 5: step ${(await at()).does + 1} is named (${n} is due), ${(await at()).y - C}px in, and the picture of the made cup is ${still6 ? 'there' : 'not there'}`)
  }
  await wheel(700)
  check((await at()).y > await top('.cup') + 4 * 900 + 300, `the cup: past its last frame a scroll of 700px ends at ${(await at()).y}`)
  // the voices: four of the shop's reviews, each a card set as the comment it is: who (the first letter of the name), five stars said
  // in words too, the review's own words, and a way to it on Google that opens beside the page, not in its place; a card is as tall
  // as its words, not as tall as the longest; at 1440 the four stand side by side. (There were eleven, with the writers' pictures,
  // running sideways with the scroll; the ones kept say nothing of an effect on body, sleep or health.)
  await to(await top('.voices')); await page.waitForTimeout(600)
  const said6 = await page.evaluate(() => [...document.querySelectorAll('.cards li')].map(li => { const a = li.querySelector('footer a'), name = li.querySelector('b')?.textContent ?? '', face = li.querySelector('.face'), r = li.getBoundingClientRect()
    return { ok: [face?.tagName === 'I' && face.textContent === name[0]?.toUpperCase(), li.querySelector('.stars')?.getAttribute('aria-label') === '5 out of 5 stars', (li.querySelector('blockquote p')?.textContent.length ?? 0) > 20, a?.target === '_blank' && a.rel.includes('noopener') && /^https:\/\/(share\.google|www\.google\.com\/maps)\//.test(a.href)].every(Boolean), left: Math.round(r.left), top: Math.round(r.top), high: Math.round(r.height), words: li.querySelector('blockquote p')?.textContent.length ?? 0 } }))
  const tall6 = said6.reduce((a, b) => b.words > a.words ? b : a), short6 = said6.reduce((a, b) => b.words < a.words ? b : a)
  const all6 = await page.evaluate(() => { const a = document.querySelector('.voices .cards + .act a.btn'); return !!a && a.target === '_blank' && /^https:\/\/www\.google\.com\/maps\//.test(a.href) })
  check(said6.length === 4 && said6.every(c => c.ok) && new Set(said6.map(c => c.left)).size === 4 && new Set(said6.map(c => c.top)).size === 1 && tall6.high > short6.high * 1.5 && all6, `the reviews: ${said6.length} cards (4), of which ${said6.filter(c => c.ok).length} carry a letter for a face, five stars in words, the review's words and a way to Google in a new tab; they stand at ${said6.map(c => c.left).join(', ')}px across (four places, one row); the card of the longest review is ${tall6.high}px high, that of the shortest ${short6.high}px (a card is as tall as its words); the button to all the reviews, under the cards, is ${all6 ? 'there' : 'not there'}`)
  // each note of a blend carries a picture of its plant, and the picture has come
  const pills6 = await page.evaluate(() => [...document.querySelectorAll('.chips li')].map(li => { const i = li.querySelector('img'); return !!i && i.complete && i.naturalWidth > 0 }))
  check(pills6.length === 9 && pills6.every(Boolean), `the blends' notes: ${pills6.filter(Boolean).length} of ${pills6.length} carry a picture that has loaded (9 of 9)`)
  // far from the blends and the field nothing of theirs is still being animated: the plants' drift, the seals' turning and the light
  // round the key once ran all the way to the foot of the page, 58 animations with nothing to show (measured: half a core of a phone)
  const run6 = () => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.animationName && a.effect.target.closest('.blends, .field')).length)
  const away6 = await run6()
  await to(0); await page.waitForTimeout(600)
  const top6 = await run6()
  await to(await top('.voices')); await page.waitForTimeout(600)      // back where the checks that follow expect the page
  check(!away6 && top6 > 3, `the blends' and the field's own animations: ${away6} run while the reviews have the window (none should), ${top6} back at the top (the first blend's plants and its seal should)`)

  // 5. The picture of the beekeepers fills its part of the page on a wide window, edge to edge; the bar over
  //    its sky is in dark ink, and over the dark part after it in light.
  const view = await page.evaluate(() => { const a = document.querySelector('.view').getBoundingClientRect(), b = document.querySelector('.people').getBoundingClientRect(); return [a.left - b.left, a.right - b.right, a.height - b.height, b.width - document.documentElement.clientWidth].map(Math.round).join() })
  check(/^0,0,-?\d,0$/.test(view) || view === '0,0,0,0', `the picture at 1440: off its part by ${view} (left, right, height, and the part off the window)`)
  await to(await top('.people') + 10); await page.waitForTimeout(400)
  const sky = await page.evaluate(() => document.querySelector('.mast').dataset.ground)
  await to(await top('.not') + 10); await page.waitForTimeout(400)
  const dark = await page.evaluate(() => document.querySelector('.mast').dataset.ground)
  check(sky === 'day' && dark === 'wood', `the bar: over the picture's sky it reads as on ${sky}, over the dark part after it as on ${dark}`)
  // the words about the honey stand on the picture in a column of their own width (it once had none and fell to a strip 64px wide, its
  // heading to nothing: 2026-12-07), inside their part, and no word of the heading is broken over two lines
  const honey = () => page.evaluate(() => {
    const c = document.querySelector('.people .copy'), h = c.querySelector('h2'), r = c.getBoundingClientRect(), p = document.querySelector('.people').getBoundingClientRect(), broken = []
    const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT)
    for (let t; (t = walk.nextNode());) for (const m of t.data.matchAll(/\S+/g)) { const q = document.createRange(); q.setStart(t, m.index); q.setEnd(t, m.index + m[0].length); if (new Set([...q.getClientRects()].map(b => Math.round(b.top))).size > 1) broken.push(m[0]) }
    return { wide: Math.round(r.width), head: parseFloat(getComputedStyle(h).fontSize), inside: r.left >= p.left - 1 && r.right <= p.right + 1 && r.top >= p.top - 1 && r.bottom <= p.bottom + 1, broken: broken.join() }
  })
  const honeyed = (w, t) => t.wide >= Math.min(320, w * .7) && t.head >= 22 && t.inside && !t.broken
  const honeys = t => `they are ${t.wide}px wide, ${t.inside ? 'inside' : 'not inside'} their part, the heading set at ${t.head}px${t.broken ? `, with "${t.broken}" broken over two lines` : ''}`
  let words5 = await honey()
  check(honeyed(1440, words5), `the words about the honey at 1440: ${honeys(words5)}`)
  const mid = await page.evaluate(() => { const h = document.querySelector('.people h2').getBoundingClientRect(), c = document.querySelector('.people .copy').getBoundingClientRect(), p = document.querySelector('.people').getBoundingClientRect(); return { head: Math.round(h.top - p.top - p.height / 2), foot: Math.round(p.bottom - c.bottom), high: Math.round(p.height) } })
  check(mid.head <= 12 && mid.head >= -340 && mid.foot >= 16 && mid.high === 900, `the words about the honey at 1440: their heading begins ${mid.head}px under the middle of their part (at the middle, or over it by what the words need beyond half: the apiary's three figures and their sources stand under them now, about 200px of it), they end ${mid.foot}px over its foot, and the part is ${mid.high}px high`)
  // what is struck out is cut out of the mark under the stroke, wider than the stroke, so that the ground shows between them (the stroke was
  // once laid over the mark with an edge in the ground's colour, which was the wrong colour wherever the ground was not flat)
  const struck = await page.evaluate(() => {
    const cut = document.querySelector('#strike path'), by = parseFloat(getComputedStyle(cut).strokeWidth), marks = [...document.querySelectorAll('.ico g[mask="url(#strike)"]')]
    return { n: marks.length, clear: marks.filter(g => g.nextElementSibling?.getAttribute('d') === cut.getAttribute('d') && by >= parseFloat(getComputedStyle(g.nextElementSibling).strokeWidth) + 2).length, laid: document.querySelectorAll('.ico .cut').length }
  })
  check(struck.n === 5 && struck.clear === 5 && !struck.laid, `the marks that are struck out: ${struck.n} of 5 are cut by the stroke, ${struck.clear} of them wider than the stroke drawn there, and ${struck.laid} still have a stroke laid over them with an edge`)
  // the three together. The band of honey behind the jars runs from edge to edge of the window once its part has come (it ended short of
  // the right edge), and under the jars the trio's three sizes stand as a list of prices: the shop's (highforest.ca/bundle-of-3-fr, read
  // 2026-12-07: CA$20, 35 and 55), each beside what three single jars of that size cost (CA$15 and CA$22 a jar; the 50 g jar is not sold alone)
  await to(await top('.three')); await page.waitForTimeout(900)
  const offer = await page.evaluate(() => {
    const el = document.querySelector('.ribbon'), r = el.getBoundingClientRect(), text = d => d.textContent.replace(/ /g, ' ').trim()
    return { left: Math.round(r.left), right: Math.round(document.documentElement.clientWidth - r.right), run: +getComputedStyle(el).getPropertyValue('--p'), rows: [...document.querySelectorAll('.deal .sizes > div')].map(d => [...d.children].map(text).join(', ')).join('; ') }
  })
  check(offer.left <= 0 && offer.right <= 0 && offer.run === 1, `the band of honey behind the three jars: it begins ${offer.left}px from the window's left edge and ends ${offer.right}px from its right, and ${offer.run} of it has run in`)
  check(offer.rows === '3 × 50 g, to taste them: about 6 cups of each, CA$20; 3 × 130 g, CA$10 less than three bought singly, CA$35; 3 × 260 g, CA$11 less than three bought singly, CA$55', `the trio's prices read "${offer.rows}"`)

  // 6. The field fills the stage of every window under its sentence, and its links are large enough there; what is true of the jar
  //    stands about the ring whole and apart (the jar is taken for the ring less a tenth all round); a small phone shows nothing wider
  //    than its window; the count stands on one line; each slide's words end above the bar at the foot (the price once ran into it,
  //    and the keys for the jar's size stand in that row now); the film of the cup and the step being done fit their stage, and a narrow stage asks for every second frame.
  for (const [w, h] of [[1100, 700], [768, 1024], [390, 844], [320, 568]]) {
    await fresh(w, h)
    words5 = await honey()
    check(honeyed(w, words5), `the words about the honey at ${w}×${h}: ${honeys(words5)}`)
    await to(await top('.field') + h); await page.waitForTimeout(600)
    whole = await field()
    check(!whole, `the field at ${w}×${h}: ${whole}`)
    await to(h); await page.waitForTimeout(2600)
    const ring = await page.evaluate(() => {
      const li = [...document.querySelectorAll('.facts li')].map(el => el.getBoundingClientRect()), o = document.querySelector('.orbit').getBoundingClientRect(), out = []
      const jar = { left: o.left + o.width * .1, right: o.right - o.width * .1, top: o.top + o.height * .1, bottom: o.bottom - o.height * .1 }
      li.forEach((r, i) => { if (r.left < 0 || r.right > innerWidth) out.push(`the ${i + 1}th is cut off by ${Math.round(Math.max(-r.left, r.right - innerWidth))}px`); if (r.left < jar.right - 8 && r.right > jar.left + 8 && r.top < jar.bottom - 8 && r.bottom > jar.top + 8) out.push(`the ${i + 1}th lies on the jar`)
        li.slice(i + 1).forEach((q, j) => r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top && out.push(`the ${i + 1}th lies on the ${i + j + 2}th`)) })
      return out.join(', ')
    })
    check(!ring, `what is true of the jar, about its ring, at ${w}×${h}: ${ring}`)
    const under6 = await page.evaluate(() => { const l = document.querySelector('.intro .lede'), o = document.querySelector('.orbit').getBoundingClientRect(), f = [...document.querySelectorAll('.facts li')].map(el => el.getBoundingClientRect()); if (!l.offsetParent) return 'not shown'; const r = l.getBoundingClientRect(); return r.top >= Math.max(o.bottom, ...f.map(b => b.bottom)) - 1 && r.bottom <= innerHeight && +getComputedStyle(l).opacity === 1 ? '' : `from ${Math.round(r.top)} to ${Math.round(r.bottom)}, the ring and what stands about it end at ${Math.round(Math.max(o.bottom, ...f.map(b => b.bottom)))}, the window at ${innerHeight}, its opacity ${getComputedStyle(l).opacity}` })
    check(!under6 || (under6 === 'not shown' && h < 600), `the sentence in the wood at ${w}×${h}, which should stand under the jar's ring: ${under6}`)
  }
  await fresh(390, 844)
  check(await keys() === '0,4', `the keys for the jar's size at 390: ${await keys()} can be seen in the bar and beside the price`)
  await page.waitForTimeout(1200)
  const slim = await pick(130, '.slide[data-on] .act'), tall = await pick(500, '.slide[data-on] .act')
  check(await told() === '500 g, CA$35; ~60 cups; pressed 500,500,500,500' && tall.top < slim.top - 4 && Math.abs((tall.top + tall.foot) / 2 - (slim.top + slim.foot) / 2) < 12, `the 500 g jar asked for at 390: the page says "${await told()}"; it stands from ${tall.top} to ${tall.foot} (the 130 g jar from ${slim.top} to ${slim.foot}: about the same middle)`)
  await fresh(320, 568)
  const wide = await page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth, key: Math.round(document.querySelector('.mast .btn').getBoundingClientRect().right - innerWidth), count: (() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.count p')); return new Set([...r.getClientRects()].map(q => Math.round(q.top / 8))).size })() }))
  check(wide.page <= 0 && wide.key <= 0, `at 320: the page is ${wide.page}px wider than the window, the key in the bar ends ${wide.key}px past it`)
  check(wide.count === 1, `at 320: the count stands on ${wide.count} lines`)
  for (const n of [0, 1, 2]) {
    if (n) { await page.locator('.bar .turn button').last().click(); await shifted() }
    await page.waitForTimeout(900)   // the words have arrived
    const gap = await page.evaluate(k => document.querySelector('.bar').getBoundingClientRect().top - document.querySelectorAll('.slide .copy')[k].getBoundingClientRect().bottom, n)
    check((await at()).slide === n && gap >= 8, `at 320, slide ${n + 1}: it rests on slide ${(await at()).slide + 1}, its words end ${Math.round(gap)}px above the bar`)
  }
  await reached()
  scene = await seen()
  check(scene.ink > .004 && (!drawn6 || !scene.edge) && (scene.shown === 'hidden') === drawn6, `the cup, reached at 320: ${(scene.ink * 100).toFixed(1)}% of the scene's room, between the heading and the step, is drawn on, ${scene.edge} pixels of it lie on the stage's right edge or under it, and the picture of the made cup is ${scene.shown}`)
  for (const n of [0, 1, 2, 3, 4]) {
    await to(await top('.cup') + n * 568); await page.waitForTimeout(700)
    const fit = await page.evaluate(() => { const s = document.querySelector('.cup .stage').getBoundingClientRect(), li = document.querySelector('.steps li[data-on]')?.getBoundingClientRect(); return { step: li ? Math.round(s.bottom - li.bottom) : -999, right: Math.round(innerWidth - (li?.right ?? 0)) } })
    check(fit.step >= 0 && fit.right >= 0, `at 320, the cup at rest ${n + 1} of 5: the step ends ${fit.step}px above the foot of the stage, ${fit.right}px are left to its right`)
  }
  await to(await top('.field') + 568); await page.waitForTimeout(1200)
  // on the narrowest phone the key to the terpenes, the count and the two round keys stand clear of one another (the key, made larger,
  // once lay on the row under it, and the count's ticks ran under the round keys and took the finger from them)
  const foot320 = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, [e, t, k] = ['.explore', '.field .tally', '.tour'].map(r); return [hit(e, t), hit(e, k), hit(t, k), e.left >= 0 && e.right <= innerWidth].join() })
  check(foot320 === 'false,false,false,true', `at 320, under the sentence: the key lies on the count, on the round keys, the count on the round keys, the key within the window: ${foot320} (false,false,false,true)`)
  await page.locator('.explore').click(); await toured()
  for (const n of [1, 2, 3, 4]) { await page.locator('.tour button').last().click(); await toured() }      // to the kind of three terpenes, the fifth
  const rows = await page.evaluate(() => {
    const c = document.querySelector('.step[data-on] .copy'), s = document.querySelector('.field .stage').getBoundingClientRect(), r = c.getBoundingClientRect()
    const words = el => { const q = document.createRange(); q.selectNodeContents(el); return q.getBoundingClientRect() }
    const key = [...c.querySelectorAll('.key span')].slice(1).map(words)
    return { right: Math.round(innerWidth - Math.max(...[...c.querySelectorAll('.pot')].map(p => p.getBoundingClientRect().right))), top: Math.round(r.top - s.top), small: [...c.querySelectorAll('a.pot, .terp')].filter(a => a.getBoundingClientRect().height < 44).length,
      into: [...c.querySelectorAll('.carry li:not(.key)')].filter(li => words(li.querySelector('.terp')).right > li.querySelector('.pot').getBoundingClientRect().left).length,   // a long name once broke in two and ran under the first jar
      key: Math.round(Math.min(key[1].left - key[0].right, key[2].left - key[1].right, innerWidth - key[2].right)) }
  })
  check(rows.right >= 0 && rows.top > 56 && !rows.small, `at 320, the step of three terpenes: its jars end ${rows.right}px inside the window, its words begin ${rows.top}px down the stage, ${rows.small} of its links are under 44px high`)
  check(!rows.into && rows.key >= 4, `at 320, the step of three terpenes: ${rows.into} of its names run into the jars; the jars' names under their columns have ${rows.key}px between them at the least`)

  // 7. The words of a slide can be read on its ground, and where they stand over the blend's name set large
  //    behind them, on its letters too (a blend's name in the sentence once stood at 4.36:1 on them).
  //    WCAG 2.2, 1.4.3: 4.5:1, or 3:1 for large text (24px, or 18.66px bold); the ratio and the relative
  //    luminance are its definitions.
  const faint = n => page.evaluate(k => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
    const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const ratio = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }
    const slide = document.querySelectorAll('.slide')[k], flood = rgb(getComputedStyle(slide.querySelector('.back')).backgroundColor), lift = rgb(getComputedStyle(slide.querySelector('.name')).color)
    const letters = [...slide.querySelectorAll('.name span')].map(s => s.getBoundingClientRect()), out = []
    for (const root of [slide.querySelector('.copy'), slide.querySelector('.spec'), document.querySelector('.blends h1'), document.querySelector('.bar')]) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      for (let t; (t = walk.nextNode());) {
        const el = t.parentElement
        if (!t.data.trim() || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || el.closest('[aria-hidden=true], .vh')) continue
        const r = document.createRange(); r.selectNodeContents(t)
        const q = r.getBoundingClientRect(), s = getComputedStyle(el), px = parseFloat(s.fontSize)
        let own   // a key has a ground of its own
        for (let p = el; p && p !== root.parentElement && !own; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] > 250) own = c }
        const over = !own && letters.some(l => q.left < l.right && q.right > l.left && q.top < l.bottom && q.bottom > l.top)
        const least = Math.min(ratio(rgb(s.color), own || flood), over ? ratio(rgb(s.color), lift) : Infinity)
        if (q.width && least < (px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5)) out.push(`"${t.data.trim().slice(0, 24)}" at ${least.toFixed(2)}:1`)
      }
    }
    return out.join(', ')
  }, n)
  for (const [w, h] of [[1440, 900], [1100, 700], [390, 844]]) {
    await fresh(w, h)
    for (const n of [0, 1, 2]) {
      if (n) { await page.locator('.bar .turn button').last().click(); await shifted() }
      await page.waitForTimeout(900)
      check(!await faint(n), `slide ${n + 1} at ${w}×${h}: too faint to read: ${await faint(n)}`)
    }
  }

  // 8. Where less motion is asked for, and in a window too low for a stage, the page is a document: nothing
  //    stands still, each blend shows its jar as a picture, the plants stand in rows, the jars of the last step have their lids on, a
  //    blend's sheet of terpenes still opens, and the cup is shown made: the film's last frame, as a picture.
  const plain = () => page.evaluate(async () => {
    const jars = [...document.querySelectorAll('.slide .jar')]
    for (const i of jars) { i.loading = 'eager'; await i.decode().catch(() => {}) }   // those below the fold load when they are reached; here they are asked for
    const q = s => document.querySelector(s)
    return { live: document.documentElement.classList.contains('live'), pinned: getComputedStyle(q('.blends .stage')).position, jars: jars.filter(i => i.checkVisibility() && i.naturalWidth).length,
      keys: [...document.querySelectorAll('.pick')].filter(el => el.checkVisibility()).length, wood: q('.intro h2').checkVisibility() && q('.intro .above').checkVisibility(),
      motes: getComputedStyle(q('.field .bit')).position, lids: [...document.querySelectorAll('.trio .cap')].every(el => el.checkVisibility({ checkOpacity: true }) && el.getBoundingClientRect().height > 40), cup: getComputedStyle(q('.cup .stage')).position, made: await (async i => { i.loading = 'eager'; await i.decode().catch(() => {}); return i.naturalWidth > 0 && i.checkVisibility({ visibilityProperty: true }) && i.getAttribute('src').endsWith('/cup/made.webp') })(q('.brew img')) && !q('.brewing').checkVisibility() && q('.steps li').checkVisibility() }
  })
  const document_ = d => `the page is ${d.live ? 'live' : 'a document'}, its first stage ${d.pinned}, ${d.jars} of 3 jars shown as pictures, ${d.keys} sets of keys for the jar's size, the jar in the wood ${d.wood ? 'shown' : 'not shown'}, a plant ${d.motes}, the lids ${d.lids ? 'on' : 'off'}, the cup's stage ${d.cup} and the cup ${d.made ? 'made' : 'not made'}`
  await page.emulateMedia({ reducedMotion: 'reduce' }); await fresh(1280, 800)
  let doc = await plain()
  check(!doc.live && doc.pinned !== 'sticky' && doc.jars === 3 && !doc.keys && doc.wood && doc.motes === 'static' && doc.lids && doc.cup !== 'sticky' && doc.made, `with less motion asked for: ${document_(doc)}`)
  // each is brought into the window first, and the page left to say it has moved: a tip goes when the page moves, and a press that had to
  // scroll to its key would be followed by that scroll's own word
  const into = async sel => { await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await page.locator(sel).first().click(); await page.waitForTimeout(400) }
  await into('.slide.berry .seal')
  check(await open() === 'in-berry', `with less motion asked for, the seal of the second blend pressed: the tips open are "${await open()}"`)
  await page.keyboard.press('Escape'); await into('a.pot')
  check(await open() === 'in-jar' && page.url() === url, `with less motion asked for, a terpene's jar pressed: the tips open are "${await open()}", the page is at ${page.url()}`)
  await page.emulateMedia({ reducedMotion: null }); await fresh()
  await page.setViewportSize({ width: 1440, height: 500 }); await page.waitForTimeout(1500)
  doc = await plain()
  check(!doc.live && doc.jars === 3 && doc.made, `a window made too low for a stage: ${document_(doc)}`)

  // 9. A scroll made while the page is still starting comes to rest on a slide as any other does. ScrollTrigger
  //    (3.15.1) does not look where a scroll ends in its first half second: a scroll then once stood where it
  //    was let go, the honey half way across the slide. Here the page scrolls itself 500px, past half way to the second slide, once its stages are
  //    built and 70ms have passed since their last measuring. A measuring carries a scroll on by itself, so the
  //    one the page makes when its fonts are ready is held back, and the moment ScrollTrigger arrives is noted
  //    (both by a script set before the page's own, in Chromium; elsewhere nothing is learned). The scroll is
  //    inside the half second only where the page is built fast enough: where it was not, nothing is claimed.
  await tally()
  const early = await net?.send('Page.enable').then(() => net.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(document.fonts, 'ready', { get: () => new Promise(() => {}) })
    { let st; Object.defineProperty(self, 'ScrollTrigger', { configurable: true, get: () => st, set: v => { st = v; self.began = performance.now() } }) }` })).catch(() => null)
  if (early) {
    await page.goto('about:blank'); await page.setViewportSize({ width: 1440, height: 900 }); await page.goto(url, { waitUntil: 'commit' })
    const inside = await page.evaluate(() => new Promise(done => {
      let id
      const flick = () => { ScrollTrigger.removeEventListener('refresh', arm); scrollBy(0, 500); done(performance.now() - self.began < 480) }
      const arm = () => { clearTimeout(id); id = setTimeout(flick, 70) }
      const built = () => self.ScrollTrigger?.getAll().length ? (ScrollTrigger.addEventListener('refresh', arm), arm()) : performance.now() < 8000 ? requestAnimationFrame(built) : done(false)
      built()
    }))
    await page.waitForTimeout(700); await still(); await net.send('Page.removeScriptToEvaluateOnNewDocument', early)   // the half second is over before the scroll is seen to
    check(!inside || (await at()).y === 900, `a scroll of 500px made while the page was starting rests at ${(await at()).y}, not in the wood (at 900)`)
  }

  // 10. The page loaded again part-way down goes live where it was and throws nothing. Where a page opens already scrolled, ScrollTrigger
  //     (3.15.1) lays a part the moment it is made, if it is still in its first half second: so on a machine quick enough to have the
  //     jar's pictures drawn by then (a browser drawing in software is not). The blends were once laid there before the page had been
  //     measured: the start failed, the page fell back to a document, and every scroll after threw (2026-12-07). Here GSAP's clock is
  //     held from the moment ScrollTrigger arrives, so the half second lasts until the stages are built (a script set before the
  //     page's own, in Chromium; elsewhere nothing is learned).
  if (net) {
    await fresh(); await to(900)
    const held = await net.send('Page.addScriptToEvaluateOnNewDocument', { source: `{ let st; Object.defineProperty(self, 'ScrollTrigger', { configurable: true, get: () => st, set: v => { st = v; gsap.globalTimeline.pause() } }) }` })
    await page.reload(); await net.send('Page.removeScriptToEvaluateOnNewDocument', held)
    const built = await page.waitForFunction(() => !document.documentElement.classList.contains('live') || self.ScrollTrigger?.getAll().length > 3, null, { timeout: 20000 }).then(() => true, () => false)
    await page.evaluate(() => { gsap.globalTimeline.resume() }); await page.waitForTimeout(700); await still()   // nothing is handed back: the timeline itself, handed back, was more than the check could ever take in, and it waited for ever (2026-12-07)
    const back = await at()
    check(built && back.live && back.y === 900 && back.slide === -1, `loaded again in the wood (at 900) with ScrollTrigger still starting, the page ${built ? '' : 'did not build its stages in 20 s, '}is ${back.live ? 'live' : 'a document'} at ${back.y} with slide ${back.slide + 1} to be reached, not live at 900 with none`)
  }

  // the page's first line stands clear over the blend's heading whatever makes the heading's block taller: in a window 1165 wide the
  // 50 g jar's price runs to another line, the block grows upward from its foot, and the line once lay 25px into the heading
  await fresh(1165, 800)
  await page.locator('.bar .pick button[data-kind="50"]').click(); await page.waitForTimeout(2500)
  const clear7 = await page.evaluate(() => { const on = document.querySelector('.slide[data-on]'); return Math.round(on.querySelector('.copy > :first-child').getBoundingClientRect().top - document.querySelector('.blends h1').getBoundingClientRect().bottom) })
  check(clear7 >= 6, `at 1165×800 with the 50 g jar chosen: the page's first line ends ${clear7}px over the blend's heading (6 or more; under 0 it lies on it)`)
  // the terpenes one by one are a way to the side: back under the sentence (here by the Escape key) they are folded away again, the field
  // is as long as it was before they were asked for, and a scroll on from the sentence goes into the jars, not into the first kind
  // (once unfolded they stayed in the scroll's way, on a page loaded again too)
  await fresh(); await to(F + 900); await page.locator('.explore').click(); await toured()
  const open7 = await top('.cup') - F
  await page.keyboard.press('Escape'); await toured(); await still()
  const folded7 = [await top('.cup') - F, (await at()).y - F, await page.evaluate(() => JSON.parse(sessionStorage.getItem('highforest') || '{}').long || 0)].join()
  await flick()
  check(open7 === 3240 + 900 + 5 * 540 && folded7 === '3240,900,0' && (await at()).step === 6, `the terpenes asked for and left by Escape: unfolded the field is ${open7}px long (${3240 + 900 + 5 * 540}); back under the sentence its length, the page's place in it and what is kept for a reload stand as ${folded7} (3240,900,0); a scroll on from there names step ${(await at()).step + 1} (7, the jars)`)
  // loaded again, the page finds itself as it was: with the terpenes unfolded and the third of them on the stage it is as long as it was,
  // at the same place, with the same kind named (it started folded again, a shorter page, and the place the browser brought back lay
  // somewhere else in it); and the blend that stood, the second, stands
  await fresh()
  await page.locator('.bar .turn button').last().click(); await shifted()
  await to(F + 900); await page.locator('.explore').click(); await toured()
  for (const n of [1, 2]) { await page.locator('.tour button').last().click(); await toured() }
  const seen7 = async () => [(await at()).live, (await at()).y - F, (await at()).step, await page.evaluate(() => document.documentElement.scrollHeight)].join()
  const was7 = await seen7()
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(1500); await still()
  const now7 = await seen7()
  await to(0)
  check(now7 === was7 && was7.startsWith('true,') && (await at()).step === -1 && (await at()).slide === 1, `loaded again with the terpenes unfolded and the third on the stage: live, place in the field, step, the page's height stood as ${was7} and stand as ${now7}; back at the top slide ${(await at()).slide + 1} stands (2, the blend that stood before)`)

  const charted = () => fetched.filter(u => /\/vendor\/leaflet\.js$/.test(u) || TILES.test(u)).length, charts = charted()      // what the shops' map asks for
  await fresh(1440, 900)
  const ahead = charted() - charts
  // 11. The parts stand in the order a visit asks its questions in: the blends, their terpenes, the cup, the other ways, who makes the
  //    honey, what buyers say, what it is not, what is in it, the shops, the questions, a letter, the three together. (The jars' sizes
  //    had a part of their own: they are told by the keys under the jar, by the trio's prices and among the questions, and that was once too many.)
  const order = await page.evaluate(() => [...document.querySelectorAll('main > section')].map(s => s.className.split(' ')[0]).join())
  check(order === 'blends,field,cup,ways,dishes,people,voices,not,inside,range,shops,ask,write,three', `the parts of the page stand as ${order}`)
  // every way within the page leads somewhere, and every picture of the added parts has come
  const loose = await page.evaluate(async () => {
    const out = [...document.querySelectorAll('a[href^="#"]')].filter(a => a.getAttribute('href').length > 1 && !document.getElementById(a.getAttribute('href').slice(1))).map(a => `nothing at ${a.getAttribute('href')}`)
    for (const im of document.querySelectorAll('.ways img, .inside img')) { im.loading = 'eager'; await im.decode().catch(() => out.push(`no picture at ${im.getAttribute('src')}`)) }
    return out.join('; ')
  })
  check(!loose, `ways and pictures: ${loose}`)

  //     The page's first line says what this is before any blend is named. Each blend's sentence begins with its name and goes on to
  //     what is in it. The page's own words say taste, scent, hour and maker and nothing of an effect: the words the maker prints on the
  //     260 g and 500 g labels (Dynamisant / Uplifting, Focus calme / Calm Focus, Sommeil / Sleep) stay in the pictures of the jars and
  //     are not repeated in the text, and the foot of the page no longer has them to explain
  const first6 = await page.evaluate(() => { const text = el => el?.textContent.replace(/\s+/g, ' ').trim(); return { head: text(document.querySelector('.blends h1')), said: [...document.querySelectorAll('.slide .lede')].map(el => text(el).split(' ').slice(0, 4).join(' ')).join(' | '), own: text(document.querySelector('.blends')) + ' ' + text(document.querySelector('.three')), foot: text(document.querySelector('.end footer .fine')), sizes: [...document.querySelectorAll('.range')].map(el => `${el.querySelectorAll('.sizes > div').length} sizes, ${el.querySelector('img')?.getAttribute('src').split('/').pop()}`).join() } })
  check(first6.head === 'A spoonful of forest' && first6.said === 'Sunshine. Bright as fresh | Soothing Berry. A rose | Grounding Rest. Balsam fir,' && !/uplifting|a lift|calm focus|sleep/i.test(first6.own), `the page's first line reads "${first6.head}"; the blends' sentences begin "${first6.said}"; the blends and the trio say ${first6.own.match(/uplifting|a lift|calm focus|sleep/gi)?.join(', ') ?? 'nothing'} of an effect (nothing is due)`)
  check(first6.foot === 'A food, not a supplement. Not for infants under 12 months.' && first6.sizes === '4 sizes, jars-all.webp', `the foot of the page says: "${first6.foot}"; the shop's picture of all its jars stands once, as "${first6.sizes}" (4 sizes, jars-all.webp: it was taken out with the list of sizes, and asked back)`)

  //     Prices, sizes and cups stand in several places: the keys under the jar, the table of jars, the trio's table, two answers, the
  //     bar's and the ways' buttons, the cup's note. They agree: the keys under the jar and the trio's prices are the table the others
  //     are held to, and what the trio saves is three single jars less its own price.
  const money = await page.evaluate(() => {
    const text = el => el?.textContent.replace(/\s+/g, ' ').trim() ?? '', key = k => text(document.querySelector(`[data-t="${k}"]`)), n = s => +s.replace(/[^\d.]/g, ''), out = []
    const rows = [...document.querySelectorAll('.pick')].map(p => [...p.querySelectorAll('button')].map(b => `${b.dataset.kind}:${b.dataset.price}:${b.dataset.cups}`).join())
    if (new Set(rows).size !== 1) out.push(`the size keys differ between their ${rows.length} rows`)
    const own = Object.fromEntries([...document.querySelector('.pick').querySelectorAll('button')].map(b => [b.dataset.kind, { price: b.dataset.price, cups: +b.dataset.cups }]))
    const trio = Object.fromEntries([...document.querySelectorAll('.deal .sizes > div')].map(d => [d.dataset.kind, text(d.querySelector('dd:last-child'))]))
    const due = {
      'the 50 g key': [own[50].price, `${trio[50]} for the trio`],
      'jars.cups.50g': [key('jars.cups.50g'), `~${own[50].cups} cups`], 'jars.price.50g': [key('jars.price.50g'), `${trio[50]} the trio of three`],
      'jars.price.130g': [key('jars.price.130g'), `${own[130].price} three for ${trio[130]}`], 'jars.price.260g': [key('jars.price.260g'), `${own[260].price} three for ${trio[260]}`],
      'the 500 g row': [text(document.querySelector('.range .sizes > div:last-child .cost b')), own[500].price], 'jars.three500': [key('jars.three500'), 'three for CA$' + 3 * n(own[500].price) + ', shipped free'], 'the ways to buy': [[...document.querySelectorAll('.range .sizes > div')].map(d => d.querySelector('a.btn')?.getAttribute('href')).join(' '), ['https://highforest.ca/bundle-of-3-fr', ...Array(3).fill('https://highforest.ca/shop-wellness-honey')].join(' ')],
      'trio.note.130g': [key('trio.note.130g'), `CA$${3 * n(own[130].price) - n(trio[130])} less than three bought singly`], 'trio.note.260g': [key('trio.note.260g'), `CA$${3 * n(own[260].price) - n(trio[260])} less than three bought singly`],
      'ask.sizes.a': [key('ask.sizes.a'), `Each blend comes in 130 g (${own[130].price}), 260 g (${own[260].price}) and 500 g (${own[500].price}). The trio comes as three jars of 50 g (${trio[50]}), 130 g (${trio[130]}) or 260 g (${trio[260]}).`],
    }
    for (const [name, [is, should]] of Object.entries(due)) if (is !== should) out.push(`${name} reads "${is}" ("${should}" is due)`)
    const holds = {
      'jars.cups.130g': [key('jars.cups.130g'), `~${own[130].cups} cups`], 'jars.cups.260g': [key('jars.cups.260g'), `~${own[260].cups} cups`], 'jars.cups.500g': [key('jars.cups.500g'), `~${own[500].cups} cups`],
      'trio.note.50g': [key('trio.note.50g'), `about ${own[50].cups} cups of each`], 'cup.also': [key('cup.also'), `A 130 g jar makes about ${own[130].cups} cups`],
      'ask.cups.a, 130 g': [key('ask.cups.a'), `About ${own[130].cups} in a 130 g jar`], 'ask.cups.a, 260 g': [key('ask.cups.a'), `About ${own[260].cups} in a 260 g jar`], 'ask.cups.a, 500 g': [key('ask.cups.a'), `about ${own[500].cups} in a 500 g jar`],
      'nav.try': [key('nav.try'), trio[50]], 'ways.try': [key('ways.try'), trio[50]],
    }
    for (const [name, [is, part]] of Object.entries(holds)) if (!is.includes(part)) out.push(`${name} reads "${is}" (it should hold "${part}")`)
    return out.join('; ')
  })
  check(!money, `prices, sizes and cups across the page: ${money}`)
  //     Each blend's facts begin with the mood of its cup, a word said of the cup and its hour as of a room or a tune (the words that
  //     named an effect stay out), and the trio's row says the hour and that word. The shops are counted from their list wherever the
  //     page says how many: the figure in each blend's foot and in the trio's, the list's heading, the answer among the questions.
  const mood = await page.evaluate(() => { const text = el => el?.textContent.replace(/\s+/g, ' ').trim() ?? ''; return { facts: [...document.querySelectorAll('.slide .spec dl > div:first-child')].map(text).join(' | '), trio: [...document.querySelectorAll('.three .row span')].map(text).join(' | '), shops: document.querySelectorAll('.shops li[data-at]').length, said: [...[...document.querySelectorAll('.proof a[href="#shops"] b, [data-t="ask.shops.a"] b')].map(text), text(document.querySelector('#shops-h')).match(/\d+/)?.[0]].join(), left: document.querySelectorAll('[\\:text]').length } })
  check(mood.facts === 'MoodLively | MoodGentle | MoodQuiet' && mood.trio === 'Morning, lively | Afternoon, gentle | Evening, quiet', `the mood of each cup: the facts begin "${mood.facts}", the trio's row reads "${mood.trio}"`)
  check(mood.shops > 0 && mood.said === Array(6).fill(mood.shops).join() && !mood.left, `the shops counted from their list: ${mood.shops} in the list, and the page says ${mood.said} (six places); ${mood.left} places still wait for the count`)

  // 12. The other ways, headed as what they are (the heading was once the four names in a row, which said nothing): four of them, each
  //    named and said. The picture that follows has almost this part's colour for its sky, and begins in it: a ground of this colour lies
  //    over the picture's top and thins out down it, so no line parts the two.
  const ways = await page.evaluate(() => `${document.querySelector('.ways h2').textContent.replace(/\s+/g, ' ').trim()}. ` + [...document.querySelectorAll('.ways li')].map(li => `${li.querySelector('b')?.textContent}: ${li.querySelector('p')?.textContent.length > 20}`).join('; '))
  check(ways === 'More ways to enjoy it. Cold: true; From the spoon: true; In tea or milk: true; In the kitchen: true', `the other ways: ${ways}`)
  const seam = await page.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].join() }
    const ways = document.querySelector('.dishes'), next = ways.nextElementSibling, over = getComputedStyle(next, '::after')
    return { next: next.className, ground: rgb(getComputedStyle(ways).backgroundColor), above: rgb(getComputedStyle(next).getPropertyValue('--above').trim() || 'transparent'), laid: over.content !== 'none' && /^linear-gradient/.test(over.backgroundImage) && Math.round(over.getPropertyValue('top') === 'auto' ? 1 : parseFloat(over.top)) === 0 }
  })
  check(seam.next.split(' ')[0] === 'people' && seam.ground === seam.above && seam.laid, `after the other ways and the recipes comes .${seam.next}: this part's ground is ${seam.ground}, the picture's sky begins in ${seam.above}, and a ground that thins out ${seam.laid ? 'lies' : 'does not lie'} over the picture's top`)

  // 13. What is in the jar. Each blend names the terpenes the atlas gives it (atlas/data.mjs), each a way to its page, which is there.
  //    The nutrition panel is the shop's, word for word (assets.zyrosite.com/AE0aqKqr8MfK0R1n/nutrition_7g-90ZGE991PcBdg5rp.svg, the
  //    panel highforest.ca/shop-wellness-honey shows, read 2026-12-07): a teaspoon of 7 g, 20 Calories; fat 0 g, 0 %; carbohydrate 6 g;
  //    sugars 6 g, 6 %; protein 0 g; what it is a negligible source of; what a little and a lot are. It stands as a label's panel does:
  //    dark ink on white (7:1 at the least: WCAG 2.2, 1.4.6), in a frame. No rule lies over the three columns of blends.
  const inside = await page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), out = []
    for (const key of ['sun', 'berry', 'rest']) {
      const blend = { sun: 'sunshine', berry: 'berry', rest: 'rest' }[key], links = [...document.querySelectorAll(`.inside .blend.${key} dd a`)], ids = links.map(a => a.getAttribute('href').split('/').at(-2))
      const want = terpenes.filter(t => t.blends.includes(blend)).map(t => t.id)
      if ([...ids].sort().join() !== [...want].sort().join()) out.push(`${key} names ${ids.join()}, the atlas gives it ${want.join()}`)
      for (const a of links) if (!(await fetch(a.href)).ok) out.push(`no page at ${a.getAttribute('href')}`)
    }
    const text = el => el.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
    const panel = document.querySelector('.nutri .panel'), head = panel.querySelector('caption')
    const said = [text(head.firstChild), text(head.querySelector('span')), ...[...panel.querySelectorAll('tr')].map(tr => [...tr.children].map(text).filter(Boolean).join(' | ')), ...[...panel.querySelectorAll('p')].map(text)].join('; ')
    const due = 'Nutrition Facts; 1 teaspoon serving (7 g); Calories 20 | % Daily Value*; Fat 0 g | 0 %; Carbohydrate 6 g; Sugars 6 g | 6 %; Protein 0 g; Negligible source of saturated and trans fats, fibre, cholesterol, sodium, potassium, calcium and iron.; *5% or less is a little, 15% or more is a lot'
    if (said !== due) out.push(`the nutrition panel reads "${said}"`)
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
    const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const look = getComputedStyle(panel), ground = lum(rgb(look.backgroundColor)), ink = lum(rgb(look.color)), frame = parseFloat(look.borderTopWidth)
    if (ground < .9 || (ground + .05) / (ink + .05) < 7 || frame < 1.5) out.push(`the nutrition panel's ground has a luminance of ${ground.toFixed(2)}, its ink stands at ${((ground + .05) / (ink + .05)).toFixed(1)}:1 on it, its frame is ${frame}px`)
    const ruled = [...document.querySelectorAll('.inside .blend')].filter(b => parseFloat(getComputedStyle(b).borderTopWidth) > 0).length
    if (ruled) out.push(`${ruled} of the columns of blends have a rule over them`)
    return out.join('; ')
  })
  check(!inside, `what is in the jar: ${inside}`)

  // 14. The shops: as many as the heading says, each with its name, an address, a telephone number that dials what it shows (ten digits
  //     after Canada's 1; an extension is said, not dialled), beside the number a way to a page of its own (the name once was that way), and
  //     where it is, in the south of Quebec (latitude 45 to 46.5, longitude -74.5 to -71.5: the shop's own Google map, its KML read
  //     2026-12-07). The bar's menu leads to them.
  const shops = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('.shops li')], out = [], said = +document.querySelector('.shops h2').textContent.match(/\d+/)?.[0]
    if (rows.length !== said) out.push(`the heading says ${said} shops, the list has ${rows.length}`)
    for (const li of rows) {
      const name = li.querySelector('.shop')?.textContent.trim(), site = li.querySelector('a.site'), tel = li.querySelector('a.tel'), where = li.querySelector('address')?.textContent ?? '', [lat, lng] = (li.dataset.at ?? '').split(',').map(Number)
      if (!name) out.push('a shop has no name')
      if (!site || !/^https:\/\//.test(site.href) || tel?.nextElementSibling !== site) out.push(`${name}: its page is ${site?.getAttribute('href')}, ${tel?.nextElementSibling === site ? 'beside' : 'not beside'} its number`)
      if (!/, QC [A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(where)) out.push(`${name}: its address reads "${where}"`)
      if (tel?.getAttribute('href') !== 'tel:+1' + tel?.textContent.replace(/ ext\..*/, '').replace(/\D/g, '')) out.push(`${name}: ${tel?.textContent} dials ${tel?.getAttribute('href')}`)
      if (!(lat > 45 && lat < 46.5 && lng > -74.5 && lng < -71.5)) out.push(`${name} is at ${li.dataset.at}`)
    }
    if (!document.querySelector('.mast nav a[href="#shops"]')) out.push('the bar\'s menu does not lead to the shops')
    // on a wide window the list is as wide as its side, less the page's margin, and its heading stands on one line (it stood on two, in a third of the side)
    const side = document.querySelector('.shops .list').getBoundingClientRect(), h2 = document.querySelector('.shops h2'), rule = document.querySelector('.shops .region').getBoundingClientRect()
    const lines = Math.round(h2.getBoundingClientRect().height / parseFloat(getComputedStyle(h2).lineHeight))      // its words stand in slots of their own, a little taller than a line: the heading's own height tells its lines
    if (innerWidth > 860 && (lines > 1 || rule.width < side.width * .8)) out.push(`the list's heading stands on ${lines} lines, and the list is ${Math.round(rule.width)}px wide in a side of ${Math.round(side.width)}px`)
    return out.join('; ')
  })
  check(!shops, `the shops: ${shops}`)
  //     Their map is drawn on the page, and asked for only once it is near: a pin for every shop, all in sight, and every name in the
  //     list a key. A pin pressed opens its shop's words over it and nothing else (the shop's Google map opened a panel at its side): the
  //     name, the address, the number and the page the list gives that shop, on a dark ground, inside the map and under the bar. A name
  //     pressed takes the map to its pin and opens the same there. The map is kept from the wheel and the finger, so that a scroll that
  //     crosses it goes on down the page, until it is clicked or a shop is chosen: then the wheel is the map's (a shop's name pressed
  //     once zoomed the map to its pin and left it kept: a pinch then did nothing). A pinch on a trackpad, which comes as a wheel with
  //     the Control key, is the map's at any time. A pointer that leaves it, or a page that moves, keeps it again. The shop's own map
  //     opens on Google from the words under it. A pin's middle is white.
  await page.evaluate(() => document.querySelector('.shops').scrollIntoView())
  await page.waitForFunction(() => document.querySelectorAll('.map .pin').length, null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(900)
  const land = await page.evaluate(() => {
    const m = document.querySelector('.map').getBoundingClientRect(), l = document.querySelector('.map .land').getBoundingClientRect(), pins = [...document.querySelectorAll('.map .pin')].map(p => p.getBoundingClientRect()), top = Math.max(m.top, 0), foot = Math.min(l.bottom, innerHeight)
    return { pins: pins.length, seen: pins.filter(p => p.left >= l.left && p.right <= l.right && p.top >= l.top && p.bottom <= l.bottom).length, keys: document.querySelectorAll('.shops .shop button').length, out: document.querySelector('.shops .list > p a')?.href, under: Math.round(m.bottom - l.bottom), cap: !!document.querySelector('.map figcaption'),
      x: l.left + 60, y: foot - 90, off: m.right + 80 < innerWidth ? [m.right + 80, (top + foot) / 2] : [m.left + m.width / 2, foot + 40 < innerHeight ? foot + 40 : top - 40] }      // a place on the map with no pin and no key (its lower left), and a place beside the map (under it, on a narrow window)
  })
  check(land.pins === 14 && land.seen === 14 && land.keys === 14 && land.out === 'https://www.google.com/maps/d/viewer?mid=1lVhcM66w0uuQ0iWD3rss8DdMiyxvmHg' && !land.cap && !land.under, `the shops' map: ${land.pins} pins, ${land.seen} of them in sight, ${land.keys} names of the list are keys, the list's first words lead to ${land.out}; ${land.cap ? 'words stand' : 'nothing stands'} under the map, which ends ${land.under}px above its figure's foot (0: the figure is all map)`)
  check(!ahead && charted() > charts, `the shops' map: at the top of the page ${ahead} of its files had been asked for; with the shops reached, ${charted() - charts}`)
  const word = n => page.evaluate(n => {
    const p = document.querySelectorAll('.map .leaflet-popup'), li = document.querySelectorAll('.shops li')[n], text = el => el?.textContent.replace(/\s+/g, ' ').trim()
    if (p.length !== 1) return { open: p.length }
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const lum = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const r = p[0].getBoundingClientRect(), m = document.querySelector('.map .land').getBoundingClientRect(), bar = document.querySelector('.mast').getBoundingClientRect().bottom, pin = document.querySelectorAll('.map .pin')[n].getBoundingClientRect()
    const same = ['.shop', 'address'].every(q => text(p[0].querySelector(q)) === text(li.querySelector(q))) && ['a.tel', 'a.site'].every(q => p[0].querySelector(q)?.href === li.querySelector(q).href)
    return { open: 1, name: text(p[0].querySelector('.shop')), same, over: Math.abs(pin.left + pin.width / 2 - r.left - r.width / 2) < 24 && pin.top > r.bottom - 30 && pin.top < r.bottom + 16, inside: r.left >= m.left && r.right <= m.right && r.top >= Math.max(m.top, bar) - 1 && r.bottom <= m.bottom,
      ground: +lum(getComputedStyle(p[0].querySelector('.leaflet-popup-content-wrapper')).backgroundColor).toFixed(3), panel: document.querySelectorAll('.map .leaflet-popup, .map .leaflet-control-layers, .shops dialog, .shops [popover]').length }
  }, n)
  const worded = w => w.open === 1 && w.same && w.over && w.inside && w.ground < .1 && w.panel === 1
  const words14 = w => w.open !== 1 ? `${w.open} sets of words are open` : `the words of "${w.name}" are open, ${w.same ? 'as' : 'not as'} the list has that shop, ${w.over ? 'over' : 'not over'} its pin, ${w.inside ? 'inside' : 'not inside'} the map under the bar, on a ground of luminance ${w.ground} (dark is under 0.1); ${w.panel - 1} other panels are open`
  await page.locator('.map .pin').nth(13).click(); await page.waitForTimeout(900)
  let said14 = await word(13)
  check(worded(said14), `a pin pressed (the shop in the Laurentians): ${words14(said14)}`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  await page.locator('.shops .shop button').nth(4).click(); await page.waitForTimeout(1600)
  said14 = await word(4)
  check(worded(said14), `a shop's name pressed (the fifth of the list): ${words14(said14)}`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  const kept = () => page.evaluate(() => document.querySelector('.map').classList.contains('kept') ? 'kept' : 'let go')
  const chosen = await kept()      // a shop has just been chosen, by its name
  await page.mouse.move(...land.off, { steps: 4 }); await page.mouse.move(land.x, land.y, { steps: 4 }); await page.mouse.move(...land.off, { steps: 4 })      // the pointer comes over the map and leaves it
  const left = await kept()
  // a pinch over the kept map: the map takes it (its zoom changes: its pins stand elsewhere), the page neither moves nor grows
  const pinch = await (async () => {
    const pins = () => page.evaluate(() => [...document.querySelectorAll('.map .pin')].map(p => Math.round(p.getBoundingClientRect().left)).join()), was = await pins(), y = await page.evaluate(() => scrollY)
    await page.mouse.move(land.x, land.y); await page.keyboard.down('Control'); sent++; await page.mouse.wheel(0, -240); await page.keyboard.up('Control'); await page.waitForTimeout(900)
    return { moved: await pins() !== was, page: await page.evaluate(y => Math.round(scrollY - y), y), state: await kept() }
  })()
  const dot = await page.evaluate(() => { const pen = document.createElement('canvas').getContext('2d'); pen.fillStyle = getComputedStyle(document.querySelector('.map .pin circle')).fill; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3) })
  check(chosen === 'let go' && left === 'kept' && pinch.moved && !pinch.page && pinch.state === 'let go', `the shops' map with a shop chosen is ${chosen}; the pointer gone over it and off again, ${left}; a pinch over it then ${pinch.moved ? 'zooms it' : 'does not zoom it'}, moves the page ${pinch.page}px, and leaves it ${pinch.state}`)
  check(dot.every(v => v > 235), `a pin's middle is rgb(${dot.join(', ')}), not white`)
  await page.mouse.move(...land.off, { steps: 4 })
  const turns = async () => { await page.mouse.move(land.x, land.y); const y = await page.evaluate(() => scrollY); sent++; await page.mouse.wheel(0, 200); await page.waitForTimeout(700); const by = await page.evaluate(y => Math.round(scrollY - y), y); await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(300); return `the page goes ${by}px` }
  const states = [`${await kept()}, ${await turns()}`]
  await page.mouse.click(land.x, land.y); states.push(`${await kept()}, ${await turns()}`)
  await page.mouse.move(...land.off, { steps: 4 }); states.push(await kept())
  await page.mouse.click(land.x, land.y); await page.evaluate(() => scrollBy(0, 40)); await page.waitForTimeout(400); states.push(await kept())      // the page is moved by itself: a wheel over a map let go is the map's to take
  check(states.join('; ') === 'kept, the page goes 200px; let go, the page goes 0px; kept; kept', `the shops' map as it is come to, clicked, left by the pointer, and clicked before the page moves, with a turn of the wheel over it the first two times: ${states.join('; ')}`)
  //     The map is the height of the window under the bar and stays there while the list goes by beside it (it once stood small in a
  //     column with the heading, over a list three shops wide); on a phone it lies the width of the window over the list
  const spread = () => page.evaluate(() => {
    const m = document.querySelector('.map').getBoundingClientRect(), l = document.querySelector('.shops .list').getBoundingClientRect(), bar = document.querySelector('.mast').getBoundingClientRect().bottom
    return { top: Math.round(m.top - bar), foot: Math.round(innerHeight - m.bottom), left: Math.round(m.left), wide: Math.round(m.width), high: Math.round(m.height), beside: Math.round(l.left - m.right), under: Math.round(l.top - m.bottom) }
  })
  await to(await top('.shops') + 500)
  let map = await spread()
  check(Math.abs(map.top) <= 12 && map.foot === 0 && map.left === 0 && map.beside === 0 && map.wide > 1440 * .55, `the shops' map at 1440, the list 500px on its way: the map begins ${map.top}px under the bar and ends ${map.foot}px over the window's foot, ${map.left}px from its left edge, ${map.wide}px wide; the list begins ${map.beside}px to its right`)
  await fresh(390, 844); await to(await top('.shops'))
  map = await spread()
  check(map.left === 0 && map.wide === 390 && map.high >= 300 && map.high <= 844 * .8 && map.under === 0, `the shops' map at 390: it begins ${map.left}px from the window's left edge, ${map.wide}px wide and ${map.high}px high, and the list begins ${map.under}px under it`)
  // a name pressed on a phone, where the list lies under the map: the page goes up to the map, and the words are open over the pin, under the bar
  await page.waitForFunction(() => document.querySelectorAll('.shops .shop button').length, null, { timeout: 15000 }).catch(() => {})
  await page.locator('.shops .shop button').nth(9).scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await page.locator('.shops .shop button').nth(9).click(); await page.waitForTimeout(2000)
  said14 = await word(9)
  check(worded(said14), `a shop's name pressed at 390 (the tenth of the list): ${words14(said14)}`)

  // 15. The letter. Sent empty it goes nowhere; filled in, it opens the reader's mail program with the message, the name and the address
  //    in it (a browser with the Navigation API says where a page is about to go, and can be asked not to: only such a one is asked).
  const letter = await page.evaluate(async () => {
    if (!self.navigation) return 'skipped'
    const went = []; navigation.addEventListener('navigate', e => { went.push(e.destination.url); e.preventDefault() })
    const form = document.querySelector('.write form'), field = n => form.elements[n]
    form.requestSubmit(); await new Promise(r => setTimeout(r, 100))
    const empty = went.length
    field('name').value = 'Anne Tremblay'; field('email').value = 'anne@example.com'; field('message').value = 'Do you ship to Gaspé?'
    form.requestSubmit(); await new Promise(r => setTimeout(r, 100))
    return JSON.stringify([empty, went.map(decodeURIComponent)])
  })
  check(letter === 'skipped' || letter === JSON.stringify([0, ['mailto:info@highforest.world?subject=From the site: Anne Tremblay&body=Do you ship to Gaspé?\n\nAnne Tremblay\nanne@example.com']]), `the letter: sent empty and then filled in, the page went to ${letter}`)

  // 16. The bar leads to the French page (fr.html, built by tools/lang.py), said in French; the cup's warmth is in
  //    Fahrenheit too (40 to 50 °C is 104 to 122 °F).
  const lang = await page.evaluate(() => { const a = document.querySelector('.mast a.lang'); return `${a?.href} ${a?.lang} ${a?.hreflang}; ${document.querySelector('.cup .sum p')?.textContent.replace(/ /g, ' ')}` })
  check(lang === new URL('fr.html', url).href + ' fr fr; 104–122 °F in the cup: warm, not boiling', `the bar's way to the French page, and the cup's warmth: ${lang}`)

  // 17. Nothing of the added parts is wider than the window, a phone's or a desk's, and a finger can take every way in them
  //    (WCAG 2.2, 2.5.8: 24 by 24 CSS pixels at the least; ways that stand in a sentence are exempt).
  for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
    await fresh(w, h)
    const wide = await page.evaluate(() => {
      const out = [], W = document.documentElement.clientWidth
      if (document.documentElement.scrollWidth > W) out.push(`the page is ${document.documentElement.scrollWidth}px wide`)
      for (const el of document.querySelectorAll('.ways *, .inside *, .shops *, .write *')) { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) { out.push(`${el.tagName.toLowerCase()}.${el.className} of .${el.closest('section').className} reaches from ${Math.round(r.left)} to ${Math.round(r.right)}`); break } }
      for (const a of document.querySelectorAll('.shops li a, .write button, .write input, .write textarea')) { const r = a.getBoundingClientRect(); if (r.width < 24 || r.height < 24) { out.push(`${a.textContent.trim().slice(0, 30) || a.name} is ${Math.round(r.width)}×${Math.round(r.height)} to the finger`); break } }
      return out.join('; ')
    })
    check(!wide, `at ${w}×${h}: ${wide}`)
  }
  // 18. A terpene's dossier. Every way to a terpene's page in the atlas (its name under its plants, its plant in the field, its row in a
  //     blend's tip, its name where the jars' contents are listed) says it opens a dialog, and pressed plain it does: the atlas's own
  //     dossier of that terpene (botanical-terpenes/index.html keeps one in each tile), over this page, in the atlas's own style, its
  //     pictures and its ways leading from the atlas's folder. The page behind stands still and its address does not change. The key
  //     at its side goes to the terpene after it. Escape closes it and so does Back, and the page is where it was. From a blend's tip
  //     it opens the same, and the tip goes. Where the atlas cannot be had, the link leads to the terpene's page as it always did.
  await fresh()
  const meant = await page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), ids = new Set(terpenes.map(t => t.id)), id = a => new URL(a.href).pathname.match(/\/botanical-terpenes\/([^/]+)\/$/)?.[1]
    const ways = [...document.querySelectorAll('a[href]')].filter(a => ids.has(id(a)))
    return { ways: ways.length, said: ways.filter(a => a.getAttribute('aria-haspopup') === 'dialog').length, others: [...document.querySelectorAll('a[aria-haspopup="dialog"]')].filter(a => !ids.has(id(a)) && !a.matches('.pot')).length }
  })
  check(meant.ways > 40 && meant.said === meant.ways && !meant.others, `the ways to a terpene's page: ${meant.said} of ${meant.ways} say they open a dialog, and ${meant.others} other links say so`)
  const layer = () => page.evaluate(async () => {
    const v = [...document.body.children].find(el => el.shadowRoot)?.shadowRoot.querySelector('dialog')
    if (!v?.open) return { open: false, held: document.documentElement.classList.contains('reading'), state: JSON.stringify(history.state), y: Math.round(scrollY) }
    const img = v.querySelector('.plate img'); await img?.decode().catch(() => {})
    return { open: true, named: v.getAttribute('aria-label'), head: v.querySelector('.dossier-head h3')?.textContent, plate: img?.naturalWidth > 0 && new URL(img.src).pathname, turns: !!v.querySelector('.turn-key'), paper: getComputedStyle(v.querySelector('.viewer-panel')).backgroundColor,
      own: v.querySelector('.own a')?.href, next: v.querySelector('.viewer-next').dataset.to, held: document.documentElement.classList.contains('reading'), state: JSON.stringify(history.state), y: Math.round(scrollY) }
  })
  const opens = () => page.waitForFunction(() => [...document.body.children].some(el => el.shadowRoot?.querySelector('dialog[open]')), null, { timeout: 15000 }).then(() => page.waitForTimeout(500), () => {})
  const G = await top('.field'); await to(G + 900); await page.locator('.explore').click(); await toured()
  const here6 = page.url(), stood6 = (await at()).y, way = page.locator('.step[data-on] a.terp').first(), name6 = (await way.textContent()).trim()
  await way.click(); await opens()
  let leaf = await layer()
  check(leaf.open && leaf.named === name6 && leaf.head === name6 && leaf.plate === '/botanical-terpenes/plates/limonene.webp' && leaf.turns && leaf.own === 'http://localhost:4173/botanical-terpenes/limonene/',
    `a terpene's name pressed (${name6}): its dossier is ${leaf.open ? 'open' : 'not open'}, named "${leaf.named}" and headed "${leaf.head}", its plate ${leaf.plate || 'not shown'}, its molecule ${leaf.turns ? 'turns' : 'does not turn'}, and its way to its own page leads to ${leaf.own}`)
  check(leaf.open && !/rgba\(0, 0, 0, 0\)|transparent/.test(leaf.paper) && leaf.held && page.url() === here6 && leaf.y === stood6, `the dossier open: its sheet's ground is ${leaf.paper} (the atlas's stylesheet gives it one), the page behind is ${leaf.held ? 'held' : 'not held'} at ${leaf.y} (it stood at ${stood6}), and the address is ${page.url()}`)
  const after6 = leaf.next
  await page.locator('dialog.viewer .viewer-next').click(); await page.waitForTimeout(400)
  leaf = await layer()
  check(leaf.open && leaf.own === `http://localhost:4173/botanical-terpenes/${after6}/` && leaf.next !== after6, `the key to the terpene after: the dossier is of ${leaf.own?.split('/').at(-2)} (it should be of ${after6}), and its key now leads to ${leaf.next}`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  leaf = await layer()
  check(!leaf.open && !leaf.held && leaf.state === 'null' && leaf.y === stood6 && page.url() === here6 && (await at()).step === 0, `Escape with a dossier open: it is ${leaf.open ? 'open' : 'shut'}, the page ${leaf.held ? 'still held' : 'let go'} at ${leaf.y} on step ${(await at()).step + 1}, its history says ${leaf.state}, its address is ${page.url()}`)
  await way.click(); await opens(); await page.goBack(); await page.waitForTimeout(600)
  leaf = await layer()
  check(!leaf.open && !leaf.held && page.url() === here6 && leaf.y === stood6, `Back with a dossier open: it is ${leaf.open ? 'open' : 'shut'}, the page ${leaf.held ? 'still held' : 'let go'} at ${leaf.y}, its address is ${page.url()}`)
  await to(0); await page.locator('.slide.sun .seal').click(); await page.waitForTimeout(500)
  const row = page.locator('#in-sunshine .rows a').nth(1), name7 = (await row.textContent()).trim()
  await row.click(); await opens()
  leaf = await layer()
  check(leaf.open && name7.startsWith(leaf.named) && await open() === '', `a row of a blend's tip pressed (${name7}): the dossier is ${leaf.open ? `open, named "${leaf.named}"` : 'not open'}, and the tips open are "${await open()}"`)
  // where less motion is asked for the page is a document, and a name opens its dossier the same
  await page.emulateMedia({ reducedMotion: 'reduce' }); await fresh(1280, 800)
  await page.locator('a.terp').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await page.locator('a.terp').first().click(); await opens()
  leaf = await layer()
  check(leaf.open && leaf.named === name6, `with less motion asked for, a terpene's name pressed: its dossier is ${leaf.open ? `open, named "${leaf.named}"` : 'not open'}`)
  await page.emulateMedia({ reducedMotion: null })
  // the atlas's index refused: the name leads to the terpene's page
  const refuse = r => r.abort()
  page.off('console', heard)      // a file refused is an error the browser reports, and here it is the check's doing
  await page.route('**/botanical-terpenes/index.html', refuse)
  await fresh(); await to(G + 900); await page.locator('.explore').click(); await toured()
  await page.locator('.step[data-on] a.terp').first().click()
  const gone = await page.waitForURL('**/botanical-terpenes/limonene/', { timeout: 10000 }).then(() => true, () => false)
  check(gone, `the atlas's index refused, a terpene's name pressed: the page is at ${page.url()}, not at the terpene's page`)
  await page.unroute('**/botanical-terpenes/index.html', refuse); await page.goto('about:blank'); page.on('console', heard)
  // 21. What is in each jar, under it. Where the kinds have gone into the three jars, each jar's terpenes stand under it: the ones the
  //     atlas gives that blend (atlas/data.mjs), a plant and a name to each, each a way to the terpene's dossier. On a wide stage a
  //     column to a jar, its middle under its own jar's, two names side by side in the type the terpenes' names are set in beside their
  //     plants, none broken over two lines, none on another column's or on the step's words, which stand to the left of the jars, the
  //     sentence under the heading; on a narrow one a row to a jar, drawn sideways by a finger, each name a whole finger high.
  for (const [w, h] of [[1440, 900], [1100, 700], [390, 844], [320, 568]]) {
    await fresh(w, h); await to(await top('.field') + Math.round(2.6 * h)); await page.waitForTimeout(1200)
    const filled = await page.evaluate(async () => {
      const { terpenes } = await import('/atlas/data.mjs'), out = [], stage = document.querySelector('.field .stage').getBoundingClientRect(), fills = document.querySelector('.fills')
      if (+getComputedStyle(fills).opacity !== 1 || getComputedStyle(fills).visibility !== 'visible') return 'the lists are not seen'
      const cols = [...document.querySelectorAll('.jarful > li')], jars = [...document.querySelectorAll('.field .trio:not(.fore) figure')].map(f => f.getBoundingClientRect()), wide = getComputedStyle(document.querySelector('.jarful')).gridTemplateColumns.split(' ').length === 3
      const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1, words = el => { const q = document.createRange(); q.selectNodeContents(el); return q.getBoundingClientRect() }
      const others = [...document.querySelectorAll('.step[data-on] .copy:not(.fills) h3, .step[data-on] .copy:not(.fills) p, .field .index li')].filter(el => el.checkVisibility({ checkOpacity: true, visibilityProperty: true })).map(words)
      cols.forEach((col, i) => {
        const key = ['sunshine', 'berry', 'rest'][i], links = [...col.querySelectorAll('a')], ids = links.map(a => a.getAttribute('href').split('/').at(-2)), want = terpenes.filter(t => t.blends.includes(key)).map(t => t.id), box = col.getBoundingClientRect(), name = col.querySelector('b').textContent
        if ([...ids].sort().join() !== [...want].sort().join()) out.push(`${name} lists ${ids.join()}, the atlas gives it ${want.join()}`)
        for (const a of links) {
          const r = a.getBoundingClientRect(), t = words(a.querySelector('span')), said = a.textContent.trim()
          if (a.getAttribute('aria-haspopup') !== 'dialog') out.push(`${said} does not say it opens a dialog`)
          if (!a.querySelector('img')?.naturalWidth && a.querySelector('img')?.complete) out.push(`${said} has no picture`)
          if (new Set([...(() => { const q = document.createRange(); q.selectNodeContents(a.querySelector('span')); return q.getClientRects() })()].map(b => Math.round(b.top / 6))).size > 1) out.push(`${said} is broken over two lines`)
          if (wide) {
            if (t.left < stage.left || t.right > stage.right || t.bottom > stage.bottom) out.push(`${said} is off the stage`)
            if (others.some(o => hit(t, o))) out.push(`${said} lies on other words of the step or on the list at the side`)
            for (const b of links) if (b !== a && hit(t, words(b.querySelector('span')))) out.push(`${said} lies on ${b.textContent.trim()}`)
            for (const other of cols) if (other !== col) for (const b of other.querySelectorAll('a')) if (hit(t, words(b.querySelector('span')))) out.push(`${said} of ${name} lies on ${b.textContent.trim()} of the next jar`)
          } else if (r.height < 44) out.push(`${said} is ${Math.round(r.height)}px to the finger`)
        }
        if (wide ? Math.abs(box.left + box.width / 2 - jars[i].left - jars[i].width / 2) > 24 || box.top < jars[i].bottom - jars[i].height * .12 : box.top < Math.max(...jars.map(j => j.bottom)) - jars[0].height * .12 || box.bottom > stage.bottom) out.push(`the list of ${name} stands from ${Math.round(box.left)},${Math.round(box.top)} to ${Math.round(box.right)},${Math.round(box.bottom)}, not under its jar (${Math.round(jars[i].left)} to ${Math.round(jars[i].right)}, down to ${Math.round(jars[i].bottom)})`)
      })
      if (!wide && others.some(o => cols.some(c => hit(c.getBoundingClientRect(), o)))) out.push('a row lies on the step\'s own words')
      return [...new Set(out)].slice(0, 6).join('; ')
    })
    check(!filled, `what is in each jar at ${w}×${h}: ${filled}`)
  }
  await fresh(); await to(await top('.field') + 2340); await page.waitForTimeout(1200)
  await page.locator('.jarful a').first().click(); await opens()
  const fromJar = await layer()
  check(fromJar.open && fromJar.named === 'Limonene', `a terpene under its jar pressed: its dossier is ${fromJar.open ? `open, named "${fromJar.named}"` : 'not open'}`)

  // 20. A question's answer opens over a moment, where a browser can run a height to its own measure (it was there at once): watched
  //     frame by frame for a second, the question is seen at heights between shut and open. Elsewhere nothing is claimed.
  await fresh(); await page.evaluate(() => document.querySelector('.qa').scrollIntoView({ block: 'center' })); await page.waitForTimeout(600)
  const opening = await page.evaluate(() => new Promise(done => {
    if (!CSS.supports('selector(::details-content)') || !CSS.supports('interpolate-size', 'allow-keywords')) return done('skipped')
    const d = document.querySelector('.qa details:not([open])'), high = () => Math.round(d.getBoundingClientRect().height), seen = new Set([high()]), t0 = performance.now()
    d.querySelector('summary').click()
    const look = () => { seen.add(high()); performance.now() - t0 < 1000 ? requestAnimationFrame(look) : done([...seen].join()) }
    look()
  }))
  check(opening === 'skipped' || opening.split(',').length > 3, `a question opened and watched for a second: it was seen ${opening} px high (shut, open, and heights between them)`)

  // 19. The three together, drawn. Once their part is near, the three jars of the row are drawn in light on one canvas (assets/row.js),
  //     each over its photograph, which is no longer seen and is still what a hand takes; and each row of the trio's prices is a key.
  //     The 130 g jars stand first, as high as the photographs' own. A row pressed stands the three as that size, on the same ground:
  //     the 260 g jars taller, and still under the heading; the 50 g jars a little taller than the 130 g ones. A jar taken and turned
  //     is not followed to the shop when it is let go. On a phone the same. Where less motion is asked for, the list is a list and the
  //     photographs stand.
  //     (The row draws only when something changes, and a canvas keeps its picture only until it has been shown. So the check has it drawn
  //     again by telling it its context has come back, as a browser does after losing one, and reads it at once: that it then draws is asked too.)
  const stoodAs = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const cv = document.querySelector('.shelf .shots'); cv.dispatchEvent(new Event('webglcontextrestored'))
    const a = cv.getBoundingClientRect(), k = cv.height / a.height, pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    pen.canvas.width = 1; pen.canvas.height = cv.height
    const shelf = document.querySelector('.shelf').getBoundingClientRect()
    const jars = [...document.querySelectorAll('.shelf img[data-jar]')].map(img => {
      const r = img.getBoundingClientRect()
      pen.clearRect(0, 0, 1, cv.height); pen.drawImage(cv, Math.round((r.left + r.width / 2 - a.left) * k), 0, 1, cv.height, 0, 0, 1, cv.height)
      const d = pen.getImageData(0, 0, 1, cv.height).data, rows = []
      for (let y = 0; y < cv.height; y++) if (d[y * 4 + 3] > 250) rows.push(y)
      return { top: Math.round(rows[0] / k + a.top - shelf.top), foot: Math.round(rows.at(-1) / k + a.top - shelf.top), seen: +getComputedStyle(img).opacity, box: Math.round(r.height) }      // from the row's own top: what is over the row may still be finding its height
    })
    done({ jars, live: document.querySelector('.shelf').hasAttribute('data-live'), pressed: [...document.querySelectorAll('.deal .sizes > div')].filter(d => d.querySelector('button')?.ariaPressed === 'true').map(d => d.dataset.kind).join(), keys: document.querySelectorAll('.deal .sizes button').length, head: Math.round(document.querySelector('.three h2').getBoundingClientRect().bottom - shelf.top) })
  }))))
  const size6 = async g => { await page.locator(`.deal .sizes div[data-kind="${g}"] button`).click(); await page.mouse.move(4, 4); await page.waitForTimeout(g === 130 ? 1500 : 4000); return stoodAs() }      // the pointer is taken off the row first: a jar leans toward a pointer near it
  const whole6 = t => t.jars.every(j => j.foot > j.top && !j.seen), highs = t => t.jars.map(j => `${j.top} to ${j.foot}`).join(', ')
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await fresh(w, h); await to(await top('.three'))
    await page.waitForFunction(() => document.querySelector('.shelf[data-live]'), null, { timeout: 20000 }).catch(() => {}); await page.mouse.move(4, 4); await page.waitForTimeout(2200)
    const t130 = await stoodAs()
    check(t130.live && t130.keys === 3 && t130.pressed === '130' && whole6(t130), `the trio at ${w}: the jars are ${t130.live ? 'drawn' : 'not drawn'}, ${t130.keys} rows of the prices are keys, the one pressed is ${t130.pressed}; the jars stand ${highs(t130)} down from the row's top, their photographs ${t130.jars.map(j => j.seen ? 'seen' : 'unseen').join(', ')}`)
    const own = t130.jars.map(j => (j.foot - j.top) / j.box)
    check(own.every(v => v > .7 && v < 1), `the trio's 130 g jars at ${w}: they are ${own.map(v => v.toFixed(2)).join(', ')} of their photographs' height (the photographs' own jars are about 0.86)`)
    const t260 = await size6(260)
    check(t260.pressed === '260' && whole6(t260) && t260.jars.every((j, i) => j.top < t130.jars[i].top - 0.2 * (t130.jars[i].foot - t130.jars[i].top) && Math.abs(j.foot - t130.jars[i].foot) < 8 && j.top > t260.head), `the trio's 260 g jars at ${w}: the row pressed is ${t260.pressed}; they stand ${highs(t260)} (the 130 g jars stood ${highs(t130)}: taller, on the same ground), and the heading ends at ${t260.head}`)
    const t50 = await size6(50)
    check(t50.pressed === '50' && whole6(t50) && t50.jars.every((j, i) => j.top < t130.jars[i].top && j.top > t260.jars[i].top && Math.abs(j.foot - t130.jars[i].foot) < 8), `the trio's 50 g jars at ${w}: the row pressed is ${t50.pressed}; they stand ${highs(t50)} (between the 130 g jars' ${highs(t130)} and the 260 g jars' ${highs(t260)})`)
    const again = await size6(130)
    check(again.pressed === '130' && again.jars.every((j, i) => Math.abs(j.top - t130.jars[i].top) < 3), `the trio's 130 g jars asked for again at ${w}: the row pressed is ${again.pressed}; they stand ${highs(again)} (they stood ${highs(t130)})`)
    if (w > 1000) {
      const held6 = await page.locator('.shelf img[data-jar]').first().boundingBox(), at6 = page.url()
      await page.mouse.move(held6.x + held6.width / 2 - 40, held6.y + held6.height / 2); await page.mouse.down(); await page.mouse.move(held6.x + held6.width / 2 + 40, held6.y + held6.height / 2, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(600)
      check(page.url() === at6, `a jar of the trio taken and turned: let go, the page is at ${page.url()}`)
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' }); await fresh(1280, 800)
  await page.evaluate(() => document.querySelector('.three').scrollIntoView()); await page.waitForTimeout(1500)
  const still6 = await page.evaluate(() => ({ keys: document.querySelectorAll('.deal .sizes button').length, canvas: !!document.querySelector('.shelf .shots'), photos: [...document.querySelectorAll('.shelf img[data-jar]')].filter(i => i.checkVisibility({ checkOpacity: true })).length }))
  check(!still6.keys && !still6.canvas && still6.photos === 3, `with less motion asked for, the trio: ${still6.keys} rows of the prices are keys, the jars are ${still6.canvas ? 'drawn' : 'not drawn'}, ${still6.photos} of 3 photographs stand`)
  await page.emulateMedia({ reducedMotion: null })


  await tally()
  if (stray) failures.unshift(`a hand scrolled the window while the check ran (${stray} turns of the wheel it did not send): what follows may come of that. Run it headless, or with the pointer off the window`)
  check(!said.length, `the page reported: ${said.join(' | ').slice(0, 300)}`)
  page.off('request', noted); page.off('console', heard); page.off('pageerror', thrown); await page.unroute(TILES, tile)
  return leave(failures)
}
