"""Bloque «Salidas de un día laborable» en las rutas de Japón y China (8 idiomas), con datos de la búsqueda real de Klook.

Datos: scripts/data/klook-departures-<jp|cn>.json  {slug: {"o": ..., "d": ..., "rows": [[salida, minutos, tren, clases], ...]}}
(martes 2027-01-12, consultado el 22-dic-2026; solo trenes directos de Klook, sin precios).

En el HTML inicial: resumen, tabla por tipo de tren, clases de asiento que vende Klook, salidas por hora y hasta 15 salidas
clave (primeras, más rápidas y últimas). Si hay más de 25 salidas, la lista completa va en assets/data/deps/<slug>.json y se
pinta solo al abrir el desplegable; si hay 25 o menos, va entera en el HTML.
Uso: python3 scripts/klook-departures-block.py jp|cn [--rutas a,b] [--langs en,es] [--dry]
"""
import argparse, collections, html as H, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
DATE = {'en': 'Tuesday, 12 January 2027', 'es': 'martes 12 de enero de 2027', 'de': 'Dienstag, 12. Januar 2027', 'fr': 'mardi 12 janvier 2027',
        'it': 'martedì 12 gennaio 2027', 'pt': 'terça-feira, 12 de janeiro de 2027', 'ja': '2027年1月12日（火）', 'zh': '2027年1月12日（星期二）'}
CHK = {'en': '22 December 2026', 'es': '22 de diciembre de 2026', 'de': '22. Dezember 2026', 'fr': '22 décembre 2026', 'it': '22 dicembre 2026',
       'pt': '22 de dezembro de 2026', 'ja': '2026年12月22日', 'zh': '2026年12月22日'}
