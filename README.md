# DNI BOBBLE V44.1 — ANIMATION HOTFIX

## Motivo
Se retira la integración defectuosa de 24 frames de V44.0. Los recortes de las hojas de sprites no correspondían a la cuadrícula real y producían poses partidas/incompatibles.

## Corrección
- Se restaura el sistema de animación estable de V43.0.
- Se restaura el conjunto de sprites que se veía correctamente en V43.0.
- Se actualiza versión y caché a 44.1 para evitar reutilizar recursos defectuosos de V44.0.

## Instalación
Reemplazar `game.js`, `index.html`, `sw.js`, `version.json` y `README.md`.
No se agregan carpetas ni sprites. Mantener los recursos del proyecto V43.0.

## Estado de pruebas
Integridad de archivos y paquetes comprobada. La animación debe verificarse en el teléfono después de publicar/actualizar; no se declara prueba real de dispositivo.
