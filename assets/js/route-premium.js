/*
 * Módulo "Cómo viajar" de las páginas de ruta europeas: mapa con el recorrido y duraciones
 * aproximadas por medio (tren, bus, vuelo, ferry). Datos: assets/data/route-data.json, sacado del
 * catálogo de productos de Omio (coordenadas y duración mínima por medio; ver glosx-omio-europa).
 * Duraciones y precios se rotulan como orientativos: el catálogo no es el tren más rápido ni la tarifa mínima del día
 * (precios en euros: libras del catálogo UK × 1,1816, la tasa que usan los propios catálogos de Omio).
 * Leaflet se carga solo cuando el módulo está cerca de la pantalla. Mosaicos de OpenStreetMap (uso ligero, con atribución);
 * CARTO ya exige clave de API.
 */
(function () {
  'use strict';

  var LEAFLET_JS = '/assets/vendor/leaflet/leaflet.js';
  var LEAFLET_CSS = '/assets/vendor/leaflet/leaflet.css';

  var L10N = {
    en: { noteC: "Journey time of the fastest direct train, from Klook data (checked 13 Nov 2026). Seats and fares for your date are shown on Klook.", noteC7: "Journey time of the fastest direct train, from Klook data (checked 28 Nov 2026). Seats and fares for your date are shown on Klook.", noteJ: 'Journey time of the fastest direct service, from Klook data (checked 5 Oct 2026). Seats and fares for your date are shown on Klook.', eyebrow: 'Travel options', title: 'How to get from {a} to {b}', train: 'Train', bus: 'Bus', flight: 'Flight', ferry: 'Ferry', h: ' h ', m: ' min', note: 'Approximate typical journey times and low-fare prices based on Omio data. Final prices depend on date, operator and how early you book.', noteT: 'Approximate typical journey times based on Omio and operator timetable data. Check live prices for your date.' },
    es: { noteC: "Duración del tren directo más rápido, según datos de Klook (consulta del 14 de noviembre de 2026). Los asientos y tarifas de tu fecha se muestran en Klook.", noteC7: "Duración del tren directo más rápido, según datos de Klook (consulta del 28 de noviembre de 2026). Los asientos y tarifas de tu fecha se muestran en Klook.", noteJ: 'Duración del servicio directo más rápido, según datos de Klook (consulta del 5 de octubre de 2026). Los asientos y tarifas de tu fecha se muestran en Klook.', eyebrow: 'Opciones de viaje', title: 'Cómo ir de {a} a {b}', train: 'Tren', bus: 'Autobús', flight: 'Avión', ferry: 'Ferri', h: ' h ', m: ' min', note: 'Duraciones y precios orientativos según datos de Omio. El precio final depende de la fecha, el operador y la antelación de la compra.', noteT: 'Duraciones orientativas según datos de Omio y horarios de los operadores. Consulta el precio actual para tu fecha.' },
    fr: { noteC: "Durée du train direct le plus rapide, d’après les données de Klook (consultation du 14 novembre 2026). Les places et tarifs de votre date s’affichent sur Klook.", noteC7: "Durée du train direct le plus rapide, d’après les données de Klook (consultation du 28 novembre 2026). Les places et tarifs de votre date s’affichent sur Klook.", noteJ: 'Durée du service direct le plus rapide, d’après les données de Klook (consultation du 5 octobre 2026). Les places et tarifs de votre date s’affichent sur Klook.', eyebrow: 'Options de voyage', title: 'Comment aller de {a} à {b}', train: 'Train', bus: 'Bus', flight: 'Avion', ferry: 'Ferry', h: ' h ', m: ' min', note: 'Durées et prix indicatifs d’après les données d’Omio. Le prix final dépend de la date, de l’opérateur et de l’avance de réservation.', noteT: 'Durées indicatives d’après les données d’Omio et les horaires des opérateurs. Consultez le prix actuel pour votre date.' },
    it: { noteC: "Durata del treno diretto più veloce, secondo i dati di Klook (consultazione del 14 novembre 2026). Posti e tariffe per la tua data sono su Klook.", noteC7: "Durata del treno diretto più veloce, secondo i dati di Klook (consultazione del 28 novembre 2026). Posti e tariffe per la tua data sono su Klook.", noteJ: 'Durata del servizio diretto più veloce, secondo i dati di Klook (consultazione del 5 ottobre 2026). Posti e tariffe per la tua data sono su Klook.', eyebrow: 'Come viaggiare', title: 'Come andare da {a} a {b}', train: 'Treno', bus: 'Autobus', flight: 'Aereo', ferry: 'Traghetto', h: ' h ', m: ' min', note: 'Durate e prezzi indicativi secondo i dati di Omio. Il prezzo finale dipende da data, operatore e anticipo di prenotazione.', noteT: 'Durate indicative secondo i dati di Omio e gli orari degli operatori. Controlla il prezzo aggiornato per la tua data.' },
    de: { noteC: 'Fahrzeit des schnellsten Direktzugs laut Klook-Daten (Stand: 13. November 2026). Plätze und Preise für dein Datum siehst du auf Klook.', noteC7: 'Fahrzeit des schnellsten Direktzugs laut Klook-Daten (Stand: 28. November 2026). Plätze und Preise für dein Datum siehst du auf Klook.', noteJ: 'Fahrzeit der schnellsten Direktverbindung laut Klook-Daten (Stand: 5. Oktober 2026). Plätze und Preise für dein Datum siehst du auf Klook.', eyebrow: 'Reisemöglichkeiten', title: 'So kommst du von {a} nach {b}', train: 'Zug', bus: 'Bus', flight: 'Flug', ferry: 'Fähre', h: ' Std. ', m: ' Min.', note: 'Ungefähre typische Fahrzeiten und Niedrigpreise laut Omio-Daten. Der Endpreis hängt von Datum, Anbieter und Buchungszeitpunkt ab.', noteT: 'Ungefähre typische Fahrzeiten laut Omio und den Fahrplänen der Anbieter. Prüfe die aktuellen Preise für dein Datum.' },
    pt: { noteC: 'Duração do comboio direto mais rápido, segundo dados da Klook (consulta de 13 de novembro de 2026). Os lugares e preços para a sua data aparecem na Klook.', noteC7: 'Duração do comboio direto mais rápido, segundo dados da Klook (consulta de 28 de novembro de 2026). Os lugares e preços para a sua data aparecem na Klook.', noteJ: 'Duração do serviço direto mais rápido, segundo dados da Klook (consulta de 5 de outubro de 2026). Os lugares e preços para a sua data aparecem na Klook.', eyebrow: 'Opções de viagem', title: 'Como ir de {a} para {b}', train: 'Comboio', bus: 'Autocarro', flight: 'Avião', ferry: 'Ferry', h: ' h ', m: ' min', note: 'Durações típicas e preços baixos aproximados, segundo dados da Omio. O preço final depende da data, do operador e da antecedência da reserva.', noteT: 'Durações típicas aproximadas, segundo a Omio e os horários dos operadores. Consulte os preços atuais para a sua data.' },
    ja: { noteC: "Klookのデータによる、直通で最も速い列車の所要時間です（2026年11月14日確認）。ご希望日の座席と運賃はKlookでご確認ください。", noteC7: "Klookのデータによる、直通で最も速い列車の所要時間です（2026年11月28日確認）。ご希望日の座席と運賃はKlookでご確認ください。", noteJ: 'Klookのデータによる、直通で最も速い列車の所要時間です（2026年10月5日確認）。ご希望日の座席と運賃はKlookでご確認ください。', eyebrow: '移動手段', title: '{a}から{b}への行き方', train: '電車', bus: 'バス', flight: '飛行機', ferry: 'フェリー', h: '時間', m: '分', note: 'Omioのデータに基づくおおよその所要時間と料金の目安です。最終料金は日付、運行会社、予約時期によって変わります。', noteT: 'Omioと運行会社の時刻表に基づくおおよその所要時間です。最新の料金は日付ごとにご確認ください。' },
    zh: { noteC: '根据 Klook 数据（2026 年 11 月 14 日查询），这是最快直达列车的行程时长。你所选日期的座位和票价请在 Klook 查看。', noteC7: '根据 Klook 数据（2026 年 11 月 28 日查询），这是最快直达列车的行程时长。你所选日期的座位和票价请在 Klook 查看。', noteJ: '根据 Klook 数据（2026 年 10 月 5 日查询），这是最快直达列车的行程时长。你所选日期的座位和票价请在 Klook 查看。', eyebrow: '出行方式', title: '从{a}到{b}怎么走', train: '火车', bus: '巴士', flight: '飞机', ferry: '轮渡', h: '小时', m: '分', note: '根据 Omio 数据得出的大致行程时间和低价参考。最终价格取决于日期、运营商和预订时间。', noteT: '根据 Omio 和运营商时刻表得出的大致行程时间。请查看所选日期的实时价格。' }
  };

  // Íconos de línea (monocromos), sin emojis
  var ICON = {
    train: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l2-4M15 21l-2-4"/><circle cx="9" cy="14" r=".6"/><circle cx="15" cy="14" r=".6"/></svg>',
    bus: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="15" rx="2.5"/><path d="M4 11h16M7 21v-3M17 21v-3"/><circle cx="8" cy="14.5" r=".6"/><circle cx="16" cy="14.5" r=".6"/></svg>',
    flight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12l18-8-5 17-4-7-9-2z"/><path d="M12 14l9-10"/></svg>',
    ferry: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15l2 4c1.5.8 3 .8 4.5 0 1.5.8 3 .8 4.5 0 1.5.8 3 .8 4.5 0l2-4-3-5H7z"/><path d="M12 3v7M9 6h6"/></svg>'
  };

  function lang() {
    var l = String(document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return L10N[l] ? l : 'en';
  }

  function slugFromPath() {
    var m = location.pathname.match(/^\/rutas\/([^\/]+)\//);
    return m ? m[1] : null;
  }

  function fmt(min, t) {
    var h = Math.floor(min / 60), m = min % 60;
    if (!h) return '≈ ' + m + t.m;
    if (!m) return '≈ ' + h + t.h.trim();
    return '≈ ' + h + t.h + String(m).padStart(t.m === '分' ? 1 : 2, '0') + t.m;
  }

  function fmtPrice(v, l) {
    return (l === 'en' || l === 'ja' || l === 'zh') ? '≈ €' + v : '≈ ' + v + ' €';
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function build(d, names, t) {
    var modes = ['train', 'bus', 'flight', 'ferry'].filter(function (k) { return d.m[k]; });
    var max = Math.max.apply(null, modes.map(function (k) { return d.m[k]; }));
    var rows = '';
    if (modes.length > 1 || d.jp || d.cn) {
      rows = '<div class="rp-modes">' + modes.map(function (k) {
        var pct = Math.max(8, Math.round(d.m[k] / max * 100));
        return '<div class="rp-row' + (k === 'train' ? ' is-train' : '') + '">' +
          '<span class="rp-ico">' + ICON[k] + '</span>' +
          '<div><div class="rp-label">' + esc(t[k]) + '</div><div class="rp-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div>' +
          '<span class="rp-meta"><span class="rp-time">' + fmt(d.m[k], t) + '</span>' +
          (d.p && d.p[k] ? '<span class="rp-price">' + fmtPrice(d.p[k], lang()) + '</span>' : '') + '</span></div>';
      }).join('') + '</div><p class="rp-note">' + esc(d.cn ? (d.c7 ? t.noteC7 : t.noteC) : d.jp ? t.noteJ : ((d.p && modes.some(function (k) { return d.p[k]; })) ? t.note : (t.noteT || t.note))) + '</p>';
    }
    var sec = document.createElement('section');
    sec.className = 'rp';
    sec.setAttribute('aria-label', t.eyebrow);
    sec.innerHTML = '<div class="rp-head"><div class="rp-eyebrow">' + esc(t.eyebrow) + '</div>' +
      '<h2 class="rp-title">' + esc(t.title.replace('{a}', names[0]).replace('{b}', names[1])) + '</h2></div>' +
      '<div class="rp-map" id="rpMap" role="img" aria-label="' + esc(names[0] + ' – ' + names[1]) + '"></div>' + rows;
    return sec;
  }

  // Curva suave entre dos puntos (Bézier cuadrática desplazada en perpendicular)
  function arc(a, b) {
    var dx = b[1] - a[1], dy = b[0] - a[0];
    var c = [(a[0] + b[0]) / 2 + dx * 0.18, (a[1] + b[1]) / 2 - dy * 0.18];
    var pts = [];
    for (var i = 0; i <= 40; i++) {
      var s = i / 40, u = 1 - s;
      pts.push([u * u * a[0] + 2 * u * s * c[0] + s * s * b[0], u * u * a[1] + 2 * u * s * c[1] + s * s * b[1]]);
    }
    return pts;
  }

  function loadLeaflet(cb) {
    if (window.L) return cb();
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = LEAFLET_CSS;
    document.head.appendChild(css);
    // primero la configuración de mapas (key de CARTO); si no carga, el mapa sigue con OpenStreetMap
    var cfg = document.createElement('script');
    cfg.src = '/assets/js/map-config.js?v=2';
    cfg.onload = cfg.onerror = function () {
      var js = document.createElement('script');
      js.src = LEAFLET_JS;
      js.onload = cb;
      document.head.appendChild(js);
    };
    document.head.appendChild(cfg);
  }

  function draw(d, names) {
    var el = document.getElementById('rpMap');
    if (!el || !window.L) return;
    var map = L.map(el, { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false, attributionControl: true });
    map.attributionControl.setPrefix(false);
    // Teselas: CARTO (Voyager) si hay key, porque OpenStreetMap no carga desde China; si CARTO falla, OpenStreetMap
    var OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
    function osmLayer() { return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12, attribution: OSM_ATTR }); }
    var key = String(window.GLOSX_CARTO_KEY || '').trim();
    if (key) {
      var carto = L.tileLayer('https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=' + encodeURIComponent(key), {
        maxZoom: 12, attribution: OSM_ATTR + ' contributors, &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
      });
      var ok = 0, bad = 0;
      carto.on('tileload', function () { ok++; });
      carto.on('tileerror', function () {
        bad++;
        if (bad >= 3 && !ok && map.hasLayer(carto)) { map.removeLayer(carto); osmLayer().addTo(map); }
      });
      carto.addTo(map);
    } else {
      osmLayer().addTo(map);
    }
    var line = arc(d.a, d.b);
    L.polyline(line, { color: '#C10016', weight: 3, opacity: 0.9, lineCap: 'round' }).addTo(map);
    function pin(pos, cls, label, dir) {
      L.marker(pos, { icon: L.divIcon({ className: '', html: '<div class="rp-pin ' + cls + '"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }), interactive: false })
        .addTo(map).bindTooltip(label, { permanent: true, direction: dir, className: 'rp-tip', offset: [0, dir === 'top' ? -6 : 6] });
    }
    pin(d.a, '', names[0], 'top');
    pin(d.b, 'is-end', names[1], 'bottom');
    map.fitBounds(L.latLngBounds(line), { padding: [34, 34], maxZoom: 9 });
  }

  function init(data) {
    var slug = slugFromPath();
    var d = slug && data[slug];
    // Europa: debajo del tramo de tren; Japón: debajo del botón de Klook (los nombres salen del h1 "A → B")
    var anchor = document.querySelector('.train-segment') || (d && (d.jp || d.cn) && document.querySelector('.klook-cta')) || (d && document.querySelector('.omio-cta'));
    if (!d || !anchor || document.querySelector('.rp')) return;
    var title = anchor.querySelector('.train-segment-title') || document.querySelector('.route-hero h1');
    var parts = title ? title.textContent.split('→') : [];
    var names = [(parts[0] || '').trim() || slug.split('-')[0], (parts[1] || '').trim() || slug.split('-')[1]];
    var hh = document.querySelector('.route-hero h1');
    if (hh && hh.dataset && hh.dataset.a) names = [hh.dataset.a, hh.dataset.b];
    var sec = build(d, names, L10N[lang()]);
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    var started = false;
    function go() {
      if (started) return;
      started = true;
      loadLeaflet(function () { draw(d, names); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); }
      }, { rootMargin: '300px' });
      io.observe(sec);
    } else { go(); }
  }

  fetch('/assets/data/route-data.json').then(function (r) { return r.json(); }).then(init).catch(function () {});
})();

// Interruptor claro/oscuro. Empieza en claro y recuerda la elección. No agrega texto a la página.
(() => {
  // Solo en páginas de ruta y con la hoja nueva ya cargada (evita un botón sin estilo con archivos viejos en caché)
  if (!getComputedStyle(document.body).getPropertyValue('--hoja').trim()) return;
  const raiz = document.documentElement, CLAVE = 'wt-tema';
  const NOMBRE = { en: 'Dark mode', es: 'Modo oscuro', fr: 'Mode sombre', it: 'Modalità scura', de: 'Dunkler Modus', pt: 'Modo escuro', ja: 'ダークモード', zh: '深色模式' };
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  const poner = (oscuro) => {
    raiz.classList.toggle('oscuro', oscuro);
    raiz.style.colorScheme = oscuro ? 'dark' : 'light';
    document.querySelectorAll('.tema').forEach((b) => b.setAttribute('aria-checked', String(oscuro)));
  };
  poner(leer() === 'oscuro');
  const montar = () => {
    const nav = document.querySelector('nav');
    if (!nav || nav.querySelector('.tema')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tema';
    b.setAttribute('role', 'switch'); b.setAttribute('aria-label', NOMBRE[raiz.lang.slice(0, 2)] || NOMBRE.en);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path class="sol" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/><path class="luna" d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
    b.addEventListener('click', () => {
      const oscuro = !raiz.classList.contains('oscuro');
      try { localStorage.setItem(CLAVE, oscuro ? 'oscuro' : 'claro'); } catch { /* sin almacenamiento: vale solo esta visita */ }
      poner(oscuro);
    });
    const menu = nav.querySelector('.nav-toggle');
    nav.insertBefore(b, menu && menu.parentNode === nav ? menu : null);
    poner(raiz.classList.contains('oscuro'));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
