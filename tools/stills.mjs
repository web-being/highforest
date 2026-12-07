#!/usr/bin/env node
// Stills of the three jars, drawn by assets/jar.js: for a page to show where it does not draw them live
// (no script, no WebGL, reduced motion) and wherever a jar only stands.
// Writes assets/jars/still/<id>.webp, the jar cut to its own bounds on a transparent ground.
// Before writing, each jar is drawn as its photograph was taken and its outline laid over the
// photograph's (assets/jars/turn/<id>.webp, cut out by tools/jars.py): row by row, how wide the jar is
// for its height, from the lid down to where the label ends. Under the label the three cut-outs differ
// from one another (each takes in some of the shadow the jar stood on), so the foot is not compared.
// How high the camera stood is not on record, so the height that fits best is taken.
// The run fails when the drawn jar has drifted from the photographed one.
// Needs Playwright: it draws in a headless browser, served from this folder's parent.
// usage: node tools/stills.mjs [--check]   (--check compares the outlines and writes nothing)
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(process.env.HIGHFOREST || join(dirname(fileURLToPath(import.meta.url)), '..'))
const OUT = join(ROOT, 'assets/jars/still')
const HIGH = 900                      // a still's jar, pixels high
const POSE = { turn: .42, tip: .1 }   // turned to show the mark and the name; seen from a little above
const SHOTS = [.04, .06, .08, .1, .12, .14]   // as the photographs were taken: from the front, from a little above. The tips tried
const ROWS = 61, FOOT = .82           // the outline is taken on this many rows, and compared down to this part of the jar's height
const OFF = .02, FAR = .12            // the mean difference allowed, and the worst on one row, as parts of the jar's height
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.html': 'text/html' }
const PAGE = '<!doctype html><meta charset="utf-8"><canvas></canvas>'

// in the page: a jar drawn alone, cut to its bounds; and the outline of any picture with a transparent ground
const draw = async ({ id, pose, high, rows }) => {
  const { default: jars } = await import('/assets/jar.js')
  const cv = document.querySelector('canvas')
  const paint = self.paint ??= await jars(cv)
  const side = Math.round(high * 1.6)
  paint.size(side, side, 1)
  paint([{ id, x: side / 2, y: side / 2, h: high, ...pose }], [.2, .2, .2])
  const pen = Object.assign(document.createElement('canvas'), { width: side, height: side }).getContext('2d', { willReadFrequently: true })
  pen.drawImage(cv, 0, 0)
  const outline = (pen, w, h) => {
    const a = pen.getImageData(0, 0, w, h).data, span = y => { let l = -1, r = -1; for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 127) { if (l < 0) l = x; r = x } return [l, r] }
    let top = 0, end = h - 1
    while (top < end && span(top)[0] < 0) top++
    while (end > top && span(end)[0] < 0) end--
    const spans = Array.from({ length: end - top + 1 }, (_, i) => span(top + i))
    const high = end - top + 1
    return { top, high, left: Math.min(...spans.map(s => s[0])), right: Math.max(...spans.map(s => s[1])), widths: Array.from({ length: rows }, (_, i) => { const [l, r] = spans[Math.round(i / (rows - 1) * (high - 1))]; return (r - l + 1) / high }) }
  }
  const mine = outline(pen, side, side)
  const photo = new Image()
  photo.src = `/assets/jars/turn/${id}.webp`
  await photo.decode()
  const pen2 = Object.assign(document.createElement('canvas'), { width: photo.width, height: photo.height }).getContext('2d', { willReadFrequently: true })
  pen2.drawImage(photo, 0, 0)
  const theirs = outline(pen2, photo.width, photo.height)
  const cut = Object.assign(document.createElement('canvas'), { width: mine.right - mine.left + 3, height: mine.high + 2 })
  cut.getContext('2d').drawImage(pen.canvas, mine.left - 1, mine.top - 1, cut.width, cut.height, 0, 0, cut.width, cut.height)   // from the copy: the browser has cleared what WebGL drew by now
  return { width: cut.width, height: cut.height, url: cut.toDataURL('image/webp', .9), off: mine.widths.map((w, i) => Math.abs(w - theirs.widths[i])) }
}

const serve = () => new Promise(ok => {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
    if (path === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end(PAGE)
    try { res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(await readFile(join(ROOT, path))) }
    catch { res.writeHead(404).end() }
  }).listen(0, '127.0.0.1', () => ok(server))
})

const main = async () => {
  const check = process.argv.includes('--check')
  let chromium
  try { ({ chromium } = await import('playwright')) }
  catch { console.error('Playwright is not installed here. Run `npm i -D playwright && npx playwright install chromium`.'); process.exit(2) }
  const { IDS } = await import(join(ROOT, 'assets/jar.js'))
  const server = await serve(), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })   // a headless browser has no graphics card: it draws in software
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  let bad = 0
  for (const id of IDS) {
    let fit = { mean: Infinity }
    for (const tip of SHOTS) {
      const { off } = await page.evaluate(draw, { id, pose: { turn: 0, tip }, high: HIGH, rows: ROWS })
      const body = off.slice(1, Math.round(FOOT * ROWS)), mean = body.reduce((a, b) => a + b) / body.length   // the first row is a rounded corner one pixel high
      if (mean < fit.mean) fit = { tip, mean, worst: Math.max(...body) }
    }
    const ok = fit.mean <= OFF && fit.worst <= FAR
    if (!ok) bad++
    console.log(`${ok ? '✓' : '✗'} ${id}  outline off the photograph by ${fit.mean.toFixed(3)} of its height on average, ${fit.worst.toFixed(3)} at worst (allowed ${OFF}, ${FAR}), seen tipped ${fit.tip}`)
    if (check) continue
    const still = await page.evaluate(draw, { id, pose: POSE, high: HIGH, rows: ROWS })
    await mkdir(OUT, { recursive: true })
    await writeFile(join(OUT, `${id}.webp`), Buffer.from(still.url.split(',')[1], 'base64'))
    console.log(`  ${id}.webp  ${still.width}×${still.height}`)
  }
  await browser.close(); server.close()
  process.exit(bad ? 1 : 0)
}

main()
