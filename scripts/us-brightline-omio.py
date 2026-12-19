"""Botones honestos en las 14 rutas de Brightline (Florida), en los 8 idiomas.

Omio no vende Brightline. Revisado en Omio el 19-dic-2026 (viaje del 22-dic), par por par:
  A  Amtrak directo entre las dos ciudades (Silver Meteor, Floridian): el botón dice Amtrak y su tiempo real.
  B  Amtrak hasta una estación vecina (Omio lo muestra como "Alternative route"): el botón lo dice.
  C  Omio solo tiene buses (FlixBus, Greyhound, RedCoach): el botón dice buses.
  D  Omio no tiene nada (Aventura): se quitan los enlaces a Omio.
En todas se quita el botón de Omio dentro del bloque del tren Brightline.
Tiempos de Amtrak del GTFS oficial (/Volumes/X9 Pro/gtfs-data/amtrak), iguales a los de Omio.
Idempotente. Uso: python3 scripts/us-brightline-omio.py [--dry]
"""
import os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
DRY = '--dry' in sys.argv

ROUTES = {
    'miami-orlando': ('A', 317), 'fort-lauderdale-orlando': ('A', 277), 'orlando-west-palm-beach': ('A', 231),
    'orlando-aventura': ('B', 'hol'), 'orlando-boca-raton': ('B', 'boca'),
    'miami-fort-lauderdale': ('C', None), 'miami-west-palm-beach': ('C', None), 'miami-boca-raton': ('C', None),
    'fort-lauderdale-boca-raton': ('C', None), 'fort-lauderdale-west-palm-beach': ('C', None),
    'west-palm-beach-aventura': ('C', None), 'west-palm-beach-boca-raton': ('C', None),
    'miami-aventura': ('D', None), 'fort-lauderdale-aventura': ('D', None),
}

NOT_SOLD = {'en': 'Brightline is not sold on Omio', 'es': 'Brightline no se vende en Omio',
            'de': 'Brightline wird auf Omio nicht verkauft', 'fr': 'Brightline n’est pas vendu sur Omio',
            'it': 'Brightline non è in vendita su Omio', 'pt': 'A Brightline não é vendida na Omio',
            'ja': 'BrightlineはOmioでは販売されていません', 'zh': 'Omio 不出售 Brightline 车票'}
B_TXT = {
    'hol': {'en': 'Amtrak to Hollywood station, 7 km from {B}', 'es': 'Amtrak hasta la estación de Hollywood, a 7 km de {B}',
            'de': 'Amtrak bis zum Bahnhof Hollywood, 7 km von {B}', 'fr': 'Amtrak jusqu’à la gare de Hollywood, à 7 km d’{B}',
            'it': 'Amtrak fino alla stazione di Hollywood, a 7 km da {B}', 'pt': 'Amtrak até a estação de Hollywood, a 7 km de {B}',
            'ja': 'Amtrakでハリウッド駅へ（{B}から7 km）', 'zh': '乘 Amtrak 到好莱坞站（距{B} 7 公里）'},
    'boca': {'en': 'Amtrak to Delray Beach or Deerfield Beach, next to {B}', 'es': 'Amtrak hasta Delray Beach o Deerfield Beach, junto a {B}',
             'de': 'Amtrak bis Delray Beach oder Deerfield Beach, direkt bei {B}', 'fr': 'Amtrak jusqu’à Delray Beach ou Deerfield Beach, à côté de {B}',
             'it': 'Amtrak fino a Delray Beach o Deerfield Beach, vicino a {B}', 'pt': 'Amtrak até Delray Beach ou Deerfield Beach, ao lado de {B}',
             'ja': 'Amtrakでデルレイビーチまたはディアフィールドビーチへ（{B}のすぐ近く）', 'zh': '乘 Amtrak 到德尔雷海滩或迪尔菲尔德海滩（紧邻{B}）'},
}
C_TITLE = {'en': 'Buses {R} on Omio', 'es': 'Autobuses {R} en Omio', 'de': 'Busse {R} auf Omio', 'fr': 'Bus {R} sur Omio',
           'it': 'Autobus {R} su Omio', 'pt': 'Ônibus {R} na Omio', 'ja': 'Omioで{R}のバスを見る', 'zh': '在 Omio 查看{R}的巴士'}
C_SUB = {'en': 'buses for your date', 'es': 'autobuses para tu fecha', 'de': 'Busse für dein Datum', 'fr': 'bus pour votre date',
         'it': 'autobus per la tua data', 'pt': 'ônibus para a sua data', 'ja': 'ご希望の日付のバス', 'zh': '你所选日期的巴士'}
