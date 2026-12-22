"""Actualiza en las rutas de China (8 idiomas) la cantidad de trenes directos, la fecha consultada y el primer/último
tren con los datos depurados de Klook (scripts/data/klook-departures-cn.json, martes 12-ene-2027, consultado 22-dic-2026):
un tren por número (no una vez por estación), sin ciudades satélite ni filas sin duración.
Solo toca los fragmentos que hablan de esa cantidad (título, metas, JSON-LD, lista de datos, FAQ, texto) y además
japan.js (modo China de la portada), assets/data/route-cards.json y los posts del blog que citan la ruta.
Uso: python3 scripts/cn-counts-update.py [--dry]"""
import glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DRY = '--dry' in sys.argv
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
NEWDATE = {'en': '12 January 2027', 'es': '12 de enero de 2027', 'de': '12. Januar 2027', 'fr': '12 janvier 2027',
           'it': '12 gennaio 2027', 'pt': '12 de janeiro de 2027', 'ja': '2027年1月12日', 'zh': '2027 年 1 月 12 日'}
DATERX = {'en': r'\d{1,2} (?:October|November|December) 2026|\d{1,2} January 2027', 'es': r'\d{1,2} de (?:octubre|noviembre|diciembre) de 2026|\d{1,2} de enero de 2027',
          'de': r'\d{1,2}\. (?:Oktober|November|Dezember) 2026|\d{1,2}\. Januar 2027', 'fr': r'\d{1,2} (?:octobre|novembre|décembre) 2026|\d{1,2} janvier 2027',
          'it': r'\d{1,2} (?:ottobre|novembre|dicembre) 2026|\d{1,2} gennaio 2027', 'pt': r'\d{1,2} de (?:outubro|novembro|dezembro) de 2026|\d{1,2} de janeiro de 2027',
          'ja': r'2026年1[0-2]月\d{1,2}日|2027年1月\d{1,2}日', 'zh': r'2026 年 1[0-2] 月 \d{1,2} 日|2027 年 1 月 \d{1,2} 日'}
# posición exacta de la cantidad en cada idioma
def count_rx(l, n):
    n = str(n)
    return {'en': rf'(?<![0-9]){n}(?= direct trains)|(?<=\): ){n}(?=\.)',
            'es': rf'(?<![0-9]){n}(?= trenes directos)|(?<=\): ){n}(?=\.)',
            'de': rf'(?<![0-9]){n}(?= Direktzüge)|(?<=\): ){n}(?=\.)',
            'fr': rf'(?<![0-9]){n}(?= trains directs)|(?<=\) : ){n}(?=\.)',
            'it': rf'(?<![0-9]){n}(?= treni diretti)|(?<=\): ){n}(?=\.)',
            'pt': rf'(?<![0-9]){n}(?= comboios diretos)|(?<=\): ){n}(?=\.)',
            'ja': rf'(?<![0-9]){n}(?=本)',
            'zh': rf'(?<![0-9]){n}(?=\s*班)'}[l]
TIME = lambda t: rf'(?<![0-9:]){re.escape(t)}(?![0-9])'


def new_data():
    d = json.load(open(os.path.join(ROOT, 'scripts/data/klook-departures-cn.json'), encoding='utf8'))
    out = {}
    for s, v in d.items():
        if s == 'beijing-chengde': continue  # Klook confunde Chengde con Chengdu South
        rows = sorted([r for r in (v['rows'] or v.get('hold', [])) if r[1] > 0], key=lambda r: r[0])
        if rows: out[s] = (len(rows), rows[0][0], rows[-1][0])
    return out


