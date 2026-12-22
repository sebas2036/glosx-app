// Calculadora «¿Me conviene el JR Pass?» (EN + ES). Genera jr-pass-calculator/index.html y es/calculadora-jr-pass/index.html.
// Tarifas: buscador oficial アクセス検索 de JR Central (railway.jr-central.co.jp), consultado el 19-dic-2026
// para viajar el martes 22-dic-2026 a las 9:00, asiento reservado, adulto, ida. Precio del pase: global.jr-central.co.jp.
const fs = require('fs'), path = require('path')
const ROOT = path.join(__dirname, '..')
const PASS = { 7: 50000, 14: 80000, 21: 100000 }
// a/b = clave de ciudad; y = yenes; t = tren de la consulta; c = lo cubre el JR Pass sin billete extra
const LEGS = [
  ['tokyo','kyoto',13970,'Nozomi',0], ['tokyo','shinosaka',14520,'Nozomi',0], ['tokyo','nagoya',11100,'Nozomi',0],
  ['tokyo','hiroshima',19560,'Nozomi',0], ['shinosaka','hiroshima',10750,'Nozomi',0], ['shinosaka','hakata',15820,'Nozomi',0],
  ['nagoya','kyoto',5500,'Hikari',1], ['hiroshima','hakata',8900,'Hikari',1], ['tokyo','kanazawa',14400,'Kagayaki',1],
  ['tokyo','nagano',8250,'Asama',1], ['hakata','kumamoto',5640,'Sakura',1], ['hakata','kagoshima',11750,'Sakura',1],
  ['kyoto','nara',720,'JR Nara Line',1], ['kyoto','shinosaka',580,'JR Kyoto Line',1],
  ['tokyo','narita',3140,"Narita Express (N'EX)",1], ['tokyo','sendai',11430,'Hayabusa',1]
]
const PRESETS = [
  { id:'tk', legs:{'tokyo-kyoto':2} },
  { id:'gold', legs:{'tokyo-kyoto':1,'kyoto-nara':2,'kyoto-shinosaka':1,'shinosaka-hiroshima':1,'tokyo-hiroshima':1} },
  { id:'goldair', legs:{'tokyo-narita':2,'tokyo-kyoto':1,'kyoto-nara':2,'kyoto-shinosaka':1,'shinosaka-hiroshima':1,'tokyo-hiroshima':1} },
  { id:'south', legs:{'tokyo-hiroshima':1,'hiroshima-hakata':1,'hakata-kagoshima':2,'shinosaka-hakata':1,'kyoto-shinosaka':1,'tokyo-kyoto':1} }
]
const sum = p => Object.entries(p.legs).reduce((s,[k,n]) => s + LEGS.find(l => l[0]+'-'+l[1]===k)[2]*n, 0)
const fmt = n => n.toLocaleString('en-US')
const GOLD = sum(PRESETS[1]), AIR = sum(PRESETS[2]), SOUTH = sum(PRESETS[3])

