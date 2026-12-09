#!/usr/bin/env python3
"""The pages' words, one file per language, and each French page built from them.

index.html is the English home page and the source of its structure; SITE below names each page so kept, with its French page and
its two files of words. A command works on every page of SITE in turn. Each text a reader sees or hears carries a key on its element,
in an attribute that changes nothing in how the page renders:
  data-t="k"          the element's content is the text, inline markup included (white space at its edges stays in the page)
  data-t-text="k"     the element's own text, beside child elements that are not words (a label before its field, a name after a picture)
  data-t-<attr>="k"   the value of that attribute: alt, aria-label, content, href, style, data-price ...
The words the page's script writes stand in a JSON block in the page, <script type="application/json" id="words">, by the same keys.
A key may stand on several elements whose text is the same: it is translated once.

  python3 tools/lang.py pull            page -> content/en.json: every key with its English as the page has it
  python3 tools/lang.py push            content/en.json -> page: each key whose English differs from the page's is written there
  python3 tools/lang.py push --base D   the same, for only the keys whose text differs between the file of that name in the folder D
                                        (an older en.json) and en.json; a page with no older file there is pushed whole
  python3 tools/lang.py build           page + content/fr.json -> fr.html
  python3 tools/lang.py check           text a reader meets that has no key; keys fr.json lacks, or has and the page has not
  python3 tools/lang.py count           the numbers the page counts from itself, written where its text names them (:text="shops"),
                                        in the page and in fr.json: the list of shops is the one place a shop is added. Run it
                                        before pull; the page's own script counts the same again in the browser (sprae)

A value in the JSON files is written as the page has it: HTML for an element's content (its tags kept), the raw value of an attribute,
&nbsp; for a non-breaking space everywhere (in the words block too), and {name} where the script puts a number or a name.
The page is edited by hand while the tool works: it is written only if it is still, when written, what was read and changed.
"""
import hashlib, json, os, re, shutil, sys, time
from bisect import bisect_right
from collections import Counter
from html import unescape
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = [('index.html', 'fr.html', 'content/en.json', 'content/fr.json'),                                    # page, its French, their words
        ('recipes/index.html', 'recipes/fr.html', 'content/recipes.en.json', 'content/recipes.fr.json'),
        ('honey/index.html', 'honey/fr.html', 'content/honey.en.json', 'content/honey.fr.json'),
        ('guide/index.html', 'guide/fr.html', 'content/guide.en.json', 'content/guide.fr.json'),
        ('pour/index.html', 'pour/fr.html', 'content/pour.en.json', 'content/pour.fr.json')]
PAGE, FRENCH, EN, FR = (ROOT / n for n in SITE[0])                        # the page a command is at work on
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
NBSP = '\u00a0'
MADE = ('<!-- Generated: python3 tools/lang.py build writes this page from {page} and {fr}. '
        'Do not edit it: edit those two and build it again. -->')

# What `check` lets pass without a key, because it reads the same in French: names (the brand, the shops, the people who wrote),
# addresses, text that declares a language of its own (reviews in the words they were written in), words French spells alike
NAMES = ['.word', '.giant', '.shop', 'address', '.voice b']
SAME = {'High Forest', 'Miel Fontaine', 'Montréal', 'Sherbrooke', 'Citronellol', 'citronellol', 'CITRONELLOL',
        'Instagram', 'Facebook', 'TikTok', 'YouTube', 'Pinterest', 'Google Maps'}
SAME_LINKS = {'https://highforest.ca/highforest-product-guide'}          # the shop's pages that have no French one
SAID = {'alt', 'aria-label', 'aria-description', 'title', 'placeholder', 'data-name', 'data-price'}   # data-name is shown by the stylesheet, data-price by the script
LINKS = {'href', 'data-shop'}                                             # data-shop is where a blend's button leads while the 50 g jar stands


# ─── the page as a tree of elements, each with where it stands in the source ───

