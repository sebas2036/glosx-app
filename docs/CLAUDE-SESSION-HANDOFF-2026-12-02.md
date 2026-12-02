# Handoff y Registro de Cambios — `glosx.app` (2026-12-02)

## 1. Manifiesto Agéntico ARD (`/.well-known/ard.json`) — Validado 4/4 en PageSpeed Insights
- **Archivo creado:** `.well-known/ard.json` siguiendo el esquema oficial de Agent Resource Discovery (`entries` con `urn:air:glosx.app:webmcp:plan-train-itinerary`, `displayName`, `type`, `representativeQueries` y `data.tools`), incluyendo `"United States"` en el `enum` de regiones soportadas.
- **Compatibilidad:** Se conservó `.well-known/ai-catalog.json` para clientes heredados.
- **Actualización de `llms.txt`:** Se actualizó la referencia WebMCP hacia `https://glosx.app/.well-known/ard.json`.
- **Resultado:** La auditoría de *Navegación agéntica* en PageSpeed Insights / Lighthouse subió de **3/4** a **4/4 (verde)** tanto en Ordenador como en Móvil.

## 2. Enlazado Interno Estratégico para Rutas de Japón (Shinkansen / Yakumo)
Con base en los datos de palabras clave orgánicas de Ahrefs (búsquedas de alto volumen posicionadas entre los puestos 4 y 10 en japonés), se agregaron 4 enlaces internos directos en las guías principales de Japón:
- **`blog-japan-train-guide.html` (EN):**
  - `/rutas/okayama-fukuyama/`
  - `/rutas/nagoya-maibara/`
  - `/rutas/morioka-akita/`
  - `/rutas/okayama-yonago/`
- **`ja/blog-japan-train-guide.html` (JA):**
  - `/rutas/okayama-fukuyama/ja/` (岡山駅 → 福山駅（新幹線）)
  - `/rutas/nagoya-maibara/ja/` (名古屋 → 米原（新幹線）)
  - `/rutas/morioka-akita/ja/` (盛岡駅 → 秋田駅（新幹線）)
  - `/rutas/okayama-yonago/ja/` (岡山駅 → 米子駅（やくも）)

## 3. Publicación de Dataset Oficial de Estados Unidos (Zenodo + Kaggle) y Puentes de Autoridad
- **Dataset generado (`train-times-usa.csv` — 1,728 filas):** Compilado desde feeds oficiales GTFS de diciembre 2026 (**Amtrak**, **Brightline** y **Gold Runner / San Joaquins**) con columnas de estaciones oficiales, horarios de primer/último tren, frecuencia diaria, duración mínima, servicios y URLs de referencia hacia `https://glosx.app/rutas/<slug>/` y `https://glosx.app/usa-trains/`.
- **Zenodo (DOI permanente):** Publicado bajo licencia CC BY 4.0 con DOI **`10.5281/zenodo.24755716`** (`https://doi.org/10.5281/zenodo.24755716`).
- **Kaggle (Backlink DR 90):** Publicado como dataset público en `https://www.kaggle.com/datasets/sebastianjasinsky/1-us-intercity-train-timetables-2026`.
- **Conexión en el repositorio y sitio web:**
  - **`usa-trains/index.html`:** Añadida sección *"Open-Data Dataset & Citation"* enlazando a `https://doi.org/10.5281/zenodo.24755716`.
  - **`llms.txt`:** Añadida entrada del dataset de EE. UU. y su DOI (`https://doi.org/10.5281/zenodo.24755716`) en la sección *Open-Data Timetables & Official Showcases*.
  - **`README.md` (raíz de `sebas2036/glosx-app`):** Creado y sincronizado en `main` (commit `5473ac54e3`) enlazando `https://glosx.app/`, `https://glosx.app/rutas/`, `https://glosx.app/.well-known/ard.json`, `https://glosx.app/llms.txt`, el Showcase oficial de Suiza (`https://data.opentransportdata.swiss/en/showcase/wow-train`), ambos DOIs de Zenodo (`https://doi.org/10.5281/zenodo.23827431` y `https://doi.org/10.5281/zenodo.24755716`) y ambos datasets de Kaggle.
  - **`docs/ARD-MANIFEST-UPDATE-2026-12-02.md`:** Documentación técnica guardada en el repositorio.

## 4. Indexación y Seguimiento Pendiente
- **Google Search Console:** Solicitada manualmente la reindexación de:
  1. `https://glosx.app/usa-trains/`
  2. `https://glosx.app/blog-japan-train-guide.html`
  3. `https://glosx.app/ja/blog-japan-train-guide.html`
- **Próximos pasos sugeridos para Claude:**
  - No sobrescribir `README.md`, `llms.txt`, `usa-trains/index.html`, `blog-japan-train-guide.html`, `ja/blog-japan-train-guide.html` ni `.well-known/ard.json` sin conservar estas adiciones.
  - Si se generan nuevos lotes de rutas o scripts de actualización de `usa-trains/`, mantener el bloque `<h2>Open-Data Dataset &amp; Citation</h2>` al final de `<main>`.

