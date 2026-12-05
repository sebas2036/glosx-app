# Itinerarios: SEO y búsqueda con IA (GEO)

Registro de cambios del 5 y 6 de diciembre de 2026. Cubre las páginas `/itinerarios/` (índice y 27 planes) en los 8 idiomas.

## Reglas que se respetaron

- Sin datos inventados: no hay precios, puntajes de reseñas, horarios ni tiempos de viaje en estas páginas. Todo sale del plan guardado en el servidor o de las páginas de rutas ya existentes.
- Sin emojis en textos, títulos, etiquetas, tablas ni metadatos.
- Enlaces de afiliado intactos: Booking, GetYourGuide y los esenciales (Kiwitaxi, Yesim, Tiqets, Radical Storage) pasan por el proxy `voxa-production-dc15.up.railway.app/affiliate/*`, con el marcador de siempre y una etiqueta `sub` por página.
- Todo está escrito en el HTML inicial (páginas estáticas, sin JavaScript de cliente).

## Cómo se genera

1. El servidor `glosx-backend` precalienta los planes populares en los 8 idiomas (`city-plan.js`, tabla de ciudades con su nombre en cada idioma).
2. `GET /api/plan-export` entrega los planes guardados (solo lectura, no usa IA).
3. `scripts/generate-itineraries.js` genera las páginas y regenera las entradas del sitemap.
4. `scripts/add-itinerary-links.js` agrega el enlace del pie y el puente desde las rutas de tren.
5. `python3 scripts/split-sitemaps.py` reparte `sitemap.xml` por idioma.

Orden para repetirlo: generar, enlazar, repartir sitemaps. Los dos primeros son idempotentes.

## Qué lleva cada página de plan

- Resumen citable debajo del `<h1>` (clase `it-tldr`), armado con los datos reales del plan: tema de cada día, barrios recomendados para dormir y cantidad de rutas de tren de glosx que llegan o salen de la ciudad.
- Encabezados `<h2>` en forma de pregunta, traducidos a cada idioma:
  - mejor ruta para ver la ciudad en N días;
  - en qué barrio dormir según el itinerario;
  - cómo llegar en tren desde otras ciudades (solo si hay rutas reales).
- Tabla `<table>` con Día, Zona principal, Atracción clave y Barrio recomendado para dormir. La zona es el tema del día; la atracción es la primera actividad reservable (o la primera del día); el barrio es el que el día menciona y, si no menciona ninguno, se listan los tres recomendados. No se asigna un barrio por día de forma arbitraria.
- Sección de rutas de tren reales (páginas `/rutas/` que parten o llegan a la ciudad), con el título de cada ruta en el idioma de la página.
- Datos estructurados JSON-LD: `Article`, `TouristTrip` (con `provider`, `inLanguage` e `itinerary` como `ItemList` de días y `TouristAttraction` por actividad) y `BreadcrumbList`. Sin `offers`, `price` ni `aggregateRating`.
- `<meta name="robots" content="index, follow">`, `canonical` y `hreflang` cruzado entre los idiomas disponibles, más `x-default`.

## Enlazado interno

- Pie de página: se agregó el enlace "Itinerarios" (en el idioma de cada página) en las páginas del sitio que tienen pie.
- Puente inverso: en las páginas de ruta cuyo destino es una ciudad con itinerario se agrega "Ver itinerario: 3 días en {Ciudad}", discreto, antes del pie.
- Portada: pastilla "Itinerarios por ciudad" bajo el planificador, y enlace "Ver itinerarios populares" dentro de Hoteles y planes.

## Sitemap, llms.txt e indexación

- `sitemap.xml` y `sitemap-<idioma>.xml` incluyen el índice de cada idioma y todos los planes, con `lastmod` del día y `hreflang`.
- `llms.txt` tiene una sección nueva "City Itineraries" con los índices en los 8 idiomas y planes destacados.
- El agente diario de indexación (`scripts/indexacion-diaria.js`) ahora trata las URLs de `/itinerarios/` como primer grupo ("Itinerarios (nuevos)"), antes de EE. UU., China nuevas y el resto.

## Archivos modificados o creados

- `scripts/generate-itineraries.js` (nuevo), `scripts/add-itinerary-links.js` (nuevo), `scripts/data/itinerarios.json` (generado), `scripts/itinerarios-urls.txt` (generado).
- `scripts/indexacion-diaria.js`, `llms.txt`, `sitemap*.xml`, `assets/js/japan.js`, `assets/css/home-redesign.css`.
- `itinerarios/**` (páginas generadas) y los pies de página y rutas que reciben los enlaces.
- Servidor (`glosx-backend`): `city-plan.js`, `server.js`.
