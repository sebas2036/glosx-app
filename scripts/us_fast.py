"""Versión rápida de us-departures.departures(): prepara cada feed y día una sola vez (mismo resultado, mismo formato).
Feeds 2027 bajados el 21-dic-2026."""
import collections, datetime, importlib.util, os
_H = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('dep', os.path.join(_H, 'us-departures.py')); dep = importlib.util.module_from_spec(_s); _s.loader.exec_module(dep)
_c = {}


def _prep(name, sday):
    if (name, sday) in _c: return _c[(name, sday)]
    g = dep.feed(name); route = {r['route_id']: r for r in g['routes']}; on = dep.active(g, sday)
    ag = {x.get('agency_id', ''): x['agency_name'] for x in g['agency']}
    okr = lambda r: r.get('route_type', '2') == '2' and (len(ag) <= 1 or ag.get(r.get('agency_id', '')) == name)
    trips = {t['trip_id']: t for t in g['trips'] if t['service_id'] in on and okr(route.get(t['route_id'], {}))}
    seq = collections.defaultdict(list)
    for st in g['stop_times']:
        if st['trip_id'] in trips and st['departure_time'] and st['arrival_time']: seq[st['trip_id']].append((int(st['stop_sequence']), st))
    segt = dep.segment_times(seq); by = collections.defaultdict(list)
    for tid, lst in seq.items():
        lst.sort(key=lambda x: x[0]); lst, _ = dep.repair(lst, segt); ids = [x[1]['stop_id'] for x in lst]
        for s in set(ids): by[s].append((tid, lst, ids))
    _c[(name, sday)] = (g, route, trips, by); return _c[(name, sday)]


def departures(a_id, b_id, day):
    pref = next((p for p in dep.PREFIX.values() if a_id.startswith(p)), ''); name = next((n for n, p in dep.PREFIX.items() if p == pref), 'Amtrak')
    a_id, b_id = a_id[len(pref):], b_id[len(pref):]
    d = datetime.datetime.strptime(day, '%Y%m%d'); prev = (d - datetime.timedelta(days=1)).strftime('%Y%m%d'); out = []
    for sday, late in ((day, False), (prev, True)):
        g, route, trips, by = _prep(name, sday); atz = g['agency'][0]['agency_timezone']
        if 'stopix' not in g: g['stopix'] = {s['stop_id']: s for s in g['stops']}
        stop = g['stopix']
        for tid, lst, ids in by.get(a_id, []):
            if b_id not in ids: continue
            i, j = ids.index(a_id), ids.index(b_id)
            if i >= j: continue
            a, b = lst[i][1], lst[j][1]
            if a.get('pickup_type') == '1' or b.get('drop_off_type') == '1': continue
            t0 = dep.secs(a['departure_time'])
            if late != (t0 >= 86400): continue
            dm = dep.local(t0, sday, atz, stop[a_id].get('stop_timezone') or atz); am = dep.local(dep.secs(b['arrival_time']), sday, atz, stop[b_id].get('stop_timezone') or atz)
            t = trips[tid]; r = route.get(t['route_id'], {}); svc = r.get('route_long_name') or r.get('route_short_name') or name
            mids = [x[1]['stop_id'] for x in lst[i + 1:j]]
            out.append({'dep': '%02d:%02d' % divmod(dm, 60), 'arr': '%02d:%02d' % divmod(am, 60), 'min': (dep.secs(b['arrival_time']) - t0) // 60,
                        'service': {'Mainline': 'Brightline'}.get(svc, svc), 'num': t.get('trip_short_name') or '', 'stops': len(mids), 'mid': mids})
    out.sort(key=lambda x: (x['dep'], x['arr'], x['num'])); ded = []
    for x in out:
        y = next((z for z in ded if z['dep'] == x['dep'] and z['arr'] == x['arr'] and z['service'] == x['service']), None)
        if y: y['num'] = '/'.join(sorted(set(y['num'].split('/') + [x['num']]), key=lambda s: (len(s), s)))
        else: ded.append(x)
    out = ded; cnt = collections.Counter(m for x in out for m in set(x['mid'])); order = []
    for x in sorted(out, key=lambda x: -len(x['mid'])):
        for m in x['mid']:
            if m not in order: order.append(m)
    key = [pref + m for m in order if cnt[m] >= max(1, len(out) / 2)]
    for x in out: del x['mid']
    return {'day': day, 'n': len(out), 'trains': out, 'key_stops': [dep.stop_name(name, k) for k in key]}