class Node:
    def __init__(self, tag, attrs, start, inner, parent):
        self.tag, self.attrs, self.start, self.inner, self.parent = tag, attrs, start, inner, parent
        self.close = self.end = inner             # where its content ends, and where it ends: a void element has no content
        self.closed, self.kids = False, []


ATTR = re.compile(r'''\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?''')


def attributes(text, at):
    """name -> (value, start, end, quote) for each attribute of the start tag `text`, which stands at `at` in the page"""
    out = {}
    for m in ATTR.finditer(text, re.match(r'<[^\s/>]+', text).end()):
        g = next((i for i in (2, 3, 4) if m.group(i) is not None), 0)
        a, b = m.span(g) if g else (m.end(), m.end())
        out.setdefault(m.group(1).lower(), (m.group(g) if g else None, at + a, at + b, {2: '"', 3: "'", 4: ''}.get(g)))
    return out


class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src, self.lines = src, [0] + [m.end() for m in re.finditer('\n', src)]
        self.root = Node('#root', {}, 0, 0, None)
        self.root.close = self.root.end = len(src)
        self.stack, self.nodes = [self.root], []
        self.feed(src)
        self.close()

    def at(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def line(self, offset):
        return bisect_right(self.lines, offset)

    def handle_starttag(self, tag, attrs, void=False):
        start, text = self.at(), self.get_starttag_text()
        node = Node(tag, attributes(text, start), start, start + len(text), self.stack[-1])
        self.stack[-1].kids.append(node)
        self.nodes.append(node)
        if void or tag in VOID:
            node.closed = True
        else:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs, void=True)

    def handle_endtag(self, tag):
        at = self.at()
        if not any(n.tag == tag for n in self.stack[1:]):
            return                                # an end tag that closes nothing open
        while True:                               # elements left open inside it end where it does
            node = self.stack.pop()
            node.close = at
            node.end = self.src.index('>', at) + 1 if node.tag == tag else at
            if node.tag == tag:
                node.closed = True
                return

    def other(self, end):                         # a comment or a declaration: in an element's content, and not its text
        start = self.at()
        node = Node('#other', {}, start, self.src.index(end, start) + len(end), self.stack[-1])
        node.close = node.end = node.inner
        self.stack[-1].kids.append(node)

    def handle_comment(self, data):
        self.other('-->')

    def handle_decl(self, decl):
        self.other('>')


def own(n):
    """The spans of an element's content that are its own text, between its children"""
    at, out = n.inner, []
    for k in n.kids:
        out.append((at, k.start))
        at = k.end
    return out + [(at, n.close)]


def trim(src, a, b):
    while a < b and src[a] in ' \t\n\r\f':
        a += 1
    while b > a and src[b - 1] in ' \t\n\r\f':
        b -= 1
    return a, b


# ─── the keyed texts ───

class Unit:
    """A keyed text: the span it fills in the source and how it is written there ('html', 'text', 'attr' or 'words')"""
    def __init__(self, key, kind, start, end, text, line, quote=None):
        self.key, self.kind, self.start, self.end, self.text, self.line, self.quote = key, kind, start, end, text, line, quote


