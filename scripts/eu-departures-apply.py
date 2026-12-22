"""Fase 4 (Europa): tabla de salidas reales desde el GTFS oficial + cifras sincronizadas (título, metas, texto, FAQ,
JSON-LD Article/FAQPage/TrainTrip) en rutas europeas. PROTOTIPO 19-dic-2026: por defecto escribe en _proto/ (fuera
de git, no toca las páginas publicadas). Con --publicar escribe en rutas/ (solo después de validar, tras el 27-dic).

Día de referencia: martes 12-ene-2027 (laborable sin feriados en CH ni SE). Datos: scripts/eu-departures.py.
Uso: python3 -I scripts/eu-departures-apply.py [--publicar] [ruta ...]"""
import html as H, importlib.util, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
PUBLICAR = '--publicar' in sys.argv
REEMPLAZAR = '--reemplazar' in sys.argv  # 21-dic: rehace la tabla de salidas de las rutas MERGE ya publicadas (y las cifras que dependen de ella)
SOLO_TT = '--solo-traintrip' in sys.argv  # 19-dic: corrige TrainTrip en páginas ya publicadas (no toca nada más)
ONLY = [a for a in sys.argv[1:] if not a.startswith('--')]
OUT = '' if (PUBLICAR or SOLO_TT) else '_proto/'
DEPS = 'assets/data/deps/' if PUBLICAR else '_proto/deps/'
DAY = '20270112'
# Noruega: del 12 al 25-ene-2027 hay obras (horarios alterados); martes 16-feb-2027 = semana normal, igual a las siguientes.
# Los textos se arman con la fecha general y al final se cambia por esta (los dos días son martes).
DAY_NO = '20270216'
DATE_NO = {'en': ('12 January 2027', '16 February 2027'), 'es': ('12 de enero de 2027', '16 de febrero de 2027'), 'de': ('12. Januar 2027', '16. Februar 2027'),
           'fr': ('12 janvier 2027', '16 février 2027'), 'it': ('12 gennaio 2027', '16 febbraio 2027'), 'pt': ('12 de janeiro de 2027', '16 de fevereiro de 2027'),
           'ja': ('2027年1月12日', '2027年2月16日'), 'zh': ('2027年1月12日', '2027年2月16日')}
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']


def mod(n, p):
    s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


eu = mod('eu', 'scripts/eu-departures.py')
kb = mod('kb', 'scripts/klook-departures-block.py')   # mismo CSS y la misma carga diferida que Japón/China

SRC = {'zurich-lucerne': 'SBB (opentransportdata.swiss)', 'stockholm-gothenburg': 'Samtrafiken (Trafiklab)'}
T = {
 'en': dict(h2='Departures on a weekday', date='Tuesday, 12 January 2027',
            lead='{n} direct trains from {a} to {b} on {date}, from the official {src} timetable (GTFS{v}). Times are local.',
            sum=('Direct trains', 'Fastest', 'First', 'Last'), by=('Train', 'Per day', 'Fastest', 'First', 'Last'), hours='Departures by hour',
            key='Key departures', all='All {n} departures', cols=('Departs', 'Arrives', 'Train', 'Duration'), load='Loading…',
            note='Timetables change on holidays: check your date when you book.', hs='high-speed', ld='long-distance'),
 'es': dict(h2='Salidas de un día laborable', date='martes 12 de enero de 2027',
            lead='{n} trenes directos de {a} a {b} el {date}, según el horario oficial de {src} (GTFS{v}). Horas locales.',
            sum=('Trenes directos', 'El más rápido', 'Primero', 'Último'), by=('Tren', 'Por día', 'El más rápido', 'Primero', 'Último'), hours='Salidas por hora',
            key='Salidas clave', all='Las {n} salidas', cols=('Sale', 'Llega', 'Tren', 'Duración'), load='Cargando…',
            note='Los horarios cambian en feriados: confirma tu fecha al reservar.', hs='alta velocidad', ld='larga distancia'),
}
T.update({
 'de': dict(h2='Abfahrten an einem Werktag', date='Dienstag, 12. Januar 2027',
            lead='{n} Direktzüge von {a} nach {b} am {date}, laut offiziellem Fahrplan von {src} (GTFS{v}). Ortszeit.',
            sum=('Direktzüge', 'Am schnellsten', 'Erster', 'Letzter'), by=('Zug', 'Pro Tag', 'Am schnellsten', 'Erster', 'Letzter'), hours='Abfahrten pro Stunde',
            key='Wichtige Abfahrten', all='Alle {n} Abfahrten', cols=('Ab', 'An', 'Zug', 'Fahrzeit'), load='Wird geladen…',
            note='An Feiertagen ändern sich die Fahrpläne: Prüfe dein Datum bei der Buchung.', hs='Hochgeschwindigkeit', ld='Fernverkehr'),
 'fr': dict(h2='Départs un jour de semaine', date='mardi 12 janvier 2027',
            lead='{n} trains directs de {a} à {b} le {date}, d’après l’horaire officiel de {src} (GTFS{v}). Heures locales.',
            sum=('Trains directs', 'Le plus rapide', 'Premier', 'Dernier'), by=('Train', 'Par jour', 'Le plus rapide', 'Premier', 'Dernier'), hours='Départs par heure',
            key='Départs clés', all='Les {n} départs', cols=('Départ', 'Arrivée', 'Train', 'Durée'), load='Chargement…',
            note='Les horaires changent les jours fériés : vérifiez votre date au moment de réserver.', hs='grande vitesse', ld='grandes lignes'),
 'it': dict(h2='Partenze in un giorno feriale', date='martedì 12 gennaio 2027',
            lead='{n} treni diretti da {a} a {b} {date}, secondo l’orario ufficiale di {src} (GTFS{v}). Orari locali.',
            sum=('Treni diretti', 'Il più veloce', 'Primo', 'Ultimo'), by=('Treno', 'Al giorno', 'Il più veloce', 'Primo', 'Ultimo'), hours='Partenze per ora',
            key='Partenze principali', all='Tutte le {n} partenze', cols=('Parte', 'Arriva', 'Treno', 'Durata'), load='Caricamento…',
            note='Gli orari cambiano nei festivi: controlla la tua data quando prenoti.', hs='alta velocità', ld='lunga percorrenza'),
 'pt': dict(h2='Partidas num dia útil', date='terça-feira, 12 de janeiro de 2027',
            lead='{n} comboios diretos de {a} para {b} na {date}, segundo o horário oficial de {src} (GTFS{v}). Horas locais.',
            sum=('Comboios diretos', 'O mais rápido', 'Primeiro', 'Último'), by=('Comboio', 'Por dia', 'O mais rápido', 'Primeiro', 'Último'), hours='Partidas por hora',
            key='Partidas principais', all='As {n} partidas', cols=('Parte', 'Chega', 'Comboio', 'Duração'), load='A carregar…',
            note='Os horários mudam nos feriados: confirme a sua data ao reservar.', hs='alta velocidade', ld='longo curso'),
 'ja': dict(h2='平日の発車時刻', date='2027年1月12日（火）',
            lead='{date}、{a}から{b}への直通列車は{n}本です（{src}の公式時刻表・GTFS{v}）。時刻は現地時間です。',
            sum=('直通列車', '最速', '始発', '最終'), by=('列車', '1日の本数', '最速', '始発', '最終'), hours='時間帯別の本数',
            key='主な発車時刻', all='全{n}本の発車時刻', cols=('発', '着', '列車', '所要時間'), load='読み込み中…',
            note='祝日は時刻が変わります。予約時にご希望の日付をご確認ください。', hs='高速', ld='長距離'),
 'zh': dict(h2='工作日发车时刻', date='2027年1月12日（星期二）',
            lead='{date}，从{a}到{b}共有{n}班直达列车（{src}官方时刻表，GTFS{v}）。时间为当地时间。',
            sum=('直达列车', '最快', '首班', '末班'), by=('车次', '每天', '最快', '首班', '末班'), hours='每小时发车数',
            key='主要车次', all='全部{n}班', cols=('出发', '到达', '车次', '用时'), load='加载中…',
            note='节假日时刻会有变化，预订时请确认你的日期。', hs='高速', ld='长途'),
})
CITY = {'zurich-lucerne': {'en': ('Zurich', 'Lucerne'), 'es': ('Zúrich', 'Lucerna'), 'de': ('Zürich', 'Luzern'), 'fr': ('Zurich', 'Lucerne'), 'it': ('Zurigo', 'Lucerna'),
                           'pt': ('Zurique', 'Lucerna'), 'ja': ('チューリッヒ', 'ルツェルン'), 'zh': ('苏黎世', '琉森')},
        'stockholm-gothenburg': {'en': ('Stockholm', 'Gothenburg'), 'es': ('Estocolmo', 'Gotemburgo'), 'de': ('Stockholm', 'Göteborg'), 'fr': ('Stockholm', 'Göteborg'),
                                 'it': ('Stoccolma', 'Göteborg'), 'pt': ('Estocolmo', 'Gotemburgo'), 'ja': ('ストックホルム', 'ヨーテボリ'), 'zh': ('斯德哥尔摩', '哥德堡')}}
