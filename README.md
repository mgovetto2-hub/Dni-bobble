# DNI BOBBLE V44.0 — 24 FRAME ANIMATION TEST

## Changes
- Both agents now load 24-frame cycles for idle, walk/run, jump and DNI throw.
- 96 frames per agent; 192 frames total.
- Dedicated mode arrays and updated offline precache.
- Sprite frames normalized to 128x128 transparent PNG canvases.

## Install
Replace `game.js`, `index.html`, `sw.js`, `version.json`, `README.md`. Replace the existing `agent_frames/` and `specialist_frames/` animation images with the 24 mode files in this package. Keep all other folders.

## Validation
JS and service worker syntax are checked; ZIP integrity is checked. Real Android / GitHub Pages visual testing is still required.
