"""Actualiza el tren más rápido de las rutas de China al mínimo real de Klook (martes 12-ene-2027, consultado 22-dic-2026):
título, metas, JSON-LD, texto y FAQ de las 8 versiones de cada ruta; en índices, blogs y «qué hacer» solo el tiempo
que sigue al enlace de la ruta; japan.js (modo China) y route-data.json. Uso: python3 scripts/cn-fastest-update.py [--dry]"""
import glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
DRY = '--dry' in sys.argv
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']


def variants(l, m):
    """[(estilo, texto)] para m minutos; los estilos sirven para escribir el nuevo con la misma forma."""
    h, mi = divmod(m, 60); v = []
    if h and mi:
        v += {'en': [('c', f'{h}h{mi:02d}'), ('s', f'{h} h {mi:02d}')], 'es': [('s', f'{h} h {mi:02d}'), ('c', f'{h}h{mi:02d}')],
              'de': [('d', f'{h} Std. {mi} Min.')], 'fr': [('s', f'{h} h {mi:02d}'), ('c', f'{h}h{mi:02d}')],
              'it': [('c', f'{h}h{mi:02d}'), ('s', f'{h} h {mi:02d}')], 'pt': [('c', f'{h}h{mi:02d}'), ('s', f'{h} h {mi:02d}')],
              'ja': [('j', f'{h}時間{mi}分'), ('j0', f'{h}時間{mi:02d}分')], 'zh': [('z', f'{h}小时{mi}分钟'), ('z1', f'{h}小时{mi}分'), ('z0', f'{h}小时{mi:02d}分')]}[l]
    elif h:
        v += {'en': [('c', f'{h}h'), ('w', f'{h} hours')], 'es': [('s', f'{h} h'), ('w', f'{h} horas')], 'de': [('d', f'{h} Std.'), ('w', f'{h} Stunden')],
              'fr': [('s', f'{h} h'), ('w', f'{h} heures')], 'it': [('c', f'{h}h'), ('w', f'{h} ore')], 'pt': [('c', f'{h}h'), ('w', f'{h} horas')],
              'ja': [('j', f'{h}時間')], 'zh': [('z', f'{h}小时')]}[l]
    else:
        v += {'en': [('m', f'{mi} min')], 'es': [('m', f'{mi} min')], 'de': [('m', f'{mi} Min.')], 'fr': [('m', f'{mi} min')], 'it': [('m', f'{mi} min')],
              'pt': [('m', f'{mi} min')], 'ja': [('m', f'{mi}分')], 'zh': [('m', f'{mi}分钟')]}[l]
    return v


def fmt(l, m, style):
    h, mi = divmod(m, 60)
    if not h:
        return {'de': f'{mi} Min.', 'ja': f'{mi}分', 'zh': f'{mi}分钟'}.get(l, f'{mi} min')
    if l == 'ja': return f'{h}時間{mi:02d}分' if style == 'j0' else (f'{h}時間{mi}分' if mi else f'{h}時間')
    if l == 'zh': return (f'{h}小时{mi:02d}分' if style == 'z0' else f'{h}小时{mi}分' if style == 'z1' else f'{h}小时{mi}分钟') if mi else f'{h}小时'
    if l == 'de': return f'{h} Std. {mi} Min.' if mi else f'{h} Std.'
    if style == 's' or (style == 'w' and l in ('es', 'fr')): return f'{h} h {mi:02d}' if mi else f'{h} h'
    return f'{h}h{mi:02d}' if mi else f'{h}h'


def rx(txt):
    return re.compile(r'(?<![0-9])' + re.escape(txt) + r'(?![0-9]|\s?\d)')


def sub_all(t, l, o, n):
    # forma más larga primero, para que «3 h 01» no se tome como «3 h»
    for style, old in sorted(variants(l, o), key=lambda x: -len(x[1])):
        t = rx(old).sub(fmt(l, n, style), t)
    return t


def lang_of(path):
    p = path.split('/')
    for x in p[:-1]:
        if x in LANGS: return x
    return 'en'


def main():
    d = json.load(open('scripts/data/klook-departures-cn.json', encoding='utf8'))
    hold = [s for s in d if s != 'beijing-chengde']
    plan = {}
    for s in hold:
        rows = [r for r in (d[s]['rows'] or d[s].get('hold', [])) if r[1] > 0]
        en = open(f'rutas/{s}/index.html', encoding='utf8').read()
        m0 = re.search(r'Fastest journey: about ([^.<(]+)', en)
        if not m0: print('SIN DATO', s); continue
        old = m0.group(1).strip()
        mm = re.fullmatch(r'(?:(\d+)h)?(\d+)?(?: min)?', old.replace(' ', ''))
        o = (int(mm.group(1) or 0) * 60 + int(mm.group(2) or 0)) if 'h' in old else int(re.match(r'\d+', old).group(0))
        if o != min(r[1] for r in rows): plan[s] = (o, min(r[1] for r in rows))
    pages = 0; left = []
    for s, (o, n) in plan.items():
        for l in LANGS:
            p = f'rutas/{s}/{"" if l == "en" else l + "/"}index.html'
            h = open(p, encoding='utf8').read()
            parts = re.split(r'(<section class="dep".*?</section>)', h, flags=re.S)
            h2 = ''.join(x if x.startswith('<section class="dep"') else sub_all(x, l, o, n) for x in parts)
            body = re.sub(r'<section class="dep".*?</section>', '', h2, flags=re.S)
            for _, v in variants(l, o):
                if rx(v).search(body): left.append((p, v))
            if h2 != h:
                pages += 1
                if not DRY: open(p, 'w', encoding='utf8').write(h2)
    # índices, blogs, «qué hacer», guías: solo el tramo tras el enlace a la ruta
    other = 0
    for f in [x for x in glob.glob('**/*.html', recursive=True) if not re.match(r'rutas/[^/]+/(?:\w\w/)?index\.html$', x)]:
        h = open(f, encoding='utf8').read(); h0 = h; l = lang_of(f)
        for s, (o, n) in plan.items():
            for m in list(re.finditer(rf'/rutas/{re.escape(s)}/[^"]*"', h))[::-1]:
                k = m.end(); w = h[k:k + 300]; h = h[:k] + sub_all(w, l, o, n) + h[k + 300:]
        if h != h0:
            other += 1
            if not DRY: open(f, 'w', encoding='utf8').write(h)
    js = open('assets/js/japan.js', encoding='utf8').read(); js0 = js
    for s, (o, n) in plan.items():
        js = re.sub(rf"(?<=[';]){re.escape(s)},{o},", f'{s},{n},', js)
    rd = json.load(open('assets/data/route-data.json', encoding='utf8')); rc = 0
    for s, (o, n) in plan.items():
        if s in rd and rd[s].get('m', {}).get('train') == o: rd[s]['m']['train'] = n; rc += 1
    if not DRY:
        if js != js0: open('assets/js/japan.js', 'w', encoding='utf8').write(js)
        json.dump(rd, open('assets/data/route-data.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
        json.dump(plan, open('scripts/data/cn-fastest-report.json', 'w'), indent=0)
    print('rutas', len(plan), '· páginas de ruta', pages, '· otras páginas', other, '· japan.js', js != js0, '· route-data', rc, '(dry)' if DRY else '')
    print('quedan formas viejas:', len(left)); [print('  ', x) for x in left[:20]]
    for s, v in plan.items(): print('  ', s, v)


if __name__ == '__main__':
    main()