T = {
 'en': dict(h2='Departures on a weekday', lead='{n} direct trains on {date}, according to the Klook search results (checked on {chk}).',
            sum=['Direct trains', 'Fastest', 'First', 'Last'], by=['Train', 'Per day', 'Fastest', 'First', 'Last'], hours='Departures per hour',
            key='Key departures', cols=['Departs', 'Arrives', 'Train', 'Time'], all='All {n} departures', classes='Seat classes on Klook for this route',
            stations='Stations', note='Timetables change on holidays and around New Year: check your date when you book.', load='Loading…'),
 'es': dict(h2='Salidas de un día laborable', lead='{n} trenes directos el {date}, según la búsqueda de Klook (consultada el {chk}).',
            sum=['Trenes directos', 'El más rápido', 'Primero', 'Último'], by=['Tren', 'Por día', 'El más rápido', 'Primero', 'Último'], hours='Salidas por hora',
            key='Salidas clave', cols=['Sale', 'Llega', 'Tren', 'Duración'], all='Las {n} salidas', classes='Clases de asiento que vende Klook en esta ruta',
            stations='Estaciones', note='Los horarios cambian en feriados y alrededor de Año Nuevo: confirma tu fecha al reservar.', load='Cargando…'),
 'de': dict(h2='Abfahrten an einem Werktag', lead='{n} Direktzüge am {date}, laut den Suchergebnissen von Klook (abgerufen am {chk}).',
            sum=['Direktzüge', 'Schnellster', 'Erster', 'Letzter'], by=['Zug', 'Pro Tag', 'Schnellster', 'Erster', 'Letzter'], hours='Abfahrten pro Stunde',
            key='Wichtige Abfahrten', cols=['Ab', 'An', 'Zug', 'Dauer'], all='Alle {n} Abfahrten', classes='Sitzklassen bei Klook auf dieser Strecke',
            stations='Bahnhöfe', note='Fahrpläne ändern sich an Feiertagen und rund um Neujahr: prüfe dein Datum bei der Buchung.', load='Wird geladen…'),
 'fr': dict(h2='Départs un jour de semaine', lead='{n} trains directs le {date}, d’après les résultats de recherche de Klook (consultés le {chk}).',
            sum=['Trains directs', 'Le plus rapide', 'Premier', 'Dernier'], by=['Train', 'Par jour', 'Le plus rapide', 'Premier', 'Dernier'], hours='Départs par heure',
            key='Départs clés', cols=['Départ', 'Arrivée', 'Train', 'Durée'], all='Les {n} départs', classes='Classes vendues par Klook sur ce trajet',
            stations='Gares', note='Les horaires changent les jours fériés et autour du Nouvel An : vérifiez votre date au moment de réserver.', load='Chargement…'),
 'it': dict(h2='Partenze in un giorno feriale', lead='{n} treni diretti {date}, secondo i risultati di ricerca di Klook (consultati il {chk}).',
            sum=['Treni diretti', 'Il più veloce', 'Primo', 'Ultimo'], by=['Treno', 'Al giorno', 'Il più veloce', 'Primo', 'Ultimo'], hours='Partenze per ora',
            key='Partenze principali', cols=['Partenza', 'Arrivo', 'Treno', 'Durata'], all='Tutte le {n} partenze', classes='Classi vendute da Klook su questo percorso',
            stations='Stazioni', note='Gli orari cambiano nei festivi e intorno a Capodanno: controlla la tua data quando prenoti.', load='Caricamento…'),
 'pt': dict(h2='Partidas num dia útil', lead='{n} comboios diretos na {date}, segundo os resultados de pesquisa da Klook (consultados a {chk}).',
            sum=['Comboios diretos', 'O mais rápido', 'Primeiro', 'Último'], by=['Comboio', 'Por dia', 'O mais rápido', 'Primeiro', 'Último'], hours='Partidas por hora',
            key='Partidas principais', cols=['Partida', 'Chegada', 'Comboio', 'Duração'], all='As {n} partidas', classes='Classes que a Klook vende nesta rota',
            stations='Estações', note='Os horários mudam nos feriados e perto do Ano Novo: confirme a sua data ao reservar.', load='A carregar…'),
 'ja': dict(h2='平日の発車時刻', lead='{date}の直通列車は{n}本です（Klookの検索結果、{chk}確認）。',
            sum=['直通列車', '最速', '始発', '最終'], by=['列車', '1日の本数', '最速', '始発', '最終'], hours='時間帯別の本数',
            key='主な発車時刻', cols=['発', '着', '列車', '所要時間'], all='全{n}本の発車時刻', classes='このルートでKlookが販売している座席',
            stations='駅', note='祝日や年末年始は時刻が変わります。予約時にご希望の日付をご確認ください。', load='読み込み中…'),
 'zh': dict(h2='工作日发车时刻', lead='{date}共有{n}班直达列车（据 Klook 搜索结果，{chk}查询）。',
            sum=['直达列车', '最快', '首班', '末班'], by=['车次', '每天', '最快', '首班', '末班'], hours='每小时发车数',
            key='主要车次', cols=['出发', '到达', '车次', '用时'], all='全部{n}班', classes='Klook 在这条线路上出售的席别',
            stations='车站', note='节假日和元旦前后时刻会有变化，预订时请确认你的日期。', load='加载中…'),
}
CLASS_NAMES = {
 'U': {'en': 'Non-reserved', 'es': 'No reservado', 'de': 'Ohne Reservierung', 'fr': 'Non réservé', 'it': 'Non riservato', 'pt': 'Não reservado', 'ja': '自由席', 'zh': '自由席'},
 'R': {'en': 'Reserved (ordinary car)', 'es': 'Reservado (coche estándar)', 'de': 'Reserviert (Normalwagen)', 'fr': 'Réservé (voiture ordinaire)', 'it': 'Riservato (carrozza ordinaria)', 'pt': 'Reservado (carruagem normal)', 'ja': '指定席（普通車）', 'zh': '指定席（普通车厢）'},
 'G': {'en': 'Green Car', 'es': 'Green Car (primera)', 'de': 'Green Car (1. Klasse)', 'fr': 'Green Car (1re classe)', 'it': 'Green Car (1ª classe)', 'pt': 'Green Car (1.ª classe)', 'ja': 'グリーン車', 'zh': '绿色车厢'},
 'X': {'en': 'GranClass', 'es': 'GranClass', 'de': 'GranClass', 'fr': 'GranClass', 'it': 'GranClass', 'pt': 'GranClass', 'ja': 'グランクラス', 'zh': 'GranClass'},
 'P': {'en': 'Premium seats and private rooms', 'es': 'Asientos premium y compartimentos', 'de': 'Premiumsitze und Abteile', 'fr': 'Sièges premium et compartiments', 'it': 'Posti premium e scompartimenti', 'pt': 'Lugares premium e compartimentos', 'ja': 'プレミアム席・個室', 'zh': '高级座席和包厢'},
 'business': {'en': 'Business class', 'es': 'Clase business', 'de': 'Business Class', 'fr': 'Classe affaires', 'it': 'Business class', 'pt': 'Classe executiva', 'ja': 'ビジネスクラス', 'zh': '商务座'},
 'first': {'en': 'First class', 'es': 'Primera clase', 'de': '1. Klasse', 'fr': 'Première classe', 'it': 'Prima classe', 'pt': 'Primeira classe', 'ja': '一等座', 'zh': '一等座'},
 'second': {'en': 'Second class', 'es': 'Segunda clase', 'de': '2. Klasse', 'fr': 'Deuxième classe', 'it': 'Seconda classe', 'pt': 'Segunda classe', 'ja': '二等座', 'zh': '二等座'},
 'standing_ticket': {'en': 'Standing ticket', 'es': 'Billete de pie', 'de': 'Stehplatz', 'fr': 'Billet debout', 'it': 'Biglietto in piedi', 'pt': 'Bilhete de pé', 'ja': '立席', 'zh': '无座'},
 'premium_first': {'en': 'Premium first class', 'es': 'Primera clase preferente', 'de': '1. Klasse Premium', 'fr': 'Première classe premium', 'it': 'Prima classe premium', 'pt': 'Primeira classe premium', 'ja': '優選一等座', 'zh': '优选一等座'},
 'special': {'en': 'Special class', 'es': 'Clase especial', 'de': 'Sonderklasse', 'fr': 'Classe spéciale', 'it': 'Classe speciale', 'pt': 'Classe especial', 'ja': '特等座', 'zh': '特等座'},
 'hard_seat': {'en': 'Hard seat', 'es': 'Asiento duro', 'de': 'Harter Sitz', 'fr': 'Siège dur', 'it': 'Posto duro', 'pt': 'Assento duro', 'ja': '硬座', 'zh': '硬座'},
 'soft_seat': {'en': 'Soft seat', 'es': 'Asiento blando', 'de': 'Weicher Sitz', 'fr': 'Siège mou', 'it': 'Posto morbido', 'pt': 'Assento macio', 'ja': '軟座', 'zh': '软座'},
 'hard_sleeper': {'en': 'Hard sleeper (6-berth)', 'es': 'Litera dura (6 camas)', 'de': 'Harter Schlafwagen (6 Betten)', 'fr': 'Couchette dure (6 places)', 'it': 'Cuccetta dura (6 posti)', 'pt': 'Beliche duro (6 camas)', 'ja': '硬臥（6人寝台）', 'zh': '硬卧'},
 'soft_sleeper': {'en': 'Soft sleeper (4-berth)', 'es': 'Litera blanda (4 camas)', 'de': 'Weicher Schlafwagen (4 Betten)', 'fr': 'Couchette molle (4 places)', 'it': 'Cuccetta morbida (4 posti)', 'pt': 'Beliche macio (4 camas)', 'ja': '軟臥（4人寝台）', 'zh': '软卧'},
 'deluxe_soft_sleeper': {'en': 'Deluxe soft sleeper', 'es': 'Litera blanda de lujo', 'de': 'Luxus-Schlafwagen', 'fr': 'Couchette molle de luxe', 'it': 'Cuccetta morbida deluxe', 'pt': 'Beliche macio de luxo', 'ja': '高級軟臥', 'zh': '高级软卧'},
 'first_sleeper': {'en': 'First-class sleeper', 'es': 'Cama de primera clase', 'de': 'Schlafplatz 1. Klasse', 'fr': 'Couchette 1re classe', 'it': 'Cuccetta di prima classe', 'pt': 'Cama de primeira classe', 'ja': '一等臥', 'zh': '一等卧'},
 'second_sleeper': {'en': 'Second-class sleeper', 'es': 'Cama de segunda clase', 'de': 'Schlafplatz 2. Klasse', 'fr': 'Couchette 2e classe', 'it': 'Cuccetta di seconda classe', 'pt': 'Cama de segunda classe', 'ja': '二等臥', 'zh': '二等卧'},
 'high_speed_sleeper': {'en': 'High-speed sleeper', 'es': 'Cama en tren de alta velocidad', 'de': 'Schlafwagen im Hochgeschwindigkeitszug', 'fr': 'Couchette en train à grande vitesse', 'it': "Cuccetta sull'alta velocità", 'pt': 'Cama em comboio de alta velocidade', 'ja': '動臥', 'zh': '动卧'},
 'deluxe_high_speed_sleeper': {'en': 'Deluxe high-speed sleeper', 'es': 'Cama de lujo en alta velocidad', 'de': 'Luxus-Schlafwagen im Hochgeschwindigkeitszug', 'fr': 'Couchette de luxe en grande vitesse', 'it': "Cuccetta deluxe sull'alta velocità", 'pt': 'Cama de luxo em alta velocidade', 'ja': '高級動臥', 'zh': '高级动卧'},
}
# Nota propia de Japón: revisión de horarios del grupo JR del 13-mar-2027 (JR Central, 11-dic-2026)
NOTE_JP = {'en': 'Japan Railways changes its timetable on 13 March 2027 and trains also vary on holidays: check your date when you book.', 'es': 'JR cambia sus horarios el 13 de marzo de 2027 y los trenes también varían en feriados: confirma tu fecha al reservar.', 'de': 'JR ändert den Fahrplan am 13. März 2027, und an Feiertagen fahren die Züge anders: prüfe dein Datum bei der Buchung.', 'fr': 'JR change ses horaires le 13 mars 2027 et les trains varient aussi les jours fériés : vérifiez votre date au moment de réserver.', 'it': 'JR cambia gli orari il 13 marzo 2027 e i treni variano anche nei festivi: controlla la tua data quando prenoti.', 'pt': 'A JR muda os horários a 13 de março de 2027 e os comboios também variam nos feriados: confirme a sua data ao reservar.', 'ja': 'JRは2027年3月13日にダイヤを改正し、祝日も時刻が変わります。予約時にご希望の日付をご確認ください。', 'zh': 'JR 将于2027年3月13日调整时刻表，节假日班次也会变化，预订时请确认你的日期。'}
# Letras de China Railway desde el 28-dic-2026 (thepaper.cn 34660437); convencionales Z/N/V desde el 25-nov-2026
NOTE_CN = {'en': 'Train numbers use the letters China Railway introduced on 28 December 2026: G runs up to 350 km/h, T 300 km/h, K 200–250 km/h, D up to 200 km/h, C is intercity and S suburban; Z, N and V are conventional trains. Sources: Klook search and the China Railway timetable for the first quarter of 2027. Times change on holidays and around Chinese New Year: check your date when you book.', 'es': 'Los números usan las letras que China Railway estrenó el 28 de diciembre de 2026: G llega a 350 km/h, T a 300 km/h, K a 200–250 km/h, D hasta 200 km/h, C es interurbano y S suburbano; Z, N y V son trenes convencionales. Fuentes: búsqueda de Klook y horario de China Railway del primer trimestre de 2027. Los horarios cambian en feriados y alrededor del Año Nuevo chino: confirma tu fecha al reservar.', 'de': 'Die Zugnummern folgen den Buchstaben, die China Railway am 28. Dezember 2026 eingeführt hat: G fährt bis 350 km/h, T 300 km/h, K 200–250 km/h, D bis 200 km/h, C ist Intercity und S Vorortverkehr; Z, N und V sind konventionelle Züge. Quellen: Klook-Suche und Fahrplan der China Railway für das erste Quartal 2027. An Feiertagen und rund um das chinesische Neujahr ändern sich die Zeiten: prüfe dein Datum bei der Buchung.', 'fr': 'Les numéros suivent les lettres introduites par China Railway le 28 décembre 2026 : G jusqu’à 350 km/h, T 300 km/h, K 200–250 km/h, D jusqu’à 200 km/h, C interurbain et S suburbain ; Z, N et V sont des trains classiques. Sources : recherche Klook et horaire de China Railway du premier trimestre 2027. Les horaires changent les jours fériés et autour du Nouvel An chinois : vérifiez votre date au moment de réserver.', 'it': 'I numeri usano le lettere introdotte da China Railway il 28 dicembre 2026: G fino a 350 km/h, T 300 km/h, K 200–250 km/h, D fino a 200 km/h, C interurbano e S suburbano; Z, N e V sono treni convenzionali. Fonti: ricerca su Klook e orario di China Railway del primo trimestre 2027. Gli orari cambiano nei festivi e intorno al Capodanno cinese: controlla la tua data quando prenoti.', 'pt': 'Os números usam as letras que a China Railway introduziu a 28 de dezembro de 2026: G até 350 km/h, T 300 km/h, K 200–250 km/h, D até 200 km/h, C é interurbano e S suburbano; Z, N e V são comboios convencionais. Fontes: pesquisa da Klook e horário da China Railway do primeiro trimestre de 2027. Os horários mudam nos feriados e perto do Ano Novo chinês: confirme a sua data ao reservar.', 'ja': '列車番号は、中国国家鉄路が2026年12月28日に導入した記号です。Gは最高350km/h、Tは300km/h、Kは200〜250km/h、Dは200km/h以下、Cは都市間、Sは近郊、Z・N・Vは在来線列車です。出典：Klookの検索結果と中国国家鉄路の2027年第1四半期ダイヤ。祝日や春節の前後は時刻が変わるため、予約時にご希望の日付をご確認ください。', 'zh': '车次字母采用国铁集团2026年12月28日启用的新规则：G字头最高350公里/小时，T字头300公里/小时，K字头200–250公里/小时，D字头不超过200公里/小时，C为城际，S为市域（郊），Z、N、V为普速列车。来源：Klook 搜索结果与国铁集团2027年一季度运行图。节假日和春节前后时刻会有变化，预订时请确认你的日期。'}
LETRA = {'G': '350 km/h', 'T': '300 km/h', 'K': '200–250 km/h', 'D': '≤ 200 km/h', 'C': '≤ 200 km/h', 'S': '≤ 160 km/h', 'Z': '160 km/h', 'N': '140 km/h', 'V': '120 km/h'}
CN = False
SING = {'en': ('1 direct trains', '1 direct train'), 'es': ('1 trenes directos', '1 tren directo'), 'de': ('1 Direktzüge', '1 Direktzug'), 'fr': ('1 trains directs', '1 train direct'), 'it': ('1 treni diretti', '1 treno diretto'), 'pt': ('1 comboios diretos', '1 comboio direto')}
ORDER = ['U', 'R', 'G', 'X', 'P', 'second', 'first', 'premium_first', 'business', 'special', 'hard_seat', 'soft_seat', 'hard_sleeper', 'soft_sleeper', 'deluxe_soft_sleeper', 'second_sleeper', 'first_sleeper', 'high_speed_sleeper', 'deluxe_high_speed_sleeper', 'standing_ticket']


