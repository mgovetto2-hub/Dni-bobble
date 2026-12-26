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
