# Status effect system

**Status:** **Proposed**.

## Status Effect Manager

Authoritative registry and runtime stack per entity (player first; NPCs later).

### Effect instance fields

| Field | Description |
|-------|-------------|
| `id` | Effect definition id |
| `source` | ability, block, environment, entity |
| `target` | Entity id |
| `duration` | Seconds; null = until removed |
| `intensity` | Magnitude stack driver |
| `stackCount` | Current stacks |
| `stackLimit` | From definition |
| `refreshPolicy` | refresh_duration \| add_stack \| ignore |
| `expirationPolicy` | remove \| clamp \| convert |
| `periodicTick` | HP/MP/EP deltas per interval |
| `attributeModifiers` | Property deltas |
| `abilityRestrictions` | Disabled categories or ids |
| `immunityRules` | Blocks other effect ids |
| `removalConditions` | Enter water, heal, etc. |
| `elements` | Associated element ids |
| Lifecycle | apply / tick / expire / remove events |

## Negative effects (catalog proposal)

Burning, frozen, wet, poisoned, electrified, slowed, stunned, exhausted, drowning, suffocating, overheated, hypothermia, blinded.

## Positive effects (catalog proposal)

Healing, regeneration, energy recovery, mana recovery, shielded, invulnerable, haste, strengthened, elemental protection, water breathing, feather falling, enhanced vision.

## Interactions (examples)

| Condition | Result |
|-----------|--------|
| Wet + freezing source | Apply frozen faster |
| Wet + lightning | Electrified with conduction bonus |
| Water enter while burning | Remove burning |
| Exhausted | Block strenuous physical abilities |
| Invulnerable | Skip HP damage; may still accumulate wet |

Interactions are data (`effectInteractionTable`), not hard-coded `if` chains in player code.

## Relationship to blocks

Block `damage` and hazard tiles may apply bare damage today without effects. Future: hazard → `status.apply` with optional instant damage.

## Events

`status_effect.applied`, `status_effect.removed`, `status_effect.expired` ([gameplay-events.md](./gameplay-events.md)).