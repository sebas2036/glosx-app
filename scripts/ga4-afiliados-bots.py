#!/usr/bin/env python3
"""GA4 sin robots y un solo evento por clic de afiliado (21-dic-2026).

1. Robots fuera de GA4: gtag.js no se carga si navigator.webdriver, HeadlessChrome, o un navegador de
   escritorio (Windows/Mac/Linux sin Mobile) con pantalla exacta 375x812 (el perfil de 257 de las 302
   sesiones del 21-dic: un navegador automático que simula un iPhone y genera eventos de puntero).
2. Evento affiliate_click en cada enlace /affiliate/* del sitio (y en window.open hacia /affiliate/):
   partner, kind, link, route, page_lang, from_path y cid (page_path lo descarta GA4: es un nombre reservado), con transport_type beacon. El cid (código al
   azar) va también en la URL (&cid=...) y Railway lo muestra en su línea [botGuard] ... cid=...

Solo analítica: no cambia contenido, así que NO se tocan los lastmod de los sitemaps ni la cola de
indexación. Idempotente: se puede correr de nuevo sin duplicar nada.
Uso: python3 scripts/ga4-afiliados-bots.py [--dry]
"""
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DRY = '--dry' in sys.argv
MARCA = '/* glosx-aff v2 */'  # v2 (21-dic-2026): Tiqets, Radical Storage, Klook Laponia, rentacar y booking
VIEJO = re.compile(r'/\* glosx-aff v\d+ \*/.*?(?=/\* GA4 se carga|</script>)', re.S)  # bloque de una versión anterior

# Robots + evento de afiliado. Va antes del cargador de GA4; gtag() se define más abajo en la página y se
# usa recién al hacer clic. Las colas (dataLayer) de un robot nunca se envían porque gtag.js no se carga.
TRACK = (
    MARCA + '(function(){var n=navigator,u=n.userAgent||"",s=window.screen||{};'
    'window.__glosxBot=!!(n.webdriver||/HeadlessChrome/.test(u)||(/Windows|Macintosh|Linux|CrOS/.test(u)&&!/Mobile|Android|iPhone|iPad/.test(u)&&s.width===375&&s.height===812));'
    'var P={"europe-train":["omio","train"],"redirect":["omio","train"],"klook-train":["klook","train"],"klook-china-train":["klook","train"],'
    '"klook-jrpass":["klook","pass"],"klook-hotel":["klook","hotel"],"klook-experiences":["klook","tour"],"klook-activity":["klook","tour"],'
    '"trip-hotel":["trip","hotel"],"booking-hotel":["booking","hotel"],"rakuten-hotel":["rakuten","hotel"],"yesim":["yesim","esim"],'
    '"kiwitaxi":["kiwitaxi","taxi"],"getyourguide":["getyourguide","tour"],"tiqets":["tiqets","tickets"],"storage":["radicalstorage","storage"],'
    '"klook-lapland":["klook","tour"],"rentacar":["economybookings","car"],"booking":["booking","hotel"]};'
    'function id(){return Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4)}'
    'window.glosxAff=function(h){try{var x=new URL(h,location.href),m=x.pathname.match(/\\/affiliate\\/([a-z0-9-]+)/);'
    'if(!m||x.searchParams.get("cid"))return h;var c=id();x.searchParams.set("cid",c);var p=P[m[1]]||[m[1],"other"],'
    'r=(location.pathname.match(/\\/rutas\\/([^\\/]+)/)||[])[1]||((x.searchParams.get("from")||"")+(x.searchParams.get("to")?"-"+x.searchParams.get("to"):""));'
    'if(typeof gtag==="function")gtag("event","affiliate_click",{partner:p[0],kind:p[1],link:m[1],route:(r||"").toLowerCase().slice(0,80),'
    'page_lang:document.documentElement.lang||"en",from_path:location.pathname,cid:c,transport_type:"beacon"});return x.toString()}catch(e){return h}};'
    'function k(e){var a=e.target&&e.target.closest&&e.target.closest(\'a[href*="/affiliate/"]\');if(!a)return;'
    'try{var x=new URL(a.href);x.searchParams.delete("cid");a.href=window.glosxAff(x.toString())}catch(_){}}'
    'document.addEventListener("click",k,true);document.addEventListener("auxclick",k,true);'
    'var o=window.open;window.open=function(h){if(typeof h==="string"&&h.indexOf("/affiliate/")>-1)arguments[0]=window.glosxAff(h);return o.apply(window,arguments)}})();'
)

