#!/usr/bin/env python3
"""Mete en sitemap.xml los hubs de país (Alemania, Italia, Francia, Benelux, China) y las páginas legales en los 8 idiomas,
cada una con su hreflang completo (sacado del propio HTML). Reemplaza los bloques viejos de esas URLs.
Después correr: python3 scripts/split-sitemaps.py
Uso: python3 scripts/sitemap-add-i18n-hubs.py"""
import re, os, datetime
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
EN = ['germany-trains/index.html', 'italy-trains/index.html', 'france-trains/index.html', 'benelux-trains/index.html',
      'china-trains/index.html', 'privacy.html', 'cookies.html', 'terms.html', 'imprint.html']
TODAY = datetime.date.today().isoformat()

def file_of(url):
    p = url.replace('https://glosx.app/', '')
    return os.path.join(ROOT, p + 'index.html' if (p == '' or p.endswith('/')) else p)

def alts(path):
    s = open(path, encoding='utf8').read()
    return re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" />', s)

blocks = {}
for f in EN:
    a = alts(os.path.join(ROOT, f))
    assert len([h for h, _ in a if h != 'x-default']) == 8, (f, a)
    links = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{h}" href="{u}" />' for h, u in a)
    pri = '0.7' if f.endswith('index.html') else '0.3'
    for h, u in a:
        if h == 'x-default': continue
        assert os.path.exists(file_of(u)), u
        blocks[u] = f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{pri}</priority>{links}\n  </url>'

sp = os.path.join(ROOT, 'sitemap.xml')
x = open(sp, encoding='utf8').read()
x = re.sub(r'[ \t]*<url>\s*<loc>([^<]+)</loc>[\s\S]*?</url>\n?', lambda m: '' if m.group(1) in blocks else m.group(0), x)
x = x.replace('</urlset>', '\n'.join(blocks.values()) + '\n</urlset>')
open(sp, 'w', encoding='utf8').write(x)
print(len(blocks), 'URLs en el sitemap')
open(os.path.join(ROOT, 'scripts/data/prioridad-indexacion.txt'), 'w').write('\n'.join(blocks) + '\n')
