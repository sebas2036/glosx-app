#!/usr/bin/env python3
"""
Hub de China (/china-trains/) en fr, it, de, pt, ja y zh (es y en ya existían). Reusa la tabla de 167 rutas de la página en inglés
(duración y estaciones), pone los nombres de ciudad de cada idioma (h1 de rutas/<slug>/<idioma>/) y los textos traducidos de
scripts/data/hubs_i18n/china_<idioma>.py. Deja el hreflang completo (8 idiomas) también en las páginas en inglés y en español.
Después correr: node scripts/add-lang-options.js, python3 scripts/unify-footer.py y node scripts/generate-sitemap.js.
Uso (desde la raíz del repo): python3 scripts/generate-china-hub-i18n.py
"""
import re, os, sys, json, html, importlib.util

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
spec = importlib.util.spec_from_file_location('hubi', os.path.join(ROOT, 'scripts/generate-country-hubs-i18n.py'))
H = importlib.util.module_from_spec(spec); spec.loader.exec_module(H)
H.SLUG['china-trains'] = {'en': 'china-trains', 'es': 'china-trains', 'fr': 'trains-chine', 'it': 'treni-cina', 'de': 'zuege-china', 'pt': 'comboios-china', 'ja': 'china-trains', 'zh': 'china-trains'}
LANGS = ['fr', 'it', 'de', 'pt', 'ja', 'zh']
HUB = 'china-trains'

EN_PAGE = open(os.path.join(ROOT, 'china-trains/index.html'), encoding='utf8').read()
ROWS = re.findall(r'<tr><td><a href="/rutas/([^/]+)/">([^<]*)</a></td><td>([^<]*)</td><td>([^<]*)</td></tr>', EN_PAGE)


def load(lang):
    s = importlib.util.spec_from_file_location('china_' + lang, os.path.join(ROOT, 'scripts/data/hubs_i18n', f'china_{lang}.py'))
    m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
    return m


