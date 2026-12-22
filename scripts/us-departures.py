"""Tabla de salidas reales de cada ruta de EE. UU. desde el GTFS oficial (Amtrak, Brightline, Gold Runner).

Para un día de calendario (por defecto el lunes 2026-12-22): todas las salidas directas de A a B con hora de salida y
llegada en hora local de cada estación, servicio (Acela, Northeast Regional...), número de tren, duración y cantidad
de paradas intermedias, más las paradas que hace la mayoría de los trenes (las "paradas clave").
Un viaje del servicio del día anterior que sale después de medianoche (hora GTFS >= 24:00) cuenta para este día.

Uso:  python3 -I scripts/us-departures.py new-york-boston [--day 20261222]    (imprime JSON)
"""
import collections, datetime, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from us_gtfs_lib import load, active, secs, local, segment_times, repair  # noqa: E402

GT = '/Volumes/X9 Pro/gtfs-data'
FEEDS = {'Amtrak': f'{GT}/amtrak2027/amtrak_gtfs.zip', 'Brightline': f'{GT}/brightline2027/bl_gtfs.zip', 'Gold Runner': f'{GT}/sanjoaquins2027/sanjoaquins.zip'}
PREFIX = {'Brightline': 'BL:', 'Gold Runner': 'GR:'}
_cache = {}


def feed(name):
    if name not in _cache:
        _cache[name] = load(FEEDS[name])
    return _cache[name]


def departures(a_id, b_id, day):
    pref = next((p for p in PREFIX.values() if a_id.startswith(p)), '')
    name = next((n for n, p in PREFIX.items() if p == pref), 'Amtrak')
    g = feed(name)
    a_id, b_id = a_id[len(pref):], b_id[len(pref):]
    stop = {s['stop_id']: s for s in g['stops']}
    route = {r['route_id']: r for r in g['routes']}
    atz = g['agency'][0]['agency_timezone']
    d = datetime.date(int(day[:4]), int(day[4:6]), int(day[6:]))
    prev = (d - datetime.timedelta(days=1)).strftime('%Y%m%d')
    out = []
    for sday, after_midnight in ((day, False), (prev, True)):
        on = active(g, sday)
        agname = {x.get('agency_id', ''): x['agency_name'] for x in g['agency']}
        okr = lambda r: r.get('route_type', '2') == '2' and (len(agname) <= 1 or agname.get(r.get('agency_id', '')) == name)  # solo trenes de ese operador (como us_gtfs_lib.pairs)
        trips = {t['trip_id']: t for t in g['trips'] if t['service_id'] in on and okr(route.get(t['route_id'], {}))}
        seq = collections.defaultdict(list)
        for st in g['stop_times']:
            if st['trip_id'] in trips and st['departure_time'] and st['arrival_time']:
                seq[st['trip_id']].append((int(st['stop_sequence']), st))
        segt = segment_times(seq)
        for tid, lst in seq.items():
            lst.sort()
            lst, _ = repair(lst, segt)
            ids = [x[1]['stop_id'] for x in lst]
            if a_id not in ids or b_id not in ids: continue
            i, j = ids.index(a_id), ids.index(b_id)
            if i >= j: continue
            a, b = lst[i][1], lst[j][1]
            if a.get('pickup_type') == '1' or b.get('drop_off_type') == '1': continue
            dep = secs(a['departure_time'])
            if after_midnight != (dep >= 86400): continue
            tzA = stop[a_id].get('stop_timezone') or atz
            tzB = stop[b_id].get('stop_timezone') or atz
            dm = local(dep, sday, atz, tzA); am = local(secs(b['arrival_time']), sday, atz, tzB)
            mids = [x[1]['stop_id'] for x in lst[i + 1:j]]
            t = trips[tid]; r = route.get(t['route_id'], {})
            svc = r.get('route_long_name') or r.get('route_short_name') or name
            out.append({'dep': '%02d:%02d' % divmod(dm, 60), 'arr': '%02d:%02d' % divmod(am, 60),
                        'min': (secs(b['arrival_time']) - dep) // 60, 'service': {'Mainline': 'Brightline'}.get(svc, svc),
                        'num': t.get('trip_short_name') or '', 'stops': len(mids), 'mid': mids})
    out.sort(key=lambda x: x['dep'])
    # mismo tren con dos números (Texas Eagle 21/421: coches directos a Los Ángeles): una sola fila
    ded = []
    for x in out:
        y = next((z for z in ded if z['dep'] == x['dep'] and z['arr'] == x['arr'] and z['service'] == x['service']), None)
        if y: y['num'] = '/'.join(sorted(set(y['num'].split('/') + [x['num']]), key=lambda s: (len(s), s)))
        else: ded.append(x)
    out = ded
    # paradas clave: las que hace al menos la mitad de los trenes, en orden de recorrido
    cnt = collections.Counter(m for x in out for m in set(x['mid']))
    order = []
    for x in sorted(out, key=lambda x: -len(x['mid'])):
        for m in x['mid']:
            if m not in order: order.append(m)
    key = [pref + m for m in order if cnt[m] >= max(1, len(out) / 2)]
    for x in out: del x['mid']
    return {'day': day, 'n': len(out), 'trains': out, 'key_stops': [stop_name(name, k) for k in key]}


# Nombres de estación: el GTFS de Amtrak repite nombres (dos "Boston", dos "New Haven") y agrega "Amtrak Station"
NAME_FIX = {'BBY': 'Boston Back Bay', 'BOS': 'Boston South Station', 'NHV': 'New Haven Union Station', 'STS': 'New Haven State Street',
            'RTE': 'Route 128', 'NYP': 'New York Penn Station'}


def stop_name(feed_name, sid):
    raw = sid.split(':')[-1]
    if raw in NAME_FIX: return NAME_FIX[raw]
    stops = feed(feed_name)['stops']
    s = {x['stop_id']: x for x in stops}[raw]['stop_name']
    dup = sum(1 for x in stops if x['stop_name'] == s) > 1
    for suf in (' Amtrak Station', ' Amtrak', ' Station'):
        if s.endswith(suf): s = s[:-len(suf)]
    return f'{s} ({raw})' if dup else s


if __name__ == '__main__':
    slug = sys.argv[1]
    day = sys.argv[sys.argv.index('--day') + 1] if '--day' in sys.argv else '20261222'
    sel = {o['slug']: o for o in json.load(open(os.path.join(os.path.dirname(__file__), 'data/us-routes-selection.json'), encoding='utf8'))}
    o = sel[slug]
    print(json.dumps({'ab': departures(o['a'], o['b'], day), 'ba': departures(o['b'], o['a'], day)}, ensure_ascii=False, indent=1))
