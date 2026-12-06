#!/usr/bin/env python3
"""Recuadro de eSIM de Japón (Yesim, 18 % de comisión, cookie 90 días) justo debajo del botón de Klook en las rutas de
Japón, en en/es/fr/it/de/pt/zh (no en ja: quien lee en japonés suele vivir en Japón). Enlace por el backend:
/affiliate/yesim?country=japan. Idempotente (marca: class "klook-cta esim-cta"). Uso: python3 scripts/add-esim-japan.py"""
import re, glob, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
T = {
 'en': ('Mobile data in Japan: get your eSIM before you land', 'Yesim · install it in minutes, no SIM swap', 'Get eSIM'),
 'es': ('Datos móviles en Japón: ten tu eSIM antes de aterrizar', 'Yesim · se instala en minutos, sin cambiar de SIM', 'Ver eSIM'),
 'fr': ('Internet mobile au Japon : votre eSIM avant d’atterrir', 'Yesim · s’installe en quelques minutes, sans changer de SIM', 'Voir l’eSIM'),
 'it': ('Dati mobili in Giappone: la tua eSIM prima di atterrare', 'Yesim · si installa in pochi minuti, senza cambiare SIM', 'Vedi eSIM'),
 'de': ('Mobile Daten in Japan: deine eSIM schon vor der Landung', 'Yesim · in wenigen Minuten installiert, ohne SIM-Wechsel', 'eSIM ansehen'),
 'pt': ('Dados móveis no Japão: tenha a sua eSIM antes de aterrar', 'Yesim · instala-se em minutos, sem trocar de SIM', 'Ver eSIM'),
 'zh': ('日本手机流量：落地前就装好 eSIM', 'Yesim · 几分钟即可安装，无需换卡', '查看 eSIM'),
}
n = 0
for f in glob.glob(os.path.join(ROOT, 'rutas/*/index.html')) + glob.glob(os.path.join(ROOT, 'rutas/*/*/index.html')):
    m = re.search(r'rutas/([^/]+)/(?:([a-z]{2})/)?index\.html$', f)
    slug, lang = m.group(1), m.group(2) or 'en'
    if lang not in T: continue
    s = open(f, encoding='utf8').read()
    if 'affiliate/klook-train' not in s or 'esim-cta' in s: continue
    i = s.find('<a href="https://voxa-production-dc15.up.railway.app/affiliate/klook-train')
    if i < 0: continue
    j = s.find('</a>', i) + 4
    t, sub, btn = T[lang]
    box = (f'\n\n    <a href="https://voxa-production-dc15.up.railway.app/affiliate/yesim?country=japan" class="klook-cta esim-cta" target="_blank" rel="noopener sponsored" style="margin-top:10px"\n'
           f'       onclick="gtag(\'event\',\'yesim_click\',{{source:\'esim_block\',route:\'{slug}\'}});">\n'
           f'      <img class="klook-cta-logo" src="/assets/img/fav/yesim.com.png" alt="Yesim" loading="lazy" width="40" height="40">\n'
           f'      <div class="klook-cta-text">\n        <span class="klook-cta-title">{t}</span>\n        <span class="klook-cta-sub">{sub}</span>\n      </div>\n'
           f'      <span class="klook-cta-btn">{btn} &#8599;</span>\n    </a>')
    s = s[:j] + box + s[j:]
    open(f, 'w', encoding='utf8').write(s); n += 1
print(n, 'páginas con recuadro eSIM')
