"""Guía de viaje en tren por China (8 idiomas) y rutas de China sin las preguntas frecuentes repetidas (19-dic-2026).

En las 167 rutas de China, 5 preguntas frecuentes salen idénticas (pregunta y respuesta) en todas: pasaporte, clase de
asiento, maletas, comida, enchufes y wifi. Pasan a una guía por idioma (con su FAQPage) y salen de cada ruta (HTML y
JSON-LD). Las preguntas con datos de la ruta (duración, trenes, cómo reservar ese trayecto, antelación) se quedan.
Uso: python3 scripts/build-china-guide.py [--langs en,es] [--rutas a,b] [--dry]"""
import argparse, collections, glob, html as H, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
SLUG = {'en': 'china-train-guide', 'es': 'guia-tren-china', 'de': 'zug-reisefuehrer-china', 'fr': 'guide-train-chine',
        'it': 'guida-treni-cina', 'pt': 'guia-comboio-china', 'ja': 'china-train-guide', 'zh': 'china-train-guide'}
HUB = {l: (f'/{l}/china-trains/' if l in ('es', 'ja', 'zh') else '/china-trains/') for l in LANGS}
SHELL = 'beijing-shanghai'
TOP = ['beijing-shanghai', 'shanghai-hangzhou', 'shanghai-suzhou', 'shanghai-nanjing', 'beijing-xian', 'guangzhou-shenzhen',
       'chengdu-chongqing', 'beijing-tianjin', 'shanghai-beijing', 'xian-chengdu', 'guangzhou-guilin', 'shanghai-wuhan']
