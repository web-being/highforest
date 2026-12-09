#!/usr/bin/env python3
"""What tools/lang.py's count must and must not write.   python3 tools/lang.test.py

The count writes a number the page counts from itself into the elements that name it (:text="shops"). It once took a comment in the
page's own script for such an element, ran on to the next ">" in the code and wrote the number over what stood between: the page that
the workflow then committed had a script that could not be read, and lost its stage. These cases hold it to elements only."""
import importlib.util, pathlib, sys

spec = importlib.util.spec_from_file_location('lang', pathlib.Path(__file__).with_name('lang.py'))
lang = importlib.util.module_from_spec(spec); spec.loader.exec_module(lang)
n, bad = {'shops': 15}, []


def case(name, was, due):
    got = lang.counted(was, n)
    if got != due:
        bad.append(f'{name}:\n  was {was!r}\n  got {got!r}\n  due {due!r}')


case('an element that names the count takes it', '<b :text="shops">14</b> shops', '<b :text="shops">15</b> shops')
case('with other attributes about it', '<b class="n" :text="shops" id="x">14</b>', '<b class="n" :text="shops" id="x">15</b>')
case('in a heading, a slot inside a slot', '<h2>In <span class="w"><span :text="shops">14</span></span> shops</h2>', '<h2>In <span class="w"><span :text="shops">15</span></span> shops</h2>')
case('a name the page counts nothing for is left', '<b :text="reviews">15</b>', '<b :text="reviews">15</b>')
case('a script that names the attribute in a comment is left whole',
     '<script type="module">\n// where the text names the count (:text="shops") the number is written\nconst rows = [...r.querySelectorAll(\'.sizes > div\')]\nfetch(u).then(r => r.json())\n</script><b :text="shops">14</b>',
     '<script type="module">\n// where the text names the count (:text="shops") the number is written\nconst rows = [...r.querySelectorAll(\'.sizes > div\')]\nfetch(u).then(r => r.json())\n</script><b :text="shops">15</b>')
case('a style that names it is left whole', '<style>[\\:text="shops"] > b { color: red }</style>', '<style>[\\:text="shops"] > b { color: red }</style>')
case('text that only quotes the attribute, in no tag, is left', 'write :text="shops" > here', 'write :text="shops" > here')
for name in ('index.html', 'recipes/index.html', 'honey/index.html', 'guide/index.html'):
    src = (lang.ROOT / name).read_text('utf-8')
    same = lang.counted(src, lang.counts(src))
    if same != src:
        bad.append(f'{name}: the count of the page as it stands changes it')

print('\n'.join(bad) or 'lang.py count: 11 cases hold')
sys.exit(1 if bad else 0)
