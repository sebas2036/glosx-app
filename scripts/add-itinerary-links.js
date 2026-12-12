#!/usr/bin/env node
/**
 * Enlaza las páginas /itinerarios/ con el resto del sitio (idempotente; se puede repetir):
 *  1) Pie de página: agrega "Itinerarios" (en el idioma de la página) antes del enlace de Privacidad en toda página con <footer>.
 *  2) Puente de rutas: en cada /rutas/<a>-<b>/ (todos los idiomas) cuyo DESTINO sea una ciudad con itinerario, agrega un bloque
 *     discreto "Ver itinerario: 3 días en Roma" justo antes del pie de página.
 * Lee scripts/data/itinerarios.json (lo escribe generate-itineraries.js). No toca /itinerarios/.
 * Uso: node scripts/add-itinerary-links.js [--dry]
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const DRY = process.argv.includes('--dry');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'data', 'itinerarios.json'), 'utf8'));
const SKIP = new Set(['node_modules', '.git', 'itinerarios', 'scripts', 'docs', 'assets', '_backups', 'eeuu-produccion', 'onesignal']);
const FOOT = { en: 'Itineraries', es: 'Itinerarios', fr: 'Itinéraires', it: 'Itinerari', de: 'Reisepläne', pt: 'Roteiros', ja: '旅程', zh: '行程' };
const BRIDGE = { en: 'See the itinerary', es: 'Ver itinerario', fr: 'Voir l’itinéraire', it: 'Vedi l’itinerario', de: 'Reiseplan ansehen', pt: 'Ver roteiro', ja: '旅程を見る', zh: '查看行程' };
const hubOf = (lg) => (lg === 'en' ? '/itinerarios/' : `/itinerarios/${lg}/`);
const pageOf = (slug, lg) => `/itinerarios/${slug}/${lg === 'en' ? '' : lg + '/'}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ciudad (slug en inglés) -> plan principal "3 days in X" (no los extras de 2 o 4 días ni el fin de semana)
const byCity = {};
for (const [slug, d] of Object.entries(DATA)) if (/^3-days-in-/.test(slug) && d.city) byCity[d.city] = slug;

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) yield* walk(path.join(dir, e.name)); }
    else if (e.name.endsWith('.html')) yield path.join(dir, e.name);
  }
}
const langOf = (html) => { const m = html.match(/<html[^>]*\slang="([a-zA-Z-]+)"/); const l = m ? m[1].toLowerCase().split('-')[0] : 'en'; return FOOT[l] ? l : 'en'; };

let footer = 0, bridge = 0, scanned = 0, noPriv = 0;
for (const f of walk(ROOT)) {
  scanned++;
  let s = fs.readFileSync(f, 'utf8'), o = s;
  const lg = langOf(s);
  // 1) pie de página
  const fi = s.lastIndexOf('<footer');
  if (fi !== -1 && !s.slice(fi).includes('href="/itinerarios/')) {
    const seg = s.slice(fi);
    const m = seg.match(/<a href="(?:\/ja)?\/privacy\.html"/);
    if (m) {
      const at = fi + m.index;
      s = s.slice(0, at) + `<a href="${hubOf(lg)}">${FOOT[lg]}</a> · ` + s.slice(at);
      footer++;
    } else {
      // pies sin enlace de Privacidad: una línea propia antes de </footer>
      const ce = seg.lastIndexOf('</footer>');
      if (ce !== -1) { const at = fi + ce; s = s.slice(0, at) + `<p class="itin-foot" style="margin-top:8px;"><a href="${hubOf(lg)}">${FOOT[lg]}</a></p>\n` + s.slice(at); footer++; } else noPriv++;
    }
  }
  // 1b) páginas con contenido pero sin <footer> (p. ej. /hoy/ y 404): una línea antes de </body>. Las redirecciones no se tocan.
  if (fi === -1 && !/http-equiv="refresh"|location\.replace|Redirecting/.test(s) && !s.includes('href="/itinerarios/') && s.lastIndexOf('</body>') !== -1) {
    const at = s.lastIndexOf('</body>');
    s = s.slice(0, at) + `<p class="itin-foot" style="text-align:center;margin:22px 0 28px;font-size:15px;"><a href="${hubOf(lg)}">${FOOT[lg]}</a></p>\n` + s.slice(at);
    footer++;
  }
  // 2) puente desde rutas a itinerarios (destino = segunda ciudad del par)
  const rm = path.relative(ROOT, f).split(path.sep);
  if (rm[0] === 'rutas' && rm.length >= 3 && !s.includes('<!-- itin-bridge -->')) {
    const pair = rm[1];
    const city = Object.keys(byCity).filter((c) => pair.endsWith('-' + c) || pair.endsWith('-' + c.replace(/-/g, ''))).sort((a, b) => b.length - a.length)[0];
    if (city) {
      const slug = byCity[city], d = DATA[slug];
      if (d.langs.includes(lg)) {
        const link = `<!-- itin-bridge --><p class="itin-bridge" style="max-width:760px;margin:22px auto;padding:0 20px;font-size:15px;"><a href="${pageOf(slug, lg)}" style="font-weight:600;color:#C10016;text-decoration:underline;text-underline-offset:3px;">${esc(BRIDGE[lg])}: ${esc(d.q[lg])} &rarr;</a></p>\n`;
        const k = s.lastIndexOf('<footer');
        if (k !== -1) { s = s.slice(0, k) + link + s.slice(k); bridge++; }
      }
    }
  }
  if (s !== o && !DRY) fs.writeFileSync(f, s);
}
console.log(`${DRY ? '[prueba] ' : ''}páginas revisadas: ${scanned} · pie con enlace: ${footer} · puentes en rutas: ${bridge} · pies sin enlace de Privacidad (omitidos): ${noPriv}`);
