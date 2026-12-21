import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"
import type { ShowcaseScenePresetId } from "../contracts/showcase.types"

export type ShowcasePresetContext = Readonly<{
  volume: WorldVoxelVolume
  primary: VoxelBlockId
  companion: VoxelBlockId
  gridSize: number
  half: number
}>

function cell(x: number, y: number, z: number) {
  return { cellX: x, cellY: y, cellZ: z }
}

function hashTile(x: number, z: number): number {
  return (x * 73856093) ^ (z * 19349663)
}

function place(
  volume: WorldVoxelVolume,
  c: { cellX: number; cellY: number; cellZ: number },
  blockId: VoxelBlockId
) {
  volume.placeBlock(c, blockId)
}

function fillHorizontal(
  volume: WorldVoxelVolume,
  gridSize: number,
  y: number,
  blockId: VoxelBlockId,
  predicate: (x: number, z: number) => boolean = () => true
) {
  const half = Math.floor(gridSize / 2)
  for (let x = -half; x < -half + gridSize; x++) {
    for (let z = -half; z < -half + gridSize; z++) {
      if (predicate(x, z)) place(volume, cell(x, y, z), blockId)
    }
  }
}

function presetSingle({ volume, primary }: ShowcasePresetContext) {
  place(volume, cell(0, 0, 0), primary)
}

function presetCluster({ volume, primary }: ShowcasePresetContext) {
  for (let x = -1; x <= 1; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        place(volume, cell(x, y, z), primary)
      }
    }
  }
}

function presetFlat({ volume, primary, gridSize }: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, primary)
}

function presetPatch({ volume, primary, gridSize }: ShowcasePresetContext) {
  fillHorizontal(
    volume,
    gridSize,
    0,
    primary,
    (x, z) => hashTile(x, z) % 3 !== 0
  )
}

function presetMixed({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, primary, (x, z) => (x + z) % 2 === 0)
  fillHorizontal(volume, gridSize, 0, companion, (x, z) => (x + z) % 2 !== 0)
}

function presetStepped({
  volume,
  primary,
  gridSize,
  half,
}: ShowcasePresetContext) {
  for (let step = 0; step < Math.min(5, gridSize); step++) {
    place(volume, cell(-half + step, step, 0), primary)
    place(volume, cell(-half + step, step, 1), primary)
  }
}

function presetHill({
  volume,
  primary,
  gridSize,
  half,
}: ShowcasePresetContext) {
  for (let x = -half; x < -half + gridSize; x++) {
    for (let z = -half; z < -half + gridSize; z++) {
      const height = Math.max(
        0,
        Math.round(3 - Math.sqrt(x * x + z * z) * 0.65)
      )
      for (let y = 0; y <= height; y++) {
        place(volume, cell(x, y, z), primary)
      }
    }
  }
}

