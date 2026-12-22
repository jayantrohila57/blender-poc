# Game architecture

> Historical application notes: Standalone Lab and Library apps were removed on 2026-12-22. Their reusable modules, registries and asset definitions are retained; the former app routes are not active.

Production gameplay logic lives in `modules/*`. Apps compose only:

- **`apps/lab`** — Game Prototype, scenarios, diagnostics (`modules/game-prototype`, `modules/lab`).
- **`apps/game`** — Future thin shell consuming the same runtime (unchanged in GAME.01).
- **`apps/library`** — Asset catalogue only.

Lab must not be imported from shared game modules. `modules/game-prototype` publishes worlds and installs gameplay; it depends on `environment`, `world`, `gameplay`, and `voxel`, not on `modules/lab`.