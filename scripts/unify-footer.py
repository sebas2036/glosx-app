#!/usr/bin/env python3
"""
Pie de página ÚNICO de glosx (6-dic-2026).

Regla: el pie es igual en todo el sitio y en los 8 idiomas. Cada palabra lleva a la MISMA página que en español, pero en el
idioma de quien navega (hreflang); si esa página aún no existe en ese idioma, cae al inglés. El texto sale de scripts/data/footer-labels.json.
Si cambias un destino, cámbialo aquí y vuelve a correr el script: se reescribe en TODAS las páginas.

Uso (desde la raíz del repo):  python3 scripts/unify-footer.py          # aplica
                               python3 scripts/unify-footer.py --prueba # solo cuenta
Idempotente. Correrlo SIEMPRE después de cualquier generador de páginas (rutas, destinos, itinerarios, blog...),
porque esos generadores traen su propio pie y lo vuelven a poner.
"""
import os, re, sys, json, subprocess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.chdir(ROOT)
PRUEBA = '--prueba' in sys.argv
LABELS = json.load(open('scripts/data/footer-labels.json', encoding='utf-8'))

# Destinos: son los del español (es/index.html); cada uno se resuelve al idioma de la página con sus etiquetas hreflang.
# Si un destino aún no existe en un idioma, cae a la versión en inglés (y de ahí a la página base) hasta que se cree.
# Los anclas de la portada van absolutas para que funcionen desde cualquier página.
HREFS1 = ['/es/rutas/', '/es/explore/', '/es/#scenic', '/es/#partners', '/es/ai-planner/', '/es/blog.html', '/es/about.html',
          '/itinerarios/es/', '/que-hacer/es/', '/privacy.html', '/cookies.html', '/terms.html', '/imprint.html', '/es/support.html']
HREFS2 = ['/es/trenes-suiza/', '/france-trains/', '/germany-trains/', '/italy-trains/', '/horarios-trenes-espana/', '/es/trenes-austria/',
          '/benelux-trains/', '/es/trenes-noruega/', '/es/trenes-suecia/', '/es/trenes-finlandia/', '/es/blog-japan-train-guide.html',
          '/es/china-trains/', '/es/usa-trains/']


def _alternates(href):
    """Lee los hreflang de la página de referencia (en español) y devuelve {idioma: ruta}."""
    base, _, anc = href.partition('#')
    f = base.lstrip('/')
    if f == '' or f.endswith('/'): f += 'index.html'
    alts = {}
    if os.path.exists(f):
        s = open(f, encoding='utf-8', errors='ignore').read()
        for m in re.finditer(r'<link[^>]+hreflang="([^"]+)"[^>]*>', s):
            hr = re.search(r'href="([^"]+)"', m.group(0))
            if hr: alts[m.group(1).split('-')[0].lower()] = re.sub(r'^https://glosx\.app', '', hr.group(1))
    alts.setdefault('es', base)
    if base.startswith('/es/') or base.startswith('/itinerarios/es/') or base.startswith('/que-hacer/es/') or not alts.get('en'):
        alts.setdefault('en', base)
    return {l: (u + ('#' + anc if anc else '')) for l, u in alts.items()}


ALT = {h: _alternates(h) for h in HREFS1 + HREFS2}


def hrefs(lg, lista):
    out = []
    for h in lista:
        a = ALT[h]
        out.append(a.get(lg) or a.get('en') or h)
    return out

CONTACT = 'mailto:contact@glosx.app'

CSS = ('<style id="glx-footer-css">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}'
       'footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}'
       'footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}'
       'footer .footer-links a:hover{color:var(--primary2,#C10016)}'
       'footer p{font-size:12px;color:var(--muted,#55565f)}'
       'footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>')


def a(href, lab):
    i18n = f' data-i18n="{lab["i18n"]}"' if lab['i18n'] else ''
    return f'      <a href="{href}"{i18n}>{lab["t"]}</a>'


def footer(lg):
    L = LABELS[lg]
    r1 = '\n'.join(a(h, l) for h, l in zip(hrefs(lg, HREFS1), L['row1']))
    r2 = '\n'.join(a(h, l) for h, l in zip(hrefs(lg, HREFS2), L['row2'])) + '\n' + a(CONTACT, L['contact'])
    cp = L['copy']; dc = L['disc']
    return (f'<footer>\n    {CSS}\n    {L["social"]}\n    <div class="footer-links">\n{r1}\n    </div>\n'
            f'    <div class="footer-links" aria-label="{L["aria"]}">\n{r2}\n    </div>\n'
            f'    <p {cp["attrs"]}>{cp["t"]}</p>\n    <p {dc["attrs"]}>{dc["t"]}</p>\n  </footer>')


def lang_of(s):
    m = re.search(r'<html[^>]*\blang="([A-Za-z-]+)"', s)
    if not m: return None
    l = m.group(1).lower()
    l = 'zh' if l.startswith('zh') else l.split('-')[0]
    return l if l in LABELS else None


def main():
    files = [x for x in subprocess.check_output(['git', 'ls-files', '-co', '--exclude-standard', '*.html'], text=True).split('\n')
             if x and not x.startswith(('scripts/', '_backups/', 'docs/', 'node_modules/'))]
    cache = {lg: footer(lg) for lg in LABELS}
    cambiadas = sin_pie = sin_idioma = ya = 0; sin_idioma_ej = []
    for p in files:
        s = open(p, encoding='utf-8', errors='surrogateescape').read()
        m = re.search(r'<footer\b[^>]*>.*?</footer>', s, flags=re.S)
        if not m: sin_pie += 1; continue
        lg = lang_of(s)
        if not lg: sin_idioma += 1; sin_idioma_ej.append(p); continue
        nuevo = s[:m.start()] + cache[lg] + s[m.end():]
        if nuevo == s: ya += 1; continue
        cambiadas += 1
        if not PRUEBA: open(p, 'w', encoding='utf-8', errors='surrogateescape').write(nuevo)
    print(f'páginas {len(files)} · cambiadas {cambiadas} · ya iguales {ya} · sin pie {sin_pie} · sin idioma reconocible {sin_idioma} {sin_idioma_ej[:5]}')


if __name__ == '__main__':
    main()