function presetWall({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  for (let y = 0; y < 4; y++) {
    for (let x = -2; x <= 2; x++) {
      place(volume, cell(x, y, -1), primary)
    }
  }
  fillHorizontal(volume, Math.min(gridSize, 7), -1, companion)
}

function presetPlatform({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, Math.min(gridSize, 9), 3, primary, (x, z) => {
    return Math.abs(x) <= 3 && Math.abs(z) <= 3
  })
  for (let y = 0; y < 3; y++) {
    place(volume, cell(-3, y, -3), companion)
    place(volume, cell(3, y, -3), companion)
    place(volume, cell(-3, y, 3), companion)
    place(volume, cell(3, y, 3), companion)
  }
}

function presetBridge({
  volume,
  primary,
  companion,
  gridSize,
  half,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  for (let x = -half + 1; x < -half + gridSize - 1; x++) {
    if (x === 0 || x === 1) continue
    place(volume, cell(x, 1, 0), primary)
  }
}

function presetVertical({ volume, primary, companion }: ShowcasePresetContext) {
  for (let y = 0; y < 5; y++) {
    place(volume, cell(0, y, 0), primary)
  }
  place(volume, cell(0, -1, 0), companion)
}

function presetRiverbank({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, primary, (x) => x < 1)
  fillHorizontal(volume, gridSize, 0, companion, (x) => x >= 1 && x < 2)
  fillHorizontal(volume, gridSize, 0, VOXEL_BLOCK.WATER, (x) => x >= 2)
}

function presetForest({
  volume,
  primary,
  gridSize,
  half,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, primary)
  for (let x = -half + 1; x < -half + gridSize - 1; x += 2) {
    for (let z = -half + 1; z < -half + gridSize - 1; z += 2) {
      place(volume, cell(x, 1, z), VOXEL_BLOCK.WOOD)
      place(volume, cell(x, 2, z), VOXEL_BLOCK.LEAVES)
    }
  }
}

function presetRocky({
  volume,
  primary,
  companion,
  gridSize,
  half,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, companion)
  for (let x = -half; x < -half + gridSize; x++) {
    for (let z = -half; z < -half + gridSize; z++) {
      if (hashTile(x, z) % 5 !== 0) continue
      const height = (hashTile(x, z) % 3) + 1
      for (let y = 0; y < height; y++) {
        place(volume, cell(x, y, z), primary)
      }
    }
  }
}

function presetCave({ volume, primary }: ShowcasePresetContext) {
  for (let x = -3; x <= 3; x++) {
    for (let y = 0; y <= 3; y++) {
      for (let z = -3; z <= 3; z++) {
        const edge =
          Math.abs(x) === 3 || Math.abs(z) === 3 || y === 0 || y === 3
        if (edge) place(volume, cell(x, y, z), VOXEL_BLOCK.STONE)
      }
    }
  }
  place(volume, cell(0, 1, 0), primary)
}

function presetShallow({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  fillHorizontal(volume, gridSize, 0, primary)
}

function presetDeep({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  for (let y = 0; y < 3; y++) {
    fillHorizontal(volume, gridSize, y, primary)
  }
}

function presetPond({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  fillHorizontal(volume, gridSize, 0, primary, (x, z) => {
    return x * x + z * z <= (gridSize / 2) ** 2
  })
}

function presetRiver({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  fillHorizontal(volume, gridSize, 0, primary, (_x, z) => Math.abs(z) <= 1)
}

function presetLake({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  fillHorizontal(volume, gridSize, 0, primary, (x, z) => {
    return Math.abs(x) <= 3 && Math.abs(z) <= 2
  })
}

function presetCurrent({ volume, companion, gridSize }: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  fillHorizontal(volume, gridSize, 0, VOXEL_BLOCK.WATER)
  place(volume, cell(0, 0, 0), VOXEL_BLOCK.CURRENT)
  place(volume, cell(1, 0, 0), VOXEL_BLOCK.CURRENT)
}

function presetWaterfall({
  volume,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, companion)
  place(volume, cell(0, 3, 0), VOXEL_BLOCK.WATER)
  for (let y = 2; y >= 0; y--) {
    place(volume, cell(0, y, 0), VOXEL_BLOCK.WATERFALL)
  }
}

function presetFrozenLake({
  volume,
  primary,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, -1, VOXEL_BLOCK.STONE)
  fillHorizontal(volume, gridSize, 0, VOXEL_BLOCK.WATER)
  fillHorizontal(volume, gridSize, 1, primary)
}

function presetSnowTerrain({
  volume,
  primary,
  gridSize,
  half,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, primary)
  for (let x = -half; x < -half + gridSize; x++) {
    const height = Math.abs(x % 3)
    for (let y = 0; y <= height; y++) {
      place(volume, cell(x, y, 1), VOXEL_BLOCK.STONE)
    }
  }
}

function presetFrozenSurface({
  volume,
  primary,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, primary)
  fillHorizontal(volume, gridSize, 1, VOXEL_BLOCK.WATER, (x) => x > 0)
}

function presetSparse({
  volume,
  primary,
  companion,
  gridSize,
  half,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, companion)
  for (let x = -half + 1; x < -half + gridSize - 1; x += 3) {
    for (let z = -half + 1; z < -half + gridSize - 1; z += 3) {
      place(volume, cell(x, 0, z), primary)
    }
  }
}

function presetDense({
  volume,
  primary,
  companion,
  gridSize,
  half,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, companion)
  for (let x = -half; x < -half + gridSize; x++) {
    for (let z = -half; z < -half + gridSize; z++) {
      if ((x + z) % 2 === 0) place(volume, cell(x, 0, z), primary)
    }
  }
}

function presetGround({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, Math.min(gridSize, 9), -1, companion)
  place(volume, cell(0, 0, 0), primary)
}

function presetIndoor({ volume, primary }: ShowcasePresetContext) {
  for (let x = -3; x <= 3; x++) {
    for (let z = -3; z <= 3; z++) {
      place(volume, cell(x, -1, z), VOXEL_BLOCK.STONE)
    }
  }
  for (let x = -3; x <= 3; x++) {
    for (let y = 0; y < 3; y++) {
      place(volume, cell(x, y, -3), VOXEL_BLOCK.STONE)
      place(volume, cell(x, y, 3), VOXEL_BLOCK.STONE)
    }
  }
  place(volume, cell(0, 1, 0), primary)
}

function presetOutdoor({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, gridSize, 0, companion)
  place(volume, cell(0, 1, 0), primary)
}

function presetUsageContext({
  volume,
  primary,
  companion,
  gridSize,
}: ShowcasePresetContext) {
  fillHorizontal(volume, Math.min(gridSize, 9), -1, companion)
  place(volume, cell(0, 0, 0), primary)
  place(volume, cell(1, 0, 0), VOXEL_BLOCK.STONE)
}

export const SHOWCASE_PRESET_BUILDERS: Record<
  ShowcaseScenePresetId,
  (context: ShowcasePresetContext) => void
> = {
  single: presetSingle,
  cluster: presetCluster,
  flat: presetFlat,
  patch: presetPatch,
  mixed: presetMixed,
  stepped: presetStepped,
  hill: presetHill,
  wall: presetWall,
  platform: presetPlatform,
  bridge: presetBridge,
  horizontal: presetFlat,
  vertical: presetVertical,
  riverbank: presetRiverbank,
  forest: presetForest,
  rocky: presetRocky,
  cave: presetCave,
  shallow: presetShallow,
  deep: presetDeep,
  pond: presetPond,
  river: presetRiver,
  lake: presetLake,
  current: presetCurrent,
  waterfall: presetWaterfall,
  "frozen-lake": presetFrozenLake,
  "snow-terrain": presetSnowTerrain,
  "frozen-surface": presetFrozenSurface,
  sparse: presetSparse,
  dense: presetDense,
  ground: presetGround,
  indoor: presetIndoor,
  outdoor: presetOutdoor,
  "usage-context": presetUsageContext,
  default: presetSingle,
}