const T = {
  en: {
    lang:'en', path:'/jr-pass-calculator/', alt:'/es/calculadora-jr-pass/', klookLang:'en',
    title:'Is the JR Pass worth it? Calculator with official 2026 fares',
    desc:`Add your Shinkansen trips and compare them with the 7, 14 and 21-day JR Pass. Official JR fares: a Tokyo–Kyoto–Nara–Osaka–Hiroshima loop costs ${fmt(GOLD)} yen.`,
    h1:'Is the JR Pass worth it for your trip?',
    lead:`Add the trains you plan to take. The calculator adds up the official single fares and compares them with the Japan Rail Pass, so you know before you pay.`,
    kpi:[['Tokyo → Kyoto','13,970 ¥','one way, Nozomi'],['7-day JR Pass','50,000 ¥','adult, ordinary car'],['Classic loop with Hiroshima',fmt(GOLD)+' ¥','in single tickets']],
    step1:'1. Your trips', step2:'2. The pass', hint:'Each trip is one way. Tap + twice for a return trip.',
    presets:'Try an example', pn:{tk:'Tokyo–Kyoto return', gold:'Tokyo, Kyoto, Nara, Osaka, Hiroshima', goldair:'The same, plus Narita Airport return', south:'Tokyo to Kagoshima and back'},
    days:'days', clear:'Clear',
    tot:'Single tickets', pass:'JR Pass', res0:'Add at least one trip to see the result.',
    win:'The JR Pass saves you {x} ¥ per adult.', lose:'Single tickets are cheaper: you save {x} ¥ per adult.',
    even:'It is a tie: both cost the same.',
    winSub:'The Japan Rail Pass also covers JR local trains such as the Yamanote Line in Tokyo, which this calculator does not add.',
    loseSub:'You need {y} ¥ more in trips for the Japan Rail Pass to pay off.',
    ctaPass:'See the JR Pass on Klook', ctaSingle:'Search single tickets on Klook',
    nozomi:'The Japan Rail Pass does not cover the Nozomi and Mizuho, the fastest Shinkansen. With the Japan Rail Pass you ride the Hikari or the Kodama, or buy a special Nozomi ticket: 4,960 ¥ Tokyo–Kyoto or Tokyo–Shin-Osaka, 6,500 ¥ Tokyo–Hiroshima, 4,960 ¥ Nagoya–Hiroshima.',
    tblH:'Official fares used', th:['Trip','Train checked','One way','In the pass'], yes:'Yes', ext:'Hikari or Kodama, or Nozomi with a special ticket',
    howH:'Where the numbers come from',
    how:[`Single fares: the official JR Central route search (アクセス検索), checked on 19 December 2026 for a weekday trip at 9:00, adult, reserved seat. Each fare is the base ticket plus the limited express ticket.`,
      `Reserved seats cost a few hundred yen more in peak season and less in off-peak season. The same trip costs the same in both directions.`,
      `Narita Express (3,140 ¥ from Tokyo, ordinary car) and Tokyo–Sendai on the Hayabusa (11,430 ¥, regular season): JR East's official pages (jreast.co.jp), checked the same day.`,
      `Japan Rail Pass prices: JR Central's official page (global.jr-central.co.jp). Children pay half the price of the Japan Rail Pass and about half of each single fare, so the result is about the same for them.`,
      `The calculator does not count subways or private railways such as the Keisei Skyliner to Narita, which the Japan Rail Pass does not cover.`],
    faqH:'Questions',
    faq:[[`Is the JR Pass worth it for Tokyo, Kyoto and Osaka?`,`Usually not. A Tokyo–Kyoto return trip on the Nozomi costs 27,940 ¥ in single tickets, and the 7-day Japan Rail Pass costs 50,000 ¥. Even a loop through Tokyo, Kyoto, Nara, Osaka and Hiroshima costs ${fmt(GOLD)} ¥ in single tickets, less than the 7-day Japan Rail Pass. Adding the Narita Express to and from Narita Airport (6,280 ¥) brings that loop to ${fmt(AIR)} ¥, and then the 7-day Japan Rail Pass saves ${fmt(AIR-50000)} ¥.`],
      [`When does the JR Pass pay off?`,`The Japan Rail Pass pays off on long trips packed into a few days. A trip from Tokyo to Kagoshima and back, with stops in Hiroshima, Fukuoka and Osaka, costs ${fmt(SOUTH)} ¥ in single tickets, ${fmt(SOUTH-50000)} ¥ more than the 50,000 ¥ of the 7-day Japan Rail Pass.`],
      [`Can I take the Nozomi with the JR Pass?`,`The Japan Rail Pass alone does not cover the Nozomi. A Japan Rail Pass holder can ride the Hikari or the Kodama on the same Tokaido Shinkansen line between Tokyo, Kyoto and Osaka, or buy a special Nozomi ticket on top of the Japan Rail Pass: 4,960 ¥ from Tokyo to Kyoto or Shin-Osaka.`],
      [`Does the train to Narita Airport count?`,`Yes, and the Narita Express often tips the balance. The Narita Express from Tokyo Station to Narita Airport costs 3,140 ¥ one way in an ordinary car, and the Japan Rail Pass covers it. A return trip on the Narita Express adds 6,280 ¥ to the single-ticket total.`],
      [`How much do children pay?`,`Children pay half the price of the Japan Rail Pass, 25,000 ¥ for the 7-day pass, and about half of each single JR fare, so the Japan Rail Pass comparison comes out the same as for an adult.`],
      [`Is the JR Pass worth it for Kanazawa or Sendai?`,`The Japan Rail Pass does not pay off for Kanazawa or Sendai alone. A Tokyo–Kanazawa return on the Kagayaki costs 28,800 ¥ and a Tokyo–Sendai return on the Hayabusa costs 22,860 ¥. Both return trips together cost 51,660 ¥, more than the 50,000 ¥ of the 7-day Japan Rail Pass.`],
      [`When does the 14-day pass pay off?`,`The 14-day Japan Rail Pass costs 80,000 ¥, so it pays off when single tickets add up to more than 80,000 ¥. A loop from Tokyo to Kagoshima and back costs ${fmt(SOUTH)} ¥ in single tickets, ${fmt(SOUTH-80000)} ¥ more than the 14-day Japan Rail Pass.`],
      [`How much does the JR Pass cost in 2027?`,`In 2027 the adult Japan Rail Pass in an ordinary car costs 50,000 ¥ for 7 days, 80,000 ¥ for 14 days and 100,000 ¥ for 21 days. The Green Car Japan Rail Pass costs 70,000 ¥, 110,000 ¥ and 140,000 ¥. These are the official online prices. Overseas agencies charge 53,000 ¥, 84,000 ¥ and 105,000 ¥ in an ordinary car, so compare before you buy.`]],
    back:'&larr; All routes', related:'Japan train routes', rel:[['/rutas/tokyo-kyoto/','Tokyo – Kyoto'],['/rutas/tokyo-osaka/','Tokyo – Osaka'],['/rutas/kyoto-hiroshima/','Kyoto – Hiroshima'],['/blog-japan-train-guide.html','Japan train guide']],
    cite:'Fares checked on 19 December 2026 on the official JR Central search and JR East pages.',
    embPath:'/embed/jr-pass-calculator/', embH:'Add this calculator to your blog', embP:'Writing about Japan? Paste this code into your post and your readers can do the sums without leaving your page. It is free, needs no account, and when we update the fares it updates itself on your page.', copy:'Copy code', copied:'Copied', full:'See the full breakdown', by:'JR Pass calculator by', embTitle:'JR Pass calculator'
  },
  es: {
    lang:'es', path:'/es/calculadora-jr-pass/', alt:'/jr-pass-calculator/', klookLang:'es',
    title:'¿Vale la pena el JR Pass? Calculadora con tarifas oficiales 2026',
    desc:`Suma tus trayectos en Shinkansen y compáralos con el JR Pass de 7, 14 y 21 días. Tarifas oficiales de JR: Tokio, Kioto, Nara, Osaka e Hiroshima suman ${fmt(GOLD)} yenes.`,
    h1:'¿Te conviene el JR Pass para tu viaje?',
    lead:'Agrega los trenes que piensas tomar. La calculadora suma las tarifas oficiales de billetes sueltos y las compara con el Japan Rail Pass, para que lo sepas antes de pagar.',
    kpi:[['Tokio → Kioto','13.970 ¥','solo ida, Nozomi'],['JR Pass de 7 días','50.000 ¥','adulto, clase ordinaria'],['Recorrido clásico con Hiroshima',fmt(GOLD).replace(/,/g,'.')+' ¥','en billetes sueltos']],
    step1:'1. Tus trayectos', step2:'2. El pase', hint:'Cada trayecto es de ida. Toca + dos veces para ida y vuelta.',
    presets:'Prueba un ejemplo', pn:{tk:'Tokio–Kioto ida y vuelta', gold:'Tokio, Kioto, Nara, Osaka, Hiroshima', goldair:'Lo mismo, más Narita ida y vuelta', south:'Tokio a Kagoshima y vuelta'},
    days:'días', clear:'Borrar',
    tot:'Billetes sueltos', pass:'JR Pass', res0:'Agrega al menos un trayecto para ver el resultado.',
    win:'El JR Pass te ahorra {x} ¥ por adulto.', lose:'Te conviene comprar billetes sueltos: ahorras {x} ¥ por adulto.',
    even:'Empate: los dos cuestan lo mismo.',
    winSub:'El Japan Rail Pass también cubre los trenes locales de JR, como la línea Yamanote de Tokio, que esta calculadora no suma.',
    loseSub:'Te faltan {y} ¥ en trayectos para que el Japan Rail Pass se pague solo.',
    ctaPass:'Ver el JR Pass en Klook', ctaSingle:'Buscar billetes sueltos en Klook',
    nozomi:'El Japan Rail Pass no cubre el Nozomi ni el Mizuho, los Shinkansen más rápidos. Con el Japan Rail Pass viajas en Hikari o Kodama, o compras un billete especial para el Nozomi: 4.960 ¥ Tokio–Kioto o Tokio–Shin-Osaka, 6.500 ¥ Tokio–Hiroshima, 4.960 ¥ Nagoya–Hiroshima.',
    tblH:'Tarifas oficiales usadas', th:['Trayecto','Tren consultado','Ida','En el pase'], yes:'Sí', ext:'Hikari o Kodama, o Nozomi con billete especial',
    howH:'De dónde salen los números',
    how:['Billetes sueltos: el buscador oficial de JR Central (アクセス検索), consultado el 19 de diciembre de 2026 para un viaje en día laborable a las 9:00, adulto, asiento reservado. Cada precio suma el billete base y el billete de tren expreso.',
      'El asiento reservado cuesta unos cientos de yenes más en temporada alta y menos en temporada baja. El mismo trayecto cuesta lo mismo en los dos sentidos.',
      'Narita Express (3.140 ¥ desde Tokio, clase normal) y Tokio–Sendai en Hayabusa (11.430 ¥, temporada normal): páginas oficiales de JR East (jreast.co.jp), consultadas el mismo día.',
      'Precio del Japan Rail Pass: la página oficial de JR Central (global.jr-central.co.jp). Los niños pagan la mitad del Japan Rail Pass y más o menos la mitad de cada billete suelto, así que el resultado es casi el mismo para ellos.',
      'La calculadora no cuenta el metro ni los trenes privados, como el Keisei Skyliner a Narita, que el Japan Rail Pass no cubre.'],
    faqH:'Preguntas',
    faq:[['¿Vale la pena el JR Pass para Tokio, Kioto y Osaka?',`Por lo general, no. Tokio–Kioto ida y vuelta en Nozomi cuesta 27.940 ¥ en billetes sueltos, y el Japan Rail Pass de 7 días cuesta 50.000 ¥. Incluso un recorrido por Tokio, Kioto, Nara, Osaka e Hiroshima cuesta ${fmt(GOLD).replace(/,/g,'.')} ¥ en billetes sueltos, menos que el Japan Rail Pass de 7 días. Si se suma el Narita Express de ida y vuelta al aeropuerto de Narita (6.280 ¥), ese recorrido llega a ${fmt(AIR).replace(/,/g,'.')} ¥ y entonces el Japan Rail Pass de 7 días ahorra ${fmt(AIR-50000).replace(/,/g,'.')} ¥.`],
      ['¿Cuándo conviene el JR Pass?',`El Japan Rail Pass conviene en viajes largos concentrados en pocos días. Un viaje de Tokio a Kagoshima y vuelta, con paradas en Hiroshima, Fukuoka y Osaka, cuesta ${fmt(SOUTH).replace(/,/g,'.')} ¥ en billetes sueltos, ${fmt(SOUTH-50000).replace(/,/g,'.')} ¥ más que los 50.000 ¥ del Japan Rail Pass de 7 días.`],
      ['¿Puedo tomar el Nozomi con el JR Pass?','El Japan Rail Pass por sí solo no cubre el Nozomi. Con el Japan Rail Pass se puede viajar en Hikari o Kodama por la misma línea Tokaido Shinkansen entre Tokio, Kioto y Osaka, o comprar un billete especial para el Nozomi además del Japan Rail Pass: 4.960 ¥ de Tokio a Kioto o Shin-Osaka.'],
      ['¿Cuenta el tren al aeropuerto de Narita?','Sí, y el Narita Express muchas veces inclina la balanza. El Narita Express de la estación de Tokio al aeropuerto de Narita cuesta 3.140 ¥ por trayecto en clase normal, y el Japan Rail Pass lo cubre. Ida y vuelta en Narita Express suma 6.280 ¥ al total de billetes sueltos.'],
      ['¿Cuánto pagan los niños?','Los niños pagan la mitad del Japan Rail Pass, 25.000 ¥ por el pase de 7 días, y más o menos la mitad de cada billete suelto de JR, así que la comparación con el Japan Rail Pass da lo mismo que para un adulto.'],
      ['¿Conviene el JR Pass para Kanazawa o Sendai?','El Japan Rail Pass no conviene para Kanazawa ni para Sendai por separado. Tokio–Kanazawa ida y vuelta en Kagayaki cuesta 28.800 ¥ y Tokio–Sendai ida y vuelta en Hayabusa cuesta 22.860 ¥. Los dos viajes de ida y vuelta juntos cuestan 51.660 ¥, más que los 50.000 ¥ del Japan Rail Pass de 7 días.'],
      ['¿Cuándo conviene el pase de 14 días?',`El Japan Rail Pass de 14 días cuesta 80.000 ¥, así que conviene cuando los billetes sueltos suman más de 80.000 ¥. Un recorrido de Tokio a Kagoshima y vuelta cuesta ${fmt(SOUTH).replace(/,/g,'.')} ¥ en billetes sueltos, ${fmt(SOUTH-80000).replace(/,/g,'.')} ¥ más que el Japan Rail Pass de 14 días.`],
      ['¿Cuánto cuesta el JR Pass en 2027?','En 2027 el Japan Rail Pass de adulto en clase ordinaria cuesta 50.000 ¥ por 7 días, 80.000 ¥ por 14 días y 100.000 ¥ por 21 días. El Japan Rail Pass en clase Green cuesta 70.000 ¥, 110.000 ¥ y 140.000 ¥. Son los precios oficiales de la venta en línea. Las agencias fuera de Japón cobran 53.000 ¥, 84.000 ¥ y 105.000 ¥ en clase ordinaria, así que compara antes de comprar.']],
    back:'&larr; Todas las rutas', related:'Rutas de tren en Japón', rel:[['/rutas/tokyo-kyoto/es/','Tokio – Kioto'],['/rutas/tokyo-osaka/es/','Tokio – Osaka'],['/rutas/kyoto-hiroshima/es/','Kioto – Hiroshima'],['/es/blog-japan-train-guide.html','Guía de trenes en Japón']],
    cite:'Tarifas consultadas el 19 de diciembre de 2026 en el buscador oficial de JR Central y en las páginas de JR East.',
    embPath:'/es/embed/calculadora-jr-pass/', embH:'Lleva esta calculadora a tu blog', embP:'¿Escribes sobre Japón? Pega este código en tu artículo y tus lectores podrán hacer las cuentas sin salir de tu página. Es gratis, no necesita cuenta y, cuando actualizamos las tarifas, se actualiza sola en tu página.', copy:'Copiar código', copied:'Copiado', full:'Ver el detalle completo', by:'Calculadora del JR Pass de', embTitle:'Calculadora del JR Pass'
  }
}
const CITY = { en:{tokyo:'Tokyo',kyoto:'Kyoto',shinosaka:'Shin-Osaka',nagoya:'Nagoya',hiroshima:'Hiroshima',hakata:'Hakata (Fukuoka)',kanazawa:'Kanazawa',nagano:'Nagano',kumamoto:'Kumamoto',kagoshima:'Kagoshima-Chuo',nara:'Nara',narita:'Narita Airport',sendai:'Sendai'},
  es:{tokyo:'Tokio',kyoto:'Kioto',shinosaka:'Shin-Osaka',nagoya:'Nagoya',hiroshima:'Hiroshima',hakata:'Hakata (Fukuoka)',kanazawa:'Kanazawa',nagano:'Nagano',kumamoto:'Kumamoto',kagoshima:'Kagoshima-Chuo',nara:'Nara',narita:'Aeropuerto de Narita',sendai:'Sendai'} }
