# Secondary and derived player attributes

**Status:** **Proposed** — extensible property system without additional primary resource bars beyond HP, EP, MP (and separate XP / Soul Points / elemental points).

## Model

Each property has:

- **Base value** — from player definition or tuning profile
- **Modifiers** — flat and multiplicative stacks from status effects, abilities, equipment, environment
- **Clamp limits** — min/max enforced by Player Modifier Manager
- **Derivation** — optional computed fields (e.g. `jumpVelocity` from `jumpHeight` + gravity)

Today, movement-related values live in **`PlayerTuning`** (`PLAYER_MOTION_DEFAULTS` in `modules/player/player-physics.constants.ts`) — a **partial** stand-in for movement properties, not a full modifier stack.

## Movement properties

| Property | Notes |
|----------|--------|
| Movement speed | Baseline roll speed (`rollSpeed`) |
| Rolling speed | Same as movement in cube locomotion |
| Acceleration / deceleration | Future: input smoothing and surface effects |
| Jump height / distance | `jumpHeight`, `jumpTiles`, launch velocity |
| Air control | `airControl` |
| Climbing speed | `climbSpeed`, `stepTiles` |
| Swimming speed | `swimSpeed`, `swimUpSpeed`, immersion `speedFactor` from water blocks |
| Gravity multiplier | Derived from `gravity` vs world default |
| Movement resistance | Mud, uphill, status `slowed` |
| Surface friction | Block `slippery` + ice coast (`PLAYER_ICE_COAST_TILES`) |

## Physical properties

| Property | Notes |
|----------|--------|
| Mass | Affects push/pull feasibility with Rapier |
| Strength | Push/pull/lift capacity |
| Push / pull / lift / carry capacity | Interaction system contracts |
| Interaction / construction range | Tile-radius (see `INTERACTIONS_RANGE_TILES` on branches with interactions) |
| Knockback resistance | Combat phase |

## Survival properties

| Property | Notes |
|----------|--------|
| Oxygen capacity / consumption | **Proposed** — swim uses immersion; no oxygen drain on baseline |
| Temperature tolerance / heat / cold resistance | **Proposed** |
| Fall resistance | Reduces fall damage beyond tuning `allowDrops` |
| Environmental resistance | Generic damage reduction |
| Drowning resistance | Extends underwater time |

## Combat properties

**Proposed** for future encounters:

Physical attack, elemental attack, defence, damage resistance/amplification, critical chance/multiplier, knockback strength.

## Recovery properties

| Property | Notes |
|----------|--------|
| HP / EP / MP regeneration | Rates and delays |
| Healing effectiveness | Multiplier on incoming heal |
| Recovery delay | Post-damage gate |
| Status recovery | Cleanse speed |

## Ability properties

Global multipliers applied by passives or equipment:

Ability range, duration, cooldown, effectiveness, resource cost multiplier, area of effect, max concurrent actives.

## Integration

- **Player Attribute Manager** — exposes resolved snapshot for UI and save games
- **Status Effect Manager** — primary source of temporary modifiers
- **Elemental Manager** — elemental resistance/weakness and mastery bonuses
- **Voxel blocks** — `speedFactor`, `slippery`, `damage`, `water`, `buoyancy` affect player without duplicating voxel constants in player code