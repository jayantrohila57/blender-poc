# Lab capability matrix (36 scenarios)

Baseline commit for attribute/map freeze: `0a51fc6`. Verification sync commit: latest `main`.

## Legend

| Runnable | Manual | Meaning |
|----------|--------|---------|
| yes | **implemented** | Code complete; not exercised manually |
| yes | **partial** | Loaded/checked in browser; some expected behaviour confirmed; checklist incomplete |
| yes | **verified** | Full scenario instructions exercised with no blocking defects *(none this pass)* |
| yes | **blocked_hardware** | Cannot run without external device |
| no | **—** | Not applicable (all 36 are runnable) |

## Cross-cutting systems

| Capability | Module(s) | Impl. | Manual | Limitations |
|------------|-----------|-------|--------|-------------|
| Player roll / endurance | `player` | yes | partial | Load smoke; full runway endurance not re-held |
| Jump / gaps / EP | `player`, `gameplay` | yes | partial | Gap scenario loads; EP drain at 0 jumps not held |
| Swim + swimBurst EP | `player`, `gameplay` | yes | partial | Upstroke gated; sustained hold bypass removed |
| Interaction EP | `interactions`, `gameplay` | yes | partial | Success-only commit; `ability.failed` when blocked |
| Objectives + rewards | `gameplay` | yes | partial | Collect-all + XP/Soul dedup; full completion not all scenarios |
| Collectibles / resources | `resources`, `gameplay` | yes | partial | Counter internal; objectives in Gameplay inspector |
| Elemental profiles | `gameplay`, `lab` | yes | partial | Patches on select scenarios; no powers |
| Hazards / death / respawn | `gameplay` | yes | partial | Dev Kill/Respawn; lethal course not replayed |
| Exhaustion / regen | `gameplay` | yes | partial | 40% EP while exhausted — not time-held |
| Map minimap | `map` | yes | partial | Fit/coverage; terrain edges; markers sync |
| Expanded map | `map` | yes | partial | Dialog opens; deep pan/zoom incomplete |
| Session lifecycle | `world`, `lab` | yes | partial | Scenario switch loads; lifecycle stress light |
| Chunk / 1M voxels | `world` | yes | partial | Million scenario loads async |
| Gamepad | `player` | yes | blocked_hardware | — |
| Responsive HUD / layouts | `lab`, `gameplay`, `scene` | yes | partial | Desktop primary; mobile resize not signed off |

## Scenarios by category (all `implemented`, runnable)

| Category | IDs | Manual |
|----------|-----|--------|
| Movement | flat-rolling, rapid-turns, bridge | partial |
| Jumping | gap, steps | partial |
| Gravity | ledge, void-recovery, gravity-zones | partial |
| Input | keyboard, gamepad | partial / **blocked_hardware** |
| Water | swim, water-currents | partial |
| Terrain | hills, cave-traverse | partial |
| Environment | surface-friction | partial |
| Interaction | place, excavation, push-pull, bridge-build, trail-clear, switches, plates, collectibles, destructible-support | partial |
| Entities | platforms, elevator, pathfinding | partial |
| Hazards | floor-tile, falling-hazards | partial |
| Objectives | reach-destination, environmental-integration | partial |
| Voxel | million-storage, chunk-streaming | partial |
| Editor | edit-persistence | partial |
| Lifecycle | session-replace | partial |
| Performance | metrics-hud | partial |

## Map Manager (frozen)

- **Coverage:** player-centered 20² / 40² (`mapUiPreferences`).
- **Fit:** `mapViewportFitFromPlayableBounds` — bounds center, odd span, padding, no follow.
- **No new features** this pass; verification only.

## Player Attribute Manager (frozen)

- Pools, EP actions, status effects, scenario profiles, serialization API.
- **No new features** this pass; push/pull and EP feedback bugs fixed during verification.

## Count reconciliation

- **36** registry entries = **15** baseline + **21** expansion.
- **35** × `manualVerification: partial`, **1** × `blocked_hardware`, **0** × `verified` (honest sign-off requires per-scenario checklist completion).