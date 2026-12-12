#!/usr/bin/env node
/**
 * Genera /que-hacer/<ciudad>/ (inglés) y /que-hacer/<ciudad>/<idioma>/: entradas, tours y actividades por ciudad
 * con widgets en vivo de Klook (precio en vivo) y GetYourGuide, datos reales de tren (assets/data/route-data.json),
 * imperdibles sin precio, excursiones de un día, tabla de rutas y FAQ con esquema. 12-dic-2026: Osaka en en + ja.
 * Misma plantilla que /destinos/ e /itinerarios/. Después: python3 scripts/unify-footer.py && python3 scripts/fix-nav-lang.py
 * y agregar las URLs al sitemap (este script lo hace, idempotente) + python3 scripts/split-sitemaps.py.
 * Uso: node scripts/generate-que-hacer.js
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const AFF = 'https://voxa-production-dc15.up.railway.app/affiliate';
const SITE = 'https://glosx.app';
const TODAY = new Date().toISOString().slice(0, 10);
const tpl = fs.readFileSync(path.join(ROOT, 'destinos/hallstatt/index.html'), 'utf8');
const css = tpl.match(/<style>[\s\S]*?<\/style>/)[0];
const nav = tpl.match(/<a href="\/" class="nav-logo[\s\S]*?<\/a>/)[0];
const gaLoader = tpl.match(/<script>\/\* GA4 se carga[\s\S]*?<\/script>/)[0];
const FOOTER = JSON.parse(fs.readFileSync(path.join(__dirname, 'generate-itineraries.js'), 'utf8').match(/^const FOOTER = (\{.*\});$/m)[1]);
const RD = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/route-data.json'), 'utf8'));
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HREFLANG = { zh: 'zh-Hans' }, hl = (lg) => HREFLANG[lg] || lg;
const LANG_NAMES = { en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', de: 'Deutsch', pt: 'Português', ja: '日本語', zh: '简体中文' };
const homeOf = (lg) => (lg === 'en' ? '/' : `/${lg}/`);
const hubOf = (lg) => `/que-hacer/${lg === 'en' ? '' : lg + '/'}`;
const urlOf = (slug, lg) => `${SITE}/que-hacer/${slug}/${lg === 'en' ? '' : lg + '/'}`;
const ld = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`;
const org = { '@type': 'Organization', name: 'GLOSX', alternateName: 'WoW Train', '@id': `${SITE}/#organization`, url: `${SITE}/` };
const dur = (m, lg) => { const h = Math.floor(m / 60), mi = m % 60; if (lg === 'ja') return (h ? `${h}時間` : '') + (mi || !h ? `${mi}分` : ''); if (lg === 'zh') return ((h ? `${h} 小时` : '') + (mi || !h ? ` ${mi} 分钟` : '')).trim(); return h ? (mi ? `${h} h ${String(mi).padStart(2, '0')} min` : `${h} h`) : `${mi} min`; };

// Textos de la plantilla por idioma (los 6 idiomas restantes se agregan después de revisar en y ja)
const T = {
  en: { code: 'EN', back: '← Discover', crumbHome: 'Home', crumb: 'Things to do', photo: 'Photo',
    h1: (c) => `Things to do in ${c}: tickets, tours and activities`,
    title: (c) => `Things to Do in ${c} (${new Date().getFullYear()}): Tickets, Tours & Day Trips`,
    desc: (c, p) => `What to do in ${c}: the most-booked tickets and tours with live prices, must-sees and day trips by train. Book on ${p}.`, moreC: (r) => `More cities in ${r}`,
    top: (c) => `Most booked in ${c}`, topLead: 'Live prices and reviews from Klook, updated by Klook itself.', tickets: 'Attraction tickets', tours: 'Tours and food tours',
    more: (c) => `More activities in ${c} on GetYourGuide`, moreLead: 'Photos, duration and reviews from GetYourGuide. The price appears on GetYourGuide.',
    must: (c) => `Must-see places in ${c}`, see: 'See tickets on Klook', facts: 'Key facts', day: (c) => `Day trips by train from ${c}`, dayLead: (c) => `Places under 2 hours by train from ${c}, with the fastest train time:`,
    trains: (c) => `How to get to ${c} by train`, trLead: (c) => `Train routes to and from ${c} on WoW Train, sorted by travel time:`, th: ['Route', 'Fastest train'],
    itin: (c) => `See the 3-day ${c} itinerary`, plan: 'Plan your trip with AI', faq: 'Frequently asked questions', all: (c, p) => `See everything in ${c} on ${p} →`,
    note: 'Prices and availability are set by Klook and GetYourGuide and may change. WoW Train earns a commission if you book, at no extra cost to you.' },
  ja: { code: 'JA', back: '← 探す', crumbHome: 'ホーム', crumb: '観光・アクティビティ', photo: '写真',
    h1: (c) => `${c}の観光・アクティビティ：チケットとツアー`,
    title: (c) => `${c}の観光（${new Date().getFullYear()}年）｜チケット・ツアー・日帰り旅`,
    desc: (c, p) => `${c}でやること：人気のチケットとツアーを最新料金で比較、定番スポット、電車で行ける日帰り旅。${p}で予約できます。`, moreC: (r) => `${r}のほかの都市`,
    top: (c) => `${c}で人気の予約`, topLead: 'Klookが自動で更新する最新の料金と口コミです。', tickets: '入場チケット', tours: 'ツアー・食べ歩き',
    more: (c) => `GetYourGuideで見る${c}のアクティビティ`, moreLead: 'GetYourGuideの写真・所要時間・口コミ。料金はGetYourGuideで表示されます。',
    must: (c) => `${c}の定番スポット`, see: 'Klookでチケットを見る', facts: '基本情報', day: (c) => `${c}から電車で行く日帰り旅`, dayLead: (c) => `${c}から電車で2時間以内の場所（最速の所要時間）：`,
    trains: (c) => `${c}への電車での行き方`, trLead: (c) => `WoW Trainで見る${c}発着の列車ルート（所要時間順）：`, th: ['ルート', '最速の列車'],
    itin: (c) => `${c}3日間の旅程を見る`, plan: 'AIで旅のプランを作る', faq: 'よくある質問', all: (c, p) => `${p}で${c}をすべて見る →`,
    note: '料金と空き状況はKlookとGetYourGuideが設定し、変わることがあります。予約があるとWoW Trainに手数料が入りますが、お客様の負担は増えません。' }
};

// Ciudades. kl = número de ciudad de Klook (verificado en klook.com 12-dic-2026); gyg = nombre para GetYourGuide.
const CITIES = [{
  slug: 'osaka', kl: 29, gyg: 'Osaka', itin: '3-days-in-osaka',
  name: { en: 'Osaka', ja: '大阪' },
  photo: { url: 'https://images.pexels.com/photos/31218426/pexels-photo-31218426.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', page: 'https://www.pexels.com/photo/vibrant-street-scene-in-osaka-s-namba-district-31218426/', alt: { en: 'Street in the Namba district of Osaka', ja: '大阪・なんばの街並み' } },
  tldr: {
    en: 'Osaka is Japan’s food and entertainment city: Universal Studios Japan, Osaka Castle, the neon of Dotonbori and street food in Kuromon Market. It is also the best base for day trips by train: Kyoto and Kobe are less than 15 minutes away on the fastest trains.',
    ja: '大阪は「食」と「エンタメ」の街。ユニバーサル・スタジオ・ジャパン、大阪城、道頓堀のネオン、黒門市場の食べ歩きが定番です。日帰り旅の拠点にも便利で、京都と神戸へは最速の列車で15分以内です。'
  },
  must: [
    { k: 'universal-studios-japan', n: { en: 'Universal Studios Japan', ja: 'ユニバーサル・スタジオ・ジャパン' }, d: { en: 'Theme park with Super Nintendo World and The Wizarding World of Harry Potter. Express Passes cut the queues.', ja: 'スーパー・ニンテンドー・ワールドやハリー・ポッターのエリアがあるテーマパーク。エクスプレス・パスで待ち時間を短縮できます。' } },
    { k: 'osaka-castle', n: { en: 'Osaka Castle', ja: '大阪城' }, d: { en: 'The city’s landmark, with a museum inside the main tower and a large park around it.', ja: '大阪のシンボル。天守閣の中は博物館で、まわりには広い公園があります。' } },
    { k: 'dotonbori', n: { en: 'Dotonbori', ja: '道頓堀' }, d: { en: 'Canal-side street of neon signs and street food; river cruises run along the canal.', ja: 'ネオン看板と食べ歩きの通り。運河ではリバークルーズも楽しめます。' } },
    { k: 'kuromon-market', n: { en: 'Kuromon Market', ja: '黒門市場' }, d: { en: 'Covered market for fresh seafood and street food; food tours often start here.', ja: '新鮮な海鮮と食べ歩きの市場。フードツアーの出発点にもなっています。' } },
    { k: 'umeda-sky-building', n: { en: 'Umeda Sky Building', ja: '梅田スカイビル' }, d: { en: 'Open-air observatory on the 40th floor with views over the whole city.', ja: '40階の屋外展望台から街を一望できます。' } },
    { k: 'osaka-aquarium-kaiyukan', n: { en: 'Osaka Aquarium Kaiyukan', ja: '海遊館' }, d: { en: 'One of the largest aquariums in Japan, with whale sharks in its central tank.', ja: '日本最大級の水族館。中央の大水槽ではジンベエザメが泳いでいます。' } }
  ],
  // excursiones de un día: [ruta, ciudad]; la duración sale de route-data.json
  day: [['osaka-kyoto', { en: 'Kyoto', ja: '京都' }], ['osaka-kobe', { en: 'Kobe', ja: '神戸' }], ['osaka-himeji', { en: 'Himeji', ja: '姫路' }], ['osaka-wakayama', { en: 'Wakayama', ja: '和歌山' }]],
  faq: (lg, m) => lg === 'ja' ? [
    ['大阪から京都まで電車で何分？', `最速の列車で約${dur(m['osaka-kyoto'], 'ja')}です。日帰りで十分に回れます。`],
    ['関西空港から大阪市内への行き方は？', `電車で約${dur(m['kansai-airport-osaka'], 'ja')}です。`],
    ['東京から大阪まで新幹線でどのくらい？', `最速の新幹線で約${dur(m['tokyo-osaka'], 'ja')}です。`],
    ['ユニバーサル・スタジオ・ジャパンのチケットはどこで買える？', 'Klookでスタジオ・パスとエクスプレス・パスを購入できます。このページで最新の料金を確認できます。']
  ] : [
    ['How long is the train from Osaka to Kyoto?', `About ${dur(m['osaka-kyoto'], 'en')} on the fastest train, so it is an easy day trip.`],
    ['How do you get from Kansai Airport to Osaka?', `By train, in about ${dur(m['kansai-airport-osaka'], 'en')}.`],
    ['How long is the Shinkansen from Tokyo to Osaka?', `About ${dur(m['tokyo-osaka'], 'en')} on the fastest Shinkansen.`],
    ['Where can you buy Universal Studios Japan tickets?', 'Klook sells the Studio Pass and the Express Pass; this page shows their current price.']
  ]
}];
const LANGS = ['en', 'es', 'fr', 'it', 'de', 'pt', 'ja', 'zh'];
// preguntas de tren genéricas (ciudades con faqExtra): [pregunta, respuesta]; "el aeropuerto…" se usa sin artículo en la pregunta
const noArt = (n) => n.replace(/^(el|la|l’|o|a|the) /i, '');
const frDe = (a) => (/^[aeiouhâéèêîôûAEIOUHÉ]/.test(a) ? `d’${a}` : `de ${a}`);
const FQ = {
  en: (a, b, d) => [`How long is the train from ${a} to ${noArt(b)}?`, `About ${d} on the fastest train.`],
  es: (a, b, d) => [`¿Cuánto tarda el tren de ${a} a ${noArt(b)}?`, `Alrededor de ${d} en el tren más rápido.`],
  fr: (a, b, d) => [`Combien de temps dure le train ${frDe(a)} à ${noArt(b)} ?`, `Environ ${d} avec le train le plus rapide.`],
  it: (a, b, d) => [`Quanto dura il treno da ${a} a ${noArt(b)}?`, `Circa ${d} con il treno più veloce.`],
  de: (a, b, d) => [`Wie lange fährt der Zug von ${a} nach ${b}?`, `Etwa ${d} mit dem schnellsten Zug.`],
  pt: (a, b, d) => [`Quanto tempo leva o trem de ${a} a ${noArt(b)}?`, `Cerca de ${d} no trem mais rápido.`],
  ja: (a, b, d) => [`${a}から${b}まで電車でどのくらい？`, `最速の列車で約${d}です。`],
  zh: (a, b, d) => [`从${a}到${b}坐火车要多久？`, `最快的列车约 ${d}。`]
};
// 12-dic-2026: los otros 6 idiomas (español neutro)
Object.assign(T, {
  es: { code: 'ES', back: '← Descubre', crumbHome: 'Inicio', crumb: 'Qué hacer', photo: 'Foto',
    h1: (c) => `Qué hacer en ${c}: entradas, tours y actividades`,
    title: (c) => `Qué hacer en ${c} (${new Date().getFullYear()}): entradas, tours y excursiones`,
    desc: (c, p) => `Qué hacer en ${c}: entradas y tours más reservados con precios en vivo, imperdibles y excursiones de un día en tren. Reserva en ${p}.`, moreC: (r) => `Más ciudades en ${r}`,
    top: (c) => `Lo más reservado en ${c}`, topLead: 'Precios y reseñas en vivo de Klook, actualizados por Klook.', tickets: 'Entradas a atracciones', tours: 'Tours y tours gastronómicos',
    more: (c) => `Más actividades en ${c} en GetYourGuide`, moreLead: 'Fotos, duración y reseñas de GetYourGuide. El precio aparece en GetYourGuide.',
    must: (c) => `Imperdibles de ${c}`, see: 'Ver entradas en Klook', facts: 'Datos clave', day: (c) => `Excursiones de un día en tren desde ${c}`, dayLead: (c) => `Lugares a menos de 2 horas en tren desde ${c}, con el tren más rápido:`,
    trains: (c) => `Cómo llegar a ${c} en tren`, trLead: (c) => `Rutas de tren desde y hacia ${c} en WoW Train, ordenadas por duración:`, th: ['Ruta', 'Tren más rápido'],
    itin: (c) => `Ver el itinerario de 3 días en ${c}`, plan: 'Planifica tu viaje con IA', faq: 'Preguntas frecuentes', all: (c, p) => `Ver todo en ${c} en ${p} →`,
    by: (n) => `${/^el /.test(n) ? 'al ' + n.slice(3) : 'a ' + n} en tren`,
    note: 'Los precios y la disponibilidad los fijan Klook y GetYourGuide y pueden cambiar. WoW Train recibe una comisión si reservas, sin costo extra para ti.' },
  fr: { code: 'FR', back: '← Découvrir', crumbHome: 'Accueil', crumb: 'Que faire', photo: 'Photo',
    h1: (c) => `Que faire à ${c} : billets, visites et activités`,
    title: (c) => `Que faire à ${c} (${new Date().getFullYear()}) : billets, visites, excursions`,
    desc: (c, p) => `Que faire à ${c} : billets et visites les plus réservés avec prix en direct, incontournables et excursions en train. Réservez sur ${p}.`, moreC: (r) => `Autres villes : ${r}`,
    top: (c) => `Les plus réservés à ${c}`, topLead: 'Prix et avis en direct de Klook, mis à jour par Klook.', tickets: 'Billets d’attractions', tours: 'Visites et visites gourmandes',
    more: (c) => `Plus d’activités à ${c} sur GetYourGuide`, moreLead: 'Photos, durée et avis de GetYourGuide. Le prix s’affiche sur GetYourGuide.',
    must: (c) => `Les incontournables de ${c}`, see: 'Voir les billets sur Klook', facts: 'Repères', day: (c) => `Excursions d’une journée en train depuis ${c}`, dayLead: (c) => `Lieux à moins de 2 heures de train de ${c}, avec le train le plus rapide :`,
    trains: (c) => `Comment aller à ${c} en train`, trLead: (c) => `Itinéraires en train depuis et vers ${c} sur WoW Train, par durée :`, th: ['Itinéraire', 'Train le plus rapide'],
    itin: (c) => `Voir l’itinéraire de 3 jours à ${c}`, plan: 'Planifiez votre voyage avec l’IA', faq: 'Questions fréquentes', all: (c, p) => `Tout voir à ${c} sur ${p} →`,
    by: (n) => `jusqu’à ${n} en train`,
    note: 'Les prix et la disponibilité sont fixés par Klook et GetYourGuide et peuvent changer. WoW Train touche une commission si vous réservez, sans coût supplémentaire pour vous.' },
  it: { code: 'IT', back: '← Scopri', crumbHome: 'Home', crumb: 'Cosa fare', photo: 'Foto',
    h1: (c) => `Cosa fare a ${c}: biglietti, tour e attività`,
    title: (c) => `Cosa fare a ${c} (${new Date().getFullYear()}): biglietti, tour e gite`,
    desc: (c, p) => `Cosa fare a ${c}: biglietti e tour più prenotati con prezzi in tempo reale, imperdibili e gite in treno. Prenota su ${p}.`, moreC: (r) => `Altre città: ${r}`,
    top: (c) => `I più prenotati a ${c}`, topLead: 'Prezzi e recensioni in tempo reale di Klook, aggiornati da Klook.', tickets: 'Biglietti per le attrazioni', tours: 'Tour e tour gastronomici',
    more: (c) => `Altre attività a ${c} su GetYourGuide`, moreLead: 'Foto, durata e recensioni di GetYourGuide. Il prezzo compare su GetYourGuide.',
    must: (c) => `Da non perdere a ${c}`, see: 'Vedi i biglietti su Klook', facts: 'Dati chiave', day: (c) => `Gite di un giorno in treno da ${c}`, dayLead: (c) => `Luoghi a meno di 2 ore di treno da ${c}, con il treno più veloce:`,
    trains: (c) => `Come arrivare a ${c} in treno`, trLead: (c) => `Tratte in treno da e per ${c} su WoW Train, per durata:`, th: ['Tratta', 'Treno più veloce'],
    itin: (c) => `Vedi l’itinerario di 3 giorni a ${c}`, plan: 'Pianifica il viaggio con l’IA', faq: 'Domande frequenti', all: (c, p) => `Vedi tutto a ${c} su ${p} →`,
    by: (n) => `per ${n} in treno`,
    note: 'Prezzi e disponibilità sono stabiliti da Klook e GetYourGuide e possono cambiare. WoW Train riceve una commissione se prenoti, senza costi aggiuntivi per te.' },
  de: { code: 'DE', back: '← Entdecken', crumbHome: 'Start', crumb: 'Sehenswürdigkeiten', photo: 'Foto',
    h1: (c) => `${c}: Sehenswürdigkeiten, Tickets und Touren`,
    title: (c) => `${c}: Sehenswürdigkeiten ${new Date().getFullYear()}, Tickets & Tagesausflüge`,
    desc: (c, p) => `Sehenswürdigkeiten in ${c}: meistgebuchte Tickets und Touren mit Live-Preisen, Highlights und Tagesausflüge mit dem Zug. Buchbar bei ${p}.`, moreC: (r) => `Weitere Städte: ${r}`,
    top: (c) => `Meistgebucht in ${c}`, topLead: 'Live-Preise und Bewertungen von Klook, von Klook aktualisiert.', tickets: 'Tickets für Sehenswürdigkeiten', tours: 'Touren und Food-Touren',
    more: (c) => `Weitere Aktivitäten in ${c} bei GetYourGuide`, moreLead: 'Fotos, Dauer und Bewertungen von GetYourGuide. Den Preis siehst du bei GetYourGuide.',
    must: (c) => `Highlights in ${c}`, see: 'Tickets bei Klook ansehen', facts: 'Eckdaten', day: (c) => `Tagesausflüge mit dem Zug ab ${c}`, dayLead: (c) => `Ziele unter 2 Stunden Zugfahrt ab ${c}, mit dem schnellsten Zug:`,
    trains: (c) => `So kommst du mit dem Zug nach ${c}`, trLead: (c) => `Zugverbindungen von und nach ${c} bei WoW Train, nach Fahrzeit:`, th: ['Strecke', 'Schnellster Zug'],
    itin: (c) => `3-Tage-Reiseplan für ${c} ansehen`, plan: 'Reise mit KI planen', faq: 'Häufige Fragen', all: (c, p) => `Alles in ${c} bei ${p} ansehen →`,
    by: (n) => `${/^Flughafen/.test(n) ? 'zum ' + n : 'nach ' + n} mit dem Zug`,
    note: 'Preise und Verfügbarkeit legen Klook und GetYourGuide fest; sie können sich ändern. WoW Train erhält eine Provision, wenn du buchst, ohne Mehrkosten für dich.' },
  pt: { code: 'PT', back: '← Descobrir', crumbHome: 'Início', crumb: 'O que fazer', photo: 'Foto',
    h1: (c) => `O que fazer em ${c}: ingressos, passeios e atividades`,
    title: (c) => `O que fazer em ${c} (${new Date().getFullYear()}): ingressos e passeios`,
    desc: (c, p) => `O que fazer em ${c}: ingressos e passeios mais reservados com preços ao vivo, imperdíveis e bate-voltas de trem. Reserve no ${p}.`, moreC: (r) => `Mais cidades: ${r}`,
    top: (c) => `Os mais reservados em ${c}`, topLead: 'Preços e avaliações ao vivo do Klook, atualizados pelo Klook.', tickets: 'Ingressos para atrações', tours: 'Passeios e tours gastronômicos',
    more: (c) => `Mais atividades em ${c} no GetYourGuide`, moreLead: 'Fotos, duração e avaliações do GetYourGuide. O preço aparece no GetYourGuide.',
    must: (c) => `Imperdíveis de ${c}`, see: 'Ver ingressos no Klook', facts: 'Dados principais', day: (c) => `Bate-voltas de trem a partir de ${c}`, dayLead: (c) => `Lugares a menos de 2 horas de trem de ${c}, com o trem mais rápido:`,
    trains: (c) => `Como chegar a ${c} de trem`, trLead: (c) => `Rotas de trem de e para ${c} na WoW Train, por duração:`, th: ['Rota', 'Trem mais rápido'],
    itin: (c) => `Ver o roteiro de 3 dias em ${c}`, plan: 'Planeje a viagem com IA', faq: 'Perguntas frequentes', all: (c, p) => `Ver tudo em ${c} no ${p} →`,
    by: (n) => `até ${n} de trem`,
    note: 'Os preços e a disponibilidade são definidos pelo Klook e pelo GetYourGuide e podem mudar. A WoW Train recebe uma comissão se você reservar, sem custo extra.' },
  zh: { code: 'ZH', back: '← 探索', crumbHome: '首页', crumb: '景点攻略', photo: '图片',
    h1: (c) => `${c}景点与旅游攻略：门票、旅游团和活动`,
    title: (c) => `${c}景点与旅游攻略（${new Date().getFullYear()}）：门票、旅游团和一日游`,
    desc: (c, p) => `${c}玩什么：热门门票和旅游团（实时价格）、必去景点及火车一日游。可在 ${p} 预订。`, moreC: (r) => `${r}的其他城市`,
    top: (c) => `${c}最热门的预订`, topLead: '来自 Klook 的实时价格和评价，由 Klook 自动更新。', tickets: '景点门票', tours: '旅游团和美食团',
    more: (c) => `在 GetYourGuide 查看${c}的更多活动`, moreLead: 'GetYourGuide 的图片、时长和评价。价格显示在 GetYourGuide。',
    must: (c) => `${c}必去景点`, see: '在 Klook 查看门票', facts: '关键信息', day: (c) => `从${c}出发的火车一日游`, dayLead: (c) => `从${c}乘火车 2 小时以内的地方（最快车次）：`,
    trains: (c) => `如何乘火车前往${c}`, trLead: (c) => `WoW Train 上往返${c}的火车路线（按时长排序）：`, th: ['路线', '最快车次'],
    itin: (c) => `查看${c} 3 天行程`, plan: '用 AI 规划行程', faq: '常见问题', all: (c, p) => `在 ${p} 查看${c}的全部 →`,
    by: (n) => `乘火车到${n}`,
    note: '价格和名额由 Klook 和 GetYourGuide 设定，可能变动。通过本站预订，WoW Train 会获得佣金，你无需额外付费。' }
});
T.en.seeG = 'See tickets on GetYourGuide'; T.en.klp = 'Live prices on Klook';
T.es.seeG = 'Ver entradas en GetYourGuide'; T.es.klp = 'Precios en vivo en Klook';
T.fr.seeG = 'Voir les billets sur GetYourGuide'; T.fr.klp = 'Prix en direct sur Klook';
T.it.seeG = 'Vedi i biglietti su GetYourGuide'; T.it.klp = 'Prezzi in tempo reale su Klook';
T.de.seeG = 'Tickets bei GetYourGuide ansehen'; T.de.klp = 'Live-Preise bei Klook';
T.pt.seeG = 'Ver ingressos no GetYourGuide'; T.pt.klp = 'Preços ao vivo no Klook';
T.ja.seeG = 'GetYourGuideでチケットを見る'; T.ja.klp = 'Klookの最新料金';
T.zh.seeG = '在 GetYourGuide 查看门票'; T.zh.klp = 'Klook 实时价格';
T.en.by = (n) => `to ${n} by train`; T.ja.by = (n) => `${n}まで電車で`;
{
  const o = CITIES[0];
  Object.assign(o.name, { es: 'Osaka', fr: 'Osaka', it: 'Osaka', de: 'Osaka', pt: 'Osaka', zh: '大阪' });
  Object.assign(o.photo.alt, { es: 'Calle del barrio de Namba, en Osaka', fr: 'Rue du quartier de Namba à Osaka', it: 'Strada del quartiere di Namba a Osaka', de: 'Straße im Viertel Namba in Osaka', pt: 'Rua do bairro de Namba, em Osaka', zh: '大阪难波街景' });
  Object.assign(o.tldr, {
    es: 'Osaka es la ciudad japonesa de la comida y el entretenimiento: Universal Studios Japan, el Castillo de Osaka, los neones de Dotonbori y la comida callejera del mercado de Kuromon. También es la mejor base para excursiones en tren: Kioto y Kobe quedan a menos de 15 minutos en los trenes más rápidos.',
    fr: 'Osaka est la ville japonaise de la gastronomie et du divertissement : Universal Studios Japan, le château d’Osaka, les néons de Dotonbori et la cuisine de rue du marché de Kuromon. C’est aussi la meilleure base pour les excursions en train : Kyoto et Kobe sont à moins de 15 minutes avec les trains les plus rapides.',
    it: 'Osaka è la città giapponese del cibo e del divertimento: Universal Studios Japan, il Castello di Osaka, i neon di Dotonbori e lo street food del mercato di Kuromon. È anche la base migliore per le gite in treno: Kyoto e Kobe sono a meno di 15 minuti con i treni più veloci.',
    de: 'Osaka ist Japans Stadt für Essen und Unterhaltung: Universal Studios Japan, die Burg Osaka, die Neonlichter von Dotonbori und Streetfood auf dem Kuromon-Markt. Zugleich ist sie die beste Basis für Tagesausflüge mit dem Zug: Kyoto und Kobe liegen mit den schnellsten Zügen weniger als 15 Minuten entfernt.',
    pt: 'Osaka é a cidade japonesa da comida e do entretenimento: Universal Studios Japan, o Castelo de Osaka, os neons de Dotonbori e a comida de rua do mercado de Kuromon. Também é a melhor base para bate-voltas de trem: Kyoto e Kobe ficam a menos de 15 minutos nos trens mais rápidos.',
    zh: '大阪是日本的美食和娱乐之城：日本环球影城、大阪城、道顿堀的霓虹灯，还有黑门市场的街头美食。这里也是火车一日游的最佳据点：乘最快的列车到京都和神户都不到 15 分钟。'
  });
  const M = {
    'universal-studios-japan': [{ es: 'Universal Studios Japan', fr: 'Universal Studios Japan', it: 'Universal Studios Japan', de: 'Universal Studios Japan', pt: 'Universal Studios Japan', zh: '日本环球影城' },
      { es: 'Parque temático con Super Nintendo World y The Wizarding World of Harry Potter. Los Express Pass reducen las filas.', fr: 'Parc à thème avec Super Nintendo World et The Wizarding World of Harry Potter. Les Express Pass réduisent l’attente.', it: 'Parco a tema con Super Nintendo World e The Wizarding World of Harry Potter. Gli Express Pass riducono le code.', de: 'Freizeitpark mit Super Nintendo World und The Wizarding World of Harry Potter. Express Pässe verkürzen die Wartezeit.', pt: 'Parque temático com Super Nintendo World e The Wizarding World of Harry Potter. Os Express Pass reduzem as filas.', zh: '主题乐园，设有超级任天堂世界和哈利·波特魔法世界。快速通行证可以减少排队时间。' }],
    'osaka-castle': [{ es: 'Castillo de Osaka', fr: 'Château d’Osaka', it: 'Castello di Osaka', de: 'Burg Osaka', pt: 'Castelo de Osaka', zh: '大阪城' },
      { es: 'El símbolo de la ciudad, con un museo dentro de la torre principal y un gran parque alrededor.', fr: 'Le symbole de la ville, avec un musée dans le donjon et un grand parc autour.', it: 'Il simbolo della città, con un museo nella torre principale e un grande parco intorno.', de: 'Das Wahrzeichen der Stadt, mit einem Museum im Hauptturm und einem großen Park ringsum.', pt: 'O símbolo da cidade, com um museu na torre principal e um grande parque ao redor.', zh: '大阪的地标，天守阁内是博物馆，周围是大型公园。' }],
    'dotonbori': [{ es: 'Dotonbori', fr: 'Dotonbori', it: 'Dotonbori', de: 'Dotonbori', pt: 'Dotonbori', zh: '道顿堀' },
      { es: 'Calle junto al canal con carteles de neón y comida callejera; por el canal salen cruceros.', fr: 'Rue au bord du canal, néons et cuisine de rue ; des croisières naviguent sur le canal.', it: 'Via lungo il canale con insegne al neon e street food; sul canale partono crociere.', de: 'Straße am Kanal mit Neonschildern und Streetfood; auf dem Kanal fahren Bootstouren.', pt: 'Rua à beira do canal com letreiros de neon e comida de rua; pelo canal saem cruzeiros.', zh: '运河边的街道，霓虹招牌和街头美食，运河上有游船。' }],
    'kuromon-market': [{ es: 'Mercado de Kuromon', fr: 'Marché de Kuromon', it: 'Mercato di Kuromon', de: 'Kuromon-Markt', pt: 'Mercado de Kuromon', zh: '黑门市场' },
      { es: 'Mercado cubierto de mariscos frescos y comida callejera; muchos tours gastronómicos empiezan aquí.', fr: 'Marché couvert de fruits de mer frais et de cuisine de rue ; de nombreuses visites gourmandes y commencent.', it: 'Mercato coperto di pesce fresco e street food; molti tour gastronomici partono da qui.', de: 'Überdachter Markt mit frischen Meeresfrüchten und Streetfood; viele Food-Touren starten hier.', pt: 'Mercado coberto de frutos do mar frescos e comida de rua; muitos tours gastronômicos começam aqui.', zh: '有顶棚的市场，海鲜新鲜，街头小吃多，很多美食团从这里出发。' }],
    'umeda-sky-building': [{ es: 'Umeda Sky Building', fr: 'Umeda Sky Building', it: 'Umeda Sky Building', de: 'Umeda Sky Building', pt: 'Umeda Sky Building', zh: '梅田蓝天大厦' },
      { es: 'Mirador al aire libre en el piso 40, con vista de toda la ciudad.', fr: 'Observatoire en plein air au 40e étage, avec vue sur toute la ville.', it: 'Osservatorio all’aperto al 40° piano, con vista su tutta la città.', de: 'Aussichtsplattform unter freiem Himmel im 40. Stock mit Blick über die ganze Stadt.', pt: 'Mirante ao ar livre no 40º andar, com vista de toda a cidade.', zh: '40 层的露天观景台，可以俯瞰整座城市。' }],
    'osaka-aquarium-kaiyukan': [{ es: 'Acuario Kaiyukan', fr: 'Aquarium Kaiyukan', it: 'Acquario Kaiyukan', de: 'Aquarium Kaiyukan', pt: 'Aquário Kaiyukan', zh: '海游馆' },
      { es: 'Uno de los acuarios más grandes de Japón, con tiburones ballena en su tanque central.', fr: 'L’un des plus grands aquariums du Japon, avec des requins-baleines dans le bassin central.', it: 'Uno degli acquari più grandi del Giappone, con squali balena nella vasca centrale.', de: 'Eines der größten Aquarien Japans, mit Walhaien im zentralen Becken.', pt: 'Um dos maiores aquários do Japão, com tubarões-baleia no tanque central.', zh: '日本最大的水族馆之一，中央大水槽里有鲸鲨。' }]
  };
  o.must.forEach((x) => { Object.assign(x.n, M[x.k][0]); Object.assign(x.d, M[x.k][1]); });
  const DN = { 'osaka-kyoto': { es: 'Kioto', fr: 'Kyoto', it: 'Kyoto', de: 'Kyoto', pt: 'Kyoto', zh: '京都' }, 'osaka-kobe': { es: 'Kobe', fr: 'Kobe', it: 'Kobe', de: 'Kobe', pt: 'Kobe', zh: '神户' },
    'osaka-himeji': { es: 'Himeji', fr: 'Himeji', it: 'Himeji', de: 'Himeji', pt: 'Himeji', zh: '姬路' }, 'osaka-wakayama': { es: 'Wakayama', fr: 'Wakayama', it: 'Wakayama', de: 'Wakayama', pt: 'Wakayama', zh: '和歌山' } };
  o.day.forEach((d) => Object.assign(d[1], DN[d[0]]));
  o.facts = [['osaka-kyoto', o.day[0][1]], ['osaka-kobe', o.day[1][1]], ['kansai-airport-osaka', null], ['tokyo-osaka', null]];
  o.factNames = { 'kansai-airport-osaka': { en: 'Kansai Airport', ja: '関西空港', es: 'el aeropuerto de Kansai', fr: 'l’aéroport du Kansai', it: 'l’aeroporto del Kansai', de: 'Flughafen Kansai', pt: 'o aeroporto de Kansai', zh: '关西机场' },
    'tokyo-osaka': { en: 'Tokyo', ja: '東京', es: 'Tokio', fr: 'Tokyo', it: 'Tokyo', de: 'Tokio', pt: 'Tóquio', zh: '东京' } };
  o.facts[2][1] = o.factNames['kansai-airport-osaka']; o.facts[3][1] = o.factNames['tokyo-osaka'];
  const enjaFaq = o.faq;
  o.faq = (lg, m) => {
    const d = (k) => dur(m[k], lg);
    const F = {
      es: [['¿Cuánto tarda el tren de Osaka a Kioto?', `Unos ${d('osaka-kyoto')} en el tren más rápido, así que es una excursión de un día fácil.`], ['¿Cómo ir del aeropuerto de Kansai a Osaka?', `En tren, en unos ${d('kansai-airport-osaka')}.`], ['¿Cuánto tarda el Shinkansen de Tokio a Osaka?', `Unas ${d('tokyo-osaka')} en el Shinkansen más rápido.`], ['¿Dónde comprar entradas para Universal Studios Japan?', 'Klook vende el Studio Pass y el Express Pass; en esta página ves su precio actual.']],
      fr: [['Combien de temps dure le train d’Osaka à Kyoto ?', `Environ ${d('osaka-kyoto')} avec le train le plus rapide : une excursion d’une journée facile.`], ['Comment aller de l’aéroport du Kansai à Osaka ?', `En train, en environ ${d('kansai-airport-osaka')}.`], ['Combien de temps dure le Shinkansen de Tokyo à Osaka ?', `Environ ${d('tokyo-osaka')} avec le Shinkansen le plus rapide.`], ['Où acheter des billets pour Universal Studios Japan ?', 'Klook vend le Studio Pass et l’Express Pass ; cette page affiche leur prix actuel.']],
      it: [['Quanto dura il treno da Osaka a Kyoto?', `Circa ${d('osaka-kyoto')} con il treno più veloce: una gita di un giorno facile.`], ['Come arrivare dall’aeroporto del Kansai a Osaka?', `In treno, in circa ${d('kansai-airport-osaka')}.`], ['Quanto dura lo Shinkansen da Tokyo a Osaka?', `Circa ${d('tokyo-osaka')} con lo Shinkansen più veloce.`], ['Dove comprare i biglietti per Universal Studios Japan?', 'Klook vende lo Studio Pass e l’Express Pass; in questa pagina vedi il prezzo attuale.']],
      de: [['Wie lange fährt der Zug von Osaka nach Kyoto?', `Etwa ${d('osaka-kyoto')} mit dem schnellsten Zug, also ein einfacher Tagesausflug.`], ['Wie kommt man vom Flughafen Kansai nach Osaka?', `Mit dem Zug in etwa ${d('kansai-airport-osaka')}.`], ['Wie lange fährt der Shinkansen von Tokio nach Osaka?', `Etwa ${d('tokyo-osaka')} mit dem schnellsten Shinkansen.`], ['Wo kauft man Tickets für Universal Studios Japan?', 'Klook verkauft den Studio Pass und den Express Pass; auf dieser Seite siehst du den aktuellen Preis.']],
      pt: [['Quanto tempo leva o trem de Osaka a Kyoto?', `Cerca de ${d('osaka-kyoto')} no trem mais rápido, um bate-volta fácil.`], ['Como ir do aeroporto de Kansai a Osaka?', `De trem, em cerca de ${d('kansai-airport-osaka')}.`], ['Quanto tempo leva o Shinkansen de Tóquio a Osaka?', `Cerca de ${d('tokyo-osaka')} no Shinkansen mais rápido.`], ['Onde comprar ingressos para o Universal Studios Japan?', 'O Klook vende o Studio Pass e o Express Pass; nesta página você vê o preço atual.']],
      zh: [['从大阪到京都坐火车要多久？', `最快的列车约 ${d('osaka-kyoto')}，一日游很轻松。`], ['从关西机场怎么去大阪市区？', `乘火车约 ${d('kansai-airport-osaka')}。`], ['从东京到大阪坐新干线要多久？', `最快的新干线约 ${d('tokyo-osaka')}。`], ['在哪里买日本环球影城门票？', 'Klook 出售影城门票和快速通行证，本页显示当前价格。']]
    };
    return F[lg] || enjaFaq(lg, m);
  };
}


const KL_LOC = { ja: 'ja-JP', zh: 'zh-CN' }, GYG_LOC = { es: 'es-ES', en: 'en-US', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', pt: 'pt-PT', ja: 'ja-JP', zh: 'zh-CN' };
const klWidget = (c, lg, cat, tag) => `<script async src="https://tpwidg.com/content?currency=${lg === 'ja' ? 'JPY' : (c.cur || 'USD')}&amp;trs=534570&amp;shmarker=734304.${tag}&amp;locale=${KL_LOC[lg] || 'en-US'}&amp;city_id=${c.kl}&amp;category=${cat}&amp;amount=3&amp;powered_by=true&amp;campaign_id=137&amp;promo_id=4497" charset="utf-8"></script>`;
const gygWidget = (c, lg, tag) => `<script async src="https://tpwidg.com/content?trs=534570&amp;shmarker=734304.${tag}&amp;place=${encodeURIComponent(c.gyg)}&amp;items=8&amp;locale=${GYG_LOC[lg]}&amp;powered_by=true&amp;campaign_id=108&amp;promo_id=4039" charset="utf-8"></script>`;
// 12-dic-2026: en celular la grilla de GetYourGuide (iframe de ellos, 1 tarjeta por fila) ocupaba ~2.900 px.
// En pantallas < 600 px se cargan 4 actividades y se ven 2; el botón abre el resto. En computadora, igual que antes (8).
const GYG_MORE = { en: 'Show more activities', es: 'Ver más actividades', fr: 'Voir plus d’activités', it: 'Mostra altre attività', de: 'Mehr Aktivitäten anzeigen', pt: 'Ver mais atividades', ja: 'もっと見る', zh: '查看更多活动' };
const gygBlock = (c, lg, tag) => {
  const src = `https://tpwidg.com/content?trs=534570&shmarker=734304.${tag}&place=${encodeURIComponent(c.gyg)}&items=ITEMS&locale=${GYG_LOC[lg]}&powered_by=true&campaign_id=108&promo_id=4039`;
  return `<div class="qh-w qh-gyg"><script>(function(u){var n=document.createElement('script');n.async=true;n.charset='utf-8';n.src=u.replace('ITEMS',window.innerWidth<600?4:8);document.currentScript.parentNode.appendChild(n);})(${JSON.stringify(src)});</script><noscript>${gygWidget(c, lg, tag)}</noscript></div><button type="button" class="qh-more" onclick="this.previousElementSibling.classList.add('open');this.remove();itClick('${tag}-more')">${GYG_MORE[lg]}</button>`;
};
const klUrl = (q, lg) => `${AFF}/klook-experiences?city=${encodeURIComponent(q)}&amp;lang=${lg}`;

const extraCss = `<style>
    .qh-tldr { font-size: 17px; line-height: 1.6; margin: 6px 0 14px; padding: 14px 18px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; }
    .qh-hero { width: 100%; max-height: 380px; object-fit: cover; border-radius: 18px; display: block; margin: 8px 0 6px; }
    .qh-credit { font-size: 12px; color: var(--muted); margin-bottom: 10px; } .qh-credit a { color: inherit; }
    .qh-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; list-style: none; padding: 0; margin: 10px 0 18px; }
    .qh-facts li { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 12px 14px; }
    .qh-facts strong { display: block; font-size: 20px; letter-spacing: -.01em; } .qh-facts span { color: var(--muted); font-size: 14px; }
    .qh-block { margin: 26px 0 8px; } .qh-lead { color: var(--muted); margin: 0 0 10px; font-size: 15px; }
    .qh-w { min-height: 200px; }
    .qh-all { display: inline-block; margin: 10px 0 4px; font-weight: 700; color: var(--primary); text-decoration: none; } .qh-all:hover { text-decoration: underline; }
    .qh-must { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; list-style: none; padding: 0; margin: 12px 0 8px; }
    .qh-must li { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; }
    .qh-must strong { font-size: 18px; } .qh-must p { margin: 0; color: var(--muted); font-size: 15px; flex: 1; }
    .qh-btn { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; margin-top: 8px; border-radius: 12px; background: #FF5B00; color: #fff; font-weight: 700; font-size: 15px; text-decoration: none; }
    .qh-btn::before { content: ""; width: 20px; height: 20px; border-radius: 5px; background: #fff url("/assets/img/fav/klook.com.png") center / 16px 16px no-repeat; }
    .qh-btn:hover { background: #E65200; }   /* 12-dic: naranja de Klook (#FF5B00), como en klook.com */
    .qh-btn-gyg { background: #EB4B1F; } .qh-btn-gyg:hover { background: #d23f15; } .qh-btn-gyg::before { background-image: url("/assets/img/fav/getyourguide.com.png"); } .qh-btn:focus-visible, .qh-all:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
    .qh-table { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; margin: 8px 0 18px; font-size: 15px; }
    .qh-table th, .qh-table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid rgba(20,21,26,0.08); }
    .qh-table th { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); background: rgba(20,21,26,0.03); }
    .qh-table td + td { white-space: nowrap; } .qh-table tbody tr:last-child td { border-bottom: 0; }
    .qh-days { list-style: none; padding: 0; margin: 8px 0 18px; display: flex; flex-wrap: wrap; gap: 8px; }
    .qh-days a { display: inline-block; padding: 9px 15px; border: 1.5px solid #e3e5ec; border-radius: 999px; background: #fff; font-size: 15px; font-weight: 600; color: #1d2030; text-decoration: none; }
    .qh-days a:hover { border-color: var(--primary); color: var(--primary); }
    .qh-cta { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0; }
    .qh-cta a { display: inline-flex; align-items: center; min-height: 46px; padding: 0 18px; border-radius: 12px; font-weight: 700; text-decoration: none; border: 1.5px solid var(--primary); color: var(--primary); background: #fff; }
    .qh-faq details { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 12px 16px; margin: 0 0 10px; }
    .qh-faq summary { font-weight: 700; cursor: pointer; } .qh-faq p { margin: 8px 0 0; color: var(--muted); }
    .qh-note { font-size: 12.5px; color: var(--muted); margin: 18px 0 8px; }
    @media (max-width: 560px) { .qh-facts strong { font-size: 18px; } .qh-table { font-size: 14px; } }
    .qh-more { display: none; }
    @media (max-width: 599px) {
      .qh-gyg { max-height: 760px; overflow: hidden; -webkit-mask-image: linear-gradient(#000 78%, transparent); mask-image: linear-gradient(#000 78%, transparent); }
      .qh-gyg.open { max-height: none; -webkit-mask-image: none; mask-image: none; }
      .qh-more { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 48px; margin: 4px 0 6px; border: 1.5px solid #EB4B1F; border-radius: 12px; background: #fff; color: #EB4B1F; font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
      .qh-more:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
    }
  </style>`;

// título honesto cuando la primera franja no es «lo más reservado» (categoría 3 de Klook = experiencias)
const EXP_H = { en: (n) => `Experiences in ${n}`, es: (n) => `Experiencias en ${n}`, fr: (n) => `Expériences à ${n}`, it: (n) => `Esperienze a ${n}`, de: (n) => `Erlebnisse in ${n}`, pt: (n) => `Experiências em ${n}`, ja: (n) => `${n}の体験`, zh: (n) => `${n}的体验活动` };
function routesOf(c) {
  const dir = path.join(ROOT, 'rutas'), keys = [c.slug, ...(c.alias || [])];   // alias: Hong Kong aparece como hong-kong y hongkong
  return fs.readdirSync(dir).filter((d) => keys.some((k) => d.startsWith(k + '-') || d.endsWith('-' + k)) && !(c.exclude || []).includes(d) && !(c.excludeRe && new RegExp(c.excludeRe).test(d)) && RD[d] && RD[d].m && RD[d].m.train)
    .map((d) => ({ d, t: RD[d].m.train })).sort((a, b) => a.t - b.t);
}
function h1Of(rel) {
  const f = path.join(ROOT, 'rutas', rel, 'index.html');
  if (!fs.existsSync(f)) return null;
  const m = fs.readFileSync(f, 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : null;
}

function page(c, lg) {
  const t = T[lg], cn = c.name[lg], url = urlOf(c.slug, lg), tag = (x) => `que-${c.slug}-${x}`;
  const m = {}; Object.keys(RD).forEach((k) => { if (RD[k] && RD[k].m && RD[k].m.train) m[k] = RD[k].m.train; });
  const routes = routesOf(c);
  const rows = routes.map((r) => { const rel = `${r.d}/${lg === 'en' ? '' : lg + '/'}`; const tx = h1Of(rel); return tx ? `<tr><td><a href="/rutas/${rel}">${esc(tx)}</a></td><td><strong>${dur(r.t, lg)}</strong></td></tr>` : ''; }).filter(Boolean);
  // datos clave: [ruta de route-data.json, nombre del destino por idioma]
  const facts = (c.facts || []).filter(([k, n]) => m[k] && n).map(([k, n]) => `<li><strong>${dur(m[k], lg)}</strong><span>${esc(t.by(n[lg] || n.en))}</span></li>`).join('');
  const days = c.day.filter(([k]) => m[k] && m[k] <= 120).map(([k, n]) => `<li><a href="/rutas/${k}/${lg === 'en' ? '' : lg + '/'}" onclick="itClick('${tag('day')}')">${esc(n[lg])} — ${dur(m[k], lg)}</a></li>`).join('');
  const gp = c.primary === 'gyg';   // Europa y EE. UU.: GetYourGuide es el socio principal
  const must = c.must.map((x) => gp
    ? `<li><strong>${esc(x.n[lg])}</strong><p>${esc(x.d[lg])}</p><a class="qh-btn qh-btn-gyg" href="${AFF}/getyourguide?q=${encodeURIComponent(x.q || (x.n.en + ' ' + c.gyg))}&amp;sub=${tag('must-' + x.k)}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('must-' + x.k)}')">${t.seeG}</a></li>`
    : `<li><strong>${esc(x.n[lg])}</strong><p>${esc(x.d[lg])}</p><a class="qh-btn" href="${klUrl(x.k, lg)}&amp;sub=${tag('m-' + x.k)}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('must-' + x.k)}')">${t.see}</a></li>`).join('\n      ');
  const faq = c.faq ? c.faq(lg, m) : [...(c.facts || []).filter(([k]) => m[k]).slice(0, 3).map(([k, n]) => FQ[lg](c.name[lg], n[lg] || n.en, dur(m[k], lg))), ...(c.faqExtra ? [c.faqExtra[lg]] : [])];
  const alt = {}; LANGS.forEach((x) => { alt[x] = urlOf(c.slug, x); });
  const OR = { en: ' or ', es: ' o ', fr: ' ou ', it: ' o ', de: ' oder ', pt: ' ou ', ja: 'または', zh: ' 或 ' }[lg];
  const partners = c.kl ? (gp ? `GetYourGuide${OR}Klook` : `Klook${OR}GetYourGuide`) : 'GetYourGuide';
  const title = t.title(cn), desc = t.desc(cn, partners), h1 = t.h1(cn);
  const sib = CITIES.filter((x) => x !== c && regionOf(x) === regionOf(c));
  const moreBlock = sib.length ? `<h2>${esc(t.moreC(HUB[lg].reg[regionOf(c)]))}</h2>\n    <ul class="qh-days">${sib.map((x) => `<li><a href="${urlOf(x.slug, lg).replace(SITE, '')}" onclick="itClick('${tag('more-' + x.slug)}')">${esc(x.name[lg])}</a></li>`).join('')}<li><a href="${hubOf(lg)}" onclick="itClick('${tag('hub')}')">${esc(HUB[lg].h1)} →</a></li></ul>` : '';
  const asiaOrder = `    <section class="qh-block">
      <h2>${esc(c.klTop && c.klTop !== 4 ? EXP_H[lg](cn) : t.top(cn))}</h2>
      ${c.klTop && c.klTop !== 4 ? '' : `<p class="qh-lead">${t.topLead}</p>`}
      <div class="qh-w">${klWidget(c, lg, c.klTop || 4, tag('top'))}</div>
    </section>

    <section class="qh-block">
      <h2>${t.tickets}</h2>
      <div class="qh-w">${klWidget(c, lg, 1, tag('tickets'))}</div>
    </section>

    <section class="qh-block">
      <h2>${t.tours}</h2>
      <div class="qh-w">${klWidget(c, lg, 2, tag('tours'))}</div>
      <a class="qh-all" href="${klUrl(c.slug, lg)}&amp;sub=${tag('all-klook')}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('all-klook')}')">${esc(t.all(cn, 'Klook'))}</a>
    </section>

    <h2>${esc(t.must(cn))}</h2>
    <ul class="qh-must">
      ${must}
    </ul>

    <section class="qh-block">
      <h2>${esc(t.more(cn))}</h2>
      <p class="qh-lead">${t.moreLead}</p>
      ${gygBlock(c, lg, tag('gyg'))}
      <a class="qh-all" href="${AFF}/getyourguide?q=${encodeURIComponent(c.gyg)}&amp;sub=${tag('all-gyg')}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('all-gyg')}')">${esc(t.all(cn, 'GetYourGuide'))}</a>
    </section>

`;
  const gygFirst = `    <section class="qh-block">
      <h2>${esc(t.top(cn))}</h2>
      <p class="qh-lead">${t.moreLead}</p>
      ${gygBlock(c, lg, tag('gyg'))}
      <a class="qh-all" href="${AFF}/getyourguide?q=${encodeURIComponent(c.gyg)}&amp;sub=${tag('all-gyg')}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('all-gyg')}')">${esc(t.all(cn, 'GetYourGuide'))}</a>
    </section>

    <h2>${esc(t.must(cn))}</h2>
    <ul class="qh-must">
      ${must}
    </ul>

    ${c.kl ? `<section class="qh-block">
      <h2>${t.klp}</h2>
      <p class="qh-lead">${t.topLead}</p>
      <div class="qh-w">${klWidget(c, lg, 4, tag('klook'))}</div>
      <a class="qh-all" href="${klUrl(c.slug, lg)}&amp;sub=${tag('all-klook')}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('all-klook')}')">${esc(t.all(cn, 'Klook'))}</a>
    </section>` : ''}
`;
  const body = `    <p class="it-crumb" style="font-size:13px;color:var(--muted);margin:0 0 6px"><a href="${homeOf(lg)}" style="color:inherit">${t.crumbHome}</a> › <a href="${hubOf(lg)}" style="color:inherit">${t.crumb}</a> › ${esc(cn)}</p>
    <h1>${esc(h1)}</h1>
    <img class="qh-hero" src="${esc(c.photo.url)}" alt="${esc(c.photo.alt[lg])}" width="940" height="650" loading="eager" />
    <p class="qh-credit">${t.photo}: <a href="${esc(c.photo.page)}" target="_blank" rel="noopener">Pexels</a></p>
    <p class="qh-tldr">${esc(c.tldr[lg])}</p>

    ${facts ? `<h2>${t.facts}</h2>\n    <ul class="qh-facts">${facts}</ul>` : ''}

${gp ? gygFirst : asiaOrder}

    ${days ? `<h2>${esc(t.day(cn))}</h2>\n    <p class="qh-lead">${esc(t.dayLead(cn))}</p>\n    <ul class="qh-days">${days}</ul>` : ''}

    ${rows.length ? `<h2>${esc(t.trains(cn))}</h2>\n    <p class="qh-lead">${esc(t.trLead(cn))}</p>\n    <div style="overflow-x:auto"><table class="qh-table"><thead><tr><th scope="col">${t.th[0]}</th><th scope="col">${t.th[1]}</th></tr></thead><tbody>${rows.slice(0, 12).join('')}</tbody></table></div>` : ''}

    <div class="qh-cta">${c.itin ? `<a href="/itinerarios/${c.itin}/${lg === 'en' ? '' : lg + '/'}" onclick="itClick('${tag('itin')}')">${esc(t.itin(cn))}</a>` : ''}<a href="${homeOf(lg)}${c.hash !== undefined ? c.hash : '#japan'}" onclick="itLang('${lg}');itClick('${tag('plan')}')">${t.plan}</a></div>

    <h2>${t.faq}</h2>
    <div class="qh-faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    ${moreBlock}
    <p class="qh-note">${t.note}</p>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: desc, image: c.photo.url, inLanguage: hl(lg), author: org, publisher: org, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: url, about: { '@type': 'City', name: c.name.en } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.crumbHome, item: SITE + homeOf(lg) }, { '@type': 'ListItem', position: 2, name: t.crumb, item: SITE + hubOf(lg) }, { '@type': 'ListItem', position: 3, name: cn, item: url }] }
  ];
  return shell({ lg, title, desc, url, alt, img: c.photo.url, type: 'article', jsonld, body });
}


