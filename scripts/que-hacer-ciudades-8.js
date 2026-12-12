// /que-hacer/ (12-dic-2026): Viena, Berlín y Lisboa. GetYourGuide principal; Klook en franja (KLOOK_CITY: Viena 91, Berlín 103, Lisboa 308).
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;

module.exports = () => [
  {
    slug: 'vienna', kl: 91, gyg: 'Vienna', itin: '3-days-in-vienna', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Vienna', 'Viena', 'Vienne', 'Vienna', 'Wien', 'Viena', 'ウィーン', '维也纳'),
    photo: { url: px(38401702), page: 'https://www.pexels.com/photo/aerial-view-of-st-stephen-s-cathedral-vienna-38401702/',
      alt: L8('Aerial view of St Stephen’s Cathedral, Vienna', 'Vista aérea de la catedral de San Esteban, Viena', 'Vue aérienne de la cathédrale Saint-Étienne, Vienne', 'Vista aerea del Duomo di Santo Stefano, Vienna', 'Luftaufnahme des Stephansdoms, Wien', 'Vista aérea da Catedral de Santo Estêvão, Viena', '上空から見たシュテファン大聖堂（ウィーン）', '俯瞰维也纳圣斯蒂芬大教堂') },
    tldr: L8(
      'Vienna is the imperial city of Schönbrunn, the Hofburg and the Belvedere, famous for classical music and coffee houses. By train, the Wachau valley at Krems is 1 hour away, Budapest 2 h 20 min and Salzburg 2 h 25 min.',
      'Viena es la ciudad imperial de Schönbrunn, el Hofburg y el Belvedere, famosa por la música clásica y sus cafés. En tren, el valle del Wachau en Krems queda a 1 hora, Budapest a 2 h 20 min y Salzburgo a 2 h 25 min.',
      'Vienne est la ville impériale de Schönbrunn, de la Hofburg et du Belvédère, célèbre pour sa musique classique et ses cafés. En train, la vallée de la Wachau à Krems est à 1 heure, Budapest à 2 h 20 et Salzbourg à 2 h 25.',
      'Vienna è la città imperiale di Schönbrunn, della Hofburg e del Belvedere, famosa per la musica classica e i caffè. In treno, la valle della Wachau a Krems è a 1 ora, Budapest a 2 h 20 e Salisburgo a 2 h 25.',
      'Wien ist die Kaiserstadt von Schönbrunn, Hofburg und Belvedere, berühmt für klassische Musik und Kaffeehäuser. Mit dem Zug ist die Wachau bei Krems 1 Stunde entfernt, Budapest 2 h 20 und Salzburg 2 h 25.',
      'Viena é a cidade imperial de Schönbrunn, do Hofburg e do Belvedere, famosa pela música clássica e pelos cafés. De trem, o vale do Wachau em Krems fica a 1 hora, Budapeste a 2 h 20 e Salzburgo a 2 h 25.',
      'ウィーンはシェーンブルン宮殿、ホーフブルク、ベルヴェデーレ宮殿の帝都。クラシック音楽とカフェで有名です。電車でヴァッハウ渓谷のクレムスまで1時間、ブダペストまで2時間20分、ザルツブルクまで2時間25分です。',
      '维也纳是帝都，有美泉宫、霍夫堡宫和美景宫，以古典音乐和咖啡馆闻名。乘火车到瓦豪河谷的克雷姆斯 1 小时，到布达佩斯 2 小时 20 分钟，到萨尔茨堡 2 小时 25 分钟。'),
    must: [
      { k: 'schonbrunn-palace', q: 'Schonbrunn Palace', n: L8('Schönbrunn Palace', 'Palacio de Schönbrunn', 'Château de Schönbrunn', 'Castello di Schönbrunn', 'Schloss Schönbrunn', 'Palácio de Schönbrunn', 'シェーンブルン宮殿', '美泉宫'),
        d: L8('Summer residence of the Habsburgs, with state rooms, gardens and the Gloriette.', 'Residencia de verano de los Habsburgo, con salones, jardines y la Glorieta.', 'Résidence d’été des Habsbourg, avec salons d’apparat, jardins et la Gloriette.', 'Residenza estiva degli Asburgo, con sale di rappresentanza, giardini e la Gloriette.', 'Sommerresidenz der Habsburger mit Prunkräumen, Gärten und der Gloriette.', 'Residência de verão dos Habsburgo, com salões, jardins e a Gloriette.', 'ハプスブルク家の夏の離宮。豪華な部屋、庭園、グロリエッテがあります。', '哈布斯堡王朝的夏宫，有礼仪厅、花园和凯旋门。') },
      { k: 'hofburg-sisi', q: 'Hofburg Sisi Museum', n: L8('Hofburg and Sisi Museum', 'Hofburg y Museo Sisi', 'Hofburg et musée Sissi', 'Hofburg e Museo di Sissi', 'Hofburg und Sisi Museum', 'Hofburg e Museu Sisi', 'ホーフブルク宮殿とシシィ博物館', '霍夫堡宫和茜茜公主博物馆'),
        d: L8('The Habsburgs’ winter palace, with the imperial apartments and the museum of Empress Elisabeth.', 'El palacio de invierno de los Habsburgo, con los aposentos imperiales y el museo de la emperatriz Isabel.', 'Le palais d’hiver des Habsbourg, avec les appartements impériaux et le musée de l’impératrice Élisabeth.', 'Il palazzo d’inverno degli Asburgo, con gli appartamenti imperiali e il museo dell’imperatrice Elisabetta.', 'Der Winterpalast der Habsburger mit Kaiserappartements und dem Museum der Kaiserin Elisabeth.', 'O palácio de inverno dos Habsburgo, com os aposentos imperiais e o museu da imperatriz Elisabeth.', 'ハプスブルク家の冬の王宮。皇帝の居室とエリザベート皇后の博物館があります。', '哈布斯堡王朝的冬宫，有皇家寓所和伊丽莎白皇后博物馆。') },
      { k: 'st-stephens-cathedral', q: "St. Stephen's Cathedral Vienna", n: L8('St Stephen’s Cathedral', 'Catedral de San Esteban', 'Cathédrale Saint-Étienne', 'Duomo di Santo Stefano', 'Stephansdom', 'Catedral de Santo Estêvão', 'シュテファン大聖堂', '圣斯蒂芬大教堂'),
        d: L8('Gothic cathedral in the centre, with a tiled roof and towers you can climb.', 'Catedral gótica en el centro, con techo de tejas de colores y torres a las que se puede subir.', 'Cathédrale gothique au centre, au toit de tuiles colorées et aux tours accessibles.', 'Cattedrale gotica in centro, con il tetto di tegole colorate e torri da salire.', 'Gotischer Dom im Zentrum mit buntem Ziegeldach und besteigbaren Türmen.', 'Catedral gótica no centro, com telhado de azulejos coloridos e torres que podem ser visitadas.', '街の中心にあるゴシック様式の大聖堂。モザイク模様の屋根と登れる塔があります。', '市中心的哥特式大教堂，彩色瓦屋顶，可登塔。') },
      { k: 'belvedere', q: 'Belvedere Palace Klimt', n: L8('Belvedere', 'Belvedere', 'Belvédère', 'Belvedere', 'Belvedere', 'Belvedere', 'ベルヴェデーレ宮殿', '美景宫'),
        d: L8('Baroque palaces whose museum holds Klimt’s The Kiss.', 'Palacios barrocos cuyo museo guarda El beso de Klimt.', 'Palais baroques dont le musée abrite Le Baiser de Klimt.', 'Palazzi barocchi il cui museo custodisce Il bacio di Klimt.', 'Barockpaläste, deren Museum Klimts Der Kuss beherbergt.', 'Palácios barrocos cujo museu guarda O Beijo, de Klimt.', 'クリムトの「接吻」を所蔵するバロック様式の宮殿。', '巴洛克宫殿，博物馆藏有克里姆特的《吻》。') },
      { k: 'spanish-riding-school', q: 'Spanish Riding School Vienna', n: L8('Spanish Riding School', 'Escuela Española de Equitación', 'École d’équitation espagnole', 'Scuola di equitazione spagnola', 'Spanische Hofreitschule', 'Escola Espanhola de Equitação', 'スペイン乗馬学校', '西班牙皇家马术学校'),
        d: L8('Performances and training of the Lipizzaner horses inside the Hofburg.', 'Funciones y entrenamientos de los caballos lipizanos dentro del Hofburg.', 'Spectacles et entraînements des chevaux lipizzans dans la Hofburg.', 'Spettacoli e allenamenti dei cavalli lipizzani dentro la Hofburg.', 'Vorführungen und Morgenarbeit der Lipizzaner in der Hofburg.', 'Apresentações e treinos dos cavalos lipizzanos dentro do Hofburg.', 'ホーフブルク内で、リピッツァナー種の馬の公演や調教が見られます。', '在霍夫堡宫内观看利皮扎马的表演和训练。') },
      { k: 'vienna-concert', q: 'Vienna classical concert', n: L8('Classical concert', 'Concierto de música clásica', 'Concert de musique classique', 'Concerto di musica classica', 'Klassisches Konzert', 'Concerto de música clássica', 'クラシック・コンサート', '古典音乐会'),
        d: L8('Mozart and Strauss concerts in historic halls and palaces, almost every evening.', 'Conciertos de Mozart y Strauss en salas y palacios históricos, casi todas las noches.', 'Concerts Mozart et Strauss dans des salles et palais historiques, presque tous les soirs.', 'Concerti di Mozart e Strauss in sale e palazzi storici, quasi ogni sera.', 'Mozart- und Strauss-Konzerte in historischen Sälen und Palais, fast jeden Abend.', 'Concertos de Mozart e Strauss em salas e palácios históricos, quase todas as noites.', '歴史あるホールや宮殿で、ほぼ毎晩モーツァルトやシュトラウスの演奏会があります。', '几乎每晚都有在历史音乐厅和宫殿举办的莫扎特、施特劳斯音乐会。') }
    ],
    day: [
      ['vienna-krems', L8('Krems (Wachau)', 'Krems (Wachau)', 'Krems (Wachau)', 'Krems (Wachau)', 'Krems (Wachau)', 'Krems (Wachau)', 'クレムス（ヴァッハウ）', '克雷姆斯（瓦豪）')],
      ['brno-vienna', L8('Brno', 'Brno', 'Brno', 'Brno', 'Brünn', 'Brno', 'ブルノ', '布尔诺')]
    ],
    facts: [
      ['vienna-krems', L8('Krems', 'Krems', 'Krems', 'Krems', 'Krems', 'Krems', 'クレムス', '克雷姆斯')],
      ['vienna-budapest', L8('Budapest', 'Budapest', 'Budapest', 'Budapest', 'Budapest', 'Budapeste', 'ブダペスト', '布达佩斯')],
      ['vienna-salzburg', L8('Salzburg', 'Salzburgo', 'Salzbourg', 'Salisburgo', 'Salzburg', 'Salzburgo', 'ザルツブルク', '萨尔茨堡')],
      ['prague-vienna', L8('Prague', 'Praga', 'Prague', 'Praga', 'Prag', 'Praga', 'プラハ', '布拉格')]
    ],
    faqExtra: L8(
      ['Is the Schönbrunn park free?', 'Yes, the palace park is free to enter; the palace rooms and some attractions need a ticket.'],
      ['¿El parque de Schönbrunn es gratis?', 'Sí, la entrada al parque del palacio es gratuita; los salones del palacio y algunas atracciones requieren entrada.'],
      ['Le parc de Schönbrunn est-il gratuit ?', 'Oui, l’entrée du parc est gratuite ; les salles du château et certaines attractions sont payantes.'],
      ['Il parco di Schönbrunn è gratuito?', 'Sì, l’ingresso al parco è gratuito; le sale del palazzo e alcune attrazioni richiedono il biglietto.'],
      ['Ist der Schlosspark Schönbrunn kostenlos?', 'Ja, der Schlosspark ist frei zugänglich; für die Schlossräume und manche Attraktionen braucht man ein Ticket.'],
      ['O parque de Schönbrunn é gratuito?', 'Sim, a entrada no parque do palácio é gratuita; os salões do palácio e algumas atrações exigem ingresso.'],
      ['シェーンブルン宮殿の庭園は無料？', 'はい。庭園は無料で入れます。宮殿内部と一部の施設は有料です。'],
      ['美泉宫花园免费吗？', '是的，花园免费开放；宫殿内部和部分景点需购票。'])
  },
  {
    slug: 'berlin', kl: 103, gyg: 'Berlin', itin: '3-days-in-berlin', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Berlin', 'Berlín', 'Berlin', 'Berlino', 'Berlin', 'Berlim', 'ベルリン', '柏林'),
    photo: { url: px(36937027), page: 'https://www.pexels.com/photo/brandenburg-gate-and-berlin-tv-tower-view-36937027/',
      alt: L8('Brandenburg Gate and the TV Tower, Berlin', 'La Puerta de Brandeburgo y la torre de televisión, Berlín', 'La porte de Brandebourg et la tour de télévision, Berlin', 'La Porta di Brandeburgo e la torre della TV, Berlino', 'Brandenburger Tor und Fernsehturm, Berlin', 'O Portão de Brandemburgo e a torre de TV, Berlim', 'ブランデンブルク門とテレビ塔（ベルリン）', '柏林勃兰登堡门和电视塔') },
    tldr: L8(
      'Berlin is the city of the Brandenburg Gate, the Reichstag, Museum Island and what remains of the Wall. By train, Hamburg is 1 h 43 min away, Prague 3 h 47 min and Munich about 4 h 03 min.',
      'Berlín es la ciudad de la Puerta de Brandeburgo, el Reichstag, la Isla de los Museos y lo que queda del Muro. En tren, Hamburgo queda a 1 h 43 min, Praga a 3 h 47 min y Múnich a unas 4 h 03 min.',
      'Berlin est la ville de la porte de Brandebourg, du Reichstag, de l’île aux Musées et des vestiges du Mur. En train, Hambourg est à 1 h 43, Prague à 3 h 47 et Munich à environ 4 h 03.',
      'Berlino è la città della Porta di Brandeburgo, del Reichstag, dell’Isola dei Musei e di ciò che resta del Muro. In treno, Amburgo è a 1 h 43, Praga a 3 h 47 e Monaco di Baviera a circa 4 h 03.',
      'Berlin ist die Stadt des Brandenburger Tors, des Reichstags, der Museumsinsel und der Reste der Mauer. Mit dem Zug ist Hamburg 1 h 43 entfernt, Prag 3 h 47 und München etwa 4 h 03.',
      'Berlim é a cidade do Portão de Brandemburgo, do Reichstag, da Ilha dos Museus e do que resta do Muro. De trem, Hamburgo fica a 1 h 43, Praga a 3 h 47 e Munique a cerca de 4 h 03.',
      'ベルリンはブランデンブルク門、連邦議会議事堂、博物館島、ベルリンの壁の名残の街。電車でハンブルクまで1時間43分、プラハまで3時間47分、ミュンヘンまで約4時間3分です。',
      '柏林有勃兰登堡门、国会大厦、博物馆岛和柏林墙遗址。乘火车到汉堡 1 小时 43 分钟，到布拉格 3 小时 47 分钟，到慕尼黑约 4 小时 3 分钟。'),
    must: [
      { k: 'brandenburg-gate', q: 'Brandenburg Gate Berlin', n: L8('Brandenburg Gate', 'Puerta de Brandeburgo', 'Porte de Brandebourg', 'Porta di Brandeburgo', 'Brandenburger Tor', 'Portão de Brandemburgo', 'ブランデンブルク門', '勃兰登堡门'),
        d: L8('Neoclassical gate, the symbol of German reunification; a stop on most walking tours.', 'Puerta neoclásica, símbolo de la reunificación alemana; parada de casi todos los tours a pie.', 'Porte néoclassique, symbole de la réunification allemande ; étape de la plupart des visites à pied.', 'Porta neoclassica, simbolo della riunificazione tedesca; tappa di quasi tutti i tour a piedi.', 'Klassizistisches Tor, Symbol der deutschen Wiedervereinigung; Station fast jeder Stadtführung.', 'Portão neoclássico, símbolo da reunificação alemã; parada de quase todos os passeios a pé.', 'ドイツ再統一の象徴である新古典主義の門。ウォーキングツアーの定番です。', '德国统一象征的新古典主义城门，几乎所有步行游都会经过。') },
      { k: 'reichstag-dome', q: 'Reichstag dome Berlin', n: L8('Reichstag dome', 'Cúpula del Reichstag', 'Coupole du Reichstag', 'Cupola del Reichstag', 'Reichstagskuppel', 'Cúpula do Reichstag', '連邦議会議事堂のドーム', '国会大厦穹顶'),
        d: L8('Glass dome on the German parliament, with views over the city.', 'Cúpula de cristal sobre el Parlamento alemán, con vista de la ciudad.', 'Coupole de verre au sommet du Parlement allemand, avec vue sur la ville.', 'Cupola di vetro sul Parlamento tedesco, con vista sulla città.', 'Glaskuppel auf dem Bundestag mit Blick über die Stadt.', 'Cúpula de vidro sobre o Parlamento alemão, com vista da cidade.', 'ドイツ連邦議会議事堂の上のガラスのドーム。街を見渡せます。', '德国联邦议院上方的玻璃穹顶，可眺望全城。') },
      { k: 'museum-island', q: 'Museum Island Berlin Pergamon', n: L8('Museum Island', 'Isla de los Museos', 'Île aux Musées', 'Isola dei Musei', 'Museumsinsel', 'Ilha dos Museus', '博物館島', '博物馆岛'),
        d: L8('Five museums on an island in the Spree, including the Neues Museum with the bust of Nefertiti; a UNESCO World Heritage Site.', 'Cinco museos en una isla del Spree, entre ellos el Neues Museum con el busto de Nefertiti; Patrimonio de la Humanidad.', 'Cinq musées sur une île de la Spree, dont le Neues Museum et le buste de Néfertiti ; patrimoine mondial.', 'Cinque musei su un’isola della Sprea, tra cui il Neues Museum con il busto di Nefertiti; patrimonio mondiale.', 'Fünf Museen auf einer Spreeinsel, darunter das Neue Museum mit der Nofretete; UNESCO-Welterbe.', 'Cinco museus em uma ilha do rio Spree, entre eles o Neues Museum com o busto de Nefertiti; Patrimônio Mundial.', 'シュプレー川の中州にある5つの博物館。ネフェルティティの胸像がある新博物館も。世界遺産です。', '施普雷河岛上的五座博物馆，包括藏有纳芙蒂蒂胸像的新博物馆，列入世界遗产。') },
      { k: 'east-side-gallery', q: 'East Side Gallery Berlin', n: L8('East Side Gallery', 'East Side Gallery', 'East Side Gallery', 'East Side Gallery', 'East Side Gallery', 'East Side Gallery', 'イーストサイド・ギャラリー', '东边画廊'),
        d: L8('The longest surviving stretch of the Berlin Wall, covered in murals.', 'El tramo más largo que queda del Muro de Berlín, cubierto de murales.', 'Le plus long tronçon restant du mur de Berlin, couvert de fresques.', 'Il tratto più lungo rimasto del Muro di Berlino, ricoperto di murales.', 'Das längste erhaltene Stück der Berliner Mauer, voller Wandbilder.', 'O trecho mais longo que resta do Muro de Berlim, coberto de murais.', '壁画で覆われた、現存するベルリンの壁の最長区間。', '保存最长的一段柏林墙，墙上布满壁画。') },
      { k: 'berlin-wall-memorial', q: 'Berlin Wall Memorial tour', n: L8('Berlin Wall Memorial', 'Memorial del Muro de Berlín', 'Mémorial du mur de Berlin', 'Memoriale del Muro di Berlino', 'Gedenkstätte Berliner Mauer', 'Memorial do Muro de Berlim', 'ベルリンの壁記念館', '柏林墙纪念馆'),
        d: L8('Free open-air memorial on Bernauer Strasse, with a preserved section of the death strip.', 'Memorial gratuito al aire libre en la Bernauer Strasse, con un tramo conservado de la franja de la muerte.', 'Mémorial gratuit en plein air sur la Bernauer Strasse, avec une portion conservée du no man’s land.', 'Memoriale gratuito all’aperto sulla Bernauer Strasse, con un tratto conservato della striscia della morte.', 'Kostenlose Open-Air-Gedenkstätte an der Bernauer Straße mit erhaltenem Grenzstreifen.', 'Memorial gratuito ao ar livre na Bernauer Strasse, com um trecho preservado da faixa da morte.', 'ベルナウアー通りにある無料の屋外記念館。国境地帯の一部が残されています。', '位于贝尔瑙尔大街的免费露天纪念馆，保留了一段边境隔离带。') },
      { k: 'berlin-tv-tower', q: 'Berlin TV Tower', n: L8('TV Tower (Fernsehturm)', 'Torre de televisión', 'Tour de télévision', 'Torre della TV', 'Fernsehturm', 'Torre de TV', 'ベルリンテレビ塔', '柏林电视塔'),
        d: L8('The tallest structure in Germany, with an observation deck and a revolving restaurant.', 'La estructura más alta de Alemania, con mirador y restaurante giratorio.', 'La plus haute structure d’Allemagne, avec observatoire et restaurant tournant.', 'La struttura più alta della Germania, con osservatorio e ristorante girevole.', 'Das höchste Bauwerk Deutschlands mit Aussichtsplattform und Drehrestaurant.', 'A estrutura mais alta da Alemanha, com mirante e restaurante giratório.', 'ドイツで最も高い建造物。展望台と回転レストランがあります。', '德国最高的建筑，设有观景台和旋转餐厅。') }
    ],
    day: [['berlin-hamburg', L8('Hamburg', 'Hamburgo', 'Hambourg', 'Amburgo', 'Hamburg', 'Hamburgo', 'ハンブルク', '汉堡')]],
    facts: [
      ['berlin-hamburg', L8('Hamburg', 'Hamburgo', 'Hambourg', 'Amburgo', 'Hamburg', 'Hamburgo', 'ハンブルク', '汉堡')],
      ['berlin-prague', L8('Prague', 'Praga', 'Prague', 'Praga', 'Prag', 'Praga', 'プラハ', '布拉格')],
      ['munich-berlin', L8('Munich', 'Múnich', 'Munich', 'Monaco di Baviera', 'München', 'Munique', 'ミュンヘン', '慕尼黑')],
      ['frankfurt-berlin', L8('Frankfurt', 'Fráncfort', 'Francfort', 'Francoforte', 'Frankfurt', 'Frankfurt', 'フランクフルト', '法兰克福')]
    ],
    faqExtra: L8(
      ['How do you visit the Reichstag dome?', 'It is free, but you must register in advance on the German Bundestag’s website and bring ID.'],
      ['¿Cómo se visita la cúpula del Reichstag?', 'Es gratis, pero hay que registrarse con anticipación en el sitio web del Bundestag y llevar documento de identidad.'],
      ['Comment visiter la coupole du Reichstag ?', 'C’est gratuit, mais il faut s’inscrire à l’avance sur le site du Bundestag et venir avec une pièce d’identité.'],
      ['Come si visita la cupola del Reichstag?', 'È gratuita, ma bisogna registrarsi in anticipo sul sito del Bundestag e portare un documento.'],
      ['Wie besucht man die Reichstagskuppel?', 'Der Besuch ist kostenlos, erfordert aber eine vorherige Anmeldung auf der Website des Bundestages und einen Ausweis.'],
      ['Como visitar a cúpula do Reichstag?', 'É gratuito, mas é preciso se registrar com antecedência no site do Bundestag e levar documento de identidade.'],
      ['連邦議会議事堂のドームを見学するには？', '無料ですが、ドイツ連邦議会のサイトで事前登録が必要で、身分証明書を持参します。'],
      ['如何参观国会大厦穹顶？', '免费参观，但须提前在德国联邦议院网站登记，并携带身份证件。'])
  },
  {
    slug: 'lisbon', kl: 308, gyg: 'Lisbon', itin: '3-days-in-lisbon', hash: '', primary: 'gyg', cur: 'EUR',
    name: L8('Lisbon', 'Lisboa', 'Lisbonne', 'Lisbona', 'Lissabon', 'Lisboa', 'リスボン', '里斯本'),
    photo: { url: px(5819965), page: 'https://www.pexels.com/photo/yellow-tram-on-street-between-buildings-5819965/',
      alt: L8('Yellow tram in a Lisbon street', 'Tranvía amarillo en una calle de Lisboa', 'Tramway jaune dans une rue de Lisbonne', 'Tram giallo in una strada di Lisbona', 'Gelbe Straßenbahn in einer Straße in Lissabon', 'Bonde amarelo em uma rua de Lisboa', 'リスボンの通りを走る黄色い路面電車', '里斯本街头的黄色电车') },
    tldr: L8(
      'Lisbon is the city of yellow trams, the Belém Tower and the Jerónimos Monastery, fado in Alfama and day trips to Sintra. By train, Porto is 2 h 39 min away and Faro 2 h 52 min.',
      'Lisboa es la ciudad de los tranvías amarillos, la Torre de Belém y el Monasterio de los Jerónimos, el fado en Alfama y las excursiones a Sintra. En tren, Oporto queda a 2 h 39 min y Faro a 2 h 52 min.',
      'Lisbonne est la ville des tramways jaunes, de la tour de Belém et du monastère des Hiéronymites, du fado dans l’Alfama et des excursions à Sintra. En train, Porto est à 2 h 39 et Faro à 2 h 52.',
      'Lisbona è la città dei tram gialli, della Torre di Belém e del Monastero dei Geronimi, del fado nell’Alfama e delle gite a Sintra. In treno, Porto è a 2 h 39 e Faro a 2 h 52.',
      'Lissabon ist die Stadt der gelben Straßenbahnen, des Turms von Belém und des Hieronymus-Klosters, des Fado in der Alfama und der Ausflüge nach Sintra. Mit dem Zug ist Porto 2 h 39 entfernt, Faro 2 h 52.',
      'Lisboa é a cidade dos bondes amarelos, da Torre de Belém e do Mosteiro dos Jerónimos, do fado em Alfama e dos passeios a Sintra. De trem, o Porto fica a 2 h 39 e Faro a 2 h 52.',
      'リスボンは黄色い路面電車、ベレンの塔、ジェロニモス修道院、アルファマのファド、シントラへの日帰り旅の街。電車でポルトまで2時間39分、ファロまで2時間52分です。',
      '里斯本有黄色电车、贝伦塔和热罗尼莫斯修道院，阿尔法玛区的法朵，还可去辛特拉一日游。乘火车到波尔图 2 小时 39 分钟，到法鲁 2 小时 52 分钟。'),
    must: [
      { k: 'belem-jeronimos', q: 'Belem Tower Jeronimos Monastery', n: L8('Belém Tower and Jerónimos Monastery', 'Torre de Belém y Monasterio de los Jerónimos', 'Tour de Belém et monastère des Hiéronymites', 'Torre di Belém e Monastero dei Geronimi', 'Turm von Belém und Hieronymus-Kloster', 'Torre de Belém e Mosteiro dos Jerónimos', 'ベレンの塔とジェロニモス修道院', '贝伦塔和热罗尼莫斯修道院'),
        d: L8('Two Manueline monuments of the Age of Discovery on the Tagus; a UNESCO World Heritage Site.', 'Dos monumentos manuelinos de la época de los descubrimientos junto al Tajo; Patrimonio de la Humanidad.', 'Deux monuments manuélins de l’époque des Grandes Découvertes, au bord du Tage ; patrimoine mondial.', 'Due monumenti manuelini dell’epoca delle scoperte sul Tago; patrimonio mondiale.', 'Zwei manuelinische Bauwerke aus der Zeit der Entdeckungen am Tejo; UNESCO-Welterbe.', 'Dois monumentos manuelinos da era dos Descobrimentos às margens do Tejo; Patrimônio Mundial.', 'テージョ川沿いに立つ大航海時代のマヌエル様式の建築。世界遺産です。', '特茹河畔大航海时代的曼努埃尔式建筑，列入世界遗产。') },
      { k: 'tram-28', q: 'Lisbon tram 28 tour', n: L8('Tram 28', 'Tranvía 28', 'Tramway 28', 'Tram 28', 'Straßenbahn 28', 'Elétrico 28', '28番線の路面電車', '28 路电车'),
        d: L8('Historic tram line that climbs through Graça, Alfama and Baixa.', 'Línea histórica de tranvía que sube por Graça, Alfama y la Baixa.', 'Ligne de tramway historique qui grimpe par Graça, l’Alfama et la Baixa.', 'Storica linea tranviaria che sale per Graça, Alfama e Baixa.', 'Historische Straßenbahnlinie durch Graça, Alfama und Baixa.', 'Linha histórica de bonde que sobe por Graça, Alfama e Baixa.', 'グラサ、アルファマ、バイシャを上り下りする歴史ある路面電車。', '穿行格拉萨、阿尔法玛和下城区的历史电车线路。') },
      { k: 'alfama-sao-jorge', q: 'Alfama Sao Jorge Castle', n: L8('Alfama and São Jorge Castle', 'Alfama y Castillo de San Jorge', 'Alfama et château Saint-Georges', 'Alfama e Castello di San Giorgio', 'Alfama und Burg São Jorge', 'Alfama e Castelo de São Jorge', 'アルファマとサン・ジョルジェ城', '阿尔法玛和圣乔治城堡'),
        d: L8('The oldest district, with steep lanes, viewpoints and the castle on top.', 'El barrio más antiguo, con callejuelas empinadas, miradores y el castillo en lo alto.', 'Le plus vieux quartier, avec ruelles escarpées, belvédères et le château au sommet.', 'Il quartiere più antico, con vicoli ripidi, belvedere e il castello in cima.', 'Das älteste Viertel mit steilen Gassen, Aussichtspunkten und der Burg oben.', 'O bairro mais antigo, com ruelas íngremes, miradouros e o castelo no alto.', '坂道の路地と展望台が続く最古の地区。丘の上に城があります。', '最古老的城区，坡道小巷、观景台遍布，山顶是城堡。') },
      { k: 'sintra-pena', q: 'Sintra Pena Palace day trip', n: L8('Sintra and Pena Palace', 'Sintra y Palacio da Pena', 'Sintra et palais de Pena', 'Sintra e Palazzo da Pena', 'Sintra und Pena-Palast', 'Sintra e Palácio da Pena', 'シントラとペーナ宮殿', '辛特拉和佩纳宫'),
        d: L8('Hilltop palaces and gardens, a classic day trip by train from Rossio station.', 'Palacios y jardines en las colinas, una excursión clásica en tren desde la estación de Rossio.', 'Palais et jardins perchés, excursion classique en train depuis la gare du Rossio.', 'Palazzi e giardini in collina, classica gita in treno dalla stazione di Rossio.', 'Paläste und Gärten auf den Hügeln, ein klassischer Tagesausflug mit dem Zug ab Rossio.', 'Palácios e jardins nas colinas, um passeio clássico de trem a partir da estação do Rossio.', '丘の上の宮殿と庭園。ロシオ駅から電車で行く日帰り旅の定番です。', '山顶的宫殿和花园，从罗西奥车站乘火车即可一日游。') },
      { k: 'oceanario', q: 'Oceanario de Lisboa', n: L8('Lisbon Oceanarium', 'Oceanario de Lisboa', 'Océanarium de Lisbonne', 'Oceanario di Lisbona', 'Ozeanarium Lissabon', 'Oceanário de Lisboa', 'リスボン海洋水族館', '里斯本海洋馆'),
        d: L8('One of Europe’s largest aquariums, in the Parque das Nações district.', 'Uno de los acuarios más grandes de Europa, en el barrio del Parque das Nações.', 'L’un des plus grands aquariums d’Europe, dans le quartier du Parque das Nações.', 'Uno dei più grandi acquari d’Europa, nel quartiere del Parque das Nações.', 'Eines der größten Aquarien Europas im Viertel Parque das Nações.', 'Um dos maiores aquários da Europa, no bairro do Parque das Nações.', 'パルケ・ダス・ナソンエス地区にある、ヨーロッパ最大級の水族館。', '欧洲最大的水族馆之一，位于万国公园区。') },
      { k: 'fado-show', q: 'Fado show Lisbon', n: L8('Fado show', 'Espectáculo de fado', 'Spectacle de fado', 'Spettacolo di fado', 'Fado-Abend', 'Show de fado', 'ファド・ショー', '法朵表演'),
        d: L8('Portugal’s traditional song, heard live in the small houses of Alfama and Bairro Alto.', 'La canción tradicional portuguesa, en vivo en las pequeñas casas de Alfama y el Bairro Alto.', 'Le chant traditionnel portugais, en direct dans les petites maisons de l’Alfama et du Bairro Alto.', 'Il canto tradizionale portoghese, dal vivo nei piccoli locali dell’Alfama e del Bairro Alto.', 'Portugals traditioneller Gesang, live in den kleinen Lokalen der Alfama und des Bairro Alto.', 'A canção tradicional portuguesa, ao vivo nas pequenas casas de Alfama e do Bairro Alto.', 'ポルトガルの伝統歌謡。アルファマやバイロ・アルトの小さな店で生演奏が聴けます。', '葡萄牙传统歌曲，可在阿尔法玛和上城区的小酒馆现场聆听。') }
    ],
    day: [],
    facts: [
      ['lisbon-porto', L8('Porto', 'Oporto', 'Porto', 'Porto', 'Porto', 'Porto', 'ポルト', '波尔图')],
      ['lisbon-faro', L8('Faro', 'Faro', 'Faro', 'Faro', 'Faro', 'Faro', 'ファロ', '法鲁')]
    ],
    faqExtra: L8(
      ['How do you get to Sintra from Lisbon?', 'By train from Rossio station to Sintra; many tours also include transport and palace tickets.'],
      ['¿Cómo ir a Sintra desde Lisboa?', 'En tren desde la estación de Rossio hasta Sintra; muchos tours incluyen también el traslado y las entradas a los palacios.'],
      ['Comment aller à Sintra depuis Lisbonne ?', 'En train depuis la gare du Rossio jusqu’à Sintra ; de nombreuses visites incluent aussi le transport et les billets des palais.'],
      ['Come arrivare a Sintra da Lisbona?', 'In treno dalla stazione di Rossio fino a Sintra; molti tour includono anche il trasporto e i biglietti dei palazzi.'],
      ['Wie kommt man von Lissabon nach Sintra?', 'Mit dem Zug vom Bahnhof Rossio nach Sintra; viele Touren schließen auch Transfer und Palasttickets ein.'],
      ['Como ir a Sintra saindo de Lisboa?', 'De trem a partir da estação do Rossio até Sintra; muitos passeios também incluem o transporte e os ingressos dos palácios.'],
      ['リスボンからシントラへの行き方は？', 'ロシオ駅から電車でシントラへ。送迎と宮殿の入場券付きのツアーも多くあります。'],
      ['从里斯本怎么去辛特拉？', '从罗西奥车站乘火车到辛特拉；很多旅游团也包含接送和宫殿门票。'])
  }
];
