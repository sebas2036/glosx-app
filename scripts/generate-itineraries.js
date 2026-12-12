#!/usr/bin/env node
/**
 * Genera /itinerarios/<slug>/ (inglés), /itinerarios/<slug>/es/ y los índices /itinerarios/ y /itinerarios/es/
 * a partir de los planes populares que el servidor ya tiene guardados (GET /api/plan-export; no usa IA).
 * Misma plantilla y estilo que /destinos/. Después: agrega las URLs a sitemap.xml (idempotente).
 * Uso: node scripts/generate-itineraries.js   y luego   python3 scripts/split-sitemaps.py
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const API = 'https://glosx-backend-production.up.railway.app/api';
const AFF = 'https://voxa-production-dc15.up.railway.app/affiliate';
const SITE = 'https://glosx.app';
const TODAY = new Date().toISOString().slice(0, 10);

const tpl = fs.readFileSync(path.join(ROOT, 'destinos/hallstatt/index.html'), 'utf8');
const css = tpl.match(/<style>[\s\S]*?<\/style>/)[0];
const nav = tpl.match(/<a href="\/" class="nav-logo[\s\S]*?<\/a>/)[0];
const gaLoader = tpl.match(/<script>\/\* GA4 se carga[\s\S]*?<\/script>/)[0];
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (q) => String(q).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const LANGS = ['en', 'es', 'fr', 'it', 'de', 'pt', 'ja', 'zh'];
const LANGS_ORDER = ['es', 'en', 'fr', 'it', 'de', 'pt', 'ja', 'zh'];
const HREFLANG = { zh: 'zh-Hans' };
// Footer único del sitio: lo genera scripts/unify-footer.py (correrlo después de este generador).
const FOOTER = {"en": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">Routes</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">Explore</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">Scenic Trains</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">Travel Essentials</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">AI Planner</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">Blog</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">About</a>\n      <a href=\"/itinerarios/es/\">Itineraries</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">Privacy Policy</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Cookie Policy</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">Terms of Use</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">Legal Notice</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">Support</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"Trains by country\">\n      <a href=\"/es/trenes-suiza/\">Switzerland</a>\n      <a href=\"/france-trains/\">France</a>\n      <a href=\"/germany-trains/\">Germany</a>\n      <a href=\"/italy-trains/\">Italy</a>\n      <a href=\"/horarios-trenes-espana/\">Spain</a>\n      <a href=\"/es/trenes-austria/\">Austria</a>\n      <a href=\"/benelux-trains/\">Benelux</a>\n      <a href=\"/es/trenes-noruega/\">Norway</a>\n      <a href=\"/es/trenes-suecia/\">Sweden</a>\n      <a href=\"/es/trenes-finlandia/\">Finland</a>\n      <a href=\"/es/blog-japan-train-guide.html\">Japan</a>\n      <a href=\"/es/china-trains/\">China</a>\n      <a href=\"/es/usa-trains/\">United States</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">Contact</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — All rights reserved.</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train is an independent travel platform. Bookings are processed through certified partners under their own terms; we are not a party to those transactions. We may receive a commission from qualifying purchases at no extra cost to you.</p>\n  </footer>", "es": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">Rutas</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">Explorar</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">Trenes panorámicos</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">Esenciales de viaje</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">Planificador IA</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">Blog</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">Sobre nosotros</a>\n      <a href=\"/itinerarios/es/\">Itinerarios</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">Política de privacidad</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Política de cookies</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">Términos de uso</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">Aviso legal</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">Soporte</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"Trenes por país\">\n      <a href=\"/es/trenes-suiza/\">Suiza</a>\n      <a href=\"/france-trains/\">Francia</a>\n      <a href=\"/germany-trains/\">Alemania</a>\n      <a href=\"/italy-trains/\">Italia</a>\n      <a href=\"/horarios-trenes-espana/\">España</a>\n      <a href=\"/es/trenes-austria/\">Austria</a>\n      <a href=\"/benelux-trains/\">Benelux</a>\n      <a href=\"/es/trenes-noruega/\">Noruega</a>\n      <a href=\"/es/trenes-suecia/\">Suecia</a>\n      <a href=\"/es/trenes-finlandia/\">Finlandia</a>\n      <a href=\"/es/blog-japan-train-guide.html\">Japón</a>\n      <a href=\"/es/china-trains/\">China</a>\n      <a href=\"/es/usa-trains/\">Estados Unidos</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">Contacto</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — Todos los derechos reservados.</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train es una plataforma de viajes independiente. Las reservas se procesan bajo los términos del socio correspondiente (como Omio y Klook); no somos parte de esa transacción. Podemos recibir una comisión por compras cualificadas sin costo adicional para usted.</p>\n  </footer>", "fr": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">Trajets</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">Explorer</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">Trains panoramiques</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">Essentiels du voyage</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">Planificateur IA</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">Blog</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">À propos</a>\n      <a href=\"/itinerarios/es/\">Itinéraires</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">Politique de confidentialité</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Politique des cookies</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">Conditions d'utilisation</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">Mentions légales</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">Support</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"Trains par pays\">\n      <a href=\"/es/trenes-suiza/\">Suisse</a>\n      <a href=\"/france-trains/\">France</a>\n      <a href=\"/germany-trains/\">Allemagne</a>\n      <a href=\"/italy-trains/\">Italie</a>\n      <a href=\"/horarios-trenes-espana/\">Espagne</a>\n      <a href=\"/es/trenes-austria/\">Autriche</a>\n      <a href=\"/benelux-trains/\">Benelux</a>\n      <a href=\"/es/trenes-noruega/\">Norvège</a>\n      <a href=\"/es/trenes-suecia/\">Suède</a>\n      <a href=\"/es/trenes-finlandia/\">Finlande</a>\n      <a href=\"/es/blog-japan-train-guide.html\">Japon</a>\n      <a href=\"/es/china-trains/\">Chine</a>\n      <a href=\"/es/usa-trains/\">États-Unis</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">Contact</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — Tous droits réservés.</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train est une plateforme de voyage indépendante. Les réservations sont traitées selon les conditions du partenaire concerné ; nous ne sommes pas partie à cette transaction. Nous pouvons percevoir une commission sur les achats qualifiés sans frais supplémentaires pour vous.</p>\n  </footer>", "it": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">Tratte</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">Esplora</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">Treni panoramici</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">Essenziali di viaggio</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">Pianificatore IA</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">Blog</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">Chi siamo</a>\n      <a href=\"/itinerarios/es/\">Itinerari</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">Informativa privacy</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Politica dei cookie</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">Termini d'uso</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">Note legali</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">Supporto</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"Treni per paese\">\n      <a href=\"/es/trenes-suiza/\">Svizzera</a>\n      <a href=\"/france-trains/\">Francia</a>\n      <a href=\"/germany-trains/\">Germania</a>\n      <a href=\"/italy-trains/\">Italia</a>\n      <a href=\"/horarios-trenes-espana/\">Spagna</a>\n      <a href=\"/es/trenes-austria/\">Austria</a>\n      <a href=\"/benelux-trains/\">Benelux</a>\n      <a href=\"/es/trenes-noruega/\">Norvegia</a>\n      <a href=\"/es/trenes-suecia/\">Svezia</a>\n      <a href=\"/es/trenes-finlandia/\">Finlandia</a>\n      <a href=\"/es/blog-japan-train-guide.html\">Giappone</a>\n      <a href=\"/es/china-trains/\">Cina</a>\n      <a href=\"/es/usa-trains/\">Stati Uniti</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">Contatto</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — Tutti i diritti riservati.</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train è una piattaforma di viaggio indipendente. Le prenotazioni vengono elaborate secondo i termini del partner corrispondente; non siamo parte di tale transazione. Potremmo ricevere una commissione sugli acquisti qualificati senza costi aggiuntivi per te.</p>\n  </footer>", "de": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">Routen</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">Entdecken</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">Panoramazüge</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">Reiseessentials</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">KI-Planer</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">Blog</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">Über uns</a>\n      <a href=\"/itinerarios/es/\">Reisepläne</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">Datenschutz</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Cookie-Richtlinie</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">Nutzungsbedingungen</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">Impressum</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">Support</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"Züge nach Land\">\n      <a href=\"/es/trenes-suiza/\">Schweiz</a>\n      <a href=\"/france-trains/\">Frankreich</a>\n      <a href=\"/germany-trains/\">Deutschland</a>\n      <a href=\"/italy-trains/\">Italien</a>\n      <a href=\"/horarios-trenes-espana/\">Spanien</a>\n      <a href=\"/es/trenes-austria/\">Österreich</a>\n      <a href=\"/benelux-trains/\">Benelux</a>\n      <a href=\"/es/trenes-noruega/\">Norwegen</a>\n      <a href=\"/es/trenes-suecia/\">Schweden</a>\n      <a href=\"/es/trenes-finlandia/\">Finnland</a>\n      <a href=\"/es/blog-japan-train-guide.html\">Japan</a>\n      <a href=\"/es/china-trains/\">China</a>\n      <a href=\"/es/usa-trains/\">USA</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">Kontakt</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — Alle Rechte vorbehalten.</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train ist eine unabhängige Reiseplattform. Buchungen werden gemäß den Bedingungen des jeweiligen Partners abgewickelt; wir sind nicht Teil dieser Transaktion. Wir können eine Provision aus qualifizierenden Käufen ohne zusätzliche Kosten für Sie erhalten.</p>\n  </footer>", "pt": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">Rotas</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">Explorar</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">Comboios panorâmicos</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">Essenciais de viagem</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">Planejador IA</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">Blog</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">Sobre nós</a>\n      <a href=\"/itinerarios/es/\">Roteiros</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">Política de privacidade</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Política de cookies</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">Termos de utilização</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">Aviso legal</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">Suporte</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"Comboios por país\">\n      <a href=\"/es/trenes-suiza/\">Suíça</a>\n      <a href=\"/france-trains/\">França</a>\n      <a href=\"/germany-trains/\">Alemanha</a>\n      <a href=\"/italy-trains/\">Itália</a>\n      <a href=\"/horarios-trenes-espana/\">Espanha</a>\n      <a href=\"/es/trenes-austria/\">Áustria</a>\n      <a href=\"/benelux-trains/\">Benelux</a>\n      <a href=\"/es/trenes-noruega/\">Noruega</a>\n      <a href=\"/es/trenes-suecia/\">Suécia</a>\n      <a href=\"/es/trenes-finlandia/\">Finlândia</a>\n      <a href=\"/es/blog-japan-train-guide.html\">Japão</a>\n      <a href=\"/es/china-trains/\">China</a>\n      <a href=\"/es/usa-trains/\">Estados Unidos</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">Contacto</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — Todos os direitos reservados.</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train é uma plataforma de viagens independente. As reservas são processadas segundo os termos do parceiro correspondente; não somos parte dessa transação. Podemos receber uma comissão por compras qualificadas sem custo adicional para si.</p>\n  </footer>", "ja": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">路線</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">探す</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">展望列車</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">旅の必需品</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">AIプランナー</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">ブログ</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">このサイトについて</a>\n      <a href=\"/itinerarios/es/\">旅程</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">プライバシー</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">クッキー</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">利用規約</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">法的表示</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">サポート</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"国別の列車\">\n      <a href=\"/es/trenes-suiza/\">スイス</a>\n      <a href=\"/france-trains/\">フランス</a>\n      <a href=\"/germany-trains/\">ドイツ</a>\n      <a href=\"/italy-trains/\">イタリア</a>\n      <a href=\"/horarios-trenes-espana/\">スペイン</a>\n      <a href=\"/es/trenes-austria/\">オーストリア</a>\n      <a href=\"/benelux-trains/\">ベネルクス</a>\n      <a href=\"/es/trenes-noruega/\">ノルウェー</a>\n      <a href=\"/es/trenes-suecia/\">スウェーデン</a>\n      <a href=\"/es/trenes-finlandia/\">フィンランド</a>\n      <a href=\"/es/blog-japan-train-guide.html\">日本</a>\n      <a href=\"/es/china-trains/\">中国</a>\n      <a href=\"/es/usa-trains/\">アメリカ</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">連絡先</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — 無断転載を禁じます。</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Trainは独立した旅行サイトです。予約はKlookなどの認定パートナーの条件で処理され、その取引の当事者ではありません。対象の購入から報酬を受け取ることがありますが、あなたへの追加料金はありません。</p>\n  </footer>", "zh": "<footer>\n    <style id=\"glx-footer-css\">footer{border-top:1px solid var(--border,#e4e4e7);padding:60px 24px 40px;text-align:center}footer .footer-links{display:flex;justify-content:center;gap:24px;margin:0 0 20px;flex-wrap:wrap}footer .footer-links a{color:var(--muted,#55565f);text-decoration:none;font-size:13px;margin:0;transition:color .2s}footer .footer-links a:hover{color:var(--primary2,#C10016)}footer p{font-size:12px;color:var(--muted,#55565f)}footer .disclaimer{margin:16px auto 0;font-size:11px;opacity:.7;max-width:600px;line-height:1.5}</style>\n    <!-- glx-social --><style>.glx-social{position:static;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 0 18px}.glx-social a{position:static;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,21,26,.22);color:#14151a;text-decoration:none;transition:border-color .2s,color .2s,transform .2s}.glx-social a:hover,.glx-social a:focus-visible{border-color:#C10016;color:#C10016;transform:translateY(-1px)}@media (prefers-reduced-motion:reduce){.glx-social a{transition:none}.glx-social a:hover{transform:none}}</style><div class=\"glx-social\" role=\"group\" aria-label=\"glosx.app\"><a href=\"https://www.instagram.com/glosxapp/\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\".6\" fill=\"currentColor\"/></svg></a><a href=\"https://www.threads.com/@glosxapp\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Threads\" title=\"Threads\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16.6 10.4c-.6-2.2-2.3-3.4-4.6-3.4-3 0-4.9 2.1-4.9 5.1 0 3.1 1.9 5.2 5 5.2 2.4 0 3.9-1.2 3.9-3 0-1.7-1.5-2.7-3.6-2.7-1.6 0-2.7.8-2.7 1.9 0 1 .9 1.7 2.1 1.7 1.7 0 2.8-1.3 2.8-3.4\"/><path d=\"M19.2 8.4C18 5 15.4 3.2 12 3.2 6.9 3.2 3.6 6.8 3.6 12s3.3 8.8 8.4 8.8c3.8 0 6.6-2 7.3-5.1\"/></svg></a><a href=\"https://www.facebook.com/profile.php?id=61591018164060&amp;sk=reels_tab\" target=\"_blank\" rel=\"noopener me\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.9v3h2.6V21\"/></svg></a></div><!-- /glx-social -->\n    <div class=\"footer-links\">\n      <a href=\"/es/rutas/\" data-i18n=\"nav_routes\">线路</a>\n      <a href=\"/es/explore/\" data-i18n=\"nav_explore\">探索</a>\n      <a href=\"/es/#scenic\" data-i18n=\"nav_scenic\">观光列车</a>\n      <a href=\"/es/#partners\" data-i18n=\"nav_essentials\">旅行必备</a>\n      <a href=\"/es/ai-planner/\" data-i18n=\"nav_ai\">AI 规划</a>\n      <a href=\"/es/blog.html\" data-i18n=\"footer_blog\">博客</a>\n      <a href=\"/es/about.html\" data-i18n=\"footer_about\">关于我们</a>\n      <a href=\"/itinerarios/es/\">行程</a>\n      <a href=\"/privacy.html\" data-i18n=\"footer_privacy\">隐私政策</a>\n      <a href=\"/cookies.html\" data-i18n=\"footer_cookies\">Cookie 政策</a>\n      <a href=\"/terms.html\" data-i18n=\"footer_terms\">使用条款</a>\n      <a href=\"/imprint.html\" data-i18n=\"footer_imprint\">法律声明</a>\n      <a href=\"/es/support.html\" data-i18n=\"footer_support\">帮助</a>\n    </div>\n    <div class=\"footer-links\" aria-label=\"按国家查看列车\">\n      <a href=\"/es/trenes-suiza/\">瑞士</a>\n      <a href=\"/france-trains/\">法国</a>\n      <a href=\"/germany-trains/\">德国</a>\n      <a href=\"/italy-trains/\">意大利</a>\n      <a href=\"/horarios-trenes-espana/\">西班牙</a>\n      <a href=\"/es/trenes-austria/\">奥地利</a>\n      <a href=\"/benelux-trains/\">比荷卢</a>\n      <a href=\"/es/trenes-noruega/\">挪威</a>\n      <a href=\"/es/trenes-suecia/\">瑞典</a>\n      <a href=\"/es/trenes-finlandia/\">芬兰</a>\n      <a href=\"/es/blog-japan-train-guide.html\">日本</a>\n      <a href=\"/es/china-trains/\">中国</a>\n      <a href=\"/es/usa-trains/\">美国</a>\n      <a href=\"mailto:contact@glosx.app\" data-i18n=\"footer_contact\">联系我们</a>\n    </div>\n    <p data-i18n=\"footer_copy\">© 2026 GLOSX — 保留所有权利。</p>\n    <p class=\"disclaimer\" data-i18n=\"footer_disclaimer\">WoW Train 是独立的旅行平台。预订由 Omio、Klook 等认证合作伙伴按其条款处理，我们不是交易的一方。符合条件的购买可能为我们带来佣金，你不需要多付任何费用。</p>\n  </footer>"};
const homeOf = (lg) => (lg === 'en' ? '/' : `/${lg}/`);
const dayLbl = { ja: (n) => `${n}日目`, zh: (n) => `第${n}天` };
const L = {
  en: {
    code: 'EN', back: '← Discover', about: 'About', priv: 'Privacy', terms: 'Terms',
    when: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }, day: 'Day',
    badge: 'AI-built itinerary', itin: 'Day-by-day itinerary', stay: 'Where to stay', stayLead: 'Three areas to base yourself, each with a different feel:',
    hotels: 'Hotels in {a} on {p}', tickets: 'Tickets on GetYourGuide', build: 'Build your own plan with AI',
    buildTxt: 'Different city, dates or pace? Tell the planner what you want and get a plan like this in seconds.',
    train: 'Plan the train to {c}',
    ess: 'Travel essentials', essItems: ['Airport transfer', 'Data eSIM', 'Attraction tickets', 'Luggage storage'],
    more: 'More itineraries', all: 'All itineraries', crumbHome: 'Home', crumb: 'Itineraries', photo: 'Photo',
    note: 'Itinerary generated with AI and curated by WoW Train. Check opening hours before you go. Links to partners may earn us a commission at no cost to you.',
    title: (q) => `${cap(q)}: Day-by-Day Itinerary, Where to Stay & Tickets | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Day-by-day plan with morning, afternoon and evening, where to stay and ticket links.`,
    hubTitle: 'City Itineraries: Day-by-Day Plans With Where to Stay | WoW Train',
    hubDesc: 'Ready-made city itineraries for Europe, Japan, China and the USA: day-by-day plans, the best areas to stay and ticket links. Or build your own with AI.',
    hubH1: 'City itineraries', hubLead: 'Day-by-day plans for the most visited cities, with where to sleep and where to book tickets. Pick one, or build your own with the AI planner.',
    meta: (d, z) => `${d} days · ${z} areas to stay`, cardGo: 'Build this plan', cardSee: 'Read the full itinerary', regEu: 'Europe', regAsia: 'Japan and China', regUsa: 'United States'
  },
  es: {
    code: 'ES', back: '← Descubre', about: 'Acerca de', priv: 'Privacidad', terms: 'Términos',
    when: { morning: 'Mañana', afternoon: 'Tarde', evening: 'Noche' }, day: 'Día',
    badge: 'Itinerario con IA', itin: 'Itinerario día a día', stay: 'Dónde dormir', stayLead: 'Tres zonas para alojarte, cada una con su carácter:',
    hotels: 'Hoteles en {a} en {p}', tickets: 'Entradas en GetYourGuide', build: 'Arma tu propio plan con IA',
    buildTxt: '¿Otra ciudad, otras fechas u otro ritmo? Cuéntale al planificador lo que quieres y obtén un plan como este en segundos.',
    train: 'Planificar el tren a {c}',
    ess: 'Esenciales para tu viaje', essItems: ['Traslado desde el aeropuerto', 'eSIM de datos', 'Entradas a atracciones', 'Guardar equipaje'],
    more: 'Más itinerarios', all: 'Todos los itinerarios', crumbHome: 'Inicio', crumb: 'Itinerarios', photo: 'Foto',
    note: 'Itinerario generado con IA y revisado por WoW Train. Revisa los horarios antes de ir. Los enlaces a socios pueden darnos una comisión sin costo para ti.',
    title: (q) => `${cap(q)}: itinerario día a día, dónde dormir y entradas | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Plan día a día con mañana, tarde y noche, dónde dormir y enlaces para entradas.`,
    hubTitle: 'Itinerarios por ciudad: planes día a día y dónde dormir | WoW Train',
    hubDesc: 'Itinerarios listos para ciudades de Europa, Japón, China y EE. UU.: planes día a día, las mejores zonas para dormir y enlaces para entradas. O arma el tuyo con IA.',
    hubH1: 'Itinerarios por ciudad', hubLead: 'Planes día a día para las ciudades más visitadas, con dónde dormir y dónde reservar entradas. Elige uno o arma el tuyo con el planificador con IA.',
    meta: (d, z) => `${d} días · ${z} zonas para dormir`, cardGo: 'Armar este plan', cardSee: 'Leer el itinerario completo', regEu: 'Europa', regAsia: 'Japón y China', regUsa: 'Estados Unidos'
  },
  fr: {
    code: 'FR', back: '← Découvrir', about: 'À propos', priv: 'Confidentialité', terms: 'Conditions',
    when: { morning: 'Matin', afternoon: 'Après-midi', evening: 'Soir' }, day: 'Jour',
    badge: 'Itinéraire par IA', itin: 'Itinéraire jour par jour', stay: 'Où dormir', stayLead: 'Trois quartiers où poser vos valises, chacun avec son caractère :',
    hotels: 'Hôtels à {a} sur {p}', tickets: 'Billets sur GetYourGuide', build: 'Créez votre propre programme avec l’IA',
    buildTxt: 'Une autre ville, d’autres dates ou un autre rythme ? Dites au planificateur ce que vous voulez et obtenez un programme comme celui-ci en quelques secondes.',
    train: 'Planifier le train vers {c}',
    ess: 'Essentiels du voyage', essItems: ['Transfert depuis l’aéroport', 'eSIM de données', 'Billets d’attractions', 'Consigne à bagages'],
    more: 'Autres itinéraires', all: 'Tous les itinéraires', crumbHome: 'Accueil', crumb: 'Itinéraires', photo: 'Photo',
    note: 'Itinéraire généré par IA et revu par WoW Train. Vérifiez les horaires avant de partir. Les liens vers nos partenaires peuvent nous rapporter une commission, sans frais pour vous.',
    title: (q) => `${cap(q)} : itinéraire jour par jour, où dormir et billets | WoW Train`,
    desc: (q, s) => `${cap(q)} : ${s} Programme jour par jour (matin, après-midi, soir), où dormir et liens pour les billets.`,
    hubTitle: 'Itinéraires par ville : programmes jour par jour et où dormir | WoW Train',
    hubDesc: 'Itinéraires prêts à l’emploi pour l’Europe, le Japon, la Chine et les États-Unis : programmes jour par jour, meilleurs quartiers où dormir et liens pour les billets. Ou créez le vôtre avec l’IA.',
    hubH1: 'Itinéraires par ville', hubLead: 'Des programmes jour par jour pour les villes les plus visitées, avec où dormir et où réserver les billets. Choisissez-en un ou créez le vôtre avec le planificateur IA.',
    meta: (d, z) => `${d} jours · ${z} quartiers où dormir`, cardGo: 'Créer ce programme', cardSee: 'Lire l’itinéraire complet', regEu: 'Europe', regAsia: 'Japon et Chine', regUsa: 'États-Unis'
  },
  it: {
    code: 'IT', back: '← Scopri', about: 'Chi siamo', priv: 'Privacy', terms: 'Termini',
    when: { morning: 'Mattina', afternoon: 'Pomeriggio', evening: 'Sera' }, day: 'Giorno',
    badge: 'Itinerario con IA', itin: 'Itinerario giorno per giorno', stay: 'Dove dormire', stayLead: 'Tre zone dove alloggiare, ognuna con il suo carattere:',
    hotels: 'Hotel a {a} su {p}', tickets: 'Biglietti su GetYourGuide', build: 'Crea il tuo piano con l’IA',
    buildTxt: 'Un’altra città, altre date o un altro ritmo? Dillo al planner e ottieni un piano come questo in pochi secondi.',
    train: 'Pianifica il treno per {c}',
    ess: 'Essenziali di viaggio', essItems: ['Transfer dall’aeroporto', 'eSIM dati', 'Biglietti per le attrazioni', 'Deposito bagagli'],
    more: 'Altri itinerari', all: 'Tutti gli itinerari', crumbHome: 'Home', crumb: 'Itinerari', photo: 'Foto',
    note: 'Itinerario generato con l’IA e rivisto da WoW Train. Controlla gli orari prima di partire. I link ai partner possono farci guadagnare una commissione, senza costi per te.',
    title: (q) => `${cap(q)}: itinerario giorno per giorno, dove dormire e biglietti | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Piano giorno per giorno con mattina, pomeriggio e sera, dove dormire e link per i biglietti.`,
    hubTitle: 'Itinerari per città: piani giorno per giorno e dove dormire | WoW Train',
    hubDesc: 'Itinerari pronti per città di Europa, Giappone, Cina e USA: piani giorno per giorno, le migliori zone dove dormire e link per i biglietti. Oppure crea il tuo con l’IA.',
    hubH1: 'Itinerari per città', hubLead: 'Piani giorno per giorno per le città più visitate, con dove dormire e dove prenotare i biglietti. Scegline uno o crea il tuo con il planner IA.',
    meta: (d, z) => `${d} giorni · ${z} zone dove dormire`, cardGo: 'Crea questo piano', cardSee: 'Leggi l’itinerario completo', regEu: 'Europa', regAsia: 'Giappone e Cina', regUsa: 'Stati Uniti'
  },
  de: {
    code: 'DE', back: '← Entdecken', about: 'Über uns', priv: 'Datenschutz', terms: 'Bedingungen',
    when: { morning: 'Morgens', afternoon: 'Nachmittags', evening: 'Abends' }, day: 'Tag',
    badge: 'KI-Reiseplan', itin: 'Reiseplan Tag für Tag', stay: 'Wo übernachten', stayLead: 'Drei Gegenden für Ihre Unterkunft, jede mit eigenem Charakter:',
    hotels: 'Hotels in {a} bei {p}', tickets: 'Tickets bei GetYourGuide', build: 'Eigenen Plan mit KI erstellen',
    buildTxt: 'Andere Stadt, andere Daten oder anderes Tempo? Sag dem Planer, was du willst, und erhalte in Sekunden einen Plan wie diesen.',
    train: 'Zug nach {c} planen',
    ess: 'Reise-Essentials', essItems: ['Flughafentransfer', 'Daten-eSIM', 'Eintrittskarten', 'Gepäckaufbewahrung'],
    more: 'Weitere Reisepläne', all: 'Alle Reisepläne', crumbHome: 'Start', crumb: 'Reisepläne', photo: 'Foto',
    note: 'Reiseplan mit KI erstellt und von WoW Train geprüft. Öffnungszeiten vor der Reise prüfen. Links zu Partnern können uns eine Provision einbringen, ohne Mehrkosten für dich.',
    title: (q) => `${cap(q)}: Reiseplan Tag für Tag, Unterkunft & Tickets | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Plan Tag für Tag mit Morgen, Nachmittag und Abend, Unterkunftsgegenden und Ticket-Links.`,
    hubTitle: 'Reisepläne nach Stadt: Tag für Tag und wo übernachten | WoW Train',
    hubDesc: 'Fertige Reisepläne für Europa, Japan, China und die USA: Tag für Tag, die besten Gegenden zum Übernachten und Ticket-Links. Oder erstelle deinen eigenen mit KI.',
    hubH1: 'Reisepläne nach Stadt', hubLead: 'Pläne Tag für Tag für die meistbesuchten Städte, mit Unterkunftsgegenden und Ticket-Links. Wähle einen oder erstelle deinen eigenen mit dem KI-Planer.',
    meta: (d, z) => `${d} Tage · ${z} Unterkunftsgegenden`, cardGo: 'Diesen Plan erstellen', cardSee: 'Ganzen Reiseplan lesen', regEu: 'Europa', regAsia: 'Japan und China', regUsa: 'USA'
  },
  pt: {
    code: 'PT', back: '← Descobrir', about: 'Sobre', priv: 'Privacidade', terms: 'Termos',
    when: { morning: 'Manhã', afternoon: 'Tarde', evening: 'Noite' }, day: 'Dia',
    badge: 'Roteiro com IA', itin: 'Roteiro dia a dia', stay: 'Onde ficar', stayLead: 'Três áreas para se hospedar, cada uma com seu jeito:',
    hotels: 'Hotéis em {a} no {p}', tickets: 'Ingressos no GetYourGuide', build: 'Monte seu próprio roteiro com IA',
    buildTxt: 'Outra cidade, outras datas ou outro ritmo? Conte ao planejador o que você quer e receba um roteiro como este em segundos.',
    train: 'Planejar o trem para {c}',
    ess: 'Essenciais da viagem', essItems: ['Transfer do aeroporto', 'eSIM de dados', 'Ingressos para atrações', 'Guarda-volumes'],
    more: 'Mais roteiros', all: 'Todos os roteiros', crumbHome: 'Início', crumb: 'Roteiros', photo: 'Foto',
    note: 'Roteiro gerado com IA e revisado pela WoW Train. Confira os horários antes de ir. Os links para parceiros podem nos render uma comissão, sem custo para você.',
    title: (q) => `${cap(q)}: roteiro dia a dia, onde ficar e ingressos | WoW Train`,
    desc: (q, s) => `${cap(q)}: ${s} Plano dia a dia com manhã, tarde e noite, onde ficar e links de ingressos.`,
    hubTitle: 'Roteiros por cidade: planos dia a dia e onde ficar | WoW Train',
    hubDesc: 'Roteiros prontos para cidades da Europa, Japão, China e EUA: planos dia a dia, as melhores áreas para ficar e links de ingressos. Ou monte o seu com IA.',
    hubH1: 'Roteiros por cidade', hubLead: 'Planos dia a dia para as cidades mais visitadas, com onde ficar e onde comprar ingressos. Escolha um ou monte o seu com o planejador com IA.',
    meta: (d, z) => `${d} dias · ${z} áreas para ficar`, cardGo: 'Montar este roteiro', cardSee: 'Ler o roteiro completo', regEu: 'Europa', regAsia: 'Japão e China', regUsa: 'Estados Unidos'
  },
  ja: {
    code: 'JA', back: '← 探す', about: '会社概要', priv: 'プライバシー', terms: '利用規約',
    when: { morning: '午前', afternoon: '午後', evening: '夜' }, day: '',
    badge: 'AIが作る旅程', itin: '日別の旅程', stay: '泊まるエリア', stayLead: '拠点にしたい3つのエリア。それぞれ雰囲気が違います。',
    hotels: '{a}のホテルを{p}で探す', tickets: 'GetYourGuideでチケット', build: 'AIで自分の旅程を作る',
    buildTxt: '別の都市、日程、ペースで？ プランナーに希望を伝えれば、数秒でこのようなプランができます。',
    train: '{c}への列車を調べる',
    ess: '旅の必需品', essItems: ['空港送迎', 'データeSIM', '観光施設のチケット', '荷物預かり'],
    more: 'ほかの旅程', all: 'すべての旅程', crumbHome: 'ホーム', crumb: '旅程', photo: '写真',
    note: 'AIで作成し、WoW Trainが確認した旅程です。出かける前に営業時間をご確認ください。提携先へのリンクから、お客様の負担なく当サイトに手数料が入ることがあります。',
    title: (q) => `${q}：日別プラン・泊まるエリア・チケット | WoW Train`,
    desc: (q, s) => `${q}：${s} 午前・午後・夜の日別プラン、泊まるエリア、チケットのリンク。`,
    hubTitle: '都市別の旅程：日別プランと泊まるエリア | WoW Train',
    hubDesc: 'ヨーロッパ、日本、中国、アメリカの都市別旅程。日別プラン、おすすめの泊まるエリア、チケットのリンク。AIで自分のプランも作れます。',
    hubH1: '都市別の旅程', hubLead: '人気の都市の日別プランと、泊まるエリア、チケットの予約先。ひとつ選ぶか、AIプランナーで自分のプランを作りましょう。',
    meta: (d, z) => `${d}日間 ・ 泊まるエリア${z}か所`, cardGo: 'このプランを作る', cardSee: '旅程の全文を読む', regEu: 'ヨーロッパ', regAsia: '日本と中国', regUsa: 'アメリカ'
  },
  zh: {
    code: 'ZH', back: '← 发现', about: '关于', priv: '隐私', terms: '条款',
    when: { morning: '上午', afternoon: '下午', evening: '晚上' }, day: '',
    badge: 'AI 行程', itin: '每日行程', stay: '住在哪里', stayLead: '三个适合落脚的区域，各有特色：',
    hotels: '在 {p} 查看{a}的酒店', tickets: '在 GetYourGuide 买票', build: '用 AI 制定你自己的行程',
    buildTxt: '想换城市、日期或节奏？告诉规划器你的想法，几秒钟就能得到这样的行程。',
    train: '规划前往{c}的火车',
    ess: '旅行必备', essItems: ['机场接送', '流量eSIM', '景点门票', '行李寄存'],
    more: '更多行程', all: '全部行程', crumbHome: '首页', crumb: '行程', photo: '图片',
    note: '行程由 AI 生成，并经 WoW Train 审阅。出发前请核对开放时间。合作伙伴链接可能为我们带来佣金，不会增加你的费用。',
    title: (q) => `${q}：每日行程、住宿区域与门票 | WoW Train`,
    desc: (q, s) => `${q}：${s} 上午、下午、晚上的每日行程，住宿区域和门票链接。`,
    hubTitle: '城市行程：每日计划与住宿区域 | WoW Train',
    hubDesc: '欧洲、日本、中国和美国的现成城市行程：每日计划、最佳住宿区域和门票链接。也可以用 AI 制定你自己的行程。',
    hubH1: '城市行程', hubLead: '热门城市的每日计划，附住宿区域和订票入口。选一个，或用 AI 规划器制定你自己的行程。',
    meta: (d, z) => `${d}天 · ${z}个住宿区域`, cardGo: '制定这个行程', cardSee: '阅读完整行程', regEu: '欧洲', regAsia: '日本和中国', regUsa: '美国'
  }
};

// Textos GEO / búsqueda con IA (preguntas conversacionales, tabla y resumen citable) en los 8 idiomas
const GEO = {
  en: { q1: (c, n) => `What is the best route to see ${c} in ${n} days?`, q2: (c) => `Where should you stay in ${c} according to this itinerary?`, q3: (c) => `How do you get to ${c} by train from other cities?`,
    th: ['Day', 'Main area', 'Key attraction', 'Recommended area to sleep'], routesLead: (c) => `Train routes to and from ${c} on WoW Train:`, dayW: 'day',
    tldr: (h, th, ar, rc) => `${h} in short: ${th}. Recommended areas to sleep: ${ar}.${rc ? ` WoW Train lists ${rc} train routes to and from this city.` : ''}`, bridge: 'See the itinerary', foot: 'Itineraries' },
  es: { q1: (c, n) => `¿Cuál es la mejor ruta para ver ${c} en ${n} días?`, q2: (c) => `¿En qué barrio conviene dormir en ${c} según este itinerario?`, q3: (c) => `¿Cómo llegar a ${c} en tren desde otras ciudades?`,
    th: ['Día', 'Zona principal', 'Atracción clave', 'Barrio recomendado para dormir'], routesLead: (c) => `Rutas de tren desde y hacia ${c} en WoW Train:`, dayW: 'día',
    tldr: (h, th, ar, rc) => `${h} en resumen: ${th}. Barrios recomendados para dormir: ${ar}.${rc ? ` WoW Train reúne ${rc} rutas de tren desde y hacia esta ciudad.` : ''}`, bridge: 'Ver itinerario', foot: 'Itinerarios' },
  fr: { q1: (c, n) => `Quel est le meilleur itinéraire pour voir ${c} en ${n} jours ?`, q2: (c) => `Dans quel quartier dormir à ${c} selon cet itinéraire ?`, q3: (c) => `Comment rejoindre ${c} en train depuis d’autres villes ?`,
    th: ['Jour', 'Zone principale', 'Attraction clé', 'Quartier conseillé pour dormir'], routesLead: (c) => `Itinéraires en train depuis et vers ${c} sur WoW Train :`, dayW: 'jour',
    tldr: (h, th, ar, rc) => `${h} en bref : ${th}. Quartiers conseillés pour dormir : ${ar}.${rc ? ` WoW Train recense ${rc} itinéraires en train depuis et vers cette ville.` : ''}`, bridge: 'Voir l’itinéraire', foot: 'Itinéraires' },
  it: { q1: (c, n) => `Qual è il percorso migliore per vedere ${c} in ${n} giorni?`, q2: (c) => `In quale zona conviene dormire a ${c} secondo questo itinerario?`, q3: (c) => `Come arrivare a ${c} in treno da altre città?`,
    th: ['Giorno', 'Zona principale', 'Attrazione principale', 'Zona consigliata dove dormire'], routesLead: (c) => `Tratte in treno da e per ${c} su WoW Train:`, dayW: 'giorno',
    tldr: (h, th, ar, rc) => `${h} in sintesi: ${th}. Zone consigliate dove dormire: ${ar}.${rc ? ` WoW Train raccoglie ${rc} tratte in treno da e per questa città.` : ''}`, bridge: 'Vedi l’itinerario', foot: 'Itinerari' },
  de: { q1: (c, n) => `Was ist die beste Route, um ${c} in ${n} Tagen zu sehen?`, q2: (c) => `In welcher Gegend übernachtet man in ${c} laut diesem Reiseplan?`, q3: (c) => `Wie kommt man von anderen Städten mit dem Zug nach ${c}?`,
    th: ['Tag', 'Hauptgegend', 'Wichtigste Attraktion', 'Empfohlene Schlafgegend'], routesLead: (c) => `Zugverbindungen von und nach ${c} bei WoW Train:`, dayW: 'Tag',
    tldr: (h, th, ar, rc) => `${h} im Überblick: ${th}. Empfohlene Gegenden zum Übernachten: ${ar}.${rc ? ` WoW Train listet ${rc} Zugverbindungen von und nach dieser Stadt.` : ''}`, bridge: 'Reiseplan ansehen', foot: 'Reisepläne' },
  pt: { q1: (c, n) => `Qual é o melhor roteiro para conhecer ${c} em ${n} dias?`, q2: (c) => `Em que região vale a pena ficar em ${c} segundo este roteiro?`, q3: (c) => `Como chegar a ${c} de trem a partir de outras cidades?`,
    th: ['Dia', 'Região principal', 'Atração principal', 'Região recomendada para ficar'], routesLead: (c) => `Rotas de trem de e para ${c} na WoW Train:`, dayW: 'dia',
    tldr: (h, th, ar, rc) => `${h} em resumo: ${th}. Áreas recomendadas para ficar: ${ar}.${rc ? ` A WoW Train reúne ${rc} rotas de trem de e para esta cidade.` : ''}`, bridge: 'Ver roteiro', foot: 'Roteiros' },
  ja: { q1: (c, n) => `${c}を${n}日間で回るおすすめのルートは？`, q2: (c) => `この旅程では、${c}のどのエリアに泊まるのがおすすめ？`, q3: (c) => `他の都市から${c}へ電車で行くには？`,
    th: ['日', '主なエリア', 'おもな見どころ', 'おすすめの泊まるエリア'], routesLead: (c) => `WoW Trainで見る${c}発着の列車ルート：`, dayW: '',
    tldr: (h, th, ar, rc) => `${h}のまとめ：${th}。おすすめの泊まるエリア：${ar}。${rc ? `この都市発着の列車ルートはWoW Trainで${rc}件。` : ''}`, bridge: '旅程を見る', foot: '旅程' },
  zh: { q1: (c, n) => `${n}天游览${c}的最佳路线是什么？`, q2: (c) => `按照这个行程，住在${c}哪个区域比较好？`, q3: (c) => `如何从其他城市乘火车前往${c}？`,
    th: ['天', '主要区域', '核心景点', '推荐住宿区域'], routesLead: (c) => `WoW Train 上往返${c}的火车路线：`, dayW: '',
    tldr: (h, th, ar, rc) => `${h}概要：${th}。推荐住宿区域：${ar}。${rc ? `WoW Train 收录了往返这座城市的 ${rc} 条火车路线。` : ''}`, bridge: '查看行程', foot: '行程' }
};
const listJoin = (lg, a) => (lg === 'ja' || lg === 'zh' ? a.join('、') : a.join(', '));
const tldrDay = (lg, n, t) => lg === 'ja' ? `${n}日目 ${t}` : lg === 'zh' ? `第${n}天 ${t}` : `${GEO[lg].dayW} ${n} ${t}`;


// Nombres de región para los títulos clicables del índice (cada uno lleva a esa región de la portada)
const REGN = {
  en: { jp: 'Japan', cn: 'China' }, es: { jp: 'Japón', cn: 'China' }, fr: { jp: 'Japon', cn: 'Chine' }, it: { jp: 'Giappone', cn: 'Cina' },
  de: { jp: 'Japan', cn: 'China' }, pt: { jp: 'Japão', cn: 'China' }, ja: { jp: '日本', cn: '中国' }, zh: { jp: '日本', cn: '中国' }
};
const REG_HASH = { eu: '', jp: '#japan', cn: '#china', us: '#usa' };

const ESS_ICO = [
  '<path d="M5 17h14v-5l-2-6H7L5 12z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 11h.01"/><path d="M12 15h.01"/><path d="M10 13h4"/>',
  '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  '<rect width="16" height="14" x="4" y="6" rx="2"/><path d="M9 6V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/><path d="M8 22h.01"/><path d="M16 22h.01"/>'
];
const ESS_KEYS = ['kiwitaxi', 'yesim', 'tiqets', 'storage'];

const extraCss = `<style>
    .it-day { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px 22px; margin: 0 0 14px; }
    .it-day h3 { font-size: 18px; margin: 0 0 12px; } .it-day h3 span { color: var(--primary); margin-right: 8px; }
    .it-row { display: grid; grid-template-columns: 96px 1fr; gap: 12px; padding: 10px 0; border-top: 1px solid rgba(20,21,26,0.08); }
    .it-row:first-of-type { border-top: 0; }
    .it-when { font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); padding-top: 3px; }
    .it-act { font-weight: 700; } .it-note { color: var(--muted); font-size: 15px; margin-top: 2px; }
    .it-gyg { display: inline-block; margin-top: 8px; font-size: 13px; font-weight: 600; color: #c94600; border: 1.5px solid #f3b79c; border-radius: 10px; padding: 6px 12px; text-decoration: none; }
    .it-gyg:hover { border-color: #ff5b00; }
    .it-stays { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin: 14px 0 6px; }
    .it-stay { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
    .it-stay img { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; }
    .it-stay-b { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .it-stay-b strong { font-size: 18px; } .it-stay-b p { color: var(--muted); font-size: 15px; margin: 0; flex: 1; }
    .it-btn { display: inline-block; text-align: center; font-weight: 600; font-size: 14px; color: #003b95; border: 1.5px solid #003b95; border-radius: 12px; padding: 10px 12px; text-decoration: none; margin-top: 8px; background: #fff; }
    .it-btn:hover { box-shadow: 0 0 0 3px rgba(0,59,149,.12); } .it-btn[href*="trip-hotel"] { color: #2C61FE; border-color: #2C61FE; } .it-btn[href*="trip-hotel"]:hover { box-shadow: 0 0 0 3px rgba(44,97,254,.14); } .it-btn[href*="klook-hotel"] { color: #C2410C; border-color: #FF5B00; } .it-btn[href*="klook-hotel"]:hover { box-shadow: 0 0 0 3px rgba(255,91,0,.14); }
    .it-btn-red { color: var(--primary); border-color: var(--primary); } .it-btn-red:hover { box-shadow: 0 0 0 3px rgba(193,0,22,.12); }
    .it-cta { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px 22px; margin: 22px 0; }
    .it-cta p { color: var(--muted); margin: 4px 0 10px; }
    .it-ess { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin: 10px 0 18px; }
    .it-ess a { display: flex; align-items: center; gap: 10px; padding: 11px 14px; border: 1.5px solid #e3e5ec; border-radius: 12px; font-size: 14px; font-weight: 600; color: #1d2030; text-decoration: none; background: #fff; }
    .it-ess a:hover { border-color: var(--primary); color: var(--primary); } .it-ess svg { color: #E4575A; flex: 0 0 auto; }
    .it-hero { width: 100%; max-height: 380px; object-fit: cover; border-radius: 18px; display: block; margin: 8px 0 6px; }
    .it-credit { font-size: 12px; color: var(--muted); margin-bottom: 10px; } .it-credit a { color: inherit; }
    .it-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; margin: 16px 0; list-style: none; padding: 0; }
    .it-grid a { display: block; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; text-decoration: none; color: var(--text); font-weight: 700; }
    .it-grid a:hover { border-color: var(--primary); color: var(--primary); } .it-grid small { display: block; font-weight: 500; color: var(--muted); margin-top: 2px; }
    .it-hub { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; list-style: none; padding: 0; margin: 14px 0 26px; }
    .it-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; display: flex; flex-direction: column; overflow: hidden; transition: border-color .15s ease, box-shadow .15s ease; }
    .it-card:hover { border-color: rgba(193,0,22,.5); box-shadow: 0 10px 28px rgba(20,21,26,.10); }
    .it-card-main { display: flex; flex-direction: column; flex: 1; text-decoration: none; color: var(--text); }
    .it-card-img { display: block; aspect-ratio: 16/10; overflow: hidden; background: #efe6dc; }
    .it-card-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .35s ease; }
    .it-card:hover .it-card-img img { transform: scale(1.04); }
    .it-card-body { display: flex; flex-direction: column; gap: 3px; padding: 14px 16px 12px; }
    .it-card-body strong { font-size: 18px; letter-spacing: -.01em; }
    .it-card-body small { color: var(--muted); font-size: 14px; }
    .it-card-go { margin-top: 8px; font-size: 14px; font-weight: 700; color: var(--primary); }
    .it-card-see { padding: 10px 16px; border-top: 1px solid rgba(20,21,26,0.08); font-size: 13px; font-weight: 600; color: var(--muted); text-decoration: none; }
    .it-card-see:hover { color: var(--primary); }
    .it-card-main:focus-visible, .it-card-see:focus-visible { outline: 3px solid var(--primary); outline-offset: -3px; }
    @media (prefers-reduced-motion: reduce) { .it-card, .it-card-img img { transition: none; } .it-card:hover .it-card-img img { transform: none; } }
    .it-tldr { font-size: 17px; line-height: 1.55; margin: 6px 0 14px; padding: 14px 18px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; }
    .it-table { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; margin: 8px 0 18px; font-size: 15px; display: block; overflow-x: auto; }
    .it-table th, .it-table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid rgba(20,21,26,0.08); vertical-align: top; }
    .it-table th { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); background: rgba(20,21,26,0.03); }
    .it-table tbody tr:last-child td { border-bottom: 0; }
    .it-routes { list-style: none; padding: 0; margin: 8px 0 18px; display: flex; flex-wrap: wrap; gap: 8px; }
    .it-routes a { display: inline-block; padding: 8px 14px; border: 1.5px solid #e3e5ec; border-radius: 999px; background: #fff; font-size: 14px; font-weight: 600; color: #1d2030; text-decoration: none; }
    .it-routes a:hover { border-color: var(--primary); color: var(--primary); }
    html { scroll-behavior: smooth; }
    .it-reg { scroll-margin-top: 96px; }
    .it-regnav { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 4px; }
    .it-regnav a { display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border: 1.5px solid #e3e5ec; border-radius: 999px; background: #fff; font-size: 15px; font-weight: 600; color: #1d2030; text-decoration: none; transition: border-color .15s ease, color .15s ease; }
    .it-regnav a small { font-size: 12px; font-weight: 700; color: var(--muted); background: rgba(20,21,26,0.06); border-radius: 999px; padding: 1px 8px; }
    .it-regnav a:hover { border-color: var(--primary); color: var(--primary); }
    .it-regnav a:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .it-regnav a { transition: none; } }
    .it-top-cta { margin: 4px 0 14px; }
    .it-note-end { font-size: 12.5px; color: var(--muted); margin: 18px 0 8px; }
    @media (max-width: 560px) { .it-row { grid-template-columns: 1fr; gap: 2px; } }
  </style>`;

const ld = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`;
const org = { '@type': 'Organization', name: 'GLOSX', alternateName: 'WoW Train', '@id': `${SITE}/#organization`, url: `${SITE}/` };

const LANG_NAMES = { en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', de: 'Deutsch', pt: 'Português', ja: '日本語', zh: '简体中文' };
const urlOf = (slug, lg) => `${SITE}/itinerarios/${slug ? slug + '/' : ''}${lg === 'en' ? '' : lg + '/'}`;
const hl = (lg) => HREFLANG[lg] || lg;

// alt: { idioma: url } solo de los idiomas que existen para esta página
function shell({ lg, title, desc, url, alt, ogImage, jsonld, body }) {
  const l = L[lg], langs = LANGS.filter((x) => alt[x]);
  const dd = langs.map((x) => `<a class="lang-option${x === lg ? ' active' : ''}" href="${alt[x]}" onclick="itLang('${x}')">${LANG_NAMES[x]}</a>`).join('');
  const xdef = alt.en || alt[langs[0]];
  return `<!DOCTYPE html>
<html lang="${hl(lg)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${url}" />
${langs.map((x) => `  <link rel="alternate" hreflang="${hl(x)}" href="${alt[x]}" />`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${xdef}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />${ogImage ? `\n  <meta property="og:image" content="${esc(ogImage)}" />\n  <meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:image" content="${esc(ogImage)}" />` : '\n  <meta name="twitter:card" content="summary" />'}
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />

  <link rel="icon" type="image/png" href="/logo.png" />
  <link rel="preload" href="/assets/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link href="/assets/css/fonts.css?v=1" rel="stylesheet" />

  ${gaLoader}
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    try { if (/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) gtag('set', 'traffic_type', 'internal'); } catch (e) {}
    gtag('js', new Date());
    gtag('config', 'G-XPTSM1EJQJ');
    window.itClick = function (src) { try { gtag('event', 'ui_click', { source: src }); } catch (e) {} };
    window.itLang = function (l) { try { localStorage.setItem('glosx_lang', l); localStorage.setItem('glosx_lang_manual', '1'); } catch (e) {} };
  </script>

  ${jsonld.map(ld).join('\n  ')}

  ${css}
  ${extraCss}
</head>
<body>
  <nav>
    ${nav}
    <div class="nav-right">
      <div class="lang-wrapper"><button type="button" class="lang-btn" aria-label="Language" onclick="event.stopPropagation();this.nextElementSibling.classList.toggle('open');"><span>${l.code}</span><span style="font-size:10px;opacity:0.6">▾</span></button><div class="lang-dropdown">${dd}</div></div>
      <a href="${homeOf(lg)}#discover" class="nav-back">${l.back}</a>
    </div>
  </nav>

  <main>
${body}
  </main>

  ${FOOTER[lg]}
<script>
(function(){
  document.addEventListener('click', function(){
    document.querySelectorAll('.lang-dropdown.open').forEach(function(d){ d.classList.remove('open'); });
  });
})();
</script>
</body>
</html>
`;
}

async function getPhoto(plan) {
  const st = (plan.stays && plan.stays[0]) || null;
  if (!st) return null;
  try {
    const r = await fetch(`${API}/zone-image?q=${encodeURIComponent(st.area_en + ' ' + plan.city_en)}`);
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.url ? j : null;
  } catch (e) { return null; }
}
const cityFromQ = (lg, q, fb) => {
  const R = { es: /^(\d+ días en |Fin de semana en )/i, fr: /^(\d+ jours à |Week-end à )/i, it: /^(\d+ giorni a |Weekend a )/i, de: /^(\d+ Tage in |Wochenende in )/i, pt: /^(\d+ dias em |Fim de semana em )/i };
  if (lg === 'en') return fb;
  if (R[lg]) return q.replace(R[lg], '') || fb;
  if (lg === 'ja') return (q.match(/^(.*)で(\d+日間|週末)$/) || [])[1] || fb;
  if (lg === 'zh') return (q.match(/^(.*?)(\d+天|周末)$/) || [])[1] || fb;
  return fb;
};
const dayText = (lg, n) => (dayLbl[lg] ? dayLbl[lg](n) : `${L[lg].day} ${n}`);
const regOf = (x) => { const p = x.plans.en || Object.values(x.plans)[0]; const c = (p.country_en || '').toLowerCase(); return /japan/.test(c) ? 'jp' : /china/.test(c) ? 'cn' : /united states|usa|america/.test(c) ? 'us' : 'eu'; };


// Rutas de tren reales (páginas /rutas/) que salen o llegan a la ciudad del plan
const RUTAS_DIR = path.join(ROOT, 'rutas');
const RUTAS = fs.existsSync(RUTAS_DIR) ? fs.readdirSync(RUTAS_DIR).filter((d) => fs.existsSync(path.join(RUTAS_DIR, d, 'index.html'))) : [];
const citySlugOf = (planSlug) => { const m = planSlug.match(/^(?:\d+-days?-in-|weekend-in-)(.+)$/); return m ? m[1] : null; };
function routesFor(planSlug, lg) {
  const X = citySlugOf(planSlug); if (!X) return [];
  const out = [];
  for (const d of RUTAS) {
    const Xs = [X, X.replace(/-/g, '')];   // xi-an (slug del plan) = xian (slug de las rutas)
    if (!Xs.some((x) => d.startsWith(x + '-') || d.endsWith('-' + x))) continue;
    const rel = `${d}/${lg === 'en' ? '' : lg + '/'}`;
    const f = path.join(RUTAS_DIR, rel, 'index.html');
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    const text = m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
    if (text) out.push({ href: `/rutas/${rel}`, text });
  }
  return out;
}

async function build() {
  const r = await fetch(`${API}/plan-export`);
  const { plans } = await r.json();
  const items = [];
  for (const p of plans) {
    if (!p.plans || !Object.keys(p.plans).length) continue;
    const photo = await getPhoto(p.plans.en || Object.values(p.plans)[0]);
    items.push({ ...p, photo, langs: LANGS.filter((x) => p.plans[x]) });
  }
  const written = [];
  const altOf = (it) => { const a = {}; it.langs.forEach((x) => { a[x] = urlOf(it.slug, x); }); return a; };
  for (const it of items) {
    for (const lg of it.langs) {
      const plan = it.plans[lg], q = it.q[lg], l = L[lg];
      const url = urlOf(it.slug, lg), alt = altOf(it);
      const city = plan.city_en;
      const cityLabel = cityFromQ(lg, q, city);
      const planUrl = `${homeOf(lg)}?plan=${encodeURIComponent(q)}`;
      const days = plan.days.map((d) => {
        const rows = d.blocks.map((b) => {
          const gyg = b.bookable && b.search_en
            ? `<a class="it-gyg" href="${AFF}/getyourguide?q=${encodeURIComponent(new RegExp(city, 'i').test(b.search_en) ? b.search_en : b.search_en + ' ' + city)}&sub=${encodeURIComponent('itin-' + it.slug)}" target="_blank" rel="noopener sponsored" onclick="itClick('itin_gyg')">${l.tickets}</a>` : '';
          return `      <div class="it-row"><div class="it-when">${l.when[b.when] || ''}</div><div><div class="it-act">${esc(b.activity)}</div>${b.note ? `<div class="it-note">${esc(b.note)}</div>` : ''}${gyg}</div></div>`;
        }).join('\n');
        return `    <div class="it-day">\n      <h3><span>${dayText(lg, d.n)}</span>${esc(d.theme)}</h3>\n${rows}\n    </div>`;
      }).join('\n');
      const stays = (plan.stays || []).map((s) => {
        // 11-dic-2026: hoteles por región (Japón = Klook; Europa, EE. UU. y China = Trip.com), igual que el resto del sitio
        const jpH = /japan/i.test(plan.country_en || '');
        const bk = `${AFF}/${jpH ? 'klook-hotel' : 'trip-hotel'}?city=${encodeURIComponent(s.area_en + ', ' + city)}&sub=${encodeURIComponent('itin-' + it.slug + '-' + slugify(s.area_en))}`;
        return `      <div class="it-stay"><div class="it-stay-b"><strong>${esc(s.area)}</strong><p>${esc(s.why)}</p><a class="it-btn" href="${bk}" target="_blank" rel="noopener sponsored" onclick="itClick('${jpH ? 'itin_kl' : 'itin_tr'}')">${l.hotels.replace('{a}', esc(s.area)).replace('{p}', jpH ? 'Klook' : 'Trip.com')}</a></div></div>`;
      }).join('\n');
      const ess = l.essItems.map((t, i) => `<a href="${AFF}/${ESS_KEYS[i]}" target="_blank" rel="noopener sponsored" onclick="itClick('itin_${ESS_KEYS[i]}')"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ESS_ICO[i]}</svg>${t}</a>`).join('');
      const others = items.filter((x) => x.slug !== it.slug && x.plans[lg]).slice(0, 8).map((x) => `<li><a href="${urlOf(x.slug, lg)}">${esc(cap(x.q[lg]))}</a></li>`).join('');
      const h1 = cap(q);
      const desc = l.desc(q, plan.summary || plan.title).slice(0, 300);
      const photoHtml = it.photo ? `    <img class="it-hero" src="${esc(it.photo.url)}" alt="${esc(h1)}" width="940" height="650" loading="eager" />\n    <p class="it-credit">${l.photo}: <a href="${esc(it.photo.link || 'https://www.pexels.com')}" rel="noopener nofollow" target="_blank">${esc(it.photo.credit || 'Pexels')}</a> / Pexels</p>\n` : '';
      const g = GEO[lg], nDays = plan.days.length;
      const areas = (plan.stays || []).map((x) => x.area);
      const allRoutes = routesFor(it.slug, lg), rc = allRoutes.length;
      const tldr = g.tldr(h1, plan.days.map((d) => tldrDay(lg, d.n, d.theme)).join(lg === 'ja' || lg === 'zh' ? '、' : '; '), listJoin(lg, areas), rc);
      const stayFor = (d) => { const txt = d.blocks.map((b) => b.activity + ' ' + b.note).join(' ').toLowerCase(); const hit = (plan.stays || []).filter((x) => txt.includes(String(x.area).toLowerCase()) || txt.includes(String(x.area_en).toLowerCase())); return (hit.length ? hit : (plan.stays || [])).map((x) => x.area).join(' / '); };
      const keyAttr = (d) => { const b = d.blocks.find((x) => x.bookable) || d.blocks[0]; return b ? b.activity : ''; };
      const table = `    <table class="it-table">\n      <thead><tr>${g.th.map((t) => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>\n      <tbody>\n${plan.days.map((d) => `        <tr><td>${esc(dayText(lg, d.n))}</td><td>${esc(d.theme)}</td><td>${esc(keyAttr(d))}</td><td>${esc(stayFor(d))}</td></tr>`).join('\n')}\n      </tbody>\n    </table>`;
      const trainsHtml = rc ? `    <h2>${g.q3(cityLabel)}</h2>\n    <p>${g.routesLead(cityLabel)}</p>\n    <ul class="it-routes">${allRoutes.slice(0, 8).map((x) => `<li><a href="${x.href}">${esc(x.text)}</a></li>`).join('')}</ul>\n` : '';
      it.routeCount = it.routeCount || {}; it.routeCount[lg] = rc;
      const body = `    <p style="margin:0 0 6px;font-size:14px;"><a href="${homeOf(lg)}">${l.crumbHome}</a> › <a href="${urlOf('', lg)}">${l.crumb}</a></p>
    <span class="badge">${l.badge}</span>
    <h1>${esc(h1)}</h1>
    <p class="meta">${esc(plan.title)}${plan.summary ? ' — ' + esc(plan.summary) : ''}</p>
    <p class="it-tldr">${esc(tldr)}</p>
    <p class="it-top-cta"><a class="it-btn it-btn-red" href="${planUrl}" onclick="itLang('${lg}');itClick('itin_build_top')">${l.build} →</a></p>
${photoHtml}
    <h2>${esc(g.q1(cityLabel, nDays))}</h2>
${table}
${days}

    <h2>${esc(g.q2(cityLabel))}</h2>
    <p>${l.stayLead}</p>
    <div class="it-stays">
${stays}
    </div>

${trainsHtml}
    <div class="it-cta">
      <strong>${l.build}</strong>
      <p>${l.buildTxt}</p>
      <a class="it-btn it-btn-red" href="${planUrl}" onclick="itLang('${lg}');itClick('itin_build')">${l.build} →</a>
      <a class="it-btn" style="margin-left:6px" href="${homeOf(lg)}" onclick="itLang('${lg}');itClick('itin_train')">${l.train.replace('{c}', esc(cityLabel))}</a>
    </div>

    <h2>${l.ess}</h2>
    <div class="it-ess">${ess}</div>

    <h2>${l.more}</h2>
    <ul class="it-grid">${others}</ul>
    <p><a href="${urlOf('', lg)}">${l.all} →</a></p>
    <p class="it-note-end">${l.note}</p>`;
      const jsonld = [
        { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: desc, image: it.photo ? it.photo.url : undefined, inLanguage: hl(lg), author: { ...org, name: 'WoW Train' }, publisher: org, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: url },
        { '@context': 'https://schema.org', '@type': 'TouristTrip', name: h1, description: plan.summary || plan.title, inLanguage: hl(lg), touristType: 'Leisure', url,
          provider: { '@type': 'Organization', name: 'WoW Train', url: SITE + '/' },
          itinerary: { '@type': 'ItemList', itemListElement: plan.days.map((d, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'ItemList', name: `${dayText(lg, d.n)}: ${d.theme}`, itemListElement: d.blocks.map((b, j) => ({ '@type': 'ListItem', position: j + 1, item: { '@type': 'TouristAttraction', name: b.activity } })) } })) } },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: l.crumbHome, item: SITE + homeOf(lg) }, { '@type': 'ListItem', position: 2, name: l.crumb, item: urlOf('', lg) }, { '@type': 'ListItem', position: 3, name: h1, item: url }] }
      ];
      const html = shell({ lg, title: l.title(q), desc, url, alt, ogImage: it.photo && it.photo.url, jsonld, body });
      const dir = path.join(ROOT, 'itinerarios', it.slug, lg === 'en' ? '' : lg);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      written.push(url);
    }
  }
  // índices por idioma (solo con los planes que existen en ese idioma)
  const hubLangs = LANGS.filter((lg) => items.some((x) => x.plans[lg]));
  const hubAlt = {}; hubLangs.forEach((x) => { hubAlt[x] = urlOf('', x); });
  for (const lg of hubLangs) {
    const l = L[lg], url = urlOf('', lg), list = items.filter((x) => x.plans[lg]);
    const small = (u) => u ? u.replace(/&h=\d+/, '').replace(/&w=\d+/, '') + '&fit=crop&w=640&h=420' : '';
    const card = (x) => `<li class="it-card"><a class="it-card-main" href="${homeOf(lg)}?plan=${encodeURIComponent(x.q[lg])}" onclick="itLang('${lg}');itClick('itin_hub_card')">${x.photo ? `<span class="it-card-img"><img src="${esc(small(x.photo.url))}" alt="" width="640" height="420" loading="lazy" decoding="async" /></span>` : ''}<span class="it-card-body"><strong>${esc(cap(x.q[lg]))}</strong><small>${l.meta(x.plans[lg].days.length, (x.plans[lg].stays || []).length)}</small><span class="it-card-go">${l.cardGo} →</span></span></a><a class="it-card-see" href="${urlOf(x.slug, lg)}">${l.cardSee}</a></li>`;
    const REGIONS = [['eu', l.regEu], ['us', l.regUsa], ['jp', REGN[lg].jp], ['cn', REGN[lg].cn]].map(([k, name]) => ({ k, name, g: list.filter((x) => regOf(x) === k) })).filter((r) => r.g.length);
    const regNav = `<div class="it-regnav" role="navigation" aria-label="${esc(l.hubH1)}">${REGIONS.map((r) => `<a href="#reg-${r.k}" onclick="itClick('itin_regnav_${r.k}')">${r.name}<small>${r.g.length}</small></a>`).join('')}</div>`;
    const grid = REGIONS.map((r) => `<h2 class="it-reg" id="reg-${r.k}">${r.name}</h2>\n    <ul class="it-hub">${r.g.map(card).join('')}</ul>`).join('\n    ');
    const body = `    <p style="margin:0 0 6px;font-size:14px;"><a href="${homeOf(lg)}">${l.crumbHome}</a> › ${l.crumb}</p>
    <h1>${l.hubH1}</h1>
    <p class="lead">${l.hubLead}</p>
    <p class="it-top-cta"><a class="it-btn it-btn-red" href="${homeOf(lg)}#hoteles" onclick="itLang('${lg}');itClick('itin_hub_build_top')">${l.build} →</a></p>
    ${regNav}
    ${grid}
    <div class="it-cta"><strong>${l.build}</strong><p>${l.buildTxt}</p><a class="it-btn it-btn-red" href="${homeOf(lg)}#hoteles" onclick="itLang('${lg}');itClick('itin_hub_build')">${l.build} →</a></div>`;
    const jsonld = [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: l.hubH1, description: l.hubDesc, inLanguage: hl(lg), url },
      { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: urlOf(x.slug, lg), name: cap(x.q[lg]) })) },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: l.crumbHome, item: SITE + homeOf(lg) }, { '@type': 'ListItem', position: 2, name: l.crumb, item: url }] }
    ];
    const html = shell({ lg, title: l.hubTitle, desc: l.hubDesc, url, alt: hubAlt, ogImage: null, jsonld, body });
    const dir = path.join(ROOT, 'itinerarios', lg === 'en' ? '' : lg);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    written.push(url);
  }
  // sitemap.xml (idempotente)
  let sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const mk = (u, a) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n${LANGS.filter((x) => a[x]).map((x) => `    <xhtml:link rel="alternate" hreflang="${hl(x)}" href="${a[x]}" />`).join('\n')}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${a.en || a[Object.keys(a)[0]]}" />\n  </url>\n`;
  sm = sm.replace(/[ \t]*<url>\s*<loc>https:\/\/glosx\.app\/itinerarios\/[\s\S]*?<\/url>\n?/g, '');   // se regeneran todas con sus hreflang completos
  let add = '';
  const groups = [{ slug: '', alt: hubAlt, langs: hubLangs }].concat(items.map((x) => ({ slug: x.slug, alt: altOf(x), langs: x.langs })));
  for (const g of groups) for (const lg of g.langs) {
    const u = urlOf(g.slug, lg);
    if (!sm.includes(`<loc>${u}</loc>`)) add += mk(u, g.alt);
  }
  sm = sm.replace('</urlset>', add + '</urlset>'); fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sm);
  const data = {}; items.forEach((x) => { data[x.slug] = { q: x.q, langs: x.langs, city: citySlugOf(x.slug) }; });
  fs.mkdirSync(path.join(ROOT, 'scripts', 'data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'scripts', 'data', 'itinerarios.json'), JSON.stringify(data, null, 1));
  // frases y ciudades en los 8 idiomas para que el planificador reescriba el texto al cambiar de idioma (japan.js, entre las marcas)
  try {
    const jp = path.join(ROOT, 'assets', 'js', 'japan.js');
    const phrases = items.map((x) => LANGS_ORDER.map((l) => x.q[l] || ''));
    const cities = items.filter((x) => /^3-days-in-/.test(x.slug)).map((x) => LANGS_ORDER.map((l) => cityFromQ(l, x.q[l] || '', x.plans.en ? x.plans.en.city_en : '')));
    let js = fs.readFileSync(jp, 'utf8');
    const rep = `/*PLAN_PHRASES_START*/var PLAN_PHRASES = ${JSON.stringify(phrases)}, PLAN_CITIES = ${JSON.stringify(cities)};/*PLAN_PHRASES_END*/`;
    js = js.replace(/\/\*PLAN_PHRASES_START\*\/[\s\S]*?\/\*PLAN_PHRASES_END\*\//, () => rep);
    fs.writeFileSync(jp, js);
  } catch (e) { console.warn('frases del planificador:', e.message); }
  fs.writeFileSync(path.join(ROOT, 'scripts', 'itinerarios-urls.txt'), written.join('\n') + '\n');
  const per = {}; LANGS.forEach((x) => { per[x] = items.filter((i) => i.plans[x]).length; });
  console.log('itinerarios:', items.length, 'planes ·', written.length, 'páginas ·', JSON.stringify(per), '·', add ? 'sitemap regenerado' : 'sitemap sin cambios');
}
build().catch((e) => { console.error(e); process.exit(1); });