CITY.update({
 'interlaken-lauterbrunnen': {'en': ('Interlaken', 'Lauterbrunnen'), 'es': ('Interlaken', 'Lauterbrunnen'), 'de': ('Interlaken', 'Lauterbrunnen'), 'fr': ('Interlaken', 'Lauterbrunnen'),
                              'it': ('Interlaken', 'Lauterbrunnen'), 'pt': ('Interlaken', 'Lauterbrunnen'), 'ja': ('インターラーケン', 'ラウターブルンネン'), 'zh': ('因特拉肯', '劳特布龙嫩')},
 'interlaken-lucerne': {'en': ('Interlaken', 'Lucerne'), 'es': ('Interlaken', 'Lucerna'), 'de': ('Interlaken', 'Luzern'), 'fr': ('Interlaken', 'Lucerne'),
                        'it': ('Interlaken', 'Lucerna'), 'pt': ('Interlaken', 'Lucerna'), 'ja': ('インターラーケン', 'ルツェルン'), 'zh': ('因特拉肯', '琉森')},
 'lucerne-bern': {'en': ('Lucerne', 'Bern'), 'es': ('Lucerna', 'Berna'), 'de': ('Luzern', 'Bern'), 'fr': ('Lucerne', 'Berne'), 'it': ('Lucerna', 'Berna'),
                  'pt': ('Lucerna', 'Berna'), 'ja': ('ルツェルン', 'ベルン'), 'zh': ('琉森', '伯尔尼')},
 'oslo-bergen': {'en': ('Oslo', 'Bergen'), 'es': ('Oslo', 'Bergen'), 'de': ('Oslo', 'Bergen'), 'fr': ('Oslo', 'Bergen'), 'it': ('Oslo', 'Bergen'),
                 'pt': ('Oslo', 'Bergen'), 'ja': ('オスロ', 'ベルゲン'), 'zh': ('奥斯陆', '卑尔根')},
 'stockholm-malmo': {'en': ('Stockholm', 'Malmö'), 'es': ('Estocolmo', 'Malmö'), 'de': ('Stockholm', 'Malmö'), 'fr': ('Stockholm', 'Malmö'), 'it': ('Stoccolma', 'Malmö'),
                     'pt': ('Estocolmo', 'Malmö'), 'ja': ('ストックホルム', 'マルメ'), 'zh': ('斯德哥尔摩', '马尔默')},
})
CITY['stmoritz-zermatt'] = {l: ('St. Moritz', 'Zermatt') for l in ('en', 'es', 'de', 'fr', 'it', 'pt')}
CITY['stmoritz-zermatt'].update({'ja': ('サンモリッツ', 'ツェルマット'), 'zh': ('圣莫里茨', '采尔马特')})
SRC['stmoritz-zermatt'] = 'SBB (opentransportdata.swiss)'
# Trenes directos que el GTFS parte en tramos de compañía (eu.departures_chain): se buscan con las cadenas «sin bajar del tren»
CHAIN = {'stmoritz-zermatt', 'montreux-interlaken'}
# 21-dic-2026: ÖBB también parte trenes largos en tramos unidos por transfers.txt (Railjet Zúrich–Innsbruck–Viena, Nightjet 467).
# En estas rutas se suman a los de un solo viaje los encadenados que no estén ya (misma salida y duración).
# Las salidas >= 28:00 son la mañana del día siguiente de un servicio nocturno: no cuentan para este día.
MERGE = {'graz-vienna', 'innsbruck-vienna', 'vienna-salzburg', 'vienna-krems'}
TRAIN_NAME = {'GEX': 'Glacier Express', 'GPX': 'GoldenPass Express'}
# Un solo tren: sin plural (se aplica a toda la página generada cuando n == 1)
ONE = {'en': [('1 Trains a Day', '1 Train a Day'), ('1 direct trains run on a weekday', '1 direct train runs on a weekday'), ('There are 1 direct trains', 'There is 1 direct train'), ('1 direct trains', '1 direct train')],
       'es': [('1 trenes al día', '1 tren al día'), ('Hay 1 trenes directos', 'Hay 1 tren directo'), ('1 trenes directos', '1 tren directo')],
       'de': [('1 Züge pro Tag', '1 Zug pro Tag'), ('1 Direktzüge', '1 Direktzug')],
       'fr': [('1 trains par jour', '1 train par jour'), ('1 trains directs circulent', '1 train direct circule'), ('Il y a 1 départs directs', 'Il y a 1 départ direct'), ('1 trains directs', '1 train direct')],
       'it': [('1 treni al giorno', '1 treno al giorno'), ('Ci sono 1 treni diretti', 'C’è 1 treno diretto'), ('1 treni diretti', '1 treno diretto')],
       'pt': [('1 comboios por dia', '1 comboio por dia'), ('1 comboios diretos', '1 comboio direto')], 'ja': [], 'zh': []}
ONE_ALL = {'en': 'The only departure', 'es': 'La única salida', 'de': 'Die einzige Abfahrt', 'fr': 'Le seul départ', 'it': 'L’unica partenza', 'pt': 'A única partida', 'ja': '1本のみ', 'zh': '仅此一班'}
# Montreux-Interlaken (19-dic-2026, decisión del usuario): la página habla del viaje más rápido CON transbordo (unas 2 h);
# la tabla muestra solo los directos del GoldenPass Express. No se toca la duración ni las frases sobre todas las salidas;
# título, descripción, TrainTrip y la tabla dicen claramente que son los directos del GoldenPass.
SPECIAL = {'montreux-interlaken': dict(
    title={'en': 'Montreux to Interlaken by Train: GoldenPass Express {d}, {n} a Day', 'es': 'Tren de Montreux a Interlaken: GoldenPass Express {d}, {n} al día',
           'de': 'Zug Montreux–Interlaken: GoldenPass Express {d}, {n} pro Tag', 'fr': 'Train Montreux–Interlaken : GoldenPass Express {d}, {n} par jour',
           'it': 'Treno Montreux–Interlaken: GoldenPass Express {d}, {n} al giorno', 'pt': 'Comboio Montreux–Interlaken: GoldenPass Express {d}, {n} por dia',
           'ja': 'モントルー〜インターラーケン：GoldenPass Express直通{d}・平日{n}本', 'zh': '蒙特勒到因特拉肯：GoldenPass Express直达{d}，工作日{n}班'},
    desc={'en': '{n} direct GoldenPass Express trains a weekday from Montreux to Interlaken, {d} with no change. With a change, the trip takes about 2h. Stations and booking.',
          'es': '{n} trenes directos GoldenPass Express al día laborable de Montreux a Interlaken: {d} sin transbordo. Con transbordo, unas 2 h. Estaciones y reservas.',
          'de': '{n} direkte GoldenPass Express an Werktagen von Montreux nach Interlaken: {d} ohne Umsteigen. Mit Umsteigen etwa 2 Std. Bahnhöfe und Buchung.',
          'fr': '{n} GoldenPass Express directs en semaine de Montreux à Interlaken : {d} sans changement. Avec un changement, environ 2 h. Gares et réservation.',
          'it': '{n} GoldenPass Express diretti nei feriali da Montreux a Interlaken: {d} senza cambi. Con un cambio, circa 2 ore. Stazioni e prenotazione.',
          'pt': '{n} GoldenPass Express diretos nos dias úteis de Montreux para Interlaken: {d} sem transbordo. Com transbordo, cerca de 2h. Estações e reserva.',
          'ja': 'モントルーからインターラーケンへGoldenPass Expressの直通は平日{n}本、乗り換えなしで{d}。乗り換えると約2時間。駅と予約方法。',
          'zh': '蒙特勒到因特拉肯的 GoldenPass Express 直达车工作日{n}班，不用换车{d}；换乘约2小时。车站和订票方法。'},
    tt={'en': '{n} direct GoldenPass Express trains on a weekday (12 January 2027), {d} with no change of train.',
        'es': '{n} trenes directos GoldenPass Express en un día laborable (12 de enero de 2027), {d} sin transbordo.',
        'de': '{n} direkte GoldenPass Express an einem Werktag (12. Januar 2027), {d} ohne Umsteigen.',
        'fr': '{n} GoldenPass Express directs un jour de semaine (12 janvier 2027), {d} sans changement.',
        'it': '{n} GoldenPass Express diretti in un giorno feriale (12 gennaio 2027), {d} senza cambi.',
        'pt': '{n} GoldenPass Express diretos num dia útil (12 de janeiro de 2027), {d} sem transbordo.',
        'ja': '平日（2027年1月12日）のGoldenPass Express直通は{n}本、乗り換えなしで{d}。', 'zh': '工作日（2027年1月12日）GoldenPass Express直达车{n}班，不用换车{d}。'},
    note={'en': ' Only through trains with no change of train; journeys with a change can be faster.',
          'es': ' Solo trenes sin transbordo; con transbordo puede haber combinaciones más rápidas.',
          'de': ' Nur Direktzüge ohne Umsteigen; mit Umsteigen kann die Reise schneller sein.',
          'fr': ' Uniquement les trains sans changement ; avec un changement, le trajet peut être plus rapide.',
          'it': ' Solo treni senza cambi; con un cambio il viaggio può essere più veloce.',
          'pt': ' Só comboios sem transbordo; com transbordo a viagem pode ser mais rápida.',
          'ja': '乗り換えなしの直通列車のみで、乗り換えると早く着く場合があります。', 'zh': '仅列出无需换车的直达列车，换乘有时更快。'})}
