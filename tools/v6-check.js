// Checks of prototypes/v6.html that only a browser can make. The page is prototypes/v5.html with the parts of highforest.ca it did not
// carry, so everything tools/v5-check.js holds of that page is asked of this one first (the same function, pointed here), and then what
// v6 added: the other ways to take the honey; what is in each jar, with the shop's photographs and its nutrition table; the shops that
// carry it; a letter that the reader's own mail program sends; the French site from the bar; Fahrenheit beside Celsius.
// A Playwright function, not a module: hand it a page of a browser that has WebGL2, with the repo served at localhost:4173
// (python3 -m http.server 4173), and where tools/ lies if not under the directory it is run from. It returns the list of failures; an
// empty list is a pass.
//   const failures = await (eval(readFileSync('tools/v6-check.js', 'utf8')))(page, { tools: 'tools/' })
async (page, { tools = 'tools/' } = {}) => {
  const { readFileSync } = await import('node:fs')
  const failures = await eval(readFileSync(tools + 'v5-check.js', 'utf8'))(page, { name: 'v6.html' })
  const url = 'http://localhost:4173/prototypes/v6.html', said = []
  const check = (ok, what) => { if (!ok) failures.push(what) }
  const heard = m => m.type() === 'error' && !m.location().url.endsWith('/favicon.ico') && said.push(m.text()), thrown = e => said.push(String(e))
  page.on('console', heard); page.on('pageerror', thrown)
  const fresh = async (w, h) => { await page.goto('about:blank'); await page.setViewportSize({ width: w, height: h }); await page.goto(url, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600) }

  await fresh(1440, 900)
  // 1. The parts stand in the order a visit asks its questions in: the blends, their terpenes, the cup, the other ways, who makes the
  //    honey, what buyers say, what it is not, what is in it, the jars, the shops, the questions, a letter, the three together.
  const order = await page.evaluate(() => [...document.querySelectorAll('main > section')].map(s => s.className.split(' ')[0]).join())
  check(order === 'blends,field,cup,ways,people,voices,not,inside,range,shops,ask,write,three', `the parts of the page stand as ${order}`)
  // every way within the page leads somewhere, and every picture of the added parts has come
  const loose = await page.evaluate(async () => {
    const out = [...document.querySelectorAll('a[href^="#"]')].filter(a => a.getAttribute('href').length > 1 && !document.getElementById(a.getAttribute('href').slice(1))).map(a => `nothing at ${a.getAttribute('href')}`)
    for (const im of document.querySelectorAll('.ways img, .inside img, .range img')) { im.loading = 'eager'; await im.decode().catch(() => out.push(`no picture at ${im.getAttribute('src')}`)) }
    return out.join('; ')
  })
  check(!loose, `ways and pictures: ${loose}`)

  // 2. The other ways: four of them, each named and said.
  const ways = await page.evaluate(() => [...document.querySelectorAll('.ways li')].map(li => `${li.querySelector('b')?.textContent}: ${li.querySelector('p')?.textContent.length > 20}`).join('; '))
  check(ways === 'Cold: true; From the spoon: true; In tea: true; In the kitchen: true', `the other ways: ${ways}`)

  // 3. What is in the jar. Each blend names the terpenes the atlas gives it (atlas/data.mjs), each a way to its page, which is there.
  //    The nutrition table holds the shop's figures for a teaspoon of 7 g: 20 Calories; fat 0 g, 0 %; carbohydrate 6 g; sugars 6 g, 6 %;
  //    protein 0 g (highforest.ca, the table on each blend's page, read 2026-12-07).
  const inside = await page.evaluate(async () => {
    const { terpenes } = await import('/atlas/data.mjs'), out = []
    for (const key of ['sun', 'berry', 'rest']) {
      const blend = { sun: 'sunshine', berry: 'berry', rest: 'rest' }[key], links = [...document.querySelectorAll(`.inside .blend.${key} dd a`)], ids = links.map(a => a.getAttribute('href').split('/').at(-2))
      const want = terpenes.filter(t => t.blends.includes(blend)).map(t => t.id)
      if ([...ids].sort().join() !== [...want].sort().join()) out.push(`${key} names ${ids.join()}, the atlas gives it ${want.join()}`)
      for (const a of links) if (!(await fetch(a.href)).ok) out.push(`no page at ${a.getAttribute('href')}`)
    }
    const text = el => el.textContent.replace(/ /g, ' ').trim()
    const table = [...document.querySelectorAll('.nutri tbody tr')].map(tr => [...tr.children].map(text).filter(Boolean).join(' ')).join('; ')
    if (table !== 'Calories 20; Fat 0 g 0 %; Carbohydrate 6 g; Sugars 6 g 6 %; Protein 0 g') out.push(`the nutrition table reads "${table}"`)
    if (!/7 g/.test(text(document.querySelector('.nutri caption')))) out.push(`the table is headed "${text(document.querySelector('.nutri caption'))}"`)
    return out.join('; ')
  })
  check(!inside, `what is in the jar: ${inside}`)

  // 4. The shops: as many as the heading says, each with a name that leads to a page of its own, an address, and a telephone number
  //    that dials what it shows (ten digits after Canada's 1; an extension is said, not dialled).
  const shops = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('.shops li')], out = [], said = +document.querySelector('.shops h2').textContent.match(/\d+/)?.[0]
    if (rows.length !== said) out.push(`the heading says ${said} shops, the list has ${rows.length}`)
    for (const li of rows) {
      const name = li.querySelector('a:not(.tel)'), tel = li.querySelector('a.tel'), where = li.querySelector('address')?.textContent ?? ''
      if (!name || !/^https:\/\//.test(name.href)) out.push(`${name?.textContent ?? 'a shop'} leads to ${name?.getAttribute('href')}`)
      if (!/, QC [A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(where)) out.push(`${name?.textContent}: its address reads "${where}"`)
      if (tel?.getAttribute('href') !== 'tel:+1' + tel?.textContent.replace(/ ext\..*/, '').replace(/\D/g, '')) out.push(`${name?.textContent}: ${tel?.textContent} dials ${tel?.getAttribute('href')}`)
    }
    return out.join('; ')
  })
  check(!shops, `the shops: ${shops}`)

  // 5. The letter. Sent empty it goes nowhere; filled in, it opens the reader's mail program with the message, the name and the address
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

  // 6. The bar leads to the French site, said in French; the cup's warmth is in Fahrenheit too (40 to 50 °C is 104 to 122 °F).
  const small = await page.evaluate(() => { const a = document.querySelector('.mast a.lang'); return `${a?.href} ${a?.lang} ${a?.hreflang}; ${document.querySelector('.cup .sum p')?.textContent.replace(/ /g, ' ')}` })
  check(small === 'https://highforest.ca/fr fr fr; 104–122 °F in the cup: warm, not boiling', `the bar's way to the French site, and the cup's warmth: ${small}`)

  // 7. Nothing of the added parts is wider than the window, a phone's or a desk's, and a finger can take every way in them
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

  page.off('console', heard); page.off('pageerror', thrown)
  check(!said.length, `the page said: ${[...new Set(said)].join(' | ').slice(0, 400)}`)
  return failures
}
