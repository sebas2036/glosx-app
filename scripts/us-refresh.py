"""Pasa las 288 rutas de EE. UU. (8 idiomas) a otra semana de referencia SIN regenerar páginas (21-dic-2026: 12, 16 y 17-ene-2027).
Arma cada página dos veces con generate-us-routes.py (datos publicados y nuevos) y cambia en la publicada solo los textos
distintos; rehace la tabla de salidas; cambia las fechas de la fuente. Casos con texto propio: Crescent (Nueva Orleans, no
diario del 4-ene al 14-mar-2027) y Boston–Williamsburg (sin vuelta directa en laborables).
OJO: us-departures-apply.py y us-counts-update.py no conocen el caso Crescent (6 rutas): no correrlos sobre ellas hasta el 15-mar-2027.
Uso: python3 scripts/us-refresh.py datos  ->  scripts/data/us-routes-new.json (us-routes.json no se toca)
     python3 scripts/us-refresh.py paginas [--write] [--parte i/n]"""
import copy, difflib, html, importlib.util, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT); sys.path.insert(0, 'scripts')
ARGS = sys.argv[1:]; WRITE = '--write' in ARGS; PART = ARGS[ARGS.index('--parte') + 1] if '--parte' in ARGS else '0/1'
sys.argv = [sys.argv[0], '--force']
import us_fast as F


def mod(n, p):
    s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


G = '/Volumes/X9 Pro/gtfs-data/'
F.dep.FEEDS.update({'Amtrak': G + 'amtrak2027/amtrak_gtfs.zip', 'Brightline': G + 'brightline2027/bl_gtfs.zip', 'Gold Runner': G + 'sanjoaquins2027/sanjoaquins.zip'})
DAYS = {'weekday': '20270112', 'saturday': '20270116', 'sunday': '20270117'}
CRES = {'new-york-new-orleans', 'philadelphia-new-orleans', 'washington-new-orleans', 'atlanta-new-orleans', 'new-orleans-baltimore', 'new-orleans-charlotte'}
CRES_DAYS = {'weekday': '20270115', 'saturday': '20270116', 'sunday': '20270116'}  # días en que circula (viernes y sábado): el horario es el mismo todos los días
NEW = 'scripts/data/us-routes-new.json' if os.path.exists('scripts/data/us-routes-new.json') else 'scripts/data/us-routes.json'; CUR = 'scripts/data/us-routes.json'
LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
SEL = {o['slug']: o for o in json.load(open('scripts/data/us-routes-selection.json', encoding='utf8'))}
SRC = {
 'en': ('27 November 2026 for the week of 8 to 13 December 2026', '21 December 2026 for the week of 12 to 17 January 2027', 'November 2026', 'December 2026'),
 'es': ('27 de noviembre de 2026 para la semana del 8 al 13 de diciembre de 2026', '21 de diciembre de 2026 para la semana del 12 al 17 de enero de 2027', 'noviembre de 2026', 'diciembre de 2026'),
 'fr': ('27 novembre 2026 pour la semaine du 8 au 13 décembre 2026', '21 décembre 2026 pour la semaine du 12 au 17 janvier 2027', 'novembre 2026', 'décembre 2026'),
 'de': ('27. November 2026 für die Woche vom 8. bis 13. Dezember 2026', '21. Dezember 2026 für die Woche vom 12. bis 17. Januar 2027', 'November 2026', 'Dezember 2026'),
 'it': ('27 novembre 2026 per la settimana dall&#x27;8 al 13 dicembre 2026', '21 dicembre 2026 per la settimana dal 12 al 17 gennaio 2027', 'novembre 2026', 'dicembre 2026'),
 'pt': ('27 de novembro de 2026 para a semana de 8 a 13 de dezembro de 2026', '21 de dezembro de 2026 para a semana de 12 a 17 de janeiro de 2027', 'novembro de 2026', 'dezembro de 2026'),
 'ja': ('2026年11月27日に2026年12月8日〜13日の週', '2026年12月21日に2027年1月12日〜17日の週', '2026年11月', '2026年12月'),
 'zh': ('2026 年 11 月 27 日核对，适用于 2026 年 12 月 8 日至 13 日这一周', '2026 年 12 月 21 日核对，适用于 2027 年 1 月 12 日至 17 日这一周', '2026 年 11 月', '2026 年 12 月')}
