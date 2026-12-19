"""Enlace interno a la calculadora del JR Pass en las rutas de Japón en inglés y español (auditoría del 19-dic-2026).
Una línea debajo del botón de la eSIM. Idempotente. Uso: python3 scripts/jp-link-jrpass-calc.py [--dry]"""
import glob, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DRY = '--dry' in sys.argv
P = {'en': '<p class="jrp-link" style="margin:12px 0 0;font-size:14px;line-height:1.5;color:#55565f">Planning several train trips in Japan? <a href="/jr-pass-calculator/">Check whether the Japan Rail Pass pays off</a> with our calculator (official JR fares).</p>',
     'es': '<p class="jrp-link" style="margin:12px 0 0;font-size:14px;line-height:1.5;color:#55565f">¿Vas a hacer varios trayectos en tren por Japón? <a href="/es/calculadora-jr-pass/">Calcula si te conviene el Japan Rail Pass</a> con nuestra calculadora (tarifas oficiales de JR).</p>'}
n = 0
for lang, sub in (('en', ''), ('es', 'es/')):
    for p in glob.glob(os.path.join(ROOT, f'rutas/*/{sub}index.html')):
        t = open(p, encoding='utf8').read()
        if 'affiliate/klook-train' not in t or 'class="jrp-link"' in t:
            continue
        m = re.search(r'<a href="[^"]*affiliate/yesim\?country=japan"[^>]*class="klook-cta esim-cta".*?</a>', t, re.S) or \
            re.search(r'<a href="[^"]*affiliate/yesim\?country=japan".*?</a>', t, re.S)
        if not m:
            print('sin eSIM', p); continue
        t = t[:m.end()] + '\n    ' + P[lang] + t[m.end():]
        n += 1
        if not DRY:
            open(p, 'w', encoding='utf8').write(t)
print('enlaces a la calculadora:', n, '(dry)' if DRY else '')
