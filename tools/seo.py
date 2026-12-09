#!/usr/bin/env python3
"""seo – what each page hands a search engine, checked, and the sitemap written from it.

A page declares itself by its canonical address. A page with <link rel="canonical"> is a page for search; a page without one (a
working page, a pilot) is not, nor is a page that forwards the reader elsewhere; those are only named. For each page for search these are faults:
  the canonical is not ORIGIN plus the page's own address (a/index.html is /a/, x.html is /x), or two pages share one;
  no <html lang>, no title, no description, a title or description another page has too, not exactly one h1;
  hreflang that is not a full address, does not name the page itself, or names a page that does not name it back
    (Google: "fully-qualified URLs", "each language version must list itself as well as all other language versions",
    developers.google.com/search/docs/specialty/international/localized-versions);
  no og:title, og:description, og:image as a full address, an og:image that is not a file of these pages, or og:url that is not
    the canonical (a shared link's card; not a ranking matter, and read by the sites that show cards whatever robots says);
  a JSON-LD block that does not parse.
Notes, not faults: a title over 60 characters or a description outside 50–160 (a custom of the trade for what a result shows
before it is cut; Google names no limit), hreflang without x-default, and noindex.

  python3 tools/seo.py            the report; exit code 1 if there is a fault
  python3 tools/seo.py --write    the report, then sitemap.xml and robots.txt for the pages a search engine may index:
                                  those with a canonical and no noindex, each with the day git last changed it;
                                  nothing is written while there is a fault
  python3 tools/seo.test.py       the rules themselves, tried on pages made for the purpose

ORIGIN is where the pages stand today, since a card's picture and address must answer now. While that is web-being.org every page
carries noindex, so --write has nothing to list and writes nothing. On the day they move: set ORIGIN here and `home` in
atlas/build.mjs to the new address, take the noindex lines out (the pages' heads, atlas/build.mjs), build the French pages and the
atlas, and run --write.
"""
import json, re, subprocess, sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = 'https://web-being.org/highforest'               # where the pages stand today: atlas/build.mjs says the same
SKIP = {'.git', '.playwright-mcp', '.work', 'node_modules', 'docs', 'tools'}


class Head(HTMLParser):
    """The few things of a page a search engine reads."""
    def __init__(self, src):
        super().__init__()
        self.lang = self.title = self.desc = self.canonical = self.robots = self.refresh = None
        self.alt, self.og, self.ld, self.h1, self._in = {}, {}, [], 0, None
        self.feed(src)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html': self.lang = a.get('lang')
        elif tag == 'h1': self.h1 += 1
        elif tag == 'title' and self.title is None: self._in, self.title = 'title', ''      # the page's own, not a drawing's <title>
        elif tag == 'script' and a.get('type') == 'application/ld+json': self._in = 'ld'; self.ld.append('')
        elif tag == 'link' and a.get('rel') == 'canonical': self.canonical = a.get('href')
        elif tag == 'link' and a.get('rel') == 'alternate' and a.get('hreflang'): self.alt[a['hreflang']] = a.get('href')
        elif tag == 'meta':
            name, prop, content = (a.get('name') or '').lower(), a.get('property') or '', a.get('content')
            if name == 'description': self.desc = content
            elif name == 'robots': self.robots = content
            elif prop.startswith('og:'): self.og[prop[3:]] = content
            elif (a.get('http-equiv') or '').lower() == 'refresh': self.refresh = content

    def handle_data(self, data):
        if self._in == 'title': self.title += data
        elif self._in == 'ld': self.ld[-1] += data

    def handle_endtag(self, tag):
        if tag in ('title', 'script'): self._in = None


def address(path):
    """a/index.html is /a/, x.html is /x: the address a static host answers with the file, without a redirect."""
    p = path.as_posix()
    return ORIGIN + '/' + (p[:-len('index.html')] if path.name == 'index.html' else p[:-len('.html')])


def changed(path):
    day = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', str(path)], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    return day or None


def read():
    pages = {}
    for f in sorted(ROOT.rglob('*.html')):
        rel = f.relative_to(ROOT)
        if not SKIP & set(rel.parts): pages[rel] = Head(f.read_text(encoding='utf-8'))
    return pages


