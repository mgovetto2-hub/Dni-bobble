# DNI BOBBLE v7.0 — PWA arcade

Juego arcade de plataformas para navegador, instalable como PWA y preparado para GitHub Pages.

## Controles
- Mover: flechas izquierda/derecha o A/D
- Saltar: espacio, flecha arriba o W
- Lanzar DNI: Z
- Poder especial Pasaporte: X (se carga capturando enemigos)
- Pausa: botón PAUSA o Escape

En móvil aparecen controles táctiles debajo de la pantalla.

## Publicar gratis en GitHub Pages
1. Creá un repositorio nuevo, por ejemplo `dni-bobble`.
2. Subí **todos los archivos y carpetas** de esta carpeta a la raíz del repositorio.
3. Entrá a **Settings → Pages**.
4. En **Build and deployment**, elegí `Deploy from a branch`.
5. Elegí `main` y `/ (root)` y guardá.
6. Esperá la publicación. La dirección será `https://TU-USUARIO.github.io/dni-bobble/`.

## Actualizar
Cuando modifiques archivos, subilos al mismo repositorio. El service worker cachea la app para jugar offline; si actualizás el juego, se actualizará la versión de caché.

## Archivos
- `index.html`: pantalla y estructura PWA
- `style.css`: interfaz y controles adaptables
- `game.js`: motor Canvas, niveles, enemigos, poderes y puntuación
- `manifest.webmanifest`: instalación
- `sw.js`: caché offline
- `icon.svg`: icono
