#!/usr/bin/env python3
"""The rules of tools/seo.py, each tried on pages made for the purpose: a page that keeps them all, then one fault at a time.
  python3 tools/seo.test.py      silent and 0 when every rule holds; an AssertionError names the one that does not"""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location('seo', Path(__file__).with_name('seo.py'))
seo = importlib.util.module_from_spec(spec); spec.loader.exec_module(seo)
O = seo.ORIGIN


def html(canonical, title='A page of its own', desc='What this page is, in a sentence long enough to be a description.', lang='en', h1=1,
         alt=None, og=True, og_url=None, og_image=f'{O}/assets/og.jpg', robots=None, refresh=None, ld=None, extra=''):
    alts = ''.join(f'<link rel="alternate" hreflang="{k}" href="{v}">' for k, v in (alt or {}).items())
    card = og and f'<meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:image" content="{og_image}"><meta property="og:url" content="{og_url or canonical}">' or ''
    return (f'<!doctype html><html{f" lang={lang}" if lang else ""}><head><title>{title}</title>'
            + (f'<meta name="description" content="{desc}">' if desc else '') + (f'<link rel="canonical" href="{canonical}">' if canonical else '')
            + alts + card + (f'<meta name="robots" content="{robots}">' if robots else '') + (f'<meta http-equiv="refresh" content="{refresh}">' if refresh else '')
            + (f'<script type="application/ld+json">{ld}</script>' if ld else '') + f'</head><body>{extra}' + '<h1>One</h1>' * h1 + '</body></html>')


def run(**pages):
    """pages: path -> html. Returns (pages for search, faults, notes)."""
    return seo.check({Path(p.replace('__', '/').replace('_', '.')): seo.Head(src) for p, src in pages.items()}, there=lambda rel: rel == 'assets/og.jpg')


def faults(**pages): return run(**pages)[1]
def only(found, *words): assert len(found) == 1 and all(w in found[0] for w in words), found


# the address a file stands at
assert seo.address(Path('index.html')) == O + '/'
assert seo.address(Path('fr.html')) == O + '/fr'
assert seo.address(Path('a/index.html')) == O + '/a/'
assert seo.address(Path('a/b/index.html')) == O + '/a/b/'
assert seo.address(Path('recipes/fr.html')) == O + '/recipes/fr'

# a page that keeps every rule; nothing at all; a page without a canonical and a forwarder are not for search, whatever else they lack
good = run(index_html=html(O + '/'))
assert list(good[0]) == [Path('index.html')] and good[1:] == ([], []), good
assert run() == ({}, [], [])
assert run(logo_html=html(None, desc=None, h1=0, og=False)) == ({}, [], [])
assert run(old_html=html('../', desc=None, h1=0, og=False, refresh='0; url=../')) == ({}, [], [])

# the canonical is the page's own address: the folder without its slash is what the atlas had
only(faults(a__index_html=html(O + '/a')), 'canonical is', O + '/a/')
only(faults(a__index_html=html('/a/', og_url='/a/')), 'canonical is')
assert len(faults(index_html=html(O + '/'), fr_html=html(O + '/', title='Une page', desc='Ce que cette page est, en une phrase assez longue pour décrire.'))) == 3   # fr: wrong address; both: shared

# what a page must say of itself
only(faults(index_html=html(O + '/', lang=None)), 'no <html lang>')
only(faults(index_html=html(O + '/', title=' ')), 'no title')
only(faults(index_html=html(O + '/', desc=None)), 'no description')
only(faults(index_html=html(O + '/', h1=0)), '0 h1')
only(faults(index_html=html(O + '/', h1=2)), '2 h1')
two = faults(index_html=html(O + '/'), a__index_html=html(O + '/a/'))
assert len(two) == 4 and all('another page' in f for f in two), two                    # title and description, on each
assert seo.Head(html(O + '/', extra='<svg><title>A drawing</title></svg>')).title == 'A page of its own'

# hreflang
pair = lambda en, fr: dict(index_html=html(O + '/', alt=en), fr_html=html(O + '/fr', title='Une page', desc='Ce que cette page est, en une phrase assez longue pour décrire.', lang='fr', alt=fr))
both = {'en': O + '/', 'fr': O + '/fr'}
assert run(**pair({**both, 'x-default': O + '/'}, both))[1:] == ([], ['fr.html: hreflang without x-default'])
assert all('not a full address' in f for f in faults(**pair({'en': './', 'fr': 'fr.html'}, {'en': './', 'fr': 'fr.html'})))
only(faults(**pair({'fr': O + '/fr'}, both)), 'index.html', 'does not name the page itself')
only(faults(**pair(both, {'fr': O + '/fr'})), 'index.html', 'does not name this page back')
only(faults(index_html=html(O + '/', alt={'en': O + '/', 'fr': O + '/fr'})), 'no page here has as its canonical')

# the card of a shared link
assert [f.split(': ')[1] for f in faults(index_html=html(O + '/', og=False))] == ['no og:title', 'no og:description', 'no og:image as a full address', 'og:url is not the canonical']
only(faults(index_html=html(O + '/', og_image='assets/og.jpg')), 'no og:image as a full address')
only(faults(index_html=html(O + '/', og_image='https://highforest.ca/assets/og.jpg')), 'is not a file of these pages')   # another site's address: the atlas once named the shop's, which answered 404
only(faults(index_html=html(O + '/', og_image=O + '/assets/gone.jpg')), 'is not a file of these pages')
only(faults(index_html=html(O + '/', og_image=O + 'x/assets/og.jpg')), 'is not a file of these pages')                  # an address that only begins like ours
only(faults(index_html=html(O + '/', og_url=O)), 'og:url is not the canonical')

# JSON-LD
assert faults(index_html=html(O + '/', ld='{"@type": "Organization"}')) == []
only(faults(index_html=html(O + '/', ld='{"@type": "Organization",}')), 'JSON-LD does not parse')

# notes are not faults
assert run(index_html=html(O + '/', title='t' * 61, desc='d' * 161))[1:] == ([], ['index.html: title of 61 characters', 'index.html: description of 161 characters'])
assert run(index_html=html(O + '/', title='t' * 60, desc='d' * 160))[1:] == ([], [])
assert run(index_html=html(O + '/', desc='d' * 49))[2] == ['index.html: description of 49 characters']

# the sitemap: pages that may be indexed, in the order of their addresses; none while every page carries noindex
none = lambda p: None
assert seo.sitemap({}, none) is None
assert seo.sitemap(run(index_html=html(O + '/', robots='noindex'))[0], none) is None
some = run(index_html=html(O + '/'), b__index_html=html(O + '/b/', title='B', desc='d' * 60, robots='noindex, follow'), a__index_html=html(O + '/a/', title='A', desc='e' * 60))[0]
assert seo.sitemap(some, none).count('<url>') == 2 and '/b/' not in seo.sitemap(some, none)
assert seo.sitemap(some, lambda p: '2026-12-09').index(f'<loc>{O}/</loc><lastmod>2026-12-09</lastmod>') < seo.sitemap(some, none).index(f'<loc>{O}/a/</loc>')
amp = {Path('q.html'): seo.Head(html(O + '/q?a=1&b=2'))}
assert '<loc>' + O + '/q?a=1&amp;b=2</loc>' in seo.sitemap(amp, none)
