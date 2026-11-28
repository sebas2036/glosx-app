#!/usr/bin/env node
/**
 * Tres artículos del blog de EE. UU. (28-nov-2026) en 8 idiomas (en/es/fr/it/de/pt/ja/zh):
 *  - blog-usa-first-trip-new-york-by-train.html  (scripts/blog-usa-ny.js)
 *  - blog-usa-miami-florida-by-train.html        (scripts/blog-usa-miami.js)
 *  - blog-usa-california-by-train.html           (scripts/blog-usa-california.js)
 * Pensados para búsquedas en IA: cada <h2> es una pregunta real con la respuesta al principio, un bloque de
 * "respuesta corta" arriba y preguntas frecuentes con datos estructurados FAQPage.
 * Los tiempos y trenes por día salen de los horarios oficiales (bloque US_DATA de assets/js/usa.js, GTFS de
 * Amtrak, Brightline y Gold Runner). Molde: blog-japan-train-guide.html de cada idioma.
 * Agrega la tarjeta al principio de blog.html en los 8 idiomas y las URLs a sitemap.xml. Idempotente.
 * Uso: node scripts/generate-blog-usa.js   (después: python3 scripts/split-sitemaps.py)
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const LANGS = ['en', 'es', 'fr', 'it', 'de', 'pt', 'ja', 'zh'];
const HL = { en: 'en', es: 'es', fr: 'fr', it: 'it', de: 'de', pt: 'pt', ja: 'ja', zh: 'zh-Hans' };
const NAMES = { en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', de: 'Deutsch', pt: 'Português', ja: '日本語', zh: '中文' };
const CODE = { en: 'EN', es: 'ES', fr: 'FR', it: 'IT', de: 'DE', pt: 'PT', ja: 'JA', zh: '中文' };
const DATE = '2026-11-28';
const POSTS = [require('./blog-usa-ny'), require('./blog-usa-miami'), require('./blog-usa-california')];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// algunas fotos de Pexels solo existen en PNG (con .jpeg dan 404): revisar el formato con la API antes de usar una nueva
const PNG = new Set([39639581]);
const px = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${PNG.has(id) ? 'png' : 'jpeg'}?auto=compress&cs=tinysrgb&w=${w}`;
const OMIO = 'https://voxa-production-dc15.up.railway.app/affiliate/europe-train';

// Datos oficiales de usa.js
const src = fs.readFileSync(path.join(ROOT, 'assets/js/usa.js'), 'utf8');
const st = src.indexOf('/*US_DATA*/') + 11;
let dep = 0, end = st;
for (; end < src.length; end++) { if (src[end] === '{') dep++; else if (src[end] === '}') { dep--; if (!dep) break; } }
const D = JSON.parse(src.slice(st, end + 1));
const CITY = Object.fromEntries(D.cities.map(c => [c.s, c]));
// nombres que el bloque US_DATA no trae traducidos
const XN = {
  philadelphia: { es: 'Filadelfia', fr: 'Philadelphie', it: 'Filadelfia', pt: 'Filadélfia' },
  'niagara-falls': { es: 'Cataratas del Niágara', fr: 'Chutes du Niagara', it: 'Cascate del Niagara', de: 'Niagarafälle', pt: 'Cataratas do Niágara' },
  'los-angeles': { pt: 'Los Angeles' },
  'santa-barbara': { es: 'Santa Bárbara', pt: 'Santa Bárbara' },
  'new-york': { fr: 'New York', it: 'New York', de: 'New York' }
};
const city = (s, l) => (CITY[s].n && CITY[s].n[l]) || (XN[s] && XN[s][l]) || CITY[s].en;
function leg(slug) {
  const r = D.routes[slug];
  if (!r) throw new Error('Ruta sin datos: ' + slug);
  if (!fs.existsSync(path.join(ROOT, 'rutas', slug, 'index.html'))) throw new Error('Ruta sin página: ' + slug);
  const [a, b] = [r[0], r[1]], x = r[6];
  return { a, b, n: x[0], m: x[1] || r[2], first: x[2], svc: r[4] };
}
function dur(m, l) {
  const h = Math.floor(m / 60), r = m % 60;
  if (l === 'ja') return h ? `${h}時間${r ? r + '分' : ''}` : `${m}分`;
  if (l === 'zh') return h ? `${h}小时${r ? r + '分' : ''}` : `${m}分钟`;
  if (!h) return `${m} min`;
  if (l === 'en' || l === 'it') return r ? `${h}h${String(r).padStart(2, '0')}` : `${h}h`;
  if (l === 'de') return r ? `${h} Std. ${r} Min.` : `${h} Std.`;
  return r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`;
}
const STAT = {
  en: (t, n, f) => `fastest ${t} · ${n} direct ${n === 1 ? 'train' : 'trains'} on weekdays · first at ${f}`,
  es: (t, n, f) => `el más rápido tarda ${t} · ${n} ${n === 1 ? 'tren directo' : 'trenes directos'} los días laborables · el primero sale a las ${f}`,
  fr: (t, n, f) => `le plus rapide en ${t} · ${n} ${n === 1 ? 'train direct' : 'trains directs'} en semaine · premier départ à ${f}`,
  it: (t, n, f) => `il più veloce in ${t} · ${n} ${n === 1 ? 'treno diretto' : 'treni diretti'} nei giorni feriali · il primo alle ${f}`,
  de: (t, n, f) => `schnellster Zug ${t} · ${n} ${n === 1 ? 'Direktzug' : 'Direktzüge'} an Werktagen · erster um ${f}`,
  pt: (t, n, f) => `o mais rápido demora ${t} · ${n} ${n === 1 ? 'comboio direto' : 'comboios diretos'} nos dias úteis · o primeiro às ${f}`,
  ja: (t, n, f) => `最速${t}・平日の直通${n}本・始発${f}`,
  zh: (t, n, f) => `最快${t}·工作日直达${n}班·首班${f}`
};
const COMMON = {
  en: { home: 'Home', blog: 'Blog', meta: 'By WoW Train · November 2026 · 8 min read', quick: 'Quick answer', faqH: 'Frequently asked questions', rel: 'Related route guides', more: 'All train routes in the United States →', box: ['Your train. Your world.', 'Choose USA and look up any pair of cities: real journey time, trains per day and booking.', 'Try USA mode →'], cta: (a, b, op, t) => [`Book ${a} → ${b} on Omio`, `${op} · ${t} · times and prices for your date`], data: 'Journey times, trains per day and first departures: official Amtrak, Brightline and Gold Runner timetables (GTFS) for a weekday, in the direction shown. Timetables change, so check your date when you book.' },
  es: { home: 'Inicio', blog: 'Blog', meta: 'Por WoW Train · Noviembre 2026 · 8 min de lectura', quick: 'Respuesta rápida', faqH: 'Preguntas frecuentes', rel: 'Guías de ruta relacionadas', more: 'Todas las rutas de tren de Estados Unidos →', box: ['Tu tren. Tu mundo.', 'Elige EE. UU. y consulta cualquier par de ciudades: duración real, trenes por día y reserva.', 'Probar el modo EE. UU. →'], cta: (a, b, op, t) => [`Reserva ${a} → ${b} en Omio`, `${op} · ${t} · horarios y precios para tu fecha`], data: 'Duraciones, trenes por día y primeras salidas: horarios oficiales (GTFS) de Amtrak, Brightline y Gold Runner para un día laborable, en el sentido indicado. Los horarios cambian, así que revisa tu fecha al reservar.' },
  fr: { home: 'Accueil', blog: 'Blog', meta: 'Par WoW Train · Novembre 2026 · 8 min de lecture', quick: 'Réponse rapide', faqH: 'Questions fréquentes', rel: 'Guides d\'itinéraires associés', more: 'Tous les trajets en train aux États-Unis →', box: ['Votre train. Votre monde.', 'Choisissez les États-Unis et cherchez n\'importe quelle paire de villes : durée réelle, trains par jour et réservation.', 'Essayer le mode États-Unis →'], cta: (a, b, op, t) => [`Réservez ${a} → ${b} sur Omio`, `${op} · ${t} · horaires et prix pour votre date`], data: 'Durées, trains par jour et premiers départs : horaires officiels (GTFS) d\'Amtrak, Brightline et Gold Runner pour un jour de semaine, dans le sens indiqué. Les horaires changent : vérifiez votre date au moment de réserver.' },
  it: { home: 'Home', blog: 'Blog', meta: 'Di WoW Train · Novembre 2026 · 8 min di lettura', quick: 'Risposta rapida', faqH: 'Domande frequenti', rel: 'Guide ai percorsi correlate', more: 'Tutti i percorsi in treno negli Stati Uniti →', box: ['Il tuo treno. Il tuo mondo.', 'Scegli USA e cerca qualsiasi coppia di città: durata reale, treni al giorno e prenotazione.', 'Prova la modalità USA →'], cta: (a, b, op, t) => [`Prenota ${a} → ${b} su Omio`, `${op} · ${t} · orari e prezzi per la tua data`], data: 'Durate, treni al giorno e prime partenze: orari ufficiali (GTFS) di Amtrak, Brightline e Gold Runner per un giorno feriale, nella direzione indicata. Gli orari cambiano, quindi controlla la tua data quando prenoti.' },
  de: { home: 'Startseite', blog: 'Blog', meta: 'Von WoW Train · November 2026 · 8 Min. Lesezeit', quick: 'Kurze Antwort', faqH: 'Häufige Fragen', rel: 'Passende Streckenführer', more: 'Alle Zugstrecken in den USA →', box: ['Dein Zug. Deine Welt.', 'Wähle USA und suche ein beliebiges Städtepaar: echte Fahrzeit, Züge pro Tag und Buchung.', 'USA-Modus ausprobieren →'], cta: (a, b, op, t) => [`${a} → ${b} bei Omio buchen`, `${op} · ${t} · Zeiten und Preise für dein Datum`], data: 'Fahrzeiten, Züge pro Tag und erste Abfahrten: offizielle Fahrpläne (GTFS) von Amtrak, Brightline und Gold Runner für einen Werktag, in der angegebenen Richtung. Fahrpläne ändern sich – prüfe beim Buchen dein Datum.' },
  pt: { home: 'Início', blog: 'Blog', meta: 'Por WoW Train · Novembro 2026 · 8 min de leitura', quick: 'Resposta rápida', faqH: 'Perguntas frequentes', rel: 'Guias de rota relacionados', more: 'Todas as rotas de comboio nos Estados Unidos →', box: ['O seu comboio. O seu mundo.', 'Escolha EUA e pesquise qualquer par de cidades: duração real, comboios por dia e reserva.', 'Experimentar o modo EUA →'], cta: (a, b, op, t) => [`Reserve ${a} → ${b} na Omio`, `${op} · ${t} · horários e preços para a sua data`], data: 'Durações, comboios por dia e primeiras partidas: horários oficiais (GTFS) da Amtrak, Brightline e Gold Runner para um dia útil, no sentido indicado. Os horários mudam, por isso confirme a sua data ao reservar.' },
  ja: { home: 'ホーム', blog: 'ブログ', meta: 'WoW Train · 2026年11月 · 読了8分', quick: '結論', faqH: 'よくある質問', rel: '関連するルートガイド', more: 'アメリカの鉄道ルート一覧 →', box: ['あなたの列車。あなたの世界。', 'アメリカを選んで、好きな都市の組み合わせを検索：実際の所要時間、1日の本数、予約。', 'アメリカモードを試す →'], cta: (a, b, op, t) => [`${a} → ${b}をOmioで予約`, `${op} · ${t} · ご希望日の時刻と料金`], data: '所要時間・本数・始発：アムトラック、ブライトライン、ゴールド・ランナーの公式時刻表（GTFS）の平日・表示方向のデータです。時刻は変わるので、予約時にご希望日を確認してください。' },
  zh: { home: '首页', blog: '博客', meta: 'WoW Train · 2026 年 11 月 · 阅读约 8 分钟', quick: '简要回答', faqH: '常见问题', rel: '相关线路指南', more: '美国全部火车线路 →', box: ['你的列车，你的世界。', '选择“美国”，查询任意两座城市：真实时长、每天车次和预订。', '试试美国模式 →'], cta: (a, b, op, t) => [`在 Omio 预订${a} → ${b}`, `${op} · ${t} · 你所选日期的时刻和票价`], data: '时长、每天车次和首班车：Amtrak、Brightline 和 Gold Runner 官方时刻表（GTFS）中某个工作日、所示方向的数据。时刻会变化，订票时请确认你的日期。' }
};

const url = (f, l) => `https://glosx.app/${l === 'en' ? '' : l + '/'}${f}`;
const rel = (f, l) => `/${l === 'en' ? '' : l + '/'}${f}`;
const sfx = l => (l === 'en' ? '' : l + '/');
const sep = l => (l === 'ja' || l === 'zh' ? '→' : ' → ');
const pair = (s, l) => { const x = leg(s); return `${city(x.a, l)}${sep(l)}${city(x.b, l)}`; };

function body(P, l) {
  const t = P.T[l], c = COMMON[l];
  const item = s => { const x = leg(s); return `      <li><a href="/rutas/${s}/${sfx(l)}"><strong>${esc(pair(s, l))}</strong></a> · ${esc(STAT[l](dur(x.m, l), x.n, x.first))}</li>`; };
  const bk = leg(P.book), op = D.routes[P.book][3];
  const ctaTxt = c.cta(city(bk.a, l), city(bk.b, l), op, dur(bk.m, l));
  const key = P.file.replace('blog-', '').replace('.html', '');
  const cta = (srcTag, top) => `    <a href="${OMIO}?from=${encodeURIComponent(CITY[bk.a].o)}&amp;to=${encodeURIComponent(CITY[bk.b].o)}" class="klook-cta"${top ? ' data-cta-extra="top"' : ''} target="_blank" rel="noopener sponsored" onclick="gtag('event','klook_click',{source:'${srcTag}',route:'${P.book}'});">
      <img class="klook-logo" src="/assets/img/fav/omio.com.png" alt="Omio" loading="lazy" style="width:36px;height:36px;border-radius:8px;flex-shrink:0;" width="36" height="36">
      <span class="klook-cta-text">
        <span class="klook-cta-title">${esc(ctaTxt[0])}</span>
        <span class="klook-cta-sub">${esc(ctaTxt[1])}</span>
      </span>
      <span class="klook-cta-arrow">→</span>
    </a>`;
  const secs = t.sec.map(([q, a]) => `    <h2>${esc(q)}</h2>\n    <p>${esc(a)}</p>`).join('\n\n');
  const lists = P.sections.map((list, i) => `    <h3>${esc(t.listH[i])}</h3>\n    <ul>\n${list.map(item).join('\n')}\n    </ul>`).join('\n\n');
  const faq = t.faq.map(([q, a]) => `    <h3>${esc(q)}</h3>\n    <p>${esc(a)}</p>`).join('\n');
  return `  <div class="blog-hero" style="background-image:url('${px(P.hero, 1400)}')">
    <div class="hero-content">
      <span class="badge">${esc(t.badge)}</span>
      <h1>${esc(t.title)}</h1>
      <p class="meta">${esc(c.meta)}</p>
    </div>
  </div>

  <main>
    <p class="lead">
      ${esc(t.lead)}
    </p>

    <div class="quick-answer" style="border-left:4px solid #C10016;background:rgba(193,0,22,.06);padding:14px 18px;border-radius:10px;margin:0 0 24px;">
      <strong>${esc(c.quick)}</strong>
      <p style="margin:6px 0 0;">${esc(t.quick)}</p>
    </div>

    <div class="photo-grid">
${P.photos.map(id => `      <img src="${px(id, 500)}" alt="${esc(t.title)}" loading="lazy" />`).join('\n')}
    </div>

${cta(key + '_' + l + '_top', true)}

${secs}

${lists}

    <p><em>${esc(c.data)}</em></p>

    <h2>${esc(t.tipsH)}</h2>
    <ul>
${t.tips.map(x => `      <li>${esc(x)}</li>`).join('\n')}
    </ul>

    <h2>${esc(c.faqH)}</h2>
${faq}

${cta(key + '_' + l, false)}

    <hr/>

    <div class="cta">
      <h3>${esc(c.box[0])}</h3>
      <p>${esc(c.box[1])}</p>
      <a href="/${sfx(l)}#usa" class="cta-btn">${esc(c.box[2])}</a>
    </div>
  </main>

    <section class="related-routes" aria-label="${esc(c.rel)}">
      <h2>${esc(c.rel)}</h2>
      <ul>
${P.related.map(s => `      <li><a href="/rutas/${s}/${sfx(l)}">${esc(pair(s, l))}</a></li>`).join('\n')}
      </ul>
      <p><a href="/${sfx(l)}usa-trains/">${esc(c.more)}</a></p>
    </section>`;
}

function page(P, l) {
  const t = P.T[l], c = COMMON[l], hero = px(P.hero, 1400);
  let h = fs.readFileSync(path.join(ROOT, l === 'en' ? '' : l, 'blog-japan-train-guide.html'), 'utf8');
  h = h.replace(/<html lang="[^"]*">/, `<html lang="${HL[l]}">`);
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(t.title)} — WoW Train · glosx.app</title>`);
  const setMeta = (re, v) => { h = h.replace(re, (m, a, b) => a + esc(v) + b); };
  setMeta(/(<meta name="description" content=")[^"]*(")/, t.desc);
  h = h.replace(/\s*<meta name="keywords" content="[^"]*" \/>/, '');
  setMeta(/(<meta property="og:title" content=")[^"]*(")/, t.title);
  setMeta(/(<meta property="og:description" content=")[^"]*(")/, t.desc);
  setMeta(/(<meta name="twitter:title" content=")[^"]*(")/, t.title);
  setMeta(/(<meta name="twitter:description" content=")[^"]*(")/, t.desc);
  h = h.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${hero}$2`).replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${hero}$2`);
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url(P.file, l)}$2`).replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url(P.file, l)}$2`);
  h = h.replace(/(\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>)+/, '\n' + LANGS.map(x => `  <link rel="alternate" hreflang="${HL[x]}" href="${url(P.file, x)}" />`).join('\n') + `\n  <link rel="alternate" hreflang="x-default" href="${url(P.file, 'en')}" />`);
  const home = l === 'en' ? 'https://glosx.app/' : `https://glosx.app/${l}/`;
  const ld1 = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: c.home, item: home }, { '@type': 'ListItem', position: 2, name: c.blog, item: home + 'blog.html' }, { '@type': 'ListItem', position: 3, name: t.title, item: url(P.file, l) }] };
  const ld2 = { '@context': 'https://schema.org', '@type': 'Article', headline: t.title, description: t.desc, image: hero, datePublished: DATE, dateModified: DATE, inLanguage: HL[l], author: { '@type': 'Organization', name: 'WoW Train', url: 'https://glosx.app/' }, publisher: { '@type': 'Organization', name: 'WoW Train', logo: { '@type': 'ImageObject', url: 'https://glosx.app/logo.png' } }, mainEntityOfPage: url(P.file, l) };
  const ld3 = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: HL[l], mainEntity: [...t.sec, ...t.faq].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  h = h.replace(/<script type="application\/ld\+json">\s*\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?<\/script>\s*/g, '');
  h = h.replace(/<script type="application\/ld\+json">\s*\{"@context":"https:\/\/schema.org","@type":"BreadcrumbList"[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld1)}</script>`);
  h = h.replace(/<script type="application\/ld\+json">\s*\{"@context":"https:\/\/schema.org","@type":"Article"[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld2)}</script>\n  <script type="application/ld+json">${JSON.stringify(ld3)}</script>`);
  const opts = LANGS.map(x => `<a class="lang-option${x === l ? ' active' : ''}" href="${rel(P.file, x)}" hreflang="${HL[x]}" lang="${HL[x]}">${NAMES[x]}</a>`).join('');
  h = h.replace(/<span id="langCode">[^<]*<\/span>/, `<span id="langCode">${CODE[l]}</span>`).replace(/(<div class="lang-dropdown" id="langDropdown">)[\s\S]*?(<\/div><\/div>)/, `$1${opts}$2`);
  const a = h.indexOf('<div class="blog-hero"'), b = h.indexOf('</section>', h.indexOf('class="related-routes"')) + '</section>'.length;
  h = h.slice(0, h.lastIndexOf('\n', a) + 1) + body(P, l) + h.slice(b);
  return h;
}

