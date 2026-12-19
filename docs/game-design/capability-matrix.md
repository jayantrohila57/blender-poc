# Capability matrix

Maps design capabilities to **implementation status**, **owning module**, and **Lab coverage**. Baseline: `4101b69`.

## Legend

| Status | Meaning |
|--------|---------|
| Implemented | Shipped on baseline |
| Partial | Some APIs or behaviours exist |
| Proposed | Design only |
| Planned (concurrent) | In flight on other branches, not baseline |

## Primary attributes

| Capability | Status | Module | Lab / notes |
|------------|--------|--------|-------------|
| Health (scalar) | Implemented | `gameplay` | hazards-floor-tile, gravity-ledge |
| Health max / heal / regen | Proposed | `gameplay` | — |
| Energy EP | Proposed | `player-progression` | attr-energy-exhaustion (future) |
| Mana MP | Proposed | `player-progression` | attr-mana-regen (future) |
| Experience XP | Proposed | `player-progression` | attr-xp-level (future) |
| Soul Points | Proposed | `player-progression` | attr-soul-points (future) |

## Movement & physical

| Capability | Status | Module | Lab |
|------------|--------|--------|-----|
| Roll / jump / climb | Implemented | `player` | movement-*, jumping-steps |
| Gravity / fall damage | Partial | `player` + `gameplay` | gravity-ledge |
| Void recovery respawn | Implemented | `player` | gravity-void-recovery |
| Swim / buoyancy | Implemented | `player` + voxel water | water-swim |
| Player tuning fields | Implemented | `player` | Player inspector |
| Push / pull / place / remove | Planned (concurrent) | `interactions` | interaction-* ext scenarios |
| EP costs for actions | Proposed | `abilities` / `gameplay` | — |

## Gameplay rules

| Capability | Status | Module | Lab |
|------------|--------|--------|-----|
| Event log | Implemented | `gameplay` | all scenarios |
| Objectives | Implemented | `gameplay` | objectives-reach-destination |
| Checkpoints | Implemented | `gameplay` + voxel block | ext visit_checkpoint layouts |
| Hazard tiles | Implemented | `gameplay` + voxel | hazards-floor-tile |
| Death on HP 0 | Partial | `gameplay` | emits objective.failed only |
| Entities (doors/switches) | Planned (concurrent) | `gameplay` entity session | objects-* ext |

## Voxel & materials

| Capability | Status | Module | Lab |
|------------|--------|--------|-----|
| Block gameplay fields | Implemented | `voxel` | water-swim, hazards |
| flammability / durability | Partial | `voxel` | data only |
| Elemental reactions | Proposed | `world` + processor | elem-* future |
| Material tags extended | Proposed | `voxel` | — |

## Elemental & abilities

| Capability | Status | Module | Lab |
|------------|--------|--------|-----|
| Element registry (9+) | Proposed | `elemental` | — |
| Elemental points / mastery | Proposed | `elemental` | — |
| Combinations | Proposed | `gameplay` / `world` | elem-combo-* |
| Ability Manager | Proposed | `abilities` | ability-* |
| Status effects | Proposed | `gameplay` | status-effect-stacking |
| Ability composition | Proposed | `abilities` | composition-sandbox |

## Progression & persistence

| Capability | Status | Module | Lab |
|------------|--------|--------|-----|
| World session document | Partial | `world` | world-edit-persistence (planned) |
| Player progression save | Proposed | `player-progression` | — |

## World & performance

| Capability | Status | Module | Lab |
|------------|--------|--------|-----|
| Chunk storage / window | Implemented | `world` | voxel-million-storage |
| Terrain hills | Implemented | `terrain` / lab volumes | terrain-hills |
| Metrics HUD | Implemented | `scene` | performance-metrics-hud |

## Dependency-ordered implementation roadmap

1. HP pipeline (max, events, death respawn policy) — extends `gameplay`
2. Damage typing + resistance hooks — `gameplay` + `voxel` tags
3. Status Effect Manager — `gameplay`
4. EP / MP + Resource Manager — new progression facade
5. Expanded gameplay events + inspector bindings
6. Progression (XP, Soul Points) — persistence schema v1
7. Element registry + Elemental Manager
8. Ability Manager (physical + one elemental proof)
9. Reaction processor + material transforms
10. Remaining elements + combination table
11. Ability composition + advanced Lab scenarios
12. Adventure content integration (out of engine program scope)

## Cross-reference

Detailed scenario acceptance: [developer-lab-roadmap.md](./developer-lab-roadmap.md). Design statuses: [design-decisions.md](./design-decisions.md).