CONV = {'en': 'Conventional train', 'es': 'Tren convencional', 'de': 'Regulärer Zug', 'fr': 'Train classique', 'it': 'Treno convenzionale', 'pt': 'Comboio convencional', 'ja': '在来線列車', 'zh': '普速列车'}


def tname(r, l):
    return r[2]


def cls(code):
    c = code.lower()
    if c in CLASS_NAMES and c not in ('U', 'R', 'G', 'X', 'P'): return c
    if c.endswith('non-reserved'): return 'U'
    if c.endswith('reserved-gran') or 'granclass' in c: return 'X'
    if c.endswith('green'): return 'G'
    if c.endswith('reserved-ordinary') or c in ('tobu_standard', 'spaciax_standard'): return 'R'
    if 'spaciax' in c or 'compartment' in c or 'suite' in c or 'premium' in c: return 'P'
    return None


def dur(m, l):
    h, mi = divmod(m, 60)
    if l == 'ja': return f'{h}時間{mi:02d}分' if h else f'{mi}分'
    if l == 'zh': return f'{h}小时{mi:02d}分钟' if h else f'{mi}分钟'
    return f'{h} h {mi:02d}' if h else f'{mi} min'


def arr(dep, m):
    h, mi = map(int, dep.split(':')); t = h * 60 + mi + m
    return '%02d:%02d' % divmod(t % 1440, 60), t // 1440