def check(pages, there=lambda rel: (ROOT / rel).is_file()):
    """there: whether a file stands at this path under the pages' root (an og:image must)."""
    faults, notes = [], []
    search = {p: h for p, h in pages.items() if h.canonical and not h.refresh}
    by_canon = {h.canonical: p for p, h in search.items()}
    twice = lambda get: {v for v, n in Counter(get(h) for h in search.values()).items() if v and n > 1}
    same = {'canonical': twice(lambda h: h.canonical), 'title': twice(lambda h: h.title), 'description': twice(lambda h: h.desc)}
    for p, h in search.items():
        bad, note = (lambda what: faults.append(f'{p}: {what}')), (lambda what: notes.append(f'{p}: {what}'))
        if h.canonical != address(p): bad(f'canonical is {h.canonical}, the page stands at {address(p)}')
        if not h.lang: bad('no <html lang>')
        if not (h.title or '').strip(): bad('no title')
        elif len(h.title) > 60: note(f'title of {len(h.title)} characters')
        if not h.desc: bad('no description')
        elif not 50 <= len(h.desc) <= 160: note(f'description of {len(h.desc)} characters')
        for what, value in (('canonical', h.canonical), ('title', h.title), ('description', h.desc)):
            if value in same[what]: bad(f'its {what} is another page\'s too')
        if h.h1 != 1: bad(f'{h.h1} h1')
        if h.alt:
            langs = {k: v for k, v in h.alt.items() if k != 'x-default'}
            if any(not (v or '').startswith('https://') for v in h.alt.values()): bad('hreflang that is not a full address')
            elif h.canonical not in langs.values(): bad('hreflang does not name the page itself')
            else:
                for lang, href in langs.items():
                    other = by_canon.get(href)
                    if not other: bad(f'hreflang {lang} names {href}, which no page here has as its canonical')
                    elif h.canonical not in search[other].alt.values(): bad(f'hreflang {lang}: {other} does not name this page back')
            if 'x-default' not in h.alt: note('hreflang without x-default')
        for k in ('title', 'description'):
            if not h.og.get(k): bad(f'no og:{k}')
        image = h.og.get('image') or ''
        if not image.startswith('https://'): bad('no og:image as a full address')
        elif not (image.startswith(ORIGIN + '/') and there(image[len(ORIGIN) + 1:])): bad(f'og:image {image} is not a file of these pages')
        if h.og.get('url') != h.canonical: bad('og:url is not the canonical')
        for block in h.ld:
            try: json.loads(block)
            except ValueError as e: bad(f'JSON-LD does not parse: {e}')
    return search, faults, notes


def sitemap(search, day=changed):
    """The sitemap of the pages a search engine may index, or None if there is none: a sitemap may not be empty."""
    index = sorted((h.canonical, p) for p, h in search.items() if 'noindex' not in (h.robots or ''))
    urls = ''.join(f'  <url><loc>{escape(loc)}</loc>' + (f'<lastmod>{d}</lastmod>' if (d := day(p)) else '') + '</url>\n' for loc, p in index)
    return index and f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n' or None


def write(search, faults):
    text = sitemap(search)
    if faults: print('\n--write: nothing written while there is a fault')
    elif not text: print('\n--write: every page for search carries noindex; no sitemap.xml and no robots.txt written')
    else:
        (ROOT / 'sitemap.xml').write_text(text, encoding='utf-8')
        (ROOT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n', encoding='utf-8')
        print(f'\n--write: sitemap.xml with {text.count("<loc>")} pages, robots.txt')


def main():
    pages = read()
    search, faults, notes = check(pages)
    aside = [f'{p} (forwards to {h.refresh.split("url=")[-1]})' if h.refresh else str(p) for p, h in pages.items() if p not in search]
    held = sum('noindex' in (h.robots or '') for h in search.values())
    for title, items in ((f'{len(search)} pages for search, {held} of them with noindex', [f'{p}  →  {h.canonical}' for p, h in search.items()]),
                         (f'{len(aside)} pages not for search: forwarders, and pages without a canonical', aside),
                         (f'{len(notes)} notes', notes), (f'{len(faults)} faults', faults)):
        print(f'\n{title}' + ''.join(f'\n  {i}' for i in items))
    if '--write' in sys.argv: write(search, faults)
    sys.exit(1 if faults else 0)


if __name__ == '__main__':
    main()
