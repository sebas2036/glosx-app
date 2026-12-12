// Auditoría previa a la indexación (12-dic-2026). La usa indexacion-diaria.js: una URL solo se envía si su página pasa.
// Uso suelto: node scripts/auditar-pagina.js https://glosx.app/que-hacer/es/ [...]   (o --sitemap para auditar todo)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://glosx.app';
const ancho = (s) => [...s].reduce((a, ch) => a + (ch.codePointAt(0) > 0x2E80 ? 2 : 1), 0);   // CJK cuenta doble (como en Google)
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function archivo(u) {
  let p = u.replace(SITE, '').split('#')[0].split('?')[0].replace(/^\//, '');
  if (p === '' || p.endsWith('/')) p += 'index.html';
  return path.join(ROOT, p);
}
// enlaces entrantes (cortos /x/ y absolutos https://glosx.app/x/; 12-dic: antes solo contaba los cortos y daba huérfanas falsas): se calcula una sola vez leyendo todas las páginas del sitio
let ENTRANTES = null;
function entrantes() {
  if (ENTRANTES) return ENTRANTES;
  ENTRANTES = new Map();
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) {
      const rel = '/' + path.relative(ROOT, p).replace(/index\.html$/, '');
      const s = fs.readFileSync(p, 'utf8'); const body = s.slice(s.indexOf('<body'));
      for (const m of new Set([...body.matchAll(/href="(?:https:\/\/glosx\.app)?(\/[^"#?]*)"/g)].map((x) => x[1]))) if (m !== rel) ENTRANTES.set(m, (ENTRANTES.get(m) || 0) + 1);
    }
  } };
  walk(ROOT);
  return ENTRANTES;
}
// LARGO = problemas de largo: solo frenan a páginas que nunca se mandaron a ningún buscador (las viejas se corrigen aparte)
const LARGO = /largo|larga/;
// devuelve [] si está bien, o la lista de problemas que bloquean el envío
function auditar(u) {
  const f = archivo(u), err = [];
  if (!/\.html$/.test(f)) return err;                     // solo auditamos páginas HTML
  if (!fs.existsSync(f)) return ['la página no existe en el repo'];
  const s = fs.readFileSync(f, 'utf8'), head = s.slice(0, s.indexOf('<body') > 0 ? s.indexOf('<body') : 20000);
  const t = (head.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1];
  if (!t || !t.trim()) err.push('sin title'); else if (ancho(unesc(t.trim())) > 70) err.push('title largo');
  const md = head.match(/<meta[^>]*name="description"[^>]*>/), d = md ? (md[0].match(/content="([^"]*)"/) || [])[1] : undefined;
  if (!d) err.push('sin description'); else if (ancho(unesc(d)) > 170) err.push('description larga');
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err.push(h1 ? 'más de un h1' : 'sin h1');
  if (/<meta name="robots" content="[^"]*noindex/i.test(head)) err.push('noindex');
  const can = (head.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (can && can !== u) err.push('canonical apunta a otra URL');
  for (const j of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j[1]); } catch (e) { err.push('JSON-LD inválido'); break; } }
  const rel = u.replace(SITE, '');
  if (!entrantes().get(rel) && rel !== '/') err.push('huérfana (ninguna página la enlaza)');
  return err;
}
module.exports = { auditar, LARGO };
if (require.main === module) {
  let urls = process.argv.slice(2);
  if (urls[0] === '--sitemap') urls = [...new Set([...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]))];
  const motivos = {}; let mal = 0;
  for (const u of urls) { const e = auditar(u); if (e.length) { mal++; e.forEach((x) => { (motivos[x] = motivos[x] || []).push(u); }); if (urls.length < 20) console.log('NO', u, '·', e.join(', ')); } else if (urls.length < 20) console.log('OK', u); }
  console.log(`\n${urls.length - mal} de ${urls.length} pasan.`);
  for (const [k, v] of Object.entries(motivos)) console.log(`  ${k}: ${v.length}  (ej. ${v[0]})`);
}
