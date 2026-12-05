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

## Ajustes finales del 6 de diciembre de 2026

### 1. Miami en chino y recuento final
- El modelo rechazaba "迈阿密3天" ("fuera de cobertura") aunque el prompt no lo decía. Se agregó al prompt del servidor (`city-plan.js`, regla 7) que Europa, Japón, China y EE. UU. son destinos válidos. El despliegue limpió además el rechazo que el servidor recuerda una hora.
- Plan generado con 3 zonas: 南海滩 (South Beach), 布里克尔 (Brickell) y 椰林 (Coconut Grove).
- Resultado: 27 planes en los 8 idiomas, 224 páginas (27 planes + 1 índice por idioma, por 8 idiomas). `sitemap.xml` tiene 224 URLs de itinerarios y `sitemap-zh.xml` 28.
- El panel del agente de indexación muestra "Itinerarios (nuevos): 224 total, 0 enviadas, 224 restan".

### 2. Enlace en el pie de página: las 17 páginas restantes
- Eran 17 páginas sin `<footer>`: 8 redirecciones (`blog-klook-vs-trainline` en 4 idiomas y `rutas/naples-rome` en 4 idiomas), 8 páginas reales de la ruleta `/hoy/` (una por idioma) y `404.html`.
- Las 8 redirecciones se omiten a propósito: son archivos de 400 a 700 bytes que redirigen al instante y no muestran contenido.
- A las 9 páginas con contenido se les agregó una línea con el enlace "Itinerarios" en su idioma, antes de `</body>`. Cobertura: todas las páginas con contenido del sitio (6.762 de 6.770; las 8 restantes son las redirecciones).

### 3. Datos estructurados de `/rutas/` y conjuntos de datos
- Auditoría de las plantillas de `/rutas/`: 6.236 páginas, 6.232 bloques JSON-LD, 0 errores de sintaxis. Tipos presentes: FAQPage, BreadcrumbList, Article con ImageObject, TrainTrip, TrainStation, PostalAddress, Organization y VideoObject (20 páginas). Se comprobaron las propiedades requeridas y recomendadas por Google de cada tipo: no falta ninguna.
- Auditoría de los 56 `Dataset` del resto del sitio: `license` (URL), `spatialCoverage`, `temporalCoverage` y `contentUrl` correctos en todos. La causa de las advertencias eran las 8 páginas `last-train-europe` (una por idioma), que no declaraban `distribution`.
- Corrección: se agregó `distribution` con los 6 CSV que ya existen en `assets/data/` (Suiza, Austria, Suecia, Finlandia, Noruega y España, formato text/csv) y `inLanguage`. No se inventó ningún dato.
- Errores de texto corregidos en `spatialCoverage`: "Finlandiaia" y "Finlandiaiaia" (italiano, en el dato estructurado y en el texto visible) pasan a "Finlandia", y "Finlandee" (francés, en ambos sitios) pasa a "Finlande". La página en español tenía los países en inglés y ahora usa Suiza, Austria, Suecia, Finlandia, Noruega y España.

### 4. Verificación
- 224 archivos HTML de itinerarios, 0 emojis, JSON-LD válido en todos.
- Comprobación en producción tras el despliegue: ver el informe de la sesión.

## Archivos modificados en esta tanda
- `scripts/add-itinerary-links.js` (soporta páginas sin `<footer>`), `llms.txt` sin cambios, `sitemap*.xml`, `scripts/data/itinerarios.json`, `itinerarios/**`.
- `last-train-europe/index.html` y sus 7 versiones por idioma (`es/ultimo-tren-europa`, `fr/`, `it/`, `de/`, `pt/`, `ja/`, `zh/`).
- 9 páginas con la línea de enlace nueva: `404.html` y las 8 de `/hoy/`.
- Servidor `glosx-backend`: `city-plan.js` (regla 7 del prompt).
