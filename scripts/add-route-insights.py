#!/usr/bin/env python3
"""
Agrega el bloque "Worth knowing" (Dato interesante / Bon à savoir / Da sapere / 知っておくと役立つこと) a las páginas
de ruta ya publicadas, sin regenerar el catálogo (regenerar pisa los ajustes que se hicieron después en las páginas).
Datos: scripts/route-insights-extra.json (en/es/fr/it) y scripts/route-insights-ja.json (ja).
Va justo antes del <h2> del precio "(2026)", el mismo lugar donde lo pone generate-routes.js.
Idempotente: si la página ya tiene el título del bloque, no la toca.  Uso: python3 scripts/add-route-insights.py
"""
import html, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
EXTRA = json.load(open(os.path.join(ROOT, 'scripts/route-insights-extra.json'), encoding='utf8'))
JA = json.load(open(os.path.join(ROOT, 'scripts/route-insights-ja.json'), encoding='utf8'))
HEAD = {'en': 'Worth knowing', 'es': 'Dato interesante', 'fr': 'Bon à savoir', 'it': 'Da sapere', 'ja': '知っておくと役立つこと'}
PRICE = re.compile(r'\n([ \t]*)<h2>[^<]*[（(]2026[)）][^<]*</h2>')

done = skip = 0
errors = []
for slug, txt in EXTRA.items():
    if slug.startswith('_'):
        continue
    for lg, head in HEAD.items():
        p = os.path.join(ROOT, 'rutas', slug, 'index.html' if lg == 'en' else lg + '/index.html')
        text = JA.get(slug) if lg == 'ja' else txt.get(lg)
        if not os.path.exists(p) or not text:
            errors.append(f'{slug}/{lg}: falta página o texto')
            continue
        s = open(p, encoding='utf8').read()
        if f'<h2>{head}</h2>' in s:
            skip += 1
            continue
        m = list(PRICE.finditer(s))
        if len(m) != 1:
            errors.append(f'{slug}/{lg}: {len(m)} títulos de precio (2026)')
            continue
        ind = m[0].group(1)
        block = f'\n{ind}<h2>{head}</h2>\n{ind}<p>{html.escape(text, quote=False)}</p>\n'
        s = s[:m[0].start()] + block + s[m[0].start():]
        open(p, 'w', encoding='utf8').write(s)
        done += 1
print(f'{done} páginas con el bloque nuevo, {skip} ya lo tenían')
if errors:
    print('PROBLEMAS:\n  ' + '\n  '.join(errors))
    sys.exit(1)
