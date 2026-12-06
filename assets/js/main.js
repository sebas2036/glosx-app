
    // ── Config ─────────────────────────────────────────────────────────────
    const PROXY_BASE = 'https://voxa-production-dc15.up.railway.app/affiliate';

    // ── FAQ toggle ─────────────────────────────────────────────────────────
    function toggleFaq(el) { el.classList.toggle('open'); }

    // ── Glassmorphism Calendar ─────────────────────────────────────────────
    let calDate = new Date();
    let calSelected = new Date();

    const MONTH_NAMES = {
      en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
      es: ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],
      fr: ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'],
      de: ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],
      it: ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'],
      pt: ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],
    };
    const DAY_NAMES = {
      en: ['Mo','Tu','We','Th','Fr','Sa','Su'],
      es: ['Lu','Ma','Mi','Ju','Vi','Sá','Do'],
      fr: ['Lu','Ma','Me','Je','Ve','Sa','Di'],
      de: ['Mo','Di','Mi','Do','Fr','Sa','So'],
      it: ['Lu','Ma','Me','Gi','Ve','Sa','Do'],
      pt: ['Se','Te','Qu','Qu','Se','Sá','Do'],
    };

    function renderCal() {
      const lang = document.documentElement.lang || 'en';
      const months = MONTH_NAMES[lang] || MONTH_NAMES.en;
      const days   = DAY_NAMES[lang]   || DAY_NAMES.en;
      const today  = new Date(); today.setHours(0,0,0,0);
      const y = calDate.getFullYear(), m = calDate.getMonth();
      const first = new Date(y, m, 1).getDay(); // 0=Sun
      const startOffset = (first === 0) ? 6 : first - 1; // Monday start
      const daysInMonth = new Date(y, m+1, 0).getDate();

      let html = `
        <div class="cal-header">
          <button class="cal-nav" onclick="calPrev(event)">‹</button>
          <div class="cal-title">${months[m]} ${y}</div>
          <button class="cal-nav" onclick="calNext(event)">›</button>
        </div>
        <div class="cal-weekdays">${days.map(d=>`<span>${d}</span>`).join('')}</div>
        <div class="cal-days">`;

      // Empty cells before first day
      for (let i = 0; i < startOffset; i++) {
        const prevDay = new Date(y, m, 0 - (startOffset - i - 1));
        html += `<div class="cal-day other-month">${prevDay.getDate()}</div>`;
      }
      // Days of month
      for (let d = 1; d <= daysInMonth; d++) {
        const dt = new Date(y, m, d); dt.setHours(0,0,0,0);
        const isToday    = dt.getTime() === today.getTime();
        const isSelected = calSelected && dt.getTime() === calSelected.getTime();
        const isPast     = dt < today;
        let cls = 'cal-day';
        if (isSelected) cls += ' selected';
        else if (isToday) cls += ' today';
        if (isPast) cls += ' disabled';
        const onclick = isPast ? '' : `onclick="calSelect(${y},${m},${d},event)"`;
        html += `<div class="${cls}" ${onclick}>${d}</div>`;
      }
      html += `</div>`;

      let popup = document.getElementById('calPopup');
      if (!popup) {
        popup = document.createElement('div');
        popup.id = 'calPopup';
        popup.className = 'cal-popup';
        document.body.appendChild(popup);
      }
      popup.innerHTML = html;
    }

    function positionCal() {
      const popup = document.getElementById('calPopup');
      const field = document.querySelector('[onclick*="toggleCal"]');
      if (!popup || !field) return;
      const r = field.getBoundingClientRect();
      const w = 300;
      let left = r.left + window.scrollX + r.width / 2 - w / 2;
      left = Math.max(12, Math.min(left, document.documentElement.clientWidth - w - 12));
      popup.style.left = left + 'px';
      popup.style.top = (r.bottom + window.scrollY + 12) + 'px';
    }

    function toggleCal(e) {
      e.stopPropagation();
      const popup = document.getElementById('calPopup') || (() => { renderCal(); return document.getElementById('calPopup'); })();
      renderCal();
      popup.classList.toggle('open');
      if (popup.classList.contains('open')) positionCal();
    }

    // Reposicionar el calendario si está abierto al hacer scroll/resize
    window.addEventListener('scroll', () => {
      const p = document.getElementById('calPopup');
      if (p && p.classList.contains('open')) positionCal();
    }, { passive: true });
    window.addEventListener('resize', () => {
      const p = document.getElementById('calPopup');
      if (p && p.classList.contains('open')) positionCal();
    });

    function calPrev(e) {
      e.stopPropagation();
      calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
      renderCal();
    }
    function calNext(e) {
      e.stopPropagation();
      calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1);
      renderCal();
    }
    function calSelect(y, m, d, e) {
      e.stopPropagation();
      calSelected = new Date(y, m, d);
      const pad = n => String(n).padStart(2,'0');
      const val = `${y}-${pad(m+1)}-${pad(d)}`;
      document.getElementById('date').value = val;
      const lang = document.documentElement.lang || 'en';
      const months = MONTH_NAMES[lang] || MONTH_NAMES.en;
      document.getElementById('dateDisplay').textContent = `${d} ${months[m]} ${y}`;
      document.getElementById('calPopup').classList.remove('open');
    }

    // Cerrar al clickear fuera
    document.addEventListener('click', () => {
      const p = document.getElementById('calPopup');
      if (p) p.classList.remove('open');
      // Ocultar miniaturas de chips abiertas en touch
      document.querySelectorAll('.country-chip.show-photo').forEach(c => c.classList.remove('show-photo'));
    });

    // Chips de países: tap revela/oculta la miniatura (touch). En desktop el
    // hover sigue funcionando; esto le da función al toque en móvil.
    document.querySelectorAll('.country-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = chip.classList.contains('show-photo');
        document.querySelectorAll('.country-chip.show-photo').forEach(c => c.classList.remove('show-photo'));
        if (!wasOpen) chip.classList.add('show-photo');
      });
    });

    // ── i18n — Multilenguaje ───────────────────────────────────────────────
    const TRANSLATIONS = {
      en: {
        nav_scenic: 'Scenic Trains', nav_discover: 'Discover together', nav_essentials: 'Travel Essentials', nav_features: 'Features', nav_download: 'Get started', nav_routes: 'Routes', nav_plan: 'Plan', nav_explore: 'Explore', chip_spain: 'Spain', chip_switzerland: 'Switzerland', chip_france: 'France', chip_germany: 'Germany', chip_italy: 'Italy', chip_belgium: 'Belgium', chip_netherlands: 'Netherlands', chip_austria: 'Austria', chip_uk: 'United Kingdom', chip_czechia: 'Czech Republic', chip_norway: 'Norway', chip_portugal: 'Portugal', chip_slovenia: 'Slovenia', chip_sweden: 'Sweden', chip_denmark: 'Denmark', chip_hungary: 'Hungary', ai_suggest_paris: 'Madrid to Paris', ai_suggest_mb: 'Madrid → Barcelona', ai_suggest_pl: 'Paris → London', ai_suggest_pb: 'Paris → Barcelona', ai_suggest_mv: 'Munich → Venice', ai_suggest_rv: 'Rome → Venice', ai_suggest_alps: 'Swiss Alps', ai_suggest_italy: '5 days Italy',
        partners_see_all: 'See all essentials →', region_europe: 'Europe', region_japan: 'Japan', nav_ai: 'AI Planner', scenic_board: 'Scenic Train Routes in Europe', ai_swap: 'Swap origin and destination', partner_hotels_city: 'Hotels by city →', partner_attractions: 'Attractions', partner_transfers: 'Transfers', partner_esim: 'eSIM', partner_insurance: 'Insurance', partner_luggage: 'Luggage', partner_hotels: 'Hotels',
        hero_badge: 'AI-Powered European Rail Planner',
        hero_h1: 'AI European Train Route Planner',
        hero_title1: 'Describe your trip.', hero_title2: 'We plan the trains.', tab_ai: 'AI planner', tab_roulette: 'Destination roulette', tab_countries: 'Routes by country', search_label: 'Your train trip', ben_klook_t: 'Bookings with Klook',ben_omio_t:'Bookings with Omio', ben_klook_d: 'Secure payment on their official platform.', ben_rt_t: 'Real-time data', ben_rt_d: 'Schedules and delays from official sources.', ben_free_t: 'Free, no account', ben_free_d: 'No subscription or hidden costs.', scenic_featured: 'Featured route', route_see: 'View itinerary', guides_label: 'Guides & inspiration', guides_title: 'Everything you need before boarding.', guides_lead: 'Practical advice for traveling Europe by train: mistakes to avoid, cheap tickets and passes.', guides_by: 'WoW Train team', guides_all: 'See all guides', features_banner: 'Made for those who travel with a backpack.', stop_arrival: 'Arrival', g1_tag: 'Travel Guide', g1_title: 'Europe Train Survival Guide: 5 Mistakes That Can Cost You Big', g2_tag: 'Budget Rail', g2_title: 'Cheap Train Tickets Europe 2026: How to Get the Best Deals', g3_tag: 'Rail Travel', g3_title: 'Eurail Pass vs Point-to-Point Tickets 2026: Which Saves You More?', route_classic_stops: 'Paris → Lyon → Turin → Milan · high-speed, ~7–8 h', route_alpine_stops: 'Zurich → Sargans → Innsbruck → Vienna · Railjet ÖBB/SBB', route_imperial_stops: 'Prague → Brno → Vienna → Budapest · Railjet / EuroCity',
        hero_subtitle: 'Tell us where you want to go — our AI builds the full itinerary, connects you to buy tickets, and finds hotels along the way.',
        hero_ai_cta: 'Plan my trip with AI →', hero_search_link: 'Already know your route? Search direct →',
        search_from: 'From', search_to: 'To', search_date: 'Date', search_btn: 'Search Tickets & Schedules →',
        stat_world: 'Europe & beyond', stat_free_val: 'Free', stat_free: 'No cost, forever', stat_realtime_val: 'Real-time', stat_realtime: 'Live departures 24/7', stat_noreg_val: 'No sign-up', stat_noreg: 'Open and search, no account',
        scenic_label: 'Iconic European routes', scenic_title1: 'Scenic train', scenic_title2: 'experiences.',
        scenic_lead: 'The most spectacular train journeys in Europe — book directly from here.',
        scenic_more: 'See more routes', scenic_less: 'See less',
        partners_label: 'Everything for your trip', partners_title1: 'Travel essentials', partners_title2: 'for Europe.',
        partners_lead: 'Curated services that complement your train journey.',
        vip_label: 'Trusted partners', vip_booking: 'Hotels & stays →', vip_tripadvisor: 'Tours & activities →', vip_klook_hotels: 'Choose your city →',
        disc_label: 'Community', disc_title1: "Let's discover", disc_title2: 'together.', disc_lead: "Towns and corners of Europe you'd only ever find by train — shared by travelers, for travelers.", disc_cta_title: 'Today we\'re going to…?', disc_cta_text: 'Spin a real city pair. The itinerary builds itself.', disc_cta_btn: 'Spin the wheel', disc_cta_again: 'Pick again', disc_cta_this: 'I\'ll take it',
        hoy_seo_cta: 'Destination roulette', hoy_h1: 'Today we\'re going to…?', hoy_lead: 'Spin a real European city pair. The train itinerary builds itself — then book that ticket.', hoy_body: 'Every result is a documented WoW Train route, not a random city. Open the pair, see the legs, and continue to Omio for times and tickets. Free, no account.', hoy_faq1_q: 'Is the destination random?', hoy_faq1_a: 'It is random among real city pairs we already publish as train guides. If it cannot be booked as a rail trip, it does not appear.', hoy_faq2_q: 'Do I have to keep the result?', hoy_faq2_a: 'No. Spin again, type a pair in the planner, or open a route guide. The wheel is for when you cannot decide.', hoy_faq3_q: 'Where do I buy the ticket?', hoy_faq3_a: 'On Omio, via our official partner link. WoW Train does not charge you extra.', hoy_more: 'More train routes', hoy_home: 'Back to the planner',
        p_klook_title: 'City Passes', p_klook_desc: 'Madrid, Barcelona, Paris, Rome, London, Berlin — unlimited transit and skip-the-line entry to top attractions.', p_klook_cta: 'Browse passes →',
        p_kiwi_title: 'Airport Transfers', p_kiwi_desc: 'Private taxi from any major European airport straight to your hotel or station. Fixed price, no surprises.', p_kiwi_cta: 'Book transfer →',
        p_yesim_title: 'eSIM Europe', p_yesim_desc: 'Stay connected across 30+ European countries from €4.90. Activate instantly on your phone — no SIM swap.', p_yesim_cta: 'Activate eSIM →',
        p_tiqets_title: 'Attraction Tickets', p_tiqets_desc: 'Skip-the-line entry to Sagrada Familia, Colosseum, Louvre, Eiffel Tower and 6,000+ attractions across Europe.', p_tiqets_cta: 'Browse tickets →',
        p_storage_title: 'Luggage Storage', p_storage_desc: 'Safe luggage storage in 1,000+ locations across European cities. Drop your bags from €5 and explore freely.', p_storage_cta: 'Find storage →',
        p_car_title: 'Car Rental', p_car_cta: 'Rent a car →', p_insurance_title: 'Travel Insurance', p_insurance_cta: 'Get covered →',
        features_label: 'Why WoW Train', features_title1: 'Built for travelers', features_title2: 'who move fast.',
        features_lead: 'No subscriptions, no paywalls. Just real-time data and smart tools.',
        f1_title: 'Timetables for every route', f1_desc: 'First and last train, trains per day and journey time for each route, from open operator data. Live departures in Switzerland.',
        f2_title: 'Europe & beyond, one app', f2_desc: 'Spain, France, Germany, Switzerland, Italy and more — all in a single interface.',
        f3_title: 'Trains in Europe and Japan', f3_desc: 'Search trains between major cities in Europe and Japan and book your ticket on Omio or Klook.',
        f4_title: 'Zero Consulting Fees', f4_desc: 'Design complex multi-country European routes 100% free. No travel agent required.',
        f5_title: 'AI itinerary', f5_desc: 'Describe your trip and the AI plans each leg, with hotels and things to do at every stop.',
        f6_title: 'Unified Ecosystem', f6_desc: 'Train routes, eSIM and travel essentials — everything for your trip in one place.',
        dl_title: 'Start your journey now.',
        dl_subtitle: 'Search trains, browse scenic routes and book through verified partners — all from your browser, no app needed.',
        dl_web: 'Search trains now', dl_scenic: 'Explore scenic routes',
        ai_route_meta_train: '✦ Train from {from} to {to}',
        faq_label: 'Frequently asked questions', faq_title1: 'Everything you', faq_title2: 'need to know.',
        faq1_q: 'What is WoW Train?', faq1_a: 'An independent and free platform to design scenic train itineraries across Europe. No account, no subscription — just explore, plan and book through certified partners.',
        faq2_q: 'How do I book a ticket?', faq2_a: 'We connect you directly and transparently to official partners such as Omio. Search your route, click "Check schedules →" and complete the booking on the partner\'s secure platform.',
        faq3_q: 'How do I share my experience?', faq3_a: 'Use the interactive review form: write your WoW moment (max 140 characters), choose a star rating and hit Publish. Your review goes live in the cloud in real time.',
        faq4_q: 'Do you charge any fees?', faq4_a: '100% free for the user. WoW Train receives support from official partners without any extra cost to you. Transparent, independent and always on your side.',
        faq5_q: 'Is my data private?', faq5_a: 'No account is required. We use essential cookies and anonymous Google Analytics to understand traffic — see our Privacy Policy and Cookie Policy. We do not sell personal data.',
        more_countries: 'More countries', footer_blog: 'Blog', footer_about: 'About', footer_privacy: 'Privacy Policy', footer_cookies: 'Cookie Policy', footer_imprint: 'Legal Notice', footer_support: 'Support', footer_terms: 'Terms of Use', footer_contact: 'Contact',
        modal_copy_btn: 'Copy itinerary',
        cookie_text: 'We use essential cookies for site functionality and anonymous analytics to improve your experience.', cookie_accept: 'Accept', cookie_decline: 'Decline', explore_show_all: 'Show all routes', explore_show_fewer: 'Show fewer routes',
        footer_copy: '© 2026 GLOSX — All rights reserved.',
        footer_disclaimer: 'WoW Train is an independent travel platform. Bookings are processed through certified partners such as Omio and Klook under their own terms; we are not a party to those transactions. We may receive a commission from qualifying purchases at no extra cost to you.',
        scenic_book: 'Book now', preview_label: 'See it in action', preview_title1: 'Designed for', preview_title2: 'real travelers.', preview_lead: 'GPS detection, real-time schedules, scenic routes and a built-in translator — all in your pocket.', ss_home: 'Choose your country', ss_board: 'Departure board', ss_live: 'Live departures',
        stats_prose: 'Book trains in <strong>30 countries</strong> with Omio — any connection, with the search already loaded. <strong>4,500+ connections</strong> between <strong>165 cities</strong> — free, no signup.', stat_live: 'Browsing now',
        trust_data: 'AI-planned trips across major European rail networks',
        trust_b1: 'AI-generated itineraries', trust_b2: 'Booking via verified partners', trust_b3: 'No sign-up needed', trust_b4: 'Free to use', trust_klook: 'Bookings processed officially by Klook',trust_omio:'Bookings processed officially by Omio',
        ai_demo_badge: 'Example · each card is one ticket (city → city)',
        nav_adventure: 'Plan your Adventure',
        adv_label: 'Plan your adventure', adv_title1: 'Build your own', adv_title2: 'adventure.',
        adv_lead: 'Pick a journey archetype and we\'ll trace the logical chain of real trains that carries you city to city — every connection, a scene.',
        route_classic: 'Classic Route (France–Italy)', route_alpine: 'Alpine Route (Switzerland–Austria)', route_imperial: 'Imperial Route (Central Europe)',
        tl_empty: 'Tap a route to unfold its timeline.', wt_close_aria: 'Close route',
        disc_cta_title: 'Today we\'re going to…?',
        reviews_label: 'Wagon Stories', reviews_title1: 'Voices from', reviews_title2: 'the journey.',
        reviews_lead: 'What they really remember isn\'t the destination — it\'s the moment the train changed everything.', reviews_disclaimer: 'The cards below are illustrative examples. Share your real WoW moment below — it goes live after a quick review.',
        wt_momento: 'WoW Moment:',
        rv1_route: 'Paris ➔ Milan · Classic Route', rv1_body: 'Pure comfort. I crossed the Alps with a hot coffee and my laptop open — arrived in Milan rested, not wrecked like after a flight.',
        rv2_route: 'Zurich ➔ Vienna · Alpine Route', rv2_body: 'Zero stress. One ticket, connections that just lined up, and none of the endless security lines. I sat down and simply enjoyed it.',
        rv3_route: 'Prague ➔ Budapest · Imperial Route', rv3_body: 'The scenery. The Danube appeared around a bend at sunset and the whole carriage went silent. No airplane window gives you that.',
        rv_ph_name: 'Name, Country', rv_ph_route: 'Your train route', rv_ph_body: 'Your WoW train moment...', rv_publish: 'Publish', rv_ok: 'Thanks! Pending review.', rv_error_empty: 'Fill in your name and comment.', rv_chars_label: 'characters remaining',
        ai_label: 'AI Route Planner', ai_title1: 'Describe your', ai_title2: 'dream journey.',
        ai_subtitle: 'From simple city-to-city to complex multi-day adventures — our AI plans the perfect train route.',
        ai_generate: 'Generate Itinerary', ai_reset: '↺ Create another route', ai_restore: 'View my last route →', ai_buy_ticket: 'View times & book ticket →', ai_view_options: 'View options →',
        ai_input_ph: 'Train from Zurich to Milan', ai_suggest_label: 'Popular pairs:',
        ai_plan_hotels: 'Featured stay per stop', ai_hotel_budget_alt: 'See budget options in {city} →', ai_plan_copy: 'Copy itinerary', ai_plan_copied: 'Copied', ai_hotel_link: 'Find hotels →', ai_hotel_price: 'See current price →', ai_kiwi_cta: 'Book a private transfer in', ai_stop_label: 'STOP', ai_budget_label: 'Estimated Trip Budget', ai_budget_trains: 'Trains (this route)', ai_budget_daily: 'Hostel + food, per day', ai_budget_disclaimer: 'Estimates only, based on public budget-travel averages — actual prices vary by provider, season and booking date. Always confirm final pricing before purchasing.', ai_high_demand: "We're experiencing high demand right now — please try again in a bit, or pick one of the popular routes above.", ai_trust_note: 'Secure booking via our official Klook partnership',ai_trust_note_omio:'Secure booking via our official Omio partnership', ai_multileg_note: 'This trip has {n} legs — book each one separately, just like any multi-country train journey.', ai_tramo_modal_title: 'WoW Train', ai_tramo_modal_body: "We're looking up schedules for this leg. Pick the train you like in the Omio tab that just opened, then come back here to move on.", ai_tramo_modal_btn: "I picked this one → next leg", ai_tramo_final_title: '🎉 Itinerary complete!', ai_tramo_final_body: 'All your legs are set up in the other tab. Finish the secure checkout on Omio for each leg to get your tickets. Have a great trip!', ai_tramo_final_btn: 'Close', discover_1_country: 'Austria · Hidden gem', discover_1_route: 'Train to Hallstatt + lake ferry', discover_1_season: 'Best: May–Sep · ~3h 30 from Salzburg', discover_1_tip: 'A fairytale village on a glassy alpine lake. The train drops you on the far shore and a little ferry glides you across — arriving by car never feels this magical.', discover_2_country: 'Slovenia · Hidden gem', discover_2_route: 'Via Ljubljana · Bohinj Railway', discover_2_season: 'Best: Jun–Sep · island church & castle', discover_2_tip: 'An island church on an emerald lake under a clifftop castle. Two stations, one secret — pick the right one and the train drops you by the water.', discover_3_country: 'Switzerland · Hidden gem', discover_3_route: 'Via Interlaken · Berner Oberland Bahn', discover_3_season: 'Best: Jun–Oct · 72 waterfalls flowing', discover_3_tip: 'A valley of 72 waterfalls beneath sheer cliffs. No direct line — change at Interlaken onto a mountain railway that\'s half the magic.', discover_4_country: 'France · Hidden gem', discover_4_route: 'Direct TGV from Paris (~2h20)', discover_4_season: 'Best: Dec markets & spring flowers', discover_4_tip: 'The "Little Venice" of Alsace — half-timbered houses and flower-lined canals, a short walk from a direct TGV station.', discover_5_country: 'Germany → Italy', discover_5_route: 'EuroCity over the Brenner Pass', discover_5_season: '~7h · Alps, Tyrol & the Adige valley', discover_5_tip: 'One of Europe\'s most scenic rides — from Bavaria over the Alps, down through vineyards to the edge of the Venetian lagoon.', discover_6_country: 'France → Italy', discover_6_route: 'TGV / Frecciarossa · Fréjus tunnel', discover_6_season: 'Crossing the Alps · France to Piedmont', discover_6_tip: 'From Lyon\'s riverside to baroque Turin, threading the Maurienne valley and the historic Alpine tunnel into Italy.', discover_7_country: 'France → Spain', discover_7_route: 'Direct TGV high-speed', discover_7_season: '~6h 30 · city centre to city centre', discover_7_tip: 'One train from Paris through the south of France and the Pyrenees, straight into the heart of Barcelona.', discover_8_country: 'France → Netherlands', discover_8_route: 'Eurostar direct · via Brussels', discover_8_season: '~3h 20 · several departures a day', discover_8_tip: 'From the cafés of Paris to the canals of Amsterdam in a single high-speed hop — easily beating the plane door to door.', discover_watch: '▶ Video + guide', rv4_route: 'La Spezia → Vernazza · Cinque Terre', rv4_body: 'Five villages in one afternoon, hopping on and off the little coastal train. By car it would\'ve been a parking nightmare.', rv5_route: 'Interlaken → Lauterbrunnen · Alps', rv5_body: 'The train hugged the mountainside and a valley of waterfalls opened up below. I actually gasped out loud.', rv6_route: 'Madrid → Barcelona · AVE', rv6_body: 'From the centre of Madrid to the heart of Barcelona in 2h30, faster than flying once you count the airport. Game changer.', rv7_route: 'Vienna → Venice · Night train', rv7_body: 'Fell asleep in Vienna, woke up to the lagoon in Venice. Saved a hotel night and arrived with the whole day ahead.', rv8_route: 'Porto → Pocinho · Douro Valley', rv8_body: 'The line follows the river through terraced vineyards. One of the most beautiful train rides I\'ve ever taken, and barely any tourists.', explore_routes_title: 'Explore European train routes', explore_routes_sub: 'Schedules, prices and tips for popular rail journeys across Europe.', ios_install_title: 'Install WoW Train', ios_install_text: 'Tap the Share icon, then "Add to Home Screen".', ios_install_dismiss: 'Dismiss', pwa_install_title: 'Install WoW Train', pwa_install_text: 'Add it to your home screen for quick access, no app-store download needed.', pwa_install_cta: 'Install',
        popular_routes_label: '★ Popular routes · book instantly',
      },
      es: {
        nav_scenic: 'Trenes panorámicos', nav_discover: 'Descubramos juntos', nav_essentials: 'Esenciales de viaje', nav_features: 'Características', nav_download: 'Empezar', nav_routes: 'Rutas', nav_plan: 'Planificar', nav_explore: 'Explorar', chip_spain: 'España', chip_switzerland: 'Suiza', chip_france: 'Francia', chip_germany: 'Alemania', chip_italy: 'Italia', chip_belgium: 'Bélgica', chip_netherlands: 'Países Bajos', chip_austria: 'Austria', chip_uk: 'Reino Unido', chip_czechia: 'Chequia', chip_norway: 'Noruega', chip_portugal: 'Portugal', chip_slovenia: 'Eslovenia', chip_sweden: 'Suecia', chip_denmark: 'Dinamarca', chip_hungary: 'Hungría', ai_suggest_paris: 'Madrid a París', ai_suggest_mb: 'Madrid → Barcelona', ai_suggest_pl: 'París → Londres', ai_suggest_pb: 'París → Barcelona', ai_suggest_mv: 'Múnich → Venecia', ai_suggest_rv: 'Roma → Venecia', ai_suggest_alps: 'Alpes suizos', ai_suggest_italy: '5 días Italia',
        partners_see_all: 'Ver todos los esenciales →', region_europe: 'Europa', region_japan: 'Japón', nav_ai: 'Planificador IA', scenic_board: 'Rutas panorámicas en Europa', ai_swap: 'Invertir origen y destino', partner_hotels_city: 'Hoteles por ciudad →', partner_attractions: 'Atracciones', partner_transfers: 'Traslados', partner_esim: 'eSIM', partner_insurance: 'Seguro', partner_luggage: 'Equipaje', partner_hotels: 'Hoteles',
        hero_badge: 'Planificador IA de trenes europeos',
        hero_h1: 'Planificador IA de trenes por Europa',
        hero_title1: 'Describe tu viaje.', hero_title2: 'Nosotros planificamos.', tab_ai: 'Planificador IA', tab_roulette: 'Ruleta de destinos', tab_countries: 'Rutas por país', search_label: 'Tu viaje en tren', ben_klook_t: 'Reservas con Klook',ben_omio_t:'Reservas con Omio', ben_klook_d: 'Pago seguro en su plataforma oficial.', ben_rt_t: 'Datos en tiempo real', ben_rt_d: 'Horarios y retrasos de fuentes oficiales.', ben_free_t: 'Gratis y sin cuenta', ben_free_d: 'Sin suscripción ni costos ocultos.', scenic_featured: 'Ruta destacada', route_see: 'Ver itinerario', guides_label: 'Guías e inspiración', guides_title: 'Todo lo que necesitas antes de subir al tren.', guides_lead: 'Consejos prácticos para viajar en tren por Europa: errores a evitar, billetes baratos y pases.', guides_by: 'Equipo WoW Train', guides_all: 'Ver todas las guías', features_banner: 'Pensado para quien viaja con la mochila al hombro.', stop_arrival: 'Llegada', g1_tag: 'Guía de Viaje', g1_title: 'Guía de supervivencia en tren por Europa: 5 errores que te pueden costar caro', g2_tag: 'Viaje económico', g2_title: 'Billetes de tren baratos en Europa 2026: cómo conseguir las mejores ofertas', g3_tag: 'Viajes en tren', g3_title: 'Pase Eurail vs. billetes punto a punto 2026: ¿qué te ahorra más?', route_classic_stops: 'París → Lyon → Turín → Milán · alta velocidad, ~7–8 h', route_alpine_stops: 'Zúrich → Sargans → Innsbruck → Viena · Railjet ÖBB/SBB', route_imperial_stops: 'Praga → Brno → Viena → Budapest · Railjet / EuroCity',
        hero_subtitle: 'Cuéntanos a dónde quieres ir — nuestra IA arma el itinerario completo, te conecta para comprar los billetes vía Omio y encuentra hoteles en cada parada.',
        hero_ai_cta: 'Planifica mi viaje con IA →', hero_search_link: '¿Ya sabes tu ruta? Busca directo →',
        search_from: 'Desde', search_to: 'Hasta', search_date: 'Fecha', search_btn: 'Buscar billetes y horarios →',
        stat_world: 'Europa y el mundo', stat_free_val: 'Gratis', stat_free: 'Sin costo, para siempre', stat_realtime_val: 'Tiempo real', stat_realtime: 'Salidas en vivo 24/7', stat_noreg_val: 'Sin registro', stat_noreg: 'Abre y busca, sin cuenta',
        scenic_label: 'Rutas europeas icónicas', scenic_title1: 'Experiencias en', scenic_title2: 'tren panorámico.',
        scenic_lead: 'Los viajes en tren más espectaculares de Europa — reserva directo desde aquí.',
        scenic_more: 'Ver más rutas', scenic_less: 'Ver menos',
        partners_label: 'Todo para tu viaje', partners_title1: 'Esenciales de viaje', partners_title2: 'para Europa.',
        partners_lead: 'Servicios seleccionados que complementan tu viaje en tren.',
        vip_label: 'Partners de confianza', vip_booking: 'Hoteles y alojamiento →', vip_tripadvisor: 'Tours y actividades →', vip_klook_hotels: 'Elige tu ciudad →',
        disc_label: 'Comunidad', disc_title1: 'Descubramos', disc_title2: 'juntos.', disc_lead: 'Pueblos y rincones de Europa que solo encuentras en tren — compartidos por viajeros, para viajeros.', disc_cta_title: '¿Hoy nos vamos a…?', disc_cta_text: 'Gira la ruleta: un par real y el itinerario se arma solo.', disc_cta_btn: 'Gira la ruleta', disc_cta_again: 'Elige otra', disc_cta_this: 'Me quedo',
        hoy_seo_cta: 'Ruleta de destinos', hoy_h1: '¿Hoy nos vamos a…?', hoy_lead: 'Gira un par real de ciudades europeas. El itinerario de tren se arma solo — y puedes reservar ese billete.', hoy_body: 'Cada resultado es una ruta documentada de WoW Train, no una ciudad al azar. Abre el par, mira los tramos y sigue a Omio para horarios y billetes. Gratis, sin cuenta.', hoy_faq1_q: '¿El destino es al azar?', hoy_faq1_a: 'Al azar entre pares reales que ya publicamos como guías de tren. Si no se puede reservar como viaje en tren, no sale.', hoy_faq2_q: '¿Tengo que quedarme con el resultado?', hoy_faq2_a: 'No. Vuelve a girar, escribe un par en el planificador o abre una guía. La ruleta es para cuando no te decides.', hoy_faq3_q: '¿Dónde compro el billete?', hoy_faq3_a: 'En Omio, con nuestro enlace de socio oficial. WoW Train no te cobra de más.', hoy_more: 'Más rutas de tren', hoy_home: 'Volver al planificador',
        p_klook_title: 'Pases de ciudad', p_klook_desc: 'Madrid, Barcelona, París, Roma, Londres, Berlín — transporte ilimitado y entrada sin filas a las principales atracciones.', p_klook_cta: 'Ver pases →',
        p_kiwi_title: 'Traslados aeropuerto', p_kiwi_desc: 'Taxi privado desde cualquier aeropuerto europeo hasta tu hotel o estación. Precio fijo, sin sorpresas.', p_kiwi_cta: 'Reservar traslado →',
        p_yesim_title: 'eSIM Europa', p_yesim_desc: 'Conéctate en más de 30 países europeos desde €4.90. Activación instantánea en tu teléfono — sin cambiar la SIM.', p_yesim_cta: 'Activar eSIM →',
        p_tiqets_title: 'Entradas a atracciones', p_tiqets_desc: 'Entrada sin filas a Sagrada Familia, Coliseo, Louvre, Torre Eiffel y más de 6.000 atracciones en Europa.', p_tiqets_cta: 'Ver entradas →',
        p_storage_title: 'Guardar equipaje', p_storage_desc: 'Custodia segura de equipaje en más de 1.000 puntos en ciudades europeas. Deja tus maletas desde €5 y explora libremente.', p_storage_cta: 'Buscar custodia →',
        p_car_title: 'Alquiler de autos', p_car_cta: 'Alquilar auto →', p_insurance_title: 'Seguro de viaje', p_insurance_cta: 'Asegúrate →',
        features_label: 'Por qué WoW Train', features_title1: 'Hecho para viajeros', features_title2: 'que se mueven rápido.',
        features_lead: 'Sin suscripciones, sin paywalls. Solo datos en tiempo real y herramientas inteligentes.',
        f1_title: 'Horarios de cada ruta', f1_desc: 'Primer y último tren, trenes por día y duración de cada ruta, con datos abiertos de los operadores. En Suiza, salidas en vivo.',
        f2_title: 'Tu tren, tu mundo', f2_desc: 'España, Francia, Alemania, Suiza, Italia y más — todo en una sola interfaz.',
        f3_title: 'Trenes en Europa y Japón', f3_desc: 'Busca trenes entre las principales ciudades de Europa y Japón y compra el billete en Omio o Klook.',
        f4_title: 'Sin costos de consultoría', f4_desc: 'Diseña rutas complejas por Europa con múltiples países, 100% gratis. Ganamos una comisión de Omio y Klook cuando reservas a través nuestro, sin costo adicional para ti.',
        f5_title: 'Itinerario con IA', f5_desc: 'Escribe tu viaje y la IA arma cada tramo, con hoteles y cosas que hacer en cada parada.',
        f6_title: 'Ecosistema unificado', f6_desc: 'Rutas de tren, eSIM y esenciales de viaje — todo para tu viaje en un solo lugar.',
        dl_title: 'Empieza tu viaje ahora.',
        dl_subtitle: 'Busca trenes, explora rutas panorámicas y reserva con partners verificados — todo desde tu navegador, sin instalar nada.',
        dl_web: 'Buscar trenes ahora', dl_scenic: 'Explorar rutas panorámicas',
        ai_route_meta_train: '✦ Tren de {from} a {to}',
        faq_label: 'Preguntas frecuentes', faq_title1: 'Todo lo que', faq_title2: 'necesitas saber.',
        faq1_q: '¿Qué es WoW Train?', faq1_a: 'Una plataforma independiente y gratuita para diseñar itinerarios escénicos en tren por Europa. Sin cuenta, sin suscripción — explora, planifica y reserva a través de socios certificados.',
        faq2_q: '¿Cómo reservo un billete?', faq2_a: 'Te conectamos de forma directa y transparente con socios oficiales como Omio y Klook. Busca tu ruta, haz clic en "Ver horarios →" y completa la reserva en la plataforma segura de Klook.',
        faq3_q: '¿Cómo publico mi experiencia?', faq3_a: 'Usa el formulario interactivo: escribe tu momento WoW (máx. 140 caracteres), elige tu puntuación con estrellas y presiona Publicar. Tu reseña se publica en la nube en tiempo real.',
        faq4_q: '¿Cobran comisiones?', faq4_a: '100% gratis para el usuario. WoW Train recibe una comisión de socios oficiales como Omio y Klook cuando reservas, sin costo adicional para ti. Transparente, independiente y siempre de tu lado.',
        faq5_q: '¿Son privados mis datos?', faq5_a: 'No hace falta cuenta. Usamos cookies esenciales y Google Analytics anónimo para entender el tráfico — ver la Política de privacidad y la Política de cookies. No vendemos datos personales.',
        more_countries: 'Más países', footer_blog: 'Blog', footer_about: 'Sobre nosotros', footer_privacy: 'Política de privacidad', footer_cookies: 'Política de cookies', footer_imprint: 'Aviso legal', footer_support: 'Soporte', footer_terms: 'Términos de uso', footer_contact: 'Contacto',
        modal_copy_btn: 'Copiar itinerario',
        cookie_text: 'Usamos cookies esenciales para el funcionamiento del sitio y analíticas anónimas para mejorar tu experiencia.', cookie_accept: 'Aceptar', cookie_decline: 'Rechazar', explore_show_all: 'Ver todas las rutas', explore_show_fewer: 'Ver menos rutas',
        footer_copy: '© 2026 GLOSX — Todos los derechos reservados.',
        footer_disclaimer: 'WoW Train es una plataforma de viajes independiente. Las reservas se procesan bajo los términos del socio correspondiente (como Omio y Klook); no somos parte de esa transacción. Podemos recibir una comisión por compras cualificadas sin costo adicional para usted.',
        scenic_book: 'Reservar', preview_label: 'Velo en acción', preview_title1: 'Diseñada para', preview_title2: 'viajeros de verdad.', preview_lead: 'Detección por GPS, horarios en tiempo real, rutas escénicas y un traductor integrado — todo en tu bolsillo.', ss_home: 'Elige tu país', ss_board: 'Tablero de salidas', ss_live: 'Salidas en vivo',
        stats_prose: 'Reserva trenes en <strong>30 países</strong> con Omio — cualquier conexión, con la búsqueda ya cargada. Más de <strong>4.500 conexiones</strong> entre <strong>165 ciudades</strong> — gratis, sin registro.', stat_live: 'Navegando ahora',
        trust_data: 'Viajes planificados con IA en las principales redes ferroviarias europeas',
        trust_b1: 'Itinerarios generados con IA', trust_b2: 'Reserva vía partners verificados', trust_b3: 'Sin registro', trust_b4: 'Gratis', trust_klook: 'Reservas procesadas oficialmente por Klook',trust_omio:'Reservas procesadas oficialmente por Omio',
        ai_demo_badge: 'Ejemplo · cada tarjeta es un tramo (ciudad → ciudad)',
        nav_adventure: 'Planifica tu aventura',
        adv_label: 'Arma tu aventura', adv_title1: 'Arma tu propia', adv_title2: 'aventura.',
        adv_lead: 'Elige un arquetipo de viaje y trazamos la cadena lógica de trenes reales que te lleva de ciudad en ciudad — cada conexión, una escena.',
        route_classic: 'Ruta Clásica (Francia–Italia)', route_alpine: 'Ruta Alpina (Suiza–Austria)', route_imperial: 'Ruta Imperial (Europa Central)',
        tl_empty: 'Toca una ruta para desplegar su línea de tiempo.', wt_close_aria: 'Cerrar ruta',
        disc_cta_title: '¿Hoy nos vamos a…?',
        reviews_label: 'Historias del Vagón', reviews_title1: 'Voces del', reviews_title2: 'trayecto.',
        reviews_lead: 'Lo que recuerdan no es el destino — es el momento en que el tren lo cambió todo.', reviews_disclaimer: 'Las tarjetas de abajo son ejemplos ilustrativos. Comparte tu momento WoW real abajo — se publica luego de una revisión rápida.',
        wt_momento: 'Momento WoW:',
        rv1_route: 'París ➔ Milán · Ruta Clásica', rv1_body: 'Puro confort. Crucé los Alpes con un café caliente y la laptop abierta — llegué a Milán descansada, no destruida como después de un vuelo.',
        rv2_route: 'Zúrich ➔ Viena · Ruta Alpina', rv2_body: 'Sin estrés. Un solo billete, conexiones que encajaron solas, sin las interminables colas de seguridad. Me senté y simplemente lo disfruté.',
        rv3_route: 'Praga ➔ Budapest · Ruta Imperial', rv3_body: 'El paisaje. El Danubio apareció en un recodo al atardecer y todo el vagón quedó en silencio. Ninguna ventanilla de avión te da eso.',
        rv_ph_name: 'Nombre, País', rv_ph_route: 'Tu ruta de tren', rv_ph_body: 'Tu momento WoW en el tren...', rv_publish: 'Publicar', rv_ok: '¡Gracias! Pendiente de revisión.', rv_error_empty: 'Completa tu nombre y comentario.', rv_chars_label: 'caracteres restantes',
        ai_label: 'Planificador IA', ai_title1: 'Describe tu', ai_title2: 'viaje soñado.',
        ai_subtitle: 'Desde rutas simples ciudad a ciudad hasta aventuras complejas de varios días — nuestra IA planifica la ruta perfecta en tren.',
        ai_generate: 'Generar Itinerario', ai_reset: '↺ Crear otra ruta', ai_restore: 'Ver mi última ruta →', ai_buy_ticket: 'Ver horarios y reservar en Omio →', ai_view_options: 'Ver opciones →',
        ai_input_ph: 'Tren de Zúrich a Milán', ai_suggest_label: 'Pares populares:',
        ai_plan_hotels: 'Hotel destacado por parada', ai_hotel_budget_alt: 'Ver opciones económicas en {city} →', ai_plan_copy: 'Copiar itinerario', ai_plan_copied: 'Copiado', ai_hotel_link: 'Ver hoteles →', ai_hotel_price: 'Ver precio actual →', ai_kiwi_cta: 'Reservar traslado privado en', ai_stop_label: 'PARADA', ai_budget_label: 'Presupuesto estimado del viaje', ai_budget_trains: 'Trenes (esta ruta)', ai_budget_daily: 'Hostel + comida, por día', ai_budget_disclaimer: 'Solo estimaciones, basadas en promedios públicos de viaje con presupuesto — los precios reales varían según el proveedor, la temporada y la fecha de reserva. Confirma siempre el precio final antes de comprar.', ai_high_demand: 'Estamos con mucha demanda ahora mismo — prueba de nuevo en un rato, o elige una de las rutas populares de arriba.', ai_trust_note: 'Reserva segura a través de nuestra alianza oficial con Klook',ai_trust_note_omio:'Reserva segura a través de nuestra alianza oficial con Omio', ai_multileg_note: 'Este viaje tiene {n} tramos — reserva cada uno por separado, como en cualquier viaje en tren por varios países.', ai_tramo_modal_title: 'WoW Train', ai_tramo_modal_body: 'Estamos buscando los horarios de este tramo. Elige el tren que más te guste en la pestaña de Omio que se acaba de abrir y vuelve aquí para seguir con el próximo.', ai_tramo_modal_btn: 'Ya lo elegí → siguiente tramo', ai_tramo_final_title: '🎉 ¡Itinerario Completo Organizado con Éxito!', ai_tramo_final_body: 'Ya tienes todas tus paradas listas en la otra pestaña. Completa el pago seguro en Omio para cada tramo para recibir tus billetes. ¡Buen viaje!', ai_tramo_final_btn: 'Cerrar', discover_1_country: 'Austria · Joya escondida', discover_1_route: 'Tren a Hallstatt + ferry en el lago', discover_1_season: 'Mejor época: mayo–sep · ~3h 30 desde Salzburgo', discover_1_tip: 'Un pueblo de cuento sobre un lago alpino cristalino. El tren te deja en la otra orilla y un pequeño ferry te cruza — llegar en auto nunca se siente tan mágico.', discover_2_country: 'Eslovenia · Joya escondida', discover_2_route: 'Vía Liubliana · Ferrocarril de Bohinj', discover_2_season: 'Mejor época: jun–sep · iglesia en la isla y castillo', discover_2_tip: 'Una iglesia en una isla sobre un lago color esmeralda, bajo un castillo en el acantilado. Dos estaciones, un secreto: elige la correcta y el tren te deja junto al agua.', discover_3_country: 'Suiza · Joya escondida', discover_3_route: 'Vía Interlaken · Berner Oberland Bahn', discover_3_season: 'Mejor época: jun–oct · 72 cascadas activas', discover_3_tip: 'Un valle de 72 cascadas bajo paredes de roca vertical. No hay línea directa — haz combinación en Interlaken con un tren de montaña que es la mitad de la magia.', discover_4_country: 'Francia · Joya escondida', discover_4_route: 'TGV directo desde París (~2h 20)', discover_4_season: 'Mejor época: mercados de diciembre y flores de primavera', discover_4_tip: 'La "Pequeña Venecia" de Alsacia — casas con entramado de madera y canales floridos, a pocos pasos de una estación TGV directa.', discover_5_country: 'Alemania → Italia', discover_5_route: 'EuroCity por el paso del Brennero', discover_5_season: '~7h · Alpes, Tirol y el valle del Adigio', discover_5_tip: 'Uno de los recorridos más panorámicos de Europa — desde Baviera, cruzando los Alpes, bajando entre viñedos hasta el borde de la laguna veneciana.', discover_6_country: 'Francia → Italia', discover_6_route: 'TGV / Frecciarossa · túnel de Fréjus', discover_6_season: 'Cruzando los Alpes · de Francia al Piamonte', discover_6_tip: 'Desde la costa del río en Lyon hasta la barroca Turín, atravesando el valle de Maurienne y el histórico túnel alpino hacia Italia.', discover_7_country: 'Francia → España', discover_7_route: 'TGV directo de alta velocidad', discover_7_season: '~6h 30 · centro a centro', discover_7_tip: 'Un solo tren desde París, cruzando el sur de Francia y los Pirineos, directo al corazón de Barcelona.', discover_8_country: 'Francia → Países Bajos', discover_8_route: 'Eurostar directo · vía Bruselas', discover_8_season: '~3h 20 · varias salidas por día', discover_8_tip: 'De los cafés de París a los canales de Ámsterdam en un solo salto de alta velocidad — le gana fácil al avión puerta a puerta.', discover_watch: '▶ Video + guía', rv4_route: 'La Spezia → Vernazza · Cinque Terre', rv4_body: 'Cinco pueblos en una sola tarde, subiendo y bajando del trencito costero. En auto hubiera sido una pesadilla para estacionar.', rv5_route: 'Interlaken → Lauterbrunnen · Alpes', rv5_body: 'El tren se pegaba a la montaña y abajo se abría un valle lleno de cascadas. Se me escapó un grito de verdad.', rv6_route: 'Madrid → Barcelona · AVE', rv6_body: 'Del centro de Madrid al corazón de Barcelona en 2h30, más rápido que volar si cuentas el tiempo del aeropuerto. Un cambio total.', rv7_route: 'Viena → Venecia · Tren nocturno', rv7_body: 'Me dormí en Viena y me desperté frente a la laguna de Venecia. Me ahorré una noche de hotel y llegué con todo el día por delante.', rv8_route: 'Oporto → Pocinho · Valle del Duero', rv8_body: 'La línea sigue el río entre viñedos en terrazas. Uno de los viajes en tren más lindos que hice, y casi sin turistas.', explore_routes_title: 'Explora rutas de tren por Europa', explore_routes_sub: 'Horarios, precios y consejos para las rutas populares en tren por Europa.', ios_install_title: 'Instala WoW Train', ios_install_text: 'Toca el ícono de Compartir y luego "Añadir a inicio".', ios_install_dismiss: 'Cerrar', pwa_install_title: 'Instala WoW Train', pwa_install_text: 'Agregala a tu pantalla de inicio para acceso rápido, sin pasar por la tienda de apps.', pwa_install_cta: 'Instalar',
        popular_routes_label: '★ Rutas populares · reserva al instante',
      },
      fr: {
        nav_scenic: 'Trains panoramiques', nav_discover: 'Découvrons ensemble', nav_essentials: 'Essentiels du voyage', nav_features: 'Fonctionnalités', nav_download: 'Commencer', nav_routes: 'Trajets', nav_plan: 'Planifier', nav_explore: 'Explorer', chip_spain: 'Espagne', chip_switzerland: 'Suisse', chip_france: 'France', chip_germany: 'Allemagne', chip_italy: 'Italie', chip_belgium: 'Belgique', chip_netherlands: 'Pays-Bas', chip_austria: 'Autriche', chip_uk: 'Royaume-Uni', chip_czechia: 'Tchéquie', chip_norway: 'Norvège', chip_portugal: 'Portugal', chip_slovenia: 'Slovénie', chip_sweden: 'Suède', chip_denmark: 'Danemark', chip_hungary: 'Hongrie', ai_suggest_paris: 'Madrid à Paris', ai_suggest_mb: 'Madrid → Barcelone', ai_suggest_pl: 'Paris → Londres', ai_suggest_pb: 'Paris → Barcelone', ai_suggest_mv: 'Munich → Venise', ai_suggest_rv: 'Rome → Venise', ai_suggest_alps: 'Alpes suisses', ai_suggest_italy: '5 jours en Italie',
        partners_see_all: 'Voir tous les essentiels →', region_europe: 'Europe', region_japan: 'Japon', nav_ai: 'Planificateur IA', scenic_board: 'Trains panoramiques en Europe', ai_swap: 'Inverser départ et arrivée', partner_hotels_city: 'Hôtels par ville →', partner_attractions: 'Attractions', partner_transfers: 'Transferts', partner_esim: 'eSIM', partner_insurance: 'Assurance', partner_luggage: 'Bagages', partner_hotels: 'Hôtels',
        hero_badge: 'Planificateur IA de trains européens',
        hero_h1: 'Planificateur IA de trains en Europe',
        hero_title1: 'Décris ton voyage.', hero_title2: 'On planifie les trains.', tab_ai: 'Planificateur IA', tab_roulette: 'Roulette des destinations', tab_countries: 'Itinéraires par pays', search_label: 'Ton voyage en train', ben_klook_t: 'Réservations avec Klook',ben_omio_t:'Réservations avec Omio', ben_klook_d: 'Paiement sécurisé sur leur plateforme officielle.', ben_rt_t: 'Données en temps réel', ben_rt_d: 'Horaires et retards issus de sources officielles.', ben_free_t: 'Gratuit, sans compte', ben_free_d: 'Sans abonnement ni frais cachés.', scenic_featured: 'Itinéraire à la une', route_see: 'Voir l\'itinéraire', guides_label: 'Guides et inspiration', guides_title: 'Tout ce qu\'il faut savoir avant de monter dans le train.', guides_lead: 'Conseils pratiques pour voyager en train en Europe : erreurs à éviter, billets pas chers et pass.', guides_by: 'Équipe WoW Train', guides_all: 'Voir tous les guides', features_banner: 'Pensé pour ceux qui voyagent avec leur sac à dos.', stop_arrival: 'Arrivée', g1_tag: 'Guide de voyage', g1_title: 'Guide de survie du train en Europe : 5 erreurs qui peuvent coûter cher', g2_tag: 'Bons plans', g2_title: 'Billets de train pas chers en Europe 2026 : le guide complet des économies', g3_tag: 'Pass vs billets', g3_title: 'Pass Eurail vs billets point à point 2026 : lequel économise le plus ?', route_classic_stops: 'Paris → Lyon → Turin → Milan · grande vitesse, ~7–8 h', route_alpine_stops: 'Zurich → Sargans → Innsbruck → Vienne · Railjet ÖBB/SBB', route_imperial_stops: 'Prague → Brno → Vienne → Budapest · Railjet / EuroCity',
        hero_subtitle: 'Dis-nous où tu veux aller — notre IA construit l\'itinéraire complet, te connecte pour acheter les billets et trouve des hôtels à chaque étape.',
        hero_ai_cta: 'Planifier mon voyage avec l\'IA →', hero_search_link: 'Tu connais déjà ton trajet ? Cherche directement →',
        search_from: 'Départ', search_to: 'Arrivée', search_date: 'Date', search_btn: 'Billets et horaires →',
        stat_world: 'Europe et au-delà', stat_free_val: 'Gratuit', stat_free: 'Sans frais, pour toujours', stat_realtime_val: 'Temps réel', stat_realtime: 'Départs en direct 24/7', stat_noreg_val: 'Sans inscription', stat_noreg: 'Ouvrez et cherchez, sans compte',
        scenic_label: 'Itinéraires européens emblématiques', scenic_title1: 'Expériences en', scenic_title2: 'train panoramique.',
        scenic_lead: 'Les plus beaux voyages en train d\'Europe — réservez directement ici.',
        scenic_more: 'Voir plus d\'itinéraires', scenic_less: 'Voir moins',
        partners_label: 'Tout pour votre voyage', partners_title1: 'Essentiels du voyage', partners_title2: 'pour l\'Europe.',
        partners_lead: 'Services soigneusement choisis qui complètent votre voyage en train.',
        vip_label: 'Partenaires de confiance', vip_booking: 'Hôtels & séjours →', vip_tripadvisor: 'Visites & activités →', vip_klook_hotels: 'Choisissez votre ville →',
        disc_label: 'Communauté', disc_title1: 'Découvrons', disc_title2: 'ensemble.', disc_lead: "Des villages et des recoins d'Europe que l'on ne trouve qu'en train — partagés par les voyageurs, pour les voyageurs.", disc_cta_title: 'On y va… ?', disc_cta_text: 'Un trajet réel, l\'itinéraire se monte seul.', disc_cta_btn: 'Lancer', disc_cta_again: 'Relance', disc_cta_this: 'Je prends',
        hoy_seo_cta: 'Roulette des destinations', hoy_h1: 'On y va… ?', hoy_lead: 'Lancez un vrai trajet entre deux villes d\'Europe. L\'itinéraire ferroviaire se construit — puis réservez ce billet.', hoy_body: 'Chaque résultat est une route WoW Train déjà documentée, pas une ville au hasard. Ouvrez le trajet, voyez les étapes et continuez sur Omio pour les horaires et les billets. Gratuit, sans compte.', hoy_faq1_q: 'La destination est-elle au hasard ?', hoy_faq1_a: 'Au hasard parmi des trajets réels déjà publiés en guides. Si on ne peut pas le réserver en train, il n\'apparaît pas.', hoy_faq2_q: 'Dois-je garder le résultat ?', hoy_faq2_a: 'Non. Relancez, saisissez un trajet dans le planificateur ou ouvrez un guide. La roulette sert quand vous n\'arrivez pas à choisir.', hoy_faq3_q: 'Où acheter le billet ?', hoy_faq3_a: 'Sur Omio, via notre lien partenaire officiel. WoW Train ne vous facture rien en plus.', hoy_more: 'Plus de trajets en train', hoy_home: 'Retour au planificateur',
        p_klook_title: 'Pass ville', p_klook_desc: 'Madrid, Barcelone, Paris, Rome, Londres, Berlin — transport illimité et accès coupe-file aux principales attractions.', p_klook_cta: 'Voir les pass →',
        p_kiwi_title: 'Transferts aéroport', p_kiwi_desc: 'Taxi privé depuis n\'importe quel grand aéroport européen jusqu\'à votre hôtel ou gare. Prix fixe, aucune surprise.', p_kiwi_cta: 'Réserver transfert →',
        p_yesim_title: 'eSIM Europe', p_yesim_desc: 'Restez connecté dans plus de 30 pays européens dès €4.90. Activation instantanée sur votre téléphone — sans changer de SIM.', p_yesim_cta: 'Activer eSIM →',
        p_tiqets_title: 'Billets d\'attractions', p_tiqets_desc: 'Accès coupe-file à la Sagrada Familia, Colisée, Louvre, Tour Eiffel et 6 000+ attractions en Europe.', p_tiqets_cta: 'Voir les billets →',
        p_storage_title: 'Consigne à bagages', p_storage_desc: 'Consigne sécurisée dans plus de 1 000 points dans les villes européennes. Déposez vos bagages dès €5 et explorez librement.', p_storage_cta: 'Trouver consigne →',
        p_car_title: 'Location de voiture', p_car_cta: 'Louer une voiture →', p_insurance_title: 'Assurance voyage', p_insurance_cta: 'Assurez-vous →',
        features_label: 'Pourquoi WoW Train', features_title1: 'Conçu pour les voyageurs', features_title2: 'qui bougent vite.',
        features_lead: 'Pas d\'abonnement, pas de paywall. Juste des données en temps réel et des outils intelligents.',
        f1_title: 'Horaires de chaque trajet', f1_desc: 'Premier et dernier train, trains par jour et durée de chaque trajet, à partir des données ouvertes des opérateurs. En Suisse, départs en direct.',
        f2_title: 'Ton train, ton monde', f2_desc: 'Espagne, France, Allemagne, Suisse, Italie et plus — tout dans une seule interface.',
        f3_title: 'Trains en Europe et au Japon', f3_desc: 'Cherchez des trains entre les grandes villes d’Europe et du Japon et réservez sur Omio ou Klook.',
        f4_title: 'Consultation 100% gratuite', f4_desc: 'Concevez des itinéraires européens complexes gratuitement. Aucun agent de voyage requis.',
        f5_title: 'Itinéraire avec IA', f5_desc: 'Décrivez votre voyage et l’IA prépare chaque étape, avec hôtels et activités à chaque arrêt.',
        f6_title: 'Écosystème unifié', f6_desc: 'Trajets en train, eSIM et essentiels de voyage — tout pour votre voyage au même endroit.',
        dl_title: 'Commencez votre voyage maintenant.',
        dl_subtitle: 'Cherchez des trains, parcourez les itinéraires panoramiques et réservez auprès de partenaires vérifiés — directement depuis votre navigateur.',
        dl_web: 'Rechercher des trains', dl_scenic: 'Explorer les itinéraires',
        ai_route_meta_train: '✦ Train de {from} à {to}',
        faq_label: 'Questions fréquentes', faq_title1: 'Tout ce que', faq_title2: 'vous devez savoir.',
        faq1_q: 'Qu\'est-ce que WoW Train ?', faq1_a: 'Une plateforme indépendante et gratuite pour concevoir des itinéraires pittoresques en train à travers l\'Europe. Sans compte, sans abonnement — explorez, planifiez et réservez via des partenaires certifiés.',
        faq2_q: 'Comment réserver un billet ?', faq2_a: 'Nous vous connectons directement et de manière transparente avec des partenaires officiels comme Omio. Cherchez votre trajet, cliquez sur "Voir les horaires →" et finalisez la réservation.',
        faq3_q: 'Comment publier mon expérience ?', faq3_a: 'Utilisez le formulaire interactif : rédigez votre moment WoW (max. 140 caractères), choisissez une note en étoiles et cliquez sur Publier. Votre avis est mis en ligne en temps réel.',
        faq4_q: 'Prélevez-vous des commissions ?', faq4_a: '100% gratuit pour l\'utilisateur. WoW Train reçoit le soutien de partenaires officiels sans frais supplémentaires pour vous. Transparent, indépendant et toujours à vos côtés.',
        faq5_q: 'Mes données sont-elles privées?', faq5_a: 'Aucun compte n\'est requis. Nous utilisons des cookies essentiels et Google Analytics anonyme pour comprendre le trafic — voir la Politique de confidentialité et la Politique de cookies. Nous ne vendons pas de données personnelles.',
        more_countries: 'Plus de pays', footer_blog: 'Blog', footer_about: 'À propos', footer_privacy: 'Politique de confidentialité', footer_cookies: 'Politique des cookies', footer_imprint: 'Mentions légales', footer_support: 'Support', footer_terms: 'Conditions d\'utilisation', footer_contact: 'Contact',
        modal_copy_btn: 'Copier l\'itinéraire',
        cookie_text: 'Nous utilisons des cookies essentiels et des analyses anonymes pour améliorer votre expérience.', cookie_accept: 'Accepter', cookie_decline: 'Refuser', explore_show_all: 'Voir tous les trajets', explore_show_fewer: 'Voir moins de trajets',
        footer_copy: '© 2026 GLOSX — Tous droits réservés.',
        footer_disclaimer: 'WoW Train est une plateforme de voyage indépendante. Les réservations sont traitées selon les conditions du partenaire concerné ; nous ne sommes pas partie à cette transaction. Nous pouvons percevoir une commission sur les achats qualifiés sans frais supplémentaires pour vous.',
        scenic_book: 'Réserver', preview_label: 'Voyez-le en action', preview_title1: 'Conçue pour', preview_title2: 'les vrais voyageurs.', preview_lead: 'Détection GPS, horaires en temps réel, itinéraires panoramiques et un traducteur intégré — le tout dans votre poche.', ss_home: 'Choisissez votre pays', ss_board: 'Tableau des départs', ss_live: 'Départs en direct',
        stats_prose: 'Réservez vos trains dans <strong>30 pays</strong> avec Omio — n\'importe quelle liaison, recherche déjà remplie. <strong>Plus de 4 500 liaisons</strong> entre <strong>165 villes</strong> — gratuit, sans inscription.', stat_live: 'En ligne maintenant',
        trust_data: 'Voyages planifiés par IA sur les principaux réseaux ferroviaires européens',
        trust_b1: 'Itinéraires générés par IA', trust_b2: 'Réservation via partenaires vérifiés', trust_b3: 'Sans inscription', trust_b4: 'Gratuit', trust_klook: 'Réservations traitées officiellement par Klook',trust_omio:'Réservations traitées officiellement par Omio',
        ai_demo_badge: 'Exemple · chaque carte est un trajet (ville → ville)',
        nav_adventure: 'Planifiez votre aventure',
        adv_label: 'Planifiez votre aventure', adv_title1: 'Créez votre propre', adv_title2: 'aventure.',
        adv_lead: 'Choisissez un archétype de voyage et nous traçons la chaîne logique de vrais trains qui vous emmènent de ville en ville — chaque correspondance, une scène.',
        route_classic: 'Route Classique (France–Italie)', route_alpine: 'Route Alpine (Suisse–Autriche)', route_imperial: 'Route Impériale (Europe Centrale)',
        tl_empty: 'Appuyez sur un itinéraire pour déplier sa ligne de temps.', wt_close_aria: 'Fermer l\'itinéraire',
        disc_cta_title: 'On y va… ?',
        reviews_label: 'Histoires du Wagon', reviews_title1: 'Voix du', reviews_title2: 'voyage.',
        reviews_lead: 'Ce qu\'ils retiennent vraiment n\'est pas la destination — c\'est le moment où le train a tout changé.', reviews_disclaimer: 'Les cartes ci-dessous sont des exemples illustratifs. Partagez votre vrai moment WoW ci-dessous — publié après une brève vérification.',
        wt_momento: 'Moment WoW :',
        rv1_route: 'Paris ➔ Milan · Route Classique', rv1_body: 'Pur confort. J\'ai traversé les Alpes avec un café chaud et mon ordinateur ouvert — arrivée à Milan reposée, pas épuisée comme après un vol.',
        rv2_route: 'Zurich ➔ Vienne · Route Alpine', rv2_body: 'Zéro stress. Un seul billet, des correspondances qui s\'enchaînaient, sans les interminables files de sécurité. Je me suis assis et j\'ai simplement profité.',
        rv3_route: 'Prague ➔ Budapest · Route Impériale', rv3_body: 'Le paysage. Le Danube est apparu au détour d\'un virage au coucher du soleil et tout le wagon s\'est tu. Aucun hublot d\'avion ne vous offre ça.',
        rv_ph_name: 'Prénom, Pays', rv_ph_route: 'Votre itinéraire en train', rv_ph_body: 'Votre moment WoW en train...', rv_publish: 'Publier', rv_ok: 'Merci ! En attente de validation.', rv_error_empty: 'Indiquez votre prénom et votre commentaire.', rv_chars_label: 'caractères restants',
        ai_label: 'Planificateur IA', ai_title1: 'Décrivez votre', ai_title2: 'voyage de rêve.',
        ai_subtitle: 'De simples trajets ville à ville aux aventures complexes de plusieurs jours — notre IA planifie l\'itinéraire ferroviaire parfait.',
        ai_generate: 'Générer l\'itinéraire', ai_reset: '↺ Créer une autre route', ai_restore: 'Voir mon dernier itinéraire →', ai_buy_ticket: 'Voir les horaires et réserver →', ai_view_options: 'Voir les options →',
        ai_input_ph: 'Train de Zurich à Milan', ai_suggest_label: 'Trajets populaires :',
        ai_plan_hotels: 'Hébergement recommandé par étape', ai_hotel_budget_alt: 'Voir les options économiques à {city} →', ai_plan_copy: 'Copier l\'itinéraire', ai_plan_copied: 'Copié', ai_hotel_link: 'Voir les hôtels →', ai_hotel_price: 'Voir le prix actuel →', ai_kiwi_cta: 'Réserver un transfert privé à', ai_stop_label: 'ARRÊT', ai_budget_label: 'Budget de voyage estimé', ai_budget_trains: 'Trains (cet itinéraire)', ai_budget_daily: 'Auberge + repas, par jour', ai_budget_disclaimer: 'Estimations uniquement, basées sur des moyennes publiques de voyage à petit budget — les prix réels varient selon le fournisseur, la saison et la date de réservation. Confirmez toujours le prix final avant d\'acheter.', ai_high_demand: 'Nous connaissons une forte demande en ce moment — réessayez un peu plus tard, ou choisissez l\'un des itinéraires populaires ci-dessus.', ai_trust_note: 'Réservation sécurisée via notre partenariat officiel avec Klook',ai_trust_note_omio:'Réservation sécurisée via notre partenariat officiel avec Omio', ai_multileg_note: 'Ce voyage comporte {n} étapes — réservez chacune séparément, comme pour tout trajet en train à travers plusieurs pays.', ai_tramo_modal_title: 'WoW Train', ai_tramo_modal_body: "Nous recherchons les horaires de cette étape. Choisissez votre train dans l'onglet Omio qui vient de s'ouvrir, puis revenez ici pour passer à la suivante.", ai_tramo_modal_btn: "Choisi → étape suivante", ai_tramo_final_title: '🎉 Itinéraire complet !', ai_tramo_final_body: "Toutes vos étapes sont prêtes dans l'autre onglet. Finalisez le paiement sécurisé sur Omio pour chaque étape pour recevoir vos billets. Bon voyage !", ai_tramo_final_btn: 'Fermer', discover_1_country: 'Autriche · Pépite cachée', discover_1_route: 'Train jusqu\'à Hallstatt + ferry sur le lac', discover_1_season: 'Idéal : mai–sept · ~3h 30 depuis Salzbourg', discover_1_tip: 'Un village de conte de fées sur un lac alpin cristallin. Le train vous dépose sur l\'autre rive et un petit ferry vous fait traverser — jamais une arrivée en voiture n\'aura cette magie.', discover_2_country: 'Slovénie · Pépite cachée', discover_2_route: 'Via Ljubljana · Ligne de Bohinj', discover_2_season: 'Idéal : juin–sept · église insulaire & château', discover_2_tip: 'Une église sur une île au cœur d\'un lac émeraude, dominée par un château perché. Deux gares, un secret : choisissez la bonne et le train vous dépose au bord de l\'eau.', discover_3_country: 'Suisse · Pépite cachée', discover_3_route: 'Via Interlaken · Berner Oberland Bahn', discover_3_season: 'Idéal : juin–oct · 72 cascades en activité', discover_3_tip: 'Une vallée de 72 cascades sous des falaises abruptes. Aucune ligne directe — changez à Interlaken pour un petit train de montagne qui fait déjà la moitié de la magie.', discover_4_country: 'France · Pépite cachée', discover_4_route: 'TGV direct depuis Paris (~2h20)', discover_4_season: 'Idéal : marchés de décembre & fleurs de printemps', discover_4_tip: 'La « Petite Venise » d\'Alsace — maisons à colombages et canaux fleuris, à deux pas d\'une gare TGV directe.', discover_5_country: 'Allemagne → Italie', discover_5_route: 'EuroCity via le col du Brenner', discover_5_season: '~7h · Alpes, Tyrol & vallée de l\'Adige', discover_5_tip: 'L\'un des trajets les plus panoramiques d\'Europe — depuis la Bavière, à travers les Alpes, puis parmi les vignes jusqu\'aux abords de la lagune de Venise.', discover_6_country: 'France → Italie', discover_6_route: 'TGV / Frecciarossa · tunnel du Fréjus', discover_6_season: 'Traversée des Alpes · de la France au Piémont', discover_6_tip: 'Des rives de Lyon jusqu\'à la baroque Turin, en traversant la vallée de la Maurienne et le tunnel alpin historique menant à l\'Italie.', discover_7_country: 'France → Espagne', discover_7_route: 'TGV direct à grande vitesse', discover_7_season: '~6h30 · centre-ville à centre-ville', discover_7_tip: 'Un seul train depuis Paris, à travers le sud de la France et les Pyrénées, jusqu\'au cœur de Barcelone.', discover_8_country: 'France → Pays-Bas', discover_8_route: 'Eurostar direct · via Bruxelles', discover_8_season: '~3h20 · plusieurs départs par jour', discover_8_tip: 'Des cafés de Paris aux canaux d\'Amsterdam en un seul bond à grande vitesse — plus rapide que l\'avion de porte à porte.', discover_watch: '▶ Vidéo + guide', rv4_route: 'La Spezia → Vernazza · Cinque Terre', rv4_body: 'Cinq villages en une seule après-midi, en montant et descendant du petit train côtier. En voiture, ça aurait été un cauchemar pour se garer.', rv5_route: 'Interlaken → Lauterbrunnen · Alpes', rv5_body: 'Le train longeait la montagne et une vallée de cascades s\'est ouverte en contrebas. J\'ai vraiment eu le souffle coupé.', rv6_route: 'Madrid → Barcelone · AVE', rv6_body: 'Du centre de Madrid au cœur de Barcelone en 2h30, plus rapide que l\'avion une fois qu\'on compte l\'aéroport. Ça change tout.', rv7_route: 'Vienne → Venise · Train de nuit', rv7_body: 'Je me suis endormi à Vienne et réveillé devant la lagune de Venise. J\'ai économisé une nuit d\'hôtel et suis arrivé avec toute la journée devant moi.', rv8_route: 'Porto → Pocinho · Vallée du Douro', rv8_body: 'La ligne longe le fleuve à travers des vignobles en terrasses. L\'un des plus beaux trajets en train que j\'aie faits, et presque aucun touriste.', explore_routes_title: 'Explorez les itinéraires de train en Europe', explore_routes_sub: 'Horaires, prix et conseils pour les trajets en train les plus populaires en Europe.', ios_install_title: 'Installer WoW Train', ios_install_text: 'Appuyez sur Partager, puis « Sur l\'écran d\'accueil ».', ios_install_dismiss: 'Fermer', pwa_install_title: 'Installer WoW Train', pwa_install_text: 'Ajoutez-la à votre écran d\'accueil pour un accès rapide, sans passer par le store.', pwa_install_cta: 'Installer',
        popular_routes_label: '★ Itinéraires populaires · réservez instantanément',
      },
      de: {
        nav_scenic: 'Panoramazüge', nav_discover: 'Gemeinsam entdecken', nav_essentials: 'Reiseessentials', nav_features: 'Funktionen', nav_download: 'Loslegen', nav_routes: 'Routen', nav_plan: 'Planen', nav_explore: 'Entdecken', chip_spain: 'Spanien', chip_switzerland: 'Schweiz', chip_france: 'Frankreich', chip_germany: 'Deutschland', chip_italy: 'Italien', chip_belgium: 'Belgien', chip_netherlands: 'Niederlande', chip_austria: 'Österreich', chip_uk: 'Vereinigtes Königreich', chip_czechia: 'Tschechien', chip_norway: 'Norwegen', chip_portugal: 'Portugal', chip_slovenia: 'Slowenien', chip_sweden: 'Schweden', chip_denmark: 'Dänemark', chip_hungary: 'Ungarn', ai_suggest_paris: 'Madrid nach Paris', ai_suggest_mb: 'Madrid → Barcelona', ai_suggest_pl: 'Paris → London', ai_suggest_pb: 'Paris → Barcelona', ai_suggest_mv: 'München → Venedig', ai_suggest_rv: 'Rom → Venedig', ai_suggest_alps: 'Schweizer Alpen', ai_suggest_italy: '5 Tage Italien',
        partners_see_all: 'Alle Essentials ansehen →', region_europe: 'Europa', region_japan: 'Japan', nav_ai: 'KI-Planer', scenic_board: 'Panoramazüge in Europa', ai_swap: 'Start und Ziel tauschen', partner_hotels_city: 'Hotels nach Stadt →', partner_attractions: 'Attraktionen', partner_transfers: 'Transfers', partner_esim: 'eSIM', partner_insurance: 'Versicherung', partner_luggage: 'Gepäck', partner_hotels: 'Hotels',
        hero_badge: 'KI-gestützter Europazug-Planer',
        hero_h1: 'KI-Reiseplaner für Züge in Europa',
        hero_title1: 'Beschreib deine Reise.', hero_title2: 'Wir planen die Züge.', tab_ai: 'KI-Planer', tab_roulette: 'Zielroulette', tab_countries: 'Routen nach Land', search_label: 'Deine Zugreise', ben_klook_t: 'Buchen mit Klook',ben_omio_t:'Buchen mit Omio', ben_klook_d: 'Sichere Zahlung auf der offiziellen Plattform.', ben_rt_t: 'Echtzeitdaten', ben_rt_d: 'Fahrpläne und Verspätungen aus offiziellen Quellen.', ben_free_t: 'Kostenlos, ohne Konto', ben_free_d: 'Kein Abo, keine versteckten Kosten.', scenic_featured: 'Empfohlene Strecke', route_see: 'Reiseverlauf ansehen', guides_label: 'Ratgeber & Inspiration', guides_title: 'Alles, was du vor dem Einsteigen wissen musst.', guides_lead: 'Praktische Tipps für Bahnreisen in Europa: Fehler vermeiden, günstige Tickets und Pässe.', guides_by: 'WoW-Train-Team', guides_all: 'Alle Ratgeber ansehen', features_banner: 'Für alle, die mit dem Rucksack unterwegs sind.', stop_arrival: 'Ankunft', g1_tag: 'Travel Guide', g1_title: 'Europe Train Survival Guide: 5 Mistakes That Can Cost You Big', g2_tag: 'Budget Rail', g2_title: 'Cheap Train Tickets Europe 2026: How to Get the Best Deals', g3_tag: 'Rail Travel', g3_title: 'Eurail Pass vs Point-to-Point Tickets 2026: Which Saves You More?', route_classic_stops: 'Paris → Lyon → Turin → Mailand · Hochgeschwindigkeit, ~7–8 Std.', route_alpine_stops: 'Zürich → Sargans → Innsbruck → Wien · Railjet ÖBB/SBB', route_imperial_stops: 'Prag → Brno → Wien → Budapest · Railjet / EuroCity',
        hero_subtitle: 'Sag uns, wohin du möchtest — unsere KI erstellt den kompletten Reiseplan, verbindet dich für Tickets und findet Hotels auf dem Weg.',
        hero_ai_cta: 'Reise mit KI planen →', hero_search_link: 'Route bereits bekannt? Direkt suchen →',
        search_from: 'Von', search_to: 'Nach', search_date: 'Datum', search_btn: 'Tickets & Fahrpläne suchen →',
        stat_world: 'Europa und die Welt', stat_free_val: 'Kostenlos', stat_free: 'Keine Kosten, für immer', stat_realtime_val: 'Echtzeit', stat_realtime: 'Live-Abfahrten 24/7', stat_noreg_val: 'Ohne Anmeldung', stat_noreg: 'Öffnen und suchen, kein Konto',
        scenic_label: 'Ikonische europäische Routen', scenic_title1: 'Panoramazug-', scenic_title2: 'Erlebnisse.',
        scenic_lead: 'Die spektakulärsten Zugreisen Europas — direkt von hier buchen.',
        scenic_more: 'Mehr Strecken anzeigen', scenic_less: 'Weniger anzeigen',
        partners_label: 'Alles für Ihre Reise', partners_title1: 'Reiseessentials', partners_title2: 'für Europa.',
        partners_lead: 'Kuratierte Dienste, die Ihre Zugreise ergänzen.',
        vip_label: 'Vertrauenspartner', vip_booking: 'Hotels & Unterkünfte →', vip_tripadvisor: 'Touren & Aktivitäten →', vip_klook_hotels: 'Stadt auswählen →',
        disc_label: 'Community', disc_title1: 'Entdecken wir', disc_title2: 'gemeinsam.', disc_lead: 'Orte und Winkel Europas, die man nur mit dem Zug findet — geteilt von Reisenden, für Reisende.', disc_cta_title: 'Heute fahren wir nach…?', disc_cta_text: 'Dreh das Rad: ein echtes Städtepaar, der Plan entsteht von selbst.', disc_cta_btn: 'Rad drehen', disc_cta_again: 'Noch mal', disc_cta_this: 'Ich bleibe',
        hoy_seo_cta: 'Ziel-Roulette', hoy_h1: 'Heute fahren wir nach…?', hoy_lead: 'Dreh ein echtes europäisches Städtepaar. Der Zugplan entsteht von selbst — dann buch das Ticket.', hoy_body: 'Jedes Ergebnis ist eine dokumentierte WoW-Train-Route, keine Zufallsstadt. Öffne das Paar, sieh die Etappen und weiter zu Omio für Zeiten und Tickets. Kostenlos, ohne Konto.', hoy_faq1_q: 'Ist das Ziel zufällig?', hoy_faq1_a: 'Zufällig unter echten Stadtpaaren, die wir schon als Zugführer publizieren. Was sich nicht als Bahnreise buchen lässt, erscheint nicht.', hoy_faq2_q: 'Muss ich das Ergebnis nehmen?', hoy_faq2_a: 'Nein. Nochmal drehen, ein Paar eintippen oder einen Guide öffnen. Das Rad ist fürs Unentschieden.', hoy_faq3_q: 'Wo kaufe ich das Ticket?', hoy_faq3_a: 'Bei Omio über unseren offiziellen Partnerlink. WoW Train berechnet nichts extra.', hoy_more: 'Mehr Zugstrecken', hoy_home: 'Zurück zum Planer',
        p_klook_title: 'City Pässe', p_klook_desc: 'Madrid, Barcelona, Paris, Rom, London, Berlin — unbegrenzter Nahverkehr und Skip-the-Line-Eintritt zu Top-Sehenswürdigkeiten.', p_klook_cta: 'Pässe ansehen →',
        p_kiwi_title: 'Flughafentransfer', p_kiwi_desc: 'Privattaxi von jedem großen europäischen Flughafen direkt zu Ihrem Hotel oder Bahnhof. Festpreis, keine Überraschungen.', p_kiwi_cta: 'Transfer buchen →',
        p_yesim_title: 'eSIM Europa', p_yesim_desc: 'Bleiben Sie in 30+ europäischen Ländern verbunden ab €4.90. Sofortige Aktivierung auf Ihrem Telefon — kein SIM-Wechsel.', p_yesim_cta: 'eSIM aktivieren →',
        p_tiqets_title: 'Attraktionstickets', p_tiqets_desc: 'Skip-the-Line-Eintritt zur Sagrada Familia, Kolosseum, Louvre, Eiffelturm und 6.000+ Attraktionen in Europa.', p_tiqets_cta: 'Tickets ansehen →',
        p_storage_title: 'Gepäckaufbewahrung', p_storage_desc: 'Sichere Gepäckaufbewahrung an 1.000+ Standorten in europäischen Städten. Geben Sie Ihr Gepäck ab €5 ab und erkunden Sie frei.', p_storage_cta: 'Aufbewahrung finden →',
        p_car_title: 'Mietwagen', p_car_cta: 'Auto mieten →', p_insurance_title: 'Reiseversicherung', p_insurance_cta: 'Absichern →',
        features_label: 'Warum WoW Train', features_title1: 'Gemacht für Reisende,', features_title2: 'die sich schnell bewegen.',
        features_lead: 'Keine Abonnements, keine Paywalls. Nur Echtzeitdaten und intelligente Tools.',
        f1_title: 'Fahrpläne jeder Strecke', f1_desc: 'Erster und letzter Zug, Züge pro Tag und Fahrzeit jeder Strecke aus offenen Betreiberdaten. In der Schweiz Live-Abfahrten.',
        f2_title: 'Dein Zug, deine Welt', f2_desc: 'Spanien, Frankreich, Deutschland, Schweiz, Italien und mehr — alles in einer Oberfläche.',
        f3_title: 'Züge in Europa und Japan', f3_desc: 'Suche Züge zwischen den großen Städten Europas und Japans und buche bei Omio oder Klook.',
        f4_title: 'Kostenlose Routenplanung', f4_desc: 'Entwerfen Sie komplexe europäische Mehrländer-Routen 100% kostenlos. Kein Reisebüro nötig.',
        f5_title: 'Reiseplan mit KI', f5_desc: 'Beschreibe deine Reise und die KI plant jede Etappe, mit Hotels und Aktivitäten an jedem Halt.',
        f6_title: 'Einheitliches Ökosystem', f6_desc: 'Zugstrecken, eSIM und Reise-Essentials — alles für Ihre Reise an einem Ort.',
        dl_title: 'Starten Sie Ihre Reise jetzt.',
        dl_subtitle: 'Züge suchen, Panoramastrecken entdecken und über verifizierte Partner buchen — direkt im Browser, ohne App.',
        dl_web: 'Züge jetzt suchen', dl_scenic: 'Panoramastrecken entdecken',
        ai_route_meta_train: '✦ Zug von {from} nach {to}',
        faq_label: 'Häufige Fragen', faq_title1: 'Alles was Sie', faq_title2: 'wissen müssen.',
        faq1_q: 'Was ist WoW Train?', faq1_a: 'Eine unabhängige und kostenlose Plattform zur Gestaltung szenischer Zugreisen in Europa. Kein Konto, kein Abonnement — erkunden, planen und buchen Sie über zertifizierte Partner.',
        faq2_q: 'Wie buche ich ein Ticket?', faq2_a: 'Wir verbinden Sie direkt und transparent mit offiziellen Partnern wie Omio. Suchen Sie Ihre Strecke, klicken Sie auf "Fahrpläne anzeigen →" und schließen Sie die Buchung ab.',
        faq3_q: 'Wie teile ich meine Erfahrung?', faq3_a: 'Nutzen Sie das interaktive Formular: Schreiben Sie Ihren WoW-Moment (max. 140 Zeichen), wählen Sie eine Sternebewertung und klicken Sie auf Veröffentlichen. Ihre Bewertung geht sofort online.',
        faq4_q: 'Erheben Sie Gebühren?', faq4_a: '100% kostenlos für den Nutzer. WoW Train erhält Unterstützung von offiziellen Partnern ohne zusätzliche Kosten für Sie. Transparent, unabhängig und immer auf Ihrer Seite.',
        faq5_q: 'Sind meine Daten privat?', faq5_a: 'Kein Konto nötig. Wir nutzen essenzielle Cookies und anonymes Google Analytics, um den Traffic zu verstehen — siehe Datenschutzerklärung und Cookie-Richtlinie. Wir verkaufen keine personenbezogenen Daten.',
        more_countries: 'Weitere Länder', footer_blog: 'Blog', footer_about: 'Über uns', footer_privacy: 'Datenschutz', footer_cookies: 'Cookie-Richtlinie', footer_imprint: 'Impressum', footer_support: 'Support', footer_terms: 'Nutzungsbedingungen', footer_contact: 'Kontakt',
        modal_copy_btn: 'Reiseplan kopieren',
        cookie_text: 'Wir verwenden essenzielle Cookies und anonyme Analysen, um Ihr Erlebnis zu verbessern.', cookie_accept: 'Akzeptieren', cookie_decline: 'Ablehnen', explore_show_all: 'Alle Routen anzeigen', explore_show_fewer: 'Weniger Routen anzeigen',
        footer_copy: '© 2026 GLOSX — Alle Rechte vorbehalten.',
        footer_disclaimer: 'WoW Train ist eine unabhängige Reiseplattform. Buchungen werden gemäß den Bedingungen des jeweiligen Partners abgewickelt; wir sind nicht Teil dieser Transaktion. Wir können eine Provision aus qualifizierenden Käufen ohne zusätzliche Kosten für Sie erhalten.',
        scenic_book: 'Buchen', preview_label: 'In Aktion erleben', preview_title1: 'Gemacht für', preview_title2: 'echte Reisende.', preview_lead: 'GPS-Erkennung, Echtzeit-Fahrpläne, Panoramastrecken und integrierter Übersetzer — alles in deiner Tasche.', ss_home: 'Wähle dein Land', ss_board: 'Abfahrtstafel', ss_live: 'Live-Abfahrten',
        stats_prose: 'Buche Züge in <strong>30 Ländern</strong> mit Omio — jede Verbindung, Suche bereits ausgefüllt. <strong>Über 4.500 Verbindungen</strong> zwischen <strong>165 Städten</strong> — kostenlos, ohne Anmeldung.', stat_live: 'Jetzt aktiv',
        trust_data: 'KI-geplante Reisen auf den wichtigsten europäischen Bahnnetzen',
        trust_b1: 'KI-generierte Reiserouten', trust_b2: 'Buchung über geprüfte Partner', trust_b3: 'Keine Anmeldung nötig', trust_b4: 'Kostenlos', trust_klook: 'Buchungen offiziell über Klook abgewickelt',trust_omio:'Buchungen offiziell über Omio abgewickelt',
        ai_demo_badge: 'Beispiel · jede Karte ist eine Etappe (Stadt → Stadt)',
        nav_adventure: 'Dein Abenteuer planen',
        adv_label: 'Plan dein Abenteuer', adv_title1: 'Bau dein eigenes', adv_title2: 'Abenteuer.',
        adv_lead: 'Wähle einen Reisetyp und wir zeichnen die logische Kette echter Züge, die dich von Stadt zu Stadt bringt — jede Verbindung, eine Szene.',
        route_classic: 'Klassische Route (Frankreich–Italien)', route_alpine: 'Alpine Route (Schweiz–Österreich)', route_imperial: 'Imperiale Route (Mitteleuropa)',
        tl_empty: 'Tippe auf eine Route, um ihre Zeitleiste zu öffnen.', wt_close_aria: 'Route schließen',
        disc_cta_title: 'Heute fahren wir nach…?',
        reviews_label: 'Geschichten aus dem Zug', reviews_title1: 'Stimmen von', reviews_title2: 'der Reise.',
        reviews_lead: 'Was sie wirklich in Erinnerung behalten, ist nicht das Ziel — es ist der Moment, als der Zug alles veränderte.', reviews_disclaimer: 'Die Karten unten sind veranschaulichende Beispiele. Teile deinen echten WoW-Moment unten — er wird nach einer kurzen Prüfung veröffentlicht.',
        wt_momento: 'WoW-Moment:',
        rv1_route: 'Paris ➔ Mailand · Klassische Route', rv1_body: 'Purer Komfort. Ich überquerte die Alpen mit einem heißen Kaffee und geöffnetem Laptop — kam in Mailand ausgeruht an, nicht kaputt wie nach einem Flug.',
        rv2_route: 'Zürich ➔ Wien · Alpine Route', rv2_body: 'Null Stress. Ein Ticket, Anschlüsse, die einfach passten, keine endlosen Sicherheitsschlangen. Ich setzte mich hin und genoss es einfach.',
        rv3_route: 'Prag ➔ Budapest · Imperiale Route', rv3_body: 'Die Landschaft. Die Donau erschien bei Sonnenuntergang um eine Biegung und das ganze Abteil wurde still. Kein Flugzeugfenster gibt dir das.',
        rv_ph_name: 'Name, Land', rv_ph_route: 'Deine Bahnstrecke', rv_ph_body: 'Dein WoW-Moment im Zug...', rv_publish: 'Veröffentlichen', rv_ok: 'Danke! Wird geprüft.', rv_error_empty: 'Bitte Name und Kommentar ausfüllen.', rv_chars_label: 'Zeichen verbleibend',
        ai_label: 'KI-Route-Planer', ai_title1: 'Beschreibe deinen', ai_title2: 'Traumreise.',
        ai_subtitle: 'Von einfachen Stadt-zu-Stadt-Verbindungen bis zu komplexen Mehrtagesabenteuern — unsere KI plant die perfekte Zugroute.',
        ai_generate: 'Reiseplan erstellen', ai_reset: '↺ Eine andere Route erstellen', ai_restore: 'Letzte Route anzeigen →', ai_buy_ticket: 'Fahrpläne ansehen & Ticket buchen →', ai_view_options: 'Optionen ansehen →',
        ai_input_ph: 'Zug von Zürich nach Mailand', ai_suggest_label: 'Beliebte Paare:',
        ai_plan_hotels: 'Empfohlene Unterkunft pro Halt', ai_hotel_budget_alt: 'Günstige Optionen in {city} ansehen →', ai_plan_copy: 'Reiseplan kopieren', ai_plan_copied: 'Kopiert', ai_hotel_link: 'Hotels anzeigen →', ai_hotel_price: 'Aktuellen Preis ansehen →', ai_kiwi_cta: 'Privaten Transfer buchen in', ai_stop_label: 'HALT', ai_budget_label: 'Geschätztes Reisebudget', ai_budget_trains: 'Züge (diese Route)', ai_budget_daily: 'Hostel + Essen, pro Tag', ai_budget_disclaimer: 'Nur Schätzungen basierend auf öffentlichen Budget-Reise-Durchschnittswerten — die tatsächlichen Preise variieren je nach Anbieter, Saison und Buchungsdatum. Bestätigen Sie immer den Endpreis vor dem Kauf.', ai_high_demand: 'Wir haben gerade sehr hohe Nachfrage — versuchen Sie es später noch einmal oder wählen Sie eine der beliebten Routen oben.', ai_trust_note: 'Sichere Buchung über unsere offizielle Klook-Partnerschaft',ai_trust_note_omio:'Sichere Buchung über unsere offizielle Omio-Partnerschaft', ai_multileg_note: 'Diese Reise hat {n} Etappen — buche jede einzeln, wie bei jeder Zugreise durch mehrere Länder.', ai_tramo_modal_title: 'WoW Train', ai_tramo_modal_body: 'Wir suchen die Fahrpläne für diese Etappe. Wähle deinen Zug im gerade geöffneten Omio-Tab und komm dann hierher zurück für die nächste Etappe.', ai_tramo_modal_btn: 'Ausgewählt → nächste Etappe', ai_tramo_final_title: '🎉 Reiseplan vollständig!', ai_tramo_final_body: 'Alle Etappen sind im anderen Tab bereit. Schließe für jede Etappe die sichere Zahlung bei Omio ab, um deine Tickets zu erhalten. Gute Reise!', ai_tramo_final_btn: 'Schließen', discover_1_country: 'Österreich · Geheimtipp', discover_1_route: 'Zug nach Hallstatt + Fähre über den See', discover_1_season: 'Beste Zeit: Mai–Sep · ~3 Std. 30 ab Salzburg', discover_1_tip: 'Ein Märchendorf an einem glasklaren Alpensee. Der Zug setzt dich am gegenüberliegenden Ufer ab, eine kleine Fähre bringt dich hinüber — mit dem Auto anzukommen fühlt sich nie so magisch an.', discover_2_country: 'Slowenien · Geheimtipp', discover_2_route: 'Über Ljubljana · Bohinjbahn', discover_2_season: 'Beste Zeit: Jun–Sep · Inselkirche & Schloss', discover_2_tip: 'Eine Inselkirche auf einem smaragdgrünen See unter einer Burg auf dem Felsen. Zwei Bahnhöfe, ein Geheimnis — wähle den richtigen und der Zug setzt dich direkt am Wasser ab.', discover_3_country: 'Schweiz · Geheimtipp', discover_3_route: 'Über Interlaken · Berner Oberland Bahn', discover_3_season: 'Beste Zeit: Jun–Okt · 72 aktive Wasserfälle', discover_3_tip: 'Ein Tal mit 72 Wasserfällen unter senkrechten Felswänden. Keine direkte Linie — steig in Interlaken auf eine Bergbahn um, die schon die halbe Magie ausmacht.', discover_4_country: 'Frankreich · Geheimtipp', discover_4_route: 'Direkter TGV ab Paris (~2 Std. 20)', discover_4_season: 'Beste Zeit: Weihnachtsmärkte & Frühlingsblüten', discover_4_tip: 'Das „Klein-Venedig" des Elsass — Fachwerkhäuser und blumengesäumte Kanäle, nur wenige Schritte vom direkten TGV-Bahnhof entfernt.', discover_5_country: 'Deutschland → Italien', discover_5_route: 'EuroCity über den Brennerpass', discover_5_season: '~7 Std. · Alpen, Tirol & Etschtal', discover_5_tip: 'Eine der schönsten Bahnstrecken Europas — von Bayern über die Alpen, durch Weinberge bis an den Rand der venezianischen Lagune.', discover_6_country: 'Frankreich → Italien', discover_6_route: 'TGV / Frecciarossa · Fréjus-Tunnel', discover_6_season: 'Alpenüberquerung · von Frankreich nach Piemont', discover_6_tip: 'Von den Ufern Lyons bis ins barocke Turin, durch das Maurienne-Tal und den historischen Alpentunnel nach Italien.', discover_7_country: 'Frankreich → Spanien', discover_7_route: 'Direkter Hochgeschwindigkeits-TGV', discover_7_season: '~6 Std. 30 · Stadtzentrum zu Stadtzentrum', discover_7_tip: 'Ein einziger Zug ab Paris, durch Südfrankreich und die Pyrenäen, direkt ins Herz von Barcelona.', discover_8_country: 'Frankreich → Niederlande', discover_8_route: 'Direkter Eurostar · über Brüssel', discover_8_season: '~3 Std. 20 · mehrere Abfahrten täglich', discover_8_tip: 'Von den Cafés von Paris zu den Grachten Amsterdams in einem einzigen Hochgeschwindigkeitssprung — von Tür zu Tür schneller als das Flugzeug.', discover_watch: '▶ Video + Guide', rv4_route: 'La Spezia → Vernazza · Cinque Terre', rv4_body: 'Fünf Dörfer an einem Nachmittag, rein und raus aus dem kleinen Küstenzug. Mit dem Auto wäre die Parkplatzsuche der reinste Albtraum gewesen.', rv5_route: 'Interlaken → Lauterbrunnen · Alpen', rv5_body: 'Der Zug schmiegte sich an den Berghang, und darunter öffnete sich ein Tal voller Wasserfälle. Mir ist tatsächlich der Mund offen stehen geblieben.', rv6_route: 'Madrid → Barcelona · AVE', rv6_body: 'Vom Zentrum Madrids ins Herz Barcelonas in 2 Std. 30 — schneller als fliegen, wenn man den Flughafen mitrechnet. Ein echter Gamechanger.', rv7_route: 'Wien → Venedig · Nachtzug', rv7_body: 'Bin in Wien eingeschlafen und in Venedig an der Lagune aufgewacht. Eine Hotelnacht gespart und mit dem ganzen Tag vor mir angekommen.', rv8_route: 'Porto → Pocinho · Douro-Tal', rv8_body: 'Die Strecke folgt dem Fluss durch terrassierte Weinberge. Eine der schönsten Zugfahrten, die ich je gemacht habe, und kaum Touristen.', explore_routes_title: 'Europäische Zugstrecken entdecken', explore_routes_sub: 'Fahrpläne, Preise und Tipps für beliebte Zugstrecken in ganz Europa.', ios_install_title: 'WoW Train installieren', ios_install_text: 'Tippe auf Teilen, dann auf „Zum Home-Bildschirm".', ios_install_dismiss: 'Schließen', pwa_install_title: 'WoW Train installieren', pwa_install_text: 'Zum Home-Bildschirm hinzufügen für schnellen Zugriff, ganz ohne App Store.', pwa_install_cta: 'Installieren',
        popular_routes_label: '★ Beliebte Routen · sofort buchbar',
      },
      it: {
        nav_scenic: 'Treni panoramici', nav_discover: 'Scopriamo insieme', nav_essentials: 'Essenziali di viaggio', nav_features: 'Caratteristiche', nav_download: 'Inizia', nav_routes: 'Tratte', nav_plan: 'Pianifica', nav_explore: 'Esplora', chip_spain: 'Spagna', chip_switzerland: 'Svizzera', chip_france: 'Francia', chip_germany: 'Germania', chip_italy: 'Italia', chip_belgium: 'Belgio', chip_netherlands: 'Paesi Bassi', chip_austria: 'Austria', chip_uk: 'Regno Unito', chip_czechia: 'Cechia', chip_norway: 'Norvegia', chip_portugal: 'Portogallo', chip_slovenia: 'Slovenia', chip_sweden: 'Svezia', chip_denmark: 'Danimarca', chip_hungary: 'Ungheria', ai_suggest_paris: 'Madrid a Parigi', ai_suggest_mb: 'Madrid → Barcellona', ai_suggest_pl: 'Parigi → Londra', ai_suggest_pb: 'Parigi → Barcellona', ai_suggest_mv: 'Monaco di Baviera → Venezia', ai_suggest_rv: 'Roma → Venezia', ai_suggest_alps: 'Alpi svizzere', ai_suggest_italy: '5 giorni in Italia',
        partners_see_all: 'Vedi tutti gli essenziali →', region_europe: 'Europa', region_japan: 'Giappone', nav_ai: 'Pianificatore IA', scenic_board: 'Treni panoramici in Europa', ai_swap: 'Inverti partenza e arrivo', partner_hotels_city: 'Hotel per città →', partner_attractions: 'Attrazioni', partner_transfers: 'Transfer', partner_esim: 'eSIM', partner_insurance: 'Assicurazione', partner_luggage: 'Bagagli', partner_hotels: 'Hotel',
        hero_badge: 'Pianificatore IA di treni europei',
        hero_h1: 'Pianificatore IA di treni in Europa',
        hero_title1: 'Descrivi il tuo viaggio.', hero_title2: 'Pensiamo noi ai treni.', tab_ai: 'Pianificatore IA', tab_roulette: 'Roulette delle destinazioni', tab_countries: 'Percorsi per paese', search_label: 'Il tuo viaggio in treno', ben_klook_t: 'Prenota con Klook',ben_omio_t:'Prenota con Omio', ben_klook_d: 'Pagamento sicuro sulla loro piattaforma ufficiale.', ben_rt_t: 'Dati in tempo reale', ben_rt_d: 'Orari e ritardi da fonti ufficiali.', ben_free_t: 'Gratis e senza account', ben_free_d: 'Nessun abbonamento né costi nascosti.', scenic_featured: 'Percorso in evidenza', route_see: 'Vedi itinerario', guides_label: 'Guide e ispirazione', guides_title: 'Tutto ciò che ti serve prima di salire sul treno.', guides_lead: 'Consigli pratici per viaggiare in treno in Europa: errori da evitare, biglietti economici e pass.', guides_by: 'Team WoW Train', guides_all: 'Vedi tutte le guide', features_banner: 'Pensato per chi viaggia con lo zaino in spalla.', stop_arrival: 'Arrivo', g1_tag: 'Guida di viaggio', g1_title: 'Guida di sopravvivenza in treno in Europa: 5 errori che possono costarti caro', g2_tag: 'Risparmio', g2_title: 'Biglietti del treno economici in Europa 2026: la guida completa al risparmio', g3_tag: 'Pass vs biglietti', g3_title: 'Pass Eurail vs biglietti punto-punto 2026: quale conviene di più?', route_classic_stops: 'Parigi → Lione → Torino → Milano · alta velocità, ~7–8 h', route_alpine_stops: 'Zurigo → Sargans → Innsbruck → Vienna · Railjet ÖBB/SBB', route_imperial_stops: 'Praga → Brno → Vienna → Budapest · Railjet / EuroCity',
        hero_subtitle: 'Dicci dove vuoi andare — la nostra IA costruisce l\'itinerario completo, ti collega per acquistare i biglietti e trova hotel ad ogni tappa.',
        hero_ai_cta: 'Pianifica il mio viaggio con l\'IA →', hero_search_link: 'Conosci già il tuo percorso? Cerca direttamente →',
        search_from: 'Da', search_to: 'A', search_date: 'Data', search_btn: 'Cerca biglietti e orari →',
        stat_world: 'Europa e oltre', stat_free_val: 'Gratis', stat_free: 'Senza costi, per sempre', stat_realtime_val: 'Tempo reale', stat_realtime: 'Partenze in diretta 24/7', stat_noreg_val: 'Senza registrazione', stat_noreg: 'Apri e cerca, senza account',
        scenic_label: 'Percorsi europei iconici', scenic_title1: 'Esperienze in', scenic_title2: 'treno panoramico.',
        scenic_lead: 'I viaggi in treno più spettacolari d\'Europa — prenota direttamente da qui.',
        scenic_more: 'Vedi altri percorsi', scenic_less: 'Vedi meno',
        partners_label: 'Tutto per il tuo viaggio', partners_title1: 'Essenziali di viaggio', partners_title2: 'per l\'Europa.',
        partners_lead: 'Servizi selezionati che completano il tuo viaggio in treno.',
        vip_label: 'Partner di fiducia', vip_booking: 'Hotel e soggiorni →', vip_tripadvisor: 'Tour e attività →', vip_klook_hotels: 'Scegli la tua città →',
        disc_label: 'Community', disc_title1: 'Scopriamo', disc_title2: 'insieme.', disc_lead: "Borghi e angoli d'Europa che trovi solo in treno — condivisi dai viaggiatori, per i viaggiatori.", disc_cta_title: 'Oggi partiamo per…?', disc_cta_text: 'Gira la ruota: una coppia reale e l\'itinerario si monta da solo.', disc_cta_btn: 'Gira la ruota', disc_cta_again: 'Scegli tu', disc_cta_this: 'Resto qui',
        hoy_seo_cta: 'Ruota delle destinazioni', hoy_h1: 'Oggi partiamo per…?', hoy_lead: 'Gira una coppia vera di città europee. L\'itinerario in treno si monta da solo — poi prenota quel biglietto.', hoy_body: 'Ogni risultato è una tratta WoW Train già documentata, non una città a caso. Apri la coppia, guarda le tappe e vai su Omio per orari e biglietti. Gratis, senza account.', hoy_faq1_q: 'La destinazione è casuale?', hoy_faq1_a: 'Casuale tra coppie reali che pubblichiamo già come guide. Se non si prenota in treno, non esce.', hoy_faq2_q: 'Devo tenere il risultato?', hoy_faq2_a: 'No. Gira di nuovo, scrivi una coppia nel planner o apri una guida. La ruota è per quando non sai decidere.', hoy_faq3_q: 'Dove compro il biglietto?', hoy_faq3_a: 'Su Omio, con il nostro link partner ufficiale. WoW Train non ti fa pagare di più.', hoy_more: 'Altre tratte in treno', hoy_home: 'Torna al planner',
        p_klook_title: 'City Pass', p_klook_desc: 'Madrid, Barcellona, Parigi, Roma, Londra, Berlino — trasporto illimitato e ingresso prioritario alle principali attrazioni.', p_klook_cta: 'Vedi i pass →',
        p_kiwi_title: 'Transfer aeroporto', p_kiwi_desc: 'Taxi privato da qualsiasi grande aeroporto europeo direttamente al tuo hotel o stazione. Prezzo fisso, nessuna sorpresa.', p_kiwi_cta: 'Prenota transfer →',
        p_yesim_title: 'eSIM Europa', p_yesim_desc: 'Resta connesso in 30+ paesi europei da €4.90. Attivazione istantanea sul tuo telefono — nessun cambio SIM.', p_yesim_cta: 'Attiva eSIM →',
        p_tiqets_title: 'Biglietti attrazioni', p_tiqets_desc: 'Ingresso prioritario a Sagrada Familia, Colosseo, Louvre, Torre Eiffel e 6.000+ attrazioni in Europa.', p_tiqets_cta: 'Vedi biglietti →',
        p_storage_title: 'Deposito bagagli', p_storage_desc: 'Deposito sicuro in 1.000+ punti nelle città europee. Lascia i tuoi bagagli da €5 ed esplora liberamente.', p_storage_cta: 'Trova deposito →',
        p_car_title: 'Noleggio auto', p_car_cta: 'Noleggia auto →', p_insurance_title: 'Assicurazione viaggio', p_insurance_cta: 'Assicurati →',
        features_label: 'Perché WoW Train', features_title1: 'Pensato per chi viaggia', features_title2: 'velocemente.',
        features_lead: 'Niente abbonamenti, niente paywall. Solo dati in tempo reale e strumenti intelligenti.',
        f1_title: 'Orari di ogni percorso', f1_desc: 'Primo e ultimo treno, treni al giorno e durata di ogni percorso, dai dati aperti degli operatori. In Svizzera, partenze in diretta.',
        f2_title: 'Il tuo treno, il tuo mondo', f2_desc: 'Spagna, Francia, Germania, Svizzera, Italia e altri — tutto in un\'unica interfaccia.',
        f3_title: 'Treni in Europa e Giappone', f3_desc: 'Cerca treni tra le principali città di Europa e Giappone e prenota su Omio o Klook.',
        f4_title: 'Consulenza gratuita', f4_desc: 'Progetta itinerari europei complessi 100% gratis. Nessuna agenzia di viaggi richiesta.',
        f5_title: 'Itinerario con IA', f5_desc: 'Descrivi il tuo viaggio e l’IA organizza ogni tratta, con hotel e cose da fare a ogni fermata.',
        f6_title: 'Ecosistema unificato', f6_desc: 'Percorsi in treno, eSIM ed essenziali di viaggio — tutto per il tuo viaggio in un unico posto.',
        dl_title: 'Inizia il tuo viaggio ora.',
        dl_subtitle: 'Cerca treni, esplora percorsi panoramici e prenota con partner verificati — direttamente dal browser, senza app.',
        dl_web: 'Cerca treni ora', dl_scenic: 'Esplora percorsi panoramici',
        ai_route_meta_train: '✦ Treno da {from} a {to}',
        faq_label: 'Domande frequenti', faq_title1: 'Tutto quello che', faq_title2: 'devi sapere.',
        faq1_q: 'Cos\'è WoW Train?', faq1_a: 'Una piattaforma indipendente e gratuita per progettare itinerari ferroviari panoramici in Europa. Nessun account, nessun abbonamento — esplora, pianifica e prenota tramite partner certificati.',
        faq2_q: 'Come prenoto un biglietto?', faq2_a: 'Ti colleghiamo direttamente e in modo trasparente con partner ufficiali come Omio. Cerca il tuo percorso, clicca su "Vedi orari →" e completa la prenotazione sulla piattaforma del partner.',
        faq3_q: 'Come pubblico la mia esperienza?', faq3_a: 'Usa il modulo interattivo: scrivi il tuo momento WoW (max 140 caratteri), scegli una valutazione a stelle e premi Pubblica. La tua recensione va in diretta in tempo reale.',
        faq4_q: 'Addebitate commissioni?', faq4_a: '100% gratuito per l\'utente. WoW Train riceve il supporto di partner ufficiali senza alcun costo aggiuntivo per te. Trasparente, indipendente e sempre dalla tua parte.',
        faq5_q: 'I miei dati sono privati?', faq5_a: 'Non serve un account. Usiamo cookie essenziali e Google Analytics anonimo per capire il traffico — vedi l\'Informativa sulla privacy e la Cookie Policy. Non vendiamo dati personali.',
        more_countries: 'Altri paesi', footer_blog: 'Blog', footer_about: 'Chi siamo', footer_privacy: 'Informativa privacy', footer_cookies: 'Politica dei cookie', footer_imprint: 'Note legali', footer_support: 'Supporto', footer_terms: 'Termini d\'uso', footer_contact: 'Contatto',
        modal_copy_btn: 'Copia itinerario',
        cookie_text: 'Utilizziamo cookie essenziali e analisi anonime per migliorare la tua esperienza.', cookie_accept: 'Accetta', cookie_decline: 'Rifiuta', explore_show_all: 'Vedi tutte le tratte', explore_show_fewer: 'Vedi meno tratte',
        footer_copy: '© 2026 GLOSX — Tutti i diritti riservati.',
        footer_disclaimer: 'WoW Train è una piattaforma di viaggio indipendente. Le prenotazioni vengono elaborate secondo i termini del partner corrispondente; non siamo parte di tale transazione. Potremmo ricevere una commissione sugli acquisti qualificati senza costi aggiuntivi per te.',
        scenic_book: 'Prenota', preview_label: 'Guardalo in azione', preview_title1: 'Progettata per', preview_title2: 'veri viaggiatori.', preview_lead: 'Rilevamento GPS, orari in tempo reale, percorsi panoramici e traduttore integrato — tutto in tasca.', ss_home: 'Scegli il tuo paese', ss_board: 'Tabellone partenze', ss_live: 'Orari di ogni percorso',
        stats_prose: 'Prenota i treni in <strong>30 paesi</strong> con Omio — qualsiasi collegamento, con la ricerca già compilata. <strong>Oltre 4.500 collegamenti</strong> tra <strong>165 città</strong> — gratis, senza registrazione.', stat_live: 'Online ora',
        trust_data: 'Viaggi pianificati con IA sulle principali reti ferroviarie europee',
        trust_b1: 'Itinerari generati con IA', trust_b2: 'Prenotazione tramite partner verificati', trust_b3: 'Nessuna registrazione', trust_b4: 'Gratuito', trust_klook: 'Prenotazioni gestite ufficialmente da Klook',trust_omio:'Prenotazioni gestite ufficialmente da Omio',
        ai_demo_badge: 'Esempio · ogni scheda è una tratta (città → città)',
        nav_adventure: 'Pianifica la tua avventura',
        adv_label: 'Pianifica la tua avventura', adv_title1: 'Costruisci la tua', adv_title2: 'avventura.',
        adv_lead: 'Scegli un archetipo di viaggio e tracceremo la catena logica di treni reali che ti porta di città in città — ogni connessione, una scena.',
        route_classic: 'Percorso Classico (Francia–Italia)', route_alpine: 'Percorso Alpino (Svizzera–Austria)', route_imperial: 'Percorso Imperiale (Europa Centrale)',
        tl_empty: 'Tocca un percorso per aprire la sua linea del tempo.', wt_close_aria: 'Chiudi percorso',
        disc_cta_title: 'Oggi partiamo per…?',
        reviews_label: 'Storie del Vagone', reviews_title1: 'Voci del', reviews_title2: 'viaggio.',
        reviews_lead: 'Quello che ricordano davvero non è la destinazione — è il momento in cui il treno ha cambiato tutto.', reviews_disclaimer: 'Le card qui sotto sono esempi illustrativi. Condividi il tuo vero momento WoW qui sotto — verrà pubblicato dopo una breve revisione.',
        wt_momento: 'Momento WoW:',
        rv1_route: 'Parigi ➔ Milano · Percorso Classico', rv1_body: 'Puro comfort. Ho attraversato le Alpi con un caffè caldo e il laptop aperto — arrivata a Milano riposata, non distrutta come dopo un volo.',
        rv2_route: 'Zurigo ➔ Vienna · Percorso Alpino', rv2_body: 'Zero stress. Un biglietto, coincidenze perfette, nessuna fila di sicurezza infinita. Mi sono seduto e ho semplicemente goduto.',
        rv3_route: 'Praga ➔ Budapest · Percorso Imperiale', rv3_body: 'Il paesaggio. Il Danubio è apparso attorno a una curva al tramonto e tutto il vagone è rimasto in silenzio. Nessun oblò d\'aereo ti dà questo.',
        rv_ph_name: 'Nome, Paese', rv_ph_route: 'Il tuo percorso in treno', rv_ph_body: 'Il tuo momento WoW in treno...', rv_publish: 'Pubblica', rv_ok: 'Grazie! In attesa di revisione.', rv_error_empty: 'Inserisci nome e commento.', rv_chars_label: 'caratteri rimanenti',
        ai_label: 'Pianificatore IA', ai_title1: 'Descrivi il tuo', ai_title2: 'viaggio dei sogni.',
        ai_subtitle: 'Da semplici collegamenti città a città ad avventure complesse di più giorni — la nostra IA pianifica il perfetto itinerario ferroviario.',
        ai_generate: 'Genera itinerario', ai_reset: '↺ Crea un\'altra route', ai_restore: 'Vedi il mio ultimo percorso →', ai_buy_ticket: 'Vedi orari e prenota il biglietto →', ai_view_options: 'Vedi le opzioni →',
        ai_input_ph: 'Treno da Zurigo a Milano', ai_suggest_label: 'Tratte popolari:',
        ai_plan_hotels: 'Hotel in evidenza per tappa', ai_hotel_budget_alt: 'Vedi opzioni economiche a {city} →', ai_plan_copy: 'Copia itinerario', ai_plan_copied: 'Copiato', ai_hotel_link: 'Vedi hotel →', ai_hotel_price: 'Vedi prezzo attuale →', ai_kiwi_cta: 'Prenota un transfer privato a', ai_stop_label: 'TAPPA', ai_budget_label: 'Budget di viaggio stimato', ai_budget_trains: 'Treni (questo percorso)', ai_budget_daily: 'Ostello + cibo, al giorno', ai_budget_disclaimer: 'Solo stime, basate su medie pubbliche di viaggio economico — i prezzi reali variano in base al fornitore, alla stagione e alla data di prenotazione. Conferma sempre il prezzo finale prima di acquistare.', ai_high_demand: 'Stiamo riscontrando molta richiesta in questo momento — riprova tra poco, oppure scegli una delle rotte popolari qui sopra.', ai_trust_note: 'Prenotazione sicura tramite la nostra partnership ufficiale con Klook',ai_trust_note_omio:'Prenotazione sicura tramite la nostra partnership ufficiale con Omio', ai_multileg_note: 'Questo viaggio ha {n} tappe — prenota ognuna separatamente, come in qualsiasi viaggio in treno tra più paesi.', ai_tramo_modal_title: 'WoW Train', ai_tramo_modal_body: 'Stiamo cercando gli orari per questa tappa. Scegli il treno che preferisci nella scheda Omio appena aperta, poi torna qui per passare alla prossima.', ai_tramo_modal_btn: 'Scelto → tappa successiva', ai_tramo_final_title: '🎉 Itinerario completato!', ai_tramo_final_body: 'Tutte le tue tappe sono pronte nell\'altra scheda. Completa il pagamento sicuro su Omio per ogni tappa per ricevere i biglietti. Buon viaggio!', ai_tramo_final_btn: 'Chiudi', discover_1_country: 'Austria · Gioiello nascosto', discover_1_route: 'Treno per Hallstatt + traghetto sul lago', discover_1_season: 'Periodo ideale: mag–set · ~3h 30 da Salisburgo', discover_1_tip: 'Un borgo da favola su un lago alpino cristallino. Il treno ti lascia sulla sponda opposta e un piccolo traghetto ti porta dall\'altra parte — arrivare in auto non regala mai questa magia.', discover_2_country: 'Slovenia · Gioiello nascosto', discover_2_route: 'Via Lubiana · Ferrovia di Bohinj', discover_2_season: 'Periodo ideale: giu–set · chiesetta sull\'isola e castello', discover_2_tip: 'Una chiesetta su un\'isola in un lago color smeraldo, sotto un castello a picco sulla roccia. Due stazioni, un segreto: scegli quella giusta e il treno ti lascia proprio sull\'acqua.', discover_3_country: 'Svizzera · Gioiello nascosto', discover_3_route: 'Via Interlaken · Berner Oberland Bahn', discover_3_season: 'Periodo ideale: giu–ott · 72 cascate attive', discover_3_tip: 'Una valle di 72 cascate sotto pareti di roccia verticali. Nessuna linea diretta — cambia a Interlaken su un trenino di montagna che è già metà della magia.', discover_4_country: 'Francia · Gioiello nascosto', discover_4_route: 'TGV diretto da Parigi (~2h20)', discover_4_season: 'Periodo ideale: mercatini di dicembre e fiori di primavera', discover_4_tip: 'La "Piccola Venezia" dell\'Alsazia — case a graticcio e canali fioriti, a pochi passi da una stazione TGV diretta.', discover_5_country: 'Germania → Italia', discover_5_route: 'EuroCity attraverso il passo del Brennero', discover_5_season: '~7h · Alpi, Tirolo e valle dell\'Adige', discover_5_tip: 'Uno dei percorsi più panoramici d\'Europa — dalla Baviera, attraverso le Alpi, tra i vigneti fino al bordo della laguna veneziana.', discover_6_country: 'Francia → Italia', discover_6_route: 'TGV / Frecciarossa · traforo del Fréjus', discover_6_season: 'Attraversando le Alpi · dalla Francia al Piemonte', discover_6_tip: 'Dalle rive di Lione alla barocca Torino, attraversando la Valle della Maurienne e lo storico traforo alpino verso l\'Italia.', discover_7_country: 'Francia → Spagna', discover_7_route: 'TGV diretto ad alta velocità', discover_7_season: '~6h30 · centro città a centro città', discover_7_tip: 'Un unico treno da Parigi, attraverso il sud della Francia e i Pirenei, dritto nel cuore di Barcellona.', discover_8_country: 'Francia → Paesi Bassi', discover_8_route: 'Eurostar diretto · via Bruxelles', discover_8_season: '~3h20 · diverse partenze al giorno', discover_8_tip: 'Dai caffè di Parigi ai canali di Amsterdam in un unico balzo ad alta velocità — batte facilmente l\'aereo porta a porta.', discover_watch: '▶ Video + guida', rv4_route: 'La Spezia → Vernazza · Cinque Terre', rv4_body: 'Cinque borghi in un solo pomeriggio, salendo e scendendo dal trenino costiero. In auto sarebbe stato un incubo per parcheggiare.', rv5_route: 'Interlaken → Lauterbrunnen · Alpi', rv5_body: 'Il treno costeggiava la montagna e sotto si apriva una valle piena di cascate. Mi è davvero scappato un urlo.', rv6_route: 'Madrid → Barcellona · AVE', rv6_body: 'Dal centro di Madrid al cuore di Barcellona in 2h30, più veloce dell\'aereo se conti l\'aeroporto. Cambia tutto.', rv7_route: 'Vienna → Venezia · Treno notturno', rv7_body: 'Mi sono addormentato a Vienna e svegliato davanti alla laguna di Venezia. Ho risparmiato una notte in hotel e sono arrivato con tutta la giornata davanti.', rv8_route: 'Porto → Pocinho · Valle del Douro', rv8_body: 'La linea segue il fiume tra vigneti terrazzati. Uno dei viaggi in treno più belli che abbia mai fatto, e quasi nessun turista.', explore_routes_title: 'Esplora le rotte in treno in Europa', explore_routes_sub: 'Orari, prezzi e consigli per i percorsi in treno più popolari in tutta Europa.', ios_install_title: 'Installa WoW Train', ios_install_text: 'Tocca Condividi, poi "Aggiungi alla schermata Home".', ios_install_dismiss: 'Chiudi', pwa_install_title: 'Installa WoW Train', pwa_install_text: 'Aggiungila alla schermata Home per un accesso rapido, senza passare dallo store.', pwa_install_cta: 'Installa',
        popular_routes_label: '★ Percorsi popolari · prenota subito',
      },
      pt: {
        nav_scenic: 'Comboios panorâmicos', nav_discover: 'Descubramos juntos', nav_essentials: 'Essenciais de viagem', nav_features: 'Funcionalidades', nav_download: 'Começar', nav_routes: 'Rotas', nav_plan: 'Planear', nav_explore: 'Explorar', chip_spain: 'Espanha', chip_switzerland: 'Suíça', chip_france: 'França', chip_germany: 'Alemanha', chip_italy: 'Itália', chip_belgium: 'Bélgica', chip_netherlands: 'Países Baixos', chip_austria: 'Áustria', chip_uk: 'Reino Unido', chip_czechia: 'Chéquia', chip_norway: 'Noruega', chip_portugal: 'Portugal', chip_slovenia: 'Eslovênia', chip_sweden: 'Suécia', chip_denmark: 'Dinamarca', chip_hungary: 'Hungria', ai_suggest_paris: 'Madrid a Paris', ai_suggest_mb: 'Madrid → Barcelona', ai_suggest_pl: 'Paris → Londres', ai_suggest_pb: 'Paris → Barcelona', ai_suggest_mv: 'Munique → Veneza', ai_suggest_rv: 'Roma → Veneza', ai_suggest_alps: 'Alpes suíços', ai_suggest_italy: '5 dias Itália',
        partners_see_all: 'Ver todos os essenciais →', region_europe: 'Europa', region_japan: 'Japão', nav_ai: 'Planejador IA', scenic_board: 'Comboios panorâmicos na Europa', ai_swap: 'Inverter origem e destino', partner_hotels_city: 'Hotéis por cidade →', partner_attractions: 'Atrações', partner_transfers: 'Transfers', partner_esim: 'eSIM', partner_insurance: 'Seguro', partner_luggage: 'Bagagem', partner_hotels: 'Hotéis',
        hero_badge: 'Planificador IA de comboios europeus',
        hero_h1: 'Planeador IA de trens na Europa',
        hero_title1: 'Descreve a tua viagem.', hero_title2: 'Nós planeamos os comboios.', tab_ai: 'Planeador IA', tab_roulette: 'Roleta de destinos', tab_countries: 'Rotas por país', search_label: 'A tua viagem de comboio', ben_klook_t: 'Reservas com a Klook',ben_omio_t:'Reservas com a Omio', ben_klook_d: 'Pagamento seguro na plataforma oficial.', ben_rt_t: 'Dados em tempo real', ben_rt_d: 'Horários e atrasos de fontes oficiais.', ben_free_t: 'Grátis e sem conta', ben_free_d: 'Sem subscrição nem custos ocultos.', scenic_featured: 'Rota em destaque', route_see: 'Ver itinerário', guides_label: 'Guias e inspiração', guides_title: 'Tudo o que precisas antes de entrar no comboio.', guides_lead: 'Conselhos práticos para viajar de comboio pela Europa: erros a evitar, bilhetes baratos e passes.', guides_by: 'Equipa WoW Train', guides_all: 'Ver todos os guias', features_banner: 'Pensado para quem viaja de mochila às costas.', stop_arrival: 'Chegada', g1_tag: 'Travel Guide', g1_title: 'Europe Train Survival Guide: 5 Mistakes That Can Cost You Big', g2_tag: 'Budget Rail', g2_title: 'Cheap Train Tickets Europe 2026: How to Get the Best Deals', g3_tag: 'Rail Travel', g3_title: 'Eurail Pass vs Point-to-Point Tickets 2026: Which Saves You More?', route_classic_stops: 'Paris → Lyon → Turim → Milão · alta velocidade, ~7–8 h', route_alpine_stops: 'Zurique → Sargans → Innsbruck → Viena · Railjet ÖBB/SBB', route_imperial_stops: 'Praga → Brno → Viena → Budapeste · Railjet / EuroCity',
        hero_subtitle: 'Diz-nos onde queres ir — a nossa IA constrói o itinerário completo, liga-te para comprar os bilhetes e encontra hotéis ao longo do caminho.',
        hero_ai_cta: 'Planear a minha viagem com IA →', hero_search_link: 'Já conheces o teu percurso? Pesquisa direto →',
        search_from: 'De', search_to: 'Para', search_date: 'Data', search_btn: 'Bilhetes e horários →',
        stat_world: 'Europa e além', stat_free_val: 'Grátis', stat_free: 'Sem custo, para sempre', stat_realtime_val: 'Tempo real', stat_realtime: 'Partidas ao vivo 24/7', stat_noreg_val: 'Sem registo', stat_noreg: 'Abra e pesquise, sem conta',
        scenic_label: 'Rotas europeias icónicas', scenic_title1: 'Experiências em', scenic_title2: 'comboio panorâmico.',
        scenic_lead: 'As viagens de comboio mais espetaculares da Europa — reserve diretamente aqui.',
        scenic_more: 'Ver mais rotas', scenic_less: 'Ver menos',
        partners_label: 'Tudo para a sua viagem', partners_title1: 'Essenciais de viagem', partners_title2: 'para a Europa.',
        partners_lead: 'Serviços selecionados que complementam a sua viagem de comboio.',
        vip_label: 'Parceiros de confiança', vip_booking: 'Hotéis e estadias →', vip_tripadvisor: 'Passeios e atividades →', vip_klook_hotels: 'Escolha sua cidade →',
        disc_label: 'Comunidade', disc_title1: 'Descubramos', disc_title2: 'juntos.', disc_lead: 'Vilas e recantos da Europa que só se encontram de comboio — partilhados por viajantes, para viajantes.', disc_cta_title: 'Hoje vamos para…?', disc_cta_text: 'Roda a roleta: um par real e o itinerário monta-se sozinho.', disc_cta_btn: 'Rodar a roleta', disc_cta_again: 'Escolhe outra', disc_cta_this: 'Fico com esta',
        hoy_seo_cta: 'Roleta de destinos', hoy_h1: 'Hoje vamos para…?', hoy_lead: 'Roda um par real de cidades europeias. O itinerário de comboio monta-se sozinho — e podes reservar esse bilhete.', hoy_body: 'Cada resultado é uma rota WoW Train já documentada, não uma cidade ao acaso. Abre o par, vê os troços e segue para a Omio para horários e bilhetes. Grátis, sem conta.', hoy_faq1_q: 'O destino é ao acaso?', hoy_faq1_a: 'Ao acaso entre pares reais que já publicamos como guias. Se não se reserva de comboio, não aparece.', hoy_faq2_q: 'Tenho de ficar com o resultado?', hoy_faq2_a: 'Não. Roda outra vez, escreve um par no planeador ou abre um guia. A roleta é para quando não te decides.', hoy_faq3_q: 'Onde compro o bilhete?', hoy_faq3_a: 'Na Omio, com o nosso link de parceiro oficial. A WoW Train não te cobra extra.', hoy_more: 'Mais rotas de comboio', hoy_home: 'Voltar ao planeador',
        p_klook_title: 'City Pass', p_klook_desc: 'Madrid, Barcelona, Paris, Roma, Londres, Berlim — transporte ilimitado e entrada prioritária nas principais atrações.', p_klook_cta: 'Ver passes →',
        p_kiwi_title: 'Transfer aeroporto', p_kiwi_desc: 'Táxi privado a partir de qualquer grande aeroporto europeu até ao seu hotel ou estação. Preço fixo, sem surpresas.', p_kiwi_cta: 'Reservar transfer →',
        p_yesim_title: 'eSIM Europa', p_yesim_desc: 'Mantenha-se ligado em mais de 30 países europeus desde €4.90. Ativação instantânea no seu telefone — sem trocar de SIM.', p_yesim_cta: 'Ativar eSIM →',
        p_tiqets_title: 'Bilhetes para atrações', p_tiqets_desc: 'Entrada prioritária na Sagrada Família, Coliseu, Louvre, Torre Eiffel e mais de 6.000 atrações na Europa.', p_tiqets_cta: 'Ver bilhetes →',
        p_storage_title: 'Guardar bagagem', p_storage_desc: 'Custódia segura de bagagem em mais de 1.000 locais nas cidades europeias. Deixe as suas malas desde €5 e explore livremente.', p_storage_cta: 'Encontrar depósito →',
        p_car_title: 'Aluguel de carro', p_car_cta: 'Alugar carro →', p_insurance_title: 'Seguro de viagem', p_insurance_cta: 'Proteja-se →',
        features_label: 'Porquê WoW Train', features_title1: 'Feito para viajantes', features_title2: 'que se movem depressa.',
        features_lead: 'Sem subscrições, sem paywalls. Apenas dados em tempo real e ferramentas inteligentes.',
        f1_title: 'Horários de cada rota', f1_desc: 'Primeiro e último comboio, comboios por dia e duração de cada rota, com dados abertos dos operadores. Na Suíça, partidas ao vivo.',
        f2_title: 'O teu comboio, o teu mundo', f2_desc: 'Espanha, França, Alemanha, Suíça, Itália e mais — tudo numa única interface.',
        f3_title: 'Comboios na Europa e no Japão', f3_desc: 'Procura comboios entre as principais cidades da Europa e do Japão e compra na Omio ou na Klook.',
        f4_title: 'Sem taxas de consultoria', f4_desc: 'Planifique rotas europeias complexas 100% grátis. Sem agência de viagens necessária.',
        f5_title: 'Itinerário com IA', f5_desc: 'Descreve a tua viagem e a IA monta cada troço, com hotéis e coisas para fazer em cada paragem.',
        f6_title: 'Ecossistema unificado', f6_desc: 'Rotas de comboio, eSIM e essenciais de viagem — tudo para a sua viagem num só lugar.',
        dl_title: 'Comece a sua viagem agora.',
        dl_subtitle: 'Pesquise comboios, explore rotas panorâmicas e reserve com parceiros verificados — diretamente do navegador, sem app.',
        dl_web: 'Pesquisar comboios', dl_scenic: 'Explorar rotas panorâmicas',
        ai_route_meta_train: '✦ Comboio de {from} para {to}',
        faq_label: 'Perguntas frequentes', faq_title1: 'Tudo o que', faq_title2: 'precisa de saber.',
        faq1_q: 'O que é o WoW Train?', faq1_a: 'Uma plataforma independente e gratuita para desenhar itinerários ferroviários cénicos pela Europa. Sem conta, sem subscrição — explore, planeie e reserve através de parceiros certificados.',
        faq2_q: 'Como reservo um bilhete?', faq2_a: 'Ligamo-lo diretamente e de forma transparente a parceiros oficiais como a Omio. Pesquise a sua rota, clique em "Ver horários →" e complete a reserva na plataforma do parceiro.',
        faq3_q: 'Como partilho a minha experiência?', faq3_a: 'Use o formulário interativo: escreva o seu momento WoW (máx. 140 caracteres), escolha uma classificação por estrelas e clique em Publicar. A sua avaliação fica disponível em tempo real.',
        faq4_q: 'Cobram comissões?', faq4_a: '100% gratuito para o utilizador. O WoW Train recebe apoio de parceiros oficiais sem custos adicionais para si. Transparente, independente e sempre do seu lado.',
        faq5_q: 'Os meus dados são privados?', faq5_a: 'Não é preciso conta. Usamos cookies essenciais e Google Analytics anónimo para perceber o tráfego — ver a Política de privacidade e a Política de cookies. Não vendemos dados pessoais.',
        more_countries: 'Mais países', footer_blog: 'Blog', footer_about: 'Sobre nós', footer_privacy: 'Política de privacidade', footer_cookies: 'Política de cookies', footer_imprint: 'Aviso legal', footer_support: 'Suporte', footer_terms: 'Termos de utilização', footer_contact: 'Contacto',
        modal_copy_btn: 'Copiar itinerário',
        cookie_text: 'Utilizamos cookies essenciais e análises anónimas para melhorar a sua experiência.', cookie_accept: 'Aceitar', cookie_decline: 'Recusar', explore_show_all: 'Ver todas as rotas', explore_show_fewer: 'Ver menos rotas',
        footer_copy: '© 2026 GLOSX — Todos os direitos reservados.',
        footer_disclaimer: 'WoW Train é uma plataforma de viagens independente. As reservas são processadas segundo os termos do parceiro correspondente; não somos parte dessa transação. Podemos receber uma comissão por compras qualificadas sem custo adicional para si.',
        scenic_book: 'Reservar', preview_label: 'Veja em ação', preview_title1: 'Projetada para', preview_title2: 'viajantes a sério.', preview_lead: 'Deteção por GPS, horários em tempo real, rotas cénicas e tradutor integrado — tudo no seu bolso.', ss_home: 'Escolha o seu país', ss_board: 'Painel de partidas', ss_live: 'Partidas ao vivo',
        stats_prose: 'Reserve comboios em <strong>30 países</strong> com a Omio — qualquer ligação, com a pesquisa já preenchida. <strong>Mais de 4.500 ligações</strong> entre <strong>165 cidades</strong> — grátis, sem cadastro.', stat_live: 'A navegar agora',
        trust_data: 'Viagens planeadas com IA nas principais redes ferroviárias europeias',
        trust_b1: 'Itinerários gerados com IA', trust_b2: 'Reserva através de parceiros verificados', trust_b3: 'Sem registo', trust_b4: 'Gratuito', trust_klook: 'Reservas processadas oficialmente pela Klook',trust_omio:'Reservas processadas oficialmente pela Omio',
        ai_demo_badge: 'Exemplo · cada cartão é um trecho (cidade → cidade)',
        nav_adventure: 'Planeia a tua aventura',
        adv_label: 'Planeia a tua aventura', adv_title1: 'Constrói a tua', adv_title2: 'aventura.',
        adv_lead: 'Escolhe um arquétipo de viagem e traçamos a cadeia lógica de comboios reais que te leva de cidade em cidade — cada ligação, uma cena.',
        route_classic: 'Rota Clássica (França–Itália)', route_alpine: 'Rota Alpina (Suíça–Áustria)', route_imperial: 'Rota Imperial (Europa Central)',
        tl_empty: 'Toca numa rota para abrir a sua linha do tempo.', wt_close_aria: 'Fechar rota',
        disc_cta_title: 'Hoje vamos para…?',
        reviews_label: 'Histórias do Vagão', reviews_title1: 'Vozes da', reviews_title2: 'viagem.',
        reviews_lead: 'O que realmente recordam não é o destino — é o momento em que o comboio mudou tudo.', reviews_disclaimer: 'Os cartões abaixo são exemplos ilustrativos. Partilhe o seu momento WoW real abaixo — é publicado após uma breve revisão.',
        wt_momento: 'Momento WoW:',
        rv1_route: 'Paris ➔ Milão · Rota Clássica', rv1_body: 'Puro conforto. Atravessei os Alpes com um café quente e o portátil aberto — cheguei a Milão descansada, não destruída como depois de um voo.',
        rv2_route: 'Zurique ➔ Viena · Rota Alpina', rv2_body: 'Zero stress. Um bilhete, ligações que encaixaram, sem as intermináveis filas de segurança. Sentei-me e simplesmente desfrutei.',
        rv3_route: 'Praga ➔ Budapeste · Rota Imperial', rv3_body: 'A paisagem. O Danúbio apareceu numa curva ao pôr do sol e todo o vagão ficou em silêncio. Nenhuma janela de avião te dá isso.',
        rv_ph_name: 'Nome, País', rv_ph_route: 'O teu percurso de comboio', rv_ph_body: 'O teu momento WoW no comboio...', rv_publish: 'Publicar', rv_ok: 'Obrigado! Pendente de revisão.', rv_error_empty: 'Preenche o nome e o comentário.', rv_chars_label: 'caracteres restantes',
        ai_label: 'Planeador IA', ai_title1: 'Descreve a tua', ai_title2: 'viagem dos sonhos.',
        ai_subtitle: 'De simples ligações cidade a cidade a aventuras complexas de vários dias — a nossa IA planeia a perfeita rota ferroviária.',
        ai_generate: 'Gerar itinerário', ai_reset: '↺ Criar outra rota', ai_restore: 'Ver minha última rota →', ai_buy_ticket: 'Ver horários e reservar bilhete →', ai_view_options: 'Ver opções →',
        ai_input_ph: 'Comboio de Zurique a Milão', ai_suggest_label: 'Pares populares:',
        ai_plan_hotels: 'Hotel em destaque por parada', ai_hotel_budget_alt: 'Ver opções econômicas em {city} →', ai_plan_copy: 'Copiar itinerário', ai_plan_copied: 'Copiado', ai_hotel_link: 'Ver hotéis →', ai_hotel_price: 'Ver preço atual →', ai_kiwi_cta: 'Reservar traslado privado em', ai_stop_label: 'PARAGEM', ai_budget_label: 'Orçamento estimado da viagem', ai_budget_trains: 'Trens (esta rota)', ai_budget_daily: 'Hostel + comida, por dia', ai_budget_disclaimer: 'Apenas estimativas, baseadas em médias públicas de viagens econômicas — os preços reais variam de acordo com o fornecedor, a temporada e a data de reserva. Confirme sempre o preço final antes de comprar.', ai_high_demand: 'Estamos com muita demanda agora — tente novamente em instantes, ou escolha uma das rotas populares acima.', ai_trust_note: 'Reserva segura através da nossa parceria oficial com a Klook',ai_trust_note_omio:'Reserva segura através da nossa parceria oficial com a Omio', ai_multileg_note: 'Esta viagem tem {n} trechos — reserve cada um separadamente, como em qualquer viagem de trem por vários países.', ai_tramo_modal_title: 'WoW Train', ai_tramo_modal_body: 'Estamos procurando os horários deste trecho. Escolha o trem que preferir na aba do Omio que acabou de abrir e volte aqui para seguir para o próximo.', ai_tramo_modal_btn: 'Escolhi → próximo trecho', ai_tramo_final_title: '🎉 Itinerário completo!', ai_tramo_final_body: 'Todos os seus trechos estão prontos na outra aba. Conclua o pagamento seguro no Omio para cada trecho para receber seus tickets. Boa viagem!', ai_tramo_final_btn: 'Fechar', discover_1_country: 'Áustria · Joia escondida', discover_1_route: 'Trem até Hallstatt + balsa no lago', discover_1_season: 'Melhor época: mai–set · ~3h30 de Salzburgo', discover_1_tip: 'Uma vila de conto de fadas em um lago alpino cristalino. O trem te deixa na margem oposta e uma pequena balsa faz a travessia — chegar de carro nunca é tão mágico.', discover_2_country: 'Eslovênia · Joia escondida', discover_2_route: 'Via Liubliana · Ferrovia de Bohinj', discover_2_season: 'Melhor época: jun–set · igreja na ilha e castelo', discover_2_tip: 'Uma igreja em uma ilha num lago esmeralda, sob um castelo no penhasco. Duas estações, um segredo: escolha a certa e o trem te deixa à beira da água.', discover_3_country: 'Suíça · Joia escondida', discover_3_route: 'Via Interlaken · Berner Oberland Bahn', discover_3_season: 'Melhor época: jun–out · 72 cachoeiras ativas', discover_3_tip: 'Um vale com 72 cachoeiras sob paredões verticais. Sem linha direta — faça baldeação em Interlaken para um trenzinho de montanha que já é metade da magia.', discover_4_country: 'França · Joia escondida', discover_4_route: 'TGV direto desde Paris (~2h20)', discover_4_season: 'Melhor época: mercados de dezembro e flores de primavera', discover_4_tip: 'A "Pequena Veneza" da Alsácia — casas de enxaimel e canais floridos, a poucos passos de uma estação TGV direta.', discover_5_country: 'Alemanha → Itália', discover_5_route: 'EuroCity pelo passo do Brenner', discover_5_season: '~7h · Alpes, Tirol e vale do Adige', discover_5_tip: 'Um dos trajetos mais panorâmicos da Europa — da Baviera, cruzando os Alpes, descendo entre vinhedos até a beira da lagoa de Veneza.', discover_6_country: 'França → Itália', discover_6_route: 'TGV / Frecciarossa · túnel de Fréjus', discover_6_season: 'Cruzando os Alpes · da França ao Piemonte', discover_6_tip: 'Da beira do rio em Lyon até a barroca Turim, atravessando o vale de Maurienne e o histórico túnel alpino rumo à Itália.', discover_7_country: 'França → Espanha', discover_7_route: 'TGV direto de alta velocidade', discover_7_season: '~6h30 · centro a centro', discover_7_tip: 'Um único trem desde Paris, cruzando o sul da França e os Pirineus, direto ao coração de Barcelona.', discover_8_country: 'França → Países Baixos', discover_8_route: 'Eurostar direto · via Bruxelas', discover_8_season: '~3h20 · várias partidas por dia', discover_8_tip: 'Dos cafés de Paris aos canais de Amsterdã em um único salto de alta velocidade — supera facilmente o avião porta a porta.', discover_watch: '▶ Vídeo + guia', rv4_route: 'La Spezia → Vernazza · Cinque Terre', rv4_body: 'Cinco vilarejos em uma única tarde, entrando e saindo do trenzinho costeiro. De carro teria sido um pesadelo para estacionar.', rv5_route: 'Interlaken → Lauterbrunnen · Alpes', rv5_body: 'O trem seguia rente à montanha e um vale cheio de cachoeiras se abriu logo abaixo. Eu literalmente dei um grito.', rv6_route: 'Madrid → Barcelona · AVE', rv6_body: 'Do centro de Madrid ao coração de Barcelona em 2h30, mais rápido que voar se contar o tempo de aeroporto. Mudou tudo.', rv7_route: 'Viena → Veneza · Trem noturno', rv7_body: 'Adormeci em Viena e acordei com a lagoa de Veneza à vista. Economizei uma noite de hotel e cheguei com o dia todo pela frente.', rv8_route: 'Porto → Pocinho · Vale do Douro', rv8_body: 'A linha segue o rio por entre vinhedos em terraços. Uma das viagens de trem mais bonitas que já fiz, e quase sem turistas.', explore_routes_title: 'Explore rotas de trem pela Europa', explore_routes_sub: 'Horários, preços e dicas para os trajetos de trem mais populares pela Europa.', ios_install_title: 'Instalar o WoW Train', ios_install_text: 'Toque em Compartilhar e depois em "Adicionar à Tela de Início".', ios_install_dismiss: 'Fechar', pwa_install_title: 'Instalar WoW Train', pwa_install_text: 'Adicione à tela de início para acesso rápido, sem passar pela loja de apps.', pwa_install_cta: 'Instalar',
        popular_routes_label: '★ Rotas populares · reserve na hora',
      },
      ja: {
        "nav_scenic": "展望列車",
        "nav_discover": "いっしょに発見",
        "nav_essentials": "旅の必需品",
        "nav_features": "機能",
        "nav_download": "はじめる",
        "nav_routes": "路線",
        "nav_plan": "計画",
        "nav_explore": "探す",
        "chip_spain": "スペイン",
        "chip_switzerland": "スイス",
        "chip_france": "フランス",
        "chip_germany": "ドイツ",
        "chip_italy": "イタリア",
        "chip_belgium": "ベルギー",
        "chip_netherlands": "オランダ",
        "chip_austria": "オーストリア",
        "chip_uk": "イギリス",
        "chip_czechia": "チェコ", "chip_norway": "ノルウェー", "chip_portugal": "ポルトガル", "chip_slovenia": "スロベニア", "chip_sweden": "スウェーデン",
        "chip_denmark": "デンマーク",
        "chip_hungary": "ハンガリー",
        "ai_suggest_paris": "マドリードからパリ",
        "ai_suggest_mb": "マドリード → バルセロナ",
        "ai_suggest_pl": "パリ → ロンドン",
        "ai_suggest_pb": "パリ → バルセロナ",
        "ai_suggest_mv": "ミュンヘン → ベネチア",
        "ai_suggest_rv": "ローマ → ベネチア",
        "ai_suggest_alps": "スイスアルプス",
        "ai_suggest_italy": "イタリア5日間",
        "partners_see_all": "必需品をすべて見る →", "region_europe": "ヨーロッパ", "region_japan": "日本", "nav_ai": "AIプランナー", "scenic_board": "ヨーロッパの展望列車", "ai_swap": "出発地と到着地を入れ替える", "partner_hotels_city": "都市からホテル →", "partner_attractions": "観光", "partner_transfers": "送迎", "partner_esim": "eSIM", "partner_insurance": "保険", "partner_luggage": "荷物", "partner_hotels": "ホテル",
        "hero_badge": "ヨーロッパ鉄道のAIプランナー",
        "hero_h1": "ヨーロッパ鉄道ルートのAIプランナー",
        "hero_title1": "旅を話してください。",
        "hero_title2": "列車はこちらで組みます。",
        "tab_ai": "AIプランナー",
        "tab_roulette": "行き先ルーレット",
        "tab_countries": "国別の路線",
        "search_label": "あなたの旅",
        "ben_klook_t": "Klookで予約",ben_omio_t:"Omioで予約",
        "ben_klook_d": "公式サイトで安全に支払い。",
        "ben_rt_t": "リアルタイムのデータ",
        "ben_rt_d": "公式情報の時刻と遅延。",
        "ben_free_t": "無料、アカウント不要",
        "ben_free_d": "月額も隠れた費用もありません。",
        "scenic_featured": "注目の路線",
        "route_see": "旅程を見る",
        "guides_label": "ガイドとヒント",
        "guides_title": "乗車前に必要なこと。",
        "guides_lead": "ヨーロッパを列車で旅する実務ガイド。失敗しやすい点、安い切符、パスの選び方。",
        "guides_by": "WoW Train チーム",
        "guides_all": "ガイドをすべて見る",
        "features_banner": "リュックひとつで動く人のために。",
        "stop_arrival": "到着",
        "g1_tag": "旅のガイド",
        "g1_title": "ヨーロッパ列車サバイバルガイド：高くつく5つの失敗",
        "g2_tag": "節約",
        "g2_title": "2026年ヨーロッパの安い列車切符：うまく買う方法",
        "g3_tag": "列車の旅",
        "g3_title": "2026年ユーレイルパスと区間切符、どちらが得か",
        "route_classic_stops": "パリ → リヨン → トリノ → ミラノ · 高速 · 約7〜8時間",
        "route_alpine_stops": "チューリッヒ → ザルガンス → インスブルック → ウィーン · Railjet ÖBB/SBB",
        "route_imperial_stops": "プラハ → ブルノ → ウィーン → ブダペスト · Railjet / EuroCity",
        "hero_subtitle": "行きたい場所を教えてください。AIが旅程を組み、切符の購入につなぎ、途中のホテルも探します。",
        "hero_ai_cta": "AIで旅を組む →",
        "hero_search_link": "区間が決まっている？そのまま検索 →",
        "search_from": "出発",
        "search_to": "到着",
        "search_date": "日付",
        "search_btn": "切符と時刻を検索 →",
        "stat_world": "ヨーロッパとその先",
        "stat_free_val": "無料",
        "stat_free": "ずっと無料",
        "stat_realtime_val": "リアルタイム",
        "stat_realtime": "24時間の発車案内",
        "stat_noreg_val": "登録不要",
        "stat_noreg": "開いてすぐ検索",
        "scenic_label": "ヨーロッパの名路線",
        "scenic_title1": "景色のいい",
        "scenic_title2": "列車の旅。",
        "scenic_lead": "ヨーロッパでいちばん見ごたえのある列車の旅。ここからそのまま予約できます。",
        "scenic_more": "路線をもっと見る",
        "scenic_less": "閉じる",
        "partners_label": "旅に必要なもの",
        "partners_title1": "旅の必需品",
        "partners_title2": "ヨーロッパ編。",
        "partners_lead": "列車の旅を補う、選んだサービスです。",
        "vip_label": "信頼できるパートナー",
        "vip_booking": "ホテルと宿泊 →",
        "vip_tripadvisor": "ツアーとアクティビティ →",
        "vip_klook_hotels": "都市を選ぶ →",
        "disc_label": "コミュニティ",
        "disc_title1": "いっしょに",
        "disc_title2": "見つけよう。",
        "disc_lead": "列車でしかたどり着けないヨーロッパの町。旅人から旅人へ。",
        "disc_cta_title": "今日はどこへ行く？",
        "disc_cta_text": "実在する都市の組み合わせを回すと、旅程がひとりでに組まれます。",
        "disc_cta_btn": "ルーレットを回す",
        "disc_cta_again": "もう一度",
        "disc_cta_this": "これに決める",
        "hoy_seo_cta": "行き先ルーレット",
        "hoy_h1": "今日はどこへ行く？",
        "hoy_lead": "ヨーロッパの実在する都市ペアを回す。列車の旅程が組まれ、その切符を予約できます。",
        "hoy_body": "出る結果は、公開済みのWoW Trainの路線だけです。区間を開き、Omioで時刻と切符へ進みます。無料、アカウント不要。",
        "hoy_faq1_q": "行き先はランダムですか？",
        "hoy_faq1_a": "すでに列車ガイドとして出している都市ペアの中からランダムです。列車で予約できない組み合わせは出ません。",
        "hoy_faq2_q": "出た結果をそのまま使う必要がありますか？",
        "hoy_faq2_a": "いいえ。もう一度回すか、プランナーに区間を書くか、路線ガイドを開いてください。決められないときの道具です。",
        "hoy_faq3_q": "切符はどこで買いますか？",
        "hoy_faq3_a": "公式パートナーのリンクからOmioで買います。WoW Trainが上乗せすることはありません。",
        "hoy_more": "ほかの列車路線",
        "hoy_home": "プランナーに戻る",
        "p_klook_title": "シティパス",
        "p_klook_desc": "マドリード、バルセロナ、パリ、ローマ、ロンドン、ベルリン。乗り放題と人気スポットの優先入場。",
        "p_klook_cta": "パスを見る →",
        "p_kiwi_title": "空港送迎",
        "p_kiwi_desc": "ヨーロッパ主要空港からホテルや駅まで、定額の貸切タクシー。",
        "p_kiwi_cta": "送迎を予約 →",
        "p_yesim_title": "ヨーロッパeSIM",
        "p_yesim_desc": "30か国以上でつながるeSIM。€4.90から。SIMを差し替えず、その場で有効化。",
        "p_yesim_cta": "eSIMを有効化 →",
        "p_tiqets_title": "観光チケット",
        "p_tiqets_desc": "サグラダ・ファミリア、コロッセオ、ルーブル、エッフェル塔など、ヨーロッパ6,000以上の施設に優先入場。",
        "p_tiqets_cta": "チケットを見る →",
        "p_storage_title": "荷物預かり",
        "p_storage_desc": "ヨーロッパの都市1,000か所以上。€5から預けて、身軽に歩けます。",
        "p_storage_cta": "預け場所を探す →",
        "p_car_title": "レンタカー",
        "p_car_cta": "車を借りる →",
        "p_insurance_title": "旅行保険",
        "p_insurance_cta": "加入する →",
        "features_label": "WoW Trainを選ぶ理由",
        "features_title1": "すばやく動く",
        "features_title2": "旅人のために。",
        "features_lead": "月額も有料の壁もありません。リアルタイムのデータと道具だけです。",
        "f1_title": "路線ごとの時刻",
        "f1_desc": "各路線の始発・終電、1日の本数、所要時間を事業者のオープンデータで。スイスはリアルタイムの発車情報も。",
        "f2_title": "ヨーロッパをひとつの画面で",
        "f2_desc": "スペイン、フランス、ドイツ、スイス、イタリア、その先まで。",
        "f3_title": "ヨーロッパと日本の列車",
        "f3_desc": "ヨーロッパと日本の主要都市間の列車を探し、OmioまたはKlookで予約できます。",
        "f4_title": "相談料はゼロ",
        "f4_desc": "複数の国にまたがるルートも無料で組めます。旅行代理店は不要です。",
        "f5_title": "AIで旅程作成",
        "f5_desc": "旅の内容を書くだけで、AIが区間ごとの旅程を作成。各停車地のホテルや観光も。",
        "f6_title": "ひとつにまとめた旅",
        "f6_desc": "列車、eSIM、旅の必需品。必要なものを同じ場所に。",
        "dl_title": "いま、旅をはじめよう。",
        "dl_subtitle": "列車を探し、展望ルートを見て、確認済みのパートナーで予約。ブラウザだけで、アプリは不要です。",
        "dl_web": "いま列車を探す",
        "dl_scenic": "展望ルートを見る",
        "ai_route_meta_train": "✦ {from} から {to} への列車",
        "faq_label": "よくある質問",
        "faq_title1": "知っておきたい",
        "faq_title2": "こと。",
        "faq1_q": "WoW Trainとは？",
        "faq1_a": "ヨーロッパの列車の旅を組む、独立した無料のサイトです。アカウントも月額も不要。見て、組んで、認定パートナーから予約します。",
        "faq2_q": "切符はどう予約しますか？",
        "faq2_a": "Omioなどの公式パートナーへ、そのままつなぎます。区間を検索し、「時刻を見る →」を押して、パートナーの安全な画面で予約を終えます。",
        "faq3_q": "体験はどう共有しますか？",
        "faq3_a": "レビューフォームにWoWの瞬間を書き（140字まで）、星を選んで公開します。確認のあと、クラウドに表示されます。",
        "faq4_q": "手数料はかかりますか？",
        "faq4_a": "使う人は100%無料です。WoW Trainは公式パートナーからの報酬を受け取りますが、あなたへの上乗せはありません。",
        "faq5_q": "データは守られますか？",
        "faq5_a": "アカウントは不要です。サイトに必要なクッキーと、匿名のGoogleアナリティクスだけを使います。個人データを売ることはありません。",
        "more_countries": "ほかの国",
        "footer_blog": "ブログ",
        "footer_about": "このサイトについて",
        "footer_privacy": "プライバシー",
        "footer_cookies": "クッキー",
        "footer_imprint": "法的表示",
        "footer_support": "サポート",
        "footer_terms": "利用規約",
        "footer_contact": "連絡先",
        "modal_copy_btn": "旅程をコピー",
        "cookie_text": "サイトの動作に必要なクッキーと、体験を改善するための匿名の分析を使います。",
        "cookie_accept": "同意する",
        "cookie_decline": "拒否する",
        "explore_show_all": "すべての路線を見る",
        "explore_show_fewer": "少なく表示",
        "footer_copy": "© 2026 GLOSX — 無断転載を禁じます。",
        "footer_disclaimer": "WoW Trainは独立した旅行サイトです。予約はKlookなどの認定パートナーの条件で処理され、その取引の当事者ではありません。対象の購入から報酬を受け取ることがありますが、あなたへの追加料金はありません。",
        "scenic_book": "いま予約",
        "preview_label": "動きを見る",
        "preview_title1": "実際に旅する人の",
        "preview_title2": "ために。",
        "preview_lead": "GPS、リアルタイムの時刻、展望ルート、翻訳。ポケットの中に。",
        "ss_home": "国を選ぶ",
        "ss_board": "発車案内",
        "ss_live": "いまの発車",
        "stats_prose": "Omioで<strong>30か国</strong>の列車を予約。どの区間でも検索条件が入力済み。<strong>165都市</strong>間の<strong>4,500以上の区間</strong>。無料、登録不要。",
        "stat_live": "いま見ています",
        "trust_data": "ヨーロッパの主要鉄道網で、AIが組んだ旅",
        "trust_b1": "AIが組む旅程",
        "trust_b2": "確認済みパートナーで予約",
        "trust_b3": "登録不要",
        "trust_b4": "無料で使える",
        "trust_klook": "予約はKlookが公式に処理します",trust_omio:"予約はOmioが公式に処理します",
        "ai_demo_badge": "例 · 1枚のカードが1区間（都市 → 都市）",
        "nav_adventure": "冒険を組む",
        "adv_label": "自分の冒険を組む",
        "adv_title1": "自分で組む",
        "adv_title2": "冒険。",
        "adv_lead": "旅の型を選ぶと、都市から都市へ続く実際の列車をつなぎます。乗り継ぎのひとつが、ひとつの場面です。",
        "route_classic": "定番ルート（フランス–イタリア）",
        "route_alpine": "アルプスルート（スイス–オーストリア）",
        "route_imperial": "帝国ルート（中央ヨーロッパ）",
        "tl_empty": "路線をタップすると、時系列が開きます。",
        "wt_close_aria": "路線を閉じる",
        "reviews_label": "車両の話",
        "reviews_title1": "旅の途中の",
        "reviews_title2": "声。",
        "reviews_lead": "覚えているのは目的地ではなく、列車がすべてを変えた瞬間です。",
        "reviews_disclaimer": "下のカードは見本です。本当のWoWの瞬間は下から送れます。確認のあと公開されます。",
        "wt_momento": "WoWの瞬間：",
        "rv1_route": "パリ ➔ ミラノ · 定番ルート",
        "rv1_body": "ただ快適でした。熱いコーヒーと開いたパソコンのままアルプスを越え、ミラノには疲れてではなく休んで着きました。飛行機のあととは違います。",
        "rv2_route": "チューリッヒ ➔ ウィーン · アルプスルート",
        "rv2_body": "ストレスゼロ。切符は1枚、乗り継ぎはそのままつながり、終わりのない保安検査もありません。座って、ただ楽しめました。",
        "rv3_route": "プラハ ➔ ブダペスト · 帝国ルート",
        "rv3_body": "景色です。日没のカーブでドナウが現れ、車両が静まりました。飛行機の窓ではこうはなりません。",
        "rv_ph_name": "名前、国",
        "rv_ph_route": "あなたの列車の区間",
        "rv_ph_body": "列車でのWoWの瞬間…",
        "rv_publish": "公開する",
        "rv_ok": "ありがとうございます。確認待ちです。",
        "rv_error_empty": "名前とコメントを入力してください。",
        "rv_chars_label": "残り文字数",
        "ai_label": "AIルートプランナー",
        "ai_title1": "夢の旅を",
        "ai_title2": "話してください。",
        "ai_subtitle": "都市から都市までも、何日もかける旅も。AIが列車のルートを組みます。",
        "ai_generate": "旅程を作る",
        "ai_reset": "↺ 別のルートを作る",
        "ai_restore": "直前のルートを見る →",
        "ai_buy_ticket": "時刻を見て切符を予約 →",
        "ai_view_options": "選択肢を見る →",
        "ai_input_ph": "例：チューリッヒからミラノ",
        "ai_suggest_label": "人気の区間：",
        "ai_plan_hotels": "各停車地のおすすめ宿",
        "ai_hotel_budget_alt": "{city}の手頃な宿を見る →",
        "ai_plan_copy": "旅程をコピー",
        "ai_plan_copied": "コピーしました",
        "ai_hotel_link": "ホテルを探す →",
        "ai_hotel_price": "いまの料金を見る →",
        "ai_kiwi_cta": "貸切送迎を予約：",
        "ai_stop_label": "停車",
        "ai_budget_label": "旅費のめやす",
        "ai_budget_trains": "列車（このルート）",
        "ai_budget_daily": "ホステルと食事、1日あたり",
        "ai_budget_disclaimer": "めやすです。公開されている節約旅行の平均に基づき、事業者・季節・予約日で変わります。買う前に最終料金を確認してください。",
        "ai_high_demand": "いまアクセスが集中しています。少し待ってからもう一度試すか、上の人気ルートを選んでください。",
        "ai_trust_note": "公式のKlook提携による安全な予約",ai_trust_note_omio:"公式のOmio提携による安全な予約",
        "ai_multileg_note": "この旅は{n}区間です。国をまたぐ列車と同じく、区間ごとに予約します。",
        "ai_tramo_modal_title": "WoW Train",
        "ai_tramo_modal_body": "この区間の時刻を調べています。いま開いたOmioのタブで列車を選び、戻って次へ進んでください。",
        "ai_tramo_modal_btn": "選びました → 次の区間",
        "ai_tramo_final_title": "🎉 旅程がそろいました",
        "ai_tramo_final_body": "すべての区間がもう一つのタブにあります。区間ごとにOmioで安全な支払いを完了して切符を受け取ってください。よい旅を。",
        "ai_tramo_final_btn": "閉じる",
        "discover_1_place": "ハルシュタット", "discover_2_place": "ブレッド湖", "discover_3_place": "ラウターブルンネン", "discover_4_place": "コルマール", "discover_5_place": "ミュンヘン → ヴェネツィア", "discover_6_place": "リヨン → トリノ", "discover_7_place": "パリ → バルセロナ", "discover_8_place": "パリ → アムステルダム", "lang_aria": "言語", "discover_1_country": "オーストリア · 隠れた名所",
        "discover_1_route": "ハルシュタット行きの列車と湖のフェリー",
        "discover_1_season": "ベスト：5〜9月 · ザルツブルクから約3時間30分",
        "discover_1_tip": "鏡のようなアルプスの湖に浮かぶ、物語の村。列車は対岸に着き、小さなフェリーが湖を渡します。車ではこの感じになりません。",
        "discover_2_country": "スロベニア · 隠れた名所",
        "discover_2_route": "リュブリャナ経由 · ボーヒニ鉄道",
        "discover_2_season": "ベスト：6〜9月 · 島の教会と城",
        "discover_2_tip": "崖の城の下、エメラルドの湖に浮かぶ島の教会。駅は二つ。正しいほうを選ぶと、列車が水辺に着きます。",
        "discover_3_country": "スイス · 隠れた名所",
        "discover_3_route": "インターラーケン経由 · ベルナーオーバーラント鉄道",
        "discover_3_season": "ベスト：6〜10月 · 72の滝",
        "discover_3_tip": "切り立った崖の下に、72の滝がある谷。直通はありません。インターラーケンで山岳鉄道に乗り換えます。その列車自体が旅の半分です。",
        "discover_4_country": "フランス · 隠れた名所",
        "discover_4_route": "パリからTGV直通（約2時間20分）",
        "discover_4_season": "ベスト：12月の市と春の花",
        "discover_4_tip": "アルザスの「小さなベネチア」。木組みの家と花の運河が、TGV直通の駅から歩いてすぐです。",
        "discover_5_country": "ドイツ → イタリア",
        "discover_5_route": "ブレンナー峠を越えるEuroCity",
        "discover_5_season": "約7時間 · アルプス、チロル、アディジェの谷",
        "discover_5_tip": "ヨーロッパでも景色のよい区間のひとつ。バイエルンからアルプスを越え、ブドウ畑を下ってベネチアの潟のほとりへ。",
        "discover_6_country": "フランス → イタリア",
        "discover_6_route": "TGV / フレッチャロッサ · フレジュストンネル",
        "discover_6_season": "アルプス越え · フランスからピエモンテ",
        "discover_6_tip": "リヨンの川辺からバロックのトリノへ。モーリエンヌの谷と、歴史あるアルプスのトンネルを抜けてイタリアに入ります。",
        "discover_7_country": "フランス → スペイン",
        "discover_7_route": "TGV高速直通",
        "discover_7_season": "約6時間30分 · 中心部から中心部",
        "discover_7_tip": "パリから南フランスとピレネーを抜け、バルセロナの中心まで一本の列車です。",
        "discover_8_country": "フランス → オランダ",
        "discover_8_route": "ユーロスター直通 · ブリュッセル経由",
        "discover_8_season": "約3時間20分 · 1日に何度も",
        "discover_8_tip": "パリのカフェからアムステルダムの運河まで、高速のひと跳び。ドアからドアでは飛行機より楽です。",
        "discover_watch": "▶ 動画とガイド",
        "rv4_route": "ラ・スペツィア → ヴェルナッツァ · チンクエテッレ",
        "rv4_body": "午後のうちに五つの村。海岸の小さな列車を降りたり乗ったり。車なら駐車で終わりでした。",
        "rv5_route": "インターラーケン → ラウターブルンネン · アルプス",
        "rv5_body": "列車が山肌に沿い、滝の谷が下に開けました。声が出ました。",
        "rv6_route": "マドリード → バルセロナ · AVE",
        "rv6_body": "マドリード中心からバルセロナ中心まで2時間30分。空港の時間を入れると飛行機より速い。旅の感覚が変わりました。",
        "rv7_route": "ウィーン → ベネチア · 夜行列車",
        "rv7_body": "ウィーンで眠り、ベネチアの潟で目が覚めました。ホテル1泊を省いて、一日をまるごと使えました。",
        "rv8_route": "ポルト → ポシーニョ · ドウロ渓谷",
        "rv8_body": "線路が段々畑のブドウのあいだを川に沿います。乗った列車のなかでもいちばん美しく、観光客はほとんどいませんでした。",
        "explore_routes_title": "ヨーロッパの列車路線を探す",
        "explore_routes_sub": "ヨーロッパの人気115路線。時刻、料金、ヒント。",
        "ios_install_title": "WoW Trainをホーム画面に",
        "ios_install_text": "共有アイコンをタップし、「ホーム画面に追加」を選んでください。",
        "ios_install_dismiss": "閉じる",
        "pwa_install_title": "WoW Trainをインストール",
        "pwa_install_text": "ホーム画面に追加すると、アプリストアを通さずすぐ開けます。",
        "pwa_install_cta": "インストール",
        "popular_routes_label": "★ 人気路線 · すぐ予約"
      },
      zh: {"nav_scenic":"观光列车","nav_discover":"一起探索","nav_essentials":"旅行必备","nav_features":"功能","nav_download":"开始使用","nav_routes":"线路","nav_plan":"规划","nav_explore":"探索","chip_spain":"西班牙","chip_switzerland":"瑞士","chip_france":"法国","chip_germany":"德国","chip_italy":"意大利","chip_belgium":"比利时","chip_netherlands":"荷兰","chip_austria":"奥地利","chip_uk":"英国","chip_czechia":"捷克","chip_norway":"挪威","chip_portugal":"葡萄牙","chip_slovenia":"斯洛文尼亚","chip_sweden":"瑞典","chip_denmark":"丹麦","chip_hungary":"匈牙利","ai_suggest_paris":"马德里到巴黎","ai_suggest_mb":"马德里 → 巴塞罗那","ai_suggest_pl":"巴黎 → 伦敦","ai_suggest_pb":"巴黎 → 巴塞罗那","ai_suggest_mv":"慕尼黑 → 威尼斯","ai_suggest_rv":"罗马 → 威尼斯","ai_suggest_alps":"瑞士阿尔卑斯","ai_suggest_italy":"意大利5日游","partners_see_all":"查看全部旅行必备 →","region_europe":"欧洲","region_japan":"日本","nav_ai":"AI 规划","scenic_board":"欧洲观光列车线路","ai_swap":"交换出发地和目的地","partner_hotels_city":"按城市找酒店 →","partner_attractions":"景点门票","partner_transfers":"接送机","partner_esim":"eSIM","partner_insurance":"旅行保险","partner_luggage":"行李寄存","partner_hotels":"酒店","hero_badge":"AI 欧洲火车行程规划","hero_h1":"AI 欧洲火车线路规划","hero_title1":"说出你的旅行。","hero_title2":"火车我们来安排。","tab_ai":"AI 规划","tab_roulette":"目的地转盘","tab_countries":"按国家查线路","search_label":"你的火车旅程","ben_klook_t":"通过 Klook 预订","ben_omio_t":"通过 Omio 预订","ben_klook_d":"在其官方平台安全支付。","ben_rt_t":"实时数据","ben_rt_d":"时刻和晚点信息来自官方来源。","ben_free_t":"免费，无需注册","ben_free_d":"没有订阅，没有隐藏费用。","scenic_featured":"推荐线路","route_see":"查看行程","guides_label":"指南与灵感","guides_title":"上车前需要知道的一切。","guides_lead":"乘火车游欧洲的实用建议：要避开的错误、便宜车票和通票。","guides_by":"WoW Train 团队","guides_all":"查看全部指南","features_banner":"为背包旅行者打造。","stop_arrival":"到达","g1_tag":"旅行指南","g1_title":"欧洲火车生存指南：5 个代价不小的错误","g2_tag":"省钱出行","g2_title":"2026 欧洲便宜火车票：如何买到最划算的票","g3_tag":"火车旅行","g3_title":"2026 欧铁通票 vs 单程票：哪个更省钱？","route_classic_stops":"巴黎 → 里昂 → 都灵 → 米兰 · 高速列车，约 7–8 小时","route_alpine_stops":"苏黎世 → 萨尔甘斯 → 因斯布鲁克 → 维也纳 · ÖBB/SBB Railjet","route_imperial_stops":"布拉格 → 布尔诺 → 维也纳 → 布达佩斯 · Railjet / EuroCity","hero_subtitle":"告诉我们你想去哪里——AI 会生成完整行程，带你去购票，并帮你找到沿途的酒店。","hero_ai_cta":"用 AI 规划我的旅行 →","hero_search_link":"已经知道线路？直接搜索 →","search_from":"出发","search_to":"到达","search_date":"日期","search_btn":"搜索车票和时刻 →","stat_world":"欧洲及更多地区","stat_free_val":"免费","stat_free":"永久免费","stat_realtime_val":"实时","stat_realtime":"全天候实时发车信息","stat_noreg_val":"无需注册","stat_noreg":"打开即可搜索，无需账户","scenic_label":"欧洲经典线路","scenic_title1":"观光列车","scenic_title2":"体验。","scenic_lead":"欧洲最壮观的火车旅程——可直接在这里预订。","scenic_more":"查看更多线路","scenic_less":"收起","partners_label":"旅行所需的一切","partners_title1":"旅行必备","partners_title2":"欧洲篇。","partners_lead":"精选服务，让火车旅行更完整。","vip_label":"可信赖的合作伙伴","vip_booking":"酒店与住宿 →","vip_tripadvisor":"旅游团与活动 →","vip_klook_hotels":"选择城市 →","disc_label":"社区","disc_title1":"让我们一起","disc_title2":"去发现。","disc_lead":"只有坐火车才能找到的欧洲小镇和角落——由旅行者分享，为旅行者而写。","disc_cta_title":"今天我们去……？","disc_cta_text":"转出一组真实的城市组合，行程自动生成。","disc_cta_btn":"转动转盘","disc_cta_again":"再选一次","disc_cta_this":"就选这个","hoy_seo_cta":"目的地转盘","hoy_h1":"今天我们去……？","hoy_lead":"转出一组真实的欧洲城市组合，火车行程自动生成——然后就去订票。","hoy_body":"每个结果都是 WoW Train 已整理的真实线路，不是随便一个城市。打开城市组合，查看各段行程，再到 Omio 查时刻、买车票。免费，无需账户。","hoy_faq1_q":"目的地是随机的吗？","hoy_faq1_a":"是在我们已发布火车指南的真实城市组合中随机抽取。不能坐火车完成的行程不会出现。","hoy_faq2_q":"一定要用抽到的结果吗？","hoy_faq2_a":"不用。可以再转一次、在规划器里输入城市组合，或打开线路指南。转盘是给拿不定主意的时候用的。","hoy_faq3_q":"在哪里买票？","hoy_faq3_a":"通过我们的官方合作链接在 Omio 购买。WoW Train 不会额外收费。","hoy_more":"更多火车线路","hoy_home":"返回规划器","p_klook_title":"城市通票","p_klook_desc":"马德里、巴塞罗那、巴黎、罗马、伦敦、柏林——无限次乘坐公共交通，热门景点免排队。","p_klook_cta":"查看通票 →","p_kiwi_title":"接送机","p_kiwi_desc":"从欧洲各大机场直达酒店或火车站的专车。固定价格，没有意外。","p_kiwi_cta":"预订接送 →","p_yesim_title":"欧洲 eSIM","p_yesim_desc":"在 30 多个欧洲国家保持联网，€4.90 起。手机即时激活，无需换卡。","p_yesim_cta":"激活 eSIM →","p_tiqets_title":"景点门票","p_tiqets_desc":"圣家堂、斗兽场、卢浮宫、埃菲尔铁塔等欧洲 6000 多个景点免排队入场。","p_tiqets_cta":"查看门票 →","p_storage_title":"行李寄存","p_storage_desc":"欧洲各城市 1000 多个寄存点，安全放心。€5 起寄存行李，轻松逛城。","p_storage_cta":"查找寄存点 →","p_car_title":"租车","p_car_cta":"租一辆车 →","p_insurance_title":"旅行保险","p_insurance_cta":"购买保险 →","features_label":"为什么选择 WoW Train","features_title1":"为说走就走的","features_title2":"旅行者打造。","features_lead":"没有订阅，没有付费墙。只有实时数据和好用的工具。","f1_title":"每条线路的时刻信息","f1_desc":"根据运营商公开数据，提供每条线路的首末班车、每日车次和行程时长。瑞士支持实时发车信息。","f2_title":"欧洲及更多地区，一站搞定","f2_desc":"西班牙、法国、德国、瑞士、意大利等——全部在一个界面里。","f3_title":"欧洲、日本和中国的火车","f3_desc":"搜索欧洲、日本和中国主要城市之间的火车，在 Omio 或 Klook 订票。","f4_title":"零咨询费","f4_desc":"免费规划复杂的欧洲多国线路，无需旅行社。","f5_title":"AI 行程","f5_desc":"描述你的旅行，AI 会规划每一段，并推荐每一站的酒店和玩法。","f6_title":"一站式服务","f6_desc":"火车线路、eSIM 和旅行必备——旅行所需都在一处。","dl_title":"现在就出发吧。","dl_subtitle":"搜索火车、浏览观光线路，并通过认证合作伙伴预订——全部在浏览器中完成，无需下载应用。","dl_web":"立即搜索火车","dl_scenic":"探索观光线路","ai_route_meta_train":"✦ 从{from}到{to}的火车","faq_label":"常见问题","faq_title1":"你需要知道的","faq_title2":"一切。","faq1_q":"WoW Train 是什么？","faq1_a":"一个独立、免费的平台，用来规划欧洲、日本和中国的火车行程。无需账户，无需订阅——查看线路，规划行程，再通过认证合作伙伴预订。","faq2_q":"怎样订票？","faq2_a":"我们会把你直接、透明地连接到 Omio、Klook 等官方合作伙伴。搜索线路，点击“查看时刻 →”，在合作伙伴的安全平台上完成预订。","faq3_q":"怎样分享我的旅行体验？","faq3_a":"使用互动评价表：写下你的 WoW 瞬间（最多 140 个字），选择星级，然后点击“发布”。评价经审核后上线。","faq4_q":"你们收费吗？","faq4_a":"对用户 100% 免费。WoW Train 的收入来自官方合作伙伴，不会让你多付任何费用。透明、独立，始终站在你这一边。","faq5_q":"我的数据安全吗？","faq5_a":"无需注册账户。我们使用必要的 Cookie 和匿名的 Google Analytics 了解访问情况——详见隐私政策和 Cookie 政策。我们不出售个人数据。","more_countries":"更多国家","footer_blog":"博客","footer_about":"关于我们","footer_privacy":"隐私政策","footer_cookies":"Cookie 政策","footer_imprint":"法律声明","footer_support":"帮助","footer_terms":"使用条款","footer_contact":"联系我们","modal_copy_btn":"复制行程","cookie_text":"我们使用必要的 Cookie 保证网站正常运行，并使用匿名统计来改进你的体验。","cookie_accept":"接受","cookie_decline":"拒绝","explore_show_all":"显示全部线路","explore_show_fewer":"收起线路","footer_copy":"© 2026 GLOSX — 保留所有权利。","footer_disclaimer":"WoW Train 是独立的旅行平台。预订由 Omio、Klook 等认证合作伙伴按其条款处理，我们不是交易的一方。符合条件的购买可能为我们带来佣金，你不需要多付任何费用。","scenic_book":"立即预订","preview_label":"实际效果","preview_title1":"为真实的","preview_title2":"旅行者设计。","preview_lead":"GPS 定位、实时时刻、观光线路和内置翻译——全部装进口袋。","ss_home":"选择国家","ss_board":"发车信息","ss_live":"实时发车","stats_prose":"通过 Omio 预订 <strong>30 个国家</strong>的火车——任意线路，搜索条件已填好。<strong>165 个城市</strong>之间 <strong>4500 多条线路</strong>——免费，无需注册。","stat_live":"正在浏览","trust_data":"覆盖欧洲主要铁路网的 AI 行程规划","trust_b1":"AI 生成行程","trust_b2":"通过认证合作伙伴预订","trust_b3":"无需注册","trust_b4":"免费使用","trust_klook":"预订由 Klook 官方处理","trust_omio":"预订由 Omio 官方处理","ai_demo_badge":"示例 · 每张卡片是一张车票（城市 → 城市）","nav_adventure":"规划你的冒险","adv_label":"规划你的冒险","adv_title1":"打造属于你的","adv_title2":"冒险。","adv_lead":"选一种旅程类型，我们会串起真实的火车班次，带你一城接一城——每次换乘，都是一道风景。","route_classic":"经典线路（法国–意大利）","route_alpine":"阿尔卑斯线路（瑞士–奥地利）","route_imperial":"帝国线路（中欧）","tl_empty":"点击一条线路，展开它的时间线。","wt_close_aria":"关闭线路","reviews_label":"车厢故事","reviews_title1":"来自旅途的","reviews_title2":"声音。","reviews_lead":"让人真正记住的不是目的地——而是火车改变一切的那一刻。","reviews_disclaimer":"以下卡片为示意示例。在下方分享你真实的 WoW 瞬间——审核后即可上线。","wt_momento":"WoW 瞬间：","rv1_route":"巴黎 ➔ 米兰 · 经典线路","rv1_body":"非常舒适。我端着热咖啡、开着电脑穿越阿尔卑斯山——到米兰时精神饱满，不像坐完飞机那样疲惫。","rv2_route":"苏黎世 ➔ 维也纳 · 阿尔卑斯线路","rv2_body":"零压力。一张票，换乘刚好衔接，也没有没完没了的安检队伍。坐下来，好好享受就行。","rv3_route":"布拉格 ➔ 布达佩斯 · 帝国线路","rv3_body":"风景太美。日落时多瑙河在转弯处出现，整节车厢都安静了。飞机舷窗给不了这种感觉。","rv_ph_name":"姓名，国家","rv_ph_route":"你的火车线路","rv_ph_body":"你在火车上的 WoW 瞬间……","rv_publish":"发布","rv_ok":"谢谢！等待审核。","rv_error_empty":"请填写姓名和评论。","rv_chars_label":"剩余字数","ai_label":"AI 线路规划","ai_title1":"描述你的","ai_title2":"梦想旅程。","ai_subtitle":"从简单的城市间往返到复杂的多日冒险——AI 帮你规划最合适的火车线路。","ai_generate":"生成行程","ai_reset":"↺ 规划另一条线路","ai_restore":"查看我上次的线路 →","ai_buy_ticket":"查看时刻并订票 →","ai_view_options":"查看选项 →","ai_input_ph":"从苏黎世到米兰的火车","ai_suggest_label":"热门线路：","ai_plan_hotels":"每站推荐住宿","ai_hotel_budget_alt":"查看{city}的经济型住宿 →","ai_plan_copy":"复制行程","ai_plan_copied":"已复制","ai_hotel_link":"查找酒店 →","ai_hotel_price":"查看当前价格 →","ai_kiwi_cta":"预订专车接送：","ai_stop_label":"站点","ai_budget_label":"预估旅行预算","ai_budget_trains":"火车（本线路）","ai_budget_daily":"青旅 + 餐饮，每天","ai_budget_disclaimer":"仅为估算，依据公开的穷游平均花费——实际价格因供应商、季节和预订日期而异。购买前请务必确认最终价格。","ai_high_demand":"当前访问量较大——请稍后再试，或选择上方的热门线路。","ai_trust_note":"通过我们的 Klook 官方合作安全预订","ai_trust_note_omio":"通过我们的 Omio 官方合作安全预订","ai_multileg_note":"这段旅程共有 {n} 段——像所有跨国火车旅行一样，每段需分别预订。","ai_tramo_modal_title":"WoW Train","ai_tramo_modal_body":"我们正在查询这一段的时刻。请在刚打开的 Omio 页面里选好车次，然后回到这里继续。","ai_tramo_modal_btn":"选好了 → 下一段","ai_tramo_final_title":"🎉 行程已完成！","ai_tramo_final_body":"所有路段都已在另一个页面准备好。请在 Omio 上为每一段完成安全付款，拿到车票。祝旅途愉快！","ai_tramo_final_btn":"关闭","discover_1_place":"哈尔施塔特","discover_2_place":"布莱德湖","discover_3_place":"劳特布伦嫩","discover_4_place":"科尔马","discover_5_place":"慕尼黑 → 威尼斯","discover_6_place":"里昂 → 都灵","discover_7_place":"巴黎 → 巴塞罗那","discover_8_place":"巴黎 → 阿姆斯特丹","lang_aria":"语言","discover_1_country":"奥地利 · 隐藏宝地","discover_1_route":"坐火车到哈尔施塔特 + 湖上渡轮","discover_1_season":"最佳季节：5–9 月 · 从萨尔茨堡约 3 小时 30 分","discover_1_tip":"童话般的小村庄，坐落在平静如镜的高山湖边。火车把你送到对岸，再坐小渡轮过湖——开车来可没有这种感觉。","discover_2_country":"斯洛文尼亚 · 隐藏宝地","discover_2_route":"经卢布尔雅那 · 博希尼铁路","discover_2_season":"最佳季节：6–9 月 · 湖心岛教堂和城堡","discover_2_tip":"翡翠色湖面上的小岛教堂，崖顶还有一座城堡。有两个车站，选对那个，火车就把你送到湖边。","discover_3_country":"瑞士 · 隐藏宝地","discover_3_route":"经因特拉肯 · 伯尔尼高地铁路","discover_3_season":"最佳季节：6–10 月 · 72 道瀑布奔流","discover_3_tip":"峭壁下的山谷里有 72 道瀑布。没有直达车——在因特拉肯换乘登山铁路，旅程本身就是一半的魅力。","discover_4_country":"法国 · 隐藏宝地","discover_4_route":"巴黎直达 TGV（约 2 小时 20 分）","discover_4_season":"最佳季节：12 月圣诞市集和春天的花","discover_4_tip":"阿尔萨斯的“小威尼斯”——木筋房屋和开满鲜花的运河，离 TGV 直达车站只有几步路。","discover_5_country":"德国 → 意大利","discover_5_route":"EuroCity 翻越布伦纳山口","discover_5_season":"约 7 小时 · 阿尔卑斯、蒂罗尔和阿迪杰河谷","discover_5_tip":"欧洲最美的火车之旅之一——从巴伐利亚翻越阿尔卑斯，穿过葡萄园，一路来到威尼斯泻湖边。","discover_6_country":"法国 → 意大利","discover_6_route":"TGV / Frecciarossa · 弗雷瑞斯隧道","discover_6_season":"穿越阿尔卑斯 · 从法国到皮埃蒙特","discover_6_tip":"从里昂的河畔到巴洛克风格的都灵，穿过莫列讷河谷和历史悠久的阿尔卑斯隧道进入意大利。","discover_7_country":"法国 → 西班牙","discover_7_route":"TGV 高速直达","discover_7_season":"约 6 小时 30 分 · 市中心到市中心","discover_7_tip":"一趟火车从巴黎出发，穿过法国南部和比利牛斯山，直达巴塞罗那市中心。","discover_8_country":"法国 → 荷兰","discover_8_route":"Eurostar 直达 · 经布鲁塞尔","discover_8_season":"约 3 小时 20 分 · 每天多班","discover_8_tip":"从巴黎的咖啡馆到阿姆斯特丹的运河，一趟高铁就到——门到门比飞机还快。","discover_watch":"▶ 视频 + 指南","rv4_route":"拉斯佩齐亚 → 韦尔纳扎 · 五渔村","rv4_body":"一个下午玩遍五个村庄，坐着海边的小火车随上随下。要是开车，光停车就够头疼了。","rv5_route":"因特拉肯 → 劳特布伦嫩 · 阿尔卑斯","rv5_body":"火车贴着山壁行驶，脚下展开一整条瀑布山谷。我忍不住叫出了声。","rv6_route":"马德里 → 巴塞罗那 · AVE","rv6_body":"从马德里市中心到巴塞罗那市中心只要 2 小时 30 分，算上去机场的时间比坐飞机还快。彻底改变了我的出行方式。","rv7_route":"维也纳 → 威尼斯 · 夜车","rv7_body":"在维也纳睡着，醒来已是威尼斯的泻湖。省了一晚酒店，到达时一整天都还在前面。","rv8_route":"波尔图 → 波辛霍 · 杜罗河谷","rv8_body":"线路沿着河流穿过梯田葡萄园。这是我坐过最美的火车之一，而且几乎没有游客。","explore_routes_title":"探索欧洲火车线路","explore_routes_sub":"欧洲热门火车线路的时刻、价格和实用建议。","ios_install_title":"安装 WoW Train","ios_install_text":"点击分享图标，然后选择“添加到主屏幕”。","ios_install_dismiss":"关闭","pwa_install_title":"安装 WoW Train","pwa_install_text":"添加到主屏幕，随时快速打开，无需在应用商店下载。","pwa_install_cta":"安装","popular_routes_label":"★ 热门线路 · 即时预订"},
    };

    const LANG_META = {
      en: { flag: '', code: 'EN' }, es: { flag: '', code: 'ES' },
      fr: { flag: '', code: 'FR' }, de: { flag: '', code: 'DE' },
      it: { flag: '', code: 'IT' }, pt: { flag: '', code: 'PT' },
      ja: { flag: '', code: 'JA' }, zh: { flag: '', code: '中文' },
    };

    function isSeoCrawler() {
      return /googlebot|bingbot|yandex|duckduckbot|slurp|baiduspider|facebookexternalhit|twitterbot|linkedinbot|applebot|gptbot|chatgpt|claudebot|anthropic|bytespider|ccbot/i.test(navigator.userAgent || '');
    }

    function localeFromPath() {
      const m = (location.pathname || '/').match(/^\/(es|fr|it|ja|zh|de|pt)(?:\/|$)/);
      return m ? m[1] : null;
    }

    function homePathForLang(lang) {
      if (lang === 'en') return '/';
      if (lang === 'es' || lang === 'fr' || lang === 'it' || lang === 'ja' || lang === 'zh' || lang === 'de' || lang === 'pt') return '/' + lang + '/';
      return null;
    }

    function isHoyPath() {
      return /(?:^|\/)hoy\/?$/.test(location.pathname || '');
    }

    function hoyPathForLang(lang) {
      if (lang === 'en') return '/hoy/';
      if (lang === 'es' || lang === 'fr' || lang === 'it' || lang === 'ja') return '/' + lang + '/hoy/';
      return null;
    }

    function isHomePath() {
      const p = location.pathname || '/';
      return p === '/' || p === '/index.html' || /^\/(es|fr|it|ja|zh|de|pt)\/?$/.test(p);
    }

    function detectLang() {
      // 1. Solo si el usuario eligió EXPLÍCITAMENTE con el selector
      if (localStorage.getItem('glosx_lang_manual') === '1') {
        const saved = localStorage.getItem('glosx_lang');
        if (saved && TRANSLATIONS[saved]) return saved;
      }
      // 2. URL query param (?lang=es) — links explícitos / SEO
      const param = new URLSearchParams(location.search).get('lang');
      if (param && TRANSLATIONS[param]) return param;
      // 3. Idioma del navegador/dispositivo (ej. "es-AR" -> "es"). No afecta a
      //    Googlebot, que renderiza con navigator.language = en-US; el canonical
      //    self-referencing y el hreflang x-default siguen intactos para SEO.
      const browserLangs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
      for (const bl of browserLangs) {
        const code = (bl || '').split('-')[0].toLowerCase();
        if (TRANSLATIONS[code]) return code;
      }
      // 4. Inglés por defecto si el idioma del navegador no está soportado
      return 'en';
    }

    function applyLang(lang) {
      const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
      document.documentElement.lang = lang;
      // El canonical NO se toca acá: ya viene correcto desde el servidor
      // (/, /es/, /fr/, /it/ cada uno con el suyo). Reescribirlo con JS a
      // "?lang=X" generaba URLs fantasma que Search Console marcaba como
      // error de redireccion, y pisaba el canonical real en las paginas
      // /es/ /fr/ /it/ server-rendered.
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key] !== undefined) el.textContent = dict[key];
      });
      // Frase de la barra de stats — usa innerHTML porque trae <strong> embebido
      const statsProse = document.getElementById('statsProse');
      if (statsProse && dict.stats_prose) statsProse.innerHTML = dict.stats_prose;
      // Traducción de atributos (aria-label/title) para controles sin texto visible
      document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria-label');
        if (dict[key] !== undefined) { el.setAttribute('aria-label', dict[key]); el.setAttribute('title', dict[key]); }
      });
      // Placeholders de inputs/textareas
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
      });
      // Actualizar selector
      const meta = LANG_META[lang] || LANG_META.en;
      document.getElementById('langCode').textContent = meta.code;
      document.querySelectorAll('.lang-option').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.lang === lang);
      });
      try {
        if (typeof renderScenic === 'function' && document.getElementById('scenicGrid')) {
          renderScenic();
          if (typeof positionScenicDescs === 'function') positionScenicDescs();
        }
      } catch (e) { /* SCENIC_TRAINS aún no definido en primer applyLang */ }
      // Re-renderiza la timeline de rutas abierta en el nuevo idioma
      if (typeof window.wtRefreshTimeline === 'function') window.wtRefreshTimeline();
      if (typeof window.showDemoRoute === 'function' && document.getElementById('aiResults')?.classList.contains('is-seed-demo')) {
        window.showDemoRoute();
      }
      const rouletteBtn = document.getElementById('discoverCtaBtn');
      if (rouletteBtn && document.querySelector('.ai-planner.is-roulette-done') && dict.disc_cta_again) {
        rouletteBtn.setAttribute('data-i18n', 'disc_cta_again');
        rouletteBtn.textContent = dict.disc_cta_again;
        rouletteBtn.classList.add('is-ghost');
      }
    }

    function setLang(lang) {
      localStorage.setItem('glosx_lang', lang);
      localStorage.setItem('glosx_lang_manual', '1');
      const here = (location.pathname === '/' || location.pathname === '/index.html')
        ? '/'
        : (location.pathname.endsWith('/') ? location.pathname : location.pathname + '/');
      if (isHoyPath()) {
        const dest = hoyPathForLang(lang);
        if (dest && here !== dest) {
          location.assign(dest + location.search + location.hash);
          return;
        }
      } else if (isHomePath()) {
        const dest = homePathForLang(lang);
        if (dest && here !== dest) {
          location.assign(dest + location.search + location.hash);
          return;
        }
      }
      applyLang(lang);
      document.getElementById('langDropdown').classList.remove('open');
    }

    function toggleLang(e) {
      e.stopPropagation();
      document.getElementById('langDropdown').classList.toggle('open');
    }

    function togglePartners(e) {
      e.preventDefault(); e.stopPropagation();
      document.getElementById('partnersDropdown').classList.toggle('open');
    }
    document.addEventListener('click', function(){ var d=document.getElementById('partnersDropdown'); if(d) d.classList.remove('open'); });

    // Menú móvil (hamburguesa)
    function toggleMenu(e) {
      e.stopPropagation();
      const links = document.getElementById('navLinks');
      const open = links.classList.toggle('show');
      document.getElementById('navToggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    // Cerrar el menú al tocar un enlace de navegación
    document.querySelectorAll('#navLinks a:not(.nav-partners-btn)').forEach(a => {
      a.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('show');
        document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
      });
    });

    // Cerrar dropdown al clickear afuera
    document.addEventListener('click', () => {
      document.getElementById('langDropdown').classList.remove('open');
    });
    // Cerrar el menú hamburguesa al clickear afuera o con Escape -- antes
    // solo se cerraba tocando un link o el boton de nuevo; en el rango
    // tablet/laptop chico (ver media query de nav en main.css) se usa con
    // mouse/trackpad, donde clickear afuera para cerrar es lo esperado.
    document.addEventListener('click', (e) => {
      const links = document.getElementById('navLinks');
      const toggle = document.getElementById('navToggle');
      if (links.classList.contains('show') && !links.contains(e.target) && !toggle.contains(e.target)) {
        links.classList.remove('show');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const links = document.getElementById('navLinks');
        if (links.classList.contains('show')) {
          links.classList.remove('show');
          document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
        }
      }
    });

    // Home en / se queda en inglés para crawlers y canonical.
    // Visitantes es/fr/it van a /es/ /fr/ /it/ en vez de reescribir el DOM de /.
    (function initLang() {
      const pathLang = localeFromPath();
      const onBareHome = location.pathname === '/' || location.pathname === '/index.html';
      if (isHoyPath()) {
        applyLang(pathLang || 'en');
        return;
      }
      if (onBareHome && !isSeoCrawler()) {
        const detected = detectLang();
        if (detected && detected !== 'en' && (detected === 'es' || detected === 'fr' || detected === 'it' || detected === 'ja')) {
          location.replace(homePathForLang(detected) + location.search + location.hash);
          return;
        }
      }
      applyLang(pathLang || (onBareHome ? 'en' : detectLang()));
    })();

    // ── Default date (today) — calendar (buscador clásico eliminado, se guarda null-safe) ──
    (function() {
      const today = new Date();
      const y = today.getFullYear(), m = today.getMonth(), d = today.getDate();
      const pad = n => String(n).padStart(2,'0');
      calSelected = today; calDate = new Date(y, m, 1);
      const dateEl = document.getElementById('date');
      const dateDisplayEl = document.getElementById('dateDisplay');
      if (dateEl) dateEl.value = `${y}-${pad(m+1)}-${pad(d)}`;
      if (dateDisplayEl) {
        const lang = document.documentElement.lang || 'en';
        const months = MONTH_NAMES[lang] || MONTH_NAMES.en;
        dateDisplayEl.textContent = `${d} ${months[m]} ${y}`;
      }
    })();

    (function() {
      window.GLOSX_ROUTE_PAGES = new Set(["koblenz-mainz","alicante-madrid","madrid-segovia","barcelona-seville","madrid-toledo","santiago-madrid","madrid-cordoba","madrid-granada","malaga-barcelona","seville-cordoba","madrid-salamanca","amsterdam-berlin","amsterdam-brussels","barcelona-girona","barcelona-lyon","barcelona-valencia","basel-paris","berlin-hamburg","berlin-prague","bordeaux-lourdes","brno-vienna","brussels-bruges","brussels-paris","copenhagen-stockholm","dortmund-munich","florence-pisa","florence-venice","frankfurt-cologne","frankfurt-munich","frankfurt-paris","geneva-paris","geneva-zermatt","girona-figueres","interlaken-lauterbrunnen","lisbon-porto","london-amsterdam","london-brussels","london-cambridge","london-edinburgh","london-liverpool","london-manchester","london-oxford","london-paris","london-york","lyon-turin","madrid-barcelona","madrid-malaga","madrid-seville","madrid-valencia","madrid-zaragoza","milan-florence","milan-rome","milan-zurich","montreux-interlaken","munich-berlin","munich-prague","munich-venice","munich-vienna","naples-salerno","naples-sorrento","nice-monaco","oslo-bergen","paris-amsterdam","paris-barcelona","paris-berlin","paris-bordeaux","paris-bruges","paris-london","paris-lourdes","paris-lucerne","paris-lyon","paris-milan","paris-nice","paris-rome","paris-toulouse","paris-zurich","prague-brno","prague-budapest","prague-vienna","rome-florence","rome-naples","rome-venice","stockholm-oslo","toulouse-lourdes","turin-milan","venice-milan","vienna-budapest","vienna-krems","vienna-prague","vienna-salzburg","zaragoza-barcelona","zurich-lucerne","zurich-milan","lisbon-faro","oslo-trondheim","oslo-gothenburg","ljubljana-vienna","ljubljana-graz","ljubljana-salzburg","ljubljana-munich","amsterdam-cologne","lyon-marseille","marseille-nice","paris-marseille","zurich-geneva","zurich-munich","milan-naples","stockholm-gothenburg","stockholm-malmo","malmo-copenhagen","ljubljana-maribor","brussels-antwerp","brussels-ghent","copenhagen-aarhus","copenhagen-odense","porto-vigo","lisbon-madrid","budapest-zagreb"]);
      window.glosxBookTarget = function(a, b) {
        // La pantalla puede decir 東京 o マドリード. Klook solo reconoce el slug
        // (tokyo, madrid). Si se le manda el kanji, el buscador afiliado queda vacío.
        function sl(x) {
          var raw = String(x || '').trim();
          if (!raw) return '';
          var folded = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          var cities = window._GLOSX_CITIES || [];
          var best = '';
          var bestLen = 0;
          for (var i = 0; i < cities.length; i++) {
            var c = cities[i];
            var names = [c.slug, c.display].concat(c.keywords || []);
            for (var j = 0; j < names.length; j++) {
              var n = String(names[j] || '').trim();
              if (!n) continue;
              var nf = n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              var cjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(n);
              if (!cjk && n !== c.slug && nf.length < 4) continue;
              if ((raw === n || folded === nf) && n.length >= bestLen) {
                best = c.slug;
                bestLen = n.length;
              }
            }
          }
          if (best) return best;
          return folded.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        }
        return 'https://voxa-production-dc15.up.railway.app/affiliate/europe-train?from=' + encodeURIComponent(sl(a)) + '&to=' + encodeURIComponent(sl(b));
      };
      // Modal de transicion entre tramos: la pestana de Klook se abre normal (target=_blank,
      // por eso DataDome no la bloquea), este modal es propio, solo guia visualmente al
      // usuario para que reserve tramo por tramo. No confirma reserva real, solo progreso visual.
      window.__glosxTramoActivo = null;
      window.mostrarModalTramo = function(index, origen, destino) {
        window.__glosxTramoActivo = index;
        var t = (TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en);
        // Restaurar el modal al estado normal (por si quedo en el mensaje final de una ruta previa)
        var titleEl = document.getElementById('glosxTramoModalTitle');
        var bodyEl = document.getElementById('glosxTramoModalBody');
        var btnEl = document.getElementById('glosxTramoModalBtn');
        if (titleEl) titleEl.textContent = t.ai_tramo_modal_title || 'WoW Train';
        if (bodyEl) bodyEl.textContent = t.ai_tramo_modal_body || "We're looking up schedules for this leg. Pick the train you like in the Omio tab that just opened, then come back here to move on.";
        if (btnEl) { btnEl.textContent = t.ai_tramo_modal_btn || 'I picked this one \u2192 next leg'; btnEl.onclick = window.confirmarTramoModal; }
        var el = document.getElementById('glosxTramoModalRoute');
        if (el) el.textContent = origen + ' \u2192 ' + destino;
        var modal = document.getElementById('glosxTramoModal');
        if (modal) modal.style.display = 'flex';
      };
      window.confirmarTramoModal = function() {
        if (window.__glosxTramoActivo !== null) {
          var card = document.getElementById('ai-segment-' + window.__glosxTramoActivo);
          if (card) card.classList.add('ai-segment-done');
        }
        window.__glosxTramoActivo = null;
        var modal = document.getElementById('glosxTramoModal');
        var allSegments = document.querySelectorAll('.ai-segment');
        var doneSegments = document.querySelectorAll('.ai-segment.ai-segment-done');
        if (allSegments.length && doneSegments.length === allSegments.length) {
          // Todos los tramos confirmados: mostrar mensaje final en vez de cerrar
          var t = (TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en);
          var titleEl = document.getElementById('glosxTramoModalTitle');
          var bodyEl = document.getElementById('glosxTramoModalBody');
          var routeEl = document.getElementById('glosxTramoModalRoute');
          var btnEl = document.getElementById('glosxTramoModalBtn');
          if (titleEl) titleEl.textContent = t.ai_tramo_final_title || 'Itinerary complete!';
          if (bodyEl) bodyEl.textContent = t.ai_tramo_final_body || 'All your legs are set. Finish the secure checkout on Omio for each leg to get your tickets. Have a great trip!';
          if (routeEl) routeEl.textContent = '';
          if (btnEl) {
            btnEl.textContent = t.ai_tramo_final_btn || 'Close';
            btnEl.onclick = function() { modal.style.display = 'none'; };
          }
        } else if (modal) {
          modal.style.display = 'none';
        }
      };
      window.searchTrains = function(e) {
        e.preventDefault();
        var originEl = document.getElementById('origin');
        var destEl   = document.getElementById('dest');
        var dateVal  = document.getElementById('date').value;
        function resolveSlug(el) {
          if (el.getAttribute('data-slug')) return el.getAttribute('data-slug');
          var q = el.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
          var cities = window._GLOSX_CITIES || [];
          for (var i = 0; i < cities.length; i++) {
            var c = cities[i];
            for (var j = 0; j < c.keywords.length; j++) {
              var kw = c.keywords[j].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
              if (kw === q || kw.indexOf(q) === 0 || q.indexOf(kw) === 0) return c.slug;
            }
          }
          return el.value.trim().toLowerCase().replace(/\s+/g, '-');
        }
        var fromSlug = resolveSlug(originEl);
        var toSlug   = resolveSlug(destEl);
        if (!fromSlug || !toSlug) return false;
        var lang = document.documentElement.lang || 'en';
        try { gtag('event','search_klook',{ from:fromSlug, to:toSlug }); } catch(_){}
        window.open(window.glosxBookTarget(fromSlug, toSlug), '_blank');
        return false;
      };
    })();

    // ── Prefill del planner AI por URL (?from= / ?to=) — usado por CTAs del blog ──
    function runAIPrefillFromUrl() {
      try {
        var p = new URLSearchParams(window.location.search);
        var from = p.get('from'); var to = p.get('to');
        var q = p.get('q') || p.get('search_term_string');
        if (!from && !to && !q) return;
        var text = q || ((from && to) ? (from + ' to ' + to) : (from || to));
        setAISuggestion(text);
        var wrapper = document.getElementById('aiInputWrapper');
        if (wrapper) {
          wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(function(){ document.getElementById('aiInput')?.focus(); }, 600);
        }
      } catch (e) {}
    }
    runAIPrefillFromUrl();
    // Red de seguridad: si algo bloqueó la ejecución sincrónica de arriba
    // (script cargado antes de tiempo, DOM aún no listo, etc.), reintentar
    // apenas el DOM esté completamente parseado.
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runAIPrefillFromUrl);
    }

    // ── Partner products → redirige al proxy correspondiente ───────────────
    // Partners con widget embebido (panel desplegable). El resto va al proxy.
    const WIDGET_PANELS = { kiwitaxi: 'pw-kiwitaxi' };

    function goKlookMenu(e) {
      e.preventDefault();
      document.getElementById('partnersDropdown')?.classList.remove('open');
      document.getElementById('partners')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const card = document.querySelector('.klook-city-picker');
      if (card) {
        card.classList.add('vip-card-pulse');
        setTimeout(() => card.classList.remove('vip-card-pulse'), 1800);
      }
      return false;
    }

    function goPartner(type, e) {
      e.preventDefault();
      // Si el partner tiene widget embebido, abrir el panel en vez del proxy
      const panelId = WIDGET_PANELS[type];
      if (panelId) { openWidget(panelId); return false; }
      const url = `${PROXY_BASE}/${type}`;
      window.open(url, '_blank');
      return false;
    }

    // ── Klook Hotels: menu de ciudad agrupado por pais (45 ciudades con link de afiliado) ──
    const KLOOK_HOTEL_CITIES_BY_COUNTRY = {
      'Austria': ['Graz', 'Innsbruck', 'Krems', 'Salzburg', 'Vienna'],
      'Belgium': ['Bruges', 'Brussels'],
      'Czech Republic': ['Brno', 'Prague'],
      'Denmark': ['Copenhagen'],
      'France': ['Bordeaux', 'Lourdes', 'Lyon', 'Marseille', 'Miramas', 'Nice', 'Paris', 'Strasbourg', 'Tende', 'Toulouse'],
      'Germany': ['Berlin', 'Cologne', 'Dortmund', 'Frankfurt', 'Hamburg', 'Mainz', 'Munich'],
      'Hungary': ['Budapest'],
      'Norway': ['Bergen', 'Oslo', 'Trondheim'],
      'Portugal': ['Faro', 'Lisbon', 'Porto'],
      'Slovenia': ['Ljubljana'],
      'Japan': ['Fukuoka', 'Hakone', 'Hiroshima', 'Kanazawa', 'Kobe', 'Kyoto', 'Nagoya', 'Nara', 'Osaka', 'Sapporo', 'Tokyo', 'Yokohama'],
      'China': ["Beihai", "Beijing", "Changchun", "Changsha", "Changzhou", "Chengde", "Chengdu", "Chongqing", "Dali", "Dalian", "Datong", "Dunhuang", "Emeishan", "Fuzhou", "Guangzhou", "Guilin", "Guiyang", "Haikou", "Hangzhou", "Harbin", "Hefei", "Hohhot", "Hong Kong", "Huangshan", "Jiayuguan", "Jinan", "Jingdezhen", "Jiujiang", "Kaifeng", "Kunming", "Lanzhou", "Leshan", "Lijiang", "Luoyang", "Nanchang", "Nanjing", "Nanning", "Ningbo", "Qingdao", "Qinhuangdao", "Quanzhou", "Qufu", "Sanya", "Shanghai", "Shaoxing", "Shenyang", "Shenzhen", "Shijiazhuang", "Suzhou", "Taiyuan", "Tai’an", "Tianjin", "Weihai", "Wenzhou", "Wuhan", "Wuxi", "Xiamen", "Xining", "Xi’an", "Yangzhou", "Yantai", "Yichang", "Yinchuan", "Zhangjiajie", "Zhangye", "Zhengzhou", "Zhuhai"],
      'Italy': ['Florence', 'Milan', 'Naples', 'Pisa', 'Positano', 'Rome', 'Salerno', 'Siena', 'Sorrento', 'Turin', 'Venice'],
      'Monaco': ['Monaco'],
      'Netherlands': ['Amsterdam'],
      'Spain': ['Barcelona', 'Figueres', 'Girona', 'Madrid', 'Malaga', 'Seville', 'Valencia', 'Zaragoza'],
      'Sweden': ['Gothenburg', 'Stockholm'],
      'Switzerland': ['Basel', 'Bern', 'Geneva', 'Interlaken', 'Jungfraujoch', 'Lauterbrunnen', 'Lucerne', 'Montreux', 'Sargans', 'Spiez', 'St. Moritz', 'Zermatt', 'Zurich', 'Zweisimmen'],
      'United Kingdom': ['Cambridge', 'Edinburgh', 'Liverpool', 'London', 'Manchester', 'Oxford', 'York'],
    };
    (function () {
      const menu = document.getElementById('klookCityMenu');
      if (!menu) return;
      menu.innerHTML = Object.entries(KLOOK_HOTEL_CITIES_BY_COUNTRY).map(([country, cities]) => `
        <div class="klook-city-group-label">${country}</div>
        ${cities.map(city => `<button type="button" class="klook-city-item" onclick="goKlookHotelCity('${city}')">${city}</button>`).join('')}
      `).join('');
    })();
    function toggleKlookCityMenu(e) {
      e.preventDefault();
      e.stopPropagation();
      const menu = document.getElementById('klookCityMenu');
      const willOpen = !menu.classList.contains('open');
      document.querySelectorAll('.klook-city-menu.open').forEach(m => m.classList.remove('open'));
      if (willOpen) menu.classList.add('open');
    }
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.klook-city-picker')) {
        document.querySelectorAll('.klook-city-menu.open').forEach(m => m.classList.remove('open'));
      }
    });
    function goKlookHotelCity(city, checkin, checkout) {
      if (!city) return;
      const dates = checkin && checkout ? `&checkin=${encodeURIComponent(checkin)}&checkout=${encodeURIComponent(checkout)}` : '';
      window.open(`${PROXY_BASE}/klook-hotel?city=${encodeURIComponent(city)}${dates}`, '_blank');
      document.getElementById('klookCityMenu')?.classList.remove('open');
    }

    function openWidget(panelId) {
      document.querySelectorAll('.pw-panel').forEach(p => p.classList.remove('show'));
      const panel = document.getElementById(panelId);
      if (!panel) return;
      // Cargar el script del widget recién ahora, no en la carga inicial de la página
      const widgetSrc = panel.getAttribute('data-widget-src');
      if (widgetSrc) {
        const s = document.createElement('script');
        s.src = widgetSrc;
        s.async = true;
        s.charset = 'utf-8';
        panel.appendChild(s);
        panel.removeAttribute('data-widget-src');
      }
      panel.classList.add('show');
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function closeWidget() {
      document.querySelectorAll('.pw-panel').forEach(p => p.classList.remove('show'));
    }

    // ── Scenic trains data + render ────────────────────────────────────────
    const SCENIC_TRAINS = [
      { name: 'Glacier Express', from: 'zermatt', to: 'st-moritz', photo: 'https://images.unsplash.com/photo-1716118069021-2b21d392489b?w=1000&q=70&auto=format', route: 'Zermatt → St. Moritz · 7h 45min', route_ja: 'ツェルマット → サンモリッツ · 7時間45分', origin: 'Zermatt', dest: 'St. Moritz', g1: '#C0392B', g2: '#922B21',
        desc: { en: '291 bridges and 91 tunnels through glaciers and snow-capped Swiss Alps.', es: '291 puentes y 91 túneles entre glaciares y cumbres nevadas de los Alpes suizos.', fr: '291 ponts et 91 tunnels entre glaciers et cimes enneigées des Alpes suisses.', de: '291 Brücken und 91 Tunnel zwischen Gletschern und schneebedeckten Schweizer Alpen.', it: '291 ponti e 91 gallerie tra ghiacciai e cime innevate delle Alpi svizzere.', pt: '291 pontes e 91 túneis entre glaciares e picos nevados dos Alpes suíços.' , ja: '291の橋と91のトンネル。氷河と雪のスイスアルプスを抜けます。' } },
{ name: 'GoldenPass Express', from: 'montreux', to: 'interlaken', photo: '/scenic/goldenpass.webp', route: 'Montreux → Interlaken · 3h 19min', route_ja: 'モントルー → インターラーケン · 3時間19分', origin: 'Montreux', dest: 'Interlaken Ost', g1: '#B7950B', g2: '#9A7D0A',
        desc: { en: 'From Lake Geneva to the Bernese Oberland in panoramic cars with extra-wide windows.', es: 'Del Lago Lemán al Oberland bernés en vagones panorámicos con ventanas extra anchas.', fr: 'Du Léman à l\'Oberland bernois en voitures panoramiques aux fenêtres extra larges.', de: 'Vom Genfersee ins Berner Oberland in Panoramawagen mit extra breiten Fenstern.', it: 'Dal Lago Lemano all\'Oberland bernese in carrozze panoramiche con finestre extra larghe.', pt: 'Do Lago Léman ao Oberland bernês em vagões panorâmicos com janelas extra largas.' , ja: 'レマン湖からベルナー・オーバーラントへ。大きな窓のパノラマ車両です。' } },
      { name: 'TGV Lyria', from: 'paris', to: 'geneva', photo: '/scenic/tgv-lyria.webp', route: 'Paris → Geneva · 3h 5min', route_ja: 'パリ → ジュネーブ · 3時間5分', origin: 'Paris Gare de Lyon', dest: 'Genève', g1: '#C0392B', g2: '#922B21',
        desc: { en: 'French-Swiss high-speed with Alpine views before reaching the lake.', es: 'Alta velocidad franco-suiza con vistas de los Alpes antes de llegar al lago.', fr: 'Grande vitesse franco-suisse avec vue sur les Alpes avant le lac.', de: 'Französisch-schweizerischer Hochgeschwindigkeitszug mit Alpenblick.', it: 'Alta velocità franco-svizzera con vista sulle Alpi prima del lago.', pt: 'Alta velocidade franco-suíça com vistas dos Alpes antes do lago.' , ja: 'フランスとスイスを結ぶ高速列車。湖に着く前にアルプスが見えます。' } },
      { name: 'Train des Merveilles', from: 'nice', to: 'tende', photo: '/scenic/train-des-merveilles.webp', route: 'Nice → Tende · 2h 10min', route_ja: 'ニース → タンド · 2時間10分', origin: 'Nice Ville', dest: 'Tende', g1: '#2471A3', g2: '#1A5276',
        desc: { en: 'From the Mediterranean to Alpine valleys with 5,000-year-old rock carvings.', es: 'Del Mediterráneo a los valles alpinos con grabados rupestres de 5.000 años.', fr: 'De la Méditerranée aux vallées alpines avec des gravures rupestres de 5 000 ans.', de: 'Vom Mittelmeer zu den Alpentälern mit 5.000 Jahre alten Felsgravuren.', it: 'Dal Mediterraneo alle valli alpine con incisioni rupestri di 5.000 anni.', pt: 'Do Mediterrâneo aos vales alpinos com gravuras rupestres de 5.000 anos.' , ja: '地中海からアルプスの谷へ。5000年前の岩刻画が残る道です。' } },
      { name: 'Cinque Terre Express', from: 'la-spezia', to: 'riomaggiore', photo: '/scenic/cinque-terre.webp', route: 'La Spezia → Riomaggiore · 14min', route_ja: 'ラ・スペツィア → リオマッジョーレ · 14分', origin: 'La Spezia Centrale', dest: 'Riomaggiore', g1: '#1E8449', g2: '#196F3D',
        desc: { en: 'Five colorful villages clinging to the cliffs. The easiest way to visit them all.', es: 'Cinco aldeas de colores pegadas al acantilado. La forma más cómoda de recorrerlas.', fr: 'Cinq villages colorés accrochés à la falaise. La façon la plus simple de tous les visiter.', de: 'Fünf bunte Dörfer an der Steilküste. Der einfachste Weg, sie alle zu besuchen.', it: 'Cinque borghi colorati a strapiombo sul mare. Il modo più comodo per visitarli.', pt: 'Cinco aldeias coloridas sobre a falésia. A forma mais cómoda de as visitar.' , ja: '断崖にへばりつく五つの色の村。全部を回るいちばん楽な方法です。' } },
      { name: 'Frecciarossa', from: 'rome', to: 'venice', photo: '/scenic/frecciarossa.webp', route: 'Rome → Venice · 3h 45min', route_ja: 'ローマ → ヴェネツィア · 3時間45分', origin: 'Roma Termini', dest: 'Venezia S. Lucia', g1: '#C0392B', g2: '#7B241C',
        desc: { en: 'Italy\'s most iconic train. Rome to Venice at 300 km/h.', es: 'El tren más icónico de Italia. Roma a Venecia a 300 km/h.', fr: 'Le train le plus emblématique d\'Italie. Rome-Venise à 300 km/h.', de: 'Italiens berühmtester Zug. Rom nach Venedig mit 300 km/h.', it: 'Il treno più iconico d\'Italia. Roma-Venezia a 300 km/h.', pt: 'O comboio mais icónico de Itália. Roma a Veneza a 300 km/h.' , ja: 'イタリアを代表する列車。ローマからヴェネツィアまで時速300kmです。' } },
      { name: 'Rhine Valley', from: 'koblenz', to: 'mainz', photo: '/scenic/rhine-valley.webp', route: 'Koblenz → Mainz · 50min', route_ja: 'コブレンツ → マインツ · 50分', origin: 'Koblenz Hbf', dest: 'Mainz Hbf', g1: '#922B21', g2: '#7B241C',
        desc: { en: 'Medieval castles, terraced vineyards and the legendary Lorelei rock.', es: 'Castillos medievales, viñedos en terrazas y el legendario peñasco de Loreley.', fr: 'Châteaux médiévaux, vignobles en terrasses et le légendaire rocher de la Lorelei.', de: 'Mittelalterliche Burgen, Weinterrassen und der legendäre Loreley-Felsen.', it: 'Castelli medievali, vigneti terrazzati e la leggendaria rupe di Loreley.', pt: 'Castelos medievais, vinhas em terraços e o lendário penhasco de Loreley.' , ja: '中世の城、段々畑のブドウ、伝説のローレライの岩。' } },
      { name: 'Bavaria Alps', from: 'munich', to: 'salzburg', photo: '/scenic/bavaria-alps.webp', route: 'München → Salzburg · 1h 30min', route_ja: 'ミュンヘン → ザルツブルク · 1時間30分', origin: 'München Hbf', dest: 'Salzburg Hbf', g1: '#1A5276', g2: '#154360',
        desc: { en: 'From Bavaria\'s capital to Mozart\'s city along the Alps. Turquoise lakes and snowy peaks.', es: 'De la capital bávara a Mozart bordeando los Alpes. Lagos turquesa y cumbres nevadas.', fr: 'De la capitale bavaroise à Mozart en longeant les Alpes. Lacs turquoise et sommets enneigés.', de: 'Von der bayerischen Hauptstadt nach Mozart entlang der Alpen. Türkisfarbene Seen und schneebedeckte Gipfel.', it: 'Dalla capitale bavarese alla città di Mozart lungo le Alpi. Laghi turchesi e cime innevate.', pt: 'Da capital bávara a Mozart ao longo dos Alpes. Lagos turquesa e picos nevados.' , ja: 'バイエルンの都からモーツァルトの街へ、アルプス沿いに。青緑の湖と雪の峰。' } },
      { name: 'Arlberg Express', from: 'innsbruck', to: 'bregenz', photo: '/scenic/arlberg-express.webp', route: 'Innsbruck → Bregenz · 2h 15min', route_ja: 'インスブルック → ブレゲンツ · 2時間15分', origin: 'Innsbruck Hbf', dest: 'Bregenz', g1: '#1E8449', g2: '#196F3D',
        desc: { en: 'Crosses the Arlberg Pass, one of the most dramatic in the Austrian Alps, from the heart of Tyrol to Lake Constance.', es: 'Atraviesa el paso de Arlberg, uno de los más imponentes de los Alpes austríacos, desde el corazón del Tirol hasta el Lago de Constanza.', fr: 'Traverse le col de l\'Arlberg, l\'un des plus impressionnants des Alpes autrichiennes, du cœur du Tyrol au lac de Constance.', de: 'Durchquert den Arlbergpass, einen der eindrucksvollsten der österreichischen Alpen, vom Herzen Tirols bis zum Bodensee.', it: 'Attraversa il passo dell\'Arlberg, uno dei più imponenti delle Alpi austriache, dal cuore del Tirolo al Lago di Costanza.', pt: 'Atravessa o passo de Arlberg, um dos mais imponentes dos Alpes austríacos, do coração do Tirol até o Lago de Constança.' , ja: 'オーストリアアルプスでもいちばん険しいアールベルク峠を越え、チロルの中心からボーデン湖へ向かいます。' } },
      { name: 'Semmering Express', from: 'vienna', to: 'graz', photo: '/scenic/semmering.webp', route: 'Vienna → Graz · 2h 39min', route_ja: 'ウィーン → グラーツ · 2時間39分', origin: 'Wien Hbf', dest: 'Graz Hbf', g1: '#B7950B', g2: '#9A7D0A',
        desc: { en: 'The world\'s oldest mountain railway. UNESCO heritage since the 19th century.', es: 'El ferrocarril de montaña más antiguo del mundo. Patrimonio UNESCO desde el siglo XIX.', fr: 'Le plus ancien chemin de fer de montagne au monde. Patrimoine UNESCO depuis le XIXe siècle.', de: 'Die älteste Gebirgsbahn der Welt. UNESCO-Welterbe seit dem 19. Jahrhundert.', it: 'La più antica ferrovia di montagna del mondo. Patrimonio UNESCO dal XIX secolo.', pt: 'A ferrovia de montanha mais antiga do mundo. Patrimônio UNESCO desde o século XIX.' , ja: '世界最古の山岳鉄道。19世紀からユネスコ世界遺産です。' } },
{ name: 'Intercity Direct', from: 'amsterdam', to: 'brussels', photo: '/scenic/intercity-direct.webp', route: 'Amsterdam → Brussels · 1h 51min', route_ja: 'アムステルダム → ブリュッセル · 1時間51分', origin: 'Amsterdam Centraal', dest: 'Brussel-Zuid', g1: '#E67E22', g2: '#CA6F1E',
        desc: { en: 'From Amsterdam\'s canals to the Grand Place through polders and Belgian countryside.', es: 'De los canales de Ámsterdam al Grand Place atravesando pólderes y campiña belga.', fr: 'Des canaux d\'Amsterdam à la Grand-Place à travers les polders et la campagne belge.', de: 'Von Amsterdams Grachten zum Grand Place durch Polder und belgische Landschaft.', it: 'Dai canali di Amsterdam alla Grand Place tra polder e campagna belga.', pt: 'Dos canais de Amesterdão à Grand Place atravessando pôlderes e o campo belga.' , ja: '運河の街からグランプラスまで。干拓地とベルギーの田園を抜けます。' } },
      { name: 'Thalys', from: 'brussels', to: 'paris', photo: '/scenic/thalys.webp', route: 'Brussels → Paris · 1h 22min', route_ja: 'ブリュッセル → パリ · 1時間22分', origin: 'Brussel-Zuid', dest: 'Paris Gare du Nord', g1: '#C0392B', g2: '#7B241C',
        desc: { en: 'Europe\'s most famous red train. Brussels to Paris in under 90 minutes at 300 km/h.', es: 'El tren rojo más famoso de Europa. Bruselas a París en menos de hora y media a 300 km/h.', fr: 'Le train rouge le plus célèbre d\'Europe. Bruxelles-Paris en moins d\'1h30 à 300 km/h.', de: 'Europas berühmtester roter Zug. Brüssel nach Paris in unter 90 Minuten mit 300 km/h.', it: 'Il treno rosso più famoso d\'Europa. Bruxelles-Parigi in meno di 90 minuti a 300 km/h.', pt: 'O comboio vermelho mais famoso da Europa. Bruxelas a Paris em menos de 90 minutos a 300 km/h.' , ja: 'ヨーロッパでいちばん有名な赤い列車。90分弱、時速300kmです。' } },
    ];

    let scenicExpanded = false;
    let scenicFeatured = 0;

    // Panel destacado: muestra la ruta seleccionada (foto si existe, si no gradiente)
    function featureScenic(i) {
      const t = SCENIC_TRAINS[i];
      if (!t) return;
      scenicFeatured = i;
      const lang = document.documentElement.lang || 'en';
      const desc = (t.desc && t.desc[lang]) || (t.desc && t.desc.en) || '';
      const routeLine = (lang === 'ja' && t.route_ja) || t.route;
      const book = (TRANSLATIONS[lang] || TRANSLATIONS.en).scenic_book || 'Book now';
      const fe = document.getElementById('scenicFeature');
      if (!fe) return;
      fe.style.background = t.photo
        ? `url('${t.photo}') center/cover no-repeat`
        : `linear-gradient(135deg, ${t.g1}, ${t.g2})`;
      fe.innerHTML = `
        <div class="sf-content">
          <span class="sf-badge">${(TRANSLATIONS[lang]||TRANSLATIONS.en).scenic_featured||"Featured route"}</span>
          <div class="sf-name">${t.name}</div>
          <div class="sf-route">${routeLine}</div>
          <div class="sf-desc">${desc}</div>
          <button class="sf-btn" onclick="goScenic('${t.from}','${t.to}', event, ${t.tourUrl ? `'${t.tourUrl}'` : 'null'})">${book} →</button>
          ${scenicGuide(t, lang)}
        </div>`;
      const c = fe.querySelector('.sf-content');
      if (c) { c.style.opacity = '0'; requestAnimationFrame(() => { c.style.opacity = '1'; }); }
      // resaltar la tarjeta activa
      document.querySelectorAll('.scenic-wrapper').forEach((w, idx) =>
        w.classList.toggle('scenic-active', idx === i));
    }


    // Guía de ruta de cada tren panorámico (página /rutas/ propia) + texto "Ver guía" por idioma
    const SCENIC_GUIDES={'zermatt>st-moritz':'r:stmoritz-zermatt','montreux>interlaken':'r:montreux-interlaken','paris>geneva':'r:geneva-paris','nice>tende':'r:tende-nice','rome>venice':'r:rome-venice','munich>salzburg':'r:munich-salzburg','amsterdam>brussels':'r:amsterdam-brussels','brussels>paris':'r:brussels-paris','koblenz>mainz':'r:koblenz-mainz','vienna>graz':'r:graz-vienna','la-spezia>riomaggiore':'p:blog-scenic-train-routes-europe.html:en,es,fr,it,ja','innsbruck>bregenz':'p:austria-trains/:en,ja'};function scenicGuide(t,lang){const g=SCENIC_GUIDES[t.from+'>'+t.to];if(!g)return'';const pre=l=>({es:'es/',fr:'fr/',it:'it/',ja:'ja/'}[l]||'');let href;if(g.startsWith('r:')){href='/rutas/'+g.slice(2)+'/'+pre(lang)}else{const [,path,langs]=g.split(':');const l=langs.split(',').includes(lang)?lang:'en';href='/'+pre(l)+path}const label={en:'See guide',es:'Ver guía',fr:'Voir le guide',it:'Vedi la guida',ja:'ガイドを見る',de:'Zum Guide',pt:'Ver guia'}[lang]||'See guide';return`<a class="scenic-guide" href="${href}" onclick="event.stopPropagation()">${label} →</a>`}
    function renderScenic() {
      const grid = document.getElementById('scenicGrid');
      const lang = document.documentElement.lang || 'en';
      const list = scenicExpanded ? SCENIC_TRAINS : SCENIC_TRAINS.slice(0, 6);
      grid.innerHTML = list.map((t, i) => {
        const desc = (t.desc && t.desc[lang]) || (t.desc && t.desc.en) || '';
      const routeLine = (lang === 'ja' && t.route_ja) || t.route;
        return `
        <div class="scenic-wrapper${i === scenicFeatured ? ' scenic-active' : ''}">
          <div role="button" tabindex="0" class="scenic-card" onclick="featureScenic(${i}); var f=document.getElementById('scenicFeature'); if(f) f.scrollIntoView({behavior:'smooth',block:'center'}); return false;">
            <div class="scenic-photo${t.tourUrl ? '' : ' via-omio'}" style="background-image:${t.photo?`url('${t.photo}')`:`linear-gradient(135deg, ${t.g1}, ${t.g2})`}"><span class="scenic-dur">${String(routeLine).split(" · ")[1]||""}</span></div>
            <div class="scenic-body">
              <div class="scenic-name">${t.name}</div>
              <div class="scenic-route">${String(routeLine).split(" · ")[0]}</div>
              <div class="scenic-sub">${desc}</div>
            </div>
            <div class="scenic-actions"><div class="scenic-cta" onclick="event.stopPropagation(); goScenic('${t.from}','${t.to}', event, ${t.tourUrl ? `'${t.tourUrl}'` : 'null'})" data-i18n="scenic_book">${(TRANSLATIONS[lang] || TRANSLATIONS.en).scenic_book || 'Book now'}</div>${scenicGuide(t, lang)}</div>
          </div>
          <div class="scenic-desc">${desc}</div>
        </div>`;
      }).join('');
      if (scenicFeatured >= list.length) scenicFeatured = 0;
      featureScenic(scenicFeatured);
    }
    function toggleScenic() {
      scenicExpanded = !scenicExpanded;
      renderScenic();
      const btn = document.getElementById('scenicToggle');
      btn.setAttribute('data-i18n', scenicExpanded ? 'scenic_less' : 'scenic_more');
      applyLang(document.documentElement.lang || 'en');
      positionScenicDescs();
    }
    renderScenic();

    function positionScenicDescs() {
      const grid = document.getElementById('scenicGrid');
      if (!grid) return;
      const gridCenter = grid.getBoundingClientRect().left + grid.offsetWidth / 2;
      grid.querySelectorAll('.scenic-wrapper').forEach(wrapper => {
        const wrapperCenter = wrapper.getBoundingClientRect().left + wrapper.offsetWidth / 2;
        wrapper.classList.toggle('desc-left', wrapperCenter < gridCenter);
      });
    }
    requestAnimationFrame(positionScenicDescs);
    window.addEventListener('resize', positionScenicDescs);

    function goScenic(from, to, e, tourUrl) {
      e.preventDefault();
      try { gtag('event','scenic_route',{ from:from, to:to, isTour: !!tourUrl }); } catch(_){}
      window.open(tourUrl || window.glosxBookTarget(from, to), '_blank');
      return false;
    }

  


(function () {

  const ROUTES = {
    classic: {
      title: {
        en: "Classic Route · France–Italy",
        es: "Ruta Clásica · Francia–Italia",
        fr: "Route Classique · France–Italie",
        de: "Klassische Route · Frankreich–Italien",
        it: "Percorso Classico · Francia–Italia",
        pt: "Rota Clássica · França–Itália",
        ja: "定番ルート · フランス–イタリア"
      },
      meta: {
        en: "Paris → Lyon → Turin → Milan · high-speed, ~7–8 h",
        es: "Paris → Lyon → Turín → Milán · alta velocidad, ~7–8 h",
        fr: "Paris → Lyon → Turin → Milan · grande vitesse, ~7–8 h",
        de: "Paris → Lyon → Turin → Mailand · Hochgeschwindigkeit, ~7–8 Std.",
        it: "Parigi → Lione → Torino → Milano · alta velocità, ~7–8 h",
        pt: "Paris → Lyon → Turim → Milão · alta velocidade, ~7–8 h",
        ja: "パリ → リヨン → トリノ → ミラノ · 高速 約7–8時間"
      },
      from: "paris", to: "milan",
      stops: [
        {
          slug: "paris", station: "Paris (Gare de Lyon)", train: "TGV INOUI",
          desc_en: "You set off under the iron vault of Gare de Lyon. The TGV hurls you south at 300 km/h as the city dissolves into vineyards.",
          desc_es: "Partes bajo la bóveda de hierro de la Gare de Lyon. El TGV te lanza hacia el sur a 300 km/h mientras la ciudad se disuelve en viñedos.",
          desc_fr: "Vous partez sous la voûte de fer de la Gare de Lyon. Le TGV vous propulse vers le sud à 300 km/h tandis que la ville se fond dans les vignes.",
          desc_de: "Sie starten unter dem Eisengewölbe des Gare de Lyon. Der TGV schleudert Sie mit 300 km/h gen Süden, während die Stadt in Weinbergen verblasst.",
          desc_it: "Parti sotto la volta di ferro della Gare de Lyon. Il TGV ti lancia a sud a 300 km/h mentre la città svanisce tra i vigneti.",
          desc_pt: "Partes sob a abóbada de ferro da Gare de Lyon. O TGV lança-te para sul a 300 km/h enquanto a cidade se dissolve em vinhedos.",
          desc_ja: "リヨン駅の鉄の天井の下から出発します。TGVが時速300kmで南へ走り、街はブドウ畑に溶けていきます。"
        },
        {
          slug: "lyon", station: "Lyon (Part-Dieu)", train: "TGV INOUI",
          desc_en: "France's gastronomic capital. You switch onto the alpine corridor — ahead lie the Fréjus tunnel and the Italian border.",
          desc_es: "La capital gastronómica de Francia. Tomas el corredor alpino — por delante el túnel de Fréjus y la frontera italiana.",
          desc_fr: "La capitale gastronomique de France. Vous prenez le corridor alpin — devant vous, le tunnel du Fréjus et la frontière italienne.",
          desc_de: "Frankreichs gastronomische Hauptstadt. Sie wechseln auf den Alpenkorridor — vor Ihnen liegen der Fréjus-Tunnel und die italienische Grenze.",
          desc_it: "La capitale gastronomica della Francia. Si prende il corridoio alpino — avanti il tunnel del Fréjus e il confine italiano.",
          desc_pt: "A capital gastronómica de França. Trocas para o corredor alpino — à frente o túnel do Fréjus e a fronteira italiana.",
          desc_ja: "フランスの食の都。ここからアルプス回廊に入り、前方はフレジュストンネルとイタリア国境です。"
        },
        {
          slug: "turin", station: "Turin (Porta Susa)", train: "Frecciarossa",
          desc_en: "First Italian breath. Baroque arcades, the Alps at your back, and Trenitalia's red bullet to carry you the final leg.",
          desc_es: "Primer aire italiano. Arcadas barrocas, los Alpes a tu espalda, y la bala roja de Trenitalia para el último tramo.",
          desc_fr: "Premier souffle italien. Arcades baroques, les Alpes dans votre dos, et le TGV rouge de Trenitalia pour la dernière étape.",
          desc_de: "Erster italienischer Atemzug. Barocke Arkaden, die Alpen im Rücken, und Trenitalia's roter Bullet für den letzten Abschnitt.",
          desc_it: "Primo respiro italiano. Portici barocchi, le Alpi alle spalle, e il Frecciarossa per l'ultima tappa.",
          desc_pt: "Primeiro fôlego italiano. Arcadas barrocas, os Alpes às costas, e o bala vermelho da Trenitalia para o trecho final.",
          desc_ja: "イタリアの最初の息吹。バロックの回廊、背後にアルプス。最後の区間はトレニタリアの赤い列車です。"
        },
        {
          slug: "milan", station: "Milan (Centrale)", train: "Arrival",
          desc_en: "You step out into Milan's cathedral-station. Fashion, the Duomo and a victory espresso: your Classic Route is complete.",
          desc_es: "Sales a la estación-catedral de Milán. Moda, el Duomo y un espresso de victoria: tu Ruta Clásica está completa.",
          desc_fr: "Vous sortez dans la gare-cathédrale de Milan. Mode, le Dôme et un espresso de victoire : votre Route Classique est accomplie.",
          desc_de: "Sie treten in Mailands Kathedralenbahnhof hinaus. Mode, der Dom und ein Sieges-Espresso: Ihre Klassische Route ist vollbracht.",
          desc_it: "Esci nella stazione-cattedrale di Milano. Moda, il Duomo e un espresso della vittoria: il tuo Percorso Classico è completo.",
          desc_pt: "Sais para a estação-catedral de Milão. Moda, o Duomo e um espresso da vitória: a tua Rota Clássica está completa.",
          desc_ja: "ミラノの聖堂のような駅に降り立ちます。ファッション、ドゥオーモ、締めのエスプレッソ。定番ルートはここまでです。"
        }
      ]
    },
    alpine: {
      title: {
        en: "Alpine Route · Switzerland–Austria",
        es: "Ruta Alpina · Suiza–Austria",
        fr: "Route Alpine · Suisse–Autriche",
        de: "Alpine Route · Schweiz–Österreich",
        it: "Percorso Alpino · Svizzera–Austria",
        pt: "Rota Alpina · Suíça–Áustria",
        ja: "アルプスルート · スイス–オーストリア"
      },
      meta: {
        en: "Zurich → Sargans → Innsbruck → Vienna · Railjet ÖBB/SBB",
        es: "Zúrich → Sargans → Innsbruck → Viena · Railjet ÖBB/SBB",
        fr: "Zurich → Sargans → Innsbruck → Vienne · Railjet ÖBB/SBB",
        de: "Zürich → Sargans → Innsbruck → Wien · Railjet ÖBB/SBB",
        it: "Zurigo → Sargans → Innsbruck → Vienna · Railjet ÖBB/SBB",
        pt: "Zurique → Sargans → Innsbruck → Viena · Railjet ÖBB/SBB",
        ja: "チューリッヒ → ザルガンス → インスブルック → ウィーン · レイルジェット"
      },
      from: "zurich", to: "vienna",
      stops: [
        {
          slug: "zurich", station: "Zurich (HB)", train: "Railjet / EC",
          desc_en: "The most punctual station on earth waves you off. The train skirts postcard lakes before burrowing into the heart of the Alps.",
          desc_es: "La estación más puntual de la tierra te despide. El tren bordea lagos de postal antes de adentrarse en el corazón de los Alpes.",
          desc_fr: "La gare la plus ponctuelle du monde vous dit au revoir. Le train longe des lacs de carte postale avant de plonger au cœur des Alpes.",
          desc_de: "Der pünktlichste Bahnhof der Welt verabschiedet Sie. Der Zug umfährt malerische Seen, bevor er ins Herz der Alpen taucht.",
          desc_it: "La stazione più puntuale della terra ti saluta. Il treno costeggia laghi da cartolina prima di inoltrarsi nel cuore delle Alpi.",
          desc_pt: "A estação mais pontual do mundo despede-se de ti. O comboio contorna lagos de postal antes de mergulhar no coração dos Alpes.",
          desc_ja: "世界でもいちばん時刻に正確な駅が見送ります。絵葉書のような湖を回り、アルプスの奥へ入ります。"
        },
        {
          slug: "sargans", station: "Sargans", train: "EuroCity",
          desc_en: "Alpine gateway between Switzerland and the Rhine valley. Snow peaks rise on both sides of the window, almost close enough to touch.",
          desc_es: "Puerta alpina entre Suiza y el valle del Rin. Cimas nevadas se alzan a ambos lados de la ventanilla, casi al alcance de la mano.",
          desc_fr: "Porte alpine entre la Suisse et la vallée du Rhin. Des sommets enneigés s'élèvent des deux côtés de la fenêtre, presque à portée de main.",
          desc_de: "Alpentor zwischen der Schweiz und dem Rheintal. Schneebedeckte Gipfel erheben sich auf beiden Seiten des Fensters, fast zum Greifen nah.",
          desc_it: "Porta alpina tra la Svizzera e la valle del Reno. Vette innevate si alzano su entrambi i lati del finestrino, quasi a portata di mano.",
          desc_pt: "Porta alpina entre a Suíça e o vale do Reno. Picos nevados erguem-se em ambos os lados da janela, quase ao alcance da mão.",
          desc_ja: "スイスとライン渓谷のあいだのアルプスの玄関です。雪の峰が窓の両側に、手の届きそうな近さで立っています。"
        },
        {
          slug: "innsbruck", station: "Innsbruck (Hbf)", train: "Railjet ÖBB",
          desc_en: "Tyrol at its purest — the Olympic city cradled by mountains. Here Austria's imperial train takes over toward the east.",
          desc_es: "El Tirol en estado puro — la ciudad olímpica entre montañas. Aquí el tren imperial austriaco toma el relevo hacia el este.",
          desc_fr: "Le Tyrol dans toute sa splendeur — la ville olympique entre les montagnes. Ici, le train impérial autrichien prend le relais vers l'est.",
          desc_de: "Tirol in seiner reinsten Form — die Olympiastadt eingebettet in Berge. Hier übernimmt Österreichs kaiserlicher Zug nach Osten.",
          desc_it: "Il Tirolo nella sua essenza — la città olimpica abbracciata dalle montagne. Qui il treno imperiale austriaco prende il comando verso est.",
          desc_pt: "O Tirol na sua forma mais pura — a cidade olímpica embalada pelas montanhas. Aqui o comboio imperial austríaco assume o caminho para leste.",
          desc_ja: "山に抱かれたオリンピックの街、チロルそのものです。ここからオーストリアの列車が東へ引き継ぎます。"
        },
        {
          slug: "vienna", station: "Vienna (Hbf)", train: "Arrival",
          desc_en: "You reach the capital of waltzes after crossing Europe's spine. A well-earned Viennese coffee: alpine mission accomplished.",
          desc_es: "Llegas a la capital de los valses tras cruzar la espina de Europa. Un merecido café vienés: misión alpina cumplida.",
          desc_fr: "Vous arrivez à la capitale des valses après avoir traversé l'épine de l'Europe. Un café viennois bien mérité : mission alpine accomplie.",
          desc_de: "Sie erreichen die Walzerstadt nach dem Überqueren von Europas Rückgrat. Ein wohlverdienter Wiener Kaffee: Alpenmission erfüllt.",
          desc_it: "Arrivi alla capitale dei valzer dopo aver attraversato la spina dorsale d'Europa. Un meritato caffè viennese: missione alpina compiuta.",
          desc_pt: "Chegas à capital das valsas após cruzar a espinha dorsal da Europa. Um bem-merecido café vienense: missão alpina cumprida.",
          desc_ja: "ヨーロッパの背骨を越えて、ワルツの都に着きます。ご褒美のウィンナーコーヒー。アルプスの旅は完了です。"
        }
      ]
    },
    imperial: {
      title: {
        en: "Imperial Route · Central Europe",
        es: "Ruta Imperial · Europa Central",
        fr: "Route Impériale · Europe Centrale",
        de: "Imperiale Route · Mitteleuropa",
        it: "Percorso Imperiale · Europa Centrale",
        pt: "Rota Imperial · Europa Central",
        ja: "帝国ルート · 中央ヨーロッパ"
      },
      meta: {
        en: "Prague → Brno → Vienna → Budapest · Railjet / EuroCity",
        es: "Praga → Brno → Viena → Budapest · Railjet / EuroCity",
        fr: "Prague → Brno → Vienne → Budapest · Railjet / EuroCity",
        de: "Prag → Brno → Wien → Budapest · Railjet / EuroCity",
        it: "Praga → Brno → Vienna → Budapest · Railjet / EuroCity",
        pt: "Praga → Brno → Viena → Budapeste · Railjet / EuroCity",
        ja: "プラハ → ブルノ → ウィーン → ブダペスト · レイルジェット"
      },
      from: "prague", to: "budapest",
      stops: [
        {
          slug: "prague", station: "Prague (hl. n.)", train: "Railjet",
          desc_en: "The city of a hundred spires falls behind. The Railjet sweeps into Moravia past castles and golden fields.",
          desc_es: "La ciudad de las cien torres queda atrás. El Railjet se adentra en Moravia entre castillos y campos dorados.",
          desc_fr: "La ville aux cent clochers reste derrière. Le Railjet s'élance en Moravie entre châteaux et champs dorés.",
          desc_de: "Die Stadt der hundert Türme bleibt zurück. Der Railjet fährt durch Mähren an Burgen und goldenen Feldern vorbei.",
          desc_it: "La città delle cento guglie rimane indietro. Il Railjet si lancia in Moravia tra castelli e campi dorati.",
          desc_pt: "A cidade das cem torres fica para trás. O Railjet avança pela Morávia entre castelos e campos dourados.",
          desc_ja: "百の塔の街が後ろに残ります。レイルジェットは城と黄金色の畑のあいだをモラヴィアへ進みます。"
        },
        {
          slug: "brno", station: "Brno (hl. n.)", train: "EuroCity",
          desc_en: "Moravian heart and a historic rail hub of the Empire. A brief stop before crossing into Austrian lands.",
          desc_es: "Corazón de Moravia y nudo ferroviario histórico del Imperio. Una breve parada antes de cruzar a tierras austriacas.",
          desc_fr: "Cœur de la Moravie et carrefour ferroviaire historique de l'Empire. Un bref arrêt avant de passer en terres autrichiennes.",
          desc_de: "Mährisches Herz und historischer Eisenbahnknotenpunkt des Reiches. Ein kurzer Halt, bevor es nach Österreich geht.",
          desc_it: "Cuore della Moravia e storico nodo ferroviario dell'Impero. Una breve sosta prima di entrare in terra austriaca.",
          desc_pt: "Coração da Morávia e histórico nó ferroviário do Império. Uma breve paragem antes de cruzar para terras austríacas.",
          desc_ja: "モラヴィアの中心で、帝国時代からの鉄道の結節点です。オーストリアに入る前の短い停車です。"
        },
        {
          slug: "vienna", station: "Vienna (Hbf)", train: "Railjet ÖBB",
          desc_en: "The old Habsburg capital — palaces, opera and monumental platforms. From here, the final hop toward the Danube.",
          desc_es: "La antigua capital habsburga — palacios, ópera y andenes monumentales. Desde aquí, el último salto hacia el Danubio.",
          desc_fr: "L'ancienne capitale des Habsbourg — palais, opéra et quais monumentaux. D'ici, le dernier saut vers le Danube.",
          desc_de: "Die alte Habsburger Hauptstadt — Paläste, Oper und monumentale Bahnsteige. Von hier der letzte Sprung zur Donau.",
          desc_it: "L'antica capitale asburgica — palazzi, opera e banchine monumentali. Da qui, l'ultimo salto verso il Danubio.",
          desc_pt: "A antiga capital habsburga — palácios, ópera e plataformas monumentais. Daqui, o último salto em direção ao Danúbio.",
          desc_ja: "かつてのハプスブルクの都。宮殿、オペラ、大きなホーム。ここからドナウへ最後のひと跳びです。"
        },
        {
          slug: "budapest", station: "Budapest (Keleti)", train: "Arrival",
          desc_en: "Keleti station, a 19th-century jewel, welcomes you. Buda and Pest split by the river: the imperial finale of your adventure.",
          desc_es: "La estación Keleti, joya del siglo XIX, te recibe. Buda y Pest separadas por el río: el final imperial de tu aventura.",
          desc_fr: "La gare Keleti, joyau du XIXe siècle, vous accueille. Buda et Pest séparées par le fleuve : le final impérial de votre aventure.",
          desc_de: "Der Keleti-Bahnhof, ein Juwel des 19. Jahrhunderts, empfängt Sie. Buda und Pest durch den Fluss getrennt: das imperiale Finale Ihres Abenteuers.",
          desc_it: "La stazione Keleti, gioiello del XIX secolo, ti dà il benvenuto. Buda e Pest separate dal fiume: il finale imperiale della tua avventura.",
          desc_pt: "A estação Keleti, joia do século XIX, dá-te as boas-vindas. Buda e Pest separadas pelo rio: o final imperial da tua aventura.",
          desc_ja: "19世紀の宝石、ケレティ駅が迎えます。川を挟んだブダとペスト。帝国ルートの終わりです。"
        }
      ]
    }
  };

  // Clave de ruta actualmente visible (para re-renderizar al cambiar idioma)
  let _activeRouteKey = null;

  const buttons  = document.querySelectorAll(".wt-route-btn");
  const timeline = document.getElementById("wt-timeline");
  const wrapEl   = document.getElementById("wt-wrap");
  const head     = document.getElementById("wt-timeline-head");
  const titleEl  = document.getElementById("wt-route-title");
  const metaEl   = document.getElementById("wt-route-meta");
  const ctaSlot  = document.getElementById("wt-cta-slot");
  const closeBtn = document.getElementById("wt-close");

  function closeTimeline() {
    _activeRouteKey = null;
    buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    timeline.innerHTML = "";
    ctaSlot.innerHTML = "";
    closeBtn.hidden = true;
    wrapEl.hidden = true;
  }
  if (closeBtn) closeBtn.addEventListener("click", closeTimeline);

  function render(key) {
    const route = ROUTES[key];
    if (!route) return;
    _activeRouteKey = key;
    const lang = document.documentElement.lang || 'en';
    const safeLang = route.title[lang] ? lang : 'en';
    wrapEl.hidden = false;
    wrapEl.setAttribute('data-route', key);
    titleEl.textContent = route.title[safeLang];
    metaEl.textContent  = route.meta[safeLang];
    timeline.innerHTML = "";
    const buyLabel = ((TRANSLATIONS[safeLang] || TRANSLATIONS.en).ai_buy_ticket) || 'Buy ticket →';
    route.stops.forEach((stop, i) => {
      const desc = stop['desc_' + safeLang] || stop.desc_en;
      const next = route.stops[i + 1];
      const li = document.createElement("li");
      li.className = "wt-stop";
      li.style.animationDelay = (i * 0.12) + "s";
      li.innerHTML =
        '<span class="wt-stop-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="13" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="M8 19l-2 3"/><path d="M18 22l-2-3"/><circle cx="7.5" cy="14.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="16.5" cy="14.5" r="1.4" fill="currentColor" stroke="none"/></svg></span>' +
        '<p class="wt-stop-station">' + stop.station + '</p>' +
        '<span class="wt-stop-train">&#8594; ' + (stop.train === 'Arrival' ? ((TRANSLATIONS[safeLang] || TRANSLATIONS.en).stop_arrival || 'Arrival') : stop.train) + '</span>' +
        '<p class="wt-stop-desc">' + desc + '</p>' +
        (next && stop.slug && next.slug
          ? '<button type="button" class="wt-stop-buy" onclick="window.open(window.glosxBookTarget(\'' + stop.slug + '\',\'' + next.slug + '\'),\'_blank\')">' + buyLabel + '</button>'
          : '');
      timeline.appendChild(li);
    });
    // CTA: solo descarga del itinerario en PDF — la compra de billetes ahora es por tramo, ver cada parada.
    var _pdfText = (lang==='ja')?'旅程をダウンロード（PDF）':(lang==='es')?'Descargar itinerario (PDF)':(lang==='fr')?"Télécharger l'itinéraire (PDF)":(lang==='de')?'Reiseplan herunterladen (PDF)':(lang==='it')?'Scarica itinerario (PDF)':(lang==='pt')?'Baixar itinerário (PDF)':'Download itinerary (PDF)';
    var _dlIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    ctaSlot.innerHTML =
      '<div class="wt-cta-row">' +
      '<button type="button" class="wt-pdf-btn" onclick="downloadItinerary(\'' + key + '\')">' + _dlIcon + '<span>' + _pdfText + '</span></button>' +
      '</div>';
    closeBtn.hidden = false;
  }

  // Exponer para que applyLang() re-renderice la ruta activa al cambiar idioma
  window.wtRefreshTimeline = function () {
    if (_activeRouteKey) render(_activeRouteKey);
  };

  // jsPDF se carga on-demand (antes se pedia siempre en el <head>, en cada
  // visita, aunque casi nadie usa "Descargar PDF" -- competia por ancho de
  // banda con el hero justo cuando mas importa, en el LCP).
  function loadJsPDF() {
    if (window.jspdf) return Promise.resolve();
    if (window._jspdfLoading) return window._jspdfLoading;
    window._jspdfLoading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return window._jspdfLoading;
  }

  // Generar y descargar el itinerario en PDF (marca + mapa + recorrido + link)
  window.downloadItinerary = async function (key) {
    var route = ROUTES[key];
    if (!route) return;
    var btn = document.querySelector('.wt-pdf-btn');
    if (btn) btn.disabled = true;
    try {
      await loadJsPDF();
    } catch (e) {
      if (btn) btn.disabled = false;
      return;
    }
    try {
      var lang = document.documentElement.lang || 'en';
      var L = route.title[lang] ? lang : 'en';
      var jsPDF = window.jspdf.jsPDF;
      var doc = new jsPDF({ unit: 'pt', format: 'a4' });
      var P = 40, W = 595.28, CW = W - P * 2, y;
      doc.setFillColor(124, 58, 237); doc.rect(0, 0, W, 6, 'F');
      doc.setFont('helvetica', 'bold'); doc.setTextColor(124, 58, 237); doc.setFontSize(20);
      doc.text('WoW Train', P, 48);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(130, 130, 150); doc.setFontSize(10);
      doc.text('glosx.app', W - P, 48, { align: 'right' });
      doc.setFont('helvetica', 'bold'); doc.setTextColor(25, 25, 35); doc.setFontSize(16);
      doc.text(route.title[L], P, 82);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(110, 110, 130); doc.setFontSize(10);
      doc.text(route.meta[L], P, 98);
      var img = await new Promise(function (res, rej) {
        var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej;
        im.src = '/assets/img/map-' + key + '.jpg';
      });
      var ratio = img.naturalHeight / img.naturalWidth;
      var mw = CW, mh = CW * ratio;
      if (mh > 340) { mh = 340; mw = mh / ratio; }
      var mx = P + (CW - mw) / 2;
      doc.addImage(img, 'JPEG', mx, 112, mw, mh);
      y = 112 + mh + 26;
      for (var i = 0; i < route.stops.length; i++) {
        var s = route.stops[i];
        if (y > 770) { doc.addPage(); y = 56; }
        doc.setFont('helvetica', 'bold'); doc.setTextColor(124, 58, 237); doc.setFontSize(12);
        doc.text((i + 1) + '.  ' + s.station + '   ·   ' + s.train, P, y); y += 16;
        doc.setFont('helvetica', 'normal'); doc.setTextColor(55, 55, 70); doc.setFontSize(10);
        var desc = s['desc_' + L] || s.desc_en;
        var lines = doc.splitTextToSize(desc, CW);
        doc.text(lines, P, y); y += lines.length * 13 + 14;
      }
      if (y > 760) { doc.addPage(); y = 56; }
      doc.setDrawColor(220, 220, 228); doc.line(P, y, W - P, y); y += 18;
      doc.setFont('helvetica', 'bold'); doc.setTextColor(124, 58, 237); doc.setFontSize(11);
      doc.text('Plan & book your route at glosx.app', P, y);
      doc.save('WoW-Train-' + key + '.pdf');
    } catch (e) { console.error('PDF error', e); }
    finally { if (btn) btn.disabled = false; }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      render(btn.dataset.route);
    });
  });

  // Antes se auto-renderizaba "classic" al cargar -- pero render() saca
  // el atributo hidden del panel (linea ~1229), asi que el timeline con
  // la foto gigante se abria solo en cada carga de pagina sin que el
  // usuario tocara nada. Se deja cerrado hasta el primer click real.
})();






(function () {
  var el = document.getElementById('wt-live-users');
  if (!el) return;
  var current = 307;
  var floor = 270;
  setInterval(function () {
    var delta = Math.floor(Math.random() * 8) - 3; // -3 to +4
    current = Math.max(floor, current + delta);
    el.textContent = current;
  }, 4000);
})();



(function () {
  var nav = document.querySelector('nav');
  if (!nav) return;
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Scroll-spy: resalta el enlace de la seccion visible ──
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('#navLinks a[href^="#"]'))
    .filter(function (a) { return !a.classList.contains('nav-cta') && !a.closest('.partners-dropdown'); });
  var spySections = spyLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);
  if (spySections.length && 'IntersectionObserver' in window) {
    var visible = {};
    function setActive(id) {
      spyLinks.forEach(function (a) {
        a.classList.toggle('nav-active', a.getAttribute('href') === '#' + id);
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // la posición la da el propio IntersectionObserver: leer getBoundingClientRect acá forzaba
        // un recálculo de diseño de toda la página en la carga (~400 ms en móvil según PageSpeed)
        if (e.isIntersecting) visible[e.target.id] = e.boundingClientRect.top; else delete visible[e.target.id];
      });
      var current = null, minTop = Infinity;
      Object.keys(visible).forEach(function (id) {
        var top = visible[id];
        if (top < minTop) { minTop = top; current = id; }
      });
      if (current) setActive(current); else setActive('');
    }, { rootMargin: '-42% 0px -53% 0px', threshold: 0 });
    spySections.forEach(function (el) { io.observe(el); });
  }
})();

// ── Onboarding coach-marks del boton "Empezar" (primera vez) ──
(function () {
  var COACH = {
    en: { s1: 'Step 1 · Describe', t1: 'Type your trip in plain words and the AI builds the full itinerary.', s2: 'Step 2 · Or pick a route', t2: 'Or tap a country and pick a ready-made route to book instantly.', ok: 'Got it' },
    es: { s1: 'Paso 1 · Describe', t1: 'Escribe tu viaje en lenguaje normal y la IA arma el itinerario completo.', s2: 'Paso 2 · O elige una ruta', t2: 'O toca un país y elige una ruta lista para reservar al instante.', ok: 'Entendido' },
    fr: { s1: 'Étape 1 · Décrivez', t1: "Décrivez votre voyage en langage courant et l'IA crée l'itinéraire complet.", s2: 'Étape 2 · Ou choisissez', t2: 'Ou touchez un pays et choisissez un trajet prêt à réserver.', ok: 'Compris' },
    de: { s1: 'Schritt 1 · Beschreiben', t1: 'Beschreibe deine Reise in normaler Sprache und die KI erstellt die komplette Route.', s2: 'Schritt 2 · Oder wählen', t2: 'Oder tippe auf ein Land und wähle eine fertige Route zum Buchen.', ok: 'Verstanden' },
    it: { s1: 'Passo 1 · Descrivi', t1: "Scrivi il tuo viaggio in parole semplici e l'IA crea l'itinerario completo.", s2: 'Passo 2 · O scegli', t2: 'Oppure tocca un paese e scegli un percorso pronto da prenotare.', ok: 'Ho capito' },
    pt: { s1: 'Passo 1 · Descreva', t1: 'Escreva sua viagem em linguagem simples e a IA monta o itinerário completo.', s2: 'Passo 2 · Ou escolha', t2: 'Ou toque num país e escolha uma rota pronta para reservar.', ok: 'Entendi' }
  };
  function dict() { return COACH[document.documentElement.lang] || COACH.en; }

  var active = [];
  function makeBubble(step, text, ok) {
    var b = document.createElement('div');
    b.className = 'wt-coach';
    var s = document.createElement('div'); s.className = 'wt-coach-step'; s.textContent = step;
    var t = document.createElement('div'); t.className = 'wt-coach-text'; t.textContent = text;
    var d = document.createElement('span'); d.className = 'wt-coach-dismiss'; d.textContent = ok;
    d.addEventListener('click', function (e) { e.stopPropagation(); clearCoach(); });
    b.appendChild(s); b.appendChild(t); b.appendChild(d);
    return b;
  }
  var pairs = [];
  function reposition() {
    pairs.forEach(function (p) {
      var r = p.target.getBoundingClientRect();
      p.bubble.style.top = (r.bottom + 14) + 'px';
      p.bubble.style.left = Math.round(r.left + r.width / 2) + 'px';
    });
  }
  function clearCoach() {
    active.forEach(function (el) { el.classList.remove('wt-coach-target'); });
    Array.prototype.slice.call(document.querySelectorAll('.wt-coach')).forEach(function (n) { n.remove(); });
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('click', onOutside, true);
    window.removeEventListener('scroll', reposition, true);
    window.removeEventListener('resize', reposition);
    active = []; pairs = [];
  }
  function onKey(e) { if (e.key === 'Escape') clearCoach(); }
  function onOutside(e) { if (!e.target.closest('.wt-coach')) clearCoach(); }

  // Devuelve false la PRIMERA vez (muestra onboarding, no navega);
  // devuelve true después, dejando que el href="/explore/" navegue al hub de rutas.
  window.wtStartOnboarding = function () {
    // Si Chrome/Android ya ofreció el instalador nativo (beforeinstallprompt,
    // capturado en window.__wtInstallPrompt), el botón "Download" del nav
    // dispara ESE diálogo real en vez de solo scrollear a /explore/.
    if (window.__wtInstallPrompt) {
      var installPrompt = window.__wtInstallPrompt;
      window.__wtInstallPrompt = null;
      installPrompt.prompt();
      return false;
    }
    if (localStorage.getItem('wt_onboarded') === '1') {
      return true; // ya vio el onboarding -> seguir el enlace a /explore/
    }
    localStorage.setItem('wt_onboarded', '1');

    var input = document.getElementById('aiInput');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () { if (input) try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }, 550);

    var d = dict();
    var inputC = document.querySelector('#aiInputWrapper .ai-input-container');
    var chips = document.getElementById('countries');
    setTimeout(function () {
      clearCoach();
      var pool = [];
      if (inputC) pool.push({ target: inputC, step: d.s1, text: d.t1 });
      if (chips) pool.push({ target: chips, step: d.s2, text: d.t2 });
      pool.forEach(function (item) {
        item.target.classList.add('wt-coach-target'); active.push(item.target);
        // El cartel va en capa body (position:fixed) para escapar de los contextos
        // de apilado anidados que antes tapaban el "Got it".
        var bubble = makeBubble(item.step, item.text, d.ok);
        bubble.style.position = 'fixed';
        bubble.style.zIndex = '95';
        document.body.appendChild(bubble);
        pairs.push({ bubble: bubble, target: item.target });
      });
      if (!pairs.length) return;
      reposition();
      window.addEventListener('scroll', reposition, true);
      window.addEventListener('resize', reposition);
      document.addEventListener('keydown', onKey, true);
      setTimeout(function () { document.addEventListener('click', onOutside, true); }, 50);
    }, 650);
    return false; // primera vez: no navegar, mostrar coach-marks
  };
})();



(function () {
  var CITIES = window._GLOSX_CITIES = [
    // España
    { display: 'Madrid',                                slug: 'madrid',          keywords: ['madrid','マドリード'] },
    { display: 'Barcelona',                             slug: 'barcelona',       keywords: ['barcelona','barcelone','barcellona','バルセロナ'] },
    { display: 'Sevilla / Seville',                     slug: 'seville',         keywords: ['seville','sevilla'] },
    { display: 'Valencia',                              slug: 'valencia',        keywords: ['valencia'] },
    { display: 'Bilbao',                                slug: 'bilbao',          keywords: ['bilbao'] },
    { display: 'Málaga / Malaga',                       slug: 'malaga',          keywords: ['malaga','málaga'] },
    { display: 'Zaragoza',                              slug: 'zaragoza',        keywords: ['zaragoza'] },
    { display: 'San Sebastián / Donostia',              slug: 'san-sebastian',   keywords: ['san sebastian','donostia','san sebastián'] },
    { display: 'Granada',                               slug: 'granada',         keywords: ['granada'] },
    { display: 'Alicante',                              slug: 'alicante',        keywords: ['alicante'] },
    { display: 'Córdoba / Cordoba',                     slug: 'cordoba',         keywords: ['cordoba','córdoba'] },
    { display: 'Valladolid',                            slug: 'valladolid',      keywords: ['valladolid'] },
    // Francia
    { display: 'París / Paris',                         slug: 'paris',           keywords: ['paris','parís','parigi','パリ'] },
    { display: 'Lyon',                                  slug: 'lyon',            keywords: ['lyon'] },
    { display: 'Marsella / Marseille',                  slug: 'marseille',       keywords: ['marseille','marsella'] },
    { display: 'Niza / Nice',                           slug: 'nice',            keywords: ['nice','niza'] },
    { display: 'Burdeos / Bordeaux',                    slug: 'bordeaux',        keywords: ['bordeaux','burdeos'] },
    { display: 'Lille',                                 slug: 'lille',           keywords: ['lille'] },
    { display: 'Estrasburgo / Strasbourg',              slug: 'strasbourg',      keywords: ['strasbourg','estrasburgo'] },
    { display: 'Toulouse',                              slug: 'toulouse',        keywords: ['toulouse'] },
    { display: 'Nantes',                                slug: 'nantes',          keywords: ['nantes'] },
    { display: 'Montpellier',                           slug: 'montpellier',     keywords: ['montpellier'] },
    { display: 'Rennes',                                slug: 'rennes',          keywords: ['rennes'] },
    { display: 'Aviñón / Avignon',                      slug: 'avignon',         keywords: ['avignon','aviñon','avignon'] },
    // Reino Unido
    { display: 'Londres / London',                      slug: 'london',          keywords: ['london','londres','londra','ロンドン'] },
    { display: 'Edimburgo / Edinburgh',                 slug: 'edinburgh',       keywords: ['edinburgh','edimburgo'] },
    { display: 'Manchester',                            slug: 'manchester',      keywords: ['manchester'] },
    { display: 'Birmingham',                            slug: 'birmingham',      keywords: ['birmingham'] },
    { display: 'Glasgow',                               slug: 'glasgow',         keywords: ['glasgow'] },
    { display: 'Bristol',                               slug: 'bristol',         keywords: ['bristol'] },
    { display: 'Liverpool',                             slug: 'liverpool',       keywords: ['liverpool'] },
    { display: 'York',                                  slug: 'york',            keywords: ['york'] },
    // Italia
    { display: 'Roma / Rome',                           slug: 'rome',            keywords: ['rome','roma','rom','ローマ'] },
    { display: 'Milán / Milano / Milan',                slug: 'milan',           keywords: ['milan','milán','milano'] },
    { display: 'Venecia / Venezia / Venice',            slug: 'venice',          keywords: ['venice','venecia','venezia','venise','venedig','veneza','ヴェネツィア','ベネチア'] },
    { display: 'Florencia / Firenze / Florence',        slug: 'florence',        keywords: ['florence','florencia','firenze'] },
    { display: 'Turín / Torino / Turin',                slug: 'turin',           keywords: ['turin','turín','torino'] },
    { display: 'Bolzano / Bozen (Dolomitas)',           slug: 'bolzano',         keywords: ['bolzano','bozen','dolomitas','dolomites','dolomiti'] },
    { display: 'Trento / Trient',                       slug: 'trento',          keywords: ['trento','trient'] },
    { display: 'Amalfi / Salerno (Costa Amalfitana)',   slug: 'salerno',         keywords: ['salerno','amalfi','costa amalfitana','amalfi coast'] },
    { display: 'Nápoles / Napoli / Naples',             slug: 'naples',          keywords: ['naples','nápoles','napoli'] },
    { display: 'Bolonia / Bologna',                     slug: 'bologna',         keywords: ['bologna','bolonia'] },
    { display: 'Génova / Genova / Genoa',               slug: 'genoa',           keywords: ['genoa','génova','genova'] },
    { display: 'Palermo',                               slug: 'palermo',         keywords: ['palermo'] },
    { display: 'Verona',                                slug: 'verona',          keywords: ['verona'] },
    { display: 'Pisa',                                  slug: 'pisa',            keywords: ['pisa'] },
    { display: 'Bari',                                  slug: 'bari',            keywords: ['bari'] },
    { display: 'Cinque Terre / La Spezia',              slug: 'la-spezia',       keywords: ['cinque terre','la spezia','spezia'] },
    // Alemania
    { display: 'Berlín / Berlin',                       slug: 'berlin',          keywords: ['berlin','berlín'] },
    { display: 'Múnich / München / Munich',             slug: 'munich',          keywords: ['munich','múnich','munchen','münchen','monaco di baviera','munique','ミュンヘン'] },
    { display: 'Hamburgo / Hamburg',                    slug: 'hamburg',         keywords: ['hamburg','hamburgo'] },
    { display: 'Frankfurt',                             slug: 'frankfurt',       keywords: ['frankfurt'] },
    { display: 'Colonia / Köln / Cologne',              slug: 'cologne',         keywords: ['cologne','colonia','koln','köln'] },
    { display: 'Düsseldorf / Dusseldorf',               slug: 'dusseldorf',      keywords: ['dusseldorf','düsseldorf'] },
    { display: 'Stuttgart',                             slug: 'stuttgart',       keywords: ['stuttgart'] },
    { display: 'Dresden',                               slug: 'dresden',         keywords: ['dresden'] },
    { display: 'Leipzig',                               slug: 'leipzig',         keywords: ['leipzig'] },
    { display: 'Nuremberg / Nürnberg',                  slug: 'nuremberg',       keywords: ['nuremberg','nürnberg','nurnberg'] },
    { display: 'Bremen',                                slug: 'bremen',          keywords: ['bremen'] },
    { display: 'Hannover / Hanover',                    slug: 'hannover',        keywords: ['hannover','hanover'] },
    // Bélgica / Países Bajos
    { display: 'Ámsterdam / Amsterdam',                 slug: 'amsterdam',       keywords: ['amsterdam','ámsterdam'] },
    { display: 'Bruselas / Bruxelles / Brussels',       slug: 'brussels',        keywords: ['brussels','bruselas','bruxelles'] },
    { display: 'Brujas / Brugge / Bruges',              slug: 'bruges',          keywords: ['bruges','brujas','brugge'] },
    { display: 'Gante / Gent / Ghent',                  slug: 'ghent',           keywords: ['ghent','gante','gent'] },
    { display: 'Rotterdam',                             slug: 'rotterdam',       keywords: ['rotterdam'] },
    { display: 'La Haya / Den Haag / The Hague',        slug: 'the-hague',       keywords: ['the hague','la haya','den haag','hague'] },
    { display: 'Utrecht',                               slug: 'utrecht',         keywords: ['utrecht'] },
    { display: 'Amberes / Antwerpen / Antwerp',         slug: 'antwerp',         keywords: ['antwerp','amberes','antwerpen'] },
    // Suiza / Austria
    { display: 'Zúrich / Zürich / Zurich',              slug: 'zurich',          keywords: ['zurich','zúrich','zürich','zuerich'] },
    { display: 'Ginebra / Genève / Geneva',             slug: 'geneva',          keywords: ['geneva','ginebra','geneve','genève'] },
    { display: 'Basilea / Bâle / Basel',                slug: 'basel',           keywords: ['basel','basilea','bale','bâle'] },
    { display: 'Berna / Bern',                          slug: 'bern',            keywords: ['bern','berna'] },
    { display: 'Lucerna / Luzern / Lucerne',            slug: 'lucerne',         keywords: ['lucerne','lucerna','luzern'] },
    { display: 'Interlaken (Alpes Suizos)',             slug: 'interlaken',      keywords: ['interlaken','alpes suizos','swiss alps','alpes suisses','schweizer alpen','alpi svizzere'] },
    { display: 'Zermatt (Matterhorn)',                  slug: 'zermatt',         keywords: ['zermatt','matterhorn'] },
    { display: 'Grindelwald',                           slug: 'grindelwald',     keywords: ['grindelwald'] },
    { display: 'Montreux',                              slug: 'montreux',        keywords: ['montreux'] },
    { display: 'Lugano',                                slug: 'lugano',          keywords: ['lugano'] },
    { display: 'Viena / Wien / Vienna',                 slug: 'vienna',          keywords: ['vienna','viena','wien'] },
    { display: 'Salzburgo / Salzburg',                  slug: 'salzburg-hbf',    keywords: ['salzburg','salzburgo'] },
    { display: 'Innsbruck (Alpes Austriacos)',           slug: 'innsbruck',       keywords: ['innsbruck','alpes austriacos','austrian alps','alpes autrichiens'] },
    { display: 'Graz',                                  slug: 'graz',            keywords: ['graz'] },
    // República Checa / Hungría / Polonia / Eslovaquia
    { display: 'Praga / Praha / Prague',                slug: 'prague',          keywords: ['prague','praga','praha'] },
    { display: 'Budapest',                              slug: 'budapest',        keywords: ['budapest'] },
    { display: 'Varsovia / Warszawa / Warsaw',          slug: 'warsaw',          keywords: ['warsaw','varsovia','warszawa'] },
    { display: 'Cracovia / Kraków / Krakow',            slug: 'krakow',          keywords: ['krakow','cracovia','krakow','kraków'] },
    { display: 'Bratislava',                            slug: 'bratislava',      keywords: ['bratislava'] },
    { display: 'Brno',                                  slug: 'brno',            keywords: ['brno'] },
    { display: 'Gdansk / Danzig',                       slug: 'gdansk',          keywords: ['gdansk','danzig'] },
    { display: 'Wroclaw / Breslavia',                   slug: 'wroclaw',         keywords: ['wroclaw','breslavia','wrocław'] },
    // Portugal
    { display: 'Lisboa / Lisbon',                       slug: 'lisbon',          keywords: ['lisbon','lisboa'] },
    { display: 'Oporto / Porto',                        slug: 'porto',           keywords: ['porto','oporto'] },
    { display: 'Coimbra',                               slug: 'coimbra',         keywords: ['coimbra'] },
    { display: 'Faro',                                  slug: 'faro',            keywords: ['faro'] },
    // Escandinavia
    { display: 'Copenhague / Copenhagen',               slug: 'copenhagen',      keywords: ['copenhagen','copenhague','kobenhavn','københavn'] },
    { display: 'Estocolmo / Stockholm',                 slug: 'stockholm-central', keywords: ['stockholm','estocolmo'] },
    { display: 'Gotemburgo / Gothenburg',               slug: 'gothenburg',      keywords: ['gothenburg','gotemburgo','goteborg','göteborg'] },
    { display: 'Malmö / Malmo',                         slug: 'malmo',           keywords: ['malmo','malmö'] },
    { display: 'Helsinki',                              slug: 'helsinki',        keywords: ['helsinki'] },
    // Países Bálticos / Europa del Este
    { display: 'Varsovia / Warszawa / Warsaw',          slug: 'warsaw',          keywords: ['warszawa'] },
    { display: 'Bucarest / București / Bucharest',      slug: 'bucharest',       keywords: ['bucharest','bucarest','bucuresti'] },
    { display: 'Zagreb',                                slug: 'zagreb',          keywords: ['zagreb'] },
    { display: 'Liubliana / Ljubljana',                 slug: 'ljubljana',       keywords: ['ljubljana','liubliana'] },
    { display: 'Belgrado / Beograd / Belgrade',         slug: 'belgrade',        keywords: ['belgrade','belgrado','beograd'] },
    { display: 'Sofía / Sofia',                         slug: 'sofia',           keywords: ['sofia','sofía'] },
    { display: 'Atenas / Athens',                       slug: 'athens',          keywords: ['athens','atenas'] },
    { display: 'Vilna / Vilnius',                       slug: 'vilnius',         keywords: ['vilnius','vilna'] },
    { display: 'Riga',                                  slug: 'riga',            keywords: ['riga'] },
    { display: 'Tallin / Tallinn',                      slug: 'tallinn',         keywords: ['tallinn','tallin'] },
    // Luxemburgo / Mónaco
    { display: 'Luxemburgo / Luxembourg',               slug: 'luxembourg',      keywords: ['luxembourg','luxemburgo'] },
    { display: 'Mónaco / Monaco',                       slug: 'monaco',          keywords: ['monaco','mónaco'] },
    // Irlanda
    { display: 'Dublín / Dublin',                       slug: 'dublin',          keywords: ['dublin','dublín'] },
    { display: 'Cork',                                  slug: 'cork',            keywords: ['cork'] },
    // Grecia
    { display: 'Atenas / Athens',                       slug: 'athens',          keywords: ['athens','atenas'] },
    { display: 'Tesalónica / Thessaloniki',             slug: 'thessaloniki',    keywords: ['thessaloniki','tesalonica','salonica'] },
    // Croacia / Eslovenia / Serbia
    { display: 'Dubrovnik',                             slug: 'dubrovnik',       keywords: ['dubrovnik'] },
    { display: 'Split',                                 slug: 'split',           keywords: ['split'] },
    // Regiones y rutas temáticas — España
    { display: 'Costa Brava (Girona)',                  slug: 'girona',          keywords: ['costa brava','girona'] },
    { display: 'Costa del Sol (Málaga)',                slug: 'malaga',          keywords: ['costa del sol'] },
    { display: 'País Vasco / Basque Country',           slug: 'bilbao',          keywords: ['pais vasco','basque country','euskadi','pays basque'] },
    { display: 'Galicia (Santiago de Compostela)',      slug: 'santiago-de-compostela', keywords: ['galicia','santiago','compostela','santiago de compostela'] },
    { display: 'Andalucía (Sevilla)',                   slug: 'seville',         keywords: ['andalucia','andalucía','andalusia'] },
    { display: 'Camino de Santiago (Burgos)',           slug: 'burgos',          keywords: ['camino de santiago','camino santiago','burgos'] },
    { display: 'Cantabria (Santander)',                 slug: 'santander',       keywords: ['cantabria','santander'] },
    { display: 'Asturias (Oviedo)',                     slug: 'oviedo',          keywords: ['asturias','oviedo'] },
    { display: 'Toledo',                                slug: 'toledo',          keywords: ['toledo'] },
    { display: 'Salamanca',                             slug: 'salamanca',       keywords: ['salamanca'] },
    { display: 'Segovia',                               slug: 'segovia',         keywords: ['segovia'] },
    { display: 'Cádiz',                                 slug: 'cadiz',           keywords: ['cadiz','cádiz'] },
    // Regiones y rutas temáticas — Francia
    { display: 'Costa Azul / Côte d\'Azur (Niza)',     slug: 'nice',            keywords: ['costa azul','cote d azur','côte d azur','riviera francesa','french riviera'] },
    { display: 'Normandía (Ruán / Rouen)',              slug: 'rouen',           keywords: ['normandia','normandie','normandy','rouen','ruan','ruán'] },
    { display: 'Bretaña (Rennes)',                      slug: 'rennes',          keywords: ['bretaña','bretagne','brittany'] },
    { display: 'Provenza (Aviñón)',                     slug: 'avignon',         keywords: ['provenza','provence','provença'] },
    { display: 'Alsacia (Estrasburgo)',                 slug: 'strasbourg',      keywords: ['alsacia','alsace','alsazia'] },
    { display: 'Valle del Loira (Tours)',               slug: 'tours',           keywords: ['valle del loira','loire valley','val de loire','tours'] },
    { display: 'Burdeos / Bordeaux (Viñedos)',         slug: 'bordeaux',        keywords: ['viñedos','wine region','bordeaux wine'] },
    { display: 'Perpiñán / Perpignan',                 slug: 'perpignan',       keywords: ['perpignan','perpiñan'] },
    // Regiones y rutas temáticas — Italia
    { display: 'Toscana (Florencia)',                   slug: 'florence',        keywords: ['toscana','tuscany','toscane'] },
    { display: 'Cinque Terre / La Spezia',              slug: 'la-spezia',       keywords: ['cinque terre','la spezia','spezia','cinco tierras'] },
    { display: 'Costa Amalfitana (Salerno)',            slug: 'salerno',         keywords: ['costa amalfitana','amalfi coast','amalfi'] },
    { display: 'Lago de Como (Como)',                   slug: 'como',            keywords: ['lago de como','lake como','lac de come','como'] },
    { display: 'Lago de Garda (Desenzano)',             slug: 'desenzano-del-garda', keywords: ['lago de garda','lake garda','lago garda','desenzano'] },
    { display: 'Sicilia (Palermo)',                     slug: 'palermo',         keywords: ['sicilia','sicily','sicile'] },
    { display: 'Puglia / Apulia (Bari)',                slug: 'bari',            keywords: ['puglia','apulia','apulia','lecce'] },
    { display: 'Umbría (Perugia)',                      slug: 'perugia',         keywords: ['umbria','umbría','perugia'] },
    { display: 'Bolzano / Bozen (Dolomitas)',           slug: 'bolzano',         keywords: ['bolzano','bozen','dolomitas','dolomites','dolomiti'] },
    { display: 'Trento / Trient',                       slug: 'trento',          keywords: ['trento','trient'] },
    { display: 'Salerno',                               slug: 'salerno',         keywords: ['salerno'] },
    { display: 'Lecce',                                 slug: 'lecce',           keywords: ['lecce'] },
    { display: 'Siena',                                 slug: 'siena',           keywords: ['siena'] },
    { display: 'Ferrara',                               slug: 'ferrara',         keywords: ['ferrara'] },
    { display: 'Padua / Padova',                       slug: 'padova',          keywords: ['padova','padua'] },
    // Regiones y rutas temáticas — Suiza / Austria
    { display: 'Interlaken (Alpes Suizos)',             slug: 'interlaken',      keywords: ['interlaken','alpes suizos','swiss alps','alpes suisses','schweizer alpen','alpi svizzere'] },
    { display: 'Zermatt (Matterhorn)',                  slug: 'zermatt',         keywords: ['zermatt','matterhorn'] },
    { display: 'Grindelwald',                           slug: 'grindelwald',     keywords: ['grindelwald'] },
    { display: 'Montreux',                              slug: 'montreux',        keywords: ['montreux'] },
    { display: 'Lugano',                                slug: 'lugano',          keywords: ['lugano'] },
    { display: 'Lausana / Lausanne',                    slug: 'lausanne',        keywords: ['lausanne','lausana'] },
    { display: 'St. Moritz / Sankt Moritz',             slug: 'st-moritz',       keywords: ['st moritz','saint moritz','sankt moritz'] },
    { display: 'Chur (Graubünden)',                     slug: 'chur',            keywords: ['chur','graubunden','graubünden','grigioni'] },
    { display: 'Innsbruck (Alpes Austriacos)',          slug: 'innsbruck',       keywords: ['alpes austriacos','austrian alps','alpes autrichiens','tirol','tyrol'] },
    { display: 'Hallstatt (Salzkammergut)',             slug: 'attnang-puchheim', keywords: ['hallstatt','salzkammergut'] },
    // Regiones y rutas temáticas — Alemania
    { display: 'Selva Negra (Friburgo)',                slug: 'freiburg',        keywords: ['selva negra','black forest','foret noire','schwarzwald','freiburg','friburgo'] },
    { display: 'Ruta Romántica (Augsburgo)',            slug: 'augsburg',        keywords: ['ruta romantica','romantic road','romantische strasse','augsburg','augsburgo'] },
    { display: 'Baviera (Múnich)',                      slug: 'munich',          keywords: ['baviera','bavaria','bavière','bayern'] },
    { display: 'Renania (Colonia)',                     slug: 'cologne',         keywords: ['renania','rhineland','rheinland','rhin','rhein'] },
    { display: 'Valle del Rin (Coblenza)',              slug: 'koblenz',         keywords: ['valle del rin','rhine valley','rhine river','rin','rhein valley','koblenz','coblenza'] },
    { display: 'Rostock (Mar Báltico)',                 slug: 'rostock',         keywords: ['rostock','mar baltico','baltic sea'] },
    { display: 'Heidelberg',                            slug: 'heidelberg',      keywords: ['heidelberg'] },
    { display: 'Lübeck',                                slug: 'lubeck',          keywords: ['lubeck','lübeck'] },
    // Regiones y rutas temáticas — Países Bajos / Bélgica
    { display: 'Tulipanes Holanda (Leiden)',            slug: 'leiden',          keywords: ['tulipanes','tulips','holanda','leiden','keukenhof'] },
    { display: 'Lieja / Liège',                         slug: 'liege',           keywords: ['liege','lieja','liège'] },
    { display: 'Namur',                                 slug: 'namur',           keywords: ['namur'] },
    // Regiones y rutas temáticas — Europa del Este
    { display: 'Moravia (Brno)',                        slug: 'brno',            keywords: ['moravia','morava'] },
    { display: 'Bohemia (Praga)',                       slug: 'prague',          keywords: ['bohemia','bohème','böhmen'] },
    { display: 'Cracovia (Małopolska)',                 slug: 'krakow',          keywords: ['malopolska','pequeña polonia','little poland'] },
    { display: 'Tatras (Zakopane)',                     slug: 'zakopane',        keywords: ['tatras','zakopane','tatra'] },
    { display: 'Transilvania (Cluj)',                   slug: 'cluj-napoca',     keywords: ['transilvania','transylvania','transylvanie','cluj','cluj napoca'] },
    // Escandinavia regional
    { display: 'Fiordos Noruegos (Bergen)',             slug: 'bergen',          keywords: ['fiordos','fjords','fjord','bergen','noruega','norway'] },
    { display: 'Laponia Sueca (Kiruna)',                slug: 'kiruna',          keywords: ['laponia','lapland','kiruna','lappland'] },
    { display: 'Archipiélago Estocolmo (Estocolmo)',   slug: 'stockholm-central', keywords: ['archipielago','archipelago','skargard','skärgård'] },
    { display: 'Malmö (Puente de Øresund)',            slug: 'malmo',           keywords: ['malmö','malmo','oresund','øresund','puente oresund'] },
    // Ruta del tren panorámico
    { display: 'Bernina Express (Chur→Tirano)',        slug: 'chur',            keywords: ['bernina','bernina express','tirano'] },
    { display: 'Glacier Express (Zermatt→St.Moritz)',  slug: 'zermatt',         keywords: ['glacier express','glaciar express'] },
    { display: 'Flåm (Tren panorámico Noruega)',       slug: 'myrdal',          keywords: ['flam','flåm','flamsbana','flamsbanen'] },
    { display: 'Orient Express (Venecia→Estambul)',    slug: 'venice',          keywords: ['orient express','oriente express'] },
    // Pueblos y ciudades chicas — agregados para que el match de hoteles curados
    // (findCuratedHotel) funcione aunque la IA devuelva el nombre con acentos/variantes.
    { display: 'Marsella / Marseille',                  slug: 'marseille',       keywords: ['marseille','marsella'] },
    { display: 'Miramas',                               slug: 'miramas',         keywords: ['miramas'] },
    { display: 'Zweisimmen',                            slug: 'zweisimmen',      keywords: ['zweisimmen'] },
    { display: 'Spiez',                                 slug: 'spiez',           keywords: ['spiez'] },
    { display: 'Dortmund',                              slug: 'dortmund',        keywords: ['dortmund'] },
    { display: 'Oxford',                                slug: 'oxford',          keywords: ['oxford'] },
    { display: 'Sargans',                                slug: 'sargans',        keywords: ['sargans'] },
    { display: 'Tende',                                 slug: 'tende',           keywords: ['tende'] },
    { display: 'Lauterbrunnen',                         slug: 'lauterbrunnen',   keywords: ['lauterbrunnen'] },
    { display: 'Sorrento',                               slug: 'sorrento',       keywords: ['sorrento'] },
    { display: 'Positano',                               slug: 'positano',       keywords: ['positano'] },
    { display: 'Figueres',                               slug: 'figueres',       keywords: ['figueres','figueras'] },
    { display: 'Lourdes',                                slug: 'lourdes',        keywords: ['lourdes'] },
    { display: 'Jungfraujoch',                           slug: 'jungfraujoch',   keywords: ['jungfraujoch','top of europe'] }
  ];

  function norm(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function filterCities(q) {
    var nq = norm(q);
    return CITIES.filter(function (c) {
      return c.keywords.some(function (k) { return norm(k).indexOf(nq) === 0; });
    }).slice(0, 6);
  }

  function attachTypeahead(inputEl) {
    var wrap = inputEl.closest('.search-field');
    if (!wrap) return;
    var dd = document.createElement('div');
    dd.className = 'ac-dropdown';
    wrap.appendChild(dd);

    inputEl.addEventListener('input', function () {
      var q = inputEl.value.trim();
      inputEl.removeAttribute('data-slug');
      if (q.length < 2) { dd.style.display = 'none'; return; }
      var matches = filterCities(q);
      if (!matches.length) { dd.style.display = 'none'; return; }
      dd.innerHTML = matches.map(function (c) {
        return '<div class="ac-item" data-slug="' + c.slug + '">' + c.display + '</div>';
      }).join('');
      dd.style.display = 'block';
    });

    dd.addEventListener('mousedown', function (e) {
      var item = e.target.closest('.ac-item');
      if (!item) return;
      e.preventDefault();
      inputEl.value = item.textContent;
      inputEl.setAttribute('data-slug', item.dataset.slug);
      dd.style.display = 'none';
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) dd.style.display = 'none';
    });

    inputEl.addEventListener('keydown', function (e) {
      if (dd.style.display === 'none') return;
      var items = dd.querySelectorAll('.ac-item');
      var active = dd.querySelector('.ac-active');
      var idx = active ? Array.from(items).indexOf(active) : -1;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (active) active.classList.remove('ac-active');
        items[Math.min(idx + 1, items.length - 1)].classList.add('ac-active');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (active) active.classList.remove('ac-active');
        if (idx > 0) items[idx - 1].classList.add('ac-active');
      } else if (e.key === 'Enter') {
        var sel = dd.querySelector('.ac-active');
        if (sel) {
          e.preventDefault();
          inputEl.value = sel.textContent;
          inputEl.setAttribute('data-slug', sel.dataset.slug);
          dd.style.display = 'none';
        }
      } else if (e.key === 'Escape') {
        dd.style.display = 'none';
      }
    });
  }

  if (document.getElementById('origin')) attachTypeahead(document.getElementById('origin'));
  if (document.getElementById('dest'))   attachTypeahead(document.getElementById('dest'));

  // === AI Route Planner ===
  
  // CONFIGURACIÓN DE API - CAMBIAR ESTA URL CUANDO TENGAS EL BACKEND
  const AI_API_URL = 'https://glosx-backend-production.up.railway.app/api/route-planner';
  
  // Demo = mismo JSON que sale del planner: un viaje largo se arma como
  // pares punto a punto (Klook no vende el itinerario entero). Madrid→París
  // no es un directo: AVE Madrid–Barcelona + TGV Barcelona–París. Misma
  // lógica que París–Lourdes (París–Toulouse + Toulouse–Lourdes).
  function demoPair(orden, origen, destino, fromSt, toSt, time, operador, tipo) {
    return {
      orden, origen, destino,
      estacion_salida: fromSt, estacion_llegada: toSt,
      tiempo_trayecto: time, operador_tren: operador, tipo_tren_sugerido: tipo,
      descripcion_contextual: ''
    };
  }
  const DEMO_ROUTES = {
    en: { valido: true, resumen: { origen_fin_o_concepto: 'Madrid → Barcelona', duracion_estimada_total: '2h 30m' }, paradas_principales: ['Madrid', 'Barcelona'], tramos: [
      demoPair(1, 'Madrid', 'Barcelona', 'Madrid Atocha', 'Barcelona Sants', '2h 30m', 'AVE · Renfe', 'AVE')
    ]},
    es: { valido: true, resumen: { origen_fin_o_concepto: 'Madrid → Barcelona', duracion_estimada_total: '2h 30m' }, paradas_principales: ['Madrid', 'Barcelona'], tramos: [
      demoPair(1, 'Madrid', 'Barcelona', 'Madrid Atocha', 'Barcelona Sants', '2h 30m', 'AVE · Renfe', 'AVE')
    ]},
    fr: { valido: true, resumen: { origen_fin_o_concepto: 'Madrid → Barcelone', duracion_estimada_total: '2h 30m' }, paradas_principales: ['Madrid', 'Barcelona'], tramos: [
      demoPair(1, 'Madrid', 'Barcelona', 'Madrid Atocha', 'Barcelona Sants', '2h 30m', 'AVE · Renfe', 'AVE')
    ]},
    de: { valido: true, resumen: { origen_fin_o_concepto: 'Madrid → Barcelona', duracion_estimada_total: '2h 30m' }, paradas_principales: ['Madrid', 'Barcelona'], tramos: [
      demoPair(1, 'Madrid', 'Barcelona', 'Madrid Atocha', 'Barcelona Sants', '2h 30m', 'AVE · Renfe', 'AVE')
    ]},
    it: { valido: true, resumen: { origen_fin_o_concepto: 'Madrid → Barcellona', duracion_estimada_total: '2h 30m' }, paradas_principales: ['Madrid', 'Barcelona'], tramos: [
      demoPair(1, 'Madrid', 'Barcelona', 'Madrid Atocha', 'Barcelona Sants', '2h 30m', 'AVE · Renfe', 'AVE')
    ]},
    pt: { valido: true, resumen: { origen_fin_o_concepto: 'Madrid → Barcelona', duracion_estimada_total: '2h 30m' }, paradas_principales: ['Madrid', 'Barcelona'], tramos: [
      demoPair(1, 'Madrid', 'Barcelona', 'Madrid Atocha', 'Barcelona Sants', '2h 30m', 'AVE · Renfe', 'AVE')
    ]}
  };
  const MOCK_ROUTE_DATA = DEMO_ROUTES.en;

  // Función para establecer sugerencia
  function setAISuggestion(text) {
    document.getElementById('aiInput').value = text;
    document.getElementById('aiInputAurora').classList.toggle('active', text.trim().length > 0);
  }

  // Click en una ruta popular del popup de país: carga la ruta en el planner AI del hero (no navega a /rutas/)
  function planRouteFromChip(e, from, to) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
    e.preventDefault();
    e.stopPropagation();
    document.querySelectorAll('.country-chip.show-photo').forEach(c => c.classList.remove('show-photo'));
    var langNow = (document.documentElement.lang || 'en').slice(0, 2);
    var connNow = PAIR_CONN[langNow] || 'to';
    setAISuggestion(from + ' ' + connNow + ' ' + to);
    document.getElementById('aiInputWrapper').scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (!previewFromInput()) generateAIRoute();
  }

  function slugCityName(x) {
    return (x || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function parseOriginDest(text) {
    const value = (text || '').trim();
    if (!value) return null;
    const connectors = ['から', '到', 'to', 'à', 'nach', 'a'];
    for (const conn of connectors) {
      const match = value.match(new RegExp('^(.+?)\\s' + conn + '\\s(.+)$', 'i'));
      if (match) return { from: match[1].trim(), to: match[2].trim(), conn: conn };
    }
    return null;
  }

  function resolveRouteCitySlug(name) {
    const cleaned = cleanCityForKlook(name);
    const n = norm(cleaned).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
    let best = null;
    let bestLen = 0;
    function consider(label, slug) {
      String(label || '').split(' / ').forEach(function (piece) {
        const nk = norm(piece).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
        var cjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(nk);
        if (!nk || (cjk ? nk.length < 1 : nk.length < 4)) return;
        const hit = n === nk || n.indexOf(nk + ' ') === 0 || n.slice(-(nk.length + 1)) === (' ' + nk) || n.indexOf(' ' + nk + ' ') !== -1;
        if (hit && nk.length >= bestLen) {
          best = slug;
          bestLen = nk.length;
        }
      });
    }
    CITIES.forEach(function (c) {
      consider(c.display, c.slug);
      consider(c.slug.replace(/-/g, ' '), c.slug);
      (c.keywords || []).forEach(function (k) { consider(k, c.slug); });
      const paren = String(c.display || '').match(/\(([^)]+)\)/);
      if (paren) consider(paren[1], c.slug);
    });
    return best || slugCityName(cleaned);
  }

  // Coincidencia EXACTA con una ciudad conocida (nombre, slug o palabra clave completos).
  // A diferencia de resolveRouteCitySlug, no acepta el nombre dentro de un texto más largo
  // ("Londres a Roma" no resuelve a Roma) ni inventa un slug: devuelve null si no la conoce.
  function exactCitySlug(name) {
    const n = norm(cleanCityForKlook(name)).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!n) return null;
    let found = null;
    function consider(label, slug) {
      String(label || '').split(' / ').forEach(function (piece) {
        const nk = norm(piece).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
        if (nk && nk === n) found = slug;
      });
    }
    CITIES.forEach(function (c) {
      consider(c.display, c.slug);
      consider(c.slug.replace(/-/g, ' '), c.slug);
      (c.keywords || []).forEach(function (k) { consider(k, c.slug); });
      const paren = String(c.display || '').match(/\(([^)]+)\)/);
      if (paren) consider(paren[1], c.slug);
    });
    return found;
  }

  // ¿Lo escrito es exactamente "ciudad conocida" + conector + "ciudad conocida"? Solo entonces se
  // puede saltar la IA: "París a Londres a Roma" no cumple (el segundo tramo no es una ciudad).
  function inputIsCertainPair() {
    const el = document.getElementById('aiInput');
    const parsed = el ? parseOriginDest(el.value) : null;
    if (!parsed) return false;
    const f = exactCitySlug(parsed.from), t = exactCitySlug(parsed.to);
    return !!(f && t && f !== t);
  }

  const PAIR_CONN = { en: 'to', es: 'a', fr: 'à', de: 'nach', it: 'a', pt: 'a', ja: 'から', zh: '到' };
  const POPULAR_PAIRS = {
    mb: { en: ['Madrid', 'Barcelona'], es: ['Madrid', 'Barcelona'], fr: ['Madrid', 'Barcelone'], de: ['Madrid', 'Barcelona'], it: ['Madrid', 'Barcellona'], pt: ['Madrid', 'Barcelona'], ja: ['マドリード', 'バルセロナ'] },
    pl: { en: ['Paris', 'London'], es: ['París', 'Londres'], fr: ['Paris', 'Londres'], de: ['Paris', 'London'], it: ['Parigi', 'Londra'], pt: ['Paris', 'Londres'], ja: ['パリ', 'ロンドン'] },
    pb: { en: ['Paris', 'Barcelona'], es: ['París', 'Barcelona'], fr: ['Paris', 'Barcelone'], de: ['Paris', 'Barcelona'], it: ['Parigi', 'Barcellona'], pt: ['Paris', 'Barcelona'], ja: ['パリ', 'バルセロナ'] },
    mv: { en: ['Munich', 'Venice'], es: ['Múnich', 'Venecia'], fr: ['Munich', 'Venise'], de: ['München', 'Venedig'], it: ['Monaco di Baviera', 'Venezia'], pt: ['Munique', 'Veneza'], ja: ['ミュンヘン', 'ヴェネツィア'] },
    rv: { en: ['Rome', 'Venice'], es: ['Roma', 'Venecia'], fr: ['Rome', 'Venise'], de: ['Rom', 'Venedig'], it: ['Roma', 'Venezia'], pt: ['Roma', 'Veneza'], ja: ['ローマ', 'ヴェネツィア'] }
  };

  function applyPopularPair(key) {
    const lang = document.documentElement.lang || 'en';
    const pair = POPULAR_PAIRS[key];
    if (!pair) return;
    const cities = pair[lang] || pair.en;
    const conn = PAIR_CONN[lang] || PAIR_CONN.en;
    setAISuggestion(cities[0] + ' ' + conn + ' ' + cities[1]);
    resetRouletteChrome();
    previewFromInput();
  }

  // Solo pares documentados (Klook no vende el viaje entero). El resto de
  // "ciudad a ciudad" conocidos en GLOSX_ROUTE_PAGES son un solo par.
  const KNOWN_MULTI_LEGS = {
    'madrid-paris': [['Madrid', 'Barcelona'], ['Barcelona', 'Paris']],
    'paris-madrid': [['Paris', 'Barcelona'], ['Barcelona', 'Madrid']],
    'paris-lourdes': [['Paris', 'Toulouse'], ['Toulouse', 'Lourdes']],
    'lourdes-paris': [['Lourdes', 'Toulouse'], ['Toulouse', 'Paris']],
    'bruges-amsterdam': [['Bruges', 'Brussels'], ['Brussels', 'Amsterdam']],
    'amsterdam-bruges': [['Amsterdam', 'Brussels'], ['Brussels', 'Bruges']]
  };

  function buildPairRoute(fromLabel, toLabel, legs) {
    const tramos = legs.map((p, i) => ({
      orden: i + 1,
      origen: p[0],
      destino: p[1],
      estacion_salida: '',
      estacion_llegada: '',
      tiempo_trayecto: '',
      operador_tren: '',
      tipo_tren_sugerido: '',
      descripcion_contextual: ''
    }));
    return {
      valido: true,
      resumen: {
        origen_fin_o_concepto: fromLabel + ' → ' + toLabel,
        duracion_estimada_total: legs.length > 1 ? '' : ''
      },
      paradas_principales: [legs[0][0]].concat(legs.map(p => p[1])),
      tramos: tramos
    };
  }

  function previewFromInput(opts) {
    const input = document.getElementById('aiInput');
    if (!input) return false;
    const parsed = parseOriginDest(input.value);
    if (!parsed) return false;
    const fromSlug = resolveRouteCitySlug(parsed.from);
    const toSlug = resolveRouteCitySlug(parsed.to);
    if (!fromSlug || !toSlug) return false;
    const key = fromSlug + '-' + toSlug;
    const multi = KNOWN_MULTI_LEGS[key];
    const routeOpts = { compact: true, fromRoulette: !!(opts && opts.fromRoulette) };
    if (multi) {
      displayAIRoute(buildPairRoute(parsed.from, parsed.to, multi), routeOpts);
      return true;
    }
    const pages = window.GLOSX_ROUTE_PAGES;
    if (pages && pages.has(key)) {
      displayAIRoute(buildPairRoute(parsed.from, parsed.to, [[parsed.from, parsed.to]]), routeOpts);
      return true;
    }
    // Cualquier otro par de dos ciudades conocidas: Omio resuelve la ruta (con conexiones si hace
    // falta), así que no se consulta a la IA.
    const fromExact = exactCitySlug(parsed.from), toExact = exactCitySlug(parsed.to);
    if (fromExact && toExact && fromExact !== toExact) {
      displayAIRoute(buildPairRoute(parsed.from, parsed.to, [[parsed.from, parsed.to]]), routeOpts);
      return true;
    }
    return false;
  }

  function reverseTripData(data) {
    const tramos = (data.tramos || []).slice().reverse().map((t, i) => ({
      ...t,
      orden: i + 1,
      origen: t.destino,
      destino: t.origen,
      estacion_salida: t.estacion_llegada || '',
      estacion_llegada: t.estacion_salida || ''
    }));
    const first = tramos[0] && tramos[0].origen;
    const last = tramos.length && tramos[tramos.length - 1].destino;
    return {
      ...data,
      resumen: {
        ...(data.resumen || {}),
        origen_fin_o_concepto: first && last ? (first + ' → ' + last) : ((data.resumen && data.resumen.origen_fin_o_concepto) || '')
      },
      tramos: tramos
    };
  }

  function syncRouletteBoard(fromLabel, toLabel) {
    const fromEl = document.getElementById('rouletteFrom');
    const toEl = document.getElementById('rouletteTo');
    const book = document.getElementById('discoverCtaBook');
    if (fromEl) fromEl.textContent = fromLabel;
    if (toEl) toEl.textContent = toLabel;
    const fromSlug = resolveRouteCitySlug(fromLabel);
    const toSlug = resolveRouteCitySlug(toLabel);
    if (fromSlug && toSlug) _rouletteLast = fromSlug + '-' + toSlug;
    if (book && !book.hidden && typeof window.glosxBookTarget === 'function') {
      book.href = window.glosxBookTarget(fromLabel, toLabel);
    }
  }

  function invertAIRoute() {
    const input = document.getElementById('aiInput');
    const value = input ? input.value.trim() : '';
    const parsed = parseOriginDest(value);
    const keepRoulette = !!(document.getElementById('discoverCtaBook') && !document.getElementById('discoverCtaBook').hidden);
    if (parsed) {
      setAISuggestion(parsed.to + ' ' + parsed.conn + ' ' + parsed.from);
      syncRouletteBoard(parsed.to, parsed.from);
    } else if (_currentTripData && _currentTripData.tramos && _currentTripData.tramos.length) {
      const first = _currentTripData.tramos[0].origen;
      const last = _currentTripData.tramos[_currentTripData.tramos.length - 1].destino;
      const lang = document.documentElement.lang || 'en';
      const conn = PAIR_CONN[lang] || PAIR_CONN.en;
      setAISuggestion(last + ' ' + conn + ' ' + first);
      syncRouletteBoard(last, first);
    }
    if (_currentTripData && _currentTripData.tramos && _currentTripData.tramos.length) {
      displayAIRoute(reverseTripData(_currentTripData), { compact: true, fromRoulette: keepRoulette });
      return;
    }
    previewFromInput({ fromRoulette: keepRoulette });
  }

  // Función principal para generar ruta
  async function generateAIRoute() {
    const input = document.getElementById('aiInput').value.trim();
    const btn = document.querySelector('.ai-generate-btn');
    const inputAurora = document.getElementById('aiInputAurora');

    if (!input) {
      showAIPlannerError((window.glosxPlannerMsg?window.glosxPlannerMsg('empty'):'Escribe un destino o una idea de viaje para empezar.'));
      return;
    }

    if (typeof fbq === 'function') { fbq('track', 'Lead', { content_name: 'ai_itinerary_generated' }); }
    if (typeof gtag === 'function') { gtag('event', 'generate_lead', { source: 'ai_planner' }); }

    // Par conocido: la ruta ya se mostró en la vista previa y la reserva es el enlace de Omio.
    // No se consulta a la IA (ahorra cupo y evita errores por alta demanda).
    if (previewFromInput() && inputIsCertainPair()) return;

    inputAurora.classList.add('active');
    btn.disabled = true;
    btn.classList.add('loading');
    btn.textContent = (window.glosxPlannerMsg?window.glosxPlannerMsg('gen'):'Generating...');

    try {
      previewFromInput();
      let routeData;
      if (AI_API_URL !== 'YOUR_API_ENDPOINT_HERE') {
        routeData = await callAIAPI(input);
      } else {
        await new Promise(resolve => setTimeout(resolve, 1500));
        routeData = MOCK_ROUTE_DATA;
      }
      if (routeData.error && !routeData.valido) {
        const dict = (TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en);
        showAIPlannerError((typeof routeData.error === 'string' && routeData.error) || dict.ai_high_demand || "We're experiencing high demand right now — please try again in a bit, or pick one of the popular routes above.");
      } else if (routeData.valido === false) {
        showAIPlannerError(routeData.mensajeError || 'Cuéntanos a dónde quieres viajar por Europa.');
      } else {
        displayAIRoute(routeData, { compact: true });
        saveRouteToCache(input, routeData);
      }
    } catch (error) {
      console.error('Error generating route:', error);
      showAIPlannerError((window.glosxPlannerMsg?window.glosxPlannerMsg('conn'):'No pudimos conectar. Inténtalo de nuevo.'));
    } finally {
      btn.disabled = false;
      btn.classList.remove('loading');
      btn.textContent = ((TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en).ai_generate) || 'Generate Itinerary';
    }
  }

  // Función para llamar a la API (genérica)
  async function callAIAPI(prompt) {
    const response = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: prompt, lang: document.documentElement.lang || 'en' })
    });

    return await response.json();
  }

  // Función para validar que el input contiene nombres de lugares
  function containsPlaceNames(text) {
    // Lista básica de ciudades europeas comunes
    const cities = ['madrid', 'barcelona', 'paris', 'london', 'rome', 'berlin', 'amsterdam', 'vienna', 'prague', 'milan', 'florence', 'venice', 'munich', 'zurich', 'geneva', 'lisbon', 'porto', 'brussels', 'lyon', 'nice', 'seville', 'valencia', 'bilbao', 'naples', 'turin', 'bologna', 'copenhagen', 'stockholm', 'oslo', 'helsinki', 'budapest', 'warsaw', 'krakow', 'dublin', 'edinburgh', 'glasgow', 'manchester', 'athens', 'thessaloniki', 'sofia', 'bucharest', 'zagreb', 'split', 'ljubljana', 'bratislava', 'vilnius', 'riga', 'tallinn', 'reykjavik', 'reykjavik', 'luxembourg', 'monaco', 'andorra', 'san marino', 'vatican', 'malta', 'cyprus', 'iceland', 'norway', 'sweden', 'finland', 'denmark', 'netherlands', 'belgium', 'germany', 'france', 'spain', 'portugal', 'italy', 'switzerland', 'austria', 'czech', 'poland', 'hungary', 'slovakia', 'slovenia', 'croatia', 'bosnia', 'serbia', 'montenegro', 'albania', 'greece', 'bulgaria', 'romania', 'ukraine', 'belarus', 'lithuania', 'latvia', 'estonia', 'russia', 'turkey', 'georgia', 'armenia', 'azerbaijan', 'kazakhstan', 'uzbekistan', 'kyrgyzstan', 'tajikistan', 'turkmenistan', 'afghanistan', 'pakistan', 'india', 'china', 'japan', 'korea', 'vietnam', 'thailand', 'cambodia', 'laos', 'myanmar', 'bangladesh', 'nepal', 'bhutan', 'sri lanka', 'maldives', 'indonesia', 'malaysia', 'singapore', 'philippines', 'brunei', 'east timor', 'papua new guinea', 'australia', 'new zealand', 'fiji', 'solomon islands', 'vanuatu', 'samoa', 'tonga', 'tuvalu', 'kiribati', 'marshall islands', 'micronesia', 'palau', 'nauru', 'canada', 'united states', 'mexico', 'guatemala', 'belize', 'honduras', 'el salvador', 'nicaragua', 'costa rica', 'panama', 'colombia', 'venezuela', 'guyana', 'suriname', 'french guiana', 'ecuador', 'peru', 'bolivia', 'paraguay', 'uruguay', 'argentina', 'chile', 'brazil', 'alps', 'pyrenees', 'carpathians', 'scandinavia', 'baltic', 'iberia', 'british isles', 'balkans', 'adriatic', 'mediterranean', 'rhine', 'danube', 'rhone', 'seine', 'thames', 'po', 'tagus', 'ebro', 'guadalquivir', 'douro', 'garonne', 'loire', 'meuse', 'scheldt', 'elbe', 'oder', 'vistula', 'dnieper', 'don', 'volga', 'ural', 'dniester', 'sava', 'mura', 'drava', 'tisa', 'tisza', 'prut', 'siret', 'olt', 'jiu', 'argesh', 'ialomita', 'siret', 'mures', 'somes', 'crisuri', 'timis', 'baraolt', 'prit', 'cerna', 'nera', 'cara', 'bega', 'tisa', 'danube', 'sava', 'drina', 'lim', 'drina', 'kolubara', 'mora', 'great morava', 'south morava', 'west morava', 'ibar', 'timok', 'pek', 'mlava', 'resava', 'ravanica', 'vit', 'osam', 'yantra', 'kamchiya', 'tundzha', 'maritsa', 'struma', 'nestos', 'vardar', 'crna', 'bregalnica', 'drin', 'buna', 'vjosa', 'semeni', 'shkumbin', 'mat', 'ishm', 'erzen', 'shkumbin', 'drin', 'buna', 'vjosa', 'semeni', 'shkumbin', 'mat', 'ishm', 'erzen', 'neretva', 'trebisnjica', 'bregava', 'krivaja', 'bosna', 'usora', 'spreca', 'tinja', 'drina', 'sana', 'una', 'vrbanja', 'ukrina', 'janja', 'tinja', 'drina', 'lim', 'piva', 'tara', 'cehotina', 'bijela', 'komarnica', 'moraca', 'zeta', 'cijevna', 'rmnica', 'grnjar', 'lje'];
    
    const lowerText = text.toLowerCase();
    return cities.some(city => lowerText.includes(city));
  }

  // Hoteles curados: nombre + foto real (no precio, eso lo muestra Klook al hacer clic
  // para que nunca quede un numero viejo congelado en el sitio). Clave = ciudad en minuscula,
  // sin acentos ni sufijo de estacion (ej. "interlaken" matchea "Interlaken Ost").
  const CURATED_HOTELS = {
    strasbourg: {
      name: 'Hotel Arok',
      loc: 'Strasbourg, France',
      stars: 3,
      photo: 'https://res.klook.com/klook-hotel/image/upload/fl_lossy.progressive,w_1200,h_630,c_fill,q_85/travelapi/26000000/25790000/25787600/25787598/b1df0245_z.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=strasbourg`,
    },
    stmoritz: {
      name: 'Hotel Laudinella',
      loc: 'St. Moritz, Switzerland',
      stars: 4,
      photo: 'https://i.travelapi.com/lodging/1000000/70000/69000/68976/62abfb11_z.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=stmoritz`,
    },
    ljubljana: {
      name: 'Grand Hotel Union',
      loc: 'Ljubljana, Slovenia',
      stars: 4,
      photo: 'https://media.booking-channel.com/api/hotels/2281/images/109.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=ljubljana`,
    },
    zweisimmen: {
      name: 'TOP Rinderberg Swiss Alpine Lodge',
      loc: 'Zweisimmen, Switzerland',
      stars: 4,
      photo: 'https://lucidcm.imgix.net/148247/Hotel/334/Image/yHbLWBaU02rR0ghsP0EDw_Exterior_view_1_TOP_Rinderberg_Swiss_Alpine_Lodge.jpg.jpg?h=1366&w=2048&fm=webp',
      url: `${PROXY_BASE}/klook-hotel?city=zweisimmen`,
    },
    spiez: {
      name: 'Belvédère Strandhotel',
      loc: 'Spiez, Switzerland',
      stars: 4,
      photo: 'https://cdn.prod.website-files.com/5f587732b83d08afd5efdc43/69a7177119c70216176e4376_67ed31a03599f61809ab9252_Hero_Intro_Belve%CC%81de%CC%80re.avif',
      url: `${PROXY_BASE}/klook-hotel?city=spiez`,
    },
    montreux: {
      name: 'Fairmont Le Montreux Palace',
      loc: 'Montreux, Switzerland',
      stars: 5,
      photo: 'https://m.ahstatic.com/is/image/accorhotels/acf_p_B015_22:8by10?fmt=jpg&op_usm=1.75,0.3,2,0&resMode=sharp2&iccEmbed=true&icc=sRGB&dpr=on,1.5&wid=943&hei=1178&qlt=80',
      url: `${PROXY_BASE}/klook-hotel?city=montreux`,
    },
    malaga: {
      name: 'Gran Hotel Miramar',
      loc: 'Malaga, Spain',
      stars: 5,
      photo: 'https://www.granhotelmiramarmalaga.com/wp-content/blogs.dir/1833/files/home/malaga-new.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=malaga`,
    },
    interlaken: {
      name: 'Grand Hotel Beau-Rivage',
      loc: 'Interlaken, Switzerland',
      stars: 5,
      photo: 'https://i0.wp.com/www.grandbeaurivage.ch/wp-content/uploads/2026/03/terrasse.jpg?resize=1300%2C975&ssl=1',
      url: 'https://tp.media/r?marker=734304&trs=534570&p=4110&u=https%3A%2F%2Fwww.klook.com%2Fhotels%2Fdetail%2F116421-grand-hotel-beau-rivage-interlaken%2F%3Fcheck_in%3D2026-09-01%26check_out%3D2026-09-07%26room_num%3D1%26adult_num%3D2%26child_num%3D0%26age%3D%26page_source%3Dhotel_list_page%26lowest_amount%3D745.41%26source_price_token%3DeyJjdXJyZW5jeSI6IlVTRCIsImhvdGVsSWQiOjExNjQyMSwibGlzdGluZ1BhZ2VOb0RhdGVTZWFyY2giOjEsImxpc3RpbmdUcmFjZUlkIjoiNWVmZTMyZWYiLCJwcmljZSI6NzQ1LjQxLCJwcmljZVR5cGUiOiJSRUFMX1RJTUUiLCJyYXRlSWQiOiIyMDI2MDkwMXwyMDI2MDkwN3xXfDIxOHw3NDQ1fEpTVS5TVHxCQVIxIE5GUiB8QkJ8fDF%252BMn4wfHxOIiwic291cmNlIjoxLCJzdXBwbGllckFjY291bnRJZCI6IjUwMSIsInN1cHBsaWVySWQiOjV9%26price_select%3Dtaxes%257C1&campaign_id=137',
    },
    vienna: {
      name: 'Hotel Sacher Wien',
      loc: 'Vienna, Austria',
      stars: 5,
      photo: 'https://www.sacher.com/en/wp-content/uploads/sites/4/fly-images/10561/hotel-sacher-architektur-wien-80-scaled-1920x9999.jpg.webp',
      url: `${PROXY_BASE}/klook-hotel?city=vienna`,
    },
    cologne: {
      name: 'Excelsior Hotel Ernst am Dom',
      loc: 'Cologne, Germany',
      stars: 5,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/8a/f4/2769ee5759ee0ccbc46ddba428c8aa267f5245551d00699bdde306970fa8.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=cologne`,
    },
    venice: {
      name: 'Hotel Danieli',
      loc: 'Venice, Italy',
      stars: 5,
      photo: 'https://www.danielihotelinvenice.com/pub/media/72/lux72ex.123582_md.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=venice`,
    },
    amsterdam: {
      name: "De L'Europe Amsterdam",
      loc: 'Amsterdam, Netherlands',
      stars: 5,
      photo: 'https://www.deleurope.com/wp-content/uploads/2024/02/homepage-hero-1.webp',
      url: `${PROXY_BASE}/klook-hotel?city=amsterdam`,
    },
    rome: {
      name: 'Hotel Hassler Roma',
      loc: 'Rome, Italy',
      stars: 5,
      photo: 'https://www.hotelhasslerroma.com/wp-content/uploads/2025/08/fec52ec67f951787b17109931fbf07f7a69f716b.webp',
      url: `${PROXY_BASE}/klook-hotel?city=rome`,
    },
    prague: {
      name: 'Hotel Paris Prague',
      loc: 'Prague, Czech Republic',
      stars: 5,
      photo: 'https://www.hotel-paris.cz/files-sbbasic/ba_parisprague_cz/hotel-paris-prague-02.jpg?w=1200&h=627',
      url: `${PROXY_BASE}/klook-hotel?city=prague`,
    },
    barcelona: {
      name: 'Hotel Casa Fuster',
      loc: 'Barcelona, Spain',
      stars: 5,
      photo: 'https://static-resources-elementor.mirai.com/wp-content/uploads/sites/343/casa-fuster_header-historia_section.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=barcelona`,
    },
    madrid: {
      name: 'NH Madrid Ventas',
      loc: 'Madrid, Spain',
      stars: 4,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/17/0c/8a26fbabb166525ac12af3b20272702fffc61ce49f8c9e123d944b1fbb71.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=madrid`,
    },
    london: {
      name: 'The Savoy',
      loc: 'London, United Kingdom',
      stars: 5,
      photo: 'https://cdn.prod.website-files.com/68f4d1c2a6858f0bfbded01c/6905fd1604f6b402518f81d0_Savoy-SEO-Image.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=london`,
    },
    munich: {
      name: 'Hotel Bayerischer Hof',
      loc: 'Munich, Germany',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Hotel_Bayerischer_Hof_0437.jpg/330px-Hotel_Bayerischer_Hof_0437.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=munich`,
    },
    zurich: {
      name: 'Baur au Lac',
      loc: 'Zurich, Switzerland',
      stars: 5,
      photo: 'https://www.bauraulac.ch/upload/rm/ba/ll/bal-lakeside-corner-suite-lounge-area-4.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=zurich`,
    },
    budapest: {
      name: 'Four Seasons Hotel Gresham Palace',
      loc: 'Budapest, Hungary',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Gresham_Palace_-_Stierch_01.jpg/250px-Gresham_Palace_-_Stierch_01.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=budapest`,
    },
    paris: {
      name: 'Ritz Paris',
      loc: 'Paris, France',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/H%C3%B4tel_Ritz.jpg/330px-H%C3%B4tel_Ritz.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=paris`,
    },
    florence: {
      name: 'Helvetia & Bristol Firenze',
      loc: 'Florence, Italy',
      stars: 5,
      photo: 'https://x3jh6o6w.cdn.imgeng.in/assets/uploads/Starhotels-Collezione/Helvetia_Bristol/GALLERY/helvetia-bristol-fi-facciata1.jpg?imgeng=/w_1200/h_630/m_cropbox',
      url: `${PROXY_BASE}/klook-hotel?city=florence`,
    },
    pisa: {
      name: 'Hotel Pisa Tower',
      loc: 'Pisa, Italy',
      stars: 3,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/a5/fd/ae188e72b48d5360d4999fbd4b9070ec56590963d18a91196daca91fcb95.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=pisa`,
    },
    siena: {
      name: 'Grand Hotel Continental Siena',
      loc: 'Siena, Italy',
      stars: 5,
      photo: 'https://images.pexels.com/photos/38127108/pexels-photo-38127108.jpeg?auto=compress&cs=tinysrgb&w=1200',
      url: `${PROXY_BASE}/klook-hotel?city=siena`,
    },
    bern: {
      name: 'Hotel Schweizerhof Bern & Spa',
      loc: 'Bern, Switzerland',
      stars: 5,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/48/cd/21dc67795d5607ddc91b6a593813f0d82bcb1576521f666bf35bb246d430.jpeg',
      url: 'https://tp.media/r?marker=734304&trs=534570&p=4110&u=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fhotels%2Fsearchresult%2F%3Froom_num%3D1%26adult_num%3D2%26child_num%3D0%26age%3D%26longitude%3D-68.8830147447381%26latitude%3D-32.870728800831166%26stype%3Dcity%26svalue%3D67101%26override%3DBern-Mittelland%2C%2520Canton%2520of%2520Bern%2C%2520Switzerland%26title%3DBern-Mittelland%26city_id%3D67101%26latlng%3D%26check_in%3D%26check_out%3D%26sort_selected%3D%26currency%3DUSD&campaign_id=137',
    },
    basel: {
      name: 'Hotel Euler Basel',
      loc: 'Basel, Switzerland',
      stars: 4,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/hotelier-images/5a/56/eb9461e9ec3f5dccc8952c3227f72f362b2b6ad600103983efdf25d88d44.jpeg',
      url: 'https://tp.media/r?marker=734304&trs=534570&p=4110&u=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fhotels%2Fsearchresult%2F%3Froom_num%3D1%26adult_num%3D2%26child_num%3D0%26age%3D%26longitude%3D-68.8830147447381%26latitude%3D-32.870728800831166%26stype%3Dcity%26svalue%3D23494%26override%3DBasel%2C%2520Basel-City%2C%2520Switzerland%26title%3DBasel%26city_id%3D23494%26latlng%26check_in%3D%26check_out%3D%26sort_selected%3D%26currency%3DUSD&campaign_id=137',
    },
    dortmund: {
      name: 'NH Dortmund',
      loc: 'Dortmund, Germany',
      stars: 4,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/b7/06/ba9b3f38bffb697aca7938c913f971a10ad78a56983004d9f0eb9fa23942.jpeg',
      url: 'https://tp.media/r?marker=734304&trs=534570&p=4110&u=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fhotels%2Fsearchresult%2F%3Froom_num%3D1%26adult_num%3D2%26child_num%3D0%26age%3D%26longitude%3D-68.8830147447381%26latitude%3D-32.870728800831166%26stype%3Dgoogle_poi%26svalue%3DChIJEXrwv2AXuUcRUIdUMYHyJwQ%26override%3DDortmund%26title%3DDortmund%26city_id%26latlng%3D51.513587%2C7.465298%26check_in%3D%26check_out%3D%26sort_selected%3D%26currency%3DUSD&campaign_id=137',
    },
    hamburg: {
      name: 'Hotel Atlantic Kempinski Hamburg',
      loc: 'Hamburg, Germany',
      stars: 5,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/5c/c5/0722e0bfde503c4d712760adf4ee25a3f20628a73e6660371bdd2feac2be.jpeg',
      url: 'https://tp.media/r?marker=734304&trs=534570&p=4110&u=https%3A%2F%2Fwww.klook.com%2Fen-US%2Fhotels%2Fsearchresult%2F%3Froom_num%3D1%26adult_num%3D2%26child_num%3D0%26age%3D%26longitude%3D-68.8830147447381%26latitude%3D-32.870728800831166%26stype%3Dcity%26svalue%3D353%26override%3DHamburg%2C%2520Germany%26title%3DHamburg%26city_id%3D353%26latlng%26check_in%3D%26check_out%3D%26sort_selected%3D%26currency%3DUSD&campaign_id=137',
    },
    copenhagen: {
      name: "Hotel d'Angleterre",
      loc: 'Copenhagen, Denmark',
      stars: 5,
      photo: 'https://www.dangleterre.com/uploads/media/1200x630/00/370-_DSF2441_SAM_WS2_aRGB_High-1600px.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=copenhagen`,
    },
    stockholm: {
      name: 'Grand Hôtel Stockholm',
      loc: 'Stockholm, Sweden',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Grand_Hotel_June_2018_01.jpg/330px-Grand_Hotel_June_2018_01.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=stockholm`,
    },
    edinburgh: {
      name: 'The Balmoral',
      loc: 'Edinburgh, United Kingdom',
      stars: 5,
      photo: 'https://www.roccofortehotels.com/media/d54dutp2/2-rfh-the-balmoral-facade-0474-jg-sep-18.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=edinburgh`,
    },
    brussels: {
      name: 'Hotel Amigo',
      loc: 'Brussels, Belgium',
      stars: 5,
      photo: 'https://www.roccofortehotels.com/media/caro2u4r/3b-rfh-hotel-amigo-blaton-suite-j1113_rfa_230-th-nov-19-lr.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=brussels`,
    },
    milan: {
      name: 'Hotel Principe di Savoia',
      loc: 'Milan, Italy',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/3693MilanoHotelPrincipeSavoia.JPG/330px-3693MilanoHotelPrincipeSavoia.JPG',
      url: `${PROXY_BASE}/klook-hotel?city=milan`,
    },
    nice: {
      name: 'Hôtel Negresco',
      loc: 'Nice, France',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Nice_H%C3%B4tel_Negresco_Ext%C3%A9rieur_07.jpg/330px-Nice_H%C3%B4tel_Negresco_Ext%C3%A9rieur_07.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=nice`,
    },
    seville: {
      name: 'Hotel Alfonso XIII',
      loc: 'Seville, Spain',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Hotel_Alfonso_XIII%2C_Sevilla%2C_Espa%C3%B1a%2C_2015-12-06%2C_DD_80.JPG/330px-Hotel_Alfonso_XIII%2C_Sevilla%2C_Espa%C3%B1a%2C_2015-12-06%2C_DD_80.JPG',
      url: `${PROXY_BASE}/klook-hotel?city=seville`,
    },
    salzburg: {
      name: 'Hotel Goldener Hirsch',
      loc: 'Salzburg, Austria',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Hotel_Goldener_Hirsch_Salzburg.jpg/250px-Hotel_Goldener_Hirsch_Salzburg.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=salzburg`,
    },
    lucerne: {
      name: 'Hotel Schweizerhof Luzern',
      loc: 'Lucerne, Switzerland',
      stars: 5,
      photo: 'https://www.schweizerhof-luzern.ch/bilder/seo/_800xAUTO_crop_center-center_none/socialMediaFallbackImage.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=lucerne`,
    },
    geneva: {
      name: 'Hôtel Beau-Rivage Genève',
      loc: 'Geneva, Switzerland',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Facade_of_Beau-Rivage_-_Geneva_-_Switzerland_%2816439266897%29.jpg/250px-Facade_of_Beau-Rivage_-_Geneva_-_Switzerland_%2816439266897%29.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=geneva`,
    },
    innsbruck: {
      name: 'Hotel Grauer Bär',
      loc: 'Innsbruck, Austria',
      stars: 4,
      photo: 'https://www.grauer-baer.at/wp-content/uploads/2024/01/hotel-grauer-baer-innsbruck-boutiquehotel-1.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=innsbruck`,
    },
    naples: {
      name: 'Grand Hotel Vesuvio',
      loc: 'Naples, Italy',
      stars: 5,
      photo: 'https://d1vp8nomjxwyf1.cloudfront.net/wp-content/uploads/sites/165/2016/07/01100414/gallery_35-620x700.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=naples`,
    },
    turin: {
      name: 'Turin Palace Hotel',
      loc: 'Turin, Italy',
      stars: 4,
      photo: 'https://www.turinpalacehotel.com/wp-content/uploads/2025/02/dscf2986-hdr.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=turin`,
    },
    monaco: {
      name: 'Hôtel de Paris Monte-Carlo',
      loc: 'Monaco',
      stars: 5,
      photo: 'https://asset.montecarlosbm.com/styles/hero_image_desktop/s3/media/orphea/hotel-de-paris-monte-carlo-facade-de-jour-2024-013_1.jpg.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=monaco`,
    },
    lyon: {
      name: 'Villa Florentine',
      loc: 'Lyon, France',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Villa_Florentine_%40_Lyon_%2836389389615%29.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=lyon`,
    },
    manchester: {
      name: 'The Midland Hotel',
      loc: 'Manchester, United Kingdom',
      stars: 4,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Midland_Hotel_west%2C_Manchester.jpg/330px-Midland_Hotel_west%2C_Manchester.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=manchester`,
    },
    oxford: {
      name: 'Old Bank Hotel',
      loc: 'Oxford, United Kingdom',
      stars: 5,
      photo: 'https://www.oldbankhotel.co.uk/wp-content/uploads/2023/10/0009-2018-Old-Bank-Hotel-Oxford-High-Res-Old-Bank-Hotel-Quod-Facade-Web-Hero.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=oxford`,
    },
    york: {
      name: 'The Grand, York',
      loc: 'York, United Kingdom',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/The_Grand_Hotel_%26_Spa%2C_York.jpg/330px-The_Grand_Hotel_%26_Spa%2C_York.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=york`,
    },
    valencia: {
      name: 'Hotel Boutique Balandret',
      loc: 'Valencia, Spain',
      stars: 4,
      photo: 'https://balandret.com/wp-content/uploads/2022/03/Hotel-en-Playa-Valencia.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=valencia`,
    },
    bordeaux: {
      name: 'InterContinental Bordeaux – Le Grand Hôtel',
      loc: 'Bordeaux, France',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/6/6e/Fa%C3%A7ade_Grand_H%C3%B4tel_de_Bordeaux.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=bordeaux`,
    },
    graz: {
      name: 'Schlossberg Hotel',
      loc: 'Graz, Austria',
      stars: 4,
      photo: 'https://backend.schlossberghotel.at/wp-content/uploads/2023/11/KurtBauer_Schlossberghotel_FIN-4672-scaled.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=graz`,
    },
    sargans: {
      name: 'Hotel Post Sargans',
      loc: 'Sargans, Switzerland',
      stars: 3,
      photo: 'https://static.wixstatic.com/media/6f78ae_b5faa03b72bf47b8ad119ed8d06cc9d5~mv2.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=sargans`,
    },
    tende: {
      name: 'Hôtel du Centre',
      loc: 'Tende, France',
      stars: 3,
      photo: 'https://hotel-du-centre-tende.fr/og-image.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=tende`,
    },
    bruges: {
      name: 'Hotel Heritage',
      loc: 'Bruges, Belgium',
      stars: 5,
      photo: 'https://www.hotel-heritage.com/wp-content/uploads/elementor/thumbs/289A0021-res7vp7qbz0q15g3rbg8tyy91gvwawbd8f3n5fvlnu.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=bruges`,
    },
    berlin: {
      name: 'Hotel Adlon Kempinski',
      loc: 'Berlin, Germany',
      stars: 5,
      photo: 'https://storage.kempinski.com/cdn-cgi/image/w=1920,f=auto,fit=scale-down/ki-cms-prod/images/7/2/3/5/2625327-1-eng-GB/885bd49e79c3-89887320_4K.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=berlin`,
    },
    brno: {
      name: 'Grandhotel Brno',
      loc: 'Brno, Czech Republic',
      stars: 4,
      photo: 'https://grandhotelbrno.cz/wp-content/uploads/bitmap-15.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=brno`,
    },
    zermatt: {
      name: 'Mont Cervin Palace',
      loc: 'Zermatt, Switzerland',
      stars: 5,
      photo: 'https://www.montcervinpalace.ch/wp-content/uploads/2023/11/winter_mcp-exterior-6-1.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=zermatt`,
    },
    liverpool: {
      name: '30 James Street',
      loc: 'Liverpool, United Kingdom',
      stars: 4,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Albion_House%2C_Liverpool_4.jpg/330px-Albion_House%2C_Liverpool_4.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=liverpool`,
    },
    frankfurt: {
      name: 'Steigenberger Icon Frankfurter Hof',
      loc: 'Frankfurt, Germany',
      stars: 5,
      photo: 'https://assets.hrewards.com/assets/jpg.large_44521_SHR_Frankfurter_Hof_exterior_7_close_36918af2dc.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=frankfurt`,
    },
    lauterbrunnen: {
      name: 'Braunbär Hotel & Spa',
      loc: 'Wengen, Lauterbrunnen valley, Switzerland',
      stars: 4,
      photo: 'https://cdn.prod.website-files.com/65b186476e59e33563a59cdf/65c53f1bae14910723ebbfa5_65bcd2b113e6815013ee49f0_hotel-braunbaer-wengen.webp',
      url: `${PROXY_BASE}/klook-hotel?city=lauterbrunnen`,
    },
    sorrento: {
      name: 'Grand Hotel Excelsior Vittoria',
      loc: 'Sorrento, Italy',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Excelsior_Vittoria_hotel%2C_Sorrento.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=sorrento`,
    },
    positano: {
      name: 'Le Sirenuse',
      loc: 'Positano, Amalfi Coast, Italy',
      stars: 5,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/hotelier-images/26/fa/35042564145e028306fddaeea2292caa8eac784057b628241af7dcf0d513.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=positano`,
    },
    zaragoza: {
      name: 'Hotel Reina Petronila',
      loc: 'Zaragoza, Spain',
      stars: 5,
      photo: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Zaragoza_-_Complejo_Aragonia_-_Hotel_Reina_Petronila_1.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=zaragoza`,
    },
    girona: {
      name: 'Hotel Peninsular',
      loc: 'Girona, Spain',
      stars: 3,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/hotelier-images/78/af/d0bb670163cca63359cc85c6da098a5779c27c3547402d3118965311a49b.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=girona`,
    },
    figueres: {
      name: 'Hotel Empordà',
      loc: 'Figueres, Spain',
      stars: 3,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/19/c1/c1332927fb38208c45a7d20689b523813cf9ee9542530d8559dbc5912cda.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=figueres`,
    },
    salerno: {
      name: 'Hotel Plaza',
      loc: 'Salerno, Italy',
      stars: 3,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/hotelier-images/65/77/702e7322aeb415a8ce6155f06a2c511da6d0bc1a9cd348bf0f9722598cd5.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=salerno`,
    },
    toulouse: {
      name: "Hôtel d'Orsay",
      loc: 'Toulouse, France',
      stars: 3,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/5f/e6/0389a4600856b2b9f3d1eb3c02d842aff368c5c17be9d60f8d6c0d77ac02.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=toulouse`,
    },
    lourdes: {
      name: 'Hôtel Roissy',
      loc: 'Lourdes, France',
      stars: 4,
      photo: 'https://imgcy.trivago.com/c_fill,d_dummy.jpeg,e_sharpen:60,f_auto,h_627,q_auto,w_1200/partner-images/1b/35/904b7435487e16addcf95a1bac9ae9d4e512a058735be3628ceddb6f3808.jpeg',
      url: `${PROXY_BASE}/klook-hotel?city=lourdes`,
    },
    jungfraujoch: {
      name: 'Sphinx Observatory – Top of Europe',
      loc: 'Jungfraujoch, Switzerland',
      photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Jungfraujoch_Aerial_View_-_Flickr_-_kuhnmi.jpg/500px-Jungfraujoch_Aerial_View_-_Flickr_-_kuhnmi.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=jungfraujoch`,
    },
    marseille: {
      name: 'InterContinental Marseille – Hôtel Dieu',
      loc: 'Marseille, France',
      stars: 5,
      photo: 'https://marseille.intercontinental.com/wp-content/uploads/sites/5/2023/10/InterContinental-Marseille-Facade-c-Eric-Cuvillier-Perf.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=marseille`,
    },
    miramas: {
      name: 'ibis Styles Miramas - Provence',
      loc: 'Miramas, France',
      stars: 3,
      photo: 'https://www.ahstatic.com/photos/c0d8_ho_00_p_1024x768.jpg',
      url: `${PROXY_BASE}/klook-hotel?city=miramas`,
    },
  };
  // Resuelve un nombre de ciudad en cualquier idioma (ej. "Roma", "Florencia") a su
  // slug canónico en inglés (ej. "rome", "florence") usando _GLOSX_CITIES, para que
  // el match contra CURATED_HOTELS (claves siempre en inglés) funcione sin importar
  // en qué idioma haya devuelto la ciudad el planificador de IA.
  function resolveCitySlug(name) {
    const q = (name || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const cities = window._GLOSX_CITIES || [];
    for (let i = 0; i < cities.length; i++) {
      const c = cities[i];
      for (let j = 0; j < c.keywords.length; j++) {
        const kw = c.keywords[j].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        if (kw === q || kw.indexOf(q) === 0 || q.indexOf(kw) === 0) return c.slug;
      }
    }
    return null;
  }

  function findCuratedHotel(city) {
    const slug = resolveCitySlug(city);
    const key = (slug || city || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
    const match = Object.keys(CURATED_HOTELS).find(k => key.startsWith(k));
    return match ? CURATED_HOTELS[match] : null;
  }

  // Función para mostrar la ruta generada
  let _currentTripData = null;

  const TRIP_TL_ICON_TRAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="13" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="M8 19l-2 3"/><path d="M18 22l-2-3"/><circle cx="7.5" cy="14.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="16.5" cy="14.5" r="1.4" fill="currentColor" stroke="none"/></svg>';
  const TRIP_TL_ICON_HOTEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"/><path d="M2 22h20"/><path d="M9 8h1"/><path d="M9 12h1"/><path d="M9 16h1"/><path d="M14 8h1"/><path d="M14 12h1"/><path d="M14 16h1"/><path d="M10 22v-4h4v4"/></svg>';

  function tripTimelineWrap(items) {
    return items.map((item, i) => `
      <div class="trip-tl-item">
        <div class="trip-tl-rail">
          ${item.type === 'title' ? '' : `<div class="trip-tl-icon trip-tl-icon-${item.type}">${item.type === 'train' ? TRIP_TL_ICON_TRAIN : TRIP_TL_ICON_HOTEL}</div>`}
          ${i < items.length - 1 ? '<div class="trip-tl-line"></div>' : ''}
        </div>
        <div class="trip-tl-content">${item.html}</div>
      </div>`
    ).join('');
  }

  // Escapa comillas para insertar de forma segura dentro de un atributo onclick="gtag(...)"
  function escAttr(s) { return String(s).replace(/'/g, "\\'").replace(/"/g, '&quot;'); }

  // Hoteles por parada, inyectados directo en la pantalla de resultados
  // (antes vivian detras de un modal aparte — ahora es un paso menos para comprar).
  function renderHotelsInline(data) {
    const hotelsContainer = document.getElementById('aiHotels');
    if (!hotelsContainer) return;
    const dict = TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en;
    const tlItems = [];

    tlItems.push({ type: 'title', html: `<div class="trip-section-title" style="margin-top:0">${dict.ai_plan_hotels || 'Hotels per stop'}</div>` });
    getRouteStops(data).forEach(ciudadRaw => {
      const ciudad = cleanCityForKlook(ciudadRaw) || ciudadRaw;
      const curated = findCuratedHotel(ciudad);
      if (curated) {
        const budgetUrl = `${PROXY_BASE}/klook-hotel?city=${encodeURIComponent(ciudad)}`;
        const curatedTrack = `gtag('event','klook_click',{source:'ai_results_inline',type:'hotel_curated',city:'${escAttr(ciudad)}'});`;
        const budgetTrack = `gtag('event','klook_click',{source:'ai_results_inline',type:'hotel_budget',city:'${escAttr(ciudad)}'});`;
        tlItems.push({ type: 'hotel', html: `<a href="${curated.url}" target="_blank" rel="noopener noreferrer sponsored" class="trip-hotel-row has-photo" onclick="${curatedTrack}">
          <img class="trip-hotel-photo" src="${curated.photo}" alt="${curated.name}" loading="lazy" onerror="this.remove()" />
          <div class="trip-hotel-info">
            <span class="trip-hotel-name">${curated.name}</span>
            <span class="trip-hotel-stars">${'★'.repeat(curated.stars || 0)}</span>
            <span class="trip-hotel-loc">${curated.loc}</span>
          </div>
          <span class="trip-hotel-cta">${dict.ai_hotel_price || 'See current price →'}</span>
        </a>
        <a href="${budgetUrl}" target="_blank" rel="noopener noreferrer sponsored" class="trip-hotel-budget-alt" onclick="${budgetTrack}">${(dict.ai_hotel_budget_alt || 'See budget options in {city} →').replace('{city}', ciudad)}</a>
        <a href="#" onclick="goPartner('kiwitaxi',event)" class="trip-hotel-transfer-alt">${(dict.ai_kiwi_cta || 'Book a private transfer in')} ${ciudad} →</a>` });
        return;
      }
      const url = `${PROXY_BASE}/klook-hotel?city=${encodeURIComponent(ciudad)}`;
      const hotelTrack = `gtag('event','klook_click',{source:'ai_results_inline',type:'hotel',city:'${escAttr(ciudad)}'});`;
      tlItems.push({ type: 'hotel', html: `<a href="${url}" target="_blank" rel="noopener noreferrer sponsored" class="trip-hotel-row" onclick="${hotelTrack}">
        <span class="trip-hotel-city">${ciudad}</span>
        <span class="trip-hotel-cta">${dict.ai_hotel_link || 'Find hotels →'}</span>
      </a>` });
    });

    hotelsContainer.innerHTML = `<div class="trip-timeline">${tripTimelineWrap(tlItems)}</div>`;
  }

  window.copyTripPlan = function copyTripPlan() {
    if (!_currentTripData) return;
    const data = _currentTripData;
    let text = `PLAN DE VIAJE - ${data.resumen.origen_fin_o_concepto}\n`;
    text += `Duración total: ${data.resumen.duracion_estimada_total}\n\n`;
    text += `TRENES:\n`;
    data.tramos.forEach(s => {
      text += `• ${s.origen} → ${s.destino} (${s.tiempo_trayecto}) - ${s.operador_tren || s.tipo_tren_sugerido || ''}\n`;
      if (s.estacion_salida) text += `  ${s.estacion_salida} → ${s.estacion_llegada}\n`;
    });
    text += `\nHOTELES:\n`;
    getRouteStops(data).forEach(c => {
      text += `• ${c}: https://www.booking.com/search.html?ss=${encodeURIComponent(c)}\n`;
    });
    const dict = TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en;
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('tripCopyBtn');
      btn.textContent = dict.ai_plan_copied || 'Copied';
      setTimeout(() => { btn.textContent = dict.ai_plan_copy || 'Copy itinerary'; }, 2000);
    });
  }

  // Ordenar tramos encadenando origen→destino (Gemini a veces los devuelve en orden incorrecto)
  function sortTramos(tramos) {
    if (tramos.length <= 1) return tramos;
    const sorted = [];
    const used = new Array(tramos.length).fill(false);
    const destSet = new Set(tramos.map(t => (t.destino || '').toLowerCase()));
    let start = tramos.findIndex(t => !destSet.has((t.origen || '').toLowerCase()));
    if (start === -1) start = 0;
    sorted.push(tramos[start]);
    used[start] = true;
    while (sorted.length < tramos.length) {
      const last = sorted[sorted.length - 1];
      const next = tramos.findIndex((t, i) => !used[i] && (t.origen || '').toLowerCase() === (last.destino || '').toLowerCase());
      if (next === -1) { tramos.forEach((t, i) => { if (!used[i]) { sorted.push(t); used[i] = true; } }); break; }
      sorted.push(tramos[next]);
      used[next] = true;
    }
    return sorted;
  }

  // Paradas reales derivadas de los tramos (origen del primero + destino de cada uno,
  // sin duplicados). paradas_principales a veces no coincide con los tramos generados
  // (ej. incluye una ciudad que no aparece en ningun tramo) y rompia "Hotels per stop".
  function getRouteStops(data) {
    if (!data.tramos || !data.tramos.length) return data.paradas_principales || [];
    const stops = [data.tramos[0].origen];
    data.tramos.forEach(t => { if (t.destino && !stops.some(s => s.toLowerCase() === t.destino.toLowerCase())) stops.push(t.destino); });
    return stops.filter(Boolean);
  }

  // A veces la IA mete el nombre de la estacion en el campo de ciudad (ej. "Viena
  // Hauptbahnhof" en vez de "Vienna") — eso rompe el lookup de ciudad de Klook del
  // lado del backend (klookNorm solo conoce nombres de ciudad limpios). Sacamos los
  // sufijos de estacion mas comunes en varios idiomas antes de armar el link.
  function cleanCityForKlook(name) {
    return (name || '')
      .replace(/\b(hauptbahnhof|hbf|bahnhof|central station|centraal station|central|station|gare(?:\s+du\s+nord|\s+de\s+lyon)?|estaci[oó]n(?:\s+de\s+\w+)?|stazione(?:\s+centrale)?|n[aá]dra[zž][ií]|f[oő]p[aá]lyaudvar|glavni\s+kolodvor)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function trainClass(name) {
    const n = (name || '').toLowerCase();
    if (/ave|tgv|ice|eurostar|thalys|frecciarossa|italo|alvia|avlo|ouigo|high.?speed|alta.?vel/.test(n)) return 'train-high';
    if (/eurocity|ec\b|intercity.?international|international|nacht|night|sleeper|railjet/.test(n)) return 'train-intl';
    // "InterCity" domestico plano (ej. Avanti West Coast en UK) es un servicio rapido
    // principal, no un tren regional/de cercanias — antes caia mal a train-reg y
    // subestimaba mucho el precio (verificado contra Klook: Londres-Manchester real).
    if (/intercity/.test(n)) return 'train-high';
    return 'train-reg';
  }

  function displayAIRoute(data, opts) {
    const isDemo = !!(opts && opts.isDemo);
    const compact = !!(opts && (opts.compact || opts.isDemo));
    // Ordenar tramos al inicio para que todo lo que sigue use el orden correcto
    data.tramos = sortTramos(data.tramos);
    _currentTripData = data;
    const inputWrapper = document.getElementById('aiInputWrapper');
    const results = document.getElementById('aiResults');
    const demoBadge = document.getElementById('aiDemoBadge');

    if (inputWrapper) inputWrapper.style.display = 'block';
    results.style.display = 'block';
    results.classList.toggle('is-demo', compact);
    results.classList.toggle('is-seed-demo', !!(isDemo || (opts && opts.seed)));
    const fromRoulette = !!(opts && opts.fromRoulette);
    results.classList.toggle('from-roulette', fromRoulette);
    results.classList.toggle('is-simple', fromRoulette && data.tramos.length === 1);
    const planner = document.querySelector('.ai-planner');
    if (planner) planner.classList.toggle('is-roulette-done', fromRoulette);
    if (demoBadge) {
      const dict = TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en;
      demoBadge.textContent = dict.ai_demo_badge || 'Example itinerary';
      demoBadge.style.display = isDemo ? 'inline-block' : 'none';
    }

    // Cargar el video del CTA recién ahora (evita bajarlo en la carga inicial de la página)
    if (!compact) {
    const ctaVideo = document.querySelector('.ai-cta-video-el');
    if (ctaVideo) {
      // el póster se carga recién al mostrar el video (antes se bajaba en la carga inicial y competía con la foto del hero)
      if (ctaVideo.dataset.poster) { ctaVideo.poster = ctaVideo.dataset.poster; ctaVideo.removeAttribute('data-poster'); }
      const ctaSource = ctaVideo.querySelector('source[data-src]');
      if (ctaSource) {
        ctaSource.src = ctaSource.getAttribute('data-src');
        ctaSource.removeAttribute('data-src');
        ctaVideo.load();
        ctaVideo.play().catch(() => {});
      }
    }
    }

    // Llenar datos
    document.getElementById('aiRouteTitle').textContent = data.resumen.origen_fin_o_concepto;
    document.getElementById('aiRouteDuration').textContent = data.resumen.duracion_estimada_total;
    const operadoresUnicos = [...new Set(data.tramos.map(t => (t.operador_tren || t.tipo_tren_sugerido || '').split('·')[0].trim()))].filter(Boolean).join(' · ');
    // Origen y destino reales desde los tramos (más fiable que paradas_principales)
    const origen = data.tramos[0]?.origen || data.paradas_principales[0] || '';
    const destino = data.tramos[data.tramos.length - 1]?.destino || data.paradas_principales[data.paradas_principales.length - 1] || '';
    const metaTpl = (TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en).ai_route_meta_train || '✦ Train from {from} to {to}';
    document.getElementById('aiRouteMeta').textContent =
      `${metaTpl.replace('{from}', origen).replace('{to}', destino)} · ${operadoresUnicos}`;

    // Mostrar paradas numeradas (derivadas de los tramos, no de paradas_principales)
    const routeStops = getRouteStops(data);
    const stopsContainer = document.getElementById('aiStops');
    stopsContainer.innerHTML = routeStops.map((stop, i) =>
      `<div class="ai-stop"><span class="ai-stop-num">${(TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en).ai_stop_label || 'STOP'} ${i + 1}</span>${stop}</div>`
    ).join('');

    // Links rápidos a Klook arriba del todo, uno por cada tramo -- en mobile,
    // con varias paradas + tramos, el usuario tenía que scrollear bastante
    // antes de llegar a un link de reserva.
    const quickBook = document.getElementById('aiQuickBook');
    if (quickBook && data.tramos.length) {
      const quickIsMultiLeg = data.tramos.length > 1;
      const dict = TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en;
      quickBook.innerHTML = data.tramos.map((seg, i) => {
        const noTrain = /ferry|autob[uú]s|bus|no aplica|no hay estaci[oó]n/i.test(
          [seg.operador_tren, seg.tipo_tren_sugerido, seg.estacion_salida, seg.estacion_llegada, seg.origen, seg.destino].join(' ')
        );
        const url = noTrain
          ? `https://www.google.com/maps/dir/${encodeURIComponent(seg.origen)}/${encodeURIComponent(seg.destino)}`
          : window.glosxBookTarget(cleanCityForKlook(seg.origen) || seg.origen, cleanCityForKlook(seg.destino) || seg.destino);
        const klookArrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF6A2B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-left:2px;flex-shrink:0"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        const label = quickIsMultiLeg
          ? `${seg.origen} → ${seg.destino}${noTrain ? '' : klookArrow}`
          : (dict.ai_buy_ticket || 'View times & book ticket →');
        const legOnclick = quickIsMultiLeg && !noTrain
          ? `mostrarModalTramo(${i}, '${escAttr(seg.origen)}', '${escAttr(seg.destino)}')`
          : '';
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="ai-quick-book-link" onclick="gtag('event','klook_click',{source:'ai_quick_book_top',type:'${noTrain ? 'transit_alt' : 'train'}',route:'${escAttr(seg.origen)}-${escAttr(seg.destino)}'});${legOnclick}">${label}</a>`;
      }).join('');
      quickBook.style.display = 'flex';
    } else if (quickBook) {
      quickBook.style.display = 'none';
    }

    // Aviso de reserva por tramo cuando el viaje tiene mas de un tramo (Klook no soporta reserva multi-tramo)
    const multiLegNote = document.getElementById('aiMultiLegNote');
    if (data.tramos.length > 1) {
      const multiLegTpl = (TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en).ai_multileg_note || 'This trip has {n} legs — book each one separately.';
      multiLegNote.textContent = multiLegTpl.replace('{n}', data.tramos.length);
      multiLegNote.style.display = 'block';
    } else {
      multiLegNote.style.display = 'none';
    }

    // Hoteles con foto por parada, directo en la pantalla (sin modal aparte)
    if (!compact) {
      renderHotelsInline(data);
    } else {
      const hotelsContainer = document.getElementById('aiHotels');
      if (hotelsContainer) hotelsContainer.innerHTML = '';
    }

    const CITY_IMG_API = 'https://glosx-backend-production.up.railway.app/api/city-image/';
    const cityImageCache = {};

    async function getCityImage(city) {
      const key = city.toLowerCase();
      if (cityImageCache[key] !== undefined) return cityImageCache[key];
      try {
        const r = await fetch(CITY_IMG_API + encodeURIComponent(city));
        const d = await r.json();
        cityImageCache[key] = d.url || null;
        return cityImageCache[key];
      } catch { return null; }
    }

    // Mostrar tramos con grid adaptativo sin scroll
    const segmentsContainer = document.getElementById('aiSegments');
    segmentsContainer.innerHTML = '';
    const n = data.tramos.length;
    segmentsContainer.className = 'ai-segments' + (n === 1 ? '' : n === 2 ? ' cols-2' : n === 3 ? ' cols-3' : ' cols-4');
    const SPEED_TERMS = {
      en: { 'Alta Velocidad': 'High Speed', 'Alta velocidad': 'High Speed', 'Larga Distancia': 'Long Distance', 'Regional': 'Regional', 'Internacional': 'International', 'Interurbano': 'Intercity' },
      fr: { 'Alta Velocidad': 'Grande Vitesse', 'Alta velocidad': 'Grande Vitesse', 'Larga Distancia': 'Longue Distance', 'Regional': 'Régional', 'Internacional': 'International', 'Interurbano': 'Intercité' },
      de: { 'Alta Velocidad': 'Hochgeschwindigkeit', 'Alta velocidad': 'Hochgeschwindigkeit', 'Larga Distancia': 'Fernverkehr', 'Regional': 'Regional', 'Internacional': 'International', 'Interurbano': 'Intercity' },
      it: { 'Alta Velocidad': 'Alta Velocità', 'Alta velocidad': 'Alta Velocità', 'Larga Distancia': 'Lunga Percorrenza', 'Regional': 'Regionale', 'Internacional': 'Internazionale', 'Interurbano': 'Interurbano' },
      pt: { 'Alta Velocidad': 'Alta Velocidade', 'Alta velocidad': 'Alta Velocidade', 'Larga Distancia': 'Longa Distância', 'Regional': 'Regional', 'Internacional': 'Internacional', 'Interurbano': 'Inter-regional' },
    };
    function translateOperator(op) {
      const lang = document.documentElement.lang || 'en';
      const map = SPEED_TERMS[lang];
      if (!map) return op;
      let result = op;
      Object.entries(map).forEach(([es, tr]) => { result = result.replace(es, tr); });
      return result;
    }

    data.tramos.forEach(async (segment, index) => {
      const operador = translateOperator(segment.operador_tren || segment.tipo_tren_sugerido || '');
      const cls = trainClass(operador);
      const imgUrl = compact ? null : await getCityImage(segment.destino);
      const altTag = segment.imagen_alt_tag || segment.destino;
      const isLast = index === data.tramos.length - 1;
      const imgHTML = imgUrl
        ? `<div class="ai-segment-img-wrap"><img src="${imgUrl}" alt="${altTag}" class="ai-segment-img" loading="lazy" onerror="this.parentElement.style.display='none'"></div>`
        : '';
      const stationsHTML = (segment.estacion_salida && segment.estacion_llegada)
        ? `<div class="ai-segment-stations">${segment.estacion_salida}<span>→</span>${segment.estacion_llegada}</div>`
        : '';
      const kiwiHTML = '';
      // Compra directa del tramo, sin pasar por el modal (misma logica que usa "Mi plan de viaje")
      const segNoTrain = /ferry|autob[uú]s|bus|no aplica|no hay estaci[oó]n/i.test(
        [operador, segment.tipo_tren_sugerido, segment.estacion_salida, segment.estacion_llegada, segment.origen, segment.destino].join(' ')
      );
      const segTicketUrl = segNoTrain
        ? `https://www.google.com/maps/dir/${encodeURIComponent(segment.origen)}/${encodeURIComponent(segment.destino)}`
        : window.glosxBookTarget(cleanCityForKlook(segment.origen) || segment.origen, cleanCityForKlook(segment.destino) || segment.destino);
      const segBtnLabel = segNoTrain
        ? ((TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en).ai_view_options || 'View options →')
        : ((TRANSLATIONS[document.documentElement.lang] || TRANSLATIONS.en).ai_buy_ticket || 'Buy ticket →');
      const segTrack = `gtag('event','klook_click',{source:'ai_segment_card',type:'${segNoTrain ? 'transit_alt' : 'train'}',route:'${escAttr(segment.origen)}-${escAttr(segment.destino)}'});`;
      const isMultiLeg = data.tramos.length > 1 && !segNoTrain;
      const legOnclick = isMultiLeg
        ? `${segTrack} mostrarModalTramo(${index}, '${escAttr(segment.origen)}', '${escAttr(segment.destino)}')`
        : segTrack;
      const buyHTML = `<a href="${segTicketUrl}" target="_blank" rel="noopener noreferrer" class="ai-segment-buy" onclick="${legOnclick}">${segBtnLabel}</a>`;
      setTimeout(() => {
        const segmentHTML = `
          <div class="ai-segment" id="ai-segment-${index}" style="animation: aiFadeIn 0.5s ease">
            <div class="ai-segment-header">
              <span class="ai-segment-route">${segment.origen} → ${segment.destino}</span>
              <span class="ai-segment-time">${segment.tiempo_trayecto}</span>
            </div>
            ${stationsHTML}
            <div class="ai-segment-train ${cls}">${operador}</div>
            <div class="ai-segment-body">
              <div class="ai-segment-desc">${segment.descripcion_contextual || segment.breve_descripcion_conexion || ''}</div>
              ${imgHTML}
            </div>
            <span class="ai-segment-check">✓</span>
            ${buyHTML}
            ${kiwiHTML}
          </div>`;
        segmentsContainer.innerHTML += segmentHTML;
      }, compact ? 0 : index * 300);
    });

    // Dibujar línea SVG con animación de dibujado
    drawRouteLine(routeStops.length);
    const path = document.querySelector('.route-path');
    path.style.animation = 'none';
    path.getBoundingClientRect();
    path.style.animation = 'routeDraw 1.4s cubic-bezier(0.4,0,0.2,1) forwards';
  }

  // Función para dibujar la línea de ruta
  function drawRouteLine(numStops) {
    const svg = document.querySelector('.route-svg');
    const path = document.querySelector('.route-path');
    const width = 1000;
    const height = 200;
    const padding = 50;
    const availableWidth = width - (padding * 2);

    // Calcular puntos de la curva
    const points = [];
    for (let i = 0; i < numStops; i++) {
      const x = numStops === 1 ? padding : padding + (availableWidth / (numStops - 1)) * i;
      const y = height / 2 + (numStops > 2 && i > 0 && i < numStops - 1 ? Math.sin(i) * 30 : 0);
      points.push({ x, y });
    }

    // Trazar path
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) d += ` L ${points[i].x} ${points[i].y}`;
    path.setAttribute('d', d);

    // Limpiar dots anteriores y redibujar
    svg.querySelectorAll('.route-dot').forEach(el => el.remove());
    points.forEach(({ x, y }) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('class', 'route-dot');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', '8');
      svg.appendChild(circle);
    });
  }

  // Función para resetear el planner
  window.focusAIPlanner = function() {
    const input = document.getElementById('aiInput');
    if (!input) return;
    const rect = input.getBoundingClientRect();
    const inView = rect.top >= 0 && rect.bottom <= window.innerHeight;
    if (!inView) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => input.focus(), 500);
    } else {
      input.focus();
    }
  }

  function resetAIPlanner() {
    const inputWrapper = document.getElementById('aiInputWrapper');
    const results = document.getElementById('aiResults');
    const input = document.getElementById('aiInput');
    
    results.style.display = 'none';
    inputWrapper.style.display = 'block';
    input.value = '';
    
    // Mostrar botón de restaurar si hay caché
    checkRouteCache();
    resetRouletteChrome();
    showDemoRoute();
  }

  function resetRouletteChrome() {
    const planner = document.querySelector('.ai-planner');
    if (planner) planner.classList.remove('is-roulette-done');
    const results = document.getElementById('aiResults');
    if (results) {
      results.classList.remove('from-roulette', 'is-simple', 'is-seed-demo');
    }
    const btn = document.getElementById('discoverCtaBtn');
    const book = document.getElementById('discoverCtaBook');
    const lang = document.documentElement.lang || 'en';
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-ghost');
      btn.setAttribute('data-i18n', 'disc_cta_btn');
      btn.textContent = dict.disc_cta_btn || 'Spin the wheel';
    }
    if (book) book.hidden = true;
  }

  function showDemoRoute() {
    // Sin ruta de ejemplo por defecto (decisión del 05-oct-2026): el resultado aparece solo cuando la persona arma su viaje.
    return;
    if (!document.getElementById('aiResults')) return;
    const lang = document.documentElement.lang || 'en';
    const data = DEMO_ROUTES[lang] || DEMO_ROUTES.en;
    const input = document.getElementById('aiInput');
    if (input && !input.value.trim()) {
      const aurora = document.getElementById('aiInputAurora');
      if (aurora) aurora.classList.remove('active');
    }
    displayAIRoute(JSON.parse(JSON.stringify(data)), { compact: true, seed: true });
  }

  // Función para guardar ruta en caché
  function saveRouteToCache(input, data) {
    try {
      localStorage.setItem('ai_last_route_input', input);
      localStorage.setItem('ai_last_route_data', JSON.stringify(data));
      localStorage.setItem('ai_last_route_timestamp', Date.now().toString());
    } catch (e) {
      console.error('Error saving to cache:', e);
    }
  }

  // Función para restaurar última ruta
  function restoreLastRoute() {
    try {
      const data = localStorage.getItem('ai_last_route_data');
      if (data) {
        const parsed = JSON.parse(data);
        // Defensa contra respuestas viejas guardadas antes del fix del backend
        // que validaba tramos (ver glosx-backend/server.js isValidRouteData) —
        // sin esto, un dispositivo con una ruta rota guardada localmente la
        // sigue mostrando para siempre, sin boton de compra, aunque el server
        // ya este arreglado.
        if (!Array.isArray(parsed.tramos) || !parsed.tramos.length) {
          localStorage.removeItem('ai_last_route_data');
          localStorage.removeItem('ai_last_route_input');
          localStorage.removeItem('ai_last_route_timestamp');
          const restoreBtn = document.getElementById('aiRestoreBtn');
          if (restoreBtn) restoreBtn.style.display = 'none';
          return;
        }
        displayAIRoute(parsed, { compact: true });
      }
    } catch (e) {
      console.error('Error restoring from cache:', e);
    }
  }

  // Función para verificar caché
  function checkRouteCache() {
    try {
      const timestamp = localStorage.getItem('ai_last_route_timestamp');
      const restoreBtn = document.getElementById('aiRestoreBtn');
      
      if (timestamp) {
        const hoursSince = (Date.now() - parseInt(timestamp)) / (1000 * 60 * 60);
        if (hoursSince < 24) {
          restoreBtn.style.display = 'block';
          return;
        }
      }
      restoreBtn.style.display = 'none';
    } catch (e) {
      console.error('Error checking cache:', e);
    }
  }

  // Inicializar verificación de caché al cargar
  function initPlannerHome() {
    checkRouteCache();
    showDemoRoute();
    const input = document.getElementById('aiInput');
    if (!input) return;
    let previewTimer;
    input.addEventListener('input', function() {
      const aurora = document.getElementById('aiInputAurora');
      if (aurora) aurora.classList.toggle('active', this.value.trim().length > 0);
      resetRouletteChrome();
      clearTimeout(previewTimer);
      previewTimer = setTimeout(function() { previewFromInput(); }, 450);
    });
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        generateAIRoute();
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPlannerHome);
  } else {
    initPlannerHome();
  }

  function showAIPlannerError(msg) {
    const existing = document.getElementById('aiPlannerError');
    if (existing) existing.remove();
    const el = document.createElement('p');
    el.id = 'aiPlannerError';
    el.style.cssText = 'color:#C10016;font-size:15px;margin-top:16px;text-align:center;font-weight:600;';
    el.textContent = msg;
    document.getElementById('aiInputWrapper').appendChild(el);
    // No dejar a la vista el resultado de la busqueda anterior (parecia que la ruta y la guia no cambiaban)
    const res = document.getElementById('aiResults');
    if (res) res.style.display = 'none';
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
    setTimeout(() => el.remove(), 9000);
  }

  // Exponer funciones al scope global (llamadas desde onclick en el HTML)
  window.generateAIRoute = generateAIRoute;
  window.resetAIPlanner = resetAIPlanner;
  window.restoreLastRoute = restoreLastRoute;
  window.setAISuggestion = setAISuggestion;
  window.planRouteFromChip = planRouteFromChip;
  window.invertAIRoute = invertAIRoute;
  window.showDemoRoute = showDemoRoute;
  window.previewFromInput = previewFromInput;
  // Para modos que arman recorridos de varios tramos sin pasar por el planificador (ej. Japón)
  window.glosxShowRoute = function (fromLabel, toLabel, legs) {
    displayAIRoute(buildPairRoute(fromLabel, toLabel, legs), { compact: true, fromRoulette: false });
  };

  function cityRouletteLabel(slug) {
    const lang = document.documentElement.lang || 'en';
    const c = (window._GLOSX_CITIES || []).find(function (x) { return x.slug === slug; });
    if (!c) return String(slug || '').replace(/-/g, ' ').replace(/\b\w/g, function (m) { return m.toUpperCase(); });
    const parts = String(c.display || '').split(' / ');
    if ((lang === 'en' || lang === 'de') && parts.length > 1) return parts[parts.length - 1];
    return parts[0];
  }

  function roulettePairs() {
    const cities = window._GLOSX_CITIES || [];
    const slugs = cities.map(function (c) { return c.slug; }).sort(function (a, b) { return b.length - a.length; });
    const pages = window.GLOSX_ROUTE_PAGES;
    const out = [];
    if (!pages) return out;
    pages.forEach(function (key) {
      for (let i = 0; i < slugs.length; i++) {
        const from = slugs[i];
        if (key.indexOf(from + '-') === 0) {
          const to = key.slice(from.length + 1);
          if (cities.some(function (c) { return c.slug === to; })) {
            out.push([from, to]);
            return;
          }
        }
      }
    });
    return out;
  }

  let _rouletteTimer = null;
  let _rouletteLast = '';
  let _rouletteAudio = null;
  function playTrainHorn() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!_rouletteAudio) _rouletteAudio = new Ctx();
      const ctx = _rouletteAudio;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      // Dos tonos tipo bocina de tren (tercera mayor), ~1.2s
      [329.63, 392].forEach(function (freq) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.16, now + 0.06);
        g.gain.setValueAtTime(0.16, now + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.25);
      });
    } catch (e) {}
  }
  function spinPairRoulette() {
    const pairs = roulettePairs();
    if (!pairs.length) return;
    const fromEl = document.getElementById('rouletteFrom');
    const toEl = document.getElementById('rouletteTo');
    const board = document.getElementById('pairRoulette');
    const btn = document.getElementById('discoverCtaBtn');
    const book = document.getElementById('discoverCtaBook');
    if (!fromEl || !toEl) return;
    if (btn) btn.disabled = true;
    if (book) book.hidden = true;
    const planner = document.querySelector('.ai-planner');
    if (planner) planner.classList.remove('is-roulette-done');
    if (board) {
      board.classList.remove('is-win', 'is-brake');
      board.classList.add('is-spinning');
    }
    // iOS: el AudioContext hay que desbloquearlo en el click, no 3s después
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!_rouletteAudio) _rouletteAudio = new Ctx();
        if (_rouletteAudio.state === 'suspended') _rouletteAudio.resume();
      }
    } catch (e) {}
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function pick() {
      let p;
      do { p = pairs[Math.floor(Math.random() * pairs.length)]; }
      while (pairs.length > 1 && (p[0] + '-' + p[1]) === _rouletteLast);
      return p;
    }
    function lock(p) {
      _rouletteLast = p[0] + '-' + p[1];
      fromEl.textContent = cityRouletteLabel(p[0]);
      toEl.textContent = cityRouletteLabel(p[1]);
      if (board) {
        board.classList.remove('is-spinning', 'is-brake');
        board.classList.add('is-win');
      }
      playTrainHorn();
      const lang = document.documentElement.lang || 'en';
      const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
      if (btn) {
        btn.disabled = false;
        btn.setAttribute('data-i18n', 'disc_cta_again');
        btn.textContent = dict.disc_cta_again || 'Again';
        btn.classList.add('is-ghost');
      }
      if (book) {
        book.hidden = false;
        book.setAttribute('data-i18n', 'disc_cta_this');
        book.textContent = dict.disc_cta_this || 'This one';
        book.href = window.glosxBookTarget(cityRouletteLabel(p[0]), cityRouletteLabel(p[1]));
      }
      const conn = PAIR_CONN[lang] || PAIR_CONN.en;
      const fromLabel = cityRouletteLabel(p[0]);
      const toLabel = cityRouletteLabel(p[1]);
      setAISuggestion(fromLabel + ' ' + conn + ' ' + toLabel);
      const key = p[0] + '-' + p[1];
      const multi = KNOWN_MULTI_LEGS[key];
      displayAIRoute(buildPairRoute(fromLabel, toLabel, multi || [[fromLabel, toLabel]]), { compact: true, fromRoulette: true });
      try { if (typeof gtag === 'function') gtag('event', 'ui_click', { source: 'pair_roulette', route: _rouletteLast }); } catch (e) {}
      const results = document.getElementById('aiResults');
      setTimeout(function () {
        if (results && results.style.display !== 'none') {
          results.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        }
      }, reduce ? 0 : 900);
    }
    clearTimeout(_rouletteTimer);
    if (reduce) { lock(pick()); return; }
    const winner = pick();
    const start = performance.now();
    const FAST_MS = 2200;
    const SLOW_MS = 2600;
    const HOLD_MS = 1000;
    function showPair(p) {
      fromEl.textContent = cityRouletteLabel(p[0]);
      toEl.textContent = cityRouletteLabel(p[1]);
    }
    function tick() {
      const elapsed = performance.now() - start;
      if (elapsed >= FAST_MS + SLOW_MS) {
        let decoy;
        do { decoy = pick(); }
        while (pairs.length > 1 && (decoy[0] + '-' + decoy[1]) === (winner[0] + '-' + winner[1]));
        showPair(decoy);
        if (board) {
          board.classList.remove('is-spinning');
          board.classList.add('is-brake');
        }
        _rouletteTimer = setTimeout(function () { lock(winner); }, HOLD_MS);
        return;
      }
      showPair(pick());
      let delay;
      if (elapsed < FAST_MS) {
        delay = 48;
      } else {
        const u = (elapsed - FAST_MS) / SLOW_MS;
        delay = 70 + u * u * 780;
      }
      _rouletteTimer = setTimeout(tick, delay);
    }
    tick();
  }

  window.applyPopularPair = applyPopularPair;
  window.spinPairRoulette = spinPairRoulette;

})();
