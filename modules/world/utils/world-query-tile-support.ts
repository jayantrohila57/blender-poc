import { VOXEL_UNIT, type VoxelTileCoord } from "@modules/voxel"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

const size = VOXEL_UNIT.cubeFootprintMeters

/** Highest surface at/below the feet; never promotes an overhead platform to ground. */
export function worldQueryTileSupportTopYMeters(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord,
  feet = Number.POSITIVE_INFINITY
): number | null {
  const tops = world.getSolidTops(tile.tileX, tile.tileZ)
  for (let i = tops.length - 1; i >= 0; i--) {
    const top = tops[i]
    if (top !== undefined && top <= feet) return top
  }
  return null
}

/** First solid bottom above the feet. Below the head means penetration. */
export function worldQueryTileCeilingYMeters(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord,
  feet: number
): number {
  for (const top of world.getSolidTops(tile.tileX, tile.tileZ)) {
    if (top > feet) return top - size
  }
  return Number.POSITIVE_INFINITY
}

/** Prefer the exposed surface nearest nominal ground, including under bridges. */
export function worldQuerySpawnSupport(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): number | null {
  const tops = world.getSolidTops(tile.tileX, tile.tileZ)
  let best: number | null = null
  for (const [i, top] of tops.entries()) {
    const next = tops[i + 1]
    if (next !== undefined && next - size < top + 2 * size) continue
    if (best === null || Math.abs(top) < Math.abs(best)) best = top
  }
  return best
}
