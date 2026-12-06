#!/usr/bin/env python3
"""
Hubs de país (Alemania, Francia, Italia, Benelux) en los 7 idiomas que faltaban: es, fr, it, de, pt, ja, zh.
Partimos de las páginas en inglés (scripts/generate-country-hubs-en.py: rutas, duraciones y operadores) y de la plantilla
"Suiza" de cada idioma (cabecera, estilos y selector de idioma). Los textos traducidos viven en scripts/data/hubs_i18n/<idioma>.py.
También deja el hreflang completo (8 idiomas) en la página en inglés. Idempotente.
Después correr: node scripts/add-lang-options.js, python3 scripts/unify-footer.py y node scripts/generate-sitemap.js.
Uso (desde la raíz del repo): python3 scripts/generate-country-hubs-i18n.py
"""
import re, json, os, html, sys, importlib.util

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
spec = importlib.util.spec_from_file_location('hubs_en', os.path.join(ROOT, 'scripts/generate-country-hubs-en.py'))
EN = importlib.util.module_from_spec(spec); spec.loader.exec_module(EN)

LANGS = ['es', 'fr', 'it', 'de', 'pt', 'ja', 'zh']
HL = {'es': 'es', 'fr': 'fr', 'it': 'it', 'de': 'de', 'pt': 'pt', 'ja': 'ja', 'zh': 'zh-Hans', 'en': 'en'}
HUBS = ['germany-trains', 'italy-trains', 'france-trains', 'benelux-trains']

# slug de cada hub en cada idioma (en = raíz, el resto /<idioma>/<slug>/)
SLUG = {
  'germany-trains': {'en': 'germany-trains', 'es': 'trenes-alemania', 'fr': 'trains-allemagne', 'it': 'treni-germania', 'de': 'zuege-deutschland', 'pt': 'comboios-alemanha', 'ja': 'germany-trains', 'zh': 'germany-trains'},
  'italy-trains': {'en': 'italy-trains', 'es': 'trenes-italia', 'fr': 'trains-italie', 'it': 'treni-italia', 'de': 'zuege-italien', 'pt': 'comboios-italia', 'ja': 'italy-trains', 'zh': 'italy-trains'},
  'france-trains': {'en': 'france-trains', 'es': 'trenes-francia', 'fr': 'trains-france', 'it': 'treni-francia', 'de': 'zuege-frankreich', 'pt': 'comboios-franca', 'ja': 'france-trains', 'zh': 'france-trains'},
  'benelux-trains': {'en': 'benelux-trains', 'es': 'trenes-benelux', 'fr': 'trains-benelux', 'it': 'treni-benelux', 'de': 'zuege-benelux', 'pt': 'comboios-benelux', 'ja': 'benelux-trains', 'zh': 'benelux-trains'},
  'swiss-trains': {'en': 'swiss-trains', 'es': 'trenes-suiza', 'fr': 'trains-suisse', 'it': 'treni-svizzera', 'de': 'zuege-schweiz', 'pt': 'comboios-suica', 'ja': 'swiss-trains', 'zh': 'swiss-trains'},
  'austria-trains': {'en': 'austria-trains', 'es': 'trenes-austria', 'fr': 'trains-autriche', 'it': 'treni-austria', 'de': 'zuege-oesterreich', 'pt': 'comboios-austria', 'ja': 'austria-trains', 'zh': 'austria-trains'},
  'spain-trains': {'en': 'spain-trains', 'es': 'horarios-trenes-espana', 'fr': 'horarios-trenes-espana', 'it': 'horarios-trenes-espana', 'de': 'horarios-trenes-espana', 'pt': 'horarios-trenes-espana', 'ja': 'horarios-trenes-espana', 'zh': 'horarios-trenes-espana'},
}


def url(slug_key, lang):
    s = SLUG[slug_key][lang]
    if s == 'horarios-trenes-espana' and lang == 'es': return '/horarios-trenes-espana/'   # la guía de España en español vive en la raíz
    return f'/{s}/' if lang == 'en' else f'/{lang}/{s}/'


def abs_url(slug_key, lang):
    return 'https://glosx.app' + url(slug_key, lang)


