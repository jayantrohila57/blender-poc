import type { VoxelCellCoord } from "@modules/voxel"
import { VOXEL_UNIT, voxelCellTopSurfaceYMeters, voxelGetBlockDefinition } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import {
  type WorldOrientedCubePose,
  worldComputeOrientedCubeWorldAabb,
  worldFloorCellIndex,
  worldQueryOrientedCubeIntersectsUnitCell,
  worldTransformLocalCubePointToWorld,
} from "@modules/world/utils/world-query-oriented-cube-math"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

const worldPoint = { x: 0, y: 0, z: 0 }

function worldQueryFootprintColumnKeys(
  pose: WorldOrientedCubePose,
  cubeMinY: number
): Set<string> {
  const columns = new Set<string>()
  const h = pose.halfSizeMeters

  for (const sx of [-1, 1] as const) {
    for (const sy of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        worldTransformLocalCubePointToWorld(sx * h, sy * h, sz * h, pose, worldPoint)
        if (worldPoint.y > cubeMinY + 0.02) {
          continue
        }
        columns.add(
          `${worldFloorCellIndex(worldPoint.x)},${worldFloorCellIndex(worldPoint.z)}`
        )
      }
    }
  }

  return columns
}

function worldQueryCellIsFloorSupportOnly(
  cell: VoxelCellCoord,
  cubeMinY: number,
  footprintColumns: ReadonlySet<string>
): boolean {
  if (cell.cellY !== WORLD_FLOOR_CELL_Y) {
    return false
  }
  const key = `${cell.cellX},${cell.cellZ}`
  if (!footprintColumns.has(key)) {
    return false
  }
  return voxelCellTopSurfaceYMeters(cell) <= cubeMinY + 0.04
}

function worldQueryCellBlocksOrientedCube(
  context: WorldVoxelRollValidationContext,
  pose: WorldOrientedCubePose,
  cubeMinY: number,
  footprint: ReadonlySet<string>,
  cell: VoxelCellCoord
): boolean {
  const blockId = context.getBlockId(cell)
  if (!voxelGetBlockDefinition(blockId).physical.collision) {
    return false
  }
  if (
    worldQueryCellIsFloorSupportOnly(cell, cubeMinY, footprint) ||
    cell.cellY === WORLD_FLOOR_CELL_Y
  ) {
    return false
  }
  return worldQueryOrientedCubeIntersectsUnitCell(cell, pose)
}

function worldQueryBlockingCollisionInCellRange(
  context: WorldVoxelRollValidationContext,
  pose: WorldOrientedCubePose,
  cubeMinY: number,
  footprint: ReadonlySet<string>,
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
          worldQueryCellBlocksOrientedCube(context, pose, cubeMinY, footprint, {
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

/** True when the oriented cube overlaps a collision-enabled voxel (excluding floor support under the footprint). */
export function worldQueryOrientedCubeIntersectsBlockingCollision(
  context: WorldVoxelRollValidationContext,
  pose: WorldOrientedCubePose,
  cubeMinY: number
): boolean {
  const footprint = worldQueryFootprintColumnKeys(pose, cubeMinY)
  const bounds = worldComputeOrientedCubeWorldAabb(pose)
  const unit = VOXEL_UNIT.cubeFootprintMeters

  return worldQueryBlockingCollisionInCellRange(
    context,
    pose,
    cubeMinY,
    footprint,
    Math.floor(bounds.minX / unit),
    Math.floor((bounds.maxX - 1e-6) / unit),
    Math.floor(bounds.minY / unit),
    Math.floor((bounds.maxY - 1e-6) / unit),
    Math.floor(bounds.minZ / unit),
    Math.floor((bounds.maxZ - 1e-6) / unit)
  )
}