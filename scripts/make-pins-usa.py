# Genera los pines de Pinterest de EE. UU. (1000x1500) con Chrome headless. Uso: python3 scripts/make-pins-usa.py <carpeta_salida> (las fotos van descargadas en ./img/<id>.<ext>)
import html, os, subprocess, sys
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts', 'figtree-latin.woff2')
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
def px(i, ext='jpeg'): return 'file://'+os.path.abspath(f'img/{i}.{ext}')
PINS = [
 dict(slug='usa-first-trip-new-york', style='A', photo=px(15877695), kicker='First time in the USA by train',
      title='New York by train: the first-timer’s guide', stats=[('1h06','Philadelphia'),('2h56','Washington'),('3h47','Boston')], foot='Penn Station · Hudson Valley · night trains'),
 dict(slug='usa-miami-orlando-brightline', style='B', photo=px(28962896), kicker='Florida by train',
      title='Miami to Orlando by train', stats=[('3h29','fastest'),('10','trains on weekdays'),('125 mph','top speed')], foot='Brightline from downtown Miami to Orlando airport'),
 dict(slug='usa-california-coast-train', style='C', photo=px(39639581,'png'), kicker='California by train',
      big='Coast', title='The Pacific coast by train, San Diego to San Francisco', foot='Pacific Surfliner · Coast Starlight'),
 dict(slug='usa-new-york-washington-train', style='C', photo=px(6580465), kicker='Northeast Corridor',
      big='2h56', title='New York to Washington by train', foot='44 direct trains on weekdays · first at 04:50'),
 dict(slug='usa-los-angeles-san-diego-train', style='A', photo=px(2962004), kicker='Pacific Surfliner',
      title='Los Angeles to San Diego by train', stats=[('2h54','fastest'),('13','trains on weekdays'),('Ocean','views on the right')], foot='Sit on the right heading south'),
 dict(slug='usa-new-york-montreal-hudson', style='B', photo=px(3031200), kicker='Along the Hudson River',
      title='New York to Montreal by train', stats=[('12h01','journey'),('1','train a day'),('Left','side for the river')], foot='The Adirondack · bring your passport'),
 dict(slug='usa-new-york-boston-train', style='D', photo=px(41104701), kicker='Northeast Corridor',
      a='New York', b='Boston', time='3h47', n='18', sub='direct trains on weekdays', foot='Acela and Northeast Regional · first at 05:27'),
 dict(slug='usa-los-angeles-santa-barbara-train', style='D', photo=px(39374455), kicker='Pacific Surfliner',
      a='Los Angeles', b='Santa Barbara', time='2h17', n='7', sub='direct trains on weekdays', foot='Ocean views between Ventura and Santa Barbara'),
]
CSS = f"""@font-face{{font-family:Figtree;src:url('file://{FONT}') format('woff2');font-weight:300 900}}
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1000px;height:1500px;overflow:hidden}}
body{{font-family:Figtree,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}}
.brand{{display:flex;align-items:center;gap:14px;font-weight:600;font-size:30px;letter-spacing:-.2px}}
.logo{{width:46px;height:46px;border-radius:12px;background:#C10016;display:grid;place-items:center;color:#fff;font-weight:800;font-size:28px}}
.kicker{{font-weight:600;font-size:26px;letter-spacing:3px;text-transform:uppercase}}
"""
def stats_html(st, dark):
    return '<div class="stats">' + ''.join(f'<div class="st"><b>{html.escape(a)}</b><span>{html.escape(b)}</span></div>' for a,b in st) + '</div>'
