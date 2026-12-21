# Game Prototype (Lab)

Routes (port **3001**):

| Path | Purpose |
| --- | --- |
| `/game-prototype/play` | Viewport, HUD, inspector, pause, Game Preview |
| `/game-prototype/configuration` | Seed, size, biome; generate world |
| `/game-prototype/diagnostics` | Inspector-only view |
| `/game-prototype/documentation` | Doc index |

**Game Preview** collapses the app sidebar and hides the development inspector while keeping the session and HUD active.

Objective: reach the destination tile placed after procedural generation.