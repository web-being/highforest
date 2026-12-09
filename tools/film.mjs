#!/usr/bin/env node
// Films the home page as a reader goes through it, in under half a minute and in one take: the three blends, a jar turned in the hand
// and shown in its sizes, the forest, the terpenes one by one and into their jars, the cup made while a hand turns it, then the rest of
// the page ever faster down to its foot, where the film fades. Nothing stands still: the page is scrolled, or the pointer moves, or the
// page plays what was asked of it. Writes an .mp4.
//
// The frames are not taken from a screen while the page plays: a browser that is filmed drops frames, and the film would show the
// camera's stutter, not the page. The page is given the film's clock instead (`clock`, below): its timers, its animation frames, its
// `performance.now()` and `Date`, its events' times and its CSS animations and transitions stand still until the camera has taken a
// frame, then go on by one frame's time. So each frame is what the page draws at that instant, however long the drawing took. What that
// leaves out is the one thing a film of a screen would show: how fast a reader's machine draws it. Pictures and map tiles also arrive
// sooner in the film's time than in a reader's, since a frame takes longer to take than to show.
// What the browser moves by its own clock is kept out of the score: a link to a place in the page (`scroll-behavior: smooth`), a wheel.
// The camera scrolls by setting where the page is, frame by frame, and points with the browser's own mouse; the pointer drawn on the
// film is the camera's, since a headless browser has none.
//
// Needs Playwright, Chrome and ffmpeg, and the repo served: python3 -m http.server 4173
//   node tools/film.mjs [out.mp4] [--every n] [--from s] [--to s] [--page index.html] [--size 1280x720] [--scale 1.5]
// `--every 6` takes each sixth frame (a proof at 10 a second: the same film, since the page still goes frame by frame); `--from` and
// `--to` take a part of it, in the film's seconds. The window is 1280 by 720 at one and a half pixels to a point: frames of 1920 by 1080
// (`--scale 3`: 3840 by 2160, and three times as long in the taking). At the end it prints where each part of the film begins, in seconds.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'

const args = process.argv.slice(2), opt = (name, or) => { const i = args.indexOf('--' + name); return i < 0 ? or : args.splice(i, 2)[1] }
const EVERY = +opt('every', 1), FROM = +opt('from', 0), TO = +opt('to', Infinity), PAGE = opt('page', 'index.html'), SCALE = +opt('scale', 1.5)
const [W, H] = opt('size', '1280x720').split('x').map(Number), OUT = args[0] || 'film.mp4'
const FPS = 60, DT = 1000 / FPS

