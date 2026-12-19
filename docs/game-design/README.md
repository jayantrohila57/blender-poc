# Cube — gameplay design specification

Central design reference for player attributes, elemental powers, abilities, progression, environmental interactions, and status effects. This folder is **documentation only**; it does not change runtime behaviour.

**Documentation baseline:** `origin/main` @ `4101b69` (2025-12-19).

## How to read these documents

| Status | Meaning |
|--------|---------|
| **Agreed** | Established foundation the design program commits to unless explicitly revised |
| **Proposed** | Architecture or mechanics intended for future implementation; not shipped |
| **Implemented** | Present in the engine on the baseline commit (with file references) |
| **Partially implemented** | Some pieces exist; gaps called out in [design-decisions.md](./design-decisions.md) |

Engine facts live in `docs/engine-architecture.md`, `docs/voxel-foundation.md`, and module facades. This spec **extends** those documents; it does not replace them.

## Document map

### Philosophy and progression

- [Gameplay philosophy](./gameplay-philosophy.md) — core experience pillars and design constraints
- [Player progression](./player-progression.md) — XP, levels, Soul Points, elemental mastery, unlock model

### Player systems

- [Primary player attributes](./player-attributes.md) — HP, EP, MP, XP, Soul Points
- [Secondary & derived properties](./player-properties.md) — movement, survival, combat, recovery modifiers
- [Player architecture](./player-architecture.md) — proposed managers, boundaries, diagrams
- [Persistence & lifecycle](./player-persistence.md) — what survives death, sessions, and reloads
- [Gameplay events](./gameplay-events.md) — typed event catalog (existing + proposed)

### Elements, abilities, and effects

- [Elemental system](./elemental-system.md) — registry, affinity, mastery, nine seed elements
- [Elemental combinations](./elemental-combinations.md) — data-driven reactions
- [Ability system](./ability-system.md) — Ability Manager and ability definitions
- [Ability composition](./ability-composition.md) — future combinatorial abilities (no editor in scope)
- [Status effects](./status-effects.md) — centralized Status Effect Manager

### World interaction

- [Material properties](./material-properties.md) — voxel blocks and future material fields
- [Environmental interactions](./environmental-interactions.md) — player × element × material rules

### Verification and planning

- [Capability matrix](./capability-matrix.md) — features vs Lab scenarios and modules
- [Developer Lab roadmap](./developer-lab-roadmap.md) — existing 16 scenarios, planned expansion, proposed elemental scenarios
- [Design decisions](./design-decisions.md) — agreed vs proposed tracker
- [Open questions](./open-questions.md) — unresolved gameplay decisions
- [Glossary](./glossary.md) — terms and identifiers

## Related repository documentation

- [Cube — game idea](../cube-game-idea.md) — high-level fantasy adventure pitch
- [Engine architecture](../engine-architecture.md) — current module ownership
- [Developer Lab](../developer-lab.md) — interactive engineering scenarios
- [Lab scenario matrix](../lab-scenario-matrix.md) — verification status for 16 scenarios
- [Player input](../player-input.md) — device-neutral directional API
- [Voxel foundation](../voxel-foundation.md) — units, blocks, materials
- [World voxel data](../world-voxel-data.md) — sparse volume and sessions

## Implementation dependency order (proposed)

Future engine work should follow this rough sequence to respect module boundaries (see [player-architecture.md](./player-architecture.md)):

```mermaid
flowchart TD
  A[Extend gameplay event catalog] --> B[Player Resource Manager: HP max, damage pipeline]
  B --> C[Status Effect Manager]
  C --> D[Player Modifier Manager + derived properties]
  D --> E[EP / MP resources + regeneration]
  E --> F[Progression Manager: XP, Soul Points]
  F --> G[Elemental registry + Elemental Manager]
  G --> H[Ability Manager]
  H --> I[Elemental reaction processor + material transforms]
  I --> J[Ability Composition Manager]
  J --> K[Persistence schema for progression]
```

Concurrent work elsewhere (Map Manager, Lab expansion to ~20 engine scenarios, interactions module) should consume **public contracts** from `modules/gameplay` and proposed player modules rather than duplicating resource state.

## Source modules (baseline)

| Module | Role today | Relevant public API |
|--------|------------|---------------------|
| `modules/player` | Input, motion, tuning, respawn | `@modules/player` — `usePlayerStore`, `usePlayerTuning`, `playerRequestRespawn` |
| `modules/gameplay` | Health scalar, events, objectives, hazards | `@modules/gameplay` — `useGameplayRuntime`, `gameplayPublish`, event kinds |
| `modules/voxel` | Block/material registries | `@modules/voxel` — `VOXEL_BLOCK_BY_ID`, block gameplay fields |
| `modules/world` | Sessions, volume, spawn | `@modules/world` — session lifecycle, mutations |
| `modules/scene` | Gameplay observation hook | `SceneGameplayObserver` → `gameplayObservePlayerFrame` |

Not present on baseline: dedicated `modules/abilities`, `modules/elemental`, `modules/interactions` (in flight on other branches).