G = {
 'title': {'en': 'Traveling by Train in China: Complete Guide (High-Speed Trains)', 'es': 'Viajar en tren por China: guía completa (trenes de alta velocidad)',
           'de': 'Mit dem Zug durch China: der komplette Ratgeber (Hochgeschwindigkeitszüge)', 'fr': 'Voyager en train en Chine : le guide complet (trains à grande vitesse)',
           'it': 'Viaggiare in treno in Cina: la guida completa (treni ad alta velocità)', 'pt': 'Viajar de comboio na China: guia completo (comboios de alta velocidade)',
           'ja': '中国の鉄道旅行ガイド：高速鉄道の乗り方', 'zh': '中国火车出行完全指南（高铁）'},
 'h1': {'en': 'Traveling by train in China', 'es': 'Viajar en tren por China', 'de': 'Mit dem Zug durch China', 'fr': 'Voyager en train en Chine',
        'it': 'Viaggiare in treno in Cina', 'pt': 'Viajar de comboio na China', 'ja': '中国を鉄道で旅する', 'zh': '在中国乘火车出行'},
 'badge': {'en': 'Travel guide · China', 'es': 'Guía de viaje · China', 'de': 'Reiseratgeber · China', 'fr': 'Guide de voyage · Chine',
           'it': 'Guida di viaggio · Cina', 'pt': 'Guia de viagem · China', 'ja': '旅行ガイド · 中国', 'zh': '出行指南 · 中国'},
 'desc': {'en': 'What is the same on every high-speed train in China: passport checks, which seat class to choose, luggage, food and power on board.',
          'es': 'Lo que es igual en todos los trenes de alta velocidad de China: control del pasaporte, qué clase elegir, equipaje, comida y enchufes a bordo.',
          'de': 'Was in jedem Hochgeschwindigkeitszug in China gleich ist: Passkontrolle, welche Klasse du wählen solltest, Gepäck, Essen und Steckdosen an Bord.',
          'fr': 'Ce qui est identique dans tous les trains à grande vitesse en Chine : contrôle du passeport, quelle classe choisir, bagages, repas et prises à bord.',
          'it': 'Ciò che vale su ogni treno ad alta velocità in Cina: controllo del passaporto, quale classe scegliere, bagagli, cibo e prese a bordo.',
          'pt': 'O que é igual em todos os comboios de alta velocidade da China: controlo do passaporte, que classe escolher, bagagem, comida e tomadas a bordo.',
          'ja': '中国の高速鉄道のどの列車にも共通すること：パスポートの確認、座席クラスの選び方、荷物、車内の食事と電源。',
          'zh': '中国每趟高铁都通用的信息：护照核验、怎样选席别、行李、车上的餐饮和电源。'},
 'lead': {'en': 'These answers apply to every high-speed train in China. Each route guide keeps only what is specific to that trip: journey time, number of trains, stations and how to book it.',
          'es': 'Estas respuestas valen para cualquier tren de alta velocidad de China. Cada guía de ruta guarda solo lo propio de ese trayecto: duración, cantidad de trenes, estaciones y cómo reservarlo.',
          'de': 'Diese Antworten gelten für jeden Hochgeschwindigkeitszug in China. Jeder Streckenführer zeigt nur, was für diese Fahrt gilt: Fahrzeit, Anzahl der Züge, Bahnhöfe und wie man sie bucht.',
          'fr': 'Ces réponses valent pour tous les trains à grande vitesse en Chine. Chaque guide d’itinéraire ne garde que ce qui est propre à ce trajet : durée, nombre de trains, gares et réservation.',
          'it': 'Queste risposte valgono per ogni treno ad alta velocità in Cina. Ogni guida di percorso tiene solo ciò che riguarda quel viaggio: durata, numero di treni, stazioni e come prenotarlo.',
          'pt': 'Estas respostas valem para qualquer comboio de alta velocidade da China. Cada guia de rota mostra só o que é próprio desse trajeto: duração, número de comboios, estações e como reservar.',
          'ja': 'ここにある答えは、中国のどの高速鉄道にも当てはまります。各ルートのガイドには、その区間だけの情報（所要時間、本数、駅、予約方法）を載せています。',
          'zh': '以下回答适用于中国所有高铁。每条线路指南只保留该行程特有的信息：用时、车次数量、车站和预订方式。'},
 'route_link': {'en': 'Passport checks, seat classes, luggage, food and power on board are the same on every high-speed train: read our <a href="{url}">guide to traveling by train in China</a>.',
                'es': 'El control del pasaporte, las clases de asiento, el equipaje, la comida y los enchufes son iguales en todos los trenes de alta velocidad: lo tienes en nuestra <a href="{url}">guía para viajar en tren por China</a>.',
                'de': 'Passkontrolle, Sitzklassen, Gepäck, Essen und Steckdosen sind in jedem Hochgeschwindigkeitszug gleich: alles steht in unserem <a href="{url}">Ratgeber für Zugreisen in China</a>.',
                'fr': 'Le contrôle du passeport, les classes, les bagages, les repas et les prises sont les mêmes dans tous les trains à grande vitesse : tout est dans notre <a href="{url}">guide pour voyager en train en Chine</a>.',
                'it': 'Controllo del passaporto, classi, bagagli, cibo e prese sono uguali su ogni treno ad alta velocità: trovi tutto nella nostra <a href="{url}">guida per viaggiare in treno in Cina</a>.',
                'pt': 'O controlo do passaporte, as classes, a bagagem, a comida e as tomadas são iguais em todos os comboios de alta velocidade: está tudo no nosso <a href="{url}">guia para viajar de comboio na China</a>.',
                'ja': 'パスポートの確認、座席クラス、荷物、車内の食事と電源はどの高速鉄道でも同じです。詳しくは<a href="{url}">中国の鉄道旅行ガイド</a>をご覧ください。',
                'zh': '护照核验、席别、行李、车上餐饮和电源在所有高铁上都一样：详见我们的<a href="{url}">中国火车出行指南</a>。'},
 'routes_h2': {'en': 'Train routes in China', 'es': 'Rutas en tren por China', 'de': 'Zugstrecken in China', 'fr': 'Trajets en train en Chine',
               'it': 'Percorsi in treno in Cina', 'pt': 'Rotas de comboio na China', 'ja': '中国の鉄道ルート', 'zh': '中国火车线路'},
 'hub': {'en': 'See every route in our <a href="{hub}">China train guide</a>.', 'es': 'Todas las rutas están en nuestra <a href="{hub}">guía de trenes en China</a>.',
         'de': 'Alle Strecken findest du in unserem <a href="{hub}">Bahnführer für China</a>.', 'fr': 'Tous les trajets sont dans notre <a href="{hub}">guide du train en Chine</a>.',
         'it': 'Tutti i percorsi sono nella nostra <a href="{hub}">guida ai treni in Cina</a>.', 'pt': 'Todas as rotas estão no nosso <a href="{hub}">guia de comboios na China</a>.',
         'ja': 'すべてのルートは<a href="{hub}">中国の鉄道ガイド</a>にあります。', 'zh': '所有线路请见我们的<a href="{hub}">中国火车指南</a>。'},
 'crumb': {'en': ['Home', 'Trains in China'], 'es': ['Inicio', 'Trenes en China'], 'de': ['Startseite', 'Züge in China'], 'fr': ['Accueil', 'Trains en Chine'],
           'it': ['Home', 'Treni in Cina'], 'pt': ['Início', 'Comboios na China'], 'ja': ['ホーム', '中国の鉄道'], 'zh': ['首页', '中国火车']},
}
ITEM = re.compile(r'\s*<div class="faq-item"[^>]*>\s*<h3 class="faq-q">(.*?)</h3>\s*<p class="faq-a">(.*?)</p>\s*</div>', re.S)


