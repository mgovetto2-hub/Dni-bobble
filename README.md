# DNI BOBBLE V45.4 — CLASSIC AGENT ANIMATION FIX

Correcciones del Agente Clásico:
- Los 32 sprites se normalizaron sobre un lienzo de 128x128 con altura visible uniforme, centrado horizontal y línea de pies consistente.
- Se conservan cuatro ciclos independientes de ocho imágenes: reposo (0-7), carrera (8-15), salto (16-23), lanzamiento (24-31).
- El ciclo de lanzamiento ahora dura 0,40 segundos para que los ocho fotogramas puedan verse sin saltar abruptamente.
- Se actualizó la versión de los recursos y caché para evitar sprites antiguos.

Instalación: reemplazar game.js, index.html, sw.js, version.json y README.md; reemplazar los 32 PNG dentro de agent_frames/. Mantener todas las demás carpetas sin cambios.

Validación: dimensiones y transparencia de 32 PNG, sintaxis JS/SW e integridad ZIP. Prueba visual Android pendiente.