class Page:
    def __init__(self, src):
        self.src, self.tree, self.wrong, self.block = src, Tree(src), [], None
        self.units = [u for n in self.tree.nodes for u in self.keyed(n)]
        self.units += self.words()
        self.units.sort(key=lambda u: u.start)            # stable: the words keep their order in the block
        self.vet()

    def keyed(self, n):
        line = self.tree.line(n.start)
        if n.tag == 'script' and n.attrs.get('id', (None,))[0] == 'words':
            self.block = n
        for name, (key, *_) in n.attrs.items():
            if name != 'data-t' and not name.startswith('data-t-'):
                continue
            if not key:
                self.wrong.append(f'line {line}: {name} has no key')
            elif name == 'data-t':
                if n.closed and n.tag not in VOID:
                    yield Unit(key, 'html', *self.span(*trim(self.src, n.inner, n.close)), line)
                else:
                    self.wrong.append(f'line {line}: {key} is on an element without an end tag')
            elif name == 'data-t-text':
                spans = [s for s in own(n) if self.src[s[0]:s[1]].strip()]
                if len(spans) == 1:
                    yield Unit(key, 'text', *self.span(*trim(self.src, *spans[0])), line)
                else:
                    self.wrong.append(f'line {line}: {key} asks for the own text of an element that has {len(spans)} pieces of it')
            else:
                attr = name[len('data-t-'):]
                value, a, b, quote = n.attrs.get(attr, (None, 0, 0, None))
                if quote in ('"', "'"):
                    yield Unit(key, 'attr', a, b, value, line, quote)
                else:
                    self.wrong.append(f'line {line}: {key} names the attribute {attr}, which the element has not in quotes')

    def span(self, a, b):
        return a, b, self.src[a:b]

    def words(self):
        if not self.block:
            return []
        n, line = self.block, self.tree.line(self.block.start)
        try:
            texts = flat(json.loads(self.src[n.inner:n.close]), self.wrong, 'the words block')
        except json.JSONDecodeError as e:
            self.wrong.append(f'line {line}: the words block is not JSON ({e})')
            return []
        return [Unit(k, 'words', n.inner, n.close, v.replace(NBSP, '&nbsp;'), line) for k, v in texts.items()]

    def vet(self):
        """Keys that cannot be written back: one inside another's text, a key that is also a group, one key for two texts"""
        held = [u for u in self.units if u.kind in ('html', 'text')]
        for u in held:
            for v in self.units:
                if v is not u and v.kind != 'words' and u.start <= v.start and v.end <= u.end and (v.start, v.end) != (u.start, u.end):
                    self.wrong.append(f'line {v.line}: {v.key} lies inside the text of {u.key}')
        keys = {u.key for u in self.units}
        for k in sorted(keys):
            if '' in k.split('.'):
                self.wrong.append(f'{k}: a key has no empty part')
            for i, c in enumerate(k):
                if c == '.' and k[:i] in keys:
                    self.wrong.append(f'{k[:i]} is a key and also a group of keys ({k})')
        first = {}
        for u in self.units:
            was = first.setdefault(u.key, u)
            if was.text != u.text:
                self.wrong.append(f'line {u.line}: {u.key} stands for two texts, «{was.text}» (line {was.line}) and «{u.text}»')

    def english(self):
        out = {}
        for u in self.units:
            out.setdefault(u.key, u.text)
        return out

    def render(self, texts):
        """The page with these texts in place of its own (a key not in `texts` keeps its text)"""
        edits, block = [], False
        for u in self.units:
            new = texts.get(u.key)
            if new is None:
                continue
            if u.kind == 'words':
                block = block or new != u.text
                continue
            if u.kind == 'attr':
                new = new.replace(u.quote, '&quot;' if u.quote == '"' else '&#39;')
            else:
                new = new.strip()
            if new != u.text:
                edits.append((u.start, u.end, new))
        if block:
            n, mine = self.block, {u.key: u.text for u in self.units if u.kind == 'words'}
            edits.append((n.inner, n.close, words_block({k: texts.get(k, v) for k, v in mine.items()})))
        out = self.src
        for a, b, new in sorted(edits, reverse=True):
            out = out[:a] + new + out[b:]
        return out


def words_block(texts):
    """The words block's content: &nbsp; is the character there, written as an escape so that it can be seen"""
    s = json.dumps(nest({k: v.replace('&nbsp;', NBSP) for k, v in texts.items()}), ensure_ascii=False, indent=2)
    return '\n' + s.replace(NBSP, '\\u00a0').replace('</', '<\\/') + '\n'


# ─── the JSON files ───

