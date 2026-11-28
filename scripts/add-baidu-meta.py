#!/usr/bin/env python3
"""
Etiquetas para Baidu en las páginas de ruta en chino (rutas/*/zh/index.html). Google las ignora; Baidu sí las lee:
  - <meta name="keywords">: "A到B火车", la variante de cada región (高铁 en China, 新干线 en Japón), 时刻表, 火车票, 攻略
  - <meta name="applicable-device" content="pc,mobile">: la página sirve en computadora y en celular
Idempotente: reemplaza el bloque entre <!-- baidu:start --> y <!-- baidu:end -->.
Correr después de regenerar páginas en chino.  Uso: python3 scripts/add-baidu-meta.py
"""
import glob, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CN = set(json.load(open(os.path.join(ROOT, 'scripts/china-klook.json'), encoding='utf8'))['routes'])
CN |= {'shenzhen-hong-kong', 'guangzhou-hong-kong'}
BLOCK = re.compile(r'\n?[ \t]*<!-- baidu:start -->.*?<!-- baidu:end -->', re.S)
n = skip = 0
for p in sorted(glob.glob(os.path.join(ROOT, 'rutas', '*', 'zh', 'index.html'))):
    slug = p.split(os.sep)[-3]
    s = open(p, encoding='utf8').read()
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    m = t and re.match(r'\s*(.+?)到(.+?)(?:的)?(?:火车|高铁|新干线|列车|铁路|坐火车|乘火车)', t.group(1))
    if not m:
        skip += 1
        continue
    a, b = m.group(1).strip(), m.group(2).strip()
    ab = f'{a}到{b}'
    title = t.group(1)
    if slug in CN:
        kind = ['高铁', '动车']
    elif '新干线' in title or '新幹線' in title:
        kind = ['新干线', 'JR']
    else:
        kind = ['火车', '铁路']
    kw = [f'{ab}火车', f'{ab}{kind[0]}', f'{ab}怎么坐{kind[0] if kind[0] != "JR" else "火车"}',
          f'{ab}{kind[0]}时刻表', f'{ab}火车票', f'{a}{b}{kind[1]}', f'{ab}攻略']
    kw = list(dict.fromkeys(kw))
    tags = (f'\n  <!-- baidu:start --><meta name="keywords" content="{",".join(kw)}" />'
            f'<meta name="applicable-device" content="pc,mobile" /><!-- baidu:end -->')
    s2 = BLOCK.sub('', s)
    d = re.search(r'[ \t]*<meta name="description"[^>]*>', s2)
    anchor = d.end() if d else t.end()
    s2 = s2[:anchor] + tags + s2[anchor:]
    if s2 != s:
        open(p, 'w', encoding='utf8').write(s2)
        n += 1
print(f'{n} páginas actualizadas, {skip} sin patrón "A到B" en el título')
