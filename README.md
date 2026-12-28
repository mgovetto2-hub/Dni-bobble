# DNI BOBBLE V47.0 — SPECIAL ENEMY ANIMATION

Renovación de los tres enemigos especiales:
- Dividido: 8 frames.
- Perseguidor: 8 frames.
- Escolta: 8 frames.

Se actualizó la carga y selección de frames para utilizar ocho imágenes por ciclo. Se conservan los cuatro enemigos normales de V46.0 y los agentes de V45.4. Los sprites mantienen lienzo 128x128 RGBA y escala visual normalizada.

Instalación incremental:
Reemplazar game.js, index.html, sw.js, version.json y README.md.
En enemy_frames reemplazar dividido_0.png a dividido_3.png, perseguidor_0.png a perseguidor_3.png, escolta_0.png a escolta_3.png; agregar los frames _4 a _7 para cada uno.
Conservar el resto de enemy_frames y las demás carpetas.

Validación: sintaxis JS/SW, sprites 128x128 RGBA e integridad ZIP. Prueba visual Android pendiente.
