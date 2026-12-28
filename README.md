# DNI BOBBLE V48.0 — HEAVY ENEMY ANIMATION

Renovación de dos enemigos especiales/evolucionados:
- Tanque: 8 frames de movimiento pesado, reposo, ataque y daño.
- Dron: 8 frames de flotación, inclinación, ataque y reacción.
- Se actualizó el motor para cargar ocho imágenes por tipo.
- Escala y línea de apoyo normalizadas en sprites 128x128 RGBA.
- Service Worker precarga los nuevos frames.
- Se conservan todos los demás enemigos, agentes, jefes y fondos de V47.0.

Instalación incremental:
Reemplazar game.js, index.html, sw.js, version.json y README.md.
En enemy_frames reemplazar tank_0.png a tank_3.png y drone_0.png a drone_3.png; agregar tank_4.png a tank_7.png y drone_4.png a drone_7.png.
Conservar el resto de enemy_frames y todas las demás carpetas.

Validación: 16 PNG 128x128 RGBA, sintaxis JS/SW e integridad ZIP. Prueba visual Android pendiente.
