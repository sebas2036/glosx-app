#!/usr/bin/env python3
"""
Itinerarios (/itinerarios/*/): cambia la lista de rutas de "¿Cómo llegar a X en tren?" por una tabla con datos propios
(duración del tren vs bus y avión, precio desde, de assets/data/route-data.json), agrega "Excursiones de un día en tren"
(destinos a menos de 2 h) y un FAQPage con esos datos. Idempotente (marcadores it-trains). 08-dic-2026: 73 itinerarios
estaban "Rastreada: actualmente sin indexar" por contenido genérico.
Uso: python3 scripts/add-itinerary-trains.py
"""
import re, os, json, glob, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RD = json.load(open(os.path.join(ROOT, 'assets/data/route-data.json'), encoding='utf8'))
Q3 = {'en': r'How do you get to (.+?) by train from other cities\?', 'es': r'¿Cómo llegar a (.+?) en tren desde otras ciudades\?',
      'fr': r'Comment rejoindre (.+?) en train depuis d.autres villes ?\?', 'it': r'Come arrivare a (.+?) in treno da altre città\?',
      'de': r'Wie kommt man von anderen Städten mit dem Zug nach (.+?)\?', 'pt': r'Como chegar a (.+?) de trem a partir de outras cidades\?',
      'ja': r'他の都市から(.+?)へ電車で行くには？', 'zh': r'如何从其他城市乘火车前往(.+?)？'}
