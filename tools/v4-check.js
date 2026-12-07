// Checks of prototypes/v4.html that only a browser can make. Those of the page it grew from
// (prototypes/v3.html, tools/v3-check.js) are each a fault that got through once and are kept; the
// rest hold what this page added: the honey that comes from the right, the plants that lead into the atlas,
// the jars named under each terpene, the cup the scroll makes, the picture across the page.
// A Playwright function, not a module: hand it a page of a browser that has WebGL2 (without it the page
// stays a document and there is no stage to check), with the repo served at localhost:4173
// (python3 -m http.server 4173). It returns the list of failures; an empty list is a pass.
// Best a headless browser: a window on the desk is scrolled by the hand on the trackpad too, and the check
// can only say that it was (it once reported three faults of the blends that were a hand's).
//   const failures = await (eval(readFileSync('tools/v4-check.js', 'utf8')))(page)
async (page) => {
  const url = 'http://localhost:4173/prototypes/v4.html', failures = [], said = []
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
  // the page has come to rest: twice at the same place, half a second apart (a scroll let go stands a moment before it is carried on)
  const still = async () => { for (let was = -1, y; (y = await page.evaluate(() => scrollY)) !== was; was = y) await page.waitForTimeout(500) }
  const wheel = async by => { sent++; await page.mouse.wheel(0, by); await still() }
  const to = async y => { await page.evaluate(y => scrollTo(0, y), y); await still() }
  const size = async (w, h) => { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(900); await still() }
  const top = sel => page.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), sel)
  const at = () => page.evaluate(() => {
    const on = sel => [...document.querySelectorAll(sel)].findIndex(el => el.hasAttribute('data-on'))
    return { y: Math.round(scrollY), slide: on('.slide'), step: on('.step'), does: on('.steps li'), live: document.documentElement.classList.contains('live') }
  })

  await fresh()
  if (!(await at()).live) { page.off('console', heard); page.off('pageerror', thrown); return leave(['the page did not go live in this browser (no WebGL2?): its stages are not checked']) }

  // 1. The blends. A flick of the wheel goes one slide on and no farther; a scroll that has barely left a
  //    slide returns to it; the round keys step, and the one that leads nowhere says so; only the slide at
  //    rest can be reached (the words of the other two once took the Tab key); past the last slide the page
  //    scrolls on. The honey comes from the right: while it passes, the next blend shows on the right of it.
  await page.evaluate(() => scrollTo(0, 260))
  let wet = ''
  for (let i = 0; i < 30 && !wet.startsWith('polygon'); i++) { await page.waitForTimeout(50); wet = await page.evaluate(() => document.querySelectorAll('.slide .back')[1].style.clipPath) }
  check(wet.startsWith('polygon(100% 0'), `the blends: while the honey passes, the next blend is cut to ${wet.slice(0, 28) || 'nothing'}, not to the right of the edge`)
  await to(0); await wheel(130)
  let now = await at()
  check(now.slide === 1 && now.y === 900, `the blends: a flick from the first slide rests on slide ${now.slide + 1} at ${now.y}`)
  await wheel(130)
  now = await at()
  check(now.slide === 2 && now.y === 1800, `the blends: a second flick rests on slide ${now.slide + 1} at ${now.y}`)
  await wheel(-40)
  check((await at()).y === 1800, `the blends: a scroll of 40px off the last slide ends at ${(await at()).y}, not back on it`)
  await page.locator('.turn button').first().click(); await page.waitForTimeout(400); await still()
  check((await at()).slide === 1, `the blends: the key for the one before leads from the third slide to slide ${(await at()).slide + 1}`)
  const reach = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => [...s.querySelectorAll('.copy, .spec')].every(el => !el.inert)).join())
  check(reach === 'false,true,false', `the blends, at rest on the second slide: the slides whose words can be reached are ${reach}`)
  await page.locator('.turn button').last().click(); await page.waitForTimeout(400); await still()
  const end = await page.evaluate(() => [...document.querySelectorAll('.turn button')].map(b => b.ariaDisabled).join())
  check((await at()).slide === 2 && end === 'false,true', `the blends: the key for the next leads to slide ${(await at()).slide + 1}, and the keys say ${end} to leading nowhere`)
  await wheel(600)
  check((await at()).y >= 2300, `the blends: past the last slide a scroll of 600px ends at ${(await at()).y}`)
  // the jar is drawn: the middle of its place on the canvas is not empty
  const drawn = await page.evaluate(() => new Promise(done => requestAnimationFrame(() => {
    const cv = document.querySelector('.jars'), pen = document.createElement('canvas').getContext('2d'), a = cv.getBoundingClientRect(), b = document.querySelector('.spot').getBoundingClientRect()
    pen.canvas.width = pen.canvas.height = 1
    pen.drawImage(cv, (b.left - a.left + b.width / 2) / a.width * cv.width, (b.top - a.top + b.height / 2) / a.height * cv.height, 1, 1, 0, 0, 1, 1)
    done(pen.getImageData(0, 0, 1, 1).data[3])
  })))
  check(drawn > 250, `the jar: the middle of its place on the canvas has an alpha of ${drawn} of 255`)

  // 2. The plants. A flick goes one step on, and one back. Under each terpene stand the jars that carry it:
  //    the same jars the atlas gives it (atlas/data.mjs), each a way to that jar in the shop. The eleven
  //    plants about the statement lead to the eleven pages of the atlas, and each page is there.
  await to(await top('.plants')); await wheel(130); await wheel(130)
  check((await at()).step === 2, `the plants: two flicks from the first step rest on step ${(await at()).step + 1}`)
  await wheel(-130)
  check((await at()).step === 1, `the plants: a flick back rests on step ${(await at()).step + 1}`)
  const carried = await page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), shop = { sunshine: 'sunshine-tea', berry: 'soothing-berry-fr', rest: 'grounding-rest-fr' }, out = []
    const id = a => a.getAttribute('href').split('/').at(-2)
    const rows = Object.fromEntries([...document.querySelectorAll('.carry li:not(.key)')].map(li => [id(li.querySelector('.terp')), [...li.querySelectorAll('a.pot')].map(a => a.href.split('/').pop()).join()]))
    for (const t of terpenes) { const want = t.blends.map(b => shop[b]).join(); if (rows[t.id] !== want) out.push(`${t.id} is given ${rows[t.id] ?? 'no row'}, the atlas says ${want}`) }
    const motes = [...document.querySelectorAll('.motes a')]
    if (motes.map(id).sort().join() !== terpenes.map(t => t.id).sort().join()) out.push(`the plants about the statement lead to ${motes.map(id).join()}`)
    for (const a of motes) if (!(await fetch(a.href)).ok) out.push(`no page at ${a.getAttribute('href')}`)
    return out.join('; ')
  })
  check(!carried, `the terpenes and their jars: ${carried}`)

  // 3. A window resized keeps its place: the same slide, the same step, a wide window or a phone's
  //    (the scroll was kept in pixels while the stages changed height: step 2 became step 4). The page
  //    scrolls itself back to its place, and ScrollTrigger must know of that at once: it holds the place it
  //    last heard of until the scroll is reported, and when a window was turned it could carry the page on
  //    from there first (in WebKit two visits of three ended a step or three too far). Whether it does is a
  //    matter of a few milliseconds, so what it holds is asked for as well.
  await fresh(); await wheel(130); await size(1100, 700)
  now = await at()
  check(now.slide === 1 && now.y === 700, `a window made smaller on the second slide: it rests on slide ${now.slide + 1} at ${now.y}`)
  await to(await top('.plants') + 2 * 700)
  await page.evaluate(() => { self.behind = 0; ScrollTrigger.addEventListener('refresh', () => queueMicrotask(() => behind = Math.max(behind, Math.abs(ScrollTrigger.getAll()[0].scroll() - scrollY)))) })
  for (const [w, h] of [[1440, 900], [390, 844], [1100, 700]]) { await size(w, h); check((await at()).step === 2, `a window resized to ${w}×${h} on the third step: it rests on step ${(await at()).step + 1}`) }
  const behind = await page.evaluate(() => Math.round(behind))
  check(behind < 2, `a window resized: the page scrolled itself back to its place and left ScrollTrigger ${behind}px behind`)

  // 4. The cup. It stands empty with the first thing to do named; a flick pours the cold water to half, a
  //    second the boiling water to the full, a third stirs the honey in, and the cup is left as the document
  //    shows it: full, the colour of honey water, the spoon standing in it.
  await fresh()
  const cup = () => page.evaluate(() => { const q = s => document.querySelector('.brew ' + s); return { y: +q('.drink').getAttribute('y'), shown: getComputedStyle(q('.drink')).opacity > 0, t: +getComputedStyle(document.querySelector('.brew')).getPropertyValue('--t'), spoon: q('.spoon').getAttribute('transform'), stream: +q('.stream').getAttribute('height') } })
  await to(await top('.cup'))
  let c = await cup()
  check((await at()).does === 0 && !c.shown, `the cup, reached: step ${(await at()).does + 1} is named, and the cup is ${c.shown ? 'not ' : ''}empty`)
  // a step that waits its turn stands back and can still be read (they once stood at 1.9:1). WCAG 2.2, 1.4.3: 4.5:1 for words of this size
  const waits = await page.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = c => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data] }
    const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
    const paper = rgb(getComputedStyle(document.body).backgroundColor)
    return Math.min(...[...document.querySelectorAll('.steps li:not([data-on])')].map(li => { const o = +getComputedStyle(li).opacity, a = lum(rgb(getComputedStyle(li).color).map((v, i) => v * o + paper[i] * (1 - o))), b = lum(paper); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }))
  })
  check(waits >= 4.5, `the cup: a step that waits its turn stands at ${waits.toFixed(2)}:1 on the page`)
  await wheel(130); c = await cup()
  check((await at()).does === 1 && Math.abs(c.y - 261) < 2 && c.stream === 0, `the cup after one flick: step ${(await at()).does + 1} is named, the water stands at ${c.y} (half is 261), the stream is ${c.stream} long`)
  await wheel(130); c = await cup()
  check((await at()).does === 2 && Math.abs(c.y - 150) < 2 && c.t === 0, `the cup after two: step ${(await at()).does + 1} is named, the water stands at ${c.y} (full is 150), honey in it ${c.t}`)
  await wheel(130); c = await cup()
  check((await at()).does === 3 && c.t === 1 && c.spoon === 'translate(204.0 330.0) rotate(21.0)', `the cup after three: step ${(await at()).does + 1} is named, honey in it ${c.t}, the spoon at ${c.spoon}`)
  await wheel(700)
  check((await at()).y > await top('.cup') + 3 * 900 + 300, `the cup: past its last step a scroll of 700px ends at ${(await at()).y}`)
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

  // 6. No words lie under a floating plant; a small phone shows nothing wider than its window; the count
  //    stands on one line; each slide's words end above the bar at the foot (the price once ran into it);
  //    the cup and the step being done fit their stage.
  const clear = () => page.evaluate(() => {
    const say = document.querySelector('.say'), words = [say.querySelector('h2'), say.querySelector('p')].map(el => el.getBoundingClientRect()), box = say.getBoundingClientRect(), out = []
    for (const a of say.querySelectorAll('.motes a')) {
      const r = a.getBoundingClientRect(), name = a.textContent.trim()
      if (words.some(w => r.left < w.right && r.right > w.left && r.top < w.bottom && r.bottom > w.top)) out.push(name + ' lies on the words')
      if (r.left < -1 || r.right > innerWidth + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1) out.push(name + ' is cut off')
      if (r.width < 44 || r.height < 44) out.push(`${name} is ${Math.round(r.width)}×${Math.round(r.height)} to the finger`)
    }
    return out.join(', ')
  })
  for (const [w, h] of [[1440, 900], [1100, 700], [768, 1024], [390, 844], [320, 568]]) {
    await fresh(w, h); await to(await top('.say')); await page.waitForTimeout(1600)
    check(!await clear(), `the plants about the statement at ${w}×${h}: ${await clear()}`)
  }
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
  for (const n of [0, 1, 2, 3]) {
    await to(await top('.cup') + n * 568); await page.waitForTimeout(500)
    const fit = await page.evaluate(() => { const s = document.querySelector('.cup .stage').getBoundingClientRect(), li = document.querySelector('.steps li[data-on]')?.getBoundingClientRect(), b = document.querySelector('.brew').getBoundingClientRect(); return { step: li ? Math.round(s.bottom - li.bottom) : -999, cup: Math.round(b.height), right: Math.round(innerWidth - Math.max(li?.right ?? 0, b.right)) } })
    check(fit.step >= 0 && fit.cup >= 120 && fit.right >= 0, `at 320, the cup at step ${n + 1}: the step ends ${fit.step}px above the foot of the stage, the cup is ${fit.cup}px high, ${fit.right}px are left to the right`)
  }
  await to(await top('.plants') + 4 * 568); await page.waitForTimeout(900)
  const rows = await page.evaluate(() => {
    const c = document.querySelector('.step[data-on] .copy'), s = document.querySelector('.plants .stage').getBoundingClientRect(), r = c.getBoundingClientRect()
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
  //    stands still, each blend shows its jar as a picture, the plants stand in rows, and the cup is shown made.
  const plain = () => page.evaluate(async () => {
    const jars = [...document.querySelectorAll('.slide .jar')]
    for (const i of jars) { i.loading = 'eager'; await i.decode().catch(() => {}) }   // those below the fold load when they are reached; here they are asked for
    const q = s => document.querySelector(s)
    return { live: document.documentElement.classList.contains('live'), pinned: getComputedStyle(q('.blends .stage')).position, jars: jars.filter(i => i.checkVisibility() && i.naturalWidth).length,
      motes: getComputedStyle(q('.motes li')).position, cup: getComputedStyle(q('.cup .stage')).position, made: +q('.brew .drink').getAttribute('y') === 150 && getComputedStyle(q('.brew .drink')).opacity > 0 && q('.steps li').checkVisibility() }
  })
  const document_ = d => `the page is ${d.live ? 'live' : 'a document'}, its first stage ${d.pinned}, ${d.jars} of 3 jars shown as pictures, a plant ${d.motes}, the cup's stage ${d.cup} and the cup ${d.made ? 'made' : 'not made'}`
  await page.emulateMedia({ reducedMotion: 'reduce' }); await fresh(1280, 800)
  let doc = await plain()
  check(!doc.live && doc.pinned !== 'sticky' && doc.jars === 3 && doc.motes === 'static' && doc.cup !== 'sticky' && doc.made, `with less motion asked for: ${document_(doc)}`)
  await page.emulateMedia({ reducedMotion: null }); await fresh()
  await page.setViewportSize({ width: 1440, height: 500 }); await page.waitForTimeout(1500)
  doc = await plain()
  check(!doc.live && doc.jars === 3 && doc.made, `a window made too low for a stage: ${document_(doc)}`)

  // 9. A scroll made while the page is still starting comes to rest on a slide as any other does. ScrollTrigger
  //    (3.15.1) does not look where a scroll ends in its first half second: a flick then once stood where it
  //    was let go, the honey half way across the slide. Here the page scrolls itself 130px once its stages are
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
      const flick = () => { ScrollTrigger.removeEventListener('refresh', arm); scrollBy(0, 130); done(performance.now() - self.began < 480) }
      const arm = () => { clearTimeout(id); id = setTimeout(flick, 70) }
      const built = () => self.ScrollTrigger?.getAll().length ? (ScrollTrigger.addEventListener('refresh', arm), arm()) : performance.now() < 8000 ? requestAnimationFrame(built) : done(false)
      built()
    }))
    await page.waitForTimeout(700); await still(); await net.send('Page.removeScriptToEvaluateOnNewDocument', early)   // the half second is over before the scroll is seen to
    check(!inside || (await at()).y === 900, `a scroll of 130px made while the page was starting rests at ${(await at()).y}, not on the second slide`)
  }

  await tally()
  if (stray) failures.unshift(`a hand scrolled the window while the check ran (${stray} turns of the wheel it did not send): what follows may come of that. Run it headless, or with the pointer off the window`)
  check(!said.length, `the page reported: ${said.join(' | ').slice(0, 300)}`)
  page.off('console', heard); page.off('pageerror', thrown)
  return leave(failures)
}