## 5. Dataset Oficial de China (Zenodo) y Enlazado
- **Dataset generado (`train-times-china.csv` — 167 corredores):** Extraído desde `china-trains/index.html` con estaciones principales, tiempos más rápidos y categorías de tren (`G`, `D`, `C`).
- **Zenodo (DOI permanente):** Publicado bajo licencia CC BY 4.0 con DOI **`10.5281/zenodo.24758100`** (`https://doi.org/10.5281/zenodo.24758100`).
- **Conexión en el repositorio y sitio web:**
  - **`china-trains/index.html`:** Añadida sección *"Open-Data Dataset & Citation"* al final de `<main>` enlazando a `https://doi.org/10.5281/zenodo.24758100`.
  - **`llms.txt` y `README.md`:** Añadido el dataset de China y su DOI oficial.

## 6. Dataset Oficial de Japón (Zenodo) y Aclaración de Cobertura Europea (30 Países)
- **Dataset generado (`train-times-japan.csv` — 196 corredores):** Compilado desde `scripts/japan-pairs-data.json` y `scripts/japan-cities-meta.js` con regiones, tiempos mínimos en minutos, categoría (`Shinkansen` / `Limited Express`) y nombres de servicios (`Nozomi`, `Hikari`, `Hayabusa`, `Komachi`, `Haruka`, `Narita Express`, `Yakumo`, etc.).
- **Zenodo (DOI permanente):** Publicado bajo licencia CC BY 4.0 con DOI **`10.5281/zenodo.24758440`** (`https://doi.org/10.5281/zenodo.24758440`).
- **Aclaración de cobertura europea:** Actualizados `README.md` y `llms.txt` para reflejar explícitamente la cobertura de **30 países en Europa** (indicando que `10.5281/zenodo.23827431` corresponde al subconjunto GTFS abierto de 6 países).
- **Protección adicional para Claude:** Al regenerar `china-trains/index.html`, conservar el bloque `<h2>Open-Data Dataset &amp; Citation</h2>` al final de `<main>`.

## 7. Publicación en Kaggle de China y Japón
- **Kaggle (China):** [https://www.kaggle.com/datasets/sebastianjasinsky/china-high-speed-rail-timetables-2026](https://www.kaggle.com/datasets/sebastianjasinsky/china-high-speed-rail-timetables-2026)
- **Kaggle (Japón):** [https://www.kaggle.com/datasets/sebastianjasinsky/japan-shinkansen-and-limited-express-timetables-2026](https://www.kaggle.com/datasets/sebastianjasinsky/japan-shinkansen-and-limited-express-timetables-2026)
- **Estado final del ecosistema de datos abiertos:** Los 4 bloques regionales de `glosx.app` (Europa — 6-Country GTFS Subset, Estados Unidos, China y Japón) cuentan con su respectivo DOI en Zenodo y su dataset público en Kaggle enlazados desde `README.md`.

## 8. Enlazado Interno Directo por País desde Portada (`index.html` y `es/index.html`)
- **Commit `0052d10f52`:** Añadido un bloque `<div class="footer-links" aria-label="Trains by country">` en el pie de `index.html` y `es/index.html` con 13 enlaces directos hacia los hubs de cada país (`/swiss-trains/`, `/france-trains/`, `/germany-trains/`, `/italy-trains/`, `/spain-trains/` y `/horarios-trenes-espana/`, `/austria-trains/`, `/benelux-trains/`, `/norway-trains/`, `/sweden-trains/`, `/finland-trains/`, `/blog-japan-train-guide.html` y `/blog-blogs-viajar-tren-japon.html`, `/china-trains/`, `/usa-trains/`).
- **Protección para Claude:** Conservar ambos bloques `.footer-links` en el `<footer>` de `index.html` y `es/index.html` al editar las portadas.

## 9. Limpieza Visual en `rutas/index.html` y Nuevo Hub en Español `es/china-trains/`
- **Limpieza de `rutas/index.html` (Commit `4bfb7f42ca`):** Eliminados los 323 recuadros redundantes `<a class="ri-es" ...>ES</a>` debajo de cada tarjeta de ruta, dejando una grilla limpia de una sola tarjeta por ruta (el índice en español vive en `es/rutas/index.html`).
- **Nuevo hub en español `es/china-trains/index.html` (Commit `79af797ef1`):** Creada la guía pilar de trenes en China en español con los 167 corredores de alta velocidad enlazados a `/rutas/<slug>/es/`, estaciones principales, FAQ y cita al DOI `10.5281/zenodo.24758100`.
- **Conexión `hreflang` y enlaces internos:** Añadido `hreflang="es"` recíproco entre `/china-trains/` y `/es/china-trains/`, y actualizados `es/index.html` y `es/rutas/index.html` para apuntar directamente a `/es/china-trains/` y `/es/usa-trains/`.
- **Protección para Claude:** No regenerar recuadros `.ri-es` en `rutas/index.html` y conservar `es/china-trains/index.html` y los enlaces en español de `es/index.html`.
