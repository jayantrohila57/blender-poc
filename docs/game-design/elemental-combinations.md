# Elemental combinations

**Status:** **Proposed** — design proposals, not finalized mechanics.

## Architecture

A **reaction registry** maps element sets (+ optional context) to **reaction definitions**. The processor must support:

- Two or more input elements
- Directional bias (e.g. wind from caster facing)
- Environmental context (submerged, in cave, on `flammability` surface)
- **Priority** when multiple reactions match
- **Propagation limits** and tick budget ([environmental-interactions.md](./environmental-interactions.md))

```mermaid
flowchart LR
  subgraph inputs
    A[Ability or world event]
    B[Element tags at cell]
    C[Material tags]
  end
  A --> R[Reaction resolver]
  B --> R
  C --> R
  R -->|match| P[Apply reaction plan]
  P --> M[World mutation queue]
  P --> S[Status effects]
  P --> E[Gameplay events]
```

## Initial combination table (proposals)

| Element A | Element B | Potential reaction | Notes |
|-----------|-----------|-------------------|--------|
| Fire | Water | Steam | Obscuring cloud, scald damage zone |
| Fire | Earth | Lava | Spawns lava blocks if material allows |
| Water | Earth | Mud | `speedFactor` reduction, sticky tag |
| Water | Ice | Frozen surface | Ice bridge over water cells |
| Fire | Air | Firestorm | Spread fire with wind cap |
| Water | Lightning | Conduction | Chains through `wet` + conductive blocks |
| Earth | Nature | Vegetation growth | Climbable vines, fill gaps |
| Air | Water | Rain | Area soak → `wet` status |
| Light | Darkness | Shadow manipulation | Toggle reveal/conceal volumes |

## Reaction definition fields (proposed)

| Field | Description |
|-------|-------------|
| `inputElements` | Sorted multiset match key |
| `resultReactionId` | Stable id |
| `activationConditions` | Tiles, temperature, daylight, quest flags |
| `resourceRequirements` | MP, EP, optional consumables |
| `environmentalRequirements` | Tags on volume cells |
| `duration` | Seconds or until condition false |
| `areaOfEffect` | Tile radius or directed cone |
| `materialTransformations` | Cell-level replacements via world API |
| `entityEffects` | Status bundles |
| `statusEffects` | Applied to entities in AoE |
| `cancellationConditions` | Water volume removed, etc. |
| `secondaryReactions` | Chained ids with depth limit |

## Secondary reactions

Example chain (bounded): Fire + Wood → Burning → spreads to adjacent flammable until **fuel cap** or **rain**.

Processor maintains:

- `maxChainDepth` (config default TBD)
- Visited cell set per tick
- Cooldown per cell for same reaction id

## Cancellation and conflicts

Higher priority reactions may suppress lower (e.g. Water extinguishes Burning before spread tick). Conflicts emit `elemental.reaction.suppressed` for debugging.

## Integration with voxel materials

Reactions reference **material tags** derived from `VoxelBlockDefinition` and future extended material metadata — not hard-coded block ids only ([material-properties.md](./material-properties.md)).