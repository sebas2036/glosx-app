"""Guía de viaje en tren por país + rutas sin el bloque repetido (auditoría SEO del 19-dic-2026).

Problema medido: la «Guía para tu viaje» de cada ruta repite las mismas frases en todas las rutas del país
(en EE. UU. 484 de 1.150 palabras en Nueva York–Boston). Una frase es GENERAL si sale exactamente igual (números incluidos)
en la mitad o más de las rutas del mismo país, operador e idioma; si no, es PROPIA de la ruta.

- Las frases generales pasan a una página por país e idioma (con sus fuentes oficiales, tal cual estaban).
- En cada ruta queda solo lo propio (tren más rápido, Acela, vagón silencioso, mascotas según la duración, frases
  con la ciudad de destino) y una línea con enlace a la guía del país.

Uso:  python3 scripts/build-country-guides.py us --langs en,es --rutas new-york-boston [--dry]
      python3 scripts/build-country-guides.py us            (todas las rutas y los 8 idiomas)
"""
import argparse, collections, html as H, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
TG_RE = re.compile(r'(?:<!-- traveler-guide:start -->)?<style>\.tg\{.*?</section>(?:<!-- traveler-guide:end -->)?', re.S)

GUIDE = {
  'us': {
    'slug': {'en': 'usa-train-guide', 'es': 'guia-tren-eeuu', 'de': 'zug-reisefuehrer-usa', 'fr': 'guide-train-etats-unis',
             'it': 'guida-treni-stati-uniti', 'pt': 'guia-comboio-eua', 'ja': 'usa-train-guide', 'zh': 'usa-train-guide'},
    'hero': '/assets/img/ciudades/new-york.webp',
    'title': {'en': 'Traveling by Train in the United States: Complete Guide (Amtrak and Brightline)',
              'es': 'Viajar en tren por Estados Unidos: guía completa (Amtrak y Brightline)',
              'de': 'Mit dem Zug durch die USA: der komplette Ratgeber (Amtrak und Brightline)',
              'fr': 'Voyager en train aux États-Unis : le guide complet (Amtrak et Brightline)',
              'it': 'Viaggiare in treno negli Stati Uniti: la guida completa (Amtrak e Brightline)',
              'pt': 'Viajar de comboio nos Estados Unidos: guia completo (Amtrak e Brightline)',
              'ja': 'アメリカの鉄道旅行ガイド：Amtrak と Brightline の乗り方',
              'zh': '美国火车出行完全指南（Amtrak 与 Brightline）'},
    'h1': {'en': 'Traveling by train in the United States', 'es': 'Viajar en tren por Estados Unidos',
           'de': 'Mit dem Zug durch die USA', 'fr': 'Voyager en train aux États-Unis', 'it': 'Viaggiare in treno negli Stati Uniti',
           'pt': 'Viajar de comboio nos Estados Unidos', 'ja': 'アメリカを鉄道で旅する', 'zh': '在美国乘火车出行'},
    'badge': {'en': 'Travel guide · United States', 'es': 'Guía de viaje · Estados Unidos', 'de': 'Reiseratgeber · USA',
              'fr': 'Guide de voyage · États-Unis', 'it': 'Guida di viaggio · Stati Uniti', 'pt': 'Guia de viagem · Estados Unidos',
              'ja': '旅行ガイド · アメリカ', 'zh': '出行指南 · 美国'},
    'desc': {'en': 'What is the same on every Amtrak and Brightline trip: when to get to the station, ID, luggage, children, pets, safety numbers, refunds and useful phrases. From official sources.',
             'es': 'Lo que es igual en todos los viajes de Amtrak y Brightline: cuándo llegar a la estación, documentos, equipaje, niños, mascotas, teléfonos de seguridad, reembolsos y frases útiles. Con fuentes oficiales.',
             'de': 'Was bei jeder Fahrt mit Amtrak und Brightline gleich ist: wann du am Bahnhof sein solltest, Ausweis, Gepäck, Kinder, Haustiere, Notrufnummern, Erstattungen und nützliche Sätze. Nach offiziellen Quellen.',
             'fr': 'Ce qui est identique sur tous les trajets Amtrak et Brightline : quand arriver en gare, pièce d’identité, bagages, enfants, animaux, numéros de sécurité, remboursements et phrases utiles. D’après les sources officielles.',
             'it': 'Ciò che vale per ogni viaggio con Amtrak e Brightline: quando arrivare in stazione, documenti, bagagli, bambini, animali, numeri di sicurezza, rimborsi e frasi utili. Da fonti ufficiali.',
             'pt': 'O que é igual em todas as viagens da Amtrak e da Brightline: quando chegar à estação, documentos, bagagem, crianças, animais, números de segurança, reembolsos e frases úteis. Com fontes oficiais.',
             'ja': 'Amtrak と Brightline のどの列車にも共通すること：駅に着く時間、身分証明書、荷物、子ども、ペット、緊急連絡先、払い戻し、役に立つフレーズ。公式情報にもとづいています。',
             'zh': 'Amtrak 和 Brightline 每趟列车都通用的规定：何时到站、证件、行李、儿童、宠物、安全求助电话、退款和实用短语。信息来自官方来源。'},
    'lead': {'en': 'These rules apply to every train trip in the United States. Each route guide keeps only what is specific to that train: journey time, number of trains, services on board.',
             'es': 'Estas normas valen para cualquier viaje en tren por Estados Unidos. Cada guía de ruta guarda solo lo propio de ese tren: duración, cantidad de trenes y servicios a bordo.',
             'de': 'Diese Regeln gelten für jede Zugfahrt in den USA. Jeder Streckenführer zeigt nur, was für diesen Zug gilt: Fahrzeit, Anzahl der Züge, Service an Bord.',
             'fr': 'Ces règles valent pour tous les trajets en train aux États-Unis. Chaque guide d’itinéraire ne garde que ce qui est propre à ce train : durée, nombre de trains, services à bord.',
             'it': 'Queste regole valgono per ogni viaggio in treno negli Stati Uniti. Ogni guida di percorso tiene solo ciò che riguarda quel treno: durata, numero di treni, servizi a bordo.',
             'pt': 'Estas regras valem para qualquer viagem de comboio nos Estados Unidos. Cada guia de rota mostra só o que é próprio desse comboio: duração, número de comboios e serviços a bordo.',
             'ja': 'ここにある決まりは、アメリカのどの列車の旅にも当てはまります。各ルートのガイドには、その列車だけの情報（所要時間、本数、車内サービス）を載せています。',
             'zh': '以下规定适用于美国所有火车行程。每条线路指南只保留该列车特有的信息：行程时间、车次数量和车上服务。'},
    'op_title': {'Amtrak': {l: 'Amtrak' for l in ('en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh')},
                 'Brightline': {'en': 'Brightline (Florida)', 'es': 'Brightline (Florida)', 'de': 'Brightline (Florida)', 'fr': 'Brightline (Floride)',
                                'it': 'Brightline (Florida)', 'pt': 'Brightline (Flórida)', 'ja': 'Brightline（フロリダ）', 'zh': 'Brightline（佛罗里达）'}},
    'op_anchor': {'Amtrak': 'amtrak', 'Brightline': 'brightline'},
    'route_h2': {'en': 'Good to know for this route', 'es': 'Lo que conviene saber de esta ruta', 'de': 'Gut zu wissen für diese Strecke',
                 'fr': 'Bon à savoir pour ce trajet', 'it': 'Da sapere su questo percorso', 'pt': 'O que convém saber desta rota',
                 'ja': 'このルートで知っておきたいこと', 'zh': '这条线路的实用信息'},
    'route_link': {'en': 'Getting to the station, ID, luggage, children, safety and refunds work the same on every {op} trip: read our <a href="{url}">guide to traveling by train in the United States</a>.',
                   'es': 'Llegar a la estación, documentos, equipaje, niños, seguridad y reembolsos funcionan igual en todos los viajes de {op}: lo tienes en nuestra <a href="{url}">guía para viajar en tren por Estados Unidos</a>.',
                   'de': 'Ankunft am Bahnhof, Ausweis, Gepäck, Kinder, Sicherheit und Erstattungen sind bei jeder Fahrt mit {op} gleich: alles steht in unserem <a href="{url}">Ratgeber für Zugreisen in den USA</a>.',
                   'fr': 'Arrivée en gare, pièce d’identité, bagages, enfants, sécurité et remboursements fonctionnent de la même façon sur tous les trajets {op} : tout est dans notre <a href="{url}">guide pour voyager en train aux États-Unis</a>.',
                   'it': 'Arrivo in stazione, documenti, bagagli, bambini, sicurezza e rimborsi funzionano allo stesso modo su ogni viaggio {op}: trovi tutto nella nostra <a href="{url}">guida per viaggiare in treno negli Stati Uniti</a>.',
                   'pt': 'Chegada à estação, documentos, bagagem, crianças, segurança e reembolsos funcionam da mesma forma em todas as viagens da {op}: está tudo no nosso <a href="{url}">guia para viajar de comboio nos Estados Unidos</a>.',
                   'ja': '駅に着く時間、身分証明書、荷物、子ども、安全、払い戻しは {op} のどの列車でも同じです。詳しくは<a href="{url}">アメリカの鉄道旅行ガイド</a>をご覧ください。',
                   'zh': '到站时间、证件、行李、儿童、安全和退款在所有 {op} 列车上都一样：详见我们的<a href="{url}">美国火车出行指南</a>。'},
    'routes_h2': {'en': 'Train routes in the United States', 'es': 'Rutas en tren por Estados Unidos', 'de': 'Zugstrecken in den USA',
                  'fr': 'Trajets en train aux États-Unis', 'it': 'Percorsi in treno negli Stati Uniti', 'pt': 'Rotas de comboio nos Estados Unidos',
                  'ja': 'アメリカの鉄道ルート', 'zh': '美国火车线路'},
    'hub': {'en': 'See every route in our <a href="{hub}">United States train guide</a>.',
            'es': 'Todas las rutas están en nuestra <a href="{hub}">guía de trenes en Estados Unidos</a>.',
            'de': 'Alle Strecken findest du in unserem <a href="{hub}">Bahnführer für die USA</a>.',
            'fr': 'Tous les trajets sont dans notre <a href="{hub}">guide du train aux États-Unis</a>.',
            'it': 'Tutti i percorsi sono nella nostra <a href="{hub}">guida ai treni negli Stati Uniti</a>.',
            'pt': 'Todas as rotas estão no nosso <a href="{hub}">guia de comboios nos Estados Unidos</a>.',
            'ja': 'すべてのルートは<a href="{hub}">アメリカの鉄道ガイド</a>にあります。',
            'zh': '所有线路请见我们的<a href="{hub}">美国火车指南</a>。'},
    'hub_url': {l: ('/usa-trains/' if l == 'en' else f'/{l}/usa-trains/') for l in ('en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh')},
    'crumb': {'en': ['Home', 'Trains in the United States'], 'es': ['Inicio', 'Trenes en Estados Unidos'], 'de': ['Startseite', 'Züge in den USA'],
              'fr': ['Accueil', 'Trains aux États-Unis'], 'it': ['Home', 'Treni negli Stati Uniti'], 'pt': ['Início', 'Comboios nos Estados Unidos'],
              'ja': ['ホーム', 'アメリカの鉄道'], 'zh': ['首页', '美国火车']},
  },
  'jp': {
    'slug': {'en': 'japan-train-guide', 'es': 'guia-tren-japon', 'de': 'zug-reisefuehrer-japan', 'fr': 'guide-train-japon',
             'it': 'guida-treni-giappone', 'pt': 'guia-comboio-japao', 'ja': 'japan-train-guide', 'zh': 'japan-train-guide'},
    'shell': 'tokyo-kyoto',
    'hero': 'https://images.pexels.com/photos/23345456/pexels-photo-23345456.jpeg?auto=compress&cs=tinysrgb&w=1600',
    'top': ['tokyo-kyoto', 'tokyo-osaka', 'osaka-kyoto', 'tokyo-hiroshima', 'narita-tokyo', 'shinjuku-kawaguchiko', 'tokyo-kanazawa',
            'osaka-hiroshima', 'kyoto-nagoya', 'tokyo-nagano', 'osaka-fukuoka', 'tokyo-sendai'],
    'title': {'en': 'Traveling by Train in Japan: Complete Guide (Shinkansen and JR)',
              'es': 'Viajar en tren por Japón: guía completa (Shinkansen y JR)',
              'de': 'Mit dem Zug durch Japan: der komplette Ratgeber (Shinkansen und JR)',
              'fr': 'Voyager en train au Japon : le guide complet (Shinkansen et JR)',
              'it': 'Viaggiare in treno in Giappone: la guida completa (Shinkansen e JR)',
              'pt': 'Viajar de comboio no Japão: guia completo (Shinkansen e JR)',
              'ja': '日本の鉄道旅行ガイド：新幹線とJRの乗り方', 'zh': '日本火车出行完全指南（新干线与 JR）'},
    'h1': {'en': 'Traveling by train in Japan', 'es': 'Viajar en tren por Japón', 'de': 'Mit dem Zug durch Japan',
           'fr': 'Voyager en train au Japon', 'it': 'Viaggiare in treno in Giappone', 'pt': 'Viajar de comboio no Japão',
           'ja': '日本を鉄道で旅する', 'zh': '在日本乘火车出行'},
    'badge': {'en': 'Travel guide · Japan', 'es': 'Guía de viaje · Japón', 'de': 'Reiseratgeber · Japan', 'fr': 'Guide de voyage · Japon',
              'it': 'Guida di viaggio · Giappone', 'pt': 'Guia de viagem · Japão', 'ja': '旅行ガイド · 日本', 'zh': '出行指南 · 日本'},
    'desc': {'en': 'What is the same on every JR and Shinkansen trip: punctuality, platform markings, luggage rules, seat reservations, train manners, the Japan Visitor Hotline and useful phrases. From JR and JNTO official pages.',
             'es': 'Lo que es igual en todos los viajes en JR y Shinkansen: puntualidad, marcas del andén, normas de equipaje, reservas de asiento, costumbres a bordo, la línea de ayuda para visitantes y frases útiles. Con fuentes oficiales de JR y JNTO.',
             'de': 'Was bei jeder Fahrt mit JR und Shinkansen gleich ist: Pünktlichkeit, Markierungen am Bahnsteig, Gepäckregeln, Sitzplatzreservierung, Verhalten im Zug, die Japan Visitor Hotline und nützliche Sätze. Nach offiziellen Seiten von JR und JNTO.',
             'fr': 'Ce qui est identique sur tous les trajets JR et Shinkansen : ponctualité, marquages sur le quai, règles pour les bagages, réservation de siège, savoir-vivre à bord, la Japan Visitor Hotline et phrases utiles. D’après les pages officielles de JR et de la JNTO.',
             'it': 'Ciò che vale per ogni viaggio con JR e Shinkansen: puntualità, segnaletica sul binario, regole per i bagagli, prenotazione del posto, buone maniere a bordo, la Japan Visitor Hotline e frasi utili. Dalle pagine ufficiali di JR e JNTO.',
             'pt': 'O que é igual em todas as viagens de JR e Shinkansen: pontualidade, marcações na plataforma, regras de bagagem, reserva de lugar, regras de comportamento a bordo, a Japan Visitor Hotline e frases úteis. Com páginas oficiais da JR e da JNTO.',
             'ja': 'JR と新幹線のどの列車にも共通すること：時間の正確さ、ホームの乗車位置、荷物のルール、座席の予約、車内のマナー、訪日外国人向けホットライン、役に立つフレーズ。JR と JNTO の公式情報にもとづいています。',
             'zh': 'JR 和新干线每趟列车都通用的规定：准点、站台标记、行李规定、座位预订、车上礼仪、访日旅客热线和实用短语。信息来自 JR 和日本国家旅游局官方网页。'},
    'lead': {'en': 'These rules apply to every JR and Shinkansen trip in Japan. Each route guide keeps only what is specific to that train: journey time, train names, luggage rules for that line.',
             'es': 'Estas normas valen para cualquier viaje en JR y Shinkansen por Japón. Cada guía de ruta guarda solo lo propio de ese tren: duración, nombres de los trenes y reglas de equipaje de esa línea.',
             'de': 'Diese Regeln gelten für jede Fahrt mit JR und Shinkansen in Japan. Jeder Streckenführer zeigt nur, was für diesen Zug gilt: Fahrzeit, Zugnamen und Gepäckregeln dieser Linie.',
             'fr': 'Ces règles valent pour tous les trajets JR et Shinkansen au Japon. Chaque guide d’itinéraire ne garde que ce qui est propre à ce train : durée, noms des trains et règles de bagages de cette ligne.',
             'it': 'Queste regole valgono per ogni viaggio con JR e Shinkansen in Giappone. Ogni guida di percorso tiene solo ciò che riguarda quel treno: durata, nomi dei treni e regole per i bagagli di quella linea.',
             'pt': 'Estas regras valem para qualquer viagem de JR e Shinkansen no Japão. Cada guia de rota mostra só o que é próprio desse comboio: duração, nomes dos comboios e regras de bagagem dessa linha.',
             'ja': 'ここにある決まりは、日本の JR と新幹線のどの旅にも当てはまります。各ルートのガイドには、その列車だけの情報（所要時間、列車名、その路線の荷物のルール）を載せています。',
             'zh': '以下规定适用于日本所有 JR 和新干线行程。每条线路指南只保留该列车特有的信息：行程时间、车次名称和该线路的行李规定。'},
    'op_title': {}, 'op_anchor': {'JR': 'jr'},
    'route_h2': {'en': 'Good to know for this route', 'es': 'Lo que conviene saber de esta ruta', 'de': 'Gut zu wissen für diese Strecke',
                 'fr': 'Bon à savoir pour ce trajet', 'it': 'Da sapere su questo percorso', 'pt': 'O que convém saber desta rota',
                 'ja': 'このルートで知っておきたいこと', 'zh': '这条线路的实用信息'},
    'route_link': {'en': 'Platform manners, luggage on JR trains, the visitor hotline and useful phrases are the same on every trip: read our <a href="{url}">guide to traveling by train in Japan</a>.',
                   'es': 'Las costumbres en el andén, el equipaje en los trenes de JR, la línea de ayuda para visitantes y las frases útiles son iguales en todos los viajes: lo tienes en nuestra <a href="{url}">guía para viajar en tren por Japón</a>.',
                   'de': 'Verhalten am Bahnsteig, Gepäck in JR-Zügen, die Hotline für Besucher und nützliche Sätze sind bei jeder Fahrt gleich: alles steht in unserem <a href="{url}">Ratgeber für Zugreisen in Japan</a>.',
                   'fr': 'Le savoir-vivre sur le quai, les bagages dans les trains JR, la ligne d’aide pour les visiteurs et les phrases utiles sont les mêmes sur tous les trajets : tout est dans notre <a href="{url}">guide pour voyager en train au Japon</a>.',
                   'it': 'Le buone maniere sul binario, i bagagli sui treni JR, la linea di assistenza per i visitatori e le frasi utili sono uguali in ogni viaggio: trovi tutto nella nostra <a href="{url}">guida per viaggiare in treno in Giappone</a>.',
                   'pt': 'As regras na plataforma, a bagagem nos comboios da JR, a linha de apoio aos visitantes e as frases úteis são iguais em todas as viagens: está tudo no nosso <a href="{url}">guia para viajar de comboio no Japão</a>.',
                   'ja': 'ホームでのマナー、JR の荷物のルール、訪日外国人向けホットライン、役に立つフレーズはどの列車でも同じです。詳しくは<a href="{url}">日本の鉄道旅行ガイド</a>をご覧ください。',
                   'zh': '站台礼仪、JR 列车的行李规定、访日旅客热线和实用短语在所有行程中都一样：详见我们的<a href="{url}">日本火车出行指南</a>。'},
    'routes_h2': {'en': 'Train routes in Japan', 'es': 'Rutas en tren por Japón', 'de': 'Zugstrecken in Japan', 'fr': 'Trajets en train au Japon',
                  'it': 'Percorsi in treno in Giappone', 'pt': 'Rotas de comboio no Japão', 'ja': '日本の鉄道ルート', 'zh': '日本火车线路'},
    'hub': {'en': 'See every route and the fastest journey times in our <a href="{hub}">Japan train guide</a>.',
            'es': 'Todas las rutas y los tiempos más rápidos están en nuestra <a href="{hub}">guía de trenes en Japón</a>.',
            'de': 'Alle Strecken und die schnellsten Fahrzeiten findest du in unserem <a href="{hub}">Bahnführer für Japan</a>.',
            'fr': 'Tous les trajets et les temps de parcours les plus rapides sont dans notre <a href="{hub}">guide du train au Japon</a>.',
            'it': 'Tutti i percorsi e i tempi più rapidi sono nella nostra <a href="{hub}">guida ai treni in Giappone</a>.',
            'pt': 'Todas as rotas e os tempos mais rápidos estão no nosso <a href="{hub}">guia de comboios no Japão</a>.',
            'ja': 'すべてのルートと最速の所要時間は<a href="{hub}">日本の鉄道ガイド</a>にあります。',
            'zh': '所有线路和最快行程时间请见我们的<a href="{hub}">日本火车指南</a>。'},
    'hub_url': {l: ('/blog-japan-train-guide.html' if l == 'en' else f'/{l}/blog-japan-train-guide.html') for l in ('en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh')},
    'crumb': {'en': ['Home', 'Trains in Japan'], 'es': ['Inicio', 'Trenes en Japón'], 'de': ['Startseite', 'Züge in Japan'],
              'fr': ['Accueil', 'Trains au Japon'], 'it': ['Home', 'Treni in Giappone'], 'pt': ['Início', 'Comboios no Japão'],
              'ja': ['ホーム', '日本の鉄道'], 'zh': ['首页', '日本火车']},
  },
}


