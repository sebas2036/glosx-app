// /que-hacer/ (12-dic-2026): Londres, Ámsterdam y Madrid. GetYourGuide principal; Klook en franja (KLOOK_CITY: Londres 106, Ámsterdam 90, Madrid 109).
// Preguntas de tren automáticas (facts) + una propia (faqExtra). Tiempos: route-data.json.
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;

module.exports = () => [
  {
    slug: 'london', kl: 106, gyg: 'London', itin: '3-days-in-london', hash: '', primary: 'gyg', cur: 'EUR', excludeRe: 'new-london',
    name: L8('London', 'Londres', 'Londres', 'Londra', 'London', 'Londres', 'ロンドン', '伦敦'),
    photo: { url: px(28701333), page: 'https://www.pexels.com/photo/busy-london-street-near-westminster-abbey-28701333/',
      alt: L8('Busy street near Westminster Abbey, London', 'Calle concurrida junto a la abadía de Westminster, Londres', 'Rue animée près de l’abbaye de Westminster, Londres', 'Strada affollata vicino all’abbazia di Westminster, Londra', 'Belebte Straße an der Westminster Abbey, London', 'Rua movimentada perto da Abadia de Westminster, Londres', 'ウェストミンスター寺院近くの通り（ロンドン）', '伦敦威斯敏斯特教堂附近的街道') },
    tldr: L8(
      'London combines royal landmarks such as the Tower of London and Westminster Abbey with free museums like the British Museum and the Warner Bros. Studio Tour. By train, Oxford and Cambridge are 45 minutes away and Paris 2 h 22 min by Eurostar.',
      'Londres combina monumentos reales como la Torre de Londres y la abadía de Westminster con museos gratuitos como el British Museum y el Warner Bros. Studio Tour. En tren, Oxford y Cambridge quedan a 45 minutos y París a 2 h 22 min en Eurostar.',
      'Londres réunit des monuments royaux comme la tour de Londres et l’abbaye de Westminster, des musées gratuits comme le British Museum et le Warner Bros. Studio Tour. En train, Oxford et Cambridge sont à 45 minutes et Paris à 2 h 22 en Eurostar.',
      'Londra unisce monumenti reali come la Torre di Londra e l’abbazia di Westminster a musei gratuiti come il British Museum e al Warner Bros. Studio Tour. In treno, Oxford e Cambridge sono a 45 minuti e Parigi a 2 h 22 con l’Eurostar.',
      'London verbindet königliche Wahrzeichen wie den Tower of London und die Westminster Abbey mit kostenlosen Museen wie dem British Museum und der Warner Bros. Studio Tour. Mit dem Zug sind Oxford und Cambridge 45 Minuten entfernt, Paris mit dem Eurostar 2 h 22.',
      'Londres combina monumentos reais como a Torre de Londres e a Abadia de Westminster com museus gratuitos como o British Museum e o Warner Bros. Studio Tour. De trem, Oxford e Cambridge ficam a 45 minutos e Paris a 2 h 22 de Eurostar.',
      'ロンドンはロンドン塔やウェストミンスター寺院などの王室ゆかりの名所と、大英博物館のような無料の博物館、ワーナー・ブラザース・スタジオツアーの街。電車でオックスフォードとケンブリッジまで45分、ユーロスターでパリまで2時間22分です。',
      '伦敦有伦敦塔、威斯敏斯特教堂等王室名胜，也有大英博物馆这样的免费博物馆和华纳兄弟片场之旅。乘火车到牛津和剑桥 45 分钟，乘欧洲之星到巴黎 2 小时 22 分钟。'),
    must: [
      { k: 'tower-of-london', q: 'Tower of London', n: L8('Tower of London', 'Torre de Londres', 'Tour de Londres', 'Torre di Londra', 'Tower of London', 'Torre de Londres', 'ロンドン塔', '伦敦塔'),
        d: L8('Medieval fortress on the Thames that keeps the Crown Jewels.', 'Fortaleza medieval junto al Támesis que guarda las Joyas de la Corona.', 'Forteresse médiévale sur la Tamise qui abrite les joyaux de la Couronne.', 'Fortezza medievale sul Tamigi che custodisce i gioielli della Corona.', 'Mittelalterliche Festung an der Themse mit den Kronjuwelen.', 'Fortaleza medieval às margens do Tâmisa que guarda as Joias da Coroa.', 'テムズ河畔の中世の要塞。王冠の宝石が展示されています。', '泰晤士河畔的中世纪要塞，珍藏王冠珠宝。') },
      { k: 'british-museum', q: 'British Museum', n: L8('British Museum', 'British Museum', 'British Museum', 'British Museum', 'British Museum', 'British Museum', '大英博物館', '大英博物馆'),
        d: L8('Free museum with the Rosetta Stone and the Parthenon sculptures; guided tours available.', 'Museo gratuito con la piedra de Rosetta y las esculturas del Partenón; hay visitas guiadas.', 'Musée gratuit avec la pierre de Rosette et les sculptures du Parthénon ; visites guidées possibles.', 'Museo gratuito con la Stele di Rosetta e le sculture del Partenone; visite guidate disponibili.', 'Kostenloses Museum mit dem Stein von Rosette und den Parthenon-Skulpturen; Führungen möglich.', 'Museu gratuito com a Pedra de Roseta e as esculturas do Partenon; há visitas guiadas.', 'ロゼッタ・ストーンやパルテノン神殿の彫刻がある無料の博物館。ガイドツアーもあります。', '免费参观的博物馆，藏有罗塞塔石碑和帕特农神庙雕塑，可参加导览。') },
      { k: 'london-eye', q: 'London Eye', n: L8('London Eye', 'London Eye', 'London Eye', 'London Eye', 'London Eye', 'London Eye', 'ロンドン・アイ', '伦敦眼'),
        d: L8('Giant observation wheel on the South Bank with views over Westminster.', 'Gran noria en la orilla sur del Támesis con vista a Westminster.', 'Grande roue sur la rive sud de la Tamise, avec vue sur Westminster.', 'Grande ruota panoramica sulla riva sud del Tamigi, con vista su Westminster.', 'Riesenrad am Südufer der Themse mit Blick auf Westminster.', 'Roda-gigante na margem sul do Tâmisa, com vista para Westminster.', 'テムズ川南岸の大観覧車。ウェストミンスターを一望できます。', '泰晤士河南岸的巨型摩天轮，可眺望威斯敏斯特。') },
      { k: 'westminster-abbey', q: 'Westminster Abbey', n: L8('Westminster Abbey', 'Abadía de Westminster', 'Abbaye de Westminster', 'Abbazia di Westminster', 'Westminster Abbey', 'Abadia de Westminster', 'ウェストミンスター寺院', '威斯敏斯特教堂'),
        d: L8('Gothic church of royal coronations, next to the Houses of Parliament and Big Ben.', 'Iglesia gótica de las coronaciones reales, junto al Parlamento y el Big Ben.', 'Église gothique des couronnements royaux, à côté du Parlement et de Big Ben.', 'Chiesa gotica delle incoronazioni reali, accanto al Parlamento e al Big Ben.', 'Gotische Krönungskirche neben dem Parlament und Big Ben.', 'Igreja gótica das coroações reais, ao lado do Parlamento e do Big Ben.', '国会議事堂とビッグ・ベンの隣にある、戴冠式が行われるゴシック様式の教会。', '紧邻议会大厦和大本钟的哥特式教堂，历代君主在此加冕。') },
      { k: 'warner-bros-studio-tour', q: 'Warner Bros Studio Tour London Harry Potter', n: L8('Warner Bros. Studio Tour', 'Warner Bros. Studio Tour', 'Warner Bros. Studio Tour', 'Warner Bros. Studio Tour', 'Warner Bros. Studio Tour', 'Warner Bros. Studio Tour', 'ワーナー・ブラザース・スタジオツアー', '华纳兄弟片场之旅'),
        d: L8('The Making of Harry Potter, with original sets and props, at Leavesden outside London.', 'El rodaje de Harry Potter, con decorados y objetos originales, en Leavesden, a las afueras de Londres.', 'Les coulisses de Harry Potter, avec décors et accessoires originaux, à Leavesden près de Londres.', 'Il dietro le quinte di Harry Potter, con set e oggetti originali, a Leavesden fuori Londra.', 'Hinter den Kulissen von Harry Potter mit Originalkulissen und Requisiten in Leavesden bei London.', 'Os bastidores de Harry Potter, com cenários e objetos originais, em Leavesden, nos arredores de Londres.', 'ロンドン郊外リーブスデンで、ハリー・ポッターのセットや小道具の実物が見られます。', '位于伦敦郊外利维斯登，可参观《哈利·波特》原版布景和道具。') },
      { k: 'thames-cruise', q: 'Thames river cruise London', n: L8('Thames cruise and Tower Bridge', 'Crucero por el Támesis y Tower Bridge', 'Croisière sur la Tamise et Tower Bridge', 'Crociera sul Tamigi e Tower Bridge', 'Themse-Bootsfahrt und Tower Bridge', 'Cruzeiro pelo Tâmisa e Tower Bridge', 'テムズ川クルーズとタワー・ブリッジ', '泰晤士河游船和塔桥'),
        d: L8('Boat trip between Westminster and Greenwich, passing under Tower Bridge.', 'Paseo en barco entre Westminster y Greenwich, pasando bajo el Tower Bridge.', 'Balade en bateau entre Westminster et Greenwich, sous le Tower Bridge.', 'Giro in battello tra Westminster e Greenwich, passando sotto il Tower Bridge.', 'Bootsfahrt zwischen Westminster und Greenwich unter der Tower Bridge hindurch.', 'Passeio de barco entre Westminster e Greenwich, passando sob a Tower Bridge.', 'ウェストミンスターとグリニッジの間を、タワー・ブリッジの下をくぐって進む船旅。', '往返威斯敏斯特和格林尼治的游船，从塔桥下穿过。') }
    ],
    day: [
      ['london-oxford', L8('Oxford', 'Oxford', 'Oxford', 'Oxford', 'Oxford', 'Oxford', 'オックスフォード', '牛津')],
      ['london-cambridge', L8('Cambridge', 'Cambridge', 'Cambridge', 'Cambridge', 'Cambridge', 'Cambridge', 'ケンブリッジ', '剑桥')],
      ['london-york', L8('York', 'York', 'York', 'York', 'York', 'York', 'ヨーク', '约克')],
      ['london-brussels', L8('Brussels', 'Bruselas', 'Bruxelles', 'Bruxelles', 'Brüssel', 'Bruxelas', 'ブリュッセル', '布鲁塞尔')]
    ],
    facts: [
      ['london-oxford', L8('Oxford', 'Oxford', 'Oxford', 'Oxford', 'Oxford', 'Oxford', 'オックスフォード', '牛津')],
      ['london-york', L8('York', 'York', 'York', 'York', 'York', 'York', 'ヨーク', '约克')],
      ['paris-london', L8('Paris', 'París', 'Paris', 'Parigi', 'Paris', 'Paris', 'パリ', '巴黎')],
      ['london-cambridge', L8('Cambridge', 'Cambridge', 'Cambridge', 'Cambridge', 'Cambridge', 'Cambridge', 'ケンブリッジ', '剑桥')]
    ],
    faqExtra: L8(
      ['Is the British Museum free?', 'Yes, general admission is free; some temporary exhibitions and guided tours are paid.'],
      ['¿El British Museum es gratis?', 'Sí, la entrada general es gratuita; algunas exposiciones temporales y las visitas guiadas se pagan.'],
      ['Le British Museum est-il gratuit ?', 'Oui, l’entrée générale est gratuite ; certaines expositions temporaires et visites guidées sont payantes.'],
      ['Il British Museum è gratuito?', 'Sì, l’ingresso generale è gratuito; alcune mostre temporanee e le visite guidate sono a pagamento.'],
      ['Ist das British Museum kostenlos?', 'Ja, der allgemeine Eintritt ist frei; manche Sonderausstellungen und Führungen kosten extra.'],
      ['O British Museum é gratuito?', 'Sim, a entrada geral é gratuita; algumas exposições temporárias e as visitas guiadas são pagas.'],
      ['大英博物館は無料？', 'はい。常設展は無料で、一部の特別展とガイドツアーは有料です。'],
      ['大英博物馆免费吗？', '是的，常设展览免费，部分特展和导览需付费。'])
  },
  {
    slug: 'amsterdam', kl: 90, gyg: 'Amsterdam', itin: '3-days-in-amsterdam', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Amsterdam', 'Ámsterdam', 'Amsterdam', 'Amsterdam', 'Amsterdam', 'Amsterdã', 'アムステルダム', '阿姆斯特丹'),
    photo: { url: px(36266235), page: 'https://www.pexels.com/photo/historic-dam-square-in-amsterdam-at-dusk-36266235/',
      alt: L8('Dam Square in Amsterdam at dusk', 'La plaza Dam de Ámsterdam al atardecer', 'La place du Dam à Amsterdam au crépuscule', 'Piazza Dam ad Amsterdam al tramonto', 'Der Dam-Platz in Amsterdam in der Dämmerung', 'A Praça Dam em Amsterdã ao entardecer', '夕暮れのダム広場（アムステルダム）', '黄昏时分的阿姆斯特丹水坝广场') },
    tldr: L8(
      'Amsterdam is the city of canals, the Rijksmuseum, the Van Gogh Museum and the Anne Frank House, with windmills a short trip away. By train, Brussels is 1 h 52 min away and Paris 3 h 13 min.',
      'Ámsterdam es la ciudad de los canales, el Rijksmuseum, el Museo Van Gogh y la Casa de Ana Frank, con molinos de viento a poca distancia. En tren, Bruselas queda a 1 h 52 min y París a 3 h 13 min.',
      'Amsterdam est la ville des canaux, du Rijksmuseum, du musée Van Gogh et de la maison d’Anne Frank, avec des moulins à vent tout près. En train, Bruxelles est à 1 h 52 et Paris à 3 h 13.',
      'Amsterdam è la città dei canali, del Rijksmuseum, del Museo Van Gogh e della Casa di Anna Frank, con i mulini a vento a poca distanza. In treno, Bruxelles è a 1 h 52 e Parigi a 3 h 13.',
      'Amsterdam ist die Stadt der Grachten, des Rijksmuseums, des Van Gogh Museums und des Anne Frank Hauses, mit Windmühlen ganz in der Nähe. Mit dem Zug ist Brüssel 1 h 52 entfernt, Paris 3 h 13.',
      'Amsterdã é a cidade dos canais, do Rijksmuseum, do Museu Van Gogh e da Casa de Anne Frank, com moinhos de vento bem perto. De trem, Bruxelas fica a 1 h 52 e Paris a 3 h 13.',
      'アムステルダムは運河、国立美術館、ゴッホ美術館、アンネ・フランクの家の街。風車の村もすぐ近くです。電車でブリュッセルまで1時間52分、パリまで3時間13分です。',
      '阿姆斯特丹是运河之城，有国家博物馆、梵高博物馆和安妮之家，风车村也近在咫尺。乘火车到布鲁塞尔 1 小时 52 分钟，到巴黎 3 小时 13 分钟。'),
    must: [
      { k: 'rijksmuseum', q: 'Rijksmuseum', n: L8('Rijksmuseum', 'Rijksmuseum', 'Rijksmuseum', 'Rijksmuseum', 'Rijksmuseum', 'Rijksmuseum', 'アムステルダム国立美術館', '荷兰国家博物馆'),
        d: L8('The Dutch national museum, home of Rembrandt’s Night Watch and works by Vermeer.', 'El museo nacional neerlandés, con La ronda de noche de Rembrandt y obras de Vermeer.', 'Le musée national néerlandais, avec La Ronde de nuit de Rembrandt et des œuvres de Vermeer.', 'Il museo nazionale olandese, con la Ronda di notte di Rembrandt e opere di Vermeer.', 'Das niederländische Nationalmuseum mit Rembrandts Nachtwache und Werken von Vermeer.', 'O museu nacional holandês, com A Ronda Noturna de Rembrandt e obras de Vermeer.', 'レンブラントの「夜警」やフェルメールの作品があるオランダ国立美術館。', '荷兰国家博物馆，藏有伦勃朗的《夜巡》和维米尔的作品。') },
      { k: 'van-gogh-museum', q: 'Van Gogh Museum', n: L8('Van Gogh Museum', 'Museo Van Gogh', 'Musée Van Gogh', 'Museo Van Gogh', 'Van Gogh Museum', 'Museu Van Gogh', 'ゴッホ美術館', '梵高博物馆'),
        d: L8('The world’s largest Van Gogh collection; entry is by timed ticket.', 'La mayor colección de Van Gogh del mundo; la entrada es con horario.', 'La plus grande collection Van Gogh au monde ; entrée avec horaire.', 'La più grande collezione di Van Gogh al mondo; ingresso a orario.', 'Die weltgrößte Van-Gogh-Sammlung; Eintritt mit Zeitfenster.', 'A maior coleção de Van Gogh do mundo; a entrada é com horário.', '世界最大のゴッホ・コレクション。入場は時間指定制です。', '全球最大的梵高作品收藏，须按时段入场。') },
      { k: 'anne-frank-house', q: 'Anne Frank House', n: L8('Anne Frank House', 'Casa de Ana Frank', 'Maison d’Anne Frank', 'Casa di Anna Frank', 'Anne Frank Haus', 'Casa de Anne Frank', 'アンネ・フランクの家', '安妮之家'),
        d: L8('The house where Anne Frank hid and wrote her diary; tickets are sold online only.', 'La casa donde Ana Frank se escondió y escribió su diario; las entradas se venden solo por internet.', 'La maison où Anne Frank s’est cachée et a écrit son journal ; billets vendus uniquement en ligne.', 'La casa dove Anna Frank si nascose e scrisse il diario; i biglietti si vendono solo online.', 'Das Haus, in dem Anne Frank sich versteckte und ihr Tagebuch schrieb; Tickets nur online.', 'A casa onde Anne Frank se escondeu e escreveu seu diário; ingressos vendidos só pela internet.', 'アンネ・フランクが隠れ家で日記を書いた家。チケットはオンライン販売のみです。', '安妮·弗兰克藏身并写下日记的房子，门票仅在网上出售。') },
      { k: 'canal-cruise', q: 'Amsterdam canal cruise', n: L8('Canal cruise', 'Paseo en barco por los canales', 'Croisière sur les canaux', 'Crociera sui canali', 'Grachtenfahrt', 'Passeio de barco pelos canais', '運河クルーズ', '运河游船'),
        d: L8('Boat trip through the UNESCO-listed ring of 17th-century canals.', 'Paseo en barco por el anillo de canales del siglo XVII, Patrimonio de la Humanidad.', 'Balade en bateau sur la ceinture de canaux du XVIIe siècle, inscrite à l’UNESCO.', 'Giro in barca nella cintura di canali del Seicento, patrimonio UNESCO.', 'Bootsfahrt durch den Grachtengürtel aus dem 17. Jahrhundert (UNESCO-Welterbe).', 'Passeio de barco pelo anel de canais do século XVII, Patrimônio Mundial.', '世界遺産に登録された17世紀の環状運河をめぐる船旅。', '游览列入世界遗产的 17 世纪环形运河。') },
      { k: 'zaanse-schans', q: 'Zaanse Schans windmills', n: L8('Zaanse Schans', 'Zaanse Schans', 'Zaanse Schans', 'Zaanse Schans', 'Zaanse Schans', 'Zaanse Schans', 'ザーンセ・スカンス', '桑斯安斯风车村'),
        d: L8('Village of historic windmills and wooden houses, a classic half-day trip from Amsterdam.', 'Pueblo de molinos históricos y casas de madera, una excursión clásica de medio día desde Ámsterdam.', 'Village de moulins historiques et de maisons en bois, excursion classique d’une demi-journée.', 'Villaggio di mulini storici e case di legno, classica gita di mezza giornata da Amsterdam.', 'Dorf mit historischen Windmühlen und Holzhäusern, ein klassischer Halbtagesausflug.', 'Vila de moinhos históricos e casas de madeira, um passeio clássico de meio dia saindo de Amsterdã.', '歴史ある風車と木造の家が並ぶ村。アムステルダムからの半日観光の定番です。', '保留历史风车和木屋的村庄，是阿姆斯特丹经典的半日游。') },
      { k: 'heineken-experience', q: 'Heineken Experience', n: L8('Heineken Experience', 'Heineken Experience', 'Heineken Experience', 'Heineken Experience', 'Heineken Experience', 'Heineken Experience', 'ハイネケン・エクスペリエンス', '喜力体验馆'),
        d: L8('Interactive tour of the former Heineken brewery, with a tasting at the end.', 'Recorrido interactivo por la antigua fábrica de Heineken, con degustación al final.', 'Visite interactive de l’ancienne brasserie Heineken, avec dégustation à la fin.', 'Visita interattiva dell’ex birrificio Heineken, con degustazione finale.', 'Interaktive Tour durch die ehemalige Heineken-Brauerei mit Verkostung am Ende.', 'Passeio interativo pela antiga cervejaria Heineken, com degustação no final.', '旧ハイネケン醸造所を体験型で見学。最後に試飲があります。', '参观前喜力啤酒厂的互动展览，结尾可品尝啤酒。') }
    ],
    day: [['amsterdam-brussels', L8('Brussels', 'Bruselas', 'Bruxelles', 'Bruxelles', 'Brüssel', 'Bruxelas', 'ブリュッセル', '布鲁塞尔')]],
    facts: [
      ['amsterdam-brussels', L8('Brussels', 'Bruselas', 'Bruxelles', 'Bruxelles', 'Brüssel', 'Bruxelas', 'ブリュッセル', '布鲁塞尔')],
      ['amsterdam-cologne', L8('Cologne', 'Colonia', 'Cologne', 'Colonia', 'Köln', 'Colônia', 'ケルン', '科隆')],
      ['paris-amsterdam', L8('Paris', 'París', 'Paris', 'Parigi', 'Paris', 'Paris', 'パリ', '巴黎')],
      ['london-amsterdam', L8('London', 'Londres', 'Londres', 'Londra', 'London', 'Londres', 'ロンドン', '伦敦')]
    ],
    faqExtra: L8(
      ['Can you buy Anne Frank House tickets at the door?', 'No. Tickets are sold online only, for a set time slot, and often sell out weeks ahead.'],
      ['¿Se pueden comprar entradas para la Casa de Ana Frank en la puerta?', 'No. Las entradas se venden solo por internet, con horario fijo, y suelen agotarse con semanas de anticipación.'],
      ['Peut-on acheter les billets de la maison d’Anne Frank sur place ?', 'Non. Les billets se vendent uniquement en ligne, pour un créneau précis, et partent souvent des semaines à l’avance.'],
      ['Si possono comprare i biglietti della Casa di Anna Frank all’ingresso?', 'No. I biglietti si vendono solo online, per una fascia oraria precisa, e spesso si esauriscono settimane prima.'],
      ['Kann man Tickets für das Anne Frank Haus vor Ort kaufen?', 'Nein. Tickets gibt es nur online für ein festes Zeitfenster, und sie sind oft Wochen im Voraus ausverkauft.'],
      ['Dá para comprar ingressos para a Casa de Anne Frank na porta?', 'Não. Os ingressos são vendidos só pela internet, com horário fixo, e costumam esgotar com semanas de antecedência.'],
      ['アンネ・フランクの家のチケットは当日現地で買える？', 'いいえ。チケットは時間指定のオンライン販売のみで、数週間前に売り切れることも多いです。'],
      ['安妮之家可以现场买票吗？', '不可以。门票只在网上按时段出售，常常提前数周售罄。'])
  },
  {
    slug: 'madrid', kl: 109, gyg: 'Madrid', itin: '3-days-in-madrid', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madri', 'マドリード', '马德里'),
    photo: { url: px(20875773), page: 'https://www.pexels.com/photo/neoclassical-townhouses-in-madrid-spain-20875773/',
      alt: L8('Neoclassical townhouses in Madrid', 'Edificios neoclásicos en Madrid', 'Immeubles néoclassiques à Madrid', 'Palazzi neoclassici a Madrid', 'Klassizistische Stadthäuser in Madrid', 'Prédios neoclássicos em Madri', 'マドリードの新古典様式の建物', '马德里的新古典主义建筑') },
    tldr: L8(
      'Madrid is the city of the Prado, the Royal Palace and Retiro Park, with tapas bars and flamenco shows. By train, Segovia is 27 minutes away, Toledo 34 minutes and Barcelona 3 h 02 min.',
      'Madrid es la ciudad del Prado, el Palacio Real y el parque del Retiro, con bares de tapas y espectáculos de flamenco. En tren, Segovia queda a 27 minutos, Toledo a 34 y Barcelona a 3 h 02 min.',
      'Madrid est la ville du Prado, du Palais royal et du parc du Retiro, avec ses bars à tapas et ses spectacles de flamenco. En train, Ségovie est à 27 minutes, Tolède à 34 et Barcelone à 3 h 02.',
      'Madrid è la città del Prado, del Palazzo Reale e del parco del Retiro, con bar di tapas e spettacoli di flamenco. In treno, Segovia è a 27 minuti, Toledo a 34 e Barcellona a 3 h 02.',
      'Madrid ist die Stadt des Prado, des Königspalasts und des Retiro-Parks, mit Tapas-Bars und Flamenco-Shows. Mit dem Zug ist Segovia 27 Minuten entfernt, Toledo 34 und Barcelona 3 h 02.',
      'Madri é a cidade do Prado, do Palácio Real e do parque do Retiro, com bares de tapas e shows de flamenco. De trem, Segóvia fica a 27 minutos, Toledo a 34 e Barcelona a 3 h 02.',
      'マドリードはプラド美術館、王宮、レティーロ公園の街。タパスのバルやフラメンコも楽しめます。電車でセゴビアまで27分、トレドまで34分、バルセロナまで3時間2分です。',
      '马德里有普拉多博物馆、王宫和丽池公园，还有小吃酒吧和弗拉明戈表演。乘火车到塞哥维亚 27 分钟，到托莱多 34 分钟，到巴塞罗那 3 小时 2 分钟。'),
    must: [
      { k: 'prado-museum', q: 'Prado Museum', n: L8('Prado Museum', 'Museo del Prado', 'Musée du Prado', 'Museo del Prado', 'Museo del Prado', 'Museu do Prado', 'プラド美術館', '普拉多博物馆'),
        d: L8('One of the great art museums of the world, with Velázquez, Goya and El Greco.', 'Uno de los grandes museos de arte del mundo, con Velázquez, Goya y El Greco.', 'L’un des grands musées d’art du monde, avec Velázquez, Goya et le Greco.', 'Uno dei grandi musei d’arte del mondo, con Velázquez, Goya ed El Greco.', 'Eines der großen Kunstmuseen der Welt mit Velázquez, Goya und El Greco.', 'Um dos grandes museus de arte do mundo, com Velázquez, Goya e El Greco.', 'ベラスケス、ゴヤ、エル・グレコを所蔵する世界有数の美術館。', '世界顶级艺术博物馆之一，藏有委拉斯开兹、戈雅和埃尔·格列柯的作品。') },
      { k: 'royal-palace-madrid', q: 'Royal Palace of Madrid', n: L8('Royal Palace', 'Palacio Real', 'Palais royal', 'Palazzo Reale', 'Königspalast', 'Palácio Real', '王宮', '马德里王宫'),
        d: L8('Official residence of the Spanish royal family, with richly decorated state rooms.', 'Residencia oficial de la familia real española, con salones de gala muy decorados.', 'Résidence officielle de la famille royale espagnole, aux salons d’apparat richement décorés.', 'Residenza ufficiale della famiglia reale spagnola, con sale di rappresentanza riccamente decorate.', 'Offizielle Residenz der spanischen Königsfamilie mit prunkvollen Sälen.', 'Residência oficial da família real espanhola, com salões de gala ricamente decorados.', 'スペイン王室の公式の宮殿。豪華な広間が見学できます。', '西班牙王室的官方宫殿，礼仪大厅装饰华丽。') },
      { k: 'reina-sofia', q: 'Reina Sofia Museum', n: L8('Reina Sofía Museum', 'Museo Reina Sofía', 'Musée Reina Sofía', 'Museo Reina Sofía', 'Museo Reina Sofía', 'Museu Reina Sofía', 'ソフィア王妃芸術センター', '索菲亚王后艺术中心'),
        d: L8('Modern art museum where Picasso’s Guernica hangs.', 'Museo de arte moderno donde está el Guernica de Picasso.', 'Musée d’art moderne où est exposé Guernica de Picasso.', 'Museo d’arte moderna dove si trova Guernica di Picasso.', 'Museum für moderne Kunst mit Picassos Guernica.', 'Museu de arte moderna onde está a Guernica de Picasso.', 'ピカソの「ゲルニカ」がある近代美術館。', '现代艺术博物馆，展出毕加索的《格尔尼卡》。') },
      { k: 'retiro-park', q: 'Retiro Park Madrid', n: L8('Retiro Park', 'Parque del Retiro', 'Parc du Retiro', 'Parco del Retiro', 'Retiro-Park', 'Parque do Retiro', 'レティーロ公園', '丽池公园'),
        d: L8('Large city park with a boating lake and the Crystal Palace; part of a UNESCO World Heritage Site.', 'Gran parque con estanque para remar y el Palacio de Cristal; parte de un Patrimonio de la Humanidad.', 'Grand parc avec un lac pour canoter et le Palais de cristal ; partie d’un site du patrimoine mondial.', 'Grande parco con laghetto per le barche e il Palazzo di Cristallo; parte di un sito UNESCO.', 'Großer Park mit Ruderteich und Kristallpalast; Teil einer UNESCO-Welterbestätte.', 'Grande parque com lago para remar e o Palácio de Cristal; parte de um Patrimônio Mundial.', 'ボートに乗れる池とガラスの宮殿がある広い公園。世界遺産の一部です。', '有划船湖和水晶宫的大型公园，属于世界遗产的一部分。') },
      { k: 'santiago-bernabeu', q: 'Santiago Bernabeu stadium tour', n: L8('Santiago Bernabéu stadium tour', 'Tour del estadio Santiago Bernabéu', 'Visite du stade Santiago Bernabéu', 'Tour dello stadio Santiago Bernabéu', 'Stadiontour Santiago Bernabéu', 'Tour do estádio Santiago Bernabéu', 'サンティアゴ・ベルナベウ・スタジアムツアー', '伯纳乌球场参观'),
        d: L8('Real Madrid’s stadium, with its museum, trophies and views of the pitch.', 'El estadio del Real Madrid, con su museo, los trofeos y vistas al campo.', 'Le stade du Real Madrid, avec son musée, ses trophées et la vue sur la pelouse.', 'Lo stadio del Real Madrid, con il museo, i trofei e la vista sul campo.', 'Das Stadion von Real Madrid mit Museum, Trophäen und Blick aufs Spielfeld.', 'O estádio do Real Madrid, com museu, troféus e vista para o campo.', 'レアル・マドリードの本拠地。博物館やトロフィーを見学できます。', '皇家马德里主场，可参观博物馆、奖杯和球场。') },
      { k: 'flamenco-madrid', q: 'Flamenco show Madrid', n: L8('Flamenco show', 'Espectáculo de flamenco', 'Spectacle de flamenco', 'Spettacolo di flamenco', 'Flamenco-Show', 'Show de flamenco', 'フラメンコ・ショー', '弗拉明戈表演'),
        d: L8('Evening shows in a tablao, often with dinner or tapas.', 'Espectáculos de noche en un tablao, a menudo con cena o tapas.', 'Spectacles en soirée dans un tablao, souvent avec dîner ou tapas.', 'Spettacoli serali in un tablao, spesso con cena o tapas.', 'Abendshows in einem Tablao, oft mit Abendessen oder Tapas.', 'Shows noturnos em um tablao, muitas vezes com jantar ou tapas.', 'タブラオで楽しむ夜のショー。食事やタパス付きのものも多いです。', '在弗拉明戈酒馆欣赏晚间表演，常含晚餐或小吃。') }
    ],
    day: [
      ['madrid-segovia', L8('Segovia', 'Segovia', 'Ségovie', 'Segovia', 'Segovia', 'Segóvia', 'セゴビア', '塞哥维亚')],
      ['madrid-toledo', L8('Toledo', 'Toledo', 'Tolède', 'Toledo', 'Toledo', 'Toledo', 'トレド', '托莱多')],
      ['madrid-salamanca', L8('Salamanca', 'Salamanca', 'Salamanque', 'Salamanca', 'Salamanca', 'Salamanca', 'サラマンカ', '萨拉曼卡')],
      ['madrid-cordoba', L8('Córdoba', 'Córdoba', 'Cordoue', 'Cordova', 'Córdoba', 'Córdoba', 'コルドバ', '科尔多瓦')]
    ],
    facts: [
      ['madrid-segovia', L8('Segovia', 'Segovia', 'Ségovie', 'Segovia', 'Segovia', 'Segóvia', 'セゴビア', '塞哥维亚')],
      ['madrid-toledo', L8('Toledo', 'Toledo', 'Tolède', 'Toledo', 'Toledo', 'Toledo', 'トレド', '托莱多')],
      ['madrid-seville', L8('Seville', 'Sevilla', 'Séville', 'Siviglia', 'Sevilla', 'Sevilha', 'セビリア', '塞维利亚')],
      ['madrid-barcelona', L8('Barcelona', 'Barcelona', 'Barcelone', 'Barcellona', 'Barcelona', 'Barcelona', 'バルセロナ', '巴塞罗那')]
    ],
    faqExtra: L8(
      ['Is there free entry to the Prado?', 'Yes, entry is free during the last two opening hours each day; GetYourGuide sells skip-the-line tickets and guided tours.'],
      ['¿Hay entrada gratis al Prado?', 'Sí, es gratis durante las dos últimas horas de apertura de cada día; GetYourGuide vende entradas sin colas y visitas guiadas.'],
      ['L’entrée au Prado est-elle parfois gratuite ?', 'Oui, pendant les deux dernières heures d’ouverture chaque jour ; GetYourGuide vend des billets coupe-file et des visites guidées.'],
      ['Si può entrare gratis al Prado?', 'Sì, durante le ultime due ore di apertura di ogni giorno; GetYourGuide vende biglietti salta la fila e visite guidate.'],
      ['Gibt es freien Eintritt in den Prado?', 'Ja, in den letzten zwei Öffnungsstunden jedes Tages; GetYourGuide verkauft Tickets ohne Anstehen und Führungen.'],
      ['Há entrada gratuita no Prado?', 'Sim, nas duas últimas horas de funcionamento de cada dia; o GetYourGuide vende ingressos sem fila e visitas guiadas.'],
      ['プラド美術館に無料で入れる時間はある？', 'はい。毎日、閉館前の2時間は無料です。GetYourGuideで優先入場チケットやガイドツアーを購入できます。'],
      ['普拉多博物馆有免费时段吗？', '有，每天闭馆前两小时免费；GetYourGuide 出售免排队门票和导览团。'])
  }
];
