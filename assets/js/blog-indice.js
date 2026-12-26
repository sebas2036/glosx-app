// Índice del blog por destino, en pestañas. Sin esto, la página muestra todos los grupos seguidos.
(() => {
  const caja = document.getElementById('indice');
  const tabs = caja ? [...caja.querySelectorAll('.toc-nav a')] : [];
  const grupos = tabs.map((a) => document.getElementById(a.hash.slice(1)));
  if (!tabs.length || grupos.includes(null)) return;
  const lista = caja.querySelector('.toc-nav');
  lista.setAttribute('role', 'tablist');
  lista.querySelectorAll('li').forEach((li) => li.setAttribute('role', 'presentation'));
  tabs.forEach((a, i) => {
    a.setAttribute('role', 'tab'); a.id = 'tab-' + grupos[i].id; a.setAttribute('aria-controls', grupos[i].id);
    grupos[i].setAttribute('role', 'tabpanel');
  });
  const abrir = (i) => tabs.forEach((a, k) => {
    a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1;
    grupos[k].classList.toggle('abierta', k === i);
  });
  const segunHash = () => { const i = tabs.findIndex((a) => a.hash === location.hash); abrir(i < 0 ? 0 : i); return i; };
  tabs.forEach((a, i) => {
    a.addEventListener('click', (e) => { e.preventDefault(); abrir(i); history.replaceState(null, '', a.hash); });
    a.addEventListener('keydown', (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); const k = (n + tabs.length) % tabs.length; abrir(k); tabs[k].focus();
    });
  });
  caja.classList.add('con-tabs');
  if (segunHash() >= 0) caja.scrollIntoView();
  addEventListener('hashchange', segunHash);
})();
