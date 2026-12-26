# DNI BOBBLE V13.1 — Actualizador integrado

## Novedad
- Botón **Actualizar** dentro del juego.
- Comprobación automática al abrir.
- Descubrimiento de nuevas versiones mediante `version.json` y actualización del Service Worker.
- Aviso para instalar la actualización; reinicio controlado al activar la nueva caché.
- La partida no se interrumpe automáticamente: la actualización se aplica al aceptar.

## Publicación
Subir todo el contenido de esta carpeta a la raíz del repositorio GitHub Pages. Mantener todas las carpetas de recursos: `agent_frames/`, `specialist_frames/`, `enemy_frames/`, `boss_frames/`, `boss_worlds/`.

## Uso
Publicá la siguiente versión cambiando `version` en `version.json` y el identificador `CACHE`/`VERSION` en `sw.js`. Actualizá también los nombres de versión visibles y referencias de recursos si corresponde. En el juego, tocar **Actualizar** para buscarla; si el navegador encuentra un Service Worker nuevo, tocar **Actualizar ahora**.

Nota: GitHub Pages no puede cambiar los archivos de una instalación por sí mismo. El dispositivo necesita conexión para descargar una publicación nueva. El sistema conserva el funcionamiento offline con los recursos ya almacenados.