const esc = s => String(s).replace(/&(?!(larr|amp|ldquo|rdquo);)/g,'&amp;').replace(/</g,'&lt;')

function footerOf(file) { const h = fs.readFileSync(path.join(ROOT,file),'utf8'); return h.match(/<footer>[\s\S]*?<\/footer>/)[0] }
function gaOf() { const h = fs.readFileSync(path.join(ROOT,'rutas/tokyo-kyoto/index.html'),'utf8')
  const a = h.indexOf('<script>/* GA4'); const b = h.indexOf("gtag('config', 'G-XPTSM1EJQJ');"); return h.slice(a, b) + "gtag('config', 'G-XPTSM1EJQJ');\n  </script>" }

function embedCode(L) {
  const t = T[L]
  return `<iframe src="https://glosx.app${t.embPath}" title="${t.embTitle}" width="100%" height="720" style="border:0;max-width:640px;width:100%" loading="lazy"></iframe>\n<p style="font-size:13px;margin:4px 0 0">${t.by} <a href="https://glosx.app${t.path}">WoW Train</a></p>`
}
function embedPage(L) {
  const t = T[L], full = page(L)
  const style = full.match(/<style>[\s\S]*?<\/style>/)[0].replace('</style>', `    body { background:var(--card); } main { padding:12px; max-width:none; } .calc { margin-top:0; } .legs { max-height:300px; overflow-y:auto; padding-right:6px; } .box { padding:14px; } .res { position:static; } .by { font-size:12px; color:var(--muted); text-align:center; margin:12px 0 0; } .by a { color:var(--muted); }\n    [hidden] { display:none !important; } .legs { max-height:240px; } .noz { display:none; } @media (max-width:599px) { .res { order:-1; } }
    @media (min-width:600px) { .calc { grid-template-columns:minmax(0,1.3fr) minmax(0,1fr); } .legs { max-height:330px; } }\n  </style>`)
  let calc = full.slice(full.indexOf('<div class="calc">'), full.indexOf('\n    <h2>'))
  const link = `https://glosx.app${t.path}?utm_source=embed&amp;utm_medium=widget&amp;utm_campaign=jrpass`
  calc = calc.replace(`>${t.step1}<`, `>${t.step1.replace(/^\d+\. /,'')}<`).replace(`>${t.step2}<`, `>${t.step2.replace(/^\d+\. /,'')}<`)
  calc = calc.replace(/<a class="cta" id="cta"[^>]*>[^<]*<\/a>/, `<a class="cta" href="${link}" target="_blank" rel="noopener">${t.full}</a><a id="cta" href="#" hidden></a>`)
  const script = full.slice(full.lastIndexOf('<script>\n  (function(){'), full.lastIndexOf('</body>'))
  return `<!DOCTYPE html>
<html lang="${L}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(t.embTitle)} · WoW Train</title>
  <meta name="robots" content="noindex, follow" />
  <link rel="canonical" href="https://glosx.app${t.path}" />
  <link rel="preload" href="/assets/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link href="/assets/css/fonts.css?v=1" rel="stylesheet" />
  <base target="_blank" />
  ${style}
</head>
<body>
  <main>
    ${calc}
    <p class="by">${esc(t.cite)} <a href="${link}">${t.by} WoW Train (glosx.app)</a></p>
  </main>
  ${script}</body>
</html>
`
}
function page(L) {
  const t = T[L], c = CITY[L], num = n => L==='es' ? fmt(n).replace(/,/g,'.') : fmt(n)
  const legs = LEGS.map(([a,b,y,tr,cov]) => ({k:a+'-'+b, n:c[a]+' – '+c[b], y, tr, cov}))
  const faqLd = { '@context':'https://schema.org', '@type':'FAQPage', mainEntity: t.faq.map(([q,a]) => ({'@type':'Question', name:q, acceptedAnswer:{'@type':'Answer', text:a}})) }
  const appLd = { '@context':'https://schema.org', '@type':'WebApplication', name:t.h1, url:'https://glosx.app'+t.path, applicationCategory:'TravelApplication', operatingSystem:'Any', inLanguage:L,
    offers:{'@type':'Offer', price:'0', priceCurrency:'USD'}, creator:{'@type':'Organization', name:'WoW Train', url:'https://glosx.app/', '@id':'https://glosx.app/#organization'} }
  const rows = legs.map(l => `<tr><td>${esc(l.n)}</td><td>${esc(l.tr)}</td><td>${num(l.y)} ¥</td><td>${l.cov ? t.yes : t.ext}</td></tr>`).join('')
  const items = legs.map(l => `<li data-k="${l.k}" data-y="${l.y}"><span class="ln">${esc(l.n)}<small>${esc(l.tr)} · ${num(l.y)} ¥</small></span><span class="ct"><button type="button" class="m" aria-label="−">−</button><output>0</output><button type="button" class="p" aria-label="+">+</button></span></li>`).join('')
  return `<!DOCTYPE html>
<html lang="${L}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.desc)}" />
  <link rel="canonical" href="https://glosx.app${t.path}" />
  <link rel="alternate" hreflang="en" href="https://glosx.app/jr-pass-calculator/" />
  <link rel="alternate" hreflang="es" href="https://glosx.app/es/calculadora-jr-pass/" />
  <link rel="alternate" hreflang="x-default" href="https://glosx.app/jr-pass-calculator/" />
  <meta name="robots" content="index, follow" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(t.title)}" />
  <meta property="og:description" content="${esc(t.desc)}" />
  <meta property="og:url" content="https://glosx.app${t.path}" />
  <meta property="og:image" content="https://glosx.app/og-image.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(t.title)}" />
  <meta name="twitter:description" content="${esc(t.desc)}" />
  <meta name="twitter:image" content="https://glosx.app/og-image.jpg" />
  <link rel="icon" type="image/png" href="/logo.png" />
  <link rel="preload" href="/assets/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link href="/assets/css/fonts.css?v=1" rel="stylesheet" />
  <script type="application/ld+json">${JSON.stringify(appLd)}</script>
  <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
  ${gaOf()}
  <style>
    :root { --bg:#fafaf8; --text:#14151a; --muted:#55565f; --red:#C10016; --line:rgba(20,21,26,.12); --card:#fff; --soft:#faf8f5; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--text); font-family:'Figtree',-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; line-height:1.5; }
    nav { display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-bottom:1.5px solid var(--text); }
    nav a { color:var(--text); text-decoration:none; font-weight:600; }
    header { max-width:960px; margin:0 auto; padding:40px 20px 8px; }
    header h1 { font-size:30px; line-height:1.12; margin:0 0 12px; letter-spacing:-.6px; text-wrap:balance; }
    header p { color:var(--muted); font-size:17px; max-width:680px; margin:0; }
    main { max-width:960px; margin:0 auto; padding:8px 20px 64px; }
    main h2 { font-size:20px; margin:36px 0 12px; }
    .kpi { display:grid; grid-template-columns:1fr; gap:12px; margin-top:24px; }
    .kpi div { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; }
    .kpi small { display:block; font-size:12px; text-transform:uppercase; letter-spacing:.8px; color:var(--muted); font-weight:700; }
    .kpi strong { display:block; font-size:28px; font-variant-numeric:tabular-nums; color:var(--red); margin:2px 0; }
    .kpi span { font-size:14px; }
    .calc { display:grid; grid-template-columns:1fr; gap:20px; margin-top:28px; }
    .box { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:18px; }
    .box h2 { margin:0 0 6px; font-size:18px; }
    .hint { color:var(--muted); font-size:14px; margin:0 0 12px; }
    .pre { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 14px; padding:0; list-style:none; }
    .pre button, .days button, .clr { font:inherit; font-size:14px; padding:8px 14px; border-radius:999px; border:1px solid var(--line); background:var(--card); color:var(--text); cursor:pointer; min-height:40px; }
    .pre button:hover, .days button:hover { border-color:var(--red); }
    .days { display:flex; gap:8px; flex-wrap:wrap; }
    .days button[aria-pressed="true"] { background:var(--text); color:#fff; border-color:var(--text); }
    .legs { list-style:none; margin:0; padding:0; }
    .legs li { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid rgba(20,21,26,.07); }
    .legs li:last-child { border-bottom:0; }
    .legs li.on .ln { font-weight:700; }
    .ln { font-size:15px; }
    .ln small { display:block; color:var(--muted); font-size:13px; font-weight:400; font-variant-numeric:tabular-nums; }
    .ct { display:flex; align-items:center; gap:6px; flex:none; }
    .ct button { width:40px; height:40px; border-radius:10px; border:1px solid var(--line); background:var(--soft); font-size:20px; line-height:1; color:var(--text); cursor:pointer; }
    .ct button:hover { border-color:var(--red); }
    .ct output { min-width:22px; text-align:center; font-variant-numeric:tabular-nums; font-weight:700; }
    button:focus-visible { outline:2px solid var(--red); outline-offset:2px; }
    .res { position:sticky; top:12px; }
    .bars { display:grid; gap:10px; margin:14px 0; }
    .bar small { display:flex; justify-content:space-between; font-size:14px; color:var(--muted); }
    .bar small b { color:var(--text); font-variant-numeric:tabular-nums; }
    .bar i { display:block; height:12px; border-radius:0 6px 6px 0; background:var(--text); width:0; transition:width .25s ease; }
    .bar.ps i { background:var(--red); }
    .verdict { font-size:19px; font-weight:700; margin:8px 0 4px; text-wrap:balance; }
    .sub { color:var(--muted); font-size:14px; margin:0 0 14px; }
    .cta { display:block; text-align:center; background:var(--red); color:#fff; text-decoration:none; font-weight:700; padding:14px 18px; border-radius:12px; }
    .cta.alt { background:var(--text); }
    .noz { font-size:13px; color:var(--muted); background:var(--soft); border-radius:12px; padding:12px 14px; margin-top:14px; }
    .clr { margin-top:12px; }
    .tw { overflow-x:auto; border:1px solid var(--line); border-radius:12px; background:var(--card); }
    table { border-collapse:collapse; width:100%; min-width:620px; font-size:14px; }
    th, td { padding:10px 12px; text-align:left; border-bottom:1px solid rgba(20,21,26,.07); }
    th { font-size:12px; text-transform:uppercase; letter-spacing:.6px; color:#6b6c75; background:var(--soft); }
    td:nth-child(3) { font-variant-numeric:tabular-nums; white-space:nowrap; }
    tr:last-child td { border-bottom:0; }
    main a { color:var(--red); }
    .qa section { border-bottom:1px solid var(--line); padding:14px 0; }
    .qa h3 { font-size:17px; margin:0; text-wrap:balance; }
    .qa p { margin:6px 0 0; color:var(--muted); max-width:70ch; }
    .gl { display:flex; flex-wrap:wrap; gap:8px; padding:0; list-style:none; }
    .gl a { display:inline-block; padding:8px 14px; border:1px solid var(--line); border-radius:999px; text-decoration:none; color:var(--text); font-size:14px; background:var(--card); }
    .gl a:hover { border-color:var(--red); }
    .note { font-size:13px; color:#6b6c75; }
    footer { text-align:center; padding:28px; color:var(--muted); font-size:13px; border-top:1px solid var(--line); }
    footer a { color:var(--muted); }
    @media (min-width:760px) { header h1 { font-size:40px; } .kpi { grid-template-columns:repeat(3,minmax(0,1fr)); } .calc { grid-template-columns:minmax(0,1.4fr) minmax(0,1fr); align-items:start; } }
    @media (prefers-reduced-motion:reduce) { .bar i { transition:none; } }
  </style>
</head>
<body>
  <nav>
    <a href="${L==='es'?'/es/':'/'}">WoW Train</a>
    <a href="${L==='es'?'/es/rutas/':'/rutas/'}">${t.back}</a>
  </nav>
  <header>
    <h1>${esc(t.h1)}</h1>
    <p>${esc(t.lead)}</p>
  </header>
  <main>
    <div class="kpi">${t.kpi.map(([a,b,s]) => `<div><small>${esc(a)}</small><strong>${esc(b)}</strong><span>${esc(s)}</span></div>`).join('')}</div>
    <div class="calc">
      <section class="box" aria-labelledby="s1">
        <h2 id="s1">${t.step1}</h2>
        <p class="hint">${esc(t.hint)}</p>
        <p class="hint" style="margin-bottom:6px">${esc(t.presets)}</p>
        <ul class="pre">${PRESETS.map(p => `<li><button type="button" data-p="${p.id}">${esc(t.pn[p.id])}</button></li>`).join('')}</ul>
        <ul class="legs">${items}</ul>
        <button type="button" class="clr">${t.clear}</button>
      </section>
      <section class="box res" aria-labelledby="s2" aria-live="polite">
        <h2 id="s2">${t.step2}</h2>
        <div class="days" role="group" aria-label="${t.step2}">${[7,14,21].map(d => `<button type="button" data-d="${d}" aria-pressed="${d===7}">${d} ${t.days}</button>`).join('')}</div>
        <div class="bars">
          <div class="bar"><small>${t.tot}<b id="vs">0 ¥</b></small><i id="bs"></i></div>
          <div class="bar ps"><small>${t.pass}<b id="vp">${num(PASS[7])} ¥</b></small><i id="bp"></i></div>
        </div>
        <p class="verdict" id="vd">${esc(t.res0)}</p>
        <p class="sub" id="vsb"></p>
        <a class="cta" id="cta" href="https://voxa-production-dc15.up.railway.app/affiliate/klook-jrpass?lang=${t.klookLang}&amp;sub=jrcalc_${L}" rel="nofollow sponsored noopener" target="_blank">${t.ctaPass}</a>
        <p class="noz">${esc(t.nozomi)}</p>
      </section>
    </div>
    <h2>${t.tblH}</h2>
    <div class="tw"><table><thead><tr>${t.th.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    <p class="note">${esc(t.cite)}</p>
    <h2>${t.howH}</h2>
    <ul>${t.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
    <h2>${t.faqH}</h2>
    <div class="qa">${t.faq.map(([q,a]) => `<section><h3>${esc(q)}</h3><p>${esc(a)}</p></section>`).join('\n    ')}</div>
    <h2>${t.embH}</h2>
    <p>${esc(t.embP)}</p>
    <textarea id="embc" readonly rows="4" style="width:100%;font:13px/1.4 ui-monospace,Menlo,monospace;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--text)">${esc(embedCode(L))}</textarea>
    <button type="button" id="embb" class="clr">${t.copy}</button>
    <h2>${t.related}</h2>
    <ul class="gl">${t.rel.map(([h,n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ul>
  </main>
  ${footerOf(L==='es' ? 'es/ultimo-tren-europa/index.html' : 'last-train-europe/index.html')}
  <script>
  (function(){
    var PASS=${JSON.stringify(PASS)}, PRE=${JSON.stringify(Object.fromEntries(PRESETS.map(p=>[p.id,p.legs])))}, L=${JSON.stringify(L)};
    var S={win:${JSON.stringify(t.win)},lose:${JSON.stringify(t.lose)},even:${JSON.stringify(t.even)},winSub:${JSON.stringify(t.winSub)},loseSub:${JSON.stringify(t.loseSub)},res0:${JSON.stringify(t.res0)},ctaPass:${JSON.stringify(t.ctaPass)},ctaSingle:${JSON.stringify(t.ctaSingle)}};
    var days=7, q=document.querySelectorAll('.legs li'), cta=document.getElementById('cta'), base=cta.getAttribute('href');
    function f(n){return n.toLocaleString(L==='es'?'de-DE':'en-US')}
    function calc(){
      var s=0, any=0; q.forEach(function(li){var n=+li.querySelector('output').value||0; li.classList.toggle('on',n>0); s+=n*(+li.dataset.y); any+=n});
      var p=PASS[days], m=Math.max(s,p,1);
      document.getElementById('vs').textContent=f(s)+' ¥'; document.getElementById('vp').textContent=f(p)+' ¥';
      document.getElementById('bs').style.width=(s/m*100)+'%'; document.getElementById('bp').style.width=(p/m*100)+'%';
      var vd=document.getElementById('vd'), sb=document.getElementById('vsb');
      if(!any){vd.textContent=S.res0; sb.textContent=''; cta.textContent=S.ctaPass; cta.className='cta'; cta.href=base; return}
      if(s>p){vd.textContent=S.win.replace('{x}',f(s-p)); sb.textContent=S.winSub; cta.textContent=S.ctaPass; cta.className='cta'; cta.href=base}
      else if(s<p){vd.textContent=S.lose.replace('{x}',f(p-s)); sb.textContent=S.loseSub.replace('{y}',f(p-s)); cta.textContent=S.ctaSingle; cta.className='cta alt'; cta.href='https://voxa-production-dc15.up.railway.app/affiliate/klook-train?from=Tokyo&to=Kyoto&sub=jrcalc_single_'+L}
      else {vd.textContent=S.even; sb.textContent=''; cta.textContent=S.ctaPass; cta.className='cta'; cta.href=base}
    }
    q.forEach(function(li){var o=li.querySelector('output');
      li.querySelector('.p').addEventListener('click',function(){o.value=Math.min(9,(+o.value||0)+1); calc()});
      li.querySelector('.m').addEventListener('click',function(){o.value=Math.max(0,(+o.value||0)-1); calc()}); });
    document.querySelectorAll('.days button').forEach(function(b){b.addEventListener('click',function(){days=+b.dataset.d; document.querySelectorAll('.days button').forEach(function(x){x.setAttribute('aria-pressed',x===b)}); calc()})});
    document.querySelectorAll('.pre button').forEach(function(b){b.addEventListener('click',function(){var P=PRE[b.dataset.p]; q.forEach(function(li){li.querySelector('output').value=P[li.dataset.k]||0}); calc(); try{gtag('event','jrpass_preset',{preset:b.dataset.p})}catch(e){}})});
    document.querySelector('.clr').addEventListener('click',function(){q.forEach(function(li){li.querySelector('output').value=0}); calc()});
    var eb=document.getElementById('embb'); if(eb) eb.addEventListener('click',function(){var a=document.getElementById('embc'); a.select(); try{navigator.clipboard.writeText(a.value)}catch(e){document.execCommand('copy')} eb.textContent=${JSON.stringify(t.copied)}; try{gtag('event','embed_copy',{tool:'jr_pass_calculator'})}catch(e){}});
    cta.addEventListener('click',function(){try{gtag('event','klook_click',{partner:'klook',placement:'jr_pass_calculator',link_text:cta.textContent})}catch(e){}});
  })();
  </script>
</body>
</html>
`
}
for (const L of ['en','es']) {
  const out = path.join(ROOT, T[L].path.replace(/^\//,''), 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive:true }); fs.writeFileSync(out, page(L)); console.log('ok', out)
  const eo = path.join(ROOT, T[L].embPath.replace(/^\//,''), 'index.html')
  fs.mkdirSync(path.dirname(eo), { recursive:true }); fs.writeFileSync(eo, embedPage(L)); console.log('ok', eo)
}
console.log('GOLD', GOLD, 'AIR', AIR, 'SOUTH', SOUTH)
