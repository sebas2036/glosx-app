"""Segunda pasada de us-refresh.py (21-dic-2026): en las 6 rutas del Crescent y en Boston–Williamsburg quita las frases que
contradicen el aviso («una vez al día», «todos los días»). Cuando el Crescent vuelva a ser diario (15-mar-2027) hay que
volver a los textos normales y quitar el recuadro .route-alert. Uso: python3 scripts/us-refresh-avisos.py [--write]"""
import html, importlib.util, json, os, re, sys
W = '--write' in sys.argv; sys.argv = ['x', 'nada', '--force']
s = importlib.util.spec_from_file_location('ur', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'us-refresh.py')); ur = importlib.util.module_from_spec(s); s.loader.exec_module(ur)
sys.argv = ['x', '--force']; gen = ur.mod('gen', 'scripts/generate-us-routes.py'); trv = sys.modules['us_traveler']
R = json.load(open(ur.NEW, encoding='utf8'))['routes']
LEAD = {'en': 'The direct {op} train from {a} to {b} takes {dur} and leaves at {f}.', 'es': 'El tren directo de {op} de {a} a {b} tarda {dur} y sale a las {f}.', 'de': 'Der direkte {op}-Zug von {a} nach {b} braucht {dur} und fährt um {f} ab.',
        'fr': 'Le train direct {op} de {a} à {b} met {dur} et part à {f}.', 'it': 'Il treno diretto {op} da {a} a {b} impiega {dur} e parte alle {f}.', 'pt': 'O comboio direto da {op} de {a} para {b} demora {dur} e parte às {f}.',
        'ja': '{a}から{b}への{op}直通列車の所要時間は{dur}、発車は{f}です。', 'zh': '{op}从{a}到{b}的直达列车需{dur}，{f}发车。'}
TAIL = {'en': 'Running days, stations and how to book.', 'es': 'Días de circulación, estaciones y cómo reservar.', 'de': 'Verkehrstage, Bahnhöfe und Buchung.', 'fr': 'Jours de circulation, gares et réservation.',
        'it': 'Giorni di circolazione, stazioni e prenotazione.', 'pt': 'Dias de circulação, estações e como reservar.', 'ja': '運行日、駅、予約方法。', 'zh': '开行日期、车站与订票方式。'}
DEP = {'en': ('Departure from {a}: {f} (local time); from {b}: {bf}.', 'When it runs, the train leaves {a} at {f} (local time). From {b}, it leaves at {bf}.'),
       'es': ('Salida desde {a}: {f} (hora local); desde {b}: {bf}.', 'Los días que circula, el tren sale de {a} a las {f} (hora local). Desde {b} sale a las {bf}.'),
       'de': ('Abfahrt in {a}: {f} (Ortszeit); in {b}: {bf}.', 'An den Verkehrstagen fährt der Zug um {f} (Ortszeit) in {a} ab. Ab {b} fährt er um {bf}.'),
       'fr': ('Départ de {a} : {f} (heure locale) ; de {b} : {bf}.', 'Les jours de circulation, le train quitte {a} à {f} (heure locale). Au départ de {b}, il part à {bf}.'),
       'it': ('Partenza da {a}: {f} (ora locale); da {b}: {bf}.', 'Nei giorni in cui circola, il treno parte da {a} alle {f} (ora locale). Da {b} parte alle {bf}.'),
       'pt': ('Partida de {a}: {f} (hora local); de {b}: {bf}.', 'Nos dias em que circula, o comboio parte de {a} às {f} (hora local). De {b} parte às {bf}.'),
       'ja': ('{a}発は{f}（現地時間）、{b}発は{bf}です。', '運行日には、{a}を{f}（現地時間）に出発します。{b}発は{bf}です。'), 'zh': ('{a}{f}发车（当地时间），{b}{bf}发车。', '开行日列车于{f}（当地时间）从{a}发车，从{b}出发为{bf}。')}
MISSED = {'en': 'It does not run every day until 14 March 2027: if you miss it, the next one may be several days later.', 'es': 'No circula todos los días hasta el 14 de marzo de 2027: si lo pierdes, el siguiente puede salir varios días después.',
          'de': 'Bis 14. März 2027 fährt er nicht jeden Tag: Wenn du ihn verpasst, kommt der nächste vielleicht erst Tage später.', 'fr': 'Il ne circule pas tous les jours jusqu’au 14 mars 2027 : si vous le manquez, le suivant peut partir plusieurs jours plus tard.',
          'it': 'Fino al 14 marzo 2027 non circola tutti i giorni: se lo perdi, il successivo può partire diversi giorni dopo.', 'pt': 'Não circula todos os dias até 14 de março de 2027: se o perder, o seguinte pode partir vários dias depois.',
          'ja': '2027年3月14日までは毎日運行ではないため、乗り遅れると次の列車は数日後になることがあります。', 'zh': '2027年3月14日前并非每天开行：错过后，下一班可能要等几天。'}