CSS = ('<style>.dep{margin:28px 0}.dep-lead{color:#55565f;margin:-4px 0 12px;line-height:1.5}.dep-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 14px}'
       '.dep-sum div{border:1px solid #e6e1da;border-radius:12px;padding:10px 12px;background:#fff}.dep-sum b{display:block;font-size:17px;font-variant-numeric:tabular-nums}'
       '.dep-sum span{font-size:12px;color:#55565f}.dep-wrap{overflow-x:auto;border:1px solid #e6e1da;border-radius:12px;background:#fff}'
       '.dep table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.dep th{text-align:left;font-weight:600;color:#55565f;font-size:12px;padding:8px 10px;border-bottom:1px solid #e6e1da;white-space:nowrap}'
       '.dep td{padding:8px 10px;border-bottom:1px solid #f0ece6;white-space:nowrap}.dep tr:last-child td{border-bottom:0}.dep tr.fast td{background:#fdf3f2}.dep td small{color:#55565f}.dep small.st{display:block;white-space:normal;font-size:12px;line-height:1.3;margin-top:2px}'
       '.dep h3{font-size:15px;margin:16px 0 6px}.dep-cls{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}.dep-cls li{border:1px solid #e6e1da;border-radius:999px;padding:4px 10px;font-size:13px;background:#fff}'
       '.dep-hours{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:3px;align-items:end;height:64px;margin:6px 0 2px}.dep-hours i{display:block;background:#C10016;border-radius:3px 3px 0 0;opacity:.85}'
       '.dep-hlab{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:3px;font-size:10px;color:#55565f;text-align:center}'
       '.dep details{margin:14px 0 0}.dep summary{cursor:pointer;font-weight:600}.dep-note{font-size:13px;color:#55565f;margin:10px 0 0}'
       '@media (max-width:600px){.dep-sum{grid-template-columns:repeat(2,1fr)}.dep td,.dep th{padding:7px 8px}}</style>')
