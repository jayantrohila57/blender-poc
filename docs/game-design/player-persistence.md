# Persistence and lifecycle

**Status:** **Partial** — `GameplayPlayerStateDocumentV1` serialize/restore in `modules/gameplay` (`gameplay-player-state-serialize.ts`). World session JSON exists (`world-serialize-session-document.ts`). Browser persistence is now implemented for the first adventure via Dexie/IndexedDB; see [game routing and persistence](../game/game-routing-and-persistence.md). Cloud sync and incremental terrain chunks are not implemented.

## Lifecycle axes

| Event | What resets |
|-------|-------------|
| Gameplay action | Cooldowns, short timers only |
| Death (proposed) | Session buffs; HP restored on respawn policy |
| Respawn | Position, motion phase, input block |
| Checkpoint restore | Position to `checkpointTile` |
| Level/world replace | `gameplayRuntimeReset`, event log reset |
| Adventure session end | Commit adventure profile |
| App reload | Load saved profile + optional world document |

## Classification

| Data | Persistence tier |
|------|------------------|
| HP/EP/MP current | Session / checkpoint policy — **TBD** |
| HP/EP/MP max, passives | Adventure profile |
| XP, level, Soul Points | Adventure profile |
| Elemental points, mastery | Adventure profile |
| Unlocked abilities & levels | Adventure profile |
| Active cooldowns | Session |
| Active status effects | Session (unless explicit save) |
| Temporary modifiers | Session |
| Checkpoint tile | Session (runtime today) |
| World voxel edits | World document / chunk store |
| Objectives completion | Adventure or session per quest design |

## Serialization (proposed)

- `PlayerProgressionDocumentV1` — schema version field, migration id
- Separate from `WorldSessionDocument` to keep world module independent of player UI
- Validation on load; corrupt saves fall back to safe defaults + log event

## Death penalties

**Pending decision** — options: checkpoint respawn only, EP drain, XP loss, item drop. Not finalized in this spec.

## Session replace cleanup

Mirror existing hooks:

- `gameplayRuntimeReset(sessionGeneration)`
- `gameplayPlayerAttributesApplyResetPolicy(generation, policy)` — `lab_deterministic` (full defaults) from Lab publish; default `world_session` keeps XP, Soul Points, elements, `propertiesBase`
- `gameplayEventLogReset`
- `gameplayResetTileProbe`
- `gameplayResetPlayerStatusTicks`
- Future: `abilityCooldownReset`, `elementalReactionQueueClear`

## Baseline behaviour

On `worldRegisterSessionAfterReplace`, gameplay resets health to default and clears objectives/checkpoint — authoritative session boundary.