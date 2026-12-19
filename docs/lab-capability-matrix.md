# Lab capability matrix (36 scenarios)

Baseline: `4101b69`. Player attributes + map sizing: `3a358ac`+ (see latest `main`).

| Capability | Scenarios | Module(s) | Runnable | Manual | Limitations |
|------------|-----------|-----------|----------|--------|-------------|
| Player roll / endurance | flat rolling, rapid turns, friction strips | `player` | yes | partial | Rapid-input pending no longer dropped during blocked rolls |
| Jump / gaps / stairs | gap, jumping-steps | `player`, `voxel` | yes | prior pass | — |
| Gravity / void | ledge, void-recovery, gravity zones | `player`, `gameplay` | yes | pending ext | Tile-based gravity zones |
| Swim / currents | water-swim, water currents | `player`, `voxel` | yes | pending ext | Current from block `gameplay.current` |
| Hazards / death | hazards course, falling hazards | `gameplay` | yes | pending | Lethal health → `player.death` + respawn |
| Objectives | destination, challenge | `gameplay` | yes | pending | — |
| Session lifecycle | lifecycle-session-replace | `world`, `lab` | yes | pending | Install after publish |
| Block place / break | place platform, excavation, bridge, trail, edit | `interactions`, `world` | yes | pending | E break/use, F place wood |
| Push crates | push-pull | `interactions` | yes | pending | One tile per push |
| Switches / doors / plates | switches-doors, pressure plates | `gameplay` entities | yes | pending | Voxel door toggle |
| Collectibles / resources | collectibles, challenge | `resources`, `gameplay` | yes | pending | Minimal counter store |
| Moving surfaces | platforms, elevator | `gameplay` entities | yes | pending | Kinematic approx |
| Chunk streaming | chunk streaming, million storage | `world` chunk window | yes | pending | Horizontal radius |
| World persist | edit persistence | `world` serialize API | yes | pending | JSON session document |
| Pathfinding entity | entities-pathfinding | — | yes | pending | Visual waypoint only (no mesh entity yet) |
| Cave traverse | cave | `voxel` columns | yes | pending | — |
| GPU metrics | performance HUD | `scene`, `@workspace/three` | yes | pending | `EXT_disjoint_timer_query`; null if unsupported |
| Gamepad | input-gamepad | `player` | yes | **blocked_hardware** | — |

## Count reconciliation

- **36** registry entries = **15** baseline mechanics + **21** expansion scenarios (includes `lifecycle-session-replace` as the dedicated session-stress scenario).
- Previous report listed **15 verified + 1 blocked_hardware** because the registry array held **15** IDs while marketing copy said “16”; the missing slot is now `lifecycle-session-replace` (not a duplicate of flat endurance).

## Map Manager boundary

Minimap fills its square container via `ResizeObserver` + `mapPixelsPerTileForBoxSize` (`modules/map`). Coverage **20²** / **40²** toggles in `MapViewportOverlay`. Gameplay markers remain data-only (`DESTINATION`, `CHECKPOINT`, etc.).

## Player attributes (post-`3a358ac`)

| Capability | Module(s) | Runnable | Manual | Notes |
|------------|-----------|----------|--------|-------|
| HP / EP / MP pools + HUD | `gameplay` | yes | verified | `GameplayPlayerHud` + inspector |
| Jump EP gate | `player`, `gameplay` | yes | verified | Commit on jump start; roll free |
| Status effects (core) | `gameplay` | yes | partial | Registry: exhausted, slowed, regen ticks |
| Secondary properties → tuning | `gameplay`, `player` | yes | partial | `gameplayApplyPlayerTuningFromAttributes` |
| Session reset policies | `gameplay`, `lab` | yes | partial | Lab full reset; world replace keeps XP/SP/elements |
| Player state document v1 | `gameplay` | yes | not persisted | Serialize/restore API only (no cloud) |