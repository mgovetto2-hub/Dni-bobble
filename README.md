# DNI BOBBLE V46.0 — ENEMY ANIMATION REBIRTH

Primera etapa de ampliación de animaciones de enemigos.

## Cambios
- Los cuatro enemigos normales (type0 a type3) pasan de cuatro a ocho fotogramas.
- Se incorporan 32 sprites nuevos/renovados, con fondo eliminado y lienzo uniforme de 128x128 RGBA.
- El motor carga ocho imágenes por tipo y selecciona frames distintos para caminar, reposo, persecución y ataque.
- Los tamaños de dibujo se unifican para reducir cambios bruscos de escala.
- El Service Worker precarga los 32 sprites de enemigos.
- Se mantienen los sprites del Agente Clásico, Especialista, enemigos especiales y jefes.

## Mapeo
- type0: Colado
- type1: Corredor
- type2: Saltarín
- type3: Gestor

## Instalación incremental
Reemplazar `game.js`, `index.html`, `sw.js`, `version.json`, `README.md`.
Dentro de `enemy_frames/`, reemplazar `type0_0.png` a `type3_3.png` y agregar `type0_4.png` a `type3_7.png`.
Conservar el resto de la carpeta `enemy_frames/` y todas las demás carpetas.

## Validación
Sprites 128x128 RGBA, 32 archivos verificados; JavaScript y Service Worker validados con node --check; ZIP íntegro. Prueba visual Android pendiente.
