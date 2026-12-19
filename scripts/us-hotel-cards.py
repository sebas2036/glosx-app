"""Tarjeta de hotel en las 288 rutas de EE. UU. (8 idiomas), con la regla del 19-dic-2026:
Trip.com arriba (botón azul #2C61FE) y Booking.com abajo (#003B95), en la ciudad de llegada.

Trip.com conoce las 86 ciudades de llegada: 16 ya estaban en backend/src/data/tripCities.ts y 70 se buscaron
en el buscador de Trip.com el 19-dic-2026 (cada una a menos de 13 km de su estación). Los textos de los botones
son los mismos que ya usan las rutas de Europa en cada idioma. Sin hotel con nombre ni foto: la tarjeta es de la ciudad.
Va justo antes de las preguntas frecuentes. Idempotente. Uso: python3 scripts/us-hotel-cards.py [--dry]
"""
import json, os, re, sys, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
DRY = '--dry' in sys.argv
API = 'https://voxa-production-dc15.up.railway.app/affiliate'

H2 = {'en': 'Where to stay', 'es': 'Dónde alojarte', 'de': 'Wo übernachten', 'fr': 'Où loger', 'it': 'Dove alloggiare',
      'pt': 'Onde ficar', 'ja': '泊まる場所', 'zh': '住宿推荐'}
NAME = {'en': 'Hotels in {C}', 'es': 'Hoteles en {C}', 'de': 'Hotels in {C}', 'fr': 'Hôtels à {C}', 'it': 'Hotel a {C}',
        'pt': 'Hotéis em {C}', 'ja': '{C}のホテル', 'zh': '{C}的酒店'}
LOC = {'en': 'Arriving at {S}', 'es': 'Llegas a {S}', 'de': 'Ankunft: {S}', 'fr': 'Arrivée : {S}', 'it': 'Arrivo: {S}',
       'pt': 'Chegada: {S}', 'ja': '到着駅：{S}', 'zh': '到达车站：{S}'}
TRIP = {'en': 'See hotels on Trip.com →', 'es': 'Ver hoteles en Trip.com →', 'de': 'Hotels auf Trip.com ansehen →',
        'fr': 'Voir les hôtels sur Trip.com →', 'it': 'Vedi gli hotel su Trip.com →', 'pt': 'Ver hotéis no Trip.com →',
        'ja': 'Trip.comでホテルを見る →', 'zh': '在 Trip.com 查看酒店 →'}
VALUE = {'en': 'Prices include taxes · many options with free cancellation',
         'es': 'Precios con impuestos incluidos · muchas opciones con cancelación gratis',
         'de': 'Preise inkl. Steuern · viele Optionen mit kostenloser Stornierung',
         'fr': 'Prix taxes incluses · de nombreuses options avec annulation gratuite',
         'it': 'Prezzi con tasse incluse · molte opzioni con cancellazione gratuita',
         'pt': 'Preços com impostos incluídos · muitas opções com cancelamento grátis',
         'ja': '税込み価格・無料キャンセル可能な宿も多数', 'zh': '价格含税 · 多数可免费取消'}
BOOK = {'en': 'Compare on Booking.com →', 'es': 'Comparar en Booking.com →', 'de': 'Auf Booking.com vergleichen →',
        'fr': 'Comparer sur Booking.com →', 'it': 'Confronta su Booking.com →', 'pt': 'Comparar no Booking.com →',
        'ja': 'Booking.comで比較 →', 'zh': '在 Booking.com 比较 →'}


def card(slug, lang, city_key, city_name, station):
    q = urllib.parse.quote(city_key)
    return f'''<h2>{H2[lang]}</h2>
    <div class="hotel-card">
      <div class="hotel-card-header">
        <div class="hotel-card-info">
          <div class="hotel-card-name">{NAME[lang].format(C=city_name)}</div>
          <div class="hotel-card-location">{LOC[lang].format(S=station)}</div>
        </div>
      </div>
      <div class="hotel-card-actions">
        <a href="{API}/trip-hotel?city={q}"
           class="cta-btn" style="display:inline-flex;align-items:center;gap:10px;background:#2C61FE;border-color:#2C61FE;color:#fff" target="_blank" rel="noopener sponsored"
           onclick="trackPartnerClick('hotel_{slug}_{lang}')"><img src="/assets/img/fav/trip.com.png" alt="" width="22" height="22" style="width:22px;height:22px;border-radius:6px;background:#fff;padding:2px;box-sizing:border-box" loading="lazy">{TRIP[lang]}</a><p class="hotel-value" style="margin:8px 0 2px;font-size:13px;line-height:1.4;color:#55565f">{VALUE[lang]}</p>
        <br>
        <a href="{API}/booking-hotel?city={q}"
           style="color:#003B95" class="economic-link" target="_blank" rel="noopener sponsored" onclick="trackPartnerClick('hotel_booking_{slug}_{lang}')">
          {BOOK[lang]}
        </a>
      </div>
    </div>

    '''


routes = json.load(open(os.path.join(ROOT, 'scripts/data/us-routes.json'), encoding='utf8'))['routes']
changed = skipped = 0
for slug, r in routes.items():
    for lang in LANGS:
        p = os.path.join(ROOT, 'rutas', slug, '' if lang == 'en' else lang, 'index.html')
        if not os.path.exists(p):
            print('falta', p); continue
        h = open(p, encoding='utf8').read()
        if 'class="hotel-card">' in h:
            skipped += 1; continue
        m = re.search(r'train-segment-title">([^<]+)<', h)
        city_name = m.group(1).split('→')[-1].strip() if m else r['to']
        i = h.find('<section class="faq">')
        if i < 0 or '.hotel-card {' not in h:
            print('sin lugar o sin CSS', p); continue
        h = h[:i] + card(slug, lang, r['to'].lower(), city_name, r['to_station']) + h[i:]
        changed += 1
        if not DRY:
            open(p, 'w', encoding='utf8').write(h)
print('tarjetas nuevas:', changed, '· ya tenían:', skipped, '(dry)' if DRY else '')
