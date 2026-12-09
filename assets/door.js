// The door a visitor came in by, told to the shop.
//
// A card, a message or an advertisement leads here with its own mark: …/?from=cafe (letters, digits and hyphens). Each way from these
// pages to the shop (highforest.ca) then says where it came from, in the words the shop's own counter reads:
//   utm_source=highforest-landing   utm_medium=referral   utm_campaign=<the door, or "none">   utm_content=<page>-<the part the link stands in>
// and each way from one of these pages to another carries the mark on (?from=cafe), so it is still known at the page that sells.
// Nothing is kept on the visitor's machine: no cookie, no storage; the mark lives in the address alone. A link is written as it is about
// to be used (a press, a key, a click), since the home page changes some of its shop links as a jar's size is chosen. Without this
// script every link works as it stands, unmarked.
const door = (new URLSearchParams(location.search).get('from') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32)
const lang = document.documentElement.lang === 'fr' ? 'fr' : 'en'
const page = (location.pathname.replace(/[^/]*$/, '').split('/').filter(Boolean).pop() || 'home').replace(/[^a-z0-9-]/gi, '')
const here = `${new Set(['recipes', 'honey', 'guide', 'pour', 'botanical-terpenes']).has(page) ? page : document.querySelector('.blends') ? 'home' : page}-${lang}`
const part = a => a.closest('.mast') ? 'bar' : a.closest('footer, .end, .colophon') ? 'foot' : a.closest('section[id], article[id], [id]')?.id || 'page'

const mark = a => {
  let u
  try { u = new URL(a.href) } catch { return }
  if (/^(www\.)?highforest\.ca$/.test(u.hostname) && u.hostname !== location.hostname) {      // the shop itself, not a page of ours beside it
    if (u.searchParams.get('utm_source')) return
    for (const [k, v] of [['utm_source', 'highforest-landing'], ['utm_medium', 'referral'], ['utm_campaign', door || 'none'], ['utm_content', `${here}-${part(a)}`]]) u.searchParams.set(k, v)
    a.href = u
  } else if (door && u.origin === location.origin && /^https?:$/.test(u.protocol) && !u.searchParams.has('from') && u.pathname !== location.pathname) {
    u.searchParams.set('from', door)
    a.href = u
  }
}
for (const type of ['pointerdown', 'keydown', 'click', 'auxclick', 'contextmenu']) addEventListener(type, e => { const a = e.target.closest?.('a[href]'); a && mark(a) }, true)
