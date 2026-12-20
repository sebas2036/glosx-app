#!/usr/bin/env node
/**
 * Agente diario de indexación de glosx.app (lo corre launchd todos los días; también a mano).
 *
 * Orden de prioridad: 0) Itinerarios (/itinerarios/, 6-dic-2026), 1) EE. UU. (288 rutas × 8 idiomas + /usa-trains/), 2) China nuevas (lote 7),
 * 3) el resto del sitemap. Cada día:
 *   - Google (Indexing API): hasta GOOGLE_DIA URLs todavía no enviadas, en ese orden.
 *   - IndexNow (Bing, Yandex, Naver, Seznam): hasta INDEXNOW_DIA URLs no enviadas, mismo orden.
 *   - Bing Webmaster API: lo que permita su cupo diario (suele ser poco).
 * Lleva un registro (~/.config/glosx/indexacion/registro.json) para no repetir nunca una URL,
 * y escribe un panel con semáforo y contadores en ~/.config/glosx/indexacion/estado.html
 * (con un acceso directo en el Escritorio). Avisa con una notificación de macOS.
 *
 * Uso: node scripts/indexacion-diaria.js            (envía)
 *      node scripts/indexacion-diaria.js --estado   (solo recalcula el panel, sin enviar)
 * Las claves se leen de ~/.config/glosx/ desde los scripts de siempre; este script no las toca.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { auditar, LARGO } = require('./auditar-pagina.js');   // 12-dic-2026: nada sale sin pasar la auditoría

const ROOT = path.join(__dirname, '..');
const DIR = path.join(os.homedir(), '.config/glosx/indexacion');
const REG = path.join(DIR, 'registro.json');
const HTML = path.join(DIR, 'estado.html');
const LOG = path.join(DIR, 'diario.log');
const GOOGLE_DIA = 200;      // la Indexing API permite 200 por día; 19-dic-2026: LagarLab frenado, glosx usa el cupo entero
const INDEXNOW_DIA = 500;
const SOLO_ESTADO = process.argv.includes('--estado');

fs.mkdirSync(DIR, { recursive: true });
const hoy = () => new Date().toISOString().slice(0, 10);
const ahora = () => new Date().toLocaleString('es-AR', { hour12: false });
function log(s) { const l = `[${ahora()}] ${s}`; console.log(l); fs.appendFileSync(LOG, l + '\n'); }

// ── Registro ──────────────────────────────────────────────────────────────
const reg = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, 'utf8'))
  : { google: {}, indexnow: {}, bing: {}, corridas: [] };
function guardar() { fs.writeFileSync(REG, JSON.stringify(reg)); }

// ── URLs y grupos ─────────────────────────────────────────────────────────
function urlsSitemap() {
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  return [...new Set([...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1]))];
}
function grupos() {
  const todas = urlsSitemap();
  const us = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/data/us-routes.json'), 'utf8')).routes));
  const cn = new Set(fs.readFileSync(path.join(ROOT, 'scripts/china-urls-lote7.txt'), 'utf8').split(/\s+/).filter(Boolean));
  const slug = u => (u.match(/\/rutas\/([^/]+)\//) || [])[1];
  const ingles = u => !/\/(es|fr|de|it|pt|ja|zh)\/$/.test(u) && !/glosx\.app\/(es|fr|de|it|pt|ja|zh)\//.test(u);
  // URLs prioritarias (páginas nuevas sueltas): scripts/data/prioridad-indexacion.txt, una por línea
  const fp = path.join(ROOT, 'scripts/data/prioridad-indexacion.txt');
  const prio = new Set(fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8').split(/\s+/).filter(Boolean) : []);
  const G = { prio: [], itin: [], usa: [], china: [], resto: [] };
  for (const u of todas) {
    if (prio.has(u)) G.prio.push(u);
    else if (/\/itinerarios\//.test(u)) G.itin.push(u);
    else if ((slug(u) && us.has(slug(u))) || /\/usa-trains\/$/.test(u)) G.usa.push(u);
    else if (cn.has(u)) G.china.push(u);
    else G.resto.push(u);
  }
  // dentro de cada grupo: primero las páginas en inglés, después el resto de idiomas
  for (const k of Object.keys(G)) G[k].sort((a, b) => (ingles(b) - ingles(a)));
  // 19-dic-2026: las prioritarias salen en el orden del archivo (lo primero de la lista, primero), no en el del sitemap
  const orden = new Map([...prio].map((u, i) => [u, i]));
  G.prio.sort((x, y) => orden.get(x) - orden.get(y));
  return G;
}
const NOMBRES = { prio: 'Prioritarias (páginas nuevas)', itin: 'Itinerarios (nuevos)', usa: 'EE. UU.', china: 'China nuevas', resto: 'Resto de glosx' };

// 12-dic-2026: se mandaron 232 páginas nuevas a IndexNow antes de auditarlas. Desde ahora cada URL pendiente pasa por
// scripts/auditar-pagina.js. Una página NUEVA (nunca enviada a ningún buscador) tiene que pasar todo, incluido el largo
// del title y la description; una ya enviada a algún canal solo se frena por errores graves (sin h1, noindex, huérfana...).
const RETENIDAS = {};
function retenida(u) {
  if (u in RETENIDAS) return RETENIDAS[u];
  const nueva = !reg.google[u] && !reg.indexnow[u] && !reg.bing[u];
  const e = auditar(u).filter((x) => nueva || !LARGO.test(x));
  return (RETENIDAS[u] = e.length ? e : null);
}
// 13-dic-2026: páginas cuyo contenido cambió después de enviarlas (p. ej. descripciones nuevas). Archivo
// scripts/data/reenviar-indexacion.txt, una por línea: URL<TAB>fecha del cambio (AAAA-MM-DD). Una URL vuelve a estar
// pendiente en un canal si su último envío a ese canal es anterior a la fecha del cambio; al reenviarla queda al día.
let REENVIO = null;
function reenvio() {
  if (REENVIO) return REENVIO;
  REENVIO = {};
  const f = path.join(ROOT, 'scripts/data/reenviar-indexacion.txt');
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    const [u, d] = l.trim().split('\t');
    if (u && !u.startsWith('#') && /^\d{4}-\d{2}-\d{2}$/.test(d || '')) REENVIO[u] = d;
  }
  return REENVIO;
}
function pendiente(canal, u) {
  const env = reg[canal][u], cambio = reenvio()[u];
  return !env || (cambio && String(env).slice(0, 10) < cambio);
}
function pendientes(G, canal) {
  const out = [];
  for (const k of ['prio', 'itin', 'usa', 'china', 'resto']) for (const u of G[k]) if (pendiente(canal, u) && !retenida(u)) out.push(u);
  return out;
}
function resumenRetenidas() {
  const r = Object.entries(RETENIDAS).filter(([, e]) => e), motivos = {};
  r.forEach(([, e]) => e.forEach((x) => { motivos[x] = (motivos[x] || 0) + 1; }));
  fs.writeFileSync(path.join(DIR, 'retenidas.txt'), r.map(([u, e]) => `${u}\t${e.join(', ')}`).join('\n') + (r.length ? '\n' : ''));
  return { n: r.length, motivos: Object.entries(motivos).map(([k, v]) => `${k} ${v}`).join(', ') };
}

// ── Envíos (reusan los scripts de siempre) ───────────────────────────────
function tmpLista(urls) { const f = path.join(DIR, `lote-${Date.now()}.txt`); fs.writeFileSync(f, urls.join('\n') + '\n'); return f; }

function enviarGoogle(urls) {
  if (!urls.length) return { ok: 0, fail: 0, error: null };
  const f = tmpLista(urls);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/notify-google-index.js'), '--file', f], { encoding: 'utf8', timeout: 20 * 60 * 1000 });
  fs.unlinkSync(f);
  const out = (r.stdout || '') + (r.stderr || '');
  let ok = 0, fail = 0, cuota = false;
  for (const l of out.split('\n')) {
    const m = l.match(/^OK\s+(\S+)/); if (m) { reg.google[m[1]] = hoy(); ok++; }
    if (/^FAIL /.test(l)) { fail++; if (/429|RATE_LIMIT|Quota/i.test(l)) cuota = true; }
  }
  const error = r.status !== 0 && !ok ? (out.trim().split('\n').pop() || 'error') : null;
  return { ok, fail, cuota, error };
}

function enviarIndexNow(urls) {
  if (!urls.length) return { ok: 0, error: null };
  const f = tmpLista(urls);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/notify-indexnow.js'), '--file', f], { encoding: 'utf8', timeout: 5 * 60 * 1000 });
  fs.unlinkSync(f);
  const m = (r.stdout || '').match(/Listo: (\d+) de/);
  const ok = m ? +m[1] : 0;
  if (ok === urls.length) urls.forEach(u => { reg.indexnow[u] = hoy(); });
  return { ok, error: ok === urls.length ? null : ((r.stdout || '') + (r.stderr || '')).trim().split('\n').pop() };
}

function enviarBing(urls) {
  if (!urls.length) return { ok: 0, error: null };
  const lista = urls.slice(0, 100);
  const f = tmpLista(lista);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/bing-webmaster.js'), 'submit', '--file', f], { encoding: 'utf8', timeout: 5 * 60 * 1000 });
  const resto = new Set(fs.readFileSync(f, 'utf8').split('\n').filter(Boolean));
  fs.unlinkSync(f);
  const m = (r.stdout || '').match(/Enviadas (\d+) de/);
  const ok = m ? +m[1] : 0;
  if (ok) lista.filter(u => !resto.has(u)).forEach(u => { reg.bing[u] = hoy(); });
  return { ok, error: r.status === 0 ? null : ((r.stderr || r.stdout || '').trim().split('\n').pop()) };
}

// ── Panel con semáforo ────────────────────────────────────────────────────
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function panel(G) {
  const ult = reg.corridas[reg.corridas.length - 1];
  const horas = ult ? (Date.now() - new Date(ult.cuando).getTime()) / 36e5 : Infinity;
  const fila = k => {
    const t = G[k].length, g = G[k].filter(u => !pendiente("google", u)).length, n = G[k].filter(u => !pendiente("indexnow", u)).length;
    return { k, t, g, n, rg: t - g, rn: t - n };
  };
  const filas = ['prio', 'itin', 'usa', 'china', 'resto'].map(fila);
  const tot = filas.reduce((a, f) => ({ t: a.t + f.t, g: a.g + f.g, n: a.n + f.n }), { t: 0, g: 0, n: 0 });
  let color = 'verde', motivo = 'La última corrida salió bien.';
  if (!ult || horas > 30) { color = 'rojo'; motivo = ult ? `No corrió en las últimas ${Math.round(horas)} horas.` : 'Todavía no corrió nunca.'; }
  else if (ult.error) { color = 'rojo'; motivo = 'La última corrida falló: ' + ult.error; }
  else if (ult.avisos && ult.avisos.length) { color = 'amarillo'; motivo = ult.avisos.join(' · '); }
  if (color === 'verde' && tot.g === tot.t) motivo = 'Todo enviado a Google. Solo quedan las páginas nuevas que aparezcan.';
  const dias = Math.ceil((tot.t - tot.g) / GOOGLE_DIA);
  const luz = c => `<span class="luz ${c}${c === color ? ' on' : ''}"></span>`;
  const pct = (a, b) => b ? Math.round(a * 100 / b) : 100;
  const hist = reg.corridas.slice(-14).reverse().map(c =>
    `<tr><td>${esc(c.cuando.slice(0, 16).replace('T', ' '))}</td><td>${c.google}</td><td>${c.indexnow}</td><td>${c.bing}</td><td>${esc(c.error || (c.avisos || []).join(' · ') || 'OK')}</td></tr>`).join('');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Indexación glosx.app</title><meta http-equiv="refresh" content="600">
<style>
:root{--bg:#f6f4ef;--card:#fff;--ink:#17181c;--mut:#6b6c75;--line:#e4e1da;--red:#C10016}
@media (prefers-color-scheme:dark){:root{--bg:#141518;--card:#1d1f23;--ink:#eceae4;--mut:#9a9ba3;--line:#2c2e33}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:880px;margin:0 auto;padding:28px 16px}
h1{font-size:22px;margin:0 0 4px}.sub{color:var(--mut);margin:0 0 22px}
.top{display:flex;gap:22px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin-bottom:18px}
.sem{display:flex;flex-direction:column;gap:7px;background:#222;padding:9px;border-radius:12px}
.luz{width:26px;height:26px;border-radius:50%;opacity:.18}.luz.rojo{background:#e0352b}.luz.amarillo{background:#f2b51c}.luz.verde{background:#2dbd5a}.luz.on{opacity:1;box-shadow:0 0 14px currentColor}
.estado b{font-size:18px;display:block}.estado span{color:var(--mut)}
.num{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.box .v{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums}.box .l{color:var(--mut);font-size:13px}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-bottom:18px;font-variant-numeric:tabular-nums}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--line)}th{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:var(--mut)}
.bar{height:6px;background:var(--line);border-radius:4px;overflow:hidden;min-width:90px}.bar i{display:block;height:100%;background:#2dbd5a}
h2{font-size:15px;margin:22px 0 8px}.foot{color:var(--mut);font-size:13px}
@media (max-width:560px){.num{grid-template-columns:1fr}.top{flex-direction:row}}
</style></head><body><main>
<h1>Indexación de glosx.app</h1><p class="sub">Agente diario · audita antes de enviar · orden: Itinerarios → EE. UU. → China nuevas → resto · actualizado ${esc(ahora())}</p>
<div class="top"><div class="sem">${luz('rojo')}${luz('amarillo')}${luz('verde')}</div>
<div class="estado"><b>${{ verde: 'Todo en orden', amarillo: 'Funciona, con avisos', rojo: 'Necesita atención' }[color]}</b><span>${esc(motivo)}</span></div></div>
<div class="num">
<div class="box"><div class="v">${tot.t.toLocaleString('es')}</div><div class="l">URLs en el sitemap</div></div>
<div class="box"><div class="v">${tot.g.toLocaleString('es')}</div><div class="l">enviadas a Google</div></div>
<div class="box"><div class="v">${(tot.t - tot.g).toLocaleString('es')}</div><div class="l">restan para Google${dias ? ` · ~${dias} día${dias > 1 ? 's' : ''}` : ''}</div></div>
</div>
${(() => { const r = Object.entries(RETENIDAS).filter(([, e]) => e); return r.length ? `<h2>Retenidas por la auditoría (${r.length}) · no se envían hasta corregirlas</h2><table><thead><tr><th>Página</th><th>Motivo</th></tr></thead><tbody>${r.slice(0, 30).map(([u, e]) => `<tr><td>${esc(u.replace('https://glosx.app', ''))}</td><td>${esc(e.join(', '))}</td></tr>`).join('')}</tbody></table>${r.length > 30 ? `<p class="foot">…y ${r.length - 30} más en retenidas.txt</p>` : ''}` : '<p class="foot">Auditoría previa: ninguna página retenida.</p>'; })()}
<table><thead><tr><th>Grupo</th><th>Total</th><th>Google enviadas</th><th>Restan</th><th>Avance</th><th>IndexNow / Bing</th></tr></thead><tbody>
${filas.map(f => `<tr><td><b>${NOMBRES[f.k]}</b></td><td>${f.t}</td><td>${f.g}</td><td>${f.rg}</td><td><div class="bar"><i style="width:${pct(f.g, f.t)}%"></i></div></td><td>${f.n} de ${f.t}</td></tr>`).join('')}
</tbody></table>
<h2>Últimas corridas</h2>
<table><thead><tr><th>Cuándo</th><th>Google</th><th>IndexNow</th><th>Bing API</th><th>Estado</th></tr></thead><tbody>${hist || '<tr><td colspan="5">Todavía no hay corridas.</td></tr>'}</tbody></table>
<p class="foot">Google: hasta ${GOOGLE_DIA} por día (límite de la Indexing API). IndexNow: hasta ${INDEXNOW_DIA} por día (lo leen Bing, Yandex, Naver y Seznam). Bing API: según su cupo. Registro: ~/.config/glosx/indexacion/registro.json · Log: diario.log</p>
</main></body></html>`;
}

function notificar(titulo, texto) {
  try { execFileSync('osascript', ['-e', `display notification ${JSON.stringify(texto)} with title ${JSON.stringify(titulo)}`]); } catch (e) { /* sin notificación */ }
}

