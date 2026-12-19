"""Aplica en las 288 rutas de EE. UU. (8 idiomas) la tabla «Salidas de un día laborable» y corrige el «tren más rápido».

1) Tabla: salidas reales del martes 2026-12-08 (semana de referencia de las páginas) desde el GTFS oficial (scripts/us-departures.py): ida abierta, vuelta
   plegada, paradas que hace la mayoría de los trenes con nombres de estación sin ambigüedad.
2) Tren más rápido: las páginas mostraban el mínimo de los dos sentidos (en 93 rutas era el de vuelta). Se reemplaza en
   toda la página (título, metas, FAQ, datos clave, botón) por el mínimo del sentido de la URL, de la misma semana de
   referencia (8 al 13-dic-2026) con la que se armaron las páginas. scripts/data/us-routes.json guarda el nuevo valor
   (fastest_min) y el anterior (fastest_min_both).
Idempotente (si la tabla ya está, se reemplaza). Uso: python3 -I scripts/us-departures-apply.py [--rutas a,b] [--dry]
"""
import html, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
spec = importlib.util.spec_from_file_location('dep', os.path.join(HERE, 'us-departures.py')); dep = importlib.util.module_from_spec(spec); spec.loader.exec_module(dep)
spec2 = importlib.util.spec_from_file_location('blk', os.path.join(HERE, 'us-departures-block.py')); blk = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(blk)

LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
DAY = '20261208'  # martes de la semana de referencia con la que se armaron las páginas (8 al 13-dic-2026)
DRY = '--dry' in sys.argv
ONLY = set(sys.argv[sys.argv.index('--rutas') + 1].split(',')) if '--rutas' in sys.argv else None