CITY['montreux-interlaken'] = {l: ('Montreux', 'Interlaken') for l in ('en', 'es', 'de', 'fr', 'it', 'pt')}
CITY['montreux-interlaken'].update({'ja': ('モントルー', 'インターラーケン'), 'zh': ('蒙特勒', '因特拉肯')})
SRC['montreux-interlaken'] = 'SBB (opentransportdata.swiss)'


CITY['zurich-geneva'] = {'en': ('Zurich', 'Geneva'), 'es': ('Zúrich', 'Ginebra'), 'de': ('Zürich', 'Genf'), 'fr': ('Zurich', 'Genève'), 'it': ('Zurigo', 'Ginevra'),
                         'pt': ('Zurique', 'Genebra'), 'ja': ('チューリッヒ', 'ジュネーブ'), 'zh': ('苏黎世', '日内瓦')}
CITY['oslo-trondheim'] = {l: ('Oslo', 'Trondheim') for l in ('en', 'es', 'de', 'fr', 'it', 'pt')}
CITY['oslo-trondheim'].update({'ja': ('オスロ', 'トロンハイム'), 'zh': ('奥斯陆', '特隆赫姆')})
SRC.update({'zurich-geneva': 'SBB (opentransportdata.swiss)', 'oslo-trondheim': 'Entur'})
# Frases con cifras de Omio de oct-2026 (trenes al día, directos, más rápido, media) que contradicen el horario oficial:
# se reescriben con el GTFS; el consejo de tarifas de Omio se conserva, atribuido. La «media» de Omio se quita (no verificable).
OMIO_ROUTES = {'zurich-geneva', 'oslo-trondheim'}
OMIO_DATE = {'en': '12 January 2027', 'es': '12 de enero de 2027', 'fr': '12 janvier 2027', 'it': '12 gennaio 2027', 'ja': '2027年1月12日'}
OMIO_SRC = {'zurich-geneva': 'SBB', 'oslo-trondheim': 'Entur'}
OMIO_FIX = {
 'en': [(r"Omio lists (?P<op>[^.]+?) as the main operator on this (?P<km>\d+) km route: about \d+ trains a day, (?:\d+ of them direct|all of them direct)\. The fastest journey takes [^.]+? and the average is around [^.]+?\. (?P<fare>Omio's fare data points to booking about \d+ days ahead for the lowest prices\.) Figures from Omio, October 2026; schedules and fares change by date\.",
         "In the official {src} timetable (GTFS) for {date}, {op} runs {n} direct trains on this {km} km route; the fastest takes {d}. {fare} (Omio fare data, October 2026; schedules and fares change by date.)"),
        (r"Omio lists about \d+ services a day on this corridor, \d+ of them listed as direct; the others involve a change\. The fastest journey is about [^.]+? and the average, counting slower options, is around [^.]+?\.",
         "The official {src} timetable shows {n} direct trains on a weekday on this corridor; other journeys involve a change. The fastest direct train takes about {d}.")],
 'es': [(r"Omio muestra a (?P<op>.+?) como operador principal en esta ruta de (?P<km>\d+) km: unos \d+ trenes al día, (?:\d+ de ellos directos|todos directos)\. El trayecto más rápido dura [^.]+? y la duración media ronda [^.]+?\. (?P<fare>Los datos de tarifas de Omio indican reservar con unos \d+ días de antelación para conseguir los precios más bajos\.) Cifras de Omio de octubre de 2026; los horarios y las tarifas cambian según la fecha\.",
         "Según el horario oficial de {src} (GTFS) del {date}, {op} tiene {n} trenes directos en esta ruta de {km} km; el más rápido tarda {d}. {fare} (Datos de tarifas de Omio de octubre de 2026; los horarios y las tarifas cambian según la fecha.)"),
        (r"Omio muestra unos \d+ servicios al día en este corredor, \d+ de ellos como directos; los demás incluyen un trasbordo\. El trayecto más rápido es de unos [^.]+? y la media, contando las opciones más lentas, ronda las [^.]+?\.",
         "El horario oficial de {src} muestra {n} trenes directos en un día laborable en este corredor; los demás viajes incluyen un trasbordo. El tren directo más rápido tarda unos {d}.")],
 'fr': [(r"Omio indique (?P<op>.+?) comme opérateur principal sur cette ligne de (?P<km>\d+) km : environ \d+ trains par jour, (?:dont \d+ directs|tous directs)\. Le trajet le plus rapide dure [^.]+? et la durée moyenne est d’environ [^.]+?\. (?P<fare>Les données tarifaires d’Omio suggèrent de réserver environ \d+ jours à l’avance pour obtenir les prix les plus bas\.) Chiffres Omio d’octobre 2026 ; les horaires et les tarifs varient selon la date\.",
         "D’après l’horaire officiel de {src} (GTFS) du {date}, {op} assure {n} trains directs sur cette ligne de {km} km ; le plus rapide met {d}. {fare} (Données tarifaires Omio d’octobre 2026 ; les horaires et les tarifs varient selon la date.)"),
        (r"Omio indique environ \d+ services par jour sur ce corridor, dont \d+ affichés comme directs ; les autres comportent un changement\. Le trajet le plus rapide est d’environ [^.]+? et la moyenne, en comptant les options plus lentes, tourne autour de [^.]+?\.",
         "L’horaire officiel de {src} indique {n} trains directs un jour de semaine sur ce corridor ; les autres trajets comportent un changement. Le train direct le plus rapide met environ {d}.")],
 'it': [(r"Omio indica (?P<op>.+?) come operatore principale su questa tratta di (?P<km>\d+) km: circa \d+ treni al giorno, (?:\d+ dei quali diretti|tutti diretti)\. Il viaggio più veloce dura [^.]+? e la durata media è di circa [^.]+?\. (?P<fare>I dati tariffari di Omio suggeriscono di prenotare circa \d+ giorni prima per ottenere i prezzi più bassi\.) Dati Omio di ottobre 2026; orari e tariffe cambiano in base alla data\.",
         "Secondo l’orario ufficiale di {src} (GTFS) del {date}, {op} effettua {n} treni diretti su questa tratta di {km} km; il più veloce impiega {d}. {fare} (Dati tariffari Omio di ottobre 2026; orari e tariffe cambiano in base alla data.)"),
        (r"Omio indica circa \d+ servizi al giorno su questo corridoio, \d+ dei quali indicati come diretti; gli altri prevedono un cambio\. Il viaggio più veloce è di circa [^.]+? e la media, contando le opzioni più lente, è di circa [^.]+?\.",
         "L’orario ufficiale di {src} indica {n} treni diretti in un giorno feriale su questo corridoio; gli altri viaggi prevedono un cambio. Il treno diretto più veloce impiega circa {d}.")],
 'ja': [(r"Omioによると、この(?P<km>\d+)kmの路線の主な運行会社は(?P<op>.+?)で、1日に約\d+本の列車があります（(?:うち直通\d+本|すべて直通)）。最短は[^、]+?、平均はおよそ[^。]+?です。(?P<fare>Omioの運賃データでは、最安値を狙うなら約\d+日前の予約が目安です。)数値は2026年10月時点のOmioのデータで、時刻や運賃は日付によって変わります。",
         "{src}の公式時刻表（GTFS、{date}）では、この{km}kmの路線を{op}の直通列車が{n}本走り、最速は{d}です。{fare}（運賃は2026年10月時点のOmioのデータで、時刻や運賃は日付によって変わります。）")],
}