// ── Principal ─────────────────────────────────────────────────────────────
(function main() {
  let error = null;
  if (!SOLO_ESTADO) {
    // Esperar a tener red (al despertar la Mac la conexión tarda; el 6-dic-2026 falló todo por ECONNREFUSED):
    // hasta 10 intentos cada 30 s contra la API de Google antes de enviar.
    for (let i = 0; i < 10; i++) {
      const c = spawnSync('curl', ['-s', '-o', '/dev/null', '-m', '10', 'https://indexing.googleapis.com/'], { timeout: 15000 });
      if (c.status === 0) break;
      if (i === 0) log('Sin conexión todavía; espero hasta 5 min antes de enviar.');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30000);
    }
    try { execFileSync('git', ['-C', ROOT, 'pull', '-q'], { stdio: 'ignore', timeout: 120000 }); }
    catch (e) { log('Aviso: no se pudo hacer git pull; sigo con lo que hay en disco.'); }
  }
  const G = grupos();
  if (SOLO_ESTADO) { ['google', 'indexnow', 'bing'].forEach((c) => pendientes(G, c)); const rt = resumenRetenidas(); console.log(`Retenidas por auditoría: ${rt.n}${rt.n ? ' (' + rt.motivos + ')' : ''}`); fs.writeFileSync(HTML, panel(G)); console.log('Panel actualizado:', HTML); return; }

  const corrida = { cuando: new Date().toISOString(), google: 0, indexnow: 0, bing: 0, avisos: [], error: null };
  try {
    // 10-dic-2026: el cupo de Google se renueva a medianoche de California, no a la de Argentina. El agente corre a las 9:00
    // y además cada vez que se inicia la Mac (RunAtLoad): dos corridas el mismo "día de Google" agotaban el cupo.
    // Ahora se descuenta lo ya enviado en ese día y, si no queda cupo, Google espera a la próxima corrida.
    const diaGoogle = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
    const hoyG = diaGoogle(corrida.cuando);
    const usadoHoy = reg.corridas.filter(c => diaGoogle(c.cuando) === hoyG).reduce((a, c) => a + (c.google || 0), 0);
    const cupo = Math.max(0, GOOGLE_DIA - usadoHoy);
    if (!cupo) log(`Google: el cupo de hoy (${hoyG}, hora de California) ya se usó (${usadoHoy}); sigue en la próxima corrida.`);
    const pg = pendientes(G, 'google').slice(0, cupo);
    // 7-dic-2026: al despertar la Mac la red puede fallar unos minutos (ECONNREFUSED / fetch failed) aunque el chequeo inicial pase.
    // Si Google no envió nada por un error de conexión, esperar 1 min y reintentar (hasta 3 veces).
    const deRed = (e) => /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ENETUNREACH|EAI_AGAIN|fetch failed|socket hang up/i.test(e || '');
    let g = enviarGoogle(pg);
    for (let k = 0; k < 3 && !g.ok && deRed(g.error); k++) {
      log('Google sin conexión (' + g.error + '); reintento en 1 min.');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60000);
      g = enviarGoogle(pg);
    }
    corrida.google = g.ok;
    if (g.error) corrida.avisos.push('Google: ' + g.error);
    else if (g.fail) corrida.avisos.push(`Google: ${g.fail} con error${g.cuota ? ' (cupo diario agotado)' : ''}`);
    log(`Google: ${g.ok} enviadas, ${g.fail} con error.`);
    guardar();

    const pn = pendientes(G, 'indexnow').slice(0, INDEXNOW_DIA);
    let n = enviarIndexNow(pn);
    for (let k = 0; k < 2 && !n.ok && pn.length; k++) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60000); n = enviarIndexNow(pn); }
    corrida.indexnow = n.ok;
    if (n.error) corrida.avisos.push('IndexNow: ' + n.error);
    log(`IndexNow: ${n.ok} de ${pn.length}.`);
    guardar();

    const pb = pendientes(G, 'bing');
    const b = enviarBing(pb);
    corrida.bing = b.ok;
    if (b.error) corrida.avisos.push('Bing API: ' + b.error);
    log(`Bing API: ${b.ok}.`);
    if (g.error && n.error) corrida.error = 'Fallaron Google e IndexNow.';
    const rt = resumenRetenidas();
    corrida.retenidas = rt.n;
    if (rt.n) { corrida.avisos.push(`Auditoría: ${rt.n} sin enviar (${rt.motivos}); lista en retenidas.txt`); log(`Auditoría: ${rt.n} retenidas (${rt.motivos}).`); }
  } catch (e) { corrida.error = e.message; error = e; log('ERROR: ' + e.message); }

  reg.corridas.push(corrida); reg.corridas = reg.corridas.slice(-90); guardar();
  fs.writeFileSync(HTML, panel(G));
  const tot = Object.values(G).reduce((a, x) => a + x.length, 0);
  const env = Object.values(G).flat().filter(u => reg.google[u]).length;
  notificar('Indexación glosx.app', corrida.error ? `Falló: ${corrida.error}`
    : `Google ${corrida.google} · IndexNow ${corrida.indexnow} · Bing ${corrida.bing} — enviadas ${env} de ${tot}, restan ${tot - env}`);
  if (error) process.exit(1);
})();