// ─── the film's clock, in the page before any of its scripts ───
const clock = () => {
  const real = { raf: requestAnimationFrame.bind(self), Date }
  const born = Date.now(), rafs = new Map(), timers = new Map(), held = new Map()
  let now = 0, id = 0
  const day = () => born + Math.round(now)
  performance.now = () => now
  self.Date = new Proxy(real.Date, { construct: (D, a) => a.length ? new D(...a) : new D(day()), apply: D => new D(day()).toString(), get: (D, k) => k === 'now' ? day : Reflect.get(D, k) })
  Object.defineProperty(Event.prototype, 'timeStamp', { get() { return now } })
  self.requestAnimationFrame = f => (rafs.set(++id, f), id)
  self.cancelAnimationFrame = k => { rafs.delete(k) }
  const timer = every => (f, ms = 0, ...a) => (timers.set(++id, { at: now + Math.max(+ms || 0, 0), every: every ? Math.max(+ms || 0, 1) : 0, f, a }), id)
  self.setTimeout = timer(false); self.setInterval = timer(true)
  self.clearTimeout = self.clearInterval = k => { timers.delete(k) }
  const call = async (f, ...a) => { try { typeof f === 'function' && f(...a) } catch (e) { reportError(e) } await 0 }      // each in its own turn: what it promised is kept before the next is called
  // CSS animations and transitions, and any made by script: each is held (it runs, at no speed, so that `animation-play-state` still
  // says whether it is to move) and carried on by the frame's time; one that has reached its end is let finish, and says so to the page
  const carry = dt => {
    for (const a of document.getAnimations()) {
      if (!held.has(a)) { held.set(a, a.currentTime ?? 0); a.playbackRate = 0 }
      if (a.playState !== 'running') continue
      const t = held.get(a) + dt, end = a.effect?.getComputedTiming().endTime ?? Infinity
      if (t >= end) { held.delete(a); a.playbackRate = 1; a.finish(); continue }
      held.set(a, t); a.currentTime = t
    }
    for (const a of held.keys()) if (a.playState === 'idle') held.delete(a)
  }
  const pointer = () => {
    const el = Object.assign(document.createElement('i'), { innerHTML: '<svg viewBox="-1 -1 15 22" width="17" height="25"><path d="M0 0v17l4.4-4 3 7.1 2.6-1.1-3-7H13z" fill="#111" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/></svg>' })
    el.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;translate:-99px -99px;filter:drop-shadow(0 1px 2px #0005)'
    el.setAttribute('aria-hidden', 'true')
    addEventListener('mousemove', e => { el.style.translate = `${e.clientX}px ${e.clientY}px` }, true)
    return document.documentElement.appendChild(el)
  }
  // what the film fades to at its end: over the page and the pointer
  const veil = () => { const el = document.createElement('i'); el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#000;opacity:0'; el.setAttribute('aria-hidden', 'true'); return document.documentElement.appendChild(el) }
  let drawn, shade
  self.film = {
    // one frame: the page is put where the scroll has it; the browser is let hear of it (two frames of its own: scroll events, what
    // has come into sight); then the clock goes on by a frame, with what was due in it
    async step(dt, y, dark = 0) {
      if (y != null) scrollTo({ top: y, behavior: 'instant' })
      await new Promise(ok => real.raf(() => real.raf(ok)))
      drawn ??= document.body && pointer()
      if (dark || shade) (shade ??= veil()).style.opacity = dark
      now += dt
      for (let n = 0; n < 1e4; n++) {
        let due, key
        for (const [k, t] of timers) if (t.at <= now && !(due?.at <= t.at)) [due, key] = [t, k]
        if (!due) break
        due.every ? due.at += due.every : timers.delete(key)
        await call(due.f, ...due.a)
      }
      const run = [...rafs.values()]; rafs.clear()
      for (const f of run) await call(f, now)
      carry(dt)
      return { now, y: scrollY, max: document.documentElement.scrollHeight - innerHeight }
    }
  }
}

// ─── the camera ───
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb', '--hide-scrollbars'] })
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE })).newPage()
page.on('pageerror', e => console.warn('the page threw:', e.message))
await page.addInitScript(clock)

const ffmpeg = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS / EVERY, '-c:v', 'png', '-i', '-',
  '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'inherit', 'inherit'] })
const done = new Promise((ok, no) => ffmpeg.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()))