function shell({ lg, title, desc, url, alt, img, type, jsonld, body }) {
  const t = T[lg];
  const dd = LANGS.map((x) => `<a class="lang-option${x === lg ? ' active' : ''}" href="${alt[x]}" onclick="itLang('${x}')">${LANG_NAMES[x]}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="${hl(lg)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${url}" />
${LANGS.map((x) => `  <link rel="alternate" hreflang="${hl(x)}" href="${alt[x]}" />`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${alt.en}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${esc(img)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${esc(img)}" />
  <link rel="icon" type="image/png" href="/logo.png" />
  <link rel="preload" href="/assets/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link href="/assets/css/fonts.css?v=1" rel="stylesheet" />
  ${gaLoader}
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    try { if (/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) gtag('set', 'traffic_type', 'internal'); } catch (e) {}
    gtag('js', new Date());
    gtag('config', 'G-XPTSM1EJQJ');
    window.itClick = function (src) { try { gtag('event', 'ui_click', { source: src }); } catch (e) {} };
    window.itLang = function (l) { try { localStorage.setItem('glosx_lang', l); localStorage.setItem('glosx_lang_manual', '1'); } catch (e) {} };
  </script>
  ${jsonld.map(ld).join('\n  ')}
  ${css}
  ${extraCss}
</head>
<body>
  <nav>
    ${nav}
    <div class="nav-right">
      <div class="lang-wrapper"><button type="button" class="lang-btn" aria-label="Language" onclick="event.stopPropagation();this.nextElementSibling.classList.toggle('open');"><span>${t.code}</span><span style="font-size:10px;opacity:0.6">▾</span></button><div class="lang-dropdown">${dd}</div></div>
      <a href="${homeOf(lg)}#discover" class="nav-back">${t.back}</a>
    </div>
  </nav>

  <main>
${body}
  </main>

  ${FOOTER[lg] || FOOTER.en}
<script>
(function(){
  document.addEventListener('click', function(){
    document.querySelectorAll('.lang-dropdown.open').forEach(function(d){ d.classList.remove('open'); });
  });
})();
</script>
</body>
</html>
`;
}

// Índice /que-hacer/ (12-dic-2026): todas las ciudades por región, en 8 idiomas
const HUB = {
  en: { title: (n) => `Things to Do by City: Tickets, Tours & Day Trips | WoW Train`, desc: (n) => `Guides to ${n} cities in Japan, China, Europe and the USA: the most-booked tickets and tours, must-sees and day trips by train.`, h1: 'Things to do by city', lead: 'Pick a city to see the most-booked tickets and tours, its must-sees and the day trips you can make by train.', reg: { jp: 'Japan', cn: 'China', eu: 'Europe', us: 'USA' } },
  es: { title: (n) => `Qué hacer por ciudad: entradas, tours y excursiones en tren`, desc: (n) => `Guías de ${n} ciudades de Japón, China, Europa y EE. UU.: las entradas y tours más reservados, imperdibles y excursiones de un día en tren.`, h1: 'Qué hacer por ciudad', lead: 'Elige una ciudad para ver las entradas y tours más reservados, sus imperdibles y las excursiones de un día que puedes hacer en tren.', reg: { jp: 'Japón', cn: 'China', eu: 'Europa', us: 'EE. UU.' } },
  fr: { title: (n) => `Que faire par ville : billets, visites et excursions en train`, desc: (n) => `Guides de ${n} villes au Japon, en Chine, en Europe et aux États-Unis : billets et visites les plus réservés, incontournables et excursions d’une journée en train.`, h1: 'Que faire par ville', lead: 'Choisissez une ville pour voir les billets et visites les plus réservés, ses incontournables et les excursions d’une journée en train.', reg: { jp: 'Japon', cn: 'Chine', eu: 'Europe', us: 'États-Unis' } },
  it: { title: (n) => `Cosa fare per città: biglietti, tour e gite in treno`, desc: (n) => `Guide a ${n} città in Giappone, Cina, Europa e USA: biglietti e tour più prenotati, imperdibili e gite di un giorno in treno.`, h1: 'Cosa fare per città', lead: 'Scegli una città per vedere biglietti e tour più prenotati, gli imperdibili e le gite di un giorno in treno.', reg: { jp: 'Giappone', cn: 'Cina', eu: 'Europa', us: 'Stati Uniti' } },
  de: { title: (n) => `Sehenswürdigkeiten nach Stadt: Tickets, Touren, Tagesausflüge`, desc: (n) => `Guides zu ${n} Städten in Japan, China, Europa und den USA: meistgebuchte Tickets und Touren, Highlights und Tagesausflüge mit dem Zug.`, h1: 'Sehenswürdigkeiten nach Stadt', lead: 'Wähle eine Stadt und sieh die meistgebuchten Tickets und Touren, die Highlights und die Tagesausflüge mit dem Zug.', reg: { jp: 'Japan', cn: 'China', eu: 'Europa', us: 'USA' } },
  pt: { title: (n) => `O que fazer por cidade: ingressos, passeios e bate-voltas`, desc: (n) => `Guias de ${n} cidades no Japão, China, Europa e EUA: ingressos e passeios mais reservados, imperdíveis e bate-voltas de trem.`, h1: 'O que fazer por cidade', lead: 'Escolha uma cidade para ver os ingressos e passeios mais reservados, os imperdíveis e os bate-voltas que dá para fazer de trem.', reg: { jp: 'Japão', cn: 'China', eu: 'Europa', us: 'EUA' } },
  ja: { title: (n) => `都市別の観光：チケット、ツアー、電車での日帰り旅`, desc: (n) => `日本、中国、ヨーロッパ、アメリカの${n}都市ガイド。人気のチケットとツアー、必見スポット、電車で行ける日帰り旅。`, h1: '都市別の観光・アクティビティ', lead: '都市を選ぶと、人気のチケットやツアー、必見スポット、電車で行ける日帰り旅がわかります。', reg: { jp: '日本', cn: '中国', eu: 'ヨーロッパ', us: 'アメリカ' } },
  zh: { title: (n) => `各城市景点与旅游攻略：门票、旅游团和火车一日游`, desc: (n) => `日本、中国、欧洲和美国 ${n} 座城市指南：热门门票和旅游团、必去景点及火车一日游。`, h1: '各城市景点与旅游攻略', lead: '选择一座城市，查看热门门票和旅游团、必去景点，以及可乘火车前往的一日游。', reg: { jp: '日本', cn: '中国', eu: '欧洲', us: '美国' } }
};
const regionOf = (c) => (c.hash === undefined ? 'jp' : c.hash === '#china' ? 'cn' : c.hash === '#usa' ? 'us' : 'eu');
const firstSentence = (x) => { const m = String(x).match(/^.*?[。.](?=\s|$)/); return m ? m[0] : x; };
const hubCss = `<style>
    .qh-regnav { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 8px; }
    .qh-regnav a { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border: 1.5px solid #e3e5ec; border-radius: 999px; background: #fff; font-weight: 600; font-size: 15px; color: #1d2030; text-decoration: none; }
    .qh-regnav a:hover, .qh-regnav a:focus-visible { border-color: var(--primary); color: var(--primary); }
    .qh-regnav small { color: var(--muted); font-weight: 500; }
    .qh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; list-style: none; padding: 0; margin: 12px 0 26px; }
    .qh-card { display: flex; flex-direction: column; height: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; text-decoration: none; color: inherit; transition: border-color .2s, transform .2s; }
    .qh-card:hover, .qh-card:focus-visible { border-color: var(--primary); transform: translateY(-2px); text-decoration: none; } .qh-card:hover * { text-decoration: none; }
    .qh-card img { width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; display: block; background: #eee; }
    .qh-card span { display: block; padding: 12px 14px 14px; }
    .qh-card strong { display: block; font-size: 18px; margin-bottom: 4px; }
    .qh-card em { font-style: normal; color: var(--muted); font-size: 14px; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    @media (prefers-reduced-motion: reduce) { .qh-card { transition: none; } .qh-card:hover { transform: none; } }
  </style>`;
function hubPage(lg) {
  const t = T[lg], H = HUB[lg], n = CITIES.length, url = SITE + hubOf(lg);
  const alt = {}; LANGS.forEach((x) => { alt[x] = SITE + hubOf(x); });
  const regs = ['jp', 'cn', 'eu', 'us'].map((r) => ({ r, cs: CITIES.filter((c) => regionOf(c) === r) })).filter((x) => x.cs.length);
  const thumb = (u) => u.replace(/h=\d+&w=\d+/, 'h=350&w=560').replace(/&/g, '&amp;');
  const card = (c) => `<li><a class="qh-card" href="${urlOf(c.slug, lg).replace(SITE, '')}" onclick="itClick('que-hub-${c.slug}')"><img src="${thumb(c.photo.url)}" alt="${esc(c.photo.alt[lg])}" width="560" height="350" loading="lazy" decoding="async" /><span><strong>${esc(c.name[lg])}</strong><em>${esc(firstSentence(c.tldr[lg]))}</em></span></a></li>`;
  const body = `    <p class="it-crumb" style="font-size:13px;color:var(--muted);margin:0 0 6px"><a href="${homeOf(lg)}" style="color:inherit">${t.crumbHome}</a> › ${t.crumb}</p>
    <h1>${esc(H.h1)}</h1>
    <p class="qh-lead" style="font-size:17px">${esc(H.lead)}</p>
    <div class="qh-regnav" role="navigation" aria-label="${esc(H.h1)}">${regs.map((x) => `<a href="#reg-${x.r}">${esc(H.reg[x.r])}<small>${x.cs.length}</small></a>`).join('')}</div>
${regs.map((x) => `    <h2 id="reg-${x.r}">${esc(H.reg[x.r])}</h2>\n    <ul class="qh-grid">\n      ${x.cs.map(card).join('\n      ')}\n    </ul>`).join('\n')}
    <p class="qh-note">${t.note}</p>
  ${hubCss}`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: H.h1, description: H.desc(n), inLanguage: hl(lg), url, publisher: org,
      mainEntity: { '@type': 'ItemList', numberOfItems: n, itemListElement: regs.flatMap((x) => x.cs).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name[lg], url: urlOf(c.slug, lg) })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.crumbHome, item: SITE + homeOf(lg) }, { '@type': 'ListItem', position: 2, name: t.crumb, item: url }] }
  ];
  return shell({ lg, title: H.title(n), desc: H.desc(n), url, alt, img: CITIES[0].photo.url, type: 'website', jsonld, body });
}

