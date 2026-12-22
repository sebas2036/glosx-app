"""Cifras de trenes por día de EE. UU. iguales al GTFS oficial (mismo cálculo que la tabla de salidas:
us-departures.py, semana de referencia 8-13 dic 2026: martes 8, sábado 12, domingo 13; un tren con dos números
—coches directos— cuenta una vez; salidas después de medianoche en su día).
No regenera páginas: arma cada página dos veces con las funciones de generate-us-routes.py (datos viejos y nuevos)
y reemplaza en la página publicada solo los fragmentos de texto que cambian (título, metas, JSON-LD, entrada,
datos clave, FAQ, guía). Lo que no encuentra tal cual lo informa.
Uso: python3 scripts/us-counts-update.py [--dry] [slug ...]"""
import copy, difflib, html, importlib.util, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
sys.path.insert(0, 'scripts')
DRY = '--dry' in sys.argv
ONLY = [a for a in sys.argv[1:] if not a.startswith('--')]
sys.argv = [sys.argv[0], '--force']  # el candado del generador; solo se importan funciones, no se escribe nada con él


def mod(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


gen = mod('gen', 'scripts/generate-us-routes.py')
dep = mod('dep', 'scripts/us-departures.py')
DAYS = {'weekday': '20270112', 'saturday': '20270116', 'sunday': '20270117'}
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']


def segs(h):
    h = re.sub(r'<script type="application/ld\+json">(.*?)</script>', lambda m: '<x>' + '<x>'.join(json.dumps(v, ensure_ascii=False) for v in strings(json.loads(m.group(1)))) + '<x>', h, flags=re.S)
    return [s for s in re.split(r'[<>"]', h) if s.strip()]


def strings(o):
    if isinstance(o, dict):
        for v in o.values(): yield from strings(v)
    elif isinstance(o, list):
        for v in o: yield from strings(v)
    elif isinstance(o, str): yield o


def main():
    rpath = 'scripts/data/us-routes.json'; data = json.load(open(rpath, encoding='utf8'))
    sel = {o['slug']: o for o in json.load(open('scripts/data/us-routes-selection.json', encoding='utf8'))}
    changed = {}; miss = []; pages = 0
    for slug, r in data['routes'].items():
        if ONLY and slug not in ONLY: continue
        o = sel[slug]; nr = copy.deepcopy(r); diff = False
        for dk, (a, b) in {'ab': (o['a'], o['b']), 'ba': (o['b'], o['a'])}.items():
            for k, day in DAYS.items():
                x = dep.departures(a, b, day); cur = nr['dirs'][dk].setdefault(k, {})
                if cur.get('n', 0) != x['n']:
                    diff = True; cur['n'] = x['n']
                    if x['n']:
                        cur['first'] = x['trains'][0]['dep']; cur['last'] = x['trains'][-1]['dep']
        if not diff: continue
        changed[slug] = {f'{dk}.{k}': (r['dirs'][dk][k]['n'], nr['dirs'][dk][k]['n']) for dk in ('ab', 'ba') for k in DAYS if r['dirs'][dk][k]['n'] != nr['dirs'][dk][k]['n']}
        for l in LANGS:
            old = segs(gen.build(slug, r, l)[0]); new = segs(gen.build(slug, nr, l)[0])
            sm = difflib.SequenceMatcher(None, old, new, autojunk=False)
            reps = []
            for op, i1, i2, j1, j2 in sm.get_opcodes():
                if op == 'equal': continue
                if op == 'replace' and i2 - i1 == j2 - j1:
                    reps += list(zip(old[i1:i2], new[j1:j2]))
                else:
                    miss.append((slug, l, 'estructura', old[i1:i2][:2], new[j1:j2][:2]))
            p = f'rutas/{slug}/{"" if l == "en" else l + "/"}index.html'
            h = open(p, encoding='utf8').read(); h0 = h
            for a_, b_ in dict(reps).items():
                forms = [(a_, b_), (html.escape(a_, quote=False), html.escape(b_, quote=False)), (html.escape(a_), html.escape(b_)),
                         (json.dumps(a_, ensure_ascii=False)[1:-1], json.dumps(b_, ensure_ascii=False)[1:-1])]
                hit = False
                for fa, fb in forms:
                    if fa in h: h = h.replace(fa, fb); hit = True
                if not hit and not any(fb in h for _, fb in forms): miss.append((slug, l, 'no está', a_[:120]))
            if h != h0:
                pages += 1
                if not DRY: open(p, 'w', encoding='utf8').write(h)
        data['routes'][slug] = nr
    if not DRY:
        json.dump(data, open(rpath, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        json.dump(changed, open('scripts/data/us-counts-report.json', 'w'), indent=0)
    print('rutas', len(changed), '· páginas', pages, '· sin encontrar', len(miss), '(dry)' if DRY else '')
    for m in miss[:60]: print('  ', m)


if __name__ == '__main__':
    main()
