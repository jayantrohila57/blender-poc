# Ability system

**Status:** **Partially implemented** — see [ability-manager.md](./ability-manager.md) for Phase 08 module, lab route, and limits.

## Ability Manager

Central service responsibilities:

- Register ability definitions from data registries
- Validate unlock state against Progression Manager
- Accept activation requests from input adapters (not raw key codes)
- Consume EP/MP per definition; respect cooldowns and concurrency limits
- Emit lifecycle events ([gameplay-events.md](./gameplay-events.md))
- Delegate world changes to **world session** mutation APIs and **reaction processor**

Abilities **do not** write player pose directly; movement abilities request impulses through `modules/player` public hooks.

## Categories

### Physical abilities

Enhanced jump, sprint, climb, push/pull/lift, swim burst, glide, dash, construction, excavation — overlap with `modules/interactions` where present.

### Elemental abilities

One or more elements per definition; ties to Elemental Manager for affinity/mastery.

### Utility abilities

Scanning, detection, temporary platforms, path creation, environmental shields, mechanism activation.

### Passive abilities

Always-on modifiers registered with Player Modifier Manager (regen, resistance, movement, cost reduction).

### Combined abilities

Unlock node requires multiple elements or prerequisite actives; may trigger combination reactions on cast.

## Ability definition schema (proposed)

| Field | Purpose |
|-------|---------|
| `id` | Stable string |
| `category` | physical \| elemental \| utility \| passive \| combined |
| `description` | Player-facing text key |
| `elements` | Element ids; empty for non-elemental |
| `unlockRequirements` | Soul Points, mastery, flags |
| `upgradeLevels` | Per-level deltas to costs, damage, AoE |
| `resourceCosts` | EP, MP, optional elemental charges |
| `activationConditions` | Grounded, in water, target block type |
| `targeting` | self, tile, direction, entity |
| `range` | Tiles or metres |
| `duration` | For channeled/sustained |
| `cooldown` | Seconds |
| `effects` | Ordered effect ids (damage, spawn, status, mutation) |
| `environmentalRequirements` | Biome tags |
| `interruptionRules` | Damage, stun, water |
| `cancellationRules` | Player input, insufficient resources |
| `failureConditions` | No valid target |
| `lifecycleEvents` | Map to gameplay event kinds |
| `presentation` | VFX/SFX contract ids for scene |

## Activation flow

```mermaid
sequenceDiagram
  participant Input as Player input adapter
  participant AM as Ability Manager
  participant PM as Progression Manager
  participant RM as Resource Manager
  participant WM as World session
  participant EL as Event log

  Input->>AM: requestActivate(abilityId, context)
  AM->>PM: isUnlocked(abilityId)
  PM-->>AM: ok / fail
  AM->>RM: canAfford(costs)
  RM-->>AM: ok / fail
  alt fail
    AM->>EL: ability.failed
  else ok
    AM->>EL: ability.activated
    AM->>WM: enqueue mutations / impulses
    AM->>EL: ability.completed / interrupted
  end
```

## Relationship to existing engine

| Today | Future ability layer |
|-------|---------------------|
| Discrete motion phases in `player` store | Dash/glide extend motion machine with guarded transitions |
| `gameplayObservePlayerFrame` | May subscribe to ability-triggered tile effects |
| Block `interactive` flag | Use abilities + interactions for use/place/remove |

## Upgrade path

`upgradeLevel` indexes into data tables; spending Soul Points increments level and refreshes passive modifiers.