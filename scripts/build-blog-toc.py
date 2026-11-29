#!/usr/bin/env python3
"""Índice del blog (29-nov-2026): debajo de la portada de /blog.html y de /<idioma>/blog.html, una lista de
todos los artículos agrupados por destino (Europa, Japón, China, EE. UU., consejos, blogs recomendados),
con una línea de qué trata cada uno, botones para saltar a cada grupo y el marcado ItemList para buscadores.

Lee las tarjetas que ya están en cada página (título, enlace, descripción), así que se vuelve a correr
después de agregar artículos o de regenerar de/pt/zh con build-lang-blog-index.js. Es idempotente:
reemplaza lo que está entre los marcadores <!-- INDICE-BLOG --> y <!-- INDICE-BLOG-LD -->.
Uso: python3 scripts/build-blog-toc.py
"""
import html
import json
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
IDIOMAS = ["en", "es", "fr", "it", "de", "pt", "ja", "zh"]
ORDEN = ["europa", "japon", "china", "eeuu", "consejos", "blogs"]
TXT = {
    "en": ("Blog index", "Every article on the WoW Train blog, grouped by destination.", "articles",
           {"europa": "Europe", "japon": "Japan", "china": "China", "eeuu": "United States", "consejos": "Planning tips", "blogs": "Recommended blogs"}),
    "es": ("Índice del blog", "Todos los artículos del blog de WoW Train, ordenados por destino.", "artículos",
           {"europa": "Europa", "japon": "Japón", "china": "China", "eeuu": "Estados Unidos", "consejos": "Consejos para planificar", "blogs": "Blogs recomendados"}),
    "fr": ("Index du blog", "Tous les articles du blog de WoW Train, classés par destination.", "articles",
           {"europa": "Europe", "japon": "Japon", "china": "Chine", "eeuu": "États-Unis", "consejos": "Conseils pour préparer", "blogs": "Blogs recommandés"}),
    "it": ("Indice del blog", "Tutti gli articoli del blog di WoW Train, ordinati per destinazione.", "articoli",
           {"europa": "Europa", "japon": "Giappone", "china": "Cina", "eeuu": "Stati Uniti", "consejos": "Consigli per organizzarsi", "blogs": "Blog consigliati"}),
    "de": ("Blog-Übersicht", "Alle Artikel des WoW-Train-Blogs, nach Reiseziel sortiert.", "Artikel",
           {"europa": "Europa", "japon": "Japan", "china": "China", "eeuu": "USA", "consejos": "Planungstipps", "blogs": "Empfohlene Blogs"}),
    "pt": ("Índice do blog", "Todos os artigos do blog da WoW Train, organizados por destino.", "artigos",
           {"europa": "Europa", "japon": "Japão", "china": "China", "eeuu": "Estados Unidos", "consejos": "Dicas para planear", "blogs": "Blogues recomendados"}),
    "ja": ("ブログ目次", "WoW Train ブログのすべての記事を、行き先別にまとめました。", "記事",
           {"europa": "ヨーロッパ", "japon": "日本", "china": "中国", "eeuu": "アメリカ", "consejos": "旅の計画のコツ", "blogs": "おすすめブログ"}),
    "zh": ("博客目录", "WoW Train 博客的全部文章，按目的地分类。", "篇文章",
           {"europa": "欧洲", "japon": "日本", "china": "中国", "eeuu": "美国", "consejos": "行程规划建议", "blogs": "推荐博客"}),
}
CONSEJOS = ("ahorrar", "descuentos", "precio", "cheap", "eurail-pass", "flying-vs-train", "ai-train", "survival",
            "klook-vs-trainline", "fastest-growing")
JAPON = ("japan", "japon", "sagano", "thunderbird", "tokkyu")


def grupo(href: str) -> str:
    s = href.rsplit("/", 1)[-1]
    if s.startswith("blog-usa-"):
        return "eeuu"
    if s.startswith("blog-blogs-"):
        return "blogs"
    if "china" in s:
        return "china"
    if any(k in s for k in JAPON):
        return "japon"
    if any(k in s for k in CONSEJOS):
        return "consejos"
    return "europa"


def resumen(desc: str, lang: str) -> str:
    """La primera frase de la descripción (de qué trata), sin pasar de ~130 caracteres."""
    d = " ".join(desc.split())
    corte = re.split(r"(?<=[.!?。！？])\s*", d, maxsplit=1)[0]
    tope = 70 if lang in ("ja", "zh") else 135
    if len(corte) <= tope:
        return corte
    recorte = corte[:tope]
    if lang not in ("ja", "zh"):
        recorte = recorte.rsplit(" ", 1)[0].rstrip(",;:—-")
    return recorte + "…"


