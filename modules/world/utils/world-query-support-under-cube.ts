import { worldTileIsInsidePlayableBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import {
  type WorldOrientedCubePose,
  worldFloorCellIndex,
  worldTransformLocalCubePointToWorld,
} from "@modules/world/utils/world-query-oriented-cube-math"
import { worldQueryColumnSupportTopYMeters } from "@modules/world/utils/world-query-tile-support"
import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type { Quaternion, Vector3 } from "@workspace/three"

const worldPoint = { x: 0, y: 0, z: 0 }

export function worldQueryBottomFootprintColumnKeys(
  position: Vector3,
  quaternion: Quaternion,
  halfSizeMeters: number,
  cubeMinY: number
): Set<string> {
  const columns = new Set<string>()
  const pose: WorldOrientedCubePose = {
    position,
    quaternion,
    halfSizeMeters,
  }
  const h = halfSizeMeters

  for (const sx of [-1, 1] as const) {
    for (const sy of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        worldTransformLocalCubePointToWorld(
          sx * h,
          sy * h,
          sz * h,
          pose,
          worldPoint
        )
        if (
          worldPoint.y >
          cubeMinY + WORLD_PLAYER_ROLL_PHYSICS.groundContactMaxLiftMeters * 0.5
        ) {
          continue
        }
        columns.add(
          `${worldFloorCellIndex(worldPoint.x)},${worldFloorCellIndex(worldPoint.z)}`
        )
      }
    }
  }

  if (columns.size === 0) {
    columns.add(
      `${worldFloorCellIndex(position.x)},${worldFloorCellIndex(position.z)}`
    )
  }

  return columns
}

/** Minimum support surface Y among footprint columns touching the cube bottom. */
export function worldQueryMinSupportTopUnderCube(
  context: WorldVoxelRollValidationContext,
  position: Vector3,
  quaternion: Quaternion,
  halfSizeMeters: number,
  cubeMinY: number
): number | null {
  const columns = worldQueryBottomFootprintColumnKeys(
    position,
    quaternion,
    halfSizeMeters,
    cubeMinY
  )

  let minSupport: number | null = null
  for (const key of columns) {
    const [cellXRaw, cellZRaw] = key.split(",")
    const cellX = Number(cellXRaw)
    const cellZ = Number(cellZRaw)
    const supportTop = worldQueryColumnSupportTopYMeters(context, cellX, cellZ)
    if (supportTop === null) {
      if (!worldTileIsInsidePlayableBounds({ tileX: cellX, tileZ: cellZ })) {
        continue
      }
      return null
    }
    minSupport =
      minSupport === null ? supportTop : Math.min(minSupport, supportTop)
  }

  return minSupport
}

export function worldQueryCubeHasSupportAtMinY(
  context: WorldVoxelRollValidationContext,
  position: Vector3,
  quaternion: Quaternion,
  halfSizeMeters: number,
  cubeMinY: number
): boolean {
  const supportTop = worldQueryMinSupportTopUnderCube(
    context,
    position,
    quaternion,
    halfSizeMeters,
    cubeMinY
  )
  if (supportTop === null) {
    return false
  }

  return (
    cubeMinY >=
    supportTop - WORLD_PLAYER_ROLL_PHYSICS.groundContactToleranceMeters
  )
}
