// /que-hacer/ (12-dic-2026): Venecia, Florencia y Praga. GetYourGuide principal; Klook en franja (KLOOK_CITY: Venecia 117, Florencia 115, Praga 333).
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;

module.exports = () => [
  {
    slug: 'venice', kl: 117, gyg: 'Venice', itin: '3-days-in-venice', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Venice', 'Venecia', 'Venise', 'Venezia', 'Venedig', 'Veneza', 'ヴェネツィア', '威尼斯'),
    photo: { url: px(17219946), page: 'https://www.pexels.com/photo/view-of-piazza-san-marco-and-doges-palace-in-venice-italy-17219946/',
      alt: L8('St Mark’s Square and the Doge’s Palace, Venice', 'La plaza de San Marcos y el Palacio Ducal, Venecia', 'La place Saint-Marc et le palais des Doges, Venise', 'Piazza San Marco e Palazzo Ducale, Venezia', 'Markusplatz und Dogenpalast, Venedig', 'Praça de São Marcos e Palácio Ducal, Veneza', 'サン・マルコ広場とドゥカーレ宮殿（ヴェネツィア）', '威尼斯圣马可广场和总督宫') },
    tldr: L8(
      'Venice is a city of canals with no cars: St Mark’s Basilica, the Doge’s Palace, gondolas and the islands of Murano and Burano. By high-speed train, Florence is 2 h 01 min away and Milan 2 h 06 min.',
      'Venecia es una ciudad de canales sin autos: la basílica de San Marcos, el Palacio Ducal, las góndolas y las islas de Murano y Burano. En tren de alta velocidad, Florencia queda a 2 h 01 min y Milán a 2 h 06 min.',
      'Venise est une ville de canaux sans voitures : la basilique Saint-Marc, le palais des Doges, les gondoles et les îles de Murano et Burano. En train à grande vitesse, Florence est à 2 h 01 et Milan à 2 h 06.',
      'Venezia è una città di canali senza auto: la Basilica di San Marco, Palazzo Ducale, le gondole e le isole di Murano e Burano. In treno ad alta velocità, Firenze è a 2 h 01 e Milano a 2 h 06.',
      'Venedig ist eine autofreie Stadt der Kanäle: Markusdom, Dogenpalast, Gondeln und die Inseln Murano und Burano. Mit dem Hochgeschwindigkeitszug ist Florenz 2 h 01 entfernt, Mailand 2 h 06.',
      'Veneza é uma cidade de canais sem carros: a Basílica de São Marcos, o Palácio Ducal, as gôndolas e as ilhas de Murano e Burano. De trem de alta velocidade, Florença fica a 2 h 01 e Milão a 2 h 06.',
      'ヴェネツィアは車のない運河の街。サン・マルコ寺院、ドゥカーレ宮殿、ゴンドラ、ムラーノ島とブラーノ島が見どころです。高速鉄道でフィレンツェまで2時間1分、ミラノまで2時間6分です。',
      '威尼斯是没有汽车的水城，有圣马可大教堂、总督宫、贡多拉以及穆拉诺岛和布拉诺岛。乘高铁到佛罗伦萨 2 小时 1 分钟，到米兰 2 小时 6 分钟。'),
    must: [
      { k: 'st-marks-basilica', q: "St Mark's Basilica Venice", n: L8('St Mark’s Basilica', 'Basílica de San Marcos', 'Basilique Saint-Marc', 'Basilica di San Marco', 'Markusdom', 'Basílica de São Marcos', 'サン・マルコ寺院', '圣马可大教堂'),
        d: L8('Byzantine basilica covered in golden mosaics, on St Mark’s Square.', 'Basílica bizantina cubierta de mosaicos dorados, en la plaza de San Marcos.', 'Basilique byzantine couverte de mosaïques dorées, sur la place Saint-Marc.', 'Basilica bizantina ricoperta di mosaici dorati, in piazza San Marco.', 'Byzantinische Basilika mit goldenen Mosaiken am Markusplatz.', 'Basílica bizantina coberta de mosaicos dourados, na Praça de São Marcos.', '金色のモザイクに覆われたビザンチン様式の聖堂。サン・マルコ広場にあります。', '位于圣马可广场、布满金色马赛克的拜占庭式大教堂。') },
      { k: 'doges-palace', q: "Doge's Palace Venice", n: L8('Doge’s Palace', 'Palacio Ducal', 'Palais des Doges', 'Palazzo Ducale', 'Dogenpalast', 'Palácio Ducal', 'ドゥカーレ宮殿', '总督宫'),
        d: L8('Seat of the Venetian Republic, connected to the prisons by the Bridge of Sighs.', 'Sede de la República de Venecia, unida a las prisiones por el Puente de los Suspiros.', 'Siège de la République de Venise, relié aux prisons par le pont des Soupirs.', 'Sede della Repubblica di Venezia, collegata alle prigioni dal Ponte dei Sospiri.', 'Sitz der Republik Venedig, über die Seufzerbrücke mit den Gefängnissen verbunden.', 'Sede da República de Veneza, ligada às prisões pela Ponte dos Suspiros.', 'ヴェネツィア共和国の政庁。「ため息の橋」で牢獄とつながっています。', '威尼斯共和国的政府所在地，经叹息桥与监狱相连。') },
      { k: 'gondola-ride', q: 'Gondola ride Venice', n: L8('Gondola ride', 'Paseo en góndola', 'Promenade en gondole', 'Giro in gondola', 'Gondelfahrt', 'Passeio de gôndola', 'ゴンドラ', '贡多拉'),
        d: L8('Traditional boat trip through the quieter side canals.', 'Paseo tradicional por los canales secundarios más tranquilos.', 'Balade traditionnelle sur les petits canaux plus calmes.', 'Giro tradizionale nei canali secondari più tranquilli.', 'Traditionelle Fahrt durch die ruhigeren Seitenkanäle.', 'Passeio tradicional pelos canais secundários mais tranquilos.', '静かな小運河をめぐる伝統の舟遊び。', '乘传统小船穿行于幽静的小运河。') },
      { k: 'murano-burano', q: 'Murano Burano tour', n: L8('Murano and Burano', 'Murano y Burano', 'Murano et Burano', 'Murano e Burano', 'Murano und Burano', 'Murano e Burano', 'ムラーノ島とブラーノ島', '穆拉诺岛和布拉诺岛'),
        d: L8('Islands of glassblowing and colourful fishermen’s houses, reached by vaporetto.', 'Islas del vidrio soplado y de las casas de colores de pescadores, a las que se llega en vaporetto.', 'Îles du verre soufflé et des maisons colorées de pêcheurs, accessibles en vaporetto.', 'Isole del vetro soffiato e delle case colorate dei pescatori, raggiungibili in vaporetto.', 'Inseln der Glasbläser und bunten Fischerhäuser, mit dem Vaporetto erreichbar.', 'Ilhas do vidro soprado e das casas coloridas de pescadores, acessíveis de vaporetto.', 'ガラス工芸の島と、カラフルな漁師の家の島。ヴァポレットで行けます。', '以吹制玻璃和彩色渔民房屋闻名的小岛，可乘水上巴士前往。') },
      { k: 'rialto-bridge', q: 'Rialto Bridge Venice', n: L8('Rialto Bridge', 'Puente de Rialto', 'Pont du Rialto', 'Ponte di Rialto', 'Rialtobrücke', 'Ponte de Rialto', 'リアルト橋', '里亚托桥'),
        d: L8('The oldest bridge across the Grand Canal, next to the Rialto market.', 'El puente más antiguo sobre el Gran Canal, junto al mercado de Rialto.', 'Le plus ancien pont sur le Grand Canal, à côté du marché du Rialto.', 'Il ponte più antico sul Canal Grande, accanto al mercato di Rialto.', 'Die älteste Brücke über den Canal Grande, neben dem Rialto-Markt.', 'A ponte mais antiga sobre o Grande Canal, ao lado do mercado de Rialto.', '大運河にかかる最古の橋。リアルト市場の隣にあります。', '横跨大运河最古老的桥，紧邻里亚托市场。') },
      { k: 'grand-canal', q: 'Grand Canal Venice boat tour', n: L8('Grand Canal by boat', 'Gran Canal en barco', 'Grand Canal en bateau', 'Canal Grande in barca', 'Canal Grande mit dem Boot', 'Grande Canal de barco', '大運河クルーズ', '大运河游船'),
        d: L8('The main waterway, lined with palaces; vaporetto line 1 runs its whole length.', 'La vía de agua principal, bordeada de palacios; la línea 1 del vaporetto la recorre entera.', 'La voie d’eau principale, bordée de palais ; la ligne 1 du vaporetto la parcourt en entier.', 'La via d’acqua principale, fiancheggiata da palazzi; la linea 1 del vaporetto la percorre tutta.', 'Die Hauptwasserstraße mit ihren Palästen; die Vaporetto-Linie 1 fährt sie ganz ab.', 'A principal via aquática, ladeada de palácios; a linha 1 do vaporetto a percorre inteira.', '宮殿が立ち並ぶメインの水路。ヴァポレット1番線で全体を眺められます。', '两岸宫殿林立的主水道，水上巴士 1 号线贯穿全程。') }
    ],
    day: [],
    facts: [
      ['florence-venice', L8('Florence', 'Florencia', 'Florence', 'Firenze', 'Florenz', 'Florença', 'フィレンツェ', '佛罗伦萨')],
      ['venice-milan', L8('Milan', 'Milán', 'Milan', 'Milano', 'Mailand', 'Milão', 'ミラノ', '米兰')],
      ['rome-venice', L8('Rome', 'Roma', 'Rome', 'Roma', 'Rom', 'Roma', 'ローマ', '罗马')],
      ['munich-venice', L8('Munich', 'Múnich', 'Munich', 'Monaco di Baviera', 'München', 'Munique', 'ミュンヘン', '慕尼黑')]
    ],
    faqExtra: L8(
      ['How do you get around Venice?', 'On foot and by vaporetto, the water bus; there are no cars in the historic centre.'],
      ['¿Cómo moverse por Venecia?', 'A pie y en vaporetto, el autobús acuático; en el centro histórico no hay autos.'],
      ['Comment se déplacer à Venise ?', 'À pied et en vaporetto, le bus sur l’eau ; il n’y a pas de voitures dans le centre historique.'],
      ['Come muoversi a Venezia?', 'A piedi e in vaporetto; nel centro storico non ci sono auto.'],
      ['Wie bewegt man sich in Venedig fort?', 'Zu Fuß und mit dem Vaporetto, dem Wasserbus; im historischen Zentrum gibt es keine Autos.'],
      ['Como se locomover em Veneza?', 'A pé e de vaporetto, o ônibus aquático; no centro histórico não há carros.'],
      ['ヴェネツィアでの移動手段は？', '徒歩と水上バスのヴァポレットです。旧市街には車がありません。'],
      ['在威尼斯怎么出行？', '步行和乘坐水上巴士；历史城区内没有汽车。'])
  },
  {
    slug: 'florence', kl: 115, gyg: 'Florence', itin: '3-days-in-florence', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Florence', 'Florencia', 'Florence', 'Firenze', 'Florenz', 'Florença', 'フィレンツェ', '佛罗伦萨'),
    photo: { url: px(20220040), page: 'https://www.pexels.com/photo/dome-of-florence-cathedral-behind-street-20220040/',
      alt: L8('The dome of Florence Cathedral behind a street', 'La cúpula de la catedral de Florencia tras una calle', 'La coupole de la cathédrale de Florence derrière une rue', 'La cupola del Duomo di Firenze dietro una strada', 'Die Domkuppel von Florenz hinter einer Straße', 'A cúpula da catedral de Florença atrás de uma rua', '通りの奥に見えるフィレンツェの大聖堂のドーム', '街道尽头的佛罗伦萨大教堂穹顶') },
    tldr: L8(
      'Florence is the cradle of the Renaissance: the Uffizi, Michelangelo’s David, the Duomo with Brunelleschi’s dome and the Ponte Vecchio. By train, Pisa is 46 minutes away and Rome 1 h 27 min.',
      'Florencia es la cuna del Renacimiento: los Uffizi, el David de Miguel Ángel, el Duomo con la cúpula de Brunelleschi y el Ponte Vecchio. En tren, Pisa queda a 46 minutos y Roma a 1 h 27 min.',
      'Florence est le berceau de la Renaissance : les Offices, le David de Michel-Ange, le Duomo et sa coupole de Brunelleschi, le Ponte Vecchio. En train, Pise est à 46 minutes et Rome à 1 h 27.',
      'Firenze è la culla del Rinascimento: gli Uffizi, il David di Michelangelo, il Duomo con la cupola del Brunelleschi e Ponte Vecchio. In treno, Pisa è a 46 minuti e Roma a 1 h 27.',
      'Florenz ist die Wiege der Renaissance: Uffizien, Michelangelos David, der Dom mit Brunelleschis Kuppel und der Ponte Vecchio. Mit dem Zug ist Pisa 46 Minuten entfernt, Rom 1 h 27.',
      'Florença é o berço do Renascimento: a Galeria Uffizi, o Davi de Michelangelo, o Duomo com a cúpula de Brunelleschi e a Ponte Vecchio. De trem, Pisa fica a 46 minutos e Roma a 1 h 27.',
      'フィレンツェはルネサンス発祥の地。ウフィツィ美術館、ミケランジェロのダビデ像、ブルネレスキのドームがある大聖堂、ヴェッキオ橋が見どころです。電車でピサまで46分、ローマまで1時間27分です。',
      '佛罗伦萨是文艺复兴的摇篮，有乌菲兹美术馆、米开朗基罗的大卫像、布鲁内莱斯基穹顶的大教堂和老桥。乘火车到比萨 46 分钟，到罗马 1 小时 27 分钟。'),
    must: [
      { k: 'uffizi-gallery', q: 'Uffizi Gallery', n: L8('Uffizi Gallery', 'Galería Uffizi', 'Galerie des Offices', 'Galleria degli Uffizi', 'Uffizien', 'Galeria Uffizi', 'ウフィツィ美術館', '乌菲兹美术馆'),
        d: L8('Renaissance masterpieces such as Botticelli’s Birth of Venus.', 'Obras maestras del Renacimiento como El nacimiento de Venus de Botticelli.', 'Chefs-d’œuvre de la Renaissance comme La Naissance de Vénus de Botticelli.', 'Capolavori del Rinascimento come la Nascita di Venere di Botticelli.', 'Meisterwerke der Renaissance wie Botticellis Geburt der Venus.', 'Obras-primas do Renascimento como O Nascimento de Vênus, de Botticelli.', 'ボッティチェリの「ヴィーナスの誕生」などルネサンスの名作が並びます。', '收藏波提切利《维纳斯的诞生》等文艺复兴杰作。') },
      { k: 'accademia-david', q: 'Accademia Gallery David', n: L8('Accademia Gallery (David)', 'Galería de la Academia (David)', 'Galerie de l’Académie (David)', 'Galleria dell’Accademia (David)', 'Galleria dell’Accademia (David)', 'Galeria da Academia (Davi)', 'アカデミア美術館（ダビデ像）', '学院美术馆（大卫像）'),
        d: L8('The museum that holds Michelangelo’s original David.', 'El museo que guarda el David original de Miguel Ángel.', 'Le musée qui abrite le David original de Michel-Ange.', 'Il museo che custodisce il David originale di Michelangelo.', 'Das Museum mit Michelangelos originalem David.', 'O museu que guarda o Davi original de Michelangelo.', 'ミケランジェロのダビデ像の本物がある美術館。', '珍藏米开朗基罗大卫像原作的美术馆。') },
      { k: 'florence-duomo', q: 'Florence Duomo dome climb', n: L8('Duomo and Brunelleschi’s dome', 'Duomo y cúpula de Brunelleschi', 'Duomo et coupole de Brunelleschi', 'Duomo e cupola del Brunelleschi', 'Dom und Brunelleschi-Kuppel', 'Duomo e cúpula de Brunelleschi', '大聖堂とブルネレスキのドーム', '大教堂和布鲁内莱斯基穹顶'),
        d: L8('The cathedral of Florence; you can climb the dome with a timed ticket.', 'La catedral de Florencia; se puede subir a la cúpula con entrada con horario.', 'La cathédrale de Florence ; on peut monter dans la coupole avec un billet horodaté.', 'La cattedrale di Firenze; si sale sulla cupola con biglietto a orario.', 'Die Kathedrale von Florenz; die Kuppel besteigt man mit Zeitfenster-Ticket.', 'A catedral de Florença; dá para subir à cúpula com ingresso de horário marcado.', 'フィレンツェの大聖堂。時間指定のチケットでドームに登れます。', '佛罗伦萨大教堂，凭限时门票可登上穹顶。') },
      { k: 'ponte-vecchio', q: 'Ponte Vecchio Florence', n: L8('Ponte Vecchio', 'Ponte Vecchio', 'Ponte Vecchio', 'Ponte Vecchio', 'Ponte Vecchio', 'Ponte Vecchio', 'ヴェッキオ橋', '老桥'),
        d: L8('Medieval bridge over the Arno lined with jewellers’ shops.', 'Puente medieval sobre el Arno lleno de joyerías.', 'Pont médiéval sur l’Arno bordé de bijouteries.', 'Ponte medievale sull’Arno pieno di gioiellerie.', 'Mittelalterliche Brücke über den Arno mit Juweliergeschäften.', 'Ponte medieval sobre o Arno repleta de joalherias.', 'アルノ川にかかる中世の橋。宝飾店が並んでいます。', '阿诺河上的中世纪桥梁，两侧满是珠宝店。') },
      { k: 'piazzale-michelangelo', q: 'Piazzale Michelangelo Florence', n: L8('Piazzale Michelangelo', 'Piazzale Michelangelo', 'Piazzale Michelangelo', 'Piazzale Michelangelo', 'Piazzale Michelangelo', 'Piazzale Michelangelo', 'ミケランジェロ広場', '米开朗基罗广场'),
        d: L8('Terrace with the classic view over Florence, best at sunset.', 'Mirador con la vista clásica de Florencia, ideal al atardecer.', 'Terrasse offrant la vue classique sur Florence, idéale au coucher du soleil.', 'Terrazza con la classica vista su Firenze, ideale al tramonto.', 'Terrasse mit dem klassischen Blick über Florenz, am schönsten bei Sonnenuntergang.', 'Mirante com a vista clássica de Florença, ideal ao pôr do sol.', 'フィレンツェを一望する定番の展望広場。夕暮れがおすすめです。', '俯瞰佛罗伦萨的经典观景台，日落时分最美。') },
      { k: 'pitti-boboli', q: 'Pitti Palace Boboli Gardens', n: L8('Pitti Palace and Boboli Gardens', 'Palacio Pitti y Jardines de Boboli', 'Palais Pitti et jardin de Boboli', 'Palazzo Pitti e Giardino di Boboli', 'Palazzo Pitti und Boboli-Garten', 'Palácio Pitti e Jardins de Boboli', 'ピッティ宮殿とボーボリ庭園', '皮蒂宫和波波里花园'),
        d: L8('Palace of the Medici with museums and a large Renaissance garden behind it.', 'Palacio de los Médici con museos y un gran jardín renacentista detrás.', 'Palais des Médicis avec des musées et un grand jardin Renaissance à l’arrière.', 'Palazzo dei Medici con musei e un grande giardino rinascimentale alle spalle.', 'Palast der Medici mit Museen und großem Renaissancegarten dahinter.', 'Palácio dos Médici com museus e um grande jardim renascentista atrás.', 'メディチ家の宮殿。美術館と広いルネサンス庭園があります。', '美第奇家族的宫殿，内有博物馆，后面是大型文艺复兴花园。') }
    ],
    day: [
      ['florence-pisa', L8('Pisa', 'Pisa', 'Pise', 'Pisa', 'Pisa', 'Pisa', 'ピサ', '比萨')],
      ['florence-siena', L8('Siena', 'Siena', 'Sienne', 'Siena', 'Siena', 'Siena', 'シエナ', '锡耶纳')],
      ['rome-florence', L8('Rome', 'Roma', 'Rome', 'Roma', 'Rom', 'Roma', 'ローマ', '罗马')],
      ['milan-florence', L8('Milan', 'Milán', 'Milan', 'Milano', 'Mailand', 'Milão', 'ミラノ', '米兰')]
    ],
    facts: [
      ['florence-pisa', L8('Pisa', 'Pisa', 'Pise', 'Pisa', 'Pisa', 'Pisa', 'ピサ', '比萨')],
      ['florence-siena', L8('Siena', 'Siena', 'Sienne', 'Siena', 'Siena', 'Siena', 'シエナ', '锡耶纳')],
      ['rome-florence', L8('Rome', 'Roma', 'Rome', 'Roma', 'Rom', 'Roma', 'ローマ', '罗马')],
      ['florence-venice', L8('Venice', 'Venecia', 'Venise', 'Venezia', 'Venedig', 'Veneza', 'ヴェネツィア', '威尼斯')]
    ],
    faqExtra: L8(
      ['Do you need to book the Duomo dome climb?', 'Yes, the climb uses timed tickets and the spaces are limited; GetYourGuide sells tickets and guided visits.'],
      ['¿Hay que reservar la subida a la cúpula del Duomo?', 'Sí, la subida es con horario y los cupos son limitados; GetYourGuide vende entradas y visitas guiadas.'],
      ['Faut-il réserver la montée dans la coupole du Duomo ?', 'Oui, la montée se fait sur créneau horaire et les places sont limitées ; GetYourGuide vend des billets et des visites guidées.'],
      ['Bisogna prenotare la salita alla cupola del Duomo?', 'Sì, la salita è a orario e i posti sono limitati; GetYourGuide vende biglietti e visite guidate.'],
      ['Muss man den Aufstieg auf die Domkuppel buchen?', 'Ja, der Aufstieg erfolgt mit Zeitfenster und die Plätze sind begrenzt; GetYourGuide verkauft Tickets und Führungen.'],
      ['É preciso reservar a subida à cúpula do Duomo?', 'Sim, a subida é com horário marcado e as vagas são limitadas; o GetYourGuide vende ingressos e visitas guiadas.'],
      ['大聖堂のドームに登るには予約が必要？', 'はい。時間指定制で人数も限られています。GetYourGuideでチケットやガイド付き見学を購入できます。'],
      ['登大教堂穹顶需要预约吗？', '需要，按时段入场且名额有限；GetYourGuide 出售门票和导览。'])
  },
  {
    slug: 'prague', kl: 333, gyg: 'Prague', itin: '3-days-in-prague', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Prague', 'Praga', 'Prague', 'Praga', 'Prag', 'Praga', 'プラハ', '布拉格'),
    photo: { url: px(17307596), page: 'https://www.pexels.com/photo/tower-on-town-square-17307596/',
      alt: L8('Tower on the Old Town Square, Prague', 'Torre en la Plaza de la Ciudad Vieja, Praga', 'Tour sur la place de la Vieille-Ville, Prague', 'Torre nella Piazza della Città Vecchia, Praga', 'Turm am Altstädter Ring, Prag', 'Torre na Praça da Cidade Velha, Praga', '旧市街広場の塔（プラハ）', '布拉格老城广场的塔楼') },
    tldr: L8(
      'Prague is the city of the castle, the Charles Bridge and the Old Town Square with its astronomical clock. By train, Brno is 2 h 36 min away, Berlin 3 h 47 min and Vienna about 4 h 12 min.',
      'Praga es la ciudad del castillo, el Puente de Carlos y la Plaza de la Ciudad Vieja con su reloj astronómico. En tren, Brno queda a 2 h 36 min, Berlín a 3 h 47 min y Viena a unas 4 h 12 min.',
      'Prague est la ville du château, du pont Charles et de la place de la Vieille-Ville avec son horloge astronomique. En train, Brno est à 2 h 36, Berlin à 3 h 47 et Vienne à environ 4 h 12.',
      'Praga è la città del castello, del Ponte Carlo e della Piazza della Città Vecchia con il suo orologio astronomico. In treno, Brno è a 2 h 36, Berlino a 3 h 47 e Vienna a circa 4 h 12.',
      'Prag ist die Stadt der Burg, der Karlsbrücke und des Altstädter Rings mit der astronomischen Uhr. Mit dem Zug ist Brünn 2 h 36 entfernt, Berlin 3 h 47 und Wien etwa 4 h 12.',
      'Praga é a cidade do castelo, da Ponte Carlos e da Praça da Cidade Velha com seu relógio astronômico. De trem, Brno fica a 2 h 36, Berlim a 3 h 47 e Viena a cerca de 4 h 12.',
      'プラハはプラハ城、カレル橋、天文時計のある旧市街広場の街。電車でブルノまで2時間36分、ベルリンまで3時間47分、ウィーンまで約4時間12分です。',
      '布拉格有布拉格城堡、查理大桥和带天文钟的老城广场。乘火车到布尔诺 2 小时 36 分钟，到柏林 3 小时 47 分钟，到维也纳约 4 小时 12 分钟。'),
    must: [
      { k: 'prague-castle', q: 'Prague Castle', n: L8('Prague Castle', 'Castillo de Praga', 'Château de Prague', 'Castello di Praga', 'Prager Burg', 'Castelo de Praga', 'プラハ城', '布拉格城堡'),
        d: L8('Huge castle complex with St Vitus Cathedral and Golden Lane.', 'Enorme conjunto con la catedral de San Vito y el Callejón del Oro.', 'Immense ensemble avec la cathédrale Saint-Guy et la ruelle d’Or.', 'Enorme complesso con la cattedrale di San Vito e il Vicolo d’Oro.', 'Riesiger Burgkomplex mit Veitsdom und Goldenem Gässchen.', 'Enorme complexo com a Catedral de São Vito e a Viela Dourada.', '聖ヴィート大聖堂や黄金小路がある広大な城。', '规模宏大的城堡建筑群，有圣维特大教堂和黄金巷。') },
      { k: 'charles-bridge', q: 'Charles Bridge Prague', n: L8('Charles Bridge', 'Puente de Carlos', 'Pont Charles', 'Ponte Carlo', 'Karlsbrücke', 'Ponte Carlos', 'カレル橋', '查理大桥'),
        d: L8('Gothic stone bridge over the Vltava lined with baroque statues.', 'Puente gótico de piedra sobre el Moldava, flanqueado por estatuas barrocas.', 'Pont gothique en pierre sur la Vltava, bordé de statues baroques.', 'Ponte gotico in pietra sulla Moldava, fiancheggiato da statue barocche.', 'Gotische Steinbrücke über die Moldau mit barocken Statuen.', 'Ponte gótica de pedra sobre o Vltava, ladeada por estátuas barrocas.', 'ヴルタヴァ川にかかるゴシック様式の石橋。バロック彫像が並びます。', '横跨伏尔塔瓦河的哥特式石桥，两侧立有巴洛克雕像。') },
      { k: 'old-town-square-prague', q: 'Prague Old Town astronomical clock', n: L8('Old Town Square and Astronomical Clock', 'Plaza de la Ciudad Vieja y reloj astronómico', 'Place de la Vieille-Ville et horloge astronomique', 'Piazza della Città Vecchia e orologio astronomico', 'Altstädter Ring und astronomische Uhr', 'Praça da Cidade Velha e relógio astronômico', '旧市街広場と天文時計', '老城广场和天文钟'),
        d: L8('Square with the medieval astronomical clock, whose apostles appear on the hour.', 'Plaza con el reloj astronómico medieval, cuyos apóstoles aparecen a cada hora en punto.', 'Place de l’horloge astronomique médiévale, dont les apôtres apparaissent à chaque heure.', 'Piazza con l’orologio astronomico medievale, i cui apostoli compaiono allo scoccare dell’ora.', 'Platz mit der mittelalterlichen astronomischen Uhr, deren Apostel zur vollen Stunde erscheinen.', 'Praça com o relógio astronômico medieval, cujos apóstolos aparecem a cada hora cheia.', '中世の天文時計がある広場。毎正時に使徒の人形が現れます。', '广场上的中世纪天文钟，整点时会有使徒人偶出现。') },
      { k: 'jewish-quarter-prague', q: 'Prague Jewish Quarter', n: L8('Jewish Quarter (Josefov)', 'Barrio Judío (Josefov)', 'Quartier juif (Josefov)', 'Quartiere ebraico (Josefov)', 'Jüdisches Viertel (Josefov)', 'Bairro Judeu (Josefov)', 'ユダヤ人地区（ヨゼフォフ）', '犹太区（约瑟夫城）'),
        d: L8('Historic synagogues and the Old Jewish Cemetery.', 'Sinagogas históricas y el antiguo cementerio judío.', 'Synagogues historiques et vieux cimetière juif.', 'Sinagoghe storiche e il vecchio cimitero ebraico.', 'Historische Synagogen und der Alte Jüdische Friedhof.', 'Sinagogas históricas e o antigo cemitério judeu.', '歴史あるシナゴーグと旧ユダヤ人墓地があります。', '有历史悠久的犹太会堂和旧犹太公墓。') },
      { k: 'vltava-cruise', q: 'Vltava river cruise Prague', n: L8('Vltava river cruise', 'Crucero por el Moldava', 'Croisière sur la Vltava', 'Crociera sulla Moldava', 'Moldau-Bootsfahrt', 'Cruzeiro pelo Vltava', 'ヴルタヴァ川クルーズ', '伏尔塔瓦河游船'),
        d: L8('Boat trip with views of the castle and the Charles Bridge, also with dinner.', 'Paseo en barco con vista al castillo y al Puente de Carlos, también con cena.', 'Balade en bateau avec vue sur le château et le pont Charles, aussi avec dîner.', 'Giro in battello con vista sul castello e sul Ponte Carlo, anche con cena.', 'Bootsfahrt mit Blick auf Burg und Karlsbrücke, auch mit Abendessen.', 'Passeio de barco com vista para o castelo e a Ponte Carlos, também com jantar.', 'プラハ城とカレル橋を眺める船旅。ディナー付きもあります。', '欣赏城堡和查理大桥的游船，也有晚餐游船。') },
      { k: 'petrin-hill', q: 'Petrin Hill Prague', n: L8('Petřín Hill', 'Colina de Petřín', 'Colline de Petřín', 'Collina di Petřín', 'Laurenziberg (Petřín)', 'Colina de Petřín', 'ペトシーンの丘', '佩特任山'),
        d: L8('Green hill with a lookout tower and gardens above Malá Strana.', 'Colina verde con una torre mirador y jardines sobre Malá Strana.', 'Colline verte avec une tour d’observation et des jardins au-dessus de Malá Strana.', 'Collina verde con una torre panoramica e giardini sopra Malá Strana.', 'Grüner Hügel mit Aussichtsturm und Gärten über der Kleinseite.', 'Colina verde com torre mirante e jardins acima de Malá Strana.', 'マラー・ストラナの上にある緑の丘。展望塔と庭園があります。', '小城区上方的绿色山丘，有瞭望塔和花园。') }
    ],
    day: [],
    facts: [
      ['prague-brno', L8('Brno', 'Brno', 'Brno', 'Brno', 'Brünn', 'Brno', 'ブルノ', '布尔诺')],
      ['berlin-prague', L8('Berlin', 'Berlín', 'Berlin', 'Berlino', 'Berlin', 'Berlim', 'ベルリン', '柏林')],
      ['prague-vienna', L8('Vienna', 'Viena', 'Vienne', 'Vienna', 'Wien', 'Viena', 'ウィーン', '维也纳')],
      ['munich-prague', L8('Munich', 'Múnich', 'Munich', 'Monaco di Baviera', 'München', 'Munique', 'ミュンヘン', '慕尼黑')]
    ],
    faqExtra: L8(
      ['When can you see the Astronomical Clock move?', 'Every hour on the hour during the day, when the twelve apostles appear in the windows above the dial.'],
      ['¿Cuándo se mueve el reloj astronómico?', 'A cada hora en punto durante el día, cuando los doce apóstoles aparecen en las ventanas sobre la esfera.'],
      ['Quand voit-on bouger l’horloge astronomique ?', 'À chaque heure pile dans la journée, quand les douze apôtres apparaissent aux fenêtres au-dessus du cadran.'],
      ['Quando si muove l’orologio astronomico?', 'A ogni ora esatta durante il giorno, quando i dodici apostoli compaiono nelle finestrelle sopra il quadrante.'],
      ['Wann bewegt sich die astronomische Uhr?', 'Tagsüber zu jeder vollen Stunde, wenn die zwölf Apostel in den Fenstern über dem Zifferblatt erscheinen.'],
      ['Quando o relógio astronômico se movimenta?', 'A cada hora cheia durante o dia, quando os doze apóstolos aparecem nas janelas acima do mostrador.'],
      ['天文時計の仕掛けはいつ見られる？', '日中の毎正時に、文字盤の上の窓に十二使徒が現れます。'],
      ['天文钟什么时候会动？', '白天每逢整点，十二使徒会在钟面上方的窗口出现。'])
  }
];
