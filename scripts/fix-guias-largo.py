"""19-dic-2026: 13 guías (EE. UU. y Japón) con title > 70 o description > 170 de ancho quedaban retenidas por el auditor
del bot de indexación. Versiones más cortas, mismo contenido. Reemplaza en title, og/twitter y JSON-LD."""
import html, json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
ancho = lambda s: sum(2 if ord(c) > 0x2E80 else 1 for c in s)
NEW = {
 'usa-train-guide': ('Traveling by Train in the US: Complete Guide (Amtrak, Brightline)',
   'What is the same on every Amtrak and Brightline trip: when to arrive, ID, luggage, children, pets, refunds and useful phrases. From official sources.'),
 'japan-train-guide': (None, 'What is the same on every JR and Shinkansen trip: punctuality, platform markings, luggage, seat reservations, manners and the Japan Visitor Hotline.'),
 'es/guia-tren-eeuu': (None, 'Lo que es igual en todos los viajes de Amtrak y Brightline: cuándo llegar, documentos, equipaje, niños, mascotas, reembolsos y frases útiles.'),
 'de/zug-reisefuehrer-usa': ('Mit dem Zug durch die USA: Ratgeber für Amtrak und Brightline',
   'Was bei jeder Fahrt mit Amtrak und Brightline gleich ist: Ankunft am Bahnhof, Ausweis, Gepäck, Kinder, Haustiere, Erstattungen und nützliche Sätze.'),
 'fr/guide-train-etats-unis': ('Voyager en train aux États-Unis : guide Amtrak et Brightline',
   'Ce qui est identique sur tous les trajets Amtrak et Brightline : arrivée en gare, pièce d’identité, bagages, enfants, animaux, remboursements et phrases utiles.'),
 'it/guida-treni-stati-uniti': ('Viaggiare in treno negli Stati Uniti: guida Amtrak e Brightline',
   'Ciò che vale per ogni viaggio con Amtrak e Brightline: quando arrivare in stazione, documenti, bagagli, bambini, animali, rimborsi e frasi utili.'),
 'pt/guia-comboio-eua': ('Viajar de comboio nos Estados Unidos: guia Amtrak e Brightline',
   'O que é igual em todas as viagens da Amtrak e da Brightline: quando chegar à estação, documentos, bagagem, crianças, animais, reembolsos e frases úteis.'),
 'es/guia-tren-japon': (None, 'Lo que es igual en todos los viajes en JR y Shinkansen: puntualidad, marcas del andén, equipaje, reservas de asiento, costumbres a bordo y frases útiles.'),
 'de/zug-reisefuehrer-japan': (None, 'Was bei jeder Fahrt mit JR und Shinkansen gleich ist: Pünktlichkeit, Bahnsteigmarkierungen, Gepäck, Sitzplatzreservierung, Verhalten im Zug.'),
 'fr/guide-train-japon': (None, 'Ce qui est identique sur tous les trajets JR et Shinkansen : ponctualité, marquages sur le quai, bagages, réservation de siège et savoir-vivre à bord.'),
 'it/guida-treni-giappone': (None, 'Ciò che vale per ogni viaggio con JR e Shinkansen: puntualità, segnaletica sul binario, bagagli, prenotazione del posto e buone maniere a bordo.'),
 'pt/guia-comboio-japao': (None, 'O que é igual em todas as viagens de JR e Shinkansen: pontualidade, marcações na plataforma, bagagem, reserva de lugar e comportamento a bordo.'),
 'ja/japan-train-guide': (None, 'JRと新幹線に共通すること：時間の正確さ、乗車位置、荷物、座席の予約、車内のマナー、訪日外国人向けホットライン。JRとJNTOの公式情報より。'),
}
for p, (nt, nd) in NEW.items():
    f = f'{p}/index.html'; h = open(f, encoding='utf8').read()
    ot = html.unescape(re.search(r'<title>(.*?)</title>', h).group(1))
    od = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', h).group(1))
    for o, n, lim in ((ot, nt, 70), (od, nd, 170)):
        if not n: continue
        assert ancho(n) <= lim, (p, ancho(n), n)
        for a, b in ((o, n), (html.escape(o), html.escape(n)), (html.escape(o, quote=False), html.escape(n, quote=False)), (json.dumps(o, ensure_ascii=False)[1:-1], json.dumps(n, ensure_ascii=False)[1:-1])):
            h = h.replace(a, b)
    open(f, 'w', encoding='utf8').write(h)
    print(p, 'ok')
