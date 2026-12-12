// Ciudades de /que-hacer/ además de Osaka (que está en generate-que-hacer.js). 12-dic-2026: Tokio y Kioto.
// kl = número de ciudad de Klook (verificado en klook.com 12-dic-2026). Tiempos de tren: assets/data/route-data.json.
// Textos sin precios ni datos que no se puedan comprobar; los productos de Klook citados se vieron en su widget.
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });

module.exports = (dur) => [
  {
    slug: 'tokyo', kl: 28, gyg: 'Tokyo', itin: '3-days-in-tokyo',
    name: L8('Tokyo', 'Tokio', 'Tokyo', 'Tokyo', 'Tokio', 'Tóquio', '東京', '东京'),
    photo: { url: 'https://images.pexels.com/photos/3800121/pexels-photo-3800121.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', page: 'https://www.pexels.com/photo/people-walking-on-pedestrian-lane-3800121/',
      alt: L8('People crossing a street in Tokyo', 'Gente cruzando una calle en Tokio', 'Passants traversant une rue à Tokyo', 'Persone che attraversano una strada a Tokyo', 'Menschen überqueren eine Straße in Tokio', 'Pessoas atravessando uma rua em Tóquio', '東京の横断歩道を渡る人々', '东京街头过马路的行人') },
    tldr: L8(
      'Tokyo mixes traditional districts such as Asakusa with observation decks like Tokyo Skytree and Shibuya Sky, the teamLab digital art museums and Tokyo Disney Resort. By train, Yokohama is 23 minutes away and Kyoto a little over 2 hours by Shinkansen.',
      'Tokio mezcla barrios tradicionales como Asakusa con miradores como Tokyo Skytree y Shibuya Sky, los museos de arte digital de teamLab y Tokyo Disney Resort. En tren, Yokohama queda a 23 minutos y Kioto a poco más de 2 horas en Shinkansen.',
      'Tokyo mêle des quartiers traditionnels comme Asakusa et des observatoires comme Tokyo Skytree et Shibuya Sky, les musées d’art numérique teamLab et Tokyo Disney Resort. En train, Yokohama est à 23 minutes et Kyoto à un peu plus de 2 heures en Shinkansen.',
      'Tokyo unisce quartieri tradizionali come Asakusa a osservatori come Tokyo Skytree e Shibuya Sky, i musei d’arte digitale teamLab e Tokyo Disney Resort. In treno, Yokohama è a 23 minuti e Kyoto a poco più di 2 ore in Shinkansen.',
      'Tokio verbindet traditionelle Viertel wie Asakusa mit Aussichtspunkten wie Tokyo Skytree und Shibuya Sky, den Digitalkunst-Museen von teamLab und dem Tokyo Disney Resort. Mit dem Zug ist Yokohama 23 Minuten entfernt, Kyoto mit dem Shinkansen gut 2 Stunden.',
      'Tóquio mistura bairros tradicionais como Asakusa com mirantes como Tokyo Skytree e Shibuya Sky, os museus de arte digital teamLab e o Tokyo Disney Resort. De trem, Yokohama fica a 23 minutos e Kyoto a pouco mais de 2 horas de Shinkansen.',
      '東京は浅草のような下町と、東京スカイツリーやSHIBUYA SKYなどの展望台、チームラボのデジタルアート、東京ディズニーリゾートがそろう街。電車なら横浜まで23分、京都へは新幹線で2時間ちょっとです。',
      '东京既有浅草这样的传统街区，也有东京晴空塔、SHIBUYA SKY 等观景台、teamLab 数字艺术馆和东京迪士尼度假区。乘火车到横滨 23 分钟，乘新干线到京都 2 小时出头。'),
    must: [
      { k: 'tokyo-skytree', n: L8('Tokyo Skytree', 'Tokyo Skytree', 'Tokyo Skytree', 'Tokyo Skytree', 'Tokyo Skytree', 'Tokyo Skytree', '東京スカイツリー', '东京晴空塔'),
        d: L8('Japan’s tallest tower (634 m), with observation decks at 350 m and 450 m.', 'La torre más alta de Japón (634 m), con miradores a 350 y 450 metros.', 'La plus haute tour du Japon (634 m), avec des observatoires à 350 et 450 m.', 'La torre più alta del Giappone (634 m), con osservatori a 350 e 450 m.', 'Japans höchster Turm (634 m) mit Aussichtsplattformen auf 350 und 450 m.', 'A torre mais alta do Japão (634 m), com mirantes a 350 e 450 metros.', '高さ634mの日本一高いタワー。350mと450mに展望台があります。', '日本最高的塔（634 米），在 350 米和 450 米处设有观景台。') },
      { k: 'teamlab', n: L8('teamLab', 'teamLab', 'teamLab', 'teamLab', 'teamLab', 'teamLab', 'チームラボ', 'teamLab'),
        d: L8('Immersive digital art museums: teamLab Borderless and teamLab Planets.', 'Museos de arte digital inmersivo: teamLab Borderless y teamLab Planets.', 'Musées d’art numérique immersif : teamLab Borderless et teamLab Planets.', 'Musei d’arte digitale immersiva: teamLab Borderless e teamLab Planets.', 'Immersive Digitalkunst-Museen: teamLab Borderless und teamLab Planets.', 'Museus de arte digital imersiva: teamLab Borderless e teamLab Planets.', '体験型デジタルアートミュージアム。チームラボボーダレスとチームラボプラネッツがあります。', '沉浸式数字艺术馆：teamLab Borderless 和 teamLab Planets。') },
      { k: 'shibuya-sky', n: L8('Shibuya Sky', 'Shibuya Sky', 'Shibuya Sky', 'Shibuya Sky', 'Shibuya Sky', 'Shibuya Sky', 'SHIBUYA SKY', 'SHIBUYA SKY'),
        d: L8('Open-air rooftop observatory above the Shibuya crossing.', 'Mirador en la azotea al aire libre, sobre el famoso cruce de Shibuya.', 'Observatoire en plein air sur le toit, au-dessus du carrefour de Shibuya.', 'Osservatorio all’aperto sul tetto, sopra il celebre incrocio di Shibuya.', 'Aussichtsplattform unter freiem Himmel über der Kreuzung von Shibuya.', 'Mirante ao ar livre no terraço, sobre o famoso cruzamento de Shibuya.', '渋谷スクランブル交差点を見下ろす屋上の展望台。', '俯瞰涩谷十字路口的露天屋顶观景台。') },
      { k: 'senso-ji', n: L8('Senso-ji', 'Templo Senso-ji', 'Temple Senso-ji', 'Tempio Senso-ji', 'Senso-ji-Tempel', 'Templo Senso-ji', '浅草寺', '浅草寺'),
        d: L8('Tokyo’s oldest temple, in Asakusa, reached through the Nakamise shopping street.', 'El templo más antiguo de Tokio, en Asakusa, al que se llega por la calle comercial Nakamise.', 'Le plus ancien temple de Tokyo, à Asakusa, au bout de la rue commerçante Nakamise.', 'Il tempio più antico di Tokyo, ad Asakusa, raggiungibile dalla via dei negozi Nakamise.', 'Tokios ältester Tempel in Asakusa, erreichbar über die Einkaufsstraße Nakamise.', 'O templo mais antigo de Tóquio, em Asakusa, acessado pela rua comercial Nakamise.', '浅草にある東京最古の寺。仲見世通りを抜けて参拝します。', '东京最古老的寺庙，位于浅草，经仲见世商店街进入。') },
      { k: 'tokyo-disney-resort', n: L8('Tokyo Disney Resort', 'Tokyo Disney Resort', 'Tokyo Disney Resort', 'Tokyo Disney Resort', 'Tokyo Disney Resort', 'Tokyo Disney Resort', '東京ディズニーリゾート', '东京迪士尼度假区'),
        d: L8('Tokyo Disneyland and Tokyo DisneySea, in Urayasu (Chiba).', 'Tokyo Disneyland y Tokyo DisneySea, en Urayasu (Chiba).', 'Tokyo Disneyland et Tokyo DisneySea, à Urayasu (Chiba).', 'Tokyo Disneyland e Tokyo DisneySea, a Urayasu (Chiba).', 'Tokyo Disneyland und Tokyo DisneySea in Urayasu (Chiba).', 'Tokyo Disneyland e Tokyo DisneySea, em Urayasu (Chiba).', '千葉県浦安市の東京ディズニーランドと東京ディズニーシー。', '位于千叶县浦安市的东京迪士尼乐园和东京迪士尼海洋。') },
      { k: 'meiji-jingu', n: L8('Meiji Jingu', 'Santuario Meiji', 'Sanctuaire Meiji', 'Santuario Meiji', 'Meiji-Schrein', 'Santuário Meiji', '明治神宮', '明治神宫'),
        d: L8('Shinto shrine surrounded by forest, next to Harajuku.', 'Santuario sintoísta rodeado de bosque, junto a Harajuku.', 'Sanctuaire shinto entouré de forêt, à côté de Harajuku.', 'Santuario shintoista circondato dal bosco, accanto a Harajuku.', 'Shinto-Schrein inmitten eines Waldes, direkt neben Harajuku.', 'Santuário xintoísta cercado por floresta, ao lado de Harajuku.', '原宿の隣、森に囲まれた神社。', '紧邻原宿、被森林环绕的神社。') }
    ],
    day: [
      ['tokyo-yokohama', L8('Yokohama', 'Yokohama', 'Yokohama', 'Yokohama', 'Yokohama', 'Yokohama', '横浜', '横滨')],
      ['tokyo-odawara', L8('Odawara (Hakone)', 'Odawara (Hakone)', 'Odawara (Hakone)', 'Odawara (Hakone)', 'Odawara (Hakone)', 'Odawara (Hakone)', '小田原（箱根）', '小田原（箱根）')],
      ['tokyo-atami', L8('Atami', 'Atami', 'Atami', 'Atami', 'Atami', 'Atami', '熱海', '热海')],
      ['tokyo-karuizawa', L8('Karuizawa', 'Karuizawa', 'Karuizawa', 'Karuizawa', 'Karuizawa', 'Karuizawa', '軽井沢', '轻井泽')]
    ],
    facts: [
      ['tokyo-yokohama', L8('Yokohama', 'Yokohama', 'Yokohama', 'Yokohama', 'Yokohama', 'Yokohama', '横浜', '横滨')],
      ['narita-tokyo', L8('Narita Airport', 'el aeropuerto de Narita', 'l’aéroport de Narita', 'l’aeroporto di Narita', 'Flughafen Narita', 'o aeroporto de Narita', '成田空港', '成田机场')],
      ['tokyo-kyoto', L8('Kyoto', 'Kioto', 'Kyoto', 'Kyoto', 'Kyoto', 'Kyoto', '京都', '京都')],
      ['tokyo-osaka', L8('Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', '大阪', '大阪')]
    ],
    faq: (lg, m) => {
      const d = (k) => dur(m[k], lg), ky = d('tokyo-kyoto'), na = d('narita-tokyo'), yo = d('tokyo-yokohama');
      return {
        en: [['How long is the Shinkansen from Tokyo to Kyoto?', `About ${ky} on the fastest Shinkansen.`], ['How do you get from Narita Airport to Tokyo?', `By train, in about ${na}.`], ['How long is the train from Tokyo to Yokohama?', `About ${yo}, so it is an easy day trip.`], ['Where can you buy Tokyo Skytree and teamLab tickets?', 'Klook sells tickets for Tokyo Skytree and teamLab; this page shows their current price.']],
        es: [['¿Cuánto tarda el Shinkansen de Tokio a Kioto?', `Unas ${ky} en el Shinkansen más rápido.`], ['¿Cómo ir del aeropuerto de Narita a Tokio?', `En tren, en unos ${na}.`], ['¿Cuánto tarda el tren de Tokio a Yokohama?', `Unos ${yo}, así que es una excursión de un día fácil.`], ['¿Dónde comprar entradas para Tokyo Skytree y teamLab?', 'Klook vende entradas para Tokyo Skytree y teamLab; en esta página ves su precio actual.']],
        fr: [['Combien de temps dure le Shinkansen de Tokyo à Kyoto ?', `Environ ${ky} avec le Shinkansen le plus rapide.`], ['Comment aller de l’aéroport de Narita à Tokyo ?', `En train, en environ ${na}.`], ['Combien de temps dure le train de Tokyo à Yokohama ?', `Environ ${yo} : une excursion d’une journée facile.`], ['Où acheter des billets pour Tokyo Skytree et teamLab ?', 'Klook vend des billets pour Tokyo Skytree et teamLab ; cette page affiche leur prix actuel.']],
        it: [['Quanto dura lo Shinkansen da Tokyo a Kyoto?', `Circa ${ky} con lo Shinkansen più veloce.`], ['Come arrivare dall’aeroporto di Narita a Tokyo?', `In treno, in circa ${na}.`], ['Quanto dura il treno da Tokyo a Yokohama?', `Circa ${yo}: una gita di un giorno facile.`], ['Dove comprare i biglietti per Tokyo Skytree e teamLab?', 'Klook vende biglietti per Tokyo Skytree e teamLab; in questa pagina vedi il prezzo attuale.']],
        de: [['Wie lange fährt der Shinkansen von Tokio nach Kyoto?', `Etwa ${ky} mit dem schnellsten Shinkansen.`], ['Wie kommt man vom Flughafen Narita nach Tokio?', `Mit dem Zug in etwa ${na}.`], ['Wie lange fährt der Zug von Tokio nach Yokohama?', `Etwa ${yo}, also ein einfacher Tagesausflug.`], ['Wo kauft man Tickets für Tokyo Skytree und teamLab?', 'Klook verkauft Tickets für Tokyo Skytree und teamLab; auf dieser Seite siehst du den aktuellen Preis.']],
        pt: [['Quanto tempo leva o Shinkansen de Tóquio a Kyoto?', `Cerca de ${ky} no Shinkansen mais rápido.`], ['Como ir do aeroporto de Narita a Tóquio?', `De trem, em cerca de ${na}.`], ['Quanto tempo leva o trem de Tóquio a Yokohama?', `Cerca de ${yo}, um bate-volta fácil.`], ['Onde comprar ingressos para Tokyo Skytree e teamLab?', 'O Klook vende ingressos para Tokyo Skytree e teamLab; nesta página você vê o preço atual.']],
        ja: [['東京から京都まで新幹線でどのくらい？', `最速の新幹線で約${ky}です。`], ['成田空港から東京への行き方は？', `電車で約${na}です。`], ['東京から横浜まで電車で何分？', `約${yo}なので、日帰りで気軽に行けます。`], ['東京スカイツリーやチームラボのチケットはどこで買える？', 'Klookで東京スカイツリーとチームラボのチケットを購入できます。このページで最新の料金を確認できます。']],
        zh: [['从东京到京都坐新干线要多久？', `最快的新干线约 ${ky}。`], ['从成田机场怎么去东京？', `乘火车约 ${na}。`], ['从东京到横滨坐火车要多久？', `约 ${yo}，一日游很轻松。`], ['在哪里买东京晴空塔和 teamLab 门票？', 'Klook 出售东京晴空塔和 teamLab 门票，本页显示当前价格。']]
      }[lg];
    }
  },
  {
    slug: 'kyoto', kl: 30, gyg: 'Kyoto', itin: '3-days-in-kyoto',
    name: L8('Kyoto', 'Kioto', 'Kyoto', 'Kyoto', 'Kyoto', 'Kyoto', '京都', '京都'),
    photo: { url: 'https://images.pexels.com/photos/1715547/pexels-photo-1715547.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', page: 'https://www.pexels.com/photo/woman-wearing-kimono-dress-1715547/',
      alt: L8('Woman in a kimono in Kyoto', 'Mujer con kimono en Kioto', 'Femme en kimono à Kyoto', 'Donna in kimono a Kyoto', 'Frau im Kimono in Kyoto', 'Mulher de quimono em Kyoto', '着物姿の女性（京都）', '身穿和服的女子（京都）') },
    tldr: L8(
      'Kyoto was Japan’s imperial capital for more than a thousand years: temples, shrines and gardens such as Fushimi Inari, Kiyomizu-dera and the Golden Pavilion. Osaka is 13 minutes away by train and Tokyo about 2 hours by Shinkansen.',
      'Kioto fue la capital imperial de Japón durante más de mil años: templos, santuarios y jardines como Fushimi Inari, Kiyomizu-dera y el Pabellón Dorado. Osaka queda a 13 minutos en tren y Tokio a unas 2 horas en Shinkansen.',
      'Kyoto a été la capitale impériale du Japon pendant plus de mille ans : temples, sanctuaires et jardins comme Fushimi Inari, Kiyomizu-dera et le Pavillon d’or. Osaka est à 13 minutes en train et Tokyo à environ 2 heures en Shinkansen.',
      'Kyoto è stata la capitale imperiale del Giappone per oltre mille anni: templi, santuari e giardini come Fushimi Inari, Kiyomizu-dera e il Padiglione d’oro. Osaka è a 13 minuti di treno e Tokyo a circa 2 ore in Shinkansen.',
      'Kyoto war mehr als tausend Jahre lang Japans Kaiserstadt: Tempel, Schreine und Gärten wie Fushimi Inari, Kiyomizu-dera und der Goldene Pavillon. Osaka ist mit dem Zug 13 Minuten entfernt, Tokio mit dem Shinkansen etwa 2 Stunden.',
      'Kyoto foi a capital imperial do Japão por mais de mil anos: templos, santuários e jardins como Fushimi Inari, Kiyomizu-dera e o Pavilhão Dourado. Osaka fica a 13 minutos de trem e Tóquio a cerca de 2 horas de Shinkansen.',
      '京都は千年以上にわたって日本の都でした。伏見稲荷大社、清水寺、金閣寺など、寺社と庭園の街です。大阪へは電車で13分、東京へは新幹線で約2時間です。',
      '京都曾是日本一千多年的都城，伏见稻荷大社、清水寺、金阁寺等寺社和庭园遍布全城。乘火车到大阪 13 分钟，乘新干线到东京约 2 小时。'),
    must: [
      { k: 'fushimi-inari', n: L8('Fushimi Inari Taisha', 'Fushimi Inari Taisha', 'Fushimi Inari Taisha', 'Fushimi Inari Taisha', 'Fushimi Inari Taisha', 'Fushimi Inari Taisha', '伏見稲荷大社', '伏见稻荷大社'),
        d: L8('Shrine famous for the paths of thousands of red torii gates up Mount Inari.', 'Santuario famoso por los senderos de miles de torii rojos que suben el monte Inari.', 'Sanctuaire célèbre pour ses chemins de milliers de torii rouges sur le mont Inari.', 'Santuario famoso per i sentieri di migliaia di torii rossi sul monte Inari.', 'Schrein, berühmt für die Wege aus Tausenden roten Torii auf den Berg Inari.', 'Santuário famoso pelas trilhas de milhares de torii vermelhos no monte Inari.', '稲荷山へ続く千本鳥居で有名な神社。', '以通往稻荷山的千本鸟居而闻名的神社。') },
      { k: 'kiyomizu-dera', n: L8('Kiyomizu-dera', 'Kiyomizu-dera', 'Kiyomizu-dera', 'Kiyomizu-dera', 'Kiyomizu-dera', 'Kiyomizu-dera', '清水寺', '清水寺'),
        d: L8('Temple with a large wooden stage overlooking the city; a UNESCO World Heritage Site.', 'Templo con un gran escenario de madera sobre la ciudad; Patrimonio de la Humanidad de la UNESCO.', 'Temple doté d’une grande terrasse en bois dominant la ville ; patrimoine mondial de l’UNESCO.', 'Tempio con una grande terrazza in legno sulla città; patrimonio mondiale UNESCO.', 'Tempel mit großer Holzterrasse über der Stadt; UNESCO-Welterbe.', 'Templo com um grande palco de madeira sobre a cidade; Patrimônio Mundial da UNESCO.', '街を見下ろす「清水の舞台」で知られる寺。世界遺産です。', '寺内有俯瞰全城的木造舞台，列入联合国教科文组织世界遗产。') },
      { k: 'kinkaku-ji', n: L8('Kinkaku-ji (Golden Pavilion)', 'Kinkaku-ji (Pabellón Dorado)', 'Kinkaku-ji (Pavillon d’or)', 'Kinkaku-ji (Padiglione d’oro)', 'Kinkaku-ji (Goldener Pavillon)', 'Kinkaku-ji (Pavilhão Dourado)', '金閣寺', '金阁寺'),
        d: L8('Zen temple whose pavilion is covered in gold leaf, beside a pond.', 'Templo zen cuyo pabellón está cubierto de pan de oro, junto a un estanque.', 'Temple zen dont le pavillon est couvert de feuilles d’or, au bord d’un étang.', 'Tempio zen il cui padiglione è rivestito di foglia d’oro, accanto a uno stagno.', 'Zen-Tempel, dessen Pavillon mit Blattgold bedeckt ist, an einem Teich.', 'Templo zen cujo pavilhão é coberto de folhas de ouro, junto a um lago.', '池のほとりに建つ、金箔に覆われた舎利殿で知られる禅寺。', '池畔的禅寺，舍利殿外覆金箔。') },
      { k: 'arashiyama', n: L8('Arashiyama', 'Arashiyama', 'Arashiyama', 'Arashiyama', 'Arashiyama', 'Arashiyama', '嵐山', '岚山'),
        d: L8('District in western Kyoto known for its bamboo grove and the Togetsukyo Bridge.', 'Zona del oeste de Kioto conocida por su bosque de bambú y el puente Togetsukyo.', 'Quartier de l’ouest de Kyoto connu pour sa bambouseraie et le pont Togetsukyo.', 'Zona a ovest di Kyoto nota per il boschetto di bambù e il ponte Togetsukyo.', 'Viertel im Westen Kyotos, bekannt für den Bambuswald und die Togetsukyo-Brücke.', 'Região no oeste de Kyoto conhecida pela floresta de bambu e pela ponte Togetsukyo.', '竹林の小径と渡月橋で知られる京都西部のエリア。', '京都西部的区域，以竹林小径和渡月桥闻名。') },
      { k: 'gion', n: L8('Gion', 'Gion', 'Gion', 'Gion', 'Gion', 'Gion', '祇園', '祇园'),
        d: L8('Geisha district with traditional wooden townhouses and teahouses.', 'Barrio de geishas con casas tradicionales de madera y casas de té.', 'Quartier des geishas aux maisons traditionnelles en bois et salons de thé.', 'Quartiere delle geishe con case tradizionali in legno e case da tè.', 'Geisha-Viertel mit traditionellen Holzhäusern und Teehäusern.', 'Bairro das gueixas com casas tradicionais de madeira e casas de chá.', '町家やお茶屋が並ぶ花街。', '艺伎街区，传统木造町屋和茶屋林立。') },
      { k: 'nijo-castle', n: L8('Nijo Castle', 'Castillo Nijo', 'Château de Nijo', 'Castello di Nijo', 'Burg Nijo', 'Castelo Nijo', '二条城', '二条城'),
        d: L8('Residence of the Tokugawa shoguns, known for its “nightingale floors” that chirp when walked on.', 'Residencia de los shogunes Tokugawa, conocida por sus «suelos de ruiseñor», que chirrían al pisarlos.', 'Résidence des shoguns Tokugawa, connue pour ses « parquets rossignol » qui chantent sous les pas.', 'Residenza degli shogun Tokugawa, nota per i «pavimenti usignolo» che cinguettano al passaggio.', 'Residenz der Tokugawa-Shogune, bekannt für die „Nachtigallenböden“, die beim Gehen zwitschern.', 'Residência dos xoguns Tokugawa, conhecida pelos “pisos rouxinol”, que rangem ao pisar.', '徳川将軍家ゆかりの城。歩くと音が鳴る「鶯張り」の廊下で知られます。', '德川将军的居所，以踩上去会发出鸟鸣声的“莺声地板”闻名。') }
    ],
    day: [
      ['osaka-kyoto', L8('Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', '大阪', '大阪')],
      ['kyoto-nagoya', L8('Nagoya', 'Nagoya', 'Nagoya', 'Nagoya', 'Nagoya', 'Nagoya', '名古屋', '名古屋')],
      ['kyoto-himeji', L8('Himeji', 'Himeji', 'Himeji', 'Himeji', 'Himeji', 'Himeji', '姫路', '姬路')],
      ['kyoto-hiroshima', L8('Hiroshima', 'Hiroshima', 'Hiroshima', 'Hiroshima', 'Hiroshima', 'Hiroshima', '広島', '广岛')]
    ],
    facts: [
      ['osaka-kyoto', L8('Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', 'Osaka', '大阪', '大阪')],
      ['kyoto-nagoya', L8('Nagoya', 'Nagoya', 'Nagoya', 'Nagoya', 'Nagoya', 'Nagoya', '名古屋', '名古屋')],
      ['kansai-airport-kyoto', L8('Kansai Airport', 'el aeropuerto de Kansai', 'l’aéroport du Kansai', 'l’aeroporto del Kansai', 'Flughafen Kansai', 'o aeroporto de Kansai', '関西空港', '关西机场')],
      ['tokyo-kyoto', L8('Tokyo', 'Tokio', 'Tokyo', 'Tokyo', 'Tokio', 'Tóquio', '東京', '东京')]
    ],
    faq: (lg, m) => {
      const d = (k) => dur(m[k], lg), os = d('osaka-kyoto'), ka = d('kansai-airport-kyoto'), to = d('tokyo-kyoto');
      return {
        en: [['How long is the train from Kyoto to Osaka?', `About ${os} on the fastest train.`], ['How do you get from Kansai Airport to Kyoto?', `By train, in about ${ka}.`], ['How long is the Shinkansen from Tokyo to Kyoto?', `About ${to} on the fastest Shinkansen.`], ['Do you pay to enter Fushimi Inari Taisha?', 'No. The shrine is free to visit and open 24 hours.']],
        es: [['¿Cuánto tarda el tren de Kioto a Osaka?', `Unos ${os} en el tren más rápido.`], ['¿Cómo ir del aeropuerto de Kansai a Kioto?', `En tren, en unos ${ka}.`], ['¿Cuánto tarda el Shinkansen de Tokio a Kioto?', `Unas ${to} en el Shinkansen más rápido.`], ['¿Hay que pagar entrada en Fushimi Inari Taisha?', 'No. El santuario es gratuito y abre las 24 horas.']],
        fr: [['Combien de temps dure le train de Kyoto à Osaka ?', `Environ ${os} avec le train le plus rapide.`], ['Comment aller de l’aéroport du Kansai à Kyoto ?', `En train, en environ ${ka}.`], ['Combien de temps dure le Shinkansen de Tokyo à Kyoto ?', `Environ ${to} avec le Shinkansen le plus rapide.`], ['L’entrée de Fushimi Inari Taisha est-elle payante ?', 'Non. Le sanctuaire est gratuit et ouvert 24 h/24.']],
        it: [['Quanto dura il treno da Kyoto a Osaka?', `Circa ${os} con il treno più veloce.`], ['Come arrivare dall’aeroporto del Kansai a Kyoto?', `In treno, in circa ${ka}.`], ['Quanto dura lo Shinkansen da Tokyo a Kyoto?', `Circa ${to} con lo Shinkansen più veloce.`], ['Si paga per entrare al Fushimi Inari Taisha?', 'No. Il santuario è gratuito e aperto 24 ore su 24.']],
        de: [['Wie lange fährt der Zug von Kyoto nach Osaka?', `Etwa ${os} mit dem schnellsten Zug.`], ['Wie kommt man vom Flughafen Kansai nach Kyoto?', `Mit dem Zug in etwa ${ka}.`], ['Wie lange fährt der Shinkansen von Tokio nach Kyoto?', `Etwa ${to} mit dem schnellsten Shinkansen.`], ['Kostet der Fushimi-Inari-Taisha Eintritt?', 'Nein. Der Schrein ist kostenlos und rund um die Uhr geöffnet.']],
        pt: [['Quanto tempo leva o trem de Kyoto a Osaka?', `Cerca de ${os} no trem mais rápido.`], ['Como ir do aeroporto de Kansai a Kyoto?', `De trem, em cerca de ${ka}.`], ['Quanto tempo leva o Shinkansen de Tóquio a Kyoto?', `Cerca de ${to} no Shinkansen mais rápido.`], ['É preciso pagar para entrar no Fushimi Inari Taisha?', 'Não. O santuário é gratuito e fica aberto 24 horas.']],
        ja: [['京都から大阪まで電車で何分？', `最速の列車で約${os}です。`], ['関西空港から京都への行き方は？', `電車で約${ka}です。`], ['東京から京都まで新幹線でどのくらい？', `最速の新幹線で約${to}です。`], ['伏見稲荷大社は入場料がかかる？', 'いいえ。参拝は無料で、24時間開いています。']],
        zh: [['从京都到大阪坐火车要多久？', `最快的列车约 ${os}。`], ['从关西机场怎么去京都？', `乘火车约 ${ka}。`], ['从东京到京都坐新干线要多久？', `最快的新干线约 ${to}。`], ['伏见稻荷大社要门票吗？', '不要。神社免费参观，24 小时开放。']]
      }[lg];
    }
  }
];