def nest(texts):
    out = {}
    for k, v in texts.items():
        *path, leaf = k.split('.')
        group = out
        for p in path:
            group = group.setdefault(p, {})
        group[leaf] = v
    return out


def flat(obj, wrong, where, at=''):
    out = {}
    for k, v in obj.items():
        if isinstance(v, dict):
            out.update(flat(v, wrong, where, f'{at}{k}.'))
        elif isinstance(v, str):
            out[at + k] = v
        else:
            wrong.append(f'{where}: {at}{k} is neither a text nor a group of texts')
    return out


def load(path, wrong):
    if not path.exists():
        wrong.append(f'{path.relative_to(ROOT)} is not there')
        return {}
    try:
        return flat(json.loads(path.read_text('utf-8')), wrong, path.name)
    except json.JSONDecodeError as e:
        wrong.append(f'{path.relative_to(ROOT)} is not JSON ({e})')
        return {}


def dump(texts):
    return json.dumps(nest(texts), ensure_ascii=False, indent=2) + '\n'


def write(path, text):
    """Writes a whole file at once: a reader of it never finds half of it"""
    tmp = path.with_name(f'.{path.name}.{os.getpid()}.tmp')
    tmp.write_text(text, 'utf-8')
    if path.exists():
        shutil.copymode(path, tmp)
    os.replace(tmp, path)


def write_page(change):
    """Writes change(page) over the page, only if the page on disk is still what was read when it is written: it is edited by hand
    meanwhile, and a write made from an older reading would undo that edit. If it changed, the change is made again from the new page"""
    for _ in range(50):
        raw = PAGE.read_bytes()
        out = change(raw.decode('utf-8'))
        if out is None or out == raw.decode('utf-8'):
            return False
        tmp = PAGE.with_name(f'.{PAGE.name}.{os.getpid()}.tmp')
        tmp.write_bytes(out.encode('utf-8'))
        shutil.copymode(PAGE, tmp)
        if hashlib.sha256(PAGE.read_bytes()).digest() == hashlib.sha256(raw).digest():
            os.replace(tmp, PAGE)
            return True
        tmp.unlink()
        time.sleep(0.3)
    sys.exit('the page kept changing while the tool worked: nothing was written')


# ─── what a translation must keep ───

TAG = re.compile(r'<(/?)([a-zA-Z][\w:-]*)[^>]*?(/?)>')


def tags(s):
    return [f'{slash}{name.lower()}' for slash, name, selfclosed in TAG.findall(s) if not selfclosed and name.lower() not in VOID]


def closes(s):
    stack = []
    for t in tags(s):
        if not t.startswith('/'):
            stack.append(t)
        elif not stack or stack.pop() != t[1:]:
            return False
    return not stack


def faults(key, en, fr):
    """What would break, or likely be lost, if `fr` stood for `en`: (errors, warnings)"""
    errors, warnings, blanks = [], [], re.compile(r'\{\w+\}')
    if set(blanks.findall(en)) != set(blanks.findall(fr)):
        errors.append(f'{key}: its {{blanks}} are not the English ones ({" ".join(blanks.findall(en)) or "none"})')
    if not closes(fr):
        errors.append(f'{key}: a tag in it is not closed, or closed out of order')
    elif Counter(tags(en)) != Counter(tags(fr)):
        warnings.append(f'{key}: its tags are not the English ones')
    return errors, warnings


def french(page, wrong):
    """fr.json's texts, and what is wrong with them against the page: (texts, missing, unknown, errors, warnings)"""
    fr, en = load(FR, wrong), page.english()
    errors, warnings = [], []
    for k in fr.keys() & en.keys():
        e, w = faults(k, en[k], fr[k])
        errors += e
        warnings += w
    return fr, [k for k in en if k not in fr], [k for k in fr if k not in en], errors, warnings


# ─── what a page counts from itself ───

