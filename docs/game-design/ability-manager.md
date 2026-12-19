# Ability Manager (Phase 08)

**Status:** **Implemented** (development defaults) on branch `feat/ability-manager`.

## Module

`@modules/abilities` — centralized ability registry, runtime state, activation pipeline, and isolated **Ability Lab** at `/lab/abilities`.

## Architecture

| Piece | Role |
| ----- | ---- |
| `ABILITY_DEFINITIONS` | Typed registry (physical / utility dev defaults) |
| `abilities-runtime-store` | Unlocks, equip list, cooldowns, charges, active instances |
| `abilityValidateActivation` | Targeting, conditions, affordability (no spend) |
| `abilityExecuteEffects` | World/player effects via public APIs |
| `abilityCommitCosts` | HP/EP/MP/Soul/element spend **after** successful execute |
| `abilitiesTickLifecycle` | Cooldown completion, duration end, modifier cleanup |
| `abilitySerializeSessionDocument` | v1 persistence contract |

## Integration boundaries

- **Player Attribute Manager** (`modules/gameplay`): pools, modifiers, status effects, elements, Soul Points — abilities **call** `gameplayAttributes*` APIs only.
- **Player motion** (`playerTryBeginForcedSlide`): dash requests forced slide; no direct pose writes elsewhere.
- **Gameplay events** (`gameplayPublish`): `ability.activated`, `ability.completed`, `ability.interrupted`, `ability.failed`, cooldown events — extend `GameplayEventKind`.
- **Not integrated:** Progression/skill tree, elemental reaction processor, combat targeting, adventure scenarios, Environment Manager, main lab scenario sidebar, map UI.

## Execution lifecycle

1. `abilityRequestActivate({ abilityId, direction?, targetTile? })`
2. Validate unlock, equip, cooldown, charges, activation conditions, `abilityCanAffordCosts`
3. `abilityExecuteEffects` (dash, heal, modifiers, status)
4. On success: `abilityCommitCosts` → cooldown/charges → `ability.activated` → instant `ability.completed` or duration tracked in `active`
5. `abilitiesTickLifecycle` completes durations and emits `ability.cooldown.completed`

## Representative abilities (configurable via `ABILITY_DEFAULT_TUNING`)

| id | Category | Costs | Behaviour |
|----|----------|-------|-----------|
| `dash` | physical | EP | Forced slide along held direction |
| `shield` | utility | MP | `ability_ward` status (resistance) |
| `heal` | utility | MP | Instant HP restore |
| `enhanced-jump` | physical | EP | Temporary jump height/distance modifier |
| `strength-surge` | physical | EP | Temporary strength / push modifier |

## Composition

`ABILITY_COMPOSITION_CONTRACTS` documents future combined-power slots only — no runtime composer.

## Ability Lab

Route: `/lab/abilities`. Flat arena, HUD, touch pad, ability list, activate/cancel, targeting hint, diagnostics, attribute inspector.

## Limitations

- No elemental reaction system, combat AI, inventory, or skill tree UI.
- No input-binding layer (activate via lab UI; direction from WASD/touch).
- Charge recharge timers not fully simulated beyond initial max.
- Session document restore not wired to world save/load.
- `entity` / `area` targeting modes declared but not demonstrated.

## Manual verification

Exercise in Ability Lab: activate each default ability; confirm `ability.*` events, cooldown labels, EP/MP deduction only on success, dash with held direction, ward/heal/buff in attribute inspector.

See also [ability-system.md](./ability-system.md) (design intent) and [ability-composition.md](./ability-composition.md) (future).