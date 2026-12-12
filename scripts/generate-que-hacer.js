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
const urlOf = (slug, lg) => `${SITE}/que-hacer/${slug}/${lg === 'en' ? '' : lg + '/'}`;
const ld = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`;
const org = { '@type': 'Organization', name: 'GLOSX', alternateName: 'WoW Train', '@id': `${SITE}/#organization`, url: `${SITE}/` };
const dur = (m, lg) => { const h = Math.floor(m / 60), mi = m % 60; if (lg === 'ja') return (h ? `${h}時間` : '') + (mi || !h ? `${mi}分` : ''); return h ? `${h} h ${String(mi).padStart(2, '0')} min` : `${mi} min`; };

// Textos de la plantilla por idioma (los 6 idiomas restantes se agregan después de revisar en y ja)
const T = {
  en: { code: 'EN', back: '← Discover', crumbHome: 'Home', crumb: 'Things to do', photo: 'Photo',
    h1: (c) => `Things to do in ${c}: tickets, tours and activities`,
    title: (c) => `Things to do in ${c} (${new Date().getFullYear()}): tickets, tours and day trips by train`,
    desc: (c) => `What to do in ${c}: the most booked tickets and tours with live prices and reviews, must-see places, day trips by train and how to get there. Book on Klook or GetYourGuide.`,
    top: (c) => `Most booked in ${c}`, topLead: 'Live prices and reviews from Klook, updated by Klook itself.', tickets: 'Attraction tickets', tours: 'Tours and food tours',
    more: (c) => `More activities in ${c} on GetYourGuide`, moreLead: 'Photos, duration and reviews from GetYourGuide. The price appears on GetYourGuide.',
    must: (c) => `Must-see places in ${c}`, see: 'See tickets on Klook', facts: 'Key facts', day: (c) => `Day trips by train from ${c}`, dayLead: (c) => `Places under 2 hours by train from ${c}, with the fastest train time:`,
    trains: (c) => `How to get to ${c} by train`, trLead: (c) => `Train routes to and from ${c} on WoW Train, sorted by travel time:`, th: ['Route', 'Fastest train'],
    itin: (c) => `See the 3-day ${c} itinerary`, plan: 'Plan your trip with AI', faq: 'Frequently asked questions', all: (c, p) => `See everything in ${c} on ${p} →`,
    note: 'Prices and availability are set by Klook and GetYourGuide and may change. WoW Train earns a commission if you book, at no extra cost to you.' },
  ja: { code: 'JA', back: '← 探す', crumbHome: 'ホーム', crumb: '観光・アクティビティ', photo: '写真',
    h1: (c) => `${c}の観光・アクティビティ：チケットとツアー`,
    title: (c) => `${c}の観光・アクティビティ（${new Date().getFullYear()}年）｜チケット・ツアー・電車で行く日帰り旅`,
    desc: (c) => `${c}でやること：人気のチケットとツアーを最新の料金と口コミで比較、定番スポット、電車で行ける日帰り旅、アクセス。KlookまたはGetYourGuideで予約できます。`,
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
const LANGS = ['en', 'ja'];

const KL_LOC = { ja: 'ja-JP', zh: 'zh-CN' }, GYG_LOC = { es: 'es-ES', en: 'en-US', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', pt: 'pt-PT', ja: 'ja-JP', zh: 'zh-CN' };
const klWidget = (c, lg, cat, tag) => `<script async src="https://tpwidg.com/content?currency=${lg === 'ja' ? 'JPY' : 'USD'}&amp;trs=534570&amp;shmarker=734304.${tag}&amp;locale=${KL_LOC[lg] || 'en-US'}&amp;city_id=${c.kl}&amp;category=${cat}&amp;amount=3&amp;powered_by=true&amp;campaign_id=137&amp;promo_id=4497" charset="utf-8"></script>`;
const gygWidget = (c, lg, tag) => `<script async src="https://tpwidg.com/content?trs=534570&amp;shmarker=734304.${tag}&amp;place=${encodeURIComponent(c.gyg)}&amp;items=8&amp;locale=${GYG_LOC[lg]}&amp;powered_by=true&amp;campaign_id=108&amp;promo_id=4039" charset="utf-8"></script>`;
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
    .qh-btn { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; margin-top: 8px; border-radius: 12px; background: #C10016; color: #fff; font-weight: 700; font-size: 15px; text-decoration: none; }
    .qh-btn::before { content: ""; width: 20px; height: 20px; border-radius: 5px; background: #fff url("/assets/img/fav/klook.com.png") center / 16px 16px no-repeat; }
    .qh-btn:hover { background: #a30013; } .qh-btn:focus-visible, .qh-all:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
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
  </style>`;

function routesOf(slug) {
  const dir = path.join(ROOT, 'rutas');
  return fs.readdirSync(dir).filter((d) => (d.startsWith(slug + '-') || d.endsWith('-' + slug)) && RD[d] && RD[d].m && RD[d].m.train)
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
  const routes = routesOf(c.slug);
  const rows = routes.map((r) => { const rel = `${r.d}/${lg === 'en' ? '' : lg + '/'}`; const tx = h1Of(rel); return tx ? `<tr><td><a href="/rutas/${rel}">${esc(tx)}</a></td><td><strong>${dur(r.t, lg)}</strong></td></tr>` : ''; }).filter(Boolean);
  const facts = [['osaka-kyoto', c.day[0][1]], ['osaka-kobe', c.day[1][1]], ['kansai-airport-osaka', { en: 'Kansai Airport', ja: '関西空港' }], ['tokyo-osaka', { en: 'Tokyo', ja: '東京' }]]
    .filter(([k]) => m[k]).map(([k, n]) => `<li><strong>${dur(m[k], lg)}</strong><span>${lg === 'ja' ? `${esc(n.ja)}まで電車で` : `to ${esc(n.en)} by train`}</span></li>`).join('');
  const days = c.day.filter(([k]) => m[k] && m[k] <= 120).map(([k, n]) => `<li><a href="/rutas/${k}/${lg === 'en' ? '' : lg + '/'}" onclick="itClick('${tag('day')}')">${esc(n[lg])} — ${dur(m[k], lg)}</a></li>`).join('');
  const must = c.must.map((x) => `<li><strong>${esc(x.n[lg])}</strong><p>${esc(x.d[lg])}</p><a class="qh-btn" href="${klUrl(x.k, lg)}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('must-' + x.k)}')">${t.see}</a></li>`).join('\n      ');
  const faq = c.faq(lg, m);
  const alt = {}; LANGS.forEach((x) => { alt[x] = urlOf(c.slug, x); });
  const title = t.title(cn), desc = t.desc(cn), h1 = t.h1(cn);
  const body = `    <p class="it-crumb" style="font-size:13px;color:var(--muted);margin:0 0 6px"><a href="${homeOf(lg)}" style="color:inherit">${t.crumbHome}</a> › ${t.crumb}</p>
    <h1>${esc(h1)}</h1>
    <img class="qh-hero" src="${esc(c.photo.url)}" alt="${esc(c.photo.alt[lg])}" width="940" height="650" loading="eager" />
    <p class="qh-credit">${t.photo}: <a href="${esc(c.photo.page)}" target="_blank" rel="noopener">Pexels</a></p>
    <p class="qh-tldr">${esc(c.tldr[lg])}</p>

    <h2>${t.facts}</h2>
    <ul class="qh-facts">${facts}</ul>

    <section class="qh-block">
      <h2>${esc(t.top(cn))}</h2>
      <p class="qh-lead">${t.topLead}</p>
      <div class="qh-w">${klWidget(c, lg, 4, tag('top'))}</div>
    </section>

    <section class="qh-block">
      <h2>${t.tickets}</h2>
      <div class="qh-w">${klWidget(c, lg, 1, tag('tickets'))}</div>
    </section>

    <section class="qh-block">
      <h2>${t.tours}</h2>
      <div class="qh-w">${klWidget(c, lg, 2, tag('tours'))}</div>
      <a class="qh-all" href="${klUrl(c.slug, lg)}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('all-klook')}')">${esc(t.all(cn, 'Klook'))}</a>
    </section>

    <h2>${esc(t.must(cn))}</h2>
    <ul class="qh-must">
      ${must}
    </ul>

    <section class="qh-block">
      <h2>${esc(t.more(cn))}</h2>
      <p class="qh-lead">${t.moreLead}</p>
      <div class="qh-w">${gygWidget(c, lg, tag('gyg'))}</div>
      <a class="qh-all" href="${AFF}/getyourguide?q=${encodeURIComponent(c.gyg)}&amp;sub=${tag('all-gyg')}" target="_blank" rel="noopener sponsored" onclick="itClick('${tag('all-gyg')}')">${esc(t.all(cn, 'GetYourGuide'))}</a>
    </section>

    ${days ? `<h2>${esc(t.day(cn))}</h2>\n    <p class="qh-lead">${esc(t.dayLead(cn))}</p>\n    <ul class="qh-days">${days}</ul>` : ''}

    ${rows.length ? `<h2>${esc(t.trains(cn))}</h2>\n    <p class="qh-lead">${esc(t.trLead(cn))}</p>\n    <div style="overflow-x:auto"><table class="qh-table"><thead><tr><th scope="col">${t.th[0]}</th><th scope="col">${t.th[1]}</th></tr></thead><tbody>${rows.slice(0, 12).join('')}</tbody></table></div>` : ''}

    <div class="qh-cta">${c.itin ? `<a href="/itinerarios/${c.itin}/${lg === 'en' ? '' : lg + '/'}" onclick="itClick('${tag('itin')}')">${esc(t.itin(cn))}</a>` : ''}<a href="${homeOf(lg)}#japan" onclick="itLang('${lg}');itClick('${tag('plan')}')">${t.plan}</a></div>

    <h2>${t.faq}</h2>
    <div class="qh-faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    <p class="qh-note">${t.note}</p>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: desc, image: c.photo.url, inLanguage: hl(lg), author: org, publisher: org, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: url, about: { '@type': 'City', name: c.name.en } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.crumbHome, item: SITE + homeOf(lg) }, { '@type': 'ListItem', position: 2, name: h1, item: url }] }
  ];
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
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${esc(c.photo.url)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${esc(c.photo.url)}" />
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
// sitemap.xml (idempotente)
const sm = path.join(ROOT, 'sitemap.xml'); let s = fs.readFileSync(sm, 'utf8'); let add = 0;
for (const u of urls) if (!s.includes(`<loc>${u}</loc>`)) { s = s.replace('</urlset>', `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>\n</urlset>`); add++; }
fs.writeFileSync(sm, s);
fs.writeFileSync(path.join(__dirname, 'data', 'que-hacer.json'), JSON.stringify(CITIES.map((c) => ({ slug: c.slug, name: c.name, langs: LANGS })), null, 1));
console.log(`que-hacer: ${urls.length} páginas · sitemap +${add}`);
