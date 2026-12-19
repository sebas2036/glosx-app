/* glosx.app — puente de hoteles y actividades (13-dic-2026)
 * Trip.com, Klook hotel, Booking.com, GetYourGuide y Klook experiencias.
 * Tarjeta «Lo que llevas»: se tildan uno a uno SOLO los datos que de verdad viajan en el enlace
 * (lugar, hotel elegido, fechas, personas, actividad). Fondo: la foto de la ciudad que el visitante
 * está mirando (zona del plan, foto del destino de la ruta); si no hay, un fondo cálido de glosx.
 * Se carga desde klook-bridge.js (ya presente en la portada y en las rutas): no toca plantillas.
 */
(function () {
  'use strict';
  if (window.__glosxStayBridge) return;
  window.__glosxStayBridge = true;

  var HOLD_MS = 900;    // deja ver los tildes antes de salir; la tarjeta sigue visible mientras carga el socio
  var TOAST_MS = 6500;

  var P = {
    'trip-hotel':        { name: 'Trip.com',     color: '#2C61FE', kind: 'stay' },
    'klook-hotel':       { name: 'Klook',        color: '#FF5B00', kind: 'stay' },
    'booking-hotel':     { name: 'Booking.com',  color: '#003B95', kind: 'stay' },   // azul del encabezado de booking.com (19-dic-2026)
    'rakuten-hotel':     { name: 'Rakuten Travel', color: '#54822B', kind: 'stay' }, // verde del botón Search de travel.rakuten.com (19-dic-2026)
    'getyourguide':      { name: 'GetYourGuide', color: '#FF5533', kind: 'act' },
    'klook-experiences': { name: 'Klook',        color: '#FF5B00', kind: 'act' }
  };
  var RX = /\/affiliate\/(trip-hotel|klook-hotel|booking-hotel|rakuten-hotel|getyourguide|klook-experiences)(?:[?#]|$)/;

  var T = {
    en: { fid: 'Our AI already did the planning: you won’t need to search again.', eye: 'Your trip continues', title: 'Passing your plan to {p}', open: 'Opening {p}…', hotel: 'Your chosen hotel', n1: 'night', n: 'nights', a1: 'adult', a: 'adults', exp: 'Experiences in {c}', done: '{p} opened in a new tab with your plan.', again: 'Open {p} again', close: 'Close' },
    es: { fid: 'Nuestra IA ya hizo el trabajo previo: no tendrás que volver a buscar.', eye: 'Tu viaje sigue', title: 'Pasando tu plan a {p}', open: 'Abriendo {p}…', hotel: 'Tu hotel elegido', n1: 'noche', n: 'noches', a1: 'adulto', a: 'adultos', exp: 'Experiencias en {c}', done: '{p} se abrió en una pestaña nueva con tu plan.', again: 'Abrir {p} de nuevo', close: 'Cerrar' },
    fr: { fid: 'Notre IA a déjà fait le travail : vous n’aurez pas à chercher de nouveau.', eye: 'Votre voyage continue', title: 'Transfert de votre plan vers {p}', open: 'Ouverture de {p}…', hotel: 'Votre hôtel choisi', n1: 'nuit', n: 'nuits', a1: 'adulte', a: 'adultes', exp: 'Activités à {c}', done: '{p} s’est ouvert dans un nouvel onglet avec votre plan.', again: 'Rouvrir {p}', close: 'Fermer' },
    de: { fid: 'Unsere KI hat die Planung schon erledigt: Du musst nicht erneut suchen.', eye: 'Deine Reise geht weiter', title: 'Dein Plan geht an {p}', open: '{p} wird geöffnet…', hotel: 'Dein gewähltes Hotel', n1: 'Nacht', n: 'Nächte', a1: 'Erwachsener', a: 'Erwachsene', exp: 'Erlebnisse in {c}', done: '{p} wurde mit deinem Plan in einem neuen Tab geöffnet.', again: '{p} erneut öffnen', close: 'Schließen' },
    it: { fid: 'La nostra IA ha già fatto il lavoro: non dovrai cercare di nuovo.', eye: 'Il tuo viaggio continua', title: 'Passiamo il tuo piano a {p}', open: 'Apertura di {p}…', hotel: 'Il tuo hotel scelto', n1: 'notte', n: 'notti', a1: 'adulto', a: 'adulti', exp: 'Esperienze a {c}', done: '{p} si è aperto in una nuova scheda con il tuo piano.', again: 'Riapri {p}', close: 'Chiudi' },
    pt: { fid: 'A nossa IA já fez o trabalho prévio: não precisas de voltar a pesquisar.', eye: 'A tua viagem continua', title: 'A passar o teu plano para {p}', open: 'A abrir {p}…', hotel: 'O teu hotel escolhido', n1: 'noite', n: 'noites', a1: 'adulto', a: 'adultos', exp: 'Experiências em {c}', done: '{p} abriu num novo separador com o teu plano.', again: 'Abrir {p} de novo', close: 'Fechar' },
    ja: { fid: 'AIが下準備を済ませました。もう一度検索する必要はありません。', eye: '旅の続き', title: '{p}にプランを引き継いでいます', open: '{p}を開いています…', hotel: '選んだホテル', nf: '{n}泊', af: '大人{n}名', exp: '{c}の体験', done: '{p}を新しいタブで開きました。プランは引き継ぎ済みです。', again: '{p}をもう一度開く', close: '閉じる' },
    zh: { fid: '我们的 AI 已完成规划，您无需再次搜索。', eye: '继续您的行程', title: '正在把您的计划转到 {p}', open: '正在打开 {p}…', hotel: '您选择的酒店', nf: '{n}晚', af: '{n}位成人', exp: '{c}的体验', done: '{p} 已在新标签页中打开，计划已带过去。', again: '再次打开 {p}', close: '关闭' }
  };

  function lang() {
    var l = String(document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return T[l] ? l : 'en';
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fill(s, o) { return String(s).replace(/\{(\w)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function partnerOf(u) { var m = typeof u === 'string' && u.match(RX); return m ? m[1] : null; }

  // «barcelona» → «Barcelona»; «Gion, Kyoto» queda igual
  function place(s) {
    s = String(s || '').trim();
    if (!s) return '';
    if (/^[a-z0-9-]+$/.test(s)) s = s.replace(/-/g, ' ').replace(/(^|\s)(\S)/g, function (m, a, c) { return a + c.toUpperCase(); });
    return s;
  }
  function isoDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }

  // Filas de la tarjeta: solo lo que lleva el enlace
  function rowsOf(url, key, tx, l) {
    var q, rows = [];
    try { q = new URL(url, location.href).searchParams; } catch (e) { return rows; }
    if (P[key].kind === 'stay') {
      var c = place(q.get('city'));
      if (c) rows.push(c);
      if (q.get('hotelId')) rows.push(tx.hotel);
      var d1 = isoDate(q.get('checkin')), d2 = isoDate(q.get('checkout'));
      if (d1 && d2 && d2 > d1) {
        var n = Math.round((d2 - d1) / 864e5), f;
        try { f = new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short' }); } catch (e) { f = null; }
        var a = f ? f.format(d1) : q.get('checkin'), b = f ? f.format(d2) : q.get('checkout');
        rows.push(a + ' – ' + b + ' · ' + (tx.nf ? fill(tx.nf, { n: n }) : n + ' ' + (n === 1 ? tx.n1 : tx.n)));
      }
      var ad = parseInt(q.get('adults'), 10);
      if (ad > 0 && ad < 31) rows.push(tx.af ? fill(tx.af, { n: ad }) : ad + ' ' + (ad === 1 ? tx.a1 : tx.a));
    } else if (key === 'getyourguide') {
      var s = String(q.get('q') || '').trim();
      if (s) rows.push(s);
    } else {
      var cc = place(q.get('city'));
      if (cc) rows.push(fill(tx.exp, { c: cc }));
    }
    return rows;
  }

  // ---- foto de fondo: la de la ciudad que se está mirando ----
  var lastEl = null;
  function remember(e) { lastEl = e.target; }
  document.addEventListener('pointerdown', remember, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') remember(e); }, true);

  function bgUrl(el) {
    try {
      var bi = getComputedStyle(el).backgroundImage || '';
      var all = bi.match(/url\((['"]?)(https?:[^'")]+)\1\)/g);
      if (!all) return null;
      return all[all.length - 1].replace(/^url\((['"]?)/, '').replace(/['"]?\)$/, '');
    } catch (e) { return null; }
  }
  function okImg(im) {
    if (!im || !im.complete || im.naturalWidth < 140) return null;
    var s = im.currentSrc || im.src || '';
    if (!/^https?:/.test(s) || /\/fav\/|logo|\.svg(\?|$)/i.test(s)) return null;
    return s;
  }
  function photo() {
    // 1) foto más cercana al botón (zona del plan)
    var el = lastEl && lastEl.closest ? lastEl.closest('.plan-zone, .plan-city, .plan, [class*="plan-"]') : null;
    for (var n = lastEl, i = 0; n && n !== document.body && i < 6; n = n.parentElement, i++) {
      var ims = n.querySelectorAll ? n.querySelectorAll('img') : [];
      for (var j = 0; j < ims.length; j++) { var s = okImg(ims[j]); if (s) return s; }
    }
    if (el) { var b0 = bgUrl(el); if (b0) return b0; }
    // 2) foto del destino de la ruta
    var h = document.querySelector('.route-hero');
    var b = h && bgUrl(h);
    if (b) return b;
    return null;
  }

  // ---- estilos (compartidos entre la pestaña nueva y el respaldo en esta pestaña) ----
  function cardCSS(color) {
    return [
      '.stb-card{position:relative;width:min(420px,100%);box-sizing:border-box;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#2A2118;border:1px solid rgba(255,255,255,.6);border-radius:16px;padding:22px 24px 20px;box-shadow:0 18px 48px rgba(20,21,26,.3);font-family:"Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;animation:stbIn .22s cubic-bezier(.2,.7,.2,1) both}',
      '.stb-eye{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8A6D58}',
      '.stb-w{flex:none;width:22px;height:22px;border-radius:6px;background:#C10016;color:#fff;font-size:13px;font-weight:700;letter-spacing:0;display:flex;align-items:center;justify-content:center}',
      '.stb-title{font-size:19px;line-height:1.3;font-weight:700;letter-spacing:-.01em;margin:0 0 14px;text-wrap:balance}',
      '.stb-title b{color:' + color + '}',
      '.stb-list{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:8px}',
      '.stb-list li{display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.35;opacity:0;transform:translateY(4px);animation:stbRow .28s ease forwards}',
      '.stb-list svg{flex:none;width:20px;height:20px;border-radius:50%;background:' + color + ';stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;padding:4px;box-sizing:border-box}',
      '.stb-fid{font-size:13px;line-height:1.5;color:#2A2118;background:#FFF3EA;border-radius:8px;padding:10px 12px;margin:0 0 14px;opacity:0;animation:stbRow .28s ease forwards}',
      '.stb-open{display:flex;align-items:center;gap:10px;margin:0;padding-top:12px;border-top:1px solid rgba(42,33,24,.1);font-size:14px;color:#6B5B4D;opacity:0;animation:stbRow .28s ease forwards}',
      '.stb-spin{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid rgba(42,33,24,.15);border-top-color:' + color + ';animation:stbSpin .8s linear infinite}',
      '@keyframes stbIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}',
      '@keyframes stbRow{to{opacity:1;transform:none}}',
      '@keyframes stbSpin{to{transform:rotate(360deg)}}',
      '@media (prefers-reduced-motion:reduce){.stb-card,.stb-list li,.stb-fid,.stb-open{animation:none;opacity:1;transform:none}.stb-spin{animation:none}}'
    ].join('');
  }
  function bgCSS(img) {
    // la foto sin filter (el blur de CSS cuelga Safari); un velo oscuro cálido la deja de fondo
    var photoBg = img ? '#3a2a20 url(' + JSON.stringify(img).replace(/</g, '%3C') + ') center/cover no-repeat' : 'linear-gradient(150deg,#5a2a1c 0%,#2a1a14 100%)';
    return [
      '.stb-bg1,.stb-bg2{position:absolute;inset:0}',
      '.stb-bg1{background:' + photoBg + ';transform:scale(1.06);animation:stbDrift 9s ease-in-out infinite alternate}',
      '.stb-bg2{background:radial-gradient(60% 50% at 50% 45%,rgba(20,21,26,.18) 0%,rgba(20,21,26,.55) 100%),linear-gradient(180deg,rgba(42,26,20,.25) 0%,rgba(20,21,26,.55) 100%)}',
      '@keyframes stbDrift{from{transform:scale(1.06)}to{transform:scale(1.12) translate(-1.5%,-1%)}}',
      '@media (prefers-reduced-motion:reduce){.stb-bg1{animation:none}}'
    ].join('');
  }
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function cardHTML(p, rows, tx) {
    var li = rows.map(function (r, i) {
      return '<li style="animation-delay:' + (120 + i * 140) + 'ms">' + CHECK + '<span>' + esc(r) + '</span></li>';
    }).join('');
    var t = esc(tx.title).replace('{p}', '<b>' + esc(p.name) + '</b>');
    return '<div class="stb-card" role="status" aria-live="polite">' +
      '<p class="stb-eye"><span class="stb-w" aria-hidden="true">W</span>' + esc(tx.eye) + '</p>' +
      '<p class="stb-title">' + t + '</p>' +
      (li ? '<ul class="stb-list">' + li + '</ul>' : '') +
      '<p class="stb-fid" style="animation-delay:' + (120 + rows.length * 140) + 'ms">' + esc(tx.fid) + '</p>' +
      '<p class="stb-open" style="animation-delay:' + (260 + rows.length * 140) + 'ms"><span class="stb-spin" aria-hidden="true"></span>' + esc(fill(tx.open, { p: p.name })) + '</p>' +
    '</div>';
  }

  function transitionDoc(url, p, rows, tx, l, img) {
    var go = JSON.stringify(String(url)).replace(/</g, '\\u003c');
    return '<!DOCTYPE html><html lang="' + l + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' +
      '<link rel="preconnect" href="https://voxa-production-dc15.up.railway.app">' +
      '<title>' + esc(fill(tx.open, { p: p.name })) + '</title>' +
      '<style>*{box-sizing:border-box}html,body{height:100%;margin:0}body{position:relative;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden;background:#2a1a14}' +
      bgCSS(img) + cardCSS(p.color) + '</style></head><body>' +
      '<div class="stb-bg1"></div><div class="stb-bg2"></div>' + cardHTML(p, rows, tx) +
      '<script>try{window.opener=null}catch(e){}' +
      'var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;' +
      'setTimeout(function(){location.replace(' + go + ')},reduce?150:' + HOLD_MS + ');</' + 'script>' +
      '</body></html>';
  }

  // ---- aviso en la pestaña original ----
  var toast, toastTimer;
  function hideToast() { clearTimeout(toastTimer); if (toast) toast.classList.remove('is-open'); }
  function showToast(url, p, tx) {
    if (!document.getElementById('stb-style')) {
      var st = document.createElement('style');
      st.id = 'stb-style';
      st.textContent = '.stb-toast{position:fixed;left:50%;bottom:20px;z-index:2147483000;transform:translate(-50%,16px);opacity:0;pointer-events:none;transition:opacity .35s ease,transform .35s ease;display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;max-width:min(520px,calc(100vw - 24px));background:#FFF8F2;color:#2A2118;border:1px solid rgba(193,0,22,.35);border-radius:14px;padding:12px 16px;box-shadow:0 12px 32px rgba(20,21,26,.2);font:500 14px/1.4 "Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}' +
        '.stb-toast.is-open{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
        '.stb-toast a{font-weight:600;color:#2A2118;text-decoration:underline;white-space:nowrap}' +
        '.stb-toast button{font:inherit;font-weight:600;border:1px solid rgba(20,21,26,.14);background:#fff;color:#2A2118;border-radius:8px;padding:6px 12px;cursor:pointer}' +
        '.stb-toast a:focus-visible,.stb-toast button:focus-visible{outline:2px solid #14151a;outline-offset:2px}' +
        '@media (prefers-reduced-motion:reduce){.stb-toast{transition:none}}';
      document.head.appendChild(st);
    }
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'stb-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<span>' + esc(fill(tx.done, { p: p.name })) + '</span>' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer sponsored" data-stb="1">' + esc(fill(tx.again, { p: p.name })) + ' ↗</a>' +
      '<button type="button">' + esc(tx.close) + '</button>';
    toast.querySelector('button').addEventListener('click', hideToast);
    requestAnimationFrame(function () { toast.classList.add('is-open'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, TOAST_MS);
  }

  // ---- respaldo: la misma transición en esta pestaña ----
  function sameTab(url, p, rows, tx, img) {
    var st = document.createElement('style');
    st.textContent = '.stb-overlay{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden}' + bgCSS(img) + cardCSS(p.color);
    document.head.appendChild(st);
    var ov = document.createElement('div');
    ov.className = 'stb-overlay';
    ov.innerHTML = '<div class="stb-bg1"></div><div class="stb-bg2"></div>' + cardHTML(p, rows, tx);
    document.body.appendChild(ov);
    // al volver con «atrás» (bfcache) la capa no debe quedar tapando la página
    window.addEventListener('pageshow', function h(e) { if (e.persisted && ov.parentNode) { ov.parentNode.removeChild(ov); window.removeEventListener('pageshow', h); } });
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { location.assign(url); }, reduce ? 150 : HOLD_MS);
  }

  function track(key) {
    try { if (typeof gtag === 'function') gtag('event', 'stay_bridge_open', { partner: key }); } catch (e) {}
  }

  var prevOpen = window.open;

  function openWithTransition(url) {
    var key = partnerOf(url), p = P[key], l = lang(), tx = T[l];
    var rows = rowsOf(url, key, tx, l), img = photo();
    track(key);
    var w = null;
    try { w = prevOpen.call(window, '', '_blank'); } catch (e) { w = null; }
    if (w && w.document) {
      try {
        w.document.open();
        w.document.write(transitionDoc(url, p, rows, tx, l, img));
        w.document.close();
        showToast(url, p, tx);
        return w;
      } catch (e) { try { w.close(); } catch (e2) {} }
    }
    sameTab(url, p, rows, tx, img);
    return null;
  }

  window.open = function (u) {
    if (partnerOf(u)) return openWithTransition(u);
    return prevOpen.apply(window, arguments);
  };

  // Enlaces <a>: los onclick propios de la página (GA4) corren antes; los href que el plan
  // reescribe en su propio click también (se lee a.href al final, en la fase de burbuja).
  // Con tecla modificadora o clic central queda el comportamiento normal.
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.getAttribute('data-stb') || !partnerOf(a.href)) return;
    e.preventDefault();
    openWithTransition(a.href);
  }, false);
})();
