# Game roadmap

**GAME.01 (this branch):** Integrated Lab prototype, merged abilities + environment managers, shared publish path.

**Next toward `apps/game`:**

1. Extract `GameplayViewportShell` shared by Lab and Game (map + interactions + HUD).
2. Wire Game home to `gamePrototypePublishSession` or level presets without Lab routes.
3. Expand configuration import/export JSON and live movement tuning.
4. Reduce 100×100 generation cost (incremental load UI on Play).
5. Full manual verification matrix signed off.