TUE = {'en': 'Tuesday, 12 January 2027 (the reference week of this page)', 'es': 'martes 12 de enero de 2027 (semana de referencia de esta página)', 'de': 'Dienstag, 12. Januar 2027 (Referenzwoche dieser Seite)',
       'fr': 'mardi 12 janvier 2027 (semaine de référence de cette page)', 'it': 'martedì 12 gennaio 2027 (settimana di riferimento di questa pagina)', 'pt': 'terça-feira, 12 de janeiro de 2027 (semana de referência desta página)',
       'ja': '2027年1月12日（火・このページの基準週）', 'zh': '2027年1月12日（星期二，本页参考周）'}
FRI = {'en': 'Friday, 15 January 2027', 'es': 'viernes 15 de enero de 2027', 'de': 'Freitag, 15. Januar 2027', 'fr': 'vendredi 15 janvier 2027', 'it': 'venerdì 15 gennaio 2027',
       'pt': 'sexta-feira, 15 de janeiro de 2027', 'ja': '2027年1月15日（金）', 'zh': '2027年1月15日（星期五）'}
# días de circulación: J = jueves, viernes y sábado; V = viernes, sábado y domingo
WD = {'en': ('Thursdays, Fridays and Saturdays', 'Fridays, Saturdays and Sundays'), 'es': ('los jueves, viernes y sábados', 'los viernes, sábados y domingos'),
      'de': ('donnerstags, freitags und samstags', 'freitags, samstags und sonntags'), 'fr': ('les jeudis, vendredis et samedis', 'les vendredis, samedis et dimanches'),
      'it': ('il giovedì, il venerdì e il sabato', 'il venerdì, il sabato e la domenica'), 'pt': ('às quintas, sextas e sábados', 'às sextas, sábados e domingos'),
      'ja': ('木・金・土曜', '金・土・日曜'), 'zh': ('周四、周五和周六', '周五、周六和周日')}
NOTE = {'en': ('Not daily until 14 March 2027.', 'From 4 January to 14 March 2027 the Crescent runs only on some days: from {a} to {b} on {x}, and from {b} to {a} on {y}, plus a few extra dates. Daily service returns on 15 March, according to the Amtrak timetable checked on 21 December 2026.'),
        'es': ('No es diario hasta el 14 de marzo de 2027.', 'Del 4 de enero al 14 de marzo de 2027 el Crescent circula solo algunos días: de {a} a {b}, {x}; de {b} a {a}, {y}, y en algunas fechas más. Vuelve a ser diario el 15 de marzo, según el horario de Amtrak consultado el 21 de diciembre de 2026.'),
        'de': ('Bis 14. März 2027 nicht täglich.', 'Vom 4. Januar bis 14. März 2027 fährt der Crescent nur an einigen Tagen: von {a} nach {b} {x}, von {b} nach {a} {y}, dazu an einzelnen weiteren Tagen. Ab dem 15. März fährt er wieder täglich, laut dem am 21. Dezember 2026 geprüften Amtrak-Fahrplan.'),
        'fr': ('Pas tous les jours jusqu’au 14 mars 2027.', 'Du 4 janvier au 14 mars 2027, le Crescent ne circule que certains jours : trajet {a} – {b} {x}, trajet {b} – {a} {y}, plus quelques dates supplémentaires. Il redevient quotidien le 15 mars, d’après l’horaire Amtrak consulté le 21 décembre 2026.'),
        'it': ('Non giornaliero fino al 14 marzo 2027.', 'Dal 4 gennaio al 14 marzo 2027 il Crescent circola solo in alcuni giorni: da {a} a {b} {x}, da {b} a {a} {y}, più qualche altra data. Torna giornaliero dal 15 marzo, secondo l’orario Amtrak consultato il 21 dicembre 2026.'),
        'pt': ('Não é diário até 14 de março de 2027.', 'De 4 de janeiro a 14 de março de 2027 o Crescent circula só em alguns dias: de {a} para {b} {x}, de {b} para {a} {y}, e em mais algumas datas. Volta a ser diário a 15 de março, segundo o horário da Amtrak consultado a 21 de dezembro de 2026.'),
        'ja': ('2027年3月14日までは毎日運行ではありません。', '2027年1月4日から3月14日まで、クレセント号（Crescent）は一部の曜日のみの運行です。{a}発{b}行きは{x}、{b}発{a}行きは{y}で、ほかに運行日が数日あります。3月15日から毎日運行に戻ります（2026年12月21日に確認したAmtrakの時刻表による）。'),
        'zh': ('2027年3月14日前并非每天开行。', '2027年1月4日至3月14日，Crescent 列车仅在部分日期开行：{a}至{b}为{x}，{b}至{a}为{y}，另有少数加开日期。根据 2026 年 12 月 21 日核对的 Amtrak 时刻表，3月15日起恢复每天开行。')}