T = {
 'en': dict(h2='Departures on a weekday', date='Tuesday, 8 December 2026 (the reference week of this page)', lead='{n} direct trains from {a} to {b} on {date}, from the official {op} timetable (GTFS). Times are local.',
            sum=['Direct trains', 'Fastest that day', 'First', 'Last'], cols=['Departs', 'Arrives', 'Train', 'Time', 'Stops'], keys='Most trains stop at',
            back='Return: {b} to {a} ({n} trains)', note='Timetables change on holidays and by season: check your date when you book.', nonstop='nonstop'),
 'es': dict(h2='Salidas de un día laborable', date='martes 8 de diciembre de 2026 (semana de referencia de esta página)', lead='{n} trenes directos de {a} a {b} el {date}, según el horario oficial de {op} (GTFS). Horas locales.',
            sum=['Trenes directos', 'El más rápido ese día', 'Primero', 'Último'], cols=['Sale', 'Llega', 'Tren', 'Duración', 'Paradas'], keys='La mayoría de los trenes para en',
            back='Vuelta: de {b} a {a} ({n} trenes)', note='Los horarios cambian en feriados y según la temporada: confirma tu fecha al reservar.', nonstop='sin paradas'),
 'de': dict(h2='Abfahrten an einem Werktag', date='Dienstag, 8. Dezember 2026 (Referenzwoche dieser Seite)', lead='{n} Direktzüge von {a} nach {b} am {date}, laut offiziellem {op}-Fahrplan (GTFS). Ortszeit.',
            sum=['Direktzüge', 'Schnellster an dem Tag', 'Erster', 'Letzter'], cols=['Ab', 'An', 'Zug', 'Dauer', 'Halte'], keys='Die meisten Züge halten in',
            back='Rückfahrt: {b} nach {a} ({n} Züge)', note='Fahrpläne ändern sich an Feiertagen und je nach Saison: prüfe dein Datum bei der Buchung.', nonstop='ohne Halt'),
 'fr': dict(h2='Départs un jour de semaine', date='mardi 8 décembre 2026 (semaine de référence de cette page)', lead='{n} trains directs de {a} à {b} le {date}, d’après l’horaire officiel {op} (GTFS). Heures locales.',
            sum=['Trains directs', 'Le plus rapide ce jour-là', 'Premier', 'Dernier'], cols=['Départ', 'Arrivée', 'Train', 'Durée', 'Arrêts'], keys='La plupart des trains s’arrêtent à',
            back='Retour : de {b} à {a} ({n} trains)', note='Les horaires changent les jours fériés et selon la saison : vérifiez votre date au moment de réserver.', nonstop='sans arrêt'),
 'it': dict(h2='Partenze in un giorno feriale', date='martedì 8 dicembre 2026 (settimana di riferimento di questa pagina)', lead='{n} treni diretti da {a} a {b} {date}, secondo l’orario ufficiale {op} (GTFS). Orari locali.',
            sum=['Treni diretti', 'Il più veloce quel giorno', 'Primo', 'Ultimo'], cols=['Partenza', 'Arrivo', 'Treno', 'Durata', 'Fermate'], keys='La maggior parte dei treni ferma a',
            back='Ritorno: da {b} a {a} ({n} treni)', note='Gli orari cambiano nei festivi e secondo la stagione: controlla la tua data quando prenoti.', nonstop='senza fermate'),
 'pt': dict(h2='Partidas num dia útil', date='terça-feira, 8 de dezembro de 2026 (semana de referência desta página)', lead='{n} comboios diretos de {a} a {b} na {date}, segundo o horário oficial da {op} (GTFS). Horas locais.',
            sum=['Comboios diretos', 'O mais rápido nesse dia', 'Primeiro', 'Último'], cols=['Partida', 'Chegada', 'Comboio', 'Duração', 'Paragens'], keys='A maioria dos comboios para em',
            back='Volta: de {b} a {a} ({n} comboios)', note='Os horários mudam nos feriados e conforme a época do ano: confirme a sua data ao reservar.', nonstop='sem paragens'),
 'ja': dict(h2='平日の発車時刻', date='2026年12月8日（火・このページの基準週）', lead='{date}、{a}から{b}への直通列車は{n}本です（{op}公式時刻表・GTFS）。時刻は現地時間です。',
            sum=['直通列車', 'この日の最速', '始発', '最終'], cols=['発', '着', '列車', '所要時間', '停車駅数'], keys='多くの列車が停車する駅',
            back='復路：{b}から{a}へ（{n}本）', note='祝日や季節によって時刻が変わります。予約時にご希望の日付をご確認ください。', nonstop='ノンストップ'),
 'zh': dict(h2='工作日发车时刻', date='2026年12月8日（星期二，本页参考周）', lead='{date}，从{a}到{b}共有{n}班直达列车（{op}官方时刻表，GTFS）。时间为当地时间。',
            sum=['直达列车', '当天最快', '首班', '末班'], cols=['出发', '到达', '车次', '用时', '经停'], keys='多数列车停靠',
            back='返程：从{b}到{a}（{n}班）', note='节假日和不同季节时刻会有变化，预订时请确认你的日期。', nonstop='直达'),
}
NAME_FIX = {'BBY': 'Boston Back Bay', 'BOS': 'Boston South Station', 'BON': 'Boston North Station', 'NHV': 'New Haven Union Station',
            'STS': 'New Haven State Street', 'PDX': 'Portland (Oregon)', 'POR': 'Portland (Maine)', 'SPG': 'Springfield (Massachusetts)',
            'SPI': 'Springfield (Illinois)', 'ORL': 'Orlando', 'MCO': 'Orlando International Airport', 'RTE': 'Route 128', 'NYP': 'New York Penn Station'}


SING = {'en': ('1 direct trains', '1 direct train'), 'es': ('1 trenes directos', '1 tren directo'), 'de': ('1 Direktzüge', '1 Direktzug'), 'fr': ('1 trains directs', '1 train direct'), 'it': ('1 treni diretti', '1 treno diretto'), 'pt': ('1 comboios diretos', '1 comboio direto')}  # un solo tren: sin plural


def lead1(t, l, n):
    return t.replace(*SING[l], 1) if n == 1 and l in SING and t.startswith(SING[l][0]) else t


def dur(m, l):  # mismo formato que generate-us-routes.py
    h, mi = divmod(m, 60)
    if l == 'ja': return f'{h}時間{mi:02d}分' if h else f'{mi}分'
    if l == 'zh': return f'{h}小时{mi:02d}分钟' if h else f'{mi}分钟'
    return f'{h} h {mi:02d} min' if h else f'{mi} min'


def tm(t, l):
    if l != 'en': return t
    h, m = map(int, t.split(':')); return f"{(h % 12) or 12}:{m:02d} {'am' if h < 12 else 'pm'}"