WKD = {'en': ('Departure from {a} on weekdays: {f} (local time); from {b}: {bf}, Saturdays and Sundays only.', 'On weekdays the train leaves {a} at {f} (local time). From {b} it leaves at {bf}, on Saturdays and Sundays only.'),
       'es': ('Salida de {a} de lunes a viernes: {f} (hora local); desde {b}: {bf}, solo sábados y domingos.', 'De lunes a viernes el tren sale de {a} a las {f} (hora local). Desde {b} sale a las {bf}, solo sábados y domingos.'),
       'de': ('Abfahrt in {a} werktags: {f} (Ortszeit); in {b}: {bf}, nur samstags und sonntags.', 'Werktags fährt der Zug um {f} (Ortszeit) in {a} ab. Ab {b} fährt er um {bf}, nur samstags und sonntags.'),
       'fr': ('Départ de {a} en semaine : {f} (heure locale) ; de {b} : {bf}, samedi et dimanche seulement.', 'En semaine, le train quitte {a} à {f} (heure locale). Au départ de {b}, il part à {bf}, le samedi et le dimanche seulement.'),
       'it': ('Partenza da {a} nei feriali: {f} (ora locale); da {b}: {bf}, solo sabato e domenica.', 'Nei feriali il treno parte da {a} alle {f} (ora locale). Da {b} parte alle {bf}, solo sabato e domenica.'),
       'pt': ('Partida de {a} nos dias úteis: {f} (hora local); de {b}: {bf}, só ao sábado e ao domingo.', 'Nos dias úteis o comboio parte de {a} às {f} (hora local). De {b} parte às {bf}, só ao sábado e ao domingo.'),
       'ja': ('平日の{a}発は{f}（現地時間）、{b}発は土日のみ{bf}です。', '平日は{a}を{f}（現地時間）に出発します。{b}発は土日のみ{bf}です。'), 'zh': ('工作日{a}{f}发车（当地时间）；{b}仅周六、周日{bf}发车。', '工作日列车于{f}（当地时间）从{a}发车。从{b}出发仅限周六和周日，时间为{bf}。')}
e = html.escape; bad = []; n = 0
for slug in sorted(ur.CRES) + ['boston-williamsburg']:
    r = R[slug]; ab, ba = r['dirs']['ab'], r['dirs']['ba']
    for l in ur.LANGS:
        p = f'rutas/{slug}/{"" if l == "en" else l + "/"}index.html'; h = open(p, encoding='utf8').read(); t = gen.T[l]; sp = '' if l in ('ja', 'zh') else ' '
        f = dict(a=gen.cname(r['from'], l), b=gen.cname(r['to'], l), op='Amtrak', dur=gen.dur(r['fastest_min'], l), f=gen.tm(ab['weekday']['first'], l), l='', bf=gen.tm(ba['saturday']['first'], l),
                 w=1, s=1, u=1, bw=1, bs=1, bu=1, n=1)
        nt = ur.notice(slug, l, gen, r); q3v, q3n = gen.ONE[l][1].format(**f), (DEP if slug in ur.CRES else WKD)[l][1].format(**f)
        reps = [(gen.ONE[l][0].format(**f), (DEP if slug in ur.CRES else WKD)[l][0].format(**f)), (q3v, q3n)]
        if slug in ur.CRES:
            a2 = gen.A2ONE[l].format(**f) if l in gen.A2ONE else t['a2'].format(**f)
            g = h[h.find('id="guia-viajero"'):]; g = g[:g.find('</section>')]
            exp = [m for m in re.findall(r'<li>([^<]*)</li>', g) if f['f'] in m]   # «Hay un tren directo al día, a las …: si lo pierdes, el siguiente sale al día siguiente»
            assert len(exp) == 1, (p, exp); exp = exp[0]
            desc = (gen.DESC1[l] if l in gen.DESC1 else t['desc']).format(**{**f, 'l': f['f']})
            nl = LEAD[l].format(**f)
            reps += [(t['lead1'].format(**f), nl), (a2 + sp + nt[1], nt[1]), (html.unescape(exp), MISSED[l]), (desc, nl + sp + TAIL[l]), (t['f_n'].format(**f), nt[1])]
            nb = t['f_nb'].format(**{**f})
        for x, y in reps:
            k = 0
            vs = {(x, y), (x.replace("'", '’'), y)}
            for x_, y_ in vs:
                for fx, fy in {(e(x_), e(y_)), (x_, y_), (e(x_, quote=False), e(y_, quote=False)), (json.dumps(x_, ensure_ascii=False)[1:-1], json.dumps(y_, ensure_ascii=False)[1:-1])}:
                    k += h.count(fx); h = h.replace(fx, fy)
            if not k: bad.append((slug, l, x[:90]))
        if slug in ur.CRES:
            h, k = re.subn(r'<li>(?:' + '|'.join({re.escape(e(nb)), re.escape(nb), re.escape(e(nb.replace("'", '’')))}) + ')</li>', '', h)
            if k != 1: bad.append((slug, l, 'f_nb', k))
        for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S): json.loads(x)
        n += 1
        if W: open(p, 'w', encoding='utf8').write(h)
print('páginas', n, 'sin encontrar', len(bad)); [print('  ', b) for b in bad[:20]]