def limpio(x: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", x)).strip()


CSS = """<style id="indice-blog-css">
.blog-toc{max-width:1180px;margin:44px auto 8px;padding:0 24px}
.blog-toc h2{font-size:clamp(26px,3.2vw,34px);font-weight:800;letter-spacing:-.6px;color:var(--text);margin:0 0 6px}
.blog-toc .toc-intro{color:var(--muted);font-size:16px;margin:0 0 18px}
.blog-toc .toc-nav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 26px;padding:0;list-style:none}
.blog-toc .toc-nav a{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:100px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-size:14px;font-weight:600;text-decoration:none}
.blog-toc .toc-nav a:hover,.blog-toc .toc-nav a:focus-visible{border-color:var(--primary);color:var(--primary)}
.blog-toc .toc-nav span{color:var(--muted);font-weight:500}
.blog-toc .toc-grupos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 28px}
.blog-toc section{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:22px 24px;scroll-margin-top:90px}
.blog-toc h3{font-size:13px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:var(--primary2);margin:0 0 12px}
.blog-toc ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.blog-toc li a{color:var(--text);font-weight:700;font-size:16px;line-height:1.35;text-decoration:none}
.blog-toc li a:hover,.blog-toc li a:focus-visible{color:var(--primary);text-decoration:underline}
.blog-toc li p{margin:3px 0 0;color:var(--muted);font-size:14px;line-height:1.45}
@media (max-width:820px){.blog-toc .toc-grupos{grid-template-columns:1fr}.blog-toc{margin-top:32px;padding:0 16px}}
</style>"""


def construir(lang: str) -> None:
    f = os.path.join(ROOT, "blog.html" if lang == "en" else f"{lang}/blog.html")
    if not os.path.exists(f):
        return
    h = open(f, encoding="utf-8").read()
    posts = []
    for m in re.finditer(r'<a href="([^"]+)" class="post">([\s\S]*?)</a>', h):
        href, cuerpo = m.group(1), m.group(2)
        t = re.search(r'<div class="post-title">([\s\S]*?)</div>', cuerpo)
        d = re.search(r'<div class="post-desc">([\s\S]*?)</div>', cuerpo)
        if t:
            posts.append({"href": href, "titulo": limpio(t.group(1)), "desc": limpio(d.group(1)) if d else ""})
    titulo, intro, palabra, nombres = TXT[lang]
    grupos = {g: [p for p in posts if grupo(p["href"]) == g] for g in ORDEN}
    nav = "".join(f'<li><a href="#indice-{g}">{nombres[g]} <span>{len(grupos[g])}</span></a></li>'
                  for g in ORDEN if grupos[g])
    secciones = []
    for g in ORDEN:
        if not grupos[g]:
            continue
        partes = []
        for p in grupos[g]:
            linea = "<p>" + html.escape(resumen(p["desc"], lang)) + "</p>" if p["desc"] else ""
            partes.append('<li><a href="' + html.escape(p["href"]) + '">' + html.escape(p["titulo"]) + "</a>" + linea + "</li>")
        items = "".join(partes)
        secciones.append(f'<section id="indice-{g}" aria-labelledby="indice-{g}-t"><h3 id="indice-{g}-t">{nombres[g]} · {len(grupos[g])} {palabra}</h3><ol>{items}</ol></section>')
    bloque = (f'<!-- INDICE-BLOG -->\n  <div class="blog-toc" id="indice" role="navigation" aria-labelledby="indice-t">\n'
              f'    <h2 id="indice-t">{titulo}</h2>\n    <p class="toc-intro">{intro}</p>\n'
              f'    <ul class="toc-nav">{nav}</ul>\n    <div class="toc-grupos">{"".join(secciones)}</div>\n  </div>\n  <!-- /INDICE-BLOG -->\n')
    base = "https://glosx.app"
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": titulo,
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": base + p["href"], "name": p["titulo"]}
                              for i, p in enumerate([p for g in ORDEN for p in grupos[g]])]}
    bloque_ld = ('<!-- INDICE-BLOG-LD -->\n  <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False)
                 + '</script>\n  ' + CSS + '\n  <!-- /INDICE-BLOG-LD -->\n')
    h = re.sub(r"<!-- INDICE-BLOG -->[\s\S]*?<!-- /INDICE-BLOG -->\n?", "", h)
    h = re.sub(r"<!-- INDICE-BLOG-LD -->[\s\S]*?<!-- /INDICE-BLOG-LD -->\n?", "", h)
    assert '<main class="blog-grid">' in h, f
    h = h.replace('<main class="blog-grid">', bloque + '  <main class="blog-grid">', 1)
    h = h.replace("</head>", "  " + bloque_ld + "</head>", 1)
    open(f, "w", encoding="utf-8").write(h)
    print(f"/{lang}/blog.html: " + ", ".join(f"{g} {len(grupos[g])}" for g in ORDEN))


if __name__ == "__main__":
    for l in IDIOMAS:
        construir(l)
