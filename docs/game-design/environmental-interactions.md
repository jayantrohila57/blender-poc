# Environmental interaction rules

**Status:** **Proposed** rules; **partial** precursors in block gameplay fields and hazard observer.

## Design goals

- **Deterministic** processing order for reproducible Lab tests
- **Bounded** propagation (no infinite fire/flood)
- **Controlled** world mutation permissions per adventure
- Multiple solutions to traversal puzzles

## Example interactions (proposals)

| Trigger | Outcome |
|---------|---------|
| Fire + vegetation | Burn flammable blocks over time |
| Fire + ice | Melt to water or air |
| Water + fire | Extinguish; steam reaction |
| Ice + water | Freeze traversable surface |
| Lightning + conductive + wet | Chain damage/electrified |
| Earth ability | Temporary platform cells (permissioned) |
| Nature ability | Climbable vine column |
| Air ability | Impulse across gap |
| Mud tile | High movement resistance |
| Ice tile | Low friction (`slippery`) |
| Lava contact | HP damage + burning |
| Water volume | Buoyancy/drag; future drowning |
| Remove support | Bounded collapse (structural support graph) |

## Processing model (proposed)

```mermaid
sequenceDiagram
  participant O as Observer tick
  participant Q as Reaction queue
  participant V as Volume commit
  participant G as Gameplay events

  O->>Q: enqueue(candidates from abilities + contacts)
  loop until budget or empty
    Q->>Q: resolve priority + depth
    Q->>V: stage mutations
    Q->>G: elemental.reaction.triggered
  end
  V->>V: commit batch + revision bump
```

### Ordering

1. Player/contact damage (instant)
2. Status effect ticks
3. Elemental reactions (sorted by priority, then id)
4. Structural updates
5. Objective triggers

### Loop prevention

- Max reactions per tick
- Per-cell cooldown
- No duplicate same reaction in one wave
- Depth counter on secondary reactions

## Player involvement

- Physical interactions (push, place) — interactions module
- Abilities — Ability Manager
- Incidental — tile enter observer (`gameplayObservePlayerFrame`)

## Permissions

Adventure profile flags: `allowTerrainEdit`, `allowElementalSpread`, `maxMutationsPerMinute`. Lab scenarios set permissive flags for engineering tests.