# Elemental system

**Status:** **Proposed** — no elemental runtime module on baseline `4101b69`.

## Goals

- Data-driven **element registry** (not hard-coded to exactly nine entries).
- Separate **elemental points**, **affinity**, **mastery**, and **resistance** from HP/EP/MP/XP/Soul Points.
- Wire into abilities, status effects, and material reactions without importing React or scene UI into core logic.

## Seed elements (design proposals)

| Element | Identity | Potential applications |
|---------|----------|-------------------------|
| Fire | `fire` | Burn obstacles, melt ice, heat zones |
| Water | `water` | Extinguish fire, flow, fill, swim synergies |
| Earth | `earth` | Terrain, platforms, rocks, construction |
| Air | `air` | Lift, glide, wind, gap crossing |
| Ice | `ice` | Freeze water, slick surfaces, slow |
| Lightning | `lightning` | Power mechanisms, conduction chains |
| Nature | `nature` | Vines, growth, regen biomes |
| Light | `light` | Reveal secrets, illuminate caves |
| Darkness | `darkness` | Concealment, shadow traversal |

Additional elements use the same schema (`void`, `metal`, etc.) without engine refactors.

## Element definition schema (proposed)

```typescript
// Illustrative — not implemented
type ElementDefinition = Readonly<{
  id: string
  displayName: string
  description: string
  visualIdentity: { color: string; vfxProfileId: string | null }
  resistancePropertyId: string
  weaknessPropertyId: string | null
  associatedAbilityIds: readonly string[]
  compatibleMaterialTags: readonly string[]
  environmentalInteractionIds: readonly string[]
  statusEffectIds: readonly string[]
  unlockRequirements: ProgressionRequirement[]
  progressionRules: ElementProgressionRules
}>
```

## Per-element concepts

| Concept | Purpose |
|---------|---------|
| **Elemental points** | Per-element progression currency (earn/spend rules **pending**) |
| **Affinity** | Effectiveness multiplier when using that element |
| **Mastery** | Tiered unlock gate for advanced abilities and combinations |
| **Resistance** | Reduces incoming damage/effects of that element |
| **Weakness** | Increases incoming damage/effects |

## Relationship to other resources

| Resource | Relationship |
|----------|----------------|
| MP | Pays cast cost for elemental abilities |
| Soul Points | Unlocks elemental **ability nodes** on trees |
| Elemental points | Deepens mastery / elemental tier — not assumed consumed per cast |
| XP | Gates world regions or global level |

## Elemental Manager (proposed)

Responsibilities:

- Registry validation at startup (like `voxelValidateFaceRegistry`)
- Read/write elemental points and mastery per adventure profile
- Apply affinity/mastery to ability resolution
- Publish `elemental.points.*` and reaction events

Depends on: Progression Manager, Ability Manager, Status Effect Manager.

## Visual identity

Voxel surface colours remain in `voxel-material-registry`; elemental VFX profiles live in `modules/scene` or environment, driven by element id — no theme coupling.

## Unlock and progression

Requirements may combine: player level, Soul Points spent, discovered shrine, objective flag, Lab-tutorial completion. Detailed curves are **not finalized** (see [open-questions.md](./open-questions.md)).