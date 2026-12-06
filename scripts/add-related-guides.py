#!/usr/bin/env python3
"""Agrega un bloque "Guías relacionadas" (al final de <main>) en páginas fuente, enlazando artículos que casi no reciben
enlaces internos. Todo por idioma: la versión de cada página se resuelve por su hreflang, y el texto del enlace es el <h1>
de la página destino en ese idioma. Idempotente (reemplaza el bloque si ya existe).
Uso: python3 scripts/add-related-guides.py"""
import re, os, html, collections
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'zh']
LABEL = {'en': 'Related guides', 'es': 'Guías relacionadas', 'fr': 'Guides associés', 'de': 'Verwandte Ratgeber',
         'it': 'Guide correlate', 'pt': 'Guias relacionados', 'ja': '関連ガイド', 'zh': '相关指南'}
J = ['/blog-thunderbird-tsuruga-norikae.html', '/blog-tokkyu-azusa-matsumoto.html', '/blog-tokkyu-kuroshio-nanki.html', '/blog-sagano-romantic-train.html']
B = ['/es/blog-blogs-viajar-tren-europa.html', '/es/blog-blogs-viajar-tren-japon.html', '/es/blog-blogs-hoteles-viaje-tren.html']
PLAN = {   # página fuente (cualquier idioma) -> destinos (cualquier idioma)
  '/blog-japan-train-guide.html': J + ['/es/blog-blogs-viajar-tren-japon.html'],
  '/swiss-trains/': ['/last-train-europe/'],
  '/blog-cheap-train-tickets-europe.html': ['/es/blog-ahorrar-tren-varios-paises-europa.html', '/es/blog-descuentos-tren-europa.html', '/es/blog-precio-tren-europa.html'],
  B[0]: [B[1], B[2]], B[1]: [B[0], B[2]], B[2]: [B[0], B[1]],
}
HL = {'zh-Hans': 'zh'}

def fpath(u):
    return os.path.join(ROOT, u.lstrip('/') + ('index.html' if u.endswith('/') else ''))

def versions(u):
    s = open(fpath(u), encoding='utf8').read()
    v = {HL.get(h, h): x.replace('https://glosx.app', '') for h, x in re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', s) if h != 'x-default'}
    return {l: x for l, x in v.items() if os.path.exists(fpath(x))}

def h1(u):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', open(fpath(u), encoding='utf8').read(), re.S)
    t = re.sub(r'<span[^>]*glosx\.app.*?</span>', '', m.group(1), flags=re.S) if m else ''
    return html.escape(html.unescape(re.sub(r'<[^>]+>', '', t)).strip().rstrip('·').strip(), quote=False)

blocks = collections.defaultdict(list)
for src, dests in PLAN.items():
    sv = versions(src)
    dv = [versions(d) for d in dests]
    for l in LANGS:
        if l not in sv: continue
        for d in dv:
            if l in d and d[l] != sv[l] and d[l] not in blocks[sv[l]]: blocks[sv[l]].append(d[l])
n = 0
for src, links in blocks.items():
    l = next((k for k, v in versions(src).items() if v == src), 'en')
    f = fpath(src); s = open(f, encoding='utf8').read()
    s = re.sub(r'\s*<section class="rel-guides">.*?</section>', '', s, flags=re.S)
    li = ''.join(f'<li><a href="{u}">{h1(u)}</a></li>' for u in links)
    blk = f'\n    <section class="rel-guides"><h2>{LABEL[l]}</h2><ul>{li}</ul></section>\n  '
    i = s.rfind('</main>')
    if i < 0: print('sin </main>:', src); continue
    s = s[:i].rstrip() + blk + s[i:]
    open(f, 'w', encoding='utf8').write(s); n += 1
print(n, 'páginas fuente actualizadas,', sum(len(v) for v in blocks.values()), 'enlaces')
