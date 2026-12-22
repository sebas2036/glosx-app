#!/usr/bin/env python3
# Copia sobre la página PUBLICADA (git HEAD) solo los datos de la página recién regenerada: filas de la tabla,
# description/og/twitter, intro, Dataset JSON-LD y bloque de fuente. Los generadores de país están desactualizados
# respecto de lo publicado (borran showcase SBB, rutas internacionales, guías, GA4). Uso: regenerar y después
# python3 scripts/patch-country-data.py <páginas...>  (21-dic-2026)
import subprocess, sys, re
# Parte de la versión publicada (HEAD) y copia de la regenerada solo las partes que dependen de los datos.
PAGES = sys.argv[1:]
def is_row(x): return x.lstrip().startswith('<tr>')
for f in PAGES:
    old = subprocess.run(['git', 'show', 'HEAD:' + f], capture_output=True, text=True).stdout.split('\n')
    new = open(f, encoding='utf8').read().split('\n')
    # 1) filas de la tabla: bloque contiguo de <tr> (la tabla de conexiones; el thead va en otra línea)
    def rows_block(L):
        idx = [i for i, x in enumerate(L) if is_row(x)]
        return (idx[0], idx[-1]) if idx else (None, None)
    o0, o1 = rows_block(old); n0, n1 = rows_block(new)
    assert o0 is not None and n0 is not None, f
    assert all(is_row(x) for x in old[o0:o1 + 1]) and all(is_row(x) for x in new[n0:n1 + 1]), f + ': filas no contiguas'
    out = old[:o0] + new[n0:n1 + 1] + old[o1 + 1:]
    # 2) líneas de datos: mismo comienzo (40 caracteres) en la vieja y la nueva
    keys = ('<meta name="description"', '<meta property="og:description"', '<meta name="twitter:description"',
            '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "Dataset"', '<ul><li><strong>')
    newmap = {}
    for x in new:
        s = x.strip()
        for k in keys:
            if s.startswith(k): newmap.setdefault(k, x)
    # intro: el <p> siguiente al <h1> de la cabecera
    def intro(L):
        for i, x in enumerate(L):
            if '<h1' in x:
                for j in range(i + 1, min(i + 6, len(L))):
                    if L[j].strip().startswith('<p>'): return j
        return None
    ni = intro(new); oi = intro(out)
    rep = 0
    for i, x in enumerate(out):
        s = x.strip()
        for k in keys:
            if s.startswith(k) and k in newmap and x != newmap[k]:
                out[i] = newmap[k]; rep += 1
    if ni is not None and oi is not None and out[oi] != new[ni]: out[oi] = new[ni]; rep += 1
    open(f, 'w', encoding='utf8').write('\n'.join(out))
    print(f, 'filas', o1 - o0 + 1, '->', n1 - n0 + 1, '| lineas de datos', rep)
