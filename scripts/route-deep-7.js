/** Contenido ampliado, séptima tanda (13-dic-2026): rutas europeas con más impresiones desde EE. UU. en Search Console
 *  que seguían sin guía ampliada (posición 22–31). Misma estructura que route-deep-content.js.
 *  Solo hechos estables (estaciones, tipos de billete, servicios); horarios exactos y precios se remiten a la búsqueda en vivo. */
module.exports = {
  stationLines: {
    'frankfurt-berlin': 'Frankfurt (Main) Hauptbahnhof → Berlin Hauptbahnhof',
    'strasbourg-paris': 'Strasbourg → Paris Gare de l\'Est',
    'munich-vienna': 'München Hauptbahnhof → Wien Hauptbahnhof',
    'paris-london': 'Paris Gare du Nord → London St Pancras International'
  },
  deep: {
    'frankfurt-berlin': {
      stations: [
        '<strong>Frankfurt (Main) Hauptbahnhof</strong> is the city\'s main station, a short walk or one S-Bahn/U-Bahn stop from the banking district and the old town.',
        '<strong>Berlin Hauptbahnhof</strong> is the main arrival point, right by the government quarter. The Reichstag and the Brandenburg Gate are about a 15–20 minute walk away, and S-Bahn and U-Bahn lines connect it to the rest of the city. Depending on the train, you may also be able to stop at Berlin Spandau, Südkreuz or Gesundbrunnen.'
      ],
      times: 'The fastest direct ICE trains take around 4 hours, with regular departures through the day. Trains run on two main corridors: some go through Erfurt on the newer high-speed line, others take the northern route through Kassel, Göttingen and Hannover. Both are direct, but journey times differ, so compare the duration of each departure before you book rather than just picking the first one.',
      ticketsIntro: 'Deutsche Bahn runs the trains. What you pay depends mostly on the ticket type and how early you book:',
      tickets: [
        ['Super Sparpreis', 'One specific train, no refund', 'The cheapest fares, released in limited numbers; they sell out first.'],
        ['Sparpreis', 'One specific train, limited changes', 'Mid-range; a little more flexibility for a few euros more.'],
        ['Flexpreis', 'Any train on the day, refundable', 'Most flexible and the most expensive; useful if your plans may change.']
      ],
      ticketTips: [
        'A <strong>seat reservation</strong> is optional on ICE trains and costs extra, but it is worth it on Friday and Sunday afternoons, when trains run full.',
        'Saver fares go on sale months ahead. Booking a few weeks out usually gets a much lower price than buying on the day.',
        'First class on this route is sometimes only a little more than second class when booked early; check both before deciding.'
      ],
      when: 'Fridays, Sunday afternoons and the start and end of German school holidays are the busiest times, with higher fares and full trains. Mid-morning departures from Tuesday to Thursday are usually the cheapest and calmest. ICE trains have power sockets at most seats, Wi-Fi and a bistro or restaurant car.',
      arrivalIntro: 'Berlin is spread out, so it helps to know which area you are heading to. Easy first stops from Berlin Hauptbahnhof:',
      arrival: [
        '<strong>Reichstag and Brandenburg Gate</strong> — within walking distance of the station; book the free Reichstag dome visit in advance.',
        '<strong>Museum Island</strong> — five major museums on an island in the Spree, a few S-Bahn stops away.',
        '<strong>East Side Gallery</strong> — the longest remaining stretch of the Berlin Wall, covered in murals, by the river in Friedrichshain.',
        '<strong>Kreuzberg and Prenzlauer Berg</strong> — neighbourhoods known for cafés, markets and nightlife.'
      ],
      alt: [
        '<strong>Plane:</strong> the flight itself is short, but adding transfers to and from Frankfurt and Berlin Brandenburg airports and security checks, the train is usually just as fast city centre to city centre.',
        '<strong>Bus:</strong> long-distance coaches are often the cheapest option but take considerably longer than the ICE.',
        '<strong>Car:</strong> roughly 550 km on the autobahn; traffic around both cities can add a lot of time.'
      ]
    },

    'strasbourg-paris': {
      stations: [
        '<strong>Strasbourg station</strong> (Gare de Strasbourg) is on the western edge of the city centre, under its large glass dome. The cathedral and Petite France are about a 15–20 minute walk away, or a few minutes by tram.',
        '<strong>Paris Gare de l\'Est</strong> is the arrival station, in the 10th arrondissement. It is served by Metro lines 4, 5 and 7, and Gare du Nord is only a few minutes\' walk away if you are connecting to Eurostar or northern France.'
      ],
      times: 'Direct TGV trains cover the route in around 1h 50m on the fastest services, using the LGV Est high-speed line. There are departures through the day, with more in the morning and evening peaks. A few trains make extra stops, for example at Lorraine TGV or Champagne-Ardenne TGV, so check the journey time of the departure you choose.',
      ticketsIntro: 'SNCF runs the high-speed trains. The price changes with the date, the time and how early you book:',
      tickets: [
        ['Second class', 'Standard seat on a specific train', 'The cheapest option; the lowest fares are limited and go first.'],
        ['First class', 'Wider seat, more space', 'Sometimes only slightly more than second class when booked early.'],
        ['Flexible fares', 'Changes or refunds allowed', 'Cost more but useful if your plans may change.']
      ],
      ticketTips: [
        'SNCF discount cards (Carte Avantage) can take a good share off fares if you travel by train in France more than once a year.',
        'Fares are released months ahead. Booking early is the most reliable way to get a low price on this popular route.',
        'Seat reservations are included with TGV tickets, so every passenger has an assigned seat.'
      ],
      when: 'In late November and December, Strasbourg\'s Christmas market draws large crowds and trains fill up, especially at weekends: book well in advance. Friday evenings and Sunday afternoons are busy all year. Midweek, mid-morning trains are usually the quietest and cheapest.',
      arrivalIntro: 'Gare de l\'Est is well connected, so most of Paris is within a short Metro ride. Ideas for your first hours:',
      arrival: [
        '<strong>Canal Saint-Martin</strong> — a few minutes\' walk from the station, lined with cafés and footbridges.',
        '<strong>Montmartre and Sacré-Cœur</strong> — reachable by Metro for views over the city.',
        '<strong>Le Marais</strong> — historic streets, museums and shops, a short ride south.',
        '<strong>Louvre and the Seine</strong> — direct Metro connections from the station area.'
      ],
      alt: [
        '<strong>Car:</strong> around 490 km on the motorway, usually more than four and a half hours plus tolls.',
        '<strong>Bus:</strong> coaches are cheap but take several hours longer than the TGV.',
        '<strong>Plane:</strong> there is no practical air link; the train is by far the fastest way between the two city centres.'
      ]
    },

    'munich-vienna': {
      stations: [
        '<strong>München Hauptbahnhof</strong> is the central station, a short walk from Karlsplatz (Stachus) and the old town, with S-Bahn and U-Bahn connections.',
        '<strong>Wien Hauptbahnhof</strong> is Vienna\'s main station, south of the centre. The U1 underground line takes you to Stephansplatz in a few minutes, and trams and S-Bahn trains connect it to the rest of the city. Some trains also stop at Wien Meidling.'
      ],
      times: 'Railjet trains, run jointly by ÖBB and Deutsche Bahn, take about 4 hours on the direct services, stopping at Salzburg, Linz and St. Pölten along the way. Direct trains run regularly through the day, roughly every two hours, and you can find more options by changing trains in Salzburg. Compare departures for your date, as times vary slightly between services.',
      ticketsIntro: 'You can buy this trip from either railway; the price depends on the ticket type and how early you book:',
      tickets: [
        ['Saver fares (Sparschiene / Sparpreis)', 'One specific train', 'Cheapest; released months ahead in limited numbers.'],
        ['Standard fare', 'More flexible', 'Costs more but allows travel on more trains that day.'],
        ['Class on board', 'Economy, First or Business', 'Railjets have three classes; Business adds a quieter, roomier seat.']
      ],
      ticketTips: [
        'Book early: saver fares on this international route sell out quickly, especially at weekends.',
        'A seat reservation is optional but recommended on Fridays, Sundays and during holidays.',
        'If the direct train is full or expensive, check connections via Salzburg, which can be cheaper.'
      ],
      when: 'Trains are busiest on Friday and Sunday afternoons and around Christmas markets and public holidays in Germany and Austria. Midweek mornings are usually the cheapest and quietest. Railjets have power sockets, Wi-Fi on most trains and an on-board restaurant.',
      arrivalIntro: 'Vienna\'s main sights are compact and easy to reach from Hauptbahnhof by U1 or tram:',
      arrival: [
        '<strong>St. Stephen\'s Cathedral (Stephansdom)</strong> — at the heart of the old town, a few U1 stops away.',
        '<strong>Schönbrunn Palace</strong> — the former imperial summer residence and its gardens.',
        '<strong>Belvedere</strong> — baroque palaces and Klimt\'s paintings, within walking distance of the station.',
        '<strong>A classic coffee house</strong> — Vienna\'s café culture is a sight in itself.'
      ],
      alt: [
        '<strong>Plane:</strong> a short flight, but with airport transfers and security the train is usually as fast door to door.',
        '<strong>Bus:</strong> cheaper coaches exist but take longer than the Railjet.',
        '<strong>Car:</strong> around 430 km via Salzburg; you need an Austrian motorway vignette.'
      ]
    },

    'paris-london': {
      stations: [
        '<strong>Paris Gare du Nord</strong> is Eurostar\'s Paris station. Departures leave from a dedicated terminal upstairs, where you go through French exit checks and UK border control before boarding. It is served by Metro lines 4 and 5 and RER B, D and E.',
        '<strong>London St Pancras International</strong> is the arrival station, next to King\'s Cross. Six Underground lines meet at King\'s Cross St Pancras, so it is easy to reach most of central London; the British Museum is about a 15–20 minute walk.'
      ],
      times: 'Eurostar trains take about 2h 15m–2h 30m, with frequent departures from early morning to evening. Because of the passport and security checks, Eurostar asks passengers to arrive well before departure, and the check-in gates close shortly before the train leaves. Remember that London is one hour behind Paris.',
      ticketsIntro: 'Eurostar runs the only direct trains through the Channel Tunnel. The fare depends on the class and how early you book:',
      tickets: [
        ['Eurostar Standard', 'Standard seat', 'The cheapest option; early fares are limited and sell out first.'],
        ['Eurostar Plus', 'Roomier seat and a light meal on board', 'A mid-range upgrade with more flexibility.'],
        ['Eurostar Premier', 'Business class with lounge access', 'The most flexible and the most expensive.']
      ],
      ticketTips: [
        'Prices rise as the train fills, so book as early as you can, especially for weekends and school holidays.',
        'You need a valid passport; check whether you need a UK Electronic Travel Authorisation (ETA) before you travel.',
        'Luggage allowance is generous compared with flying, but you must carry your own bags on board.'
      ],
      when: 'Friday evenings, Sunday afternoons and French and UK school holidays are the busiest and most expensive times. Midweek trains in the middle of the day are usually the cheapest. Allow extra time at Gare du Nord in summer and around holidays, when queues at the checks are longer.',
      arrivalIntro: 'St Pancras puts you in a well-connected part of London. Easy first stops:',
      arrival: [
        '<strong>British Museum</strong> — free entry, about a 15–20 minute walk from the station.',
        '<strong>King\'s Cross and Coal Drops Yard</strong> — restaurants and shops right next to the station.',
        '<strong>The South Bank and Westminster</strong> — reachable in a few Underground stops.',
        '<strong>Covent Garden and the West End</strong> — theatres, markets and restaurants.'
      ],
      alt: [
        '<strong>Plane:</strong> the flight is short, but with airport transfers, check-in and security the train is usually faster city centre to city centre.',
        '<strong>Bus:</strong> coaches cross by ferry or the tunnel; they are cheaper but take many hours longer.',
        '<strong>Car:</strong> you would need the Channel Tunnel car shuttle or a ferry, plus driving on both sides.'
      ]
    }
  }
};
