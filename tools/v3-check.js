// Checks of prototypes/v3.html that only a browser can make: each is a fault that got through once.
// A Playwright function, not a module: hand it a page of a browser that has WebGL2 (without it the page
// stays a document and there is no stage to check), with the repo served at localhost:4173
// (python3 -m http.server 4173). It returns the list of failures; an empty list is a pass.
//   const failures = await (eval(readFileSync('tools/v3-check.js', 'utf8')))(page)
async (page) => {
  const url = 'http://localhost:4173/prototypes/v3.html', failures = [], said = []
  const check = (ok, what) => { if (!ok) failures.push(what) }
  const heard = m => m.type() === 'error' && said.push(m.text()), thrown = e => said.push(String(e))
  page.on('console', heard); page.on('pageerror', thrown)
  // the window is sized on an empty page: this one reloads itself when it stops fitting a stage, which would break off the visit
  const fresh = async (w = 1440, h = 900) => {
    await page.goto('about:blank'); await page.setViewportSize({ width: w, height: h })
    await page.goto(url, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600); await page.mouse.move(w / 2, h / 2)
  }
  // the page has come to rest: twice at the same place, half a second apart (a scroll let go stands a moment before it is carried on)
  const still = async () => { for (let was = -1, y; (y = await page.evaluate(() => scrollY)) !== was; was = y) await page.waitForTimeout(500) }
  const wheel = async by => { await page.mouse.wheel(0, by); await still() }
  const to = async y => { await page.evaluate(y => scrollTo(0, y), y); await still() }
  const size = async (w, h) => { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(900); await still() }
  const top = sel => page.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), sel)
  const at = () => page.evaluate(() => {
    const on = sel => [...document.querySelectorAll(sel)].findIndex(el => el.hasAttribute('data-on'))
    return { y: Math.round(scrollY), slide: on('.slide'), step: on('.step'), live: document.documentElement.classList.contains('live') }
  })

  await fresh()
  if (!(await at()).live) { page.off('console', heard); page.off('pageerror', thrown); return ['the page did not go live in this browser (no WebGL2?): its stages are not checked'] }

  // 1. The blends. A flick of the wheel goes one slide on and no farther; a scroll that has barely left a
  //    slide returns to it; the round keys step, and the one that leads nowhere says so; only the slide at
  //    rest can be reached (the words of the other two once took the Tab key); past the last slide the page
  //    scrolls on.
  await wheel(130)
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

  // 2. The plants. A flick goes one step on, and one back.
  await to(await top('.plants')); await wheel(130); await wheel(130)
  check((await at()).step === 2, `the plants: two flicks from the first step rest on step ${(await at()).step + 1}`)
  await wheel(-130)
  check((await at()).step === 1, `the plants: a flick back rests on step ${(await at()).step + 1}`)

  // 3. A window resized keeps its place: the same slide, the same step, a wide window or a phone's
  //    (the scroll was kept in pixels while the stages changed height: step 2 became step 4).
  await fresh(); await wheel(130); await size(1100, 700)
  now = await at()
  check(now.slide === 1 && now.y === 700, `a window made smaller on the second slide: it rests on slide ${now.slide + 1} at ${now.y}`)
  await to(await top('.plants') + 2 * 700)
  for (const [w, h] of [[1440, 900], [390, 844], [1100, 700]]) { await size(w, h); check((await at()).step === 2, `a window resized to ${w}×${h} on the third step: it rests on step ${(await at()).step + 1}`) }

  // 4. The cup. Its cards run sideways as far as they overflow, with the scroll (they once had nowhere to
  //    run: the row had grown to hold them all).
  await fresh()
  const travel = await page.evaluate(() => parseFloat(document.querySelector('.cup').style.getPropertyValue('--travel')) || 0)
  check(travel > 100, `the cup at 1440: its cards have ${travel}px to run`)
  await to(await top('.cup') + Math.round(travel / 2)); await page.waitForTimeout(500)
  const run = await page.evaluate(() => -new DOMMatrix(getComputedStyle(document.querySelector('.cards')).transform).e)
  check(Math.abs(run - travel / 2) < 8, `the cup at 1440: half way through, its cards have run ${Math.round(run)}px of ${travel}px`)

  // 5. A small phone. Nothing is wider than the window; the count stands on one line; each slide's words
  //    end above the bar at the foot (the price once ran into it).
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

  // 6. The words of a slide can be read on its ground, and where they stand over the blend's name set large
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

  // 7. Where less motion is asked for, and in a window too low for a stage, the page is a document: nothing
  //    stands still, and each blend shows its jar as a picture.
  const plain = () => page.evaluate(async () => {
    const jars = [...document.querySelectorAll('.slide .jar')]
    for (const i of jars) { i.loading = 'eager'; await i.decode().catch(() => {}) }   // those below the fold load when they are reached; here they are asked for
    return { live: document.documentElement.classList.contains('live'), pinned: getComputedStyle(document.querySelector('.blends .stage')).position, jars: jars.filter(i => i.checkVisibility() && i.naturalWidth).length }
  })
  await page.emulateMedia({ reducedMotion: 'reduce' }); await fresh(1280, 800)
  let doc = await plain()
  check(!doc.live && doc.pinned !== 'sticky' && doc.jars === 3, `with less motion asked for: the page is ${doc.live ? 'live' : 'a document'}, its first stage ${doc.pinned}, ${doc.jars} of 3 jars shown as pictures`)
  await page.emulateMedia({ reducedMotion: null }); await fresh()
  await page.setViewportSize({ width: 1440, height: 500 }); await page.waitForTimeout(1500)
  doc = await plain()
  check(!doc.live && doc.jars === 3, `a window made too low for a stage: the page is ${doc.live ? 'still live' : 'a document'}, ${doc.jars} of 3 jars shown as pictures`)

  check(!said.length, `the page reported: ${said.join(' | ').slice(0, 300)}`)
  page.off('console', heard); page.off('pageerror', thrown)
  return failures
}
