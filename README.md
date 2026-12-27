# DNI BOBBLE V32.0 · MEGA ARCADE EVOLUTION

Actualización visual acumulativa construida sobre V27.0. Conserva la campaña, controles, físicas, IA, jefes, progresión y recursos existentes, e incorpora una capa coordinada de presentación arcade.

## Alcance visual
1. Personajes: conserva sprites y estados actuales; añade tratamiento visual de escena y lectura de movimiento.
2. Enemigos: conserva identidades y animaciones existentes; mejora su integración con la escena.
3. Jefes: halos, lectura de presencia y énfasis visual durante ataques.
4. Movimiento: mantiene las físicas probadas y las transiciones actuales.
5. Mundos: color grading, capas de siluetas, parallax decorativo y partículas ambientales.
6. Plataformas: líneas de luz y reflejos de borde.
7. Proyectiles: conserva estelas y estilos de DNI/Pasaporte existentes.
8. Captura: conserva burbujas, impactos y reacciones existentes.
9. Power-ups: halos y pulsos decorativos alrededor de recompensas.
10. Partículas: ambiente, destellos y efectos existentes integrados con el nuevo tratamiento.
11. HUD: contraste y jerarquía reforzados.
12. Pantallas: transiciones y paneles existentes con acabado más profundo.
13. Tipografía/color: paletas diferenciadas por mundo y mejor lectura.
14. Audio: conserva el sistema de audio sintetizado ya existente.
15. Rendimiento: no agrega dependencias externas ni librerías; mantiene Canvas y PWA offline.

## Instalación incremental
Reemplazar `game.js`, `style.css`, `sw.js`, `version.json` y `README.md`. No hay carpetas ni imágenes nuevas. Mantener todos los demás recursos y carpetas existentes.

## Nota honesta
Esta versión no reemplaza todavía los spritesheets por nuevos ciclos ilustrados frame a frame ni crea cinco fondos nuevos desde cero. Es una gran actualización integrada de presentación sobre los recursos actuales; la renovación de arte de personajes requiere sprites individuales recortados, revisados y conectados por estado.
