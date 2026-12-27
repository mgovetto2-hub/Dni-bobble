# DNI BOBBLE V24.0 – CAOS ARCADE

Actualización integral construida sobre V22.1. Incluye los bloques V23.0 (combate, combos e IA táctica) y V24.0 (escenarios interactivos y eventos ambientales).

## V23.0 – Combate dinámico
- Reacciones encadenadas: cada cuarto enemigo derrotado durante un combo genera una onda de choque que debilita y aturde a enemigos cercanos.
- Puntuación de combo ampliada hasta multiplicador x8.
- Enemigos con separación táctica: intentan flanquear y distribuirse alrededor del jugador en lugar de formar una fila.
- Enemigos a distancia con ataques más frecuentes y presión de grupo.

## V24.0 – Escenarios interactivos
- Plataformas móviles con desplazamiento horizontal y oscilación vertical suave.
- Cintas transportadoras que desplazan al agente cuando está sobre ellas.
- Plataformas frágiles que se agrietan/desaparecen temporalmente después de permanecer sobre ellas y luego se reconstruyen.
- Eventos aleatorios: lluvia de expedientes, plataformas electrificadas, hora pico con refuerzos y cintas en movimiento.
- Avisos visuales y efectos para anticipar eventos.

## Se conserva
- Campaña de 25 stages, cinco mundos y cinco jefes.
- Joystick deslizante, disparos cardinales, salto B y pasaporte C.
- Sistema de vidas, power-ups, logros, mapa, animaciones y reinicio V22.1.

## Publicación
Reemplazar el contenido completo del repositorio GitHub Pages por los archivos de este paquete. El service worker usa caché `dni-bobble-v24.0`.

## Validación
Se validó la sintaxis de JavaScript y Service Worker, el JSON de versión y la integridad del ZIP. La jugabilidad y respuesta táctil deben probarse en un navegador Android real.


## V25.0 – THE FINAL OPERATIVE

- Jefe secreto Expediente Cero: aparece tras derrotar al jefe del stage 25 si el jugador alcanzó un combo máximo de 8 o más durante la campaña.
- Enemigos élite: blindados, regeneradores, volátiles y drones.
- Los enemigos capturados pueden escapar si no se destruye su burbuja a tiempo; los proyectiles enemigos pueden romper capturas.
- Combos encadenados, explosiones de enemigos volátiles y multiplicador de puntos.
- Eventos de supervivencia con refuerzos.
- Armas secundarias temporales: perforante, rebotadora, magnética, ralentizadora, lluvia de DNI e invulnerabilidad.
- Cofres secretos con una pequeña sala de guardianes y recompensas.
- Ajuste moderado de dificultad basado en el rendimiento de la partida.

Publicar reemplazando el contenido completo del repositorio.


## V25.0 – THE FINAL OPERATIVE

- Jefe secreto Expediente Cero: aparece tras derrotar al jefe del stage 25 si el combo máximo de la campaña llegó a 8 o más.
- Enemigos élite: blindados, regeneradores, volátiles y drones voladores.
- Los enemigos capturados pueden escapar si no se destruye su burbuja a tiempo; proyectiles enemigos pueden acortar el tiempo de captura.
- Reacciones encadenadas y explosiones de enemigos volátiles.
- Evento de supervivencia con refuerzos.
- Armas secundarias temporales: DNI perforante, rebotador, imán de recompensas, ralentizador, lluvia de DNI e invulnerabilidad.
- Cofres secretos que abren una sala de guardianes y recompensas.
- Dificultad adaptativa moderada basada en combos y daño recibido.

Publicar reemplazando el contenido completo del repositorio.


## V26.0 – Visual Overhaul
- Iluminación ambiental y partículas flotantes con parallax.
- Estelas de proyectiles con brillo reforzado.
- Pulido visual de HUD, botones, joystick, paneles y menú.
- Se incluye atlas visual de referencia en `visual_assets/character_effects_atlas.png`.
