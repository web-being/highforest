// What every page of the site must do on any machine, checked in a browser in a minute: it comes, nothing it asks for is missing, nothing
// in it throws, it is no wider than its window, and it carries the site's bar. The home page, where a stage can be held, goes live.
// This is the check a server runs on every push (.github/workflows/check.yml). It does not play the page: the long check of the home
// page's behaviour (tools/home-check.js, ten minutes) waits on animations by the clock, which a runner that draws in software cannot
// keep (it failed there on every run, each time at another wait), so that one is run on a desk: `node tools/check.mjs home-check.js`,
// with GPU=1 for the live scenes.
//   node tools/check.mjs smoke-check.js      (the repository served at localhost:4173)
async page => {
  const root = 'http://localhost:4173/', failures = []
  const check = (ok, what) => { if (!ok) failures.push(what) }
  const ways = { en: 'Blends,The guide,Recipes,The honey,Terpenes,Shops', fr: 'Mélanges,Le guide,Recettes,Le miel,Terpènes,Magasins' }
  // the page, its language, whether it is one of the site's own five kinds (which carry the bar of six ways), whether it holds a stage
  const pages = [['', 'en', true, true], ['fr.html', 'fr', true, true], ...['recipes', 'honey', 'guide', 'pour'].flatMap(d => [[`${d}/`, 'en', true], [`${d}/fr.html`, 'fr', true]]), ['botanical-terpenes/', 'en'], ['botanical-terpenes/limonene/', 'en'], ['logo.html', 'en']]
  let said = [], missed = []
  const heard = m => m.type() === 'error' && !m.location().url.endsWith('/favicon.ico') && !/Failed to load resource/.test(m.text()) && said.push(m.text())
  const thrown = e => said.push(String(e)), got = r => r.status() >= 400 && r.url().startsWith(root) && !r.url().endsWith('/favicon.ico') && missed.push(`${r.status()} ${r.url().slice(root.length)}`)
  page.on('console', heard); page.on('pageerror', thrown); page.on('response', got)
  for (const [path, lang, own, stage] of pages) {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      said = []; missed = []
      await page.setViewportSize({ width: w, height: h })
      const answer = await page.goto(root + path, { waitUntil: 'load' }).catch(e => ({ status: () => String(e).slice(0, 80) }))
      await page.waitForTimeout(w === 1440 ? 2500 : 1200)
      const name = `/${path} at ${w}×${h}`
      check(answer.status() === 200, `${name}: it answers ${answer.status()}`)
      if (answer.status() !== 200) continue
      const seen = await page.evaluate(() => ({ title: document.title.trim(), lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length, live: document.documentElement.classList.contains('live'), over: document.documentElement.scrollWidth - innerWidth,
        mark: !!document.querySelector('#mark path') && [...document.querySelectorAll('.mark')].some(m => m.getBoundingClientRect().width > 20), ways: [...document.querySelectorAll('.mast nav a:not(.lang)')].map(a => a.textContent.trim()).join(), words: document.body.innerText.trim().length }))
      check(!said.length, `${name}: the page says ${said.slice(0, 3).join(' | ').slice(0, 300)}`)
      check(!missed.length, `${name}: it asks for what is not there: ${missed.slice(0, 5).join(', ')}`)
      check(seen.title && seen.lang === lang && seen.words > 200, `${name}: its title is "${seen.title}", its language "${seen.lang}" (${lang}), and it has ${seen.words} characters of text`)
      check(seen.over <= 0, `${name}: it is ${seen.over}px wider than its window`)
      if (path !== 'logo.html') check(seen.h1 === 1 && seen.mark, `${name}: it has ${seen.h1} first headings (one) and the mark is ${seen.mark ? 'drawn' : 'not drawn'} in its bar`)
      if (own) check(seen.ways === ways[lang], `${name}: its bar names "${seen.ways}" ("${ways[lang]}" is due: one bar on every page)`)
      if (stage) check(seen.live, `${name}: the page did not go live (a script of its own that cannot be read takes the stage away)`)
    }
  }
  page.off('console', heard); page.off('pageerror', thrown); page.off('response', got)
  return failures
}
