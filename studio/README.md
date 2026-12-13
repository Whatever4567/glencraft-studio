# Glencraft Studio

Open index.html (live: https://whatever4567.github.io/glencraft-studio/). No game runs here - it's a workshop for looking at, re-skinning, sculpting and painting every model and texture from Glencraft.

- studio/catalog.js - every player, character, animal, monster, classic mob and weapon, each with its own textures and looks.
- studio/catalog-blocks.js - every block and plant, with all the texture versions the game has for it (generated).
- studio/classic.js - the game's own code-built mobs (sheep, haggis, zombie, skeleton, treeman, spider, turf puffer, duck, creeper), copied from game.html.
- studio/tex/ - the textures that were packed inside game.html, saved as normal pictures. studio/thumbs/ - small previews.
- studio/app.js - the studio itself (three.js r128 in studio/vendor/, model loader from assets/models/lib.js).

Your own skins are saved in the browser on your device (IndexedDB), so they stay there between visits.
