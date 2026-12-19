"""Tarjeta de hotel en las rutas de Japón en alemán, portugués y chino que no la tenían (auditoría del 19-dic-2026).
Copia la tarjeta de la página en inglés de la misma ruta (mismo hotel, misma foto, mismos enlaces: Trip.com arriba y
Rakuten Travel abajo, con sus colores) y traduce los textos con las mismas frases que ya usan las rutas de Japón en
esos idiomas. Va justo antes de las preguntas frecuentes. Idempotente. Uso: python3 scripts/jp-hotel-cards-i18n.py [--dry]
"""
import glob, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DRY = '--dry' in sys.argv
H2 = {'de': 'Wo übernachten', 'pt': 'Onde ficar', 'zh': '住宿推荐'}
LOC = {'de': 'In der Nähe des Bahnhofs {C}', 'pt': 'Perto da estação de {C}', 'zh': '{C}站附近'}
TRIP = {'de': 'Hotels auf Trip.com ansehen →', 'pt': 'Ver hotéis no Trip.com →', 'zh': '在 Trip.com 查看酒店 →'}
RAK = {'de': 'Auf Rakuten Travel vergleichen →', 'pt': 'Comparar no Rakuten Travel →', 'zh': '在 Rakuten Travel 比较 →'}

n = 0
for en in sorted(glob.glob(os.path.join(ROOT, 'rutas/*/index.html'))):
    slug = en.split(os.sep)[-2]
    h = open(en, encoding='utf8').read()
    i = h.find('<div class="hotel-card">')
    if i < 0 or 'rakuten-hotel' not in h:
        continue
    j = h.find('</div>\n    </div>', i) + len('</div>\n    </div>')
    card = h[i:j]
    for lang in H2:
        p = os.path.join(ROOT, 'rutas', slug, lang, 'index.html')
        if not os.path.exists(p):
            continue
        t = open(p, encoding='utf8').read()
        if 'class="hotel-card">' in t or '<section class="faq">' not in t or '.hotel-card {' not in t:
            continue
        city = re.search(r'<h1[^>]*>([^<]+)', t).group(1).split('→')[-1].strip()
        c = re.sub(r'(hotel-card-location">)[^<]*', lambda m: m.group(1) + LOC[lang].format(C=city), card)
        c = c.replace('See hotels on Trip.com →', TRIP[lang]).replace('Compare on Rakuten Travel →', RAK[lang])
        c = c.replace(f"_{slug}_en'", f"_{slug}_{lang}'")
        if TRIP[lang] not in c or RAK[lang] not in c or 'See hotels' in c:
            print('texto sin traducir', p); continue
        k = t.find('<section class="faq">')
        t = t[:k] + f'<h2>{H2[lang]}</h2>\n    ' + c + '\n\n    ' + t[k:]
        n += 1
        if not DRY:
            open(p, 'w', encoding='utf8').write(t)
print('tarjetas nuevas:', n, '(dry)' if DRY else '')
