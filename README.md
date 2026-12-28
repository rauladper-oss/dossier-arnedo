# Dossier operativo empresas Arnedo

Aplicación web abierta con fichas de riesgo de empresas de Arnedo (La Rioja) para intervención de bomberos: semáforo de riesgo, rutas desde el parque, croquis catastral, materiales y cómo neutralizarlos, propagación y checklist de revisión física.

- Funciona sin conexión una vez abierta (se puede instalar: menú del navegador → «Añadir a pantalla de inicio»).
- El checklist y las fotos se guardan solo en cada móvil; «Enviar informe» los comparte por WhatsApp o correo.
- Borrador operativo: validar con los procedimientos del CEIS-Rioja.

## Cómo está montada (28 dic 2026)

- `index.html`: inicio, fichas, viento y zonas, y croquis de empresas, colegios y mayores. Lee `datos.json` y `croquis-1..8.json`.
- `empresas.html`: la app anterior de empresas (con `app.js`, `data.js`…). Pone revisión, planos, guía y foto aérea.
- `centros.html`: copia de la app de colegios y mayores. Pone sus revisiones y su guía.
- `datos.json` y los croquis se generan a partir de `data.js`, `croquis.json` y la app de centros con los guiones de `tools/nueva` (guardados tal como se usaron; las rutas de carpeta hay que ajustarlas). **Si cambian los datos o los croquis, hay que volver a generarlos.**
- Al publicar cambios, sube el número de versión de `sw.js`.
- La versión anterior completa está en el historial de git.

- `mas.js` (28 dic 2026): empresas añadidas de los demás pueblos. Sale de `tools/ampliacion/lista.py`; los croquis vienen del Catastro.