def omio_fix(h, l, slug, n, fast):
    h0 = h; hh, mm = divmod(fast, 60)
    d = f'{hh}時間{mm}分' if l == 'ja' else (f'{hh} h {mm} min' if hh else f'{mm} min')
    for rx, tpl in OMIO_FIX.get(l, []):
        def rep(m):
            g = m.groupdict()
            return tpl.format(src=OMIO_SRC[slug], date=OMIO_DATE[l], n=n, d=d, op=g.get('op', ''), km=g.get('km', ''), fare=g.get('fare', ''))
        h = re.sub(rx, rep, h)
    return h, h != h0


# Lote publicado (19-dic-2026): rutas con trenes directos en el GTFS vigente y sin cifras de Omio que lo contradigan
LOTE = ['zurich-lucerne', 'interlaken-lauterbrunnen', 'interlaken-lucerne', 'lucerne-bern', 'oslo-bergen', 'stockholm-gothenburg', 'stockholm-malmo', 'stmoritz-zermatt', 'montreux-interlaken', 'zurich-geneva', 'oslo-trondheim']
SRC.update({'interlaken-lauterbrunnen': 'SBB (opentransportdata.swiss)', 'interlaken-lucerne': 'SBB (opentransportdata.swiss)', 'lucerne-bern': 'SBB (opentransportdata.swiss)',
            'oslo-bergen': 'Entur', 'stockholm-malmo': 'Samtrafiken (Trafiklab)'})


# España (Renfe) y Austria (ÖBB), 20-dic-2026. Los feeds traen un solo operador: lo dicen la tabla, el texto, el título y el TrainTrip
ES_AT = ['barcelona-girona', 'barcelona-valencia', 'madrid-barcelona', 'madrid-malaga', 'madrid-seville', 'madrid-valencia', 'madrid-zaragoza', 'zaragoza-barcelona',
         'alicante-madrid', 'madrid-segovia', 'barcelona-seville', 'madrid-toledo', 'madrid-cordoba', 'madrid-granada', 'malaga-barcelona', 'seville-cordoba',
         'madrid-salamanca', 'girona-figueres', 'santiago-madrid', 'graz-vienna', 'innsbruck-vienna', 'vienna-salzburg', 'vienna-krems']
OPF = {'renfe2027': 'Renfe', 'oebb2027': 'ÖBB'}
OPNOTE = {
 'renfe2027': {'en': ' Official Renfe timetable (Ouigo and Iryo not included).', 'es': ' Horarios oficiales de Renfe (no incluye Ouigo ni Iryo).',
               'de': ' Offizieller Fahrplan von Renfe (ohne Ouigo und Iryo).', 'fr': ' Horaires officiels de la Renfe (Ouigo et Iryo non inclus).',
               'it': ' Orari ufficiali di Renfe (Ouigo e Iryo non inclusi).', 'pt': ' Horários oficiais da Renfe (não inclui Ouigo nem Iryo).',
               'ja': 'Renfeの公式時刻表です（OuigoとIryoは含みません）。', 'zh': 'Renfe 官方时刻表（不含 Ouigo 和 Iryo）。'},
 'oebb2027': {'en': ' Official ÖBB timetable (WESTbahn not included).', 'es': ' Horarios oficiales de ÖBB (no incluye WESTbahn).',
              'de': ' Offizieller Fahrplan der ÖBB (ohne WESTbahn).', 'fr': ' Horaires officiels des ÖBB (WESTbahn non inclus).',
              'it': ' Orari ufficiali di ÖBB (WESTbahn non incluso).', 'pt': ' Horários oficiais da ÖBB (não inclui WESTbahn).',
              'ja': 'ÖBBの公式時刻表です（WESTbahnは含みません）。', 'zh': 'ÖBB 官方时刻表（不含 WESTbahn）。'}}
# en la entradilla (que ya dice «horario oficial de Renfe») solo lo que falta
OPLEAD = {'renfe2027': {'en': ' Ouigo and Iryo are not included.', 'es': ' No incluye Ouigo ni Iryo.', 'de': ' Ouigo und Iryo sind nicht enthalten.', 'fr': ' Ouigo et Iryo ne sont pas inclus.',
                        'it': ' Ouigo e Iryo non sono inclusi.', 'pt': ' Não inclui Ouigo nem Iryo.', 'ja': 'OuigoとIryoは含みません。', 'zh': '不含 Ouigo 和 Iryo。'},
          'oebb2027': {'en': ' WESTbahn is not included.', 'es': ' No incluye WESTbahn.', 'de': ' WESTbahn ist nicht enthalten.', 'fr': ' WESTbahn n’est pas inclus.',
                       'it': ' WESTbahn non è incluso.', 'pt': ' Não inclui WESTbahn.', 'ja': 'WESTbahnは含みません。', 'zh': '不含 WESTbahn。'}}
ONE_OP = {'en': [(r'(?<![\d.,])1 (Renfe|ÖBB) Trains a Day', r'1 \1 Train a Day'), (r'There are 1 direct (Renfe|ÖBB) trains', r'There is 1 direct \1 train'),
                 (r'(?<![\d.,])1 direct (Renfe|ÖBB) trains', r'1 direct \1 train'), (r'there are 1 direct train', 'there is 1 direct train')],
          'es': [(r'(?<![\d.,])1 trenes de (Renfe|ÖBB)', r'1 tren de \1'), (r'(?<![\d.,])1 trenes directos', '1 tren directo')],
          'de': [(r'(?<![\d.,])1 (Renfe|ÖBB)-Züge', r'1 \1-Zug'), (r'(?<![\d.,])1 Direktzüge', '1 Direktzug')],
          'fr': [(r'(?<![\d.,])1 trains (Renfe|ÖBB)', r'1 train \1'), (r'(?<![\d.,])1 trains directs', '1 train direct')],
          'it': [(r'(?<![\d.,])1 treni (Renfe|ÖBB)', r'1 treno \1'), (r'(?<![\d.,])1 treni diretti', '1 treno diretto'), (r'ci sono 1 treno', 'c’è 1 treno')],
          'pt': [(r'(?<![\d.,])1 comboios (Renfe|ÖBB)', r'1 comboio \1'), (r'(?<![\d.,])1 comboios diretos', '1 comboio direto')], 'ja': [], 'zh': []}
OP_DE = {'Renfe': 'von Renfe', 'ÖBB': 'der ÖBB'}
TITLE_OP = {'en': '{a} to {b} by Train: {d}, {n} {op} Trains a Day', 'es': 'Tren de {a} a {b}: {d}, {n} trenes de {op} al día', 'de': 'Zug von {a} nach {b}: {d}, {n} {op}-Züge pro Tag',
            'fr': 'Train de {a} à {b} : {d}, {n} trains {op} par jour', 'it': 'Treno da {a} a {b}: {d}, {n} treni {op} al giorno', 'pt': 'Comboio de {a} para {b}: {d}, {n} comboios {op} por dia',
            'ja': '{a}から{b}への列車：最速{d}・{op}平日{n}本', 'zh': '{a}到{b}火车：最快{d}，{op}工作日{n}班'}


