"""Salidas reales de un día entre dos estaciones europeas desde el GTFS oficial (prototipo Fase 4, 19-dic-2026).

Lee el feed por streaming (sin cargar stop_times en memoria: el de SBB tiene decenas de millones de filas).
- Estaciones por código GTFS: se aceptan el código de la estación y todos sus andenes (parent_station),
  así «Zürich HB» no se mezcla con Zürich Flughafen u Oerlikon.
- Solo trenes: route_type 2 o 100-199 (tipos extendidos de ferrocarril); sin buses ni barcos.
- Día de servicio: cuentan los trenes de ese día, también los que salen pasada la medianoche (hora GTFS >= 24:00, +1).
- El mismo tren (misma salida, llegada y nombre) cuenta una vez.
Uso: python3 -I scripts/eu-departures.py <ruta> [--day 20270112]   (imprime JSON)
"""
import collections, csv, datetime, io, json, os, sys, zipfile

GT = '/Volumes/X9 Pro/gtfs-data'
FEEDS = {
    'sbb2027': f'{GT}/sbb2027/gtfs_fp2027_20261215.zip',
    'entur': f'{GT}/entur2027/entur_gtfs.zip',  # bajado el 21-dic-2026
    'renfe2027': f'{GT}/renfe2027/google_transit.zip',
    'oebb2027': f'{GT}/oebb2027/GTFS_Fahrplan_2027.zip',
    'trafiklab': f'{GT}/trafiklab/sweden_gtfs.zip',
}
# ruta -> (feed, estación A, estación B, operador mostrado en el texto)
ROUTES = {
    # Suiza (SBB 2027): estación por código del GTFS, no por nombre (Zürich HB, no Flughafen ni Oerlikon)
    'basel-lauterbrunnen': ('sbb2027', 'Parentch:1:sloid:10', 'Parentch:1:sloid:7384', 'SBB'),
    'basel-lauterbrunnen~r': ('sbb2027', 'Parentch:1:sloid:7384', 'Parentch:1:sloid:10', 'SBB'),
    'geneva-zermatt': ('sbb2027', 'Parentch:1:sloid:1008', 'Parentch:1:sloid:1689', 'SBB'),
    'geneva-zermatt~r': ('sbb2027', 'Parentch:1:sloid:1689', 'Parentch:1:sloid:1008', 'SBB'),
    'interlaken-lauterbrunnen': ('sbb2027', 'Parentch:1:sloid:7492', 'Parentch:1:sloid:7384', 'SBB'),
    'interlaken-lauterbrunnen~r': ('sbb2027', 'Parentch:1:sloid:7384', 'Parentch:1:sloid:7492', 'SBB'),
    'interlaken-lucerne': ('sbb2027', 'Parentch:1:sloid:7492', 'Parentch:1:sloid:5000', 'SBB'),
    'interlaken-lucerne~r': ('sbb2027', 'Parentch:1:sloid:5000', 'Parentch:1:sloid:7492', 'SBB'),
    'lucerne-bern': ('sbb2027', 'Parentch:1:sloid:5000', 'Parentch:1:sloid:7000', 'SBB'),
    'lucerne-bern~r': ('sbb2027', 'Parentch:1:sloid:7000', 'Parentch:1:sloid:5000', 'SBB'),
    'lucerne-zermatt': ('sbb2027', 'Parentch:1:sloid:5000', 'Parentch:1:sloid:1689', 'SBB'),
    'lucerne-zermatt~r': ('sbb2027', 'Parentch:1:sloid:1689', 'Parentch:1:sloid:5000', 'SBB'),
    'montreux-interlaken': ('sbb2027', 'Parentch:1:sloid:1300', 'Parentch:1:sloid:7492', 'SBB'),
    'montreux-interlaken~r': ('sbb2027', 'Parentch:1:sloid:7492', 'Parentch:1:sloid:1300', 'SBB'),
    'zurich-geneva': ('sbb2027', 'Parentch:1:sloid:3000', 'Parentch:1:sloid:1008', 'SBB'),
    'zurich-geneva~r': ('sbb2027', 'Parentch:1:sloid:1008', 'Parentch:1:sloid:3000', 'SBB'),
    'zurich-lucerne': ('sbb2027', 'Parentch:1:sloid:3000', 'Parentch:1:sloid:5000', 'SBB'),
    'zurich-lucerne~r': ('sbb2027', 'Parentch:1:sloid:5000', 'Parentch:1:sloid:3000', 'SBB'),
    'stmoritz-zermatt': ('sbb2027', 'Parentch:1:sloid:9253', 'Parentch:1:sloid:1689', 'SBB'),
    'stmoritz-zermatt~r': ('sbb2027', 'Parentch:1:sloid:1689', 'Parentch:1:sloid:9253', 'SBB'),
    # Noruega (Entur): Bergen y Trondheim tienen dos códigos (estación y terminal); se aceptan los dos, solo cuentan trenes
    'oslo-bergen': ('entur', 'NSR:StopPlace:337', 'NSR:StopPlace:548|NSR:StopPlace:552', None),
    'oslo-bergen~r': ('entur', 'NSR:StopPlace:548|NSR:StopPlace:552', 'NSR:StopPlace:337', None),
    'oslo-trondheim': ('entur', 'NSR:StopPlace:337', 'NSR:StopPlace:659|NSR:StopPlace:41742', None),
    'oslo-trondheim~r': ('entur', 'NSR:StopPlace:659|NSR:StopPlace:41742', 'NSR:StopPlace:337', None),
    # Suecia (Trafiklab, todos los operadores)
    'stockholm-gothenburg': ('trafiklab', '740000001', '740000002', None),
    'stockholm-gothenburg~r': ('trafiklab', '740000002', '740000001', None),
    'stockholm-malmo': ('trafiklab', '740000001', '740000003', None),
    'stockholm-malmo~r': ('trafiklab', '740000003', '740000001', None),
    # España (Renfe AV/LD, feed del 20-dic-2026: solo trenes de Renfe; Ouigo e Iryo no están). Madrid = Atocha AV + Chamartín
    'barcelona-girona': ('renfe2027', '71801', '79300', 'Renfe'),
    'barcelona-girona~r': ('renfe2027', '79300', '71801', 'Renfe'),
    'barcelona-valencia': ('renfe2027', '71801', '03216|65000', 'Renfe'),
    'barcelona-valencia~r': ('renfe2027', '03216|65000', '71801', 'Renfe'),
    'madrid-barcelona': ('renfe2027', '60000|17000', '71801', 'Renfe'),
    'madrid-barcelona~r': ('renfe2027', '71801', '60000|17000', 'Renfe'),
    'madrid-malaga': ('renfe2027', '60000|17000', '54413', 'Renfe'),
    'madrid-malaga~r': ('renfe2027', '54413', '60000|17000', 'Renfe'),
    'madrid-seville': ('renfe2027', '60000|17000', '51003', 'Renfe'),
    'madrid-seville~r': ('renfe2027', '51003', '60000|17000', 'Renfe'),
    'madrid-valencia': ('renfe2027', '60000|17000', '03216|65000', 'Renfe'),
    'madrid-valencia~r': ('renfe2027', '03216|65000', '60000|17000', 'Renfe'),
    'madrid-zaragoza': ('renfe2027', '60000|17000', '04040', 'Renfe'),
    'madrid-zaragoza~r': ('renfe2027', '04040', '60000|17000', 'Renfe'),
    'zaragoza-barcelona': ('renfe2027', '04040', '71801', 'Renfe'),
    'zaragoza-barcelona~r': ('renfe2027', '71801', '04040', 'Renfe'),
    'alicante-madrid': ('renfe2027', '60911', '60000|17000', 'Renfe'),
    'alicante-madrid~r': ('renfe2027', '60000|17000', '60911', 'Renfe'),
    'madrid-segovia': ('renfe2027', '60000|17000', '08004|12100', 'Renfe'),
    'madrid-segovia~r': ('renfe2027', '08004|12100', '60000|17000', 'Renfe'),
    'barcelona-seville': ('renfe2027', '71801', '51003', 'Renfe'),
    'barcelona-seville~r': ('renfe2027', '51003', '71801', 'Renfe'),
    'madrid-toledo': ('renfe2027', '60000|17000', '92102', 'Renfe'),
    'madrid-toledo~r': ('renfe2027', '92102', '60000|17000', 'Renfe'),
    'madrid-cordoba': ('renfe2027', '60000|17000', '50500', 'Renfe'),
    'madrid-cordoba~r': ('renfe2027', '50500', '60000|17000', 'Renfe'),
    'madrid-granada': ('renfe2027', '60000|17000', '05000', 'Renfe'),
    'madrid-granada~r': ('renfe2027', '05000', '60000|17000', 'Renfe'),
    'malaga-barcelona': ('renfe2027', '54413', '71801', 'Renfe'),
    'malaga-barcelona~r': ('renfe2027', '71801', '54413', 'Renfe'),
    'seville-cordoba': ('renfe2027', '51003', '50500', 'Renfe'),
    'seville-cordoba~r': ('renfe2027', '50500', '51003', 'Renfe'),
    'madrid-salamanca': ('renfe2027', '60000|17000', '30100|30110', 'Renfe'),
    'madrid-salamanca~r': ('renfe2027', '30100|30110', '60000|17000', 'Renfe'),
    'girona-figueres': ('renfe2027', '79300', '04307|79309', 'Renfe'),
    'girona-figueres~r': ('renfe2027', '04307|79309', '79300', 'Renfe'),
    'santiago-madrid': ('renfe2027', '31400', '60000|17000', 'Renfe'),
    'santiago-madrid~r': ('renfe2027', '60000|17000', '31400', 'Renfe'),
    # Austria (ÖBB, Soll-Fahrplan 2027: solo ÖBB; WESTbahn no está). Viena = Wien Hbf; Krems sale de Wien Franz-Josefs-Bahnhof
    'graz-vienna': ('oebb2027', 'Pat:46:3040', 'Pat:49:1349', 'ÖBB'),
    'graz-vienna~r': ('oebb2027', 'Pat:49:1349', 'Pat:46:3040', 'ÖBB'),
    'innsbruck-vienna': ('oebb2027', 'Pat:47:1187', 'Pat:49:1349', 'ÖBB'),
    'innsbruck-vienna~r': ('oebb2027', 'Pat:49:1349', 'Pat:47:1187', 'ÖBB'),
    'vienna-salzburg': ('oebb2027', 'Pat:49:1349', 'Pat:45:50002', 'ÖBB'),
    'vienna-salzburg~r': ('oebb2027', 'Pat:45:50002', 'Pat:49:1349', 'ÖBB'),
    'vienna-krems': ('oebb2027', 'Pat:49:345', 'Pat:43:3993', 'ÖBB'),
    'vienna-krems~r': ('oebb2027', 'Pat:43:3993', 'Pat:49:345', 'ÖBB'),
}
# «ruta~r» = sentido contrario (solo para las cifras de vuelta del texto)