T = {
 'en': dict(th=['Route', 'Train', 'Bus', 'Flight', 'Train from'], lead='Train routes to and from {c} on WoW Train, sorted by travel time:',
   note='Approximate times and prices based on Omio data. The final price depends on the date, the operator and how early you book.',
   dt='Day trips by train from {c}', dtl='Destinations under 2 hours by train from {c}, so you can go and come back the same day:',
   fq1='Which is the fastest train route from {c} on WoW Train?', fa1='{r}: about {t} by train.',
   fq2='Which day trips by train can you do from {c}?', fa2='Under 2 hours by train: {l}.', faster='{n} of these {k} routes are faster by train than by bus.'),
 'es': dict(th=['Ruta', 'Tren', 'Bus', 'Avión', 'Tren desde'], lead='Rutas de tren desde y hacia {c} en WoW Train, ordenadas por duración:',
   note='Duraciones y precios orientativos según datos de Omio. El precio final depende de la fecha, el operador y la antelación de la compra.',
   dt='Excursiones de un día en tren desde {c}', dtl='Destinos a menos de 2 horas en tren desde {c}, para ir y volver en el día:',
   fq1='¿Cuál es la ruta de tren más rápida desde {c} en WoW Train?', fa1='{r}: unos {t} en tren.',
   fq2='¿Qué excursiones de un día en tren se pueden hacer desde {c}?', fa2='A menos de 2 horas en tren: {l}.', faster='En {n} de estas {k} rutas el tren es más rápido que el bus.'),
 'fr': dict(th=['Trajet', 'Train', 'Bus', 'Avion', 'Train dès'], lead='Trajets en train depuis et vers {c} sur WoW Train, classés par durée :',
   note='Durées et prix indicatifs selon les données d’Omio. Le prix final dépend de la date, de l’opérateur et de l’anticipation.',
   dt='Excursions d’une journée en train depuis {c}', dtl='Destinations à moins de 2 heures de train de {c}, pour un aller-retour dans la journée :',
   fq1='Quel est le trajet en train le plus rapide depuis {c} sur WoW Train ?', fa1='{r} : environ {t} en train.',
   fq2='Quelles excursions d’une journée en train faire depuis {c} ?', fa2='À moins de 2 heures de train : {l}.', faster='Sur {n} de ces {k} trajets, le train est plus rapide que le bus.'),
 'it': dict(th=['Tratta', 'Treno', 'Bus', 'Aereo', 'Treno da'], lead='Tratte in treno da e per {c} su WoW Train, ordinate per durata:',
   note='Durate e prezzi indicativi secondo i dati di Omio. Il prezzo finale dipende dalla data, dall’operatore e dall’anticipo.',
   dt='Gite di un giorno in treno da {c}', dtl='Destinazioni a meno di 2 ore di treno da {c}, per andare e tornare in giornata:',
   fq1='Qual è la tratta in treno più veloce da {c} su WoW Train?', fa1='{r}: circa {t} in treno.',
   fq2='Quali gite di un giorno in treno si possono fare da {c}?', fa2='A meno di 2 ore di treno: {l}.', faster='In {n} di queste {k} tratte il treno è più veloce del bus.'),
 'de': dict(th=['Strecke', 'Zug', 'Bus', 'Flug', 'Zug ab'], lead='Zugstrecken von und nach {c} auf WoW Train, nach Fahrzeit sortiert:',
   note='Fahrzeiten und Preise sind Richtwerte nach Daten von Omio. Der Endpreis hängt von Datum, Anbieter und Buchungszeitpunkt ab.',
   dt='Tagesausflüge mit dem Zug ab {c}', dtl='Ziele unter 2 Stunden Zugfahrt ab {c}, für Hin- und Rückfahrt am selben Tag:',
   fq1='Welche ist die schnellste Zugstrecke ab {c} auf WoW Train?', fa1='{r}: etwa {t} mit dem Zug.',
   fq2='Welche Tagesausflüge mit dem Zug kann man ab {c} machen?', fa2='Unter 2 Stunden mit dem Zug: {l}.', faster='Auf {n} dieser {k} Strecken ist der Zug schneller als der Bus.'),
 'pt': dict(th=['Rota', 'Trem', 'Ônibus', 'Avião', 'Trem desde'], lead='Rotas de trem de e para {c} no WoW Train, ordenadas por duração:',
   note='Durações e preços aproximados segundo dados da Omio. O preço final depende da data, da operadora e da antecedência.',
   dt='Bate-voltas de trem saindo de {c}', dtl='Destinos a menos de 2 horas de trem de {c}, para ir e voltar no mesmo dia:',
   fq1='Qual é a rota de trem mais rápida saindo de {c} no WoW Train?', fa1='{r}: cerca de {t} de trem.',
   fq2='Quais bate-voltas de trem dá para fazer saindo de {c}?', fa2='A menos de 2 horas de trem: {l}.', faster='Em {n} destas {k} rotas o trem é mais rápido que o ônibus.'),
 'ja': dict(th=['路線', '電車', 'バス', '飛行機', '電車の料金'], lead='WoW Trainで掲載している{c}発着の路線（所要時間順）：',
   note='所要時間と料金はOmioのデータに基づく目安です。最終的な料金は日付、運行会社、予約時期によって変わります。',
   dt='{c}から電車で行ける日帰り旅行', dtl='{c}から電車で2時間以内の行き先。日帰りで往復できます：',
   fq1='WoW Trainで{c}から最も速い電車の路線は？', fa1='{r}：電車で約{t}。',
   fq2='{c}から電車でどんな日帰り旅行ができますか？', fa2='電車で2時間以内：{l}。', faster='{k}路線のうち{n}路線は、バスより電車の方が速いです。'),
 'zh': dict(th=['线路', '火车', '巴士', '飞机', '火车票价起'], lead='WoW Train 收录的往返{c}的火车线路（按时长排序）：',
   note='时长和价格为参考值，依据 Omio 的数据。最终价格取决于日期、运营商和购票时间。',
   dt='从{c}乘火车一日游', dtl='从{c}乘火车 2 小时以内可到达的目的地，可当天往返：',
   fq1='在 WoW Train 上，从{c}出发最快的火车线路是哪条？', fa1='{r}：乘火车约{t}。',
   fq2='从{c}乘火车可以去哪些地方一日游？', fa2='乘火车 2 小时以内：{l}。', faster='在这{k}条线路中，有{n}条乘火车比巴士更快。'),
}
SEP = {'ja': '、', 'zh': '、'}

def dur(m, lg):
    h, mi = divmod(int(m), 60)
    if lg == 'ja': return (f'{h}時間' if h else '') + (f'{mi}分' if mi or not h else '')
    if lg == 'zh': return (f'{h}小时' if h else '') + (f'{mi}分钟' if mi or not h else '')
    return f'{h} h {mi:02d} min' if h else f'{mi} min'

def price(v, lg):
    return f'≈ €{v}' if lg in ('en', 'ja', 'zh') else f'≈ {v} €'

def lang_of(p):
    m = re.match(r'itinerarios/[^/]+/(\w\w)/index\.html$', p)
    return m.group(1) if m else 'en'