def qualify(t, l, op):
    """«22 trenes directos» → «22 trenes directos de Renfe» (el feed no trae a los otros operadores)."""
    rep = {'en': [(r'(\d+) direct trains', r'\1 direct ' + op + ' trains'), (r'(\d+) direct train\b', r'\1 direct ' + op + ' train')],
           'es': [(r'(\d+) trenes directos', r'\1 trenes directos de ' + op), (r'(\d+) tren directo', r'\1 tren directo de ' + op)],
           'de': [(r'(\d+) Direktzüge', r'\1 Direktzüge ' + OP_DE[op]), (r'(\d+) Direktzug\b', r'\1 Direktzug ' + OP_DE[op])],
           'fr': [(r'(\d+) trains directs', r'\1 trains directs ' + op), (r'(\d+) train direct\b', r'\1 train direct ' + op), (r'(\d+) départs directs', r'\1 départs directs ' + op)],
           'it': [(r'(\d+) treni diretti', r'\1 treni diretti ' + op), (r'(\d+) treno diretto', r'\1 treno diretto ' + op)],
           'pt': [(r'(\d+) comboios diretos', r'\1 comboios diretos da ' + op), (r'(\d+) comboio direto', r'\1 comboio direto da ' + op)],
           'ja': [(r'直通列車は(\d+)本', op + r'の直通列車は\1本'), (r'直通(\d+)本', op + r'の直通\1本'), (r'直通列車が(\d+)本', op + r'の直通列車が\1本')],
           'zh': [(r'有(\d+)班直达', r'有\1班' + op + '直达')]}
    for a, b in rep[l]:
        t = re.sub(a + r'(?! (?:' + re.escape(op) + r'|de ' + re.escape(op) + r'|da ' + re.escape(op) + r'|von|der))', b, t)
    return t


def h1_cities(slug, l):
    t = H.unescape(re.search(r'<h1[^>]*>([^<]*)', open(f'rutas/{slug}/{"" if l == "en" else l + "/"}index.html', encoding='utf8').read()).group(1)).strip()
    pats = {'en': [r'^(.+?) to (.+?)(?: by [Tt]rain| train)$'], 'es': [r'^Tren de (.+) a (.+)$', r'^Tren (\S+) (\S+)$'], 'fr': [r'^Train (?:de |d’)(.+) à (.+)$', r'^Train (\S+) (\S+)$'],
            'it': [r'^Treno da (.+) a (.+)$', r'^Treno (\S+) (\S+)$'], 'ja': [r'^(.+?)から(.+?)への列車$']}
    m = next((x for x in (re.match(p, t) for p in pats.get(l, [r'^(.+?) → (.+)$'])) if x), None)
    assert m, (slug, l, t)
    return m.group(1), m.group(2)


for _s in ES_AT:
    CITY[_s] = {l: h1_cities(_s, l) for l in LANGS}
    if _s == 'santiago-madrid':  # el nombre completo no entra en el título
        CITY[_s] = {l: ({'ja': 'サンティアゴ', 'zh': '圣地亚哥'}.get(l, 'Santiago'), c[1]) for l, c in CITY[_s].items()}
    SRC[_s] = 'Renfe' if _s in eu.ROUTES and eu.ROUTES[_s][0] == 'renfe2027' else 'ÖBB'


def fr_de(x):  # «de Interlaken» → «d’Interlaken»
    return re.sub(r"\b([Dd])e ([AEIOUÉaeioué])", r"\1’\2", x)


TITLE = {'en': '{a} to {b} by Train: {d}, {n} Trains a Day', 'es': 'Tren de {a} a {b}: {d}, {n} trenes al día', 'de': 'Zug von {a} nach {b}: {d}, {n} Züge pro Tag',
         'fr': 'Train de {a} à {b} : {d}, {n} trains par jour', 'it': 'Treno da {a} a {b}: {d}, {n} treni al giorno', 'pt': 'Comboio de {a} para {b}: {d}, {n} comboios por dia',
         'ja': '{a}から{b}への列車：最速{d}・平日{n}本', 'zh': '{a}到{b}火车：最快{d}，工作日{n}班'}
DESC = {'en': '{a} to {b} by train in {d} ({o}), with {n} direct trains on a weekday. Real timetable, stations and how to book.',
        'es': 'De {a} a {b} en tren en {d} ({o}), con {n} trenes directos en un día laborable. Horario real, estaciones y cómo reservar.',
        'de': 'Mit dem Zug von {a} nach {b} in {d} ({o}), {n} Direktzüge an Werktagen. Echter Fahrplan, Bahnhöfe und Buchung über Omio.',
        'fr': 'De {a} à {b} en train en {d} ({o}), avec {n} trains directs un jour de semaine. Horaire réel, gares et réservation.',
        'it': 'Da {a} a {b} in treno in {d} ({o}), con {n} treni diretti in un giorno feriale. Orario reale, stazioni e prenotazione.',
        'pt': 'De {a} para {b} de comboio em {d} ({o}), com {n} comboios diretos num dia útil. Horário real, estações e reserva.',
        'ja': '{a}から{b}まで最速{d}（{o}）、平日は直通{n}本。公式時刻表の発車時刻、駅、Omioでの予約方法。',
        'zh': '从{a}到{b}乘火车最快{d}（{o}），工作日有{n}班直达车。官方时刻表、车站和 Omio 订票方法。'}
TTDESC = {'en': '{n} direct trains on a weekday (12 January 2027); the fastest takes {d}.', 'es': '{n} trenes directos en un día laborable (12 de enero de 2027); el más rápido tarda {d}.',
          'de': '{n} Direktzüge an einem Werktag (12. Januar 2027); der schnellste braucht {d}.', 'fr': '{n} trains directs un jour de semaine (12 janvier 2027) ; le plus rapide met {d}.',
          'it': '{n} treni diretti in un giorno feriale (12 gennaio 2027); il più veloce impiega {d}.', 'pt': '{n} comboios diretos num dia útil (12 de janeiro de 2027); o mais rápido demora {d}.',
          'ja': '平日（2027年1月12日）の直通列車は{n}本、最速は{d}。', 'zh': '工作日（2027年1月12日）有{n}班直达列车，最快{d}。'}


# Vigencia que se cita en la tabla: solo el feed de SBB tiene horario anual (desde el 13-dic-2026)
VALID = {'en': ', valid from 13 December 2026', 'es': ', vigente desde el 13 de diciembre de 2026', 'de': ', gültig ab 13. Dezember 2026', 'fr': ', valable dès le 13 décembre 2026',
         'it': ', valido dal 13 dicembre 2026', 'pt': ', em vigor desde 13 de dezembro de 2026', 'ja': '、2026年12月13日から有効', 'zh': '，2026年12月13日起有效'}