def page_path(slug, lang):
    return os.path.join(ROOT, 'rutas', slug, '' if lang == 'en' else lang, 'index.html')


def guide_url(cc, lang):
    s = GUIDE[cc]['slug'][lang]
    return f'/{s}/' if lang == 'en' else f'/{lang}/{s}/'


def norm(t):
    # texto exacto (con números): una frase con datos de la ruta nunca coincide con la de otra ruta
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()


def parse_tg(sec):
    """Bloques en orden: ('h2'|'h3', html) para títulos, ('li', html, en_frases) para cada punto, ('src', html), ('lead', html)."""
    out = []
    phr = False
    for m in re.finditer(r'<(h2|h3)[^>]*>(.*?)</\1>|<p class="tg-lead">(.*?)</p>|<p class="tg-src">(.*?)</p>|<p><strong>(.*?)</strong></p>|<ul class="tg-phr">|</ul>|<li>(.*?)</li>', sec, re.S):
        g = m.group(0)
        if m.group(1): out.append((m.group(1), m.group(2))); phr = False
        elif m.group(3) is not None: out.append(('lead', m.group(3)))
        elif m.group(4) is not None: out.append(('src', m.group(4)))
        elif m.group(5) is not None: out.append(('phr_title', m.group(5)))
        elif g.startswith('<ul class="tg-phr"'): phr = True
        elif g == '</ul>': phr = False
        else: out.append(('li', m.group(6), phr))
    return out


