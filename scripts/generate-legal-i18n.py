#!/usr/bin/env python3
"""
Páginas legales (privacy, cookies, terms, imprint) en es, fr, it, de, pt y zh (en y ja ya existían).
Parte de cada página en inglés (CSS, cabecera, selector de idioma) y sustituye título, metadatos, hreflang y <main> con los textos de
scripts/data/legal_i18n/<idioma>.py. Deja el hreflang completo (8 idiomas) también en las páginas en inglés y en japonés.
Después correr: node scripts/add-lang-options.js, python3 scripts/unify-footer.py y node scripts/generate-sitemap.js.
Uso (desde la raíz del repo): python3 scripts/generate-legal-i18n.py
"""
import re, os, sys, html, importlib.util

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['es', 'fr', 'it', 'de', 'pt', 'zh']
ALL = ['en', 'es', 'fr', 'it', 'de', 'pt', 'ja', 'zh']
HL = {'zh': 'zh-Hans'}
DOCS = ['privacy', 'cookies', 'terms', 'imprint']
SPAN_BADGE = {'cookies', 'imprint'}


def u(doc, lang):
    return f'https://glosx.app/{doc}.html' if lang == 'en' else f'https://glosx.app/{lang}/{doc}.html'


def hreflang_block(doc):
    out = [f'  <link rel="alternate" hreflang="{HL.get(l, l)}" href="{u(doc, l)}" />' for l in ALL]
    out.append(f'  <link rel="alternate" hreflang="x-default" href="{u(doc, "en")}" />')
    return '\n'.join(out)


def render_block(b):
    if isinstance(b, str): return f'      <p>{b}</p>'
    k = b[0]
    if k == 'ul': return '      <ul>\n' + '\n'.join(f'        <li>{x}</li>' for x in b[1]) + '\n      </ul>'
    if k == 'card': return f'      <div class="card">\n        <p>{b[1]}</p>\n      </div>'
    if k == 'info': return '      <div class="info-block">\n' + '\n'.join(f'        <div class="info-row"><strong>{a}</strong><span>{v}</span></div>' for a, v in b[1]) + '\n      </div>'
    if k == 'table':
        head = ''.join(f'<th>{h}</th>' for h in b[1])
        rows = '\n'.join('          <tr>\n' + ''.join(f'            <td>{("<strong>" + c + "</strong>") if i == 0 else c}</td>\n' for i, c in enumerate(r)) + '          </tr>' for r in b[2])
        return f'      <table>\n        <thead>\n          <tr>{head}</tr>\n        </thead>\n        <tbody>\n{rows}\n        </tbody>\n      </table>'
    raise ValueError(k)


def render_main(doc, d):
    tag = 'span' if doc in SPAN_BADGE else 'div'
    parts = [f'<main>\n    <{tag} class="badge">{d["badge"]}</{tag}>\n    <h1>{d["h1"]}</h1>\n    <p class="updated">{d["updated"]}</p>']
    for h2, blocks in d['sections']:
        inner = (f'      <h2>{h2}</h2>\n' if h2 else '') + '\n'.join(render_block(b) for b in blocks)
        parts.append(f'    <section>\n{inner}\n    </section>')
    return '\n'.join(parts) + '\n  </main>'


def patch_hreflang(s, doc):
    s = re.sub(r'\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*" />', '', s)
    m = re.search(r'<link rel="canonical" href="[^"]*" />', s)
    return s[:m.end()] + '\n' + hreflang_block(doc) + s[m.end():]


def build(lang, doc, d, M):
    s = open(os.path.join(ROOT, f'{doc}.html'), encoding='utf8').read()
    title = f'{d["title"]} — WoW Train · glosx.app'
    s = re.sub(r'<html lang="[^"]*"', f'<html lang="{HL.get(lang, lang)}"', s, count=1)
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{html.escape(title, quote=False)}</title>', s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*" />', lambda m: f'<meta name="description" content="{html.escape(d["desc"])}" />', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*" />', f'<link rel="canonical" href="{u(doc, lang)}" />', s, count=1)
    s = patch_hreflang(s, doc)
    s = re.sub(r'<meta property="og:title" content="[^"]*" />', lambda m: f'<meta property="og:title" content="{html.escape(d["title"])} — WoW Train" />', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*" />', lambda m: f'<meta property="og:description" content="{html.escape(d["desc"])}" />', s, count=1)
    s = re.sub(r'<meta property="og:url" content="[^"]*" />', f'<meta property="og:url" content="{u(doc, lang)}" />', s, count=1)
    s = re.sub(r'<meta name="twitter:title" content="[^"]*" />', lambda m: f'<meta name="twitter:title" content="{html.escape(d["title"])} — WoW Train" />', s, count=1)
    s = re.sub(r'<meta name="twitter:description" content="[^"]*" />', lambda m: f'<meta name="twitter:description" content="{html.escape(d["desc"])}" />', s, count=1)
    s = s.replace('<span id="langCode">EN</span>', f'<span id="langCode">{lang.upper()}</span>', 1)
    s = s.replace('<a href="/" class="nav-logo', f'<a href="/{lang}/" class="nav-logo', 1)
    s = re.sub(r'<a href="/" class="nav-back">[^<]*</a>', f'<a href="/{lang}/" class="nav-back">{M.BACK}</a>', s, count=1)
    s = re.sub(r'<main>.*?</main>', lambda m: render_main(doc, d), s, count=1, flags=re.S)
    return s


if __name__ == '__main__':
    only = sys.argv[1:] or LANGS
    for lang in only:
        spec = importlib.util.spec_from_file_location('legal_' + lang, os.path.join(ROOT, 'scripts/data/legal_i18n', lang + '.py'))
        M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
        os.makedirs(os.path.join(ROOT, lang), exist_ok=True)
        for doc in DOCS:
            s = build(lang, doc, M.DOCS[doc], M)
            open(os.path.join(ROOT, lang, f'{doc}.html'), 'w', encoding='utf8').write(s)
            print(f'{lang}/{doc}.html {len(s)//1024} KB')
    for doc in DOCS:   # hreflang completo en en y ja
        for p in (f'{doc}.html', f'ja/{doc}.html'):
            f = os.path.join(ROOT, p)
            s = open(f, encoding='utf8').read()
            open(f, 'w', encoding='utf8').write(patch_hreflang(s, doc))