# Cargador de las páginas (7.317): el mismo de siempre, pero sin cargar gtag.js si es un robot.
LAZY_VIEJO = ('<script>/* GA4 se carga con la primera interacción real (mover el mouse, tocar, scroll, tecla): los robots que solo abren '
              'la página no se cuentan como visitas. Los eventos quedan en dataLayer hasta entonces. */(function(){var E=["pointermove","pointerdown","scroll","keydown","touchstart"],d=0;'
              'function L(){if(d)return;d=1;E.forEach(function(e){removeEventListener(e,L,true)});var s=document.createElement("script");s.async=true;'
              's.src="https://www.googletagmanager.com/gtag/js?id=G-XPTSM1EJQJ";document.head.appendChild(s)}E.forEach(function(e){addEventListener(e,L,{capture:true,passive:true})})})();</script>')
LAZY_NUEVO = LAZY_VIEJO.replace('<script>/* GA4 se carga', '<script>' + TRACK + '/* GA4 se carga', 1).replace(
    'function L(){if(d)return;d=1;', 'function L(){if(d||window.__glosxBot)return;d=1;', 1)

# Portadas (8): su cargador es otro (go() con Meta Pixel y Travelpayouts); se le agrega la misma regla.
HOME_GO = "      function go() {\n        if (done) return; done = true;"
HOME_GO_NUEVO = "      function go() {\n        if (done || window.__glosxBot) return; done = true;"
HOME_ANCLA = '  <script>\n    (function () {\n      var done = false, evs ='


def main():
    assert LAZY_NUEVO != LAZY_VIEJO and LAZY_NUEVO.count(MARCA) == 1
    cambiadas = ya = sin = actualizadas = 0
    portadas = []
    for d, dirs, fs in os.walk(ROOT):
        rel = os.path.relpath(d, ROOT)
        if rel.split(os.sep)[0] in ('.git', '_proto', 'node_modules', '_backups'):
            dirs[:] = []
            continue
        for f in fs:
            if not f.endswith('.html'):
                continue
            p = os.path.join(d, f)
            t = open(p, encoding='utf8').read()
            if 'G-XPTSM1EJQJ' not in t:
                continue
            if MARCA in t:
                ya += 1
                continue
            if VIEJO.search(t):  # ya tenía el bloque de una versión anterior: se cambia solo el bloque
                n = VIEJO.sub(lambda m: TRACK, t, count=1)
                actualizadas += 1
            elif LAZY_VIEJO in t:
                n = t.replace(LAZY_VIEJO, LAZY_NUEVO, 1)
            elif HOME_GO in t and HOME_ANCLA in t:
                n = t.replace(HOME_GO, HOME_GO_NUEVO, 1).replace(HOME_ANCLA, '  <script>' + TRACK + '</script>\n' + HOME_ANCLA, 1)
                portadas.append(os.path.relpath(p, ROOT))
            else:
                sin += 1
                print('sin cargador conocido:', os.path.relpath(p, ROOT))
                continue
            cambiadas += 1
            if not DRY:
                open(p, 'w', encoding='utf8').write(n)
    print(f'cambiadas {cambiadas} (de versión anterior: {actualizadas}; portadas: {len(portadas)} {portadas}) · ya estaban {ya} · sin cargador conocido {sin}' + (' [prueba, sin escribir]' if DRY else ''))


def agregar_ga4():
    """--agregar-ga4 (21-dic-2026): GA4 completo (este bloque + gtag) en las páginas que tienen botones de
    afiliado pero no GA4 y no llevan noindex (los hubs de horarios por país: Suiza, Austria, Suecia, Noruega,
    Finlandia). El bloque se copia de una ruta que ya lo tiene, así queda idéntico al del resto del sitio."""
    ref = open(os.path.join(ROOT, 'rutas/madrid-barcelona/index.html'), encoding='utf8').read()
    i = ref.index('<script>' + MARCA)
    j = ref.index('</script>', ref.index("gtag('config', 'G-XPTSM1EJQJ')")) + len('</script>')
    bloque = '  <!-- GA4: igual que el resto del sitio (robots fuera + affiliate_click con cid) -->\n  ' + ref[i:j] + '\n'
    hechas = []
    for d, dirs, fs in os.walk(ROOT):
        rel = os.path.relpath(d, ROOT)
        if rel.split(os.sep)[0] in ('.git', '_proto', 'node_modules', '_backups'):
            dirs[:] = []
            continue
        for f in fs:
            if not f.endswith('.html'):
                continue
            p = os.path.join(d, f)
            t = open(p, encoding='utf8').read()
            if 'G-XPTSM1EJQJ' in t or '/affiliate/' not in t or re.search(r'<meta[^>]+noindex', t, re.I) or '</head>' not in t:
                continue
            hechas.append(os.path.relpath(p, ROOT))
            if not DRY:
                open(p, 'w', encoding='utf8').write(t.replace('</head>', bloque + '</head>', 1))
    print(f'GA4 agregado a {len(hechas)} páginas' + (' [prueba, sin escribir]' if DRY else ''))
    for h in sorted(hechas):
        print('  ', h)


if __name__ == '__main__':
    agregar_ga4() if '--agregar-ga4' in sys.argv else main()