def load_group(cc):
    if cc == 'jp':
        return {os.path.basename(os.path.dirname(f)): 'JR' for f in sorted(__import__('glob').glob(os.path.join(ROOT, 'rutas/*/index.html')))
                if 'affiliate/klook-train' in open(f, encoding='utf8').read()}
    routes = json.load(open(os.path.join(ROOT, 'scripts/data/us-routes.json'), encoding='utf8'))['routes']
    return {s: ('Amtrak' if r['operator'].startswith('Amtrak') else r['operator']) for s, r in routes.items()}


def classify(cc, lang, ops):
    """Frecuencia de cada frase (normalizada) por operador. Devuelve general[op] = set(normalizadas) y ejemplo html."""
    freq = collections.defaultdict(collections.Counter); n = collections.Counter(); sample = collections.defaultdict(dict)
    order = collections.defaultdict(list)
    for slug, op in ops.items():
        p = page_path(slug, lang)
        if not os.path.exists(p): continue
        txt = open(p, encoding='utf8').read()
        m = TG_RE.search(txt)
        if not m or 'class="tg-guide"' in txt: continue  # ya convertida: no sirve para clasificar
        n[op] += 1
        head = None
        seen = set()
        for b in parse_tg(m.group(0)):
            if b[0] in ('h2', 'h3'): head = b[1]; continue
            if b[0] != 'li': continue
            k = norm(b[1])
            if k in seen: continue
            seen.add(k); freq[op][k] += 1
            if k not in sample[op]:
                sample[op][k] = (head, b[1], b[2]); order[op].append(k)
    general = {op: {k for k, c in freq[op].items() if n[op] >= 5 and c / n[op] >= 0.5} for op in freq}
    return general, sample, order, n


