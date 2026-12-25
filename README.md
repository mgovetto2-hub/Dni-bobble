# DNI BOBBLE V10.3 – Jugabilidad equilibrada

PWA arcade offline para GitHub Pages. Reemplaza los archivos de la versión anterior por el contenido de esta carpeta.

## Mejoras de jugabilidad
- Física de plataforma con aceleración y frenado gradual, salto con buffer y tolerancia de borde (coyote time).
- Plataformas unidireccionales: se atraviesan al saltar desde abajo y se puede bajar con ↓ + salto.
- Los DNI atrapan temporalmente a los ciudadanos en un campo; se pueden eliminar con un segundo DNI o saltando contra el campo.
- Los campos de captura sirven como plataformas temporales.
- Los ciudadanos derrotados se convierten en credenciales coleccionables, no desaparecen sin dejar rastro.
- IA más lenta y espaciada, aparición distribuida y tiempo de entrada sin agresión.
- Solo el Gestor y los jefes disparan; los demás enemigos tienen comportamientos de contacto diferenciados.
- Proyectiles enemigos más lentos y menos frecuentes; daño con invulnerabilidad temporal.
- 25 stages y jefes cada cinco niveles.

## Publicación
Subir el contenido completo de esta carpeta al repositorio GitHub Pages, reemplazando la versión anterior. Cerrar completamente la PWA instalada y volver a abrirla para que el nuevo service worker actualice la caché.

Controles táctiles: cruceta, A (DNI), B (salto), C (Pasaporte), START y PAUSA. Para bajar de una plataforma: mantener ↓ y tocar salto.
