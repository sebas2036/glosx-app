#!/usr/bin/env python3
"""Las pastillas de rutas (.related-routes y .rel-guides) de las páginas que no están en inglés usan los nombres de
ciudad de su idioma, tomados del <h1> de la página de la ruta en ese idioma. Si el nombre no se puede leer con
seguridad, deja la pastilla como está. Idempotente. Uso: python3 scripts/fix-route-chips-lang.py [--dry]"""
import re, subprocess, os, html, sys, collections
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
DRY = '--dry' in sys.argv
PATS = {
  'es': [r'^Tren(?:es)? de (.+?) a (.+?)$'], 'fr': [r'^Train de (.+?) à (.+?)$'], 'it': [r'^Treno da (.+?) a (.+?)$'],
  'de': [r'^Mit dem Zug von (.+?) nach (.+?)$', r'^Zug von (.+?) nach (.+?)(?::.*)?$'], 'pt': [r'^Comboio de (.+?) para (.+?)(?::.*)?$'],
  'ja': [r'^(.+?)から(.+?)への列車$'], 'zh': [r'^(.+?)到(.+?)火车$'],
}
GEN = r'^(.+?) → (.+?)$'
cache = {}
def names(slug, l):
    if (slug, l) in cache: return cache[(slug, l)]
    p = f'rutas/{slug}/{l}/index.html'; r = None
    if os.path.exists(p):
        m = re.search(r'<h1[^>]*>(.*?)</h1>', open(p, encoding='utf8').read(), re.S)
        if m:
            t = html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip()
            for pat in [GEN] + PATS[l]:
                mm = re.match(pat, t)
                if mm and 0 < len(mm.group(1)) < 40 and 0 < len(mm.group(2)) < 40 and '→' not in mm.group(2):
                    r = (mm.group(1).strip(), mm.group(2).strip()); break
    cache[(slug, l)] = r; return r
files = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard', '*.html'], capture_output=True, text=True).stdout.split()
stats = collections.Counter(); ex = []
for f in files:
    s = open(f, encoding='utf8', errors='ignore').read()
    if 'class="related-routes"' not in s: continue
    hl = re.search(r'<html[^>]*\slang="([a-zA-Z-]+)"', s); L = hl.group(1).split('-')[0] if hl else 'en'
    if L not in PATS: continue
    def fsec(sm):
        def fa(am):
            href, lab = am.group(1), am.group(2)
            m = re.match(rf'/rutas/([^/]+)/{L}/$', href)
            if not m: return am.group(0)
            n = names(m.group(1), L)
            if not n: stats['sin nombre'] += 1; return am.group(0)
            want = f'{n[0]} → {n[1]}'
            suf = re.search(r'\s*[（(][^）)]*[）)]\s*$', html.unescape(lab))   # conserva notas como (Shinkansen)
            if suf: want += suf.group(0)
            if html.unescape(lab).strip() == want: return am.group(0)
            stats['corregida'] += 1; ex.append((f, lab, want))
            return am.group(0).replace('>' + lab + '</a>', '>' + html.escape(want, quote=False) + '</a>')
        return re.sub(r'<a href="(/rutas/[^"]+)"[^>]*>([^<]*)</a>', fa, sm.group(0))
    s2 = re.sub(r'<section class="related-routes".*?</section>', fsec, s, flags=re.S)
    if s2 != s and not DRY: open(f, 'w', encoding='utf8').write(s2)
print(dict(stats))
for e in (ex if "--all" in sys.argv else ex[:12]): print(' ', e)
