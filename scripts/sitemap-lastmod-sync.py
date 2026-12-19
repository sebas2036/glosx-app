"""Sincroniza <lastmod> de los sitemaps con la fecha del último cambio de contenido de cada URL
(auditoría SEO del 19-dic-2026: páginas cambiadas hoy seguían con lastmod del 6-dic).
Fuente: scripts/data/reenviar-indexacion.txt (URL<TAB>fecha), la misma lista con la que el bot decide
reenviar a Google. Solo adelanta fechas, nunca las atrasa. Ajusta también el lastmod de cada sitemap en
sitemap-index.xml. Idempotente. Uso: python3 scripts/sitemap-lastmod-sync.py [--dry]"""
import glob, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DRY = '--dry' in sys.argv
chg = {}
for l in open(os.path.join(ROOT, 'scripts/data/reenviar-indexacion.txt'), encoding='utf8'):
    p = l.rstrip('\n').split('\t')
    if len(p) == 2 and re.fullmatch(r'\d{4}-\d{2}-\d{2}', p[1]):
        chg[p[0]] = max(chg.get(p[0], ''), p[1])
tot = 0; newest = {}
for sm in sorted(glob.glob(os.path.join(ROOT, 'sitemap*.xml'))):
    if sm.endswith('sitemap-index.xml'):
        continue
    x = open(sm, encoding='utf8').read(); n = 0
    def fix(m):
        global n
        loc, lm = m.group(2), m.group(4)
        d = chg.get(loc)
        if d and d > lm:
            n += 1; return m.group(1) + m.group(3) + d + m.group(5)
        return m.group(0)
    y = re.sub(r'(<url>\s*<loc>([^<]+)</loc>)(\s*<lastmod>)(\d{4}-\d{2}-\d{2})(</lastmod>)', fix, x)
    newest[os.path.basename(sm)] = max(re.findall(r'<lastmod>(\d{4}-\d{2}-\d{2})</lastmod>', y) or [''])
    if n:
        tot += n
        if not DRY: open(sm, 'w', encoding='utf8').write(y)
    print(os.path.basename(sm), 'fechas adelantadas:', n)
ix = os.path.join(ROOT, 'sitemap-index.xml'); x = open(ix, encoding='utf8').read()
y = re.sub(r'(<loc>https://glosx\.app/(sitemap[^<]*\.xml)</loc>\s*<lastmod>)([^<]*)(</lastmod>)',
           lambda m: m.group(1) + max(m.group(3), newest.get(m.group(2), '')) + m.group(4), x)
if y != x and not DRY: open(ix, 'w', encoding='utf8').write(y)
print('total:', tot, '(dry)' if DRY else '')
