#!/usr/bin/env python3
"""Completa las etiquetas Open Graph que falten (og:title, og:description, og:url, og:type, og:image) en las páginas del
sitemap, sacándolas de lo que la página ya tiene: <title>, meta description y canonical. No toca las que ya existen.
Correr después de cualquier generador de páginas. Uso: python3 scripts/fix-og-tags.py"""
import re, os, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf8').read()
n = 0
for u in sorted(set(re.findall(r'<loc>https://glosx.app/([^<]*)</loc>', sm))):
    f = os.path.join(ROOT, (u + 'index.html') if (u == '' or u.endswith('/')) else u)
    if not os.path.exists(f): continue
    s = open(f, encoding='utf8').read()
    i = s.find('</head>')
    if i < 0: continue
    head = s[:i]
    title = re.search(r'<title>(.*?)</title>', head, re.S)
    desc = re.search(r'<meta name="description" content="([^"]*)"', head)
    canon = re.search(r'<link rel="canonical" href="([^"]*)"', head)
    vals = {'og:title': html.escape(html.unescape(title.group(1).strip())) if title else None,
            'og:description': desc.group(1) if desc else None,
            'og:url': canon.group(1) if canon else None,
            'og:type': 'website', 'og:image': 'https://glosx.app/og-image.jpg'}
    add = [f'  <meta property="{p}" content="{v}" />' for p, v in vals.items() if v and not re.search(r'property="' + p + '"', head)]
    if not add: continue
    m = list(re.finditer(r'\n[ \t]*<meta property="og:[^"]+"[^>]*>', head))
    pos = m[-1].end() if m else i
    s = s[:pos] + '\n' + '\n'.join(add) + s[pos:]
    open(f, 'w', encoding='utf8').write(s); n += 1
print(n, 'páginas completadas')
