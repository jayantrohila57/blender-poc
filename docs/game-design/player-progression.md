# Player progression and ability unlocking

**Status:** **Proposed** model; **no** XP/Soul Point runtime on baseline.

## Progression layers

| Layer | Scope | Examples |
|-------|-------|----------|
| Permanent profile | Across adventures | Cosmetics, meta upgrades (TBD) |
| Adventure profile | Single campaign/world | XP, Soul Points, unlocked abilities |
| Session | World session generation | Temporary buffs, active cooldowns |
| Tile/volume | Mutable world | Constructed trails, burned areas |

## Connections

```mermaid
flowchart TB
  XP[Experience XP] --> LVL[Player level]
  LVL --> SP[Soul Points grants]
  OBJ[Objectives / discoveries] --> XP
  OBJ --> SP
  DISC[Environmental discoveries] --> EP_ELEM[Elemental points]
  SP --> UNLOCK[Ability unlock / upgrade]
  EP_ELEM --> MAST[Elemental mastery]
  MAST --> UNLOCK
  UNLOCK --> PASS[Passive modifiers]
  PASS --> PROP[Derived properties]
```

## Playstyle support (architecture only)

No fixed classes. Progression tracks may favor:

- Exploration — discovery XP, map completion
- Physical traversal — EP passives, climb/jump upgrades
- Construction — place/remove passives
- Elemental mastery — elemental points per element
- Environmental manipulation — reaction unlocks
- Puzzle solving — utility abilities
- Survival — resistance passives
- Combat — attack stats when systems exist

Weights and skill trees are **future design**, not enforced by module layout.

## Ability unlocking

1. Meet **requirements** (level, prior ability, flag, elemental mastery tier).
2. Spend **Soul Points** at shrine/UI (flow TBD).
3. Register unlock in Progression Manager; emit `ability.unlocked`.
4. **Upgrade** further levels with additional Soul Points + optional elemental points.

## Anti-grind safeguards (proposed)

- Idempotent discovery ids
- Diminishing returns on repeated farm tiles
- Quest objective locks for one-time rewards

## Objectives today

`gameplayInstallObjectives` supports `reach_tile` and `visit_checkpoint` — foundation for adventure quests, not full progression.