def build(lang, C, U):
    s = open(os.path.join(ROOT, H.TEMPLATE[lang]), encoding='utf8').read()
    n = len(ROWS)
    u = H.abs_url(HUB, lang)
    sub = C['sub'].format(n=n); desc = C['desc'].format(n=n)
    desc_plain = html.unescape(re.sub(r'<[^>]+>', '', desc)); title_plain = html.unescape(C['title'])
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{html.escape(title_plain, quote=False)}</title>', s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*" />', lambda m: f'<meta name="description" content="{html.escape(desc_plain)}" />', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*" />', f'<link rel="canonical" href="{u}" />', s, count=1)
    s = re.sub(r'\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*" />', '', s)
    s = s.replace(f'<link rel="canonical" href="{u}" />', f'<link rel="canonical" href="{u}" />\n' + H.hreflang_block(HUB), 1)
    for pat, val in ((r'<meta property="og:title" content="[^"]*" />', f'<meta property="og:title" content="{html.escape(title_plain)}" />'),
                     (r'<meta property="og:description" content="[^"]*" />', f'<meta property="og:description" content="{html.escape(desc_plain)}" />'),
                     (r'<meta property="og:url" content="[^"]*" />', f'<meta property="og:url" content="{u}" />'),
                     (r'<meta name="twitter:title" content="[^"]*" />', f'<meta name="twitter:title" content="{html.escape(title_plain)}" />'),
                     (r'<meta name="twitter:description" content="[^"]*" />', f'<meta name="twitter:description" content="{html.escape(desc_plain)}" />')):
        s = re.sub(pat, lambda m, v=val: v, s, count=1)
    items, rows = [], []
    for k, (slug, a_en, dur_en, st) in enumerate(ROWS):
        a_en = html.unescape(a_en)
        a0, b0 = [x.strip() for x in a_en.split('→')] if '→' in a_en else (a_en, '')
        a, b = H.names(lang, slug, a0, b0)
        link = f'/rutas/{slug}/{lang}/'
        items.append({'@type': 'ListItem', 'position': k + 1, 'name': U['item'].format(a=a, b=b), 'url': 'https://glosx.app' + link})
        rows.append(f'<tr><td><a href="{link}">{html.escape(a)} &rarr; {html.escape(b)}</a></td><td>{H.dur(dur_en.replace(" h ", "h ").replace(" min", "m"), U)}</td><td>{st}</td></tr>')
    ld = [
      {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': C['h1'], 'description': desc_plain, 'url': u, 'inLanguage': lang,
       'isPartOf': {'@type': 'WebSite', 'name': 'WoW Train', 'url': 'https://glosx.app/'}, 'dateModified': H.EN.TODAY,
       'mainEntity': {'@type': 'ItemList', 'numberOfItems': n, 'itemListElement': items}},
      {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': U['home'], 'item': f'https://glosx.app/{lang}/'},
        {'@type': 'ListItem', 'position': 2, 'name': U['routes'], 'item': f'https://glosx.app/{lang}/rutas/'},
        {'@type': 'ListItem', 'position': 3, 'name': C['h1'], 'item': u}]},
      {'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': [
        {'@type': 'Question', 'name': html.unescape(q), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(re.sub(r'<[^>]+>', '', a))}} for q, a in C['faq']]},
    ]
    ldtxt = '\n'.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>' for x in ld)
    s = re.sub(r'(?:<script type="application/ld\+json">.*?</script>\s*)+', lambda m: ldtxt + '\n', s, count=1, flags=re.S)
    s = re.sub(r'<header>.*?</header>', lambda m: f'<header>\n    <h1>{C["h1"]} <span style="color:#C10016">&middot; glosx.app</span></h1>\n    <p>{sub}</p>\n  </header>', s, count=1, flags=re.S)
    pars = ''.join(f'<p>{p}</p>' for p in C['network'])
    types = '<ul>' + ''.join(f'<li><strong>{a}</strong>: {b}</li>' for a, b in C['types']) + '</ul>'
    faq = ''.join(f'<h3>{q}</h3><p>{a}</p>' for q, a in C['faq'])
    more = '<ul class="gl">' + ''.join(f'<li><a href="/{lang}/{p}">{t}</a></li>' for p, t in C['more']) + f'<li><a href="/{lang}/rutas/">{C["all_guides"]}</a></li></ul>'
    main = f'''<main class="hx">
    <h2>{C['h_network']}</h2>
    {pars}
    <h2>{U['h_types']}</h2>
    {types}
    <h2>{U['h_stations']}</h2>
    <p>{C['stations']}</p>
    <h2 id="routes">{C['h_routes']}</h2>
    <div class="tw"><table>
      <thead><tr><th>{U['th_route']}</th><th>{C['th_time']}</th><th>{C['th_stations']}</th></tr></thead>
      <tbody>
{chr(10).join(rows)}
      </tbody>
    </table></div>
    <p style="font-size:13px;color:#6b6c75;margin-top:8px">{U['note']}</p>
    <h2>{U['h_faq']}</h2>
    {faq}
    <h2>{U['h_more']}</h2>
    {more}
    <h2>{C['h_data']}</h2>
    <p>{C['data'].format(n=n)}</p>
  </main>'''
    s = re.sub(r'<main class="hx">.*?</main>', lambda m: main, s, count=1, flags=re.S)
    s = re.sub(r'<p class="trust-showcase">.*?</p>\s*', '', s, flags=re.S)
    return s, n


if __name__ == '__main__':
    for lang in (sys.argv[1:] or LANGS):
        mod = load(lang)
        s, n = build(lang, mod.CHINA, H.load(lang).UI)
        d = os.path.join(ROOT, lang, H.SLUG[HUB][lang])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf8').write(s)
        print(f'{lang}/{H.SLUG[HUB][lang]}: {n} rutas, {len(s)//1024} KB')
    for p in ('china-trains/index.html', 'es/china-trains/index.html'):   # hreflang completo en en y es
        f = os.path.join(ROOT, p)
        s = open(f, encoding='utf8').read()
        s = re.sub(r'\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*" />', '', s)
        m = re.search(r'<link rel="canonical" href="[^"]*" />', s)
        s = s[:m.end()] + '\n' + H.hreflang_block(HUB) + s[m.end():]
        open(f, 'w', encoding='utf8').write(s)
