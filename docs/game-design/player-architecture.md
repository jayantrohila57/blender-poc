# Player Manager architecture

**Status:** **Partially implemented** on `modules/gameplay` (2025-12-19+). Central store: `useGameplayPlayerAttributes`; resolved snapshot: `gameplayAttributesPeekSnapshot()`. Resource actions: `gameplayAttributesCanPerformEnergyAction` / `gameplayAttributesCommitEnergyAction` with player bridge `playerTryCommitResourceAction`. Tuning sync: `gameplayApplyPlayerTuningFromAttributes`. Reset policies: `gameplayQueuePlayerResetPolicy`. Persistence contract: `GameplayPlayerStateDocumentV1` (`gameplaySerializePlayerStateDocument`). Dedicated `modules/player-progression` / `modules/abilities` remain future extractions.

## Principles

- One **authoritative owner** per resource (HP, EP, MP).
- **Physics** (`modules/physics`, Rapier hook) does not duplicate HP/EP/MP — reads tuning only.
- **Abilities** request actions via domain contracts.
- **UI** consumes snapshots + subscribes to events.
- **World** owns voxel mutations; abilities enqueue plans.
- **Session replace** clears session-scoped state (`gameplayRuntimeReset` pattern).
- No gameplay → UI imports.

## Manager responsibilities

| Manager | Owns | Module home (proposed) |
|---------|------|------------------------|
| **Player Lifecycle Manager** | Spawn, respawn, checkpoint restore, input block, death latch | `player` + `gameplay` coordination |
| **Player Resource Manager** | HP/EP/MP current/max, spend, regen ticks | extend `gameplay` or `player-progression` |
| **Player Attribute Manager** | XP, Soul Points, level, snapshots for UI | `player-progression` facade |
| **Player Modifier Manager** | Resolved property sheet from base + effects | `gameplay` utils or `player-progression` |
| **Elemental Manager** | Element registry, points, mastery, affinity | new `modules/elemental` or `gameplay` subdomain |
| **Ability Manager** | Definitions, activation, cooldowns | `modules/abilities` |
| **Ability Composition Manager** | Validated custom recipes | alongside abilities |
| **Status Effect Manager** | Active stacks, ticks, interactions | `gameplay` subdomain |
| **Damage & Recovery Manager** | Damage types, resistance, heal pipeline | `gameplay` |
| **Progression Manager** | Unlocks, requirements, idempotent rewards | `player-progression` |

## High-level architecture

```mermaid
flowchart TB
  subgraph apps
    WEB[apps/web]
  end
  subgraph shell
    LAB[modules/lab]
    INS[Inspectors]
  end
  subgraph domain
    PL[modules/player]
    GP[modules/gameplay]
    PR[modules/player-progression proposed]
    AB[modules/abilities proposed]
    EL[modules/elemental proposed]
    WO[modules/world]
    VX[modules/voxel]
  end
  subgraph scene
    SC[modules/scene]
  end
  WEB --> LAB
  LAB --> SC
  SC --> PL
  SC --> GP
  GP --> PL
  GP --> WO
  AB --> GP
  AB --> WO
  AB --> PL
  EL --> AB
  PR --> GP
  PR --> AB
  PR --> EL
  PL --> VX
  WO --> VX
  INS --> GP
  INS --> PL
```

## Sequence: damage from hazard tile (today)

```mermaid
sequenceDiagram
  participant SC as SceneGameplayObserver
  participant OBS as gameplayObservePlayerFrame
  participant H as gameplayApplyHazardDamage
  participant RT as useGameplayRuntime
  participant EV as gameplayPublish

  SC->>OBS: frame after physics
  OBS->>H: hazard floor enter
  H->>EV: player.hazard
  H->>RT: health -= 1
  alt health == 0
    H->>EV: objective.failed
  end
```

## Sequence: proposed ability cast

```mermaid
sequenceDiagram
  participant IN as Input
  participant AB as Ability Manager
  participant RS as Resource Manager
  participant SE as Status Effect Manager
  participant WO as World session
  participant EV as Event log

  IN->>AB: activate(id)
  AB->>RS: afford?
  RS-->>AB: yes
  AB->>EV: ability.activated
  AB->>WO: mutations
  AB->>SE: optional statuses
  AB->>EV: ability.completed
```

## Extend vs new module

| Capability | Recommendation |
|------------|----------------|
| Health max, damage types | Extend `modules/gameplay` |
| Event catalog | Extend `gameplay-event.types.ts` |
| EP/MP/XP/Soul | New `modules/player-progression` facade consumed by gameplay |
| Abilities | New `modules/abilities` depends on player, gameplay, world |
| Elemental registry | New `modules/elemental` or colocate with abilities data |
| Block tags for reactions | Extend `modules/voxel` registries |

## Dependency direction

```
packages/* ← voxel ← world ← gameplay ← abilities
                      ↑ player ────────┘
apps → lab/scene → (read-only hooks)
```

`world` must not import `player` for types — use `VoxelTileCoord` from voxel (existing rule).