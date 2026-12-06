#!/usr/bin/env python3
"""Coherencia de idioma en el encabezado: si un enlace del <header>/<nav> lleva a una página en otro idioma y esa página
tiene versión en el idioma de la página actual (según su hreflang), lo cambia por esa versión. No toca el selector de
idioma (enlaces con hreflang/lang/data-lang o clase *lang*). Idempotente.
Uso: python3 scripts/fix-nav-lang.py [--dry]"""
import re, subprocess, os, sys, collections
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
DRY = '--dry' in sys.argv
L7 = 'es|fr|it|de|pt|ja|zh'
def lang(p):
    p = '/' + p.lstrip('/')
    m = re.match(rf'/({L7})/', p) or re.search(rf'/[^/]+/[^/]+/({L7})/(?:index\.html)?$', p)
    return m.group(1) if m else 'en'
def fp(u): return u.lstrip('/') + ('index.html' if u.endswith('/') else '')
cache = {}
def alts(u):
    if u not in cache:
        v = {}
        if os.path.exists(fp(u)):
            s = open(fp(u), encoding='utf8', errors='ignore').read(9000)
            v = {('zh' if h == 'zh-Hans' else h): x.replace('https://glosx.app', '') for h, x in re.findall(r'hreflang="([^"]+)" href="([^"]+)"', s) if h != 'x-default'}
        cache[u] = v
    return cache[u]
files = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard', '*.html'], capture_output=True, text=True).stdout.split()
stats = collections.Counter(); npages = 0
for f in files:
    s = open(f, encoding='utf8', errors='ignore').read()
    hl = re.search(r'<html[^>]*\slang="([a-zA-Z-]+)"', s)
    L = (hl.group(1).split('-')[0].lower() if hl else lang(f))   # el idioma declarado manda (la guía de España en la raíz es es)
    m = re.search(r'<header.*?</header>|<nav.*?</nav>', s, re.S)
    if not m: continue
    def fixa(am):
        a = am.group(0)
        if re.search(r'hreflang=|\slang=|data-lang|lang-opt|class="[^"]*lang', a): return a
        hm = re.search(r'href="(/[^"#?]*)"', a)
        if not hm or lang(hm.group(1)) == L: return a
        t = alts(hm.group(1)).get(L)
        if not t or t == hm.group(1) or not os.path.exists(fp(t)) or lang(t) != L: return a
        stats[(L, hm.group(1), t)] += 1
        return a.replace(f'href="{hm.group(1)}"', f'href="{t}"', 1)
    nh = re.sub(r'<a\s[^>]*>', fixa, m.group(0))
    if nh != m.group(0):
        npages += 1
        if not DRY: open(f, 'w', encoding='utf8').write(s[:m.start()] + nh + s[m.end():])
print(npages, 'páginas', sum(stats.values()), 'enlaces')
for k, v in stats.most_common(25): print(' ', v, k)
