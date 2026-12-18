import type { VoxelCellCoord } from "@modules/voxel"
import {
  VOXEL_UNIT,
  voxelCellTopSurfaceYMeters,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import {
  type WorldOrientedCubePose,
  worldComputeOrientedCubeWorldAabb,
  worldQueryOrientedCubeUnitCellOverlapDepth,
} from "@modules/world/utils/world-query-oriented-cube-math"
import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

function worldQueryCellIsGeometricSupportContact(
  cell: VoxelCellCoord,
  cubeMinY: number
): boolean {
  const cellTop = voxelCellTopSurfaceYMeters(cell)
  const lift = WORLD_PLAYER_ROLL_PHYSICS.groundContactMaxLiftMeters
  return cellTop <= cubeMinY + lift && cubeMinY <= cellTop + lift
}

/** @internal Exported for unit tests covering SAT separation edge cases. */
export function worldQueryCellBlocksOrientedCube(
  context: WorldVoxelRollValidationContext,
  pose: WorldOrientedCubePose,
  cubeMinY: number,
  cell: VoxelCellCoord
): boolean {
  const blockId = context.getBlockId(cell)
  if (!voxelGetBlockDefinition(blockId).physical.collision) {
    return false
  }

  const overlapDepth = worldQueryOrientedCubeUnitCellOverlapDepth(
    cell,
    pose,
    WORLD_PLAYER_ROLL_PHYSICS.groundContactToleranceMeters
  )
  if (overlapDepth === null) {
    return false
  }

  if (worldQueryCellIsGeometricSupportContact(cell, cubeMinY)) {
    return false
  }

  return true
}

function worldQueryBlockingCollisionInCellRange(
  context: WorldVoxelRollValidationContext,
  pose: WorldOrientedCubePose,
  cubeMinY: number,
  cellMinX: number,
  cellMaxX: number,
  cellMinY: number,
  cellMaxY: number,
  cellMinZ: number,
  cellMaxZ: number
): boolean {
  for (let cellX = cellMinX; cellX <= cellMaxX; cellX += 1) {
    for (let cellY = cellMinY; cellY <= cellMaxY; cellY += 1) {
      for (let cellZ = cellMinZ; cellZ <= cellMaxZ; cellZ += 1) {
        if (
          worldQueryCellBlocksOrientedCube(context, pose, cubeMinY, {
            cellX,
            cellY,
            cellZ,
          })
        ) {
          return true
        }
      }
    }
  }
  return false
}

/** True when the oriented cube overlaps a collision-enabled voxel (excluding valid support contact under the footprint). */
export function worldQueryOrientedCubeIntersectsBlockingCollision(
  context: WorldVoxelRollValidationContext,
  pose: WorldOrientedCubePose,
  cubeMinY: number
): boolean {
  const bounds = worldComputeOrientedCubeWorldAabb(pose)
  const unit = VOXEL_UNIT.cubeFootprintMeters

  return worldQueryBlockingCollisionInCellRange(
    context,
    pose,
    cubeMinY,
    Math.floor(bounds.minX / unit),
    Math.floor((bounds.maxX - 1e-6) / unit),
    Math.floor(bounds.minY / unit),
    Math.floor((bounds.maxY - 1e-6) / unit),
    Math.floor(bounds.minZ / unit),
    Math.floor((bounds.maxZ - 1e-6) / unit)
  )
}