def hreflang_block(slug_key):
    out = [f'  <link rel="alternate" hreflang="{HL[l]}" href="{abs_url(slug_key, l)}" />' for l in ['en'] + LANGS]
    out.append(f'  <link rel="alternate" hreflang="x-default" href="{abs_url(slug_key, "en")}" />')
    return '\n'.join(out)


def load(lang):
    spec = importlib.util.spec_from_file_location('hubs_' + lang, os.path.join(ROOT, 'scripts/data/hubs_i18n', lang + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


# ---- nombres de ciudad por idioma (salen del h1 de rutas/<slug>/<lang>/) ----
H1RE = {
  'es': r'^Tren(?:es)? de (.+?) a (.+?)$', 'fr': r'^Train de (.+?) à (.+?)$', 'it': r'^Treno da (.+?) a (.+?)$',
  'de': r'^(.+?) → (.+?)$', 'pt': r'^(.+?) → (.+?)$', 'zh': r'^(.+?) → (.+?)$', 'ja': r'^(.+?)から(.+?)への列車$',
}


def names(lang, slug, a_en, b_en):
    p = os.path.join(ROOT, 'rutas', slug, lang, 'index.html')
    if os.path.exists(p):
        m = re.search(r'<h1[^>]*>([^<]*)', open(p, encoding='utf8').read())
        if m:
            t = html.unescape(m.group(1)).strip()
            mm = re.match(H1RE[lang], t)
            if mm and len(mm.group(1)) < 40 and len(mm.group(2)) < 40:
                return mm.group(1).strip(), mm.group(2).strip()
    return a_en, b_en


def dur(s, U):
    h = re.search(r'(\d+)\s*h', s); mi = re.search(r'(\d+)\s*m', s)
    h = int(h.group(1)) if h else 0; mi = int(mi.group(1)) if mi else 0
    if h and mi: return U['dur_hm'].format(h=h, m=mi)
    return U['dur_h'].format(h=h) if h else U['dur_m'].format(m=mi)


def more_url(path_en, lang):
    """Resuelve un enlace 'más guías' del inglés a la página equivalente en el idioma."""
    key = path_en.strip('/')
    key = re.sub(r'^en/', '', key)
    if key in SLUG: return url(key, lang)
    if key.startswith('trains-from-'): return f'/{lang}/{key}/'
    return f'/{lang}/{key}/'


def build(lang, hub, c, U):
    ts = open(os.path.join(ROOT, TEMPLATE[lang]), encoding='utf8').read()
    rts = EN.pick(hub)
    n = len(rts)
    u = abs_url(hub, lang)
    sub = c['sub'].format(n=n); desc = c['desc'].format(n=n)
    desc_plain = html.unescape(re.sub(r'<[^>]+>', '', desc)); title_plain = html.unescape(c['title'])
    s = ts
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{html.escape(title_plain, quote=False)}</title>', s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*" />', lambda m: f'<meta name="description" content="{html.escape(desc_plain)}" />', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*" />', f'<link rel="canonical" href="{u}" />', s, count=1)
    s = re.sub(r'\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*" />', '', s)
    s = s.replace(f'<link rel="canonical" href="{u}" />', f'<link rel="canonical" href="{u}" />\n' + hreflang_block(hub), 1)
    s = re.sub(r'<meta property="og:title" content="[^"]*" />', lambda m: f'<meta property="og:title" content="{html.escape(title_plain)}" />', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*" />', lambda m: f'<meta property="og:description" content="{html.escape(desc_plain)}" />', s, count=1)
    s = re.sub(r'<meta property="og:url" content="[^"]*" />', f'<meta property="og:url" content="{u}" />', s, count=1)
    s = re.sub(r'<meta name="twitter:title" content="[^"]*" />', lambda m: f'<meta name="twitter:title" content="{html.escape(title_plain)}" />', s, count=1)
    s = re.sub(r'<meta name="twitter:description" content="[^"]*" />', lambda m: f'<meta name="twitter:description" content="{html.escape(desc_plain)}" />', s, count=1)
    items = []
    rows = []
    for k, r in enumerate(rts):
        a, b = names(lang, r['slug'], r['a'], r['b'])
        link = f'/rutas/{r["slug"]}/{lang}/'
        items.append({'@type': 'ListItem', 'position': k + 1, 'name': U['item'].format(a=a, b=b), 'url': 'https://glosx.app' + link})
        rows.append(f'<tr><td><a href="{link}">{html.escape(a)} &rarr; {html.escape(b)}</a></td><td>{dur(r["dur"], U)}</td><td>{html.escape(r["op"])}</td></tr>')
    h1txt = c['h1']
    ld = [
      {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': h1txt, 'description': desc_plain, 'url': u, 'inLanguage': lang,
       'isPartOf': {'@type': 'WebSite', 'name': 'WoW Train', 'url': 'https://glosx.app/'}, 'dateModified': EN.TODAY,
       'mainEntity': {'@type': 'ItemList', 'numberOfItems': n, 'itemListElement': items}},
      {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': U['home'], 'item': f'https://glosx.app/{lang}/'},
        {'@type': 'ListItem', 'position': 2, 'name': U['routes'], 'item': f'https://glosx.app/{lang}/rutas/'},
        {'@type': 'ListItem', 'position': 3, 'name': h1txt, 'item': u}]},
      {'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': [
        {'@type': 'Question', 'name': html.unescape(q), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(re.sub(r'<[^>]+>', '', a))}} for q, a in c['faq']]},
    ]
    ldtxt = '\n'.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>' for x in ld)
    s = re.sub(r'(?:<script type="application/ld\+json">.*?</script>\s*)+', lambda m: ldtxt + '\n', s, count=1, flags=re.S)
    s = re.sub(r'<header>.*?</header>', lambda m: f'<header>\n    <h1>{h1txt} <span style="color:#C10016">&middot; glosx.app</span></h1>\n    <p>{sub}</p>\n  </header>', s, count=1, flags=re.S)
    pars = ''.join(f'<p>{p}</p>' for p in c['network'])
    types = '<ul>' + ''.join(f'<li><strong>{a}</strong>: {b}</li>' for a, b in c['types']) + '</ul>'
    faq = ''.join(f'<h3>{q}</h3><p>{a}</p>' for q, a in c['faq'])
    more_en = EN.H[hub]['more']
    more = '<ul class="gl">' + ''.join(f'<li><a href="{more_url(p, lang)}">{t}</a></li>' for (p, _), t in zip(more_en, c['more'])) + f'<li><a href="/{lang}/rutas/">{U["all_routes"]}</a></li></ul>'
    main = f'''<main class="hx">
    <h2>{c['h_network']}</h2>
    {pars}
    <h2>{U['h_types']}</h2>
    {types}
    <h2>{U['h_stations']}</h2>
    <p>{c['stations']}</p>
    <h2 id="routes">{c['h_routes']}</h2>
    <div class="tw"><table>
      <thead><tr><th>{U['th_route']}</th><th>{U['th_time']}</th><th>{U['th_op']}</th></tr></thead>
      <tbody>
{chr(10).join(rows)}
      </tbody>
    </table></div>
    <p style="font-size:13px;color:#6b6c75;margin-top:8px">{U['note']}</p>
    <h2>{U['h_faq']}</h2>
    {faq}
    <h2>{U['h_more']}</h2>
    {more}
  </main>'''
    s = re.sub(r'<main class="hx">.*?</main>', lambda m: main, s, count=1, flags=re.S)
    s = re.sub(r'<p class="trust-showcase">.*?</p>\s*', '', s, flags=re.S)
    return s, n


TEMPLATE = {l: f'{l}/{SLUG["swiss-trains"][l]}/index.html' for l in LANGS}

if __name__ == '__main__':
    only = sys.argv[1:] or LANGS
    for lang in only:
        m = load(lang)
        for hub in HUBS:
            c = m.HUBS[hub]
            s, n = build(lang, hub, c, m.UI)
            d = os.path.join(ROOT, lang, SLUG[hub][lang])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf8').write(s)
            print(f'{lang}/{SLUG[hub][lang]}: {n} rutas, {len(s)//1024} KB')
    # hreflang completo en las páginas en inglés
    for hub in HUBS:
        p = os.path.join(ROOT, hub, 'index.html')
        s = open(p, encoding='utf8').read()
        s = re.sub(r'\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*" />', '', s)
        cu = f'<link rel="canonical" href="{abs_url(hub, "en")}" />'
        s = s.replace(cu, cu + '\n' + hreflang_block(hub), 1)
        open(p, 'w', encoding='utf8').write(s)
