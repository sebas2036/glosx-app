// /que-hacer/ (12-dic-2026): EE. UU. (2/2) Chicago, Los Ángeles, Miami, Orlando. GetYourGuide principal, sin franja Klook (kl: 0).
// Tiempos de tren (Amtrak, Metrolink, Brightline): route-data.json. Fotos de Pexels.
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });
const same = (x) => L8(x, x, x, x, x, x, x, x);
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;
const US = { kl: 0, hash: '#usa', primary: 'gyg', cur: 'USD' };

module.exports = () => [
  {
    ...US, slug: 'chicago', gyg: 'Chicago',
    name: L8('Chicago', 'Chicago', 'Chicago', 'Chicago', 'Chicago', 'Chicago', 'シカゴ', '芝加哥'),
    photo: { url: px(26821665), page: 'https://www.pexels.com/photo/chicago-skyline-26821665/',
      alt: L8('Chicago skyline over the water', 'Rascacielos de Chicago sobre el agua', 'Gratte-ciel de Chicago au bord de l’eau', 'Grattacieli di Chicago sull’acqua', 'Skyline von Chicago am Wasser', 'Arranha-céus de Chicago à beira da água', '水辺に映るシカゴの摩天楼', '水边的芝加哥天际线') },
    tldr: L8(
      'Chicago is the city of skyscrapers, the architecture river cruise, the Art Institute and deep-dish pizza. By Amtrak, Milwaukee is 1 h 29 min away and St. Louis 4 h 46 min.',
      'Chicago es la ciudad de los rascacielos, el crucero de arquitectura por el río, el Art Institute y la pizza deep-dish. En Amtrak, Milwaukee queda a 1 h 29 min y St. Louis a 4 h 46 min.',
      'Chicago est la ville des gratte-ciel, de la croisière architecturale sur la rivière, de l’Art Institute et de la pizza deep-dish. En Amtrak, Milwaukee est à 1 h 29 et Saint-Louis à 4 h 46.',
      'Chicago è la città dei grattacieli, della crociera di architettura sul fiume, dell’Art Institute e della pizza deep-dish. Con l’Amtrak, Milwaukee è a 1 h 29 e St. Louis a 4 h 46.',
      'Chicago ist die Stadt der Wolkenkratzer, der Architektur-Bootstour, des Art Institute und der Deep-Dish-Pizza. Mit Amtrak ist Milwaukee 1 h 29 entfernt, St. Louis 4 h 46.',
      'Chicago é a cidade dos arranha-céus, do cruzeiro de arquitetura pelo rio, do Art Institute e da pizza deep-dish. De Amtrak, Milwaukee fica a 1 h 29 e St. Louis a 4 h 46.',
      'シカゴは摩天楼、川をめぐる建築クルーズ、シカゴ美術館、ディープディッシュ・ピザの街。アムトラックでミルウォーキーまで1時間29分、セントルイスまで4時間46分です。',
      '芝加哥是摩天楼之城，有建筑游船、芝加哥艺术学院和深盘披萨。乘美铁到密尔沃基 1 小时 29 分钟，到圣路易斯 4 小时 46 分钟。'),
    must: [
      { k: 'chicago-architecture-cruise', q: 'Chicago architecture river cruise', n: L8('Architecture river cruise', 'Crucero de arquitectura por el río', 'Croisière architecturale sur la rivière', 'Crociera di architettura sul fiume', 'Architektur-Bootstour', 'Cruzeiro de arquitetura pelo rio', '建築リバークルーズ', '建筑游船'),
        d: L8('Guided boat trip along the Chicago River explaining the city’s skyscrapers.', 'Paseo guiado en barco por el río Chicago que explica los rascacielos de la ciudad.', 'Balade guidée en bateau sur la Chicago River, à la découverte des gratte-ciel.', 'Giro guidato in barca sul Chicago River alla scoperta dei grattacieli.', 'Geführte Bootsfahrt auf dem Chicago River mit Erklärungen zu den Wolkenkratzern.', 'Passeio guiado de barco pelo rio Chicago que explica os arranha-céus da cidade.', 'シカゴ川をめぐり、ガイドが摩天楼を解説する船旅。', '沿芝加哥河航行，导游讲解城市摩天楼。') },
      { k: 'skydeck-chicago', q: 'Skydeck Chicago Willis Tower', n: L8('Skydeck (Willis Tower)', 'Skydeck (Willis Tower)', 'Skydeck (Willis Tower)', 'Skydeck (Willis Tower)', 'Skydeck (Willis Tower)', 'Skydeck (Willis Tower)', 'スカイデッキ（ウィリス・タワー）', '天空甲板（威利斯大厦）'),
        d: L8('Observation deck on the 103rd floor with glass boxes that jut out over the city.', 'Mirador en el piso 103 con cubos de cristal que sobresalen sobre la ciudad.', 'Observatoire au 103e étage avec des cubes de verre suspendus au-dessus de la ville.', 'Osservatorio al 103° piano con cubi di vetro sospesi sulla città.', 'Aussichtsplattform im 103. Stock mit Glaskästen, die über die Stadt ragen.', 'Mirante no 103º andar com cubos de vidro que se projetam sobre a cidade.', '103階の展望台。街の上に突き出たガラス張りのボックスがあります。', '103 层观景台，玻璃观景箱悬伸在城市上空。') },
      { k: 'art-institute-chicago', q: 'Art Institute of Chicago', n: L8('Art Institute of Chicago', 'Art Institute of Chicago', 'Art Institute of Chicago', 'Art Institute of Chicago', 'Art Institute of Chicago', 'Art Institute of Chicago', 'シカゴ美術館', '芝加哥艺术学院'),
        d: L8('Major art museum known for its Impressionist collection.', 'Gran museo de arte conocido por su colección impresionista.', 'Grand musée d’art connu pour sa collection impressionniste.', 'Grande museo d’arte noto per la collezione impressionista.', 'Großes Kunstmuseum, bekannt für seine impressionistische Sammlung.', 'Grande museu de arte conhecido pela coleção impressionista.', '印象派のコレクションで知られる大美術館。', '以印象派藏品闻名的大型美术馆。') },
      { k: 'millennium-park', q: 'Millennium Park Cloud Gate', n: L8('Millennium Park and Cloud Gate', 'Millennium Park y Cloud Gate', 'Millennium Park et Cloud Gate', 'Millennium Park e Cloud Gate', 'Millennium Park und Cloud Gate', 'Millennium Park e Cloud Gate', 'ミレニアム・パークとクラウド・ゲート', '千禧公园和云门'),
        d: L8('Downtown park with the mirrored “Bean” sculpture, free to visit.', 'Parque del centro con la escultura espejada conocida como «el frijol», de visita gratuita.', 'Parc du centre avec la sculpture miroir surnommée « le Haricot », en accès libre.', 'Parco del centro con la scultura a specchio detta «il Fagiolo», ad accesso libero.', 'Park in der Innenstadt mit der verspiegelten „Bohne“, frei zugänglich.', 'Parque no centro com a escultura espelhada apelidada de “o Feijão”, de visita gratuita.', '「ビーン」の愛称で知られる鏡面の彫刻がある、無料の都心の公園。', '市中心的免费公园，有被称为“豆子”的镜面雕塑。') },
      { k: 'navy-pier', q: 'Navy Pier Chicago', n: same('Navy Pier'),
        d: L8('Pier on Lake Michigan with a Ferris wheel, boat tours and restaurants.', 'Muelle sobre el lago Míchigan con noria, paseos en barco y restaurantes.', 'Jetée sur le lac Michigan avec grande roue, balades en bateau et restaurants.', 'Molo sul lago Michigan con ruota panoramica, gite in barca e ristoranti.', 'Pier am Michigansee mit Riesenrad, Bootstouren und Restaurants.', 'Píer no lago Michigan com roda-gigante, passeios de barco e restaurantes.', 'ミシガン湖に突き出た桟橋。観覧車、クルーズ、レストランがあります。', '密歇根湖畔的码头，有摩天轮、游船和餐厅。') },
      { k: '360-chicago', q: '360 Chicago observation deck', n: same('360 CHICAGO'),
        d: L8('Observation deck on the 94th floor of 875 North Michigan Avenue, with the tilting TILT window.', 'Mirador en el piso 94 del 875 North Michigan Avenue, con la ventana inclinable TILT.', 'Observatoire au 94e étage du 875 North Michigan Avenue, avec la vitre basculante TILT.', 'Osservatorio al 94° piano del 875 North Michigan Avenue, con la vetrata inclinabile TILT.', 'Aussichtsplattform im 94. Stock von 875 North Michigan Avenue mit dem kippbaren TILT-Fenster.', 'Mirante no 94º andar do 875 North Michigan Avenue, com a janela inclinável TILT.', '875ノース・ミシガン・アベニューの94階にある展望台。傾く窓「TILT」があります。', '位于北密歇根大道 875 号 94 层的观景台，有可倾斜的 TILT 玻璃窗。') }
    ],
    day: [['chicago-milwaukee', L8('Milwaukee', 'Milwaukee', 'Milwaukee', 'Milwaukee', 'Milwaukee', 'Milwaukee', 'ミルウォーキー', '密尔沃基')]],
    facts: [
      ['chicago-milwaukee', L8('Milwaukee', 'Milwaukee', 'Milwaukee', 'Milwaukee', 'Milwaukee', 'Milwaukee', 'ミルウォーキー', '密尔沃基')],
      ['chicago-kalamazoo', L8('Kalamazoo', 'Kalamazoo', 'Kalamazoo', 'Kalamazoo', 'Kalamazoo', 'Kalamazoo', 'カラマズー', '卡拉马祖')],
      ['chicago-st-louis', L8('St. Louis', 'St. Louis', 'Saint-Louis', 'St. Louis', 'St. Louis', 'St. Louis', 'セントルイス', '圣路易斯')],
      ['chicago-detroit', L8('Detroit', 'Detroit', 'Detroit', 'Detroit', 'Detroit', 'Detroit', 'デトロイト', '底特律')]
    ],
    faqExtra: L8(
      ['What is the Chicago architecture boat tour?', 'A guided river cruise of about 75–90 minutes past the city’s landmark skyscrapers; one of the most popular activities in Chicago.'],
      ['¿Qué es el tour de arquitectura en barco de Chicago?', 'Un crucero guiado por el río de unos 75 a 90 minutos frente a los rascacielos más famosos; una de las actividades más populares de Chicago.'],
      ['Qu’est-ce que la croisière architecturale de Chicago ?', 'Une croisière guidée d’environ 75 à 90 minutes devant les gratte-ciel emblématiques ; l’une des activités les plus populaires de Chicago.'],
      ['Cos’è il tour di architettura in barca a Chicago?', 'Una crociera guidata sul fiume di circa 75–90 minuti davanti ai grattacieli più celebri; una delle attività più popolari di Chicago.'],
      ['Was ist die Architektur-Bootstour in Chicago?', 'Eine geführte Flussfahrt von etwa 75–90 Minuten vorbei an den berühmtesten Wolkenkratzern; eine der beliebtesten Aktivitäten in Chicago.'],
      ['O que é o passeio de barco de arquitetura de Chicago?', 'Um cruzeiro guiado pelo rio de cerca de 75 a 90 minutos diante dos arranha-céus mais famosos; uma das atividades mais populares de Chicago.'],
      ['シカゴの建築クルーズとは？', '有名な摩天楼をガイドの解説付きでめぐる、約75〜90分のリバークルーズです。シカゴで特に人気のアクティビティです。'],
      ['芝加哥建筑游船是什么？', '约 75–90 分钟的导览游船，沿河欣赏著名摩天楼，是芝加哥最受欢迎的活动之一。'])
  },
  {
    ...US, slug: 'los-angeles', gyg: 'Los Angeles', itin: '3-days-in-los-angeles',
    name: L8('Los Angeles', 'Los Ángeles', 'Los Angeles', 'Los Angeles', 'Los Angeles', 'Los Angeles', 'ロサンゼルス', '洛杉矶'),
    photo: { url: px(1688186), page: 'https://www.pexels.com/photo/red-car-on-the-road-1688186/',
      alt: L8('A street in Los Angeles', 'Una calle de Los Ángeles', 'Une rue de Los Angeles', 'Una strada di Los Angeles', 'Eine Straße in Los Angeles', 'Uma rua de Los Angeles', 'ロサンゼルスの通り', '洛杉矶街景') },
    tldr: L8(
      'Los Angeles is the city of Hollywood, Universal Studios, the Griffith Observatory and the beaches of Santa Monica. By train, Anaheim (for Disneyland) is 38 minutes away and San Diego 2 h 54 min.',
      'Los Ángeles es la ciudad de Hollywood, Universal Studios, el Observatorio Griffith y las playas de Santa Mónica. En tren, Anaheim (para Disneyland) queda a 38 minutos y San Diego a 2 h 54 min.',
      'Los Angeles est la ville d’Hollywood, d’Universal Studios, de l’observatoire Griffith et des plages de Santa Monica. En train, Anaheim (pour Disneyland) est à 38 minutes et San Diego à 2 h 54.',
      'Los Angeles è la città di Hollywood, degli Universal Studios, del Griffith Observatory e delle spiagge di Santa Monica. In treno, Anaheim (per Disneyland) è a 38 minuti e San Diego a 2 h 54.',
      'Los Angeles ist die Stadt von Hollywood, Universal Studios, dem Griffith Observatory und den Stränden von Santa Monica. Mit dem Zug ist Anaheim (für Disneyland) 38 Minuten entfernt, San Diego 2 h 54.',
      'Los Angeles é a cidade de Hollywood, dos Universal Studios, do Observatório Griffith e das praias de Santa Monica. De trem, Anaheim (para a Disneyland) fica a 38 minutos e San Diego a 2 h 54.',
      'ロサンゼルスはハリウッド、ユニバーサル・スタジオ、グリフィス天文台、サンタモニカのビーチの街。電車でディズニーランドのあるアナハイムまで38分、サンディエゴまで2時間54分です。',
      '洛杉矶有好莱坞、环球影城、格里菲斯天文台和圣莫尼卡海滩。乘火车到迪士尼乐园所在的阿纳海姆 38 分钟，到圣迭戈 2 小时 54 分钟。'),
    must: [
      { k: 'universal-studios-hollywood', q: 'Universal Studios Hollywood', n: L8('Universal Studios Hollywood', 'Universal Studios Hollywood', 'Universal Studios Hollywood', 'Universal Studios Hollywood', 'Universal Studios Hollywood', 'Universal Studios Hollywood', 'ユニバーサル・スタジオ・ハリウッド', '好莱坞环球影城'),
        d: L8('Film studio and theme park, with the Studio Tour and Super Nintendo World.', 'Estudio de cine y parque temático, con el Studio Tour y Super Nintendo World.', 'Studio de cinéma et parc à thème, avec le Studio Tour et Super Nintendo World.', 'Studio cinematografico e parco a tema, con lo Studio Tour e Super Nintendo World.', 'Filmstudio und Freizeitpark mit Studio Tour und Super Nintendo World.', 'Estúdio de cinema e parque temático, com o Studio Tour e o Super Nintendo World.', 'スタジオツアーとスーパー・ニンテンドー・ワールドがある映画スタジオ兼テーマパーク。', '电影制片厂兼主题乐园，有片场之旅和超级任天堂世界。') },
      { k: 'hollywood-walk-of-fame', q: 'Hollywood Walk of Fame tour', n: L8('Hollywood Walk of Fame', 'Paseo de la Fama de Hollywood', 'Walk of Fame d’Hollywood', 'Walk of Fame di Hollywood', 'Hollywood Walk of Fame', 'Calçada da Fama de Hollywood', 'ハリウッド・ウォーク・オブ・フェーム', '好莱坞星光大道'),
        d: L8('Stars on Hollywood Boulevard, near the TCL Chinese Theatre; tours to see the Hollywood Sign start here.', 'Las estrellas del Hollywood Boulevard, junto al TCL Chinese Theatre; de aquí salen tours para ver el cartel de Hollywood.', 'Les étoiles du Hollywood Boulevard, près du TCL Chinese Theatre ; des visites vers le panneau Hollywood partent d’ici.', 'Le stelle dell’Hollywood Boulevard, vicino al TCL Chinese Theatre; da qui partono tour per vedere la scritta Hollywood.', 'Die Sterne am Hollywood Boulevard nahe dem TCL Chinese Theatre; hier starten Touren zum Hollywood-Schriftzug.', 'As estrelas do Hollywood Boulevard, perto do TCL Chinese Theatre; daqui saem passeios para ver o letreiro de Hollywood.', 'TCLチャイニーズ・シアター近くのハリウッド大通りの星。ハリウッドサインを見るツアーもここから出発します。', '好莱坞大道上的星星，靠近 TCL 中国剧院，观赏好莱坞标志的游览也从这里出发。') },
      { k: 'griffith-observatory', q: 'Griffith Observatory', n: L8('Griffith Observatory', 'Observatorio Griffith', 'Observatoire Griffith', 'Osservatorio Griffith', 'Griffith Observatory', 'Observatório Griffith', 'グリフィス天文台', '格里菲斯天文台'),
        d: L8('Free observatory on the hills with views of the city and the Hollywood Sign.', 'Observatorio gratuito en las colinas con vista de la ciudad y del cartel de Hollywood.', 'Observatoire gratuit sur les collines avec vue sur la ville et le panneau Hollywood.', 'Osservatorio gratuito sulle colline con vista sulla città e sulla scritta Hollywood.', 'Kostenloses Observatorium auf den Hügeln mit Blick auf die Stadt und den Hollywood-Schriftzug.', 'Observatório gratuito nas colinas com vista da cidade e do letreiro de Hollywood.', '街とハリウッドサインを望む丘の上の無料の天文台。', '山上的免费天文台，可眺望城市和好莱坞标志。') },
      { k: 'getty-center', q: 'Getty Center Los Angeles', n: L8('Getty Center', 'Getty Center', 'Getty Center', 'Getty Center', 'Getty Center', 'Getty Center', 'ゲティ・センター', '盖蒂中心'),
        d: L8('Hilltop art museum and gardens with free admission (parking is paid).', 'Museo de arte y jardines en una colina, con entrada gratuita (el estacionamiento se paga).', 'Musée d’art et jardins sur une colline, entrée gratuite (parking payant).', 'Museo d’arte e giardini su una collina, ingresso gratuito (parcheggio a pagamento).', 'Kunstmuseum und Gärten auf einem Hügel, Eintritt frei (Parken kostet).', 'Museu de arte e jardins no alto de uma colina, com entrada gratuita (o estacionamento é pago).', '丘の上の美術館と庭園。入館は無料（駐車場は有料）です。', '山顶的美术馆和花园，免费入场（停车收费）。') },
      { k: 'santa-monica-pier', q: 'Santa Monica Pier', n: L8('Santa Monica Pier', 'Muelle de Santa Mónica', 'Jetée de Santa Monica', 'Molo di Santa Monica', 'Santa Monica Pier', 'Píer de Santa Monica', 'サンタモニカ・ピア', '圣莫尼卡码头'),
        d: L8('Beach pier with a small amusement park, the end of the historic Route 66.', 'Muelle en la playa con un pequeño parque de atracciones, final de la histórica Ruta 66.', 'Jetée sur la plage avec un petit parc d’attractions, terminus de la mythique Route 66.', 'Molo sulla spiaggia con un piccolo luna park, capolinea della storica Route 66.', 'Strandpier mit kleinem Vergnügungspark, Endpunkt der historischen Route 66.', 'Píer na praia com um pequeno parque de diversões, final da histórica Rota 66.', '小さな遊園地があるビーチの桟橋。歴史あるルート66の終点です。', '海滩码头上有小型游乐园，是著名 66 号公路的终点。') },
      { k: 'warner-bros-hollywood', q: 'Warner Bros Studio Tour Hollywood', n: L8('Warner Bros. Studio Tour Hollywood', 'Warner Bros. Studio Tour Hollywood', 'Warner Bros. Studio Tour Hollywood', 'Warner Bros. Studio Tour Hollywood', 'Warner Bros. Studio Tour Hollywood', 'Warner Bros. Studio Tour Hollywood', 'ワーナー・ブラザース・スタジオツアー・ハリウッド', '好莱坞华纳兄弟片场之旅'),
        d: L8('Guided tour of a working film and TV studio in Burbank.', 'Visita guiada a un estudio de cine y televisión en funcionamiento en Burbank.', 'Visite guidée d’un studio de cinéma et de télévision en activité à Burbank.', 'Visita guidata a uno studio cinematografico e televisivo in attività a Burbank.', 'Führung durch ein aktives Film- und Fernsehstudio in Burbank.', 'Visita guiada a um estúdio de cinema e TV em funcionamento em Burbank.', 'バーバンクにある現役の映画・テレビスタジオのガイドツアー。', '参观伯班克仍在运作的影视片场的导览游。') }
    ],
    day: [
      ['los-angeles-fullerton', L8('Fullerton', 'Fullerton', 'Fullerton', 'Fullerton', 'Fullerton', 'Fullerton', 'フラートン', '富勒顿')],
      ['los-angeles-anaheim', L8('Anaheim (Disneyland)', 'Anaheim (Disneyland)', 'Anaheim (Disneyland)', 'Anaheim (Disneyland)', 'Anaheim (Disneyland)', 'Anaheim (Disneyland)', 'アナハイム（ディズニーランド）', '阿纳海姆（迪士尼乐园）')],
      ['los-angeles-oxnard', L8('Oxnard', 'Oxnard', 'Oxnard', 'Oxnard', 'Oxnard', 'Oxnard', 'オックスナード', '奥克斯纳德')],
      ['los-angeles-ventura', L8('Ventura', 'Ventura', 'Ventura', 'Ventura', 'Ventura', 'Ventura', 'ベンチュラ', '文图拉')]
    ],
    facts: [
      ['los-angeles-anaheim', L8('Anaheim', 'Anaheim', 'Anaheim', 'Anaheim', 'Anaheim', 'Anaheim', 'アナハイム', '阿纳海姆')],
      ['los-angeles-santa-barbara', L8('Santa Barbara', 'Santa Bárbara', 'Santa Barbara', 'Santa Barbara', 'Santa Barbara', 'Santa Bárbara', 'サンタバーバラ', '圣巴巴拉')],
      ['los-angeles-san-diego', L8('San Diego', 'San Diego', 'San Diego', 'San Diego', 'San Diego', 'San Diego', 'サンディエゴ', '圣迭戈')],
      ['los-angeles-san-luis-obispo', L8('San Luis Obispo', 'San Luis Obispo', 'San Luis Obispo', 'San Luis Obispo', 'San Luis Obispo', 'San Luis Obispo', 'サンルイスオビスポ', '圣路易斯奥比斯波')]
    ],
    faqExtra: L8(
      ['Can you get to Disneyland from Los Angeles by train?', 'Yes, Amtrak and Metrolink trains run from Union Station to Anaheim, a short ride from the Disneyland Resort.'],
      ['¿Se puede ir a Disneyland desde Los Ángeles en tren?', 'Sí, los trenes de Amtrak y Metrolink van de Union Station a Anaheim, a un corto trayecto de Disneyland Resort.'],
      ['Peut-on aller à Disneyland depuis Los Angeles en train ?', 'Oui, les trains Amtrak et Metrolink relient Union Station à Anaheim, à un court trajet du Disneyland Resort.'],
      ['Si può andare a Disneyland da Los Angeles in treno?', 'Sì, i treni Amtrak e Metrolink vanno da Union Station ad Anaheim, a breve distanza dal Disneyland Resort.'],
      ['Kommt man von Los Angeles mit dem Zug nach Disneyland?', 'Ja, Amtrak- und Metrolink-Züge fahren von der Union Station nach Anaheim, nicht weit vom Disneyland Resort.'],
      ['Dá para ir à Disneyland saindo de Los Angeles de trem?', 'Sim, os trens da Amtrak e da Metrolink vão da Union Station até Anaheim, a um curto trajeto da Disneyland Resort.'],
      ['ロサンゼルスからディズニーランドへ電車で行ける？', 'はい。ユニオン駅からアムトラックやメトロリンクでアナハイムへ。ディズニーランド・リゾートはそこからすぐです。'],
      ['可以从洛杉矶坐火车去迪士尼乐园吗？', '可以，从联合车站乘美铁或 Metrolink 到阿纳海姆，再短途前往迪士尼乐园度假区。'])
  },
  {
    ...US, slug: 'miami', gyg: 'Miami', itin: '3-days-in-miami',
    name: L8('Miami', 'Miami', 'Miami', 'Miami', 'Miami', 'Miami', 'マイアミ', '迈阿密'),
    photo: { url: px(38602765), page: 'https://www.pexels.com/photo/south-beach-art-deco-district-street-view-38602765/',
      alt: L8('Art Deco district in South Beach, Miami', 'Distrito art déco de South Beach, Miami', 'Quartier Art déco de South Beach, Miami', 'Quartiere art déco di South Beach, Miami', 'Art-déco-Viertel in South Beach, Miami', 'Distrito art déco de South Beach, Miami', 'マイアミ・サウスビーチのアール・デコ地区', '迈阿密南海滩装饰艺术区') },
    tldr: L8(
      'Miami is the city of South Beach and its Art Deco district, Little Havana, the Wynwood murals and airboat tours in the Everglades. By train, Fort Lauderdale is 33 minutes away and Orlando 3 h 25 min on Brightline.',
      'Miami es la ciudad de South Beach y su distrito art déco, la Pequeña Habana, los murales de Wynwood y los paseos en hidrodeslizador por los Everglades. En tren, Fort Lauderdale queda a 33 minutos y Orlando a 3 h 25 min en Brightline.',
      'Miami est la ville de South Beach et de son quartier Art déco, de Little Havana, des fresques de Wynwood et des balades en hydroglisseur dans les Everglades. En train, Fort Lauderdale est à 33 minutes et Orlando à 3 h 25 avec Brightline.',
      'Miami è la città di South Beach e del suo quartiere art déco, di Little Havana, dei murales di Wynwood e delle escursioni in airboat nelle Everglades. In treno, Fort Lauderdale è a 33 minuti e Orlando a 3 h 25 con Brightline.',
      'Miami ist die Stadt von South Beach und seinem Art-déco-Viertel, Little Havana, den Wandbildern von Wynwood und Airboat-Touren in den Everglades. Mit dem Zug ist Fort Lauderdale 33 Minuten entfernt, Orlando mit Brightline 3 h 25.',
      'Miami é a cidade de South Beach e seu distrito art déco, de Little Havana, dos murais de Wynwood e dos passeios de aerobarco pelos Everglades. De trem, Fort Lauderdale fica a 33 minutos e Orlando a 3 h 25 de Brightline.',
      'マイアミはサウスビーチとアール・デコ地区、リトル・ハバナ、ウィンウッドの壁画、エバーグレーズのエアボートの街。電車でフォートローダーデールまで33分、ブライトラインでオーランドまで3時間25分です。',
      '迈阿密有南海滩及其装饰艺术区、小哈瓦那、温伍德壁画和大沼泽地气垫船之旅。乘火车到劳德代尔堡 33 分钟，乘 Brightline 到奥兰多 3 小时 25 分钟。'),
    must: [
      { k: 'south-beach-art-deco', q: 'South Beach Art Deco tour', n: L8('South Beach and the Art Deco district', 'South Beach y el distrito art déco', 'South Beach et le quartier Art déco', 'South Beach e il quartiere art déco', 'South Beach und das Art-déco-Viertel', 'South Beach e o distrito art déco', 'サウスビーチとアール・デコ地区', '南海滩和装饰艺术区'),
        d: L8('Beach and pastel Art Deco buildings along Ocean Drive.', 'Playa y edificios art déco en tonos pastel a lo largo de Ocean Drive.', 'Plage et immeubles Art déco aux couleurs pastel le long d’Ocean Drive.', 'Spiaggia ed edifici art déco color pastello lungo Ocean Drive.', 'Strand und pastellfarbene Art-déco-Bauten entlang des Ocean Drive.', 'Praia e prédios art déco em tons pastel ao longo da Ocean Drive.', 'オーシャン・ドライブ沿いのビーチとパステルカラーのアール・デコ建築。', '海洋大道沿线的海滩和粉彩装饰艺术建筑。') },
      { k: 'everglades-airboat', q: 'Everglades airboat tour', n: L8('Everglades airboat tour', 'Hidrodeslizador por los Everglades', 'Hydroglisseur dans les Everglades', 'Airboat nelle Everglades', 'Airboat-Tour in den Everglades', 'Aerobarco pelos Everglades', 'エバーグレーズのエアボート', '大沼泽地气垫船'),
        d: L8('Airboat ride through the wetlands west of Miami, often with alligator sightings.', 'Paseo en hidrodeslizador por los humedales al oeste de Miami, a menudo con avistamiento de caimanes.', 'Balade en hydroglisseur dans les marais à l’ouest de Miami, souvent avec des alligators.', 'Giro in airboat nelle paludi a ovest di Miami, spesso con avvistamenti di alligatori.', 'Airboat-Fahrt durch die Sümpfe westlich von Miami, oft mit Alligatoren.', 'Passeio de aerobarco pelos pântanos a oeste de Miami, muitas vezes com jacarés à vista.', 'マイアミ西部の湿地帯をエアボートで進むツアー。ワニに出会えることも多いです。', '乘气垫船穿越迈阿密以西的湿地，常能见到短吻鳄。') },
      { k: 'little-havana', q: 'Little Havana food tour', n: L8('Little Havana', 'Pequeña Habana', 'Little Havana', 'Little Havana', 'Little Havana', 'Little Havana', 'リトル・ハバナ', '小哈瓦那'),
        d: L8('Cuban neighbourhood around Calle Ocho, with cafés, cigars and food tours.', 'Barrio cubano alrededor de la Calle Ocho, con cafés, tabaquerías y tours gastronómicos.', 'Quartier cubain autour de Calle Ocho, avec cafés, cigares et visites gourmandes.', 'Quartiere cubano intorno a Calle Ocho, con caffè, sigari e tour gastronomici.', 'Kubanisches Viertel rund um die Calle Ocho mit Cafés, Zigarren und Food-Touren.', 'Bairro cubano ao redor da Calle Ocho, com cafés, charutarias e tours gastronômicos.', 'カジェ・オチョ周辺のキューバ人街。カフェや葉巻、フードツアーが楽しめます。', '八街一带的古巴社区，有咖啡馆、雪茄和美食之旅。') },
      { k: 'wynwood-walls', q: 'Wynwood Walls Miami', n: same('Wynwood Walls'),
        d: L8('Open-air street-art museum in the Wynwood arts district.', 'Museo de arte urbano al aire libre en el distrito artístico de Wynwood.', 'Musée de street art en plein air dans le quartier artistique de Wynwood.', 'Museo di street art all’aperto nel distretto artistico di Wynwood.', 'Open-Air-Museum für Street Art im Kunstviertel Wynwood.', 'Museu de arte urbana ao ar livre no distrito artístico de Wynwood.', 'アート地区ウィンウッドにある屋外のストリートアート美術館。', '温伍德艺术区的露天街头艺术博物馆。') },
      { k: 'biscayne-bay-cruise', q: 'Biscayne Bay boat tour Miami', n: L8('Biscayne Bay cruise', 'Crucero por la bahía de Biscayne', 'Croisière dans la baie de Biscayne', 'Crociera nella baia di Biscayne', 'Bootsfahrt in der Biscayne Bay', 'Cruzeiro pela baía de Biscayne', 'ビスケーン湾クルーズ', '比斯坎湾游船'),
        d: L8('Boat trip past the Miami skyline and the mansions of Star Island.', 'Paseo en barco frente a los rascacielos de Miami y las mansiones de Star Island.', 'Balade en bateau devant les gratte-ciel de Miami et les villas de Star Island.', 'Giro in barca davanti allo skyline di Miami e alle ville di Star Island.', 'Bootsfahrt vorbei an der Skyline von Miami und den Villen von Star Island.', 'Passeio de barco diante dos arranha-céus de Miami e das mansões de Star Island.', 'マイアミの摩天楼とスター・アイランドの豪邸を眺める船旅。', '游船经过迈阿密天际线和明星岛的豪宅。') },
      { k: 'vizcaya', q: 'Vizcaya Museum and Gardens', n: L8('Vizcaya Museum and Gardens', 'Museo y Jardines Vizcaya', 'Musée et jardins Vizcaya', 'Museo e giardini Vizcaya', 'Vizcaya Museum und Gärten', 'Museu e Jardins Vizcaya', 'ビスカヤ博物館と庭園', '维兹卡亚博物馆和花园'),
        d: L8('Italian-style villa from the 1910s with formal gardens on Biscayne Bay.', 'Villa de estilo italiano de la década de 1910 con jardines formales sobre la bahía de Biscayne.', 'Villa de style italien des années 1910 avec jardins à la française sur la baie de Biscayne.', 'Villa in stile italiano degli anni Dieci del Novecento con giardini formali sulla baia di Biscayne.', 'Villa im italienischen Stil aus den 1910er-Jahren mit formalen Gärten an der Biscayne Bay.', 'Mansão em estilo italiano dos anos 1910 com jardins formais na baía de Biscayne.', 'ビスケーン湾に面した、1910年代のイタリア風の邸宅と庭園。', '比斯坎湾畔建于 1910 年代的意大利风格别墅和规整花园。') }
    ],
    day: [
      ['miami-fort-lauderdale', L8('Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'フォートローダーデール', '劳德代尔堡')],
      ['miami-boca-raton', L8('Boca Raton', 'Boca Ratón', 'Boca Raton', 'Boca Raton', 'Boca Raton', 'Boca Raton', 'ボカラトン', '博卡拉顿')],
      ['miami-west-palm-beach', L8('West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'ウェストパームビーチ', '西棕榈滩')]
    ],
    facts: [
      ['miami-fort-lauderdale', L8('Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'Fort Lauderdale', 'フォートローダーデール', '劳德代尔堡')],
      ['miami-west-palm-beach', L8('West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'ウェストパームビーチ', '西棕榈滩')],
      ['miami-orlando', L8('Orlando', 'Orlando', 'Orlando', 'Orlando', 'Orlando', 'Orlando', 'オーランド', '奥兰多')]
    ],
    faqExtra: L8(
      ['Is there a train from Miami to Orlando?', 'Yes, Brightline runs between Miami and Orlando International Airport, with stops such as Fort Lauderdale and West Palm Beach.'],
      ['¿Hay tren de Miami a Orlando?', 'Sí, Brightline une Miami con el aeropuerto internacional de Orlando, con paradas como Fort Lauderdale y West Palm Beach.'],
      ['Existe-t-il un train de Miami à Orlando ?', 'Oui, Brightline relie Miami à l’aéroport international d’Orlando, avec des arrêts comme Fort Lauderdale et West Palm Beach.'],
      ['C’è un treno da Miami a Orlando?', 'Sì, Brightline collega Miami all’aeroporto internazionale di Orlando, con fermate come Fort Lauderdale e West Palm Beach.'],
      ['Gibt es einen Zug von Miami nach Orlando?', 'Ja, Brightline verbindet Miami mit dem Flughafen Orlando, mit Halten etwa in Fort Lauderdale und West Palm Beach.'],
      ['Há trem de Miami a Orlando?', 'Sim, a Brightline liga Miami ao aeroporto internacional de Orlando, com paradas como Fort Lauderdale e West Palm Beach.'],
      ['マイアミからオーランドへ電車はある？', 'はい。ブライトラインがマイアミとオーランド国際空港を結び、フォートローダーデールやウェストパームビーチにも停まります。'],
      ['迈阿密有火车去奥兰多吗？', '有，Brightline 连接迈阿密和奥兰多国际机场，途经劳德代尔堡、西棕榈滩等站。'])
  },
  {
    ...US, slug: 'orlando', gyg: 'Orlando',
    name: L8('Orlando', 'Orlando', 'Orlando', 'Orlando', 'Orlando', 'Orlando', 'オーランド', '奥兰多'),
    photo: { url: px(34936498), page: 'https://www.pexels.com/photo/scenic-view-of-orlando-skyline-from-lake-eola-34936498/',
      alt: L8('Orlando skyline from Lake Eola', 'Rascacielos de Orlando desde el lago Eola', 'Gratte-ciel d’Orlando depuis le lac Eola', 'Skyline di Orlando dal lago Eola', 'Skyline von Orlando vom Lake Eola aus', 'Arranha-céus de Orlando a partir do lago Eola', 'イオラ湖から見たオーランドの街並み', '从伊奥拉湖眺望奥兰多天际线') },
    tldr: L8(
      'Orlando is the theme-park capital: Walt Disney World, Universal Orlando and SeaWorld, with the Kennedy Space Center about an hour away. By train, Tampa is 1 h 45 min away and Miami 3 h 25 min on Brightline.',
      'Orlando es la capital de los parques temáticos: Walt Disney World, Universal Orlando y SeaWorld, con el Centro Espacial Kennedy a cerca de una hora. En tren, Tampa queda a 1 h 45 min y Miami a 3 h 25 min en Brightline.',
      'Orlando est la capitale des parcs à thème : Walt Disney World, Universal Orlando et SeaWorld, avec le centre spatial Kennedy à environ une heure. En train, Tampa est à 1 h 45 et Miami à 3 h 25 avec Brightline.',
      'Orlando è la capitale dei parchi a tema: Walt Disney World, Universal Orlando e SeaWorld, con il Kennedy Space Center a circa un’ora. In treno, Tampa è a 1 h 45 e Miami a 3 h 25 con Brightline.',
      'Orlando ist die Hauptstadt der Freizeitparks: Walt Disney World, Universal Orlando und SeaWorld, dazu das Kennedy Space Center rund eine Stunde entfernt. Mit dem Zug ist Tampa 1 h 45 entfernt, Miami mit Brightline 3 h 25.',
      'Orlando é a capital dos parques temáticos: Walt Disney World, Universal Orlando e SeaWorld, com o Centro Espacial Kennedy a cerca de uma hora. De trem, Tampa fica a 1 h 45 e Miami a 3 h 25 de Brightline.',
      'オーランドはテーマパークの都。ウォルト・ディズニー・ワールド、ユニバーサル・オーランド、シーワールドがあり、ケネディ宇宙センターへも約1時間です。電車でタンパまで1時間45分、ブライトラインでマイアミまで3時間25分です。',
      '奥兰多是主题乐园之都，有华特迪士尼世界、奥兰多环球影城和海洋世界，约 1 小时可达肯尼迪航天中心。乘火车到坦帕 1 小时 45 分钟，乘 Brightline 到迈阿密 3 小时 25 分钟。'),
    must: [
      { k: 'walt-disney-world', q: 'Walt Disney World tickets', n: same('Walt Disney World'),
        d: L8('Four Disney theme parks, including Magic Kingdom and EPCOT, plus water parks.', 'Cuatro parques temáticos de Disney, entre ellos Magic Kingdom y EPCOT, además de parques acuáticos.', 'Quatre parcs à thème Disney, dont Magic Kingdom et EPCOT, plus des parcs aquatiques.', 'Quattro parchi a tema Disney, tra cui Magic Kingdom ed EPCOT, più parchi acquatici.', 'Vier Disney-Freizeitparks, darunter Magic Kingdom und EPCOT, dazu Wasserparks.', 'Quatro parques temáticos da Disney, entre eles o Magic Kingdom e o EPCOT, além de parques aquáticos.', 'マジック・キングダムやエプコットなど4つのディズニーパークとウォーターパーク。', '四座迪士尼主题乐园（包括神奇王国和未来世界）以及水上乐园。') },
      { k: 'universal-orlando', q: 'Universal Orlando Resort tickets', n: same('Universal Orlando Resort'),
        d: L8('Universal theme parks, with The Wizarding World of Harry Potter and Epic Universe.', 'Parques temáticos de Universal, con The Wizarding World of Harry Potter y Epic Universe.', 'Parcs à thème Universal, avec The Wizarding World of Harry Potter et Epic Universe.', 'Parchi a tema Universal, con The Wizarding World of Harry Potter ed Epic Universe.', 'Universal-Freizeitparks mit The Wizarding World of Harry Potter und Epic Universe.', 'Parques temáticos da Universal, com The Wizarding World of Harry Potter e Epic Universe.', 'ハリー・ポッターのエリアやエピック・ユニバースがあるユニバーサルのテーマパーク。', '环球影城主题乐园，有哈利·波特魔法世界和史诗宇宙。') },
      { k: 'kennedy-space-center', q: 'Kennedy Space Center from Orlando', n: L8('Kennedy Space Center', 'Centro Espacial Kennedy', 'Centre spatial Kennedy', 'Kennedy Space Center', 'Kennedy Space Center', 'Centro Espacial Kennedy', 'ケネディ宇宙センター', '肯尼迪航天中心'),
        d: L8('NASA’s launch site on the Atlantic coast, with the Space Shuttle Atlantis on display.', 'El centro de lanzamientos de la NASA en la costa atlántica, con el transbordador Atlantis en exhibición.', 'Le site de lancement de la NASA sur la côte atlantique, avec la navette Atlantis exposée.', 'Il centro di lancio della NASA sulla costa atlantica, con lo Space Shuttle Atlantis esposto.', 'NASA-Startgelände an der Atlantikküste mit der ausgestellten Raumfähre Atlantis.', 'O centro de lançamentos da NASA na costa atlântica, com o ônibus espacial Atlantis em exposição.', '大西洋岸にあるNASAの打ち上げ基地。スペースシャトル・アトランティスが展示されています。', 'NASA 位于大西洋沿岸的发射中心，展出亚特兰蒂斯号航天飞机。') },
      { k: 'seaworld-orlando', q: 'SeaWorld Orlando', n: same('SeaWorld Orlando'),
        d: L8('Marine theme park with roller coasters and animal shows.', 'Parque temático marino con montañas rusas y espectáculos con animales.', 'Parc à thème marin avec montagnes russes et spectacles animaliers.', 'Parco a tema marino con montagne russe e spettacoli con animali.', 'Meeres-Freizeitpark mit Achterbahnen und Tiershows.', 'Parque temático marinho com montanhas-russas e shows com animais.', 'ジェットコースターと動物のショーがある海のテーマパーク。', '有过山车和动物表演的海洋主题乐园。') },
      { k: 'icon-park', q: 'ICON Park Orlando Wheel', n: same('ICON Park'),
        d: L8('Entertainment complex on International Drive with The Wheel observation wheel.', 'Complejo de ocio en International Drive con la noria The Wheel.', 'Complexe de loisirs sur International Drive avec la grande roue The Wheel.', 'Complesso di intrattenimento su International Drive con la ruota panoramica The Wheel.', 'Freizeitkomplex am International Drive mit dem Riesenrad The Wheel.', 'Complexo de entretenimento na International Drive com a roda-gigante The Wheel.', 'インターナショナル・ドライブにある娯楽施設。観覧車「ザ・ホイール」があります。', '国际大道上的娱乐综合体，有摩天轮 The Wheel。') },
      { k: 'gatorland', q: 'Gatorland Orlando', n: same('Gatorland'),
        d: L8('Classic Florida park with alligators, shows and a zip line.', 'Clásico parque de Florida con caimanes, espectáculos y tirolesa.', 'Parc floridien classique avec alligators, spectacles et tyrolienne.', 'Classico parco della Florida con alligatori, spettacoli e zipline.', 'Klassischer Florida-Park mit Alligatoren, Shows und Zipline.', 'Parque clássico da Flórida com jacarés, shows e tirolesa.', 'ワニやショー、ジップラインがあるフロリダの定番パーク。', '佛罗里达经典公园，有短吻鳄、表演和高空滑索。') }
    ],
    day: [['orlando-tampa', L8('Tampa', 'Tampa', 'Tampa', 'Tampa', 'Tampa', 'Tampa', 'タンパ', '坦帕')]],
    facts: [
      ['orlando-tampa', L8('Tampa', 'Tampa', 'Tampa', 'Tampa', 'Tampa', 'Tampa', 'タンパ', '坦帕')],
      ['orlando-west-palm-beach', L8('West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'West Palm Beach', 'ウェストパームビーチ', '西棕榈滩')],
      ['miami-orlando', L8('Miami', 'Miami', 'Miami', 'Miami', 'Miami', 'Miami', 'マイアミ', '迈阿密')],
      ['orlando-jacksonville', L8('Jacksonville', 'Jacksonville', 'Jacksonville', 'Jacksonville', 'Jacksonville', 'Jacksonville', 'ジャクソンビル', '杰克逊维尔')]
    ],
    faqExtra: L8(
      ['How far is the Kennedy Space Center from Orlando?', 'About an hour by road to the east; many tours from Orlando include transport and admission.'],
      ['¿A qué distancia está el Centro Espacial Kennedy de Orlando?', 'A cerca de una hora por carretera hacia el este; muchos tours desde Orlando incluyen el traslado y la entrada.'],
      ['À quelle distance d’Orlando se trouve le centre spatial Kennedy ?', 'À environ une heure de route vers l’est ; de nombreuses excursions depuis Orlando incluent le transport et l’entrée.'],
      ['Quanto dista il Kennedy Space Center da Orlando?', 'Circa un’ora di strada verso est; molti tour da Orlando includono trasporto e ingresso.'],
      ['Wie weit ist das Kennedy Space Center von Orlando entfernt?', 'Etwa eine Autostunde östlich; viele Touren ab Orlando schließen Transfer und Eintritt ein.'],
      ['Qual a distância do Centro Espacial Kennedy a Orlando?', 'Cerca de uma hora de estrada para o leste; muitos passeios saindo de Orlando incluem o transporte e o ingresso.'],
      ['オーランドからケネディ宇宙センターまでどのくらい？', '東へ車で約1時間です。オーランド発の送迎・入場料付きツアーも多くあります。'],
      ['肯尼迪航天中心离奥兰多多远？', '向东车程约 1 小时；很多奥兰多出发的旅游团含接送和门票。'])
  }
];
