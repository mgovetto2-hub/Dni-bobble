# DNI BOBBLE V45.3 — AGENT FRAMES 8

Se confirma y fija la estructura del Agente Clásico en cuatro ciclos independientes de ocho fotogramas:
- frame_0.png a frame_7.png: reposo.
- frame_8.png a frame_15.png: caminata.
- frame_16.png a frame_23.png: salto.
- frame_24.png a frame_31.png: lanzamiento DNI.

Se hace explícito el cálculo de índice y se limita al rango 0–31. Se actualiza la versión de carga de imágenes para evitar caché antigua. No se reemplazan ni regeneran sprites; se conservan los 32 PNG originales.

Instalación: reemplazar game.js, index.html, sw.js, version.json y README.md. Mantener la carpeta agent_frames completa sin cambios.

Validación: sintaxis JS/SW, existencia de 32 sprites, dimensiones 128x128 RGBA e integridad ZIP. Prueba visual Android pendiente.