def page(p):
    s=p['style']; e=html.escape
    if s=='A':
        css=CSS+""".bg{position:absolute;inset:0;background:center/cover no-repeat}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,16,.55) 0%,rgba(8,10,16,0) 26%,rgba(8,10,16,0) 42%,rgba(8,10,16,.88) 74%,rgba(8,10,16,.96) 100%)}
.top{position:absolute;top:56px;left:64px;right:64px;color:#fff}
.box{position:absolute;left:64px;right:64px;bottom:72px;color:#fff}
.kicker{color:#ff8a94;margin-bottom:22px}
h1{font-weight:700;font-size:92px;line-height:1.0;letter-spacing:-2.5px;margin-bottom:40px;text-wrap:balance}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:34px}
.st{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:22px;padding:22px 22px 20px;backdrop-filter:blur(6px)}
.st b{display:block;font-size:46px;font-weight:700;letter-spacing:-1px}.st span{font-size:23px;opacity:.85}
.foot{font-size:26px;opacity:.85;display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(255,255,255,.25);padding-top:26px}
.url{font-weight:700;opacity:1}"""
        body=f"""<div class="bg" style="background-image:url('{p['photo']}')"></div><div class="sh"></div>
<div class="top"><div class="brand"><div class="logo">W</div>WoW Train</div></div>
<div class="box"><div class="kicker">{e(p['kicker'])}</div><h1>{e(p['title'])}</h1>{stats_html(p['stats'],True)}
<div class="foot"><span>{e(p['foot'])}</span><span class="url">glosx.app</span></div></div>"""
    elif s=='B':
        css=CSS+""".ph{position:absolute;inset:0;background:center 35%/cover no-repeat}
.tag{position:absolute;top:48px;left:48px;background:#fff;border-radius:999px;padding:14px 26px 14px 14px}
.panel{position:absolute;left:0;right:0;bottom:0;background:#FBF7F2;border-radius:48px 48px 0 0;padding:58px 64px 56px;color:#15161c}
.kicker{color:#C10016;margin-bottom:18px}
h1{font-weight:700;font-size:76px;line-height:1.04;letter-spacing:-2px;margin-bottom:38px;text-wrap:balance}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:34px}
.st{background:#fff;border:1px solid #eadfd3;border-radius:22px;padding:22px}
.st b{display:block;font-size:44px;font-weight:700;color:#C10016;letter-spacing:-1px}.st span{font-size:22px;color:#55565f}
.foot{display:flex;justify-content:space-between;align-items:center;font-size:25px;color:#55565f}
.cta{background:#15161c;color:#fff;border-radius:999px;padding:16px 30px;font-weight:600;font-size:26px}"""
        body=f"""<div class="ph" style="background-image:url('{p['photo']}')"></div>
<div class="tag"><div class="brand" style="font-size:26px"><div class="logo" style="width:40px;height:40px;font-size:24px">W</div>WoW Train</div></div>
<div class="panel"><div class="kicker">{e(p['kicker'])}</div><h1>{e(p['title'])}</h1>{stats_html(p['stats'],False)}
<div class="foot"><span>{e(p['foot'])}</span><span class="cta">glosx.app</span></div></div>"""
    elif s=='D':
        css=CSS+"""body{background:#F3EEE7;color:#15161c}
.ph{position:absolute;left:56px;right:56px;top:56px;height:900px;border-radius:36px;background:center/cover no-repeat}
.tag{position:absolute;top:84px;left:84px;background:#fff;border-radius:999px;padding:12px 24px 12px 12px}
.ticket{position:absolute;left:56px;right:56px;top:850px;background:#fff;border-radius:36px;box-shadow:0 24px 60px rgba(40,30,20,.14);display:grid;grid-template-columns:1fr 250px;overflow:hidden}
.main{padding:52px 50px 46px}
.kicker{color:#C10016;margin-bottom:26px;font-size:24px}
.lab{font-size:22px;letter-spacing:3px;text-transform:uppercase;color:#8a8b94;font-weight:600}
.city{font-size:74px;font-weight:700;letter-spacing:-2px;line-height:1.02;margin:6px 0 22px}
.arrow{display:flex;align-items:center;gap:16px;margin:0 0 18px;color:#C10016}
.arrow i{flex:1;height:2px;background:repeating-linear-gradient(90deg,#C10016 0 14px,transparent 14px 24px)}
.arrow b{font-size:30px}
.stub{border-left:3px dashed #e3d9cd;position:relative;padding:52px 30px;display:flex;flex-direction:column;justify-content:center;gap:34px;background:#FBF7F2}
.stub:before,.stub:after{content:"";position:absolute;left:-22px;width:40px;height:40px;border-radius:50%;background:#F3EEE7}
.stub:before{top:-20px}.stub:after{bottom:-20px}
.stub b{display:block;font-size:62px;font-weight:700;letter-spacing:-1.5px;color:#C10016;line-height:1}
.stub span{font-size:21px;color:#55565f}
.foot{position:absolute;left:64px;right:64px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:24px;color:#55565f}
.cta{background:#15161c;color:#fff;border-radius:999px;padding:16px 30px;font-weight:600;font-size:26px}"""
        body=f"""<div class="ph" style="background-image:url('{p['photo']}')"></div>
<div class="tag"><div class="brand" style="font-size:26px"><div class="logo" style="width:40px;height:40px;font-size:24px">W</div>WoW Train</div></div>
<div class="ticket"><div class="main"><div class="kicker">{e(p['kicker'])}</div>
<div class="lab">From</div><div class="city">{e(p['a'])}</div>
<div class="arrow"><i></i><b>&rarr;</b></div>
<div class="lab">To</div><div class="city" style="margin-bottom:0">{e(p['b'])}</div></div>
<div class="stub"><div><b>{e(p['time'])}</b><span>fastest train</span></div><div><b>{e(p['n'])}</b><span>{e(p['sub'])}</span></div></div></div>
<div class="foot"><span>{e(p['foot'])}</span><span class="cta">glosx.app</span></div>"""
    else:
        css=CSS+"""body{background:#121319;color:#fff}
.frame{position:absolute;left:56px;right:56px;top:56px;height:860px;border-radius:40px;background:center/cover no-repeat;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.kick{position:absolute;left:84px;top:84px;background:#C10016;color:#fff;border-radius:999px;padding:14px 26px;font-weight:600;font-size:24px;letter-spacing:2.5px;text-transform:uppercase}
.big{position:absolute;left:64px;right:64px;top:930px;font-weight:800;font-size:200px;line-height:.9;letter-spacing:-8px;color:#fff}
.big i{font-style:normal;color:#C10016}
h1{position:absolute;left:64px;right:64px;top:1130px;font-weight:600;font-size:60px;line-height:1.08;letter-spacing:-1.2px;text-wrap:balance}
.foot{position:absolute;left:64px;right:64px;bottom:58px;display:flex;justify-content:space-between;align-items:center;font-size:25px;color:#b9bac4;border-top:1px solid #2b2d36;padding-top:24px}
.brand{color:#fff;font-size:26px}.logo{width:40px;height:40px;font-size:24px}"""
        body=f"""<div class="frame" style="background-image:url('{p['photo']}')"></div><div class="kick">{e(p['kicker'])}</div>
<div class="big">{e(p['big'])}<i>.</i></div><h1>{e(p['title'])}</h1>
<div class="foot"><span>{e(p['foot'])}</span><div class="brand"><div class="logo">W</div>glosx.app</div></div>"""
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>'
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
def render(p, out):
    f=os.path.abspath(os.path.join(out, f"{p['slug']}.html")); open(f,'w',encoding='utf8').write(page(p))
    png=os.path.join(out,f"{p['slug']}.png")
    subprocess.run([CH,'--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--window-size=1000,1500','--virtual-time-budget=8000','--allow-file-access-from-files',f'--screenshot={png}','file://'+f],capture_output=True,timeout=90)
    os.remove(f)
    return png
if __name__ == '__main__':
  for p in PINS:
      f=os.path.abspath(f"{p['slug']}.html"); open(f,'w',encoding='utf8').write(page(p))
      png=os.path.join(OUT,f"{p['slug']}.png")
      subprocess.run([CH,'--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--window-size=1000,1500','--virtual-time-budget=8000','--allow-file-access-from-files',f'--screenshot={png}','file://'+f],capture_output=True,timeout=90)
      print(p['slug'], os.path.exists(png) and os.path.getsize(png))
