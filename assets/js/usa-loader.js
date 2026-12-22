/*
 * Carga bajo demanda del modo EE. UU. de la portada (19-dic-2026, auditoría de rendimiento).
 * usa.js pesa 112 KB y antes se descargaba siempre. Este archivo solo pinta el botón «EE. UU.» del selector
 * de regiones y trae usa.js cuando hace falta:
 *   - clic en el botón (y entra al modo al terminar de cargar),
 *   - primer foco o toque en el buscador (para que siga funcionando la detección de ciudades de EE. UU.
 *     escritas en modo Europa),
 *   - enlace con #usa, o un plan de hoteles que pide cambiar a EE. UU. (window.glosxUsaSet).
 * usa.js reutiliza este mismo botón y reemplaza window.glosxUsaSet al cargar.
 */
(function () {
  'use strict';
  var sw = document.getElementById('regionSwitch');
  if (!sw || sw.querySelector('.region-btn[data-region="usa"]')) return;
  var SRC = '/assets/js/usa.js?v=18';
  var L = { en: 'USA', es: 'EE.\u00a0UU.', fr: '\u00c9tats-Unis', de: 'USA', it: 'USA', pt: 'EUA', ja: '\u30a2\u30e1\u30ea\u30ab', zh: '\u7f8e\u56fd' };
  var lang = function () { return (document.documentElement.lang || 'en').slice(0, 2); };
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'region-btn'; btn.setAttribute('data-region', 'usa'); btn.setAttribute('aria-pressed', 'false');
  btn.textContent = L[lang()] || L.en;
  sw.insertBefore(btn, sw.querySelector('.region-hotels') || null);
  var mo = new MutationObserver(function () { if (!window.glosxUsaActive) btn.textContent = L[lang()] || L.en; });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  var p = null;
  function load() {
    if (!p) p = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = SRC; s.async = true;
      s.onload = function () { mo.disconnect(); res(); }; s.onerror = rej;
      document.head.appendChild(s);
    });
    return p;
  }
  window.glosxUsaLoad = load;
  btn.addEventListener('click', function (e) {
    if (window.glosxUsaActive) return;            // ya cargado: manda usa.js
    e.stopPropagation(); e.preventDefault();
    btn.classList.add('loading');
    load().then(function () { btn.classList.remove('loading'); btn.click(); }, function () { btn.classList.remove('loading'); });
  });
  window.glosxUsaSet = function (v) {
    if (!v) return false;
    load().then(function () { if (typeof window.glosxUsaSet === 'function') window.glosxUsaSet(true); });
    return true;
  };
  if (/^#(usa|us|eeuu|estados-unidos|etats-unis|amerika)$/i.test(location.hash)) load();
  var inp = document.getElementById('aiInput');
  var warm = function () { load(); };
  if (inp) { inp.addEventListener('focus', warm, { once: true }); inp.addEventListener('pointerdown', warm, { once: true, passive: true }); }
})();
