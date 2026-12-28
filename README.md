# DNI BOBBLE V45.0 — ANIMATION RESTORATION

## Cambios
- Se abandona el experimento de 24 frames.
- Agente Clásico: 8 frames por ciclo (idle, carrera, salto, lanzamiento DNI), 32 sprites existentes reutilizados.
- Agente Especialista: 8 frames nuevos por ciclo, 32 sprites en total.
- El salto usa la velocidad vertical para recorrer los ocho fotogramas durante ascenso y descenso.
- Se mantiene la física y la lógica de combate de la base estable V44.1.

## Instalación incremental
Reemplazar `game.js`, `sw.js`, `version.json`, `README.md` e `index.html`.
Agregar/reemplazar `specialist_frames/idle_0.png` a `idle_7.png`, `walk_0.png` a `walk_7.png`, `jump_0.png` a `jump_7.png` y `throw_0.png` a `throw_7.png`.
Conservar el resto de recursos.

## Validación
Sintaxis JavaScript y Service Worker; dimensiones y transparencia de los 32 sprites; integridad ZIP. No se ha realizado prueba en dispositivo Android.
