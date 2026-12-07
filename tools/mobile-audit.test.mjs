#!/usr/bin/env node
// mobile-audit.test – the probe against a page of known cases.
// usage: node mobile-audit.test.mjs
// Needs Playwright, as the audit's own command line does. exit 1 when a case fails.
import { probe } from './mobile-audit.mjs'

// a picture twice as wide as it is high
const pic = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'/%3E`

// img-distorted: [case, the image's style, is it out of proportion, a style for an element around it]
const images = [
  ['true', 'width: 100px; height: 50px', false],
  ['sized by its width alone', 'width: 100px', false],
  ['within three in a hundred', 'width: 100px; height: 51px', false],
  ['past three in a hundred', 'width: 100px; height: 52px', true],
  ['pressed', 'width: 100px; height: 80px', true],
  ['pressed by a width limit', 'height: 50px; max-width: 60px', true],
  ['pressed by a narrow place', 'width: 100%; height: 50px', true, 'width: 60px'],
  ['stretched by the row it stands in', 'width: 100px', true, 'display: flex; height: 120px'],
  ['in a row, kept to its own height', 'width: 100px; align-self: start', false, 'display: flex; height: 120px'],
  ['turned', 'width: 100px; height: 50px; rotate: 30deg', false],
  ['turned a quarter', 'width: 100px; height: 50px; rotate: 90deg', false],
  ['turned and moved', 'width: 100px; height: 50px; transform: translateY(7px) rotate(-3deg)', false],
  ['turned with what holds it', 'width: 100px; height: 50px', false, 'width: max-content; rotate: 20deg'],
  ['pressed and turned', 'width: 100px; height: 80px; rotate: 30deg', true],
  ['padded', 'width: 100px; height: 50px; padding: 10px 30px', false],
  ['framed, sized by its frame', 'box-sizing: border-box; width: 124px; height: 74px; padding: 10px; border: 2px solid', false],
  ['pressed inside a frame of the right shape', 'box-sizing: border-box; width: 200px; height: 100px; padding: 0 40px', true],
  ['nothing but its frame', 'box-sizing: border-box; width: 100px; height: 20px; padding: 10px 0', false],
  ['squashed by a transform', 'width: 100px; height: 50px; transform: scaleX(0.5)', false],   // the author's own doing, not a fault of the layout
  ['cropped to cover', 'width: 100px; height: 100px; object-fit: cover', false],
  ['not shown', 'width: 100px; height: 80px; display: none', false],
  ['not shown, with what holds it', 'width: 100px; height: 80px', false, 'display: none'],
  ['no picture', 'width: 100px; height: 80px', false, '', 'data:image/png;base64,AAAA'],
]

const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>cases</title>
<style>div { margin: 60px } img { display: block }</style>
${images.map(([, style, , around = '', src = pic], i) => `<div style="${around}"><img id="i${i}" src="${src}" alt="" style="${style}"></div>`).join('\n')}`

let chromium
try { ({ chromium } = await import('playwright')) }
catch { console.error('Playwright is not installed here. Run `npm i -D playwright && npx playwright install chromium`.'); process.exit(2) }
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 375, height: 800 } })
await page.setContent(html, { waitUntil: 'load' })
const found = await page.evaluate(probe)
await browser.close()

const flagged = new Set(found.filter(f => f.rule === 'img-distorted').map(f => f.el.match(/#i(\d+)/)[1]))
let failed = 0
images.forEach(([name, , bad], i) => {
  const got = flagged.has(String(i)), ok = got === bad
  if (!ok) failed++
  console.log(`  ${ok ? '✓' : '✗'} img-distorted  ${name}: ${got ? 'reported' : 'passed'}${ok ? '' : `, should be ${bad ? 'reported' : 'passed'}`}`)
})
console.log(`\n${images.length - failed} of ${images.length} cases hold`)
process.exit(failed ? 1 : 0)
