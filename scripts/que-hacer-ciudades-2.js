// Ciudades de /que-hacer/ (segunda tanda, 12-dic-2026): Hiroshima y Sapporo.
// kl = número de ciudad de Klook, verificado cargando su widget el 12-dic-2026 (Hiroshima 24323, Sapporo 133938).
// Tiempos de tren: assets/data/route-data.json. Sin precios ni datos que no se puedan comprobar.
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });
const same = (x) => L8(x, x, x, x, x, x, x, x);

module.exports = (dur) => [
  {
    slug: 'hiroshima', kl: 24323, gyg: 'Hiroshima', itin: '3-days-in-hiroshima',
    name: L8('Hiroshima', 'Hiroshima', 'Hiroshima', 'Hiroshima', 'Hiroshima', 'Hiroshima', '広島', '广岛'),
    photo: { url: 'https://images.pexels.com/photos/3011700/pexels-photo-3011700.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', page: 'https://www.pexels.com/photo/women-walking-on-the-road-in-their-traditional-wear-3011700/',
      alt: L8('Women in traditional dress walking in Hiroshima', 'Mujeres con ropa tradicional caminando en Hiroshima', 'Femmes en tenue traditionnelle à Hiroshima', 'Donne in abiti tradizionali a Hiroshima', 'Frauen in traditioneller Kleidung in Hiroshima', 'Mulheres com roupas tradicionais em Hiroshima', '和装で歩く女性たち（広島）', '身穿传统服饰的女子（广岛）') },
    tldr: L8(
      'Hiroshima combines its history, with the Peace Memorial Park and the Atomic Bomb Dome (a UNESCO World Heritage Site), with the island of Miyajima and its torii in the sea, and its own style of okonomiyaki. By Shinkansen, Osaka is 1 h 20 min away and Fukuoka about an hour.',
      'Hiroshima combina su historia, con el Parque Conmemorativo de la Paz y la Cúpula de la Bomba Atómica (Patrimonio de la Humanidad de la UNESCO), con la isla de Miyajima y su torii en el mar, y su propio estilo de okonomiyaki. En Shinkansen, Osaka queda a 1 h 20 min y Fukuoka a una hora.',
      'Hiroshima associe son histoire, avec le parc du Mémorial de la Paix et le Dôme de Genbaku (patrimoine mondial de l’UNESCO), à l’île de Miyajima et son torii dans la mer, ainsi qu’à son propre okonomiyaki. En Shinkansen, Osaka est à 1 h 20 et Fukuoka à environ une heure.',
      'Hiroshima unisce la sua storia, con il Parco del Memoriale della Pace e la Cupola della Bomba Atomica (patrimonio mondiale UNESCO), all’isola di Miyajima con il suo torii nel mare e al suo stile di okonomiyaki. In Shinkansen, Osaka è a 1 h 20 e Fukuoka a circa un’ora.',
      'Hiroshima verbindet seine Geschichte, mit dem Friedenspark und der Atombombenkuppel (UNESCO-Welterbe), mit der Insel Miyajima und ihrem Torii im Meer sowie einem eigenen Okonomiyaki-Stil. Mit dem Shinkansen ist Osaka 1 h 20 entfernt und Fukuoka etwa eine Stunde.',
      'Hiroshima combina sua história, com o Parque Memorial da Paz e a Cúpula da Bomba Atômica (Patrimônio Mundial da UNESCO), com a ilha de Miyajima e seu torii no mar, e seu próprio estilo de okonomiyaki. De Shinkansen, Osaka fica a 1 h 20 e Fukuoka a cerca de uma hora.',
      '広島は、平和記念公園と原爆ドーム（世界遺産）に象徴される歴史と、海に立つ大鳥居の宮島、そして広島風お好み焼きの街です。新幹線で大阪まで1時間20分、博多まで約1時間です。',
      '广岛既有和平纪念公园和原爆圆顶（世界遗产）所承载的历史，也有海上鸟居所在的宫岛，还有广岛风味的御好烧。乘新干线到大阪 1 小时 20 分钟，到福冈约 1 小时。'),
    must: [
      { k: 'hiroshima-peace-memorial-museum', n: L8('Peace Memorial Park and Museum', 'Parque y Museo Conmemorativo de la Paz', 'Parc et musée du Mémorial de la Paix', 'Parco e Museo del Memoriale della Pace', 'Friedenspark und Friedensmuseum', 'Parque e Museu Memorial da Paz', '平和記念公園・平和記念資料館', '和平纪念公园和资料馆'),
        d: L8('Memorial park with the Atomic Bomb Dome, a UNESCO World Heritage Site, and the museum about 6 August 1945.', 'Parque memorial con la Cúpula de la Bomba Atómica, Patrimonio de la Humanidad, y el museo sobre el 6 de agosto de 1945.', 'Parc mémorial avec le Dôme de Genbaku, patrimoine mondial, et le musée consacré au 6 août 1945.', 'Parco memoriale con la Cupola della Bomba Atomica, patrimonio mondiale, e il museo sul 6 agosto 1945.', 'Gedenkpark mit der Atombombenkuppel (UNESCO-Welterbe) und dem Museum zum 6. August 1945.', 'Parque memorial com a Cúpula da Bomba Atômica, Patrimônio Mundial, e o museu sobre 6 de agosto de 1945.', '世界遺産の原爆ドームと、1945年8月6日を伝える資料館がある公園。', '园内有世界遗产原爆圆顶，以及讲述 1945 年 8 月 6 日的资料馆。') },
      { k: 'miyajima', n: L8('Miyajima (Itsukushima Shrine)', 'Miyajima (santuario de Itsukushima)', 'Miyajima (sanctuaire d’Itsukushima)', 'Miyajima (santuario di Itsukushima)', 'Miyajima (Itsukushima-Schrein)', 'Miyajima (santuário de Itsukushima)', '宮島（厳島神社）', '宫岛（严岛神社）'),
        d: L8('Island with a shrine and a great torii that seems to float at high tide; a UNESCO World Heritage Site.', 'Isla con un santuario y un gran torii que parece flotar con la marea alta; Patrimonio de la Humanidad.', 'Île avec un sanctuaire et un grand torii qui semble flotter à marée haute ; patrimoine mondial.', 'Isola con un santuario e un grande torii che sembra galleggiare con l’alta marea; patrimonio mondiale.', 'Insel mit einem Schrein und einem großen Torii, das bei Flut zu schweben scheint; UNESCO-Welterbe.', 'Ilha com um santuário e um grande torii que parece flutuar na maré alta; Patrimônio Mundial.', '満潮時に海に浮かぶように見える大鳥居と神社の島。世界遺産です。', '岛上的神社和大鸟居在涨潮时仿佛漂浮在海上，列入世界遗产。') },
      { k: 'mount-misen', n: L8('Mount Misen', 'Monte Misen', 'Mont Misen', 'Monte Misen', 'Berg Misen', 'Monte Misen', '弥山', '弥山'),
        d: L8('The highest peak on Miyajima, reached by ropeway, with views over the Seto Inland Sea.', 'La cima más alta de Miyajima, con teleférico y vista al mar interior de Seto.', 'Le sommet de Miyajima, accessible en téléphérique, avec vue sur la mer intérieure de Seto.', 'La vetta più alta di Miyajima, raggiungibile in funivia, con vista sul mare interno di Seto.', 'Der höchste Gipfel auf Miyajima, per Seilbahn erreichbar, mit Blick auf die Seto-Inlandsee.', 'O pico mais alto de Miyajima, com teleférico e vista para o mar interior de Seto.', 'ロープウェーで登れる宮島の最高峰。瀬戸内海を一望できます。', '宫岛最高峰，可乘缆车上山，远眺濑户内海。') },
      { k: 'hiroshima-castle', n: L8('Hiroshima Castle', 'Castillo de Hiroshima', 'Château de Hiroshima', 'Castello di Hiroshima', 'Burg Hiroshima', 'Castelo de Hiroshima', '広島城', '广岛城'),
        d: L8('Castle rebuilt after the war, surrounded by moats in the city centre.', 'Castillo reconstruido tras la guerra, rodeado de fosos en el centro de la ciudad.', 'Château reconstruit après la guerre, entouré de douves au centre-ville.', 'Castello ricostruito dopo la guerra, circondato da fossati in centro.', 'Nach dem Krieg wiederaufgebaute Burg, von Wassergräben umgeben, im Zentrum.', 'Castelo reconstruído após a guerra, cercado por fossos no centro da cidade.', '戦後に再建された城。市の中心で堀に囲まれています。', '战后重建的城堡，位于市中心，四周环绕护城河。') },
      { k: 'shukkeien', n: L8('Shukkeien Garden', 'Jardín Shukkeien', 'Jardin Shukkeien', 'Giardino Shukkeien', 'Shukkeien-Garten', 'Jardim Shukkeien', '縮景園', '缩景园'),
        d: L8('Japanese landscape garden from the 17th century, with a pond and tea houses.', 'Jardín japonés del siglo XVII, con estanque y casas de té.', 'Jardin japonais du XVIIe siècle, avec étang et maisons de thé.', 'Giardino giapponese del XVII secolo, con stagno e case da tè.', 'Japanischer Landschaftsgarten aus dem 17. Jahrhundert mit Teich und Teehäusern.', 'Jardim japonês do século XVII, com lago e casas de chá.', '池と茶室がある17世紀の日本庭園。', '17 世纪的日式庭园，有池塘和茶室。') },
      { k: 'okonomimura', n: L8('Okonomimura', 'Okonomimura', 'Okonomimura', 'Okonomimura', 'Okonomimura', 'Okonomimura', 'お好み村', '御好村'),
        d: L8('Building with floors full of stalls serving Hiroshima-style okonomiyaki.', 'Edificio con pisos llenos de puestos de okonomiyaki al estilo de Hiroshima.', 'Immeuble aux étages remplis de comptoirs d’okonomiyaki à la mode de Hiroshima.', 'Edificio con piani pieni di banchi di okonomiyaki in stile Hiroshima.', 'Gebäude mit Etagen voller Stände für Okonomiyaki nach Hiroshima-Art.', 'Prédio com andares cheios de balcões de okonomiyaki ao estilo de Hiroshima.', '広島風お好み焼きの店が集まるビル。', '整栋楼里都是广岛风味御好烧的小店。') }
    ],
    day: [
      ['hiroshima-fukuyama', L8('Fukuyama', 'Fukuyama', 'Fukuyama', 'Fukuyama', 'Fukuyama', 'Fukuyama', '福山', '福山')],
      ['hiroshima-onomichi', L8('Onomichi', 'Onomichi', 'Onomichi', 'Onomichi', 'Onomichi', 'Onomichi', '尾道', '尾道')],
      ['hiroshima-okayama', L8('Okayama', 'Okayama', 'Okayama', 'Okayama', 'Okayama', 'Okayama', '岡山', '冈山')],
      ['hiroshima-himeji', L8('Himeji', 'Himeji', 'Himeji', 'Himeji', 'Himeji', 'Himeji', '姫路', '姬路')]
    ],
    facts: [
      ['hiroshima-okayama', L8('Okayama', 'Okayama', 'Okayama', 'Okayama', 'Okayama', 'Okayama', '岡山', '冈山')],
      ['hiroshima-fukuoka', L8('Fukuoka', 'Fukuoka', 'Fukuoka', 'Fukuoka', 'Fukuoka', 'Fukuoka', '博多', '福冈')],
      ['osaka-hiroshima', L8('Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', '大阪', '大阪')],
      ['kyoto-hiroshima', L8('Kyoto', 'Kioto', 'Kyoto', 'Kyoto', 'Kyoto', 'Kyoto', '京都', '京都')]
    ],
    faq: (lg, m) => {
      const d = (k) => dur(m[k], lg), os = d('osaka-hiroshima'), ky = d('kyoto-hiroshima'), fu = d('hiroshima-fukuoka');
      return {
        en: [['How long is the Shinkansen from Osaka to Hiroshima?', `About ${os} on the fastest Shinkansen.`], ['How long is the Shinkansen from Kyoto to Hiroshima?', `About ${ky}.`], ['How long is the train from Hiroshima to Fukuoka?', `About ${fu} by Shinkansen.`], ['How do you get to Miyajima from Hiroshima?', 'By train to Miyajimaguchi station, then a short ferry ride to the island.']],
        es: [['¿Cuánto tarda el Shinkansen de Osaka a Hiroshima?', `Alrededor de ${os} en el Shinkansen más rápido.`], ['¿Cuánto tarda el Shinkansen de Kioto a Hiroshima?', `Alrededor de ${ky}.`], ['¿Cuánto tarda el tren de Hiroshima a Fukuoka?', `Alrededor de ${fu} en Shinkansen.`], ['¿Cómo ir a Miyajima desde Hiroshima?', 'En tren hasta la estación de Miyajimaguchi y después un trayecto corto en ferri hasta la isla.']],
        fr: [['Combien de temps dure le Shinkansen d’Osaka à Hiroshima ?', `Environ ${os} avec le Shinkansen le plus rapide.`], ['Combien de temps dure le Shinkansen de Kyoto à Hiroshima ?', `Environ ${ky}.`], ['Combien de temps dure le train de Hiroshima à Fukuoka ?', `Environ ${fu} en Shinkansen.`], ['Comment aller à Miyajima depuis Hiroshima ?', 'En train jusqu’à la gare de Miyajimaguchi, puis une courte traversée en ferry jusqu’à l’île.']],
        it: [['Quanto dura lo Shinkansen da Osaka a Hiroshima?', `Circa ${os} con lo Shinkansen più veloce.`], ['Quanto dura lo Shinkansen da Kyoto a Hiroshima?', `Circa ${ky}.`], ['Quanto dura il treno da Hiroshima a Fukuoka?', `Circa ${fu} in Shinkansen.`], ['Come arrivare a Miyajima da Hiroshima?', 'In treno fino alla stazione di Miyajimaguchi, poi un breve tragitto in traghetto fino all’isola.']],
        de: [['Wie lange fährt der Shinkansen von Osaka nach Hiroshima?', `Etwa ${os} mit dem schnellsten Shinkansen.`], ['Wie lange fährt der Shinkansen von Kyoto nach Hiroshima?', `Etwa ${ky}.`], ['Wie lange fährt der Zug von Hiroshima nach Fukuoka?', `Etwa ${fu} mit dem Shinkansen.`], ['Wie kommt man von Hiroshima nach Miyajima?', 'Mit dem Zug bis zum Bahnhof Miyajimaguchi und dann mit einer kurzen Fährfahrt auf die Insel.']],
        pt: [['Quanto tempo leva o Shinkansen de Osaka a Hiroshima?', `Cerca de ${os} no Shinkansen mais rápido.`], ['Quanto tempo leva o Shinkansen de Kyoto a Hiroshima?', `Cerca de ${ky}.`], ['Quanto tempo leva o trem de Hiroshima a Fukuoka?', `Cerca de ${fu} de Shinkansen.`], ['Como ir a Miyajima a partir de Hiroshima?', 'De trem até a estação de Miyajimaguchi e depois uma curta travessia de balsa até a ilha.']],
        ja: [['大阪から広島まで新幹線でどのくらい？', `最速の新幹線で約${os}です。`], ['京都から広島まで新幹線でどのくらい？', `約${ky}です。`], ['広島から博多まで電車でどのくらい？', `新幹線で約${fu}です。`], ['広島から宮島への行き方は？', '電車で宮島口駅まで行き、フェリーで島へ渡ります。']],
        zh: [['从大阪到广岛坐新干线要多久？', `最快的新干线约 ${os}。`], ['从京都到广岛坐新干线要多久？', `约 ${ky}。`], ['从广岛到福冈坐火车要多久？', `乘新干线约 ${fu}。`], ['从广岛怎么去宫岛？', '乘火车到宫岛口站，再坐一小段渡轮上岛。']]
      }[lg];
    }
  },
  {
    slug: 'sapporo', kl: 133938, gyg: 'Sapporo', itin: '3-days-in-sapporo',
    name: L8('Sapporo', 'Sapporo', 'Sapporo', 'Sapporo', 'Sapporo', 'Sapporo', '札幌', '札幌'),
    photo: { url: 'https://images.pexels.com/photos/36699545/pexels-photo-36699545.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', page: 'https://www.pexels.com/photo/sapporo-tv-tower-in-odori-park-springtime-view-36699545/',
      alt: L8('Sapporo TV Tower in Odori Park', 'Torre de televisión de Sapporo en el parque Odori', 'Tour de télévision de Sapporo dans le parc Odori', 'Torre della TV di Sapporo nel parco Odori', 'Fernsehturm Sapporo im Odori-Park', 'Torre de TV de Sapporo no parque Odori', '大通公園のさっぽろテレビ塔', '大通公园的札幌电视塔') },
    tldr: L8(
      'Sapporo, the capital of Hokkaido, is known for the Snow Festival in February, Odori Park, its ramen and the Sapporo Beer Museum. New Chitose Airport is 33 minutes away by train and the port of Otaru 34 minutes.',
      'Sapporo, la capital de Hokkaido, es conocida por el Festival de la Nieve de febrero, el parque Odori, su ramen y el Museo de la Cerveza Sapporo. El aeropuerto de New Chitose queda a 33 minutos en tren y el puerto de Otaru a 34 minutos.',
      'Sapporo, capitale de Hokkaido, est connue pour son Festival de la neige en février, le parc Odori, ses ramen et le musée de la bière Sapporo. L’aéroport de New Chitose est à 33 minutes en train et le port d’Otaru à 34 minutes.',
      'Sapporo, capoluogo dell’Hokkaido, è nota per il Festival della neve di febbraio, il parco Odori, il ramen e il Museo della birra Sapporo. L’aeroporto di New Chitose è a 33 minuti di treno e il porto di Otaru a 34 minuti.',
      'Sapporo, die Hauptstadt Hokkaidos, ist bekannt für das Schneefestival im Februar, den Odori-Park, Ramen und das Sapporo-Biermuseum. Der Flughafen New Chitose ist mit dem Zug 33 Minuten entfernt, der Hafen Otaru 34 Minuten.',
      'Sapporo, capital de Hokkaido, é conhecida pelo Festival da Neve em fevereiro, pelo parque Odori, pelo ramen e pelo Museu da Cerveja Sapporo. O aeroporto de New Chitose fica a 33 minutos de trem e o porto de Otaru a 34 minutos.',
      '北海道の中心都市・札幌は、2月のさっぽろ雪まつり、大通公園、ラーメン、サッポロビール博物館で知られています。新千歳空港へは電車で33分、小樽へは34分です。',
      '札幌是北海道首府，以二月的札幌冰雪节、大通公园、拉面和札幌啤酒博物馆闻名。乘火车到新千岁机场 33 分钟，到小樽港 34 分钟。'),
    must: [
      { k: 'sapporo-snow-festival', n: L8('Sapporo Snow Festival', 'Festival de la Nieve de Sapporo', 'Festival de la neige de Sapporo', 'Festival della neve di Sapporo', 'Schneefestival Sapporo', 'Festival da Neve de Sapporo', 'さっぽろ雪まつり', '札幌冰雪节'),
        d: L8('Snow and ice sculptures in Odori Park and other venues, every year in early February.', 'Esculturas de nieve y hielo en el parque Odori y otras sedes, cada año a principios de febrero.', 'Sculptures de neige et de glace au parc Odori et sur d’autres sites, chaque année début février.', 'Sculture di neve e ghiaccio nel parco Odori e in altre sedi, ogni anno a inizio febbraio.', 'Schnee- und Eisskulpturen im Odori-Park und an weiteren Orten, jedes Jahr Anfang Februar.', 'Esculturas de neve e gelo no parque Odori e em outros locais, todo ano no início de fevereiro.', '毎年2月上旬、大通公園などに雪と氷の像が並びます。', '每年二月上旬，大通公园等会场摆满冰雪雕塑。') },
      { k: 'sapporo-tv-tower', n: L8('Odori Park and TV Tower', 'Parque Odori y torre de televisión', 'Parc Odori et tour de télévision', 'Parco Odori e torre della TV', 'Odori-Park und Fernsehturm', 'Parque Odori e torre de TV', '大通公園・さっぽろテレビ塔', '大通公园和札幌电视塔'),
        d: L8('Long park through the city centre, with the TV Tower observation deck at one end.', 'Parque largo que cruza el centro, con el mirador de la torre de televisión en un extremo.', 'Long parc qui traverse le centre, avec l’observatoire de la tour de télévision à une extrémité.', 'Lungo parco che attraversa il centro, con l’osservatorio della torre della TV a un’estremità.', 'Langer Park quer durch das Zentrum, an einem Ende die Aussichtsplattform des Fernsehturms.', 'Parque comprido que atravessa o centro, com o mirante da torre de TV em uma das pontas.', '街の中心を東西に延びる公園。東端にテレビ塔の展望台があります。', '横贯市中心的长条公园，一端是电视塔观景台。') },
      { k: 'mount-moiwa', n: L8('Mount Moiwa', 'Monte Moiwa', 'Mont Moiwa', 'Monte Moiwa', 'Berg Moiwa', 'Monte Moiwa', '藻岩山', '藻岩山'),
        d: L8('Ropeway to a summit with a view over the whole city, popular at night.', 'Teleférico hasta una cima con vista de toda la ciudad, muy buscado de noche.', 'Téléphérique jusqu’à un sommet avec vue sur toute la ville, prisé la nuit.', 'Funivia fino a una vetta con vista su tutta la città, molto amata di notte.', 'Seilbahn auf einen Gipfel mit Blick über die ganze Stadt, besonders beliebt abends.', 'Teleférico até um cume com vista de toda a cidade, muito procurado à noite.', 'ロープウェイで登る山頂から街を一望。夜景が人気です。', '乘缆车登顶可俯瞰全城，夜景尤其受欢迎。') },
      { k: 'sapporo-beer-museum', n: L8('Sapporo Beer Museum', 'Museo de la Cerveza Sapporo', 'Musée de la bière Sapporo', 'Museo della birra Sapporo', 'Sapporo-Biermuseum', 'Museu da Cerveja Sapporo', 'サッポロビール博物館', '札幌啤酒博物馆'),
        d: L8('Museum in a historic red-brick building about the history of beer in Japan.', 'Museo en un edificio histórico de ladrillo rojo sobre la historia de la cerveza en Japón.', 'Musée dans un bâtiment historique en brique rouge sur l’histoire de la bière au Japon.', 'Museo in un edificio storico in mattoni rossi sulla storia della birra in Giappone.', 'Museum in einem historischen Backsteinbau über die Geschichte des Biers in Japan.', 'Museu em um prédio histórico de tijolos vermelhos sobre a história da cerveja no Japão.', '赤れんがの歴史的建物で、日本のビールの歴史を紹介する博物館。', '位于历史红砖建筑内，介绍日本啤酒历史的博物馆。') },
      { k: 'shiroi-koibito-park', n: L8('Shiroi Koibito Park', 'Shiroi Koibito Park', 'Shiroi Koibito Park', 'Shiroi Koibito Park', 'Shiroi Koibito Park', 'Shiroi Koibito Park', '白い恋人パーク', '白色恋人公园'),
        d: L8('Theme park of the famous Hokkaido cookie, with a factory you can visit.', 'Parque temático de la famosa galleta de Hokkaido, con una fábrica que se puede visitar.', 'Parc à thème du célèbre biscuit de Hokkaido, avec une usine qui se visite.', 'Parco a tema del famoso biscotto dell’Hokkaido, con una fabbrica visitabile.', 'Themenpark des berühmten Hokkaido-Kekses mit besichtigbarer Fabrik.', 'Parque temático do famoso biscoito de Hokkaido, com uma fábrica que pode ser visitada.', '北海道の銘菓「白い恋人」のテーマパーク。工場見学ができます。', '北海道名点“白色恋人”的主题公园，可参观工厂。') },
      { k: 'susukino', n: L8('Susukino', 'Susukino', 'Susukino', 'Susukino', 'Susukino', 'Susukino', 'すすきの', '薄野'),
        d: L8('Nightlife district with Ramen Yokocho, an alley of small ramen shops.', 'Barrio nocturno con el Ramen Yokocho, un callejón de pequeños locales de ramen.', 'Quartier de la vie nocturne avec le Ramen Yokocho, une ruelle de petites échoppes de ramen.', 'Quartiere della vita notturna con il Ramen Yokocho, un vicolo di piccoli locali di ramen.', 'Ausgehviertel mit dem Ramen Yokocho, einer Gasse kleiner Ramen-Lokale.', 'Bairro da vida noturna com o Ramen Yokocho, um beco de pequenas casas de ramen.', '小さなラーメン店が並ぶ「ラーメン横丁」がある繁華街。', '夜生活街区，有小拉面店林立的“拉面横丁”。') }
    ],
    day: [
      ['sapporo-otaru', L8('Otaru', 'Otaru', 'Otaru', 'Otaru', 'Otaru', 'Otaru', '小樽', '小樽')],
      ['sapporo-noboribetsu', L8('Noboribetsu', 'Noboribetsu', 'Noboribetsu', 'Noboribetsu', 'Noboribetsu', 'Noboribetsu', '登別', '登别')],
      ['sapporo-asahikawa', L8('Asahikawa', 'Asahikawa', 'Asahikawa', 'Asahikawa', 'Asahikawa', 'Asahikawa', '旭川', '旭川')],
      ['sapporo-tomakomai', L8('Tomakomai', 'Tomakomai', 'Tomakomai', 'Tomakomai', 'Tomakomai', 'Tomakomai', '苫小牧', '苫小牧')]
    ],
    facts: [
      ['sapporo-new-chitose-airport', L8('New Chitose Airport', 'el aeropuerto de New Chitose', 'l’aéroport de New Chitose', 'l’aeroporto di New Chitose', 'Flughafen New Chitose', 'o aeroporto de New Chitose', '新千歳空港', '新千岁机场')],
      ['sapporo-otaru', L8('Otaru', 'Otaru', 'Otaru', 'Otaru', 'Otaru', 'Otaru', '小樽', '小樽')],
      ['sapporo-noboribetsu', L8('Noboribetsu', 'Noboribetsu', 'Noboribetsu', 'Noboribetsu', 'Noboribetsu', 'Noboribetsu', '登別', '登别')],
      ['sapporo-asahikawa', L8('Asahikawa', 'Asahikawa', 'Asahikawa', 'Asahikawa', 'Asahikawa', 'Asahikawa', '旭川', '旭川')]
    ],
    faq: (lg, m) => {
      const d = (k) => dur(m[k], lg), ap = d('sapporo-new-chitose-airport'), ot = d('sapporo-otaru'), no = d('sapporo-noboribetsu');
      return {
        en: [['How do you get from New Chitose Airport to Sapporo?', `By train, in about ${ap}.`], ['How long is the train from Sapporo to Otaru?', `About ${ot}, so it is an easy day trip.`], ['When is the Sapporo Snow Festival?', 'Every year in early February, in Odori Park and other venues.'], ['How long is the train from Sapporo to Noboribetsu?', `About ${no} on the fastest train.`]],
        es: [['¿Cómo ir del aeropuerto de New Chitose a Sapporo?', `En tren, en unos ${ap}.`], ['¿Cuánto tarda el tren de Sapporo a Otaru?', `Unos ${ot}, así que es una excursión de un día fácil.`], ['¿Cuándo es el Festival de la Nieve de Sapporo?', 'Cada año a principios de febrero, en el parque Odori y otras sedes.'], ['¿Cuánto tarda el tren de Sapporo a Noboribetsu?', `Alrededor de ${no} en el tren más rápido.`]],
        fr: [['Comment aller de l’aéroport de New Chitose à Sapporo ?', `En train, en environ ${ap}.`], ['Combien de temps dure le train de Sapporo à Otaru ?', `Environ ${ot} : une excursion d’une journée facile.`], ['Quand a lieu le Festival de la neige de Sapporo ?', 'Chaque année début février, au parc Odori et sur d’autres sites.'], ['Combien de temps dure le train de Sapporo à Noboribetsu ?', `Environ ${no} avec le train le plus rapide.`]],
        it: [['Come arrivare dall’aeroporto di New Chitose a Sapporo?', `In treno, in circa ${ap}.`], ['Quanto dura il treno da Sapporo a Otaru?', `Circa ${ot}: una gita di un giorno facile.`], ['Quando si svolge il Festival della neve di Sapporo?', 'Ogni anno a inizio febbraio, nel parco Odori e in altre sedi.'], ['Quanto dura il treno da Sapporo a Noboribetsu?', `Circa ${no} con il treno più veloce.`]],
        de: [['Wie kommt man vom Flughafen New Chitose nach Sapporo?', `Mit dem Zug in etwa ${ap}.`], ['Wie lange fährt der Zug von Sapporo nach Otaru?', `Etwa ${ot}, also ein einfacher Tagesausflug.`], ['Wann findet das Schneefestival in Sapporo statt?', 'Jedes Jahr Anfang Februar, im Odori-Park und an weiteren Orten.'], ['Wie lange fährt der Zug von Sapporo nach Noboribetsu?', `Etwa ${no} mit dem schnellsten Zug.`]],
        pt: [['Como ir do aeroporto de New Chitose a Sapporo?', `De trem, em cerca de ${ap}.`], ['Quanto tempo leva o trem de Sapporo a Otaru?', `Cerca de ${ot}, um bate-volta fácil.`], ['Quando acontece o Festival da Neve de Sapporo?', 'Todo ano no início de fevereiro, no parque Odori e em outros locais.'], ['Quanto tempo leva o trem de Sapporo a Noboribetsu?', `Cerca de ${no} no trem mais rápido.`]],
        ja: [['新千歳空港から札幌への行き方は？', `電車で約${ap}です。`], ['札幌から小樽まで電車で何分？', `約${ot}なので、日帰りで気軽に行けます。`], ['さっぽろ雪まつりはいつ？', '毎年2月上旬に、大通公園などで開かれます。'], ['札幌から登別まで電車でどのくらい？', `最速の列車で約${no}です。`]],
        zh: [['从新千岁机场怎么去札幌？', `乘火车约 ${ap}。`], ['从札幌到小樽坐火车要多久？', `约 ${ot}，一日游很轻松。`], ['札幌冰雪节什么时候举办？', '每年二月上旬，在大通公园等会场举办。'], ['从札幌到登别坐火车要多久？', `最快的列车约 ${no}。`]]
      }[lg];
    }
  }
];
