// Interruptor claro/oscuro. Empieza en claro y recuerda la elección. No agrega texto a la página.
(() => {
  const raiz = document.documentElement, CLAVE = 'wt-tema';
  const NOMBRE = { en: 'Dark mode', es: 'Modo oscuro', fr: 'Mode sombre', it: 'Modalità scura', de: 'Dunkler Modus', pt: 'Modo escuro', ja: 'ダークモード', zh: '深色模式' };
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  const poner = (oscuro) => {
    raiz.classList.toggle('oscuro', oscuro);
    raiz.style.colorScheme = oscuro ? 'dark' : 'light';
    document.querySelectorAll('.tema').forEach((b) => b.setAttribute('aria-checked', String(oscuro)));
  };
  poner(leer() === 'oscuro'); // el <head> ya puso la clase antes de pintar
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('nav');
    if (!nav) return;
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
  });
})();

// Al pedir un viaje, si el botón de compra quedó fuera de la pantalla, baja hasta el resultado.
document.addEventListener('DOMContentLoaded', () => {
  const caja = document.getElementById('aiPlanner'), res = document.getElementById('aiResults');
  if (!caja || !res) return;
  let pedido = 0, espera = 0;
  const marca = (e) => { if (e.isTrusted && !(e.target.closest && e.target.closest('#aiResults'))) pedido = Date.now(); };
  caja.addEventListener('click', (e) => { if (e.target.closest('.ai-generate-btn, .ai-suggestion')) marca(e); }, true);
  caja.addEventListener('keydown', (e) => { if (e.key === 'Enter') marca(e); }, true);
  // si la persona se mueve por su cuenta, no se le mueve la página
  ['wheel', 'touchmove'].forEach((t) => addEventListener(t, () => { pedido = 0; }, { passive: true }));
  new MutationObserver(() => {
    if (!pedido || Date.now() - pedido > 25000) return;
    clearTimeout(espera);
    espera = setTimeout(() => {
      const boton = pedido && res.offsetHeight ? [...res.querySelectorAll('a[href*="/affiliate/"]')].find((a) => a.offsetHeight) : null;
      if (!boton) return;
      pedido = 0;
      if (boton.getBoundingClientRect().bottom < innerHeight - 24) return;
      const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({ top: Math.max(0, scrollY + res.getBoundingClientRect().top - 150), behavior: quieto ? 'auto' : 'smooth' });
    }, 700);
  }).observe(res, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
});