# Carga diferida de la lista completa (JSON estático) al abrir el desplegable
LAZY_JS = ('<script>document.addEventListener("toggle",function(e){var d=e.target;if(!d.matches||!d.matches("details[data-deps]")||!d.open||d.dataset.done)return;d.dataset.done=1;'
           'fetch(d.dataset.deps).then(function(r){return r.json()}).then(function(j){var L=d.dataset.l,f=function(m){var h=Math.floor(m/60),i=m%60,p=("0"+i).slice(-2);'
           'return L=="ja"?(h?h+"時間"+p+"分":i+"分"):L=="zh"?(h?h+"小时"+p+"分钟":i+"分钟"):(h?h+" h "+p:i+" min")},a=function(t,m){var x=t.split(":"),s=+x[0]*60+ +x[1]+m;'
           'return ("0"+Math.floor(s%1440/60)).slice(-2)+":"+("0"+s%60).slice(-2)+(s>=1440?" <small>+"+Math.floor(s/1440)+"</small>":"")},b=d.querySelector("tbody"),h="";'
           'j.rows.forEach(function(r){h+="<tr"+(r[1]==j.fast?" class=fast":"")+"><td>"+r[0]+"</td><td>"+a(r[0],r[1])+"</td><td>"+(r[2]||d.dataset.conv)+(r[3]?"<small class=st>"+r[3]+"</small>":"")+"</td><td>"+f(r[1])+"</td></tr>"});b.innerHTML=h})},true);</script>')


