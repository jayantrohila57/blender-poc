# Primary player attributes

**Status:** Attribute **set** is **Agreed**; per-attribute behaviour below is **Proposed** unless marked **Implemented** or **Partially implemented**.

## Summary

| Attribute | Identifier | Purpose | Baseline engine |
|-----------|------------|---------|-----------------|
| Health | HP | Physical survival | **Partially implemented** — scalar `health` only |
| Energy | EP | Physical actions and abilities | **Proposed** |
| Mana | MP | Magical and elemental abilities | **Proposed** |
| Experience | XP | Character progression | **Proposed** |
| Soul Points | Soul Points | Ability unlock and upgrades | **Proposed** |

Single authoritative owner for runtime values: proposed **Player Resource Manager** inside extended `modules/gameplay` or a future `modules/player-progression` facade ([player-architecture.md](./player-architecture.md)). Today: `useGameplayRuntime.health` in `modules/gameplay`.

---

## Health (HP)

### Implemented today

- **Current health:** integer stored in `useGameplayRuntime` (`gameplay-runtime-store.ts`), default `GAMEPLAY_HEALTH_DEFAULT` (3).
- **Damage:**
  - **Fall:** `gameplayApplyFallDamage` after landing when distance ≥ `GAMEPLAY_FALL_DAMAGE_MIN_METERS` (3 m), scaling by `GAMEPLAY_FALL_DAMAGE_PER_METER`.
  - **Hazard tile:** `gameplayApplyHazardDamage` on `VOXEL_BLOCK.HAZARD` floor enter (1 damage).
  - **Void:** hazard damage when `collision === "void"`.
- **Death at zero:** sets health to 0 and publishes `objective.failed` with damage reason — **no** automatic respawn or `player.death` event on baseline.
- **Session reset:** `gameplayRuntimeReset` restores default health on world session replace.
- **Events:** `player.hazard`, `player.landed` (with fall distance detail), `player.tile.enter`, `player.void`.

### Proposed (not implemented)

| Concern | Specification |
|---------|----------------|
| Maximum health | `hpMax` base + modifiers; UI shows current/max |
| Healing | Instant and over-time; respects invulnerability |
| Regeneration | Configurable rate, delay after damage, combat/environment gates |
| Environmental damage | Lava, drowning (when oxygen depleted), extreme heat/cold |
| Elemental damage | Typed damage with resistance table per element |
| Resistance | Aggregated from properties + status effects + equipment |
| Temporary HP | Shields as status effect or separate buffer |
| Death | Distinct `player.died` event; designer-selected penalty |
| Respawn | Checkpoint tile (`checkpointTile`) or session spawn; latch per session generation |
| Invulnerability | I-frames after respawn, hazard immunity flags |
| Immunity | Status-linked (e.g. fire immune while `elemental_protection_fire`) |

**Checkpoint recovery (partial):** stepping on checkpoint block sets `checkpointTile` and emits `checkpoint.activate` — manual “Restore checkpoint” in Gameplay inspector re-queues respawn to that tile.

---

## Energy (EP)

**Status:** **Proposed**.

Represents capacity for **physical** exertion. EP and MP are separate; do not merge into one “magic stamina” pool.

### Potential consumers (each **configurable**)

Movement (optional), jump, climb, swim sprint, push/pull/lift, construction, excavation, physical abilities, tool swings.

**Agreed:** Basic locomotion need **not** consume EP by default; per-action cost tables are data-driven.

### Proposed behaviour

| Topic | Rule |
|-------|------|
| Pool | `epCurrent` / `epMax` |
| Regeneration | Base rate + modifiers; paused while `exhausted` |
| Exhaustion | Effect or threshold: reduced speed, blocked strenuous actions |
| Insufficient EP | Action fails or degrades (design per ability); emit `player.exhausted` |
| Environment | Heat, mud, overload (carrying) as multipliers on cost or regen |

No separate primary **stamina** resource unless explicitly approved (DD-ATTR-03).

---

## Mana (MP)

**Status:** **Proposed**. **Mana** and **MP** are the same resource (DD-ATTR-02).

| Topic | Rule |
|-------|------|
| Pool | `mpCurrent` / `mpMax` |
| Consumption | Per ability definition; one-shot vs sustained drain per tick |
| Regeneration | Base rate, meditation/interaction bonuses, elemental landmarks |
| Modifiers | Status effects, equipment, Soul Point passives |
| Insufficient MP | Ability fails at cast or interrupts channel; event `ability.failed` |
| Cancellation | Partial refund policy configurable per ability |

Elemental abilities consume MP; elemental **points** govern unlock/mastery, not necessarily per-cast spend (DD-PEND-03).

---

## Experience (XP)

**Status:** **Proposed**.

Long-term progression metric; drives **player level** (derived), not direct combat power alone.

### Proposed sources

Exploration (first visit), discoveries, objectives, puzzles, ability mastery milestones, resources, combat when applicable.

### Proposed rules

| Topic | Rule |
|-------|------|
| Accumulation | `xpTotal` monotonic per adventure profile |
| Level thresholds | Data table `level → xpRequired` |
| Rewards | Level-up may grant Soul Points, property bumps, or unlock tokens — pending design |
| Duplicate protection | Idempotent reward keys (`sourceId + rewardId`) per session/adventure |
| Events | `experience.gained`, `player.level.increased` |

---

## Soul Points

**Status:** **Proposed**.

Progression **currency** for ability unlocks and upgrades — not spendable as MP, not interchangeable with XP.

| Topic | Rule |
|-------|------|
| Acquisition | Level-up, objectives, discoveries, optional combat rewards |
| Spending | Unlock ability, upgrade tier, specialization branch |
| Prerequisites | XP level, elemental mastery, prior abilities, world flags |
| Respec | Optional future sink; **pending decision** |
| Events | `soul_points.gained`, `soul_points.spent` |

Distinct from **elemental points** ([elemental-system.md](./elemental-system.md)).