def T(x): return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()
def gurl(l): return f'/{SLUG[l]}/' if l == 'en' else f'/{l}/{SLUG[l]}/'
def ppath(s, l): return os.path.join(ROOT, 'rutas', s, '' if l == 'en' else l, 'index.html')


def china_slugs():
    return sorted(os.path.basename(os.path.dirname(f)) for f in glob.glob(os.path.join(ROOT, 'rutas/*/index.html'))
                  if 'affiliate/klook-china-train' in open(f, encoding='utf8').read())


def general(l, slugs):
    c = collections.Counter(); sample = {}
    n = 0
    for s in slugs:
        h = open(ppath(s, l), encoding='utf8').read()
        m = re.search(r'<section class="faq">(.*?)</section>', h, re.S)
        if not m or 'class="tg-guide"' in m.group(1): continue
        n += 1
        for q, a in ITEM.findall(m.group(1)):
            k = (T(q), T(a)); c[k] += 1; sample.setdefault(k, (q.strip(), a.strip()))
    return [sample[k] for k, v in c.items() if v >= n * 0.5], n


def build_guide(l, qas):
    sh = open(ppath(SHELL, l), encoding='utf8').read()
    url = 'https://glosx.app' + gurl(l)
    title, desc = G['title'][l], G['desc'][l]
    body = ''.join(f'<h2>{q}</h2>\n    <p>{a}</p>\n    ' for q, a in qas)
    links = ''
    for s in TOP:
        p = ppath(s, l)
        if not os.path.exists(p): continue
        m = re.search(r'<h1[^>]*>([^<]+)', open(p, encoding='utf8').read())
        links += f'<a href="/rutas/{s}/{"" if l == "en" else l + "/"}" class="related-link">{m.group(1).strip().replace("→", "&rarr;")}</a>'
    main = (f'<main>\n    <p class="lead">{G["lead"][l]}</p>\n    {body}<div class="related-routes"><h2>{G["routes_h2"][l]}</h2><div class="related-grid">{links}</div></div>\n'
            f'    <p class="hub-link" style="font-size:14px;margin:16px 0 24px;">{G["hub"][l].format(hub=HUB[l])}</p>\n  </main>')
    h = re.sub(r'<main>.*?</main>', lambda m: main, sh, count=1, flags=re.S)
    h = re.sub(r'<title>.*?</title>', f'<title>{H.escape(title)}</title>', h, count=1, flags=re.S)
    for a in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        h = re.sub(rf'(<meta {a} content=")[^"]*', lambda m: m.group(1) + H.escape(desc), h)
    for a in ('property="og:title"', 'name="twitter:title"'):
        h = re.sub(rf'(<meta {a} content=")[^"]*', lambda m: m.group(1) + H.escape(title), h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, h)
    h = re.sub(r'<link rel="alternate" hreflang="([^"]+)" href="[^"]*" />',
               lambda m: f'<link rel="alternate" hreflang="{m.group(1)}" href="https://glosx.app{gurl({"zh-Hans": "zh", "x-default": "en"}.get(m.group(1), m.group(1)))}" />', h)
    h = re.sub(rf'/rutas/{SHELL}/(?:(de|es|fr|it|pt|ja|zh)/)?', lambda m: gurl(m.group(1) or 'en'), h)
    h = re.sub(r'<h1>.*?</h1>', f'<h1>{G["h1"][l]}</h1>', h, count=1, flags=re.S)
    h = re.sub(r'(<span class="badge">)[^<]*', lambda m: m.group(1) + G['badge'][l], h, count=1)
    h = re.sub(r'<p class="meta">.*?</p>', '', h, count=1, flags=re.S)
    h = re.sub(r'<!-- qh-bridge -->.*?</p>', '', h, count=1, flags=re.S)
    home = 'https://glosx.app/' + ('' if l == 'en' else l + '/')
    c1, c2 = G['crumb'][l]
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': c1, 'item': home},
                                                        {'@type': 'ListItem', 'position': 2, 'name': c2, 'item': 'https://glosx.app' + HUB[l]},
                                                        {'@type': 'ListItem', 'position': 3, 'name': G['h1'][l], 'item': url}]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': T(q), 'acceptedAnswer': {'@type': 'Answer', 'text': T(a)}} for q, a in qas]},
        {'@type': 'Article', 'headline': G['h1'][l], 'description': desc, 'inLanguage': l, 'url': url, 'dateModified': '2026-12-19',
         'author': {'@type': 'Organization', 'name': 'WoW Train', 'url': 'https://glosx.app/'}, 'publisher': {'@type': 'Organization', 'name': 'WoW Train', 'url': 'https://glosx.app/'}}]}
    h = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', '', h, flags=re.S)
    return h.replace('</head>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n</head>', 1)


