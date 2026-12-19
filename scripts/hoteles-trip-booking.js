// Regla 19-dic-2026 (decidida por el usuario con estudios externos): en la tarjeta de hotel de cada ruta, Trip.com es
// el botón principal. Segunda opción: Booking en Europa y Japón (Booking es lo que más usan los extranjeros en Japón),
// Klook en China (Trip.com líder en China; Klook con cookie más larga que Booking).
// Japón: Klook arriba + Trip.com abajo -> Trip.com arriba + Booking abajo. China: queda Trip.com arriba + Klook abajo.
// Cada socio con su color oficial. Idempotente.
// Uso: node scripts/hoteles-trip-booking.js [--dry]
const fs = require('fs'), path = require('path')
const ROOT = path.join(__dirname, '..'), DRY = process.argv.includes('--dry')
const files = []
;(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === 'index.html') files.push(p) } })(path.join(ROOT, 'rutas'))
let changed = 0, mainSw = 0, secSw = 0
const A = /<a href="https:\/\/voxa-production-dc15\.up\.railway\.app\/affiliate\/(klook|trip)-hotel\?city=([^"]*)"([^>]*?)class="(cta-btn|economic-link)"([^>]*)>([\s\S]*?)<\/a>/g
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8')
  const out = h.replace(A, (m, p, city, pre, cls, post, inner) => {
    if (cls === 'cta-btn' && p === 'klook') { // principal de Klook -> Trip.com
      mainSw++
      return `<a href="https://voxa-production-dc15.up.railway.app/affiliate/trip-hotel?city=${city}"${pre}class="cta-btn"${post}>${inner.replace(/klook\.com\.png/g, 'trip.com.png').replace(/Klook/g, 'Trip.com')}</a>`
    }
    if (cls === 'economic-link' && p === 'trip') { // segunda opción Trip.com (Japón) -> Booking
      secSw++
      const p2 = post.replace(/hotel_trip_/, 'hotel_booking_')
      return `<a href="https://voxa-production-dc15.up.railway.app/affiliate/booking-hotel?city=${city}"${pre}class="economic-link"${p2}>${inner.replace(/Trip\.com/g, 'Booking.com')}</a>`
    }
    return m
  })
  if (out !== h) { changed++; if (!DRY) fs.writeFileSync(f, out) }
}
// Colores oficiales leídos en sus sitios el 19-dic-2026: Trip.com #2C61FE (botón Search de us.trip.com),
// Booking #003B95 (encabezado de booking.com), Klook #FF5B00 (botón de klook.com). Solo en la tarjeta de hotel de las rutas.
const TRIP_CSS = 'background:#2C61FE;border-color:#2C61FE;color:#fff', BK_CSS = 'color:#003B95', KL_CSS = 'color:#FF5B00'
let colored = 0
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8')
  const out = h.replace(/<a href="https:\/\/voxa-production-dc15\.up\.railway\.app\/affiliate\/(trip|booking|klook)-hotel\?city=[^"]*"[^>]*>/g, (tag, who) => {
    const cls = (tag.match(/class="([^"]*)"/) || [])[1]
    const css = who === 'trip' && cls === 'cta-btn' ? TRIP_CSS : who === 'booking' && cls === 'economic-link' ? BK_CSS : who === 'klook' && cls === 'economic-link' ? KL_CSS : null
    if (!css) return tag
    if (tag.includes(css)) return tag
    return /style="/.test(tag) ? tag.replace(/style="([^"]*)"/, (m, v) => `style="${v.replace(/;?\s*$/, '')};${css}"`) : tag.replace(/class="/, `style="${css}" class="`)
  })
  if (out !== h) { colored++; if (!DRY) fs.writeFileSync(f, out) }
}
// 19-dic-2026: en Japón la segunda opción pasa de Booking a Rakuten Travel (aprobado ese día en Travelpayouts, cookie 30
// días; es la plataforma japonesa más grande). Ciudades: scripts/data/rakuten-ciudades.json (las mismas del backend).
// Color oficial del botón Search de travel.rakuten.com: #54822B. En japonés se usa su nombre oficial, 楽天トラベル.
const RK = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'data/rakuten-ciudades.json'), 'utf8')).map(c => c.toLowerCase()))
const RK_CSS = 'color:#54822B'
let rk = 0
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'), ja = /[\\/]ja[\\/]index\.html$/.test(f)
  const out = h.replace(/<a href="https:\/\/voxa-production-dc15\.up\.railway\.app\/affiliate\/booking-hotel\?city=([^"]*)"([^>]*?)class="economic-link"([^>]*)>([\s\S]*?)<\/a>/g, (m, city, pre, post, inner) => {
    if (!RK.has(decodeURIComponent(city).toLowerCase())) return m
    const p2 = post.replace(/hotel_booking_/, 'hotel_rakuten_').replace(/color:#003B95/, RK_CSS)
    return `<a href="https://voxa-production-dc15.up.railway.app/affiliate/rakuten-hotel?city=${city}"${pre.replace(/color:#003B95/, RK_CSS)}class="economic-link"${p2}>${inner.replace(/Booking\.com/g, ja ? '楽天トラベル' : 'Rakuten Travel')}</a>`
  })
  if (out !== h) { rk++; if (!DRY) fs.writeFileSync(f, out) }
}
console.log(`${DRY ? '[prueba] ' : ''}Rakuten como segunda opción en ${rk} páginas de Japón`)
console.log(`${DRY ? '[prueba] ' : ''}colores de socio aplicados en ${colored} páginas`)
console.log(`${DRY ? '[prueba] ' : ''}${changed} páginas · principal Klook->Trip.com: ${mainSw} · segunda opción ->Booking: ${secSw}`)
