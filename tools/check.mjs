// Runs the browser checks of tools/*-check.js, each a Playwright function that returns its failures, against the repo served at
// localhost:4173 (python3 -m http.server 4173). An empty list from each is a pass; the exit code says whether all passed.
//   node tools/check.mjs [home-check.js …]    (home-check.js alone if none is named; needs `playwright` to be installed)
// GPU=1 runs Chrome itself on the machine's graphics hardware (macOS), as a reader has it: only there is the cup's scene drawn. Without
// it, and on a server, Playwright's headless Chromium draws in software, the cup shows its still picture, and the check holds the page
// to that.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const tools = fileURLToPath(new URL('.', import.meta.url)), files = process.argv.slice(2).length ? process.argv.slice(2) : ['home-check.js']
const browser = await chromium.launch(process.env.GPU ? { channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] } : { args: ['--enable-unsafe-swiftshader'] })
const page = await (await browser.newContext()).newPage()
let bad = 0
for (const f of files) {
  const t = Date.now(), got = await eval(readFileSync(tools + f, 'utf8'))(page, { tools }).catch(e => ['threw: ' + String(e.stack).slice(-700)])
  bad += got.length
  console.log(f, `${((Date.now() - t) / 1000).toFixed(0)}s`, JSON.stringify(got, null, 1))
}
await browser.close()
process.exit(bad ? 1 : 0)
