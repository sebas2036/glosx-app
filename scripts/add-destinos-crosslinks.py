#!/usr/bin/env python3
"""
Bloque "Más destinos en tren" en cada página de /destinos/<slug>/ (8 idiomas): enlaza los otros destinos
en el mismo idioma, con el título de cada página como texto del enlace. Así ningún destino queda huérfano
(antes Brujas, Salzburgo, Lucerna y Zermatt no tenían ningún enlace de entrada).
Idempotente: reemplaza lo que haya entre <!-- dest-more:start --> y <!-- dest-more:end -->.
Correr después de regenerar destinos.  Uso: python3 scripts/add-destinos-crosslinks.py
"""
import html, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'zh']
TITLE = {'en': 'More destinations by train', 'es': 'Más destinos en tren', 'fr': 'Autres destinations en train',
         'de': 'Weitere Ziele mit dem Zug', 'it': 'Altre destinazioni in treno', 'pt': 'Mais destinos de comboio',
         'ja': '列車で行けるほかの目的地', 'zh': '更多火车目的地'}
D = os.path.join(ROOT, 'destinos')
slugs = sorted(s for s in os.listdir(D) if os.path.isfile(os.path.join(D, s, 'index.html')))

def path(slug, lg):
    return os.path.join(D, slug, 'index.html' if lg == 'en' else f'{lg}/index.html')

def url(slug, lg):
    return f'/destinos/{slug}/' + ('' if lg == 'en' else f'{lg}/')

h1 = {}
for s in slugs:
    for lg in LANGS:
        p = path(s, lg)
        if os.path.exists(p):
            m = re.search(r'<h1[^>]*>(.*?)</h1>', open(p, encoding='utf8').read(), re.S)
            if m:
                h1[(s, lg)] = re.sub(r'<[^>]+>', '', m.group(1)).strip()

n = 0
for s in slugs:
    for lg in LANGS:
        p = path(s, lg)
        if not os.path.exists(p):
            continue
        items = ''.join(f'<li><a href="{url(o, lg)}">{html.escape(h1[(o, lg)], quote=False)}</a></li>'
                        for o in slugs if o != s and (o, lg) in h1)
        block = (f'<!-- dest-more:start -->\n    <h2>{TITLE[lg]}</h2>\n    <ul>{items}</ul>\n    <!-- dest-more:end -->')
        src = open(p, encoding='utf8').read()
        out = re.sub(r'<!-- dest-more:start -->.*?<!-- dest-more:end -->', block, src, flags=re.S)
        if out == src and '<!-- dest-more:start -->' not in src:
            out = re.sub(r'\n([ \t]*)</main>', lambda m: '\n    ' + block + '\n' + m.group(1) + '</main>', src, count=1)
        if out != src:
            open(p, 'w', encoding='utf8').write(out)
            n += 1
print(f'{n} páginas de destino actualizadas ({len(slugs)} destinos)')
