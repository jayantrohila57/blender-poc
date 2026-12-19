# Lab scenario matrix (36)

Sources: `modules/lab/lab-scenario-registry.ts`, `modules/lab/lab-scenario-registry-ext.ts`.

## Phase 1 stabilization (from `4101b69`)

| Item | Status |
|------|--------|
| 16 vs 15 count | **36 total** = 15 baseline + 21 expansion; `lifecycle-session-replace` fills session-stress slot |
| Zero-health respawn | `gameplayTriggerDeathRespawn` on lethal damage |
| Rapid movement | Pending input retained when roll not ready; blocked clears on new direction |
| GPU timer | `webglGpuTimer*` in `@workspace/three` → `SceneMetricsObserver.gpuMs` |
| Million voxel | `requestIdleCallback` + rAF yields in `labYieldToMain` |
| Scenario install order | Gameplay install runs **after** successful session publish |
| Gamepad | `blocked_hardware` |

## Baseline scenarios (15)

| ID | Manual | Notes |
|----|--------|-------|
| movement-flat-rolling | verified | Endurance runway |
| movement-rapid-turns | verified | Pending-input fix |
| movement-bridge | verified | |
| movement-gap | verified | |
| jumping-steps | verified | |
| gravity-ledge | verified | |
| gravity-void-recovery | verified | |
| input-keyboard | verified | |
| input-gamepad | blocked_hardware | |
| water-swim | verified | |
| terrain-hills | verified | |
| performance-metrics-hud | verified | gpuMs when extension available |
| voxel-million-storage | verified | Async 1M build |
| objectives-reach-destination | verified | |
| hazards-floor-tile | verified | Death respawn on 0 HP |

## Expansion scenarios (21) — manual `pending`

| ID | Category |
|----|----------|
| lifecycle-session-replace | lifecycle |
| interaction-place-platform | interaction |
| interaction-excavation | interaction |
| interaction-push-pull | interaction |
| interaction-bridge-build | interaction |
| interaction-trail-clear | interaction |
| objects-switches-doors | interaction |
| objects-pressure-plates | interaction |
| objects-moving-platforms | entities |
| objects-elevator | entities |
| objects-collectibles | interaction |
| physics-surface-friction | environment |
| physics-gravity-zones | gravity |
| physics-water-currents | water |
| physics-destructible-support | interaction |
| physics-falling-hazards | hazards |
| terrain-cave-traverse | terrain |
| entities-pathfinding | entities |
| world-chunk-streaming | voxel |
| world-edit-persistence | editor |
| challenge-environmental-integration | objectives |

**Controls:** move with WASD/touch; **E** = break / use / push; **F** = place wood (when scenario capability allows).

See also `docs/lab-capability-matrix.md`.