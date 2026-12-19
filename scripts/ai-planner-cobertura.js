// ai-planner en 8 idiomas (19-dic-2026): 1) los textos que decían «solo Europa» ahora nombran Europa, Japón, China y EE. UU.
// con el socio de cada región (Omio en Europa y EE. UU., Klook en Japón y China); 2) el HTML inicial de cada página queda en
// su idioma (antes era siempre inglés y lo traducía el JavaScript al cargar). Idempotente. Uso: node scripts/ai-planner-cobertura.js
const fs = require('fs'), path = require('path')
const ROOT = path.join(__dirname, '..')
const LANGS = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ja', 'zh']
const NEW = {
  en: { ai_eyebrow: 'AI-Powered · Free · Europe, Japan, China and the US', ai_h1: 'The <span>AI Travel Planner</span><br>Built for Train Trips',
        ai_step3_h3: 'Book with our partners', ai_step3_p: 'Each leg links to the right partner: Omio in Europe and the United States, Klook in Japan and China. No extra accounts needed — just click and book.',
        ai_why1_h3: '30+ countries in Europe, plus Japan, China and the US', ai_why1_p: 'From Portugal to Poland and from Norway to Greece, plus the Shinkansen in Japan, high-speed trains in China and Amtrak in the United States — the AI knows the routes and the best connections.',
        ai_why5_p: 'Every leg of your itinerary links to the partner that sells it (Omio or Klook), so you can compare and book in one click — no more copying station names between tabs.',
        ai_book_p: 'Once the AI builds your itinerary, book each leg with our partner for that region: Omio in Europe and the US, Klook in Japan and China.' },
  es: { ai_eyebrow: 'Con IA · Gratis · Europa, Japón, China y EE.\u00a0UU.', ai_h1: 'El <span>planificador de viajes con IA</span><br>hecho para viajar en tren',
        ai_step3_h3: 'Reserva con nuestros socios', ai_step3_p: 'Cada tramo lleva al socio que corresponde: Omio en Europa y Estados Unidos, Klook en Japón y China. Sin cuentas extra: haces clic y reservas.',
        ai_why1_h3: 'Más de 30 países de Europa, y también Japón, China y EE.\u00a0UU.', ai_why1_p: 'De Portugal a Polonia y de Noruega a Grecia, además del Shinkansen en Japón, la alta velocidad en China y Amtrak en Estados Unidos: la IA conoce las rutas y las mejores conexiones.',
        ai_why5_p: 'Cada tramo de tu itinerario lleva al socio que lo vende (Omio o Klook), así comparas y reservas con un clic, sin copiar nombres de estaciones entre pestañas.',
        ai_book_p: 'Cuando la IA arma tu itinerario, reservas cada tramo con nuestro socio de esa región: Omio en Europa y EE.\u00a0UU., Klook en Japón y China.' },
  de: { ai_eyebrow: 'KI-gestützt · Kostenlos · Europa, Japan, China und USA', ai_h1: 'Der <span>KI-Reiseplaner</span><br>für Reisen mit dem Zug',
        ai_step3_h3: 'Bei unseren Partnern buchen', ai_step3_p: 'Jede Etappe führt zum passenden Partner: Omio in Europa und den USA, Klook in Japan und China. Kein zusätzliches Konto nötig – einfach klicken und buchen.',
        ai_why1_h3: 'Über 30 Länder in Europa, dazu Japan, China und die USA', ai_why1_p: 'Von Portugal bis Polen und von Norwegen bis Griechenland, dazu der Shinkansen in Japan, die Schnellzüge in China und Amtrak in den USA – die KI kennt die Strecken und die besten Verbindungen.',
        ai_why5_p: 'Jede Etappe deines Reiseplans führt zum Partner, der sie verkauft (Omio oder Klook), so vergleichst und buchst du mit einem Klick – ohne Bahnhofsnamen zwischen Tabs zu kopieren.',
        ai_book_p: 'Sobald die KI deinen Reiseplan erstellt hat, buchst du jede Etappe bei unserem Partner für diese Region: Omio in Europa und den USA, Klook in Japan und China.' },
  fr: { ai_eyebrow: 'Propulsé par l’IA · Gratuit · Europe, Japon, Chine et États-Unis', ai_h1: 'Le <span>planificateur de voyage IA</span><br>pensé pour le train',
        ai_step3_h3: 'Réservez chez nos partenaires', ai_step3_p: 'Chaque trajet mène au bon partenaire : Omio en Europe et aux États-Unis, Klook au Japon et en Chine. Aucun compte supplémentaire : un clic et vous réservez.',
        ai_why1_h3: 'Plus de 30 pays d’Europe, ainsi que le Japon, la Chine et les États-Unis', ai_why1_p: 'Du Portugal à la Pologne et de la Norvège à la Grèce, ainsi que le Shinkansen au Japon, la grande vitesse en Chine et Amtrak aux États-Unis : l’IA connaît les lignes et les meilleures correspondances.',
        ai_why5_p: 'Chaque trajet de votre itinéraire mène au partenaire qui le vend (Omio ou Klook) : vous comparez et réservez en un clic, sans recopier les noms de gares d’un onglet à l’autre.',
        ai_book_p: 'Une fois votre itinéraire prêt, réservez chaque trajet chez notre partenaire pour cette région : Omio en Europe et aux États-Unis, Klook au Japon et en Chine.' },
  it: { ai_eyebrow: 'Basato su IA · Gratuito · Europa, Giappone, Cina e Stati Uniti', ai_h1: 'Il <span>pianificatore di viaggi IA</span><br>pensato per il treno',
        ai_step3_h3: 'Prenota con i nostri partner', ai_step3_p: 'Ogni tratta porta al partner giusto: Omio in Europa e negli Stati Uniti, Klook in Giappone e in Cina. Nessun account in più: un clic e prenoti.',
        ai_why1_h3: 'Oltre 30 paesi in Europa, più Giappone, Cina e Stati Uniti', ai_why1_p: 'Dal Portogallo alla Polonia e dalla Norvegia alla Grecia, più lo Shinkansen in Giappone, l’alta velocità in Cina e Amtrak negli Stati Uniti: l’IA conosce le linee e le coincidenze migliori.',
        ai_why5_p: 'Ogni tratta del tuo itinerario porta al partner che la vende (Omio o Klook): confronti e prenoti con un clic, senza copiare i nomi delle stazioni tra le schede.',
        ai_book_p: 'Quando l’IA ha creato il tuo itinerario, prenoti ogni tratta con il nostro partner per quella regione: Omio in Europa e negli Stati Uniti, Klook in Giappone e in Cina.' },
  pt: { ai_eyebrow: 'Com IA · Grátis · Europa, Japão, China e EUA', ai_h1: 'O <span>planejador de viagens com IA</span><br>feito para viajar de trem',
        ai_step3_h3: 'Reserve com nossos parceiros', ai_step3_p: 'Cada trecho leva ao parceiro certo: Omio na Europa e nos EUA, Klook no Japão e na China. Não é preciso criar conta: é só clicar e reservar.',
        ai_why1_h3: 'Mais de 30 países na Europa, além de Japão, China e EUA', ai_why1_p: 'De Portugal à Polônia e da Noruega à Grécia, além do Shinkansen no Japão, da alta velocidade na China e da Amtrak nos EUA: a IA conhece as linhas e as melhores conexões.',
        ai_why5_p: 'Cada trecho do seu itinerário leva ao parceiro que o vende (Omio ou Klook), para você comparar e reservar com um clique, sem copiar nomes de estações entre abas.',
        ai_book_p: 'Quando a IA montar seu itinerário, reserve cada trecho com nosso parceiro daquela região: Omio na Europa e nos EUA, Klook no Japão e na China.' },
  ja: { ai_eyebrow: 'AI搭載 · 無料 · ヨーロッパ・日本・中国・アメリカ', ai_h1: '鉄道の旅のための<br><span>AI旅行プランナー</span>',
        ai_step3_h3: 'パートナーで予約', ai_step3_p: '各区間は地域ごとのパートナーにつながります。ヨーロッパとアメリカはOmio、日本と中国はKlookです。追加のアカウントは不要で、クリックするだけです。',
        ai_why1_h3: 'ヨーロッパ30か国以上と日本・中国・アメリカ', ai_why1_p: 'ポルトガルからポーランド、ノルウェーからギリシャまで、さらに日本の新幹線、中国の高速鉄道、アメリカのAmtrakまで、AIは路線と最適な乗り継ぎを把握しています。',
        ai_why5_p: '旅程の各区間は、その切符を販売するパートナー（OmioまたはKlook）につながるので、ワンクリックで比較・予約できます。タブ間で駅名をコピーする必要はありません。',
        ai_book_p: 'AIが旅程を作ったら、各区間をその地域のパートナーで予約します。ヨーロッパとアメリカはOmio、日本と中国はKlookです。' },
  zh: { ai_eyebrow: 'AI 驱动 · 免费 · 欧洲、日本、中国和美国', ai_h1: '专为火车出行打造的<br><span>AI 旅行规划器</span>',
        ai_step3_h3: '通过合作伙伴预订', ai_step3_p: '每一段都会链接到对应地区的合作伙伴：欧洲和美国是 Omio，日本和中国是 Klook。无需另外注册账号，点一下就能订。',
        ai_why1_h3: '覆盖欧洲 30 多个国家，以及日本、中国和美国', ai_why1_p: '从葡萄牙到波兰，从挪威到希腊，还有日本的新干线、中国的高铁和美国的 Amtrak，AI 熟悉各条线路和最佳衔接。',
        ai_why5_p: '行程中的每一段都链接到出售该车票的合作伙伴（Omio 或 Klook），一键比较和预订，不用在标签页之间复制站名。',
        ai_book_p: 'AI 规划好行程后，每一段都可以在该地区的合作伙伴处预订：欧洲和美国是 Omio，日本和中国是 Klook。' },
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
for (const lang of LANGS) {
  const p = path.join(ROOT, lang === 'en' ? 'ai-planner/index.html' : `${lang}/ai-planner/index.html`)
  let h = fs.readFileSync(p, 'utf8')
  const m = h.match(/var TRANSLATIONS_AI = (\{[\s\S]*?\n  \});/)
  const T = eval('(' + m[1] + ')')
  for (const l of LANGS) Object.assign(T[l], NEW[l])
  const lit = '{\n' + Object.keys(T).map(l => `    ${l}: ${JSON.stringify(T[l])}`).join(',\n') + '\n  }'
  h = h.replace(m[0], `var TRANSLATIONS_AI = ${lit};`)
  const d = T[lang]
  h = h.replace(/(<(\w+)\b[^>]*\bdata-i18n="([a-z0-9_]+)"[^>]*>)([^<]*)(<\/\2>)/g, (all, open, tag, key, txt, close) => d[key] !== undefined ? open + esc(d[key]) + close : all)
  h = h.replace(/(<h1 id="aiHeroH1">)[\s\S]*?(<\/h1>)/, (a, o, c) => o + d.ai_h1 + c)
  fs.writeFileSync(p, h)
  console.log(lang, 'ok')
}
