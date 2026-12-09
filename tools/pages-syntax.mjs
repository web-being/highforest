// Every script a page carries in itself must be readable.   node tools/pages-syntax.mjs [folder]   (the repository, or another copy of it)
//
// A page whose own script cannot be parsed loses everything that script does, and the home page then falls back to a plain document:
// that happened once, when a tool wrote a number into the middle of a script and a workflow committed it. This reads each page of the
// site (the English pages and the French ones built from them), takes out every inline script that is code (not JSON, not one loaded
// from a file) and has Node parse it, as a module or as a classic script, as the page declares it. It runs before the language
// workflow commits what it has written, and in the check workflow. It needs nothing but Node.
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = process.argv[2] ? process.argv[2].replace(/\/?$/, '/') : fileURLToPath(new URL('..', import.meta.url)), tmp = mkdtempSync(join(tmpdir(), 'pages-'))
const pages = ['index.html', 'fr.html', ...['recipes', 'honey', 'guide', 'pour'].flatMap(d => [`${d}/index.html`, `${d}/fr.html`]), 'logo.html', 'botanical-terpenes/index.html'].filter(p => existsSync(root + p))
const bad = []
let n = 0
for (const p of pages) {
  const html = readFileSync(root + p, 'utf8')
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc\s*=/.test(attrs) || !code.trim()) continue
    const type = /\btype\s*=\s*["']?([^"'\s>]+)/.exec(attrs)?.[1] ?? 'text/javascript'
    if (type !== 'module' && !/javascript/.test(type)) continue      // JSON and other data are not code
    const file = join(tmp, `${n++}.${type === 'module' ? 'mjs' : 'cjs'}`)
    writeFileSync(file, code)
    try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }) }
    catch (e) { bad.push(`${p}: a script of ${code.length} characters cannot be read: ${String(e.stderr).split('\n').filter(l => /Error/.test(l))[0] ?? 'syntax error'} (near "${String(e.stderr).split('\n')[1]?.trim().slice(0, 90) ?? ''}")`) }
  }
}
console.log(bad.join('\n') || `${pages.length} pages, ${n} inline scripts: all can be read`)
process.exit(bad.length ? 1 : 0)