COUNTED = re.compile(r'(<[a-zA-Z][^<>]*\s:text="(\w+)"[^<>]*>)[^<]*')      # the attribute in an element's own start tag, and the text that follows it
CODE = re.compile(r'(<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>)')      # a page's scripts and styles are not its text: they name the attribute too, and are left as they are


def counts(src):
    """The numbers a page's text asks for by name, counted from the page: the shops are the entries of its list"""
    return {'shops': len(re.findall(r'<li\s[^>]*\bdata-at=', src))}


def counted(text, n):
    """`text` with each number it names (`<b :text="shops">14</b>`) as `n` has it; a name `n` has nothing for is left as it stands"""
    put = lambda part: COUNTED.sub(lambda m: m.group(1) + str(n[m.group(2)]) if n.get(m.group(2)) else m.group(0), part)
    return ''.join(part if i % 2 else put(part) for i, part in enumerate(CODE.split(text)))      # (the count once ran from a comment in the page's script to the next ">" in it and wrote the number over the code between: the page lost its stage)


def count():
    n, wrong = {}, []

    def change(src):
        n.update(counts(src))
        return counted(src, n)

    wrote = write_page(change)
    fr = load(FR, wrong) if FR.exists() else {}
    new = {k: counted(v, n) for k, v in fr.items()}
    if new != fr and not wrong:
        write(FR, dump(new))
    say('Files that cannot be read', wrong)
    print(f'{name(PAGE)}: {", ".join(f"{v} {k}" for k, v in n.items() if v) or "nothing counted"}' + ('' if wrote or new != fr else ', as written'))


# ─── text the page shows without a key ───

def fits(n, simple):
    tag, _, cls = simple.partition('.')
    return (not tag or n.tag == tag) and (not cls or cls in (n.attrs.get('class', ('',))[0] or '').split())


def named(n):
    chain = []
    up = n.parent
    while up:
        chain.append(up)
        up = up.parent
    return any(fits(n, rule.split()[-1]) and all(any(fits(m, r) for m in chain) for r in rule.split()[:-1]) for rule in NAMES)


def wordy(text):
    return (re.search(r'[^\W\d_]{2,}', text) and text not in SAME
            and not re.fullmatch(r'\S+@\S+\.\w+|https?://\S+', text))


def bare(page):
    """Text and attributes a reader meets that have no key"""
    src, out = page.src, []
    held = [(u.start, u.end) for u in page.units if u.kind in ('html', 'text', 'attr')]
    inside = lambda a, b: any(s <= a and b <= e for s, e in held)

    def walk(n):
        if n.tag in ('script', 'style', '#other') or (n.tag not in ('html', '#root') and 'lang' in n.attrs) or named(n):
            return
        line = page.tree.line(n.start)
        for name, (value, a, b, _) in n.attrs.items():
            if value is None or inside(a, b):
                continue
            said = name in SAID or (name == 'content' and n.attrs.get('name', ('',))[0] == 'description')
            if said and wordy(unescape(value)):
                out.append(f'line {line}: {name}="{value}" has no key')
            if name in LINKS and value.startswith('https://highforest.ca') and value not in SAME_LINKS:
                out.append(f'line {line}: {name}="{value}" leads to the shop\'s English page and has no key')
        for a, b in own(n):
            text = unescape(src[a:b]).strip()
            if text and not inside(*trim(src, a, b)) and wordy(text):
                out.append(f'line {page.tree.line(a)}: «{text}» has no key')
        for k in n.kids:
            walk(k)

    walk(page.tree.root)
    return out


# ─── the commands ───

def say(title, items):
    if items:
        print(f'{title} ({len(items)}):')
        for i in items:
            print('  ' + i)
    return len(items)


def name(path):
    return path.relative_to(ROOT).as_posix()


def stop(page):
    if say('The page cannot be read for its words', page.wrong):
        sys.exit(1)


