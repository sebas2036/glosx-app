#!/usr/bin/env python3
"""Enlaza /que-hacer/<ciudad>/ desde el resto del sitio (idempotente, marcador <!-- qh-bridge -->):
 - rutas /rutas/<a>-<ciudad>/ (destino = ciudad) en los idiomas que tiene la página de qué hacer
 - itinerario /itinerarios/3-days-in-<ciudad>/ en esos idiomas (correrlo también después de generate-itineraries.js)
Lee scripts/data/que-hacer.json (lo escribe generate-que-hacer.js). Uso: python3 scripts/add-que-hacer-links.py"""
import json, os, glob, re
ROOT = os.path.join(os.path.dirname(__file__), '..')
os.chdir(ROOT)
DATA = json.load(open('scripts/data/que-hacer.json', encoding='utf8'))
TXT = {'en': 'Things to do in {c}: tickets, tours and day trips →', 'ja': '{c}の観光・アクティビティ：チケットとツアー →',
       'es': 'Qué hacer en {c}: entradas, tours y excursiones →', 'fr': 'Que faire à {c} : billets, visites et excursions →',
       'it': 'Cosa fare a {c}: biglietti, tour ed escursioni →', 'de': 'Was man in {c} unternehmen kann: Tickets, Touren, Ausflüge →',
       'pt': 'O que fazer em {c}: ingressos, passeios e bate-voltas →', 'zh': '{c}玩什么：门票、旅游团和一日游 →'}
n = 0
def bridge(lg, c):
    href = f"/que-hacer/{c['slug']}/{'' if lg == 'en' else lg + '/'}"
    return (f'<!-- qh-bridge --><p class="qh-bridge" style="text-align:center;margin:22px auto 8px;max-width:760px;font-size:16px;font-weight:700">'
            f'<a href="{href}" style="color:#C10016;text-decoration:none" onclick="try{{gtag(\'event\',\'ui_click\',{{source:\'qh_bridge_{c["slug"]}\'}})}}catch(e){{}}">'
            f'{TXT[lg].format(c=c["name"].get(lg, c["name"]["en"]))}</a></p>\n')
for c in DATA:
    s = c['slug']
    files = []
    for lg in c['langs']:
        sub = '' if lg == 'en' else lg + '/'
        for k in [s] + c.get('alias', []):
            files += [(lg, f) for f in glob.glob(f'rutas/*-{k}/{sub}index.html') if f.split('/')[1] not in c.get('exclude', []) and not (c.get('excludeRe') and re.search(c['excludeRe'], f.split('/')[1]))]
        # todos los itinerarios de la ciudad (3-days-in, 2-days-in, weekend-in…); xi-an == xian
        keys = {k.replace('-', '') for k in [s] + c.get('alias', [])}
        for d in glob.glob('itinerarios/*-in-*/'):
            if d.rstrip('/').split('-in-')[-1].replace('-', '') in keys:
                f = f'{d}{sub}index.html'
                if os.path.exists(f): files.append((lg, f))
    for lg, f in files:
        h = open(f, encoding='utf8').read()
        if '<!-- qh-bridge -->' in h: continue
        i = h.find('<footer')
        if i < 0: continue
        open(f, 'w', encoding='utf8').write(h[:i] + bridge(lg, c) + h[i:]); n += 1
print('puentes qué hacer agregados:', n)
