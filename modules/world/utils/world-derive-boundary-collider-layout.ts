import { VOXEL_BOUNDARY_PHYSICS, VOXEL_UNIT } from "@modules/voxel"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { WORLD_LAYOUT } from "@modules/world/world.constants"

export type WorldBoundaryWallCollider = {
  args: [number, number, number]
  position: [number, number, number]
}

export type WorldBoundaryColliderLayout = {
  ground: {
    args: [number, number, number]
    position: [number, number, number]
  }
  walls: WorldBoundaryWallCollider[]
}

/** Fixed cuboids at the outer footprint of playable tiles (unit cells align with tile indices). */
export function worldDeriveBoundaryColliderLayout(
  widthMeters = WORLD_LAYOUT.widthMeters,
  depthMeters = WORLD_LAYOUT.depthMeters,
  cubeFootprintMeters = VOXEL_UNIT.cubeFootprintMeters,
  tileSizeMeters = WORLD_LAYOUT.tileSizeMeters
): WorldBoundaryColliderLayout {
  const bounds = worldDerivePlayableTileBounds(
    widthMeters,
    depthMeters,
    cubeFootprintMeters,
    tileSizeMeters
  )
  const wallT = VOXEL_BOUNDARY_PHYSICS.wallHalfThicknessMeters
  const wallY = VOXEL_BOUNDARY_PHYSICS.wallHalfHeightMeters
  const groundT = VOXEL_BOUNDARY_PHYSICS.groundHalfThicknessMeters

  const minOuterX = bounds.minTileX * tileSizeMeters
  const maxOuterX = (bounds.maxTileX + 1) * tileSizeMeters
  const minOuterZ = bounds.minTileZ * tileSizeMeters
  const maxOuterZ = (bounds.maxTileZ + 1) * tileSizeMeters

  const spanX = maxOuterX - minOuterX
  const spanZ = maxOuterZ - minOuterZ
  const centreX = (minOuterX + maxOuterX) / 2
  const centreZ = (minOuterZ + maxOuterZ) / 2

  return {
    ground: {
      args: [spanX / 2, groundT, spanZ / 2],
      position: [centreX, -groundT, centreZ],
    },
    walls: [
      {
        args: [wallT, wallY, spanZ / 2 + wallT],
        position: [minOuterX - wallT, wallY, centreZ],
      },
      {
        args: [wallT, wallY, spanZ / 2 + wallT],
        position: [maxOuterX + wallT, wallY, centreZ],
      },
      {
        args: [spanX / 2 + wallT, wallY, wallT],
        position: [centreX, wallY, minOuterZ - wallT],
      },
      {
        args: [spanX / 2 + wallT, wallY, wallT],
        position: [centreX, wallY, maxOuterZ + wallT],
      },
    ],
  }
}