# Frases de la plantilla europea que se sincronizan con la tabla (texto exacto de generate-routes)
SYNC = {
 'en': [('with several departures a day', 'with {n} direct trains on a weekday'), ('Several trains run each day', '{n} direct trains run on a weekday'), ('>Several daily<', '>{n} on weekdays<'), ('with several departures throughout the day', 'with {n} direct trains on a weekday'), ('There are multiple departures daily', 'There are {n} direct trains on a weekday')],
 'es': [('con varias salidas al día', 'con {n} trenes directos en un día laborable'), ('Hay varias salidas cada día', 'Hay {n} trenes directos en un día laborable'), ('>Varios al día<', '>{n} en días laborables<'), ('con varias salidas a lo largo del día', 'con {n} trenes directos en un día laborable'), ('Hay varias salidas diarias', 'Hay {n} trenes directos en un día laborable'), ('Hay salidas varias veces al día', 'Hay {n} trenes directos en un día laborable')],
 'fr': [('avec plusieurs départs par jour', 'avec {n} trains directs un jour de semaine'), ('Plusieurs trains circulent chaque jour', '{n} trains directs circulent un jour de semaine'), ('>Plusieurs par jour<', '>{n} en semaine<'), ('avec plusieurs départs tout au long de la journée', 'avec {n} trains directs un jour de semaine'), ('Il y a plusieurs départs chaque jour', 'Il y a {n} départs directs un jour de semaine'), ('Il y a plusieurs départs quotidiens', 'Il y a {n} trains directs un jour de semaine')],
 'it': [('con diverse partenze al giorno', 'con {n} treni diretti in un giorno feriale'), ('Ci sono più partenze ogni giorno', 'Ci sono {n} treni diretti in un giorno feriale'), ('>Diverse al giorno<', '>{n} nei feriali<'), ('con diverse partenze durante la giornata', 'con {n} treni diretti in un giorno feriale'), ('Ci sono più partenze al giorno', 'Ci sono {n} treni diretti in un giorno feriale'), ('Ci sono diverse partenze giornaliere', 'Ci sono {n} treni diretti in un giorno feriale')],
 'ja': [('1日に何本もあります。', '平日は直通列車が{n}本あります。'), ('1日に複数あるので', '平日は直通{n}本あるので'), ('>1日に数本<', '>平日{n}本<'), ('1日に何本も出ています。', '平日は直通列車が{n}本出ています。'), ('1日に何本もあるので', '平日は直通{n}本あるので')],
 'de': [], 'pt': [], 'zh': [],
}
# Formas en que cada plantilla escribe una duración. Cada estilo es (con horas y minutos, con horas exactas, solo minutos);
# la duración vieja se busca en todos los estilos del idioma y se cambia por la nueva en el MISMO estilo.
W = {'en': ('minutes', 'minute', 'hours', 'hour'), 'es': ('minutos', 'minuto', 'horas', 'hora'), 'fr': ('minutes', 'minute', 'heures', 'heure'),
     'it': ('minuti', 'minuto', 'ore', 'ora'), 'pt': ('minutos', 'minuto', 'horas', 'hora'), 'de': ('Minuten', 'Minute', 'Stunden', 'Stunde')}


def styles(l):
    st = []
    if l in ('en', 'es', 'fr', 'it'):
        st.append((lambda h, m: f'{h}h {m:02d}m', lambda h: f'{h}h 00m', lambda m: f'0h {m:02d}m'))     # plantilla europea «1h 05m», «0h 50m»
    if l in ('en', 'es', 'fr', 'it', 'pt'):
        st.append((lambda h, m: f'{h}h{m:02d}', lambda h: f'{h}h', None))                                # títulos «1h50», «7h»
    if l in W:
        mi, m1, hs, h1 = W[l]; y = {'en': ' ', 'es': ' y ', 'fr': ' ', 'it': ' e ', 'pt': ' e ', 'de': ' und '}[l]
        hw = lambda h: f'{h} {h1 if h == 1 else hs}'; mw = lambda m: f'{m} {m1 if m == 1 else mi}'
        st.append((lambda h, m: hw(h) + y + mw(m), hw, mw))                                               # «1 hora y 5 minutos»
        st.append((None, None, lambda m: f'{m} min'))
    if l == 'de':
        st.append((lambda h, m: f'{h} Std. {m} Min.', lambda h: f'{h} Std.', lambda m: f'{m} Min.'))
    if l == 'ja':
        st.append((lambda h, m: f'{h}時間{m}分', lambda h: f'{h}時間', lambda m: f'{m}分'))
        JA = (lambda h, m: f'{h}時間{m}分', lambda h: f'{h}時間', lambda m: f'{m}分')
        st.append(('JA_HM',))  # «1h 05m» en páginas japonesas: se reemplaza por la forma japonesa (ver change_duration)
        st.append((None, None, lambda m: f'0時間{m}分'))
    if l == 'zh':
        st.append((lambda h, m: f'{h}小时{m}分钟', lambda h: f'{h}小时', lambda m: f'{m}分钟'))
        st.append((lambda h, m: f'{h}小时{m}分', None, None))
    return st


def fmt_style(stl, total):
    full, hour, mins = stl; h, m = divmod(total, 60)
    if h and m: return full(h, m) if full else None
    if h: return (hour(h) if hour else (full(h, 0) if full else None))
    return mins(m) if mins else None


def change_duration(h, l, old, new):
    """Cambia la duración vieja por la nueva en todos los estilos del idioma (de la forma más larga a la más corta)."""
    pairs = []
    for stl in styles(l):
        if stl == ('JA_HM',):
            h0, m0 = divmod(old, 60)
            pairs.append((f'{h0}h {m0:02d}m', dur_page(new, 'ja')))
            continue
        a, b = fmt_style(stl, old), fmt_style(stl, new)
        if a and not b:  # el estilo no tiene forma para la nueva (p. ej. «7h» → 6 h 37): se usa la forma completa del estilo
            b = stl[0](*divmod(new, 60)) if stl[0] else None
        if a and b and a != b: pairs.append((a, b))
    log = []; marks = []
    # dos pasos con marcadores: un reemplazo no debe volver a tocar lo que cambió otro («8h 00m» → «8h 26m» y después «8h»)
    for k_, (a, b) in enumerate(sorted(set(pairs), key=lambda x: -len(x[0]))):
        # no tocar el final de un rango («15 bis 20 Minuten vor der Abfahrt», «15 a 20 minutos antes»): no es la duración del viaje
        rx = (r'(?<![0-9A-Za-z])(?<!\d bis )(?<!\d a )(?<!\d to )(?<!\d à )(?<!\d e )(?<!\d y )(?<!\d-)(?<!\d–)(?<!\d〜)(?<!\d～)'
              + re.escape(a) + r'(?![0-9A-Za-zÀ-ÿ])')
        k = len(re.findall(rx, h))
        if k: h = re.sub(rx, f'\x01{k_}\x01', h); marks.append((k_, b)); log.append(f'«{a}» → «{b}» ×{k}')
    for k_, b in marks: h = h.replace(f'\x01{k_}\x01', b)
    return h, log


# Textos propios de cada ruta corregidos con el horario 2027 (misma fuente, semana del 11 al 17-ene-2027)
ROUTE_FIX = {
 ('zurich-lucerne', 'en'): [('with trains typically every 15-30 minutes throughout the day', 'with two direct trains an hour throughout the day'),],
 ('zurich-lucerne', 'fr'): [('des trains toutes les 15 à 30 minutes tout au long de la journée', 'deux trains directs par heure tout au long de la journée'),],
 ('zurich-lucerne', 'it'): [('treni ogni 15-30 minuti durante tutta la giornata', 'due treni diretti all’ora durante tutta la giornata'),],
 ('zurich-lucerne', 'ja'): [('ふだんは15〜30分間隔です', '直通列車は1時間に2本です'),],
 ('zurich-lucerne', 'es'): [('con trenes cada 15-30 minutos durante todo el día', 'con dos trenes directos por hora durante todo el día'),],
}


def kind(x, l):
    if x['cat']: return x['cat']                       # SBB: IR70, IR75, IC...
    t = T[l]['hs'] if x['rtype'] == '101' else T[l]['ld'] if x['rtype'] == '102' else ''
    return f"{x['operator']} ({t})" if t else x['operator']


def dur_page(m, l='en'):  # formato de cada plantilla europea («3h 25m», «3 Std. 25 Min.», «3h25», «3時間25分»)
    h, mi = divmod(m, 60)
    if l == 'de': return (f'{h} Std. {mi} Min.' if mi else f'{h} Std.') if h else f'{mi} Min.'
    if l == 'pt': return (f'{h}h{mi:02d}' if mi else f'{h}h') if h else f'{mi} min'
    if l == 'ja': return (f'{h}時間{mi}分' if mi else f'{h}時間') if h else f'{mi}分'
    if l == 'zh': return (f'{h}小时{mi}分' if mi else f'{h}小时') if h else f'{mi}分钟'
    return f'{h}h {mi:02d}m' if h else f'{mi} min'


def hm(t, html=True):
    """Hora del día de servicio: 24:08 = 00:08 de la madrugada siguiente (+1)."""
    h, m = t.split(':')
    if int(h) < 24: return t
    return f'{int(h) - 24:02d}:{m}' + (' <small>+1</small>' if html else ' (+1)')


