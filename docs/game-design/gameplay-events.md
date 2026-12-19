# Gameplay events

**Status:** Existing kinds **implemented**; expanded catalog **proposed**.

## Existing implementation

| Kind | Producer | Payload | Consumers |
|------|----------|---------|-----------|
| `session.reset` | `gameplayRegisterWorldHooks` | `detail` = generation | Gameplay inspector log |
| `player.tile.enter` | `gameplayObservePlayerFrame` | `tile` | Objectives, debug |
| `player.landed` | Landing diagnostics hook | `detail` fall metres | Fall damage |
| `player.void` | Observer | `tile`, `detail` | Debug |
| `player.hazard` | Hazard damage | `detail` reason | Inspector |
| `checkpoint.activate` | Checkpoint tile | `tile` | Runtime checkpoint state |
| `objective.completed` | `gameplayObjectivesOnTile` | implicit via objective id | Inspector |
| `objective.failed` | Zero health | `detail` reason | Inspector |

Infrastructure: `gameplayPublish`, `gameplaySubscribeEvents`, `gameplayPeekEvents`, ring buffer `GAMEPLAY_EVENT_LOG_CAPACITY`, stamped with `sessionGeneration`.

Types: `modules/gameplay/gameplay-event.types.ts`.

**Not on baseline:** `player.death` (exists on some in-flight branches).

## Proposed catalog

| Event | Purpose | Producer | Payload highlights |
|-------|---------|----------|-------------------|
| `health.changed` | UI bars, analytics | Damage & Recovery | delta, reason, new current/max |
| `energy.changed` | EP UI | Resource Manager | delta, source |
| `mana.changed` | MP UI | Resource Manager | delta, source |
| `experience.gained` | XP feed | Progression | amount, sourceId |
| `soul_points.gained` | Meta rewards | Progression | amount, reason |
| `soul_points.spent` | Unlocks | Progression | amount, abilityId |
| `elemental_points.gained` | Mastery progress | Elemental Manager | elementId, amount |
| `elemental_points.spent` | Tier unlock | Elemental Manager | elementId, amount |
| `player.damaged` | Combat log | Damage pipeline | amount, type, source |
| `player.healed` | Combat log | Healing | amount, source |
| `player.exhausted` | EP depleted | Resource Manager | — |
| `player.died` | Death flow | Lifecycle | reason |
| `player.respawned` | Lifecycle | Respawn | tile |
| `ability.unlocked` | UI notifications | Progression | abilityId |
| `ability.upgraded` | UI | Progression | abilityId, level |
| `ability.activated` | Cooldown UI | Ability Manager | abilityId |
| `ability.completed` | Chains | Ability Manager | abilityId |
| `ability.interrupted` | Channels | Ability Manager | reason |
| `ability.failed` | Feedback | Ability Manager | reason |
| `ability.cooldown.started` | HUD | Ability Manager | endsAtMs |
| `ability.cooldown.completed` | HUD | Ability Manager | abilityId |
| `status_effect.applied` | Icons | Status Manager | effectId, stacks |
| `status_effect.removed` | Icons | Status Manager | effectId |
| `status_effect.expired` | Cleanup | Status Manager | effectId |
| `elemental.reaction.triggered` | Lab tests | Reaction processor | reactionId, tiles |
| `material.transformed` | World sync | World commit | cell, from, to |
| `resource.collected` | Inventory | Resources (future) | resourceId, qty |
| `player.level.increased` | Level-up UI | Progression | newLevel |

## Conventions (proposed)

- Keep **small discriminated union** on `kind`; extend `GameplayEvent` with optional typed payload bags per kind.
- All events carry `sessionGeneration`, `atMs`, monotonic `id`.
- Sensitive logic does not subscribe from React components directly — use stores fed by subscribers in module layer.