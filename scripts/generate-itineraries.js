#!/usr/bin/env node
/**
 * Genera /itinerarios/<slug>/ (inglés), /itinerarios/<slug>/es/ y los índices /itinerarios/ y /itinerarios/es/
 * a partir de los planes populares que el servidor ya tiene guardados (GET /api/plan-export; no usa IA).
 * Misma plantilla y estilo que /destinos/. Después: agrega las URLs a sitemap.xml (idempotente).
 * Uso: node scripts/generate-itineraries.js   y luego   python3 scripts/split-sitemaps.py
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const API = 'https://glosx-backend-production.up.railway.app/api';
const AFF = 'https://voxa-production-dc15.up.railway.app/affiliate';
const SITE = 'https://glosx.app';
const TODAY = new Date().toISOString().slice(0, 10);

const tpl = fs.readFileSync(path.join(ROOT, 'destinos/hallstatt/index.html'), 'utf8');
const css = tpl.match(/<style>[\s\S]*?<\/style>/)[0];
const nav = tpl.match(/<a href="\/" class="nav-logo[\s\S]*?<\/a>/)[0];
const gaLoader = tpl.match(/<script>\/\* GA4 se carga[\s\S]*?<\/script>/)[0];
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (q) => String(q).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const L = {
  en: {
    code: 'EN', back: '← Discover', about: 'About', priv: 'Privacy', terms: 'Terms', home: '/',
    when: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }, day: 'Day',
    badge: 'AI-built itinerary', itin: 'Day-by-day itinerary', stay: 'Where to stay', stayLead: 'Three areas to base yourself, each with a different feel:',
    hotels: 'Hotels in {a} on Booking', tickets: 'Tickets on GetYourGuide', build: 'Build your own plan with AI',
    buildTxt: 'Different city, dates or pace? Tell the planner what you want and get a plan like this in seconds.',
    train: 'Plan the train to {c}', trainTxt: 'Compare train times and fares to {c}.',
    ess: 'Travel essentials', essItems: ['Airport transfer', 'Data eSIM', 'Attraction tickets', 'Luggage storage'],
    more: 'More itineraries', all: 'All itineraries', crumbHome: 'Home', crumb: 'Itineraries',
    note: 'Itinerary generated with AI and curated by WoW Train. Check opening hours before you go. Links to partners may earn us a commission at no cost to you.',
    title: (q) => `${cap(q)}: Day-by-Day Itinerary, Where to Stay & Tickets | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Day-by-day plan with morning, afternoon and evening, where to stay and ticket links.`,
    hubTitle: 'City Itineraries: Day-by-Day Plans With Where to Stay | WoW Train',
    hubDesc: 'Ready-made city itineraries for Europe, Japan, China and the USA: day-by-day plans, the best areas to stay and ticket links. Or build your own with AI.',
    hubH1: 'City itineraries', hubLead: 'Day-by-day plans for the most visited cities, with where to sleep and where to book tickets. Pick one, or build your own with the AI planner.',
    stays: 'areas to stay', days: 'days', cardGo: 'Build this plan', cardSee: 'Read the full itinerary', regEu: 'Europe', regAsia: 'Japan and China', regUsa: 'United States'
  },
  es: {
    code: 'ES', back: '← Descubre', about: 'Acerca de', priv: 'Privacidad', terms: 'Términos', home: '/es/',
    when: { morning: 'Mañana', afternoon: 'Tarde', evening: 'Noche' }, day: 'Día',
    badge: 'Itinerario con IA', itin: 'Itinerario día a día', stay: 'Dónde dormir', stayLead: 'Tres zonas para alojarte, cada una con su carácter:',
    hotels: 'Hoteles en {a} en Booking', tickets: 'Entradas en GetYourGuide', build: 'Arma tu propio plan con IA',
    buildTxt: '¿Otra ciudad, otras fechas u otro ritmo? Cuéntale al planificador lo que quieres y obtén un plan como este en segundos.',
    train: 'Planificar el tren a {c}', trainTxt: 'Compara horarios y precios del tren a {c}.',
    ess: 'Esenciales para tu viaje', essItems: ['Traslado desde el aeropuerto', 'eSIM de datos', 'Entradas a atracciones', 'Guardar equipaje'],
    more: 'Más itinerarios', all: 'Todos los itinerarios', crumbHome: 'Inicio', crumb: 'Itinerarios',
    note: 'Itinerario generado con IA y revisado por WoW Train. Revisa los horarios antes de ir. Los enlaces a socios pueden darnos una comisión sin costo para ti.',
    title: (q) => `${cap(q)}: itinerario día a día, dónde dormir y entradas | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Plan día a día con mañana, tarde y noche, dónde dormir y enlaces para entradas.`,
    hubTitle: 'Itinerarios por ciudad: planes día a día y dónde dormir | WoW Train',
    hubDesc: 'Itinerarios listos para ciudades de Europa, Japón, China y EE. UU.: planes día a día, las mejores zonas para dormir y enlaces para entradas. O arma el tuyo con IA.',
    hubH1: 'Itinerarios por ciudad', hubLead: 'Planes día a día para las ciudades más visitadas, con dónde dormir y dónde reservar entradas. Elige uno o arma el tuyo con el planificador con IA.',
    stays: 'zonas para dormir', days: 'días', cardGo: 'Armar este plan', cardSee: 'Leer el itinerario completo', regEu: 'Europa', regAsia: 'Japón y China', regUsa: 'Estados Unidos'
  }
};
const ESS_ICO = [
  '<path d="M5 17h14v-5l-2-6H7L5 12z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 11h.01"/><path d="M12 15h.01"/><path d="M10 13h4"/>',
  '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  '<rect width="16" height="14" x="4" y="6" rx="2"/><path d="M9 6V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/><path d="M8 22h.01"/><path d="M16 22h.01"/>'
];
const ESS_KEYS = ['kiwitaxi', 'yesim', 'tiqets', 'storage'];

const extraCss = `<style>
    .it-day { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px 22px; margin: 0 0 14px; }
    .it-day h3 { font-size: 18px; margin: 0 0 12px; } .it-day h3 span { color: var(--primary); margin-right: 8px; }
    .it-row { display: grid; grid-template-columns: 96px 1fr; gap: 12px; padding: 10px 0; border-top: 1px solid rgba(20,21,26,0.08); }
    .it-row:first-of-type { border-top: 0; }
    .it-when { font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); padding-top: 3px; }
    .it-act { font-weight: 700; } .it-note { color: var(--muted); font-size: 15px; margin-top: 2px; }
    .it-gyg { display: inline-block; margin-top: 8px; font-size: 13px; font-weight: 600; color: #c94600; border: 1.5px solid #f3b79c; border-radius: 10px; padding: 6px 12px; text-decoration: none; }
    .it-gyg:hover { border-color: #ff5b00; }
    .it-stays { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin: 14px 0 6px; }
    .it-stay { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
    .it-stay img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; }
    .it-stay-b { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .it-stay-b strong { font-size: 18px; } .it-stay-b p { color: var(--muted); font-size: 15px; margin: 0; flex: 1; }
    .it-btn { display: inline-block; text-align: center; font-weight: 600; font-size: 14px; color: #003b95; border: 1.5px solid #003b95; border-radius: 12px; padding: 10px 12px; text-decoration: none; margin-top: 8px; background: #fff; }
    .it-btn:hover { box-shadow: 0 0 0 3px rgba(0,59,149,.12); }
    .it-btn-red { color: var(--primary); border-color: var(--primary); } .it-btn-red:hover { box-shadow: 0 0 0 3px rgba(193,0,22,.12); }
    .it-cta { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px 22px; margin: 22px 0; }
    .it-cta p { color: var(--muted); margin: 4px 0 10px; }
    .it-ess { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin: 10px 0 18px; }
    .it-ess a { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border: 1.5px solid #e3e5ec; border-radius: 12px; font-size: 14px; font-weight: 600; color: #1d2030; text-decoration: none; background: #fff; }
    .it-ess a:hover { border-color: var(--primary); color: var(--primary); } .it-ess svg { color: #E4575A; flex: 0 0 auto; }
    .it-hero { width: 100%; max-height: 380px; object-fit: cover; border-radius: 18px; display: block; margin: 8px 0 6px; }
    .it-credit { font-size: 12px; color: var(--muted); margin-bottom: 10px; } .it-credit a { color: inherit; }
    .it-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; margin: 16px 0; list-style: none; padding: 0; }
    .it-grid a { display: block; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; text-decoration: none; color: var(--text); font-weight: 700; }
    .it-grid a:hover { border-color: var(--primary); color: var(--primary); } .it-grid small { display: block; font-weight: 500; color: var(--muted); margin-top: 2px; }
    .it-hub { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; list-style: none; padding: 0; margin: 14px 0 26px; }
    .it-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; display: flex; flex-direction: column; overflow: hidden; transition: border-color .15s ease, box-shadow .15s ease; }
    .it-card:hover { border-color: rgba(193,0,22,.5); box-shadow: 0 10px 28px rgba(20,21,26,.10); }
    .it-card-main { display: flex; flex-direction: column; flex: 1; text-decoration: none; color: var(--text); }
    .it-card-img { display: block; aspect-ratio: 16/10; overflow: hidden; background: #efe6dc; }
    .it-card-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .35s ease; }
    .it-card:hover .it-card-img img { transform: scale(1.04); }
    .it-card-body { display: flex; flex-direction: column; gap: 3px; padding: 14px 16px 12px; }
    .it-card-body strong { font-size: 18px; letter-spacing: -.01em; }
    .it-card-body small { color: var(--muted); font-size: 14px; }
    .it-card-go { margin-top: 8px; font-size: 14px; font-weight: 700; color: var(--primary); }
    .it-card-see { padding: 10px 16px; border-top: 1px solid rgba(20,21,26,0.08); font-size: 13px; font-weight: 600; color: var(--muted); text-decoration: none; }
    .it-card-see:hover { color: var(--primary); }
    .it-card-main:focus-visible, .it-card-see:focus-visible { outline: 3px solid var(--primary); outline-offset: -3px; }
    @media (prefers-reduced-motion: reduce) { .it-card, .it-card-img img { transition: none; } .it-card:hover .it-card-img img { transform: none; } }
    .it-note-end { font-size: 12.5px; color: var(--muted); margin: 18px 0 8px; }
    @media (max-width: 560px) { .it-row { grid-template-columns: 1fr; gap: 2px; } }
  </style>`;

const ld = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`;
const org = { '@type': 'Organization', name: 'GLOSX', alternateName: 'WoW Train', '@id': `${SITE}/#organization`, url: `${SITE}/` };

function shell({ lg, title, desc, url, alt, ogImage, jsonld, body }) {
  const l = L[lg];
  const dd = `<a class="lang-option${lg === 'en' ? ' active' : ''}" href="${alt.en}">English</a><a class="lang-option${lg === 'es' ? ' active' : ''}" href="${alt.es}">Español</a>`;
  return `<!DOCTYPE html>
<html lang="${lg}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <link rel="alternate" hreflang="en" href="${alt.en}" />
  <link rel="alternate" hreflang="es" href="${alt.es}" />
  <link rel="alternate" hreflang="x-default" href="${alt.en}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />${ogImage ? `\n  <meta property="og:image" content="${esc(ogImage)}" />\n  <meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:image" content="${esc(ogImage)}" />` : '\n  <meta name="twitter:card" content="summary" />'}
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />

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
  </script>

  ${jsonld.map(ld).join('\n  ')}

  ${css}
  ${extraCss}
</head>
<body>
  <nav>
    ${nav}
    <div class="nav-right">
      <div class="lang-wrapper"><button type="button" class="lang-btn" aria-label="Language" onclick="event.stopPropagation();this.nextElementSibling.classList.toggle('open');"><span>${l.code}</span><span style="font-size:10px;opacity:0.6">▾</span></button><div class="lang-dropdown">${dd}</div></div>
      <a href="${l.home}#discover" class="nav-back">${l.back}</a>
    </div>
  </nav>

  <main>
${body}
  </main>

  <footer>
    <p>© 2026 GLOSX — WoW Train · <a href="/">glosx.app</a></p>
    <p style="margin-top:8px;">
      <a href="/blog.html">Blog</a> ·
      <a href="/about.html">${l.about}</a> ·
      <a href="/privacy.html">${l.priv}</a> ·
      <a href="/terms.html">${l.terms}</a>
    </p>
  </footer>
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

const urlOf = (slug, lg) => `${SITE}/itinerarios/${slug ? slug + '/' : ''}${lg === 'es' ? 'es/' : ''}`;

async function getPhoto(plan) {
  const st = (plan.stays && plan.stays[0]) || null;
  if (!st) return null;
  try {
    const r = await fetch(`${API}/zone-image?q=${encodeURIComponent(st.area_en + ' ' + plan.city_en)}`);
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.url ? j : null;
  } catch (e) { return null; }
}

async function build() {
  const r = await fetch(`${API}/plan-export`);
  const { plans } = await r.json();
  const items = [];
  for (const p of plans) {
    if (!p.en || !p.es) continue;
    const photo = await getPhoto(p.en);
    items.push({ ...p, photo });
  }
  const written = [];
  for (const it of items) {
    for (const lg of ['en', 'es']) {
      const plan = it[lg], q = it.q[lg], l = L[lg];
      const url = urlOf(it.slug, lg), alt = { en: urlOf(it.slug, 'en'), es: urlOf(it.slug, 'es') };
      const city = plan.city_en;
      const cityLabel = (lg === 'en' ? city : (q.replace(/^(\d+) días en |^Fin de semana en /i, '') || city));
      const homeUrl = `${lg === 'es' ? '/es/' : '/'}?plan=${encodeURIComponent(q)}`;
      const planUrl = `${lg === 'es' ? '/es/' : '/'}?plan=${encodeURIComponent(q)}`;
      const days = plan.days.map((d) => {
        const rows = d.blocks.map((b) => {
          const gyg = b.bookable && b.search_en
            ? `<a class="it-gyg" href="${AFF}/getyourguide?q=${encodeURIComponent(new RegExp(city, 'i').test(b.search_en) ? b.search_en : b.search_en + ' ' + city)}&sub=${encodeURIComponent('itin-' + it.slug)}" target="_blank" rel="noopener sponsored" onclick="itClick('itin_gyg')">${l.tickets}</a>` : '';
          return `      <div class="it-row"><div class="it-when">${l.when[b.when] || ''}</div><div><div class="it-act">${esc(b.activity)}</div>${b.note ? `<div class="it-note">${esc(b.note)}</div>` : ''}${gyg}</div></div>`;
        }).join('\n');
        return `    <div class="it-day">\n      <h3><span>${l.day} ${d.n}</span>${esc(d.theme)}</h3>\n${rows}\n    </div>`;
      }).join('\n');
      const stays = (plan.stays || []).map((s, i) => {
        const bk = `${AFF}/booking-hotel?city=${encodeURIComponent(s.area_en + ', ' + city)}&sub=${encodeURIComponent('itin-' + it.slug + '-' + slugify(s.area_en))}`;
        return `      <div class="it-stay"><div class="it-stay-b"><strong>${esc(s.area)}</strong><p>${esc(s.why)}</p><a class="it-btn" href="${bk}" target="_blank" rel="noopener sponsored" onclick="itClick('itin_booking')">${l.hotels.replace('{a}', esc(s.area))}</a></div></div>`;
      }).join('\n');
      const ess = l.essItems.map((t, i) => `<a href="${AFF}/${ESS_KEYS[i]}" target="_blank" rel="noopener sponsored" onclick="itClick('itin_${ESS_KEYS[i]}')"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ESS_ICO[i]}</svg>${t}</a>`).join('');
      const others = items.filter((x) => x.slug !== it.slug).slice(0, 8).map((x) => `<li><a href="${urlOf(x.slug, lg)}">${esc(cap(x.q[lg]))}</a></li>`).join('');
      const h1 = cap(q);
      const desc = l.desc(q, plan.summary || plan.title).slice(0, 300);
      const photoHtml = it.photo ? `    <img class="it-hero" src="${esc(it.photo.url)}" alt="${esc(h1)}" width="940" height="650" loading="eager" />\n    <p class="it-credit">Photo: <a href="${esc(it.photo.link || 'https://www.pexels.com')}" rel="noopener nofollow" target="_blank">${esc(it.photo.credit || 'Pexels')}</a> / Pexels</p>\n` : '';
      const body = `    <p style="margin:0 0 6px;font-size:14px;"><a href="${l.home}">${l.crumbHome}</a> › <a href="${urlOf('', lg)}">${l.crumb}</a></p>
    <span class="badge">${l.badge}</span>
    <h1>${esc(h1)}</h1>
    <p class="meta">${esc(plan.title)}${plan.summary ? ' — ' + esc(plan.summary) : ''}</p>
${photoHtml}
    <h2>${l.itin}</h2>
${days}

    <h2>${l.stay}</h2>
    <p>${l.stayLead}</p>
    <div class="it-stays">
${stays}
    </div>

    <div class="it-cta">
      <strong>${l.build}</strong>
      <p>${l.buildTxt}</p>
      <a class="it-btn it-btn-red" href="${planUrl}" onclick="itClick('itin_build')">${l.build} →</a>
      <a class="it-btn" style="margin-left:6px" href="${l.home}" onclick="itClick('itin_train')">${l.train.replace('{c}', esc(cityLabel))}</a>
    </div>

    <h2>${l.ess}</h2>
    <div class="it-ess">${ess}</div>

    <h2>${l.more}</h2>
    <ul class="it-grid">${others}</ul>
    <p><a href="${urlOf('', lg)}">${l.all} →</a></p>
    <p class="it-note-end">${l.note}</p>`;
      const jsonld = [
        { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: desc, image: it.photo ? it.photo.url : undefined, inLanguage: lg, author: { ...org, name: 'WoW Train' }, publisher: org, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: url },
        { '@context': 'https://schema.org', '@type': 'TouristTrip', name: h1, description: plan.summary || plan.title, inLanguage: lg, touristType: 'Leisure', itinerary: { '@type': 'ItemList', itemListElement: plan.days.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: `${l.day} ${d.n}: ${d.theme}`, description: d.blocks.map((b) => b.activity).join(' · ') })) } },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: l.crumbHome, item: SITE + l.home }, { '@type': 'ListItem', position: 2, name: l.crumb, item: urlOf('', lg) }, { '@type': 'ListItem', position: 3, name: h1, item: url }] }
      ];
      const html = shell({ lg, title: l.title(q), desc, url, alt, ogImage: it.photo && it.photo.url, jsonld, body });
      const dir = path.join(ROOT, 'itinerarios', it.slug, lg === 'es' ? 'es' : '');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      written.push(url);
    }
  }
  // índices
  for (const lg of ['en', 'es']) {
    const l = L[lg], url = urlOf('', lg), alt = { en: urlOf('', 'en'), es: urlOf('', 'es') };
    const REG = (x) => { const c = (x.en.country_en || '').toLowerCase(); return /japan|china/.test(c) ? 'asia' : /united states|usa|america/.test(c) ? 'usa' : 'eu'; };
    const small = (u) => u ? u.replace(/&h=\d+/, '').replace(/&w=\d+/, '') + '&fit=crop&w=640&h=420' : '';
    const card = (x) => `<li class="it-card"><a class="it-card-main" href="${lg === 'es' ? '/es/' : '/'}?plan=${encodeURIComponent(x.q[lg])}" onclick="itClick('itin_hub_card')">${x.photo ? `<span class="it-card-img"><img src="${esc(small(x.photo.url))}" alt="" width="640" height="420" loading="lazy" decoding="async" /></span>` : ''}<span class="it-card-body"><strong>${esc(cap(x.q[lg]))}</strong><small>${x[lg].days.length} ${l.days} · ${(x[lg].stays || []).length} ${l.stays}</small><span class="it-card-go">${l.cardGo} →</span></span></a><a class="it-card-see" href="${urlOf(x.slug, lg)}">${l.cardSee}</a></li>`;
    const grid = [['eu', l.regEu], ['asia', l.regAsia], ['usa', l.regUsa]].map(([k, name]) => { const g = items.filter((x) => REG(x) === k); return g.length ? `<h2>${name}</h2>\n    <ul class="it-hub">${g.map(card).join('')}</ul>` : ''; }).join('\n    ');
    const body = `    <p style="margin:0 0 6px;font-size:14px;"><a href="${l.home}">${l.crumbHome}</a> › ${l.crumb}</p>
    <h1>${l.hubH1}</h1>
    <p class="lead">${l.hubLead}</p>
    ${grid}
    <div class="it-cta"><strong>${l.build}</strong><p>${l.buildTxt}</p><a class="it-btn it-btn-red" href="${l.home}" onclick="itClick('itin_hub_build')">${l.build} →</a></div>`;
    const jsonld = [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: l.hubH1, description: l.hubDesc, inLanguage: lg, url },
      { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: urlOf(x.slug, lg), name: cap(x.q[lg]) })) },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: l.crumbHome, item: SITE + l.home }, { '@type': 'ListItem', position: 2, name: l.crumb, item: url }] }
    ];
    const html = shell({ lg, title: l.hubTitle, desc: l.hubDesc, url, alt, ogImage: null, jsonld, body });
    const dir = path.join(ROOT, 'itinerarios', lg === 'es' ? 'es' : '');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    written.push(url);
  }
  // sitemap.xml (idempotente)
  let sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const mk = (u, a) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n    <xhtml:link rel="alternate" hreflang="en" href="${a.en}" />\n    <xhtml:link rel="alternate" hreflang="es" href="${a.es}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${a.en}" />\n  </url>\n`;
  const slugs = [''].concat(items.map((x) => x.slug));
  let add = '';
  for (const s of slugs) for (const lg of ['en', 'es']) {
    const u = urlOf(s, lg);
    if (!sm.includes(`<loc>${u}</loc>`)) add += mk(u, { en: urlOf(s, 'en'), es: urlOf(s, 'es') });
  }
  if (add) { sm = sm.replace('</urlset>', add + '</urlset>'); fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sm); }
  fs.writeFileSync(path.join(ROOT, 'scripts', 'itinerarios-urls.txt'), written.join('\n') + '\n');
  console.log('itinerarios:', items.length, 'planes ·', written.length, 'páginas ·', add ? 'sitemap actualizado' : 'sitemap sin cambios');
}
build().catch((e) => { console.error(e); process.exit(1); });
