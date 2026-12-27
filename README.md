# DNI BOBBLE V33.0 — CHARACTER ART REBORN

## Objetivo de esta entrega
Primera integración de arte de personaje redibujado directamente en el motor del juego. Se reemplazaron los 16 fotogramas del Agente Clásico por una secuencia ilustrada nueva y consistente.

## Integración
- `agent_frames/frame_0.png` a `agent_frames/frame_15.png`: nuevos sprites RGBA del Agente Clásico.
- `game.js`: carga de los sprites renovados y versión 33.0.
- `index.html`: etiqueta visible y referencias de versión actualizadas.
- `sw.js`: caché 33.0 y precarga de los sprites del agente.
- `version.json`: metadatos 33.0.

## Estados conectados
- 0–3: espera.
- 4–7: carrera.
- 8–11: salto, caída y aterrizaje.
- 12–15: lanzamiento de DNI.

## Alcance
Esta fase renueva realmente el Agente Clásico. El Agente Especialista, enemigos, jefes y fondos conservan sus recursos actuales; se renovarán en entregas posteriores para mantener consistencia y evitar sustituirlos por arte no integrado.

## Instalación
Reemplazar los seis archivos indicados en el paquete incremental y los 16 PNG dentro de `agent_frames/`. No eliminar ni reemplazar otras carpetas.