const urls = [];
for (const P of POSTS) {
  for (const l of LANGS) {
    if (!P.T[l]) throw new Error(`Falta el idioma ${l} en ${P.file}`);
    fs.writeFileSync(path.join(ROOT, l === 'en' ? '' : l, P.file), page(P, l));
    urls.push(url(P.file, l));
  }
}
// tarjetas al principio de cada blog.html (posts nuevos siempre arriba): se insertan en orden inverso
for (const l of LANGS) {
  const p = path.join(ROOT, l === 'en' ? '' : l, 'blog.html');
  let s = fs.readFileSync(p, 'utf8');
  for (const P of [...POSTS].reverse()) {
    if (s.includes(`href="${rel(P.file, l)}"`)) continue;
    const t = P.T[l];
    const card = `\n    <a href="${rel(P.file, l)}" class="post">
      <img class="post-img" src="${px(P.hero, 640).replace(/&/g, '&amp;')}" alt="${esc(t.title)}" loading="lazy" width="640" height="400" />
      <div class="post-body">
        <span class="post-tag">${esc(t.badge)}</span>
        <div class="post-title">${esc(t.title)}</div>
        <div class="post-desc">${esc(t.desc)}</div>
        <div class="post-meta">${esc(COMMON[l].meta.split(' · ').slice(1).join(' · '))}</div>
      </div>
    </a>\n`;
    s = s.replace(/(<main class="blog-grid">\n)/, `$1${card}`);
  }
  fs.writeFileSync(p, s);
}
const sm = path.join(ROOT, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8'), n = 0;
for (const P of POSTS) {
  const alts = LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${HL[l]}" href="${url(P.file, l)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url(P.file, 'en')}"/>`;
  for (const l of LANGS) {
    if (x.includes(`<loc>${url(P.file, l)}</loc>`)) continue;
    x = x.replace('</urlset>', `  <url>\n    <loc>${url(P.file, l)}</loc>\n${alts}\n    <lastmod>${DATE}</lastmod>\n  </url>\n</urlset>`);
    n++;
  }
}
fs.writeFileSync(sm, x);
fs.writeFileSync(path.join(__dirname, 'blog-usa-urls.txt'), urls.join('\n') + '\n');
console.log(`${POSTS.length} artículos × ${LANGS.length} idiomas · sitemap +${n}`);