def rd(z, name):
    """Filas del CSV con claves y valores sin espacios (Renfe rellena las líneas con espacios y se pierde la última columna)."""
    pref = next((n for n in z.namelist() if n.endswith('/' + name) or n == name))
    r = csv.reader(io.TextIOWrapper(z.open(pref), encoding='utf-8-sig'))
    head = [x.strip() for x in next(r)]
    for row in r:
        yield dict(zip(head, (x.strip() for x in row)))


def secs(t):
    h, m, s = (t.strip().split(':') + ['0'])[:3]
    return int(h) * 3600 + int(m) * 60 + int(s)


def active(z, day):
    d = datetime.date(int(day[:4]), int(day[4:6]), int(day[6:]))
    wd = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'][d.weekday()]
    on = set()
    try:
        for c in rd(z, 'calendar.txt'):
            if c['start_date'].strip() <= day <= c['end_date'].strip() and c[wd].strip() == '1': on.add(c['service_id'].strip())
    except StopIteration:
        pass
    for c in rd(z, 'calendar_dates.txt'):
        if c['date'].strip() == day:
            (on.add if c['exception_type'].strip() == '1' else on.discard)(c['service_id'].strip())
    return on


def station_ids(z, key):
    """Códigos GTFS de una estación: por código exacto o por nombre exacto (con todos sus andenes)."""
    stops = list(rd(z, 'stops.txt'))
    keys = set(key.split('|'))
    base = {s['stop_id'] for s in stops if s['stop_id'] in keys} or {s['stop_id'] for s in stops if s['stop_name'].strip() == key and not s.get('parent_station')}
    if not base:
        base = {s['stop_id'] for s in stops if s['stop_name'].strip() == key}
    ids = set(base) | {s['stop_id'] for s in stops if s.get('parent_station') in base}
    names = sorted({s['stop_name'] for s in stops if s['stop_id'] in ids})
    return ids, names


