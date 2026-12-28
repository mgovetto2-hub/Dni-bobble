# DNI BOBBLE V49.0 — JEFE 1: DIRECTOR DEL REGISTRO

Primera entrega individual del rediseño de jefes (Stage 5).

- 7 ciclos independientes de 8 frames: idle, walk, attack (expedientes), barrier, stamp, damage y defeat.
- Sprites normalizados en lienzo 192x192 RGBA, con escala y línea de apoyo constantes.
- Tres patrones del Director: abanico de expedientes; sello en el suelo con aviso; barrera/ataque de zona con aviso.
- Los patrones de zona anuncian su posición antes del impacto.
- Se eliminó el halo genérico de ataque del Director para evitar efectos visuales sin colisión correspondiente.
- Los otros cuatro jefes conservan su comportamiento y recursos actuales.

Instalación incremental sobre V48.0: reemplazar game.js, index.html, sw.js, version.json y README.md. En boss_frames agregar/reemplazar boss1_idle_0..7.png, boss1_walk_0..7.png, boss1_attack_0..7.png, boss1_barrier_0..7.png, boss1_stamp_0..7.png, boss1_damage_0..7.png y boss1_defeat_0..7.png. Conservar el resto de boss_frames y todas las demás carpetas.

Validación: sintaxis JS/SW, 56 sprites 192x192 RGBA e integridad ZIP. La prueba de juego en Android queda pendiente.
