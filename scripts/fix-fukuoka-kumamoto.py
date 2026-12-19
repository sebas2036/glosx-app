"""Fukuoka-Kumamoto: el más rápido es el Mizuho (32 min), no el Tsubame (48-50 min; el Sakura 38-48 min).
Datos: Klook, lunes 22-dic-2026, consultado 19-dic. Reemplaza frase por frase en las 8 versiones y en
japan.js y route-data.json. Falla si alguna frase no está (para no dejar a medias)."""
import json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
R = {
 'en': [
  ('Fukuoka to Kumamoto by Train: 36 min on the Tsubame Shinkansen', 'Fukuoka to Kumamoto by Train: 32 min on the Mizuho Shinkansen'),
  ('Fukuoka to Kumamoto by train in about 36 min on the Tsubame.', 'Fukuoka to Kumamoto by train in about 32 min on the Mizuho.'),
  ('The fastest train from Fukuoka to Kumamoto takes about 36 minutes, on the Tsubame Shinkansen.', 'The fastest train from Fukuoka to Kumamoto takes about 32 minutes, on the Mizuho Shinkansen; the Tsubame, which stops at every station, takes 48 to 50 minutes.'),
  ('Fastest journey: about 36 min (Tsubame).', 'Fastest journey: about 32 min (Mizuho).'),
  ('Services on this route: Tsubame, Sakura.', 'Services on this route: Mizuho, Sakura, Tsubame.'),
  ('Take the Tsubame for the shortest trip; the Sakura is an alternative.', 'Take the Mizuho for the shortest trip (about 32 min); the Sakura takes 38 to 48 min and the Tsubame 48 to 50 min. With a Japan Rail Pass, the Sakura is the fastest option, because the pass does not cover the Mizuho.'),
  ('The fastest direct train takes about 36 minutes (Tsubame).', 'The fastest direct train takes about 32 minutes (Mizuho). The Tsubame takes 48 to 50 minutes.'),
  ('The fastest direct train takes 36 min (Tsubame, Sakura).', 'The fastest direct train takes 32 min (Mizuho); the Sakura takes from 38 min and the Tsubame 48 to 50 min.'),
 ],
 'es': [
  ('Tren de Fukuoka a Kumamoto: 36 min en el Shinkansen Tsubame', 'Tren de Fukuoka a Kumamoto: 32 min en el Shinkansen Mizuho'),
  ('De Fukuoka a Kumamoto en tren en unos 36 min con el Tsubame.', 'De Fukuoka a Kumamoto en tren en unos 32 min con el Mizuho.'),
  ('El tren más rápido de Fukuoka a Kumamoto tarda unos 36 minutos, con el Shinkansen Tsubame.', 'El tren más rápido de Fukuoka a Kumamoto tarda unos 32 minutos, con el Shinkansen Mizuho; el Tsubame, que para en todas las estaciones, tarda de 48 a 50 minutos.'),
  ('Trayecto más rápido: unos 36 min (Tsubame).', 'Trayecto más rápido: unos 32 min (Mizuho).'),
  ('Servicios en esta ruta: Tsubame, Sakura.', 'Servicios en esta ruta: Mizuho, Sakura, Tsubame.'),
  ('Toma el Tsubame para el viaje más corto; el Sakura es una alternativa.', 'Toma el Mizuho para el viaje más corto (unos 32 min); el Sakura tarda de 38 a 48 min y el Tsubame de 48 a 50 min. Con el Japan Rail Pass, la opción más rápida es el Sakura, porque el pase no cubre el Mizuho.'),
  ('El tren directo más rápido tarda unos 36 minutos (Tsubame).', 'El tren directo más rápido tarda unos 32 minutos (Mizuho). El Tsubame tarda de 48 a 50 minutos.'),
  ('El tren directo más rápido tarda 36 min (Tsubame, Sakura).', 'El tren directo más rápido tarda 32 min (Mizuho); el Sakura, desde 38 min, y el Tsubame, de 48 a 50 min.'),
 ],
 'de': [
  ('Zug von Fukuoka nach Kumamoto: 36 Min. mit dem Shinkansen Tsubame', 'Zug von Fukuoka nach Kumamoto: 32 Min. mit dem Shinkansen Mizuho'),
  ('Mit dem Zug von Fukuoka nach Kumamoto in etwa 36 Min. mit dem Tsubame.', 'Mit dem Zug von Fukuoka nach Kumamoto in etwa 32 Min. mit dem Mizuho.'),
  ('Der schnellste Zug von Fukuoka nach Kumamoto braucht etwa 36 Minuten, mit dem Shinkansen Tsubame.', 'Der schnellste Zug von Fukuoka nach Kumamoto braucht etwa 32 Minuten, mit dem Shinkansen Mizuho; der Tsubame, der an jedem Bahnhof hält, braucht 48 bis 50 Minuten.'),
  ('Schnellste Fahrt: etwa 36 Min. (Tsubame).', 'Schnellste Fahrt: etwa 32 Min. (Mizuho).'),
  ('Züge auf dieser Strecke: Tsubame, Sakura.', 'Züge auf dieser Strecke: Mizuho, Sakura, Tsubame.'),
  ('Nimm den Tsubame für die kürzeste Fahrt; der Sakura ist eine Alternative.', 'Nimm den Mizuho für die kürzeste Fahrt (etwa 32 Min.); der Sakura braucht 38 bis 48 Min. und der Tsubame 48 bis 50 Min. Mit dem Japan Rail Pass ist der Sakura die schnellste Wahl, weil der Pass nicht für den Mizuho gilt.'),
  ('Der schnellste Direktzug braucht etwa 36 Minuten (Tsubame).', 'Der schnellste Direktzug braucht etwa 32 Minuten (Mizuho). Der Tsubame braucht 48 bis 50 Minuten.'),
  ('Der schnellste Direktzug braucht 36 min (Tsubame, Sakura).', 'Der schnellste Direktzug braucht 32 Min. (Mizuho); der Sakura ab 38 Min. und der Tsubame 48 bis 50 Min.'),
 ],
 'fr': [
  ('Train Fukuoka Kumamoto : 36 min en Shinkansen Tsubame', 'Train Fukuoka Kumamoto : 32 min en Shinkansen Mizuho'),
  ('De Fukuoka à Kumamoto en train en environ 36 min avec le Tsubame.', 'De Fukuoka à Kumamoto en train en environ 32 min avec le Mizuho.'),
  ('Le train le plus rapide de Fukuoka à Kumamoto met environ 36 minutes, avec le Shinkansen Tsubame.', 'Le train le plus rapide de Fukuoka à Kumamoto met environ 32 minutes, avec le Shinkansen Mizuho ; le Tsubame, qui s’arrête dans toutes les gares, met de 48 à 50 minutes.'),
  ('Trajet le plus rapide : environ 36 min (Tsubame).', 'Trajet le plus rapide : environ 32 min (Mizuho).'),
  ('Services sur cet itinéraire : Tsubame, Sakura.', 'Services sur cet itinéraire : Mizuho, Sakura, Tsubame.'),
  ('Prenez le Tsubame pour le trajet le plus court ; le Sakura est une alternative.', 'Prenez le Mizuho pour le trajet le plus court (environ 32 min) ; le Sakura met de 38 à 48 min et le Tsubame de 48 à 50 min. Avec le Japan Rail Pass, le Sakura est l’option la plus rapide, car le pass ne couvre pas le Mizuho.'),
  ('Le train direct le plus rapide met environ 36 minutes (Tsubame).', 'Le train direct le plus rapide met environ 32 minutes (Mizuho). Le Tsubame met de 48 à 50 minutes.'),
  ('Le train direct le plus rapide met 36 min (Tsubame, Sakura).', 'Le train direct le plus rapide met 32 min (Mizuho) ; le Sakura à partir de 38 min et le Tsubame de 48 à 50 min.'),
 ],
 'it': [
  ('Treno Fukuoka Kumamoto: 36 min con lo Shinkansen Tsubame', 'Treno Fukuoka Kumamoto: 32 min con lo Shinkansen Mizuho'),
  ('Da Fukuoka a Kumamoto in treno in circa 36 min con Tsubame.', 'Da Fukuoka a Kumamoto in treno in circa 32 min con il Mizuho.'),
  ('Il treno più veloce da Fukuoka a Kumamoto impiega circa 36 minuti, con lo Shinkansen Tsubame.', 'Il treno più veloce da Fukuoka a Kumamoto impiega circa 32 minuti, con lo Shinkansen Mizuho; il Tsubame, che ferma in tutte le stazioni, impiega da 48 a 50 minuti.'),
  ('Viaggio più veloce: circa 36 min (Tsubame).', 'Viaggio più veloce: circa 32 min (Mizuho).'),
  ('Servizi su questa tratta: Tsubame, Sakura.', 'Servizi su questa tratta: Mizuho, Sakura, Tsubame.'),
  ('Prendi il Tsubame per il viaggio più breve; il Sakura è un’alternativa.', 'Prendi il Mizuho per il viaggio più breve (circa 32 min); il Sakura impiega da 38 a 48 min e il Tsubame da 48 a 50 min. Con il Japan Rail Pass l’opzione più veloce è il Sakura, perché il pass non copre il Mizuho.'),
  ('Il treno diretto più veloce impiega circa 36 minuti (Tsubame).', 'Il treno diretto più veloce impiega circa 32 minuti (Mizuho). Il Tsubame impiega da 48 a 50 minuti.'),
  ('Il treno diretto più veloce impiega 36 min (Tsubame, Sakura).', 'Il treno diretto più veloce impiega 32 min (Mizuho); il Sakura da 38 min e il Tsubame da 48 a 50 min.'),
 ],
 'pt': [
  ('Comboio de Fukuoka para Kumamoto: 36 min no Shinkansen Tsubame', 'Comboio de Fukuoka para Kumamoto: 32 min no Shinkansen Mizuho'),
  ('De Fukuoka para Kumamoto de comboio em cerca de 36 min com o Tsubame.', 'De Fukuoka para Kumamoto de comboio em cerca de 32 min com o Mizuho.'),
  ('O comboio mais rápido de Fukuoka para Kumamoto demora cerca de 36 minutos, com o Shinkansen Tsubame.', 'O comboio mais rápido de Fukuoka para Kumamoto demora cerca de 32 minutos, com o Shinkansen Mizuho; o Tsubame, que para em todas as estações, demora de 48 a 50 minutos.'),
  ('Viagem mais rápida: cerca de 36 min (Tsubame).', 'Viagem mais rápida: cerca de 32 min (Mizuho).'),
  ('Serviços nesta rota: Tsubame, Sakura.', 'Serviços nesta rota: Mizuho, Sakura, Tsubame.'),
  ('Apanhe o Tsubame para a viagem mais curta; o Sakura é uma alternativa.', 'Apanhe o Mizuho para a viagem mais curta (cerca de 32 min); o Sakura demora de 38 a 48 min e o Tsubame de 48 a 50 min. Com o Japan Rail Pass, a opção mais rápida é o Sakura, porque o passe não cobre o Mizuho.'),
  ('O comboio direto mais rápido demora cerca de 36 minutos (Tsubame).', 'O comboio direto mais rápido demora cerca de 32 minutos (Mizuho). O Tsubame demora de 48 a 50 minutos.'),
  ('O comboio direto mais rápido demora 36 min (Tsubame, Sakura).', 'O comboio direto mais rápido demora 32 min (Mizuho); o Sakura, a partir de 38 min, e o Tsubame, de 48 a 50 min.'),
 ],
 'ja': [
  ('福岡から熊本へ電車で｜新幹線「つばめ」で最短36分', '福岡から熊本へ電車で｜新幹線「みずほ」で最短32分'),
  ('福岡から熊本まで新幹線「つばめ」で最短約36分', '福岡から熊本まで新幹線「みずほ」で最短約32分'),
  ('福岡から熊本までの最速列車は、新幹線「つばめ」で約36分。', '福岡から熊本までの最速列車は、新幹線「みずほ」で約32分。各駅に停車する「つばめ」は48〜50分です。'),
  ('最短所要時間：約36分（つばめ）。', '最短所要時間：約32分（みずほ）。'),
  ('この区間の列車：つばめ、さくら。', 'この区間の列車：みずほ、さくら、つばめ。'),
  ('最短なら「つばめ」が最適です。「さくら」も利用できます。', '最短なら「みずほ」（約32分）が最適です。「さくら」は38〜48分、「つばめ」は48〜50分です。ジャパン・レール・パスは「みずほ」に使えないため、パス利用なら「さくら」が最速です。'),
  ('最速の直通列車で約36分です（つばめ）。', '最速の直通列車で約32分です（みずほ）。「つばめ」は48〜50分です。'),
  ('最速の直通列車で36分（つばめ・さくら）。', '最速の直通列車で32分（みずほ）。「さくら」は38分から、「つばめ」は48〜50分です。'),
 ],
 'zh': [
  ('福冈到熊本火车：新干线燕子号最快36分钟', '福冈到熊本火车：新干线瑞穗号最快32分钟'),
  ('从福冈到熊本乘新干线最快约36分钟', '从福冈到熊本乘新干线最快约32分钟'),
  ('从福冈到熊本的最快列车约36分钟，乘新干线燕子号。', '从福冈到熊本的最快列车约32分钟，乘新干线瑞穗号；每站都停的燕子号需要48到50分钟。'),
  ('最快行程：约36分钟（燕子号）', '最快行程：约32分钟（瑞穗号）'),
  ('这条线路的列车：燕子号、樱花号', '这条线路的列车：瑞穗号、樱花号、燕子号'),
  ('想最快到达就坐燕子号，也可以选樱花号。', '想最快到达就坐瑞穗号（约32分钟）；樱花号需要38到48分钟，燕子号需要48到50分钟。JR Pass 不能乘瑞穗号，持通票的话樱花号最快。'),
  ('最快的直达列车约36分钟（燕子号）。', '最快的直达列车约32分钟（瑞穗号）。燕子号需要48到50分钟。'),
  ('最快的直达列车需36分钟（Tsubame、Sakura（樱花号））。', '最快的直达列车需32分钟（瑞穗号）；樱花号38分钟起，燕子号48到50分钟。'),
 ],
}
for l, pairs in R.items():
    p = f'rutas/fukuoka-kumamoto/{"" if l == "en" else l + "/"}index.html'
    h = open(p, encoding='utf8').read()
    for a, b in pairs:
        assert a in h, (l, a)
        h = h.replace(a, b)
    left = re.findall(r'[^<>"]{0,40}(?:36\s*(?:min|Min|分|minut)|36分钟)[^<>"]{0,20}', re.sub(r'<section class="dep".*?</section>', '', h, flags=re.S))
    if left: print('QUEDA', l, left)
    open(p, 'w', encoding='utf8').write(h)
js = open('assets/js/japan.js', encoding='utf8').read()
assert 'fukuoka-kumamoto,36,1,Tsubame/Sakura' in js
open('assets/js/japan.js', 'w', encoding='utf8').write(js.replace('fukuoka-kumamoto,36,1,Tsubame/Sakura', 'fukuoka-kumamoto,32,1,Mizuho/Sakura/Tsubame'))
rd = json.load(open('assets/data/route-data.json', encoding='utf8')); rd['fukuoka-kumamoto']['m']['train'] = 32
json.dump(rd, open('assets/data/route-data.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
d = json.load(open('scripts/data/klook-departures-jp.json', encoding='utf8'))
d['fukuoka-kumamoto']['rows'] = d['fukuoka-kumamoto'].pop('hold')
json.dump(d, open('scripts/data/klook-departures-jp.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('ok')