// 12-dic-2026: Tokio y Kioto (y las que sigan) viven en scripts/que-hacer-ciudades.js
CITIES.push(...require('./que-hacer-ciudades.js')(dur));
CITIES.push(...require('./que-hacer-ciudades-2.js')(dur));   // Hiroshima y Sapporo
CITIES.push(...require('./que-hacer-ciudades-3.js')(dur));   // Hong Kong y Shanghái
CITIES.push(...require('./que-hacer-ciudades-4.js')(dur));   // Pekín y Xi'an
CITIES.push(...require('./que-hacer-ciudades-5.js')(dur));   // París, Roma y Barcelona (GetYourGuide principal)
for (const f of ['6', '7', '8', '9', '10', '11']) { const fp = path.join(__dirname, `que-hacer-ciudades-${f}.js`); if (fs.existsSync(fp)) CITIES.push(...require(fp)(dur)); }   // resto de Europa y EE. UU.

const urls = [];
for (const c of CITIES) for (const lg of LANGS) {
  const dir = path.join(ROOT, 'que-hacer', c.slug, lg === 'en' ? '' : lg);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'index.html'), html = page(c, lg);
  // conserva la fecha de publicación si la página ya existía
  const old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  const pub = (old.match(/"datePublished": "(\d{4}-\d{2}-\d{2})"/) || [])[1];
  fs.writeFileSync(f, pub ? html.replace(`"datePublished": "${TODAY}"`, `"datePublished": "${pub}"`) : html);
  urls.push(urlOf(c.slug, lg));
}
for (const lg of LANGS) {
  const dir = path.join(ROOT, 'que-hacer', lg === 'en' ? '' : lg);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), hubPage(lg));
  urls.push(SITE + hubOf(lg));
}
// sitemap.xml (idempotente)
const sm = path.join(ROOT, 'sitemap.xml'); let s = fs.readFileSync(sm, 'utf8'); let add = 0;
for (const u of urls) if (!s.includes(`<loc>${u}</loc>`)) { s = s.replace('</urlset>', `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>\n</urlset>`); add++; }
fs.writeFileSync(sm, s);
fs.writeFileSync(path.join(__dirname, 'data', 'que-hacer.json'), JSON.stringify(CITIES.map((c) => ({ slug: c.slug, alias: c.alias || [], exclude: c.exclude || [], excludeRe: c.excludeRe || '', name: c.name, langs: LANGS })), null, 1));
console.log(`que-hacer: ${urls.length} páginas · sitemap +${add}`);
