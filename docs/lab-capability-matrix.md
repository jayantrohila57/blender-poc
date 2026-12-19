# Lab capability matrix (36 scenarios)

Baseline: `685d468`. Integration pass: reward dedup, collect objectives, interaction EP, swim policy, map fit, terrain edges, elemental profile demos.

| Capability | Scenarios | Module(s) | Runnable | Manual | Limitations |
|------------|-----------|-----------|----------|--------|-------------|
| Player roll / endurance | flat rolling, rapid turns, friction strips | `player` | yes | partial | Rapid-input pending no longer dropped during blocked rolls |
| Jump / gaps / stairs | gap, jumping-steps | `player`, `voxel` | yes | prior pass | — |
| Gravity / void | ledge, void-recovery, gravity zones | `player`, `gameplay` | yes | pending ext | Tile-based gravity zones |
| Swim / currents | water-swim, water currents | `player`, `voxel`, `gameplay` | yes | partial | Upstroke requires paid `swimBurst`; hold-jump alone does not bypass EP |
| Hazards / death | hazards course, falling hazards | `gameplay` | yes | pending | Lethal health → `player.death` + respawn |
| Objectives | destination, collectibles, challenge | `gameplay` | yes | partial | Collect-all tied to resource counter; destination/checkpoint manual spot-check |
| Session lifecycle | lifecycle-session-replace | `world`, `lab` | yes | pending | Install after publish |
| Block place / break | place platform, excavation, bridge, trail, edit | `interactions`, `gameplay` | yes | partial | EP on successful E/F; bridge uses `constructBlock` cost |
| Push crates | push-pull | `interactions`, `gameplay` | yes | partial | EP on successful push/pull |
| Switches / doors / plates | switches-doors, pressure plates | `gameplay` entities | yes | pending | Voxel door toggle |
| Collectibles / resources | collectibles, challenge | `resources`, `gameplay` | yes | partial | 5 pickups → objective + scenario XP; fire points on pickup |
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

Minimap fills its square container via `ResizeObserver` + `mapPixelsPerTileForBoxSize`. **Terrain-edge** styling uses kind/material/elevation boundaries; hazard/water/gap tints; shaped markers; compact **N/E/S/W** cardinals. **Fit** mode (`viewportMode: fit`) world-centers on playable bounds with adaptive odd tile span + padding (`mapViewportFitFromPlayableBounds`). **Coverage** mode keeps player-centered **20²** / **40²** presets. Debug grid/camera/labels off by default (`showDebugOverlays`).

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
| HP / EP / MP pools + HUD | `gameplay` | yes | partial | Bars render; full mobile layout not re-checked this pass |
| Jump EP gate | `player`, `gameplay` | yes | partial | Implemented; gap scenario smoke only |
| Swim upstroke EP | `player`, `gameplay` | yes | partial | Paid burst + `upstrokeAuthorized`; no free hold-jump climb |
| Interaction EP | `interactions`, `gameplay` | yes | partial | place/break/push/pull/construct on success only |
| Exhaustion recovery | `gameplay` | yes | pending | 40% EP regen while exhausted — needs deliberate drain test |
| Status effects (core) | `gameplay` | yes | pending | slowed on hazards scenario; exhaustive ticks not exercised |
| Secondary properties → tuning | `gameplay`, `player` | yes | partial | Sync path exists; not A/B verified per scenario |
| Elemental points / affinity | `gameplay`, `lab` | yes | partial | Profile patches on swim/water/gravity/collectibles |
| Session reset policies | `gameplay`, `lab` | yes | partial | API wired; lifecycle scenario not fully walked |
| Player state document v1 | `gameplay` | yes | not persisted | Serialize/restore API only (no cloud) |