let n = 0, taken = 0, rolling = false, dark = 0, fading, at = { now: 0, y: 0, max: 0 }, mouse = [W / 2, H * .62]
const marks = {}                                                         // where each part of the film begins, in its seconds: for whoever cuts it
class Cut extends Error {}
const frame = async y => {
  if (fading) dark = Math.min(Math.max((n - fading[0]) / fading[1], 0), 1)
  at = await page.evaluate(([dt, y, dark]) => film.step(dt, y, dark), [DT, y, dark])
  if (!rolling) return
  const t = n++ / FPS
  if (t >= TO) throw new Cut()
  if (t < FROM || (n - 1) % EVERY) return
  if (!ffmpeg.stdin.write(await page.screenshot({ caret: 'initial' }))) await new Promise(ok => ffmpeg.stdin.once('drain', ok))      // Playwright's own: a frame asked of the browser over a session of ours comes at the window's size, not the page's, and resizes the page
  if (!(++taken % 60)) process.stderr.write(`\r${t.toFixed(1)} s`)
}
const glide = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2
const span = async (s, each) => { const k = Math.max(Math.round(s * FPS), 1); for (let i = 1; i <= k; i++) await each(i / k) }
const cam = {
  roll: () => { rolling = true },
  mark: name => { marks[name] = +(n / FPS).toFixed(3) },
  hold: s => span(s, () => frame()),
  fade: (after, s) => { fading = [n + after * FPS, s * FPS] },      // the film goes dark: from so many seconds on, over so many
  until: async (ready, most = 20) => { for (let i = 0; i < most * FPS && !(await page.evaluate(ready)); i++) await frame() },
  // the page down a way of places, `[seconds from the place before, y]` each, from where it is: it sets out gently and does not stop
  // between, going slower where the places are closer in space than in time (a monotone cubic through them, so it never turns back).
  // It arrives gently too, unless it is to `run`: then it ends as fast as it was going. Meanwhile the pointer goes its own way, if one is
  // given it (`hand`, below)
  scroll: (way, { hand, run } = {}) => {
    const T = [0], Y = [at.y]
    for (const [s, y] of way) { T.push(T.at(-1) + s); Y.push(y) }
    const n = T.length - 1, d = T.slice(1).map((t, i) => (Y[i + 1] - Y[i]) / (t - T[i])), h = T.slice(1).map((t, i) => t - T[i])
    const m = T.map((_, i) => i === n && run ? d[n - 1] : i === 0 || i === n || d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]))
    const where = t => { const i = Math.min(T.findLastIndex(v => v <= t), n - 1), u = (t - T[i]) / h[i]; return (2 * u ** 3 - 3 * u ** 2 + 1) * Y[i] + (u ** 3 - 2 * u ** 2 + u) * h[i] * m[i] + (-2 * u ** 3 + 3 * u ** 2) * Y[i + 1] + (u ** 3 - u ** 2) * h[i] * m[i + 1] }
    const point = hand && cam.hand(hand)
    return span(T[n], async p => {
      await point?.(p * T[n])
      await frame(where(p * T[n]))
    })
  },
  // the pointer's own way while the page is scrolled: `[seconds from the place before, x, y, 'down' | 'up']` each. It glides to each
  // place and there presses or lets go, if it is told to. Returns what puts it where it is due at a time of the scroll
  hand: way => {
    let i = 0, t0 = 0, from = mouse
    return async t => {
      for (; i < way.length; i++) {
        const [s, x, y, act] = way[i], q = s ? Math.min((t - t0) / s, 1) : 1
        mouse = [from[0] + (x - from[0]) * glide(q), from[1] + (y - from[1]) * glide(q)]
        await page.mouse.move(...mouse)
        if (q < 1) return
        if (act) await page.mouse[act]()
        t0 += s; from = [x, y]
      }
    }
  },
  // the pointer to a place in the window, or to the middle of what a selector names (moved by `dx`, `dy`, in the thing's own widths and heights)
  move: async (to, s = .7, [dx, dy] = [0, 0]) => {
    const [x, y] = typeof to === 'string' ? await page.evaluate(([sel, dx, dy]) => { const el = [...document.querySelectorAll(sel)].find(el => el.checkVisibility({ visibilityProperty: true })), r = el.getBoundingClientRect(); return [r.x + r.width * (.5 + dx), r.y + r.height * (.5 + dy)] }, [to, dx, dy]) : to
    const [x0, y0] = mouse
    await span(s, async p => { mouse = [x0 + (x - x0) * glide(p), y0 + (y - y0) * glide(p)]; await page.mouse.move(...mouse); await frame() })
  },
  press: async (s = .1) => { await page.mouse.down(); await cam.hold(s) },
  lift: async (s = .1) => { await page.mouse.up(); await cam.hold(s) },
  click: async (to, s) => { if (to) await cam.move(to, s); await cam.press(); await cam.lift() },
  where: (sel, part = 0) => page.evaluate(([sel, part]) => { const r = document.querySelector(sel).getBoundingClientRect(); return scrollY + r.top + part * (r.height - innerHeight) }, [sel, part])
}

