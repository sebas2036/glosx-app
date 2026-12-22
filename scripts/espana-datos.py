#!/usr/bin/env python3
"""
Actualiza los horarios de España sin regenerar páginas: horarios-rutas.json (parte renfe_ld), horarios-espana.csv y las 8 versiones
de /horarios-trenes-espana/ (filas, notas de cálculo y Dataset). Los datos salen del mismo cálculo que las 17 guías de ruta
(horarios-rutas-completo.json, GTFS renfe2027, semana del 11 al 17-ene-2027), así tabla y guías dicen lo mismo.
Uso: python3 scripts/espana-datos.py [--write]
"""
import csv, io, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FULL = json.load(open(os.path.expanduser('~/proyectos/glosx-horarios-datos/horarios-rutas-completo.json'), encoding='utf8'))
PUB = f'{R}/assets/data/horarios-rutas.json'
pub = json.load(open(PUB, encoding='utf8'))
WRITE = '--write' in sys.argv
DAYS = ('weekday', 'saturday', 'sunday')
for s, v in FULL['routes'].items():
    if v['sources'] != ['renfe_ld']: continue
    assert s in pub['routes'], s
    pub['routes'][s] = {'sources': ['renfe_ld'], 'dirs': v['dirs']}
f = pub['feeds']['renfe_ld']
f.update(valid_from='20261218', valid_to='20270124', reference_week={'weekday': '2027-01-12', 'saturday': '2027-01-16', 'sunday': '2027-01-17'})

# CSV público: mismas filas y mismo orden
ES = {'Seville': 'Sevilla', 'Malaga': 'Málaga', 'Cordoba': 'Córdoba'}
EN = {v: k for k, v in ES.items()}
lab = {'Laborable': 'weekday', 'Sábado': 'saturday', 'Domingo': 'sunday'}
P = f'{R}/assets/data/horarios-espana.csv'
old = list(csv.reader(open(P, encoding='utf8')))
new = [old[0]]
get = lambda slug, a, b, d: pub['routes'][slug]['dirs'][f'{EN.get(a, a)}>{EN.get(b, b)}'][d]['renfe_ld']
for r in old[1:]:
    x = get(r[0], r[1], r[2], lab[r[3]])
    new.append(r[:4] + [x['first'], x['last'], x['n'], x['median_min']] + r[8:])
b = io.StringIO(); csv.writer(b).writerows(new)