def fix_page(h, l, old, new):
    n0, f0, l0 = old; n1, f1, l1 = new
    crx = re.compile(count_rx(l, n0)); hit = 0
    def seg(m):
        nonlocal hit
        s = m.group(0)
        if crx.search(s):
            hit += 1
            s = crx.sub('\x00N', s)
            s = re.sub(DATERX[l], '\x00D', s)
            s = re.sub(TIME(f0), '\x00F', s); s = re.sub(TIME(l0), '\x00L', s)
        elif re.search(TIME(f0), s) and re.search(TIME(l0), s) and len(s) < 220:
            s = re.sub(TIME(f0), '\x00F', s); s = re.sub(TIME(l0), '\x00L', s)
        return s.replace('\x00N', str(n1)).replace('\x00D', NEWDATE[l]).replace('\x00F', f1).replace('\x00L', l1)
    h2 = re.sub(r'[^<>"]+', seg, h)
    return h2, hit


def main():
    data = new_data(); pages = routes = 0; report = []
    for s, new in data.items():
        en = open(os.path.join(ROOT, 'rutas', s, 'index.html'), encoding='utf8').read()
        m = re.search(r'Direct trains on the day we checked \([^)]*\): (\d+)\.', en)
        f = re.search(r'First and last departure that day: (\d\d:\d\d) and (\d\d:\d\d)', en)
        if not f:  # un solo tren: «Departure that day: 10:00»
            g = re.search(r'Departure that day: (\d\d:\d\d)', en)
            if (int(m.group(1)), g.group(1), g.group(1)) != new: print('REVISAR A MANO', s, new)
            continue
        old = (int(m.group(1)), f.group(1), f.group(2))
        routes += 1
        if old != new: report.append((s, old, new))
        for l in LANGS:
            p = os.path.join(ROOT, 'rutas', s, '' if l == 'en' else l, 'index.html')
            h = open(p, encoding='utf8').read(); h2, hit = fix_page(h, l, old, new)
            if hit == 0: print('SIN CAMBIO', s, l)
            if h2 != h:
                pages += 1
                if not DRY: open(p, 'w', encoding='utf8').write(h2)
    # portada (modo China): 'slug,min,1,,trenes'
    jp = os.path.join(ROOT, 'assets/js/japan.js'); t = open(jp, encoding='utf8').read(); t0 = t
    for s, o, n in report:
        t = re.sub(rf'(?<=[\';]){re.escape(s)},(\d+),(\d*),([^,;]*),{o[0]}(?=[;\'])', lambda m: f'{s},{m.group(1)},{m.group(2)},{m.group(3)},{n[0]}', t)
    if t != t0 and not DRY: open(jp, 'w', encoding='utf8').write(t)
    # tarjetas
    cp = os.path.join(ROOT, 'assets/data/route-cards.json'); c = json.load(open(cp, encoding='utf8')); cc = 0
    for s, o, n in report:
        if s in c and c[s].get('f'): c[s]['f'] = [n[1], n[0]]; cc += 1
    if not DRY: json.dump(c, open(cp, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    # blog: la cantidad citada junto al enlace de la ruta
    bc = 0
    for b in glob.glob(os.path.join(ROOT, '*blog-china*.html')) + glob.glob(os.path.join(ROOT, '*/blog-china*.html')):
        l = os.path.basename(os.path.dirname(b)) if os.path.dirname(b) != os.path.abspath(ROOT) and os.path.basename(os.path.dirname(b)) in LANGS else 'en'
        h = open(b, encoding='utf8').read(); h0 = h
        for s, o, n in report:
            for m in list(re.finditer(rf'href="[^"]*/rutas/{re.escape(s)}/[^"]*"', h))[::-1]:
                k = m.end(); win = h[k:k + 260]
                w2 = re.sub(rf'(?<![0-9]){o[0]}(?=\s*(?:trains|trenes|Züge|trains|treni|comboios|本|班|direct))', str(n[0]), win, count=1)
                h = h[:k] + w2 + h[k + 260:]
        if h != h0:
            bc += 1
            if not DRY: open(b, 'w', encoding='utf8').write(h)
    print('rutas', routes, 'páginas', pages, '· japan.js', t != t0, '· tarjetas', cc, '· blogs', bc, '(dry)' if DRY else '')
    if not DRY: json.dump(report, open(os.path.join(ROOT, 'scripts/data/cn-counts-report.json'), 'w'), indent=0)


if __name__ == '__main__':
    main()
