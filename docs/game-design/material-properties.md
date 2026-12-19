# Material and environmental properties

**Status:** Block schema **partially implemented** in `modules/voxel`; extended material fields **proposed**.

## Principle

Materials are **data-driven** via `VoxelBlockDefinition` (`voxel-block-registry.ts`). Gameplay design extends registries — does not duplicate cube size or material literals in player/scene code.

## Implemented on `VoxelBlockDefinition` (baseline)

### Visual

`materialId` → `VOXEL_MATERIAL_BY_ID` (`surfaceColor`, opacity defaults).

### Physical (`VoxelBlockPhysicalProperties`)

`solid`, `collision`, `densityKgPerCubicMeter`, `friction`.

### Behaviour (`VoxelBlockBehaviourProperties`)

`durability`, `flammability` ∈ [0, 1] — validated at registry load; **not** yet consumed by simulation.

### Gameplay (`VoxelBlockGameplayProperties`)

| Field | Use |
|-------|-----|
| `breakable` | Future excavation |
| `interactive` | Future use/activate |
| `slippery` | Ice-like coasting |
| `speedFactor` | Movement multiplier on tile |
| `damage` | Contact damage (hazard block uses 1) |
| `water` | Swim sampling, buoyancy |
| `buoyancy` | Swim immersion |
| `current` | Horizontal flow delta (nullable) |

## Proposed extended material properties

For reactions and abilities — likely as optional tags or extended registry slice:

Hardness, destructibility, movability, thermal conductivity, electrical conductivity, water permeability, freezing/melting/ignition temperatures, elemental resistance tags, structural support role, resource yield tables.

Avoid renaming existing fields; extend with `materialTags: readonly string[]` or parallel **material physics profile** ids.

## Representative blocks (baseline registry)

| Material role | Block ids (examples) | Notes |
|---------------|---------------------|--------|
| Grass | `grass` | Default floor |
| Dirt | `dirt` | Terrain |
| Stone | `stone` | Hard |
| Sand | (future) | Not all ids on baseline |
| Wood | `wood` | Flammable behaviour |
| Leaves | `leaves` | Flammable |
| Water | `water` | Swim, flow |
| Ice | (future dedicated) | Slippery gameplay |
| Lava | (future) | Damage + hazard |
| Metal / glass | `glass` partial | Glass exists |
| Hazard | `hazard` | Tile damage |
| Checkpoint / destination | gameplay markers | Objectives |

Refer to `voxel-block-registry.ts` for authoritative list on each commit.

## Integration points

| Consumer | Usage |
|----------|--------|
| `modules/player` | Sample floor block gameplay for swim, friction |
| `modules/gameplay` | Hazard/destination/checkpoint detection via `gameplay-tile-blocks.ts` |
| Elemental reactions | Map element + tags → transforms |
| Status effects | Burning checks `flammability` threshold |

## World mutation

Changing cells uses `WorldVoxelVolume` batch APIs (`docs/world-voxel-data.md`). Ability-driven transforms enqueue mutations reviewed by reaction processor for loop safety.