n_ok = 0
os.chdir(ROOT)
for p in sorted(glob.glob('itinerarios/*/index.html') + glob.glob('itinerarios/*/*/index.html')):
    s = open(p, encoding='utf8').read()
    def back(mm):  # segunda pasada: vuelve a la lista original a partir de las filas de la tabla
        li = ''.join(f'<li><a href="{h}">{x}</a></li>' for h, x in re.findall(r'<tr><td><a href="([^"]+)">([^<]+)</a></td>', mm.group(0)))
        return f'\n    <p>-</p>\n    <ul class="it-routes">{li}</ul>'
    s = re.sub(r'\n?\s*<!--it-trains-->.*?<!--/it-trains-->', back, s, flags=re.S)
    s = re.sub(r'\n?<script type="application/ld\+json" id="it-trains-faq">.*?</script>', '', s, flags=re.S)
    m = re.search(r'<h2>([^<]+)</h2>\s*<p>[^<]*</p>\s*<ul class="it-routes">(.*?)</ul>', s, flags=re.S)
    if not m: continue
    lg = lang_of(p); t = T[lg]
    cm = re.search(Q3[lg], html.unescape(m.group(1)))
    if not cm: print('sin ciudad', p); continue
    c = cm.group(1)
    rows = []
    for href, txt in re.findall(r'<a href="(/rutas/([^/]+)/[^"]*)">([^<]+)</a>', m.group(2)) and [(h, x) for h, _, x in re.findall(r'<a href="(/rutas/([^/]+)/[^"]*)">([^<]+)</a>', m.group(2))]:
        slug = href.split('/')[2]; d = RD.get(slug)
        if not d or not d.get('m', {}).get('train'): continue
        rows.append((d['m']['train'], href, txt, d))
    if not rows: continue
    rows.sort(key=lambda r: r[0])
    tr = []
    for mt, href, txt, d in rows:
        mm, pp = d.get('m', {}), d.get('p', {})
        cell = lambda k: dur(mm[k], lg) if mm.get(k) else '—'
        tr.append(f'<tr><td><a href="{href}">{txt}</a></td><td><strong>{dur(mt, lg)}</strong></td><td>{cell("bus")}</td><td>{cell("flight")}</td><td>{price(pp["train"], lg) if pp.get("train") else "—"}</td></tr>')
    faster = sum(1 for r in rows if r[3]['m'].get('bus') and r[0] < r[3]['m']['bus'])
    withbus = sum(1 for r in rows if r[3]['m'].get('bus'))
    table = (f'<style>.it-trn td+td,.it-trn th+th{{white-space:nowrap}}.it-trn td:first-child{{min-width:9em}}</style><p>{t["lead"].format(c=c)}</p>\n    <div style="overflow-x:auto"><table class="it-table it-trn">\n      <thead><tr>' + ''.join(f'<th scope="col">{x}</th>' for x in t['th']) +
             '</tr></thead>\n      <tbody>\n        ' + '\n        '.join(tr) + '\n      </tbody>\n    </table></div>\n'
             + (f'    <p>{t["faster"].format(n=faster, k=withbus)}</p>\n' if withbus else '')
             + f'    <p style="font-size:13px;color:#6b6c75">{t["note"]}</p>')
    day = [r for r in rows if r[0] <= 120]
    sep = SEP.get(lg, ', ')
    dtl = sep.join(f'{r[2]} ({dur(r[0], lg)})' for r in day)
    dthtml = (f'\n    <h2>{t["dt"].format(c=c)}</h2>\n    <p>{t["dtl"].format(c=c)}</p>\n    <ul class="it-routes">' +
              ''.join(f'<li><a href="{r[1]}">{r[2]}</a> — {dur(r[0], lg)}</li>' for r in day) + '</ul>') if day else ''
    new = f'<h2>{m.group(1)}</h2>\n    <!--it-trains-->{table}{dthtml}<!--/it-trains-->'
    s = s[:m.start()] + new + s[m.end():]
    faq = [{'@type': 'Question', 'name': t['fq1'].format(c=c), 'acceptedAnswer': {'@type': 'Answer', 'text': t['fa1'].format(r=html.unescape(rows[0][2]), t=dur(rows[0][0], lg))}}]
    if day: faq.append({'@type': 'Question', 'name': t['fq2'].format(c=c), 'acceptedAnswer': {'@type': 'Answer', 'text': t['fa2'].format(l=html.unescape(dtl))}})
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lg, 'mainEntity': faq}, ensure_ascii=False)
    s = s.replace('</head>', f'<script type="application/ld+json" id="it-trains-faq">{ld}</script>\n</head>', 1)
    open(p, 'w', encoding='utf8').write(s); n_ok += 1
print('páginas actualizadas:', n_ok)
