/*
 * Transición hacia Omio (Europa).
 *
 * Al pulsar un botón de reserva europeo (enlace o window.open hacia /affiliate/europe-train),
 * la pestaña nueva se abre al instante con una pantalla propia de glosx que se funde del tono
 * cálido de glosx al azul de la cabecera de Omio, mientras se carga la reserva. La pantalla se
 * redirige sola a Omio (el último fotograma coincide con el azul de Omio, sin corte).
 * La pestaña original queda en glosx con un aviso discreto para reabrir.
 *
 * Si el navegador bloquea la pestaña nueva, la misma transición se muestra en esta pestaña y
 * después se navega a Omio. Japón usa /affiliate/klook-train y no pasa por acá.
 */
(function () {
  'use strict';

  var MARK = '/affiliate/europe-train';
  var HOLD_MS = 700;      // duración de la animación antes de redirigir
  var TOAST_MS = 6500;

  var T = {
    en: { title: 'Syncing your itinerary with Omio…', body: 'Loading your trip details securely for payment.', done: 'Omio opened in a new tab. Your route is already loaded.', fidelity: 'Our AI already did the planning: you won’t need to type your route again.', again: 'Open Omio again', close: 'Close', label: 'Booking transition' },
    es: { title: 'Sincronizando tu itinerario con Omio…', body: 'Cargando tus datos de viaje de forma segura para el pago.', done: 'Omio se abrió en una pestaña nueva. Tu ruta ya va cargada.', fidelity: 'Nuestra IA ya hizo el trabajo previo: no tendrás que escribir tu ruta de nuevo.', again: 'Abrir Omio de nuevo', close: 'Cerrar', label: 'Transición a la reserva' },
    fr: { title: 'Synchronisation de votre itinéraire avec Omio…', body: 'Chargement sécurisé de vos données de voyage pour le paiement.', done: 'Omio s’est ouvert dans un nouvel onglet. Votre trajet est déjà chargé.', fidelity: 'Notre IA a déjà fait le travail : vous n’aurez pas à ressaisir votre trajet.', again: 'Rouvrir Omio', close: 'Fermer', label: 'Transition vers la réservation' },
    de: { title: 'Deine Route wird mit Omio synchronisiert…', body: 'Deine Reisedaten werden sicher für die Zahlung geladen.', done: 'Omio wurde in einem neuen Tab geöffnet. Deine Route ist bereits geladen.', fidelity: 'Unsere KI hat die Planung schon erledigt: Du musst deine Route nicht erneut eingeben.', again: 'Omio erneut öffnen', close: 'Schließen', label: 'Übergang zur Buchung' },
    it: { title: 'Sincronizzazione del tuo itinerario con Omio…', body: 'Caricamento sicuro dei dati di viaggio per il pagamento.', done: 'Omio si è aperto in una nuova scheda. Il tuo percorso è già caricato.', fidelity: 'La nostra IA ha già fatto il lavoro: non dovrai riscrivere il tuo percorso.', again: 'Riapri Omio', close: 'Chiudi', label: 'Passaggio alla prenotazione' },
    pt: { title: 'A sincronizar o teu itinerário com a Omio…', body: 'A carregar os teus dados de viagem em segurança para o pagamento.', done: 'A Omio abriu num novo separador. O teu percurso já vai carregado.', fidelity: 'A nossa IA já fez o trabalho prévio: não precisas de escrever o teu percurso outra vez.', again: 'Abrir a Omio de novo', close: 'Fechar', label: 'Transição para a reserva' },
    ja: { title: 'Omioと旅程を同期しています…', body: '支払いのために旅行情報を安全に読み込んでいます。', done: 'Omioを新しいタブで開きました。経路はすでに入力済みです。', fidelity: 'AIが下準備を済ませました。経路を入力し直す必要はありません。', again: 'Omioをもう一度開く', close: '閉じる', label: '予約サイトへの移動' },
    zh: { title: '正在把你的行程同步到 Omio…', body: '正在安全加载你的出行信息以便付款。', done: 'Omio 已在新标签页中打开，线路已经填好。', fidelity: '我们的 AI 已经规划好了：你不用再输入一遍线路。', again: '再次打开 Omio', close: '关闭', label: '前往预订' }
  };

  // Tarjeta de transición (la misma en la pestaña nueva y en el respaldo de esta pestaña)
  var CARD_CSS = [
    '.omb-card{position:relative;width:min(420px,100%);box-sizing:border-box;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#2A2118;border:1px solid rgba(255,255,255,.6);border-radius:16px;padding:22px 24px 20px;box-shadow:0 18px 48px rgba(20,21,26,.3);font-family:"Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;animation:ombIn .22s cubic-bezier(.2,.7,.2,1) both}',
    '.omb-eye{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8A6D58}',
    '.omb-w{flex:none;width:22px;height:22px;border-radius:6px;background:#C10016;color:#fff;font-size:13px;font-weight:700;letter-spacing:0;display:flex;align-items:center;justify-content:center}',
    '.omb-title{font-size:19px;line-height:1.3;font-weight:700;letter-spacing:-.01em;margin:0 0 14px;text-wrap:balance}',
    '.omb-title b{color:#182C66}',
    '.omb-list{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:8px}',
    '.omb-list li{display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.35;opacity:0;transform:translateY(4px);animation:ombRow .28s ease forwards}',
    '.omb-list svg{flex:none;width:20px;height:20px;border-radius:50%;background:#FB6B6C;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;padding:4px;box-sizing:border-box}',
    '.omb-lab{min-width:58px;font-size:13px;color:#8A6D58}',
    '.omb-fid{display:flex;gap:8px;font-size:13px;line-height:1.5;color:#2A2118;background:#FFF3EA;border-radius:8px;padding:10px 12px;margin:0 0 14px;opacity:0;animation:ombRow .28s ease forwards}',
    '.omb-open{display:flex;align-items:center;gap:10px;margin:0;padding-top:12px;border-top:1px solid rgba(42,33,24,.1);font-size:14px;color:#6B5B4D;opacity:0;animation:ombRow .28s ease forwards}',
    '.omb-spin{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid rgba(42,33,24,.15);border-top-color:#FB6B6C;animation:ombSpin .8s linear infinite}',
    '@keyframes ombIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes ombRow{to{opacity:1;transform:none}}',
    '@keyframes ombSpin{to{transform:rotate(360deg)}}',
    '@media (prefers-reduced-motion:reduce){.omb-card,.omb-list li,.omb-fid,.omb-open{animation:none;opacity:1;transform:none}.omb-spin{animation:none}}'
  ].join('');

  // Fondo: foto de la ciudad (sin filter: el blur de CSS cuelga Safari) bajo un velo oscuro cálido
  function bgCSS(img) {
    return [
      '.bg1,.bg2{position:absolute;inset:0}',
      '.bg1{background:#3a2a20 url(' + JSON.stringify(img).replace(/</g, '%3C') + ') center/cover no-repeat;transform:scale(1.06);animation:ombDrift 9s ease-in-out infinite alternate}',
      '.bg2{background:radial-gradient(60% 50% at 50% 45%,rgba(20,21,26,.18) 0%,rgba(20,21,26,.55) 100%),linear-gradient(180deg,rgba(42,26,20,.25) 0%,rgba(20,21,26,.55) 100%)}',
      '@keyframes ombDrift{from{transform:scale(1.06)}to{transform:scale(1.12) translate(-1.5%,-1%)}}',
      '@media (prefers-reduced-motion:reduce){.bg1{animation:none}}'
    ].join('');
  }

  var PAGE_CSS = '*{box-sizing:border-box}html,body{height:100%;margin:0}' +
    'body{position:relative;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden}.omb-card{position:relative}';


  // 13-dic-2026: mismo diseño que el puente de hoteles («Tu viaje sigue»): se tildan la salida y la
  // llegada (lo único que viaja en el enlace) sobre la foto de la ciudad que se está mirando.
  var LOOK = {
    en: { eye: 'Your trip continues', title: 'Passing your plan to {p}', open: 'Opening {p}…', from: 'From', to: 'To' },
    es: { eye: 'Tu viaje sigue', title: 'Pasando tu plan a {p}', open: 'Abriendo {p}…', from: 'Salida', to: 'Llegada' },
    fr: { eye: 'Votre voyage continue', title: 'Transfert de votre plan vers {p}', open: 'Ouverture de {p}…', from: 'Départ', to: 'Arrivée' },
    de: { eye: 'Deine Reise geht weiter', title: 'Dein Plan geht an {p}', open: '{p} wird geöffnet…', from: 'Ab', to: 'Nach' },
    it: { eye: 'Il tuo viaggio continua', title: 'Passiamo il tuo piano a {p}', open: 'Apertura di {p}…', from: 'Partenza', to: 'Arrivo' },
    pt: { eye: 'A tua viagem continua', title: 'A passar o teu plano para {p}', open: 'A abrir {p}…', from: 'Partida', to: 'Chegada' },
    ja: { eye: '旅の続き', title: '{p}にプランを引き継いでいます', open: '{p}を開いています…', from: '出発', to: '到着' },
    zh: { eye: '继续您的行程', title: '正在把您的计划转到 {p}', open: '正在打开 {p}…', from: '出发', to: '到达' }
  };
  var PARTNER = 'Omio';
  function lk() { var l = String(document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); return LOOK[l] || LOOK.en; }

  // foto de fondo: la más cercana al botón (plan) o la del destino de la ruta; si no hay, la de tren de siempre
  var lastEl = null;
  document.addEventListener('pointerdown', function (e) { lastEl = e.target; }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') lastEl = e.target; }, true);
  function bgUrl(el) {
    try {
      var all = (getComputedStyle(el).backgroundImage || '').match(/url\((['"]?)(https?:[^'")]+)\1\)/g);
      return all ? all[all.length - 1].replace(/^url\((['"]?)/, '').replace(/['"]?\)$/, '') : null;
    } catch (e) { return null; }
  }
  function photo() {
    for (var n = lastEl, i = 0; n && n !== document.body && i < 6; n = n.parentElement, i++) {
      var ims = n.querySelectorAll ? n.querySelectorAll('img') : [];
      for (var j = 0; j < ims.length; j++) {
        var im = ims[j], s = im.currentSrc || im.src || '';
        if (im.complete && im.naturalWidth >= 140 && /^https?:/.test(s) && !/\/fav\/|logo|\.svg(\?|$)/i.test(s)) return s;
      }
    }
    var h = document.querySelector('.route-hero');
    return (h && bgUrl(h)) || 'https://glosx.app/assets/img/omio-bridge-bg.jpg';
  }

  var toast, toastTimer;

  function lang() {
    var l = String(document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return T[l] ? l : 'en';
  }

  function cityName(slug) {
    var list = window._GLOSX_CITIES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].slug === slug && list[i].display) return String(list[i].display).split(' / ')[0];
    }
    return String(slug || '').replace(/-/g, ' ').replace(/(^|\s)(\S)/g, function (m, a, c) { return a + c.toUpperCase(); });
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function routeOf(url) {
    var q;
    try { q = new URL(url, location.href).searchParams; } catch (e) { return null; }
    return { from: cityName(q.get('from')), to: cityName(q.get('to')) };
  }

  function cardHTML(r, tx) {
    var t = lk(), chk = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    return '<div class="omb-card" role="status" aria-live="polite">' +
      '<p class="omb-eye"><span class="omb-w" aria-hidden="true">W</span>' + esc(t.eye) + '</p>' +
      '<p class="omb-title">' + esc(t.title).replace('{p}', '<b>' + PARTNER + '</b>') + '</p>' +
      '<ul class="omb-list">' +
        '<li style="animation-delay:120ms">' + chk + '<span class="omb-lab">' + esc(t.from) + '</span><span>' + esc(r.from) + '</span></li>' +
        '<li style="animation-delay:260ms">' + chk + '<span class="omb-lab">' + esc(t.to) + '</span><span>' + esc(r.to) + '</span></li>' +
      '</ul>' +
      '<p class="omb-fid" style="animation-delay:400ms">' + esc(tx.fidelity) + '</p>' +
      '<p class="omb-open" style="animation-delay:540ms"><span class="omb-spin" aria-hidden="true"></span>' + esc(t.open.replace('{p}', PARTNER)) + '</p>' +
    '</div>';
  }


  // Documento completo que se escribe en la pestaña nueva; se redirige solo a Omio.
  function transitionDoc(url, r, tx, l) {
    var go = JSON.stringify(String(url)).replace(/</g, '\\u003c');
    return '<!DOCTYPE html><html lang="' + l + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta name="robots" content="noindex"><link rel="preconnect" href="https://tp.media"><link rel="preconnect" href="https://www.omio.com"><title>' + esc(tx.title) + '</title>' +
      '<style>' + PAGE_CSS + bgCSS(photo()) + CARD_CSS + '</style></head><body>' +
      '<div class="bg1"></div><div class="bg2"></div>' + cardHTML(r, tx) +
      '<script>try{window.opener=null}catch(e){}' +
      'var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;' +
      'setTimeout(function(){location.replace(' + go + ')},reduce?150:' + HOLD_MS + ');</' + 'script>' +
      '</body></html>';
  }

  function track(url) {
    try {
      var q = new URL(url, location.href).searchParams;
      if (typeof gtag === 'function') gtag('event', 'omio_click', { from: q.get('from'), to: q.get('to') });
    } catch (e) {}
  }

  // ---- aviso discreto en la pestaña original ----
  function hideToast() {
    clearTimeout(toastTimer);
    if (toast) toast.classList.remove('is-open');
  }

  function showToast(url, tx) {
    if (!document.getElementById('omb-style')) {
      var st = document.createElement('style');
      st.id = 'omb-style';
      st.textContent = '.omb-toast{position:fixed;left:50%;bottom:20px;z-index:2147483000;transform:translate(-50%,16px);opacity:0;pointer-events:none;transition:opacity .35s ease,transform .35s ease;display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;max-width:min(520px,calc(100vw - 24px));background:linear-gradient(135deg,#F1F2F6 0%,#E8F1FC 100%);color:#182C66;border:1px solid rgba(251,107,108,.6);border-radius:14px;padding:12px 16px;box-shadow:0 12px 32px rgba(20,21,26,.2);font:500 14px/1.4 "Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}' +
        '.omb-toast.is-open{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
        '.omb-toast a{font-weight:600;color:#182C66;text-decoration:underline;white-space:nowrap}' +
        '.omb-toast button{font:inherit;font-weight:600;border:1px solid rgba(20,21,26,.14);background:#fff;color:#182C66;border-radius:8px;padding:6px 12px;cursor:pointer}' +
        '.omb-toast a:focus-visible,.omb-toast button:focus-visible{outline:2px solid #14151a;outline-offset:2px}' +
        '@media (prefers-reduced-motion:reduce){.omb-toast{transition:none}}';
      document.head.appendChild(st);
    }
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'omb-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<span>' + esc(tx.done) + '</span>' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-omb="1">' + esc(tx.again) + ' ↗</a>' +
      '<button type="button" id="ombToastClose">' + esc(tx.close) + '</button>';
    toast.querySelector('#ombToastClose').addEventListener('click', hideToast);
    // forzar un fotograma antes de abrir para que la transición CSS se vea
    requestAnimationFrame(function () { toast.classList.add('is-open'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, TOAST_MS);
  }

  // ---- respaldo: la misma transición en esta pestaña y después se navega ----
  function sameTab(url, r, tx) {
    if (true) {
      var st = document.createElement('style');
      st.id = 'omb-style-card';
      st.textContent = '.omb-overlay{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden}' + bgCSS(photo()) + CARD_CSS;
      document.head.appendChild(st);
    }
    var overlay = document.createElement('div');
    overlay.className = 'omb-overlay';
    overlay.innerHTML = '<div class="bg1"></div><div class="bg2"></div>' + cardHTML(r, tx);
    overlay.querySelector('.omb-card').style.position = 'relative';
    document.body.appendChild(overlay);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { location.assign(url); }, reduce ? 150 : HOLD_MS);
  }

  var nativeOpen = window.open;

  // Idioma del visitante para que el backend use el enlace oficial de Omio en su idioma y su moneda.
  function withLang(url) {
    if (/[?&]lang=/.test(url)) return url;
    var l = String(document.documentElement.lang || '').slice(0, 2).toLowerCase();
    return l ? url + (url.indexOf('?') > -1 ? '&' : '?') + 'lang=' + encodeURIComponent(l) : url;
  }

  // Abre la pestaña de transición dentro del gesto del usuario (sin bloqueo de ventanas emergentes).
  function openWithTransition(url) {
    url = withLang(url);
    // 21-dic-2026: evento affiliate_click + &cid= (lo define el bloque de GA4 de cada página). Si el enlace
    // ya trae cid (clic en un <a>), no hace nada: el evento ya salió.
    try { if (window.glosxAff) url = window.glosxAff(url); } catch (e) {}
    var r = routeOf(url);
    if (!r) return nativeOpen.call(window, url, '_blank');
    var l = lang(), tx = T[l];
    track(url);
    var w = null;
    try { w = nativeOpen.call(window, '', '_blank'); } catch (e) { w = null; }
    if (w && w.document) {
      try {
        w.document.open();
        w.document.write(transitionDoc(url, r, tx, l));
        w.document.close();
        showToast(url, tx);
        return w;
      } catch (e) {
        try { w.close(); } catch (e2) {}
      }
    }
    sameTab(url, r, tx);     // bloqueada o sin acceso a la ventana: se hace en esta pestaña
    return null;
  }

  // Japón se reserva en Klook: aunque el planificador mande el par por /affiliate/europe-train, sin animación de Omio
  var JP = ' akita aomori asahikawa asakusa atami beppu chitose fukuchiyama fukui fukuoka fukushima fukuyama gero gifu hachinohe hakodate hakone hamamatsu hidafurukawa himeji hirosaki hiroshima hita huistenbosch ichinoseki ito joetsumyoko kagaonsen kagoshima kanazawa kansaiairport karuizawa kawaguchiko kiitanabe kinosaki kinugawaonsen kobe kofu kokura komatsu koriyama kumamoto kurashiki kurume kushiro kyoto maibara matsue matsumoto mishima mito morioka murakami nagano nagaoka nagoya nakatsu nanao naritaairport nasushiobara newchitoseairport niigata nikko noboribetsu obihiro odawara oita okayama onomichi osaka otaru otsuki saga sapporo sendai shinagawa shinfuji shinhakodatehokuto shinhanamaki shinjuku shinsapporo shinyamaguchi shinyokohama shirahama shizuoka takasaki takayama takeoonsen tennoji tokyo tomakomai toyama toyohashi toyooka tsuruga ueda utsunomiya wakayama wakkanai yamagata yokohama yonago yufuin ';
  function isJapanPair(u) {
    try {
      var q = new URL(u, location.href).searchParams;
      var norm = function (x) { return ' ' + String(x || '').toLowerCase().replace(/[^a-z]/g, '') + ' '; };
      return JP.indexOf(norm(q.get('from'))) > -1 || JP.indexOf(norm(q.get('to'))) > -1;
    } catch (e) { return false; }
  }
  function isOmio(u) { return typeof u === 'string' && u.indexOf(MARK) > -1 && !isJapanPair(u); }

  window.open = function (u) {
    if (isOmio(u)) return openWithTransition(u);
    return nativeOpen.apply(window, arguments);
  };

  // ---- Ventaja para clientes nuevos de Omio (código NEW10) ----
  // Fuente: Impact > Omio > Cupones (16-oct-2026): "10% off for new customers. Valid on basket values up
  // to €80", vigente hasta el 30-nov-2026 (19:59 hora de Argentina = 22:59 UTC). Se oculta sola al vencer.
  var OFFER_CODE = 'NEW10';
  var OFFER_END = Date.UTC(2026, 10, 30, 22, 59);
  var OFFER = {
    en: { eyebrow: 'For new Omio customers', text: 'Code NEW10: 10% off your first booking, on baskets up to €80.', copy: 'Copy code', copied: 'Code copied', note: 'Omio offer valid until 30 November 2026. Terms and availability are set by Omio, which brings together 800+ European transport companies.' },
    es: { eyebrow: 'Para clientes nuevos de Omio', text: 'Código NEW10: 10% de descuento en tu primera reserva, en compras de hasta 80 €.', copy: 'Copiar código', copied: 'Código copiado', note: 'Oferta de Omio válida hasta el 30 de noviembre de 2026. Las condiciones y la disponibilidad dependen de Omio, que reúne más de 800 compañías de transporte europeas.' },
    fr: { eyebrow: 'Pour les nouveaux clients Omio', text: 'Code NEW10 : 10 % de réduction sur votre première réservation, pour un panier jusqu’à 80 €.', copy: 'Copier le code', copied: 'Code copié', note: 'Offre Omio valable jusqu’au 30 novembre 2026. Les conditions et la disponibilité dépendent d’Omio, qui réunit plus de 800 partenaires de transport européens.' },
    it: { eyebrow: 'Per i nuovi clienti Omio', text: 'Codice NEW10: 10% di sconto sulla prima prenotazione, per acquisti fino a 80 €.', copy: 'Copia il codice', copied: 'Codice copiato', note: 'Offerta Omio valida fino al 30 novembre 2026. Condizioni e disponibilità dipendono da Omio, che riunisce oltre 800 fornitori di trasporto europei.' },
    de: { eyebrow: 'Für neue Omio-Kunden', text: 'Code NEW10: 10 % Rabatt auf deine erste Buchung, bei Warenkörben bis 80 €.', copy: 'Code kopieren', copied: 'Code kopiert', note: 'Omio-Angebot gültig bis 30. November 2026. Bedingungen und Verfügbarkeit legt Omio fest, das über 800 europäische Verkehrsunternehmen bündelt.' },
    pt: { eyebrow: 'Para novos clientes da Omio', text: 'Código NEW10: 10% de desconto na primeira reserva, em compras até 80 €.', copy: 'Copiar código', copied: 'Código copiado', note: 'Oferta da Omio válida até 30 de novembro de 2026. As condições e a disponibilidade são definidas pela Omio, que reúne mais de 800 empresas de transporte europeias.' },
    ja: { eyebrow: '新規のOmioご利用の方へ', text: 'コードNEW10：初回のご予約が10％オフ（80ユーロまでのご利用）。', copy: 'コードをコピー', copied: 'コピーしました', note: 'Omioの特典で、2026年11月30日まで有効です。条件や利用可否はOmioが定めます。Omioは800社以上のヨーロッパの交通事業者をまとめています。' },
    zh: { eyebrow: 'Omio 新用户专享', text: '优惠码 NEW10：首次预订立减 10%（订单金额 80 欧元以内）。', copy: '复制优惠码', copied: '已复制', note: 'Omio 优惠有效期至 2026 年 11 月 30 日。条款和余票以 Omio 为准，Omio 汇集了 800 多家欧洲交通公司。' }
  };

  function offerCopy(code, done) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = code; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, fallback);
    else fallback();
  }

  function offerStyle() {
    if (document.getElementById('omo-style')) return;
    var st = document.createElement('style');
    st.id = 'omo-style';
    st.textContent = '.omo{margin:12px 0 4px;padding:14px 16px;border:1px solid rgba(251,107,108,.55);border-radius:14px;background:linear-gradient(135deg,#F1F2F6 0%,#E8F1FC 100%);color:#182C66;font-family:"Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}' +
      '.omo-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}' +
      '.omo-eyebrow{font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;color:#4A5578;margin:0 0 4px}' +
      '.omo-text{margin:0;font-size:14px;line-height:1.45;font-weight:600}' +
      '.omo-code{font-variant-numeric:tabular-nums;letter-spacing:.04em}' +
      '.omo-btn{font:inherit;font-size:13px;font-weight:700;color:#0F1B5C;background:#fff;border:1px solid rgba(24,44,102,.25);border-radius:999px;padding:8px 16px;cursor:pointer;white-space:nowrap;transition:background-color .2s ease,border-color .2s ease}' +
      '.omo-btn:hover{background:#FFF4EF;border-color:#FB6B6C}' +
      '.omo-btn:focus-visible{outline:2px solid #182C66;outline-offset:2px}' +
      '.omo-btn.is-done{background:#FB6B6C;border-color:#FB6B6C}' +
      '.omo-note{margin:10px 0 0;font-size:12px;line-height:1.5;color:#4A5578}';
    document.head.appendChild(st);
  }

  // Tarjeta con el código: se usa bajo el botón de reserva de las páginas de ruta y dentro del resultado del planificador
  function buildOffer(src) {
    var t = OFFER[String(document.documentElement.lang || 'en').slice(0, 2).toLowerCase()] || OFFER[lang()] || OFFER.en;
    offerStyle();
    var box = document.createElement('div');
    box.className = 'omo';
    box.innerHTML = '<div class="omo-row"><div><p class="omo-eyebrow">' + esc(t.eyebrow) + '</p>' +
      '<p class="omo-text">' + esc(t.text) + '</p></div>' +
      '<button type="button" class="omo-btn" data-code="' + OFFER_CODE + '">' + esc(t.copy) + '</button></div>' +
      '<p class="omo-note">' + esc(t.note) + '</p>';
    var btn = box.querySelector('.omo-btn');
    btn.addEventListener('click', function () {
      offerCopy(OFFER_CODE, function () {
        btn.textContent = t.copied; btn.classList.add('is-done');
        try { if (typeof gtag === 'function') gtag('event', 'omio_code_copy', { code: OFFER_CODE, source: src }); } catch (e) {}
        setTimeout(function () { btn.textContent = t.copy; btn.classList.remove('is-done'); }, 2500);
      });
    });
    return box;
  }

  function initOffer() {
    if (Date.now() > OFFER_END || document.querySelector('.omo')) return;
    var anchor = document.querySelector('a.klook-cta[href*="' + MARK + '"], a.klook-strip[href*="' + MARK + '"]');
    if (!anchor) return;
    anchor.parentNode.insertBefore(buildOffer('route_page'), anchor.nextSibling);
  }

  // Planificador de la portada: cuando hay un código vigente, aparece dentro del resultado (solo Europa, en el primer tramo)
  function plannerOffer() {
    var segs = document.getElementById('aiSegments');
    if (!segs) return;
    var res = segs.parentNode;
    var strip = res.querySelector(':scope > .omo');
    var all = segs.querySelectorAll('.ai-segment');
    var omioLegs = Array.prototype.filter.call(all, function (sg) { var b = sg.querySelector('a.ai-segment-buy'); return b && isOmio(b.getAttribute('href')); });
    if (Date.now() > OFFER_END || !omioLegs.length) { if (strip) strip.remove(); return; }
    // el código se muestra una sola vez, en una franja a todo el ancho debajo de las tarjetas; todas las tarjetas se compactan igual
    all.forEach(function (sg) { sg.classList.add('has-offer'); });
    if (!strip) {
      strip = buildOffer('planner');
      strip.classList.add('omo-strip');
      res.insertBefore(strip, segs.nextSibling);
    }
  }
  (function watchPlanner() {
    var segs = document.getElementById('aiSegments');
    if (!segs || !window.MutationObserver) return;
    var busy = false;
    new MutationObserver(function () {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () { plannerOffer(); busy = false; });
    }).observe(segs, { childList: true, subtree: true });
  })();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initOffer); else initOffer();

  // Enlaces <a href=".../affiliate/europe-train...">: se controla la apertura para animarla.
  // Con tecla modificadora o clic central se deja el comportamiento normal del navegador.
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !isOmio(a.getAttribute('href')) || a.getAttribute('data-omb')) return;
    e.preventDefault();
    openWithTransition(a.href);
  }, true);
})();