def departures(route, day):
    feed, a, b, op = ROUTES[route]
    z = zipfile.ZipFile(FEEDS[feed])
    A, an = station_ids(z, a); B, bn = station_ids(z, b)
    if not A or not B: raise SystemExit(f'estación no encontrada: {a if not A else b}')
    d = datetime.date(int(day[:4]), int(day[4:6]), int(day[6:]))
    prev = (d - datetime.timedelta(days=1)).strftime('%Y%m%d')
    on_day, on_prev = active(z, day), active(z, prev)
    routes = {r['route_id']: r for r in rd(z, 'routes.txt')}
    agency = {x.get('agency_id', ''): x['agency_name'] for x in rd(z, 'agency.txt')}
    rail = lambda r: r.get('route_type', '').strip() == '2' or 100 <= int(r.get('route_type', '0').strip() or 0) <= 199
    trips = {}
    for t in rd(z, 'trips.txt'):
        sid = t['service_id'].strip()
        if sid in on_day and rail(routes.get(t['route_id'], {})):
            trips[t['trip_id'].strip()] = t
    hit = {}
    for st in rd(z, 'stop_times.txt'):
        sid = st['stop_id'].strip()
        if sid not in A and sid not in B: continue
        tid = st['trip_id'].strip()
        if tid not in trips: continue
        h = hit.setdefault(tid, {})
        seq = int(st['stop_sequence'])
        if sid in A and 'a' not in h: h['a'] = (seq, st)
        if sid in B: h['b'] = (seq, st)
    out = []
    for tid, h in hit.items():
        if 'a' not in h or 'b' not in h or h['a'][0] >= h['b'][0]: continue
        sa, sb = h['a'][1], h['b'][1]
        if sa.get('pickup_type', '').strip() == '1' or sb.get('drop_off_type', '').strip() == '1': continue
        t = trips[tid]; sid = t['service_id'].strip()
        dep = secs(sa['departure_time']); arr = secs(sb['arrival_time'])
        # día de servicio (convención de SBB y del texto de las páginas): los trenes de ese día, incluidos los que salen
        # pasada la medianoche (hora >= 24:00, se muestran con +1); los de madrugada del día anterior no cuentan
        if sid not in on_day: continue
        day_dep = dep
        r = routes[t['route_id']]
        cat = (r.get('route_short_name') or '').strip()
        num = (t.get('trip_short_name') or '').strip()
        ag = agency.get(r.get('agency_id', '').strip(), agency.get('', ''))
        # SBB: categoría en route_short_name (IR, IC, RE) y número en trip_short_name; Trafiklab: número en route_short_name
        name = f'{cat} {num}'.strip() if num else f'{ag} {cat}'.strip()
        out.append({'dep': '%02d:%02d' % divmod(day_dep // 60, 60), 'min': (arr - dep) // 60, 'train': name,
                    'operator': ag, 'rtype': r.get('route_type', '').strip(), 'cat': cat if num else '', 'stock': (r.get('route_long_name') or '').strip(),
                    'from': next((x for x in an if x), a), 'to': next((x for x in bn if x), b)})
    out.sort(key=lambda x: (x['dep'], x['min']))
    ded = []
    for x in out:
        if not any(y['dep'] == x['dep'] and y['min'] == x['min'] and y['train'] == x['train'] for y in ded): ded.append(x)
    return {'route': route, 'day': day, 'n': len(ded), 'station_a': an, 'station_b': bn, 'operators': sorted({x['operator'] for x in ded}),
            'fastest': min((x['min'] for x in ded), default=None), 'trains': ded}


if __name__ == '__main__':
    route = sys.argv[1]
    day = sys.argv[sys.argv.index('--day') + 1] if '--day' in sys.argv else '20270112'
    print(json.dumps(departures(route, day), ensure_ascii=False, indent=1))


PRIO = {'AVE': 0, 'AVE Euromed': 1, 'AVLO': 2, 'Intercity': 3, 'AVANT EXP': 4, 'AVANT': 5, 'Regional': 6}  # qué número se muestra si hay dos


def departures_many(route_ids, days):
    """Lo mismo que departures(), pero leyendo cada feed una sola vez para varias rutas y días.
    Devuelve {(ruta, día): resultado}."""
    out = {}
    by_feed = {}
    for r in route_ids: by_feed.setdefault(ROUTES[r][0], []).append(r)
    for feed, rs in by_feed.items():
        z = zipfile.ZipFile(FEEDS[feed])
        st = {r: (station_ids(z, ROUTES[r][1]), station_ids(z, ROUTES[r][2])) for r in rs}
        on = {d: active(z, d) for d in days}
        routes = {x['route_id']: x for x in rd(z, 'routes.txt')}
        agency = {x.get('agency_id', ''): x['agency_name'] for x in rd(z, 'agency.txt')}
        rail = lambda x: x.get('route_type', '').strip() == '2' or 100 <= int(x.get('route_type', '0').strip() or 0) <= 199
        allsvc = set().union(*on.values())
        trips = {t['trip_id'].strip(): t for t in rd(z, 'trips.txt') if t['service_id'].strip() in allsvc and rail(routes.get(t['route_id'], {}))}
        watch = set()
        for (A, _), (B, _) in st.values(): watch |= A | B
        sname = {x['stop_id']: x['stop_name'] for x in rd(z, 'stops.txt')}
        par = {x['stop_id']: x.get('parent_station', '') for x in rd(z, 'stops.txt')}
        sname = {k: sname.get(par[k] or k, v) for k, v in sname.items()}  # el nombre de la estación, no el del andén o la parada de bus
        seqs = {}
        for x in rd(z, 'stop_times.txt'):
            sid = x['stop_id'].strip()
            if sid not in watch: continue
            tid = x['trip_id'].strip()
            if tid in trips: seqs.setdefault(tid, []).append((int(x['stop_sequence']), sid, x))
        for r in rs:
            (A, an), (B, bn) = st[r]
            for d in days:
                res = []
                for tid, lst in seqs.items():
                    t = trips[tid]
                    if t['service_id'].strip() not in on[d]: continue
                    a = next((v for v in sorted(lst, key=lambda v: v[0]) if v[1] in A), None)
                    b = next((v for v in sorted(lst, key=lambda v: -v[0]) if v[1] in B), None)
                    if not a or not b or a[0] >= b[0]: continue
                    sa, sb = a[2], b[2]
                    if sa.get('pickup_type', '').strip() == '1' or sb.get('drop_off_type', '').strip() == '1': continue
                    dep = secs(sa['departure_time']); arr = secs(sb['arrival_time'])
                    ro = routes[t['route_id']]; cat = (ro.get('route_short_name') or '').strip(); num = (t.get('trip_short_name') or '').strip()
                    ag = agency.get(ro.get('agency_id', '').strip(), agency.get('', ''))
                    if feed == 'oebb2027' and num:  # ÖBB: route_short_name es la línea («A12»); el producto va en el número («RJ 853»)
                        cat = num.split()[0]; num = ' '.join(num.split()[1:]) or num
                    res.append({'from': sname.get(a[1], a[1]), 'to': sname.get(b[1], b[1]), 'dep': '%02d:%02d' % divmod(dep // 60, 60), 'min': (arr - dep) // 60, 'train': f'{cat} {num}'.strip() if num else f'{ag} {cat}'.strip(),
                                'operator': ag, 'rtype': ro.get('route_type', '').strip(), 'cat': cat if num else '', 'stock': (ro.get('route_long_name') or '').strip()})
                res.sort(key=lambda x: (x['dep'], x['min'], PRIO.get(x['cat'], 9)))
                ded = []
                for x in res:
                    # mismo tren con dos números comerciales (Renfe: «AVE 09737» y «AVANT 34137», misma salida y llegada): una fila
                    if not any(y['dep'] == x['dep'] and y['min'] == x['min'] and (feed in ('renfe2027', 'oebb2027') or y['train'] == x['train']) for y in ded): ded.append(x)
                out[(r, d)] = {'route': r, 'day': d, 'n': len(ded), 'station_a': [k for k, _ in collections.Counter(x['from'] for x in ded).most_common()] or an, 'station_b': [k for k, _ in collections.Counter(x['to'] for x in ded).most_common()] or bn, 'operators': sorted({x['operator'] for x in ded}),
                               'fastest': min((x['min'] for x in ded), default=None), 'trains': ded}
    return out


def departures_chain(route_ids, days, max_legs=3):
    """Trenes directos que el GTFS parte en varios viajes (19-dic-2026): Glacier Express, GoldenPass Express...
    SBB publica cada tramo de compañía como un viaje aparte y los une con transfers.txt transfer_type=4
    («se queda en el asiento»), con su propio calendario (service_id). Se siguen esas cadenas: sale de A en un viaje,
    pasa a los siguientes sin bajarse y llega a B. Solo cadenas de 2 o más viajes (los de un viaje los da departures_many)."""
    out = {}
    by_feed = {}
    for r in route_ids: by_feed.setdefault(ROUTES[r][0], []).append(r)
    for feed, rs in by_feed.items():
        z = zipfile.ZipFile(FEEDS[feed])
        st = {r: (station_ids(z, ROUTES[r][1]), station_ids(z, ROUTES[r][2])) for r in rs}
        on = {d: active(z, d) for d in days}
        allsvc = set().union(*on.values())
        edges = {}
        for x in rd(z, 'transfers.txt'):
            if x.get('transfer_type', '').strip() == '4' and x.get('from_trip_id') and x.get('to_trip_id'):
                edges.setdefault(x['from_trip_id'].strip(), []).append((x['to_trip_id'].strip(), x['from_stop_id'].strip(), (x.get('service_id') or '').strip(), (x.get('to_stop_id') or x['from_stop_id']).strip()))
        involved = set(edges) | {t for v in edges.values() for t, _, _, _ in v}
        routes = {x['route_id']: x for x in rd(z, 'routes.txt')}
        agency = {x.get('agency_id', ''): x['agency_name'] for x in rd(z, 'agency.txt')}
        rail = lambda x: x.get('route_type', '').strip() == '2' or 100 <= int(x.get('route_type', '0').strip() or 0) <= 199
        trips = {t['trip_id'].strip(): t for t in rd(z, 'trips.txt')
                 if t['trip_id'].strip() in involved and t['service_id'].strip() in allsvc and rail(routes.get(t['route_id'], {}))}
        stops = {}
        for x in rd(z, 'stop_times.txt'):
            tid = x['trip_id'].strip()
            if tid in trips:
                stops.setdefault(tid, []).append((int(x['stop_sequence']), x['stop_id'].strip(), x['arrival_time'].strip(), x['departure_time'].strip(),
                                                  x.get('pickup_type', '').strip(), x.get('drop_off_type', '').strip()))
        for v in stops.values(): v.sort()
        for r in rs:
            (A, an), (B, bn) = st[r]
            for d in days:
                found = {}
                for tid, lst in stops.items():
                    t0 = trips[tid]
                    if t0['service_id'].strip() not in on[d]: continue
                    ia = next((i for i, s in enumerate(lst) if s[1] in A and s[4] != '1'), None)
                    if ia is None: continue
                    dep = secs(lst[ia][3]); names = []; ops = []
                    # recorrer la cadena: (viaje actual, índice desde el que se sigue, tramos)
                    stack = [(tid, ia, 1, [tid])]
                    while stack:
                        cur, i0, legs, path = stack.pop()
                        cl = stops.get(cur, [])
                        if legs > 1:  # en tramos siguientes se puede llegar a B
                            ib = next((i for i in range(i0, len(cl)) if cl[i][1] in B and cl[i][5] != '1'), None)
                            if ib is not None:
                                arr = secs(cl[ib][2]); key = (dep, arr)
                                if key not in found and arr > dep: found[key] = path
                                continue
                        if legs >= max_legs: continue
                        for nxt, stop_id, svc, to_stop in edges.get(cur, []):
                            if svc and svc not in on[d]: continue
                            if nxt not in trips or trips[nxt]['service_id'].strip() not in on[d] or nxt in path: continue
                            ix = next((i for i in range(i0, len(cl)) if cl[i][1] == stop_id), None)
                            nl = stops.get(nxt, [])
                            jx = next((j for j, s in enumerate(nl) if s[1] == to_stop), None)  # el andén del viaje siguiente puede tener otro código
                            if ix is None or jx is None: continue
                            stack.append((nxt, jx, legs + 1, path + [nxt]))
                res = []
                for (dep, arr), path in found.items():
                    t = trips[path[0]]; ro = routes[t['route_id']]
                    cat = (ro.get('route_short_name') or '').strip(); num = (t.get('trip_short_name') or '').strip()
                    if feed == 'oebb2027' and num:  # ÖBB: route_short_name es la línea («A18»); el producto va en el número («RJX 161»)
                        cat = num.split()[0]; num = ' '.join(num.split()[1:]) or num
                    ags = []
                    for p in path:
                        a_ = agency.get(routes[trips[p]['route_id']].get('agency_id', '').strip(), '')
                        if a_ and a_ not in ags: ags.append(a_)
                    res.append({'dep': '%02d:%02d' % divmod(dep // 60, 60), 'min': (arr - dep) // 60, 'train': f'{cat} {num}'.strip(),
                                'operator': ' / '.join(ags), 'rtype': ro.get('route_type', '').strip(), 'cat': cat, 'stock': '', 'legs': len(path)})
                res.sort(key=lambda x: (x['dep'], x['min']))
                out[(r, d)] = {'route': r, 'day': d, 'n': len(res), 'station_a': an, 'station_b': bn, 'operators': sorted({x['operator'] for x in res}),
                               'fastest': min((x['min'] for x in res), default=None), 'trains': res}
    return out