def rowhtml(r, l, fast, with_st):
    a, nx = arr(r[0], r[1])
    st = f'<small class="st">{H.escape(r[4])}</small>' if with_st and len(r) > 4 and r[4] else ''
    return (f'<tr{" class=\"fast\"" if r[1] == fast else ""}><td>{r[0]}</td><td>{a}{f" <small>+{nx}</small>" if nx else ""}</td>'
            f'<td>{H.escape(tname(r, l))}{st}</td><td>{dur(r[1], l)}</td></tr>')


def block(slug, l, d, multi_st):
    L = T[l]; rows = sorted(d['rows'], key=lambda r: r[0]); n = len(rows)
    fast = min(r[1] for r in rows)
    summ = ''.join(f'<div><b>{v}</b><span>{k}</span></div>' for k, v in zip(L['sum'], [str(n), dur(fast, l), rows[0][0], rows[-1][0]]))
    # por tipo de tren (palabra antes del número; en China, la letra del número de tren)
    def typ(r): return (f'{r[2][0]} · {LETRA[r[2][0]]}' if r[2][0] in LETRA else CONV[l]) if d.get('cn') else (re.sub(r'\s*\d+$', '', r[2]) or r[2])
    by = collections.OrderedDict()
    for r in sorted(rows, key=lambda r: r[1]): by.setdefault(typ(r), [])
    for r in rows: by[typ(r)].append(r)
    byt = ''.join(f'<tr><td>{H.escape(k)}</td><td>{len(v)}</td><td>{dur(min(x[1] for x in v), l)}</td><td>{v[0][0]}</td><td>{v[-1][0]}</td></tr>' for k, v in by.items())
    byt = f'<div class="dep-wrap"><table><thead><tr>{"".join(f"<th>{c}</th>" for c in L["by"])}</tr></thead><tbody>{byt}</tbody></table></div>'
    cs = set()
    for r in rows: cs.update(c for c in (cls(x) for x in r[3].split('|') if x) if c)
    clsh = ''.join(f'<li>{CLASS_NAMES[c][l]}</li>' for c in ORDER if c in cs)
    hrs = collections.Counter(int(r[0][:2]) for r in rows); h0, h1 = min(hrs), max(hrs); hs = list(range(h0, h1 + 1)); mx = max(hrs.values())
    bars = ''.join(f'<i style="height:{max(3, round(hrs.get(h, 0) / mx * 60))}px" title="{h:02d}:00 · {hrs.get(h, 0)}"></i>' for h in hs)
    labs = ''.join(f'<span>{h}</span>' for h in hs)
    head = f'<thead><tr>{"".join(f"<th>{c}</th>" for c in L["cols"])}</tr></thead>'
    out = (f'{CSS}<section class="dep" id="salidas"><h2>{L["h2"]}</h2><p class="dep-lead">{(L["lead"].format(n=n, date=DATE[l], chk=CHK[l]).replace(*SING[l], 1) if n == 1 and l in SING else L["lead"].format(n=n, date=DATE[l], chk=CHK[l]))}</p>'
           f'<div class="dep-sum">{summ}</div>{byt}')
    if clsh: out += f'<h3>{L["classes"]}</h3><ul class="dep-cls">{clsh}</ul>'
    out += f'<h3>{L["hours"]}</h3><div class="dep-hours" style="--n:{len(hs)}" aria-hidden="true">{bars}</div><div class="dep-hlab" style="--n:{len(hs)}">{labs}</div>'
    if n <= 25:
        out += f'<h3>{L["all"].format(n=n)}</h3><div class="dep-wrap"><table>{head}<tbody>{"".join(rowhtml(r, l, fast, multi_st) for r in rows)}</tbody></table></div>'
    else:
        keyr = rows[:5] + sorted(rows, key=lambda r: r[1])[:5] + rows[-5:]
        seen = []; [seen.append(r) for r in sorted(keyr, key=lambda r: r[0]) if r not in seen]
        out += (f'<h3>{L["key"]}</h3><div class="dep-wrap"><table>{head}<tbody>{"".join(rowhtml(r, l, fast, multi_st) for r in seen)}</tbody></table></div>'
                f'<details data-deps="/assets/data/deps/{slug}.json" data-l="{l}" data-conv="{CONV[l]}"><summary>{L["all"].format(n=n)}</summary><div class="dep-wrap"><table>{head}<tbody><tr><td colspan="4">{L["load"]}</td></tr></tbody></table></div></details>')
    return out + f'<p class="dep-note">{(NOTE_CN if d.get("cn") else NOTE_JP)[l]}</p></section>\n    '


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('reg'); ap.add_argument('--rutas', default=''); ap.add_argument('--langs', default=','.join(LANGS)); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    data = json.load(open(os.path.join(ROOT, f'scripts/data/klook-departures-{a.reg}.json'), encoding='utf8'))
    only = set(x for x in a.rutas.split(',') if x); n = 0; files = 0
    os.makedirs(os.path.join(ROOT, 'assets/data/deps'), exist_ok=True)
    for slug, d in data.items():
        if only and slug not in only: continue
        d['rows'] = [r for r in d['rows'] if r[1] > 0]
        if not d['rows']: continue
        d['cn'] = a.reg == 'cn'
        global CN; CN = d['cn']
        multi = d['cn'] and len({r[4] for r in d['rows'] if len(r) > 4}) > 1
        if len(d['rows']) > 25 and not a.dry:
            rows = sorted(d['rows'], key=lambda r: r[0])
            json.dump({'fast': min(r[1] for r in rows), 'rows': [[r[0], r[1], r[2]] + ([r[4]] if multi and len(r) > 4 else []) for r in rows]},
                      open(os.path.join(ROOT, 'assets/data/deps', slug + '.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
            files += 1
        for l in a.langs.split(','):
            p = os.path.join(ROOT, 'rutas', slug, '' if l == 'en' else l, 'index.html')
            if not os.path.exists(p): continue
            h = open(p, encoding='utf8').read(); h0 = h
            h = re.sub(r'<style>\.dep\{.*?</section>\n    ', '', h, flags=re.S)
            h = re.sub(r'\n*<script>document\.addEventListener\("toggle".*?</script>(?=\n</body>)', '', h, flags=re.S)
            m = re.search(r'<h2>', h[h.find('<main'):]); k = h.find('<main') + m.start()
            blk = block(slug, l, d, multi)
            h = h[:k] + blk + h[k:]
            if len(d['rows']) > 25: h = h.replace('\n</body>', '\n' + LAZY_JS + '\n</body>', 1)
            if h != h0:
                n += 1
                if not a.dry: open(p, 'w', encoding='utf8').write(h)
    print('páginas', n, '· JSON de lista completa', files, '(dry)' if a.dry else '')


if __name__ == '__main__':
    main()
