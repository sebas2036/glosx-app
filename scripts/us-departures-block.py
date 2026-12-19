"""Bloque «Salidas de un día laborable» en las rutas de EE. UU. (prototipo 19-dic-2026; datos de us-departures.py).
Uso: python3 -I scripts/us-departures-block.py new-york-boston --langs en,es   (inserta antes de «Datos clave»)"""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location('dep', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'us-departures.py'))
dep = importlib.util.module_from_spec(spec); spec.loader.exec_module(dep)

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DAY = '20261222'
T = {
  'en': {'h2': 'Departures on a weekday', 'date': 'Monday, 22 December 2026',
         'lead': '{n} direct trains from {a} to {b} on {date}, from the official {op} timetable (GTFS). Times are local.',
         'sum': ['Direct trains', 'Fastest', 'First', 'Last'], 'cols': ['Departs', 'Arrives', 'Train', 'Time', 'Stops'],
         'keys': 'Most trains stop at', 'back': 'Return: {b} to {a} ({n} trains)', 'note': 'Timetables change on holidays and by season: check your date when you book.',
         'nonstop': 'nonstop'},
  'es': {'h2': 'Salidas de un día laborable', 'date': 'lunes 22 de diciembre de 2026',
         'lead': '{n} trenes directos de {a} a {b} el {date}, según el horario oficial de {op} (GTFS). Horas locales.',
         'sum': ['Trenes directos', 'El más rápido', 'Primero', 'Último'], 'cols': ['Sale', 'Llega', 'Tren', 'Duración', 'Paradas'],
         'keys': 'La mayoría de los trenes para en', 'back': 'Vuelta: de {b} a {a} ({n} trenes)', 'note': 'Los horarios cambian en feriados y según la temporada: confirma tu fecha al reservar.',
         'nonstop': 'sin paradas'},
}
CSS = ('<style>.dep{margin:28px 0}.dep-lead{color:#55565f;margin:-4px 0 12px;line-height:1.5}.dep-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 14px}'
       '.dep-sum div{border:1px solid #e6e1da;border-radius:12px;padding:10px 12px;background:#fff}.dep-sum b{display:block;font-size:17px;font-variant-numeric:tabular-nums}'
       '.dep-sum span{font-size:12px;color:#55565f}.dep-wrap{overflow-x:auto;border:1px solid #e6e1da;border-radius:12px;background:#fff}'
       '.dep table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.dep th{text-align:left;font-weight:600;color:#55565f;font-size:12px;padding:8px 10px;border-bottom:1px solid #e6e1da;white-space:nowrap}'
       '.dep td{padding:8px 10px;border-bottom:1px solid #f0ece6;white-space:nowrap}.dep tr:last-child td{border-bottom:0}.dep tr.fast td{background:#fdf3f2}.dep td.svc small{color:#55565f}'
       '.dep-keys{margin:12px 0 0;font-size:14px;line-height:1.5}.dep details{margin:14px 0 0}.dep summary{cursor:pointer;font-weight:600}.dep-note{font-size:13px;color:#55565f;margin:10px 0 0}'
       '@media (max-width:600px){.dep-sum{grid-template-columns:repeat(2,1fr)}.dep td,.dep th{padding:7px 8px}}</style>')


def dur(m, lang):
    h, mm = divmod(m, 60)
    return f'{h} h {mm:02d}' if h else f'{mm} min'


def ampm(hhmm, lang):
    if lang != 'en': return hhmm
    h, m = map(int, hhmm.split(':'))
    return f'{(h % 12) or 12}:{m:02d} {"am" if h < 12 else "pm"}'


def table(x, lang):
    L = T[lang]; fast = min(t['min'] for t in x['trains'])
    rows = ''.join(
        f'<tr{" class=\"fast\"" if t["min"] == fast else ""}><td>{ampm(t["dep"], lang)}</td><td>{ampm(t["arr"], lang)}{"<small> +1</small>" if t["arr"] < t["dep"] else ""}</td>'
        f'<td class="svc">{html.escape(t["service"])} <small>{html.escape(t["num"])}</small></td><td>{dur(t["min"], lang)}</td>'
        f'<td>{t["stops"] if t["stops"] else L["nonstop"]}</td></tr>' for t in x['trains'])
    head = ''.join(f'<th>{c}</th>' for c in L['cols'])
    return f'<div class="dep-wrap"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'


def block(slug, lang, d, o):
    L = T[lang]; ab, ba = d['ab'], d['ba']
    seg = None
    a, b = o['from_station'], o['to_station']
    fast = min(ab['trains'], key=lambda t: t['min'])
    s = [f'{ab["n"]}', f'{dur(fast["min"], lang)}', ampm(ab['trains'][0]['dep'], lang), ampm(ab['trains'][-1]['dep'], lang)]
    summ = ''.join(f'<div><b>{v}</b><span>{k}</span></div>' for k, v in zip(L['sum'], s))
    keys = ', '.join(html.escape(k) for k in ab['key_stops'] if k)
    out = (f'{CSS}<section class="dep" id="salidas"><h2>{L["h2"]}</h2>'
           f'<p class="dep-lead">{L["lead"].format(n=ab["n"], a=html.escape(a), b=html.escape(b), date=L["date"], op=o["operator"])}</p>'
           f'<div class="dep-sum">{summ}</div>{table(ab, lang)}')
    if keys: out += f'<p class="dep-keys"><strong>{L["keys"]}:</strong> {keys}.</p>'
    out += (f'<details><summary>{L["back"].format(a=html.escape(a), b=html.escape(b), n=ba["n"])}</summary>{table(ba, lang)}</details>'
            f'<p class="dep-note">{L["note"]}</p></section>\n    ')
    return out


if __name__ == '__main__':
    slug = sys.argv[1]; langs = sys.argv[sys.argv.index('--langs') + 1].split(',') if '--langs' in sys.argv else ['en', 'es']
    sel = {o['slug']: o for o in json.load(open(os.path.join(ROOT, 'scripts/data/us-routes-selection.json'), encoding='utf8'))}
    o = sel[slug]
    d = {'ab': dep.departures(o['a'], o['b'], DAY), 'ba': dep.departures(o['b'], o['a'], DAY)}
    for lang in langs:
        p = os.path.join(ROOT, 'rutas', slug, '' if lang == 'en' else lang, 'index.html')
        h = open(p, encoding='utf8').read()
        if 'id="salidas"' in h: print('ya está', p); continue
        m = re.search(r'<h2>(Key facts|Datos clave)</h2>', h)
        h = h[:m.start()] + block(slug, lang, d, o) + h[m.start():]
        open(p, 'w', encoding='utf8').write(h); print('ok', p)