# Carga diferida: la misma de Japón/China, con horas de madrugada (+1)
EU_LAZY_JS = kb.LAZY_JS.replace('var L=d.dataset.l,', 'var L=d.dataset.l,tt=function(t){var x=t.split(":"),h=+x[0];return h>=24?("0"+(h-24)).slice(-2)+":"+x[1]+" <small>+1</small>":t},', 1).replace('"><td>"+r[0]+"</td>', '"><td>"+tt(r[0])+"</td>', 1)


def row(r, l, fast):
    a, nx = kb.arr(r['dep'], r['min'])
    return (f'<tr{" class=\"fast\"" if r["min"] == fast else ""}><td>{hm(r["dep"])}</td><td>{a}{f" <small>+{nx}</small>" if nx else ""}</td>'
            f'<td>{H.escape(r["train"])}</td><td>{kb.dur(r["min"], l)}</td></tr>')


def block(slug, l, d):
    L = T[l]; rows = d['trains']; n = len(rows); fast = d['fastest']
    vals = [str(n), kb.dur(fast, l), hm(rows[0]['dep'], False), hm(rows[-1]['dep'], False)]
    summ = ''.join(f'<div><b>{v}</b><span>{k}</span></div>' for k, v in zip(L['sum'], vals))
    by = {}
    for r in sorted(rows, key=lambda r: r['min']): by.setdefault(kind(r, l), [])
    for r in rows: by[kind(r, l)].append(r)
    byt = ''.join(f'<tr><td>{H.escape(k)}</td><td>{len(v)}</td><td>{kb.dur(min(x["min"] for x in v), l)}</td><td>{hm(v[0]["dep"], False)}</td><td>{hm(v[-1]["dep"], False)}</td></tr>' for k, v in by.items())
    byt = f'<div class="dep-wrap"><table><thead><tr>{"".join(f"<th>{c}</th>" for c in L["by"])}</tr></thead><tbody>{byt}</tbody></table></div>'
    import collections
    hrs = collections.Counter(int(r['dep'][:2]) for r in rows); hs = list(range(min(hrs), max(hrs) + 1)); mx = max(hrs.values())
    bars = ''.join(f'<i style="height:{max(3, round(hrs.get(h, 0) / mx * 60))}px" title="{h:02d}:00 · {hrs.get(h, 0)}"></i>' for h in hs)
    labs = ''.join(f'<span>{h % 24}</span>' for h in hs)
    head = f'<thead><tr>{"".join(f"<th>{c}</th>" for c in L["cols"])}</tr></thead>'
    a, b = d['station_a'][0], d['station_b'][0]
    out = (f'{kb.CSS}<style>.dep table td:first-child,.dep table td:nth-child(3){{white-space:normal}}</style><section class="dep" id="salidas"><h2>{L["h2"]}</h2><p class="dep-lead">{H.escape(L["lead"].format(n=n, a=a, b=b, date=L["date"], src=SRC[slug], v=VALID[l] if eu.ROUTES[slug][0] == 'sbb2027' else ''))}{H.escape(SPECIAL[slug]['note'][l]) if slug in SPECIAL else ''}{H.escape(OPLEAD[eu.ROUTES[slug][0]][l]) if eu.ROUTES[slug][0] in OPLEAD else ''}</p>'
           f'<div class="dep-sum">{summ}</div>{byt}'
           + (f'<h3>{L["hours"]}</h3><div class="dep-hours" style="--n:{len(hs)}" aria-hidden="true">{bars}</div><div class="dep-hlab" style="--n:{len(hs)}">{labs}</div>' if n >= 4 else ''))  # con 1-3 trenes el gráfico no aporta
    if n <= 25:
        out += f'<h3>{ONE_ALL[l] if n == 1 else L["all"].format(n=n)}</h3><div class="dep-wrap"><table>{head}<tbody>{"".join(row(r, l, fast) for r in rows)}</tbody></table></div>'
    else:
        keyr = rows[:5] + sorted(rows, key=lambda r: r['min'])[:5] + rows[-5:]
        seen = []; [seen.append(r) for r in sorted(keyr, key=lambda r: r['dep']) if r not in seen]
        out += (f'<h3>{L["key"]}</h3><div class="dep-wrap"><table>{head}<tbody>{"".join(row(r, l, fast) for r in seen)}</tbody></table></div>'
                f'<details data-deps="/{DEPS}{slug}.json" data-l="{l}"><summary>{L["all"].format(n=n)}</summary><div class="dep-wrap"><table>{head}<tbody><tr><td colspan="4">{L["load"]}</td></tr></tbody></table></div></details>')
    opn = OPNOTE.get(eu.ROUTES[slug][0], {}).get(l, '').strip()
    return out + f'<p class="dep-note">{H.escape(opn) + " " if opn else ""}{L["note"]}</p></section>\n    '


def textual(h, l, old_txt, new_txt):
    """Reemplaza un texto en HTML visible, atributos y JSON-LD (formas: tal cual, escapado HTML y escapado JSON)."""
    # en dos pasos con marcadores: el texto nuevo puede contener al viejo (título «41 min» → «41 min, 40 trenes al día»)
    forms = [(old_txt, new_txt), (H.escape(old_txt), H.escape(new_txt)), (json.dumps(old_txt, ensure_ascii=False)[1:-1], json.dumps(new_txt, ensure_ascii=False)[1:-1])]
    for i, (a, _) in enumerate(forms):
        if a: h = re.sub(re.escape(a) + r'(?![^<"]*\x00)', f'\x00{i}\x00', h)
    for i, (_, b) in enumerate(forms):
        h = h.replace(f'\x00{i}\x00', b)
    return h


