# DNI BOBBLE V35.0 — ENEMY ART REBORN

Renovación visual de los siete arquetipos de enemigos animados. Se reemplazaron los cuatro frames de los cuatro enemigos normales y los cuatro frames de los tres enemigos especiales: Colado, Corredor, Saltarín, Gestor, Dividido, Perseguidor y Escolta. Se mantienen las dimensiones de sprites y los nombres de archivo que consume el motor.

## Actualizar desde V34.0

Extraé el ZIP incremental sobre la carpeta publicada y permití reemplazar los archivos existentes. Se reemplazan `game.js`, `index.html`, `sw.js`, `version.json`, `README.md` y los 28 PNG de `enemy_frames/`. No se agregan carpetas nuevas. Conservá el resto de las carpetas y archivos de V34.0 sin cambios.

## Caché

La versión de la app y del service worker se actualizó a 35.0; las rutas de sprites enemigos usan `?v=35.0` para evitar reutilizar imágenes antiguas del navegador.

## Validación

Se validó sintaxis de JavaScript y del service worker, integridad de los ZIP y presencia de los 28 sprites. No se realizó una prueba en dispositivo Android ni una publicación en GitHub Pages.