NOTE_BW = {'en': ('No direct weekday return.', 'From 4 January 2027 there is no direct train from {b} to {a} on weekdays; on Saturdays and Sundays it leaves at {t}. Amtrak timetable checked on 21 December 2026.'),
           'es': ('Sin vuelta directa en días laborables.', 'Desde el 4 de enero de 2027 no hay tren directo de {b} a {a} de lunes a viernes; los sábados y domingos sale a las {t}. Horario de Amtrak consultado el 21 de diciembre de 2026.'),
           'de': ('Werktags keine direkte Rückfahrt.', 'Seit dem 4. Januar 2027 gibt es werktags keinen Direktzug von {b} nach {a}; samstags und sonntags fährt er um {t}. Amtrak-Fahrplan, geprüft am 21. Dezember 2026.'),
           'fr': ('Pas de retour direct en semaine.', 'À partir du 4 janvier 2027, il n’y a pas de train direct de {b} à {a} en semaine ; le samedi et le dimanche, il part à {t}. Horaire Amtrak consulté le 21 décembre 2026.'),
           'it': ('Nessun ritorno diretto nei feriali.', 'Dal 4 gennaio 2027 non ci sono treni diretti da {b} a {a} nei giorni feriali; il sabato e la domenica il treno parte alle {t}. Orario Amtrak consultato il 21 dicembre 2026.'),
           'pt': ('Sem regresso direto nos dias úteis.', 'A partir de 4 de janeiro de 2027 não há comboio direto de {b} para {a} nos dias úteis; ao sábado e ao domingo parte às {t}. Horário da Amtrak consultado a 21 de dezembro de 2026.'),
           'ja': ('平日の復路に直通列車はありません。', '2027年1月4日から、平日は{b}発{a}行きの直通列車がありません。土日は{t}発です（2026年12月21日に確認したAmtrakの時刻表による）。'),
           'zh': ('工作日没有返程直达车。', '自2027年1月4日起，工作日没有从{b}到{a}的直达列车；周六和周日的发车时间为{t}。Amtrak 时刻表核对日期：2026 年 12 月 21 日。')}
NOTE_BW['de'] = (NOTE_BW['de'][0], NOTE_BW['de'][1].replace('Seit dem', 'Ab dem'))
SGL = {'en': ('(1 trains)', '(1 train)'), 'es': ('(1 trenes)', '(1 tren)'), 'de': ('(1 Züge)', '(1 Zug)'), 'fr': ('(1 trains)', '(1 train)'), 'it': ('(1 treni)', '(1 treno)'), 'pt': ('(1 comboios)', '(1 comboio)')}