def route_section(cc, lang, sec, op, general, src_html):
    G = GUIDE[cc]
    keep, phr = [], []
    for b in parse_tg(sec):
        if b[0] != 'li': continue
        if norm(b[1]) in general.get(op, set()): continue
        (phr if b[2] else keep).append(b[1])
    url = guide_url(cc, lang) + '#' + G['op_anchor'].get(op, 'amtrak')
    body = ''.join(f'<li>{x}</li>' for x in keep)
    ph = ''.join(f'<li>{x}</li>' for x in phr)
    s = f'<section class="tg" id="guia-viajero"><h2>{G["route_h2"][lang]}</h2>'
    if body: s += f'<ul>{body}</ul>'
    if ph: s += f'<ul class="tg-phr">{ph}</ul>'
    s += f'<p class="tg-guide">{G["route_link"][lang].format(op=op, url=url)}</p>'
    if src_html: s += f'<p class="tg-src">{src_html}</p>'
    return s + '</section>'


TG_CSS = ('<style>.tg{margin:28px 0}.tg ul{margin:0;padding-left:18px}.tg li{margin:0 0 6px;line-height:1.5}'
          '.tg ul.tg-phr{padding-left:0;display:grid;gap:8px;margin:8px 0 14px}.tg-phr li{list-style:none;margin:0;padding:10px 14px;background:#f6f3ef;border-radius:10px}'
          '.tg-phr b{display:block;font-weight:600}.tg-phr i{display:block;font-style:normal;color:#55565f;font-size:14px}.tg-phr span{color:#55565f;font-size:15px}'
          '.tg-guide{margin:14px 0 6px;padding:12px 16px;border:1px solid #e6e1da;border-radius:12px;background:#fff;line-height:1.5}'
          '.tg-guide a{color:#C10016;font-weight:600}.tg-src{font-size:13px;color:#55565f}</style>')


