# Game configuration

Configuration is stored in `useGamePrototypeRuntime` (`GamePrototypeRuntimeConfig`).

| Setting | Requires regeneration |
| --- | --- |
| Seed, world width/depth, primary biome | Yes (`Generate world`) |
| Destination tile | Yes (fixed offset in constants today) |
| Grid visibility | Planned (scene store; not wired in GAME.01) |

Defaults: `GAME_PROTOTYPE_DEFAULT_CONFIG` — 100×100 m forest with valley/mountain regions, seed `42001`.