C_BTN = {'en': 'See buses', 'es': 'Ver autobuses', 'de': 'Busse ansehen', 'fr': 'Voir les bus', 'it': 'Vedi autobus',
         'pt': 'Ver ônibus', 'ja': 'バスを見る', 'zh': '查看巴士'}
C_P = {'en': 'Brightline is not sold on Omio. There you can compare buses for this trip on your date.',
       'es': 'Brightline no se vende en Omio. Allí puedes comparar autobuses para este trayecto en tu fecha.',
       'de': 'Brightline wird auf Omio nicht verkauft. Dort kannst du Busse für diese Strecke an deinem Datum vergleichen.',
       'fr': 'Brightline n’est pas vendu sur Omio. Vous pouvez y comparer les bus pour ce trajet à votre date.',
       'it': 'Brightline non è in vendita su Omio. Lì puoi confrontare gli autobus per questa tratta nella tua data.',
       'pt': 'A Brightline não é vendida na Omio. Lá você pode comparar ônibus para este trajeto na sua data.',
       'ja': 'BrightlineはOmioでは販売されていません。Omioではこの区間のバスをご希望の日付で比較できます。',
       'zh': 'Omio 不出售 Brightline 车票。你可以在 Omio 比较所选日期这段路程的巴士。'}


def dur(m, lang):
    h, mm = divmod(m, 60)
    return {'ja': f'{h}時間{mm}分', 'zh': f'{h}小时{mm}分钟'}.get(lang, f'{h} h {mm:02d} min')


def one(html, slug, lang):
    kind, arg = ROUTES[slug]
    route = re.search(r'train-segment-title">([^<]+)<', html).group(1).strip()
    city_b = route.split('→')[-1].strip()
    # 1) botón de Omio dentro del bloque del tren Brightline: fuera en todas
    html = re.sub(r'\n\s*<a href="[^"]*affiliate/europe-train[^"]*" class="cta-btn"[^>]*>[^<]*</a>(?=\s*</div>)', '', html)
    top = re.compile(r'\n\s*<a href="[^"]*affiliate/europe-train[^"]*" class="klook-cta".*?</a>\s*\n\s*<div class="omo" hidden></div>', re.S)
    if kind == 'D':
        html = top.sub('', html)
        html = re.sub(r'(<hr/>)\s*<p>[^<]*</p>\s*<p class="tl-secondary".*?</p>\s*<p class="tl-note"[^>]*>[^<]*</p>', r'\1', html, flags=re.S)
        return html
    if kind == 'A':
        sub = f'Amtrak · {dur(arg, lang)} · {NOT_SOLD[lang]}'
    elif kind == 'B':
        sub = f'{B_TXT[arg][lang].format(B=city_b)} · {NOT_SOLD[lang]}'
    else:
        sub = f'{NOT_SOLD[lang]} · {C_SUB[lang]}'
    html = re.sub(r'(<span class="klook-cta-sub">)[^<]*(</span>)', lambda m: m.group(1) + sub + m.group(2), html, count=1)
    if kind == 'C':
        html = re.sub(r'(<span class="klook-cta-title">)[^<]*(</span>)', lambda m: m.group(1) + C_TITLE[lang].format(R=route) + m.group(2), html, count=1)
        html = re.sub(r'(<span class="klook-cta-btn">)[^<&]*(&#8599;</span>)', lambda m: m.group(1) + C_BTN[lang] + ' ' + m.group(2), html, count=1)
        html = re.sub(r'(<hr/>\s*<p>)[^<]*(</p>\s*<p class="tl-secondary")', lambda m: m.group(1) + C_P[lang] + m.group(2), html, count=1, flags=re.S)
        html = re.sub(r'(<p class="tl-secondary".*?<a [^>]*europe-train[^>]*>)[^<]*(</a>)', lambda m: m.group(1) + C_BTN[lang] + ' →' + m.group(2), html, count=1, flags=re.S)
    return html


changed = 0
for slug in ROUTES:
    for lang in LANGS:
        p = os.path.join(ROOT, 'rutas', slug, '' if lang == 'en' else lang, 'index.html')
        src = open(p, encoding='utf8').read()
        out = one(src, slug, lang)
        if out != src:
            changed += 1
            if not DRY:
                open(p, 'w', encoding='utf8').write(out)
print('páginas cambiadas:', changed, '(dry)' if DRY else '')