def pull():
    page = Page(PAGE.read_text('utf-8'))
    stop(page)
    texts, was = page.english(), EN.read_text('utf-8') if EN.exists() else ''
    EN.parent.mkdir(exist_ok=True)
    if dump(texts) != was:
        write(EN, dump(texts))
    print(f'{name(EN)}: {len(texts)} keys{"" if dump(texts) != was else ", as it was"}')


def push(base):
    wrong = []
    en = load(EN, wrong)
    old = load(Path(base) / EN.name, wrong) if base and (Path(base) / EN.name).exists() else None
    if say('Nothing was written', wrong):
        sys.exit(1)
    asked = {k: v for k, v in en.items() if old is None or old.get(k) != v}       # with a base: what the edit changed
    report = {}

    def change(src):
        page = Page(src)
        stop(page)
        have = page.english()
        report['unknown'] = [k for k in asked if k not in have]
        report['changed'] = [k for k in asked if k in have and have[k] != asked[k]]
        return page.render(asked)

    wrote = write_page(change)
    say('Keys in en.json the page does not have (not written)', report.get('unknown', []))
    print(f'{name(PAGE)}: {len(report.get("changed", []))} keys written' if wrote else f'{name(PAGE)}: as it was')
    sys.exit(1 if report.get('unknown') else 0)


def build():
    page = Page(PAGE.read_text('utf-8'))
    stop(page)
    wrong = []
    fr, missing, unknown, errors, warnings = french(page, wrong)
    if say('Nothing was built', wrong + errors):
        sys.exit(1)
    out = page.render(fr)
    made = MADE.format(page=name(PAGE), fr=name(FR))
    out = out.replace('<!doctype html>\n', f'<!doctype html>\n{made}\n', 1) if out.startswith('<!doctype html>\n') else f'{made}\n{out}'
    write(FRENCH, out)
    say('Keys fr.json lacks (the French page has the English there)', missing)
    say('Keys in fr.json the page does not have', unknown)
    say('To look at', warnings)
    print(f'{name(FRENCH)}: {len(page.english()) - len(missing)} keys in French, {len(missing)} in English')
    sys.exit(1 if missing or unknown else 0)


def check():
    page = Page(PAGE.read_text('utf-8'))
    wrong = []
    bad = say('The page cannot be read for its words', page.wrong)
    bad += say('Text a reader meets that has no key', bare(page))
    en, have = load(EN, wrong), page.english()
    bad += say('Keys whose English in en.json is not the page\'s (run pull, or push)', [k for k in have if k in en and en[k] != have[k]])
    bad += say('Keys en.json lacks (run pull)', [k for k in have if k not in en])
    bad += say('Keys in en.json the page does not have', [k for k in en if k not in have])
    fr, missing, unknown, errors, warnings = french(page, wrong)
    bad += say('Keys fr.json lacks', missing)
    bad += say('Keys in fr.json the page does not have', unknown)
    bad += say('French that would break the page', errors)
    n = counts(PAGE.read_text('utf-8'))
    bad += say('Numbers that are not what the page counts (run count)', [k for k, v in list(have.items()) + [(f'{k} in {FR.name}', v) for k, v in fr.items()] if counted(v, n) != v])
    bad += say('Files that cannot be read', wrong)
    say('To look at', warnings)
    print(f'{name(PAGE)}: {len(have)} keys' + ('' if bad else ': nothing to report'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    args = sys.argv[1:]
    base = args[args.index('--base') + 1] if '--base' in args else None
    run = {'pull': pull, 'push': lambda: push(base), 'build': build, 'check': check, 'count': count}.get(args[0] if args else '') or sys.exit(__doc__)
    bad = 0
    for names in SITE:
        PAGE, FRENCH, EN, FR = (ROOT / n for n in names)
        if not PAGE.exists():
            continue
        try:
            run()
        except SystemExit as e:                                             # a command ends by its exit code: the last page's is not the run's
            bad = bad or e.code or 0
    sys.exit(bad)
