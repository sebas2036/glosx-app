# Actualización de Manifiesto Agéntico (ARD) — 2026-12-02

## Resumen del cambio
Se migró el manifiesto de descubrimiento de herramientas para agentes de IA al estándar actual **Agent Resource Discovery (ARD)** para resolver la auditoría de *Navegación agéntica* en PageSpeed Insights / Lighthouse.

## Archivos modificados / creados
- **Creado `.well-known/ard.json`**: Nuevo manifiesto estándar con la estructura raíz `"entries"` (`urn:air:glosx.app:webmcp:plan-train-itinerary`), incluyendo `United States` en el `enum` de regiones soportadas y `representativeQueries`.
- **Mantenido `.well-known/ai-catalog.json`**: Conservado por compatibilidad hacia atrás con clientes heredados.
- **Actualizado `llms.txt`**: Se actualizó el enlace de catálogo WebMCP hacia `https://glosx.app`.

## Validación
- **Commit desplegado:** `87ac3628ec` (`main`)
- **PageSpeed Insights (2026-12-02):** Navegación agéntica pasó de **3/4** a **4/4 (verde)** tanto en Ordenador como en Móvil.
