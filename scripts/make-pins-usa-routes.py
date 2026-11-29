#!/usr/bin/env python3
"""
Un pin de Pinterest (1000x1500) por cada ruta de EE. UU. con página en el sitio, con datos reales:
tren más rápido, trenes directos por día laborable, primer tren y operador (bloque US_DATA de assets/js/usa.js,
GTFS oficial de Amtrak, Brightline y Gold Runner). Sin precios: no hay precios verificados de EE. UU.
Foto: la del destino en assets/img/ciudades (si no hay, la del origen). Estilos que aguantan fotos apaisadas:
C (revista) y D (billete), alternados. Salida: assets/img/pins/usa/<slug>.jpg y se agregan a pins-usa.json
después de los pines destacados. Idempotente (no vuelve a dibujar los que ya existen, salvo --todo).
Uso: python3 scripts/make-pins-usa-routes.py [--solo slug1,slug2] [--todo]
"""
import importlib.util, json, os, subprocess, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
spec = importlib.util.spec_from_file_location('pins', os.path.join(ROOT, 'scripts', 'make-pins-usa.py'))
pins = importlib.util.module_from_spec(spec); sys.argv_ = sys.argv; spec.loader.exec_module(pins)

src = open(os.path.join(ROOT, 'assets/js/usa.js'), encoding='utf8').read()
st = src.index('/*US_DATA*/') + 11; dep = 0; i = st
while True:
    if src[i] == '{': dep += 1
    elif src[i] == '}':
        dep -= 1
        if not dep: break
    i += 1
D = json.loads(src[st:i + 1])
C = {c['s']: c for c in D['cities']}
OUT = os.path.join(ROOT, 'assets/img/pins/usa')
os.makedirs(OUT, exist_ok=True)

def dur(m):
    h, r = divmod(m, 60)
    return f'{m} min' if not h else (f'{h}h{r:02d}' if r else f'{h}h')

def foto(a, b):
    for c in (b, a):
        img = C[c].get('img')
        if img and os.path.exists(os.path.join(ROOT, img.lstrip('/'))):
            return 'file://' + os.path.abspath(os.path.join(ROOT, img.lstrip('/')))
    return ''

solo = None; todo = '--todo' in sys.argv
if '--solo' in sys.argv:
    solo = set(sys.argv[sys.argv.index('--solo') + 1].split(','))
slugs = [k for k in D['routes'] if os.path.exists(os.path.join(ROOT, 'rutas', k, 'index.html'))]
nuevos = []
for idx, slug in enumerate(slugs):
    if solo and slug not in solo:
        continue
    r = D['routes'][slug]; a, b, op = r[0], r[1], r[3]
    n, m, first = r[6][0], (r[6][1] or r[2]), r[6][2]
    A, B = C[a]['en'], C[b]['en']
    trenes = f'{n} direct train a day' if n == 1 else f'{n} direct trains on weekdays'
    p = {'slug': slug, 'photo': foto(a, b), 'kicker': op}
    if idx % 2 == 0:
        p.update(style='C', big=dur(m), title=f'{A} to {B} by train', foot=f'{trenes} · first at {first}')
    else:
        p.update(style='D', a=A, b=B, time=dur(m), n=str(n), sub='direct train a day' if n == 1 else 'direct trains on weekdays',
                 foot=f'{op} · first train at {first}')
    jpg = os.path.join(OUT, f'{slug}.jpg')
    if todo or not os.path.exists(jpg):
        png = pins.render(p, OUT)
        subprocess.run(['magick', png, '-strip', '-quality', '82', jpg], check=True)
        os.remove(png)
    nuevos.append({'id': f'usa-route-{slug}', 'imagen': f'https://glosx.app/assets/img/pins/usa/{slug}.jpg',
                   'titulo': f'{A} to {B} by train in {dur(m)}'[:100],
                   'descripcion': f'{op}: the fastest train takes {dur(m)}, with {trenes} and the first departure at {first}. Times, trains and how to book on glosx.app.',
                   'enlace': f'https://glosx.app/rutas/{slug}/', 'tablero': 'Train travel USA'})
    print(slug, 'ok')

if not solo:
    # lista completa de rutas (también las que tienen pin destacado): la usa fabrica_eeuu.py del bucle
    json.dump({'rutas': nuevos}, open(os.path.join(ROOT, 'assets/img/pins/pins-usa-rutas.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    m_path = os.path.join(ROOT, 'assets/img/pins/pins-usa.json')
    d = json.load(open(m_path, encoding='utf8'))
    ids = {p['id'] for p in d['pines']}
    # sin repetir las rutas que ya tienen pin destacado
    dest = {p['enlace'] for p in d['pines']}
    d['pines'] += [p for p in nuevos if p['id'] not in ids and p['enlace'] not in dest]
    json.dump(d, open(m_path, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(len(d['pines']), 'pines en la lista')