// ─── the score: under half a minute, one take. What the page plays by its own clock (a blend's change, a jar's size, the way to the
// first terpene) is given the time it takes, and the next thing begins as it ends ───
const score = async () => {
  await page.goto(`http://localhost:4173/${PAGE}`, { waitUntil: 'commit' })
  await cam.until(() => document.readyState === 'complete' && document.fonts.status === 'loaded' && document.documentElement.classList.contains('live'))
  await page.mouse.move(...mouse)                                         // the pointer is in the window from the first frame
  await cam.hold(1.5)                                                     // the page has come up and stands: the film begins on it
  cam.roll()
  // the three blends: the jar turned by hand to its other side and back, its largest size and a small one, the afternoon's blend and
  // the size the page came with, the evening's. (Not the 50 g jar: it has a line less under the words, and they hop as it comes and goes)
  cam.mark('blends')
  const size = g => `.pick button[data-kind="${g}"]`, on = '.blends .turn button:last-child'
  await cam.move('.blends .grab', .6, [-.3, .1])
  await cam.press(.05)
  await cam.move('.blends .grab', .6, [.42, .02])
  await cam.move('.blends .grab', .55, [-.3, .1])
  await cam.lift(.05)
  const came = await page.evaluate(() => document.querySelector('.pick button[aria-pressed="true"]').dataset.kind)
  await cam.click(size(500), .45)
  await cam.hold(.3)
  await cam.click(size(130), .3)
  await cam.hold(.3)
  await cam.click(on, .45)
  await cam.hold(.5)
  await cam.click(size(came), .4)
  await cam.hold(.3)
  await cam.click(on, .4)
  await cam.hold(.55)
  // the jar into the forest, and on to the field of plants: slower past the forest, the pointer on its way to the field's key
  cam.mark('forest')
  const ring = await cam.where('.blends', .5), field = await cam.where('.blends', 1)
  await cam.scroll([[1, ring - H * .16], [1, ring + H * .16], [1, field]], { hand: [[2.8, W / 2, H * .83]] })
  // the terpenes: the key opens them and the page goes to the first; then each in turn, slower as it stands, and all of them into the three jars
  cam.mark('terpenes')
  await cam.click('.field .explore', .2)
  await cam.hold(.85)
  const kind = at.y, next = H * .6, poured = await cam.where('.field', 1), cup = await cam.where('.cup'), made = await cam.where('.cup', 1), step = (made - cup) / 4      // from one terpene to the next: six tenths of a window
  const aside = [W - 12, H * .5], grip = [W * .56, H * .56], round = [W * .92, H * .5]      // the pointer at the window's edge, where nothing the page scrolls under it answers to it; where it takes hold of the cup, and how far it turns it
  const kinds = [[.3, kind + next * .12], ...[1, 2, 3, 4, 5].flatMap(k => [[.4, kind + next * (k - .12)], [.45, kind + next * (k + .12)]])], pour = [[1.7, poured - H * .05], [.35, poured], [.8, cup]]
  const till = way => way.reduce((t, [s]) => t + s, 0)
  await cam.scroll([...kinds, ...pour,
    // the cup, made as the page is scrolled, a step to each window, while the hand turns it about and back
    [.85, cup + step], [.85, cup + step * 2], [.85, cup + step * 3], [.65, made],
    // the rest of the page, ever faster: the ways and the recipes, the beekeepers, the reviews, what is in the jar, the jars, the shops, the questions, the trio; and gently onto the foot
    ...[[.9, .1], [.9, .3], [.9, .58], [1, 1]].map(([s, part]) => [s, made + (at.max - made) * part])],
    { hand: [[1.2, ...aside], [till(kinds) + till(pour) - 1.9, ...aside], [.8, ...grip, 'down'], [1.5, ...round], [1.4, ...grip, 'up'], [.7, ...aside]] })
  cam.mark('foot')
  cam.fade(0, .9)
  await cam.hold(.9)                                                      // the honey runs on down after the scroll has ended, and the film goes dark over it
  cam.mark('end')
}

await score().catch(e => { if (!(e instanceof Cut)) throw e })
ffmpeg.stdin.end()
await done
await browser.close()
console.log(`\n${OUT}: ${taken} frames, ${(taken * EVERY / FPS).toFixed(1)} s`, JSON.stringify(marks))
