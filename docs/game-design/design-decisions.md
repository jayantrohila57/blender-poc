# Design decisions

Tracks **Agreed**, **Proposed**, **Implemented**, **Partially implemented**, **Pending decision**, **Deferred**, and **Superseded** items.

Baseline commit: `4101b69` (`origin/main`, 2025-12-19).

## Agreed foundations

| ID | Decision | Status |
|----|----------|--------|
| DD-ATTR-01 | Five **primary player attributes**: Health (HP), Energy (EP), Mana (MP), Experience (XP), Soul Points | **Agreed** |
| DD-ATTR-02 | Mana and MP name the **same** magical resource | **Agreed** |
| DD-ATTR-03 | Energy (EP) is the sole primary physical-action resource; **no separate stamina bar** unless explicitly approved later | **Agreed** |
| DD-ATTR-04 | Soul Points are distinct from XP, EP, MP, and elemental points | **Agreed** |
| DD-ARCH-01 | Voxel metrics and block/material data remain owned by `modules/voxel`; gameplay extends via registries, not duplicated literals | **Agreed** (repo rules) |
| DD-ARCH-02 | World mutations for abilities/construction go through **world session APIs**, not ad-hoc mesh edits | **Agreed** (repo rules) |
| DD-PHIL-01 | Progression emphasizes **environmental interaction unlocks** over raw stat inflation | **Agreed** |

## Implemented (baseline engine)

| ID | Capability | Status | Evidence |
|----|------------|--------|----------|
| DD-IMP-01 | **HP/EP/MP/XP/Soul** centralized attributes | **Implemented** | `gameplay-player-attributes-store.ts`, `gameplay-player-attributes-api.ts` |
| DD-IMP-01b | Fall and hazard damage via attributes | **Implemented** | `gameplay-hazards.ts` → `gameplayAttributesApplyDamage` |
| DD-IMP-09 | Nine-element **registry** (no powers) | **Implemented** | `gameplay-element-registry.ts` |
| DD-IMP-10 | Gameplay **HUD** + attributes inspector | **Implemented** | `GameplayPlayerHud`, `GameplayPlayerAttributesInspector` |
| DD-IMP-02 | **Gameplay event log** with session generation | **Implemented** | `gameplay-event-log.ts`, `gameplay-event.types.ts` |
| DD-IMP-03 | **Objectives** (reach tile, visit checkpoint) | **Implemented** | `gameplay-objectives.ts` |
| DD-IMP-04 | **Checkpoint** tile activation | **Implemented** | `gameplay-observe-player.ts`, `VOXEL_BLOCK.CHECKPOINT` |
| DD-IMP-05 | **Swimming** with buoyancy/drag tuning | **Implemented** | `player-swim-step.ts`, water block gameplay fields |
| DD-IMP-06 | **Movement tuning** (roll, jump, climb, swim) | **Implemented** | `PLAYER_MOTION_DEFAULTS` in `player-physics.constants.ts` |
| DD-IMP-07 | Block **gameplay** fields (damage, water, slippery, speedFactor) | **Implemented** | `voxel-block.types.ts`, `voxel-block-registry.ts` |
| DD-IMP-08 | Block **behaviour** fields (durability, flammability) | **Implemented** | `voxel-block-registry.ts` (not yet wired to reactions) |

## Partially implemented

| ID | Capability | Status | Gap |
|----|------------|--------|-----|
| DD-PART-01 | **Death and recovery** | **Partially implemented** | HP 0 triggers `player.died`, respawn to checkpoint/spawn, full HP on idle after respawn. Void recovery unchanged. |
| DD-PART-02 | **Property → tuning sync** | **Partially implemented** | Secondary properties stored and resolved; not yet applied to `usePlayerTuning` each frame. |
| DD-PART-03 | **Environmental damage** | **Partially implemented** | Fall + hazard tile + void damage; no lava, drowning HP drain, temperature. |
| DD-PART-04 | **Material reactions** | **Partially implemented** | `flammability` on blocks; no burn/melt simulation. |
| DD-PART-05 | **Interactions** (place/remove/push) | **Partially implemented** | Not on `origin/main` baseline; volume layouts exist in concurrent Lab expansion work (`lab-scenario-volumes-ext.ts` on other branches). |

## Proposed (not implemented)

| ID | Topic | Status |
|----|-------|--------|
| DD-PROP-01 | Full **secondary property** system with modifiers | **Proposed** |
| DD-ELEM-01 | Nine seed **elements** + extensible registry | **Proposed** |
| DD-ELEM-02 | **Elemental points**, affinity, mastery | **Proposed** |
| DD-ELEM-03 | **Elemental combination** processor | **Proposed** |
| DD-ABIL-01 | **Ability Manager** (physical, elemental, utility, passive, combined) | **Proposed** |
| DD-ABIL-02 | **Ability composition** (combinatorial builds) | **Proposed** |
| DD-STAT-01 | **Status Effect Manager** with stacking rules | **Proposed** |
| DD-PROG-01 | XP levels, Soul Point spend, respec | **Proposed** |
| DD-EVT-01 | Expanded **gameplay event** catalog | **Proposed** |
| DD-PERS-01 | Versioned **player progression persistence** | **Proposed** |

## Pending decision

| ID | Topic |
|----|-------|
| DD-PEND-01 | Whether EP is consumed by **baseline locomotion** (walk/roll) or only strenuous actions |
| DD-PEND-02 | Death penalty: checkpoint-only vs resource loss |
| DD-PEND-03 | Elemental points: spent on unlock vs passive accumulation only |
| DD-PEND-04 | Ability composition limits and reaction chain depth |

See [open-questions.md](./open-questions.md).

## Deferred

| ID | Topic | Reason |
|----|-------|--------|
| DD-DEF-01 | Automated Vitest/Playwright coverage for attributes | Repo policy: Lab manual verification |
| DD-DEF-02 | Combat-centric progression trees | Until creature/encounter systems exist |

## Superseded

_None._