def main():
    log = {}
    sel = ONLY or LOTE
    todo = eu.departures_many([r for r in sel if r not in CHAIN], [DAY]) if [r for r in sel if r not in CHAIN] else {}
    if [r for r in sel if r in CHAIN]: todo.update(eu.departures_chain([r for r in sel if r in CHAIN], [DAY]))
    no = [r for r in sel if eu.ROUTES[r][0] == 'entur']
    if no:
        for (r, _), v in eu.departures_many(no, [DAY_NO]).items(): todo[(r, DAY)] = v
    old_n = {k: v['n'] for k, v in todo.items()}   # cifras de un solo viaje: las que ya están publicadas en las rutas MERGE
    if [r for r in sel if r in MERGE]:
        for k, v in eu.departures_chain([r for r in sel if r in MERGE], [DAY]).items():
            base = todo[k]
            for x in v['trains']:
                h, m_ = map(int, x['dep'].split(':'))
                if h >= 28 or any(y['dep'] == x['dep'] and y['min'] == x['min'] for y in base['trains']): continue
                x.pop('legs', None); x.setdefault('from', base['station_a'][0]); x.setdefault('to', base['station_b'][0]); base['trains'].append(x)
            base['trains'].sort(key=lambda x: (x['dep'], x['min']))
            base['n'] = len(base['trains']); base['fastest'] = min(x['min'] for x in base['trains'])
            base['operators'] = sorted({x['operator'] for x in base['trains']})
    for v in todo.values():
        for x in v['trains']:
            c = x['train'].split(' ')[0]
            if c in TRAIN_NAME: x['train'] = x['train'].replace(c, TRAIN_NAME[c], 1); x['cat'] = TRAIN_NAME[c]
    for slug in (ONLY or LOTE):
        d = todo[(slug, DAY)]; n = d['n']; fast = d['fastest']
        if not n: raise SystemExit(f'{slug}: sin trenes directos el {DAY}')
        rows_json = {'fast': fast, 'rows': [[r['dep'], r['min'], r['train']] for r in d['trains']]}
        if n > 25 and not SOLO_TT:
            os.makedirs(DEPS, exist_ok=True); json.dump(rows_json, open(DEPS + slug + '.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
        # duración publicada: se lee UNA vez de la página en inglés, antes de escribir ninguna (en modo --publicar se pisa)
        en_h = open(f'rutas/{slug}/index.html', encoding='utf8').read()
        old = re.search(r'Duration: (?:(\d+)h )?(\d+)(?:m| min)', en_h); om = int(old.group(1) or 0) * 60 + int(old.group(2))
        for l in LANGS:
            src = f'rutas/{slug}/{"" if l == "en" else l + "/"}index.html'
            h = open(src, encoding='utf8').read(); ch = []
            if 'id="salidas"' in h and REEMPLAZAR and (slug in MERGE or eu.ROUTES[slug][0] == 'entur'):
                i0 = h.find('id="salidas"'); s0 = h.rfind(kb.CSS, 0, i0); e0 = h.find('</section>', i0) + len('</section>')
                if s0 == -1 or e0 < len('</section>'): raise SystemExit(f'{src}: no se encontró el bloque de salidas para reemplazar')
                if h[e0:e0 + 5] == '\n    ': e0 += 5
                h = h[:s0] + h[e0:]; ch.append('tabla de salidas anterior quitada')
                # la frase de omio_fix usa «6 h 52 min», un estilo que change_duration no cubre
                if om != fast: h = h.replace('%d h %d min' % divmod(om, 60), '%d h %d min' % divmod(fast, 60))
                on_ = old_n[(slug, DAY)]
                if on_ != n:
                    opf_ = OPF.get(eu.ROUTES[slug][0])
                    for a, b in SYNC[l]:
                        bo, bnew = b.format(n=on_), b.format(n=n)
                        if opf_: bo, bnew = qualify(bo, l, opf_), qualify(bnew, l, opf_)
                        if bo in h: h = textual(h, l, bo, bnew); ch.append(f'«{bo}» → «{bnew}»')
            if 'id="salidas"' in h and not SOLO_TT:
                raise SystemExit(f'{src} ya tiene tabla de salidas: no se aplica dos veces')
            if SOLO_TT and 'id="salidas"' not in h:
                continue
            if slug in OMIO_ROUTES and not SOLO_TT:
                h, ok = omio_fix(h, l, slug, n, fast)
                if ok: ch.append('frases de Omio reescritas con el GTFS')
            # 1) duración más rápida: la de la página (leída de la versión en inglés) por la del GTFS

            if om != fast and slug not in SPECIAL and not SOLO_TT:
                h, lg = change_duration(h, l, om, fast); ch += lg
                h = h.replace('Min..', 'Min.').replace('Std..', 'Std.')
            if slug in ES_AT and om != fast and not SOLO_TT:
                h0, m0 = divmod(om, 60); h1, m1 = divmod(fast, 60)
                if h0 and h1: h = re.sub(rf'(?<![\d〜~-]){h0} h {m0:02d}(?= min|[ ,.;)–]| ;)', f'{h1} h {m1:02d}', h)
                if not h0 and not h1 and l == 'ja': h = re.sub(rf'(?<![\d〜~-]){m0} min', f'{m1} min', h)
            # 2) cantidad de trenes en las frases vagas de la plantilla
            h = h.replace('Min..', 'Min.').replace('Std..', 'Std.')
            for a, b in ([] if (slug in SPECIAL or SOLO_TT) else SYNC[l]):
                bb = b.format(n=n)
                if OPF.get(eu.ROUTES[slug][0]): bb = qualify(bb, l, OPF[eu.ROUTES[slug][0]])
                if a in h: h = h.replace(a, bb); ch.append(f'«{a}» → «{bb}»')
            for a_, b_ in ([] if SOLO_TT else ROUTE_FIX.get((slug, l), [])):
                assert a_ in h, (slug, l, a_)
                h = textual(h, l, a_, b_); ch.append(f'texto propio: «{a_}» → «{b_}»')
            title = H.unescape(re.search(r'<title>(.*?)</title>', h, re.S).group(1)).strip()
            # 3) título y descripción con las dos cifras
            ca, cb = CITY[slug][l]
            ops = ' / '.join(sorted({x['operator'].replace('Schweizerische Bundesbahnen SBB', 'SBB').replace('BLS AG (bls)', 'BLS').replace('Berner Oberland-Bahnen', 'BOB') for x in d['trains']}))
            if all(x['cat'] in TRAIN_NAME.values() for x in d['trains']): ops = ' / '.join(sorted({x['cat'] for x in d['trains']}))  # Glacier Express, no las compañías de cada tramo
            nt = TITLE[l].format(a=ca, b=cb, d=dur_page(fast, l), n=n)
            nd = DESC[l].format(a=ca, b=cb, d=dur_page(fast, l), n=n, o=ops)
            if l == 'fr': nt, nd = fr_de(nt), fr_de(nd)
            opf = OPF.get(eu.ROUTES[slug][0])
            if opf:
                nt = TITLE_OP[l].format(a=ca, b=cb, d=dur_page(fast, l), n=n, op=opf)
                if l == 'de' and len(nt) > 70: nt = f'Zug {ca}–{cb}: {dur_page(fast, l)}, {n} {opf}-Züge pro Tag'
                nd = qualify(re.sub(r' ?[（(]' + re.escape(ops) + r'[)）]', '', DESC[l].format(a=ca, b=cb, d=dur_page(fast, l), n=n, o=ops)), l, opf)
                if l == 'fr': nt, nd = fr_de(nt), fr_de(nd)
            if slug in SPECIAL:
                nt = SPECIAL[slug]['title'][l].format(d=dur_page(fast, l), n=n); nd = SPECIAL[slug]['desc'][l].format(d=dur_page(fast, l), n=n)
            h = textual(h, l, title, nt); h = textual(h, l, H.unescape(re.search(r'<meta name="description" content="([^"]*)"', h).group(1)), nd)
            ch.append(f'título «{title}» → «{nt}»')
            # 4) JSON-LD TrainTrip: estaciones por código GTFS, operadores y las cifras de la tabla
            tt = {'@type': 'TrainTrip', 'name': f'{ca} → {cb}',
                  'departureStation': {'@type': 'TrainStation', 'name': d['station_a'][0]}, 'arrivalStation': {'@type': 'TrainStation', 'name': d['station_b'][0]},
                  'provider': [{'@type': 'Organization', 'name': o} for o in ops.split(' / ')],
                  'description': (lambda t: qualify(t, l, opf) if opf else t)((SPECIAL[slug]['tt'][l] if slug in SPECIAL else TTDESC[l]).format(n=n, d=dur_page(fast, l))),
                  'url': f'https://glosx.app/rutas/{slug}/' + ('' if l == 'en' else l + '/')}

            def put_tt(m):
                o = json.loads(m.group(1)); g = o.get('@graph')
                if isinstance(g, list):
                    for i, x in enumerate(g):
                        if x.get('@type') == 'TrainTrip':
                            g[i] = tt; return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + '</script>'
                elif o.get('@type') == 'TrainTrip':  # bloque propio (no dentro de @graph): se reemplaza entero
                    return '<script type="application/ld+json">' + json.dumps({'@context': o.get('@context', 'https://schema.org'), **tt}, ensure_ascii=False) + '</script>'
                return m.group(0)
            h2 = re.sub(r'<script type="application/ld\+json">(.*?)</script>', put_tt, h, flags=re.S)
            if h2 == h and '"@type": "TrainTrip"' not in h and '"@type":"TrainTrip"' not in h:
                h2 = h.replace('</head>', '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', **tt}, ensure_ascii=False) + '</script>\n</head>', 1)
                ch.append('TrainTrip agregado')
            else:
                ch.append('TrainTrip actualizado')
            h = h2
            # 5) tabla antes del primer H2 del contenido
            if not SOLO_TT:
                m = re.search(r'<h2[\s>]', h[h.find('<main'):]); k = h.find('<main') + m.start()
                h = h[:k] + block(slug, l, d) + h[k:]
                if n > 25 and EU_LAZY_JS not in h: h = h.replace('\n</body>', '\n' + EU_LAZY_JS + '\n</body>', 1)
            if n == 1:
                for a_, b_ in ONE[l]: h = h.replace(a_, b_)
                for a_, b_ in (ONE_OP[l] if OPF.get(eu.ROUTES[slug][0]) else []): h = re.sub(a_, b_, h)
            if eu.ROUTES[slug][0] == 'entur': h = h.replace(*DATE_NO[l])
            dst = OUT + src; os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w', encoding='utf8').write(h)
            log[f'{slug}/{l}'] = ch
    print(json.dumps(log, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