def table(x, l):
    L = T[l]; fast = min(t['min'] for t in x['trains'])
    rows = ''.join(
        f'<tr{" class=\"fast\"" if t["min"] == fast else ""}><td>{tm(t["dep"], l)}</td><td>{tm(t["arr"], l)}{"<small> +1</small>" if t["arr"] < t["dep"] else ""}</td>'
        f'<td class="svc">{html.escape(t["service"])} <small>{html.escape(t["num"])}</small></td><td>{dur(t["min"], l)}</td>'
        f'<td>{t["stops"] if t["stops"] else L["nonstop"]}</td></tr>' for t in x['trains'])
    return f'<div class="dep-wrap"><table><thead><tr>{"".join(f"<th>{c}</th>" for c in L["cols"])}</tr></thead><tbody>{rows}</tbody></table></div>'


def block(l, d, o):
    L = T[l]; ab, ba = d['ab'], d['ba']; a, b = html.escape(o['from_station']), html.escape(o['to_station'])
    fast = min(t['min'] for t in ab['trains'])
    vals = [str(ab['n']), dur(fast, l), tm(ab['trains'][0]['dep'], l), tm(ab['trains'][-1]['dep'], l)]
    summ = ''.join(f'<div><b>{v}</b><span>{k}</span></div>' for k, v in zip(L['sum'], vals))
    keys = ', '.join(html.escape(k) for k in ab['key_stops'])
    s = (f'{blk.CSS}<section class="dep" id="salidas"><h2>{L["h2"]}</h2>'
         f'<p class="dep-lead">{lead1(L["lead"].format(n=ab["n"], a=a, b=b, date=L["date"], op=html.escape(o["operator"])), l, ab["n"])}</p><div class="dep-sum">{summ}</div>{table(ab, l)}')
    if keys: s += f'<p class="dep-keys"><strong>{L["keys"]}:</strong> {keys}.</p>'
    if ba['n']: s += f'<details><summary>{L["back"].format(a=a, b=b, n=ba["n"])}</summary>{table(ba, l)}</details>'
    return s + f'<p class="dep-note">{L["note"]}</p></section>\n    '


def main():
    dep.NAME_FIX.update(NAME_FIX)
    rpath = os.path.join(ROOT, 'scripts/data/us-routes.json'); data = json.load(open(rpath, encoding='utf8'))
    sel = {o['slug']: o for o in json.load(open(os.path.join(ROOT, 'scripts/data/us-routes-selection.json'), encoding='utf8'))}
    ndone = nfix = 0; nofast = []
    for slug, r in data['routes'].items():
        if ONLY and slug not in ONLY: continue
        o = sel[slug]
        d = {'ab': dep.departures(o['a'], o['b'], DAY), 'ba': dep.departures(o['b'], o['a'], DAY)}
        old = r.get('fastest_min_both', r['fastest_min'])
        new = min(v['fastest_min'] for v in r['dirs']['ab'].values() if v.get('n'))
        for l in LANGS:
            p = os.path.join(ROOT, 'rutas', slug, '' if l == 'en' else l, 'index.html')
            h = open(p, encoding='utf8').read(); h0 = h
            if old != new:
                pat = re.compile(r'(?<![0-9])(?<!h )(?<!時間)(?<!小时)' + re.escape(dur(old, l)))
                h, k = pat.subn(dur(new, l), h)
                if not k: nofast.append(p)
            h = re.sub(r'<style>\.dep\{.*?</section>\n    ', '', h, flags=re.S)  # tabla anterior (si la hay)
            if d['ab']['n']:
                i = h.find('class="train-segment"'); m = re.search(r'<h2>', h[i:])
                k = i + m.start()
                h = h[:k] + block(l, d, o) + h[k:]
            if h != h0:
                ndone += 1
                if not DRY: open(p, 'w', encoding='utf8').write(h)
        if old != new:
            nfix += 1; r['fastest_min_both'] = old; r['fastest_min'] = new
    if not DRY and not ONLY:
        json.dump(data, open(rpath, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('páginas cambiadas:', ndone, '· rutas con el más rápido corregido:', nfix, '· sin el texto viejo:', len(nofast), nofast[:4], '(dry)' if DRY else '')


if __name__ == '__main__':
    main()
