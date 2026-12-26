/* Explorar: a dónde se puede llegar en tren desde una ciudad y en cuánto tiempo. Datos: assets/data/explorar-rutas.json y explorar-<idioma>.json (nombres) */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const inp = $('desde'), lista = $('lista'), res = $('res'), filas = $('filas'), caja = $('mapaCaja');
  const LANG = document.documentElement.lang.slice(0, 2), PRE = LANG === 'en' ? '' : LANG + '/';
  const pl = (uno, varios) => (n) => `${n} ${n === 1 ? uno : varios}`;
  const T = {
    en: { reg: ['Europe', 'Japan', 'USA', 'China'], dest: pl('destination', 'destinations'), dir: pl('direct train a day', 'direct trains a day'), rutas: pl('route', 'routes'), tit: (c, d, h) => `From ${c}: ${d}${h ? ` in ${h} or less` : ''}`, bandas: ['Under 1 hour', '1 to 2 hours', '2 to 4 hours', 'Over 4 hours'], sin: 'Journey time in the guide', guia: 'See guide', gsen: 'Guide', guardar: 'Save', cerca: (c, d) => `The closest destination is ${c}, about ${d} away.`, nodur: 'We don’t have journey times for these routes.', todos: (n) => `See all ${n} destinations with no time limit`, nada: 'We don’t have routes from that city yet.', error: 'The list didn’t load. Try again.', ocultar: 'Hide map', wa: 'These are the train guides I picked on WoW Train:' },
    es: { reg: ['Europa', 'Japón', 'EE. UU.', 'China'], dest: pl('destino', 'destinos'), dir: pl('tren directo al día', 'trenes directos al día'), rutas: pl('ruta', 'rutas'), tit: (c, d, h) => `Desde ${c}: ${d}${h ? ` en ${h} o menos` : ''}`, bandas: ['Menos de 1 hora', 'De 1 a 2 horas', 'De 2 a 4 horas', 'Más de 4 horas'], sin: '${T.sin}', guia: 'Ver guía', gsen: 'Guía', guardar: 'Guardar', cerca: (c, d) => `El destino más cercano es ${c}, a unas ${d}.`, nodur: 'No tenemos la duración de estas rutas.', todos: (n) => `Ver los ${n} destinos sin límite de tiempo`, nada: 'Todavía no tenemos rutas desde esa ciudad.', error: 'No se pudo cargar la lista. Inténtalo de nuevo.', ocultar: 'Ocultar mapa', wa: 'Estas son las guías de tren que elegí en WoW Train:' },
    fr: { reg: ['Europe', 'Japon', 'États-Unis', 'Chine'], dest: pl('destination', 'destinations'), dir: pl('train direct par jour', 'trains directs par jour'), rutas: pl('trajet', 'trajets'), tit: (c, d, h) => `Depuis ${c}\u00a0: ${d}${h ? ` en ${h} ou moins` : ''}`, bandas: ['Moins de 1 heure', 'De 1 à 2 heures', 'De 2 à 4 heures', 'Plus de 4 heures'], sin: 'Durée dans le guide', guia: 'Voir le guide', gsen: 'Guide', guardar: 'Enregistrer', cerca: (c, d) => `La destination la plus proche est ${c}, à environ ${d}.`, nodur: 'Nous n’avons pas la durée de ces trajets.', todos: (n) => `Voir toutes les destinations sans limite de temps (${n})`, nada: 'Nous n’avons pas encore de trajets depuis cette ville.', error: 'La liste ne s’est pas chargée. Réessayez.', ocultar: 'Masquer la carte', wa: 'Voici les guides de train que j’ai choisis sur WoW Train :' },
    de: { reg: ['Europa', 'Japan', 'USA', 'China'], dest: pl('Ziel', 'Ziele'), dir: pl('Direktzug am Tag', 'Direktzüge am Tag'), rutas: pl('Strecke', 'Strecken'), tit: (c, d, h) => `Ab ${c}: ${d}${h ? ` in höchstens ${h}` : ''}`, bandas: ['Unter 1 Stunde', '1 bis 2 Stunden', '2 bis 4 Stunden', 'Über 4 Stunden'], sin: 'Fahrzeit im Streckenführer', guia: 'Zum Guide', gsen: 'Guide', guardar: 'Merken', cerca: (c, d) => `Das nächste Ziel ist ${c}, etwa ${d} entfernt.`, nodur: 'Für diese Strecken haben wir keine Fahrzeit.', todos: (n) => `Alle Ziele ohne Zeitlimit zeigen (${n})`, nada: 'Ab dieser Stadt haben wir noch keine Strecken.', error: 'Die Liste wurde nicht geladen. Versuch es noch einmal.', ocultar: 'Karte ausblenden', wa: 'Diese Zug-Guides habe ich auf WoW Train ausgewählt:' },
    it: { reg: ['Europa', 'Giappone', 'Stati Uniti', 'Cina'], dest: pl('destinazione', 'destinazioni'), dir: pl('treno diretto al giorno', 'treni diretti al giorno'), rutas: pl('tratta', 'tratte'), tit: (c, d, h) => `Da ${c}: ${d}${h ? ` in ${h} o meno` : ''}`, bandas: ['Meno di 1 ora', 'Da 1 a 2 ore', 'Da 2 a 4 ore', 'Più di 4 ore'], sin: 'Durata nella guida', guia: 'Vedi la guida', gsen: 'Guida', guardar: 'Salva', cerca: (c, d) => `La destinazione più vicina è ${c}, a circa ${d}.`, nodur: 'Non abbiamo la durata di queste tratte.', todos: (n) => `Vedi tutte le destinazioni senza limiti di tempo (${n})`, nada: 'Non abbiamo ancora tratte da questa città.', error: 'L’elenco non si è caricato. Riprova.', ocultar: 'Nascondi la mappa', wa: 'Queste sono le guide in treno che ho scelto su WoW Train:' },
    pt: { reg: ['Europa', 'Japão', 'EUA', 'China'], dest: pl('destino', 'destinos'), dir: pl('comboio direto por dia', 'comboios diretos por dia'), rutas: pl('rota', 'rotas'), tit: (c, d, h) => `A partir de ${c}: ${d}${h ? ` em ${h} ou menos` : ''}`, bandas: ['Menos de 1 hora', 'De 1 a 2 horas', 'De 2 a 4 horas', 'Mais de 4 horas'], sin: 'Duração no guia', guia: 'Ver guia', gsen: 'Guia', guardar: 'Guardar', cerca: (c, d) => `O destino mais próximo é ${c}, a cerca de ${d}.`, nodur: 'Não temos a duração destas rotas.', todos: (n) => `Ver todos os destinos sem limite de tempo (${n})`, nada: 'Ainda não temos rotas a partir dessa cidade.', error: 'A lista não carregou. Tenta de novo.', ocultar: 'Ocultar mapa', wa: 'Estes são os guias de comboio que escolhi no WoW Train:' },
    ja: { reg: ['ヨーロッパ', '日本', 'アメリカ', '中国'], dest: (n) => `${n}か所`, dir: (n) => `直通 1日${n}本`, rutas: (n) => `${n}路線`, tit: (c, d, h) => h ? `${c}から${h}以内の行き先：${d}` : `${c}からの行き先：${d}`, bandas: ['1時間以内', '1〜2時間', '2〜4時間', '4時間以上'], sin: '所要時間はガイドに掲載', guia: 'ガイドを見る', gsen: 'ガイド：', guardar: '保存：', cerca: (c, d) => `一番近い行き先は${c}で、約${d}です。`, nodur: 'これらの路線の所要時間はまだありません。', todos: (n) => `時間制限なしで全${n}か所を見る`, nada: 'この都市からの路線はまだありません。', error: '一覧を読み込めませんでした。もう一度お試しください。', ocultar: '地図を隠す', wa: 'WoW Trainで選んだ列車ガイドです：' },
    zh: { reg: ['欧洲', '日本', '美国', '中国'], dest: (n) => `${n} 个目的地`, dir: (n) => `每天 ${n} 班直达`, rutas: (n) => `${n} 条线路`, tit: (c, d, h) => h ? `从${c}出发，${h}内可到 ${d}` : `从${c}出发：${d}`, bandas: ['1 小时以内', '1 到 2 小时', '2 到 4 小时', '4 小时以上'], sin: '时长见指南', guia: '查看指南', gsen: '指南：', guardar: '收藏：', cerca: (c, d) => `最近的目的地是${c}，大约 ${d}。`, nodur: '这些线路暂无时长数据。', todos: (n) => `不限时间，查看全部 ${n} 个目的地`, nada: '暂时没有从该城市出发的线路。', error: '列表未能加载，请重试。', ocultar: '隐藏地图', wa: '这是我在 WoW Train 上选的火车指南：' }
  }[LANG];
  const [UH, UM, UZ] = { de: [' Std. ', ' Min.', 2], ja: ['時間', '分', 1], zh: ['小时', '分', 1] }[LANG] || [' h ', ' min', 2];
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').toLowerCase().trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dur = (m) => m < 60 ? m + UM : Math.floor(m / 60) + (m % 60 ? UH + String(m % 60).padStart(UZ, '0') + UM : UH.trimEnd());
  const evento = (n, p) => { try { gtag('event', n, p); } catch { /* sin medición */ } };
  let D = null, carga = null, grados = [], ciudad = -1, opcion = -1, mapa = null, capa = null, marcas = {}, actuales = [];
  const elegidas = new Map(), verMapaT = $('verMapa').textContent;

  const json = (f) => fetch(`/assets/data/explorar-${f}.json?v=1`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  // c: [nombres (el primero es el de este idioma), lat, lon, región]
  const datos = () => carga || (carga = Promise.all([json('rutas'), json(LANG)]).then(([d, n]) => {
    d.c = d.c.map((c, i) => [n[i].split('|')[0], c[0], c[1], c[2], n[i]]);
    D = d; grados = d.c.map(() => new Set());
    d.r.forEach(([, a, b]) => { grados[a].add(b); grados[b].add(a); });
  }).catch((e) => { carga = null; throw e; }));
  // Safari limita estos cambios de dirección: si los rechaza, la página sigue funcionando
  const direccion = (u) => { try { history.replaceState(null, '', u); } catch { /* sin cambio de dirección */ } };
  const max = () => Number(document.querySelector('[name=h]:checked').value);

  // Destinos de una ciudad. Si hay guía en los dos sentidos, se usa la que sale de ella.
  function destinos(c) {
    const m = new Map();
    D.r.forEach(([slug, a, b, min, f, r]) => {
      if (a === c) m.set(b, { slug, de: a, a: b, c: b, min, n: f });
      else if (b === c && !m.has(a)) m.set(a, { slug, de: a, a: b, c: a, min, n: r, rev: 1 });
    });
    return [...m.values()].sort((x, y) => (x.min || 1e6) - (y.min || 1e6));
  }

  function sugerir() {
    const q = norm(inp.value); opcion = -1;
    inp.removeAttribute('aria-activedescendant');
    if (!D || !q) return cerrar();
    const hits = D.c.map((c, i) => {
      const ns = c[4].split('|').map(norm);
      const p = ns.some((n) => n.startsWith(q) || n.replace(/\s/g, '').startsWith(q.replace(/\s/g, ''))) ? 0 : ns.some((n) => n.split(/[\s-]+/).some((w) => w.startsWith(q))) ? 1 : 2;
      return { i, p, g: grados[i].size };
    }).filter((x) => x.p < 2).sort((a, b) => a.p - b.p || b.g - a.g).slice(0, 8);
    lista.innerHTML = hits.length
      ? hits.map((h, n) => `<li role="option" id="op${n}" data-i="${h.i}" aria-selected="false">${esc(D.c[h.i][0])}<span>${T.reg[D.c[h.i][3]]} · ${T.dest(h.g)}</span></li>`).join('')
      : `<li>${T.nada}</li>`;
    lista.hidden = false; inp.setAttribute('aria-expanded', 'true');
  }
  function cerrar() { lista.hidden = true; inp.setAttribute('aria-expanded', 'false'); }
  function elegir(i, foco) {
    ciudad = i; inp.value = D.c[i][0]; cerrar(); pintar();
    evento('explore_search', { city: D.c[i][0], max_minutes: max() });
    const y = res.getBoundingClientRect().top;
    if (foco && (y < 0 || y > innerHeight * 0.55)) res.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  function pintar() {
    $('limpiar').hidden = !inp.value;
    document.querySelectorAll('#populares button').forEach((b) => b.setAttribute('aria-pressed', String(ciudad === Number(b.dataset.c))));
    if (ciudad < 0) { res.hidden = true; $('ideas').hidden = false; direccion(location.pathname + location.search); return; }
    const nom = D.c[ciudad][0], tope = max(), todos = destinos(ciudad);
    actuales = todos.filter((d) => !tope || (d.min && d.min <= tope));
    const n = actuales.length;
    $('resT').textContent = T.tit(nom, T.dest(n), tope ? dur(tope) : '');
    const bandas = [[0, 60], [60, 120], [120, 240], [240, 1e6]];
    const fila = (d) => `<li data-c="${d.c}"><a href="/rutas/${d.slug}/${PRE}"><time${d.min ? ` datetime="PT${d.min}M">≈ ${dur(d.min)}` : '>' + T.guia}</time><span><b>${esc(D.c[d.c][0])}</b>${d.n ? `<small>${T.dir(d.n)}</small>` : ''}${d.rev ? `<small>${T.gsen} ${esc(D.c[d.de][0])} → ${esc(D.c[d.a][0])}</small>` : ''}</span></a><button type="button" class="guardar" data-s="${d.slug}" aria-pressed="${elegidas.has(d.slug)}" aria-label="${T.guardar} ${esc(D.c[d.de][0])} – ${esc(D.c[d.a][0])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4.5L6 20z"/></svg></button></li>`;
    let h = '';
    if (!n) {
      const c = todos.find((d) => d.min);
      h = `<div class="vacio"><p>${c ? T.cerca(esc(D.c[c.c][0]), dur(c.min)) : T.nodur}</p><button type="button" id="ampliar">${T.todos(todos.length)}</button></div>`;
    }
    bandas.forEach(([lo, hi], i) => {
      const g = actuales.filter((d) => d.min && (lo ? d.min > lo : d.min >= 0) && d.min <= hi);
      if (g.length) h += `<h3 class="banda">${T.bandas[i]}</h3><ul class="filas">${g.map(fila).join('')}</ul>`;
    });
    const sin = actuales.filter((d) => !d.min);
    if (sin.length) h += `<h3 class="banda">${T.sin}</h3><ul class="filas">${sin.map(fila).join('')}</ul>`;
    filas.innerHTML = h; res.hidden = false; $('ideas').hidden = true;
    direccion(`#desde=${encodeURIComponent(norm(nom).replace(/\s+/g, '-'))}&max=${tope}`);
    if (getComputedStyle(caja).display !== 'none') dibujar();
  }

  // Mapa: Leaflet se carga la primera vez que hace falta
  let leaflet = null;
  const js = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  function cargarMapa() {
    if (leaflet) return leaflet;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/vendor/leaflet/leaflet.css'; document.head.appendChild(l);
    leaflet = js('/assets/js/map-config.js').catch(() => {}).then(() => js('/assets/vendor/leaflet/leaflet.js')).then(() => {
      mapa = L.map('mapa', { scrollWheelZoom: false, attributionControl: true });
      mapa.attributionControl.setPrefix(false);
      const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
      const osm = () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12, attribution: OSM });
      const key = String(window.GLOSX_CARTO_KEY || '').trim();
      if (!key) osm().addTo(mapa);
      else {
        const k = L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${encodeURIComponent(key)}`, { maxZoom: 12, attribution: `${OSM}, &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>` });
        let ok = 0, mal = 0;
        k.on('tileload', () => { ok++; }); k.on('tileerror', () => { if (++mal >= 3 && !ok && mapa.hasLayer(k)) { mapa.removeLayer(k); osm().addTo(mapa); } });
        k.addTo(mapa);
      }
      capa = L.layerGroup().addTo(mapa);
    });
    return leaflet;
  }
  function dibujar() {
    const pedida = ciudad;
    cargarMapa().then(() => {
      if (pedida !== ciudad || ciudad < 0) return;
      mapa.invalidateSize(); capa.clearLayers(); marcas = {};
      const o = [D.c[ciudad][1], D.c[ciudad][2]], pts = [o];
      const css = getComputedStyle(document.documentElement), rojo = css.getPropertyValue('--marcatxt').trim(), tinta = css.getPropertyValue('--tinta').trim();
      actuales.forEach((d) => {
        const p = [D.c[d.c][1], D.c[d.c][2]]; pts.push(p);
        const ln = L.polyline([o, p], { color: rojo, weight: 1.5, opacity: 0.45, interactive: false }).addTo(capa);
        const mk = L.circleMarker(p, { radius: 7, color: '#fff', weight: 2, fillColor: rojo, fillOpacity: 1 }).addTo(capa)
          .bindTooltip(esc(D.c[d.c][0]) + (d.min ? ` · ≈ ${dur(d.min)}` : ''), { direction: 'top', offset: [0, -6] });
        mk.on('mouseover', () => marcar(d.c, true)).on('mouseout', () => marcar(d.c, false)).on('click', () => { const li = filas.querySelector(`li[data-c="${d.c}"]`); if (li) { li.scrollIntoView({ block: 'center' }); li.querySelector('a').focus({ preventScroll: true }); } });
        marcas[d.c] = { mk, ln };
      });
      L.circleMarker(o, { radius: 9, color: '#fff', weight: 3, fillColor: tinta, fillOpacity: 1 }).addTo(capa).bindTooltip(esc(D.c[ciudad][0]), { direction: 'top', offset: [0, -8] });
      if (pts.length > 1) mapa.fitBounds(pts, { padding: [36, 36], maxZoom: 9, animate: false }); else mapa.setView(o, 7);
    }).catch(() => { caja.hidden = true; $('verMapa').hidden = true; });
  }
  function marcar(c, on) {
    const li = filas.querySelector(`li[data-c="${c}"]`), m = marcas[c];
    if (li) li.classList.toggle('act', on);
    if (m) { m.mk.setRadius(on ? 10 : 7); m.ln.setStyle({ weight: on ? 3 : 1.5, opacity: on ? 1 : 0.45 }); if (on) m.mk.openTooltip().bringToFront(); else m.mk.closeTooltip(); }
  }

  function seleccion() {
    const n = elegidas.size; $('sel').hidden = !n;
    $('selN').textContent = T.rutas(n);
    $('waGuidesBtn').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(T.wa + '\n\n' + [...elegidas].map(([s, t]) => `${t}: https://glosx.app/rutas/${s}/${PRE}`).join('\n'));
  }

  inp.addEventListener('focus', () => { datos().catch(() => {}); inp.select(); });
  inp.addEventListener('input', () => { $('limpiar').hidden = !inp.value; datos().then(sugerir).catch(() => { lista.innerHTML = `<li>${T.error}</li>`; lista.hidden = false; }); });
  inp.addEventListener('keydown', (e) => {
    const ops = lista.hidden ? [] : [...lista.querySelectorAll('[role=option]')];
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && ops.length) {
      e.preventDefault(); opcion = (opcion + (e.key === 'ArrowDown' ? 1 : -1) + ops.length) % ops.length;
      ops.forEach((o, i) => o.setAttribute('aria-selected', String(i === opcion)));
      inp.setAttribute('aria-activedescendant', ops[opcion].id); ops[opcion].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Escape') cerrar();
  });
  $('busca').addEventListener('submit', (e) => { e.preventDefault(); const o = lista.querySelectorAll('[role=option]'); if (!lista.hidden && o.length) { elegir(Number(o[Math.max(opcion, 0)].dataset.i), true); inp.blur(); } });
  lista.addEventListener('pointerdown', (e) => e.preventDefault());
  lista.addEventListener('click', (e) => { const li = e.target.closest('[role=option]'); if (li) { elegir(Number(li.dataset.i), true); inp.blur(); } });
  inp.addEventListener('blur', () => { cerrar(); if (D && ciudad >= 0) inp.value = D.c[ciudad][0]; });
  $('limpiar').addEventListener('click', () => { inp.value = ''; ciudad = -1; pintar(); inp.focus(); });
  const deCiudad = (e) => { const b = e.target.closest('button'); if (!b) return; if (e.currentTarget.id === 'ciudades') document.querySelector('[name=h][value="0"]').checked = true; datos().then(() => elegir(Number(b.dataset.c), true)).catch(() => {}); };
  $('populares').addEventListener('click', deCiudad);
  $('ciudades').addEventListener('click', deCiudad);
  document.querySelectorAll('[name=h]').forEach((r) => r.addEventListener('change', () => { if (ciudad >= 0) pintar(); }));
  $('verMapa').addEventListener('click', () => { const ab = caja.classList.toggle('abierto'); $('verMapa').textContent = ab ? T.ocultar : verMapaT; $('verMapa').setAttribute('aria-expanded', String(ab)); if (ab) dibujar(); });
  filas.addEventListener('click', (e) => {
    if (e.target.id === 'ampliar') { document.querySelector('[name=h][value="0"]').checked = true; pintar(); $('resT').focus({ preventScroll: true }); return; }
    const b = e.target.closest('.guardar'); if (!b) return;
    if (elegidas.has(b.dataset.s)) elegidas.delete(b.dataset.s);
    else { const r = D.r.find((x) => x[0] === b.dataset.s); elegidas.set(r[0], `${D.c[r[1]][0]} → ${D.c[r[2]][0]}`); }
    b.setAttribute('aria-pressed', String(elegidas.has(b.dataset.s))); seleccion();
  });
  const paso = (e, on) => { const li = e.target.closest && e.target.closest('li[data-c]'); if (li && mapa) marcar(li.dataset.c, on); };
  filas.addEventListener('pointerover', (e) => paso(e, true)); filas.addEventListener('pointerout', (e) => paso(e, false));
  $('waGuidesBtn').addEventListener('click', () => evento('route_whatsapp_share', { routes_count: elegidas.size }));

  // Enlace compartido: #desde=paris&max=120
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('desde')) datos().then(() => {
    const i = D.c.findIndex((c) => c[4].split('|').some((x) => norm(x).replace(/\s+/g, '-') === h.get('desde')));
    const r = document.querySelector(`[name=h][value="${Number(h.get('max')) || 0}"]`); if (r) r.checked = true;
    if (i >= 0) { ciudad = i; inp.value = D.c[i][0]; pintar(); }
  }).catch(() => {});
})();
