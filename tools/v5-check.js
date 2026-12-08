// Checks of prototypes/v5.html that only a browser can make. Those of the pages it grew from
// (tools/v3-check.js, tools/v4-check.js) are each a fault that got through once and are kept; the rest
// hold what this page added: a jar that shows its lid's top, turns in the hand and changes size; a tip of
// each blend's terpenes beside its seal, and one at each jar that carries a terpene; the wood that opens round the jar after the last blend; a field of plants that comes
// up over it, rises under its sentence by the clock, is dived into at a lemon that is in sight and goes from kind
// to kind, then, by the clock, falls into open jars that lids close and are turned down on; an index that leads;
// words that stand with their step; a film of the cup being made, a frame for each place of the scroll, the cup
// seen from a little way round where the film stands still and a fine pointer is to one side of it.
// A Playwright function, not a module: hand it a page of a browser that has WebGL2 (without it the page
// stays a document and there is no stage to check), with the repo served at localhost:4173
// (python3 -m http.server 4173). It returns the list of failures; an empty list is a pass.
// Best a headless browser: a window on the desk is scrolled by the hand on the trackpad too, and the check
// can only say that it was (it once reported three faults of the blends that were a hand's).
// The page is kept as it stood on 2026-12-07; prototypes/v6.html has grown on from it, and tools/v6-check.js holds that page.
//   const failures = await (eval(readFileSync('tools/v5-check.js', 'utf8')))(page)
async page => {
  const url = 'http://localhost:4173/prototypes/v5.html', failures = [], said = []
  const check = (ok, what) => { if (!ok) failures.push(what) }
  // a browser new to the site asks its root for an icon; this server has none to give, and that is no word of the page's
  const heard = m => m.type() === 'error' && !m.location().url.endsWith('/favicon.ico') && said.push(m.text()), thrown = e => said.push(String(e))
  page.on('console', heard); page.on('pageerror', thrown)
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
  // the page has come to rest: twice at the same place, 0.7 s apart. A scroll let go stands a moment before it is carried on: ScrollTrigger
  // calls it ended 0.2 to 0.45 s after its last move, carries it on 0.05 s later, and the first frames of that are less than a pixel
  // (WebKit, measured 2026-12-06: 245 to 430 ms from the wheel to the first pixel; half a second apart read a flick there as at rest)
  // A page that never rests is a fault to name, not a check to hang on: after 28 s it is said where the page was still going
  const still = async () => {
    let was = -1, y, n = 0
    for (; (y = await page.evaluate(() => scrollY)) !== was && n < 40; was = y, n++) await page.waitForTimeout(700)
    check(n < 40, `the page did not come to rest in 28 s: still moving at ${Math.round(y)} of a window ${JSON.stringify(page.viewportSize())}`)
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

  // 1. The blends. A scroll comes to rest on the slide nearest where it stopped: one that has gone more than half way to the next is
  //    carried on to it and no farther, one that has not returns to the slide it left (any flick once went on, and a slide changed
  //    under a hand that had barely moved); the round keys step, and the one that leads nowhere says so; only the slide at
  //    rest can be reached (the words of the other two once took the Tab key). The honey comes from the right: while it passes, the
  //    next blend shows on the right of it, its words too, and the words of the blend that goes are cut by the same edge (they once
  //    stood on over the next blend's ground and went half a second later). Past the last slide the wood opens round the
  //    jar: a flick rests there, what is true of the honey stands about the jar in its ring, and the slide's
  //    bar has gone; a flick back returns to the last slide, whole.
  await page.evaluate(() => scrollTo(0, 260))
  let wet = ''
  for (let i = 0; i < 30 && !wet.startsWith('polygon'); i++) { await page.waitForTimeout(50); wet = await page.evaluate(() => document.querySelectorAll('.slide .back')[1].style.clipPath) }
  check(wet.startsWith('polygon(1440px 0px'), `the blends: while the honey passes, the next blend is cut to ${wet.slice(0, 28) || 'nothing'}, not to the right of the edge`)
  // held a third of the way: all that stands before the jar on the first slide, its words too, is kept to the left of the edge that cuts the
  // second blend's ground, and all of the second's to the right of it, to a fifth of a pixel, where each stands in the window
  await hold(300)
  const edged = await page.evaluate(() => {
    const pts = el => { const r = el.getBoundingClientRect(); return [...el.style.clipPath.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(m => [+m[1] + r.left, +m[2] + r.top]) }
    const [a, b] = document.querySelectorAll('.slide'), edge = pts(b.querySelector('.back')).slice(1, -1), out = []
    if (edge.length < 8) return `the second blend's ground is cut by ${edge.length} points`
    for (const [s, far, name] of [[a, 0, 'first'], [b, innerWidth, 'second']]) for (const el of s.querySelectorAll('.copy, .spec')) {
      const p = pts(el), off = p.length === edge.length + 2 ? Math.max(...edge.map(([x, y], i) => Math.hypot(p[i + 1][0] - x, p[i + 1][1] - y)), Math.abs(p[0][0] - far), Math.abs(p.at(-1)[0] - far)) : Infinity
      if (getComputedStyle(el).visibility !== 'visible' || off > .2) out.push(`the ${name} blend's .${el.className.split(' ')[0]} is ${getComputedStyle(el).visibility}, ${off === Infinity ? 'not cut by the edge' : `cut ${off.toFixed(1)}px off it`}`)
    }
    return out.join('; ')
  })
  check(!edged, `the blends, held a third of the way to the second: ${edged}`)
  await free(); await to(0); await wheel(400)
  let now = await at()
  check(now.slide === 0 && now.y === 0, `the blends: a scroll of 400px from the first slide, short of half way to the second, rests on slide ${now.slide + 1} at ${now.y}`)
  await flick()
  now = await at()
  check(now.slide === 1 && now.y === 900, `the blends: a scroll past half way from the first slide rests on slide ${now.slide + 1} at ${now.y}`)
  await flick()
  now = await at()
  check(now.slide === 2 && now.y === 1800, `the blends: a second one rests on slide ${now.slide + 1} at ${now.y}`)
  await wheel(-40)
  check((await at()).y === 1800, `the blends: a scroll of 40px off the last slide ends at ${(await at()).y}, not back on it`)
  await page.locator('.turn button').first().click(); await page.waitForTimeout(400); await still()
  check((await at()).slide === 1, `the blends: the key for the one before leads from the third slide to slide ${(await at()).slide + 1}`)
  const reach = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => [...s.querySelectorAll('.copy, .spec')].every(el => !el.inert)).join())
  check(reach === 'false,true,false', `the blends, at rest on the second slide: the slides whose words can be reached are ${reach}`)
  await page.locator('.turn button').last().click(); await page.waitForTimeout(400); await still()
  const end = await page.evaluate(() => [...document.querySelectorAll('.turn button')].map(b => b.ariaDisabled).join())
  check((await at()).slide === 2 && end === 'false,true', `the blends: the key for the next leads to slide ${(await at()).slide + 1}, and the keys say ${end} to leading nowhere`)
  const wood = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => {
    const q = s => document.querySelector(s), i = q('.intro'), c = getComputedStyle(i), cv = q('.jars'), a = cv.getBoundingClientRect(), o = q('.orbit').getBoundingClientRect()
    const pen = document.createElement('canvas').getContext('2d'); pen.canvas.width = pen.canvas.height = 1
    pen.drawImage(cv, (o.left - a.left + o.width / 2) / a.width * cv.width, (o.top - a.top + o.height / 2) / a.height * cv.height, 1, 1, 0, 0, 1, 1)
    done({ y: Math.round(scrollY), open: c.visibility === 'visible' && c.clipPath === 'none' && !i.inert, bar: getComputedStyle(q('.bar')).visibility, front: getComputedStyle(document.querySelectorAll('.slide .front')[2]).visibility,
      facts: [...i.querySelectorAll('h2, .facts li')].filter(el => el.checkVisibility({ checkOpacity: true }) && getComputedStyle(el).opacity > .9).length, jar: pen.getImageData(0, 0, 1, 1).data[3] })
  })))
  await flick(); await page.waitForTimeout(1600)       // the words about the jar rise when the wood has opened
  let trees = await wood()
  check(trees.y === 2700 && trees.open && trees.bar === 'hidden' && trees.facts === 6 && trees.jar > 250, `past the last slide a flick rests at ${trees.y}: the wood is ${trees.open ? 'open' : 'not open'}, the bar ${trees.bar}, ${trees.facts} of 6 lines about the jar are there, the middle of its ring has an alpha of ${trees.jar} of 255`)
  // in its ring the jar is still in the hand (the field of plants, which lies over this stage as it comes up, once took the pointer from it)
  const hand = await page.evaluate(() => { const g = document.querySelector('.grab').getBoundingClientRect(), o = document.querySelector('.orbit').getBoundingClientRect(), x = g.left + g.width / 2, y = g.top + g.height / 2; return { takes: document.elementFromPoint(x, y)?.className, off: Math.round(Math.hypot(x - o.left - o.width / 2, y - o.top - o.height / 2)) } })
  check(hand.takes === 'grab' && hand.off < 60, `the jar in its ring: a hand at its middle takes ".${hand.takes}", and what takes the hand stands ${hand.off}px from the ring's middle`)
  await flick(-1); await page.waitForTimeout(400)
  trees = await wood()
  check(trees.y === 1800 && (await at()).slide === 2 && !trees.open && trees.bar === 'visible' && trees.front === 'visible', `a flick back from the wood rests at ${trees.y} on slide ${(await at()).slide + 1}: the wood is ${trees.open ? 'open' : 'shut'}, the bar ${trees.bar}, what stands before the jar ${trees.front}`)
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
  const pick = async (n, where = '.bar') => { await page.locator(`${where} .pick button`).nth(n).click(); await page.waitForFunction(([w, n]) => document.querySelector('[data-sold]').textContent.startsWith(document.querySelectorAll(`${w} .pick button`)[n].dataset.kind), [where, n], { timeout: 20000 }); const v = page.viewportSize(); await page.mouse.move(v.width / 2, v.height / 2); await page.waitForTimeout(1500); return column() }   // the pointer tips the jar its way: it goes back to the middle before the jar is measured
  const keys = () => page.evaluate(() => ['.bar', '.act'].map(w => [...document.querySelectorAll(`${w} .pick button`)].filter(b => b.checkVisibility({ visibilityProperty: true })).length).join())
  check(await keys() === '3,0', `the keys for the jar's size at 1440: ${await keys()} can be seen under the jar and beside the price`)
  await page.mouse.move(720, 450); await page.waitForTimeout(1200)
  const first = await told(), small = await pick(0)
  check(await told() === '130 g, CA$15; About 15 cups; pressed 130,130,130,130', `the 130 g jar asked for: the page says "${await told()}"`)
  const more = await pick(1)
  check(await told() === '260 g, CA$22; About 30 cups; pressed 260,260,260,260', `the 260 g jar asked for: the page says "${await told()}"`)
  const big = await pick(2)
  check(await told() === '500 g, CA$35; About 60 cups; pressed 500,500,500,500', `the 500 g jar asked for: the page says "${await told()}"`)
  check(more.top < small.top - 10 && big.top < more.top - 10 && Math.max(Math.abs(more.foot - small.foot), Math.abs(big.foot - small.foot)) < 16, `the three jars: their tops stand at ${small.top}, ${more.top}, ${big.top} down the stage (each should be higher), their feet at ${small.foot}, ${more.foot}, ${big.foot} (the same ground)`)
  const real = { 130: 4.9, 260: 8, 500: 12.4 }, cm = fine ? 43 : 52
  const due = (high, h) => { const off = g => Math.abs(Math.log((high[g].foot - high[g].top) / (real[g] * cm))); return Object.keys(real).filter(g => real[g] * cm <= h / 2).reduce((a, g) => off(g) < off(a) ? g : a) }
  const stood = high => Object.keys(real).map(g => `${high[g].foot - high[g].top}px high for ${real[g]} cm`).join(', ')
  const high = { 130: small, 260: more, 500: big }, nearest = due(high, 900)
  check(nearest !== '500' && first.startsWith(`${nearest} g, `) && first.endsWith(`pressed ${Array(4).fill(nearest).join()}`), `the jar shown first at 1440×900: the page opened saying "${first}"; the three stand ${stood(high)}, and at ${cm}px a centimetre the ${nearest} g jar is nearest its own size of those no higher than half the stage (the 500 g jar, ${Math.round(real[500] * cm)}px at its own size, is not one of them)`)
  const back = await pick(0)
  check(await told() === '130 g, CA$15; About 15 cups; pressed 130,130,130,130' && Math.abs(back.top - small.top) < 3, `the first jar asked for again: the page says "${await told()}", its top stands at ${back.top} (it stood at ${small.top})`)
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
  await press(); await flick()
  check(await open() === '' && (await at()).slide === 1, `a scroll with a tip open: the tips open are "${await open()}", the page rests on slide ${(await at()).slide + 1}`)
  // the words of the slide nearer the scroll stand at once (they came in one after another once the scroll had arrived, and a scroll that
  // stopped short of a slide showed none): held just past half way from the first slide to the second, where the honey has gone by, the
  // second's are whole and the others' gone
  await to(0); await hold(Math.round(.56 * 900))
  const quick = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => {
    const els = [...s.querySelectorAll('.copy, .spec')], seen = els.filter(el => getComputedStyle(el).visibility === 'visible')
    return !seen.length ? 'gone' : seen.length === els.length && els.every(el => getComputedStyle(el).clipPath === 'none' && [el, ...el.children].every(c => +getComputedStyle(c).opacity === 1)) ? 'whole' : 'there in part'
  }).join())
  check(quick === 'gone,whole,gone', `the blends, held 56% of the way to the second slide: the words of the three slides are ${quick} (the second's should be whole, the others' gone)`)
  await free()
  // a large screen opens with the tall jar: at 1920×1200 it is under half the stage at its own size, and nearest it (with a fine pointer; without, a centimetre is more pixels and it is not)
  await fresh(1920, 1200); await page.waitForTimeout(1500); await page.mouse.move(960, 600); await page.waitForTimeout(1200)
  const opened = await told(), large = { 130: await pick(0), 260: await pick(1), 500: await pick(2) }, tallest = due(large, 1200)
  check((!fine || tallest === '500') && opened.startsWith(`${tallest} g, `), `the jar shown first at 1920×1200: the page opened saying "${opened}"; the three stand ${stood(large)}, and at ${cm}px a centimetre the ${tallest} g jar is nearest its own size of those no higher than half the stage${fine ? ', which should be the 500 g jar' : ''}`)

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
  await free(); await to(F + 900)
  const spots = () => page.evaluate(() => [...document.querySelectorAll('.field .step:not(:last-of-type)')].map(st => [...st.querySelectorAll('.bit')].map(el => { const at = [...el.style.translate.matchAll(/-50% ([+-]) (-?[\d.]+)px/g)].map(m => (m[1] === '-' ? -1 : 1) * m[2]); return getComputedStyle(el).visibility === 'hidden' || at.length !== 2 ? null : at })))
  await hold(F + Math.round(1.25 * 900)); const dive1 = await spots()
  await hold(F + Math.round(1.45 * 900)); const dive2 = await spots()
  const pairs = dive1.slice(1).flatMap((kind, k) => kind.map((a, j) => [a, dive2[k + 1][j]])).filter(([a, b]) => a && b), mean = i => [0, 1].map(d => pairs.reduce((sum, q) => sum + q[i][d], 0) / pairs.length), m1 = mean(0), m2 = mean(1)
  const grown = pairs.reduce((sum, [a, b]) => sum + (a[0] - m1[0]) * (b[0] - m2[0]) + (a[1] - m1[1]) * (b[1] - m2[1]), 0) / pairs.reduce((sum, [a]) => sum + (a[0] - m1[0]) ** 2 + (a[1] - m1[1]) ** 2, 0)
  const led = dive1[0].map((a, j) => [a, dive2[0][j]]).filter(([a, b]) => a && b).map(([a, b]) => [Math.hypot(b[0] - (m2[0] + grown * (a[0] - m1[0])), b[1] - (m2[1] + grown * (a[1] - m1[1]))), a]).sort((a, b) => a[0] - b[0])[0]
  check(pairs.length > 8 && grown > 1.05 && led && led[0] < .5 && Math.abs(led[1][0]) < 1440 * .45 && Math.abs(led[1][1]) < 900 * .45, `the dive: ${pairs.length} plants of the other kinds grow ${grown.toFixed(2)} times about a point; the lemon nearest to going that way is ${led ? led[0].toFixed(2) : '?'}px off it, and stood ${led ? led[1].map(Math.round).join(', ') : '?'} from the middle of the stage as the dive began`)
  await free(); await to(F + 900); await flick()
  now = await at()
  check(now.step === 0 && now.y === F + 1800, `the field: a flick from the whole of it rests on step ${now.step + 1}, ${now.y - F}px in`)
  await flick()
  check((await at()).step === 1 && (await at()).mark === 1, `the field: a second flick rests on step ${(await at()).step + 1}, the list at the side marks ${(await at()).mark + 1}`)
  await flick(-1)
  check((await at()).step === 0, `the field: a flick back rests on step ${(await at()).step + 1}`)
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
    const key = { 'sunshine-tea': 'sunshine', 'soothing-berry-fr': 'berry', 'grounding-rest-fr': 'rest' }[p.href.split('/').pop()], blend = text(p.querySelector('span'))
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
  check(await open() === '' && (await at()).step === 1, `a scroll with a jar's tip open: the tips open are "${await open()}", the page rests on step ${(await at()).step + 1}`)
  // the words of the second kind, while its plants are still 40% of the way off: there, whole, and not on their way in
  const words = () => page.evaluate(() => { const c = document.querySelector('.step[data-on] .copy'); return c ? [[...document.querySelectorAll('.step')].indexOf(c.parentElement), ...[c, ...c.querySelectorAll('h3, .carry li')].map(el => `${+(+getComputedStyle(el).opacity).toFixed(2)} ${getComputedStyle(el).translate} ${getComputedStyle(el).transform}`)] : [-1] })
  await hold(F + Math.round(2.6 * 900)); await page.waitForTimeout(400)
  const soon = await words()
  check(soon[0] === 1 && soon.slice(1).every(w => w === '1 none none'), `the field 40% short of its second kind: the words of step ${soon[0] + 1} stand, as ${[...new Set(soon.slice(1))].join(' | ')}`)
  const falling = () => page.evaluate(() => {
    const st = document.querySelector('.field .stage'), s = st.getBoundingClientRect(), trio = st.querySelector('.trio'), figs = [...trio.querySelectorAll('figure')].map(el => el.getBoundingClientRect())
    const ys = [...st.querySelectorAll('.step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden').map(el => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2 - s.top) / s.height })
    return { falls: [...st.querySelectorAll('.step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden' && +el.style.getPropertyValue('--k') < .9).length, lids: [...st.querySelectorAll('.trio .lid')].map(el => +(+getComputedStyle(el).opacity).toFixed(2)).join(), jars: figs.every(r => r.top > s.top && r.bottom < s.bottom && r.left >= s.left && r.right <= s.right), feet: Math.max(...figs.map(r => (r.bottom - s.top) / s.height)), flying: ys.length, lowest: Math.max(...ys), high: ys.filter(y => y < .5).length }
  })
  // the scroll alone pours nothing: held where the jars have only begun to come up, no plant is on its way down and no lid is there
  await hold(F + Math.round(7.2 * 900)); await page.waitForTimeout(600)
  let fall = await falling()
  check(fall.lids === '0,0,0' && !fall.falls, `the field with the jars a fifth of the way up: ${fall.falls} plants are on their way down into them and the lids stand at ${fall.lids}; nothing should pour yet`)
  // the clock pours as the jars come up, with no wait once they stand (it began there once, and the stage stood still first). Held where
  // they stand, a second and a half in, plants are in the air over the jars and no lid has come
  await hold(F + Math.round(7.95 * 900)); await page.waitForTimeout(500)
  fall = await falling()
  check(fall.lids === '0,0,0' && fall.jars && fall.flying > 8 && fall.lowest < fall.feet && fall.high > fall.flying * .4, `the field a second and a half after the jars have come up: the jars are ${fall.jars ? 'all' : 'not all'} on the stage, their lids at ${fall.lids}; ${fall.flying} plants are in sight, ${fall.high} of them in the upper half, the lowest ${fall.lowest.toFixed(2)} down the stage (the jars' feet are at ${fall.feet.toFixed(2)})`)
  // the clock waits at the last kind's turn while the jars are still on their way: that kind is still leaving over the top of the stage.
  // Set back (the scroll returned to the last kind) and held with the jars half way up for three and a half seconds, in which the clock
  // let run would have brought the lids, no lid has come
  await free(); await to(F + 7 * 900); await hold(F + Math.round(7.5 * 900)); await page.waitForTimeout(2600)
  fall = await falling()
  check(fall.lids === '0,0,0', `the field held with the jars half way up for three and a half seconds: the lids stand at ${fall.lids}; the clock should wait for the jars to stand`)
  await hold(F + Math.round(7.95 * 900))
  // the lids, watched frame by frame until they are on (8 s are allowed: the clock's whole run is 4.2 s). Each comes down from well above its
  // jar, is seen whole a little over its place before it is turned (the page's SEAT: 0.034 of the picture's height), goes down the rest
  // of the way only as it turns, and ends on its place, turned, with nothing left to move it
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
  await free(); await to(F + 8 * 900); await page.waitForTimeout(500)
  const shut = await page.evaluate(() => ({ lids: [...document.querySelectorAll('.trio .lid')].map(el => `${+(+getComputedStyle(el).opacity).toFixed(2)} ${getComputedStyle(el).transform}`).join(), left: [...document.querySelectorAll('.field .step:not(:last-of-type) .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden').length }))
  check((await at()).step === 6 && shut.lids === '1 none,1 none,1 none' && !shut.left, `the field at its end: step ${(await at()).step + 1} is named, the lids stand as ${shut.lids}, ${shut.left} plants are left in sight`)
  // a scroll that goes back takes nothing out of the jars again (the kinds once flew back out and up): held on the way back with the
  // jars 40% up, they are going down closed and no plant is in sight. Back on the last kind the clock is set back: the lids are off
  // for the next time, and the kind's plants stand whole where they stood
  await hold(F + Math.round(7.4 * 900)); await page.waitForTimeout(300)
  fall = await falling()
  check(fall.lids === '1,1,1' && !fall.flying, `the field on its way back from the closed jars, 40% up: the lids stand at ${fall.lids} and ${fall.flying} plants are in sight (none should be: what is in the jars stays in them)`)
  await free(); await to(F + 7 * 900); await page.waitForTimeout(600)
  const undone = await page.evaluate(() => ({ lids: [...document.querySelectorAll('.field .trio .lid')].map(el => +(+getComputedStyle(el).opacity).toFixed(2)).join(), kind: [...document.querySelectorAll('.field .step[data-on] .bit')].filter(el => getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity === 1).length }))
  check((await at()).step === 5 && undone.lids === '0,0,0' && undone.kind > 2, `the field, back on its last kind: step ${(await at()).step + 1} is named, the lids stand at ${undone.lids}, and ${undone.kind} of the kind's plants stand whole`)
  await page.locator('.index button').nth(3).click(); await page.waitForTimeout(500); await still()
  check((await at()).step === 3 && (await at()).mark === 3, `the list at the side, its fourth name pressed: the page rests on step ${(await at()).step + 1}, the list marks ${(await at()).mark + 1}`)

  // 3. A window resized keeps its place: the same slide, the same step, a wide window or a phone's
  //    (the scroll was kept in pixels while the stages changed height: step 2 became step 4). The page
  //    scrolls itself back to its place, and ScrollTrigger must know of that at once: it holds the place it
  //    last heard of until the scroll is reported, and when a window was turned it could carry the page on
  //    from there first (in WebKit two visits of three ended a step or three too far). Whether it does is a
  //    matter of a few milliseconds, so what it holds is asked for as well.
  await fresh(); await flick(); await size(1100, 700)
  now = await at()
  check(now.slide === 1 && now.y === 700, `a window made smaller on the second slide: it rests on slide ${now.slide + 1} at ${now.y}`)
  await to(await top('.field') + 4 * 700)
  await page.evaluate(() => { self.behind = 0; ScrollTrigger.addEventListener('refresh', () => queueMicrotask(() => behind = Math.max(behind, Math.abs(ScrollTrigger.getAll()[0].scroll() - scrollY)))) })
  for (const [w, h] of [[1440, 900], [390, 844], [1100, 700]]) { await size(w, h); check((await at()).step === 2, `a window resized to ${w}×${h} on the third step: it rests on step ${(await at()).step + 1}`) }
  const behind = await page.evaluate(() => Math.round(behind))
  check(behind < 2, `a window resized: the page scrolled itself back to its place and left ScrollTrigger ${behind}px behind`)

  // 4. The cup. A film of it being made stands in its stage (tools/cup.py; assets/cup/film.json names its 120 frames in four parts of
  //    thirty: cold water, boiling water, the honey, the cup as it is left), a frame for each place of the scroll. The frames are not
  //    asked for while the cup is far (counted where this check has the browser's memory of files off, Chromium: elsewhere a frame
  //    fetched on an earlier visit is not asked for again, and the picture of the made cup, once fetched, is there at once). Reached, the canvas shows the first frame, the mug empty, with the first thing to do named; each
  //    flick plays one part, naming the thing it shows being done, and rests on its last frame; after the fourth the cup stands as
  //    the document shows it. Which frame is on the canvas is told by holding it against the film's own pictures: at a rest it is one of them,
  //    every pixel looked at the same.
  const asked = new Set(), round = new Set(), hear = r => { const [, turn, file] = r.url().match(/\/assets\/cup\/(turn\/)?(\d+(?:_\d)?\.webp)$/) ?? []; file && (turn ? round : asked).add(file) }
  page.on('request', hear)
  await fresh()
  const film = await page.evaluate(() => fetch('/assets/cup/film.json').then(r => r.json())), ends = film.beats.map(b => b.to)
  check(film.frames === 120 && ends.join() === '30,60,90,120', `the film of the cup: ${film.frames} frames, its parts end at ${ends.join()}`)
  // its frame is upright, 1000 by 1600, the lower square a whole picture; each rest is taken again from eight places round the cup, 2.5° apart
  // to 10° either way; the picture of the made cup, which stands until a frame has come and where the page is a document, is that square
  const SIDES = [-10, -7.5, -5, -2.5, 2.5, 5, 7.5, 10]
  check(film.size?.join() === '1000,1600' && film.square === 1000 && film.turn?.frames.join() === ends.join() && film.turn.angles.join() === SIDES.join(), `the film of the cup says of itself: its frame ${film.size}, its square ${film.square}, turned at ${film.turn?.frames} to ${film.turn?.angles}`)
  if (net) check(asked.size === 0, `the film of the cup, at the top of the page: ${asked.size} of its frames have been asked for already`)
  // a frame is held as its number; a rest seen from a little way round as [its number, the eye's place in degrees], laid as the page lays
  // it: the eye between two of its nine places (the rest's own frame is the middle one), so much of the one picture and so much of the other
  const cup = (held = [1, 15, ...ends]) => page.evaluate(async held => {
    const cv = document.querySelector('.film'), got = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data
    const pen = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }).getContext('2d', { willReadFrequently: true })
    const name = n => String(n).padStart(3, '0'), place = (n, j) => j === 4 ? name(n) : `turn/${name(n)}_${j - (j > 4)}`
    let is = 0, face = 0, off = Infinity
    for (const [n, deg = 0] of held.map(h => [h].flat())) {
      const at = deg / 2.5 + 4, j = Math.min(Math.floor(at), 8), f = at - j
      pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over'; pen.clearRect(0, 0, cv.width, cv.height); pen.globalCompositeOperation = deg ? 'lighter' : 'source-over'
      for (const [file, a] of deg ? [[place(n, j), 1 - f], ...(f ? [[place(n, j + 1), f]] : [])] : [[name(n), 1]]) {
        const im = new Image(); im.src = `/assets/cup/${file}.webp`; await im.decode()
        const k = cv.width / im.naturalWidth, h = Math.min(im.naturalHeight, cv.height / k)      // as the page lays a frame: from its foot up, as much of its height as the canvas has room for
        pen.globalAlpha = a; pen.drawImage(im, 0, im.naturalHeight - h, im.naturalWidth, h, 0, cv.height - h * k, cv.width, h * k)
      }
      const d = pen.getImageData(0, 0, cv.width, cv.height).data
      let sum = 0
      for (let i = 0; i < d.length; i += 28) sum += Math.abs(d[i] - got[i]) + Math.abs(d[i + 3] - got[i + 3])      // every seventh pixel: its red and how solid it is
      if (sum < off) { off = sum; is = n; face = deg }
    }
    return { is, face, off, high: cv.height, rolls: document.querySelector('.brew').classList.contains('rolls'), still: getComputedStyle(document.querySelector('.brew img')).visibility }
  }, held)
  const reached = async () => { await to(await top('.cup')); await page.waitForLoadState('networkidle'); await page.waitForTimeout(500) }
  await reached()
  // whether the browser has a fine pointer was asked at the start: without one the cup is not to turn
  if (net) check(asked.size === 120 && round.size === (fine ? 32 : 0), `the film of the cup, reached at 1440: ${asked.size} of its 120 frames have been asked for, and ${round.size} of the ${fine ? 32 : 0} pictures of its rests from round it`)
  // the pointer is taken off the stage, onto the bar over it: the eye looks straight at the cup
  const eye = await page.evaluate(() => { const b = document.querySelector('.brew').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, far: innerWidth / 2.4 } })
  const away = () => page.mouse.move(eye.x, 12)
  await away()
  let c = await cup()
  check((await at()).does === 0 && c.is === 1 && c.off === 0 && c.high === 1600 && c.rolls && c.still === 'hidden', `the cup, reached: step ${(await at()).does + 1} is named, the canvas, ${c.high} high, shows frame ${c.is} of the film (${c.off} off it), the picture of the made cup is ${c.still}`)
  // a step that waits its turn stands back and can still be read (they once stood at 1.9:1). WCAG 2.2, 1.4.3: 4.5:1 for words of this size
  const waits = await page.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
    const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const paper = rgb(getComputedStyle(document.body).backgroundColor)
    return Math.min(...[...document.querySelectorAll('.steps li:not([data-on])')].map(li => { const o = +getComputedStyle(li).opacity, a = lum(rgb(getComputedStyle(li).color).map((v, i) => v * o + paper[i] * (1 - o))), b = lum(paper); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }))
  })
  check(waits >= 4.5, `the cup: a step that waits its turn stands at ${waits.toFixed(2)}:1 on the page`)
  for (const [n, end] of ends.entries()) {
    await flick(); c = await cup()
    check((await at()).does === n && c.is === end && c.off === 0, `the cup after ${n + 1} of 4 flicks: step ${(await at()).does + 1} is named (it should be ${n + 1}), the canvas shows frame ${c.is} of the film (it should be ${end}; ${c.off} off it)`)
  }
  // Where the film stands still the cup answers a fine pointer: the eye goes round it toward the side the pointer is on, as far as 10° when
  // the pointer is five twelfths of the window from the cup's middle (the side that has that much room is taken), and comes back when the
  // pointer leaves the stage. A scroll that leaves a rest with the eye turned comes to the next rest whole, and the eye turns there too.
  // Without a fine pointer the cup stands as the film has it wherever the pointer is.
  {
    const side = eye.x >= eye.far + 8 ? -1 : 1, aside = () => page.mouse.move(eye.x + side * (eye.far + 4), eye.y)
    const far = fine ? side * 10 : 0
    const seen = async n => { await page.waitForTimeout(1800); return cup([n, [n, side * 5], [n, side * 10]]) }      // the eye takes about a second to get there
    const looks = []
    await aside(); c = await seen(120); looks.push(`with the pointer aside the canvas shows frame ${c.is} from ${c.face}° (${c.off} off it)`)
    const turned = c.is === 120 && c.face === far && c.off === 0
    await away(); c = await seen(120); looks.push(`with it off the stage, frame ${c.is} from ${c.face}° (${c.off} off it)`)
    const back = c.is === 120 && c.face === 0 && c.off === 0
    await aside(); await page.waitForTimeout(1200); await flick(-1); c = await seen(90); looks.push(`a flick back with the pointer aside, frame ${c.is} from ${c.face}° (${c.off} off it)`)
    const gone = c.is === 90 && c.face === far && c.off === 0
    await away(); await flick(); c = await seen(120); looks.push(`and on again with it off the stage, frame ${c.is} from ${c.face}° (${c.off} off it)`)
    check(turned && back && gone && c.is === 120 && c.face === 0 && c.off === 0, `the cup at its rests, the pointer ${side < 0 ? 'left' : 'right'} of it by ${Math.round(eye.far)}px (it should be seen from ${far}°, then 0°, then frame 90 from ${far}°, then frame 120 from 0°): ${looks.join('; ')}`)
  }
  // every picture of the film is of its size (asked for one after another, here, where the film has long been asked for: a hundred and fifty
  // pictures decoded at once have been refused by a browser, and frames asked for early would be counted as the page's own asking)
  const sizes = await page.evaluate(async ends => {
    const size = f => fetch(`/assets/cup/${f}.webp`).then(r => r.blob()).then(createImageBitmap).then(b => `${b.width}×${b.height}`, () => 'missing')
    const all = async fs => { const got = new Set(); for (const f of fs) got.add(await size(f)); return [...got].join(' and ') }
    const name = n => String(n).padStart(3, '0')
    return { frames: await all(Array.from({ length: 120 }, (_, i) => name(i + 1))), turned: await all(ends.flatMap(n => Array.from({ length: 8 }, (_, k) => `turn/${name(n)}_${k}`))), made: await size('made') }
  }, ends)
  check(sizes.frames === '1000×1600' && sizes.turned === '1000×1600' && sizes.made === '1000×1000', `the pictures of the cup: its frames are ${sizes.frames}, its rests from round it ${sizes.turned}, the made cup ${sizes.made}`)
  await wheel(700)
  check((await at()).y > await top('.cup') + 4 * 900 + 300, `the cup: past its last frame a scroll of 700px ends at ${(await at()).y}`)
  // the voices: their cards run sideways as far as they overflow, with the scroll (they once had nowhere to run: the row had grown to hold them all)
  const travel = await page.evaluate(() => parseFloat(document.querySelector('.voices').style.getPropertyValue('--travel')) || 0)
  check(travel > 100, `the voices at 1440: their cards have ${travel}px to run`)
  await to(await top('.voices') + Math.round(travel / 2)); await page.waitForTimeout(500)
  const run = await page.evaluate(() => -new DOMMatrix(getComputedStyle(document.querySelector('.cards')).transform).e)
  check(Math.abs(run - travel / 2) < 8, `the voices at 1440: half way through, their cards have run ${Math.round(run)}px of ${travel}px`)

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
  check(offer.rows === '3 × 50 g, sold only as a trio, CA$20; 3 × 130 g, CA$45 bought one by one, CA$35; 3 × 260 g, CA$66 bought one by one, CA$55', `the trio's prices read "${offer.rows}"`)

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
    await to(3 * h); await page.waitForTimeout(2600)
    const ring = await page.evaluate(() => {
      const li = [...document.querySelectorAll('.facts li')].map(el => el.getBoundingClientRect()), o = document.querySelector('.orbit').getBoundingClientRect(), out = []
      const jar = { left: o.left + o.width * .1, right: o.right - o.width * .1, top: o.top + o.height * .1, bottom: o.bottom - o.height * .1 }
      li.forEach((r, i) => { if (r.left < 0 || r.right > innerWidth) out.push(`the ${i + 1}th is cut off by ${Math.round(Math.max(-r.left, r.right - innerWidth))}px`); if (r.left < jar.right - 8 && r.right > jar.left + 8 && r.top < jar.bottom - 8 && r.bottom > jar.top + 8) out.push(`the ${i + 1}th lies on the jar`)
        li.slice(i + 1).forEach((q, j) => r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top && out.push(`the ${i + 1}th lies on the ${i + j + 2}th`)) })
      return out.join(', ')
    })
    check(!ring, `what is true of the jar, about its ring, at ${w}×${h}: ${ring}`)
  }
  await fresh(390, 844)
  check(await keys() === '0,3', `the keys for the jar's size at 390: ${await keys()} can be seen in the bar and beside the price`)
  await page.waitForTimeout(1200)
  const slim = await pick(0, '.slide[data-on] .act'), tall = await pick(2, '.slide[data-on] .act')
  check(await told() === '500 g, CA$35; About 60 cups; pressed 500,500,500,500' && tall.top < slim.top - 4 && Math.abs(tall.foot - slim.foot) < 12, `the 500 g jar asked for at 390: the page says "${await told()}"; its top stands at ${tall.top} (the 130 g jar's at ${slim.top}), its foot at ${tall.foot} (${slim.foot})`)
  await fresh(320, 568)
  const wide = await page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth, key: Math.round(document.querySelector('.mast .btn').getBoundingClientRect().right - innerWidth), count: (() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.count p')); return new Set([...r.getClientRects()].map(q => Math.round(q.top / 8))).size })() }))
  check(wide.page <= 0 && wide.key <= 0, `at 320: the page is ${wide.page}px wider than the window, the key in the bar ends ${wide.key}px past it`)
  check(wide.count === 1, `at 320: the count stands on ${wide.count} lines`)
  for (const n of [0, 1, 2]) {
    if (n) { await page.locator('.turn button').last().click(); await page.waitForTimeout(400); await still() }
    await page.waitForTimeout(900)   // the words have arrived
    const gap = await page.evaluate(k => document.querySelector('.bar').getBoundingClientRect().top - document.querySelectorAll('.slide .copy')[k].getBoundingClientRect().bottom, n)
    check((await at()).slide === n && gap >= 8, `at 320, slide ${n + 1}: it rests on slide ${(await at()).slide + 1}, its words end ${Math.round(gap)}px above the bar`)
  }
  asked.clear(); round.clear(); await reached()
  const lean = [...asked].map(f => parseInt(f)).sort((a, b) => a - b), about = round.size       // read before the check asks for frames of its own
  c = await cup([2, 16, ...ends])
  check((!net || lean.length === 60) && lean.every(n => n % 2 === 0) && !about && c.is === 2 && c.off === 0 && c.high === 1000, `the film of the cup, reached at 320: ${lean.length} of its frames have been asked for, ${lean.filter(n => n % 2).length} of them odd (every second one is the 60 even ones), and ${about} pictures of its rests from round it (none: a narrow stage shows the square alone); the canvas, ${c.high} high, shows frame ${c.is} (the first of those is 2; ${c.off} off it)`)
  for (const n of [0, 1, 2, 3, 4]) {
    await to(await top('.cup') + n * 568); await page.waitForTimeout(500)
    const fit = await page.evaluate(() => { const s = document.querySelector('.cup .stage').getBoundingClientRect(), li = document.querySelector('.steps li[data-on]')?.getBoundingClientRect(), b = document.querySelector('.brew').getBoundingClientRect(); return { step: li ? Math.round(s.bottom - li.bottom) : -999, cup: Math.round(b.height), right: Math.round(innerWidth - Math.max(li?.right ?? 0, b.right)) } })
    check(fit.step >= 0 && fit.cup >= 120 && fit.right >= 0, `at 320, the cup at rest ${n + 1} of 5: the step ends ${fit.step}px above the foot of the stage, the cup is ${fit.cup}px high, ${fit.right}px are left to the right`)
  }
  await to(await top('.field') + 6 * 568); await page.waitForTimeout(900)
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
      if (n) { await page.locator('.turn button').last().click(); await page.waitForTimeout(400); await still() }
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
      motes: getComputedStyle(q('.field .bit')).position, lids: [...document.querySelectorAll('.trio .cap')].every(el => el.checkVisibility({ checkOpacity: true }) && el.getBoundingClientRect().height > 40), cup: getComputedStyle(q('.cup .stage')).position, made: await (async i => { i.loading = 'eager'; await i.decode().catch(() => {}); return i.naturalWidth > 0 && i.checkVisibility({ visibilityProperty: true }) && i.getAttribute('src').endsWith('/cup/made.webp') })(q('.brew img')) && !q('.film').checkVisibility() && q('.steps li').checkVisibility() }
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
    check(!inside || (await at()).y === 900, `a scroll of 500px made while the page was starting rests at ${(await at()).y}, not on the second slide`)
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
    check(built && back.live && back.y === 900 && back.slide === 1, `loaded again on the second slide (at 900) with ScrollTrigger still starting, the page ${built ? '' : 'did not build its stages in 20 s, '}is ${back.live ? 'live' : 'a document'} at ${back.y} with slide ${back.slide + 1} shown, not live at 900 with the second`)
  }

  await tally()
  if (stray) failures.unshift(`a hand scrolled the window while the check ran (${stray} turns of the wheel it did not send): what follows may come of that. Run it headless, or with the pointer off the window`)
  check(!said.length, `the page reported: ${said.join(' | ').slice(0, 300)}`)
  page.off('request', hear); page.off('console', heard); page.off('pageerror', thrown)
  return leave(failures)
}
