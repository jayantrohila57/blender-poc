# Developer Lab roadmap

**Status:** Describes **implemented** Lab scenarios on baseline, **planned engine expansion** (concurrent work), and **proposed** elemental/attribute scenarios. **Does not** register or implement scenarios.

## Baseline: 16 runnable scenarios

Source: `modules/lab/lab-scenario-registry.ts` @ `4101b69`. Matrix: [docs/lab-scenario-matrix.md](../lab-scenario-matrix.md).

| ID | Category | Exercises (relevant to player design) |
|----|----------|----------------------------------------|
| movement-flat-rolling | movement | Roll tuning, endurance |
| movement-rapid-turns | movement | Input queue |
| movement-bridge | movement | Precision, void |
| movement-gap | jumping | Jump tiles, gaps |
| jumping-steps | jumping | Climb vs jump |
| gravity-ledge | gravity | Fall damage |
| gravity-void-recovery | gravity | Respawn / recoveryY |
| input-keyboard | input | Device API |
| input-gamepad | input | Gamepad |
| water-swim | water | Buoyancy, immersion |
| terrain-hills | terrain | Slope support |
| performance-metrics-hud | performance | Metrics |
| voxel-million-storage | performance | Sparse volume |
| objectives-reach-destination | objectives | reach_tile objective |
| hazards-floor-tile | hazards | HP, hazard tiles |

## Planned ~20-scenario engine expansion (concurrent development)

**Not on `origin/main` baseline.** Volume builders and gameplay installers exist in flight as `modules/lab/utils/lab-scenario-volumes-ext.ts` (21 layout ids) on other branches — intended to extend Lab coverage for interactions, physics, entities, and world editing without duplicating this doc branch.

Representative planned ids (for capability planning only):

`lifecycle-session-replace`, `interaction-place-platform`, `interaction-excavation`, `interaction-push-pull`, `interaction-bridge-build`, `interaction-trail-clear`, `objects-switches-doors`, `objects-pressure-plates`, `objects-moving-platforms`, `objects-elevator`, `objects-collectibles`, `physics-surface-friction`, `physics-gravity-zones`, `physics-water-currents`, `physics-destructible-support`, `physics-falling-hazards`, `terrain-cave-traverse`, `entities-pathfinding`, `world-chunk-streaming`, `world-edit-persistence`, `challenge-environmental-integration`.

**This documentation task does not modify** the scenario registry or runnable count.

## Proposed future Lab scenarios (player / elemental)

Each row is a **design placeholder** for when attribute and ability systems ship. Register only after implementation exists.

### Resources and attributes

| Proposed id | Objective | Required capabilities | Dependencies | Expected behaviour | Acceptance criteria |
|-------------|-----------|----------------------|--------------|--------------------|---------------------|
| `attr-health-recovery` | Validate HP max, damage, heal, regen | Resource Manager, healing effects | Status Effect Manager | Heal shrine restores HP; regen after delay | Events `health.changed`, `player.healed`; inspector shows current/max |
| `attr-energy-exhaustion` | Sprint/construction drains EP | EP pool, exhaustion effect | Ability or sprint hook | EP hits 0 → exhausted, blocks sprint | `energy.changed`, `player.exhausted` |
| `attr-mana-regen` | Cast and recover MP | MP pool, sample elemental cast | Ability Manager stub | Cast drains MP; regen over time | `mana.changed`, cast fails when empty |
| `attr-xp-level` | Gain XP from discovery tile | Progression Manager | Idempotent discovery | Single discovery awards once | `experience.gained`, `player.level.increased` |
| `attr-soul-points` | Spend Soul Point at unlock shrine | Progression, Ability unlock | Soul Point balance | Spend reduces balance; ability usable | `soul_points.spent`, `ability.unlocked` |
| `attr-elemental-points` | Collect elemental shard | Elemental Manager | Pickup entity | Points increase mastery tier | `elemental_points.gained` |

### Per-element exercises

| Proposed id | Element | Objective | Acceptance |
|-------------|---------|-----------|------------|
| `elem-fire-combustion` | Fire | Ignite wood pile safely bounded | Ash/air within cap; `elemental.reaction.triggered` |
| `elem-water-flow` | Water | Fill basin / extinguish fire | Water cells updated; burning removed |
| `elem-earth-platform` | Earth | Raise traversable platform | Mutations committed; player can cross |
| `elem-air-gap` | Air | Cross wide gap with gust | Lands within target tiles |
| `elem-ice-freeze` | Ice | Freeze water path | Ice walkable; slippery if configured |
| `elem-lightning-conduct` | Lightning | Power switch through metal/wet | Door opens; electrified on wet |
| `elem-nature-growth` | Nature | Grow vine to climb | Climbable column; stamina optional |
| `elem-light-reveal` | Light | Reveal hidden marker | Hidden block visible/interactive |
| `elem-darkness-conceal` | Darkness | Cross sentry with shadow | Detection reduction measurable |

### Systems integration

| Proposed id | Focus | Acceptance |
|-------------|-------|------------|
| `elem-combo-steam` | Fire + water | Steam reaction AoE |
| `status-effect-stacking` | wet + frozen + burning | Interaction table resolves |
| `elem-resist-weakness` | Typed damage | Resistance reduces HP loss |
| `ability-unlock-upgrade` | Soul Point tree | Level 2 increases AoE |
| `ability-composition-sandbox` | Composed fire projectile | Valid recipe only |
| `challenge-elemental-gauntlet` | Multi-element puzzle | Multiple solutions complete objective |

## Dependencies

Elemental scenarios depend on: reaction processor, extended events, Ability Manager, Elemental Manager, and Lab volume helpers. Attribute scenarios can ship incrementally starting with HP pipeline hardening.