def notice(slug, l, gen, r):
    a, b = gen.cname(r['from'], l), gen.cname(r['to'], l)
    if slug in CRES:
        x, y = (WD[l][1], WD[l][0]) if slug == 'new-orleans-baltimore' else (WD[l][1], WD[l][1]) if slug in ('atlanta-new-orleans', 'new-orleans-charlotte') else (WD[l][0], WD[l][1])
        return NOTE[l][0], NOTE[l][1].format(a=a, b=b, x=x, y=y)
    if slug == 'boston-williamsburg': return NOTE_BW[l][0], NOTE_BW[l][1].format(a=a, b=b, t=gen.tm(r['dirs']['ba']['saturday']['first'], l))


def datos():
    data = json.load(open(CUR, encoding='utf8')); out = copy.deepcopy(data)
    out['source'].update({'reference_days': DAYS, 'checked': '2026-12-21', 'crescent_days': CRES_DAYS})
    for slug, r in out['routes'].items():
        o = SEL[slug]; r['dirs'] = {}; r.pop('fastest_min_both', None); sv = set()
        for dk, (a, b) in {'ab': (o['a'], o['b']), 'ba': (o['b'], o['a'])}.items():
            r['dirs'][dk] = {}
            for k, day in (CRES_DAYS if slug in CRES else DAYS).items():
                T = F.departures(a, b, day)['trains']; sv |= {t['service'] for t in T}
                r['dirs'][dk][k] = {'n': len(T), 'first': T[0]['dep'], 'last': T[-1]['dep'], 'fastest_min': min(t['min'] for t in T), 'services': sorted({t['service'] for t in T})} if T else {'n': 0}
        ab = r['dirs']['ab']
        # con un solo tren en día laborable, la página habla de ese tren: su duración, no la de un tren de fin de semana
        r['fastest_min'] = ab['weekday']['fastest_min'] if ab['weekday']['n'] == 1 else min(v['fastest_min'] for v in ab.values() if v['n'])
        r['services'] = sorted(sv)
    json.dump(out, open(NEW, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    A, B = data['routes'], out['routes']; q = lambda R, s: [R[s]['dirs'][d][k].get('n', 0) for d in ('ab', 'ba') for k in DAYS]
    print('rutas', len(B), '| cambia cantidad', sum(q(A, s) != q(B, s) for s in B), '| cambia duración', sum(A[s]['fastest_min'] != B[s]['fastest_min'] for s in B), '| laborable distinto', sum(q(A, s)[0] != q(B, s)[0] for s in B))
    print('ceros', [(s, q(B, s)) for s in B if 0 in q(B, s)]); print('servicios distintos', [(s, set(A[s]['services']) ^ set(B[s]['services'])) for s in B if A[s]['services'] != B[s]['services']][:12])
    print('mayores cambios de duración', sorted(((s, A[s]['fastest_min'], B[s]['fastest_min']) for s in B), key=lambda x: -abs(x[1] - x[2]))[:10])
    print('mayores cambios de cantidad', sorted(((s, q(A, s)[0], q(B, s)[0]) for s in B), key=lambda x: -abs(x[1] - x[2]))[:10])


def paginas():
    gen = mod('gen', 'scripts/generate-us-routes.py'); cu = mod('cu', 'scripts/us-counts-update.py'); ap = mod('ap', 'scripts/us-departures-apply.py')
    F.dep.NAME_FIX.update(ap.NAME_FIX)
    OLD = json.load(open(CUR, encoding='utf8'))['routes']; NEWD = json.load(open(NEW, encoding='utf8'))['routes']
    ov_p = 'scripts/seo-meta-overrides.json'; ov = json.load(open(ov_p, encoding='utf8')); ovn = {}
    i, n = map(int, PART.split('/')); miss = []; done = 0
    e = html.escape
    for slug in list(OLD)[i::n]:
        o, r0, r1 = SEL[slug], OLD[slug], NEWD[slug]; cres = slug in CRES
        if slug == 'boston-williamsburg': r1 = copy.deepcopy(r1); r1['dirs']['ba']['weekday'].update(first=r1['dirs']['ba']['saturday']['first'], last=r1['dirs']['ba']['saturday']['last'])
        day = CRES_DAYS['weekday'] if cres else DAYS['weekday']
        d = {'ab': F.departures(o['a'], o['b'], day), 'ba': F.departures(o['b'], o['a'], day)}
        for l in LANGS:
            p = f'rutas/{slug}/{"" if l == "en" else l + "/"}index.html'; h = open(p, encoding='utf8').read()
            # 1) fuera la tabla vieja; textos que cambian, en dos pasos para que un reemplazo no toque a otro
            h, k = re.subn(r'<style>\.dep\{.*?</section>\n    ', '', h, flags=re.S)
            if k != 1: miss.append((slug, l, 'tabla vieja', k))
            nb = lambda x: x.replace('EE. UU.', 'EE.\u00a0UU.')
            old = [nb(x) for x in cu.segs(gen.build(slug, r0, l)[0])]; new = [nb(x) for x in cu.segs(gen.build(slug, r1, l)[0])]
            reps = {}; ins = []
            for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, old, new, autojunk=False).get_opcodes():
                if op == 'equal': continue
                if op == 'replace' and i2 - i1 == j2 - j1: reps.update(zip(old[i1:i2], new[j1:j2]))
                else: ins.append((op, old[max(0, i1 - 1):i2 + 1], new[j1:j2]))
            marks = []; seen = set()
            key = f'rutas/{slug}/{l}'; otxt = ov.get(key, '')
            for a_, b_ in sorted(reps.items(), key=lambda x: -len(x[0])):
                forms = {a_: b_, html.unescape(a_): html.unescape(b_), e(html.unescape(a_), quote=False): e(html.unescape(b_), quote=False), e(html.unescape(a_)): e(html.unescape(b_)),
                         json.dumps(html.unescape(a_), ensure_ascii=False)[1:-1]: json.dumps(html.unescape(b_), ensure_ascii=False)[1:-1]}
                if l in ('fr', 'it'):  # las páginas publicadas usan el apóstrofo tipográfico
                    ty = lambda x: html.unescape(x).replace("'", '’')
                    forms.update({ty(a_): ty(b_), e(ty(a_)): e(ty(b_)), json.dumps(ty(a_), ensure_ascii=False)[1:-1]: json.dumps(ty(b_), ensure_ascii=False)[1:-1]})
                    if ty(a_) in otxt: otxt = otxt.replace(ty(a_), ty(b_))
                hit = False
                for fa, fb in sorted(forms.items(), key=lambda x: -len(x[0])):
                    if fa in h: h = h.replace(fa, f'\x00{len(marks)}\x00'); marks.append(fb); hit = True
                if html.unescape(a_) in otxt: otxt = otxt.replace(html.unescape(a_), html.unescape(b_))
                if not hit and html.unescape(a_) not in seen: miss.append((slug, l, 'no está', a_[:110]))
                if hit: seen.add(html.unescape(a_))
            for k_, b_ in enumerate(marks): h = h.replace(f'\x00{k_}\x00', b_)
            for x in ins: miss.append((slug, l, 'estructura', x))
            # 2) fecha de la fuente y de la consulta
            a0, a1, m0, m1 = SRC[l]
            if a0 not in h: miss.append((slug, l, 'fuente', ''))
            h = h.replace(a0, a1); h = re.sub(r'<p class="meta">[^<]*</p>', lambda m: m.group(0).replace(m0, m1), h, count=1)
            # 3) tabla nueva
            ap.T[l]['date'] = FRI[l] if cres else TUE[l]
            b = ap.block(l, d, o); b = b.replace(*SGL[l]) if l in SGL else b
            q = h.find('class="train-segment"'); m = re.search(r'<h2>', h[q:]); h = h[:q + m.start()] + b + h[q + m.start():]
            # 4) avisos propios: recuadro tras la entrada, FAQ de cantidad (visible y JSON-LD) y descripción
            nt = notice(slug, l, gen, NEWD[slug])
            if nt:
                sp = '' if l in ('ja', 'zh') else ' '
                box = f'<p class="route-alert" style="border:1px solid #C10016;border-radius:12px;background:#fdf3f2;padding:12px 14px;margin:0 0 18px;line-height:1.5"><strong>{e(nt[0])}</strong>{sp}{e(nt[1])}</p>'
                h, k = re.subn(r'(<p class="lead">[^<]*</p>)', lambda m: m.group(1) + '\n    ' + box, h, count=1)
                qs = [e(gen.T[l]['q2'].format(a=gen.cname(r1['from'], l), b=gen.cname(r1['to'], l)))]
                h, k2 = re.subn(re.escape(qs[0]) + r'(</h3>\s*<p class="faq-a">[^<]*)(</p>)', lambda m: qs[0] + m.group(1) + sp + e(nt[1]) + m.group(2), h, count=1)

                def ld(m):
                    j = json.loads(m.group(1))
                    for g in j.get('@graph', []):
                        for x in g.get('mainEntity', []) if g.get('@type') == 'FAQPage' else []:
                            if x['name'] == html.unescape(qs[0]): x['acceptedAnswer']['text'] += sp + nt[1]; ld.k += 1
                    return '<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False) + '</script>'
                ld.k = 0
                h = re.sub(r'<script type="application/ld\+json">(.*?)</script>', lambda m: ld(m) if '"FAQPage"' in m.group(1) else m.group(0), h, flags=re.S)
                h, k3 = re.subn(r'(<meta (?:name|property)="(?:og:|twitter:)?description" content=")([^"]*)"', lambda m: f'{m.group(1)}{e(nt[0])}{sp}{m.group(2)}"', h)
                if (k, k2, ld.k) != (1, 1, 1) or k3 < 2: miss.append((slug, l, 'aviso', (k, k2, ld.k, k3)))
                if otxt: otxt = nt[0] + sp + otxt
            # fecha de los datos en el JSON-LD (nodo WebPage dentro del @graph de la ruta)
            def wp(m):
                j = json.loads(m.group(1)); g = [x for x in j['@graph'] if x.get('@type') != 'WebPage']
                u = gen.page_url(slug, l); g.append({'@type': 'WebPage', '@id': u, 'url': u, 'inLanguage': gen.HL[l], 'dateModified': '2026-12-21'}); wp.k += 1
                return '<script type="application/ld+json">' + json.dumps({**j, '@graph': g}, ensure_ascii=False) + '</script>'
            wp.k = 0
            h = re.sub(r'<script type="application/ld\+json">(.*?)</script>', lambda m: wp(m) if '"TrainTrip"' in m.group(1) and '"@graph"' in m.group(1) else m.group(0), h, flags=re.S)
            if wp.k != 1: miss.append((slug, l, 'WebPage', wp.k))
            # 5) comprobaciones
            for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S): json.loads(x)
            D0, D1 = gen.dur(r0['fastest_min'], l), gen.dur(r1['fastest_min'], l)
            t = re.sub(r'<section class="dep".*?</section>', '', h, flags=re.S)
            if D0 != D1:
                rest = [t[max(0, m.start() - 50):m.end() + 20] for m in re.finditer(r'(?<!\d)(?<!h )(?<!時間)(?<!小时)' + re.escape(D0), t)]
                if rest: miss.append((slug, l, 'duración vieja', rest[:2]))
            if '\x00' in h or h.count('id="salidas"') != 1 or 'G-XPTSM1EJQJ' not in h: miss.append((slug, l, 'control', ''))
            if otxt != ov.get(key, ''): ovn[key] = otxt
            done += 1
            if WRITE: open(p, 'w', encoding='utf8').write(h)
    json.dump({'miss': miss, 'ov': ovn, 'n': done}, open(f'/private/tmp/claude-501/s/220089295700/scratchpad/us_part_{i}.json', 'w'), ensure_ascii=False)


if ARGS and ARGS[0] == 'datos': datos()
elif ARGS and ARGS[0] == 'paginas': paginas()
