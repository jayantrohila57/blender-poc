# Game verification matrix

> Historical application notes: Standalone Lab and Library apps were removed on 2026-12-22. Their reusable modules, registries and asset definitions are retained; the former app routes are not active.

Manual verification for GAME.01 on Lab port **3001** (`/game-prototype/play`).

| Area | Status | Notes |
| --- | --- | --- |
| Initialization / world generate | Verified | Waits for canvas session via `worldWaitForSessionReady`; 100×100 forest seed `42001` loads (brief main-thread stall expected). |
| Session failure (`no-active-session`) | Fixed | Publish deferred until `SceneWorldRig` attach. |
| Movement / traversal | Partial | Production player + HUD; spawn tile `(0,0)` can start over void — verify grounding on your machine after load settles. |
| Game Preview toggle | Verified | Hides inspector + collapses app sidebar; session preserved; **Exit preview** restores chrome. |
| Pause / resume / restart | Implemented | Ability lifecycle tick gated off when not `playing`/`loading`. |
| Destination completion | Implemented | `reach_tile` objective + completion dialog + restart. |
| Configuration | Verified | Apply, generate, defaults, export (clipboard), import (prompt). |
| Full spawn → destination walkthrough | Pending | Required human playthrough without dev teleport; not completed in automated browser pass. |

Re-verify after changes to `gamePrototypePublishSession`, environment presets, or spawn resolution.