ALL = {  # (validez, semana, qué cuenta)
 'es': ('El archivo trae los trenes hasta el 24 de enero de 2027.', 'del 11 al 17 de enero de 2027 (laborable = martes 12, sábado 16, domingo 17). Consultado el 20 de diciembre de 2026.', 'trenes directos que paran en las dos ciudades en ese sentido: AVE, AVLO, Euromed, Avant, Intercity y los de media distancia incluidos en ese archivo. Sin Cercanías.'),
 'en': ('The file lists trains up to 24 January 2027.', '11 to 17 January 2027 (weekday = Tuesday 12, Saturday 16, Sunday 17). Retrieved on 20 December 2026.', 'direct trains that stop in both cities in that direction: AVE, AVLO, Euromed, Avant, Intercity and the medium-distance trains in that file. No commuter trains.'),
 'fr': ('Le fichier contient les trains jusqu’au 24 janvier 2027.', 'du 11 au 17 janvier 2027 (semaine = mardi 12, samedi 16, dimanche 17). Consulté le 20 décembre 2026.', 'les trains directs qui s’arrêtent dans les deux villes dans ce sens : AVE, AVLO, Euromed, Avant, Intercity et les trains de moyenne distance présents dans ce fichier. Sans les trains de banlieue.'),
 'de': ('Die Datei enthält Züge bis zum 24. Januar 2027.', '11. bis 17. Januar 2027 (Werktag = Dienstag, 12., Samstag, 16., Sonntag, 17.). Abgerufen am 20. Dezember 2026.', 'direkte Züge, die in dieser Richtung in beiden Städten halten: AVE, AVLO, Euromed, Avant, Intercity und die Mittelstreckenzüge aus dieser Datei. Ohne S-Bahn-Verkehr.'),
 'it': ('Il file contiene i treni fino al 24 gennaio 2027.', 'dall’11 al 17 gennaio 2027 (feriale = martedì 12, sabato 16, domenica 17). Consultato il 20 dicembre 2026.', 'treni diretti che fermano in entrambe le città in quella direzione: AVE, AVLO, Euromed, Avant, Intercity e i treni di media percorrenza presenti nel file. Senza treni suburbani.'),
 'pt': ('O ficheiro inclui os comboios até 24 de janeiro de 2027.', 'de 11 a 17 de janeiro de 2027 (dia útil = terça 12, sábado 16, domingo 17). Consultado a 20 de dezembro de 2026.', 'comboios diretos que param nas duas cidades nesse sentido: AVE, AVLO, Euromed, Avant, Intercity e os de média distância incluídos nesse ficheiro. Sem comboios suburbanos.'),
 'ja': ('ファイルには2027年1月24日までの列車が収録されています。', '2027年1月11日〜17日（平日＝12日火曜、土曜16日、日曜17日）。2026年12月20日取得。', 'その方向で両都市に停車する直通列車（AVE、AVLO、Euromed、Avant、Intercity、および同ファイルに含まれる中距離列車）。近郊列車は含みません。'),
 'zh': ('文件包含截至 2027 年 1 月 24 日的列车。', '2027 年 1 月 11 日至 17 日（工作日 = 12 日周二，周六 16 日，周日 17 日）。2026 年 12 月 20 日获取。', '该方向上在两座城市都停靠的直达列车：AVE、AVLO、Euromed、Avant、Intercity，以及该文件中的中程列车。不含通勤列车。'),
}
import datetime
TODAY = datetime.date.today().isoformat()
order = None
for l, (val, week, counts) in ALL.items():
    p = f'{R}/{"" if l == "es" else l + "/"}horarios-trenes-espana/index.html'
    t = open(p, encoding='utf8').read()
    n = 0
    seen = set()
    def row(m):
        global n
        tr = m.group(0)
        slug = re.search(r'/rutas/([a-z-]+)/', tr).group(1)
        c = re.findall(r'<td>(.*?)</td>', tr, re.S)
        dirs = pub['routes'][slug]['dirs']; ks = list(dirs)
        # sentido: por posición en la versión en español (los nombres traducidos cambian)
        k = SENT[len(seen)]; seen.add(len(seen))
        assert k[0] == slug, (l, slug, k)
        w, s, u = (dirs[k[1]][d]['renfe_ld'] for d in DAYS)
        dur = w['median_min']; h, mi = divmod(dur, 60)
        c0 = c[6]
        nums = re.findall(r'\d+', c0)
        if len(nums) == 2 and h: d2 = re.sub(r'\d+', lambda _, it=iter([str(h), '%02d' % mi]): next(it), c0)
        elif len(nums) == 1 and not h: d2 = re.sub(r'\d+', str(mi), c0)
        else: raise SystemExit((l, slug, c0, dur))
        vals = [c[0], w['first'], w['last'], str(w['n']), str(s['n']), str(u['n']), d2]
        return '<tr>' + ''.join(f'<td>{x}</td>' for x in vals) + '</tr>'
    if l == 'es':
        SENT = []
        for tr in re.findall(r'<tr><td>.*?</tr>', t, re.S):
            a, b2 = [x.strip() for x in re.search(r'">(.*?) &rarr; (.*?)</a>', tr).groups()]
            SENT.append((re.search(r'/rutas/([a-z-]+)/', tr).group(1), f'{EN.get(a, a)}>{EN.get(b2, b2)}'))
        assert len(SENT) == 34
    t2 = re.sub(r'<tr><td>.*?</tr>', row, t, flags=re.S)
    assert len(seen) == 34, (l, len(seen))
    lis = re.findall(r'<li><strong>.*?</li>', t2, re.S)
    li = lis[0]
    i = li.rindex('</a>') + 4
    tail = li[i:-5]
    mm = re.match(r'(.*?[.。])(.*)$', tail, re.S)   # «. El archivo es válido…»
    sep = '' if l in ('ja', 'zh') else ' '
    li0 = li[:i] + mm.group(1) + sep + val + '</li>'
    lab1 = re.match(r'<li><strong>.*?</strong>\s*', lis[1]).group(0)
    lab2 = re.match(r'<li><strong>.*?</strong>\s*', lis[2]).group(0)
    t2 = t2.replace(li, li0).replace(lis[1], lab1 + week + '</li>').replace(lis[2], lab2 + counts + '</li>')
    t2 = t2.replace('medium-distance</a>s, published', 'medium-distance</a> trains, published')
    t2 = t2.replace('"temporalCoverage": "2026-10-20/2026-10-25"', f'"dateModified": "{TODAY}", "temporalCoverage": "2027-01-11/2027-01-17"')
    assert t2.count('"dateModified"') == 1 and '2027-01-11/2027-01-17' in t2
    if not WRITE and l in ('es', 'en', 'de', 'ja'):
        print(l, re.findall(r'<li>.*?</li>', t2, re.S)[:3], re.findall(r'<tr><td>.*?</tr>', t2)[:2] if l != 'es' else '')
    if WRITE: open(p, 'w', encoding='utf8').write(t2)
if WRITE:
    json.dump(pub, open(PUB, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    open(P, 'w', encoding='utf8', newline='').write(b.getvalue())
print('filas CSV', len(new) - 1, 'cambiadas', sum(a != [str(y) for y in b_] for a, b_ in zip(old, new)))