def clean_route(h, l, qas):
    gen = {(T(q), T(a)) for q, a in qas}
    m = re.search(r'<section class="faq">(.*?)</section>', h, re.S)
    if not m or 'class="tg-guide"' in m.group(1): return h, 0
    inner = ITEM.sub(lambda x: '' if (T(x.group(1)), T(x.group(2))) in gen else x.group(0), m.group(1))
    inner = inner.rstrip() + f'\n      <p class="tg-guide" style="margin:14px 0 6px;padding:12px 16px;border:1px solid #e6e1da;border-radius:12px;background:#fff;line-height:1.5">{G["route_link"][l].format(url=gurl(l))}</p>\n    '
    h = h[:m.start(1)] + inner + h[m.end(1):]
    # JSON-LD: quitar las mismas preguntas del FAQPage
    def fixld(sm):
        try: j = json.loads(sm.group(1))
        except Exception: return sm.group(0)
        items = j.get('@graph', [j]) if isinstance(j, dict) else j
        ch = False
        for it in items:
            if isinstance(it, dict) and it.get('@type') == 'FAQPage':
                old = it['mainEntity']; it['mainEntity'] = [q for q in old if (q.get('name'), q.get('acceptedAnswer', {}).get('text')) not in gen]
                ch = ch or len(old) != len(it['mainEntity'])
        if not ch: return sm.group(0)
        sp = (',', ':') if '":"' in sm.group(1)[:200] else (', ', ': ')
        return '<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False, separators=sp) + '</script>'
    h = re.sub(r'<script type="application/ld\+json">(.*?)</script>', fixld, h, flags=re.S)
    return h, 1


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--langs', default=','.join(LANGS)); ap.add_argument('--rutas', default=''); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args(); slugs = china_slugs(); only = set(x for x in a.rutas.split(',') if x)
    for l in a.langs.split(','):
        qas, n = general(l, slugs)
        print(l, 'rutas', n, 'preguntas generales', len(qas))
        if not qas: continue
        g = build_guide(l, qas); gp = os.path.join(ROOT, gurl(l).strip('/'), 'index.html')
        if not a.dry: os.makedirs(os.path.dirname(gp), exist_ok=True); open(gp, 'w', encoding='utf8').write(g)
        k = 0
        for s in slugs:
            if only and s not in only: continue
            p = ppath(s, l); h = open(p, encoding='utf8').read(); h2, c = clean_route(h, l, qas)
            if c and h2 != h:
                k += 1
                if not a.dry: open(p, 'w', encoding='utf8').write(h2)
        print(l, 'guía', gurl(l), 'rutas cambiadas', k, '(dry)' if a.dry else '')


if __name__ == '__main__':
    main()
