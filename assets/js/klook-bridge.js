/*
 * Transición hacia Klook (Japón).
 *
 * Igual que la de Omio: al pulsar un botón de reserva de Japón (enlace o window.open hacia
 * /affiliate/klook-train) la pestaña nueva se abre al instante con una pantalla propia de glosx que
 * se funde hacia el naranja de Klook mientras se carga la reserva, y se redirige sola a Klook.
 * La pestaña original queda en glosx con un aviso discreto para reabrir. Si el navegador bloquea la
 * pestaña nueva, la misma transición se muestra en esta pestaña y después se navega a Klook.
 */
(function () {
  'use strict';

  var MARK = '/affiliate/klook-train';
  var MARK_CN = '/affiliate/klook-china-train';
  var HOLD_MS = 700;      // duración de la animación antes de redirigir
  var TOAST_MS = 6500;

  var T = {
    en: { title: 'Syncing your itinerary with Klook…', body: 'Loading your trip details securely for booking.', done: 'Klook opened in a new tab. Your route is already loaded.', fidelity: 'Our AI already did the planning: you won’t need to type your route again.', again: 'Open Klook again', close: 'Close', label: 'Booking transition' },
    es: { title: 'Sincronizando tu itinerario con Klook…', body: 'Cargando tus datos de viaje de forma segura para la reserva.', done: 'Klook se abrió en una pestaña nueva. Tu ruta ya va cargada.', fidelity: 'Nuestra IA ya hizo el trabajo previo: no tendrás que escribir tu ruta de nuevo.', again: 'Abrir Klook de nuevo', close: 'Cerrar', label: 'Transición a la reserva' },
    fr: { title: 'Synchronisation de votre itinéraire avec Klook…', body: 'Chargement sécurisé de vos données de voyage pour la réservation.', done: 'Klook s’est ouvert dans un nouvel onglet. Votre trajet est déjà chargé.', fidelity: 'Notre IA a déjà fait le travail : vous n’aurez pas à ressaisir votre trajet.', again: 'Rouvrir Klook', close: 'Fermer', label: 'Transition vers la réservation' },
    de: { title: 'Deine Route wird mit Klook synchronisiert…', body: 'Deine Reisedaten werden sicher für die Buchung geladen.', done: 'Klook wurde in einem neuen Tab geöffnet. Deine Route ist bereits geladen.', fidelity: 'Unsere KI hat die Planung schon erledigt: Du musst deine Route nicht erneut eingeben.', again: 'Klook erneut öffnen', close: 'Schließen', label: 'Übergang zur Buchung' },
    it: { title: 'Sincronizzazione del tuo itinerario con Klook…', body: 'Caricamento sicuro dei dati di viaggio per la prenotazione.', done: 'Klook si è aperto in una nuova scheda. Il tuo percorso è già caricato.', fidelity: 'La nostra IA ha già fatto il lavoro: non dovrai riscrivere il tuo percorso.', again: 'Riapri Klook', close: 'Chiudi', label: 'Passaggio alla prenotazione' },
    pt: { title: 'A sincronizar o teu itinerário com a Klook…', body: 'A carregar os teus dados de viagem em segurança para a reserva.', done: 'A Klook abriu num novo separador. O teu percurso já vai carregado.', fidelity: 'A nossa IA já fez o trabalho prévio: não precisas de escrever o teu percurso outra vez.', again: 'Abrir a Klook de novo', close: 'Fechar', label: 'Transição para a reserva' },
    ja: { title: 'Klookと旅程を同期しています…', body: '予約のために旅行情報を安全に読み込んでいます。', done: 'Klookを新しいタブで開きました。経路はすでに入力済みです。', fidelity: 'AIが下準備を済ませました。経路を入力し直す必要はありません。', again: 'Klookをもう一度開く', close: '閉じる', label: '予約サイトへの移動' },
    zh: { title: '正在与 Klook 同步您的行程…', body: '正在安全加载您的行程信息以便预订。', done: 'Klook 已在新标签页中打开，您的路线已自动填好。', fidelity: '我们的 AI 已完成规划，您无需再次输入路线。', again: '再次打开 Klook', close: '关闭', label: '前往预订' }
  };

  // Tarjeta de transición (la misma en la pestaña nueva y en el respaldo de esta pestaña)
  var CARD_CSS = [
    '.klb-card{position:relative;width:min(420px,100%);box-sizing:border-box;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#2A2118;border:1px solid rgba(255,255,255,.6);border-radius:16px;padding:22px 24px 20px;box-shadow:0 18px 48px rgba(20,21,26,.3);font-family:"Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;animation:klbIn .22s cubic-bezier(.2,.7,.2,1) both}',
    '.klb-eye{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8A6D58}',
    '.klb-w{flex:none;width:22px;height:22px;border-radius:6px;background:#C10016;color:#fff;font-size:13px;font-weight:700;letter-spacing:0;display:flex;align-items:center;justify-content:center}',
    '.klb-title{font-size:19px;line-height:1.3;font-weight:700;letter-spacing:-.01em;margin:0 0 14px;text-wrap:balance}',
    '.klb-title b{color:#D94E00}',
    '.klb-list{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:8px}',
    '.klb-list li{display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.35;opacity:0;transform:translateY(4px);animation:klbRow .28s ease forwards}',
    '.klb-list svg{flex:none;width:20px;height:20px;border-radius:50%;background:#FF5B00;stroke:#fff;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;padding:4px;box-sizing:border-box}',
    '.klb-lab{min-width:58px;font-size:13px;color:#8A6D58}',
    '.klb-fid{display:flex;gap:8px;font-size:13px;line-height:1.5;color:#2A2118;background:#FFF3EA;border-radius:8px;padding:10px 12px;margin:0 0 14px;opacity:0;animation:klbRow .28s ease forwards}',
    '.klb-open{display:flex;align-items:center;gap:10px;margin:0;padding-top:12px;border-top:1px solid rgba(42,33,24,.1);font-size:14px;color:#6B5B4D;opacity:0;animation:klbRow .28s ease forwards}',
    '.klb-spin{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid rgba(42,33,24,.15);border-top-color:#FF5B00;animation:klbSpin .8s linear infinite}',
    '@keyframes klbIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}',
    '@keyframes klbRow{to{opacity:1;transform:none}}',
    '@keyframes klbSpin{to{transform:rotate(360deg)}}',
    '@media (prefers-reduced-motion:reduce){.klb-card,.klb-list li,.klb-fid,.klb-open{animation:none;opacity:1;transform:none}.klb-spin{animation:none}}'
  ].join('');

  // Fondo: foto de la ciudad (sin filter: el blur de CSS cuelga Safari) bajo un velo oscuro cálido
  function bgCSS(img) {
    return [
      '.bg1,.bg2{position:absolute;inset:0}',
      '.bg1{background:#3a2a20 url(' + JSON.stringify(img).replace(/</g, '%3C') + ') center/cover no-repeat;transform:scale(1.06);animation:klbDrift 9s ease-in-out infinite alternate}',
      '.bg2{background:radial-gradient(60% 50% at 50% 45%,rgba(20,21,26,.18) 0%,rgba(20,21,26,.55) 100%),linear-gradient(180deg,rgba(42,26,20,.25) 0%,rgba(20,21,26,.55) 100%)}',
      '@keyframes klbDrift{from{transform:scale(1.06)}to{transform:scale(1.12) translate(-1.5%,-1%)}}',
      '@media (prefers-reduced-motion:reduce){.bg1{animation:none}}'
    ].join('');
  }

  var PAGE_CSS = '*{box-sizing:border-box}html,body{height:100%;margin:0}' +
    'body{position:relative;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden}.klb-card{position:relative}';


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
  var PARTNER = 'Klook';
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
    return (h && bgUrl(h)) || 'https://glosx.app/assets/img/klook-bridge-bg.jpg';
  }

  var toast, toastTimer;

  function lang() {
    var l = String(document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return T[l] ? l : 'en';
  }

  var EN_CITY = {akita:'Akita',aomori:'Aomori',asahikawa:'Asahikawa',asakusa:'Asakusa',atami:'Atami',beppu:'Beppu',chitose:'Chitose',fukuchiyama:'Fukuchiyama',fukui:'Fukui',fukuoka:'Fukuoka',fukushima:'Fukushima',fukuyama:'Fukuyama',gero:'Gero',gifu:'Gifu',hachinohe:'Hachinohe',hakodate:'Hakodate',hakone:'Hakone',hamamatsu:'Hamamatsu',hidafurukawa:'Hida Furukawa',himeji:'Himeji',hirosaki:'Hirosaki',hiroshima:'Hiroshima',hita:'Hita',huistenbosch:'Huis Ten Bosch',ichinoseki:'Ichinoseki',ito:'Ito',joetsumyoko:'Joetsu Myoko',kagaonsen:'Kaga Onsen',kagoshima:'Kagoshima',kanazawa:'Kanazawa',kansaiairport:'Kansai Airport',karuizawa:'Karuizawa',kawaguchiko:'Kawaguchiko',kiitanabe:'Kii Tanabe',kinosaki:'Kinosaki',kinugawaonsen:'Kinugawa Onsen',kobe:'Kobe',kofu:'Kofu',kokura:'Kokura',komatsu:'Komatsu',koriyama:'Koriyama',kumamoto:'Kumamoto',kurashiki:'Kurashiki',kurume:'Kurume',kushiro:'Kushiro',kyoto:'Kyoto',maibara:'Maibara',matsue:'Matsue',matsumoto:'Matsumoto',mishima:'Mishima',mito:'Mito',morioka:'Morioka',murakami:'Murakami',nagano:'Nagano',nagaoka:'Nagaoka',nagoya:'Nagoya',nakatsu:'Nakatsu',nanao:'Nanao',naritaairport:'Narita Airport',nasushiobara:'Nasushiobara',newchitoseairport:'New Chitose Airport',niigata:'Niigata',nikko:'Nikko',noboribetsu:'Noboribetsu',obihiro:'Obihiro',odawara:'Odawara',oita:'Oita',okayama:'Okayama',onomichi:'Onomichi',osaka:'Osaka',otaru:'Otaru',otsuki:'Otsuki',saga:'Saga',sapporo:'Sapporo',sendai:'Sendai',shinagawa:'Shinagawa',shinfuji:'Shin Fuji',shinhakodatehokuto:'Shin Hakodate Hokuto',shinhanamaki:'Shin Hanamaki',shinjuku:'Shinjuku',shinsapporo:'Shin Sapporo',shinyamaguchi:'Shin Yamaguchi',shinyokohama:'Shin Yokohama',shirahama:'Shirahama',shizuoka:'Shizuoka',takasaki:'Takasaki',takayama:'Takayama',takeoonsen:'Takeo Onsen',tennoji:'Tennoji',tokyo:'Tokyo',tomakomai:'Tomakomai',toyama:'Toyama',toyohashi:'Toyohashi',toyooka:'Toyooka',tsuruga:'Tsuruga',ueda:'Ueda',utsunomiya:'Utsunomiya',wakayama:'Wakayama',wakkanai:'Wakkanai',yamagata:'Yamagata',yokohama:'Yokohama',yonago:'Yonago',yufuin:'Yufuin'};
  var JA_CITY = {akita:'秋田',aomori:'青森',asahikawa:'旭川',asakusa:'浅草',atami:'熱海',beppu:'別府',chitose:'千歳',fukuchiyama:'福知山',fukui:'福井',fukuoka:'福岡',fukushima:'福島',fukuyama:'福山',gero:'下呂',gifu:'岐阜',hachinohe:'八戸',hakodate:'函館',hakone:'箱根',hamamatsu:'浜松',hidafurukawa:'飛騨古川',himeji:'姫路',hirosaki:'弘前',hiroshima:'広島',hita:'日田',huistenbosch:'ハウステンボス',ichinoseki:'一ノ関',ito:'伊東',joetsumyoko:'上越妙高',kagaonsen:'加賀温泉',kagoshima:'鹿児島',kanazawa:'金沢',kansaiairport:'関西空港',karuizawa:'軽井沢',kawaguchiko:'河口湖',kiitanabe:'紀伊田辺',kinosaki:'城崎温泉',kinugawaonsen:'鬼怒川温泉',kobe:'神戸',kofu:'甲府',kokura:'小倉',komatsu:'小松',koriyama:'郡山',kumamoto:'熊本',kurashiki:'倉敷',kurume:'久留米',kushiro:'釧路',kyoto:'京都',maibara:'米原',matsue:'松江',matsumoto:'松本',mishima:'三島',mito:'水戸',morioka:'盛岡',murakami:'村上',nagano:'長野',nagaoka:'長岡',nagoya:'名古屋',nakatsu:'中津',nanao:'七尾',naritaairport:'成田空港',nasushiobara:'那須塩原',newchitoseairport:'新千歳空港',niigata:'新潟',nikko:'日光',noboribetsu:'登別',obihiro:'帯広',odawara:'小田原',oita:'大分',okayama:'岡山',onomichi:'尾道',osaka:'大阪',otaru:'小樽',otsuki:'大月',saga:'佐賀',sapporo:'札幌',sendai:'仙台',shinagawa:'品川',shinfuji:'新富士',shinhakodatehokuto:'新函館北斗',shinhanamaki:'新花巻',shinjuku:'新宿',shinsapporo:'新札幌',shinyamaguchi:'新山口',shinyokohama:'新横浜',shirahama:'白浜',shizuoka:'静岡',takasaki:'高崎',takayama:'高山',takeoonsen:'武雄温泉',tennoji:'天王寺',tokyo:'東京',tomakomai:'苫小牧',toyama:'富山',toyohashi:'豊橋',toyooka:'豊岡',tsuruga:'敦賀',ueda:'上田',utsunomiya:'宇都宮',wakayama:'和歌山',wakkanai:'稚内',yamagata:'山形',yokohama:'横浜',yonago:'米子',yufuin:'由布院'};
  function cityName(slug) {
    if (lang() === 'ja' && JA_CITY[String(slug || '').toLowerCase().replace(/[^a-z]/g, '')]) return JA_CITY[String(slug).toLowerCase().replace(/[^a-z]/g, '')];
    var list = window._GLOSX_CITIES || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].slug === slug && list[i].display) return String(list[i].display).split(' / ')[0];
    }
    var k = String(slug || '').toLowerCase().replace(/[^a-z]/g, '');
    if (EN_CITY[k]) return EN_CITY[k];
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
    return '<div class="klb-card" role="status" aria-live="polite">' +
      '<p class="klb-eye"><span class="klb-w" aria-hidden="true">W</span>' + esc(t.eye) + '</p>' +
      '<p class="klb-title">' + esc(t.title).replace('{p}', '<b>' + PARTNER + '</b>') + '</p>' +
      '<ul class="klb-list">' +
        '<li style="animation-delay:120ms">' + chk + '<span class="klb-lab">' + esc(t.from) + '</span><span>' + esc(r.from) + '</span></li>' +
        '<li style="animation-delay:260ms">' + chk + '<span class="klb-lab">' + esc(t.to) + '</span><span>' + esc(r.to) + '</span></li>' +
      '</ul>' +
      '<p class="klb-fid" style="animation-delay:400ms">' + esc(tx.fidelity) + '</p>' +
      '<p class="klb-open" style="animation-delay:540ms"><span class="klb-spin" aria-hidden="true"></span>' + esc(t.open.replace('{p}', PARTNER)) + '</p>' +
    '</div>';
  }


  // Documento completo que se escribe en la pestaña nueva; se redirige solo a Klook.
  function transitionDoc(url, r, tx, l) {
    var go = JSON.stringify(String(url)).replace(/</g, '\\u003c');
    return '<!DOCTYPE html><html lang="' + l + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta name="robots" content="noindex"><link rel="preconnect" href="https://voxa-production-dc15.up.railway.app"><link rel="preconnect" href="https://www.klook.com"><title>' + esc(tx.title) + '</title>' +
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
      if (typeof gtag === 'function') gtag('event', 'klook_bridge_open', { from: q.get('from'), to: q.get('to') });
    } catch (e) {}
  }

  // ---- aviso discreto en la pestaña original ----
  function hideToast() {
    clearTimeout(toastTimer);
    if (toast) toast.classList.remove('is-open');
  }

  function showToast(url, tx) {
    if (!document.getElementById('klb-style')) {
      var st = document.createElement('style');
      st.id = 'klb-style';
      st.textContent = '.klb-toast{position:fixed;left:50%;bottom:20px;z-index:2147483000;transform:translate(-50%,16px);opacity:0;pointer-events:none;transition:opacity .35s ease,transform .35s ease;display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;max-width:min(520px,calc(100vw - 24px));background:linear-gradient(135deg,#FFF6EF 0%,#FFE9DA 100%);color:#2A2118;border:1px solid rgba(255,91,0,.55);border-radius:14px;padding:12px 16px;box-shadow:0 12px 32px rgba(20,21,26,.2);font:500 14px/1.4 "Figtree",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}' +
        '.klb-toast.is-open{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
        '.klb-toast a{font-weight:600;color:#2A2118;text-decoration:underline;white-space:nowrap}' +
        '.klb-toast button{font:inherit;font-weight:600;border:1px solid rgba(20,21,26,.14);background:#fff;color:#2A2118;border-radius:8px;padding:6px 12px;cursor:pointer}' +
        '.klb-toast a:focus-visible,.klb-toast button:focus-visible{outline:2px solid #14151a;outline-offset:2px}' +
        '@media (prefers-reduced-motion:reduce){.klb-toast{transition:none}}';
      document.head.appendChild(st);
    }
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'klb-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<span>' + esc(tx.done) + '</span>' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-klb="1">' + esc(tx.again) + ' ↗</a>' +
      '<button type="button" id="klbToastClose">' + esc(tx.close) + '</button>';
    toast.querySelector('#klbToastClose').addEventListener('click', hideToast);
    // forzar un fotograma antes de abrir para que la transición CSS se vea
    requestAnimationFrame(function () { toast.classList.add('is-open'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, TOAST_MS);
  }

  // ---- respaldo: la misma transición en esta pestaña y después se navega ----
  function sameTab(url, r, tx) {
    if (true) {
      var st = document.createElement('style');
      st.id = 'klb-style-card';
      st.textContent = '.klb-overlay{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:16px;overflow:hidden}' + bgCSS(photo()) + CARD_CSS;
      document.head.appendChild(st);
    }
    var overlay = document.createElement('div');
    overlay.className = 'klb-overlay';
    overlay.innerHTML = '<div class="bg1"></div><div class="bg2"></div>' + cardHTML(r, tx);
    overlay.querySelector('.klb-card').style.position = 'relative';
    document.body.appendChild(overlay);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { location.assign(url); }, reduce ? 150 : HOLD_MS);
  }

  // ---- 12-dic-2026: etiqueta de página (sub) para saber en Travelpayouts qué página vende ----
  // El Referer llega sin ruta (solo glosx.app), así que la página viaja en el propio enlace: ?sub=tr-ja-tokyo-kyoto.
  // tr = tren Japón, cn = tren China, ht = hotel Klook. Sin datos del visitante: solo la página.
  function pageTag() {
    var p = location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
    var m = p.match(/^rutas\/([^/]+)(?:\/([a-z]{2}))?$/);
    if (m) return (m[2] || 'en') + '-' + m[1];   // idioma primero: sobrevive al recorte de 40 caracteres
    m = p.match(/^(?:([a-z]{2})\/?)?$/);
    if (m) return 'home-' + (m[1] || 'en');
    return p.replace(/\//g, '-');
  }
  function withSub(u) {
    if (typeof u !== 'string' || /[?&]sub=/.test(u)) return u;
    var kind = u.indexOf(MARK_CN) > -1 ? 'cn' : (u.indexOf('/affiliate/klook-hotel') > -1 ? 'ht' : 'tr');
    var tag = (kind + '-' + pageTag()).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
    return u + (u.indexOf('?') > -1 ? '&' : '?') + 'sub=' + tag;
  }

  var nativeOpen = window.open;

  // Abre la pestaña de transición dentro del gesto del usuario (sin bloqueo de ventanas emergentes).
  function openWithTransition(url) {
    url = withSub(url);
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

  function isKlook(u) { return typeof u === 'string' && (u.indexOf(MARK) > -1 || u.indexOf(MARK_CN) > -1); }

  window.open = function (u) {
    if (isKlook(u)) return openWithTransition(u);
    return nativeOpen.apply(window, arguments);
  };

  // Enlaces <a href=".../affiliate/klook-train...">: se controla la apertura para animarla.
  // Con tecla modificadora o clic central se deja el comportamiento normal del navegador.
  // Botones de hotel de Klook: no llevan transición, solo la etiqueta (también con clic central o en pestaña nueva).
  function tagHotel(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="/affiliate/klook-hotel"]') : null;
    if (a) a.setAttribute('href', withSub(a.getAttribute('href')));
  }
  document.addEventListener('mousedown', tagHotel, true);
  document.addEventListener('touchstart', tagHotel, { capture: true, passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter') tagHotel(e); }, true);

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !isKlook(a.getAttribute('href')) || a.getAttribute('data-klb')) return;
    e.preventDefault();
    openWithTransition(a.href);
  }, true);

  // 13-dic-2026: puente de hoteles y actividades (Trip.com, Klook hotel, Booking, GYG, Klook experiencias)
  if (!document.querySelector('script[src*="stay-bridge.js"]')) {
    var sb = document.createElement('script');
    sb.src = '/assets/js/stay-bridge.js?v=2';
    sb.defer = true;
    document.head.appendChild(sb);
  }
})();