def build_guide(cc, lang, ops, general, sample, order, n, shell_slug):
    G = GUIDE[cc]
    shell = open(page_path(shell_slug, lang), encoding='utf8').read()
    url = 'https://glosx.app' + guide_url(cc, lang)
    title, desc = G['title'][lang], G['desc'][lang]
    # contenido: por operador, en el orden original de los títulos
    parts = []
    srcs = []
    for op in sorted(general, key=lambda o: -n[o]):
        if not general[op]: continue
        if len([o for o in general if general[o]]) > 1:
            parts.append(f'<h2 id="{G["op_anchor"].get(op, op.lower())}">{G["op_title"].get(op, {}).get(lang, op)}</h2>')
        else:
            parts.append(f'<span id="{G["op_anchor"].get(op, op.lower())}"></span>')
        byhead = collections.OrderedDict()
        for k in order[op]:
            if k not in general[op]: continue
            head, li, isphr = sample[op][k]
            byhead.setdefault((head, isphr), []).append(li)
        printed = set()
        for (head, isphr), lis in byhead.items():
            if head and head not in printed:
                parts.append(f'<h3>{head}</h3>'); printed.add(head)
            parts.append(f'<ul{" class=\"tg-phr\"" if isphr else ""}>' + ''.join(f'<li>{x}</li>' for x in lis) + '</ul>')
        # fuentes del operador (de una ruta del grupo)
        for slug, o in ops.items():
            if o != op or not os.path.exists(page_path(slug, lang)): continue
            m = TG_RE.search(open(page_path(slug, lang), encoding='utf8').read())
            if m:
                s = [b[1] for b in parse_tg(m.group(0)) if b[0] == 'src']
                if s: parts.append(f'<p class="tg-src">{s[0]}</p>'); break
    # enlaces a las rutas con más demanda (score del archivo de datos)
    if G.get('top'):
        top = [(s, {'from': s, 'to': ''}) for s in G['top']]
    else:
        routes = json.load(open(os.path.join(ROOT, 'scripts/data/us-routes.json'), encoding='utf8'))['routes']
        top = sorted(routes.items(), key=lambda x: -x[1]['score'])[:12]
    def rname(s, r):
        m = re.search(r'train-segment-title">([^<]+)<', open(page_path(s, lang), encoding='utf8').read())
        return m.group(1).strip().replace('→', '&rarr;') if m else f'{r["from"]} &rarr; {r["to"]}'
    links = ''.join(f'<a href="/rutas/{s}/{"" if lang == "en" else lang + "/"}" class="related-link">{rname(s, r)}</a>' for s, r in top)
    main = (f'<main>\n    <p class="lead">{G["lead"][lang]}</p>\n    {TG_CSS}<section class="tg">' + '\n'.join(p for p in parts if p) +
            f'</section>\n    <div class="related-routes"><h2>{G["routes_h2"][lang]}</h2><div class="related-grid">{links}</div></div>\n'
            f'    <p class="hub-link" style="font-size:14px;margin:16px 0 24px;">{G["hub"][lang].format(hub=G["hub_url"][lang])}</p>\n  </main>')
    h = shell
    h = re.sub(r'<main>.*?</main>', lambda m: main, h, count=1, flags=re.S)
    h = re.sub(r'<title>.*?</title>', f'<title>{H.escape(title)}</title>', h, count=1, flags=re.S)
    for a in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        h = re.sub(rf'(<meta {a} content=")[^"]*', lambda m: m.group(1) + H.escape(desc), h)
    for a in ('property="og:title"', 'name="twitter:title"'):
        h = re.sub(rf'(<meta {a} content=")[^"]*', lambda m: m.group(1) + H.escape(title), h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, h)
    def alt(m):
        lg = m.group(1); l2 = {'zh-Hans': 'zh', 'x-default': 'en'}.get(lg, lg)
        return f'<link rel="alternate" hreflang="{lg}" href="https://glosx.app{guide_url(cc, l2)}" />'
    h = re.sub(r'<link rel="alternate" hreflang="([^"]+)" href="[^"]*" />', alt, h)
    # selector de idioma y enlaces de la ruta modelo -> guía
    h = re.sub(rf'/rutas/{shell_slug}/(?:(de|es|fr|it|pt|ja|zh)/)?', lambda m: guide_url(cc, m.group(1) or 'en'), h)
    h = re.sub(r'<h1>.*?</h1>', f'<h1>{G["h1"][lang]}</h1>', h, count=1, flags=re.S)
    h = re.sub(r'(<span class="badge">)[^<]*', lambda m: m.group(1) + G['badge'][lang], h, count=1)
    h = re.sub(r'(\.route-hero \{[^}]*?)url\([^)]*\)', lambda m: m.group(1) + f"url('{G['hero']}')", h, count=1)
    if G['hero'].startswith('/'):
        h = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*', lambda m: m.group(1) + 'https://glosx.app' + G['hero'], h)
    # JSON-LD propio de la guía
    c1, c2 = G['crumb'][lang]
    home = 'https://glosx.app/' + ('' if lang == 'en' else lang + '/')
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': c1, 'item': home},
            {'@type': 'ListItem', 'position': 2, 'name': c2, 'item': 'https://glosx.app' + G['hub_url'][lang]},
            {'@type': 'ListItem', 'position': 3, 'name': G['h1'][lang], 'item': url}]},
        {'@type': 'Article', 'headline': G['h1'][lang], 'description': desc, 'inLanguage': lang, 'url': url,
         'dateModified': '2026-12-19', 'author': {'@type': 'Organization', 'name': 'WoW Train', 'url': 'https://glosx.app/'},
         'publisher': {'@type': 'Organization', 'name': 'WoW Train', 'url': 'https://glosx.app/'}}]}
    h = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', '', h, flags=re.S)
    h = h.replace('</head>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n</head>', 1)
    # fuera lo que es propio de la ruta modelo
    h = re.sub(r'<!-- qh-bridge -->.*?</p>', '', h, count=1, flags=re.S)
    h = re.sub(r'<p class="meta">.*?</p>', '', h, count=1, flags=re.S)
    return h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cc'); ap.add_argument('--langs', default=','.join(LANGS)); ap.add_argument('--rutas', default='')
    ap.add_argument('--shell', default=''); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    ops = load_group(a.cc)
    only = set(x for x in a.rutas.split(',') if x)
    for lang in a.langs.split(','):
        general, sample, order, n = classify(a.cc, lang, ops)
        print(lang, 'rutas por operador', dict(n), 'frases generales', {o: len(g) for o, g in general.items()})
        g = build_guide(a.cc, lang, ops, general, sample, order, n, a.shell or GUIDE[a.cc].get('shell', 'new-york-boston'))
        gp = os.path.join(ROOT, guide_url(a.cc, lang).strip('/'), 'index.html')
        if not a.dry:
            os.makedirs(os.path.dirname(gp), exist_ok=True); open(gp, 'w', encoding='utf8').write(g)
        changed = 0
        for slug, op in ops.items():
            if only and slug not in only: continue
            p = page_path(slug, lang)
            if not os.path.exists(p): continue
            h = open(p, encoding='utf8').read()
            m = TG_RE.search(h)
            if not m or 'class="tg-guide"' in h: continue
            src = [b[1] for b in parse_tg(m.group(0)) if b[0] == 'src']
            new = TG_CSS + route_section(a.cc, lang, m.group(0), op, general, src[0] if src else '')
            h = h[:m.start()] + new + h[m.end():]
            changed += 1
            if not a.dry: open(p, 'w', encoding='utf8').write(h)
        print(lang, 'guía:', os.path.relpath(gp, ROOT), '· rutas cambiadas:', changed, '(dry)' if a.dry else '')


if __name__ == '__main__':
    main()
