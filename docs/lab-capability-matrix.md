# Lab capability matrix (36 scenarios)

Baseline: `4101b69`. Player attributes: `5ba3c4a+`; scenario profiles + map visuals: latest `main`.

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

Minimap fills its square container via `ResizeObserver` + `mapPixelsPerTileForBoxSize`. **Terrain-edge** styling (not empty-space grid), hazard/water/gap tints, shaped markers, compact **N/E/S/W** cardinals. **Fit** mode frames small playfields (`viewportMode: fit` in map UI prefs). Debug grid/camera/labels off by default (`showDebugOverlays`). Coverage **20²** / **40²** when not in fit mode.

## Scenario attribute profiles (36/36)

Applied on each scenario load via `labScenarioAttributeProfile` → `gameplayApplyScenarioAttributeProfile` (after `lab_deterministic` reset). Defaults unchanged where profile is `{}`.

| Scenario id | Attribute focus |
|-------------|-----------------|
| movement-flat-rolling | default pools (roll free) |
| movement-rapid-turns | default |
| movement-bridge | lower HP (8) — void exposure |
| movement-gap | EP 24/80, jump cost 10, jump height/distance ↑ |
| jumping-steps | EP 45/90, jump cost 6, strength ↑ |
| gravity-ledge | HP 12, fall damage resistance, faster HP regen delay |
| gravity-void-recovery | HP 6 |
| input-keyboard / input-gamepad | default |
| water-swim | swimBurst cost 4, EP 50/70 |
| terrain-hills / performance-metrics-hud / voxel-million-storage | default |
| objectives-reach-destination | completion XP + Soul Point |
| hazards-floor-tile | HP 8, startup **slowed** |
| lifecycle-session-replace | default |
| interaction-place-platform | EP 60, interaction range ↑ |
| interaction-excavation | EP 55, strength ↑ |
| interaction-push-pull | push/pull/strength ↑, jump cost 0 |
| interaction-bridge-build | EP 65, carry ↑ |
| interaction-trail-clear | default |
| objects-switches-doors / pressure-plates / platforms / elevator | default |
| objects-collectibles | completion XP reward hook |
| physics-surface-friction | default |
| physics-gravity-zones | mass ↑, HP 10 |
| physics-water-currents | swimBurst 5, EP 40/75 |
| physics-destructible-support | HP 10, strength ↑ |
| physics-falling-hazards | HP 6, HP regen ↑ |
| terrain-cave-traverse / entities-pathfinding / world-chunk-streaming / world-edit-persistence | default |
| challenge-environmental-integration | mixed pools, jump + swimBurst costs, completion rewards |

## Player attributes (post-`3a358ac`)

| Capability | Module(s) | Runnable | Manual | Notes |
|------------|-----------|----------|--------|-------|
| HP / EP / MP pools + HUD | `gameplay` | yes | verified | `GameplayPlayerHud` + inspector |
| Jump EP gate | `player`, `gameplay` | yes | verified | Commit on jump start; scenario cost overrides |
| Swim upstroke EP | `player`, `gameplay` | yes | partial | `swimBurst` on vy≤0 upstroke only |
| Exhaustion recovery | `gameplay` | yes | partial | EP regen at 40% while exhausted (not hard zero) |
| Status effects (core) | `gameplay` | yes | partial | Registry: exhausted, slowed, regen ticks |
| Secondary properties → tuning | `gameplay`, `player` | yes | partial | `gameplayApplyPlayerTuningFromAttributes` |
| Session reset policies | `gameplay`, `lab` | yes | partial | Lab full reset; world replace keeps XP/SP/elements |
| Player state document v1 | `gameplay` | yes | not persisted | Serialize/restore API only (no cloud) |