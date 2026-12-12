// /que-hacer/ (12-dic-2026): EE. UU. (1/2) Nueva York, Washington, Boston, Filadelfia. GetYourGuide principal, sin franja Klook (kl: 0).
// Tiempos de tren (Amtrak): route-data.json. Fotos de Pexels.
const L8 = (en, es, fr, it, de, pt, ja, zh) => ({ en, es, fr, it, de, pt, ja, zh });
const same = (x) => L8(x, x, x, x, x, x, x, x);
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;
const US = { kl: 0, hash: '#usa', primary: 'gyg', cur: 'USD' };

module.exports = () => [
  {
    ...US, slug: 'new-york', gyg: 'New York', itin: '3-days-in-new-york',
    name: L8('New York', 'Nueva York', 'New York', 'New York', 'New York', 'Nova York', 'ニューヨーク', '纽约'),
    photo: { url: px(34103736), page: 'https://www.pexels.com/photo/busy-street-view-in-midtown-manhattan-nyc-34103736/',
      alt: L8('Busy street in Midtown Manhattan', 'Calle concurrida en Midtown Manhattan', 'Rue animée à Midtown Manhattan', 'Strada affollata a Midtown Manhattan', 'Belebte Straße in Midtown Manhattan', 'Rua movimentada em Midtown Manhattan', 'ミッドタウン・マンハッタンのにぎやかな通り', '曼哈顿中城繁忙的街道') },
    tldr: L8(
      'New York is the city of the Statue of Liberty, Central Park, Broadway and observation decks such as the Empire State Building. By Amtrak, Philadelphia is 1 h 06 min away, Washington 2 h 55 min and Boston 3 h 41 min.',
      'Nueva York es la ciudad de la Estatua de la Libertad, Central Park, Broadway y miradores como el Empire State Building. En Amtrak, Filadelfia queda a 1 h 06 min, Washington a 2 h 55 min y Boston a 3 h 41 min.',
      'New York est la ville de la statue de la Liberté, de Central Park, de Broadway et d’observatoires comme l’Empire State Building. En Amtrak, Philadelphie est à 1 h 06, Washington à 2 h 55 et Boston à 3 h 41.',
      'New York è la città della Statua della Libertà, di Central Park, di Broadway e di osservatori come l’Empire State Building. Con l’Amtrak, Filadelfia è a 1 h 06, Washington a 2 h 55 e Boston a 3 h 41.',
      'New York ist die Stadt der Freiheitsstatue, des Central Park, des Broadway und von Aussichtsplattformen wie dem Empire State Building. Mit Amtrak ist Philadelphia 1 h 06 entfernt, Washington 2 h 55 und Boston 3 h 41.',
      'Nova York é a cidade da Estátua da Liberdade, do Central Park, da Broadway e de mirantes como o Empire State Building. De Amtrak, Filadélfia fica a 1 h 06, Washington a 2 h 55 e Boston a 3 h 41.',
      'ニューヨークは自由の女神、セントラル・パーク、ブロードウェイ、エンパイア・ステート・ビルなどの展望台の街。アムトラックでフィラデルフィアまで1時間6分、ワシントンまで2時間55分、ボストンまで3時間41分です。',
      '纽约有自由女神像、中央公园、百老汇和帝国大厦等观景台。乘美铁到费城 1 小时 6 分钟，到华盛顿 2 小时 55 分钟，到波士顿 3 小时 41 分钟。'),
    must: [
      { k: 'statue-of-liberty', q: 'Statue of Liberty Ellis Island', n: L8('Statue of Liberty and Ellis Island', 'Estatua de la Libertad y Ellis Island', 'Statue de la Liberté et Ellis Island', 'Statua della Libertà ed Ellis Island', 'Freiheitsstatue und Ellis Island', 'Estátua da Liberdade e Ellis Island', '自由の女神とエリス島', '自由女神像和埃利斯岛'),
        d: L8('The symbol of New York, reached by ferry together with the immigration museum on Ellis Island.', 'El símbolo de Nueva York; se llega en ferri, junto con el museo de la inmigración de Ellis Island.', 'Le symbole de New York, accessible en ferry avec le musée de l’immigration d’Ellis Island.', 'Il simbolo di New York, raggiungibile in traghetto insieme al museo dell’immigrazione di Ellis Island.', 'Das Wahrzeichen New Yorks, per Fähre erreichbar, zusammen mit dem Einwanderermuseum auf Ellis Island.', 'O símbolo de Nova York; chega-se de balsa, junto com o museu da imigração de Ellis Island.', 'ニューヨークのシンボル。エリス島の移民博物館とあわせてフェリーで訪れます。', '纽约的象征，乘渡轮前往，可同游埃利斯岛移民博物馆。') },
      { k: 'empire-state-building', q: 'Empire State Building', n: same('Empire State Building'),
        d: L8('Art Deco skyscraper with observation decks on the 86th and 102nd floors.', 'Rascacielos art déco con miradores en los pisos 86 y 102.', 'Gratte-ciel Art déco avec observatoires aux 86e et 102e étages.', 'Grattacielo art déco con osservatori all’86° e al 102° piano.', 'Art-déco-Wolkenkratzer mit Aussichtsplattformen im 86. und 102. Stock.', 'Arranha-céu art déco com mirantes no 86º e no 102º andar.', '86階と102階に展望台があるアール・デコ様式の超高層ビル。', '装饰艺术风格的摩天大楼，86 层和 102 层设有观景台。') },
      { k: 'top-of-the-rock', q: 'Top of the Rock', n: same('Top of the Rock'),
        d: L8('Rockefeller Center observation deck, with a view of Central Park and the Empire State Building.', 'Mirador del Rockefeller Center, con vista a Central Park y al Empire State Building.', 'Observatoire du Rockefeller Center, avec vue sur Central Park et l’Empire State Building.', 'Osservatorio del Rockefeller Center, con vista su Central Park e sull’Empire State Building.', 'Aussichtsplattform des Rockefeller Center mit Blick auf Central Park und Empire State Building.', 'Mirante do Rockefeller Center, com vista para o Central Park e o Empire State Building.', 'セントラル・パークとエンパイア・ステート・ビルを望むロックフェラー・センターの展望台。', '洛克菲勒中心的观景台，可眺望中央公园和帝国大厦。') },
      { k: 'central-park', q: 'Central Park tour', n: same('Central Park'),
        d: L8('The great park of Manhattan, best on foot, by bike or on a guided tour.', 'El gran parque de Manhattan, ideal a pie, en bicicleta o con visita guiada.', 'Le grand parc de Manhattan, à découvrir à pied, à vélo ou en visite guidée.', 'Il grande parco di Manhattan, da girare a piedi, in bici o con visita guidata.', 'Der große Park Manhattans, am besten zu Fuß, mit dem Rad oder bei einer Führung.', 'O grande parque de Manhattan, ideal a pé, de bicicleta ou com visita guiada.', 'マンハッタンの大公園。徒歩や自転車、ガイドツアーでめぐれます。', '曼哈顿的大公园，适合步行、骑车或跟团游览。') },
      { k: '911-memorial', q: '9/11 Memorial Museum', n: L8('9/11 Memorial and Museum', 'Memorial y Museo del 11-S', 'Mémorial et musée du 11-Septembre', 'Memoriale e Museo dell’11 settembre', '9/11 Memorial & Museum', 'Memorial e Museu do 11 de Setembro', '9.11メモリアル＆ミュージアム', '9·11 纪念馆和博物馆'),
        d: L8('Memorial pools where the Twin Towers stood, and the museum about 11 September 2001.', 'Las fuentes conmemorativas donde estaban las Torres Gemelas y el museo sobre el 11 de septiembre de 2001.', 'Les bassins commémoratifs à l’emplacement des tours jumelles et le musée du 11 septembre 2001.', 'Le vasche commemorative dove sorgevano le Torri Gemelle e il museo sull’11 settembre 2001.', 'Gedenkbecken an der Stelle der Twin Towers und das Museum zum 11. September 2001.', 'As piscinas memoriais onde ficavam as Torres Gêmeas e o museu sobre o 11 de setembro de 2001.', 'ツインタワー跡地の追悼の泉と、2001年9月11日を伝える博物館。', '双子塔原址的纪念水池，以及讲述 2001 年 9 月 11 日的博物馆。') },
      { k: 'broadway-show', q: 'Broadway show tickets', n: L8('Broadway show', 'Espectáculo de Broadway', 'Spectacle à Broadway', 'Spettacolo a Broadway', 'Broadway-Show', 'Show da Broadway', 'ブロードウェイ・ミュージカル', '百老汇演出'),
        d: L8('Musicals in the theatres around Times Square, every night.', 'Musicales en los teatros alrededor de Times Square, todas las noches.', 'Comédies musicales dans les théâtres autour de Times Square, tous les soirs.', 'Musical nei teatri intorno a Times Square, ogni sera.', 'Musicals in den Theatern rund um den Times Square, jeden Abend.', 'Musicais nos teatros ao redor da Times Square, todas as noites.', 'タイムズスクエア周辺の劇場で毎晩上演されるミュージカル。', '时代广场周边剧院每晚上演的音乐剧。') }
    ],
    day: [
      ['new-york-philadelphia', L8('Philadelphia', 'Filadelfia', 'Philadelphie', 'Filadelfia', 'Philadelphia', 'Filadélfia', 'フィラデルフィア', '费城')],
      ['new-york-poughkeepsie', L8('Poughkeepsie (Hudson Valley)', 'Poughkeepsie (valle del Hudson)', 'Poughkeepsie (vallée de l’Hudson)', 'Poughkeepsie (valle dell’Hudson)', 'Poughkeepsie (Hudson Valley)', 'Poughkeepsie (vale do Hudson)', 'ポキプシー（ハドソン渓谷）', '波基普西（哈德逊河谷）')],
      ['new-york-new-haven', L8('New Haven', 'New Haven', 'New Haven', 'New Haven', 'New Haven', 'New Haven', 'ニューヘイブン', '纽黑文')]
    ],
    facts: [
      ['new-york-philadelphia', L8('Philadelphia', 'Filadelfia', 'Philadelphie', 'Filadelfia', 'Philadelphia', 'Filadélfia', 'フィラデルフィア', '费城')],
      ['new-york-washington', L8('Washington', 'Washington', 'Washington', 'Washington', 'Washington', 'Washington', 'ワシントン', '华盛顿')],
      ['new-york-boston', L8('Boston', 'Boston', 'Boston', 'Boston', 'Boston', 'Boston', 'ボストン', '波士顿')],
      ['new-york-albany', L8('Albany', 'Albany', 'Albany', 'Albany', 'Albany', 'Albany', 'オールバニ', '奥尔巴尼')]
    ],
    faqExtra: L8(
      ['How do you get to the Statue of Liberty?', 'Only by the official ferry from Battery Park in Manhattan or from Liberty State Park in New Jersey; tours include the ferry ticket.'],
      ['¿Cómo llegar a la Estatua de la Libertad?', 'Solo en el ferri oficial desde Battery Park, en Manhattan, o desde Liberty State Park, en Nueva Jersey; los tours incluyen el billete del ferri.'],
      ['Comment aller à la statue de la Liberté ?', 'Uniquement par le ferry officiel depuis Battery Park à Manhattan ou Liberty State Park dans le New Jersey ; les visites incluent le billet de ferry.'],
      ['Come arrivare alla Statua della Libertà?', 'Solo con il traghetto ufficiale da Battery Park, a Manhattan, o da Liberty State Park, nel New Jersey; i tour includono il biglietto del traghetto.'],
      ['Wie kommt man zur Freiheitsstatue?', 'Nur mit der offiziellen Fähre ab Battery Park in Manhattan oder Liberty State Park in New Jersey; Touren enthalten das Fährticket.'],
      ['Como chegar à Estátua da Liberdade?', 'Só pela balsa oficial que sai do Battery Park, em Manhattan, ou do Liberty State Park, em Nova Jersey; os passeios incluem o bilhete da balsa.'],
      ['自由の女神へはどうやって行く？', 'マンハッタンのバッテリー・パークかニュージャージー州のリバティ州立公園から出る公式フェリーのみで行けます。ツアーにはフェリー代が含まれます。'],
      ['怎么去自由女神像？', '只能从曼哈顿炮台公园或新泽西州自由州立公园乘官方渡轮前往，旅游团含渡轮票。'])
  },
  {
    ...US, slug: 'washington', gyg: 'Washington DC',
    name: L8('Washington D.C.', 'Washington D. C.', 'Washington', 'Washington', 'Washington, D.C.', 'Washington', 'ワシントンD.C.', '华盛顿'),
    photo: { url: px(20417783), page: 'https://www.pexels.com/photo/us-capitol-in-washington-dc-20417783/',
      alt: L8('The US Capitol in Washington D.C.', 'El Capitolio de Washington D. C.', 'Le Capitole à Washington', 'Il Campidoglio a Washington', 'Das Kapitol in Washington, D.C.', 'O Capitólio em Washington', 'ワシントンD.C.の連邦議会議事堂', '华盛顿国会大厦') },
    tldr: L8(
      'Washington D.C. is the city of the National Mall, the Capitol, the Lincoln Memorial and the free Smithsonian museums. By Amtrak, Baltimore is 30 minutes away, Philadelphia 1 h 36 min and New York 2 h 55 min.',
      'Washington D. C. es la ciudad del National Mall, el Capitolio, el Monumento a Lincoln y los museos gratuitos del Smithsonian. En Amtrak, Baltimore queda a 30 minutos, Filadelfia a 1 h 36 min y Nueva York a 2 h 55 min.',
      'Washington est la ville du National Mall, du Capitole, du Lincoln Memorial et des musées gratuits de la Smithsonian. En Amtrak, Baltimore est à 30 minutes, Philadelphie à 1 h 36 et New York à 2 h 55.',
      'Washington è la città del National Mall, del Campidoglio, del Lincoln Memorial e dei musei gratuiti dello Smithsonian. Con l’Amtrak, Baltimora è a 30 minuti, Filadelfia a 1 h 36 e New York a 2 h 55.',
      'Washington, D.C. ist die Stadt der National Mall, des Kapitols, des Lincoln Memorial und der kostenlosen Smithsonian-Museen. Mit Amtrak ist Baltimore 30 Minuten entfernt, Philadelphia 1 h 36 und New York 2 h 55.',
      'Washington é a cidade do National Mall, do Capitólio, do Lincoln Memorial e dos museus gratuitos do Smithsonian. De Amtrak, Baltimore fica a 30 minutos, Filadélfia a 1 h 36 e Nova York a 2 h 55.',
      'ワシントンD.C.はナショナル・モール、連邦議会議事堂、リンカーン記念堂、無料のスミソニアン博物館群の街。アムトラックでボルチモアまで30分、フィラデルフィアまで1時間36分、ニューヨークまで2時間55分です。',
      '华盛顿有国家广场、国会大厦、林肯纪念堂和免费的史密森尼博物馆群。乘美铁到巴尔的摩 30 分钟，到费城 1 小时 36 分钟，到纽约 2 小时 55 分钟。'),
    must: [
      { k: 'national-mall', q: 'National Mall monuments tour', n: L8('National Mall and monuments', 'National Mall y monumentos', 'National Mall et monuments', 'National Mall e monumenti', 'National Mall und Denkmäler', 'National Mall e monumentos', 'ナショナル・モールと記念碑', '国家广场和纪念碑'),
        d: L8('Long park between the Capitol and the Lincoln Memorial, with the Washington Monument; night tours are popular.', 'Gran parque entre el Capitolio y el Monumento a Lincoln, con el Monumento a Washington; los tours nocturnos son muy buscados.', 'Grand parc entre le Capitole et le Lincoln Memorial, avec le Washington Monument ; les visites de nuit sont prisées.', 'Grande parco tra il Campidoglio e il Lincoln Memorial, con il Washington Monument; molto richiesti i tour notturni.', 'Langer Park zwischen Kapitol und Lincoln Memorial mit dem Washington Monument; Nachttouren sind beliebt.', 'Grande parque entre o Capitólio e o Lincoln Memorial, com o Washington Monument; os passeios noturnos são muito procurados.', '連邦議会議事堂とリンカーン記念堂を結ぶ公園。ワシントン記念塔があり、夜のツアーも人気です。', '连接国会大厦和林肯纪念堂的狭长公园，有华盛顿纪念碑，夜游很受欢迎。') },
      { k: 'us-capitol', q: 'US Capitol tour', n: L8('US Capitol', 'Capitolio', 'Capitole', 'Campidoglio', 'Kapitol', 'Capitólio', '連邦議会議事堂', '国会大厦'),
        d: L8('Seat of the US Congress; free guided tours start at the Visitor Center.', 'Sede del Congreso de EE. UU.; las visitas guiadas gratuitas salen del centro de visitantes.', 'Siège du Congrès américain ; des visites guidées gratuites partent du centre d’accueil.', 'Sede del Congresso degli Stati Uniti; visite guidate gratuite dal Visitor Center.', 'Sitz des US-Kongresses; kostenlose Führungen starten im Besucherzentrum.', 'Sede do Congresso dos EUA; as visitas guiadas gratuitas saem do centro de visitantes.', 'アメリカ連邦議会の議事堂。ビジターセンターから無料のガイドツアーがあります。', '美国国会所在地，游客中心提供免费导览。') },
      { k: 'smithsonian', q: 'Smithsonian museums tour', n: L8('Smithsonian museums', 'Museos del Smithsonian', 'Musées de la Smithsonian', 'Musei dello Smithsonian', 'Smithsonian-Museen', 'Museus do Smithsonian', 'スミソニアン博物館群', '史密森尼博物馆群'),
        d: L8('Free museums on the National Mall, such as Air and Space and Natural History.', 'Museos gratuitos en el National Mall, como el del Aire y el Espacio y el de Historia Natural.', 'Musées gratuits sur le National Mall, comme l’Air and Space et l’Histoire naturelle.', 'Musei gratuiti sul National Mall, come l’Air and Space e quello di Storia naturale.', 'Kostenlose Museen an der National Mall, etwa Air and Space und Natural History.', 'Museus gratuitos no National Mall, como o do Ar e Espaço e o de História Natural.', '航空宇宙博物館や自然史博物館など、ナショナル・モールに並ぶ無料の博物館。', '国家广场上的免费博物馆，如航空航天博物馆和自然历史博物馆。') },
      { k: 'lincoln-memorial', q: 'Lincoln Memorial', n: L8('Lincoln Memorial', 'Monumento a Lincoln', 'Lincoln Memorial', 'Lincoln Memorial', 'Lincoln Memorial', 'Lincoln Memorial', 'リンカーン記念堂', '林肯纪念堂'),
        d: L8('Temple-like memorial with the great statue of Lincoln, facing the Reflecting Pool.', 'Monumento con forma de templo y la gran estatua de Lincoln, frente al estanque reflectante.', 'Mémorial en forme de temple avec la grande statue de Lincoln, face au bassin réfléchissant.', 'Memoriale a forma di tempio con la grande statua di Lincoln, davanti alla vasca riflettente.', 'Tempelartiges Denkmal mit der großen Lincoln-Statue am Reflecting Pool.', 'Memorial em forma de templo com a grande estátua de Lincoln, diante do espelho d’água.', 'リフレクティング・プールに面した、リンカーン像のある神殿風の記念堂。', '神殿式纪念堂，内有林肯巨像，面朝倒影池。') },
      { k: 'arlington-cemetery', q: 'Arlington National Cemetery', n: L8('Arlington National Cemetery', 'Cementerio Nacional de Arlington', 'Cimetière national d’Arlington', 'Cimitero nazionale di Arlington', 'Nationalfriedhof Arlington', 'Cemitério Nacional de Arlington', 'アーリントン国立墓地', '阿灵顿国家公墓'),
        d: L8('Military cemetery across the Potomac, with the changing of the guard at the Tomb of the Unknown Soldier.', 'Cementerio militar al otro lado del Potomac, con el cambio de guardia en la Tumba del Soldado Desconocido.', 'Cimetière militaire de l’autre côté du Potomac, avec la relève de la garde à la tombe du Soldat inconnu.', 'Cimitero militare oltre il Potomac, con il cambio della guardia alla Tomba del Milite Ignoto.', 'Militärfriedhof jenseits des Potomac mit Wachablösung am Grab des Unbekannten Soldaten.', 'Cemitério militar do outro lado do Potomac, com a troca da guarda no Túmulo do Soldado Desconhecido.', 'ポトマック川対岸の軍人墓地。無名戦士の墓で衛兵交代が見られます。', '波托马克河对岸的军人公墓，可观看无名烈士墓前的换岗仪式。') },
      { k: 'georgetown', q: 'Georgetown Washington DC', n: same('Georgetown'),
        d: L8('Historic neighbourhood of brick houses, shops and restaurants by the Potomac.', 'Barrio histórico de casas de ladrillo, tiendas y restaurantes junto al Potomac.', 'Quartier historique de maisons en brique, boutiques et restaurants au bord du Potomac.', 'Quartiere storico di case in mattoni, negozi e ristoranti sul Potomac.', 'Historisches Viertel mit Backsteinhäusern, Läden und Restaurants am Potomac.', 'Bairro histórico de casas de tijolo, lojas e restaurantes às margens do Potomac.', 'ポトマック河畔のれんが造りの家並み、ショップ、レストランが集まる歴史地区。', '波托马克河畔的历史街区，红砖房、商店和餐厅林立。') }
    ],
    day: [
      ['washington-alexandria', L8('Alexandria', 'Alexandria', 'Alexandria', 'Alexandria', 'Alexandria', 'Alexandria', 'アレクサンドリア', '亚历山德里亚')],
      ['washington-baltimore', L8('Baltimore', 'Baltimore', 'Baltimore', 'Baltimora', 'Baltimore', 'Baltimore', 'ボルチモア', '巴尔的摩')],
      ['washington-fredericksburg', L8('Fredericksburg', 'Fredericksburg', 'Fredericksburg', 'Fredericksburg', 'Fredericksburg', 'Fredericksburg', 'フレデリックスバーグ', '弗雷德里克斯堡')],
      ['philadelphia-washington', L8('Philadelphia', 'Filadelfia', 'Philadelphie', 'Filadelfia', 'Philadelphia', 'Filadélfia', 'フィラデルフィア', '费城')]
    ],
    facts: [
      ['washington-baltimore', L8('Baltimore', 'Baltimore', 'Baltimore', 'Baltimora', 'Baltimore', 'Baltimore', 'ボルチモア', '巴尔的摩')],
      ['philadelphia-washington', L8('Philadelphia', 'Filadelfia', 'Philadelphie', 'Filadelfia', 'Philadelphia', 'Filadélfia', 'フィラデルフィア', '费城')],
      ['new-york-washington', L8('New York', 'Nueva York', 'New York', 'New York', 'New York', 'Nova York', 'ニューヨーク', '纽约')],
      ['washington-richmond', L8('Richmond', 'Richmond', 'Richmond', 'Richmond', 'Richmond', 'Richmond', 'リッチモンド', '里士满')]
    ],
    faqExtra: L8(
      ['Are the Smithsonian museums free?', 'Yes, admission is free; a few, such as the Air and Space Museum, ask for a free timed pass.'],
      ['¿Los museos del Smithsonian son gratis?', 'Sí, la entrada es gratuita; algunos, como el del Aire y el Espacio, piden un pase gratuito con horario.'],
      ['Les musées de la Smithsonian sont-ils gratuits ?', 'Oui, l’entrée est gratuite ; quelques-uns, comme l’Air and Space Museum, demandent un pass horaire gratuit.'],
      ['I musei dello Smithsonian sono gratuiti?', 'Sì, l’ingresso è gratuito; alcuni, come l’Air and Space Museum, richiedono un pass gratuito a orario.'],
      ['Sind die Smithsonian-Museen kostenlos?', 'Ja, der Eintritt ist frei; einige, etwa das Air and Space Museum, verlangen einen kostenlosen Zeitfenster-Pass.'],
      ['Os museus do Smithsonian são gratuitos?', 'Sim, a entrada é gratuita; alguns, como o do Ar e Espaço, pedem um passe gratuito com horário.'],
      ['スミソニアン博物館は無料？', 'はい、入館無料です。航空宇宙博物館など一部は無料の時間指定パスが必要です。'],
      ['史密森尼博物馆免费吗？', '是的，免费参观；航空航天博物馆等少数场馆需领取免费限时通行证。'])
  },
  {
    ...US, slug: 'boston', gyg: 'Boston',
    name: L8('Boston', 'Boston', 'Boston', 'Boston', 'Boston', 'Boston', 'ボストン', '波士顿'),
    photo: { url: px(27600024), page: 'https://www.pexels.com/photo/a-city-skyline-with-a-large-body-of-water-in-the-background-27600024/',
      alt: L8('Boston skyline and harbour at dusk', 'Rascacielos y puerto de Boston al atardecer', 'Gratte-ciel et port de Boston au crépuscule', 'Skyline e porto di Boston al tramonto', 'Skyline und Hafen von Boston in der Dämmerung', 'Arranha-céus e porto de Boston ao entardecer', '夕暮れのボストンの街並みと港', '黄昏时分的波士顿天际线和港口') },
    tldr: L8(
      'Boston is the city of the Freedom Trail, Fenway Park, Harvard across the river and fresh seafood by the harbour. By Amtrak, Providence is 33 minutes away and New York 3 h 41 min.',
      'Boston es la ciudad del Freedom Trail, el Fenway Park, Harvard al otro lado del río y el marisco fresco junto al puerto. En Amtrak, Providence queda a 33 minutos y Nueva York a 3 h 41 min.',
      'Boston est la ville du Freedom Trail, du Fenway Park, de Harvard de l’autre côté du fleuve et des fruits de mer du port. En Amtrak, Providence est à 33 minutes et New York à 3 h 41.',
      'Boston è la città del Freedom Trail, del Fenway Park, di Harvard oltre il fiume e del pesce fresco sul porto. Con l’Amtrak, Providence è a 33 minuti e New York a 3 h 41.',
      'Boston ist die Stadt des Freedom Trail, des Fenway Park, von Harvard jenseits des Flusses und frischer Meeresfrüchte am Hafen. Mit Amtrak ist Providence 33 Minuten entfernt, New York 3 h 41.',
      'Boston é a cidade da Freedom Trail, do Fenway Park, de Harvard do outro lado do rio e dos frutos do mar frescos no porto. De Amtrak, Providence fica a 33 minutos e Nova York a 3 h 41.',
      'ボストンはフリーダム・トレイル、フェンウェイ・パーク、川向こうのハーバード大学、港の新鮮なシーフードの街。アムトラックでプロビデンスまで33分、ニューヨークまで3時間41分です。',
      '波士顿有自由之路、芬威球场、河对岸的哈佛大学和港口的新鲜海鲜。乘美铁到普罗维登斯 33 分钟，到纽约 3 小时 41 分钟。'),
    must: [
      { k: 'freedom-trail', q: 'Freedom Trail Boston tour', n: same('Freedom Trail'),
        d: L8('Red-brick line through the city linking 16 sites of the American Revolution.', 'Línea de ladrillo rojo por la ciudad que une 16 lugares de la Revolución estadounidense.', 'Ligne de briques rouges à travers la ville reliant 16 sites de la Révolution américaine.', 'Linea di mattoni rossi che collega 16 luoghi della Rivoluzione americana.', 'Rote Backsteinlinie durch die Stadt zu 16 Stätten der Amerikanischen Revolution.', 'Linha de tijolos vermelhos pela cidade que liga 16 locais da Revolução Americana.', 'アメリカ独立革命ゆかりの16か所を結ぶ、街中の赤れんがの道。', '城中的红砖步道，串联 16 处美国革命史迹。') },
      { k: 'fenway-park', q: 'Fenway Park tour', n: same('Fenway Park'),
        d: L8('The oldest major league ballpark, home of the Red Sox; tours run on non-game hours.', 'El estadio de béisbol de Grandes Ligas más antiguo, casa de los Red Sox; hay visitas fuera de los partidos.', 'Le plus ancien stade de la Ligue majeure de baseball, celui des Red Sox ; visites hors matchs.', 'Il più antico stadio della Major League, casa dei Red Sox; visite fuori dagli orari delle partite.', 'Das älteste Stadion der Major League, Heimat der Red Sox; Führungen außerhalb der Spielzeiten.', 'O estádio de beisebol mais antigo da liga principal, casa dos Red Sox; há visitas fora dos jogos.', 'メジャーリーグ最古の球場で、レッドソックスの本拠地。試合のない時間にツアーがあります。', '美国职棒大联盟最古老的球场，红袜队主场，非比赛时段可参观。') },
      { k: 'harvard', q: 'Harvard University tour', n: L8('Harvard and Cambridge', 'Harvard y Cambridge', 'Harvard et Cambridge', 'Harvard e Cambridge', 'Harvard und Cambridge', 'Harvard e Cambridge', 'ハーバード大学とケンブリッジ', '哈佛和剑桥'),
        d: L8('Campus tours of America’s oldest university, across the Charles River.', 'Visitas al campus de la universidad más antigua de EE. UU., al otro lado del río Charles.', 'Visites du campus de la plus ancienne université américaine, de l’autre côté de la Charles.', 'Visite del campus della più antica università americana, oltre il fiume Charles.', 'Campustouren durch die älteste Universität der USA jenseits des Charles River.', 'Visitas ao campus da universidade mais antiga dos EUA, do outro lado do rio Charles.', 'チャールズ川の対岸にある、アメリカ最古の大学のキャンパスツアー。', '游览查尔斯河对岸、美国最古老大学的校园。') },
      { k: 'museum-of-fine-arts-boston', q: 'Museum of Fine Arts Boston', n: L8('Museum of Fine Arts', 'Museo de Bellas Artes', 'Musée des Beaux-Arts', 'Museo di Belle Arti', 'Museum of Fine Arts', 'Museu de Belas Artes', 'ボストン美術館', '波士顿美术馆'),
        d: L8('Large art museum with collections from ancient Egypt to the Impressionists.', 'Gran museo de arte con colecciones desde el antiguo Egipto hasta los impresionistas.', 'Grand musée d’art, de l’Égypte ancienne aux impressionnistes.', 'Grande museo d’arte con collezioni dall’antico Egitto agli impressionisti.', 'Großes Kunstmuseum mit Sammlungen vom alten Ägypten bis zu den Impressionisten.', 'Grande museu de arte com coleções do antigo Egito aos impressionistas.', '古代エジプトから印象派まで幅広いコレクションを持つ大美術館。', '大型美术馆，藏品从古埃及到印象派。') },
      { k: 'boston-whale-watching', q: 'Boston whale watching', n: L8('Harbour cruise and whale watching', 'Crucero por el puerto y avistamiento de ballenas', 'Croisière dans le port et observation des baleines', 'Crociera nel porto e avvistamento balene', 'Hafenrundfahrt und Walbeobachtung', 'Cruzeiro pelo porto e observação de baleias', 'ハーバー・クルーズとホエール・ウォッチング', '港口游船和观鲸'),
        d: L8('Boat trips from the waterfront; whale-watching cruises run in the warmer months.', 'Paseos en barco desde el puerto; los de avistamiento de ballenas salen en los meses cálidos.', 'Sorties en bateau depuis le port ; l’observation des baleines se fait aux beaux jours.', 'Gite in barca dal porto; l’avvistamento delle balene si fa nei mesi caldi.', 'Bootsfahrten ab dem Hafen; Walbeobachtung in den wärmeren Monaten.', 'Passeios de barco a partir do porto; a observação de baleias acontece nos meses quentes.', '港から出る船旅。ホエール・ウォッチングは暖かい季節に催行されます。', '从海滨出发的游船，观鲸团在温暖月份出航。') },
      { k: 'faneuil-hall', q: 'Faneuil Hall Quincy Market', n: L8('Faneuil Hall and Quincy Market', 'Faneuil Hall y Quincy Market', 'Faneuil Hall et Quincy Market', 'Faneuil Hall e Quincy Market', 'Faneuil Hall und Quincy Market', 'Faneuil Hall e Quincy Market', 'ファニエル・ホールとクインシー・マーケット', '法尼尔厅和昆西市场'),
        d: L8('Historic meeting hall and food market, a stop on the Freedom Trail.', 'Histórico salón de reuniones y mercado de comida, parada del Freedom Trail.', 'Halle historique et marché gourmand, étape du Freedom Trail.', 'Storica sala di riunioni e mercato gastronomico, tappa del Freedom Trail.', 'Historische Versammlungshalle und Food-Markt, Station des Freedom Trail.', 'Histórico salão de reuniões e mercado de comida, parada da Freedom Trail.', '歴史ある集会所とフードマーケット。フリーダム・トレイルの立ち寄り先です。', '历史悠久的集会厅和美食市场，是自由之路的一站。') }
    ],
    day: [['boston-providence', L8('Providence', 'Providence', 'Providence', 'Providence', 'Providence', 'Providence', 'プロビデンス', '普罗维登斯')]],
    facts: [
      ['boston-providence', L8('Providence', 'Providence', 'Providence', 'Providence', 'Providence', 'Providence', 'プロビデンス', '普罗维登斯')],
      ['boston-new-haven', L8('New Haven', 'New Haven', 'New Haven', 'New Haven', 'New Haven', 'New Haven', 'ニューヘイブン', '纽黑文')],
      ['boston-portland-maine', L8('Portland (Maine)', 'Portland (Maine)', 'Portland (Maine)', 'Portland (Maine)', 'Portland (Maine)', 'Portland (Maine)', 'ポートランド（メイン州）', '波特兰（缅因州）')],
      ['new-york-boston', L8('New York', 'Nueva York', 'New York', 'New York', 'New York', 'Nova York', 'ニューヨーク', '纽约')]
    ],
    faqExtra: L8(
      ['What is the Freedom Trail?', 'A red-brick line of about 4 km (2.5 miles) that links 16 historic sites; you can walk it alone or on a guided tour.'],
      ['¿Qué es el Freedom Trail?', 'Una línea de ladrillo rojo de unos 4 km que une 16 lugares históricos; se puede recorrer solo o con visita guiada.'],
      ['Qu’est-ce que le Freedom Trail ?', 'Une ligne de briques rouges d’environ 4 km reliant 16 sites historiques, à parcourir seul ou en visite guidée.'],
      ['Che cos’è il Freedom Trail?', 'Una linea di mattoni rossi di circa 4 km che collega 16 luoghi storici; si percorre da soli o con visita guidata.'],
      ['Was ist der Freedom Trail?', 'Eine etwa 4 km lange rote Backsteinlinie zu 16 historischen Stätten; allein oder mit Führung begehbar.'],
      ['O que é a Freedom Trail?', 'Uma linha de tijolos vermelhos de cerca de 4 km que liga 16 locais históricos; dá para percorrê-la sozinho ou com visita guiada.'],
      ['フリーダム・トレイルとは？', '16の史跡を結ぶ約4kmの赤れんがの道です。個人でもガイドツアーでも歩けます。'],
      ['自由之路是什么？', '一条约 4 公里的红砖步道，串联 16 处历史遗迹，可自行步行或跟团。'])
  },
  {
    ...US, slug: 'philadelphia', gyg: 'Philadelphia',
    name: L8('Philadelphia', 'Filadelfia', 'Philadelphie', 'Filadelfia', 'Philadelphia', 'Filadélfia', 'フィラデルフィア', '费城'),
    photo: { url: px(27585622), page: 'https://www.pexels.com/photo/city-hall-philadelphia-27585622/',
      alt: L8('Philadelphia City Hall and skyline', 'El Ayuntamiento y los rascacielos de Filadelfia', 'L’hôtel de ville et les gratte-ciel de Philadelphie', 'Il municipio e i grattacieli di Filadelfia', 'Rathaus und Skyline von Philadelphia', 'A prefeitura e os arranha-céus de Filadélfia', 'フィラデルフィア市庁舎と街並み', '费城市政厅和天际线') },
    tldr: L8(
      'Philadelphia is where the United States was born: Independence Hall, the Liberty Bell, the Rocky Steps and the Reading Terminal Market. By Amtrak, Baltimore is 1 h 02 min away, New York 1 h 06 min and Washington 1 h 36 min.',
      'Filadelfia es donde nació Estados Unidos: el Independence Hall, la Campana de la Libertad, las escaleras de Rocky y el Reading Terminal Market. En Amtrak, Baltimore queda a 1 h 02 min, Nueva York a 1 h 06 min y Washington a 1 h 36 min.',
      'Philadelphie est le berceau des États-Unis : l’Independence Hall, la Liberty Bell, les marches de Rocky et le Reading Terminal Market. En Amtrak, Baltimore est à 1 h 02, New York à 1 h 06 et Washington à 1 h 36.',
      'Filadelfia è dove sono nati gli Stati Uniti: l’Independence Hall, la Liberty Bell, i gradini di Rocky e il Reading Terminal Market. Con l’Amtrak, Baltimora è a 1 h 02, New York a 1 h 06 e Washington a 1 h 36.',
      'Philadelphia ist der Geburtsort der USA: Independence Hall, Liberty Bell, die Rocky-Treppe und der Reading Terminal Market. Mit Amtrak ist Baltimore 1 h 02 entfernt, New York 1 h 06 und Washington 1 h 36.',
      'Filadélfia é onde os Estados Unidos nasceram: o Independence Hall, o Sino da Liberdade, a escadaria de Rocky e o Reading Terminal Market. De Amtrak, Baltimore fica a 1 h 02, Nova York a 1 h 06 e Washington a 1 h 36.',
      'フィラデルフィアはアメリカ誕生の地。独立記念館、自由の鐘、ロッキー・ステップ、リーディング・ターミナル・マーケットが見どころです。アムトラックでボルチモアまで1時間2分、ニューヨークまで1時間6分、ワシントンまで1時間36分です。',
      '费城是美国的诞生地，有独立厅、自由钟、洛奇台阶和雷丁车站市场。乘美铁到巴尔的摩 1 小时 2 分钟，到纽约 1 小时 6 分钟，到华盛顿 1 小时 36 分钟。'),
    must: [
      { k: 'independence-hall', q: 'Independence Hall Philadelphia', n: L8('Independence Hall', 'Independence Hall', 'Independence Hall', 'Independence Hall', 'Independence Hall', 'Independence Hall', '独立記念館', '独立厅'),
        d: L8('Where the Declaration of Independence and the Constitution were signed; a UNESCO World Heritage Site.', 'Donde se firmaron la Declaración de Independencia y la Constitución; Patrimonio de la Humanidad.', 'Lieu de signature de la Déclaration d’indépendance et de la Constitution ; patrimoine mondial.', 'Dove furono firmate la Dichiarazione d’indipendenza e la Costituzione; patrimonio mondiale.', 'Hier wurden Unabhängigkeitserklärung und Verfassung unterzeichnet; UNESCO-Welterbe.', 'Onde foram assinadas a Declaração de Independência e a Constituição; Patrimônio Mundial.', '独立宣言と合衆国憲法が署名された場所。世界遺産です。', '签署《独立宣言》和美国宪法的地方，列入世界遗产。') },
      { k: 'liberty-bell', q: 'Liberty Bell Philadelphia', n: L8('Liberty Bell', 'Campana de la Libertad', 'Liberty Bell', 'Campana della Libertà', 'Liberty Bell', 'Sino da Liberdade', '自由の鐘', '自由钟'),
        d: L8('The cracked bell that became a symbol of freedom, free to visit across from Independence Hall.', 'La campana agrietada que se volvió símbolo de libertad; se visita gratis frente al Independence Hall.', 'La cloche fêlée devenue symbole de liberté, visible gratuitement face à l’Independence Hall.', 'La campana incrinata diventata simbolo di libertà, visitabile gratis di fronte all’Independence Hall.', 'Die gesprungene Glocke, Symbol der Freiheit, kostenlos gegenüber der Independence Hall zu sehen.', 'O sino rachado que virou símbolo da liberdade; visita gratuita em frente ao Independence Hall.', '自由の象徴となったひび割れた鐘。独立記念館の向かいで無料で見学できます。', '有裂痕的自由象征之钟，在独立厅对面可免费参观。') },
      { k: 'philadelphia-museum-of-art', q: 'Philadelphia Museum of Art Rocky Steps', n: L8('Museum of Art and Rocky Steps', 'Museo de Arte y escaleras de Rocky', 'Musée d’art et marches de Rocky', 'Museo d’arte e gradini di Rocky', 'Kunstmuseum und Rocky-Treppe', 'Museu de Arte e escadaria de Rocky', 'フィラデルフィア美術館とロッキー・ステップ', '费城艺术博物馆和洛奇台阶'),
        d: L8('Large art museum whose front steps were made famous by the film Rocky.', 'Gran museo de arte cuyas escaleras de entrada se hicieron famosas por la película Rocky.', 'Grand musée d’art dont les marches ont été rendues célèbres par le film Rocky.', 'Grande museo d’arte i cui gradini d’ingresso sono diventati famosi con il film Rocky.', 'Großes Kunstmuseum, dessen Eingangstreppe durch den Film Rocky berühmt wurde.', 'Grande museu de arte cuja escadaria ficou famosa com o filme Rocky.', '映画「ロッキー」で有名になった正面階段のある大美術館。', '大型艺术博物馆，门前台阶因电影《洛奇》而闻名。') },
      { k: 'reading-terminal-market', q: 'Reading Terminal Market food tour', n: same('Reading Terminal Market'),
        d: L8('Historic indoor food market, the place to try a Philly cheesesteak.', 'Histórico mercado de comida cubierto, el lugar para probar un Philly cheesesteak.', 'Marché couvert historique, l’endroit pour goûter un Philly cheesesteak.', 'Storico mercato coperto, il posto giusto per provare un Philly cheesesteak.', 'Historische Markthalle, der Ort für ein Philly Cheesesteak.', 'Histórico mercado coberto, o lugar para provar um Philly cheesesteak.', 'フィリー・チーズステーキを味わえる歴史ある屋内市場。', '历史悠久的室内美食市场，可品尝费城芝士牛肉三明治。') },
      { k: 'eastern-state-penitentiary', q: 'Eastern State Penitentiary', n: same('Eastern State Penitentiary'),
        d: L8('Former prison turned museum, where Al Capone was once held.', 'Antigua cárcel convertida en museo, donde estuvo preso Al Capone.', 'Ancienne prison devenue musée, où fut détenu Al Capone.', 'Ex prigione diventata museo, dove fu detenuto Al Capone.', 'Ehemaliges Gefängnis, heute Museum, in dem einst Al Capone saß.', 'Antiga prisão transformada em museu, onde Al Capone ficou preso.', 'アル・カポネも収監された、博物館になった元刑務所。', '改建为博物馆的旧监狱，阿尔·卡彭曾被关押于此。') },
      { k: 'elfreths-alley', q: "Elfreth's Alley Philadelphia", n: L8('Elfreth’s Alley', 'Elfreth’s Alley', 'Elfreth’s Alley', 'Elfreth’s Alley', 'Elfreth’s Alley', 'Elfreth’s Alley', 'エルフレス小路', '埃尔夫雷斯巷'),
        d: L8('One of the oldest residential streets in the United States, lined with 18th-century houses.', 'Una de las calles residenciales más antiguas de EE. UU., con casas del siglo XVIII.', 'L’une des plus anciennes rues résidentielles des États-Unis, bordée de maisons du XVIIIe siècle.', 'Una delle strade residenziali più antiche degli Stati Uniti, con case del Settecento.', 'Eine der ältesten Wohnstraßen der USA mit Häusern aus dem 18. Jahrhundert.', 'Uma das ruas residenciais mais antigas dos EUA, com casas do século XVIII.', '18世紀の家が並ぶ、アメリカで最も古い住宅街のひとつ。', '美国最古老的住宅街之一，两旁是 18 世纪的房屋。') }
    ],
    day: [
      ['philadelphia-lancaster', L8('Lancaster', 'Lancaster', 'Lancaster', 'Lancaster', 'Lancaster', 'Lancaster', 'ランカスター', '兰开斯特')],
      ['philadelphia-baltimore', L8('Baltimore', 'Baltimore', 'Baltimore', 'Baltimora', 'Baltimore', 'Baltimore', 'ボルチモア', '巴尔的摩')],
      ['new-york-philadelphia', L8('New York', 'Nueva York', 'New York', 'New York', 'New York', 'Nova York', 'ニューヨーク', '纽约')],
      ['philadelphia-harrisburg', L8('Harrisburg', 'Harrisburg', 'Harrisburg', 'Harrisburg', 'Harrisburg', 'Harrisburg', 'ハリスバーグ', '哈里斯堡')]
    ],
    facts: [
      ['philadelphia-baltimore', L8('Baltimore', 'Baltimore', 'Baltimore', 'Baltimora', 'Baltimore', 'Baltimore', 'ボルチモア', '巴尔的摩')],
      ['new-york-philadelphia', L8('New York', 'Nueva York', 'New York', 'New York', 'New York', 'Nova York', 'ニューヨーク', '纽约')],
      ['philadelphia-washington', L8('Washington', 'Washington', 'Washington', 'Washington', 'Washington', 'Washington', 'ワシントン', '华盛顿')],
      ['philadelphia-lancaster', L8('Lancaster', 'Lancaster', 'Lancaster', 'Lancaster', 'Lancaster', 'Lancaster', 'ランカスター', '兰开斯特')]
    ],
    faqExtra: L8(
      ['Do you need tickets for Independence Hall?', 'Yes, for most of the year entry is with a free timed ticket; the Liberty Bell needs no ticket.'],
      ['¿Hace falta entrada para el Independence Hall?', 'Sí, durante casi todo el año se entra con una entrada gratuita con horario; la Campana de la Libertad no necesita entrada.'],
      ['Faut-il un billet pour l’Independence Hall ?', 'Oui, la plupart de l’année l’entrée se fait avec un billet horaire gratuit ; la Liberty Bell n’en demande pas.'],
      ['Serve il biglietto per l’Independence Hall?', 'Sì, per gran parte dell’anno si entra con un biglietto gratuito a orario; per la Liberty Bell non serve.'],
      ['Braucht man Tickets für die Independence Hall?', 'Ja, den Großteil des Jahres mit kostenlosem Zeitfenster-Ticket; für die Liberty Bell braucht man keins.'],
      ['É preciso ingresso para o Independence Hall?', 'Sim, durante quase todo o ano a entrada é com ingresso gratuito com horário; o Sino da Liberdade não exige ingresso.'],
      ['独立記念館の見学にチケットは必要？', 'はい。年間の大半は無料の時間指定チケットで入場します。自由の鐘はチケット不要です。'],
      ['参观独立厅需要门票吗？', '需要，一年中大部分时间凭免费限时票入场；自由钟无需门票。'])
  }
];
