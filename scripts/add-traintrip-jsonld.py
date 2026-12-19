"""JSON-LD TrainTrip en las rutas que no lo tenían (auditoría SEO del 19-dic-2026): China en 8 idiomas, Japón en
de/pt/zh y parte de Europa. Si la página en inglés de la misma ruta ya lo tiene, se copia (misma estación de salida y
llegada) con la URL canónica de esta página. Si no, se arma con las dos ciudades del <h1> cuando viene como "A → B".
Va en su propio <script type="application/ld+json"> antes de </head>. Idempotente. Uso: python3 scripts/add-traintrip-jsonld.py [--dry]"""
import glob, json, os, re, sys, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DRY = '--dry' in sys.argv
def tt(h):
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', h, re.S):
        try: j = json.loads(m.group(1))
        except Exception: continue
        for it in (j.get('@graph', [j]) if isinstance(j, dict) else j):
            if isinstance(it, dict) and it.get('@type') == 'TrainTrip': return it
def st(name): return {'@type': 'TrainStation', 'name': name, 'address': {'@type': 'PostalAddress', 'addressLocality': name}}
n = {'copia': 0, 'h1': 0, 'sin datos': 0}
for f in sorted(glob.glob(os.path.join(ROOT, 'rutas/*/index.html')) + glob.glob(os.path.join(ROOT, 'rutas/*/*/index.html'))):
    h = open(f, encoding='utf8').read()
    if 'http-equiv="refresh"' in h or '"TrainTrip"' in h or '</head>' not in h: continue
    canon = (re.search(r'<link rel="canonical" href="([^"]+)"', h) or [None, None])[1]
    if not canon: continue
    slug = f.split(os.sep)[-3] if f.count(os.sep) and os.path.basename(os.path.dirname(os.path.dirname(f))) != 'rutas' else f.split(os.sep)[-2]
    en = tt(open(os.path.join(ROOT, 'rutas', slug, 'index.html'), encoding='utf8').read())
    h1 = html.unescape((re.search(r'<h1[^>]*>([^<]+)', h) or [None, ''])[1]).strip()
    if en:
        obj = dict(en); obj['url'] = canon; kind = 'copia'
    elif '→' in h1:
        a, b = [x.strip() for x in h1.split('→', 1)]
        obj = {'@type': 'TrainTrip', 'name': h1, 'departureStation': st(a), 'arrivalStation': st(b), 'url': canon}; kind = 'h1'
    else:
        n['sin datos'] += 1; continue
    obj = {'@context': 'https://schema.org', **obj}
    tag = '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '</script>\n'
    h = h.replace('</head>', tag + '</head>', 1); n[kind] += 1
    if not DRY: open(f, 'w', encoding='utf8').write(h)
print(n, '(dry)' if DRY else '')
